import type { BrushId } from "./types";

export type BrushDef = {
  id: BrushId;
  name: string;
  blurb: string;
  flat: boolean;
  /** 0 = ignore pressure, 1 = full pressure modulation */
  pressure: number;
  /** 0 = ignore tilt */
  tilt: number;
  /** velocity thinning 0–1 */
  taper: number;
  /** extra opacity multiplier */
  flow: number;
  /** point jitter in world units at size=1 */
  jitter: number;
  sizeMul: number;
};

export const BRUSHES: BrushDef[] = [
  {
    id: "ink",
    name: "Ink",
    blurb: "Round nib with pressure",
    flat: false,
    pressure: 0.85,
    tilt: 0,
    taper: 0.45,
    flow: 1,
    jitter: 0,
    sizeMul: 1,
  },
  {
    id: "pencil",
    name: "Pencil",
    blurb: "Grainy, light, velocity-thin",
    flat: false,
    pressure: 0.7,
    tilt: 0.15,
    taper: 0.7,
    flow: 0.72,
    jitter: 0.012,
    sizeMul: 0.85,
  },
  {
    id: "marker",
    name: "Marker",
    blurb: "Flat chisel, even fill",
    flat: true,
    pressure: 0.35,
    tilt: 0.4,
    taper: 0.15,
    flow: 0.92,
    jitter: 0,
    sizeMul: 1.35,
  },
  {
    id: "brush",
    name: "Brush",
    blurb: "Soft watercolor edge",
    flat: false,
    pressure: 1,
    tilt: 0.25,
    taper: 0.8,
    flow: 0.55,
    jitter: 0.006,
    sizeMul: 1.5,
  },
  {
    id: "airbrush",
    name: "Air",
    blurb: "Soft spray, builds up",
    flat: false,
    pressure: 0.9,
    tilt: 0,
    taper: 0.2,
    flow: 0.28,
    jitter: 0.03,
    sizeMul: 2.2,
  },
  {
    id: "calligraphy",
    name: "Nib",
    blurb: "Tilt-aware ribbon",
    flat: true,
    pressure: 0.6,
    tilt: 1,
    taper: 0.2,
    flow: 1,
    jitter: 0,
    sizeMul: 1.1,
  },
  {
    id: "technical",
    name: "Tech",
    blurb: "Uniform architect line",
    flat: false,
    pressure: 0,
    tilt: 0,
    taper: 0,
    flow: 1,
    jitter: 0,
    sizeMul: 0.7,
  },
];

export function brushById(id: BrushId): BrushDef {
  return BRUSHES.find((b) => b.id === id) ?? BRUSHES[0];
}
