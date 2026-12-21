"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

import { shelves } from "@/data/library";
import { Bookcase } from "../library/Bookcase";
import { cssFont } from "../library/canvasTextures";
import { Effects } from "../library/Effects";
import { useLibraryAssets } from "../library/useLibraryAssets";
import { Desk } from "./Desk";
import { CAMERA_END, CAMERA_START, DESK, ROOM, WINDOWS, smooth } from "./layout";
import { Pinboard } from "./Pinboard";
import { RoomShell } from "./RoomShell";

/**
 * The reading room: one sunlit room with the desk under the windows. Scrolling
 * the opening screen brings the camera from the door down onto the desk,
 * where the case files are.
 */

RectAreaLightUniformsLib.init();

type Quality = "high" | "low";
type Fonts = { serif: string; mono: string };

const SKY = "/library/env/quarry_01_1k.hdr";
const SUNLIGHT = "#ffe7c4";
const SHELVES = { fill: 0.85, palette: "leather" } as const;

function applyRenderer(gl: THREE.WebGLRenderer, shadows: boolean) {
  gl.shadowMap.enabled = shadows;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.shadowMap.needsUpdate = true;
  gl.toneMappingExposure = 1;
}

function applySky(scene: THREE.Scene, sky: THREE.Texture | null) {
  if (sky) sky.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = sky;
  scene.environmentIntensity = 0.8;
  scene.environmentRotation.set(0, Math.PI * 0.2, 0);
}

function Daylight({ shadows }: { shadows: boolean }) {
  const { scene } = useThree();
  const sky = useLoader(HDRLoader, SKY);
  const sun = useRef<THREE.DirectionalLight>(null);

  useLayoutEffect(() => {
    applySky(scene, sky);
    const light = sun.current;
    if (light) {
      scene.add(light.target);
      light.target.position.set(0.4, 0, -1.2);
      light.target.updateMatrixWorld();
      const camera = light.shadow.camera;
      camera.left = -6;
      camera.right = 6;
      camera.top = 6;
      camera.bottom = -6;
      camera.near = 1;
      camera.far = 30;
      camera.updateProjectionMatrix();
    }
    return () => {
      applySky(scene, null);
      if (light) scene.remove(light.target);
    };
  }, [scene, sky]);

  return (
    <>
      <hemisphereLight args={["#fbf4ea", "#8a6440", 0.6]} />
      {/* morning sun through the far windows */}
      <directionalLight
        ref={sun}
        position={[-2.6, 6.2, -12]}
        color={SUNLIGHT}
        intensity={3.1}
        castShadow={shadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
      />
      {/* soft sky light from each window (an area light shines along its -Z) */}
      {WINDOWS.map((window) => (
        <rectAreaLight
          key={window.x}
          position={[window.x, window.bottom + window.height / 2, ROOM.back + 0.05]}
          width={window.width}
          height={window.height}
          intensity={14}
          color="#f3f7ff"
          rotation={[0, Math.PI, 0]}
        />
      ))}
      <pointLight position={[0.5, 3.6, 1.5]} intensity={7} distance={14} decay={2} color="#ffe9cc" />
      {/* the desk lamp, switched on */}
      <pointLight position={[0.72, DESK.height + 0.38, DESK.z - 0.3]} intensity={0.9} distance={3} decay={2} color="#ffc98a" />
      {/* light bouncing back off the floor and the near wall lifts the window wall */}
      <directionalLight position={[1, 3, 6]} intensity={1.3} color="#fff8ee" />
    </>
  );
}

const start = {
  position: new THREE.Vector3(...CAMERA_START.position),
  target: new THREE.Vector3(...CAMERA_START.target),
};
const end = {
  position: new THREE.Vector3(...CAMERA_END.position),
  target: new THREE.Vector3(...CAMERA_END.target),
};

function CameraRig({ progress, reduceMotion }: { progress: RefObject<number>; reduceMotion: boolean }) {
  const { camera } = useThree();
  const position = useRef(start.position.clone());
  const target = useRef(start.target.clone());
  const goalPosition = useRef(new THREE.Vector3());
  const goalTarget = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    let t = smooth(progress.current ?? 0);
    if (reduceMotion) t = t > 0.5 ? 1 : 0;
    goalPosition.current.lerpVectors(start.position, end.position, t);
    goalTarget.current.lerpVectors(start.target, end.target, t);
    // ease towards the goal so scroll steps don't jolt the camera
    const k = reduceMotion ? 1 : 1 - Math.exp(-delta * 6);
    position.current.lerp(goalPosition.current, k);
    target.current.lerp(goalTarget.current, k);
    camera.position.copy(position.current);
    camera.lookAt(target.current);
  });
  return null;
}

