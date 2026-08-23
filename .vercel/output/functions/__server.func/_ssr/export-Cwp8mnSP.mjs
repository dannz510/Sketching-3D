import { R as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as GLTFExporter, t as OBJExporter } from "../_libs/three.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/export-Cwp8mnSP.js
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function uid(prefix = "id") {
	return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}
function clamp(n, a, b) {
	return Math.max(a, Math.min(b, n));
}
function Button({ className, variant = "ghost", size = "md", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		className: cn("inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 ease-out disabled:opacity-40", size === "sm" && "h-8 rounded-lg px-3 text-xs", size === "md" && "h-10 rounded-xl px-4 text-sm", size === "lg" && "h-12 rounded-2xl px-5 text-sm", size === "icon" && "size-10 rounded-xl", variant === "primary" && "bg-accent text-accent-fg hover:opacity-90", variant === "ghost" && "text-muted hover:bg-ink/6 hover:text-ink", variant === "soft" && "bg-accent-soft text-accent hover:opacity-90", variant === "danger" && "text-danger hover:bg-danger/10", variant === "outline" && "border border-border text-ink hover:bg-ink/5", className),
		...props
	});
}
var DEFAULT_LAYERS = [
	{
		id: 0,
		name: "Sketch",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 1,
		name: "Ink",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 2,
		name: "Color",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 3,
		name: "Notes",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 4,
		name: "Overlay",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 5,
		name: "Guides",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 6,
		name: "Ref",
		visible: true,
		locked: false,
		opacity: 1
	},
	{
		id: 7,
		name: "FX",
		visible: true,
		locked: false,
		opacity: 1
	}
];
var IDENTITY = [
	1,
	0,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	1
];
var PALETTE = [
	"#1A1814",
	"#3D3A34",
	"#7A7368",
	"#C4B49A",
	"#F7F3EA",
	"#FFFFFF",
	"#2F5D50",
	"#4A8A74",
	"#C45C26",
	"#D4A017",
	"#8C2F2A",
	"#2C5A8C",
	"#6B4C9A",
	"#E8D5C4",
	"#1B1B1F",
	"#5C7A6A"
];
var DB_NAME = "sketch3d";
var DB_VER = 1;
var STORE = "projects";
var SETTINGS_KEY = "sk3d_settings_v1";
var defaultSettings = {
	theme: "paper",
	fingerPen: false,
	lastId: null,
	fab: null,
	uiHidden: false,
	side: "left",
	gridStyle: "dot",
	controlOffset: {
		x: 0,
		y: 0
	},
	inspectorOffset: {
		x: 0,
		y: 0
	},
	quickOffset: {
		x: 0,
		y: 0
	}
};
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VER);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
function emptyProject(name = "Untitled") {
	return {
		version: 1,
		id: uid("prj"),
		name,
		updatedAt: Date.now(),
		pages: [{
			id: uid("pg"),
			name: "Page 1",
			strokes: []
		}],
		currentPage: 0,
		layers: DEFAULT_LAYERS.map((l) => ({ ...l })),
		surface: {
			guideId: uid("guide"),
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
		},
		camera: {
			theta: Math.PI / 4,
			phi: Math.PI / 3,
			radius: 12,
			target: {
				x: 0,
				y: 0,
				z: 0
			},
			ortho: false
		},
		views: [],
		bg: "#EDE8DC",
		theme: "paper",
		reference: null
	};
}
function migrate(raw) {
	const p = {
		...emptyProject(),
		...raw
	};
	p.version = 1;
	if (!p.pages?.length) p.pages = emptyProject().pages;
	if (!p.layers?.length) p.layers = DEFAULT_LAYERS.map((l) => ({ ...l }));
	return p;
}
async function listProjects() {
	try {
		const db = await openDb();
		return await new Promise((resolve, reject) => {
			const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
			req.onsuccess = () => {
				const rows = req.result.map(migrate);
				rows.sort((a, b) => b.updatedAt - a.updatedAt);
				resolve(rows);
			};
			req.onerror = () => reject(req.error);
		});
	} catch {
		return [];
	}
}
async function loadProject(id) {
	try {
		const db = await openDb();
		return await new Promise((resolve, reject) => {
			const req = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
			req.onsuccess = () => {
				resolve(req.result ? migrate(req.result) : null);
			};
			req.onerror = () => reject(req.error);
		});
	} catch {
		return null;
	}
}
async function saveProject(project) {
	const next = {
		...project,
		updatedAt: Date.now(),
		version: 1
	};
	try {
		const db = await openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE, "readwrite");
			tx.objectStore(STORE).put(next);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	} catch (err) {
		console.warn("save failed", err);
	}
}
async function deleteProject(id) {
	try {
		const db = await openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE, "readwrite");
			tx.objectStore(STORE).delete(id);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	} catch {}
}
function loadSettings() {
	try {
		const raw = localStorage.getItem(SETTINGS_KEY);
		if (!raw) return { ...defaultSettings };
		const parsed = JSON.parse(raw);
		return {
			...defaultSettings,
			...parsed,
			controlOffset: {
				...defaultSettings.controlOffset,
				...parsed.controlOffset
			},
			inspectorOffset: {
				...defaultSettings.inspectorOffset,
				...parsed.inspectorOffset
			},
			quickOffset: {
				...defaultSettings.quickOffset,
				...parsed.quickOffset
			}
		};
	} catch {
		return { ...defaultSettings };
	}
}
function saveSettings(s) {
	try {
		localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
	} catch {}
}
function downloadBlob(blob, name) {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(blob);
	a.download = name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function exportProjectJson(project) {
	downloadBlob(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), `${safe(project.name)}.sketch3d.json`);
}
function exportPng(dataUrl, name) {
	const a = document.createElement("a");
	a.href = dataUrl;
	a.download = `${safe(name)}.png`;
	a.click();
}
async function exportGltf(root, name) {
	const result = await new GLTFExporter().parseAsync(root, { binary: true });
	downloadBlob(result instanceof ArrayBuffer ? new Blob([result], { type: "model/gltf-binary" }) : new Blob([JSON.stringify(result)], { type: "model/gltf+json" }), `${safe(name)}.glb`);
}
function exportObj(root, name) {
	const text = new OBJExporter().parse(root);
	downloadBlob(new Blob([text], { type: "text/plain" }), `${safe(name)}.obj`);
}
function safe(n) {
	return n.replace(/[^\w\-]+/g, "_").slice(0, 48) || "sketch3d";
}
function readJsonFile(file) {
	return new Promise((resolve, reject) => {
		const r = new FileReader();
		r.onload = () => {
			try {
				resolve(JSON.parse(String(r.result)));
			} catch (e) {
				reject(e);
			}
		};
		r.onerror = () => reject(r.error);
		r.readAsText(file);
	});
}
function readDataUrl(file) {
	return new Promise((resolve, reject) => {
		const r = new FileReader();
		r.onload = () => resolve(String(r.result));
		r.onerror = () => reject(r.error);
		r.readAsDataURL(file);
	});
}
//#endregion
export { readJsonFile as _, clamp as a, uid as b, emptyProject as c, exportPng as d, exportProjectJson as f, readDataUrl as g, loadSettings as h, PALETTE as i, exportGltf as l, loadProject as m, DEFAULT_LAYERS as n, cn as o, listProjects as p, IDENTITY as r, deleteProject as s, Button as t, exportObj as u, saveProject as v, saveSettings as y };
