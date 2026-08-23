import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Box,
  Plus,
  Trash2,
  Upload,
  PenLine,
  Layers,
  Scan,
  FlipHorizontal2,
  Wand2,
  Cuboid,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteProject,
  emptyProject,
  listProjects,
  saveProject,
} from "@/lib/sketch/persist";
import { allSamples } from "@/lib/sketch/samples";
import { readJsonFile } from "@/lib/sketch/export";
import type { Project } from "@/lib/sketch/types";

const FEATURES = [
  {
    icon: PenLine,
    title: "Pressure brushes",
    body: "Ink, pencil, marker, nib, air — tilt and velocity built in.",
  },
  {
    icon: Cuboid,
    title: "Draw on solids",
    body: "Plane, cube, sphere, cylinder, cone, torus. Orbit any view.",
  },
  {
    icon: FlipHorizontal2,
    title: "Live symmetry",
    body: "Mirror X/Y/Z or radial while you draw. Architect-clean.",
  },
  {
    icon: Wand2,
    title: "Liquify 3D",
    body: "Push and pull strokes in space. Iterate like clay.",
  },
  {
    icon: Layers,
    title: "Layers & pages",
    body: "Eight layers, multi-page files, saved cameras.",
  },
  {
    icon: Scan,
    title: "AR & export",
    body: "WebXR when the device allows it. PNG, GLB, OBJ, JSON.",
  },
];

export function GalleryHome() {
  const nav = useNavigate();
  const [mine, setMine] = useState<Project[]>([]);
  const samples = allSamples();

  async function refresh() {
    setMine(await listProjects());
  }
  useEffect(() => {
    void refresh();
  }, []);

  async function create(name?: string) {
    const p = emptyProject(name ?? "Untitled sketch");
    await saveProject(p);
    nav({ to: "/studio", search: { id: p.id } });
  }

  async function openSample(s: Project) {
    const copy = { ...s, id: crypto.randomUUID?.() ?? `prj_${Date.now()}`, name: s.name };
    await saveProject(copy);
    nav({ to: "/studio", search: { id: copy.id } });
  }

  async function onImport(file: File) {
    try {
      const data = (await readJsonFile(file)) as Project;
      if (!data?.pages) throw new Error("Not a Sketch3D file");
      data.id = crypto.randomUUID?.() ?? `prj_${Date.now()}`;
      data.updatedAt = Date.now();
      await saveProject(data);
      await refresh();
      nav({ to: "/studio", search: { id: data.id } });
    } catch {
      alert("Could not import that file.");
    }
  }

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 pr-28 md:pr-36">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-fg">
            <Box className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-sm font-semibold tracking-tight">Sketch3D</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="icon-btn cursor-pointer">
            <Upload className="size-4" />
            <input
              type="file"
              accept="application/json,.json,.sketch3d.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onImport(f);
              }}
            />
          </label>
          <Button variant="primary" onClick={() => void create()}>
            <Plus className="size-4" />
            New sketch
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-8 pt-6 md:pt-12">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted">
          Studio for architects & artists
        </p>
        <h1 className="font-display max-w-3xl text-4xl font-medium leading-[1.1] tracking-tight text-balance md:text-6xl">
          Draw. Rotate.{" "}
          <em className="text-accent not-italic">Create</em> in 3D.
        </h1>
        <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted md:text-lg">
          A local-first 3D sketchbook. Pressure brushes, live symmetry, liquify,
          and exports — no account, no cloud, files stay on this device.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="primary" size="lg" onClick={() => void create("New sketch")}>
            Start drawing
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => void openSample(samples[0])}
          >
            Open lounge chair
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-sm font-semibold tracking-tight">Your sketches</h2>
          <span className="text-xs text-muted tabular-nums">{mine.length}</span>
        </div>
        {mine.length === 0 ? (
          <button
            onClick={() => void create()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-14 text-muted hover:border-accent/40 hover:text-ink"
          >
            <Plus className="size-6" />
            <span className="text-sm">No sketches yet — tap to start</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {mine.map((p) => (
              <article
                key={p.id}
                className="group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
              >
                <button
                  className="block w-full text-left"
                  onClick={() => nav({ to: "/studio", search: { id: p.id } })}
                >
                  <div
                    className="aspect-[4/3] w-full bg-bg"
                    style={{
                      backgroundImage: p.thumb ? `url(${p.thumb})` : undefined,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                  <div className="px-3 py-2.5">
                    <div className="truncate text-sm font-medium">{p.name}</div>
                    <div className="text-[11px] text-muted">
                      {new Date(p.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                </button>
                <button
                  className="absolute right-2 top-2 grid size-8 place-items-center rounded-lg bg-surface/90 text-muted opacity-0 shadow-sm group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    void deleteProject(p.id).then(refresh);
                  }}
                  aria-label="Delete"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="mb-4 text-sm font-semibold tracking-tight">Inspiration</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {samples.map((s) => (
            <button
              key={s.id}
              onClick={() => void openSample(s)}
              className="overflow-hidden rounded-2xl border border-border bg-surface p-4 text-left shadow-sm transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="mb-3 flex h-28 items-end rounded-xl bg-bg px-4 py-3">
                <span className="font-display text-2xl text-ink/80">{s.name}</span>
              </div>
              <p className="text-xs text-muted">
                {s.pages[0]?.strokes.length ?? 0} strokes · tap to duplicate into
                your library
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <h2 className="mb-6 font-display text-3xl font-medium tracking-tight">
          Features you need. Indeed.
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <f.icon className="mb-3 size-5 text-accent" strokeWidth={1.7} />
              <h3 className="text-sm font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-xs text-muted">
        Files live in this browser (IndexedDB). Export JSON / GLB to keep a
        copy. No account required.
        <span className="mx-2">·</span>
        <a className="underline" href="/studio">
          Open studio
        </a>
      </footer>
    </div>
  );
}
