import { Vector3 } from "three";

export interface NetworkGeometry {
  positions: Float32Array;
  lines: Float32Array;
}

/**
 * Procedural particle shell with edges between nearby nodes.
 * Deterministic only in shape, not in seed — generated once per mount.
 */
export function buildNetwork(count: number, radius: number): NetworkGeometry {
  const positions = new Float32Array(count * 3);
  const points: Vector3[] = [];

  for (let index = 0; index < count; index += 1) {
    const r = radius * (0.38 + Math.random() * 0.62);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta) * 0.74;
    const z = r * Math.cos(phi);

    points.push(new Vector3(x, y, z));
    positions[index * 3] = x;
    positions[index * 3 + 1] = y;
    positions[index * 3 + 2] = z;
  }

  const edges: number[] = [];
  const maxDistance = radius * 0.36;

  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    if (!a) continue;

    for (let j = i + 1; j < points.length; j += 1) {
      const b = points[j];
      if (!b) continue;

      if (a.distanceTo(b) <= maxDistance) {
        edges.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }

  return { positions, lines: new Float32Array(edges) };
}
