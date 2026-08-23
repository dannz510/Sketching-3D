import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";
import type { Project } from "./types";

function downloadBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export function exportProjectJson(project: Project) {
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: "application/json",
  });
  downloadBlob(blob, `${safe(project.name)}.sketch3d.json`);
}

export function exportPng(dataUrl: string, name: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${safe(name)}.png`;
  a.click();
}

export async function exportGltf(root: THREE.Object3D, name: string) {
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(root, { binary: true });
  const blob =
    result instanceof ArrayBuffer
      ? new Blob([result], { type: "model/gltf-binary" })
      : new Blob([JSON.stringify(result)], { type: "model/gltf+json" });
  downloadBlob(blob, `${safe(name)}.glb`);
}

export function exportObj(root: THREE.Object3D, name: string) {
  const exporter = new OBJExporter();
  const text = exporter.parse(root);
  downloadBlob(new Blob([text], { type: "text/plain" }), `${safe(name)}.obj`);
}

function safe(n: string) {
  return n.replace(/[^\w\-]+/g, "_").slice(0, 48) || "sketch3d";
}

export function readJsonFile(file: File): Promise<unknown> {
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

export function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
