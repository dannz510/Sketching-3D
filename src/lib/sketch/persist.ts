import { uid } from "@/lib/utils";
import {
  DEFAULT_LAYERS,
  SAVE_VERSION,
  type Project,
  type GridStyle,
  type ThemeId,
} from "./types";

const DB_NAME = "sketch3d";
const DB_VER = 1;
const STORE = "projects";
const SETTINGS_KEY = "sk3d_settings_v1";

export type Settings = {
  theme: ThemeId;
  fingerPen: boolean;
  lastId: string | null;
  fab: { x: number; y: number } | null;
  uiHidden: boolean;
  side: "left" | "right";
  gridStyle: GridStyle;
  controlOffset: { x: number; y: number };
  inspectorOffset: { x: number; y: number };
  quickOffset: { x: number; y: number };
};

export const defaultSettings: Settings = {
  theme: "paper",
  fingerPen: false,
  lastId: null,
  fab: null,
  uiHidden: false,
  side: "left",
  gridStyle: "dot",
  controlOffset: { x: 0, y: 0 },
  inspectorOffset: { x: 0, y: 0 },
  quickOffset: { x: 0, y: 0 },
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function emptyProject(name = "Untitled"): Project {
  return {
    version: SAVE_VERSION,
    id: uid("prj"),
    name,
    updatedAt: Date.now(),
    pages: [{ id: uid("pg"), name: "Page 1", strokes: [] }],
    currentPage: 0,
    layers: DEFAULT_LAYERS.map((l) => ({ ...l })),
    surface: {
      guideId: uid("guide"),
      kind: "plane",
      plane: "xz",
      pos: { x: 0, y: 0, z: 0 },
      euler: { x: 0, y: 0, z: 0 },
      scale: 1,
    },
    camera: {
      theta: Math.PI / 4,
      phi: Math.PI / 3,
      radius: 12,
      target: { x: 0, y: 0, z: 0 },
      ortho: false,
    },
    views: [],
    bg: "#EDE8DC",
    theme: "paper",
    reference: null,
  };
}

function migrate(raw: Project): Project {
  const p = { ...emptyProject(), ...raw };
  p.version = SAVE_VERSION;
  if (!p.pages?.length) p.pages = emptyProject().pages;
  if (!p.layers?.length) p.layers = DEFAULT_LAYERS.map((l) => ({ ...l }));
  return p;
}

export async function listProjects(): Promise<Project[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => {
        const rows = (req.result as Project[]).map(migrate);
        rows.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function loadProject(id: string): Promise<Project | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(id);
      req.onsuccess = () => {
        resolve(req.result ? migrate(req.result as Project) : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveProject(project: Project): Promise<void> {
  const next = { ...project, updatedAt: Date.now(), version: SAVE_VERSION };
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(next);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("save failed", err);
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    /* ignore */
  }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      ...defaultSettings,
      ...parsed,
      controlOffset: { ...defaultSettings.controlOffset, ...parsed.controlOffset },
      inspectorOffset: { ...defaultSettings.inspectorOffset, ...parsed.inspectorOffset },
      quickOffset: { ...defaultSettings.quickOffset, ...parsed.quickOffset },
    };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* quota */
  }
}
