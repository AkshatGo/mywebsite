"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

import { AISLE_FAR_Z, HALL_FAR_Z, ROOM_HALF_WIDTH, ROOM_HEIGHT } from "./layout";
import { windows } from "./Room";

/**
 * Daylight: a real sky (Poly Haven "Quarry 01", CC0) lights and reflects in
 * every surface; a low sun casts soft shadows around the visitor; each window
 * and the hall's skylight pours soft area light into the room.
 */

RectAreaLightUniformsLib.init();

/** Scene-level lighting lives outside React's state, so it is set here. */
function applySky(scene: THREE.Scene, sky: THREE.Texture | null) {
  if (sky) sky.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = sky;
  scene.environmentIntensity = 0.42;
  scene.environmentRotation.set(0, Math.PI * 0.6, 0);
}

const SUN_OFFSET = new THREE.Vector3(-5.5, 9, 4);
const DAYLIGHT = "#fff1d6";

function Sun({ shadows, mapSize }: { shadows: boolean; mapSize: number }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();

  useLayoutEffect(() => {
    const sun = light.current;
    if (!sun) return;
    scene.add(sun.target);
    const camera = sun.shadow.camera;
    camera.left = -9;
    camera.right = 9;
    camera.top = 9;
    camera.bottom = -9;
    camera.near = 1;
    camera.far = 32;
    camera.updateProjectionMatrix();
    return () => {
      scene.remove(sun.target);
    };
  }, [scene]);

  // The sun's shadow follows the visitor, in steps so shadows don't shimmer.
  useFrame(({ camera }) => {
    const sun = light.current;
    if (!sun) return;
    const z = Math.round(camera.position.z / 2) * 2;
    sun.position.set(SUN_OFFSET.x, SUN_OFFSET.y, z + SUN_OFFSET.z);
    sun.target.position.set(0, 0, z - 3);
    sun.target.updateMatrixWorld();
  });

  return (
    <directionalLight
      ref={light}
      color="#ffe7c2"
      intensity={2.4}
      castShadow={shadows}
      shadow-mapSize-width={mapSize}
      shadow-mapSize-height={mapSize}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
      shadow-radius={4}
    />
  );
}

/** An area light that faces a point, so its direction can't be got wrong. */
function AreaLight({
  position,
  target,
  width,
  height,
  intensity,
}: {
  position: [number, number, number];
  target: [number, number, number];
  width: number;
  height: number;
  intensity: number;
}) {
  const light = useRef<THREE.RectAreaLight>(null);
  useLayoutEffect(() => {
    light.current?.lookAt(...target);
  }, [target]);
  return <rectAreaLight ref={light} position={position} width={width} height={height} intensity={intensity} color={DAYLIGHT} />;
}

export function Lighting({ shadows, mapSize }: { shadows: boolean; mapSize: number }) {
  const { scene } = useThree();
  const sky = useLoader(HDRLoader, "/library/env/quarry_01_1k.hdr");

  useLayoutEffect(() => {
    applySky(scene, sky);
    return () => applySky(scene, null);
  }, [scene, sky]);

  return (
    <>
      <hemisphereLight args={["#fff4e2", "#6b4a2e", 0.35]} />
      <Sun shadows={shadows} mapSize={mapSize} />
      {windows.map((item) => (
        <AreaLight
          key={item.id}
          position={[item.x - Math.sign(item.x) * 0.05, 3.05, item.z]}
          target={[0, 1.2, item.z]}
          width={2.3}
          height={3.7}
          intensity={5}
        />
      ))}
      {/* the skylight shines straight down (a light faces its -Z; turned to face -Y) */}
      <rectAreaLight
        position={[0, ROOM_HEIGHT - 0.05, (AISLE_FAR_Z + HALL_FAR_Z) / 2 - 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={2.4}
        height={AISLE_FAR_Z - HALL_FAR_Z}
        intensity={7}
        color={DAYLIGHT}
      />
      <AreaLight position={[0, 3.1, -80.9]} target={[0, 2, -70]} width={2.8} height={4.2} intensity={4} />
      <pointLight position={[0, 3, 3]} intensity={6} distance={ROOM_HALF_WIDTH * 4} color={DAYLIGHT} decay={2} />
    </>
  );
}
