import { uid } from "@/lib/utils";
import { DEFAULT_LAYERS, IDENTITY, SAVE_VERSION, type Project, type Stroke, type Vec3 } from "./types";

function v(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

function stroke(
  pts: Vec3[],
  color: string,
  size = 1.4,
  brush: Stroke["brush"] = "ink",
): Stroke {
  return {
    id: uid("s"),
    pts,
    widths: pts.map(() => 1),
    color,
    opacity: 0.95,
    size,
    brush,
    layer: 1,
    flat: false,
    matrix: IDENTITY.slice(),
  };
}

function line(a: Vec3, b: Vec3, steps = 8): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
    });
  }
  return pts;
}

function rect(cx: number, cy: number, cz: number, w: number, d: number, y = 0): Vec3[] {
  const hw = w / 2,
    hd = d / 2;
  const p = [
    v(cx - hw, y + cy, cz - hd),
    v(cx + hw, y + cy, cz - hd),
    v(cx + hw, y + cy, cz + hd),
    v(cx - hw, y + cy, cz + hd),
    v(cx - hw, y + cy, cz - hd),
  ];
  const out: Vec3[] = [];
  for (let i = 0; i < 4; i++) out.push(...line(p[i], p[i + 1], 6));
  return out;
}

function projectOf(
  name: string,
  strokes: Stroke[],
  thumbHue: string,
): Project {
  return {
    version: SAVE_VERSION,
    id: `sample_${name.toLowerCase().replace(/\s+/g, "_")}`,
    name,
    updatedAt: Date.now(),
    pages: [{ id: uid("pg"), name: "Page 1", strokes }],
    currentPage: 0,
    layers: DEFAULT_LAYERS.map((l) => ({ ...l })),
    surface: {
      kind: "plane",
      plane: "xz",
      pos: { x: 0, y: 0, z: 0 },
      euler: { x: 0, y: 0, z: 0 },
      scale: 1,
    },
    camera: {
      theta: Math.PI / 4,
      phi: Math.PI / 3.2,
      radius: 14,
      target: { x: 0, y: 1.2, z: 0 },
      ortho: false,
    },
    views: [],
    bg: thumbHue,
    theme: "paper",
    reference: null,
  };
}

export function samplePavilion(): Project {
  const ink = "#1A1814";
  const pine = "#2F5D50";
  const s: Stroke[] = [];
  // floor plate
  s.push(stroke(rect(0, 0, 0, 6, 8), ink, 1.1, "technical"));
  // columns
  const cols = [
    [-2.4, -3.2],
    [2.4, -3.2],
    [-2.4, 3.2],
    [2.4, 3.2],
  ];
  for (const [x, z] of cols) {
    s.push(stroke(line(v(x, 0, z), v(x, 3.2, z), 10), ink, 1.6, "technical"));
  }
  // roof slab
  s.push(stroke(rect(0, 3.2, 0, 7, 9), pine, 1.4, "ink"));
  // steps
  s.push(stroke(rect(0, 0.12, -4.4, 2.4, 1.2), ink, 1, "technical"));
  s.push(stroke(rect(0, 0.28, -4.9, 2.4, 0.8), ink, 1, "technical"));
  // pool
  s.push(stroke(rect(0, 0.02, 1.6, 2.2, 3.2), "#2C5A8C", 1.2, "marker"));
  return projectOf("Pavilion study", s, "#EDE8DC");
}

export function sampleChair(): Project {
  const ink = "#1A1814";
  const s: Stroke[] = [];
  // seat
  s.push(stroke(rect(0, 1.1, 0, 1.8, 1.8), ink, 1.5, "ink"));
  // legs
  const legs = [
    [-0.75, -0.75],
    [0.75, -0.75],
    [-0.75, 0.75],
    [0.75, 0.75],
  ];
  for (const [x, z] of legs) {
    s.push(stroke(line(v(x, 0, z), v(x, 1.1, z), 8), ink, 1.3, "ink"));
  }
  // back
  s.push(stroke(line(v(-0.85, 1.1, 0.85), v(-0.85, 2.6, 0.85), 8), ink, 1.4));
  s.push(stroke(line(v(0.85, 1.1, 0.85), v(0.85, 2.6, 0.85), 8), ink, 1.4));
  s.push(stroke(line(v(-0.85, 2.6, 0.85), v(0.85, 2.6, 0.85), 8), ink, 1.4));
  // back slats
  for (let i = 0; i < 4; i++) {
    const y = 1.35 + i * 0.28;
    s.push(stroke(line(v(-0.8, y, 0.85), v(0.8, y, 0.85), 6), ink, 0.9, "pencil"));
  }
  // ground ellipse hint
  const circ: Vec3[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = (i / 32) * Math.PI * 2;
    circ.push(v(Math.cos(t) * 1.6, 0.01, Math.sin(t) * 1.6));
  }
  s.push(stroke(circ, "#C4B49A", 0.8, "pencil"));
  return projectOf("Lounge chair", s, "#EDE8DC");
}

export function sampleSpiral(): Project {
  const s: Stroke[] = [];
  const spiral: Vec3[] = [];
  for (let i = 0; i <= 180; i++) {
    const t = i / 180;
    const a = t * Math.PI * 6;
    const r = 0.4 + t * 2.4;
    spiral.push(v(Math.cos(a) * r, t * 4.2, Math.sin(a) * r));
  }
  s.push(stroke(spiral, "#2F5D50", 1.8, "brush"));
  const ring: Vec3[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    ring.push(v(Math.cos(t) * 2.8, 0, Math.sin(t) * 2.8));
  }
  s.push(stroke(ring, "#1A1814", 1.1, "technical"));
  return projectOf("Helix study", s, "#E8E4D8");
}

export function allSamples(): Project[] {
  return [sampleChair(), samplePavilion(), sampleSpiral()];
}
