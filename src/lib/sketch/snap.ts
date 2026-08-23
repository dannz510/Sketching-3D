import * as THREE from "three";
import type { Stroke } from "./types";
import type { GuideFrame } from "./guide-frame";

export type SnapHit = {
  point: THREE.Vector3;
  kind: "vertex" | "edge" | "axis";
  tangent?: THREE.Vector3;
  strokeId?: string;
};

function v3(p: { x: number; y: number; z: number }) {
  return new THREE.Vector3(p.x, p.y, p.z);
}

function closestOnSeg(a: THREE.Vector3, b: THREE.Vector3, p: THREE.Vector3) {
  const ab = b.clone().sub(a);
  const t = clamp01(p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-8));
  return { point: a.clone().addScaledVector(ab, t), t, tangent: ab.normalize() };
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

/** Vertex then edge snap against stroke polylines. */
export function snapStrokes(
  point: THREE.Vector3,
  strokes: Stroke[],
  vertexR: number,
  edgeR: number,
): SnapHit | null {
  let bestV: SnapHit | null = null;
  let bestVd = vertexR;
  let bestE: SnapHit | null = null;
  let bestEd = edgeR;

  for (const s of strokes) {
    if (s.pts.length < 1) continue;
    const first = v3(s.pts[0]);
    const last = v3(s.pts[s.pts.length - 1]);
    for (const end of [first, last]) {
      const d = end.distanceTo(point);
      if (d < bestVd) {
        bestVd = d;
        bestV = { point: end, kind: "vertex", strokeId: s.id };
      }
    }
    for (let i = 1; i < s.pts.length; i++) {
      const a = v3(s.pts[i - 1]);
      const b = v3(s.pts[i]);
      const { point: q, tangent } = closestOnSeg(a, b, point);
      const d = q.distanceTo(point);
      if (d < bestEd) {
        bestEd = d;
        bestE = { point: q, kind: "edge", tangent, strokeId: s.id };
      }
    }
  }
  return bestV ?? bestE;
}

const AXIS_COS = Math.cos((5 * Math.PI) / 180);

/** Polar tracking: snap drawing vector to local U / V / N within 5°. */
export function polarTrack(
  origin: THREE.Vector3,
  point: THREE.Vector3,
  frame: GuideFrame,
): THREE.Vector3 {
  const d = point.clone().sub(origin);
  const len = d.length();
  if (len < 1e-4) return point;
  const dir = d.clone().normalize();
  const axes = [frame.u, frame.v, frame.normal];
  let best = dir;
  let bestDot = AXIS_COS;
  for (const ax of axes) {
    const sign = Math.sign(dir.dot(ax) || 1);
    const aligned = ax.clone().multiplyScalar(sign);
    const dot = dir.dot(aligned);
    if (dot > bestDot) {
      bestDot = dot;
      best = aligned;
    }
  }
  return origin.clone().addScaledVector(best, len);
}
