export type Tool =
  | "draw"
  | "erase"
  | "select"
  | "liquify"
  | "shape"
  | "orbit"
  | "pan";

export type ShapeKind = "line" | "rect" | "circle" | "ellipse" | "arc";

export type SurfKind =
  | "plane"
  | "cube"
  | "sphere"
  | "cylinder"
  | "cone"
  | "torus";

export type PlaneId = "xy" | "xz" | "yz";

export type BrushId =
  | "ink"
  | "pencil"
  | "marker"
  | "brush"
  | "airbrush"
  | "calligraphy"
  | "technical";

export type ThemeId = "paper" | "dark" | "light" | "eink";
export type GridStyle = "clean" | "dot" | "line" | "graph" | "notebook";
export type SurfaceMode = "move" | "rotate" | "scale";
export type DepthMode = "guide" | "screen";
export type AppState =
  | "NAVIGATE"
  | "GUIDE_EDIT"
  | "STROKE_DRAW"
  | "STROKE_DRAW";

export type PaperId =
  | "cream"
  | "ivory"
  | "architect"
  | "blueprint"
  | "night"
  | "notebook";

export type GuideRecord = {
  id: string;
  parentId: string | null;
  kind: SurfKind;
  plane: PlaneId;
  pos: Vec3;
  euler: Vec3;
  scale: number;
  visible: boolean;
  locked: boolean;
  color: string;
  label: string;
};

export const GUIDE_TINTS = ["#7dccb3", "#e07a5f", "#81b0c7", "#d4a017", "#9b7ed9"];

export const PAPERS: { id: PaperId; label: string; bg: string; theme: ThemeId }[] = [
  { id: "cream", label: "Cream", bg: "#EDE8DC", theme: "paper" },
  { id: "ivory", label: "Ivory", bg: "#F3E6C8", theme: "paper" },
  { id: "architect", label: "Architect", bg: "#D7E2EA", theme: "light" },
  { id: "blueprint", label: "Blueprint", bg: "#1B3A5A", theme: "dark" },
  { id: "night", label: "Night", bg: "#161412", theme: "dark" },
  { id: "notebook", label: "Notebook", bg: "#F7F3EA", theme: "paper" },
];

export type Vec3 = { x: number; y: number; z: number };

export type Stroke = {
  id: string;
  pts: Vec3[];
  widths: number[];
  color: string;
  opacity: number;
  size: number;
  brush: BrushId;
  layer: number;
  flat: boolean;
  /** 16-element world matrix */
  matrix: number[];
  guideId?: string;
};

export type Layer = {
  id: number;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
};

export type Page = {
  id: string;
  name: string;
  strokes: Stroke[];
  thumb?: string;
};

export type SavedView = {
  id: string;
  name: string;
  theta: number;
  phi: number;
  radius: number;
  target: Vec3;
  ortho: boolean;
};

export type SurfaceState = {
  guideId?: string;
  kind: SurfKind;
  plane: PlaneId;
  pos: Vec3;
  euler: Vec3;
  scale: number;
  locked?: boolean;
};

export type CameraState = {
  theta: number;
  phi: number;
  radius: number;
  target: Vec3;
  ortho: boolean;
};

export type SymmetryState = {
  mode: "off" | "x" | "y" | "z" | "radial";
  count: number;
};

export type Project = {
  version: number;
  id: string;
  name: string;
  updatedAt: number;
  thumb?: string;
  pages: Page[];
  currentPage: number;
  layers: Layer[];
  surface: SurfaceState;
  camera: CameraState;
  views: SavedView[];
  bg: string;
  theme: ThemeId;
  paper?: PaperId;
  guides?: GuideRecord[];
  reference?: { src: string; opacity: number } | null;
};

export const SAVE_VERSION = 1;

export const DEFAULT_LAYERS: Layer[] = [
  { id: 0, name: "Sketch", visible: true, locked: false, opacity: 1 },
  { id: 1, name: "Ink", visible: true, locked: false, opacity: 1 },
  { id: 2, name: "Color", visible: true, locked: false, opacity: 1 },
  { id: 3, name: "Notes", visible: true, locked: false, opacity: 1 },
  { id: 4, name: "Overlay", visible: true, locked: false, opacity: 1 },
  { id: 5, name: "Guides", visible: true, locked: false, opacity: 1 },
  { id: 6, name: "Ref", visible: true, locked: false, opacity: 1 },
  { id: 7, name: "FX", visible: true, locked: false, opacity: 1 },
];

export const IDENTITY: number[] = [
  1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
];

export const PALETTE = [
  "#1A1814",
  "#3D3A34",
  "#7A7368",
  "#C4B49A",
  "#F7F3EA",
  "#FFFFFF",
  "#2F5D50",
  "#4A8A74",
  "#C45C26",
  "#D4A017",
  "#8C2F2A",
  "#2C5A8C",
  "#6B4C9A",
  "#E8D5C4",
  "#1B1B1F",
  "#5C7A6A",
];

