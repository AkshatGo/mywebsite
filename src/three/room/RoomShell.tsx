"use client";

import { useMemo } from "react";
import * as THREE from "three";

import type { LibraryAssets } from "../library/useLibraryAssets";
import { ROOM, WINDOWS } from "./layout";

/**
 * Floor, limewashed walls, a beamed ceiling and the two tall windows on the
 * far wall, with a bright sky behind them. The window bars are real geometry,
 * so the sun throws their shadow across the floor and the desk.
 */

const WIDTH = ROOM.halfWidth * 2;
const DEPTH = ROOM.front - ROOM.back;
const FRAME = "#f4f2ec";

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

export function RoomShell({ assets, shadows }: { assets: LibraryAssets; shadows: boolean }) {
  const materials = useMemo(() => {
    const limewash = new THREE.Color("#ffffff");
    return {
      floor: assets.surface("oak_pale", WIDTH, DEPTH, 2.4),
      wallSide: assets.surface("plaster", DEPTH, ROOM.height, 2.2, { color: limewash }),
      wallEnd: assets.surface("plaster", 1, 1, 2.2, { color: limewash }),
      ceiling: assets.surface("plaster", WIDTH, DEPTH, 2.2, { color: new THREE.Color("#f6f6f2") }),
      rug: assets.surface("plaster", 3.6, 2.6, 0.8, { color: new THREE.Color("#d9d2c2") }),
      beam: assets.surface("ash", 1, 1, 1),
      skirting: new THREE.MeshStandardMaterial({ color: "#e4e2da", roughness: 0.8 }),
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

      {/* skirting */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (ROOM.halfWidth - 0.012), 0.07, (ROOM.back + ROOM.front) / 2]} material={materials.skirting}>
          <boxGeometry args={[0.024, 0.14, DEPTH]} />
        </mesh>
      ))}
      <mesh position={[0, 0.07, ROOM.back + 0.012]} material={materials.skirting}>
        <boxGeometry args={[WIDTH, 0.14, 0.024]} />
      </mesh>

      {/* ceiling and pale oak beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, (ROOM.back + ROOM.front) / 2]} material={materials.ceiling}>
        <planeGeometry args={[WIDTH, DEPTH]} />
      </mesh>
      {[-3.2, -0.6, 2].map((z) => (
        <mesh key={z} position={[0, ROOM.height - 0.12, z]} material={materials.beam} castShadow={shadows}>
          <boxGeometry args={[WIDTH, 0.24, 0.22]} />
        </mesh>
      ))}

      {WINDOWS.map((window) => (
        <Window key={window.x} {...window} shadows={shadows} />
      ))}
    </group>
  );
}
