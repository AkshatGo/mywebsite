"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  AISLE_FAR_Z,
  BACK_WALL_Z,
  DESK_Z,
  FACADE_Z,
  HALL_FAR_Z,
  ROOM_HALF_WIDTH,
  ROOM_HEIGHT,
  seeded,
  shelfLayout,
} from "./layout";
import type { LibraryAssets } from "./useLibraryAssets";

/**
 * The room around the shelves: oak floor and a wool runner, plastered walls
 * over walnut panelling, a beamed ceiling, recessed windows that throw shafts
 * of daylight, a skylit exhibition hall and the librarian's desk.
 */

const LENGTH = FACADE_Z - BACK_WALL_Z;
const CENTRE_Z = (FACADE_Z + BACK_WALL_Z) / 2;
const WAINSCOT = 1.05;
/** Daylight seen through glass: brighter than white, so it blooms. */
const GLASS = new THREE.Color("#fff3da").multiplyScalar(2.6);
const FACADE = "#111110";

/** Windows sit across the aisle from each bookcase. */
export const windows = shelfLayout.map(({ shelf, z }) => ({
  id: shelf.id,
  x: (shelf.side === "left" ? 1 : -1) * ROOM_HALF_WIDTH,
  z,
}));

function shaftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    const along = context.createLinearGradient(0, 0, 0, 256);
    along.addColorStop(0, "rgba(255,244,220,0.9)");
    along.addColorStop(0.7, "rgba(255,244,220,0.25)");
    along.addColorStop(1, "rgba(255,244,220,0)");
    context.fillStyle = along;
    context.fillRect(0, 0, 64, 256);
    const across = context.createLinearGradient(0, 0, 64, 0);
    across.addColorStop(0, "rgba(0,0,0,1)");
    across.addColorStop(0.2, "rgba(0,0,0,0)");
    across.addColorStop(0.8, "rgba(0,0,0,0)");
    across.addColorStop(1, "rgba(0,0,0,1)");
    context.globalCompositeOperation = "destination-out";
    context.fillStyle = across;
    context.fillRect(0, 0, 64, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Window({ x, z, walnut, shaft }: { x: number; z: number; walnut: THREE.Material; shaft: THREE.Material }) {
  const side = Math.sign(x);
  const inward = -side;
  return (
    <group position={[x, 0, z]}>
      {/* the glass, set back into the wall */}
      <mesh position={[side * 0.02, 3.05, 0]} rotation={[0, -side * (Math.PI / 2), 0]}>
        <planeGeometry args={[2.3, 3.7]} />
        <meshBasicMaterial color={GLASS} toneMapped={false} />
      </mesh>
      {/* reveal, sill and head */}
      <mesh position={[inward * 0.09, 1.15, 0]} material={walnut} castShadow>
        <boxGeometry args={[0.22, 0.08, 2.6]} />
      </mesh>
      <mesh position={[inward * 0.06, 4.95, 0]} material={walnut}>
        <boxGeometry args={[0.16, 0.12, 2.6]} />
      </mesh>
      {[-1.2, 1.2].map((offset) => (
        <mesh key={offset} position={[inward * 0.06, 3.05, offset]} material={walnut}>
          <boxGeometry args={[0.16, 3.9, 0.1]} />
        </mesh>
      ))}
      {/* glazing bars */}
      {[-0.4, 0.4].map((offset) => (
        <mesh key={offset} position={[inward * 0.01, 3.05, offset]} material={walnut}>
          <boxGeometry args={[0.04, 3.7, 0.035]} />
        </mesh>
      ))}
      {[2.2, 3.6].map((height) => (
        <mesh key={height} position={[inward * 0.01, height, 0]} material={walnut}>
          <boxGeometry args={[0.04, 0.035, 2.3]} />
        </mesh>
      ))}
      {/* a shaft of light falling into the aisle */}
      <mesh
        position={[inward * 1.55, 2.3, -0.4]}
        rotation={[0, -side * (Math.PI / 2), side * 0.62]}
        material={shaft}
        renderOrder={2}
      >
        <planeGeometry args={[2.3, 4.6]} />
      </mesh>
    </group>
  );
}

function moteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.4, "rgba(255,255,255,0.35)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Dust motes drifting in the light around the camera. */
function Dust({ count = 420 }: { count?: number }) {
  const points = useRef<THREE.Points>(null);
  const { geometry, seeds } = useMemo(() => {
    const random = seeded(77);
    const positions = new Float32Array(count * 3);
    const offsets = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * ROOM_HALF_WIDTH * 2;
      positions[i * 3 + 1] = 0.4 + random() * 4.5;
      positions[i * 3 + 2] = (random() - 0.5) * 14;
      offsets[i] = random() * Math.PI * 2;
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry: buffer, seeds: offsets };
  }, [count]);
  const base = useMemo(() => Float32Array.from(geometry.getAttribute("position").array), [geometry]);
  const sprite = useMemo(() => moteTexture(), []);

  useLayoutEffect(
    () => () => {
      geometry.dispose();
      sprite.dispose();
    },
    [geometry, sprite],
  );

  useFrame(({ clock, camera }) => {
    const mesh = points.current;
    if (!mesh) return;
    // the cloud travels with the visitor
    mesh.position.z = Math.round(camera.position.z / 2) * 2;
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const time = clock.elapsedTime * 0.15;
    for (let i = 0; i < count; i += 1) {
      const seed = seeds[i] ?? 0;
      attribute.setXYZ(
        i,
        (base[i * 3] ?? 0) + Math.sin(time + seed) * 0.12,
        (base[i * 3 + 1] ?? 0) + Math.sin(time * 0.7 + seed * 2) * 0.18,
        (base[i * 3 + 2] ?? 0) + Math.cos(time * 0.8 + seed) * 0.12,
      );
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={sprite}
        color="#fff6e0"
        size={0.008}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function Room({ assets, shadows, dust }: { assets: LibraryAssets; shadows: boolean; dust: boolean }) {
  const { surface, materials } = assets;
  const mats = useMemo(() => {
    const width = ROOM_HALF_WIDTH * 2;
    return {
      floor: surface("oak_floor", width, LENGTH, 1.6, { normalScale: new THREE.Vector2(0.7, 0.7) }),
      runner: surface("wool", 1.5, FACADE_Z - AISLE_FAR_Z, 1.5, { color: new THREE.Color("#c9d3c8") }),
      wall: surface("plaster", LENGTH, ROOM_HEIGHT, 2.4),
      ceiling: surface("plaster", width, LENGTH, 2.4, { color: new THREE.Color("#f2ebde") }),
      endWall: surface("plaster", width, ROOM_HEIGHT, 2.4),
      panel: surface("walnut", LENGTH, WAINSCOT, 1.2, { normalScale: new THREE.Vector2(0.5, 0.5) }),
      beam: surface("walnut", width, 0.3, 1.2),
      shaft: new THREE.MeshBasicMaterial({
        map: shaftTexture(),
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    };
  }, [surface]);

  useLayoutEffect(
    () => () => {
      for (const material of Object.values(mats)) {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.map?.dispose();
          material.normalMap?.dispose();
          material.roughnessMap?.dispose();
        } else {
          material.map?.dispose();
        }
        material.dispose();
      }
    },
    [mats],
  );

  const beams = useMemo(() => {
    const list: number[] = [];
    for (let z = FACADE_Z - 2; z > BACK_WALL_Z; z -= 4) list.push(z);
    return list;
  }, []);

  return (
    <group>
      {/* floor and runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, CENTRE_Z]} material={mats.floor} receiveShadow>
        <planeGeometry args={[ROOM_HALF_WIDTH * 2, LENGTH]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.006, (FACADE_Z + AISLE_FAR_Z) / 2]}
        material={mats.runner}
        receiveShadow
      >
        <planeGeometry args={[1.5, FACADE_Z - AISLE_FAR_Z]} />
      </mesh>

      {/* walls: plaster over walnut panelling, with a cornice */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * ROOM_HALF_WIDTH, ROOM_HEIGHT / 2, CENTRE_Z]}
            rotation={[0, -side * (Math.PI / 2), 0]}
            material={mats.wall}
            receiveShadow
          >
            <planeGeometry args={[LENGTH, ROOM_HEIGHT]} />
          </mesh>
          <mesh
            position={[side * (ROOM_HALF_WIDTH - 0.02), WAINSCOT / 2, CENTRE_Z]}
            rotation={[0, -side * (Math.PI / 2), 0]}
            material={mats.panel}
            receiveShadow
          >
            <boxGeometry args={[LENGTH, WAINSCOT, 0.04]} />
          </mesh>
          <mesh position={[side * (ROOM_HALF_WIDTH - 0.05), WAINSCOT + 0.02, CENTRE_Z]} material={materials.walnut}>
            <boxGeometry args={[0.1, 0.05, LENGTH]} />
          </mesh>
          <mesh position={[side * (ROOM_HALF_WIDTH - 0.08), ROOM_HEIGHT - 0.12, CENTRE_Z]} material={materials.walnut}>
            <boxGeometry args={[0.16, 0.24, LENGTH]} />
          </mesh>
        </group>
      ))}

      {/* ceiling and beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT, CENTRE_Z]} material={mats.ceiling}>
        <planeGeometry args={[ROOM_HALF_WIDTH * 2, LENGTH]} />
      </mesh>
      {beams.map((z) => (
        <mesh key={z} position={[0, ROOM_HEIGHT - 0.17, z]} material={mats.beam}>
          <boxGeometry args={[ROOM_HALF_WIDTH * 2, 0.34, 0.26]} />
        </mesh>
      ))}

      {windows.map((item) => (
        <Window key={item.id} x={item.x} z={item.z} walnut={materials.walnut} shaft={mats.shaft} />
      ))}

      {/* the hall's skylight */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT - 0.01, (AISLE_FAR_Z + HALL_FAR_Z) / 2 - 2]}>
        <planeGeometry args={[2.4, AISLE_FAR_Z - HALL_FAR_Z]} />
        <meshBasicMaterial color={GLASS} toneMapped={false} />
      </mesh>

      {/* back wall and its tall window */}
      <mesh position={[0, ROOM_HEIGHT / 2, BACK_WALL_Z]} material={mats.endWall}>
        <planeGeometry args={[ROOM_HALF_WIDTH * 2, ROOM_HEIGHT]} />
      </mesh>
      <mesh position={[0, 3.1, BACK_WALL_Z + 0.02]}>
        <planeGeometry args={[2.8, 4.2]} />
        <meshBasicMaterial color={GLASS} toneMapped={false} />
      </mesh>
      {[-1.45, 1.45].map((offset) => (
        <mesh key={offset} position={[offset, 3.1, BACK_WALL_Z + 0.08]} material={materials.walnut}>
          <boxGeometry args={[0.12, 4.4, 0.14]} />
        </mesh>
      ))}

      {/* the entrance: a dark wall with a lit doorway */}
      {[-6.1, 6.1].map((offset) => (
        <mesh key={offset} position={[offset, ROOM_HEIGHT / 2, FACADE_Z]}>
          <planeGeometry args={[10, ROOM_HEIGHT * 3]} />
          <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 3.1 + ROOM_HEIGHT, FACADE_Z]}>
        <planeGeometry args={[2.2, ROOM_HEIGHT * 2]} />
        <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, -3, FACADE_Z]}>
        <planeGeometry args={[2.2, 6]} />
        <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {[-1.12, 1.12].map((offset) => (
        <mesh key={offset} position={[offset, 1.55, FACADE_Z + 0.04]} material={materials.brass}>
          <boxGeometry args={[0.08, 3.1, 0.12]} />
        </mesh>
      ))}
      <mesh position={[0, 3.12, FACADE_Z + 0.04]} material={materials.brass}>
        <boxGeometry args={[2.32, 0.08, 0.12]} />
      </mesh>

      {/* the librarian's desk */}
      <group position={[0, 0, DESK_Z]}>
        <mesh position={[0, 0.42, 0]} material={materials.walnut} castShadow={shadows} receiveShadow>
          <boxGeometry args={[2.6, 0.84, 1.1]} />
        </mesh>
        <mesh position={[0, 0.865, 0]} material={materials.walnut} castShadow={shadows} receiveShadow>
          <boxGeometry args={[2.8, 0.05, 1.2]} />
        </mesh>
        <mesh position={[0, 0.893, 0.05]} receiveShadow>
          <boxGeometry args={[1.4, 0.006, 0.7]} />
          <meshStandardMaterial color="#2f4a3a" roughness={0.8} />
        </mesh>
        <mesh position={[0.9, 1.17, -0.25]} material={materials.brass}>
          <cylinderGeometry args={[0.015, 0.015, 0.55]} />
        </mesh>
        <mesh position={[0.9, 0.9, -0.25]} material={materials.brass}>
          <cylinderGeometry args={[0.1, 0.12, 0.03, 32]} />
        </mesh>
        <mesh position={[0.9, 1.46, -0.15]} rotation={[0.25, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.16, 0.16, 32, 1, true]} />
          <meshStandardMaterial color="#2f4a3a" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.9, 1.42, -0.13]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshBasicMaterial color={new THREE.Color("#ffe2b0").multiplyScalar(3)} toneMapped={false} />
        </mesh>
        <pointLight position={[0.9, 1.38, -0.1]} color="#ffd8a0" intensity={2.2} distance={4} decay={2} />
      </group>

      {dust ? <Dust /> : null}
    </group>
  );
}
