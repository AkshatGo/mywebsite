"use client";

import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

import { timeline } from "@/data/timeline";
import type { LibraryAssets } from "../library/useLibraryAssets";
import { ROOM } from "./layout";

/**
 * The right-hand wall: a linen board with the field log pinned to it as
 * index cards, newest first, above a low oak plan chest.
 */

const BOARD = { width: 3.1, height: 1.45, y: 1.75, z: -1.1 };

function cardTexture(title: string, year: string, fonts: { serif: string; mono: string }): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#fbfbf7";
    context.fillRect(0, 0, 512, 320);
    context.strokeStyle = "rgba(179, 48, 42, 0.5)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, 74);
    context.lineTo(512, 74);
    context.stroke();
    context.strokeStyle = "rgba(60, 100, 170, 0.25)";
    for (let y = 120; y < 320; y += 40) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(512, y);
      context.stroke();
    }
    context.fillStyle = "#47526a";
    context.font = `30px ${fonts.mono}`;
    context.fillText(year, 28, 52);
    context.fillStyle = "#1d2942";
    context.font = `600 46px ${fonts.serif}`;
    const words = title.split(" ");
    let line = "";
    let y = 150;
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (context.measureText(next).width > 456 && line) {
        context.fillText(line, 28, y);
        y += 54;
        line = word;
      } else line = next;
    }
    context.fillText(line, 28, y);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function Pinboard({
  assets,
  fonts,
  shadows,
}: {
  assets: LibraryAssets;
  fonts: { serif: string; mono: string };
  shadows: boolean;
}) {
  // a cork board in an oak frame over an oak plan chest
  const linen = useMemo(
    () => assets.surface("plaster", BOARD.width, BOARD.height, 0.35, { color: new THREE.Color("#c99a68") }),
    [assets],
  );
  const oak = useMemo(() => assets.surface("oak_panel", 1, 1, 1), [assets]);
  const cards = useMemo(
    () =>
      timeline.slice(0, 6).map((entry, index) => ({
        id: entry.id,
        texture: cardTexture(entry.title.split(" — ")[0] ?? entry.title, entry.year ?? "", fonts),
        x: -1.1 + (index % 3) * 1.1 + (index % 2 ? 0.06 : -0.04),
        y: index < 3 ? 0.32 : -0.34,
        tilt: ((index * 37) % 7) / 100 - 0.03,
      })),
    [fonts],
  );
  useLayoutEffect(() => () => cards.forEach((card) => card.texture.dispose()), [cards]);

  return (
    <group position={[ROOM.halfWidth, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
      {/* board in a thin oak frame */}
      <group position={[BOARD.z, BOARD.y, 0.02]}>
        <mesh material={oak} castShadow={shadows} receiveShadow>
          <boxGeometry args={[BOARD.width + 0.08, BOARD.height + 0.08, 0.03]} />
        </mesh>
        <mesh position={[0, 0, 0.0155]} material={linen} receiveShadow>
          <planeGeometry args={[BOARD.width, BOARD.height]} />
        </mesh>
        {cards.map((card) => (
          <group key={card.id} position={[card.x, card.y, 0.02]} rotation={[0, 0, card.tilt]}>
            <mesh castShadow={shadows} receiveShadow>
              <planeGeometry args={[0.62, 0.39]} />
              <meshStandardMaterial map={card.texture} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.16, 0.01]}>
              <sphereGeometry args={[0.012, 12, 8]} />
              <meshStandardMaterial color="#b3302a" roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
      {/* plan chest */}
      <group position={[BOARD.z, 0, 0.32]}>
        <mesh position={[0, 0.42, 0]} material={oak} castShadow={shadows} receiveShadow>
          <boxGeometry args={[2.6, 0.84, 0.62]} />
        </mesh>
        {[0.18, 0.42, 0.66].map((y) => (
          <mesh key={y} position={[0, y, 0.315]}>
            <boxGeometry args={[0.22, 0.02, 0.014]} />
            <meshStandardMaterial color="#c2a15a" metalness={0.9} roughness={0.3} />
          </mesh>
        ))}
        {/* a small potted plant on top */}
        <mesh position={[0.95, 0.94, 0]} castShadow={shadows}>
          <cylinderGeometry args={[0.09, 0.07, 0.2, 24]} />
          <meshStandardMaterial color="#d7cbb8" roughness={0.8} />
        </mesh>
        {Array.from({ length: 9 }, (_, index) => {
          const angle = (index / 9) * Math.PI * 2;
          return (
            <mesh
              key={index}
              position={[0.95 + Math.cos(angle) * 0.06, 1.12 + (index % 3) * 0.05, Math.sin(angle) * 0.06]}
              rotation={[Math.sin(angle) * 0.7, angle, Math.cos(angle) * 0.7]}
              castShadow={shadows}
            >
              <sphereGeometry args={[0.07, 10, 6]} />
              <meshStandardMaterial color={index % 2 ? "#5f7f58" : "#6f8f62"} roughness={0.7} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
