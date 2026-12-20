"use client";

import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Loads the library's models and texture maps (made with assets/ scripts in
 * Blender) and builds the shared materials. Suspends until everything is in.
 */

const BASE = "/library";

function prepare(maps: THREE.Texture[], repeat: number) {
  maps.forEach((map, index) => {
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeat, repeat);
    map.anisotropy = 8;
    map.colorSpace = index === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  });
}

function geometryOf(scene: THREE.Object3D, name: string): THREE.BufferGeometry {
  let found: THREE.BufferGeometry | null = null;
  scene.traverse((node) => {
    if (!found && node instanceof THREE.Mesh && node.name.startsWith(name)) {
      found = node.geometry as THREE.BufferGeometry;
    }
  });
  if (!found) throw new Error(`Library model is missing "${name}"`);
  return found;
}

const TEXTURE_NAMES = [
  "walnut_albedo", "walnut_normal", "walnut_rough",
  "oak_floor_albedo", "oak_floor_normal", "oak_floor_rough",
  "leather_albedo", "leather_normal", "leather_rough",
  "plaster_albedo", "plaster_normal", "plaster_rough",
  "wool_albedo", "wool_normal", "wool_rough",
  "pages_albedo", "pages_normal",
  // pale versions for the reading room; they share the relief maps above
  "oak_pale_albedo", "ash_albedo",
] as const;
const RELIEF_OF: Record<string, string> = { oak_pale: "oak_floor", ash: "walnut" };
const TEXTURE_URLS = TEXTURE_NAMES.map((name) => `${BASE}/textures/${name}.webp`);
const MODEL_URLS = [`${BASE}/models/bookcase.glb`, `${BASE}/models/book.glb`];

export function useLibraryAssets() {
  const [bookcase, book] = useLoader(GLTFLoader, MODEL_URLS);
  const textures = useLoader(THREE.TextureLoader, TEXTURE_URLS);

  return useMemo(() => {
    if (!bookcase || !book) throw new Error("Library models did not load");
    const byName = new Map<string, THREE.Texture>();
    TEXTURE_NAMES.forEach((name, index) => {
      const texture = textures[index];
      if (texture) byName.set(name, texture);
    });

    /** A material with its own copies of a texture set, tiled for a surface of width x height metres. */
    const surface = (
      stem: string,
      width: number,
      height: number,
      metres: number,
      options: THREE.MeshStandardMaterialParameters = {},
    ) => {
      const take = (kind: string) =>
        byName.get(`${kind === "albedo" ? stem : (RELIEF_OF[stem] ?? stem)}_${kind}`)?.clone();
      const albedo = take("albedo");
      const normal = take("normal");
      const rough = take("rough");
      if (!albedo || !normal) throw new Error(`Missing texture set ${stem}`);
      const maps = [albedo, normal, ...(rough ? [rough] : [])];
      prepare(maps, 1);
      for (const texture of maps) texture.repeat.set(width / metres, height / metres);
      return new THREE.MeshStandardMaterial({
        map: albedo,
        normalMap: normal,
        roughnessMap: rough ?? null,
        roughness: 1,
        ...options,
      });
    };

    const materials = {
      // Bookcase UVs are already in world units (see assets/model_library.py).
      walnut: surface("walnut", 1, 1, 1, { normalScale: new THREE.Vector2(0.6, 0.6) }),
      walnutBack: surface("walnut", 1, 1, 1, { color: new THREE.Color("#8a7a6a"), normalScale: new THREE.Vector2(0.4, 0.4) }),
      // Tinted per book through instance colours; the map itself is grey.
      leather: surface("leather", 1, 1, 1, { normalScale: new THREE.Vector2(0.8, 0.8) }),
      pages: surface("pages", 1, 1, 1, { roughness: 0.95 }),
      brass: new THREE.MeshStandardMaterial({ color: "#c9a45c", metalness: 0.92, roughness: 0.32 }),
    };

    return {
      geometry: {
        bookcase: geometryOf(bookcase.scene, "bookcase"),
        back: geometryOf(bookcase.scene, "back"),
        cover: geometryOf(book.scene, "cover"),
        pages: geometryOf(book.scene, "pages"),
      },
      materials,
      surface,
    };
  }, [bookcase, book, textures]);
}

export type LibraryAssets = ReturnType<typeof useLibraryAssets>;
