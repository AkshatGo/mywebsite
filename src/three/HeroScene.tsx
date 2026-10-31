"use client";

/*
 * `react-hooks/immutability` is disabled for this module on purpose: the R3F
 * camera is an imperative Three.js object and mutating it inside useFrame is
 * the documented way to animate it. No React state is mutated here.
 */
/* eslint-disable react-hooks/immutability */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import { buildNetwork } from "./network";

const INK = "#e9e5da";

type PointerRef = RefObject<{ x: number; y: number }>;

function useWebGLSupport() {
  const [supported] = useState(() => {
    if (typeof document === "undefined") return false;
    try {
      const canvas = document.createElement("canvas");
      return Boolean(
        canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
      );
    } catch {
      return false;
    }
  });

  return supported;
}

interface SceneProps {
  pointer: PointerRef;
  animate: boolean;
}

function Scene({ pointer, animate }: SceneProps) {
  const networkRef = useRef<THREE.Group>(null);
  const wireRef = useRef<THREE.Group>(null);
  const { viewport, camera } = useThree();

  const isWide = viewport.width > 8;
  const count = isWide ? 96 : 52;
  const geometry = useMemo(() => buildNetwork(count, 3.05), [count]);

  const shift = Math.min(viewport.width * 0.2, 2.6);
  const scale = isWide ? 1 : 0.72;

  useFrame((_, delta) => {
    if (!animate) return;

    const dt = Math.min(delta, 0.05);
    const p = pointer.current;

    if (networkRef.current) {
      networkRef.current.rotation.y += dt * 0.05;
      networkRef.current.rotation.x = THREE.MathUtils.damp(
        networkRef.current.rotation.x,
        p.y * 0.16 + 0.05,
        1.5,
        dt,
      );
    }

    if (wireRef.current) {
      wireRef.current.rotation.y -= dt * 0.028;
      wireRef.current.rotation.z += dt * 0.008;
    }

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      p.x * 0.5,
      2.2,
      dt,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      -p.y * 0.32,
      2.2,
      dt,
    );
    camera.lookAt(0, 0, 0);
  });

  return (
    <group position={[shift, 0.45, 0]} scale={scale}>
      <group ref={wireRef}>
        <mesh>
          <icosahedronGeometry args={[2.35, 1]} />
          <meshBasicMaterial
            color={INK}
            wireframe
            transparent
            opacity={0.06}
            depthWrite={false}
          />
        </mesh>
      </group>

      <group scale={0.66}>
        <group ref={networkRef}>
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[geometry.positions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              color={INK}
              size={0.034}
              sizeAttenuation
              transparent
              opacity={0.7}
              depthWrite={false}
            />
          </points>

          <lineSegments>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[geometry.lines, 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial
              color={INK}
              transparent
              opacity={0.1}
              depthWrite={false}
            />
          </lineSegments>
        </group>

        <mesh rotation={[0.4, 0.8, 0.2]}>
          <octahedronGeometry args={[1.15, 0]} />
          <meshBasicMaterial
            color={INK}
            wireframe
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Hairline rings echo the printed-diagram language of the rest of the site. */}
      {[
        { radius: 3.0, opacity: 0.24 },
        { radius: 3.95, opacity: 0.15 },
        { radius: 4.85, opacity: 0.08 },
      ].map((ring) => (
        <mesh key={ring.radius}>
          <torusGeometry args={[ring.radius, 0.004, 3, 240]} />
          <meshBasicMaterial
            color={INK}
            transparent
            opacity={ring.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

interface HeroSceneProps {
  onReady: () => void;
}

/**
 * Canvas host. Everything expensive is contained here: the module is only
 * imported client-side, the render loop stops off-screen, and the device
 * pixel ratio is capped.
 */
export default function HeroScene({ onReady }: HeroSceneProps) {
  const supported = useWebGLSupport();
  const reduceMotion = useReducedMotion() ?? false;
  const pointer = useRef({ x: 0, y: 0 });
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setVisible(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) setVisible(false);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  if (!supported) return null;

  return (
    <div ref={wrapper} aria-hidden="true" className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 45, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={reduceMotion ? "demand" : visible ? "always" : "never"}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          requestAnimationFrame(() => onReady());
        }}
      >
        <Scene pointer={pointer} animate={!reduceMotion} />
      </Canvas>
    </div>
  );
}
