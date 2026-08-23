import * as THREE from "three";
import { brushById } from "./brushes";
import type { BrushId, Stroke, Vec3 } from "./types";

const matCache = new Map<string, THREE.MeshStandardMaterial>();

export function strokeMat(
  color: string,
  opacity: number,
  unlit: boolean,
): THREE.MeshStandardMaterial {
  const key = `${color}|${opacity.toFixed(3)}|${unlit ? 1 : 0}`;
  let m = matCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({
    color,
    roughness: unlit ? 1 : 0.82,
    metalness: 0,
    transparent: opacity < 0.98,
    opacity,
    depthWrite: opacity > 0.85,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    emissive: unlit ? color : "#000000",
    emissiveIntensity: unlit ? 0.15 : 0,
  });
  matCache.set(key, m);
  return m;
}

function toV3(p: Vec3) {
  return new THREE.Vector3(p.x, p.y, p.z);
}

function filterPts(pts: Vec3[], widths: number[]) {
  const f: THREE.Vector3[] = [toV3(pts[0])];
  const w: number[] = [widths[0] ?? 1];
  for (let i = 1; i < pts.length; i++) {
    const v = toV3(pts[i]);
    if (f[f.length - 1].distanceTo(v) > 0.004) {
      f.push(v);
      w.push(widths[i] ?? w[w.length - 1]);
    }
  }
  return { f, w };
}

export function buildStrokeMesh(
  stroke: Pick<
    Stroke,
    "pts" | "widths" | "color" | "opacity" | "size" | "brush" | "flat"
  >,
  facingDirection?: THREE.Vector3,
): THREE.Group | null {
  if (stroke.pts.length < 2) return null;
  const { f, w } = filterPts(stroke.pts, stroke.widths);
  if (f.length < 2) return null;
  const def = brushById(stroke.brush as BrushId);
  const flat = stroke.flat || def.flat;
  const mat = strokeMat(stroke.color, stroke.opacity * def.flow, false);
  const group = new THREE.Group();
  const mesh = flat
    ? buildRibbon(f, w, stroke.size * def.sizeMul, mat, facingDirection)
    : buildTube(f, w, stroke.size * def.sizeMul, mat);
  if (!mesh) return null;
  group.add(mesh);
  if (!flat) {
    const r0 = (w[0] ?? 1) * stroke.size * def.sizeMul * 0.011;
    const r1 = (w[w.length - 1] ?? 1) * stroke.size * def.sizeMul * 0.011;
    const capMat = mat;
    const c0 = new THREE.Mesh(new THREE.SphereGeometry(r0, 8, 6), capMat);
    c0.position.copy(f[0]);
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(r1, 8, 6), capMat);
    c1.position.copy(f[f.length - 1]);
    group.add(c0, c1);
  }
  group.userData.strokeId = true;
  return group;
}

function buildTube(
  f: THREE.Vector3[],
  w: number[],
  size: number,
  mat: THREE.Material,
): THREE.Mesh | null {
  try {
    const curve = new THREE.CatmullRomCurve3(f);
    const n = f.length;
    const segs = Math.max(n * 3, 12);
    const radSeg = 6;
    const baseR = size * 0.011;
    const geo = new THREE.TubeGeometry(curve, segs, baseR, radSeg, false);
    const pa = geo.attributes.position;
    const rc2 = segs + 1;
    for (let ring = 0; ring < rc2; ring++) {
      const t = ring / (rc2 - 1);
      const vIdx = Math.min(Math.floor(t * (n - 1)), n - 1);
      const sc = Math.max(0.18, w[vIdx] ?? 1);
      const rs = ring * radSeg;
      let cx = 0,
        cy = 0,
        cz = 0,
        cnt = 0;
      for (let s = 0; s < radSeg; s++) {
        const vi = rs + s;
        if (vi >= pa.count) break;
        cx += pa.getX(vi);
        cy += pa.getY(vi);
        cz += pa.getZ(vi);
        cnt++;
      }
      if (cnt > 0) {
        cx /= cnt;
        cy /= cnt;
        cz /= cnt;
      }
      for (let s = 0; s < radSeg; s++) {
        const vi = rs + s;
        if (vi >= pa.count) break;
        pa.setXYZ(
          vi,
          cx + (pa.getX(vi) - cx) * sc,
          cy + (pa.getY(vi) - cy) * sc,
          cz + (pa.getZ(vi) - cz) * sc,
        );
      }
    }
    pa.needsUpdate = true;
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 1;
    m.castShadow = false;
    return m;
  } catch {
    return null;
  }
}

const ribbonVert = /* glsl */ `
  attribute float aSide;
  attribute float aWidth;
  attribute vec3 aTangent;
  uniform vec3 uCamPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 toCam = normalize(uCamPos - position);
    vec3 side = normalize(cross(aTangent, toCam));
    if (length(side) < 0.001) side = vec3(1.0, 0.0, 0.0);
    vec3 pos = position + side * aSide * aWidth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;
const ribbonFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    gl_FragColor = vec4(uColor, uOpacity * max(edge, 0.35));
  }
`;

function ribbonMat(color: string, opacity: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCamPos: { value: new THREE.Vector3() },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: ribbonVert,
    fragmentShader: ribbonFrag,
    transparent: true,
    depthWrite: opacity > 0.85,
    side: THREE.DoubleSide,
  });
}

function buildRibbon(
  f: THREE.Vector3[],
  w: number[],
  size: number,
  mat: THREE.Material,
  _facingDirection?: THREE.Vector3,
): THREE.Mesh | null {
  const curve = new THREE.CatmullRomCurve3(f);
  const n = f.length;
  const segs = Math.max(n * 3, 12);
  const baseR = size * 0.044;
  const pos: number[] = [];
  const sideA: number[] = [];
  const widthA: number[] = [];
  const tang: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const std = mat as THREE.MeshStandardMaterial;
  const color = std.color ? `#${std.color.getHexString()}` : "#1A1814";
  const opacity = std.opacity ?? 1;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const vIdx = Math.min(Math.floor(t * (n - 1)), n - 1);
    const sc = Math.max(0.18, w[vIdx] ?? 1);
    const ww = baseR * sc;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    pos.push(pt.x, pt.y, pt.z, pt.x, pt.y, pt.z);
    sideA.push(1, -1);
    widthA.push(ww, ww);
    tang.push(tan.x, tan.y, tan.z, tan.x, tan.y, tan.z);
    uv.push(t, 1, t, 0);
  }
  for (let i = 0; i < segs; i++) {
    const b = i * 2;
    idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aSide", new THREE.Float32BufferAttribute(sideA, 1));
  geo.setAttribute("aWidth", new THREE.Float32BufferAttribute(widthA, 1));
  geo.setAttribute("aTangent", new THREE.Float32BufferAttribute(tang, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, ribbonMat(color, opacity));
  m.renderOrder = 1;
  m.userData.ribbon = true;
  return m;
}

export function syncRibbonCamera(root: THREE.Object3D, cam: THREE.Camera) {
  const pos = cam.position;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const mat = mesh.material as THREE.ShaderMaterial | undefined;
    if (mesh.userData.ribbon && mat?.uniforms?.uCamPos) mat.uniforms.uCamPos.value.copy(pos);
  });
}

export function disposeObject(obj: THREE.Object3D) {
  obj.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
  });
}
