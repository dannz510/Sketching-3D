import * as THREE from "three";
import { brushById } from "./brushes";
import { buildStrokeMesh, disposeObject } from "./stroke-mesh";
import {
  DEFAULT_LAYERS,
  IDENTITY,
  type BrushId,
  type CameraState,
  type Layer,
  type PlaneId,
  type Project,
  type SavedView,
  type ShapeKind,
  type Stroke,
  type SurfKind,
  type SurfaceState,
  type SymmetryState,
  type Tool,
  type Vec3,
} from "./types";
import { clamp, uid } from "@/lib/utils";

export type EngineSnapshot = {
  tool: Tool;
  shape: ShapeKind;
  color: string;
  size: number;
  opacity: number;
  brush: BrushId;
  layer: number;
  layers: Layer[];
  selected: string[];
  canUndo: boolean;
  canRedo: boolean;
  strokeCount: number;
  surface: SurfaceState;
  camera: CameraState;
  symmetry: SymmetryState;
  walk: boolean;
  ortho: boolean;
  fingerPen: boolean;
  pressureOn: boolean;
  tiltOn: boolean;
  grid: boolean;
  depthCue: boolean;
  toast: string | null;
  transformMode: "move" | "rotate" | "scale";
  axisLock: "off" | "x" | "y" | "z";
};

type UndoItem =
  | { type: "add"; strokes: Stroke[] }
  | { type: "delete"; strokes: Stroke[]; index: number[] }
  | { type: "replace"; before: Stroke[]; after: Stroke[] }
  | { type: "matrix"; ids: string[]; before: number[][]; after: number[][] };

const PNORMALS: Record<PlaneId, THREE.Vector3> = {
  xy: new THREE.Vector3(0, 0, 1),
  xz: new THREE.Vector3(0, 1, 0),
  yz: new THREE.Vector3(1, 0, 0),
};

function v3(p: Vec3) {
  return new THREE.Vector3(p.x, p.y, p.z);
}
function fromV3(p: THREE.Vector3): Vec3 {
  return { x: p.x, y: p.y, z: p.z };
}

export class SketchEngine {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly persp = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
  readonly orthoCam = new THREE.OrthographicCamera(-8, 8, 8, -8, 0.05, 200);
  readonly strokeRoot = new THREE.Group();
  readonly surfGroup = new THREE.Group();
  readonly gizmo = new THREE.Group();
  readonly liveGroup = new THREE.Group();

  private host: HTMLElement;
  private raf = 0;
  private disposed = false;
  private listeners = new Set<() => void>();

  tool: Tool = "draw";
  shape: ShapeKind = "line";
  color = "#1A1814";
  size = 1.4;
  opacity = 0.95;
  brush: BrushId = "ink";
  layer = 1;
  layers: Layer[] = DEFAULT_LAYERS.map((l) => ({ ...l }));
  selected = new Set<string>();
  symmetry: SymmetryState = { mode: "off", count: 4 };
  fingerPen = false;
  pressureOn = true;
  tiltOn = true;
  grid = true;
  depthCue = true;
  walk = false;
  transformMode: "move" | "rotate" | "scale" = "move";
  axisLock: "off" | "x" | "y" | "z" = "off";
  toast: string | null = null;
  private toastTimer = 0;

  private strokes: Stroke[] = [];
  private meshes = new Map<string, THREE.Object3D>();
  private undo: UndoItem[] = [];
  private redo: UndoItem[] = [];

  surface: SurfaceState = {
    kind: "plane",
    plane: "xz",
    pos: { x: 0, y: 0, z: 0 },
    euler: { x: 0, y: 0, z: 0 },
    scale: 1,
  };

  cam = {
    theta: Math.PI / 4,
    phi: Math.PI / 3,
    radius: 12,
    target: new THREE.Vector3(0, 0.4, 0),
    ortho: false,
  };

  private yaw = 0;
  private pitch = 0;
  private keys = new Set<string>();
  private walkPos = new THREE.Vector3(0, 1.6, 8);

  private surfMesh: THREE.Mesh | null = null;
  private gridMesh: THREE.Mesh | null = null;
  private frostMesh: THREE.Mesh | null = null;
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private pointer = { x: 0, y: 0, down: false, id: -1, buttons: 0 };
  private drawing = false;
  private raw: { p: THREE.Vector3; w: number }[] = [];
  private lazy: THREE.Vector3 | null = null;
  private lastVel = 0;
  private lastT = 0;
  private pointers = new Map<number, { x: number; y: number }>();
  private gesture:
    | null
    | {
        kind: "orbit" | "pan" | "pinch";
        x: number;
        y: number;
        dist: number;
        theta: number;
        phi: number;
        radius: number;
        target: THREE.Vector3;
      } = null;
  private shapeStart: THREE.Vector3 | null = null;
  private liquifyPrev: THREE.Vector3 | null = null;
  private liquifyBefore: Stroke[] | null = null;
  private bgHex = "#EDE8DC";
  private dirty = true;
  private rect = new DOMRect();
  private ro: ResizeObserver | null = null;
  private lastW = 0;
  private lastH = 0;

