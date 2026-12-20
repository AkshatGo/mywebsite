"use client";

import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import type { Exhibit } from "@/data/exhibits";

import { coverFoil } from "./canvasTextures";
import { BOOK_REF, exhibitLayout } from "./layout";
import type { LibraryAssets } from "./useLibraryAssets";

/**
 * The exhibition hall: each core skill as a large bound book standing on a
 * stone plinth under the skylight, its name stamped in gold on the cover.
 */

const BOOK = { thickness: 0.075, height: 0.66, depth: 0.48 };

function Pedestal({
  exhibit,
  z,
  side,
  assets,
  stone,
  plinth,
  fonts,
  shadows,
}: {
  exhibit: Exhibit;
  z: number;
  side: number;
  assets: LibraryAssets;
  stone: THREE.Material;
  plinth: THREE.BufferGeometry;
  fonts: { serif: string; mono: string };
  shadows: boolean;
}) {
  const { leather, foil } = useMemo(() => {
    const base = assets.materials.leather.clone();
    base.color = new THREE.Color(exhibit.color).multiplyScalar(1.25);
    const texture = coverFoil(exhibit, fonts.serif, fonts.mono);
    return {
      leather: base,
      foil: new THREE.MeshStandardMaterial({
        color: "#d4ae62",
        metalness: 0.95,
        roughness: 0.26,
        alphaMap: texture,
        alphaTest: 0.5,
      }),
    };
  }, [assets, exhibit, fonts]);

  useLayoutEffect(
    () => () => {
      leather.dispose();
      foil.alphaMap?.dispose();
      foil.dispose();
    },
    [leather, foil],
  );

  // The cover (+x of the book) turns toward the aisle and toward the visitor.
  const turn = side < 0 ? -0.5 : Math.PI + 0.5;
  const s = [BOOK.thickness / BOOK_REF.thickness, BOOK.height / BOOK_REF.height, BOOK.depth / BOOK_REF.depth] as const;

  return (
    <group position={[side * 1.75, 0, z]}>
      <mesh geometry={plinth} material={stone} position={[0, 0.55, 0]} castShadow={shadows} receiveShadow />
      <mesh position={[0, 1.115, 0]} material={assets.materials.brass} castShadow={shadows}>
        <boxGeometry args={[0.8, 0.03, 0.8]} />
      </mesh>
      <group position={[0, 1.13 + BOOK.height / 2, 0]} rotation={[0, turn, 0.07]}>
        <mesh geometry={assets.geometry.cover} material={leather} scale={s} castShadow={shadows} receiveShadow />
        <mesh geometry={assets.geometry.pages} material={assets.materials.pages} scale={s} />
        <mesh position={[BOOK.thickness / 2 + 0.0015, 0, -0.01]} rotation={[0, Math.PI / 2, 0]} material={foil}>
          <planeGeometry args={[BOOK.depth * 0.9, BOOK.height * 0.92]} />
        </mesh>
      </group>
    </group>
  );
}

export function Hall({
  assets,
  fonts,
  shadows,
}: {
  assets: LibraryAssets;
  fonts: { serif: string; mono: string };
  shadows: boolean;
}) {
  const plinth = useMemo(() => new RoundedBoxGeometry(0.72, 1.1, 0.72, 3, 0.03), []);
  const stone = useMemo(
    () => assets.surface("plaster", 0.72, 1.1, 0.5, { color: new THREE.Color("#f4eee2"), roughness: 0.9 }),
    [assets],
  );

  useLayoutEffect(
    () => () => {
      plinth.dispose();
      stone.map?.dispose();
      stone.normalMap?.dispose();
      stone.roughnessMap?.dispose();
      stone.dispose();
    },
    [plinth, stone],
  );

  return (
    <group>
      {exhibitLayout.map(({ exhibit, z, side }) => (
        <Pedestal
          key={exhibit.id}
          exhibit={exhibit}
          z={z}
          side={side}
          assets={assets}
          stone={stone}
          plinth={plinth}
          fonts={fonts}
          shadows={shadows}
        />
      ))}
    </group>
  );
}
