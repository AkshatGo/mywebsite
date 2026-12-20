import * as THREE from "three";

import { exhibits } from "@/data/exhibits";
import { AISLE_END, ENTRANCE_END, HALL_END, exhibitStop, shelfStop, shelves } from "@/data/library";

/**
 * World layout of the library, in metres. Y is up; the aisle runs toward -Z.
 * Bookcase and book dimensions match assets/model_library.py, which builds
 * the meshes in public/library/models.
 */

export const EYE = 1.65;
export const ROOM_HALF_WIDTH = 3.6;
export const ROOM_HEIGHT = 6.2;
export const FACADE_Z = 5;
export const START_Z = 10;
export const DOOR_Z = 6.2;
export const AISLE_FAR_Z = -50;
export const HALL_FAR_Z = -70;
export const END_Z = -73;
export const DESK_Z = -77;
export const BACK_WALL_Z = -81;

/** At a shelf the camera steps back across the aisle and turns to face it. */
export const STEP_BACK = 2.5;
export const FACE_YAW = 1.3;
export const PEDESTAL_LEAD = 1.4;

/* Bookcase (public/library/models/bookcase.glb) */
export const CASE_WIDTH = 6.4;
export const CASE_HEIGHT = 4.4;
export const CASE_DEPTH = 0.5;
export const BOARDS = [0.12, 0.95, 1.78, 2.61, 3.44];
export const BOARD_TOP = 0.0225;
/** Start x and width of each of the three bays. */
export const BAYS: { start: number; width: number }[] = [
  { start: -3.1, width: 2.0267 },
  { start: -1.0133, width: 2.0267 },
  { start: 1.0733, width: 2.0267 },
];
/** Front of the books: just behind the board's front lip. */
export const BOOK_FRONT_Z = 0.21;

/* Book (public/library/models/book.glb), modelled at this reference size */
export const BOOK_REF = { thickness: 0.05, height: 0.6, depth: 0.35 };

export function cameraZAt(progress: number): number {
  if (progress <= ENTRANCE_END) {
    return THREE.MathUtils.lerp(START_Z, DOOR_Z, progress / ENTRANCE_END);
  }
  if (progress <= AISLE_END) {
    const t = (progress - ENTRANCE_END) / (AISLE_END - ENTRANCE_END);
    return THREE.MathUtils.lerp(DOOR_Z, AISLE_FAR_Z, t);
  }
  if (progress <= HALL_END) {
    const t = (progress - AISLE_END) / (HALL_END - AISLE_END);
    return THREE.MathUtils.lerp(AISLE_FAR_Z, HALL_FAR_Z, t);
  }
  const t = (progress - HALL_END) / (1 - HALL_END);
  return THREE.MathUtils.lerp(HALL_FAR_Z, END_Z, t);
}

export const shelfLayout = shelves.map((shelf, index) => ({
  shelf,
  index,
  z: cameraZAt(shelfStop(index)),
  x: (shelf.side === "left" ? -1 : 1) * (ROOM_HALF_WIDTH - CASE_DEPTH / 2 - 0.04),
  /** Rotation that turns the bookcase's front toward the aisle. */
  rotation: shelf.side === "left" ? Math.PI / 2 : -Math.PI / 2,
}));

export const exhibitLayout = exhibits.map((exhibit, index) => ({
  exhibit,
  z: cameraZAt(exhibitStop(index, exhibits.length)) - PEDESTAL_LEAD,
  side: index % 2 === 0 ? -1 : 1,
}));

/** Progress values the reduced-motion camera snaps between. */
export const stops = [
  0,
  ...shelves.map((_, index) => shelfStop(index)),
  ...exhibits.map((_, index) => exhibitStop(index, exhibits.length)),
  1,
];

/** A small seeded random generator, so every visit builds the same room. */
export function seeded(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
}
