"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import type { LibraryShelf } from "@/data/library";

import { plateTexture, spineFoil } from "./canvasTextures";
import { BOOK_REF, CASE_DEPTH } from "./layout";
import { placeBooks, type PlacementOptions, type PlacedBook } from "./placement";
import type { LibraryAssets } from "./useLibraryAssets";

/**
 * One bookcase: the Blender-modelled carcass, a brass name plate, and its
 * books. Covers, page blocks and the plain foil bands are each one instanced
 * draw; titled books get their own foil with the title in it.
 */

/** A curved strip that sits on the round spine and carries the foil. */
function spineFoilGeometry(): THREE.BufferGeometry {
  const radius = BOOK_REF.thickness / 2 + 0.0007;
  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    BOOK_REF.height * 0.94,
    20,
    1,
    true,
    -0.46 * Math.PI,
    0.92 * Math.PI,
  );
  geometry.translate(0, 0, BOOK_REF.depth / 2 - BOOK_REF.thickness / 2);
  return geometry;
}

const matrix = new THREE.Matrix4();
const position = new THREE.Vector3();
const rotation = new THREE.Quaternion();
const euler = new THREE.Euler();
const scale = new THREE.Vector3();

function bookMatrix(book: PlacedBook, target: THREE.Matrix4) {
  position.set(book.x, book.y, book.z);
  euler.set(0, 0, book.lying ? Math.PI / 2 : book.tilt);
  rotation.setFromEuler(euler);
  scale.set(
    book.thickness / BOOK_REF.thickness,
    book.height / BOOK_REF.height,
    book.depth / BOOK_REF.depth,
  );
  return target.compose(position, rotation, scale);
}

function foilTexture(texture: THREE.Texture) {
  return texture;
}

export function Bookcase({
  shelf,
  index,
  assets,
  fonts,
  shadows,
  placement,
  plate: showPlate = true,
}: {
  shelf: LibraryShelf;
  index: number;
  assets: LibraryAssets;
  fonts: { serif: string; mono: string };
  shadows: boolean;
  placement?: PlacementOptions;
  plate?: boolean;
}) {
  const books = useMemo(() => placeBooks(shelf, index, placement), [shelf, index, placement]);
  const covers = useRef<THREE.InstancedMesh>(null);
  const pages = useRef<THREE.InstancedMesh>(null);
  const bands = useRef<THREE.InstancedMesh>(null);

  const foilGeometry = useMemo(() => spineFoilGeometry(), []);
  const plainFoil = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a45c",
        metalness: 0.95,
        roughness: 0.3,
        alphaMap: foilTexture(spineFoil(null, null, fonts.serif, fonts.mono)),
        alphaTest: 0.5,
      }),
    [fonts],
  );
  const titled = useMemo(
    () =>
      books
        .filter((book) => book.book)
        .map((book) => ({
          book,
          matrix: bookMatrix(book, new THREE.Matrix4()),
          material: new THREE.MeshStandardMaterial({
            color: "#d4ae62",
            metalness: 0.95,
            roughness: 0.26,
            alphaMap: foilTexture(spineFoil(book.book?.title ?? null, book.book?.note ?? null, fonts.serif, fonts.mono)),
            alphaTest: 0.5,
          }),
        })),
    [books, fonts],
  );
  const plate = useMemo(
    () => new THREE.MeshStandardMaterial({ map: plateTexture(shelf.name, fonts.serif), metalness: 0.85, roughness: 0.35 }),
    [shelf.name, fonts],
  );
  const plain = useMemo(() => books.filter((book) => !book.book && !book.lying), [books]);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    books.forEach((book, i) => {
      bookMatrix(book, matrix);
      covers.current?.setMatrixAt(i, matrix);
      pages.current?.setMatrixAt(i, matrix);
      color.set(book.color);
      covers.current?.setColorAt(i, color);
    });
    plain.forEach((book, i) => bands.current?.setMatrixAt(i, bookMatrix(book, matrix)));
    for (const mesh of [covers.current, pages.current, bands.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [books, plain]);

  useLayoutEffect(
    () => () => {
      foilGeometry.dispose();
      plainFoil.alphaMap?.dispose();
      plainFoil.dispose();
      plate.map?.dispose();
      plate.dispose();
      for (const item of titled) {
        item.material.alphaMap?.dispose();
        item.material.dispose();
      }
    },
    [foilGeometry, plainFoil, plate, titled],
  );

  const { geometry, materials } = assets;

  return (
    <group>
      <mesh geometry={geometry.bookcase} material={materials.walnut} castShadow={shadows} receiveShadow />
      <mesh geometry={geometry.back} material={materials.walnutBack} receiveShadow />
      {showPlate && (
        <mesh position={[0, 4.2, CASE_DEPTH / 2 + 0.006]} material={plate}>
          <boxGeometry args={[1.25, 0.2, 0.012]} />
        </mesh>
      )}
      <instancedMesh
        ref={covers}
        args={[geometry.cover, materials.leather, books.length]}
        castShadow={shadows}
        receiveShadow
      />
      <instancedMesh ref={pages} args={[geometry.pages, materials.pages, books.length]} receiveShadow />
      <instancedMesh ref={bands} args={[foilGeometry, plainFoil, plain.length]} />
      {titled.map((item) => (
        <mesh
          key={item.book.key}
          geometry={foilGeometry}
          material={item.material}
          matrix={item.matrix}
          matrixAutoUpdate={false}
        />
      ))}
    </group>
  );
}
