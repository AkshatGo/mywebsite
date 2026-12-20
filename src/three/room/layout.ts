/**
 * The reading room, in metres. One room: tall windows on the far wall, the
 * desk in front of them, the bookcase on the left, the field-log board on the
 * right. The camera starts by the door and comes down onto the desk.
 */

export const ROOM = { halfWidth: 4, back: -5, front: 4, height: 4.4 } as const;

export const WINDOWS = [
  { x: -1.75, width: 1.7, bottom: 0.85, height: 2.95 },
  { x: 1.75, width: 1.7, bottom: 0.85, height: 2.95 },
] as const;

export const DESK = { x: 0, z: -3.25, width: 2.1, depth: 0.95, height: 0.76 } as const;

/** Camera at the door, then above the desk looking down at the open files. */
export const CAMERA_START = { position: [1.45, 1.58, 3.1], target: [-0.35, 1.08, -3.6] } as const;
export const CAMERA_END = { position: [0.02, 2.15, -2.45], target: [0, DESK.height, -3.32] } as const;

export function smooth(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}
