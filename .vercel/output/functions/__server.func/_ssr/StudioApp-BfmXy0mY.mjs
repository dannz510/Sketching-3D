import { i as __toESM } from "../_runtime.mjs";
import { L as require_react, R as require_jsx_runtime, _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as Quaternion, B as Vector2, C as Mesh, D as PerspectiveCamera, E as OrthographicCamera, F as Scene, I as ShaderMaterial, L as SphereGeometry, M as RepeatWrapping, N as RingGeometry, O as Plane, P as SRGBColorSpace, R as TorusGeometry, S as Matrix4, T as MeshStandardMaterial, V as Vector3, _ as Float32BufferAttribute, a as Box3Helper, b as LineBasicMaterial, c as CanvasTexture, d as Color, f as ConeGeometry, g as Euler, h as EdgesGeometry, i as Box3, j as Raycaster, k as PlaneGeometry, l as CatmullRomCurve3, m as DirectionalLight, o as BoxGeometry, p as CylinderGeometry, r as WebGLRenderer, s as BufferGeometry, u as CircleGeometry, v as Group, w as MeshBasicMaterial, x as LineSegments, y as HemisphereLight, z as TubeGeometry } from "../_libs/three.mjs";
import { _ as readJsonFile, a as clamp, b as uid, c as emptyProject, d as exportPng, f as exportProjectJson, g as readDataUrl, h as loadSettings, i as PALETTE, l as exportGltf, m as loadProject, n as DEFAULT_LAYERS, o as cn, r as IDENTITY, t as Button, u as exportObj, v as saveProject, y as saveSettings } from "./export-Cwp8mnSP.mjs";
import { A as Box, C as EyeOff, D as Cuboid, E as Cylinder, O as Copy, S as Eye, T as Download, _ as Move, a as Triangle, b as House, c as Square, d as Scan, f as RotateCcw, g as Orbit, h as PenLine, i as Undo2, j as Aperture, k as Circle, l as Spline, m as Plus, n as WandSparkles, p as Redo2, r as Upload, s as Trash2, t as X, u as Settings, v as Minus, w as Eraser, x as FlipHorizontal2, y as Layers } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StudioApp-BfmXy0mY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function hsvToHex(h, s, v) {
	const f = (n) => {
		const k = (n + h / 60) % 6;
		return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
	};
	return "#" + [
		Math.round(f(5) * 255),
		Math.round(f(3) * 255),
		Math.round(f(1) * 255)
	].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function hexToHsv(hex) {
	const h = hex.replace("#", "");
	const r = parseInt(h.slice(0, 2), 16) / 255;
	const g = parseInt(h.slice(2, 4), 16) / 255;
	const b = parseInt(h.slice(4, 6), 16) / 255;
	const max = Math.max(r, g, b);
	const d = max - Math.min(r, g, b);
	let hue = 0;
	if (d) {
		if (max === r) hue = (g - b) / d % 6;
		else if (max === g) hue = (b - r) / d + 2;
		else hue = (r - g) / d + 4;
		hue *= 60;
		if (hue < 0) hue += 360;
	}
	const s = max === 0 ? 0 : d / max;
	return [
		hue,
		s,
		max
	];
}
function ColorWheel({ color, onChange }) {
	const ref = (0, import_react.useRef)(null);
	const [h, s, v] = hexToHsv(color.length === 7 ? color : "#1A1814");
	(0, import_react.useEffect)(() => {
		const cv = ref.current;
		if (!cv) return;
		const ctx = cv.getContext("2d");
		if (!ctx) return;
		const dpr = Math.min(devicePixelRatio, 2);
		const size = 168;
		cv.width = size * dpr;
		cv.height = size * dpr;
		cv.style.width = "168px";
		cv.style.height = "168px";
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const cx = size / 2, cy = size / 2, r = 74;
		ctx.clearRect(0, 0, size, size);
		for (let a = 0; a < 360; a++) {
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			ctx.arc(cx, cy, r, (a - 90) * Math.PI / 180, (a - 89) * Math.PI / 180);
			ctx.closePath();
			ctx.fillStyle = hsvToHex(a, 1, 1);
			ctx.fill();
		}
		ctx.globalCompositeOperation = "destination-out";
		ctx.beginPath();
		ctx.arc(cx, cy, 48, 0, Math.PI * 2);
		ctx.fill();
		ctx.globalCompositeOperation = "source-over";
		const sq = 56;
		const img = ctx.createImageData(sq, sq);
		for (let y = 0; y < sq; y++) for (let x = 0; x < sq; x++) {
			const ss = x / 55;
			const vv = 1 - y / 55;
			const hex = hsvToHex(h, ss, vv);
			const i = (y * sq + x) * 4;
			img.data[i] = parseInt(hex.slice(1, 3), 16);
			img.data[i + 1] = parseInt(hex.slice(3, 5), 16);
			img.data[i + 2] = parseInt(hex.slice(5, 7), 16);
			img.data[i + 3] = 255;
		}
		const off = document.createElement("canvas");
		off.width = sq;
		off.height = sq;
		off.getContext("2d").putImageData(img, 0, 0);
		ctx.drawImage(off, cx - sq / 2, cy - sq / 2, sq, sq);
		const ang = (h - 90) * Math.PI / 180;
		const rr = 61;
		ctx.beginPath();
		ctx.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 6, 0, Math.PI * 2);
		ctx.strokeStyle = "#fff";
		ctx.lineWidth = 2;
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(cx - sq / 2 + s * sq, cy - sq / 2 + (1 - v) * sq, 5, 0, Math.PI * 2);
		ctx.strokeStyle = v > .5 ? "#111" : "#fff";
		ctx.lineWidth = 2;
		ctx.stroke();
	}, [
		h,
		s,
		v
	]);
	function pick(e) {
		const b = ref.current.getBoundingClientRect();
		const x = e.clientX - b.left;
		const y = e.clientY - b.top;
		const cx = 84, cy = 84;
		const dx = x - cx, dy = y - cy;
		const dist = Math.hypot(dx, dy);
		if (dist > 48 && dist < 78) {
			let ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
			if (ang < 0) ang += 360;
			onChange(hsvToHex(ang, s, v));
			return;
		}
		const sq = 56;
		const sx = x - (cx - sq / 2);
		const sy = y - (cy - sq / 2);
		if (sx >= 0 && sy >= 0 && sx <= sq && sy <= sq) onChange(hsvToHex(h, sx / sq, 1 - sy / sq));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "mx-auto block touch-none",
		onPointerDown: pick,
		onPointerMove: (e) => {
			if (e.buttons) pick(e);
		}
	});
}
var BRUSHES = [
	{
		id: "ink",
		name: "Ink",
		blurb: "Round nib with pressure",
		flat: false,
		pressure: .85,
		tilt: 0,
		taper: .45,
		flow: 1,
		jitter: 0,
		sizeMul: 1
	},
	{
		id: "pencil",
		name: "Pencil",
		blurb: "Grainy, light, velocity-thin",
		flat: false,
		pressure: .7,
		tilt: .15,
		taper: .7,
		flow: .72,
		jitter: .012,
		sizeMul: .85
	},
	{
		id: "marker",
		name: "Marker",
		blurb: "Flat chisel, even fill",
		flat: true,
		pressure: .35,
		tilt: .4,
		taper: .15,
		flow: .92,
		jitter: 0,
		sizeMul: 1.35
	},
	{
		id: "brush",
		name: "Brush",
		blurb: "Soft watercolor edge",
		flat: false,
		pressure: 1,
		tilt: .25,
		taper: .8,
		flow: .55,
		jitter: .006,
		sizeMul: 1.5
	},
	{
		id: "airbrush",
		name: "Air",
		blurb: "Soft spray, builds up",
		flat: false,
		pressure: .9,
		tilt: 0,
		taper: .2,
		flow: .28,
		jitter: .03,
		sizeMul: 2.2
	},
	{
		id: "calligraphy",
		name: "Nib",
		blurb: "Tilt-aware ribbon",
		flat: true,
		pressure: .6,
		tilt: 1,
		taper: .2,
		flow: 1,
		jitter: 0,
		sizeMul: 1.1
	},
	{
		id: "technical",
		name: "Tech",
		blurb: "Uniform architect line",
		flat: false,
		pressure: 0,
		tilt: 0,
		taper: 0,
		flow: 1,
		jitter: 0,
		sizeMul: .7
	}
];
function brushById(id) {
	return BRUSHES.find((b) => b.id === id) ?? BRUSHES[0];
}
var matCache = /* @__PURE__ */ new Map();
function strokeMat(color, opacity, unlit) {
	const key = `${color}|${opacity.toFixed(3)}|${unlit ? 1 : 0}`;
	let m = matCache.get(key);
	if (m) return m;
	m = new MeshStandardMaterial({
		color,
		roughness: unlit ? 1 : .82,
		metalness: 0,
		transparent: opacity < .98,
		opacity,
		depthWrite: opacity > .85,
		side: 2,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
		emissive: unlit ? color : "#000000",
		emissiveIntensity: unlit ? .15 : 0
	});
	matCache.set(key, m);
	return m;
}
function toV3(p) {
	return new Vector3(p.x, p.y, p.z);
}
function filterPts(pts, widths) {
	const f = [toV3(pts[0])];
	const w = [widths[0] ?? 1];
	for (let i = 1; i < pts.length; i++) {
		const v = toV3(pts[i]);
		if (f[f.length - 1].distanceTo(v) > .004) {
			f.push(v);
			w.push(widths[i] ?? w[w.length - 1]);
		}
	}
	return {
		f,
		w
	};
}
function buildStrokeMesh(stroke, facingDirection) {
	if (stroke.pts.length < 2) return null;
	const { f, w } = filterPts(stroke.pts, stroke.widths);
	if (f.length < 2) return null;
	const def = brushById(stroke.brush);
	const flat = stroke.flat || def.flat;
	const mat = strokeMat(stroke.color, stroke.opacity * def.flow, false);
	const group = new Group();
	const mesh = flat ? buildRibbon(f, w, stroke.size * def.sizeMul, mat, facingDirection) : buildTube(f, w, stroke.size * def.sizeMul, mat);
	if (!mesh) return null;
	group.add(mesh);
	if (!flat) {
		const r0 = (w[0] ?? 1) * stroke.size * def.sizeMul * .011;
		const r1 = (w[w.length - 1] ?? 1) * stroke.size * def.sizeMul * .011;
		const capMat = mat;
		const c0 = new Mesh(new SphereGeometry(r0, 8, 6), capMat);
		c0.position.copy(f[0]);
		const c1 = new Mesh(new SphereGeometry(r1, 8, 6), capMat);
		c1.position.copy(f[f.length - 1]);
		group.add(c0, c1);
	}
	group.userData.strokeId = true;
	return group;
}
function buildTube(f, w, size, mat) {
	try {
		const curve = new CatmullRomCurve3(f);
		const n = f.length;
		const segs = Math.max(n * 3, 12);
		const radSeg = 6;
		const baseR = size * .011;
		const geo = new TubeGeometry(curve, segs, baseR, radSeg, false);
		const pa = geo.attributes.position;
		const rc2 = segs + 1;
		for (let ring = 0; ring < rc2; ring++) {
			const t = ring / (rc2 - 1);
			const vIdx = Math.min(Math.floor(t * (n - 1)), n - 1);
			const sc = Math.max(.18, w[vIdx] ?? 1);
			const rs = ring * radSeg;
			let cx = 0, cy = 0, cz = 0, cnt = 0;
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
				pa.setXYZ(vi, cx + (pa.getX(vi) - cx) * sc, cy + (pa.getY(vi) - cy) * sc, cz + (pa.getZ(vi) - cz) * sc);
			}
		}
		pa.needsUpdate = true;
		geo.computeVertexNormals();
		const m = new Mesh(geo, mat);
		m.renderOrder = 1;
		m.castShadow = false;
		return m;
	} catch {
		return null;
	}
}
var ribbonVert = `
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
var ribbonFrag = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    gl_FragColor = vec4(uColor, uOpacity * max(edge, 0.35));
  }
`;
function ribbonMat(color, opacity) {
	return new ShaderMaterial({
		uniforms: {
			uCamPos: { value: new Vector3() },
			uColor: { value: new Color(color) },
			uOpacity: { value: opacity }
		},
		vertexShader: ribbonVert,
		fragmentShader: ribbonFrag,
		transparent: true,
		depthWrite: opacity > .85,
		side: 2
	});
}
function buildRibbon(f, w, size, mat, _facingDirection) {
	const curve = new CatmullRomCurve3(f);
	const n = f.length;
	const segs = Math.max(n * 3, 12);
	const baseR = size * .044;
	const pos = [];
	const sideA = [];
	const widthA = [];
	const tang = [];
	const uv = [];
	const idx = [];
	const std = mat;
	const color = std.color ? `#${std.color.getHexString()}` : "#1A1814";
	const opacity = std.opacity ?? 1;
	for (let i = 0; i <= segs; i++) {
		const t = i / segs;
		const vIdx = Math.min(Math.floor(t * (n - 1)), n - 1);
		const ww = baseR * Math.max(.18, w[vIdx] ?? 1);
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
	const geo = new BufferGeometry();
	geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
	geo.setAttribute("aSide", new Float32BufferAttribute(sideA, 1));
	geo.setAttribute("aWidth", new Float32BufferAttribute(widthA, 1));
	geo.setAttribute("aTangent", new Float32BufferAttribute(tang, 3));
	geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
	geo.setIndex(idx);
	const m = new Mesh(geo, ribbonMat(color, opacity));
	m.renderOrder = 1;
	m.userData.ribbon = true;
	return m;
}
function disposeObject(obj) {
	obj.traverse((c) => {
		const mesh = c;
		if (mesh.geometry) mesh.geometry.dispose();
	});
}
var JoystickGizmo = class {
	group = new Group();
	inner;
	ring;
	stem;
	ray = new Raycaster();
	constructor() {
		const innerMat = new MeshBasicMaterial({
			color: 16052196,
			transparent: true,
			opacity: .92,
			depthWrite: false
		});
		const ringMat = new MeshBasicMaterial({
			color: 3104080,
			transparent: true,
			opacity: .85,
			depthWrite: false,
			side: 2
		});
		const stemMat = new MeshBasicMaterial({
			color: 12868646,
			transparent: true,
			opacity: .9,
			depthWrite: false
		});
		this.inner = new Mesh(new CircleGeometry(.28, 32), innerMat);
		this.inner.userData.joy = "inner";
		this.ring = new Mesh(new RingGeometry(.42, .58, 48), ringMat);
		this.ring.userData.joy = "ring";
		this.stem = new Mesh(new CylinderGeometry(.045, .045, .9, 10), stemMat);
		this.stem.rotation.x = Math.PI / 2;
		this.stem.position.z = .45;
		this.stem.userData.joy = "depth";
		this.inner.renderOrder = 8;
		this.ring.renderOrder = 8;
		this.stem.renderOrder = 8;
		this.group.add(this.inner, this.ring, this.stem);
		this.group.visible = false;
	}
	setActive(v) {
		this.group.visible = v;
	}
	pick(ndc, camera) {
		this.ray.setFromCamera(ndc, camera);
		return this.ray.intersectObjects([
			this.inner,
			this.ring,
			this.stem
		], false)[0]?.object.userData.joy ?? null;
	}
};
function v3$1(p) {
	return new Vector3(p.x, p.y, p.z);
}
function closestOnSeg(a, b, p) {
	const ab = b.clone().sub(a);
	const t = clamp01(p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-8));
	return {
		point: a.clone().addScaledVector(ab, t),
		t,
		tangent: ab.normalize()
	};
}
function clamp01(n) {
	return Math.max(0, Math.min(1, n));
}
/** Vertex then edge snap against stroke polylines. */
function snapStrokes(point, strokes, vertexR, edgeR) {
	let bestV = null;
	let bestVd = vertexR;
	let bestE = null;
	let bestEd = edgeR;
	for (const s of strokes) {
		if (s.pts.length < 1) continue;
		const first = v3$1(s.pts[0]);
		const last = v3$1(s.pts[s.pts.length - 1]);
		for (const end of [first, last]) {
			const d = end.distanceTo(point);
			if (d < bestVd) {
				bestVd = d;
				bestV = {
					point: end,
					kind: "vertex",
					strokeId: s.id
				};
			}
		}
		for (let i = 1; i < s.pts.length; i++) {
			const { point: q, tangent } = closestOnSeg(v3$1(s.pts[i - 1]), v3$1(s.pts[i]), point);
			const d = q.distanceTo(point);
			if (d < bestEd) {
				bestEd = d;
				bestE = {
					point: q,
					kind: "edge",
					tangent,
					strokeId: s.id
				};
			}
		}
	}
	return bestV ?? bestE;
}
Math.cos(5 * Math.PI / 180);
var PNORMALS = {
	xy: new Vector3(0, 0, 1),
	xz: new Vector3(0, 1, 0),
	yz: new Vector3(1, 0, 0)
};
function v3(p) {
	return new Vector3(p.x, p.y, p.z);
}
function fromV3(p) {
	return {
		x: p.x,
		y: p.y,
		z: p.z
	};
}
var SketchEngine = class {
	renderer;
	scene = new Scene();
	persp = new PerspectiveCamera(50, 1, .05, 200);
	orthoCam = new OrthographicCamera(-8, 8, 8, -8, .05, 200);
	strokeRoot = new Group();
	surfGroup = new Group();
	gizmo = new Group();
	liveGroup = new Group();
	host;
	raf = 0;
	disposed = false;
	listeners = /* @__PURE__ */ new Set();
	tool = "draw";
	shape = "line";
	color = "#1A1814";
	size = 1.4;
	opacity = .95;
	brush = "ink";
	layer = 1;
	layers = DEFAULT_LAYERS.map((l) => ({ ...l }));
	selected = /* @__PURE__ */ new Set();
	symmetry = {
		mode: "off",
		count: 4
	};
	fingerPen = false;
	pressureOn = true;
	tiltOn = true;
	grid = true;
	depthCue = true;
	gridStyle = "dot";
	planeEdit = false;
	walk = false;
	transformMode = "move";
	axisLock = "off";
	surfaceMode = "rotate";
	autoGuide = true;
	state = "STROKE_DRAW";
	depthMode = "guide";
	toast = null;
	toastTimer = 0;
	guideTransform = new Matrix4();
	strokes = [];
	meshes = /* @__PURE__ */ new Map();
	undo = [];
	redo = [];
	surface = {
		kind: "plane",
		plane: "xz",
		pos: {
			x: 0,
			y: 0,
			z: 0
		},
		euler: {
			x: 0,
			y: 0,
			z: 0
		},
		scale: 1
	};
	cam = {
		theta: Math.PI / 4,
		phi: Math.PI / 3,
		radius: 12,
		target: new Vector3(0, .4, 0),
		ortho: false
	};
	yaw = 0;
	pitch = 0;
	keys = /* @__PURE__ */ new Set();
	walkPos = new Vector3(0, 1.6, 8);
	surfMesh = null;
	gridMesh = null;
	frostMesh = null;
	surfaceWire = null;
	ray = new Raycaster();
	ndc = new Vector2();
	pointer = {
		x: 0,
		y: 0,
		down: false,
		id: -1,
		buttons: 0
	};
	drawing = false;
	raw = [];
	lazy = null;
	lastVel = 0;
	lastT = 0;
	pointers = /* @__PURE__ */ new Map();
	gesture = null;
	shapeStart = null;
	liquifyPrev = null;
	liquifyBefore = null;
	bgHex = "#EDE8DC";
	dirty = true;
	rect = new DOMRect();
	ro = null;
	lastW = 0;
	lastH = 0;
	cameraMovedSinceStroke = false;
	lastFacingDirection = new Vector3(0, 0, -1);
	joy = new JoystickGizmo();
	joyDrag = null;
	constructor(host, bg = "#EDE8DC") {
		this.host = host;
		this.bgHex = bg;
		this.renderer = new WebGLRenderer({
			antialias: true,
			alpha: false,
			preserveDrawingBuffer: true,
			powerPreference: "high-performance"
		});
		this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		this.renderer.setClearColor(bg, 1);
		this.renderer.outputColorSpace = SRGBColorSpace;
		host.appendChild(this.renderer.domElement);
		const canvas = this.renderer.domElement;
		canvas.style.display = "block";
		canvas.style.width = "100%";
		canvas.style.height = "100%";
		canvas.style.touchAction = "none";
		this.scene.background = new Color(bg);
		this.scene.add(this.surfGroup, this.strokeRoot, this.liveGroup, this.gizmo);
		this.scene.add(this.joy.group);
		const hemi = new HemisphereLight(16117990, 7038040, 1.05);
		const dir = new DirectionalLight(16777215, .55);
		dir.position.set(4, 10, 6);
		const fill = new DirectionalLight(13623512, .25);
		fill.position.set(-6, 4, -4);
		this.scene.add(hemi, dir, fill);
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
	subscribe(fn) {
		this.listeners.add(fn);
		return () => this.listeners.delete(fn);
	}
	emit() {
		this.listeners.forEach((f) => f());
		this.updateJoyVisibility();
	}
	updateJoyVisibility() {
		this.joy.setActive(this.planeEdit && this.state === "GUIDE_EDIT" && this.surface.kind === "plane");
	}
	snapshot() {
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
				ortho: this.cam.ortho
			},
			symmetry: { ...this.symmetry },
			walk: this.walk,
			ortho: this.cam.ortho,
			fingerPen: this.fingerPen,
			pressureOn: this.pressureOn,
			tiltOn: this.tiltOn,
			grid: this.grid,
			depthCue: this.depthCue,
			gridStyle: this.gridStyle,
			planeEdit: this.planeEdit,
			autoGuide: this.autoGuide,
			depthMode: this.depthMode,
			toast: this.toast,
			transformMode: this.transformMode,
			axisLock: this.axisLock,
			surfaceMode: this.surfaceMode,
			state: this.state
		};
	}
	say(msg) {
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
		this.orthoCam.left = -8 * aspect;
		this.orthoCam.right = fr * aspect;
		this.orthoCam.top = fr;
		this.orthoCam.bottom = -8;
		this.orthoCam.updateProjectionMatrix();
		this.rect = this.renderer.domElement.getBoundingClientRect();
		this.dirty = true;
	}
	setBg(hex) {
		this.bgHex = hex;
		this.scene.background = new Color(hex);
		this.renderer.setClearColor(hex, 1);
		this.rebuildSurface();
	}
	setTool(t) {
		this.tool = t;
		if (t === "orbit" || t === "pan") this.state = "NAVIGATE";
		else if (t === "draw" || t === "shape") this.state = this.planeEdit ? "GUIDE_EDIT" : "STROKE_DRAW";
		if (t !== "select") this.clearSelection();
		this.emit();
	}
	setBrush(id) {
		this.brush = id;
		this.emit();
	}
	setColor(c) {
		this.color = c;
		this.emit();
	}
	setSize(n) {
		this.size = clamp(n, .2, 12);
		this.emit();
	}
	setOpacity(n) {
		this.opacity = clamp(n, .08, 1);
		this.emit();
	}
	setLayer(id) {
		this.layer = id;
		this.emit();
	}
	setLayers(ls) {
		this.layers = ls;
		this.applyLayerVis();
		this.emit();
	}
	setSymmetry(s) {
		this.symmetry = s;
		this.emit();
	}
	setShape(s) {
		this.shape = s;
		this.tool = "shape";
		this.emit();
	}
	setFingerPen(v) {
		this.fingerPen = v;
		this.emit();
	}
	setPressure(v) {
		this.pressureOn = v;
		this.emit();
	}
	setTilt(v) {
		this.tiltOn = v;
		this.emit();
	}
	setGrid(v) {
		this.grid = v;
		if (this.gridMesh) this.gridMesh.visible = v;
		this.dirty = true;
		this.emit();
	}
	setDepth(v) {
		this.depthCue = v;
		if (this.frostMesh) this.frostMesh.visible = v;
		this.dirty = true;
		this.emit();
	}
	setGridStyle(style) {
		this.gridStyle = style;
		this.rebuildSurface();
		this.emit();
	}
	setPlaneEdit(v) {
		this.planeEdit = v;
		this.state = v ? "GUIDE_EDIT" : "STROKE_DRAW";
		const material = this.surfMesh?.material;
		if (material && !Array.isArray(material)) material.opacity = v ? .38 : .12;
		if (this.gridMesh) this.gridMesh.visible = this.grid && v;
		if (this.surfaceWire) {
			const material = this.surfaceWire.material;
			if (!Array.isArray(material)) material.opacity = v ? .45 : .16;
		}
		this.dirty = true;
		this.emit();
	}
	setAutoGuide(v) {
		this.autoGuide = v;
		this.emit();
	}
	setDepthMode(mode) {
		this.depthMode = mode;
		this.emit();
	}
	createGuideFromView(anchor) {
		const cameraDirection = new Vector3();
		this.activeCam().getWorldDirection(cameraDirection);
		const desiredNormal = cameraDirection.clone().negate();
		const desired = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), desiredNormal);
		const euler = new Euler().setFromQuaternion(desired, "XYZ");
		this.surface.guideId = uid("guide");
		this.surface.plane = "xz";
		this.surface.pos = fromV3(anchor);
		this.surface.euler = {
			x: euler.x,
			y: euler.y,
			z: euler.z
		};
		this.syncSurf();
		this.say("Guide aligned to view");
		this.emit();
	}
	startNewGuide() {
		this.createGuideFromView(this.cam.target.clone());
		this.state = "GUIDE_EDIT";
		this.planeEdit = true;
		this.say("New guide");
		this.emit();
	}
	setTransformMode(m) {
		this.transformMode = m;
		this.emit();
	}
	setAxisLock(a) {
		this.axisLock = a;
		this.emit();
	}
	setSurfaceKind(kind) {
		this.surface.kind = kind;
		this.rebuildSurface();
		this.emit();
	}
	setPlane(plane) {
		this.surface.plane = plane;
		this.syncSurf();
		this.emit();
	}
	nudgeSurface(axis, d) {
		this.surface.pos[axis] += d;
		this.syncSurf();
		this.emit();
	}
	rotateSurface(axis, d) {
		this.surface.euler[axis] += d;
		this.syncSurf();
		this.emit();
	}
	resetSurface() {
		this.surface.pos = {
			x: 0,
			y: 0,
			z: 0
		};
		this.surface.euler = {
			x: 0,
			y: 0,
			z: 0
		};
		this.surface.scale = 1;
		this.syncSurf();
		this.say("Surface reset");
		this.emit();
	}
	alignViewToSurface() {
		this.walk = false;
		const n = this.surfaceUp().normalize();
		this.cam.target.copy(v3(this.surface.pos));
		this.cam.theta = Math.atan2(n.x, n.z);
		this.cam.phi = Math.acos(clamp(n.y, -1, 1));
		this.cam.radius = 10;
		this.updCam();
		this.say("View aligned to surface");
		this.emit();
	}
	alignSurfaceToView() {
		const viewNormal = new Vector3().subVectors(this.activeCam().position, this.cam.target).normalize();
		const base = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), PNORMALS[this.surface.plane]);
		const local = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), viewNormal).multiply(base.invert());
		const euler = new Euler().setFromQuaternion(local, "XYZ");
		this.surface.euler = {
			x: euler.x,
			y: euler.y,
			z: euler.z
		};
		this.syncSurf();
		this.say("Surface aligned to view");
		this.emit();
	}
	realignGuideForCurrentStroke() {
		const cameraDirection = new Vector3();
		this.activeCam().getWorldDirection(cameraDirection);
		const currentOffset = v3(this.surface.pos).sub(this.cam.target).dot(cameraDirection);
		const desired = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), cameraDirection.clone().negate());
		const base = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), PNORMALS[this.surface.plane]);
		const local = desired.multiply(base.invert());
		const euler = new Euler().setFromQuaternion(local, "XYZ");
		this.surface.guideId = uid("guide");
		this.surface.pos = fromV3(this.cam.target.clone().addScaledVector(cameraDirection, currentOffset));
		this.surface.euler = {
			x: euler.x,
			y: euler.y,
			z: euler.z
		};
		this.syncSurf();
		this.cameraMovedSinceStroke = false;
	}
	scaleSurface(d) {
		this.surface.scale = clamp(this.surface.scale * d, .25, 8);
		this.syncSurf();
		this.emit();
	}
	setSurfaceMode(mode) {
		this.surfaceMode = mode;
		this.emit();
	}
	dragSurface(axis, delta) {
		if (this.surfaceMode === "move") {
			this.nudgeSurface(axis, delta * .035);
			return;
		}
		if (this.surfaceMode === "rotate") {
			this.rotateSurface(axis, delta * .012);
			return;
		}
		this.scaleSurface(Math.exp(delta * .004));
	}
	moveSurfaceDepth(delta) {
		const direction = new Vector3();
		this.activeCam().getWorldDirection(direction);
		this.surface.pos = fromV3(v3(this.surface.pos).addScaledVector(direction, delta));
		this.syncSurf();
		this.emit();
	}
	setOrtho(v) {
		this.cam.ortho = v;
		this.updCam();
		this.emit();
	}
	setWalk(v) {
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
		this.cam.target.set(0, .4, 0);
		this.cameraMovedSinceStroke = true;
		this.updCam();
		this.say("View reset");
		this.emit();
	}
	presetView(name) {
		this.walk = false;
		this.cameraMovedSinceStroke = true;
		if (name === "front") {
			this.cam.theta = 0;
			this.cam.phi = Math.PI / 2;
		} else if (name === "top") {
			this.cam.theta = 0;
			this.cam.phi = .12;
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
	captureView(name) {
		return {
			id: uid("vw"),
			name,
			theta: this.cam.theta,
			phi: this.cam.phi,
			radius: this.cam.radius,
			target: fromV3(this.cam.target),
			ortho: this.cam.ortho
		};
	}
	applyView(v) {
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
	loadStrokes(strokes, layers) {
		this.clearMeshes();
		this.strokes = strokes.map((s) => ({
			...s,
			pts: s.pts.map((p) => ({ ...p }))
		}));
		this.undo = [];
		this.redo = [];
		this.selected.clear();
		if (layers) this.layers = layers;
		for (const s of this.strokes) this.attach(s);
		this.applyLayerVis();
		this.dirty = true;
		this.emit();
	}
	serializeStrokes() {
		return this.strokes.map((s) => ({
			...s,
			pts: s.pts.map((p) => ({ ...p })),
			widths: s.widths.slice(),
			matrix: s.matrix.slice()
		}));
	}
	screenshot(quality = .72) {
		this.renderer.render(this.scene, this.activeCam());
		return this.renderer.domElement.toDataURL("image/jpeg", quality);
	}
	screenshotPng() {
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
			index: this.strokes.map((_, i) => i)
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
		this.pushUndo({
			type: "delete",
			strokes: gone,
			index
		});
		for (const s of gone) this.detach(s.id);
		this.strokes = this.strokes.filter((s) => !this.selected.has(s.id));
		this.selected.clear();
		this.syncGizmo();
		this.dirty = true;
		this.emit();
	}
	duplicateSelected() {
		if (!this.selected.size) return;
		const copies = [];
		for (const s of this.strokes) {
			if (!this.selected.has(s.id)) continue;
			const c = {
				...s,
				id: uid("s"),
				pts: s.pts.map((p) => ({
					x: p.x + .25,
					y: p.y,
					z: p.z + .25
				})),
				widths: s.widths.slice(),
				matrix: s.matrix.slice()
			};
			copies.push(c);
			this.strokes.push(c);
			this.attach(c);
		}
		this.pushUndo({
			type: "add",
			strokes: copies
		});
		this.selected = new Set(copies.map((c) => c.id));
		this.syncGizmo();
		this.dirty = true;
		this.emit();
		this.say("Duplicated");
	}
	/** Copy every stroke of the active guide deeper along its normal and
	*  connect matching corners — the fast way to turn a 2D face into a box. */
	extrudeGuide(depth = 2) {
		const source = this.strokes.filter((s) => s.guideId === this.surface.guideId);
		if (!source.length) {
			this.say("Draw on this guide first");
			return;
		}
		const normal = this.surfaceUp().normalize();
		const camDir = new Vector3();
		this.activeCam().getWorldDirection(camDir);
		const dir = normal.dot(camDir) > 0 ? normal.clone().negate() : normal.clone();
		const created = [];
		const ends = [];
		for (const s of source) {
			const copy = {
				...s,
				id: uid("s"),
				pts: s.pts.map((p) => ({
					x: p.x + dir.x * depth,
					y: p.y + dir.y * depth,
					z: p.z + dir.z * depth
				})),
				widths: s.widths.slice(),
				matrix: IDENTITY.slice()
			};
			created.push(copy);
			ends.push({
				a: v3(s.pts[0]),
				b: v3(copy.pts[0])
			});
			if (s.pts.length > 1) ends.push({
				a: v3(s.pts[s.pts.length - 1]),
				b: v3(copy.pts[s.pts.length - 1])
			});
		}
		const seen = /* @__PURE__ */ new Set();
		const connectors = [];
		for (const { a, b } of ends) {
			const key = [a, b].map((p) => [
				p.x,
				p.y,
				p.z
			].map((n) => Math.round(n * 20)).join(",")).sort().join("|");
			if (seen.has(key)) continue;
			seen.add(key);
			const pts = [];
			for (let i = 0; i <= 6; i++) pts.push(fromV3(a.clone().lerp(b, i / 6)));
			connectors.push({
				id: uid("s"),
				pts,
				widths: pts.map(() => Math.max(.6, this.size * .75)),
				color: this.color,
				opacity: this.opacity,
				size: this.size,
				brush: "ink",
				layer: this.layer,
				flat: false,
				matrix: IDENTITY.slice(),
				guideId: this.surface.guideId
			});
		}
		const all = [...created, ...connectors];
		for (const s of all) {
			this.strokes.push(s);
			this.attach(s);
		}
		this.pushUndo({
			type: "add",
			strokes: all
		});
		this.dirty = true;
		this.emit();
		this.say("Face extruded");
	}
	applyJoystick(dx, dy) {
		if (!this.selected.size) return;
		const ids = [...this.selected];
		const before = ids.map((id) => {
			return this.strokes.find((x) => x.id === id).matrix.slice();
		});
		const cam = this.activeCam();
		const right = new Vector3();
		const up = new Vector3();
		cam.matrixWorld.extractBasis(right, up, new Vector3());
		const k = .035;
		for (const id of ids) {
			const mesh = this.meshes.get(id);
			const s = this.strokes.find((x) => x.id === id);
			if (!mesh || !s) continue;
			if (this.transformMode === "move") {
				const move = new Vector3();
				if (this.axisLock === "x") move.set(dx * k, 0, 0);
				else if (this.axisLock === "y") move.set(0, -dy * k, 0);
				else if (this.axisLock === "z") move.set(0, 0, dx * k);
				else move.copy(right).multiplyScalar(dx * k).addScaledVector(up, -dy * k);
				mesh.position.add(move);
			} else if (this.transformMode === "rotate") {
				const axis = this.axisLock === "x" ? new Vector3(1, 0, 0) : this.axisLock === "z" ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0);
				mesh.rotateOnWorldAxis(axis, dx * .02);
			} else {
				const sc = 1 + dx * .012 - dy * .012;
				mesh.scale.multiplyScalar(clamp(sc, .92, 1.08));
			}
			mesh.updateMatrix();
			s.matrix = mesh.matrix.elements.slice();
		}
		this.syncGizmo();
		this.dirty = true;
		this._xformBefore ??= before;
		this._xformIds = ids;
	}
	beginJoyDrag(part, e) {
		this.setNdc(e.clientX, e.clientY);
		let startAngle = 0;
		if (part === "ring") {
			const c = this.joyScreenCenter();
			startAngle = Math.atan2(e.clientY - c.y, e.clientX - c.x);
		}
		let lastHit = null;
		if (part === "inner") {
			this.ray.setFromCamera(this.ndc, this.activeCam());
			const plane = new Plane().setFromNormalAndCoplanarPoint(this.surfaceUp(), this.surfGroup.position);
			lastHit = this.ray.ray.intersectPlane(plane, new Vector3());
		}
		this.joyDrag = {
			part,
			startAngle,
			appliedAngle: 0,
			lastHit,
			lastY: e.clientY
		};
		window.addEventListener("pointermove", this.onJoyMove);
		window.addEventListener("pointerup", this.onJoyUp);
		window.addEventListener("pointercancel", this.onJoyUp);
	}
	joyScreenCenter() {
		const p = this.surfGroup.position.clone().project(this.activeCam());
		return {
			x: this.rect.left + (p.x + 1) / 2 * this.rect.width,
			y: this.rect.top + (1 - p.y) / 2 * this.rect.height
		};
	}
	rotateGuideAboutNormal(angle) {
		const n = this.surfaceUp().normalize();
		const next = new Quaternion().setFromAxisAngle(n, angle).multiply(this.surfGroup.quaternion.clone());
		const base = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), PNORMALS[this.surface.plane]);
		const local = next.multiply(base.invert());
		const euler = new Euler().setFromQuaternion(local, "XYZ");
		this.surface.euler = {
			x: euler.x,
			y: euler.y,
			z: euler.z
		};
		this.syncSurf();
		this.emit();
	}
	onJoyMove = (e) => {
		const drag = this.joyDrag;
		if (!drag) return;
		if (drag.part === "inner") {
			this.setNdc(e.clientX, e.clientY);
			this.ray.setFromCamera(this.ndc, this.activeCam());
			const plane = new Plane().setFromNormalAndCoplanarPoint(this.surfaceUp(), this.surfGroup.position);
			const hit = this.ray.ray.intersectPlane(plane, new Vector3());
			if (!hit || !drag.lastHit) return;
			const delta = hit.clone().sub(drag.lastHit);
			if (delta.lengthSq() < 1e-9) return;
			drag.lastHit = hit;
			this.surface.pos = fromV3(v3(this.surface.pos).add(delta));
			this.syncSurf();
			this.emit();
			return;
		}
		if (drag.part === "ring") {
			const c = this.joyScreenCenter();
			let total = Math.atan2(e.clientY - c.y, e.clientX - c.x) - drag.startAngle;
			while (total > Math.PI) total -= Math.PI * 2;
			while (total < -Math.PI) total += Math.PI * 2;
			const step = e.altKey ? 0 : Math.PI / 12;
			const target = step ? Math.round(total / step) * step : total;
			const delta = target - drag.appliedAngle;
			if (Math.abs(delta) < 1e-6) return;
			drag.appliedAngle = target;
			this.rotateGuideAboutNormal(delta);
			return;
		}
		const dy = e.clientY - drag.lastY;
		drag.lastY = e.clientY;
		if (!dy) return;
		this.moveSurfaceDepth(dy * this.cam.radius * .0016);
	};
	onJoyUp = () => {
		this.joyDrag = null;
		window.removeEventListener("pointermove", this.onJoyMove);
		window.removeEventListener("pointerup", this.onJoyUp);
		window.removeEventListener("pointercancel", this.onJoyUp);
	};
	_xformBefore = null;
	_xformIds = [];
	commitTransform() {
		if (!this._xformBefore || !this._xformIds.length) return;
		const after = this._xformIds.map((id) => {
			return this.strokes.find((x) => x.id === id).matrix.slice();
		});
		this.pushUndo({
			type: "matrix",
			ids: this._xformIds.slice(),
			before: this._xformBefore,
			after
		});
		this._xformBefore = null;
		this._xformIds = [];
		this.emit();
	}
	liquifyAt(world, dir, radius, strength) {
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
		if (changed) this.dirty = true;
	}
	updCam() {
		const { theta, phi, radius, target } = this.cam;
		const p = this.persp;
		const o = this.orthoCam;
		if (this.walk) {
			const cy = Math.cos(this.pitch);
			p.position.copy(this.walkPos);
			p.lookAt(this.walkPos.x - Math.sin(this.yaw) * cy, this.walkPos.y + Math.sin(this.pitch), this.walkPos.z - Math.cos(this.yaw) * cy);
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
			o.zoom = 1 / (radius / 12);
			o.updateProjectionMatrix();
		}
		this.refreshCameraFacingStrokes();
		this.dirty = true;
	}
	refreshCameraFacingStrokes() {
		const direction = new Vector3();
		this.activeCam().getWorldDirection(direction);
		if (direction.dot(this.lastFacingDirection) > .9995) return;
		this.lastFacingDirection.copy(direction);
		for (const stroke of this.strokes) if (stroke.flat) this.rebuildOne(stroke);
	}
	loop = (t) => {
		if (this.disposed) return;
		this.raf = requestAnimationFrame(this.loop);
		const dt = Math.min(.05, this.lastT ? (t - this.lastT) / 1e3 : .016);
		this.lastT = t;
		if (this.host.clientWidth !== this.lastW || this.host.clientHeight !== this.lastH) this.resize();
		if (this.walk) this.stepWalk(dt);
		this.renderer.render(this.scene, this.activeCam());
		this.dirty = false;
	};
	stepWalk(dt) {
		const f = new Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
		const r = new Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
		let mx = 0, mz = 0;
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
	exposeControlsTest() {
		window.__controlsTest = {
			getYaw: () => this.yaw,
			getSpeed: () => this.walk ? 1 : 0,
			setKeys: (codes) => {
				this.keys = new Set(codes);
			},
			pickJoy: (cx, cy) => {
				this.rect = this.renderer.domElement.getBoundingClientRect();
				this.setNdc(cx, cy);
				return this.joy.pick(this.ndc, this.activeCam());
			}
		};
	}
	rebuildSurface() {
		while (this.surfGroup.children.length) {
			const c = this.surfGroup.children[0];
			disposeObject(c);
			this.surfGroup.remove(c);
		}
		this.surfMesh = null;
		this.gridMesh = null;
		this.frostMesh = null;
		this.surfaceWire = null;
		const kind = this.surface.kind;
		let geo;
		if (kind === "cube") geo = new BoxGeometry(3, 3, 3, 4, 4, 4);
		else if (kind === "sphere") geo = new SphereGeometry(1.8, 36, 24);
		else if (kind === "cylinder") geo = new CylinderGeometry(1.4, 1.4, 3.2, 36, 1, false);
		else if (kind === "cone") geo = new ConeGeometry(1.5, 3.2, 36);
		else if (kind === "torus") geo = new TorusGeometry(1.6, .55, 18, 48);
		else geo = new PlaneGeometry(12, 12, 1, 1);
		const fill = new MeshStandardMaterial({
			color: 12035980,
			transparent: true,
			opacity: this.planeEdit ? .38 : .12,
			side: 2,
			depthWrite: false,
			roughness: .95,
			metalness: 0
		});
		this.surfMesh = new Mesh(geo, fill);
		this.surfMesh.renderOrder = 0;
		this.surfGroup.add(this.surfMesh);
		const wire = new LineSegments(new EdgesGeometry(geo, 18), new LineBasicMaterial({
			color: 8022602,
			transparent: true,
			opacity: .45,
			depthWrite: false
		}));
		wire.renderOrder = 2;
		this.surfaceWire = wire;
		this.surfGroup.add(wire);
		if (kind === "plane") {
			const gtex = this.makeGridTex();
			const gmat = new MeshBasicMaterial({
				map: gtex,
				transparent: true,
				side: 2,
				depthWrite: false
			});
			this.gridMesh = new Mesh(new PlaneGeometry(40, 40), gmat);
			this.gridMesh.renderOrder = 2;
			this.gridMesh.visible = this.grid && this.planeEdit;
			this.surfGroup.add(this.gridMesh);
			this.frostMesh = new Mesh(new PlaneGeometry(40, 40), new MeshBasicMaterial({
				color: new Color(this.bgHex),
				transparent: true,
				opacity: .55,
				side: 2,
				depthWrite: false,
				depthTest: true
			}));
			this.frostMesh.renderOrder = 4;
			this.frostMesh.visible = this.depthCue;
			this.surfGroup.add(this.frostMesh);
		}
		this.syncSurf();
	}
	makeGridTex() {
		const sz = 128;
		const cv = document.createElement("canvas");
		cv.width = sz;
		cv.height = sz;
		const ctx = cv.getContext("2d");
		ctx.clearRect(0, 0, sz, sz);
		ctx.strokeStyle = this.gridStyle === "notebook" ? "rgba(73,112,166,0.32)" : "rgba(90,70,40,0.22)";
		ctx.fillStyle = "rgba(90,70,40,0.55)";
		if (this.gridStyle === "dot") for (let y = 0; y <= sz; y += 16) for (let x = 0; x <= sz; x += 16) {
			ctx.beginPath();
			ctx.arc(x, y, 1.5, 0, Math.PI * 2);
			ctx.fill();
		}
		else if (this.gridStyle === "line" || this.gridStyle === "graph" || this.gridStyle === "notebook") {
			ctx.lineWidth = this.gridStyle === "graph" ? 1 : .7;
			for (let i = 0; i <= sz; i += this.gridStyle === "notebook" ? 16 : 16) {
				ctx.beginPath();
				ctx.moveTo(0, i);
				ctx.lineTo(sz, i);
				ctx.stroke();
				if (this.gridStyle !== "notebook") {
					ctx.beginPath();
					ctx.moveTo(i, 0);
					ctx.lineTo(i, sz);
					ctx.stroke();
				}
			}
		}
		const tex = new CanvasTexture(cv);
		tex.wrapS = tex.wrapT = RepeatWrapping;
		tex.repeat.set(40, 40);
		tex.anisotropy = 4;
		return tex;
	}
	syncSurf() {
		const previous = this.guideTransform.clone();
		const bq = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), PNORMALS[this.surface.plane]);
		const eq = new Quaternion().setFromEuler(new Euler(this.surface.euler.x, this.surface.euler.y, this.surface.euler.z, "XYZ"));
		this.surfGroup.quaternion.copy(eq.multiply(bq));
		this.surfGroup.position.copy(v3(this.surface.pos));
		const sc = this.surface.scale;
		this.surfGroup.scale.set(sc, sc, sc);
		this.surfGroup.updateMatrixWorld(true);
		const current = this.surfGroup.matrixWorld.clone();
		if (!previous.equals(new Matrix4())) {
			const delta = current.multiply(previous.invert());
			for (const stroke of this.strokes) {
				if (stroke.guideId !== this.surface.guideId) continue;
				const mesh = this.meshes.get(stroke.id);
				if (mesh) {
					mesh.applyMatrix4(delta);
					mesh.updateMatrix();
					stroke.matrix = mesh.matrix.elements.slice();
				}
			}
		}
		this.guideTransform.copy(current);
		this.joy.group.position.copy(this.surfGroup.position);
		this.joy.group.quaternion.copy(this.surfGroup.quaternion);
		this.joy.group.scale.setScalar(clamp(this.cam.radius * .11, .7, 2.4));
		this.dirty = true;
	}
	surfaceUp() {
		return new Vector3(0, 0, 1).applyQuaternion(this.surfGroup.quaternion);
	}
	setNdc(cx, cy) {
		const r = this.rect;
		this.ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
	}
	hitSurface(cx, cy) {
		if (!this.surfMesh) return null;
		this.setNdc(cx, cy);
		this.ray.setFromCamera(this.ndc, this.activeCam());
		const hits = this.ray.intersectObject(this.surfMesh, false);
		if (hits[0]) return hits[0].point.clone();
		const n = this.surfaceUp();
		const plane = new Plane().setFromNormalAndCoplanarPoint(n, this.surfGroup.position);
		const out = new Vector3();
		if (this.ray.ray.intersectPlane(plane, out)) return out;
		return null;
	}
	hitDrawingSurface(cx, cy) {
		if (this.depthMode === "guide") {
			const p = this.hitSurface(cx, cy);
			return p ? this.snapToStroke(p) : null;
		}
		this.setNdc(cx, cy);
		this.ray.setFromCamera(this.ndc, this.activeCam());
		const direction = new Vector3();
		this.activeCam().getWorldDirection(direction);
		const depthPoint = this.activeCam().position.clone().addScaledVector(direction, Math.max(1.5, this.cam.radius * .72));
		const plane = new Plane().setFromNormalAndCoplanarPoint(direction, depthPoint);
		const point = new Vector3();
		if (Math.abs(this.ray.ray.direction.dot(plane.normal)) < 1e-4) return null;
		if (!this.ray.ray.intersectPlane(plane, point)) return null;
		return this.snapToStroke(point);
	}
	snapToStroke(point) {
		const zoom = clamp(this.cam.radius / 12, .45, 3);
		const hit = snapStrokes(point, this.strokes, .26 * zoom, .15 * zoom);
		return hit ? hit.point : point;
	}
	snapRayToStroke(cx, cy) {
		this.setNdc(cx, cy);
		this.ray.setFromCamera(this.ndc, this.activeCam());
		return this.ray.intersectObjects([...this.meshes.values()], true)[0]?.point.clone() ?? null;
	}
	hitStroke(cx, cy) {
		this.setNdc(cx, cy);
		this.ray.setFromCamera(this.ndc, this.activeCam());
		const objs = [...this.meshes.values()];
		const hits = this.ray.intersectObjects(objs, true);
		if (!hits.length) return null;
		let o = hits[0].object;
		while (o && !o.userData.sid) o = o.parent;
		if (!o) return null;
		return this.strokes.find((s) => s.id === o.userData.sid) ?? null;
	}
	attach(s) {
		const cameraDirection = new Vector3();
		this.activeCam().getWorldDirection(cameraDirection);
		const mesh = buildStrokeMesh(s, cameraDirection);
		if (!mesh) return;
		mesh.userData.sid = s.id;
		mesh.traverse((c) => {
			c.userData.sid = s.id;
		});
		const m = new Matrix4().fromArray(s.matrix);
		mesh.matrixAutoUpdate = true;
		m.decompose(mesh.position, mesh.quaternion, mesh.scale);
		this.strokeRoot.add(mesh);
		this.meshes.set(s.id, mesh);
	}
	detach(id) {
		const m = this.meshes.get(id);
		if (m) {
			this.strokeRoot.remove(m);
			disposeObject(m);
			this.meshes.delete(id);
		}
	}
	rebuildOne(s) {
		this.detach(s.id);
		this.attach(s);
	}
	clearMeshes() {
		for (const id of [...this.meshes.keys()]) this.detach(id);
	}
	applyLayerVis() {
		for (const s of this.strokes) {
			const m = this.meshes.get(s.id);
			const layer = this.layers.find((l) => l.id === s.layer);
			if (m) m.visible = !layer || layer.visible;
		}
		this.dirty = true;
	}
	pushUndo(a) {
		this.undo.push(a);
		if (this.undo.length > 80) this.undo.shift();
		this.redo.length = 0;
	}
	applyInverse(a) {
		if (a.type === "add") for (const s of a.strokes) {
			this.strokes = this.strokes.filter((x) => x.id !== s.id);
			this.detach(s.id);
		}
		else if (a.type === "delete") a.strokes.forEach((s, i) => {
			const idx = a.index[i] ?? this.strokes.length;
			this.strokes.splice(idx, 0, s);
			this.attach(s);
		});
		else if (a.type === "replace") {
			this.clearMeshes();
			this.strokes = a.before.map((s) => ({
				...s,
				pts: s.pts.map((p) => ({ ...p }))
			}));
			for (const s of this.strokes) this.attach(s);
		} else if (a.type === "matrix") a.ids.forEach((id, i) => {
			const s = this.strokes.find((x) => x.id === id);
			const mesh = this.meshes.get(id);
			if (!s || !mesh) return;
			s.matrix = a.before[i].slice();
			new Matrix4().fromArray(s.matrix).decompose(mesh.position, mesh.quaternion, mesh.scale);
		});
		this.applyLayerVis();
	}
	applyForward(a) {
		if (a.type === "add") for (const s of a.strokes) {
			this.strokes.push(s);
			this.attach(s);
		}
		else if (a.type === "delete") for (const s of a.strokes) {
			this.strokes = this.strokes.filter((x) => x.id !== s.id);
			this.detach(s.id);
		}
		else if (a.type === "replace") {
			this.clearMeshes();
			this.strokes = a.after.map((s) => ({
				...s,
				pts: s.pts.map((p) => ({ ...p }))
			}));
			for (const s of this.strokes) this.attach(s);
		} else if (a.type === "matrix") a.ids.forEach((id, i) => {
			const s = this.strokes.find((x) => x.id === id);
			const mesh = this.meshes.get(id);
			if (!s || !mesh) return;
			s.matrix = a.after[i].slice();
			new Matrix4().fromArray(s.matrix).decompose(mesh.position, mesh.quaternion, mesh.scale);
		});
		this.applyLayerVis();
	}
	addStrokeObj(s) {
		this.strokes.push(s);
		this.attach(s);
	}
	mirrorStrokes(base) {
		if (this.symmetry.mode === "off") return [base];
		const out = [base];
		const origin = v3(this.surface.pos);
		const q = this.surfGroup.quaternion;
		const inv = q.clone().invert();
		const axes = [];
		if (this.symmetry.mode === "x") axes.push(new Vector3(1, 0, 0));
		else if (this.symmetry.mode === "y") axes.push(new Vector3(0, 1, 0));
		else if (this.symmetry.mode === "z") axes.push(new Vector3(0, 0, 1));
		else {
			const n = Math.max(2, this.symmetry.count);
			for (let i = 1; i < n; i++) {
				const a = i / n * Math.PI * 2;
				const copies = this.rotateStroke(base, origin, this.surfaceUp(), a);
				out.push(copies);
			}
			return out;
		}
		for (const ax of axes) {
			ax.clone().applyQuaternion(q);
			const copy = {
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
				matrix: IDENTITY.slice()
			};
			out.push(copy);
		}
		return out;
	}
	rotateStroke(base, origin, axis, angle) {
		const q = new Quaternion().setFromAxisAngle(axis, angle);
		return {
			...base,
			id: uid("s"),
			pts: base.pts.map((p) => fromV3(v3(p).sub(origin).applyQuaternion(q).add(origin))),
			widths: base.widths.slice(),
			matrix: IDENTITY.slice()
		};
	}
	finalizeStroke(pts, widths) {
		if (pts.length < 2) return;
		const def = brushById(this.brush);
		const base = {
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
			guideId: this.surface.guideId
		};
		const all = this.mirrorStrokes(base);
		for (const s of all) this.addStrokeObj(s);
		this.pushUndo({
			type: "add",
			strokes: all
		});
		this.dirty = true;
		this.emit();
	}
	refreshLive() {
		while (this.liveGroup.children.length) {
			const c = this.liveGroup.children[0];
			disposeObject(c);
			this.liveGroup.remove(c);
		}
		if (this.raw.length < 2) return;
		const pts = this.raw.map((r) => fromV3(r.p));
		const widths = this.raw.map((r) => r.w);
		const def = brushById(this.brush);
		const cameraDirection = new Vector3();
		this.activeCam().getWorldDirection(cameraDirection);
		const mesh = buildStrokeMesh({
			pts,
			widths,
			color: this.color,
			opacity: this.opacity,
			size: this.size,
			brush: this.brush,
			flat: def.flat
		}, cameraDirection);
		if (mesh) this.liveGroup.add(mesh);
		this.dirty = true;
	}
	bind() {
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
	onWinResize = () => this.resize();
	onKey = (e) => {
		if (e.repeat && e.code !== "KeyW" && e.code !== "KeyA" && e.code !== "KeyS" && e.code !== "KeyD") return;
		const tag = e.target?.tagName;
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
		if (e.code === "BracketLeft") this.setSize(this.size * .85);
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
	onKeyUp = (e) => {
		this.keys.delete(e.code);
	};
	onBlur = () => this.keys.clear();
	onWheel = (e) => {
		e.preventDefault();
		if (this.walk) {
			this.walkPos.addScaledVector(new Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), -e.deltaY * .004);
			this.updCam();
			return;
		}
		this.cam.radius = clamp(this.cam.radius + e.deltaY * .012, 1.2, 48);
		this.updCam();
	};
	isDrawPointer(e) {
		if (e.pointerType === "pen") return true;
		if (e.pointerType === "mouse" && e.button === 0 && !e.altKey && !this.keys.has("Space")) return this.tool !== "orbit" && this.tool !== "pan";
		if (e.pointerType === "touch") return this.fingerPen && this.pointers.size <= 1;
		return false;
	}
	onDown = (e) => {
		this.rect = this.renderer.domElement.getBoundingClientRect();
		this.pointers.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		});
		try {
			this.renderer.domElement.setPointerCapture(e.pointerId);
		} catch {}
		if (this.walk && e.pointerType !== "touch") {
			this.pointer.down = true;
			this.pointer.x = e.clientX;
			this.pointer.y = e.clientY;
			return;
		}
		if (this.planeEdit && this.state === "GUIDE_EDIT" && this.surface.kind === "plane" && e.button !== 1 && e.button !== 2 && !e.altKey) {
			this.setNdc(e.clientX, e.clientY);
			const part = this.joy.pick(this.ndc, this.activeCam());
			if (part) {
				this.beginJoyDrag(part, e);
				return;
			}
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
				target: this.cam.target.clone()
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
				target: this.cam.target.clone()
			};
			return;
		}
		if (e.pointerType === "touch" && !this.fingerPen) {
			this.gesture = {
				kind: "orbit",
				x: e.clientX,
				y: e.clientY,
				dist: 0,
				theta: this.cam.theta,
				phi: this.cam.phi,
				radius: this.cam.radius,
				target: this.cam.target.clone()
			};
			return;
		}
		if (this.planeEdit) {
			this.pointer.down = true;
			this.say("Plane edit: use the control gizmo");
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
				this.pushUndo({
					type: "delete",
					strokes: [hit],
					index: [idx]
				});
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
			if (this.state === "STROKE_DRAW" && this.cameraMovedSinceStroke && this.autoGuide) this.realignGuideForCurrentStroke();
			let p = this.snapRayToStroke(e.clientX, e.clientY) ?? this.hitDrawingSurface(e.clientX, e.clientY);
			if (this.autoGuide && this.strokes.length === 0 && p) {
				this.createGuideFromView(p);
				p = this.hitDrawingSurface(e.clientX, e.clientY);
			}
			if (!p) return;
			this.drawing = true;
			this.raw = [];
			this.lazy = p.clone();
			this.addRaw(p, e);
			this.pointer.down = true;
		}
	};
	onMove = (e) => {
		if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		});
		if (this.walk && this.pointer.down && this.pointers.size === 1) {
			this.yaw -= e.movementX * .005;
			this.pitch = clamp(this.pitch - e.movementY * .005, -1.4, 1.4);
			this.updCam();
			return;
		}
		if (this.gesture && this.pointers.size >= 2) {
			const pts = [...this.pointers.values()];
			const mx = (pts[0].x + pts[1].x) / 2;
			const my = (pts[0].y + pts[1].y) / 2;
			const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
			const g = this.gesture;
			this.cam.theta = g.theta - (mx - g.x) * .008;
			this.cam.phi = clamp(g.phi - (my - g.y) * .006, .08, Math.PI - .08);
			if (g.dist > 8) this.cam.radius = clamp(g.radius * (g.dist / dist), 1.2, 48);
			this.updCam();
			this.cameraMovedSinceStroke = true;
			return;
		}
		if (this.gesture && this.pointers.size === 1) {
			const dx = e.clientX - this.gesture.x;
			const dy = e.clientY - this.gesture.y;
			if (this.gesture.kind === "orbit") {
				this.cam.theta = this.gesture.theta - dx * .008;
				this.cam.phi = clamp(this.gesture.phi - dy * .006, .08, Math.PI - .08);
			} else {
				const cam = this.activeCam();
				const right = new Vector3();
				const up = new Vector3();
				cam.matrixWorld.extractBasis(right, up, new Vector3());
				const k = this.cam.radius * .0022;
				this.cam.target.copy(this.gesture.target).addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
			}
			this.updCam();
			this.cameraMovedSinceStroke = true;
			return;
		}
		if (this.tool === "erase" && this.pointer.down) {
			const hit = this.hitStroke(e.clientX, e.clientY);
			if (hit) {
				const idx = this.strokes.indexOf(hit);
				this.pushUndo({
					type: "delete",
					strokes: [hit],
					index: [idx]
				});
				this.strokes = this.strokes.filter((s) => s.id !== hit.id);
				this.detach(hit.id);
				this.dirty = true;
				this.emit();
			}
			return;
		}
		if (this.tool === "liquify" && this.pointer.down) {
			const p = this.depthMode === "guide" ? this.hitSurface(e.clientX, e.clientY) : this.hitDrawingSurface(e.clientX, e.clientY);
			if (p && this.liquifyPrev) {
				const dir = p.clone().sub(this.liquifyPrev);
				if (dir.length() > 1e-4) this.liquifyAt(p, dir.normalize(), this.size * .55, this.size * .08);
				this.liquifyPrev = p;
			}
			return;
		}
		if (this.tool === "shape" && this.pointer.down && this.shapeStart) {
			const p = this.hitSurface(e.clientX, e.clientY);
			if (!p) return;
			this.raw = this.shapePts(this.shapeStart, p).map((pt) => ({
				p: pt,
				w: 1
			}));
			this.refreshLive();
			return;
		}
		if (this.drawing) {
			const p = this.hitDrawingSurface(e.clientX, e.clientY);
			if (!p) return;
			if (this.axisLock !== "off" && this.raw.length > 0) {
				const origin = this.raw[0].p;
				const ax = this.axisLock === "x" ? new Vector3(1, 0, 0) : this.axisLock === "y" ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1);
				const d = p.clone().sub(origin);
				p.copy(origin).addScaledVector(ax, d.dot(ax));
			}
			brushById(this.brush);
			if (!this.lazy) this.lazy = p.clone();
			this.lazy.lerp(p, .38);
			this.addRaw(this.lazy.clone(), e);
			if (this.raw.length % 2 === 0) this.refreshLive();
		}
	};
	onUp = (e) => {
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
					after: this.serializeStrokes()
				});
				this.liquifyBefore = null;
				this.emit();
			}
			return;
		}
		if (this.tool === "shape" && this.shapeStart) {
			if (this.raw.length >= 2) this.finalizeStroke(this.raw.map((r) => fromV3(r.p)), this.raw.map((r) => r.w));
			this.shapeStart = null;
			this.raw = [];
			this.refreshLive();
			this.pointer.down = false;
			return;
		}
		if (this.drawing) {
			this.drawing = false;
			if (this.raw.length >= 2) this.finalizeStroke(this.raw.map((r) => fromV3(r.p)), this.raw.map((r) => r.w));
			this.raw = [];
			this.lazy = null;
			this.refreshLive();
			this.cameraMovedSinceStroke = false;
		}
		this.pointer.down = false;
	};
	cancelDraw() {
		this.drawing = false;
		this.raw = [];
		this.lazy = null;
		this.refreshLive();
	}
	addRaw(p, e) {
		const def = brushById(this.brush);
		let pressure = e.pressure > 0 && e.pointerType === "pen" ? e.pressure : .7;
		if (!this.pressureOn) pressure = 1;
		const now = performance.now();
		const dt = Math.max(1, now - (this.lastT || now));
		const last = this.raw[this.raw.length - 1];
		const dist = last ? p.distanceTo(last.p) : 0;
		const vel = dist / (dt * .06);
		this.lastVel = vel;
		const taper = def.taper ? clamp(1 - vel * def.taper * .12, .35, 1) : 1;
		let w = (.35 + pressure * .65 * Math.max(def.pressure, .001)) * taper;
		if (def.pressure === 0) w = 1;
		if (this.tiltOn && def.tilt > 0 && "tiltX" in e) {
			const mag = Math.hypot(e.tiltX || 0, e.tiltY || 0) / 90;
			w *= 1 + mag * def.tilt * .6;
		}
		if (def.jitter > 0) {
			p.x += (Math.random() - .5) * def.jitter * this.size;
			p.y += (Math.random() - .5) * def.jitter * this.size;
			p.z += (Math.random() - .5) * def.jitter * this.size;
		}
		if (last && dist < .008) return;
		this.raw.push({
			p: p.clone(),
			w
		});
	}
	shapePts(a, b) {
		const kind = this.shape;
		const pts = [];
		if (kind === "line") {
			for (let i = 0; i <= 12; i++) pts.push(a.clone().lerp(b, i / 12));
			return pts;
		}
		a.clone().lerp(b, .5);
		const q = this.surfGroup.quaternion.clone().invert();
		const la = a.clone().sub(this.surfGroup.position).applyQuaternion(q);
		const lb = b.clone().sub(this.surfGroup.position).applyQuaternion(q);
		const qf = this.surfGroup.quaternion;
		const origin = this.surfGroup.position;
		const toW = (x, y, z) => new Vector3(x, y, z).applyQuaternion(qf).add(origin);
		if (kind === "rect") {
			const x0 = la.x, y0 = la.y, x1 = lb.x, y1 = lb.y, z = (la.z + lb.z) / 2;
			const corners = [
				[x0, y0],
				[x1, y0],
				[x1, y1],
				[x0, y1],
				[x0, y0]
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
			const t = i / n * maxA;
			const x = cx + Math.cos(t) * (kind === "circle" ? Math.max(Math.abs(rx), Math.abs(ry)) : rx);
			const y = cy + Math.sin(t) * (kind === "circle" ? Math.max(Math.abs(rx), Math.abs(ry)) : ry);
			pts.push(toW(x, y, z));
		}
		return pts;
	}
	syncGizmo() {
		while (this.gizmo.children.length) this.gizmo.remove(this.gizmo.children[0]);
		if (!this.selected.size) return;
		const box = new Box3();
		for (const id of this.selected) {
			const m = this.meshes.get(id);
			if (m) box.expandByObject(m);
		}
		if (box.isEmpty()) return;
		const helper = new Box3Helper(box, new Color("#2F5D50"));
		this.gizmo.add(helper);
		this.dirty = true;
	}
	clearSelection() {
		this.selected.clear();
		this.syncGizmo();
	}
	dispose() {
		this.disposed = true;
		cancelAnimationFrame(this.raf);
		this.onJoyUp();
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
};
function applyProjectSurface(engine, p) {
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
var TOOLS = [
	{
		id: "draw",
		icon: PenLine,
		label: "Draw",
		key: "B"
	},
	{
		id: "erase",
		icon: Eraser,
		label: "Erase",
		key: "E"
	},
	{
		id: "select",
		icon: Move,
		label: "Select",
		key: "V"
	},
	{
		id: "liquify",
		icon: WandSparkles,
		label: "Liquify",
		key: "U"
	},
	{
		id: "shape",
		icon: Spline,
		label: "Shape",
		key: "S"
	},
	{
		id: "orbit",
		icon: Orbit,
		label: "Orbit",
		key: "O"
	}
];
var SURFS = [
	{
		id: "plane",
		icon: Square,
		label: "Plane"
	},
	{
		id: "cube",
		icon: Box,
		label: "Cube"
	},
	{
		id: "sphere",
		icon: Circle,
		label: "Sphere"
	},
	{
		id: "cylinder",
		icon: Cylinder,
		label: "Cylinder"
	},
	{
		id: "cone",
		icon: Triangle,
		label: "Cone"
	},
	{
		id: "torus",
		icon: Aperture,
		label: "Torus"
	}
];
var SHAPES = [
	{
		id: "line",
		label: "Line"
	},
	{
		id: "rect",
		label: "Rect"
	},
	{
		id: "circle",
		label: "Circle"
	},
	{
		id: "ellipse",
		label: "Ellipse"
	},
	{
		id: "arc",
		label: "Arc"
	}
];
function SurfaceGizmo({ mode, onMode, onDrag, onDepth, onAlign, onView, onReset, planeEdit, onPlaneEdit, offset, onOffset }) {
	const canvasRef = (0, import_react.useRef)(null);
	const drag = (0, import_react.useRef)(null);
	const [local, setLocal] = (0, import_react.useState)(true);
	const depth = (0, import_react.useRef)(0);
	const panelDrag = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(window.devicePixelRatio, 2);
		canvas.width = 150 * dpr;
		canvas.height = 150 * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, 150, 150);
		const cx = 75;
		const cy = 70;
		ctx.strokeStyle = "rgba(122,106,74,.25)";
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.arc(cx, cy, 55, 0, Math.PI * 2);
		ctx.stroke();
		for (const axis of [
			{
				id: "x",
				x: 33,
				y: 95,
				color: "#c45c26"
			},
			{
				id: "y",
				x: 75,
				y: 25,
				color: "#2f7d4a"
			},
			{
				id: "z",
				x: 115,
				y: 98,
				color: "#2c5a8c"
			}
		]) {
			ctx.strokeStyle = axis.color;
			ctx.fillStyle = axis.color;
			ctx.lineWidth = 2.5;
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			ctx.lineTo(axis.x, axis.y);
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(axis.x, axis.y, 9, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#fffdf8";
			ctx.font = "bold 8px ui-monospace";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(axis.id.toUpperCase(), axis.x, axis.y);
		}
		ctx.fillStyle = "#fffdf8";
		ctx.beginPath();
		ctx.arc(cx, cy, 6, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#7a7368";
		ctx.stroke();
	}, [local, mode]);
	const endDrag = () => {
		drag.current = null;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel absolute bottom-24 right-[260px] z-30 hidden w-[190px] p-2 md:block",
		style: { transform: `translate(${offset.x}px, ${offset.y}px)` },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex cursor-grab items-center justify-between touch-none active:cursor-grabbing",
				onPointerDown: (event) => {
					event.currentTarget.setPointerCapture(event.pointerId);
					panelDrag.current = {
						x: event.clientX,
						y: event.clientY,
						ox: offset.x,
						oy: offset.y
					};
				},
				onPointerMove: (event) => {
					const start = panelDrag.current;
					if (!start) return;
					const next = {
						x: start.ox + event.clientX - start.x,
						y: start.oy + event.clientY - start.y
					};
					onOffset({
						x: Math.max(-window.innerWidth + 220, Math.min(window.innerWidth - 220, next.x)),
						y: Math.max(-window.innerHeight + 180, Math.min(window.innerHeight - 180, next.y))
					});
				},
				onPointerUp: () => {
					panelDrag.current = null;
				},
				onPointerCancel: () => {
					panelDrag.current = null;
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[9px] font-semibold uppercase tracking-wider text-muted",
					children: "Control"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("rounded border px-1.5 py-0.5 text-[8px]", planeEdit ? "border-accent bg-accent-soft text-accent" : "border-border text-muted"),
						onClick: () => onPlaneEdit(!planeEdit),
						children: planeEdit ? "EDIT" : "DRAW"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "rounded border border-border px-1.5 py-0.5 text-[8px] text-muted",
						onClick: () => setLocal((value) => !value),
						children: local ? "LCL" : "WLD"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 flex gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "flex-1 rounded border border-accent bg-accent-soft py-1 text-[8px]",
					children: "NAV"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "flex-1 rounded border border-border py-1 text-[8px] text-muted",
					children: "PERSP"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: "mx-auto mt-1 block h-[150px] w-[150px] touch-none",
				onPointerDown: (event) => {
					const rect = event.currentTarget.getBoundingClientRect();
					const x = event.clientX - rect.left;
					const y = event.clientY - rect.top;
					const nearest = [
						{
							axis: "x",
							x: 33,
							y: 95
						},
						{
							axis: "y",
							x: 75,
							y: 25
						},
						{
							axis: "z",
							x: 115,
							y: 98
						}
					].reduce((best, point) => Math.hypot(point.x - x, point.y - y) < Math.hypot(best.x - x, best.y - y) ? point : best);
					event.currentTarget.setPointerCapture(event.pointerId);
					drag.current = {
						axis: nearest.axis,
						point: event.clientY
					};
				},
				onPointerMove: (event) => {
					if (!drag.current) return;
					const delta = drag.current.point - event.clientY;
					if (Math.abs(delta) < 1) return;
					drag.current.point = event.clientY;
					onDrag(drag.current.axis, delta);
				},
				onPointerUp: endDrag,
				onPointerCancel: endDrag,
				title: "Drag a colored axis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mb-2 block text-[9px] uppercase tracking-wider text-muted",
				children: ["Depth", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mt-1 w-full accent-accent",
					type: "range",
					min: -2,
					max: 2,
					step: .02,
					defaultValue: 0,
					onChange: (event) => {
						const next = Number(event.target.value);
						onDepth((next - depth.current) * .35);
						depth.current = next;
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-2 grid grid-cols-3 gap-1",
				children: [
					"move",
					"rotate",
					"scale"
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: cn("rounded border py-1 text-[9px] uppercase", mode === item ? "border-accent bg-accent-soft text-accent" : "border-border text-muted"),
					onClick: () => onMode(item),
					children: item === "move" ? "Move" : item === "rotate" ? "Rot" : "Scale"
				}, item))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 grid grid-cols-2 gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "rounded border border-border py-1 text-[9px] text-muted",
					onClick: onAlign,
					children: "FACE"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "rounded border border-border py-1 text-[9px] text-muted",
					onClick: onView,
					children: "VIEW"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "w-full rounded border border-border py-1 text-[9px] text-muted",
					onClick: onReset,
					children: "RESET"
				})
			})
		]
	});
}
function StudioApp({ projectId }) {
	const nav = useNavigate();
	const hostRef = (0, import_react.useRef)(null);
	const engRef = (0, import_react.useRef)(null);
	const projRef = (0, import_react.useRef)(emptyProject());
	const [snap, setSnap] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("Untitled sketch");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [uiHidden, setUiHidden] = (0, import_react.useState)(false);
	const [rightOpen, setRightOpen] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("color");
	const [radial, setRadial] = (0, import_react.useState)(null);
	const [exportOpen, setExportOpen] = (0, import_react.useState)(false);
	const [arOn, setArOn] = (0, import_react.useState)(false);
	const [theme, setTheme] = (0, import_react.useState)("paper");
	const [pages, setPages] = (0, import_react.useState)(projRef.current.pages);
	const [pageIdx, setPageIdx] = (0, import_react.useState)(0);
	const [mobileSheet, setMobileSheet] = (0, import_react.useState)(null);
	const [controlOffset, setControlOffset] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const [inspectorOffset, setInspectorOffset] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const [quickOffset, setQuickOffset] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const quickDrag = (0, import_react.useRef)(null);
	const quickMoved = (0, import_react.useRef)(false);
	const inspectorDrag = (0, import_react.useRef)(null);
	const saveTimer = (0, import_react.useRef)(0);
	const saveLayout = (patch) => {
		saveSettings({
			...loadSettings(),
			...patch
		});
	};
	const bump = (0, import_react.useCallback)(() => {
		const e = engRef.current;
		if (e) setSnap(e.snapshot());
	}, []);
	(0, import_react.useEffect)(() => {
		const settings = loadSettings();
		setTheme(settings.theme);
		document.body.dataset.theme = settings.theme;
		setUiHidden(settings.uiHidden);
		setControlOffset(settings.controlOffset);
		setInspectorOffset(settings.inspectorOffset);
		setQuickOffset(settings.quickOffset);
	}, []);
	(0, import_react.useEffect)(() => {
		const host = hostRef.current;
		if (!host) return;
		let dead = false;
		let engine = null;
		let unsub = () => {};
		(async () => {
			const existing = projectId ? await loadProject(projectId) : null;
			const proj = existing ?? emptyProject();
			if (projectId && !existing) proj.id = projectId;
			projRef.current = proj;
			if (dead) return;
			setName(proj.name);
			setPages(proj.pages);
			setPageIdx(proj.currentPage);
			engine = new SketchEngine(host, proj.bg);
			engRef.current = engine;
			applyProjectSurface(engine, proj);
			engine.setFingerPen(loadSettings().fingerPen);
			engine.setGridStyle(loadSettings().gridStyle);
			unsub = engine.subscribe(bump);
			bump();
			setReady(true);
		})();
		const onResize = () => engine?.resize();
		window.addEventListener("resize", onResize);
		return () => {
			dead = true;
			window.removeEventListener("resize", onResize);
			unsub();
			engine?.dispose();
			engRef.current = null;
		};
	}, [projectId, bump]);
	const persist = (0, import_react.useCallback)(async (thumb) => {
		const e = engRef.current;
		const p = projRef.current;
		if (!e) return;
		const strokes = e.serializeStrokes();
		const pagesNext = p.pages.map((pg, i) => i === p.currentPage ? {
			...pg,
			strokes,
			thumb: thumb ?? pg.thumb
		} : pg);
		const snapE = e.snapshot();
		const next = {
			...p,
			name,
			pages: pagesNext,
			layers: snapE.layers.length ? snapE.layers : p.layers,
			surface: snapE.surface,
			camera: snapE.camera,
			updatedAt: Date.now(),
			thumb: thumb ?? p.thumb
		};
		projRef.current = next;
		setPages(next.pages);
		await saveProject(next);
	}, [name]);
	(0, import_react.useEffect)(() => {
		if (!snap) return;
		window.clearTimeout(saveTimer.current);
		saveTimer.current = window.setTimeout(() => {
			const thumb = engRef.current?.screenshot(.45);
			persist(thumb);
		}, 1600);
	}, [snap, persist]);
	(0, import_react.useEffect)(() => {
		const hide = () => {
			const thumb = engRef.current?.screenshot(.45);
			persist(thumb);
		};
		document.addEventListener("visibilitychange", hide);
		return () => document.removeEventListener("visibilitychange", hide);
	}, [persist]);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.code === "KeyH" && !e.metaKey && !e.ctrlKey) {
				if (e.target?.tagName === "INPUT") return;
				setUiHidden((v) => {
					const n = !v;
					const s = loadSettings();
					saveSettings({
						...s,
						uiHidden: n
					});
					return n;
				});
			}
			if (e.code === "Escape") {
				setRadial(null);
				setExportOpen(false);
				setMobileSheet(null);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const e = engRef.current;
	function switchPage(i) {
		if (!e) return;
		const p = projRef.current;
		const strokes = e.serializeStrokes();
		p.pages[p.currentPage] = {
			...p.pages[p.currentPage],
			strokes,
			thumb: e.screenshot(.4)
		};
		p.currentPage = i;
		e.loadStrokes(p.pages[i].strokes, p.layers);
		setPageIdx(i);
		setPages([...p.pages]);
	}
	function addPage() {
		if (!e) return;
		const p = projRef.current;
		p.pages[p.currentPage] = {
			...p.pages[p.currentPage],
			strokes: e.serializeStrokes(),
			thumb: e.screenshot(.4)
		};
		p.pages.push({
			id: `pg_${Date.now()}`,
			name: `Page ${p.pages.length + 1}`,
			strokes: []
		});
		p.currentPage = p.pages.length - 1;
		e.loadStrokes([]);
		setPageIdx(p.currentPage);
		setPages([...p.pages]);
	}
	async function enterAr() {
		if (!e?.renderer.domElement) return;
		try {
			const xr = navigator.xr;
			if (xr && await xr.isSessionSupported("immersive-ar")) {
				const session = await xr.requestSession("immersive-ar", { optionalFeatures: ["local-floor", "hit-test"] });
				e.renderer.xr.enabled = true;
				await e.renderer.xr.setSession(session);
				setArOn(true);
				session.addEventListener("end", () => {
					e.renderer.xr.enabled = false;
					setArOn(false);
				});
				return;
			}
		} catch {}
		setArOn(true);
		e?.say("AR fallback — tilt the device");
		const onOri = (ev) => {
			if (!e) return;
			const a = (ev.alpha ?? 0) * Math.PI / 180;
			const b = (ev.beta ?? 45) * Math.PI / 180;
			e.cam.theta = a;
			e.cam.phi = Math.max(.15, Math.min(Math.PI - .15, b));
		};
		window.addEventListener("deviceorientation", onOri);
		enterAr._ori = onOri;
	}
	function exitAr() {
		setArOn(false);
		const onOri = enterAr._ori;
		if (onOri) window.removeEventListener("deviceorientation", onOri);
		try {
			e?.renderer.xr.getSession()?.end();
		} catch {}
	}
	const selected = snap?.selected.length ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-dvh w-full overflow-hidden bg-bg text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: hostRef,
				className: "absolute inset-0 touch-none bg-bg"
			}),
			!ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-20 grid place-items-center bg-bg",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm text-muted",
					children: "Opening studio…"
				})
			}),
			!uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "panel absolute left-1/2 top-3 z-30 flex max-w-[calc(100vw-8.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto px-2 py-1.5 no-scrollbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: () => nav({ to: "/" }),
						title: "Gallery",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: name,
						onChange: (ev) => setName(ev.target.value),
						className: "h-8 w-28 bg-transparent px-1 text-sm font-medium outline-none md:w-44"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mx-1 h-4 w-px bg-border" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: () => e?.undoLast(),
						title: "Undo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: () => e?.redoLast(),
						title: "Redo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mx-1 hidden h-4 w-px bg-border sm:block" }),
					[
						"front",
						"top",
						"iso"
					].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "hidden h-8 rounded-lg px-2 text-[11px] font-medium uppercase tracking-wider text-muted hover:text-ink sm:inline-flex",
						onClick: () => e?.presetView(v),
						children: v
					}, v)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("icon-btn", snap?.walk && "on"),
						title: "Walk (WASD)",
						onClick: () => e?.setWalk(!snap?.walk),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scan, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						title: "AR view",
						onClick: () => arOn ? exitAr() : void enterAr(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Aperture, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						title: "Export",
						onClick: () => setExportOpen(true),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "panel absolute left-3 top-3 z-40 grid size-10 place-items-center",
				onClick: () => setUiHidden((v) => !v),
				title: "Hide UI (H)",
				children: uiHidden ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" })
			}),
			!uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "panel absolute bottom-24 left-3 top-16 z-30 hidden w-[52px] flex-col items-center gap-1 overflow-y-auto py-2 no-scrollbar",
				children: [
					TOOLS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("icon-btn", snap?.tool === t.id && "on"),
						title: `${t.label} (${t.key})`,
						onClick: () => e?.setTool(t.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "size-4" })
					}, t.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "my-1 h-px w-6 bg-border" }),
					SURFS.slice(0, 4).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("icon-btn", snap?.surface.kind === s.id && "on"),
						title: s.label,
						onClick: () => e?.setSurfaceKind(s.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "size-4" })
					}, s.id))
				]
			}),
			!uiHidden && rightOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "panel absolute bottom-24 right-3 top-16 z-30 hidden w-[240px] flex-col overflow-hidden md:flex",
				style: { transform: `translate(${inspectorOffset.x}px, ${inspectorOffset.y}px)` },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex cursor-grab touch-none border-b border-border active:cursor-grabbing",
					onPointerDown: (event) => {
						event.currentTarget.setPointerCapture(event.pointerId);
						inspectorDrag.current = {
							x: event.clientX,
							y: event.clientY,
							ox: inspectorOffset.x,
							oy: inspectorOffset.y
						};
					},
					onPointerMove: (event) => {
						const start = inspectorDrag.current;
						if (!start) return;
						const next = {
							x: start.ox + event.clientX - start.x,
							y: start.oy + event.clientY - start.y
						};
						const bounded = {
							x: Math.max(-window.innerWidth + 260, Math.min(window.innerWidth - 260, next.x)),
							y: Math.max(-window.innerHeight + 140, Math.min(window.innerHeight - 140, next.y))
						};
						setInspectorOffset(bounded);
						saveLayout({ inspectorOffset: bounded });
					},
					onPointerUp: () => {
						inspectorDrag.current = null;
					},
					onPointerCancel: () => {
						inspectorDrag.current = null;
					},
					children: [
						["color", "Color"],
						["brush", "Brush"],
						["layer", "Layer"],
						["sym", "Sym"],
						["surf", "Surf"],
						["settings", "Settings"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("flex-1 py-2 text-[10px] font-semibold uppercase tracking-wider", tab === id ? "text-accent" : "text-muted"),
						onClick: () => setTab(id),
						children: label
					}, id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-3 no-scrollbar",
					children: [
						tab === "color" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorWheel, {
								color: snap.color,
								onChange: (c) => e?.setColor(c)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 grid grid-cols-8 gap-1.5",
								children: PALETTE.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: cn("aspect-square rounded-md border", snap.color.toLowerCase() === c.toLowerCase() ? "border-accent ring-2 ring-accent/30" : "border-border"),
									style: { background: c },
									onClick: () => e?.setColor(c)
								}, c))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 font-mono text-[11px] text-muted",
								children: snap.color
							})
						] }),
						tab === "brush" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-1.5",
									children: BRUSHES.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: cn("rounded-xl border px-2 py-2 text-left", snap.brush === b.id ? "border-accent bg-accent-soft" : "border-border"),
										onClick: () => e?.setBrush(b.id),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-semibold",
											children: b.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-muted",
											children: b.blurb
										})]
									}, b.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-[11px] font-medium text-muted",
									children: [
										"Size ",
										snap.size.toFixed(1),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: .3,
											max: 8,
											step: .1,
											value: snap.size,
											onChange: (ev) => e?.setSize(Number(ev.target.value)),
											className: "mt-1 w-full accent-accent"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-[11px] font-medium text-muted",
									children: [
										"Opacity ",
										Math.round(snap.opacity * 100),
										"%",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: .1,
											max: 1,
											step: .02,
											value: snap.opacity,
											onChange: (ev) => e?.setOpacity(Number(ev.target.value)),
											className: "mt-1 w-full accent-accent"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between text-xs",
									children: ["Pressure", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: snap.pressureOn,
										onChange: (ev) => e?.setPressure(ev.target.checked)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between text-xs",
									children: ["Tilt", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: snap.tiltOn,
										onChange: (ev) => e?.setTilt(ev.target.checked)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between text-xs",
									children: ["Finger as pen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: snap.fingerPen,
										onChange: (ev) => {
											e?.setFingerPen(ev.target.checked);
											saveSettings({
												...loadSettings(),
												fingerPen: ev.target.checked
											});
										}
									})]
								}),
								snap.tool === "shape" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1 pt-1",
									children: SHAPES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: cn("rounded-lg border px-2 py-1 text-[11px]", snap.shape === s.id ? "border-accent bg-accent-soft" : "border-border"),
										onClick: () => e?.setShape(s.id),
										children: s.label
									}, s.id))
								})
							]
						}),
						tab === "layer" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1",
							children: snap.layers.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cn("flex items-center gap-2 rounded-xl border px-2 py-1.5", snap.layer === l.id ? "border-accent bg-accent-soft" : "border-transparent"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => e?.setLayers(snap.layers.map((x) => x.id === l.id ? {
										...x,
										visible: !x.visible
									} : x)),
									children: l.visible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5 text-subtle" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "flex-1 text-left text-xs font-medium",
									onClick: () => e?.setLayer(l.id),
									children: l.name
								})]
							}, l.id))
						}),
						tab === "sym" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [[
								"off",
								"x",
								"y",
								"z",
								"radial"
							].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: cn("flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs", snap.symmetry.mode === m ? "border-accent bg-accent-soft" : "border-border"),
								onClick: () => e?.setSymmetry({
									...snap.symmetry,
									mode: m
								}),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlipHorizontal2, { className: "size-3.5" }), m === "off" ? "Off" : m === "radial" ? "Radial" : `Mirror ${m.toUpperCase()}`]
								})
							}, m)), snap.symmetry.mode === "radial" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-[11px] text-muted",
								children: [
									"Copies ",
									snap.symmetry.count,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 2,
										max: 12,
										value: snap.symmetry.count,
										onChange: (ev) => e?.setSymmetry({
											...snap.symmetry,
											count: Number(ev.target.value)
										}),
										className: "mt-1 w-full accent-accent"
									})
								]
							})]
						}),
						tab === "surf" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-1.5",
									children: SURFS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: cn("grid place-items-center gap-1 rounded-xl border py-2", snap.surface.kind === s.id ? "border-accent bg-accent-soft" : "border-border"),
										onClick: () => e?.setSurfaceKind(s.id),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px]",
											children: s.label
										})]
									}, s.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1",
									children: [
										"xy",
										"xz",
										"yz"
									].map((pl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: cn("flex-1 rounded-lg border py-1 text-[11px] uppercase", snap.surface.plane === pl ? "border-accent bg-accent-soft" : "border-border"),
										onClick: () => e?.setPlane(pl),
										children: pl
									}, pl))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border bg-bg/40 p-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Surface transform" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-[9px] text-subtle",
												children: [
													Math.round(snap.surface.euler.x * 180 / Math.PI),
													"° / ",
													Math.round(snap.surface.euler.y * 180 / Math.PI),
													"° / ",
													Math.round(snap.surface.euler.z * 180 / Math.PI),
													"°"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-3 gap-1 text-[10px]",
											children: [
												"x",
												"y",
												"z"
											].map((axis) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: cn("w-3 font-semibold", axis === "x" ? "text-axis-x" : axis === "y" ? "text-axis-y" : "text-axis-z"),
														children: axis.toUpperCase()
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "h-6 flex-1 rounded border border-border",
														onClick: () => e?.rotateSurface(axis, -Math.PI / 12),
														children: "-"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "h-6 flex-1 rounded border border-border",
														onClick: () => e?.rotateSurface(axis, Math.PI / 12),
														children: "+"
													})
												]
											}, axis))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 grid grid-cols-2 gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => e?.alignViewToSurface(),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Orbit, { className: "size-3" }), " Align"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => e?.resetSurface(),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3" }), " Reset"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex justify-between text-[9px] text-muted",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"POS ",
												snap.surface.pos.x.toFixed(1),
												", ",
												snap.surface.pos.y.toFixed(1),
												", ",
												snap.surface.pos.z.toFixed(1)
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["SCALE ", snap.surface.scale.toFixed(2)] })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-1 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-axis-x",
											children: "X"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-md border border-border",
											onClick: () => e?.nudgeSurface("x", -.2),
											children: "−"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-md border border-border",
											onClick: () => e?.nudgeSurface("x", .2),
											children: "+"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-axis-y",
											children: "Y"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-md border border-border",
											onClick: () => e?.nudgeSurface("y", -.2),
											children: "−"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-md border border-border",
											onClick: () => e?.nudgeSurface("y", .2),
											children: "+"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-axis-z",
											children: "Z"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-md border border-border",
											onClick: () => e?.nudgeSurface("z", -.2),
											children: "−"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "rounded-md border border-border",
											onClick: () => e?.nudgeSurface("z", .2),
											children: "+"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => e?.scaleSurface(.9),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-3" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => e?.scaleSurface(1.1),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => e?.setGrid(!snap.grid),
											children: "Grid"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => e?.setDepth(!snap.depthCue),
											children: "Depth"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "w-full",
									onClick: () => e?.setOrtho(!snap.ortho),
									children: snap.ortho ? "Perspective" : "Orthographic"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-[11px] text-muted",
									children: ["Reference image", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/*",
										className: "mt-1 block w-full text-[10px]",
										onChange: async (ev) => {
											const f = ev.target.files?.[0];
											if (!f) return;
											const url = await readDataUrl(f);
											projRef.current.reference = {
												src: url,
												opacity: .45
											};
										}
									})]
								})
							]
						}),
						tab === "settings" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted",
									children: "Theme"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-1.5",
									children: [
										"paper",
										"dark",
										"light",
										"eink"
									].map((th) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: cn("rounded-lg border py-2 text-[10px] uppercase", theme === th ? "border-accent bg-accent-soft" : "border-border"),
										onClick: () => {
											const bg = th === "dark" ? "#161412" : th === "light" ? "#F4F5F7" : th === "eink" ? "#FFFFFF" : "#EDE8DC";
											setTheme(th);
											document.body.dataset.theme = th;
											saveSettings({
												...loadSettings(),
												theme: th
											});
											e?.setBg(bg);
											projRef.current.bg = bg;
											projRef.current.theme = th;
										},
										children: th
									}, th))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted",
									children: "Canvas background"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 rounded-lg border border-border p-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "color",
										value: projRef.current.bg,
										onChange: (event) => {
											e?.setBg(event.target.value);
											projRef.current.bg = event.target.value;
										},
										className: "size-8 cursor-pointer rounded border-0 bg-transparent p-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-[10px] text-muted",
										children: projRef.current.bg
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted",
									children: "Grid style"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-1.5",
									children: [
										"clean",
										"dot",
										"line",
										"graph",
										"notebook"
									].map((style) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: cn("rounded-lg border py-2 text-[10px] uppercase", snap.gridStyle === style ? "border-accent bg-accent-soft" : "border-border"),
										onClick: () => {
											e?.setGridStyle(style);
											saveLayout({ gridStyle: style });
										},
										children: style
									}, style))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between rounded-lg border border-border px-2 py-2 text-xs",
									children: ["Plane Edit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: snap.planeEdit,
										onChange: (event) => e?.setPlaneEdit(event.target.checked)
									})]
								})
							]
						})
					]
				})]
			}),
			!uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "absolute right-3 top-3 z-30 hidden size-8 place-items-center rounded-lg text-muted md:grid",
				onClick: () => setRightOpen((v) => !v),
				children: rightOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-3.5" })
			}),
			!uiHidden && snap?.planeEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurfaceGizmo, {
				mode: snap.surfaceMode,
				onMode: (mode) => e?.setSurfaceMode(mode),
				onDrag: (axis, delta) => e?.dragSurface(axis, delta),
				onDepth: (delta) => e?.moveSurfaceDepth(delta),
				onAlign: () => e?.alignViewToSurface(),
				onView: () => e?.alignSurfaceToView(),
				onReset: () => e?.resetSurface(),
				planeEdit: snap.planeEdit,
				onPlaneEdit: (value) => e?.setPlaneEdit(value),
				offset: controlOffset,
				onOffset: (offset) => {
					setControlOffset(offset);
					saveLayout({ controlOffset: offset });
				}
			}),
			!uiHidden && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel absolute bottom-20 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1.5 px-2 py-1.5 md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("rounded-lg px-2.5 py-1.5 text-[10px] font-semibold uppercase", snap.state === "GUIDE_EDIT" ? "bg-accent text-accent-fg" : "bg-accent-soft text-accent"),
						onClick: () => {
							if (snap.state === "GUIDE_EDIT") e?.setPlaneEdit(false);
							else if (snap.state === "STROKE_DRAW") {
								e?.alignSurfaceToView();
								e?.setPlaneEdit(true);
							} else e?.startNewGuide();
						},
						children: snap.state === "GUIDE_EDIT" ? "Start drawing" : snap.state === "STROKE_DRAW" ? "Edit surface" : "New guide"
					}),
					snap.state === "GUIDE_EDIT" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "rounded-lg border border-border px-2 py-1.5 text-[10px] uppercase text-muted",
						onClick: () => e?.setDepthMode(snap.depthMode === "guide" ? "screen" : "guide"),
						children: snap.depthMode === "guide" ? "Guide depth" : "Screen depth"
					}),
					snap.state === "GUIDE_EDIT" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "rounded-lg border border-border px-2 py-1.5 text-[10px] font-semibold uppercase text-accent",
						onClick: () => e?.extrudeGuide(2),
						title: "Copy this face deeper and connect the corners",
						children: "Extrude"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn size-8",
						onClick: () => {
							setTab("color");
							setRightOpen(true);
						},
						title: "Color and brush",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-4 rounded-full border border-border",
							style: { background: snap.color }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn size-8",
						onClick: () => {
							setTab("settings");
							setRightOpen(true);
						},
						title: "Settings",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn size-8",
						onClick: () => e?.resetView(),
						title: "Reset view",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5" })
					})
				]
			}),
			!uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel flex items-center gap-1.5 px-2 py-1.5",
					children: [pages.map((pg, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => switchPage(i),
						className: cn("relative h-10 w-12 overflow-hidden rounded-lg border", i === pageIdx ? "border-accent" : "border-border"),
						style: {
							backgroundImage: pg.thumb ? `url(${pg.thumb})` : void 0,
							backgroundSize: "cover"
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute bottom-0 right-0 bg-surface/80 px-1 text-[9px]",
							children: i + 1
						})
					}, pg.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: addPage,
						title: "Add page",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
					})]
				})
			}),
			!uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "panel absolute bottom-3 left-3 right-3 z-30 flex items-center justify-around px-1 py-1 md:hidden",
				children: [
					TOOLS.slice(0, 5).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("icon-btn", snap?.tool === t.id && "on"),
						onClick: () => e?.setTool(t.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "size-5" })
					}, t.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: () => setMobileSheet("color"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-5 rounded-full border border-border",
							style: { background: snap?.color }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: cn("icon-btn", mobileSheet === "surface" && "on"),
						onClick: () => setMobileSheet("surface"),
						title: "Surface controls",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cuboid, { className: "size-5" })
					})
				]
			}),
			selected > 0 && !uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Joystick, {
				mode: snap?.transformMode ?? "move",
				axis: snap?.axisLock ?? "off",
				onMode: (m) => e?.setTransformMode(m),
				onAxis: (a) => e?.setAxisLock(a),
				onMove: (dx, dy) => e?.applyJoystick(dx, dy),
				onEnd: () => e?.commitTransform(),
				onDup: () => e?.duplicateSelected(),
				onDel: () => e?.deleteSelected()
			}),
			!uiHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "panel absolute bottom-24 right-4 z-30 grid size-12 touch-none place-items-center rounded-full md:bottom-20",
				style: { transform: `translate(${quickOffset.x}px, ${quickOffset.y}px)` },
				onPointerDown: (event) => {
					event.currentTarget.setPointerCapture(event.pointerId);
					quickMoved.current = false;
					quickDrag.current = {
						x: event.clientX,
						y: event.clientY,
						ox: quickOffset.x,
						oy: quickOffset.y
					};
				},
				onPointerMove: (event) => {
					const start = quickDrag.current;
					if (!start) return;
					const dx = event.clientX - start.x;
					const dy = event.clientY - start.y;
					if (Math.hypot(dx, dy) > 4) quickMoved.current = true;
					const next = {
						x: Math.max(-window.innerWidth + 80, Math.min(window.innerWidth - 80, start.ox + dx)),
						y: Math.max(-window.innerHeight + 100, Math.min(window.innerHeight - 100, start.oy + dy))
					};
					setQuickOffset(next);
					saveLayout({ quickOffset: next });
				},
				onPointerUp: () => {
					quickDrag.current = null;
				},
				onPointerCancel: () => {
					quickDrag.current = null;
				},
				onClick: () => {
					if (quickMoved.current) return;
					setRadial({
						x: window.innerWidth / 2,
						y: window.innerHeight / 2
					});
				},
				title: "Quick menu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cuboid, { className: "size-5" })
			}),
			radial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radial, {
				x: radial.x,
				y: radial.y,
				onClose: () => setRadial(null),
				onUndo: () => {
					e?.undoLast();
					setRadial(null);
				},
				onRedo: () => {
					e?.redoLast();
					setRadial(null);
				},
				onErase: () => {
					e?.setTool(snap?.tool === "erase" ? "draw" : "erase");
					setRadial(null);
				},
				onColor: () => {
					setTab("color");
					setRightOpen(true);
					setMobileSheet("color");
					setRadial(null);
				},
				onView: () => {
					e?.resetView();
					setRadial(null);
				}
			}),
			snap?.toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink/85 px-3 py-1.5 text-xs text-accent-fg",
				children: snap.toast
			}),
			snap?.walk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-ink/40",
				children: "+"
			}),
			arOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-x-0 top-16 z-40 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "primary",
					onClick: exitAr,
					children: "Exit AR"
				})
			}),
			exportOpen && e && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-50 grid place-items-center bg-ink/30 p-4",
				onClick: () => setExportOpen(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel w-full max-w-sm p-5",
					onClick: (ev) => ev.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-3 font-display text-xl",
							children: "Export / Import"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => {
										persist(e.screenshot(.5)).then(() => exportProjectJson(projRef.current));
									},
									children: "Sketch3D JSON"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => exportPng(e.screenshotPng(), name),
									children: "PNG image"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => void exportGltf(e.getStrokeRoot(), name),
									children: "GLB (3D)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => exportObj(e.getStrokeRoot(), name),
									children: "OBJ"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }),
										"Import JSON",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "application/json",
											className: "hidden",
											onChange: async (ev) => {
												const f = ev.target.files?.[0];
												if (!f) return;
												const data = await readJsonFile(f);
												if (data?.pages) {
													projRef.current = {
														...data,
														id: projRef.current.id
													};
													setName(data.name);
													applyProjectSurface(e, projRef.current);
													setPages(data.pages);
												}
											}
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									onClick: () => e.clearPage(),
									children: "Clear page"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex gap-1",
							children: [
								"paper",
								"dark",
								"light",
								"eink"
							].map((th) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: cn("flex-1 rounded-lg border py-1 text-[10px] uppercase", theme === th ? "border-accent bg-accent-soft" : "border-border"),
								onClick: () => {
									setTheme(th);
									document.body.dataset.theme = th;
									saveSettings({
										...loadSettings(),
										theme: th
									});
									const bg = th === "dark" ? "#161412" : th === "light" ? "#F4F5F7" : th === "eink" ? "#FFFFFF" : "#EDE8DC";
									e.setBg(bg);
									projRef.current.bg = bg;
									projRef.current.theme = th;
								},
								children: th
							}, th))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => setExportOpen(false),
								children: "Close"
							})
						})
					]
				})
			}),
			mobileSheet === "color" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-x-0 bottom-0 z-40 p-3 md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel max-h-[70vh] overflow-y-auto p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold",
								children: "Color & brush"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setMobileSheet(null),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorWheel, {
							color: snap.color,
							onChange: (c) => e?.setColor(c)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid grid-cols-8 gap-1.5",
							children: PALETTE.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "aspect-square rounded-md border border-border",
								style: { background: c },
								onClick: () => e?.setColor(c)
							}, c))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid grid-cols-4 gap-1",
							children: BRUSHES.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: cn("rounded-lg border py-1 text-[10px]", snap.brush === b.id ? "border-accent bg-accent-soft" : "border-border"),
								onClick: () => e?.setBrush(b.id),
								children: b.name
							}, b.id))
						})
					]
				})
			}),
			mobileSheet === "surface" && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-x-0 bottom-0 z-40 p-3 md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel max-h-[70vh] overflow-y-auto p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold",
								children: "3D surface"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setMobileSheet(null),
								title: "Close surface controls",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								"xy",
								"xz",
								"yz"
							].map((pl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: cn("rounded-lg border py-2 text-xs uppercase", snap.surface.plane === pl ? "border-accent bg-accent-soft" : "border-border"),
								onClick: () => e?.setPlane(pl),
								children: pl
							}, pl))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 rounded-lg border border-border p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rotate surface" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [Math.round(snap.surface.euler.y * 180 / Math.PI), "° Y"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									"x",
									"y",
									"z"
								].map((axis) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "h-9 rounded border border-border text-lg",
											onClick: () => e?.rotateSurface(axis, -Math.PI / 12),
											children: "-"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "h-9 rounded border border-border text-lg",
											onClick: () => e?.rotateSurface(axis, Math.PI / 12),
											children: "+"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("col-span-2 text-center text-[10px] font-semibold", axis === "x" ? "text-axis-x" : axis === "y" ? "text-axis-y" : "text-axis-z"),
											children: axis.toUpperCase()
										})
									]
								}, axis))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								onClick: () => e?.alignViewToSurface(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Orbit, { className: "size-3" }), " Align view"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								onClick: () => e?.resetSurface(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3" }), " Reset"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								className: "w-full",
								onClick: () => e?.extrudeGuide(2),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { className: "size-3" }), " Extrude face"]
							})
						})
					]
				})
			}),
			snap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute left-3 top-16 z-20 hidden text-[10px] tracking-wide text-muted md:block",
				children: [
					snap.tool.toUpperCase(),
					" · ",
					snap.strokeCount,
					" strokes",
					snap.walk ? " · WASD walk" : " · 2F orbit · wheel zoom"
				]
			})
		]
	});
}
function Radial({ x: _x, y: _y, onClose, onUndo, onRedo, onErase, onColor, onView }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-ink/10",
		onPointerDown: onClose,
		children: [[
			{
				label: "Undo",
				fn: onUndo,
				dx: 0,
				dy: -1
			},
			{
				label: "Redo",
				fn: onRedo,
				dx: 0,
				dy: 1
			},
			{
				label: "Erase",
				fn: onErase,
				dx: 1,
				dy: 0
			},
			{
				label: "Color",
				fn: onColor,
				dx: -1,
				dy: 0
			},
			{
				label: "View",
				fn: onView,
				dx: -.72,
				dy: -.72
			}
		].map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			className: "panel absolute left-1/2 top-1/2 flex size-14 flex-col items-center justify-center rounded-full text-[10px] font-medium",
			style: { transform: `translate(calc(-50% + ${it.dx * 92}px), calc(-50% + ${it.dy * 92}px))` },
			onPointerDown: (e) => e.stopPropagation(),
			onClick: it.fn,
			children: it.label
		}, it.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			className: "absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink text-accent-fg",
			onPointerDown: (e) => e.stopPropagation(),
			onClick: onClose,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "mx-auto size-4" })
		})]
	});
}
function Joystick({ mode, axis, onMode, onAxis, onMove, onEnd, onDup, onDel }) {
	const pad = (0, import_react.useRef)(null);
	const dragging = (0, import_react.useRef)(false);
	const origin = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const [knob, setKnob] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	function start(e) {
		dragging.current = true;
		origin.current = {
			x: e.clientX,
			y: e.clientY
		};
		e.currentTarget.setPointerCapture(e.pointerId);
	}
	function move(e) {
		if (!dragging.current) return;
		const dx = e.clientX - origin.current.x;
		const dy = e.clientY - origin.current.y;
		const len = Math.hypot(dx, dy);
		const max = 36;
		const s = len > max ? max / len : 1;
		setKnob({
			x: dx * s,
			y: dy * s
		});
		onMove(dx, dy);
		origin.current = {
			x: e.clientX,
			y: e.clientY
		};
	}
	function end() {
		dragging.current = false;
		setKnob({
			x: 0,
			y: 0
		});
		onEnd();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel absolute bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 px-3 py-2 md:bottom-20 md:left-auto md:right-24 md:translate-x-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-1",
				children: [
					"move",
					"rotate",
					"scale"
				].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: cn("rounded-md px-2 py-0.5 text-[10px] uppercase tracking-wide", mode === m ? "bg-accent-soft text-accent" : "text-muted"),
					onClick: () => onMode(m),
					children: m
				}, m))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: pad,
				className: "relative size-[88px] rounded-full border border-border bg-bg/70",
				onPointerDown: start,
				onPointerMove: move,
				onPointerUp: end,
				onPointerCancel: end,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent",
					style: { transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-1",
				children: [
					"off",
					"x",
					"y",
					"z"
				].map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: cn("rounded-md px-2 py-0.5 text-[10px] uppercase", axis === a ? "bg-accent-soft text-accent" : "text-muted", a === "x" && "text-axis-x", a === "y" && "text-axis-y", a === "z" && "text-axis-z"),
					onClick: () => onAxis(a),
					children: a
				}, a))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: onDup,
						title: "Duplicate",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: onDel,
						title: "Delete",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						onClick: () => onMode(mode),
						title: "Reset gizmo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" })
					})
				]
			})
		]
	});
}
//#endregion
export { StudioApp };
