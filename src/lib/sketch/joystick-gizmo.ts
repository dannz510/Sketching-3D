import * as THREE from "three";

export type JoyPart = "inner" | "ring" | "depth" | null;

export class JoystickGizmo {
  readonly group = new THREE.Group();
  private inner: THREE.Mesh;
  private ring: THREE.Mesh;
  private stem: THREE.Mesh;
  private ray = new THREE.Raycaster();

  constructor() {
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xf4efe4,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x2f5d50,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const stemMat = new THREE.MeshBasicMaterial({
      color: 0xc45c26,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.inner = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), innerMat);
    this.inner.userData.joy = "inner";
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.58, 48), ringMat);
    this.ring.userData.joy = "ring";
    this.stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 10), stemMat);
    this.stem.rotation.x = Math.PI / 2;
    this.stem.position.z = 0.45;
    this.stem.userData.joy = "depth";
    this.inner.renderOrder = 8;
    this.ring.renderOrder = 8;
    this.stem.renderOrder = 8;
    this.group.add(this.inner, this.ring, this.stem);
    this.group.visible = false;
  }

  setActive(v: boolean) {
    this.group.visible = v;
  }

  pick(ndc: THREE.Vector2, camera: THREE.Camera): JoyPart {
    this.ray.setFromCamera(ndc, camera);
    const hits = this.ray.intersectObjects([this.inner, this.ring, this.stem], false);
    const p = hits[0]?.object.userData.joy as JoyPart | undefined;
    return p ?? null;
  }
}