function Monitor({ onReady, onSlow }: { onReady: () => void; onSlow: () => void }) {
  const state = useRef({ ready: false, count: 0, total: 0, decided: false });
  useFrame((_, delta) => {
    const current = state.current;
    if (!current.ready) {
      current.ready = true;
      onReady();
      return;
    }
    if (current.decided) return;
    current.count += 1;
    if (current.count > 20) current.total += delta;
    if (current.count === 110) {
      current.decided = true;
      if (current.total / 90 > 1 / 30) onSlow();
    }
  });
  return null;
}

function Room({
  progress,
  reduceMotion,
  quality,
  fonts,
  onReady,
  onSlow,
}: {
  progress: RefObject<number>;
  reduceMotion: boolean;
  quality: Quality;
  fonts: Fonts;
  onReady: () => void;
  onSlow: () => void;
}) {
  const assets = useLibraryAssets();
  const { gl, setDpr } = useThree();
  const high = quality === "high";
  const shelf = shelves[2] ?? shelves[0];

  useEffect(() => {
    applyRenderer(gl, high);
    if (!high) setDpr(1);
  }, [gl, high, setDpr]);

  return (
    <>
      <Daylight shadows={high} />
      <RoomShell assets={assets} shadows={high} />
      {shelf && (
        <group position={[-ROOM.halfWidth + 0.27, 0, -0.9]} rotation={[0, Math.PI / 2, 0]} scale={0.86}>
          <Bookcase shelf={shelf} index={2} assets={assets} fonts={fonts} shadows={high} placement={SHELVES} plate={false} />
        </group>
      )}
      <Desk assets={assets} fonts={fonts} shadows={high} />
      <Pinboard assets={assets} fonts={fonts} shadows={high} />
      <CameraRig progress={progress} reduceMotion={reduceMotion} />
      <Monitor onReady={onReady} onSlow={onSlow} />
    </>
  );
}

export interface ReadingRoomSceneProps {
  /** 0 at the door, 1 above the desk. */
  progress: RefObject<number>;
  reduceMotion: boolean;
  onReady: () => void;
}

export default function ReadingRoomScene({ progress, reduceMotion, onReady }: ReadingRoomSceneProps) {
  const [fonts, setFonts] = useState<Fonts | null>(null);
  const [quality, setQuality] = useState<Quality>("high");
  // ?quality=high or ?quality=low forces a tier (for checking the look).
  const [forced] = useState<Quality | null>(() => {
    const value = new URLSearchParams(window.location.search).get("quality");
    return value === "high" || value === "low" ? value : null;
  });

  useEffect(() => {
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      setFonts({
        serif: cssFont("--font-newsreader", "Georgia, serif"),
        mono: cssFont("--font-courier", "Courier New, monospace"),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!fonts) return null;
  const tier = forced ?? quality;

  return (
    <Canvas
      flat
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 46, near: 0.03, far: 40, position: [...CAMERA_START.position] }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      aria-hidden="true"
    >
      <color attach="background" args={["#f2eadc"]} />
      <Suspense fallback={null}>
        <Room
          progress={progress}
          reduceMotion={reduceMotion}
          quality={tier}
          fonts={fonts}
          onReady={onReady}
          onSlow={() => setQuality("low")}
        />
        <Effects quality={tier} vignette={0.18} bright />
      </Suspense>
    </Canvas>
  );
}

