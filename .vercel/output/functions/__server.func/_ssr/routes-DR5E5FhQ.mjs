import { i as __toESM } from "../_runtime.mjs";
import { L as require_react, R as require_jsx_runtime, _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as readJsonFile, b as uid, c as emptyProject, n as DEFAULT_LAYERS, p as listProjects, r as IDENTITY, s as deleteProject, t as Button, v as saveProject } from "./export-jcHXXjsv.mjs";
import { E as Cuboid, b as FlipHorizontal2, k as Box, m as PenLine, n as WandSparkles, p as Plus, r as Upload, s as Trash2, u as Scan, v as Layers } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DR5E5FhQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function v(x, y, z) {
	return {
		x,
		y,
		z
	};
}
function stroke(pts, color, size = 1.4, brush = "ink") {
	return {
		id: uid("s"),
		pts,
		widths: pts.map(() => 1),
		color,
		opacity: .95,
		size,
		brush,
		layer: 1,
		flat: false,
		matrix: IDENTITY.slice()
	};
}
function line(a, b, steps = 8) {
	const pts = [];
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		pts.push({
			x: a.x + (b.x - a.x) * t,
			y: a.y + (b.y - a.y) * t,
			z: a.z + (b.z - a.z) * t
		});
	}
	return pts;
}
function rect(cx, cy, cz, w, d, y = 0) {
	const hw = w / 2, hd = d / 2;
	const p = [
		v(cx - hw, y + cy, cz - hd),
		v(cx + hw, y + cy, cz - hd),
		v(cx + hw, y + cy, cz + hd),
		v(cx - hw, y + cy, cz + hd),
		v(cx - hw, y + cy, cz - hd)
	];
	const out = [];
	for (let i = 0; i < 4; i++) out.push(...line(p[i], p[i + 1], 6));
	return out;
}
function projectOf(name, strokes, thumbHue) {
	return {
		version: 1,
		id: `sample_${name.toLowerCase().replace(/\s+/g, "_")}`,
		name,
		updatedAt: Date.now(),
		pages: [{
			id: uid("pg"),
			name: "Page 1",
			strokes
		}],
		currentPage: 0,
		layers: DEFAULT_LAYERS.map((l) => ({ ...l })),
		surface: {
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
			phi: Math.PI / 3.2,
			radius: 14,
			target: {
				x: 0,
				y: 1.2,
				z: 0
			},
			ortho: false
		},
		views: [],
		bg: thumbHue,
		theme: "paper",
		reference: null
	};
}
function samplePavilion() {
	const ink = "#1A1814";
	const pine = "#2F5D50";
	const s = [];
	s.push(stroke(rect(0, 0, 0, 6, 8), ink, 1.1, "technical"));
	for (const [x, z] of [
		[-2.4, -3.2],
		[2.4, -3.2],
		[-2.4, 3.2],
		[2.4, 3.2]
	]) s.push(stroke(line(v(x, 0, z), v(x, 3.2, z), 10), ink, 1.6, "technical"));
	s.push(stroke(rect(0, 3.2, 0, 7, 9), pine, 1.4, "ink"));
	s.push(stroke(rect(0, .12, -4.4, 2.4, 1.2), ink, 1, "technical"));
	s.push(stroke(rect(0, .28, -4.9, 2.4, .8), ink, 1, "technical"));
	s.push(stroke(rect(0, .02, 1.6, 2.2, 3.2), "#2C5A8C", 1.2, "marker"));
	return projectOf("Pavilion study", s, "#EDE8DC");
}
function sampleChair() {
	const ink = "#1A1814";
	const s = [];
	s.push(stroke(rect(0, 1.1, 0, 1.8, 1.8), ink, 1.5, "ink"));
	for (const [x, z] of [
		[-.75, -.75],
		[.75, -.75],
		[-.75, .75],
		[.75, .75]
	]) s.push(stroke(line(v(x, 0, z), v(x, 1.1, z), 8), ink, 1.3, "ink"));
	s.push(stroke(line(v(-.85, 1.1, .85), v(-.85, 2.6, .85), 8), ink, 1.4));
	s.push(stroke(line(v(.85, 1.1, .85), v(.85, 2.6, .85), 8), ink, 1.4));
	s.push(stroke(line(v(-.85, 2.6, .85), v(.85, 2.6, .85), 8), ink, 1.4));
	for (let i = 0; i < 4; i++) {
		const y = 1.35 + i * .28;
		s.push(stroke(line(v(-.8, y, .85), v(.8, y, .85), 6), ink, .9, "pencil"));
	}
	const circ = [];
	for (let i = 0; i <= 32; i++) {
		const t = i / 32 * Math.PI * 2;
		circ.push(v(Math.cos(t) * 1.6, .01, Math.sin(t) * 1.6));
	}
	s.push(stroke(circ, "#C4B49A", .8, "pencil"));
	return projectOf("Lounge chair", s, "#EDE8DC");
}
function sampleSpiral() {
	const s = [];
	const spiral = [];
	for (let i = 0; i <= 180; i++) {
		const t = i / 180;
		const a = t * Math.PI * 6;
		const r = .4 + t * 2.4;
		spiral.push(v(Math.cos(a) * r, t * 4.2, Math.sin(a) * r));
	}
	s.push(stroke(spiral, "#2F5D50", 1.8, "brush"));
	const ring = [];
	for (let i = 0; i <= 48; i++) {
		const t = i / 48 * Math.PI * 2;
		ring.push(v(Math.cos(t) * 2.8, 0, Math.sin(t) * 2.8));
	}
	s.push(stroke(ring, "#1A1814", 1.1, "technical"));
	return projectOf("Helix study", s, "#E8E4D8");
}
function allSamples() {
	return [
		sampleChair(),
		samplePavilion(),
		sampleSpiral()
	];
}
var FEATURES = [
	{
		icon: PenLine,
		title: "Pressure brushes",
		body: "Ink, pencil, marker, nib, air — tilt and velocity built in."
	},
	{
		icon: Cuboid,
		title: "Draw on solids",
		body: "Plane, cube, sphere, cylinder, cone, torus. Orbit any view."
	},
	{
		icon: FlipHorizontal2,
		title: "Live symmetry",
		body: "Mirror X/Y/Z or radial while you draw. Architect-clean."
	},
	{
		icon: WandSparkles,
		title: "Liquify 3D",
		body: "Push and pull strokes in space. Iterate like clay."
	},
	{
		icon: Layers,
		title: "Layers & pages",
		body: "Eight layers, multi-page files, saved cameras."
	},
	{
		icon: Scan,
		title: "AR & export",
		body: "WebXR when the device allows it. PNG, GLB, OBJ, JSON."
	}
];
function GalleryHome() {
	const nav = useNavigate();
	const [mine, setMine] = (0, import_react.useState)([]);
	const samples = allSamples();
	async function refresh() {
		setMine(await listProjects());
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	async function create(name) {
		const p = emptyProject(name ?? "Untitled sketch");
		await saveProject(p);
		nav({
			to: "/studio",
			search: { id: p.id }
		});
	}
	async function openSample(s) {
		const copy = {
			...s,
			id: crypto.randomUUID?.() ?? `prj_${Date.now()}`,
			name: s.name
		};
		await saveProject(copy);
		nav({
			to: "/studio",
			search: { id: copy.id }
		});
	}
	async function onImport(file) {
		try {
			const data = await readJsonFile(file);
			if (!data?.pages) throw new Error("Not a Sketch3D file");
			data.id = crypto.randomUUID?.() ?? `prj_${Date.now()}`;
			data.updatedAt = Date.now();
			await saveProject(data);
			await refresh();
			nav({
				to: "/studio",
				search: { id: data.id }
			});
		} catch {
			alert("Could not import that file.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-bg text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex max-w-6xl items-center justify-between px-5 py-5 pr-28 md:pr-36",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-9 place-items-center rounded-xl bg-accent text-accent-fg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, {
							className: "size-5",
							strokeWidth: 1.8
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold tracking-tight",
						children: "Sketch3D"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "icon-btn cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "application/json,.json,.sketch3d.json",
							className: "hidden",
							onChange: (e) => {
								const f = e.target.files?.[0];
								if (f) onImport(f);
							}
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "primary",
						onClick: () => void create(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "New sketch"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl px-5 pb-8 pt-6 md:pt-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted",
						children: "Studio for architects & artists"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "font-display max-w-3xl text-4xl font-medium leading-[1.1] tracking-tight text-balance md:text-6xl",
						children: [
							"Draw. Rotate.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
								className: "text-accent not-italic",
								children: "Create"
							}),
							" in 3D."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-lg",
						children: "A local-first 3D sketchbook. Pressure brushes, live symmetry, liquify, and exports — no account, no cloud, files stay on this device."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "primary",
							size: "lg",
							onClick: () => void create("New sketch"),
							children: "Start drawing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "lg",
							onClick: () => void openSample(samples[0]),
							children: "Open lounge chair"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl px-5 py-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-end justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold tracking-tight",
						children: "Your sketches"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted tabular-nums",
						children: mine.length
					})]
				}), mine.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => void create(),
					className: "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-14 text-muted hover:border-accent/40 hover:text-ink",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm",
						children: "No sketches yet — tap to start"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-3 md:grid-cols-4",
					children: mine.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "block w-full text-left",
							onClick: () => nav({
								to: "/studio",
								search: { id: p.id }
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "aspect-[4/3] w-full bg-bg",
								style: {
									backgroundImage: p.thumb ? `url(${p.thumb})` : void 0,
									backgroundSize: "cover",
									backgroundPosition: "center"
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "truncate text-sm font-medium",
									children: p.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-muted",
									children: new Date(p.updatedAt).toLocaleDateString()
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "absolute right-2 top-2 grid size-8 place-items-center rounded-lg bg-surface/90 text-muted opacity-0 shadow-sm group-hover:opacity-100",
							onClick: (e) => {
								e.stopPropagation();
								deleteProject(p.id).then(refresh);
							},
							"aria-label": "Delete",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
						})]
					}, p.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl px-5 py-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-4 text-sm font-semibold tracking-tight",
					children: "Inspiration"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-3 md:grid-cols-3",
					children: samples.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => void openSample(s),
						className: "overflow-hidden rounded-2xl border border-border bg-surface p-4 text-left shadow-sm transition-transform duration-150 hover:-translate-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-3 flex h-28 items-end rounded-xl bg-bg px-4 py-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-2xl text-ink/80",
								children: s.name
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [s.pages[0]?.strokes.length ?? 0, " strokes · tap to duplicate into your library"]
						})]
					}, s.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl px-5 py-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-6 font-display text-3xl font-medium tracking-tight",
					children: "Features you need. Indeed."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
					children: FEATURES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border bg-surface p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(f.icon, {
								className: "mb-3 size-5 text-accent",
								strokeWidth: 1.7
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold",
								children: f.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-muted",
								children: f.body
							})
						]
					}, f.title))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "mx-auto max-w-6xl px-5 py-10 text-xs text-muted",
				children: [
					"Files live in this browser (IndexedDB). Export JSON / GLB to keep a copy. No account required.",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-2",
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "underline",
						href: "/studio",
						children: "Open studio"
					})
				]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GalleryHome, {});
}
//#endregion
export { Home as component };
