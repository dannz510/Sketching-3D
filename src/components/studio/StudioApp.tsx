import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Aperture,
  Box,
  Circle,
  Copy,
  Cuboid,
  Cylinder,
  Download,
  Eraser,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Home,
  Layers,
  Minus,
  Move,
  Orbit,
  PenLine,
  Plus,
  Redo2,
  RotateCcw,
  Scan,
  Settings,
  Spline,
  Square,
  Trash2,
  Triangle,
  Undo2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { ColorWheel } from "./ColorWheel";
import { Button } from "@/components/ui/button";
import { SketchEngine, applyProjectSurface, type EngineSnapshot } from "@/lib/sketch/engine";
import { BRUSHES } from "@/lib/sketch/brushes";
import {
  emptyProject,
  loadProject,
  loadSettings,
  saveProject,
  saveSettings,
} from "@/lib/sketch/persist";
import {
  exportGltf,
  exportObj,
  exportPng,
  exportProjectJson,
  readDataUrl,
  readJsonFile,
} from "@/lib/sketch/export";
import { PALETTE, type BrushId, type DepthMode, type GridStyle, type Project, type ShapeKind, type SurfKind, type ThemeId, type Tool } from "@/lib/sketch/types";
import { cn } from "@/lib/utils";

const TOOLS: { id: Tool; icon: typeof PenLine; label: string; key: string }[] = [
  { id: "draw", icon: PenLine, label: "Draw", key: "B" },
  { id: "erase", icon: Eraser, label: "Erase", key: "E" },
  { id: "select", icon: Move, label: "Select", key: "V" },
  { id: "liquify", icon: Wand2, label: "Liquify", key: "U" },
  { id: "shape", icon: Spline, label: "Shape", key: "S" },
  { id: "orbit", icon: Orbit, label: "Orbit", key: "O" },
];

const SURFS: { id: SurfKind; icon: typeof Box; label: string }[] = [
  { id: "plane", icon: Square, label: "Plane" },
  { id: "cube", icon: Box, label: "Cube" },
  { id: "sphere", icon: Circle, label: "Sphere" },
  { id: "cylinder", icon: Cylinder, label: "Cylinder" },
  { id: "cone", icon: Triangle, label: "Cone" },
  { id: "torus", icon: Aperture, label: "Torus" },
];

const SHAPES: { id: ShapeKind; label: string }[] = [
  { id: "line", label: "Line" },
  { id: "rect", label: "Rect" },
  { id: "circle", label: "Circle" },
  { id: "ellipse", label: "Ellipse" },
  { id: "arc", label: "Arc" },
];

