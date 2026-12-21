"use client";

import { useMemo } from "react";
import * as THREE from "three";

import type { LibraryAssets } from "../library/useLibraryAssets";
import { ROOM, WINDOWS } from "./layout";

/**
 * A panelled study: honey oak floor, oak panelling to picture-rail height
 * with warm plaster above, a boarded ceiling on walnut beams, and two tall
 * oak-framed windows on the far wall with a bright sky behind them. The
 * window bars are real geometry, so the sun throws their shadow across the
 * floor and the desk.
 */

const PANEL_HEIGHT = 2.35;

const WIDTH = ROOM.halfWidth * 2;
const DEPTH = ROOM.front - ROOM.back;
const FRAME = "#8a5a32";

function backWallShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-ROOM.halfWidth, 0);
  shape.lineTo(ROOM.halfWidth, 0);
  shape.lineTo(ROOM.halfWidth, ROOM.height);
  shape.lineTo(-ROOM.halfWidth, ROOM.height);
  shape.closePath();
  for (const window of WINDOWS) {
    const hole = new THREE.Path();
    const left = window.x - window.width / 2;
    const right = window.x + window.width / 2;
    const top = window.bottom + window.height;
    // a gently arched head
    hole.moveTo(left, window.bottom);
    hole.lineTo(right, window.bottom);
    hole.lineTo(right, top - 0.25);
    hole.quadraticCurveTo(window.x, top + 0.2, left, top - 0.25);
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

function Window({ x, width, bottom, height, shadows }: (typeof WINDOWS)[number] & { shadows: boolean }) {
  const reveal = 0.32;
  const bar = 0.05;
  const top = bottom + height;
  const z = ROOM.back - reveal / 2;
  const columns = [-width / 6, width / 6];
  const rows = [bottom + height * 0.34, bottom + height * 0.67];
  return (
    <group>
      {/* reveals */}
      <mesh position={[x - width / 2 - 0.01, bottom + height / 2, z]} receiveShadow>
        <boxGeometry args={[0.02, height, reveal]} />
        <meshStandardMaterial color={FRAME} roughness={0.9} />
      </mesh>
      <mesh position={[x + width / 2 + 0.01, bottom + height / 2, z]} receiveShadow>
        <boxGeometry args={[0.02, height, reveal]} />
        <meshStandardMaterial color={FRAME} roughness={0.9} />
      </mesh>
      {/* deep sill */}
      <mesh position={[x, bottom - 0.03, ROOM.back - reveal / 2 + 0.05]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[width + 0.24, 0.06, reveal + 0.16]} />
        <meshStandardMaterial color={FRAME} roughness={0.7} />
      </mesh>
      {/* glazing bars */}
      {columns.map((offset) => (
        <mesh key={offset} position={[x + offset, bottom + height / 2, ROOM.back - reveal * 0.6]} castShadow={shadows}>
          <boxGeometry args={[bar, height, bar]} />
          <meshStandardMaterial color={FRAME} roughness={0.6} />
        </mesh>
      ))}
      {rows.map((y) => (
        <mesh key={y} position={[x, y, ROOM.back - reveal * 0.6]} castShadow={shadows}>
          <boxGeometry args={[width, bar, bar]} />
          <meshStandardMaterial color={FRAME} roughness={0.6} />
        </mesh>
      ))}
      {/* the bright sky beyond the glass */}
      <mesh position={[x, (bottom + top) / 2, ROOM.back - reveal - 0.02]}>
        <planeGeometry args={[width + 0.1, height + 0.4]} />
        <meshBasicMaterial color={new THREE.Color("#f4f8fb").multiplyScalar(6)} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Raised-panel wainscot along one wall: a flat oak backing with stiles,
 * rails, a skirting and a moulded cap, every piece real geometry so the
 * light picks out the edges.
 */
function Panelling({
  length,
  height,
  assets,
  trim,
  shadows,
  bay = 1.05,
}: {
  length: number;
  height: number;
  assets: LibraryAssets;
  trim: THREE.Material;
  shadows: boolean;
  bay?: number;
}) {
  // the panel boards carry the grain, laid vertically at true scale
  const oak = useMemo(() => assets.surface("oak_panel", length, height, 0.45), [assets, length, height]);
  const bays = Math.max(1, Math.round(length / bay));
  const step = length / bays;
  const stile = 0.09;
  const depth = 0.028;
  const rails = height > 1.2 ? [0.2, height * 0.42, height - 0.08] : [0.2, height - 0.06];
  return (
    <group>
      <mesh position={[0, height / 2, 0.005]} material={oak} receiveShadow>
        <planeGeometry args={[length, height]} />
      </mesh>
      {Array.from({ length: bays + 1 }, (_, index) => (
        <mesh key={index} position={[-length / 2 + index * step, height / 2, depth / 2]} material={trim} castShadow={shadows} receiveShadow>
          <boxGeometry args={[stile, height, depth]} />
        </mesh>
      ))}
      {rails.map((y) => (
        <mesh key={y} position={[0, y, depth / 2]} material={trim} castShadow={shadows} receiveShadow>
          <boxGeometry args={[length, stile, depth]} />
        </mesh>
      ))}
      {/* skirting and cap moulding */}
      <mesh position={[0, 0.08, depth]} material={trim} castShadow={shadows} receiveShadow>
        <boxGeometry args={[length, 0.16, 0.035]} />
      </mesh>
      <mesh position={[0, height + 0.02, depth + 0.012]} material={trim} castShadow={shadows} receiveShadow>
        <boxGeometry args={[length, 0.05, 0.07]} />
      </mesh>
    </group>
  );
}

export function RoomShell({ assets, shadows }: { assets: LibraryAssets; shadows: boolean }) {
  const materials = useMemo(() => {
    const plaster = new THREE.Color("#fff3e0");
    return {
      floor: assets.surface("oak_floor", WIDTH, DEPTH, 1.6, { color: new THREE.Color("#dccbb9") }),
      wallSide: assets.surface("plaster", DEPTH, ROOM.height, 2.2, { color: plaster }),
      wallEnd: assets.surface("plaster", 1, 1, 2.2, { color: plaster }),
      ceiling: assets.surface("oak_panel", WIDTH, DEPTH, 1.2, { color: new THREE.Color("#f2e2c8") }),
      rug: assets.surface("wool", 1, 1, 1),
      beam: assets.surface("walnut", 1, 1, 1),
      // stiles, rails and mouldings: stained oak, a shade deeper than the panels
      trim: new THREE.MeshStandardMaterial({ color: "#8b5a31", roughness: 0.5 }),
    };
  }, [assets]);

  const backWall = useMemo(() => new THREE.ShapeGeometry(backWallShape()), []);

  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (ROOM.back + ROOM.front) / 2]} material={materials.floor} receiveShadow>
        <planeGeometry args={[WIDTH, DEPTH]} />
      </mesh>
      {/* rug under the desk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -2.7]} material={materials.rug} receiveShadow>
        <planeGeometry args={[3.6, 2.6]} />
      </mesh>

      {/* walls */}
      <mesh geometry={backWall} position={[0, 0, ROOM.back]} material={materials.wallEnd} receiveShadow />
      {/* the back wall's thickness, so the windows have depth */}
      <mesh position={[0, ROOM.height / 2, ROOM.back - 0.34]} receiveShadow>
        <boxGeometry args={[WIDTH, ROOM.height, 0.04]} />
        <meshStandardMaterial color="#e9ebe6" />
      </mesh>
      <mesh
        rotation={[0, Math.PI / 2, 0]}
        position={[-ROOM.halfWidth, ROOM.height / 2, (ROOM.back + ROOM.front) / 2]}
        material={materials.wallSide}
        receiveShadow
      >
        <planeGeometry args={[DEPTH, ROOM.height]} />
      </mesh>
      <mesh
        rotation={[0, -Math.PI / 2, 0]}
        position={[ROOM.halfWidth, ROOM.height / 2, (ROOM.back + ROOM.front) / 2]}
        material={materials.wallSide}
        receiveShadow
      >
        <planeGeometry args={[DEPTH, ROOM.height]} />
      </mesh>
      <mesh rotation={[0, Math.PI, 0]} position={[0, ROOM.height / 2, ROOM.front]} material={materials.wallEnd}>
        <planeGeometry args={[WIDTH, ROOM.height]} />
      </mesh>

      {/* oak panelling: full height on the side walls, below the sills on the window wall */}
      <group position={[-ROOM.halfWidth, 0, (ROOM.back + ROOM.front) / 2]} rotation={[0, Math.PI / 2, 0]}>
        <Panelling length={DEPTH} height={PANEL_HEIGHT} assets={assets} trim={materials.trim} shadows={shadows} />
      </group>
      <group position={[ROOM.halfWidth, 0, (ROOM.back + ROOM.front) / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <Panelling length={DEPTH} height={PANEL_HEIGHT} assets={assets} trim={materials.trim} shadows={shadows} />
      </group>
      <group position={[0, 0, ROOM.back]}>
        <Panelling length={WIDTH} height={0.8} assets={assets} trim={materials.trim} shadows={shadows} bay={0.8} />
      </group>
      <group position={[0, 0, ROOM.front]} rotation={[0, Math.PI, 0]}>
        <Panelling length={WIDTH} height={PANEL_HEIGHT} assets={assets} trim={materials.trim} shadows={shadows} />
      </group>

      {/* boarded ceiling on walnut beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, (ROOM.back + ROOM.front) / 2]} material={materials.ceiling}>
        <planeGeometry args={[WIDTH, DEPTH]} />
      </mesh>
      {[-3.6, -1.6, 0.4, 2.4].map((z) => (
        <mesh key={z} position={[0, ROOM.height - 0.13, z]} material={materials.beam} castShadow={shadows}>
          <boxGeometry args={[WIDTH, 0.26, 0.24]} />
        </mesh>
      ))}

      {WINDOWS.map((window) => (
        <Window key={window.x} {...window} shadows={shadows} />
      ))}
    </group>
  );
}
