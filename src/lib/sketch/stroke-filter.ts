import type { Vec3 } from "./types";

function dist(a: Vec3, b: Vec3) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function lerp(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

/** Exponential low-pass on world points. */
export function lowPass(pts: Vec3[], widths: number[], alpha = 0.38): { pts: Vec3[]; widths: number[] } {
  if (pts.length < 2) return { pts, widths };
  const out = [{ ...pts[0] }];
  const w = [widths[0] ?? 1];
  for (let i = 1; i < pts.length; i++) {
    const p = lerp(out[i - 1], pts[i], alpha);
    out.push(p);
    w.push(widths[i] ?? w[w.length - 1]);
  }
  return { pts: out, widths: w };
}

function rdpRec(pts: Vec3[], w: number[], a: number, b: number, eps: number, keep: boolean[]) {
  let max = 0;
  let idx = a;
  const pa = pts[a];
  const pb = pts[b];
  const abx = pb.x - pa.x,
    aby = pb.y - pa.y,
    abz = pb.z - pa.z;
  const ab2 = abx * abx + aby * aby + abz * abz || 1e-8;
  for (let i = a + 1; i < b; i++) {
    const t = ((pts[i].x - pa.x) * abx + (pts[i].y - pa.y) * aby + (pts[i].z - pa.z) * abz) / ab2;
    const qx = pa.x + abx * t,
      qy = pa.y + aby * t,
      qz = pa.z + abz * t;
    const d = Math.hypot(pts[i].x - qx, pts[i].y - qy, pts[i].z - qz);
    if (d > max) {
      max = d;
      idx = i;
    }
  }
  if (max > eps) {
    rdpRec(pts, w, a, idx, eps, keep);
    rdpRec(pts, w, idx, b, eps, keep);
  } else {
    keep[a] = true;
    keep[b] = true;
  }
}

export function rdp(pts: Vec3[], widths: number[], eps = 0.018): { pts: Vec3[]; widths: number[] } {
  if (pts.length < 3) return { pts, widths };
  const keep = pts.map(() => false);
  rdpRec(pts, widths, 0, pts.length - 1, eps, keep);
  const np: Vec3[] = [];
  const nw: number[] = [];
  keep.forEach((k, i) => {
    if (!k) return;
    np.push(pts[i]);
    nw.push(widths[i] ?? 1);
  });
  return { pts: np, widths: nw };
}

/** Chaikin corner cutting. */
export function chaikin(pts: Vec3[], widths: number[], rounds = 2): { pts: Vec3[]; widths: number[] } {
  let p = pts;
  let w = widths;
  for (let r = 0; r < rounds; r++) {
    if (p.length < 3) break;
    const np: Vec3[] = [p[0]];
    const nw: number[] = [w[0] ?? 1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i];
      const b = p[i + 1];
      np.push(lerp(a, b, 0.25), lerp(a, b, 0.75));
      const wa = w[i] ?? 1;
      const wb = w[i + 1] ?? wa;
      nw.push(wa * 0.75 + wb * 0.25, wa * 0.25 + wb * 0.75);
    }
    np.push(p[p.length - 1]);
    nw.push(w[w.length - 1] ?? 1);
    p = np;
    w = nw;
  }
  return { pts: p, widths: w };
}

export function taperEnds(widths: number[], amount = 0.55): number[] {
  if (widths.length < 4) return widths;
  const n = widths.length;
  return widths.map((w, i) => {
    const t = i / (n - 1);
    const k = t < 0.12 ? t / 0.12 : t > 0.88 ? (1 - t) / 0.12 : 1;
    return w * (amount + (1 - amount) * k);
  });
}

export function processStroke(pts: Vec3[], widths: number[]) {
  const a = lowPass(pts, widths, 0.42);
  const b = rdp(a.pts, a.widths, 0.016);
  const c = chaikin(b.pts, b.widths, 2);
  return { pts: c.pts, widths: taperEnds(c.widths) };
}