function SurfaceGizmo({
  mode,
  onMode,
  onDrag,
  onDepth,
  onAlign,
  onView,
  onReset,
  planeEdit,
  onPlaneEdit,
  offset,
  onOffset,
}: {
  mode: "move" | "rotate" | "scale";
  onMode: (mode: "move" | "rotate" | "scale") => void;
  onDrag: (axis: "x" | "y" | "z", delta: number) => void;
  onDepth: (delta: number) => void;
  onAlign: () => void;
  onView: () => void;
  onReset: () => void;
  planeEdit: boolean;
  onPlaneEdit: (value: boolean) => void;
  offset: { x: number; y: number };
  onOffset: (offset: { x: number; y: number }) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ axis: "x" | "y" | "z"; point: number } | null>(null);
  const [local, setLocal] = useState(true);
  const depth = useRef(0);
  const panelDrag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  useEffect(() => {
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
    const axes = [
      { id: "x", x: 33, y: 95, color: "#c45c26" },
      { id: "y", x: 75, y: 25, color: "#2f7d4a" },
      { id: "z", x: 115, y: 98, color: "#2c5a8c" },
    ];
    for (const axis of axes) {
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
  return (
    <div className="panel absolute bottom-24 right-[260px] z-30 hidden w-[190px] p-2 md:block" style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}>
      <div
        className="flex cursor-grab items-center justify-between touch-none active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          panelDrag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
        }}
        onPointerMove={(event) => {
          const start = panelDrag.current;
          if (!start) return;
          const next = { x: start.ox + event.clientX - start.x, y: start.oy + event.clientY - start.y };
          onOffset({ x: Math.max(-window.innerWidth + 220, Math.min(window.innerWidth - 220, next.x)), y: Math.max(-window.innerHeight + 180, Math.min(window.innerHeight - 180, next.y)) });
        }}
        onPointerUp={() => { panelDrag.current = null; }}
        onPointerCancel={() => { panelDrag.current = null; }}
      >
        <span className="text-[9px] font-semibold uppercase tracking-wider text-muted">Control</span>
        <div className="flex items-center gap-1">
          <button className={cn("rounded border px-1.5 py-0.5 text-[8px]", planeEdit ? "border-accent bg-accent-soft text-accent" : "border-border text-muted")} onClick={() => onPlaneEdit(!planeEdit)}>
            {planeEdit ? "EDIT" : "DRAW"}
          </button>
          <button className="rounded border border-border px-1.5 py-0.5 text-[8px] text-muted" onClick={() => setLocal((value) => !value)}>
            {local ? "LCL" : "WLD"}
          </button>
        </div>
      </div>
      <div className="mt-1 flex gap-1"><button className="flex-1 rounded border border-accent bg-accent-soft py-1 text-[8px]">NAV</button><button className="flex-1 rounded border border-border py-1 text-[8px] text-muted">PERSP</button></div>
      <canvas
        ref={canvasRef}
        className="mx-auto mt-1 block h-[150px] w-[150px] touch-none"
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const points = [{ axis: "x" as const, x: 33, y: 95 }, { axis: "y" as const, x: 75, y: 25 }, { axis: "z" as const, x: 115, y: 98 }];
          const nearest = points.reduce((best, point) => Math.hypot(point.x - x, point.y - y) < Math.hypot(best.x - x, best.y - y) ? point : best);
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { axis: nearest.axis, point: event.clientY };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const delta = drag.current.point - event.clientY;
          if (Math.abs(delta) < 1) return;
          drag.current.point = event.clientY;
          onDrag(drag.current.axis, delta);
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        title="Drag a colored axis"
      />
      <label className="mb-2 block text-[9px] uppercase tracking-wider text-muted">
        Depth
        <input className="mt-1 w-full accent-accent" type="range" min={-2} max={2} step={0.02} defaultValue={0} onChange={(event) => {
          const next = Number(event.target.value);
          onDepth((next - depth.current) * 0.35);
          depth.current = next;
        }} />
      </label>
      <div className="mb-2 grid grid-cols-3 gap-1">
        {(["move", "rotate", "scale"] as const).map((item) => (
          <button key={item} className={cn("rounded border py-1 text-[9px] uppercase", mode === item ? "border-accent bg-accent-soft text-accent" : "border-border text-muted")} onClick={() => onMode(item)}>
            {item === "move" ? "Move" : item === "rotate" ? "Rot" : "Scale"}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1">
        <button className="rounded border border-border py-1 text-[9px] text-muted" onClick={onAlign}>FACE</button>
        <button className="rounded border border-border py-1 text-[9px] text-muted" onClick={onView}>VIEW</button>
      </div>
      <div className="mt-1">
        <button className="w-full rounded border border-border py-1 text-[9px] text-muted" onClick={onReset}>RESET</button>
      </div>
    </div>
  );
}

export function StudioApp({ projectId }: { projectId?: string }) {
  const nav = useNavigate();
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<SketchEngine | null>(null);
  const projRef = useRef<Project>(emptyProject());
  const [snap, setSnap] = useState<EngineSnapshot | null>(null);
  const [name, setName] = useState("Untitled sketch");
  const [ready, setReady] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [tab, setTab] = useState<"color" | "brush" | "layer" | "sym" | "surf" | "settings">("color");
  const [radial, setRadial] = useState<{ x: number; y: number } | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [arOn, setArOn] = useState(false);
  const [theme, setTheme] = useState<ThemeId>("paper");
  const [pages, setPages] = useState(projRef.current.pages);
  const [pageIdx, setPageIdx] = useState(0);
  const [mobileSheet, setMobileSheet] = useState<null | "tools" | "color" | "surface">(null);
  const [controlOffset, setControlOffset] = useState({ x: 0, y: 0 });
  const [inspectorOffset, setInspectorOffset] = useState({ x: 0, y: 0 });
  const [quickOffset, setQuickOffset] = useState({ x: 0, y: 0 });
  const quickDrag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const quickMoved = useRef(false);
  const inspectorDrag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const saveTimer = useRef(0);
  const saveLayout = (patch: Partial<ReturnType<typeof loadSettings>>) => {
    saveSettings({ ...loadSettings(), ...patch });
  };

  const bump = useCallback(() => {
    const e = engRef.current;
    if (e) setSnap(e.snapshot());
  }, []);

  useEffect(() => {
    const settings = loadSettings();
    setTheme(settings.theme);
    document.body.dataset.theme = settings.theme;
    setUiHidden(settings.uiHidden);
    setControlOffset(settings.controlOffset);
    setInspectorOffset(settings.inspectorOffset);
    setQuickOffset(settings.quickOffset);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dead = false;
    let engine: SketchEngine | null = null;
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

  const persist = useCallback(async (thumb?: string) => {
    const e = engRef.current;
    const p = projRef.current;
    if (!e) return;
    const strokes = e.serializeStrokes();
    const pagesNext = p.pages.map((pg, i) =>
      i === p.currentPage ? { ...pg, strokes, thumb: thumb ?? pg.thumb } : pg,
    );
    const snapE = e.snapshot();
    const next: Project = {
      ...p,
      name,
      pages: pagesNext,
      layers: snapE.layers.length ? snapE.layers : p.layers,
      surface: snapE.surface,
      camera: snapE.camera,
      updatedAt: Date.now(),
      thumb: thumb ?? p.thumb,
    };
    projRef.current = next;
    setPages(next.pages);
    await saveProject(next);
  }, [name]);

  useEffect(() => {
    if (!snap) return;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      const thumb = engRef.current?.screenshot(0.45);
      void persist(thumb);
    }, 1600);
  }, [snap, persist]);

  useEffect(() => {
    const hide = () => {
      const thumb = engRef.current?.screenshot(0.45);
      void persist(thumb);
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [persist]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyH" && !e.metaKey && !e.ctrlKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT") return;
        setUiHidden((v) => {
          const n = !v;
          const s = loadSettings();
          saveSettings({ ...s, uiHidden: n });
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

  function switchPage(i: number) {
    if (!e) return;
    const p = projRef.current;
    const strokes = e.serializeStrokes();
    p.pages[p.currentPage] = {
      ...p.pages[p.currentPage],
      strokes,
      thumb: e.screenshot(0.4),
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
      thumb: e.screenshot(0.4),
    };
    p.pages.push({
      id: `pg_${Date.now()}`,
      name: `Page ${p.pages.length + 1}`,
      strokes: [],
    });
    p.currentPage = p.pages.length - 1;
    e.loadStrokes([]);
    setPageIdx(p.currentPage);
    setPages([...p.pages]);
  }

  async function enterAr() {
    const canvas = e?.renderer.domElement;
    if (!canvas) return;
    try {
      const xr = navigator.xr;
      if (xr && (await xr.isSessionSupported("immersive-ar"))) {
        const session = await xr.requestSession("immersive-ar", {
          optionalFeatures: ["local-floor", "hit-test"],
        });
        e.renderer.xr.enabled = true;
        await e.renderer.xr.setSession(session);
        setArOn(true);
        session.addEventListener("end", () => {
          e.renderer.xr.enabled = false;
          setArOn(false);
        });
        return;
      }
    } catch {
      /* fall through */
    }
    setArOn(true);
    e?.say("AR fallback — tilt the device");
    const onOri = (ev: DeviceOrientationEvent) => {
      if (!e) return;
      const a = ((ev.alpha ?? 0) * Math.PI) / 180;
      const b = ((ev.beta ?? 45) * Math.PI) / 180;
      e.cam.theta = a;
      e.cam.phi = Math.max(0.15, Math.min(Math.PI - 0.15, b));
    };
    window.addEventListener("deviceorientation", onOri);
    (enterAr as unknown as { _ori?: typeof onOri })._ori = onOri;
  }

  function exitAr() {
    setArOn(false);
    const onOri = (enterAr as unknown as { _ori?: (e: DeviceOrientationEvent) => void })._ori;
    if (onOri) window.removeEventListener("deviceorientation", onOri);
    try {
      e?.renderer.xr.getSession()?.end();
    } catch {
      /* */
    }
  }

  const selected = snap?.selected.length ?? 0;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg text-ink">
      <div ref={hostRef} className="absolute inset-0 touch-none bg-bg" />

      {!ready && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-bg">
          <div className="text-sm text-muted">Opening studio…</div>
        </div>
      )}

      {/* Top bar */}
      {!uiHidden && (
        <header className="panel absolute left-1/2 top-3 z-30 flex max-w-[calc(100vw-8.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto px-2 py-1.5 no-scrollbar">
          <button className="icon-btn" onClick={() => nav({ to: "/" })} title="Gallery">
            <Home className="size-4" />
          </button>
          <input
            value={name}
            onChange={(ev) => setName(ev.target.value)}
            className="h-8 w-28 bg-transparent px-1 text-sm font-medium outline-none md:w-44"
          />
          <span className="mx-1 h-4 w-px bg-border" />
          <button className="icon-btn" onClick={() => e?.undoLast()} title="Undo">
            <Undo2 className="size-4" />
          </button>
          <button className="icon-btn" onClick={() => e?.redoLast()} title="Redo">
            <Redo2 className="size-4" />
          </button>
          <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
          {(["front", "top", "iso"] as const).map((v) => (
            <button
              key={v}
              className="hidden h-8 rounded-lg px-2 text-[11px] font-medium uppercase tracking-wider text-muted hover:text-ink sm:inline-flex"
              onClick={() => e?.presetView(v)}
            >
              {v}
            </button>
          ))}
          <button
            className={cn("icon-btn", snap?.walk && "on")}
            title="Walk (WASD)"
            onClick={() => e?.setWalk(!snap?.walk)}
          >
            <Scan className="size-4" />
          </button>
          <button className="icon-btn" title="AR view" onClick={() => (arOn ? exitAr() : void enterAr())}>
            <Aperture className="size-4" />
          </button>
          <button className="icon-btn" title="Export" onClick={() => setExportOpen(true)}>
            <Download className="size-4" />
          </button>
        </header>
      )}

      <button
        className="panel absolute left-3 top-3 z-40 grid size-10 place-items-center"
        onClick={() => setUiHidden((v) => !v)}
        title="Hide UI (H)"
      >
        {uiHidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </button>

      {/* Left rail */}
      {!uiHidden && (
        <aside className="panel absolute bottom-24 left-3 top-16 z-30 hidden w-[52px] flex-col items-center gap-1 overflow-y-auto py-2 no-scrollbar">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              className={cn("icon-btn", snap?.tool === t.id && "on")}
              title={`${t.label} (${t.key})`}
              onClick={() => e?.setTool(t.id)}
            >
              <t.icon className="size-4" />
            </button>
          ))}
          <span className="my-1 h-px w-6 bg-border" />
          {SURFS.slice(0, 4).map((s) => (
            <button
              key={s.id}
              className={cn("icon-btn", snap?.surface.kind === s.id && "on")}
              title={s.label}
              onClick={() => e?.setSurfaceKind(s.id)}
            >
              <s.icon className="size-4" />
            </button>
          ))}
        </aside>
      )}

      {/* Right inspector */}
      {!uiHidden && rightOpen && (
        <aside className="panel absolute bottom-24 right-3 top-16 z-30 hidden w-[240px] flex-col overflow-hidden md:flex" style={{ transform: `translate(${inspectorOffset.x}px, ${inspectorOffset.y}px)` }}>
          <div
            className="flex cursor-grab touch-none border-b border-border active:cursor-grabbing"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              inspectorDrag.current = { x: event.clientX, y: event.clientY, ox: inspectorOffset.x, oy: inspectorOffset.y };
            }}
            onPointerMove={(event) => {
              const start = inspectorDrag.current;
              if (!start) return;
              const next = { x: start.ox + event.clientX - start.x, y: start.oy + event.clientY - start.y };
              const bounded = { x: Math.max(-window.innerWidth + 260, Math.min(window.innerWidth - 260, next.x)), y: Math.max(-window.innerHeight + 140, Math.min(window.innerHeight - 140, next.y)) };
              setInspectorOffset(bounded);
              saveLayout({ inspectorOffset: bounded });
            }}
            onPointerUp={() => { inspectorDrag.current = null; }}
            onPointerCancel={() => { inspectorDrag.current = null; }}
          >
            {(
              [
                ["color", "Color"],
                ["brush", "Brush"],
                ["layer", "Layer"],
                ["sym", "Sym"],
                ["surf", "Surf"],
                ["settings", "Settings"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                className={cn(
                  "flex-1 py-2 text-[10px] font-semibold uppercase tracking-wider",
                  tab === id ? "text-accent" : "text-muted",
                )}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-3 no-scrollbar">
            {tab === "color" && snap && (
              <div>
                <ColorWheel color={snap.color} onChange={(c) => e?.setColor(c)} />
                <div className="mt-3 grid grid-cols-8 gap-1.5">
                  {PALETTE.map((c) => (
                    <button
                      key={c}
                      className={cn(
                        "aspect-square rounded-md border",
                        snap.color.toLowerCase() === c.toLowerCase()
                          ? "border-accent ring-2 ring-accent/30"
                          : "border-border",
                      )}
                      style={{ background: c }}
                      onClick={() => e?.setColor(c)}
                    />
                  ))}
                </div>
                <div className="mt-3 font-mono text-[11px] text-muted">{snap.color}</div>
              </div>
            )}
            {tab === "brush" && snap && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  {BRUSHES.map((b) => (
                    <button
                      key={b.id}
                      className={cn(
                        "rounded-xl border px-2 py-2 text-left",
                        snap.brush === b.id
                          ? "border-accent bg-accent-soft"
                          : "border-border",
                      )}
                      onClick={() => e?.setBrush(b.id as BrushId)}
                    >
                      <div className="text-xs font-semibold">{b.name}</div>
                      <div className="text-[10px] text-muted">{b.blurb}</div>
                    </button>
                  ))}
                </div>
                <label className="block text-[11px] font-medium text-muted">
                  Size {snap.size.toFixed(1)}
                  <input
                    type="range"
                    min={0.3}
                    max={8}
                    step={0.1}
                    value={snap.size}
                    onChange={(ev) => e?.setSize(Number(ev.target.value))}
                    className="mt-1 w-full accent-accent"
                  />
                </label>
                <label className="block text-[11px] font-medium text-muted">
                  Opacity {Math.round(snap.opacity * 100)}%
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.02}
                    value={snap.opacity}
                    onChange={(ev) => e?.setOpacity(Number(ev.target.value))}
                    className="mt-1 w-full accent-accent"
                  />
                </label>
                <label className="flex items-center justify-between text-xs">
                  Pressure
                  <input
                    type="checkbox"
                    checked={snap.pressureOn}
                    onChange={(ev) => e?.setPressure(ev.target.checked)}
                  />
                </label>
                <label className="flex items-center justify-between text-xs">
                  Tilt
                  <input
                    type="checkbox"
                    checked={snap.tiltOn}
                    onChange={(ev) => e?.setTilt(ev.target.checked)}
                  />
                </label>
                <label className="flex items-center justify-between text-xs">
                  Finger as pen
                  <input
                    type="checkbox"
                    checked={snap.fingerPen}
                    onChange={(ev) => {
                      e?.setFingerPen(ev.target.checked);
                      saveSettings({ ...loadSettings(), fingerPen: ev.target.checked });
                    }}
                  />
                </label>
                {snap.tool === "shape" && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {SHAPES.map((s) => (
                      <button
                        key={s.id}
                        className={cn(
                          "rounded-lg border px-2 py-1 text-[11px]",
                          snap.shape === s.id ? "border-accent bg-accent-soft" : "border-border",
                        )}
                        onClick={() => e?.setShape(s.id)}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {tab === "layer" && snap && (
              <div className="space-y-1">
                {snap.layers.map((l) => (
                  <div
                    key={l.id}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-2 py-1.5",
                      snap.layer === l.id ? "border-accent bg-accent-soft" : "border-transparent",
                    )}
                  >
                    <button onClick={() => e?.setLayers(snap.layers.map((x) => (x.id === l.id ? { ...x, visible: !x.visible } : x)))}>
                      {l.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5 text-subtle" />}
                    </button>
                    <button className="flex-1 text-left text-xs font-medium" onClick={() => e?.setLayer(l.id)}>
                      {l.name}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {tab === "sym" && snap && (
              <div className="space-y-2">
                {(["off", "x", "y", "z", "radial"] as const).map((m) => (
                  <button
                    key={m}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs",
                      snap.symmetry.mode === m ? "border-accent bg-accent-soft" : "border-border",
                    )}
                    onClick={() => e?.setSymmetry({ ...snap.symmetry, mode: m })}
                  >
                    <span className="flex items-center gap-2">
                      <FlipHorizontal2 className="size-3.5" />
                      {m === "off" ? "Off" : m === "radial" ? "Radial" : `Mirror ${m.toUpperCase()}`}
                    </span>
                  </button>
                ))}
                {snap.symmetry.mode === "radial" && (
                  <label className="block text-[11px] text-muted">
                    Copies {snap.symmetry.count}
                    <input
                      type="range"
                      min={2}
                      max={12}
                      value={snap.symmetry.count}
                      onChange={(ev) =>
                        e?.setSymmetry({ ...snap.symmetry, count: Number(ev.target.value) })
                      }
                      className="mt-1 w-full accent-accent"
                    />
                  </label>
                )}
              </div>
            )}
            {tab === "surf" && snap && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-1.5">
                  {SURFS.map((s) => (
                    <button
                      key={s.id}
                      className={cn(
                        "grid place-items-center gap-1 rounded-xl border py-2",
                        snap.surface.kind === s.id ? "border-accent bg-accent-soft" : "border-border",
                      )}
                      onClick={() => e?.setSurfaceKind(s.id)}
                    >
                      <s.icon className="size-4" />
                      <span className="text-[10px]">{s.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  {(["xy", "xz", "yz"] as const).map((pl) => (
                    <button
                      key={pl}
                      className={cn(
                        "flex-1 rounded-lg border py-1 text-[11px] uppercase",
                        snap.surface.plane === pl ? "border-accent bg-accent-soft" : "border-border",
                      )}
                      onClick={() => e?.setPlane(pl)}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
                <div className="rounded-lg border border-border bg-bg/40 p-2">
                  <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted">
                    <span>Surface transform</span>
                    <span className="font-mono text-[9px] text-subtle">
                      {Math.round((snap.surface.euler.x * 180) / Math.PI)}° / {Math.round((snap.surface.euler.y * 180) / Math.PI)}° / {Math.round((snap.surface.euler.z * 180) / Math.PI)}°
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[10px]">
                    {(["x", "y", "z"] as const).map((axis) => (
                      <div key={axis} className="flex items-center gap-1">
                        <span className={cn("w-3 font-semibold", axis === "x" ? "text-axis-x" : axis === "y" ? "text-axis-y" : "text-axis-z")}>
                          {axis.toUpperCase()}
                        </span>
                        <button className="h-6 flex-1 rounded border border-border" onClick={() => e?.rotateSurface(axis, -Math.PI / 12)}>-</button>
                        <button className="h-6 flex-1 rounded border border-border" onClick={() => e?.rotateSurface(axis, Math.PI / 12)}>+</button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1">
                    <Button size="sm" variant="outline" onClick={() => e?.alignViewToSurface()}>
                      <Orbit className="size-3" /> Align
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => e?.resetSurface()}>
                      <RotateCcw className="size-3" /> Reset
                    </Button>
                  </div>
                  <div className="mt-2 flex justify-between text-[9px] text-muted">
                    <span>POS {snap.surface.pos.x.toFixed(1)}, {snap.surface.pos.y.toFixed(1)}, {snap.surface.pos.z.toFixed(1)}</span>
                    <span>SCALE {snap.surface.scale.toFixed(2)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[11px]">
                  <span className="text-axis-x">X</span>
                  <button className="rounded-md border border-border" onClick={() => e?.nudgeSurface("x", -0.2)}>
                    −
                  </button>
                  <button className="rounded-md border border-border" onClick={() => e?.nudgeSurface("x", 0.2)}>
                    +
                  </button>
                  <span className="text-axis-y">Y</span>
                  <button className="rounded-md border border-border" onClick={() => e?.nudgeSurface("y", -0.2)}>
                    −
                  </button>
                  <button className="rounded-md border border-border" onClick={() => e?.nudgeSurface("y", 0.2)}>
                    +
                  </button>
                  <span className="text-axis-z">Z</span>
                  <button className="rounded-md border border-border" onClick={() => e?.nudgeSurface("z", -0.2)}>
                    −
                  </button>
                  <button className="rounded-md border border-border" onClick={() => e?.nudgeSurface("z", 0.2)}>
                    +
                  </button>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => e?.scaleSurface(0.9)}>
                    <Minus className="size-3" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => e?.scaleSurface(1.1)}>
                    <Plus className="size-3" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => e?.setGrid(!snap.grid)}>
                    Grid
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => e?.setDepth(!snap.depthCue)}>
                    Depth
                  </Button>
                </div>
                <Button size="sm" variant="outline" className="w-full" onClick={() => e?.setOrtho(!snap.ortho)}>
                  {snap.ortho ? "Perspective" : "Orthographic"}
                </Button>
                <label className="block text-[11px] text-muted">
                  Reference image
                  <input
                    type="file"
                    accept="image/*"
                    className="mt-1 block w-full text-[10px]"
                    onChange={async (ev) => {
                      const f = ev.target.files?.[0];
                      if (!f) return;
                      const url = await readDataUrl(f);
                      projRef.current.reference = { src: url, opacity: 0.45 };
                    }}
                  />
                </label>
              </div>
            )}
            {tab === "settings" && snap && (
              <div className="space-y-3">
                <div>
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Theme</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["paper", "dark", "light", "eink"] as ThemeId[]).map((th) => (
                      <button key={th} className={cn("rounded-lg border py-2 text-[10px] uppercase", theme === th ? "border-accent bg-accent-soft" : "border-border")} onClick={() => {
                        const bg = th === "dark" ? "#161412" : th === "light" ? "#F4F5F7" : th === "eink" ? "#FFFFFF" : "#EDE8DC";
                        setTheme(th);
                        document.body.dataset.theme = th;
                        saveSettings({ ...loadSettings(), theme: th });
                        e?.setBg(bg);
                        projRef.current.bg = bg;
                        projRef.current.theme = th;
                      }}>{th}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Canvas background</div>
                  <div className="flex items-center gap-2 rounded-lg border border-border p-2">
                    <input type="color" value={projRef.current.bg} onChange={(event) => { e?.setBg(event.target.value); projRef.current.bg = event.target.value; }} className="size-8 cursor-pointer rounded border-0 bg-transparent p-0" />
                    <span className="font-mono text-[10px] text-muted">{projRef.current.bg}</span>
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Grid style</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["clean", "dot", "line", "graph", "notebook"] as GridStyle[]).map((style) => (
                      <button key={style} className={cn("rounded-lg border py-2 text-[10px] uppercase", snap.gridStyle === style ? "border-accent bg-accent-soft" : "border-border")} onClick={() => { e?.setGridStyle(style); saveLayout({ gridStyle: style }); }}>{style}</button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center justify-between rounded-lg border border-border px-2 py-2 text-xs">
                  Plane Edit
                  <input type="checkbox" checked={snap.planeEdit} onChange={(event) => e?.setPlaneEdit(event.target.checked)} />
                </label>
              </div>
            )}
          </div>
        </aside>
      )}

      {!uiHidden && (
        <button
          className="absolute right-3 top-3 z-30 hidden size-8 place-items-center rounded-lg text-muted md:grid"
          onClick={() => setRightOpen((v) => !v)}
        >
          {rightOpen ? <X className="size-3.5" /> : <Layers className="size-3.5" />}
        </button>
      )}

      {!uiHidden && snap?.planeEdit && (
        <SurfaceGizmo
          mode={snap.surfaceMode}
          onMode={(mode) => e?.setSurfaceMode(mode)}
          onDrag={(axis, delta) => e?.dragSurface(axis, delta)}
          onDepth={(delta) => e?.moveSurfaceDepth(delta)}
          onAlign={() => e?.alignViewToSurface()}
          onView={() => e?.alignSurfaceToView()}
          onReset={() => e?.resetSurface()}
          planeEdit={snap.planeEdit}
          onPlaneEdit={(value) => e?.setPlaneEdit(value)}
          offset={controlOffset}
          onOffset={(offset) => { setControlOffset(offset); saveLayout({ controlOffset: offset }); }}
        />
      )}

      {!uiHidden && snap && (
        <div className="panel absolute bottom-20 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1.5 px-2 py-1.5 md:flex">
          <button
            className={cn("rounded-lg px-2.5 py-1.5 text-[10px] font-semibold uppercase", snap.state === "GUIDE_EDIT" ? "bg-accent text-accent-fg" : "bg-accent-soft text-accent")}
            onClick={() => {
              if (snap.state === "GUIDE_EDIT") e?.setPlaneEdit(false);
              else if (snap.state === "STROKE_DRAW") {
                e?.alignSurfaceToView();
                e?.setPlaneEdit(true);
              }
              else e?.startNewGuide();
            }}
          >
            {snap.state === "GUIDE_EDIT" ? "Start drawing" : snap.state === "STROKE_DRAW" ? "Edit surface" : "New guide"}
          </button>
          {snap.state === "GUIDE_EDIT" && (
            <button className="rounded-lg border border-border px-2 py-1.5 text-[10px] uppercase text-muted" onClick={() => e?.setDepthMode(snap.depthMode === "guide" ? "screen" : "guide")}>
              {snap.depthMode === "guide" ? "Guide depth" : "Screen depth"}
            </button>
          )}
          {snap.state === "GUIDE_EDIT" && (
            <button className="rounded-lg border border-border px-2 py-1.5 text-[10px] font-semibold uppercase text-accent" onClick={() => e?.extrudeGuide(2)} title="Copy this face deeper and connect the corners">
              Extrude
            </button>
          )}
          <button className="icon-btn size-8" onClick={() => { setTab("color"); setRightOpen(true); }} title="Color and brush">
            <span className="size-4 rounded-full border border-border" style={{ background: snap.color }} />
          </button>
          <button className="icon-btn size-8" onClick={() => { setTab("settings"); setRightOpen(true); }} title="Settings">
            <Settings className="size-3.5" />
          </button>
          <button className="icon-btn size-8" onClick={() => e?.resetView()} title="Reset view">
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      )}

      {/* Bottom pages + status */}
      {!uiHidden && (
        <footer className="absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
          <div className="panel flex items-center gap-1.5 px-2 py-1.5">
            {pages.map((pg, i) => (
              <button
                key={pg.id}
                onClick={() => switchPage(i)}
                className={cn(
                  "relative h-10 w-12 overflow-hidden rounded-lg border",
                  i === pageIdx ? "border-accent" : "border-border",
                )}
                style={{
                  backgroundImage: pg.thumb ? `url(${pg.thumb})` : undefined,
                  backgroundSize: "cover",
                }}
              >
                <span className="absolute bottom-0 right-0 bg-surface/80 px-1 text-[9px]">{i + 1}</span>
              </button>
            ))}
            <button className="icon-btn" onClick={addPage} title="Add page">
              <Plus className="size-4" />
            </button>
          </div>
        </footer>
      )}

      {/* Mobile dock */}
      {!uiHidden && (
        <nav className="panel absolute bottom-3 left-3 right-3 z-30 flex items-center justify-around px-1 py-1 md:hidden">
          {TOOLS.slice(0, 5).map((t) => (
            <button
              key={t.id}
              className={cn("icon-btn", snap?.tool === t.id && "on")}
              onClick={() => e?.setTool(t.id)}
            >
              <t.icon className="size-5" />
            </button>
          ))}
          <button className="icon-btn" onClick={() => setMobileSheet("color")}>
            <span
              className="size-5 rounded-full border border-border"
              style={{ background: snap?.color }}
            />
          </button>
          <button
            className={cn("icon-btn", mobileSheet === "surface" && "on")}
            onClick={() => setMobileSheet("surface")}
            title="Surface controls"
          >
            <Cuboid className="size-5" />
          </button>
        </nav>
      )}

      {/* Selection joystick */}
      {selected > 0 && !uiHidden && (
        <Joystick
          mode={snap?.transformMode ?? "move"}
          axis={snap?.axisLock ?? "off"}
          onMode={(m) => e?.setTransformMode(m)}
          onAxis={(a) => e?.setAxisLock(a)}
          onMove={(dx, dy) => e?.applyJoystick(dx, dy)}
          onEnd={() => e?.commitTransform()}
          onDup={() => e?.duplicateSelected()}
          onDel={() => e?.deleteSelected()}
        />
      )}

      {/* Radial FAB */}
      {!uiHidden && (
        <button
          className="panel absolute bottom-24 right-4 z-30 grid size-12 touch-none place-items-center rounded-full md:bottom-20"
          style={{ transform: `translate(${quickOffset.x}px, ${quickOffset.y}px)` }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            quickMoved.current = false;
            quickDrag.current = { x: event.clientX, y: event.clientY, ox: quickOffset.x, oy: quickOffset.y };
          }}
          onPointerMove={(event) => {
            const start = quickDrag.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.hypot(dx, dy) > 4) quickMoved.current = true;
            const next = { x: Math.max(-window.innerWidth + 80, Math.min(window.innerWidth - 80, start.ox + dx)), y: Math.max(-window.innerHeight + 100, Math.min(window.innerHeight - 100, start.oy + dy)) };
            setQuickOffset(next);
            saveLayout({ quickOffset: next });
          }}
          onPointerUp={() => { quickDrag.current = null; }}
          onPointerCancel={() => { quickDrag.current = null; }}
          onClick={() => {
            if (quickMoved.current) return;
            setRadial({
              x: window.innerWidth / 2,
              y: window.innerHeight / 2,
            });
          }}
          title="Quick menu"
        >
          <Cuboid className="size-5" />
        </button>
      )}

      {radial && (
        <Radial
          x={radial.x}
          y={radial.y}
          onClose={() => setRadial(null)}
          onUndo={() => {
            e?.undoLast();
            setRadial(null);
          }}
          onRedo={() => {
            e?.redoLast();
            setRadial(null);
          }}
          onErase={() => {
            e?.setTool(snap?.tool === "erase" ? "draw" : "erase");
            setRadial(null);
          }}
          onColor={() => {
            setTab("color");
            setRightOpen(true);
            setMobileSheet("color");
            setRadial(null);
          }}
          onView={() => {
            e?.resetView();
            setRadial(null);
          }}
        />
      )}

      {snap?.toast && (
        <div className="pointer-events-none absolute bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink/85 px-3 py-1.5 text-xs text-accent-fg">
          {snap.toast}
        </div>
      )}

      {snap?.walk && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-ink/40">
          +
        </div>
      )}

      {arOn && (
        <div className="absolute inset-x-0 top-16 z-40 flex justify-center">
          <Button variant="primary" onClick={exitAr}>
            Exit AR
          </Button>
        </div>
      )}

      {exportOpen && e && (
        <div
          className="absolute inset-0 z-50 grid place-items-center bg-ink/30 p-4"
          onClick={() => setExportOpen(false)}
        >
          <div className="panel w-full max-w-sm p-5" onClick={(ev) => ev.stopPropagation()}>
            <h3 className="mb-3 font-display text-xl">Export / Import</h3>
            <div className="grid gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  void persist(e.screenshot(0.5)).then(() => exportProjectJson(projRef.current));
                }}
              >
                Sketch3D JSON
              </Button>
              <Button variant="outline" onClick={() => exportPng(e.screenshotPng(), name)}>
                PNG image
              </Button>
              <Button variant="outline" onClick={() => void exportGltf(e.getStrokeRoot(), name)}>
                GLB (3D)
              </Button>
              <Button variant="outline" onClick={() => exportObj(e.getStrokeRoot(), name)}>
                OBJ
              </Button>
              <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border text-sm">
                <Upload className="size-4" />
                Import JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={async (ev) => {
                    const f = ev.target.files?.[0];
                    if (!f) return;
                    const data = (await readJsonFile(f)) as Project;
                    if (data?.pages) {
                      projRef.current = { ...data, id: projRef.current.id };
                      setName(data.name);
                      applyProjectSurface(e, projRef.current);
                      setPages(data.pages);
                    }
                  }}
                />
              </label>
              <Button variant="ghost" onClick={() => e.clearPage()}>
                Clear page
              </Button>
            </div>
            <div className="mt-3 flex gap-1">
              {(["paper", "dark", "light", "eink"] as ThemeId[]).map((th) => (
                <button
                  key={th}
                  className={cn(
                    "flex-1 rounded-lg border py-1 text-[10px] uppercase",
                    theme === th ? "border-accent bg-accent-soft" : "border-border",
                  )}
                  onClick={() => {
                    setTheme(th);
                    document.body.dataset.theme = th;
                    saveSettings({ ...loadSettings(), theme: th });
                    const bg =
                      th === "dark"
                        ? "#161412"
                        : th === "light"
                          ? "#F4F5F7"
                          : th === "eink"
                            ? "#FFFFFF"
                            : "#EDE8DC";
                    e.setBg(bg);
                    projRef.current.bg = bg;
                    projRef.current.theme = th;
                  }}
                >
                  {th}
                </button>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setExportOpen(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {mobileSheet === "color" && snap && (
        <div className="absolute inset-x-0 bottom-0 z-40 p-3 md:hidden">
          <div className="panel max-h-[70vh] overflow-y-auto p-4">
            <div className="mb-2 flex justify-between">
              <span className="text-sm font-semibold">Color & brush</span>
              <button onClick={() => setMobileSheet(null)}>
                <X className="size-4" />
              </button>
            </div>
            <ColorWheel color={snap.color} onChange={(c) => e?.setColor(c)} />
            <div className="mt-3 grid grid-cols-8 gap-1.5">
              {PALETTE.map((c) => (
                <button
                  key={c}
                  className="aspect-square rounded-md border border-border"
                  style={{ background: c }}
                  onClick={() => e?.setColor(c)}
                />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1">
              {BRUSHES.map((b) => (
                <button
                  key={b.id}
                  className={cn(
                    "rounded-lg border py-1 text-[10px]",
                    snap.brush === b.id ? "border-accent bg-accent-soft" : "border-border",
                  )}
                  onClick={() => e?.setBrush(b.id)}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {mobileSheet === "surface" && snap && (
        <div className="absolute inset-x-0 bottom-0 z-40 p-3 md:hidden">
          <div className="panel max-h-[70vh] overflow-y-auto p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">3D surface</span>
              <button onClick={() => setMobileSheet(null)} title="Close surface controls">
                <X className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["xy", "xz", "yz"] as const).map((pl) => (
                <button
                  key={pl}
                  className={cn(
                    "rounded-lg border py-2 text-xs uppercase",
                    snap.surface.plane === pl ? "border-accent bg-accent-soft" : "border-border",
                  )}
                  onClick={() => e?.setPlane(pl)}
                >
                  {pl}
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-border p-3">
              <div className="mb-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-muted">
                <span>Rotate surface</span>
                <span className="font-mono">{Math.round((snap.surface.euler.y * 180) / Math.PI)}° Y</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["x", "y", "z"] as const).map((axis) => (
                  <div key={axis} className="grid grid-cols-2 gap-1">
                    <button className="h-9 rounded border border-border text-lg" onClick={() => e?.rotateSurface(axis, -Math.PI / 12)}>-</button>
                    <button className="h-9 rounded border border-border text-lg" onClick={() => e?.rotateSurface(axis, Math.PI / 12)}>+</button>
                    <span className={cn("col-span-2 text-center text-[10px] font-semibold", axis === "x" ? "text-axis-x" : axis === "y" ? "text-axis-y" : "text-axis-z")}>
                      {axis.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => e?.alignViewToSurface()}><Orbit className="size-3" /> Align view</Button>
              <Button variant="outline" onClick={() => e?.resetSurface()}><RotateCcw className="size-3" /> Reset</Button>
            </div>
            <div className="mt-2">
              <Button variant="outline" className="w-full" onClick={() => e?.extrudeGuide(2)}>
                <Box className="size-3" /> Extrude face
              </Button>
            </div>
          </div>
        </div>
      )}

      {snap && (
        <div className="pointer-events-none absolute left-3 top-16 z-20 hidden text-[10px] tracking-wide text-muted md:block">
          {snap.tool.toUpperCase()} · {snap.strokeCount} strokes
          {snap.walk ? " · WASD walk" : " · 2F orbit · wheel zoom"}
        </div>
      )}
    </div>
  );
}

function Radial({
  x: _x,
  y: _y,
  onClose,
  onUndo,
  onRedo,
  onErase,
  onColor,
  onView,
}: {
  x: number;
  y: number;
  onClose: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onColor: () => void;
  onView: () => void;
}) {
  const items = [
    { label: "Undo", fn: onUndo, dx: 0, dy: -1 },
    { label: "Redo", fn: onRedo, dx: 0, dy: 1 },
    { label: "Erase", fn: onErase, dx: 1, dy: 0 },
    { label: "Color", fn: onColor, dx: -1, dy: 0 },
    { label: "View", fn: onView, dx: -0.72, dy: -0.72 },
  ];
  return (
    <div className="fixed inset-0 z-50 bg-ink/10" onPointerDown={onClose}>
      {items.map((it) => (
        <button
          key={it.label}
          className="panel absolute left-1/2 top-1/2 flex size-14 flex-col items-center justify-center rounded-full text-[10px] font-medium"
          style={{
            transform: `translate(calc(-50% + ${it.dx * 92}px), calc(-50% + ${it.dy * 92}px))`,
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={it.fn}
        >
          {it.label}
        </button>
      ))}
      <button
        className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink text-accent-fg"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onClose}
      >
        <X className="mx-auto size-4" />
      </button>
    </div>
  );
}

function Joystick({
  mode,
  axis,
  onMode,
  onAxis,
  onMove,
  onEnd,
  onDup,
  onDel,
}: {
  mode: "move" | "rotate" | "scale";
  axis: "off" | "x" | "y" | "z";
  onMode: (m: "move" | "rotate" | "scale") => void;
  onAxis: (a: "off" | "x" | "y" | "z") => void;
  onMove: (dx: number, dy: number) => void;
  onEnd: () => void;
  onDup: () => void;
  onDel: () => void;
}) {
  const pad = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const origin = useRef({ x: 0, y: 0 });
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function start(e: React.PointerEvent) {
    dragging.current = true;
    origin.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    if (!dragging.current) return;
    const dx = e.clientX - origin.current.x;
    const dy = e.clientY - origin.current.y;
    const len = Math.hypot(dx, dy);
    const max = 36;
    const s = len > max ? max / len : 1;
    setKnob({ x: dx * s, y: dy * s });
    onMove(dx, dy);
    origin.current = { x: e.clientX, y: e.clientY };
  }
  function end() {
    dragging.current = false;
    setKnob({ x: 0, y: 0 });
    onEnd();
  }

  return (
    <div className="panel absolute bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 px-3 py-2 md:bottom-20 md:left-auto md:right-24 md:translate-x-0">
      <div className="flex flex-col gap-1">
        {(["move", "rotate", "scale"] as const).map((m) => (
          <button
            key={m}
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] uppercase tracking-wide",
              mode === m ? "bg-accent-soft text-accent" : "text-muted",
            )}
            onClick={() => onMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
      <div
        ref={pad}
        className="relative size-[88px] rounded-full border border-border bg-bg/70"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div
          className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
          style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
        />
      </div>
      <div className="flex flex-col gap-1">
        {(["off", "x", "y", "z"] as const).map((a) => (
          <button
            key={a}
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] uppercase",
              axis === a ? "bg-accent-soft text-accent" : "text-muted",
              a === "x" && "text-axis-x",
              a === "y" && "text-axis-y",
              a === "z" && "text-axis-z",
            )}
            onClick={() => onAxis(a)}
          >
            {a}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <button className="icon-btn" onClick={onDup} title="Duplicate">
          <Copy className="size-4" />
        </button>
        <button className="icon-btn" onClick={onDel} title="Delete">
          <Trash2 className="size-4" />
        </button>
        <button className="icon-btn" onClick={() => onMode(mode)} title="Reset gizmo">
          <RotateCcw className="size-4" />
        </button>
      </div>
    </div>
  );
}
