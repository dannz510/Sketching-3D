import * as THREE from "three";
import type { PlaneId, Vec3 } from "./types";

const PLANE_N: Record<PlaneId, THREE.Vector3> = {
  xy: new THREE.Vector3(0, 0, 1),
  xz: new THREE.Vector3(0, 1, 0),
  yz: new THREE.Vector3(1, 0, 0),
};

export type GuideFrame = {
  origin: THREE.Vector3;
  normal: THREE.Vector3;
  u: THREE.Vector3;
  v: THREE.Vector3;
  matrix: THREE.Matrix4;
};

/** World-locked local frame. Camera never participates. */
export function frameFromSurface(
  plane: PlaneId,
  pos: Vec3,
  euler: Vec3,
  scale = 1,
): GuideFrame {
  const bq = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    PLANE_N[plane],
  );
  const eq = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(euler.x, euler.y, euler.z, "XYZ"),
  );
  const q = eq.multiply(bq);
  const origin = new THREE.Vector3(pos.x, pos.y, pos.z);
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(q).normalize();
  const u = new THREE.Vector3(1, 0, 0).applyQuaternion(q).normalize();
  const v = new THREE.Vector3(0, 1, 0).applyQuaternion(q).normalize();
  const matrix = new THREE.Matrix4().compose(
    origin,
    q,
    new THREE.Vector3(scale, scale, scale),
  );
  return { origin, normal, u, v, matrix };
}

export function eulerFromNormal(normal: THREE.Vector3, plane: PlaneId): Vec3 {
  const desired = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    normal.clone().normalize(),
  );
  const base = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    PLANE_N[plane],
  );
  const local = desired.multiply(base.invert());
  const e = new THREE.Euler().setFromQuaternion(local, "XYZ");
  return { x: e.x, y: e.y, z: e.z };
}

const GRAZE = 0.05;

export function intersectLockedPlane(
  ray: THREE.Ray,
  frame: GuideFrame,
  out = new THREE.Vector3(),
): THREE.Vector3 | null {
  const den = ray.direction.dot(frame.normal);
  if (Math.abs(den) < GRAZE) return null;
  const t = frame.origin.clone().sub(ray.origin).dot(frame.normal) / den;
  if (t < 0.02) return null;
  return out.copy(ray.origin).addScaledVector(ray.direction, t);
}

export function worldToUV(p: THREE.Vector3, frame: GuideFrame): { u: number; v: number } {
  const d = p.clone().sub(frame.origin);
  return { u: d.dot(frame.u), v: d.dot(frame.v) };
}

export function uvToWorld(u: number, v: number, frame: GuideFrame, out = new THREE.Vector3()) {
  return out.copy(frame.origin).addScaledVector(frame.u, u).addScaledVector(frame.v, v);
}

export function rotateEuler90Y(euler: Vec3): Vec3 {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(euler.x, euler.y, euler.z, "XYZ"));
  const extra = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const e = new THREE.Euler().setFromQuaternion(extra.multiply(q), "XYZ");
  return { x: e.x, y: e.y, z: e.z };
}

export function frameFromThreePoints(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
): GuideFrame | null {
  const v1 = p2.clone().sub(p1);
  const v2 = p3.clone().sub(p1);
  const normal = new THREE.Vector3().crossVectors(v1, v2);
  if (normal.lengthSq() < 1e-8) return null;
  normal.normalize();
  const u = v1.clone().normalize();
  const v = new THREE.Vector3().crossVectors(normal, u).normalize();
  const matrix = new THREE.Matrix4().makeBasis(u, v, normal);
  matrix.setPosition(p1);
  return { origin: p1.clone(), normal, u, v, matrix };
}
