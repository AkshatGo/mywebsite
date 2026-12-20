"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import { Bookcase } from "./Bookcase";
import { cssFont } from "./canvasTextures";
import { Effects } from "./Effects";
import { Hall } from "./Hall";
import {
  EYE,
  FACE_YAW,
  PEDESTAL_LEAD,
  START_Z,
  STEP_BACK,
  cameraZAt,
  exhibitLayout,
  shelfLayout,
  stops,
} from "./layout";
import { Lighting } from "./Lighting";
import { Room } from "./Room";
import { useLibraryAssets } from "./useLibraryAssets";

/**
 * The 3D library. Models and materials come from Blender (assets/), lit by a
 * real sky and a low sun; the camera walks the aisle as the page scrolls.
 * Rendering steps down to a lighter quality tier on slow machines.
 */

type Quality = "high" | "low";

/** Renderer settings live outside React's state, so they are set here. */
function applyShadows(gl: THREE.WebGLRenderer, enabled: boolean) {
  gl.shadowMap.enabled = enabled;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.shadowMap.needsUpdate = true;
}

function CameraRig({
  progress,
  focus,
  reduceMotion,
}: {
  progress: RefObject<number>;
  focus: RefObject<number>;
  reduceMotion: boolean;
}) {
  const { camera } = useThree();
  const current = useRef({ x: 0, z: START_Z, yaw: 0 });

  useFrame(() => {
    let value = progress.current ?? 0;
    if (reduceMotion) {
      value = stops.reduce((best, stop) => (Math.abs(stop - value) < Math.abs(best - value) ? stop : best), 0);
    }
    const targetZ = cameraZAt(value);

    let targetYaw = 0;
    let targetX = 0;
    for (const { shelf, z } of shelfLayout) {
      const weight = Math.max(0, 1 - Math.abs(targetZ - z) / 5.5);
      if (weight > 0) {
        const eased = weight * weight * (3 - 2 * weight);
        const side = shelf.side === "left" ? 1 : -1;
        targetYaw = side * FACE_YAW * eased;
        targetX = side * STEP_BACK * eased;
      }
    }
    for (const { side, z } of exhibitLayout) {
      const weight = Math.max(0, 1 - Math.abs(targetZ - (z + PEDESTAL_LEAD)) / 2.6);
      if (weight > 0) targetYaw = -side * 0.42 * weight * weight * (3 - 2 * weight);
    }

    // Entering a shelf: step up close and face it squarely.
    const focused = shelfLayout[focus.current ?? -1];
    if (focused) {
      const side = focused.shelf.side === "left" ? 1 : -1;
      targetX = side * 0.2;
      targetYaw = side * (Math.PI / 2);
    }
    const z = focused ? focused.z : targetZ;

    const ease = reduceMotion ? 1 : 0.1;
    current.current.z += (z - current.current.z) * ease;
    current.current.yaw += (targetYaw - current.current.yaw) * ease;
    current.current.x += (targetX - current.current.x) * ease;

    camera.position.set(current.current.x, EYE, current.current.z);
    camera.rotation.set(-0.03, current.current.yaw, 0, "YXZ");
  });

  return null;
}

/** Reports readiness once the loaded scene has drawn, then watches frame times. */
function Monitor({ onReady, onSlow }: { onReady: () => void; onSlow: () => void }) {
  const frames = useRef({ count: 0, total: 0, ready: false, decided: false });
  useFrame((_, delta) => {
    const state = frames.current;
    if (!state.ready) {
      state.ready = true;
      onReady();
      return;
    }
    if (state.decided) return;
    state.count += 1;
    // skip the first frames, which include shader compilation
    if (state.count > 20) state.total += delta;
    if (state.count === 110) {
      state.decided = true;
      if (state.total / 90 > 1 / 32) onSlow();
    }
  });
  return null;
}

function Library({
  progress,
  focus,
  reduceMotion,
  quality,
  fonts,
  onReady,
  onSlow,
}: {
  progress: RefObject<number>;
  focus: RefObject<number>;
  reduceMotion: boolean;
  quality: Quality;
  fonts: { serif: string; mono: string };
  onReady: () => void;
  onSlow: () => void;
}) {
  const assets = useLibraryAssets();
  const { gl, setDpr } = useThree();
  const high = quality === "high";

  useEffect(() => {
    applyShadows(gl, high);
    if (!high) setDpr(1);
  }, [gl, high, setDpr]);

  return (
    <>
      <Lighting shadows={high} mapSize={2048} />
      <Room assets={assets} shadows={high} dust={high} />
      {shelfLayout.map(({ shelf, index, x, z, rotation }) => (
        <group key={shelf.id} position={[x, 0, z]} rotation={[0, rotation, 0]}>
          <Bookcase shelf={shelf} index={index} assets={assets} fonts={fonts} shadows={high} />
        </group>
      ))}
      <Hall assets={assets} fonts={fonts} shadows={high} />
      <CameraRig progress={progress} focus={focus} reduceMotion={reduceMotion} />
      <Monitor onReady={onReady} onSlow={onSlow} />
    </>
  );
}

export interface LibrarySceneProps {
  progress: RefObject<number>;
  /** Index of the shelf the visitor has entered, or -1. */
  focus: RefObject<number>;
  reduceMotion: boolean;
  onReady: () => void;
}

export default function LibraryScene({ progress, focus, reduceMotion, onReady }: LibrarySceneProps) {
  const [fonts, setFonts] = useState<{ serif: string; mono: string } | null>(null);
  const [quality, setQuality] = useState<Quality>("high");
  // ?quality=high keeps full quality on any machine (for checking the look);
  // ?quality=low forces the light tier.
  const [forced] = useState<Quality | null>(() => {
    const value = new URLSearchParams(window.location.search).get("quality");
    return value === "high" || value === "low" ? value : null;
  });

  useEffect(() => {
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      setFonts({
        serif: cssFont("--font-instrument", "Georgia, serif"),
        mono: cssFont("--font-jetbrains", "monospace"),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!fonts) return null;

  return (
    <Canvas
      flat
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 52, near: 0.05, far: 95, position: [0, EYE, START_Z] }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      aria-hidden="true"
    >
      <color attach="background" args={["#111110"]} />
      <fog attach="fog" args={["#e9dfca", 22, 70]} />
      <Suspense fallback={null}>
        <Library
          progress={progress}
          focus={focus}
          reduceMotion={reduceMotion}
          quality={forced ?? quality}
          fonts={fonts}
          onReady={onReady}
          onSlow={() => setQuality("low")}
        />
        <Effects quality={forced ?? quality} />
      </Suspense>
    </Canvas>
  );
}