  constructor(host: HTMLElement, bg = "#EDE8DC") {
    this.host = host;
    this.bgHex = bg;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setClearColor(bg, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);
    const canvas = this.renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";

    this.scene.background = new THREE.Color(bg);
    this.scene.add(this.surfGroup, this.strokeRoot, this.liveGroup, this.gizmo);

    const hemi = new THREE.HemisphereLight(0xf5f0e6, 0x6b6458, 1.05);
    const dir = new THREE.DirectionalLight(0xffffff, 0.55);
    dir.position.set(4, 10, 6);
    const fill = new THREE.DirectionalLight(0xcfe0d8, 0.25);
    fill.position.set(-6, 4, -4);
    this.scene.add(hemi, dir, fill);

    const worldGrid = new THREE.GridHelper(24, 24, 0x8a7a62, 0xc9bba6);
    worldGrid.position.y = -0.001;
    this.scene.add(worldGrid);

    this.rebuildSurface();
    this.resize();
    this.updCam();
    this.bind();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    this.exposeControlsTest();
    requestAnimationFrame(() => this.resize());
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit() {
    this.listeners.forEach((f) => f());
  }
  snapshot(): EngineSnapshot {
    return {
      tool: this.tool,
      shape: this.shape,
      color: this.color,
      size: this.size,
      opacity: this.opacity,
      brush: this.brush,
      layer: this.layer,
      layers: this.layers,
      selected: [...this.selected],
      canUndo: this.undo.length > 0,
      canRedo: this.redo.length > 0,
      strokeCount: this.strokes.length,
      surface: { ...this.surface },
      camera: {
        theta: this.cam.theta,
        phi: this.cam.phi,
        radius: this.cam.radius,
        target: fromV3(this.cam.target),
        ortho: this.cam.ortho,
      },
      symmetry: { ...this.symmetry },
      walk: this.walk,
      ortho: this.cam.ortho,
      fingerPen: this.fingerPen,
      pressureOn: this.pressureOn,
      tiltOn: this.tiltOn,
      grid: this.grid,
      depthCue: this.depthCue,
      toast: this.toast,
      transformMode: this.transformMode,
      axisLock: this.axisLock,
    };
  }

  say(msg: string) {
    this.toast = msg;
    this.emit();
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast = null;
      this.emit();
    }, 1400);
  }

  activeCam() {
    return this.cam.ortho ? this.orthoCam : this.persp;
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (w === this.lastW && h === this.lastH && w > 1) {
      this.rect = this.renderer.domElement.getBoundingClientRect();
      return;
    }
    this.lastW = w;
    this.lastH = h;
    this.renderer.setSize(w, h, false);
    this.persp.aspect = w / h;
    this.persp.updateProjectionMatrix();
    const fr = 8;
    const aspect = w / h;
    this.orthoCam.left = -fr * aspect;
    this.orthoCam.right = fr * aspect;
    this.orthoCam.top = fr;
    this.orthoCam.bottom = -fr;
    this.orthoCam.updateProjectionMatrix();
    this.rect = this.renderer.domElement.getBoundingClientRect();
    this.dirty = true;
  }

  setBg(hex: string) {
    this.bgHex = hex;
    this.scene.background = new THREE.Color(hex);
    this.renderer.setClearColor(hex, 1);
    this.rebuildSurface();
  }

  setTool(t: Tool) {
    this.tool = t;
    if (t !== "select") this.clearSelection();
    this.emit();
  }

  setBrush(id: BrushId) {
    this.brush = id;
    this.emit();
  }
  setColor(c: string) {
    this.color = c;
    this.emit();
  }
  setSize(n: number) {
    this.size = clamp(n, 0.2, 12);
    this.emit();
  }
  setOpacity(n: number) {
    this.opacity = clamp(n, 0.08, 1);
    this.emit();
  }
  setLayer(id: number) {
    this.layer = id;
    this.emit();
  }
  setLayers(ls: Layer[]) {
    this.layers = ls;
    this.applyLayerVis();
    this.emit();
  }
  setSymmetry(s: SymmetryState) {
    this.symmetry = s;
    this.emit();
  }
  setShape(s: ShapeKind) {
    this.shape = s;
    this.tool = "shape";
    this.emit();
  }
  setFingerPen(v: boolean) {
    this.fingerPen = v;
    this.emit();
  }
  setPressure(v: boolean) {
    this.pressureOn = v;
    this.emit();
  }
  setTilt(v: boolean) {
    this.tiltOn = v;
    this.emit();
  }
  setGrid(v: boolean) {
    this.grid = v;
    if (this.gridMesh) this.gridMesh.visible = v;
    this.dirty = true;
    this.emit();
  }
  setDepth(v: boolean) {
    this.depthCue = v;
    if (this.frostMesh) this.frostMesh.visible = v;
    this.dirty = true;
    this.emit();
  }
  setTransformMode(m: "move" | "rotate" | "scale") {
    this.transformMode = m;
    this.emit();
  }
  setAxisLock(a: "off" | "x" | "y" | "z") {
    this.axisLock = a;
    this.emit();
  }

  setSurfaceKind(kind: SurfKind) {
    this.surface.kind = kind;
    this.rebuildSurface();
    this.emit();
  }
  setPlane(plane: PlaneId) {
    this.surface.plane = plane;
    this.syncSurf();
    this.emit();
  }
  nudgeSurface(axis: "x" | "y" | "z", d: number) {
    this.surface.pos[axis] += d;
    this.syncSurf();
    this.emit();
  }
  rotateSurface(axis: "x" | "y" | "z", d: number) {
    this.surface.euler[axis] += d;
    this.syncSurf();
    this.emit();
  }
  scaleSurface(d: number) {
    this.surface.scale = clamp(this.surface.scale * d, 0.25, 8);
    this.syncSurf();
    this.emit();
  }

  setOrtho(v: boolean) {
    this.cam.ortho = v;
    this.updCam();
    this.emit();
  }

  setWalk(v: boolean) {
    this.walk = v;
    if (v) {
      this.walkPos.copy(this.activeCam().position);
      this.yaw = this.cam.theta;
      this.pitch = this.cam.phi - Math.PI / 2;
    }
    this.emit();
  }

  resetView() {
    this.walk = false;
    this.cam.theta = Math.PI / 4;
    this.cam.phi = Math.PI / 3;
    this.cam.radius = 12;
    this.cam.target.set(0, 0.4, 0);
    this.updCam();
    this.say("View reset");
    this.emit();
  }

  presetView(name: "front" | "top" | "iso" | "left") {
    this.walk = false;
    if (name === "front") {
      this.cam.theta = 0;
      this.cam.phi = Math.PI / 2;
    } else if (name === "top") {
      this.cam.theta = 0;
      this.cam.phi = 0.12;
    } else if (name === "left") {
      this.cam.theta = Math.PI / 2;
      this.cam.phi = Math.PI / 2;
    } else {
      this.cam.theta = Math.PI / 4;
      this.cam.phi = Math.PI / 3;
    }
    this.updCam();
    this.emit();
  }

  captureView(name: string): SavedView {
    return {
      id: uid("vw"),
      name,
      theta: this.cam.theta,
      phi: this.cam.phi,
      radius: this.cam.radius,
      target: fromV3(this.cam.target),
      ortho: this.cam.ortho,
    };
  }
  applyView(v: SavedView) {
    this.cam.theta = v.theta;
    this.cam.phi = v.phi;
    this.cam.radius = v.radius;
    this.cam.target.copy(v3(v.target));
    this.cam.ortho = v.ortho;
    this.walk = false;
    this.updCam();
    this.emit();
  }

  getStrokes() {
    return this.strokes;
  }
  getStrokeRoot() {
    return this.strokeRoot;
  }

  loadStrokes(strokes: Stroke[], layers?: Layer[]) {
    this.clearMeshes();
    this.strokes = strokes.map((s) => ({ ...s, pts: s.pts.map((p) => ({ ...p })) }));
    this.undo = [];
    this.redo = [];
    this.selected.clear();
    if (layers) this.layers = layers;
    for (const s of this.strokes) this.attach(s);
    this.applyLayerVis();
    this.dirty = true;
    this.emit();
  }

  serializeStrokes(): Stroke[] {
    return this.strokes.map((s) => ({
      ...s,
      pts: s.pts.map((p) => ({ ...p })),
      widths: s.widths.slice(),
      matrix: s.matrix.slice(),
    }));
  }

  screenshot(quality = 0.72): string {
    this.renderer.render(this.scene, this.activeCam());
    return this.renderer.domElement.toDataURL("image/jpeg", quality);
  }
  screenshotPng(): string {
    this.renderer.render(this.scene, this.activeCam());
    return this.renderer.domElement.toDataURL("image/png");
  }

  undoLast() {
    const a = this.undo.pop();
    if (!a) return;
    this.applyInverse(a);
    this.redo.push(a);
    this.dirty = true;
    this.emit();
    this.say("Undo");
  }
  redoLast() {
    const a = this.redo.pop();
    if (!a) return;
    this.applyForward(a);
    this.undo.push(a);
    this.dirty = true;
    this.emit();
    this.say("Redo");
  }

  clearPage() {
    if (!this.strokes.length) return;
    this.pushUndo({
      type: "delete",
      strokes: this.serializeStrokes(),
      index: this.strokes.map((_, i) => i),
    });
    this.clearMeshes();
    this.strokes = [];
    this.selected.clear();
    this.dirty = true;
    this.emit();
    this.say("Page cleared");
  }

  deleteSelected() {
    if (!this.selected.size) return;
    const gone = this.strokes.filter((s) => this.selected.has(s.id));
    const index = gone.map((s) => this.strokes.indexOf(s));
    this.pushUndo({ type: "delete", strokes: gone, index });
    for (const s of gone) this.detach(s.id);
    this.strokes = this.strokes.filter((s) => !this.selected.has(s.id));
    this.selected.clear();
    this.syncGizmo();
    this.dirty = true;
    this.emit();
  }

  duplicateSelected() {
    if (!this.selected.size) return;
    const copies: Stroke[] = [];
    for (const s of this.strokes) {
      if (!this.selected.has(s.id)) continue;
      const c: Stroke = {
        ...s,
        id: uid("s"),
        pts: s.pts.map((p) => ({ x: p.x + 0.25, y: p.y, z: p.z + 0.25 })),
        widths: s.widths.slice(),
        matrix: s.matrix.slice(),
      };
      copies.push(c);
      this.strokes.push(c);
      this.attach(c);
    }
    this.pushUndo({ type: "add", strokes: copies });
    this.selected = new Set(copies.map((c) => c.id));
    this.syncGizmo();
    this.dirty = true;
    this.emit();
    this.say("Duplicated");
  }

  applyJoystick(dx: number, dy: number) {
    if (!this.selected.size) return;
    const ids = [...this.selected];
    const before = ids.map((id) => {
      const s = this.strokes.find((x) => x.id === id)!;
      return s.matrix.slice();
    });
    const cam = this.activeCam();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    cam.matrixWorld.extractBasis(right, up, new THREE.Vector3());
    const k = 0.035;
    for (const id of ids) {
      const mesh = this.meshes.get(id);
      const s = this.strokes.find((x) => x.id === id);
      if (!mesh || !s) continue;
      if (this.transformMode === "move") {
        const move = new THREE.Vector3();
        if (this.axisLock === "x") move.set(dx * k, 0, 0);
        else if (this.axisLock === "y") move.set(0, -dy * k, 0);
        else if (this.axisLock === "z") move.set(0, 0, dx * k);
        else move.copy(right).multiplyScalar(dx * k).addScaledVector(up, -dy * k);
        mesh.position.add(move);
      } else if (this.transformMode === "rotate") {
        const axis =
          this.axisLock === "x"
            ? new THREE.Vector3(1, 0, 0)
            : this.axisLock === "z"
              ? new THREE.Vector3(0, 0, 1)
              : new THREE.Vector3(0, 1, 0);
        mesh.rotateOnWorldAxis(axis, dx * 0.02);
      } else {
        const sc = 1 + dx * 0.012 - dy * 0.012;
        mesh.scale.multiplyScalar(clamp(sc, 0.92, 1.08));
      }
      mesh.updateMatrix();
      s.matrix = mesh.matrix.elements.slice();
    }
    this.syncGizmo();
    this.dirty = true;
    // store last transform as one undo on pointer up via commitTransform
    this._xformBefore ??= before;
    this._xformIds = ids;
  }
  private _xformBefore: number[][] | null = null;
  private _xformIds: string[] = [];
  commitTransform() {
    if (!this._xformBefore || !this._xformIds.length) return;
    const after = this._xformIds.map((id) => {
      const s = this.strokes.find((x) => x.id === id)!;
      return s.matrix.slice();
    });
    this.pushUndo({
      type: "matrix",
      ids: this._xformIds.slice(),
      before: this._xformBefore,
      after,
    });
    this._xformBefore = null;
    this._xformIds = [];
    this.emit();
  }

  liquifyAt(world: THREE.Vector3, dir: THREE.Vector3, radius: number, strength: number) {
    let changed = false;
    for (const s of this.strokes) {
      const layer = this.layers.find((l) => l.id === s.layer);
      if (layer && (!layer.visible || layer.locked)) continue;
      let hit = false;
      for (const p of s.pts) {
        const d = Math.hypot(p.x - world.x, p.y - world.y, p.z - world.z);
        if (d >= radius) continue;
        const fall = (1 - d / radius) ** 2;
        p.x += dir.x * strength * fall;
        p.y += dir.y * strength * fall;
        p.z += dir.z * strength * fall;
        hit = true;
      }
      if (hit) {
        this.rebuildOne(s);
        changed = true;
      }
    }
    if (changed) {
      this.dirty = true;
    }
  }

  // ── camera ────────────────────────────────────────────────────
  private updCam() {
    const { theta, phi, radius, target } = this.cam;
    const p = this.persp;
    const o = this.orthoCam;
    if (this.walk) {
      const cy = Math.cos(this.pitch);
      p.position.copy(this.walkPos);
      p.lookAt(
        this.walkPos.x - Math.sin(this.yaw) * cy,
        this.walkPos.y + Math.sin(this.pitch),
        this.walkPos.z - Math.cos(this.yaw) * cy,
      );
      o.position.copy(p.position);
      o.quaternion.copy(p.quaternion);
    } else {
      const x = target.x + radius * Math.sin(phi) * Math.sin(theta);
      const y = target.y + radius * Math.cos(phi);
      const z = target.z + radius * Math.sin(phi) * Math.cos(theta);
      p.position.set(x, y, z);
      p.lookAt(target);
      o.position.copy(p.position);
      o.lookAt(target);
      const zoom = radius / 12;
      o.zoom = 1 / zoom;
      o.updateProjectionMatrix();
    }
    this.dirty = true;
  }

  private loop = (t: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.lastT ? (t - this.lastT) / 1000 : 0.016);
    this.lastT = t;
    if (this.host.clientWidth !== this.lastW || this.host.clientHeight !== this.lastH) {
      this.resize();
    }
    if (this.walk) this.stepWalk(dt);
    this.renderer.render(this.scene, this.activeCam());
    this.dirty = false;
  };

  private stepWalk(dt: number) {
    const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const r = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    let mx = 0,
      mz = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) mz += 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) mz -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) mx += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) mx -= 1;
    const spd = (this.keys.has("ShiftLeft") ? 8 : 4) * dt;
    this.walkPos.addScaledVector(f, mz * spd);
    this.walkPos.addScaledVector(r, mx * spd);
    if (this.keys.has("KeyE") || this.keys.has("Space")) this.walkPos.y += spd;
    if (this.keys.has("KeyQ") || this.keys.has("ControlLeft")) this.walkPos.y -= spd;
    this.updCam();
  }

  private exposeControlsTest() {
    window.__controlsTest = {
      getYaw: () => this.yaw,
      getSpeed: () => (this.walk ? 1 : 0),
      setKeys: (codes: string[]) => {
        this.keys = new Set(codes);
      },
    };
  }

  // ── surface ───────────────────────────────────────────────────
  private rebuildSurface() {
    while (this.surfGroup.children.length) {
      const c = this.surfGroup.children[0];
      disposeObject(c);
      this.surfGroup.remove(c);
    }
    this.surfMesh = null;
    this.gridMesh = null;
    this.frostMesh = null;
    const kind = this.surface.kind;
    let geo: THREE.BufferGeometry;
    if (kind === "cube") geo = new THREE.BoxGeometry(3, 3, 3, 4, 4, 4);
    else if (kind === "sphere") geo = new THREE.SphereGeometry(1.8, 36, 24);
    else if (kind === "cylinder")
      geo = new THREE.CylinderGeometry(1.4, 1.4, 3.2, 36, 1, false);
    else if (kind === "cone") geo = new THREE.ConeGeometry(1.5, 3.2, 36);
    else if (kind === "torus") geo = new THREE.TorusGeometry(1.6, 0.55, 18, 48);
    else geo = new THREE.PlaneGeometry(12, 12, 1, 1);

    const fill = new THREE.MeshStandardMaterial({
      color: 0xb7a78c,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0,
    });
    this.surfMesh = new THREE.Mesh(geo, fill);
    this.surfMesh.renderOrder = 1;
    this.surfGroup.add(this.surfMesh);

    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 18),
      new THREE.LineBasicMaterial({
        color: 0x7a6a4a,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    wire.renderOrder = 2;
    this.surfGroup.add(wire);

    if (kind === "plane") {
      const gtex = this.makeGridTex();
      const gmat = new THREE.MeshBasicMaterial({
        map: gtex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.gridMesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), gmat);
      this.gridMesh.renderOrder = 2;
      this.gridMesh.visible = this.grid;
      this.surfGroup.add(this.gridMesh);

      this.frostMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 40),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(this.bgHex),
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
          depthTest: true,
        }),
      );
      this.frostMesh.renderOrder = 4;
      this.frostMesh.visible = this.depthCue;
      this.surfGroup.add(this.frostMesh);
    }

    const axes = new THREE.AxesHelper(1.4);
    axes.position.set(0, 0, 0.02);
    this.surfGroup.add(axes);
    this.syncSurf();
  }

  private makeGridTex() {
    const sz = 128;
    const cv = document.createElement("canvas");
    cv.width = sz;
    cv.height = sz;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, sz, sz);
    ctx.fillStyle = "rgba(90,70,40,0.7)";
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.arc(sz, 0, 3, 0, Math.PI * 2);
    ctx.arc(0, sz, 3, 0, Math.PI * 2);
    ctx.arc(sz, sz, 3, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(40, 40);
    tex.anisotropy = 4;
    return tex;
  }

  private syncSurf() {
    const bq = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      PNORMALS[this.surface.plane],
    );
    const eq = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        this.surface.euler.x,
        this.surface.euler.y,
        this.surface.euler.z,
        "XYZ",
      ),
    );
    this.surfGroup.quaternion.copy(eq.multiply(bq));
    this.surfGroup.position.copy(v3(this.surface.pos));
    const sc = this.surface.scale;
    this.surfGroup.scale.set(sc, sc, sc);
    this.dirty = true;
  }

  surfaceUp(): THREE.Vector3 {
    return new THREE.Vector3(0, 0, 1).applyQuaternion(this.surfGroup.quaternion);
  }

  // ── hit ───────────────────────────────────────────────────────
  private setNdc(cx: number, cy: number) {
    const r = this.rect;
    this.ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  }

  hitSurface(cx: number, cy: number): THREE.Vector3 | null {
    if (!this.surfMesh) return null;
    this.setNdc(cx, cy);
    this.ray.setFromCamera(this.ndc, this.activeCam());
    const hits = this.ray.intersectObject(this.surfMesh, false);
    if (hits[0]) return hits[0].point.clone();
    // Infinite plane fallback so drawing doesn't die at the mesh edge
    const n = this.surfaceUp();
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      n,
      this.surfGroup.position,
    );
    const out = new THREE.Vector3();
    if (this.ray.ray.intersectPlane(plane, out)) return out;
    return null;
  }

  private hitStroke(cx: number, cy: number): Stroke | null {
    this.setNdc(cx, cy);
    this.ray.setFromCamera(this.ndc, this.activeCam());
    const objs = [...this.meshes.values()];
    const hits = this.ray.intersectObjects(objs, true);
    if (!hits.length) return null;
    let o: THREE.Object3D | null = hits[0].object;
    while (o && !o.userData.sid) o = o.parent;
    if (!o) return null;
    return this.strokes.find((s) => s.id === o!.userData.sid) ?? null;
  }

  // ── strokes ───────────────────────────────────────────────────
  private attach(s: Stroke) {
    const mesh = buildStrokeMesh(s, this.surfaceUp());
    if (!mesh) return;
    mesh.userData.sid = s.id;
    mesh.traverse((c) => {
      c.userData.sid = s.id;
    });
    const m = new THREE.Matrix4().fromArray(s.matrix);
    mesh.matrixAutoUpdate = true;
    m.decompose(mesh.position, mesh.quaternion, mesh.scale);
    this.strokeRoot.add(mesh);
    this.meshes.set(s.id, mesh);
  }
  private detach(id: string) {
    const m = this.meshes.get(id);
    if (m) {
      this.strokeRoot.remove(m);
      disposeObject(m);
      this.meshes.delete(id);
    }
  }
  private rebuildOne(s: Stroke) {
    this.detach(s.id);
    this.attach(s);
  }
  private clearMeshes() {
    for (const id of [...this.meshes.keys()]) this.detach(id);
  }
  private applyLayerVis() {
    for (const s of this.strokes) {
      const m = this.meshes.get(s.id);
      const layer = this.layers.find((l) => l.id === s.layer);
      if (m) m.visible = !layer || layer.visible;
    }
    this.dirty = true;
  }

  private pushUndo(a: UndoItem) {
    this.undo.push(a);
    if (this.undo.length > 80) this.undo.shift();
    this.redo.length = 0;
  }
  private applyInverse(a: UndoItem) {
    if (a.type === "add") {
      for (const s of a.strokes) {
        this.strokes = this.strokes.filter((x) => x.id !== s.id);
        this.detach(s.id);
      }
    } else if (a.type === "delete") {
      a.strokes.forEach((s, i) => {
        const idx = a.index[i] ?? this.strokes.length;
        this.strokes.splice(idx, 0, s);
        this.attach(s);
      });
    } else if (a.type === "replace") {
      this.clearMeshes();
      this.strokes = a.before.map((s) => ({ ...s, pts: s.pts.map((p) => ({ ...p })) }));
      for (const s of this.strokes) this.attach(s);
    } else if (a.type === "matrix") {
      a.ids.forEach((id, i) => {
        const s = this.strokes.find((x) => x.id === id);
        const mesh = this.meshes.get(id);
        if (!s || !mesh) return;
        s.matrix = a.before[i].slice();
        const m = new THREE.Matrix4().fromArray(s.matrix);
        m.decompose(mesh.position, mesh.quaternion, mesh.scale);
      });
    }
    this.applyLayerVis();
  }
  private applyForward(a: UndoItem) {
    if (a.type === "add") {
      for (const s of a.strokes) {
        this.strokes.push(s);
        this.attach(s);
      }
    } else if (a.type === "delete") {
      for (const s of a.strokes) {
        this.strokes = this.strokes.filter((x) => x.id !== s.id);
        this.detach(s.id);
      }
    } else if (a.type === "replace") {
      this.clearMeshes();
      this.strokes = a.after.map((s) => ({ ...s, pts: s.pts.map((p) => ({ ...p })) }));
      for (const s of this.strokes) this.attach(s);
    } else if (a.type === "matrix") {
      a.ids.forEach((id, i) => {
        const s = this.strokes.find((x) => x.id === id);
        const mesh = this.meshes.get(id);
        if (!s || !mesh) return;
        s.matrix = a.after[i].slice();
        const m = new THREE.Matrix4().fromArray(s.matrix);
        m.decompose(mesh.position, mesh.quaternion, mesh.scale);
      });
    }
    this.applyLayerVis();
  }

  private addStrokeObj(s: Stroke) {
    this.strokes.push(s);
    this.attach(s);
  }

  private mirrorStrokes(base: Stroke): Stroke[] {
    if (this.symmetry.mode === "off") return [base];
    const out = [base];
    const origin = v3(this.surface.pos);
    const q = this.surfGroup.quaternion;
    const inv = q.clone().invert();
    const axes: THREE.Vector3[] = [];
    if (this.symmetry.mode === "x") axes.push(new THREE.Vector3(1, 0, 0));
    else if (this.symmetry.mode === "y") axes.push(new THREE.Vector3(0, 1, 0));
    else if (this.symmetry.mode === "z") axes.push(new THREE.Vector3(0, 0, 1));
    else {
      const n = Math.max(2, this.symmetry.count);
      for (let i = 1; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        // rotate around surface normal
        const copies = this.rotateStroke(base, origin, this.surfaceUp(), a);
        out.push(copies);
      }
      return out;
    }
    for (const ax of axes) {
      const worldAx = ax.clone().applyQuaternion(q);
      const copy: Stroke = {
        ...base,
        id: uid("s"),
        pts: base.pts.map((p) => {
          const local = v3(p).sub(origin).applyQuaternion(inv);
          if (ax.x) local.x *= -1;
          if (ax.y) local.y *= -1;
          if (ax.z) local.z *= -1;
          return fromV3(local.applyQuaternion(q).add(origin));
        }),
        widths: base.widths.slice(),
        matrix: IDENTITY.slice(),
      };
      void worldAx;
      out.push(copy);
    }
    return out;
  }

  private rotateStroke(
    base: Stroke,
    origin: THREE.Vector3,
    axis: THREE.Vector3,
    angle: number,
  ): Stroke {
    const q = new THREE.Quaternion().setFromAxisAngle(axis, angle);
    return {
      ...base,
      id: uid("s"),
      pts: base.pts.map((p) =>
        fromV3(v3(p).sub(origin).applyQuaternion(q).add(origin)),
      ),
      widths: base.widths.slice(),
      matrix: IDENTITY.slice(),
    };
  }

  private finalizeStroke(pts: Vec3[], widths: number[]) {
    if (pts.length < 2) return;
    const def = brushById(this.brush);
    const base: Stroke = {
      id: uid("s"),
      pts,
      widths,
      color: this.color,
      opacity: this.opacity,
      size: this.size,
      brush: this.brush,
      layer: this.layer,
      flat: def.flat,
      matrix: IDENTITY.slice(),
    };
    const all = this.mirrorStrokes(base);
    for (const s of all) this.addStrokeObj(s);
    this.pushUndo({ type: "add", strokes: all });
    this.dirty = true;
    this.emit();
  }

  private refreshLive() {
    while (this.liveGroup.children.length) {
      const c = this.liveGroup.children[0];
      disposeObject(c);
      this.liveGroup.remove(c);
    }
    if (this.raw.length < 2) return;
    const pts = this.raw.map((r) => fromV3(r.p));
    const widths = this.raw.map((r) => r.w);
    const def = brushById(this.brush);
    const mesh = buildStrokeMesh(
      {
        pts,
        widths,
        color: this.color,
        opacity: this.opacity,
        size: this.size,
        brush: this.brush,
        flat: def.flat,
      },
      this.surfaceUp(),
    );
    if (mesh) this.liveGroup.add(mesh);
    this.dirty = true;
  }

  // ── input ─────────────────────────────────────────────────────
  private bind() {
    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointercancel", this.onUp);
    el.addEventListener("pointerleave", this.onUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    window.addEventListener("resize", this.onWinResize);
  }

  private onWinResize = () => this.resize();

  private onKey = (e: KeyboardEvent) => {
    if (e.repeat && e.code !== "KeyW" && e.code !== "KeyA" && e.code !== "KeyS" && e.code !== "KeyD")
      return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    this.keys.add(e.code);
    const meta = e.metaKey || e.ctrlKey;
    if (meta && e.code === "KeyZ") {
      e.preventDefault();
      if (e.shiftKey) this.redoLast();
      else this.undoLast();
      return;
    }
    if (meta && e.code === "KeyY") {
      e.preventDefault();
      this.redoLast();
      return;
    }
    if (e.code === "KeyB") this.setTool("draw");
    if (e.code === "KeyE" && !this.walk) this.setTool("erase");
    if (e.code === "KeyV") this.setTool("select");
    if (e.code === "KeyU") this.setTool("liquify");
    if (e.code === "KeyO") this.setTool("orbit");
    if (e.code === "KeyG") this.setTool("pan");
    if (e.code === "KeyF") this.resetView();
    if (e.code === "KeyH") this.emit();
    if (e.code === "BracketLeft") this.setSize(this.size * 0.85);
    if (e.code === "BracketRight") this.setSize(this.size * 1.15);
    if (e.code === "Delete" || e.code === "Backspace") this.deleteSelected();
    if (e.code === "KeyD" && e.altKey) {
      e.preventDefault();
      this.duplicateSelected();
    }
    if (e.code === "Digit1") this.presetView("front");
    if (e.code === "Digit2") this.presetView("top");
    if (e.code === "Digit3") this.presetView("iso");
    if (e.code === "Digit0") this.resetView();
    if (e.code === "Tab") {
      e.preventDefault();
      this.setOrtho(!this.cam.ortho);
    }
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };
  private onBlur = () => this.keys.clear();

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (this.walk) {
      this.walkPos.addScaledVector(
        new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)),
        -e.deltaY * 0.004,
      );
      this.updCam();
      return;
    }
    this.cam.radius = clamp(this.cam.radius + e.deltaY * 0.012, 1.2, 48);
    this.updCam();
  };

  private isDrawPointer(e: PointerEvent) {
    if (e.pointerType === "pen") return true;
    if (e.pointerType === "mouse" && e.button === 0 && !e.altKey && !this.keys.has("Space")) {
      return this.tool !== "orbit" && this.tool !== "pan";
    }
    if (e.pointerType === "touch") return this.fingerPen && this.pointers.size <= 1;
    return false;
  }

  private onDown = (e: PointerEvent) => {
    this.rect = this.renderer.domElement.getBoundingClientRect();
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      /* */
    }
    if (this.walk && e.pointerType !== "touch") {
      this.pointer.down = true;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      return;
    }
    if (this.pointers.size === 2) {
      this.cancelDraw();
      const pts = [...this.pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      this.gesture = {
        kind: "pinch",
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
        dist,
        theta: this.cam.theta,
        phi: this.cam.phi,
        radius: this.cam.radius,
        target: this.cam.target.clone(),
      };
      return;
    }
    if (e.button === 1 || e.button === 2 || this.tool === "orbit" || this.tool === "pan" || e.altKey) {
      this.gesture = {
        kind: this.tool === "pan" || e.button === 1 ? "pan" : "orbit",
        x: e.clientX,
        y: e.clientY,
        dist: 0,
        theta: this.cam.theta,
        phi: this.cam.phi,
        radius: this.cam.radius,
        target: this.cam.target.clone(),
      };
      return;
    }
    if (this.tool === "select") {
      const hit = this.hitStroke(e.clientX, e.clientY);
      if (hit) {
        if (!e.shiftKey) this.selected.clear();
        if (this.selected.has(hit.id)) this.selected.delete(hit.id);
        else this.selected.add(hit.id);
      } else if (!e.shiftKey) this.selected.clear();
      this.syncGizmo();
      this.emit();
      this.pointer.down = true;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      return;
    }
    if (this.tool === "erase") {
      const hit = this.hitStroke(e.clientX, e.clientY);
      if (hit) {
        const idx = this.strokes.indexOf(hit);
        this.pushUndo({ type: "delete", strokes: [hit], index: [idx] });
        this.strokes = this.strokes.filter((s) => s.id !== hit.id);
        this.detach(hit.id);
        this.dirty = true;
        this.emit();
      }
      this.pointer.down = true;
      return;
    }
    if (this.tool === "liquify") {
      const p = this.hitSurface(e.clientX, e.clientY);
      this.liquifyPrev = p;
      this.liquifyBefore = this.serializeStrokes();
      this.pointer.down = true;
      return;
    }
    if (this.tool === "shape") {
      const p = this.hitSurface(e.clientX, e.clientY);
      this.shapeStart = p;
      this.pointer.down = true;
      return;
    }
    if (this.tool === "draw" || this.isDrawPointer(e)) {
      const p = this.hitSurface(e.clientX, e.clientY);
      if (!p) return;
      this.drawing = true;
      this.raw = [];
      this.lazy = p.clone();
      this.addRaw(p, e);
      this.pointer.down = true;
    }
  };

  private onMove = (e: PointerEvent) => {
    if (this.pointers.has(e.pointerId))
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.walk && this.pointer.down && this.pointers.size === 1) {
      this.yaw -= e.movementX * 0.005;
      this.pitch = clamp(this.pitch - e.movementY * 0.005, -1.4, 1.4);
      this.updCam();
      return;
    }

    if (this.gesture && this.pointers.size >= 2) {
      const pts = [...this.pointers.values()];
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const g = this.gesture;
      this.cam.theta = g.theta - (mx - g.x) * 0.008;
      this.cam.phi = clamp(g.phi - (my - g.y) * 0.006, 0.08, Math.PI - 0.08);
      if (g.dist > 8) this.cam.radius = clamp(g.radius * (g.dist / dist), 1.2, 48);
      this.updCam();
      return;
    }
    if (this.gesture && this.pointers.size === 1) {
      const dx = e.clientX - this.gesture.x;
      const dy = e.clientY - this.gesture.y;
      if (this.gesture.kind === "orbit") {
        this.cam.theta = this.gesture.theta - dx * 0.008;
        this.cam.phi = clamp(this.gesture.phi - dy * 0.006, 0.08, Math.PI - 0.08);
      } else {
        const cam = this.activeCam();
        const right = new THREE.Vector3();
        const up = new THREE.Vector3();
        cam.matrixWorld.extractBasis(right, up, new THREE.Vector3());
        const k = this.cam.radius * 0.0022;
        this.cam.target.copy(this.gesture.target).addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
      }
      this.updCam();
      return;
    }

    if (this.tool === "erase" && this.pointer.down) {
      const hit = this.hitStroke(e.clientX, e.clientY);
      if (hit) {
        const idx = this.strokes.indexOf(hit);
        this.pushUndo({ type: "delete", strokes: [hit], index: [idx] });
        this.strokes = this.strokes.filter((s) => s.id !== hit.id);
        this.detach(hit.id);
        this.dirty = true;
        this.emit();
      }
      return;
    }
    if (this.tool === "liquify" && this.pointer.down) {
      const p = this.hitSurface(e.clientX, e.clientY);
      if (p && this.liquifyPrev) {
        const dir = p.clone().sub(this.liquifyPrev);
        if (dir.length() > 0.0001) {
          this.liquifyAt(p, dir.normalize(), this.size * 0.55, this.size * 0.08);
        }
        this.liquifyPrev = p;
      }
      return;
    }
    if (this.tool === "shape" && this.pointer.down && this.shapeStart) {
      const p = this.hitSurface(e.clientX, e.clientY);
      if (!p) return;
      this.raw = this.shapePts(this.shapeStart, p).map((pt) => ({ p: pt, w: 1 }));
      this.refreshLive();
      return;
    }
    if (this.drawing) {
      const p = this.hitSurface(e.clientX, e.clientY);
      if (!p) return;
      const def = brushById(this.brush);
      if (!this.lazy) this.lazy = p.clone();
      this.lazy.lerp(p, 0.38);
      this.addRaw(this.lazy.clone(), e);
      if (this.raw.length % 2 === 0) this.refreshLive();
      void def;
    }
  };

  private onUp = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.gesture = null;
    if (this.walk) {
      this.pointer.down = false;
      return;
    }
    if (this.tool === "select") {
      this.pointer.down = false;
      this.commitTransform();
      return;
    }
    if (this.tool === "liquify") {
      this.pointer.down = false;
      this.liquifyPrev = null;
      if (this.liquifyBefore) {
        this.pushUndo({
          type: "replace",
          before: this.liquifyBefore,
          after: this.serializeStrokes(),
        });
        this.liquifyBefore = null;
        this.emit();
      }
      return;
    }
    if (this.tool === "shape" && this.shapeStart) {
      if (this.raw.length >= 2) {
        this.finalizeStroke(
          this.raw.map((r) => fromV3(r.p)),
          this.raw.map((r) => r.w),
        );
      }
      this.shapeStart = null;
      this.raw = [];
      this.refreshLive();
      this.pointer.down = false;
      return;
    }
    if (this.drawing) {
      this.drawing = false;
      if (this.raw.length >= 2) {
        this.finalizeStroke(
          this.raw.map((r) => fromV3(r.p)),
          this.raw.map((r) => r.w),
        );
      }
      this.raw = [];
      this.lazy = null;
      this.refreshLive();
    }
    this.pointer.down = false;
  };

  private cancelDraw() {
    this.drawing = false;
    this.raw = [];
    this.lazy = null;
    this.refreshLive();
  }

  private addRaw(p: THREE.Vector3, e: PointerEvent) {
    const def = brushById(this.brush);
    let pressure = e.pressure > 0 && e.pointerType === "pen" ? e.pressure : 0.7;
    if (!this.pressureOn) pressure = 1;
    const now = performance.now();
    const dt = Math.max(1, now - (this.lastT || now));
    const last = this.raw[this.raw.length - 1];
    const dist = last ? p.distanceTo(last.p) : 0;
    const vel = dist / (dt * 0.06);
    this.lastVel = vel;
    const taper = def.taper ? clamp(1 - vel * def.taper * 0.12, 0.35, 1) : 1;
    let w = (0.35 + pressure * 0.65 * Math.max(def.pressure, 0.001)) * taper;
    if (def.pressure === 0) w = 1;
    if (this.tiltOn && def.tilt > 0 && "tiltX" in e) {
      const mag = Math.hypot(e.tiltX || 0, e.tiltY || 0) / 90;
      w *= 1 + mag * def.tilt * 0.6;
    }
    if (def.jitter > 0) {
      p.x += (Math.random() - 0.5) * def.jitter * this.size;
      p.y += (Math.random() - 0.5) * def.jitter * this.size;
      p.z += (Math.random() - 0.5) * def.jitter * this.size;
    }
    if (last && dist < 0.008) return;
    this.raw.push({ p: p.clone(), w });
  }

  private shapePts(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3[] {
    const kind = this.shape;
    const pts: THREE.Vector3[] = [];
    if (kind === "line") {
      for (let i = 0; i <= 12; i++) pts.push(a.clone().lerp(b, i / 12));
      return pts;
    }
    const mid = a.clone().lerp(b, 0.5);
    const q = this.surfGroup.quaternion.clone().invert();
    const la = a.clone().sub(this.surfGroup.position).applyQuaternion(q);
    const lb = b.clone().sub(this.surfGroup.position).applyQuaternion(q);
    const qf = this.surfGroup.quaternion;
    const origin = this.surfGroup.position;
    const toW = (x: number, y: number, z: number) =>
      new THREE.Vector3(x, y, z).applyQuaternion(qf).add(origin);
    if (kind === "rect") {
      const x0 = la.x,
        y0 = la.y,
        x1 = lb.x,
        y1 = lb.y,
        z = (la.z + lb.z) / 2;
      const corners = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
        [x0, y0],
      ];
      for (let i = 0; i < 4; i++) {
        const p0 = toW(corners[i][0], corners[i][1], z);
        const p1 = toW(corners[i + 1][0], corners[i + 1][1], z);
        for (let k = 0; k <= 8; k++) pts.push(p0.clone().lerp(p1, k / 8));
      }
      return pts;
    }
    const rx = (lb.x - la.x) / 2;
    const ry = (lb.y - la.y) / 2;
    const cx = (la.x + lb.x) / 2;
    const cy = (la.y + lb.y) / 2;
    const z = (la.z + lb.z) / 2;
    const n = 48;
    const maxA = kind === "arc" ? Math.PI : Math.PI * 2;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * maxA;
      const x = cx + Math.cos(t) * (kind === "circle" ? Math.max(Math.abs(rx), Math.abs(ry)) : rx);
      const y = cy + Math.sin(t) * (kind === "circle" ? Math.max(Math.abs(rx), Math.abs(ry)) : ry);
      pts.push(toW(x, y, z));
    }
    void mid;
    return pts;
  }

  private syncGizmo() {
    while (this.gizmo.children.length) this.gizmo.remove(this.gizmo.children[0]);
    if (!this.selected.size) return;
    const box = new THREE.Box3();
    for (const id of this.selected) {
      const m = this.meshes.get(id);
      if (m) box.expandByObject(m);
    }
    if (box.isEmpty()) return;
    const helper = new THREE.Box3Helper(box, new THREE.Color("#2F5D50"));
    this.gizmo.add(helper);
    this.dirty = true;
  }

  private clearSelection() {
    this.selected.clear();
    this.syncGizmo();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener("pointerdown", this.onDown);
    el.removeEventListener("pointermove", this.onMove);
    el.removeEventListener("pointerup", this.onUp);
    el.removeEventListener("pointercancel", this.onUp);
    el.removeEventListener("pointerleave", this.onUp);
    el.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    window.removeEventListener("resize", this.onWinResize);
    this.clearMeshes();
    this.renderer.dispose();
    el.remove();
    if (window.__controlsTest) delete window.__controlsTest;
  }
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      setKeys?: (codes: string[]) => void;
    };
  }
}

export function applyProjectSurface(engine: SketchEngine, p: Project) {
  engine.surface = { ...p.surface };
  engine.cam.theta = p.camera.theta;
  engine.cam.phi = p.camera.phi;
  engine.cam.radius = p.camera.radius;
  engine.cam.target.copy(v3(p.camera.target));
  engine.cam.ortho = p.camera.ortho;
  engine.setBg(p.bg);
  engine.setLayers(p.layers.map((l) => ({ ...l })));
  const page = p.pages[p.currentPage] ?? p.pages[0];
  engine.loadStrokes(page?.strokes ?? [], p.layers);
}
