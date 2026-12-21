"use client";

import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

import { featuredProjects } from "@/data/projects";
import type { LibraryAssets } from "../library/useLibraryAssets";
import { DESK } from "./layout";

/**
 * The desk under the windows: an open case file with its typed report, two
 * closed folders, a brass lamp, a mug and a pencil. What lies on it is the
 * same set of case files the page shows when the camera arrives.
 */

const MANILA = "#e4c789";
const FOLDER = { width: 0.31, depth: 0.235 };

function wrap(context: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The typed first sheet of the open file. */
function reportSheet(fonts: { serif: string; mono: string }): THREE.CanvasTexture {
  const project = featuredProjects[0];
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (context && project) {
    context.fillStyle = "#fbfbf7";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#1d2942";
    context.font = `30px ${fonts.mono}`;
    context.fillText("Case file CF-001", 64, 92);
    context.font = `600 76px ${fonts.serif}`;
    context.fillText(project.title, 64, 190);
    context.font = `26px ${fonts.mono}`;
    context.fillStyle = "#47526a";
    context.fillText(`Filed ${project.year ?? "undated"}`, 64, 246);
    if (project.tests) context.fillText(`${project.tests} tests on record`, 64, 286);
    context.fillRect(64, 318, canvas.width - 128, 2);
    context.fillStyle = "#1d2942";
    context.font = `30px ${fonts.serif}`;
    let y = 372;
    for (const line of wrap(context, project.summary, canvas.width - 128).slice(0, 9)) {
      context.fillText(line, 64, y);
      y += 44;
    }
    // the rubber stamp
    context.save();
    context.translate(530, 880);
    context.rotate(-0.16);
    context.strokeStyle = "rgba(179, 48, 42, 0.85)";
    context.fillStyle = "rgba(179, 48, 42, 0.85)";
    context.lineWidth = 6;
    context.strokeRect(-150, -46, 300, 92);
    context.font = `700 40px ${fonts.mono}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("Unresolved", 0, 2);
    context.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A folder tab label typed on a strip of paper. */
function tabLabel(text: string, fonts: { mono: string }): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#fbfbf7";
    context.fillRect(0, 0, 512, 96);
    context.fillStyle = "#1d2942";
    context.font = `40px ${fonts.mono}`;
    context.textBaseline = "middle";
    context.fillText(text, 24, 50);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function ClosedFolder({
  position,
  rotation,
  label,
  fonts,
  shadows,
}: {
  position: [number, number, number];
  rotation: number;
  label: string;
  fonts: { mono: string };
  shadows: boolean;
}) {
  const texture = useMemo(() => tabLabel(label, fonts), [label, fonts]);
  useLayoutEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow={shadows} receiveShadow>
        <boxGeometry args={[FOLDER.width, 0.012, FOLDER.depth]} />
        <meshStandardMaterial color={MANILA} roughness={0.85} />
      </mesh>
      {/* the tab */}
      <mesh position={[-0.06, 0, -FOLDER.depth / 2 - 0.012]} castShadow={shadows}>
        <boxGeometry args={[0.12, 0.012, 0.026]} />
        <meshStandardMaterial color={MANILA} roughness={0.85} />
      </mesh>
      <mesh position={[-0.06, 0.0065, -FOLDER.depth / 2 - 0.011]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.105, 0.018]} />
        <meshStandardMaterial map={texture} roughness={0.9} />
      </mesh>
    </group>
  );
}

function OpenFolder({ fonts, shadows }: { fonts: { serif: string; mono: string }; shadows: boolean }) {
  const sheet = useMemo(() => reportSheet(fonts), [fonts]);
  useLayoutEffect(() => () => sheet.dispose(), [sheet]);
  return (
    <group position={[-0.05, DESK.height + 0.004, DESK.z - 0.05]} rotation={[0, 0.06, 0]}>
      {/* both covers lying open */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (FOLDER.width / 2 + 0.002), 0, 0]} castShadow={shadows} receiveShadow>
          <boxGeometry args={[FOLDER.width, 0.003, FOLDER.depth + 0.012]} />
          <meshStandardMaterial color={MANILA} roughness={0.85} />
        </mesh>
      ))}
      {/* the typed report on the right, a photograph clipped on the left */}
      <mesh position={[FOLDER.width / 2, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.21, 0.28 * (FOLDER.depth / 0.3)]} />
        <meshStandardMaterial map={sheet} roughness={0.92} />
      </mesh>
      <mesh position={[-FOLDER.width / 2 + 0.01, 0.004, -0.01]} rotation={[-Math.PI / 2, 0, 0.05]} castShadow={shadows}>
        <planeGeometry args={[0.2, 0.15]} />
        <meshStandardMaterial color="#fbfbf7" roughness={0.6} />
      </mesh>
      <mesh position={[-FOLDER.width / 2 + 0.01, 0.0045, -0.012]} rotation={[-Math.PI / 2, 0, 0.05]}>
        <planeGeometry args={[0.18, 0.11]} />
        <meshStandardMaterial color="#cfd8d6" roughness={0.4} />
      </mesh>
      {/* paper clip */}
      <mesh position={[-FOLDER.width / 2 + 0.07, 0.006, -0.085]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.008, 0.0012, 6, 20]} />
        <meshStandardMaterial color="#b9bcc0" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Lamp({ shadows }: { shadows: boolean }) {
  const brass = { color: "#c2a15a", metalness: 0.9, roughness: 0.3 } as const;
  return (
    <group position={[0.9, DESK.height, DESK.z - 0.3]} rotation={[0, -0.6, 0]}>
      <mesh position={[0, 0.012, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.08, 0.09, 0.024, 32]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, 0.18]} castShadow={shadows}>
        <cylinderGeometry args={[0.008, 0.008, 0.42, 12]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[-0.06, 0.42, 0]} rotation={[0, 0, 1.2]} castShadow={shadows}>
        <cylinderGeometry args={[0.008, 0.008, 0.2, 12]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[-0.15, 0.39, 0]} rotation={[0, 0, 0.5]} castShadow={shadows}>
        <coneGeometry args={[0.075, 0.13, 32, 1, true]} />
        <meshStandardMaterial color="#2f4a3a" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Chair({ shadows }: { shadows: boolean }) {
  const wood = { color: "#6b4126", roughness: 0.45 } as const;
  const legs: [number, number][] = [
    [-0.2, -0.19],
    [0.2, -0.19],
    [-0.2, 0.19],
    [0.2, 0.19],
  ];
  return (
    <group position={[0.15, 0, DESK.z + 0.85]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[0.46, 0.04, 0.44]} />
        <meshStandardMaterial {...wood} />
      </mesh>
      <mesh position={[0, 0.49, 0]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[0.42, 0.03, 0.4]} />
        <meshStandardMaterial color="#5a2a1c" roughness={0.55} />
      </mesh>
      {legs.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.22, z]} castShadow={shadows}>
          <cylinderGeometry args={[0.016, 0.014, 0.44, 10]} />
          <meshStandardMaterial {...wood} />
        </mesh>
      ))}
      {[-0.16, -0.08, 0, 0.08, 0.16].map((x) => (
        <mesh key={x} position={[x, 0.7, 0.2]} castShadow={shadows}>
          <cylinderGeometry args={[0.009, 0.009, 0.46, 8]} />
          <meshStandardMaterial {...wood} />
        </mesh>
      ))}
      <mesh position={[0, 0.94, 0.2]} castShadow={shadows}>
        <boxGeometry args={[0.46, 0.05, 0.04]} />
        <meshStandardMaterial {...wood} />
      </mesh>
    </group>
  );
}

export function Desk({
  assets,
  fonts,
  shadows,
}: {
  assets: LibraryAssets;
  fonts: { serif: string; mono: string };
  shadows: boolean;
}) {
  // a walnut partners' desk with a green leather writing surface
  const top = useMemo(
    () =>
      assets.surface("walnut", DESK.width, DESK.depth, 0.55, { normalScale: new THREE.Vector2(0.4, 0.4), envMapIntensity: 0.6 }),
    [assets],
  );
  const carcass = useMemo(() => assets.surface("walnut", 0.46, 0.71, 0.55, { envMapIntensity: 0.6 }), [assets]);
  const inlay = useMemo(
    () => assets.surface("leather", 1, 1, 0.5, { color: new THREE.Color("#2c4a33"), roughness: 0.9, envMapIntensity: 0.25 }),
    [assets],
  );
  const labels = featuredProjects.slice(1, 3).map((project, index) => `CF-00${index + 2} ${project.title}`);

  return (
    <group>
      <group position={[DESK.x, 0, DESK.z]}>
        <mesh position={[0, DESK.height - 0.025, 0]} material={top} castShadow={shadows} receiveShadow>
          <boxGeometry args={[DESK.width, 0.05, DESK.depth]} />
        </mesh>
        <mesh position={[0, DESK.height + 0.0005, 0.02]} rotation={[-Math.PI / 2, 0, 0]} material={inlay} receiveShadow>
          <planeGeometry args={[DESK.width - 0.24, DESK.depth - 0.22]} />
        </mesh>
        {/* drawer pedestals */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * (DESK.width / 2 - 0.25), (DESK.height - 0.05) / 2, 0]}
            material={carcass}
            castShadow={shadows}
            receiveShadow
          >
            <boxGeometry args={[0.46, DESK.height - 0.05, DESK.depth - 0.06]} />
          </mesh>
        ))}
        {[-1, 1].flatMap((side) =>
          [0.18, 0.4, 0.6].map((y) => (
            <mesh key={`${side}${y}`} position={[side * (DESK.width / 2 - 0.25), y, DESK.depth / 2 - 0.025]}>
              <boxGeometry args={[0.08, 0.014, 0.014]} />
              <meshStandardMaterial color="#c2a15a" metalness={0.9} roughness={0.3} />
            </mesh>
          )),
        )}
        {/* apron and a drawer front */}
        <mesh position={[0, DESK.height - 0.11, DESK.depth / 2 - 0.04]} material={top} castShadow={shadows}>
          <boxGeometry args={[DESK.width - 0.14, 0.12, 0.02]} />
        </mesh>
        <mesh position={[0, DESK.height - 0.11, DESK.depth / 2 - 0.028]}>
          <boxGeometry args={[0.06, 0.012, 0.012]} />
          <meshStandardMaterial color="#c2a15a" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>

      <OpenFolder fonts={fonts} shadows={shadows} />
      {labels.map((label, index) => (
        <ClosedFolder
          key={label}
          label={label}
          fonts={fonts}
          shadows={shadows}
          position={[-0.68 + index * 0.02, DESK.height + 0.007 + index * 0.013, DESK.z - 0.12 + index * 0.03]}
          rotation={0.18 - index * 0.22}
        />
      ))}
      <Lamp shadows={shadows} />
      {/* mug */}
      <mesh position={[0.52, DESK.height + 0.05, DESK.z + 0.18]} castShadow={shadows}>
        <cylinderGeometry args={[0.04, 0.036, 0.1, 28]} />
        <meshStandardMaterial color="#f5f3ee" roughness={0.25} />
      </mesh>
      {/* pencil */}
      <mesh position={[0.3, DESK.height + 0.004, DESK.z + 0.14]} rotation={[0, 0.7, Math.PI / 2]} castShadow={shadows}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.17, 6]} />
        <meshStandardMaterial color="#d9a441" roughness={0.6} />
      </mesh>
      <Chair shadows={shadows} />
    </group>
  );
}
