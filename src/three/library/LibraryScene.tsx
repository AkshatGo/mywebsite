"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import { exhibits, type Exhibit } from "@/data/exhibits";
import {
  AISLE_END,
  ENTRANCE_END,
  HALL_END,
  exhibitStop,
  shelfStop,
  shelves,
  type LibraryBook,
  type LibraryShelf,
} from "@/data/library";

/* ------------------------------------------------------------------ */
/* World layout                                                        */
/* ------------------------------------------------------------------ */

const EYE = 1.65;
const ROOM_HALF_WIDTH = 3.6;
const ROOM_HEIGHT = 6.2;
const FACADE_Z = 5;
const START_Z = 10;
const DOOR_Z = 6.2;
const AISLE_FAR_Z = -50;
const HALL_FAR_Z = -70;
const END_Z = -73;
const DESK_Z = -77;
const BACK_WALL_Z = -81;
/** The camera stops this far before a shelf's centre, so it can turn to face it. */
const SHELF_LEAD = 0;
/** At a shelf the camera steps back across the aisle and turns to face it. */
const STEP_BACK = 2.5;
const FACE_YAW = 1.3;

const WALNUT = "#7a5230";
const WALNUT_DARK = "#5a3b22";
const WALL = "#e8dfcc";
const DAYLIGHT = "#fff4dc";
const PAGE = "#efe6d2";
const BRASS = "#c9a45c";
const FACADE = "#111110";

function cameraZAt(progress: number): number {
  if (progress <= ENTRANCE_END) {
    return THREE.MathUtils.lerp(START_Z, DOOR_Z, progress / ENTRANCE_END);
  }
  if (progress <= AISLE_END) {
    const t = (progress - ENTRANCE_END) / (AISLE_END - ENTRANCE_END);
    return THREE.MathUtils.lerp(DOOR_Z, AISLE_FAR_Z, t);
  }
  if (progress <= HALL_END) {
    const t = (progress - AISLE_END) / (HALL_END - AISLE_END);
    return THREE.MathUtils.lerp(AISLE_FAR_Z, HALL_FAR_Z, t);
  }
  const t = (progress - HALL_END) / (1 - HALL_END);
  return THREE.MathUtils.lerp(HALL_FAR_Z, END_Z, t);
}

const shelfLayout = shelves.map((shelf, index) => ({
  shelf,
  z: cameraZAt(shelfStop(index)) - SHELF_LEAD,
  x: (shelf.side === "left" ? -1 : 1) * (ROOM_HALF_WIDTH - 0.32),
}));

const PEDESTAL_LEAD = 1.4;
const exhibitLayout = exhibits.map((exhibit, index) => ({
  exhibit,
  z: cameraZAt(exhibitStop(index, exhibits.length)) - PEDESTAL_LEAD,
  side: index % 2 === 0 ? -1 : 1,
}));

/** Progress values the reduced-motion camera snaps between. */
const stops = [
  0,
  ...shelves.map((_, index) => shelfStop(index)),
  ...exhibits.map((_, index) => exhibitStop(index, exhibits.length)),
  1,
];

/* ------------------------------------------------------------------ */
/* Canvas textures                                                     */
/* ------------------------------------------------------------------ */

function cssFont(variable: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

function spineTexture(book: LibraryBook, serif: string, mono: string): THREE.CanvasTexture {
  const width = 128;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    const shade = context.createLinearGradient(0, 0, width, 0);
    shade.addColorStop(0, "rgba(0,0,0,0.28)");
    shade.addColorStop(0.35, "rgba(255,255,255,0.06)");
    shade.addColorStop(1, "rgba(0,0,0,0.32)");
    context.fillStyle = book.color;
    context.fillRect(0, 0, width, height);
    context.fillStyle = shade;
    context.fillRect(0, 0, width, height);

    context.fillStyle = BRASS;
    for (const y of [70, 82, height - 92, height - 80]) context.fillRect(10, y, width - 20, 4);

    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(-Math.PI / 2);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#efe2bf";
    let size = 64;
    context.font = `${size}px ${serif}`;
    while (context.measureText(book.title).width > height - 230 && size > 26) {
      size -= 2;
      context.font = `${size}px ${serif}`;
    }
    context.fillText(book.title, 0, book.note ? -12 : 0);
    if (book.note) {
      context.font = `22px ${mono}`;
      context.fillStyle = "rgba(239,226,191,0.75)";
      context.fillText(book.note.toUpperCase(), 0, 34);
    }
    context.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function coverTexture(exhibit: Exhibit, serif: string, mono: string): THREE.CanvasTexture {
  const width = 512;
  const height = 680;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = exhibit.color;
    context.fillRect(0, 0, width, height);
    const shade = context.createRadialGradient(width * 0.4, height * 0.3, 40, width / 2, height / 2, width);
    shade.addColorStop(0, "rgba(255,255,255,0.08)");
    shade.addColorStop(1, "rgba(0,0,0,0.35)");
    context.fillStyle = shade;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = BRASS;
    context.lineWidth = 6;
    context.strokeRect(30, 30, width - 60, height - 60);
    context.lineWidth = 2;
    context.strokeRect(44, 44, width - 88, height - 88);
    context.fillStyle = "#efe2bf";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const words = exhibit.name.split(" ");
    const lines: string[] = [];
    let line = "";
    let size = 66;
    context.font = `${size}px ${serif}`;
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (context.measureText(trial).width > width - 140 && line) {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    lines.push(line);
    while (lines.some((item) => context.measureText(item).width > width - 120) && size > 40) {
      size -= 4;
      context.font = `${size}px ${serif}`;
    }
    lines.forEach((item, index) => {
      context.fillText(item, width / 2, height * 0.42 + (index - (lines.length - 1) / 2) * size * 1.1);
    });
    context.font = `22px ${mono}`;
    context.fillStyle = "rgba(239,226,191,0.8)";
    const proof = exhibit.proof.length
      ? `PROVEN IN ${exhibit.proof.length} PROJECT${exhibit.proof.length > 1 ? "S" : ""}`
      : "NOT YET PROVEN IN PUBLIC";
    context.fillText(proof, width / 2, height * 0.72);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function Pedestal({ exhibit, z, side, serif, mono }: { exhibit: Exhibit; z: number; side: number; serif: string; mono: string }) {
  const materials = useMemo(() => {
    const cover = new THREE.MeshStandardMaterial({ map: coverTexture(exhibit, serif, mono), roughness: 0.55 });
    const leather = new THREE.MeshStandardMaterial({ color: exhibit.color, roughness: 0.7 });
    const pages = new THREE.MeshStandardMaterial({ color: PAGE, roughness: 0.95 });
    return [pages, leather, pages, pages, cover, leather];
  }, [exhibit, serif, mono]);

  useEffect(
    () => () => {
      for (const material of new Set(materials)) {
        material.map?.dispose();
        material.dispose();
      }
    },
    [materials],
  );

  const facing = side < 0 ? Math.PI / 2 - 0.55 : -(Math.PI / 2 - 0.55);
  return (
    <group position={[side * 1.75, 0, z]}>
      {/* a pool of skylight on the floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[1.1, 48]} />
        <meshBasicMaterial color={DAYLIGHT} transparent opacity={0.35} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.72, 1.1, 0.72]} />
        <meshStandardMaterial color="#efe8d8" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[0.82, 0.05, 0.82]} />
        <meshStandardMaterial color={BRASS} metalness={0.7} roughness={0.35} />
      </mesh>
      <group position={[0, 1.52, 0]} rotation={[0, facing, 0]}>
        <mesh rotation={[-0.12, 0, 0]} material={materials}>
          <boxGeometry args={[0.54, 0.74, 0.08]} />
        </mesh>
      </group>
    </group>
  );
}

function plankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (context) {
    const rows = 8;
    for (let row = 0; row < rows; row += 1) {
      const tone = 108 + ((row * 53) % 5) * 7;
      context.fillStyle = `rgb(${tone + 12}, ${Math.round(tone * 0.68)}, ${Math.round(tone * 0.4)})`;
      context.fillRect(0, row * 64, 512, 64);
      context.fillStyle = "rgba(40,22,10,0.55)";
      context.fillRect(0, row * 64, 512, 2);
      const seam = ((row * 197) % 400) + 40;
      context.fillRect(seam, row * 64, 2, 64);
      context.fillStyle = "rgba(255,230,190,0.05)";
      for (let grain = 0; grain < 6; grain += 1) {
        context.fillRect(0, row * 64 + 8 + grain * 9, 512, 1);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.6, 18);
  return texture;
}

/* ------------------------------------------------------------------ */
/* Shelves and books                                                   */
/* ------------------------------------------------------------------ */

const SHELF_WIDTH = 6.4;
const SHELF_HEIGHT = 4.4;
const SHELF_DEPTH = 0.5;
const BOARDS = [0.12, 0.95, 1.78, 2.61, 3.44];
/** Data books go at eye level first. */
const DATA_BOARD_ORDER = [2, 1, 3, 0, 4];
// Untitled volumes are pale and woody, so the titled leather spines stand out.
const fillerColors = ["#8a6a4a", "#a08463", "#6f5a45", "#b49b7a", "#7d6b55", "#958067"];

interface PlacedBook {
  key: string;
  book: LibraryBook | null;
  x: number;
  y: number;
  thickness: number;
  height: number;
  color: string;
}

function placeBooks(shelf: LibraryShelf): PlacedBook[] {
  const placed: PlacedBook[] = [];
  const inner = SHELF_WIDTH - 0.3;
  // Titled books start a little way in, so the camera frames them whole.
  const cursor = BOARDS.map((_, index) => -inner / 2 + (index === 2 || index === 1 ? 1.1 : 0));
  let board = 0;

  // A brass bookend and a few plain volumes fill the gap before them.
  for (const boardIndex of [1, 2]) {
    let x = -inner / 2;
    let n = 0;
    while (x < -inner / 2 + 0.95) {
      const seed = (boardIndex * 19 + n * 29) % 89;
      const thickness = 0.08 + (seed % 4) * 0.025;
      const height = 0.5 + (seed % 5) * 0.04;
      placed.push({
        key: `${shelf.id}-lead${boardIndex}-${n}`,
        book: null,
        x: x + thickness / 2,
        y: (BOARDS[boardIndex] ?? 0) + 0.04 + height / 2,
        thickness,
        height,
        color: fillerColors[seed % fillerColors.length] ?? "#8a6a4a",
      });
      x += thickness + 0.01;
      n += 1;
    }
  }

  for (const book of shelf.books) {
    const thickness = 0.13 + book.weight * 0.22;
    let boardIndex = DATA_BOARD_ORDER[board] ?? 2;
    if ((cursor[boardIndex] ?? 0) + thickness > inner / 2) {
      board = Math.min(board + 1, DATA_BOARD_ORDER.length - 1);
      boardIndex = DATA_BOARD_ORDER[board] ?? 2;
    }
    const x = cursor[boardIndex] ?? 0;
    const height = 0.6 + (book.title.length % 4) * 0.035;
    placed.push({
      key: book.id,
      book,
      x: x + thickness / 2,
      y: (BOARDS[boardIndex] ?? 0) + 0.04 + height / 2,
      thickness,
      height,
      color: book.color,
    });
    cursor[boardIndex] = x + thickness + 0.012;
  }

  // Plain, untitled volumes fill what is left, so the shelf reads as a shelf.
  BOARDS.forEach((boardY, boardIndex) => {
    let x = cursor[boardIndex] ?? 0;
    let n = 0;
    if (boardIndex === 4) return; // keep the top board half empty, with room to breathe
    const limit = inner / 2 - 0.12 - ((boardIndex * 13) % 4) * 0.45;
    while (x < limit) {
      const seed = (boardIndex * 31 + n * 17) % 97;
      const thickness = 0.07 + (seed % 5) * 0.025;
      if (x + thickness > inner / 2) break;
      const height = 0.5 + (seed % 6) * 0.04;
      placed.push({
        key: `${shelf.id}-f${boardIndex}-${n}`,
        book: null,
        x: x + thickness / 2,
        y: boardY + 0.04 + height / 2,
        thickness,
        height,
        color: fillerColors[seed % fillerColors.length] ?? "#4a3b2c",
      });
      x += thickness + 0.01;
      n += 1;
      if (seed % 11 === 0) x += 0.25; // an occasional gap
    }
  });

  return placed;
}

function Book({ placed, serif, mono }: { placed: PlacedBook; serif: string; mono: string }) {
  const materials = useMemo(() => {
    const cover = new THREE.MeshStandardMaterial({ color: placed.color, roughness: 0.75 });
    const pages = new THREE.MeshStandardMaterial({ color: PAGE, roughness: 0.95 });
    const spine = placed.book
      ? new THREE.MeshStandardMaterial({ map: spineTexture(placed.book, serif, mono), roughness: 0.6 })
      : cover;
    // Box faces: +x, -x, +y, -y, +z (spine, facing the aisle), -z
    return [cover, cover, pages, pages, spine, cover];
  }, [placed, serif, mono]);

  useEffect(
    () => () => {
      for (const material of new Set(materials)) {
        material.map?.dispose();
        material.dispose();
      }
    },
    [materials],
  );

  return (
    <mesh position={[placed.x, placed.y, 0.02]} material={materials}>
      <boxGeometry args={[placed.thickness, placed.height, SHELF_DEPTH - 0.12]} />
    </mesh>
  );
}

function Shelf({ shelf, x, z, serif, mono }: { shelf: LibraryShelf; x: number; z: number; serif: string; mono: string }) {
  const books = useMemo(() => placeBooks(shelf), [shelf]);
  const rotation = shelf.side === "left" ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
      {/* back panel */}
      <mesh position={[0, SHELF_HEIGHT / 2, -SHELF_DEPTH / 2]}>
        <boxGeometry args={[SHELF_WIDTH, SHELF_HEIGHT, 0.04]} />
        <meshStandardMaterial color={WALNUT_DARK} roughness={0.8} />
      </mesh>
      {/* sides and top */}
      {[-SHELF_WIDTH / 2, SHELF_WIDTH / 2].map((sideX) => (
        <mesh key={sideX} position={[sideX, SHELF_HEIGHT / 2, 0]}>
          <boxGeometry args={[0.1, SHELF_HEIGHT, SHELF_DEPTH]} />
          <meshStandardMaterial color={WALNUT} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, SHELF_HEIGHT + 0.08, 0.02]}>
        <boxGeometry args={[SHELF_WIDTH + 0.3, 0.16, SHELF_DEPTH + 0.1]} />
        <meshStandardMaterial color={WALNUT} roughness={0.6} />
      </mesh>
      {BOARDS.map((boardY) => (
        <mesh key={boardY} position={[0, boardY, 0]}>
          <boxGeometry args={[SHELF_WIDTH, 0.05, SHELF_DEPTH]} />
          <meshStandardMaterial color={WALNUT} roughness={0.6} />
        </mesh>
      ))}
      {/* brass label plate */}
      <mesh position={[0, SHELF_HEIGHT - 0.32, SHELF_DEPTH / 2 + 0.01]}>
        <boxGeometry args={[1.1, 0.16, 0.02]} />
        <meshStandardMaterial color={BRASS} metalness={0.8} roughness={0.35} />
      </mesh>
      {books.map((placed) => (
        <Book key={placed.key} placed={placed} serif={serif} mono={mono} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Room                                                                */
/* ------------------------------------------------------------------ */

function Window({ x, z }: { x: number; z: number }) {
  const facing = x < 0 ? Math.PI / 2 : -Math.PI / 2;
  return (
    <group position={[x, 2.9, z]} rotation={[0, facing, 0]}>
      <mesh>
        <planeGeometry args={[2.4, 3.8]} />
        <meshBasicMaterial color={DAYLIGHT} toneMapped={false} />
      </mesh>
      {[-0.4, 0.4].map((offset) => (
        <mesh key={offset} position={[offset, 0, 0.02]}>
          <boxGeometry args={[0.05, 3.8, 0.04]} />
          <meshStandardMaterial color={WALNUT_DARK} />
        </mesh>
      ))}
      {[-0.65, 0.6].map((offset) => (
        <mesh key={offset} position={[0, offset, 0.02]}>
          <boxGeometry args={[2.4, 0.05, 0.04]} />
          <meshStandardMaterial color={WALNUT_DARK} />
        </mesh>
      ))}
    </group>
  );
}

function Room() {
  const planks = useMemo(() => plankTexture(), []);
  useEffect(() => () => planks.dispose(), [planks]);

  const length = FACADE_Z - BACK_WALL_Z;
  const centreZ = (FACADE_Z + BACK_WALL_Z) / 2;
  const beams = useMemo(() => {
    const list: number[] = [];
    for (let z = FACADE_Z - 2; z > BACK_WALL_Z; z -= 4) list.push(z);
    return list;
  }, []);

  return (
    <group>
      {/* floor, runner and ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, centreZ]}>
        <planeGeometry args={[ROOM_HALF_WIDTH * 2, length]} />
        <meshStandardMaterial map={planks} roughness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, (FACADE_Z + AISLE_FAR_Z) / 2]}>
        <planeGeometry args={[1.5, FACADE_Z - AISLE_FAR_Z]} />
        <meshStandardMaterial color="#2f4a3a" roughness={1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT, centreZ]}>
        <planeGeometry args={[ROOM_HALF_WIDTH * 2, length]} />
        <meshStandardMaterial color="#f3ecdd" roughness={1} />
      </mesh>
      {beams.map((z) => (
        <mesh key={z} position={[0, ROOM_HEIGHT - 0.15, z]}>
          <boxGeometry args={[ROOM_HALF_WIDTH * 2, 0.3, 0.3]} />
          <meshStandardMaterial color={WALNUT} roughness={0.7} />
        </mesh>
      ))}

      {/* the hall's skylight */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT - 0.02, (AISLE_FAR_Z + HALL_FAR_Z) / 2 - 2]}>
        <planeGeometry args={[2.2, AISLE_FAR_Z - HALL_FAR_Z]} />
        <meshBasicMaterial color={DAYLIGHT} toneMapped={false} />
      </mesh>

      {/* side walls */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * ROOM_HALF_WIDTH, ROOM_HEIGHT / 2, centreZ]} rotation={[0, -side * (Math.PI / 2), 0]}>
          <planeGeometry args={[length, ROOM_HEIGHT]} />
          <meshStandardMaterial color={WALL} roughness={1} />
        </mesh>
      ))}

      {/* windows across from each shelf */}
      {shelfLayout.map(({ shelf, z }) => (
        <Window key={shelf.id} x={(shelf.side === "left" ? 1 : -1) * (ROOM_HALF_WIDTH - 0.01)} z={z} />
      ))}

      {/* back wall with a tall window */}
      <mesh position={[0, ROOM_HEIGHT / 2, BACK_WALL_Z]}>
        <planeGeometry args={[ROOM_HALF_WIDTH * 2, ROOM_HEIGHT]} />
        <meshStandardMaterial color={WALL} roughness={1} />
      </mesh>
      <mesh position={[0, 3.1, BACK_WALL_Z + 0.01]}>
        <planeGeometry args={[3, 4.4]} />
        <meshBasicMaterial color={DAYLIGHT} toneMapped={false} />
      </mesh>

      {/* facade: the dark entrance wall with a lit doorway */}
      <mesh position={[-6.1, ROOM_HEIGHT / 2, FACADE_Z]}>
        <planeGeometry args={[10, ROOM_HEIGHT * 3]} />
        <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[6.1, ROOM_HEIGHT / 2, FACADE_Z]}>
        <planeGeometry args={[10, ROOM_HEIGHT * 3]} />
        <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.1 + ROOM_HEIGHT, FACADE_Z]}>
        <planeGeometry args={[2.2, ROOM_HEIGHT * 2]} />
        <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, -3, FACADE_Z]}>
        <planeGeometry args={[2.2, 6]} />
        <meshBasicMaterial color={FACADE} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* door frame */}
      {[-1.12, 1.12].map((frameX) => (
        <mesh key={frameX} position={[frameX, 1.55, FACADE_Z + 0.04]}>
          <boxGeometry args={[0.08, 3.1, 0.12]} />
          <meshStandardMaterial color={BRASS} metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 3.12, FACADE_Z + 0.04]}>
        <boxGeometry args={[2.32, 0.08, 0.12]} />
        <meshStandardMaterial color={BRASS} metalness={0.7} roughness={0.4} />
      </mesh>

      {/* the librarian's desk at the end of the aisle */}
      <group position={[0, 0, DESK_Z]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[2.6, 0.84, 1.1]} />
          <meshStandardMaterial color={WALNUT} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <boxGeometry args={[2.8, 0.05, 1.2]} />
          <meshStandardMaterial color={WALNUT_DARK} roughness={0.5} />
        </mesh>
        <mesh position={[0.9, 1.15, -0.2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.55]} />
          <meshStandardMaterial color={BRASS} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.9, 1.45, -0.2]}>
          <coneGeometry args={[0.18, 0.2, 24, 1, true]} />
          <meshStandardMaterial color="#2f4a3a" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.6, 0.93, 0.1]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.5, 0.08, 0.36]} />
          <meshStandardMaterial color={spineColorFor(0)} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

function spineColorFor(index: number): string {
  return shelves[0]?.books[index]?.color ?? WALNUT_DARK;
}

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */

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
      const distance = Math.abs(targetZ - (z + SHELF_LEAD));
      const weight = Math.max(0, 1 - distance / 5.5);
      if (weight > 0) {
        const eased = weight * weight * (3 - 2 * weight);
        const side = shelf.side === "left" ? 1 : -1;
        targetYaw = side * FACE_YAW * eased;
        targetX = side * STEP_BACK * eased;
      }
    }
    for (const { side, z } of exhibitLayout) {
      const distance = Math.abs(targetZ - (z + PEDESTAL_LEAD));
      const weight = Math.max(0, 1 - distance / 2.6);
      if (weight > 0) targetYaw = -side * 0.42 * weight * weight * (3 - 2 * weight);
    }

    // Entering a shelf: step up close and face it squarely.
    const focused = shelfLayout[focus.current ?? -1];
    if (focused) {
      const side = focused.shelf.side === "left" ? 1 : -1;
      targetX = side * 0.4;
      targetYaw = side * 1.52;
    }
    const z = focused ? focused.z : targetZ;

    const ease = reduceMotion ? 1 : 0.12;
    current.current.z += (z - current.current.z) * ease;
    current.current.yaw += (targetYaw - current.current.yaw) * ease;
    current.current.x += (targetX - current.current.x) * ease;

    camera.position.set(current.current.x, EYE, current.current.z);
    camera.rotation.set(-0.02, current.current.yaw, 0, "YXZ");
  });

  return null;
}

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export interface LibrarySceneProps {
  progress: RefObject<number>;
  /** Index of the shelf the visitor has entered, or -1. */
  focus: RefObject<number>;
  reduceMotion: boolean;
  onReady: () => void;
}

export default function LibraryScene({ progress, focus, reduceMotion, onReady }: LibrarySceneProps) {
  const [fonts, setFonts] = useState<{ serif: string; mono: string } | null>(null);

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
      dpr={[1, 1.75]}
      camera={{ fov: 55, near: 0.05, far: 90, position: [0, EYE, START_Z] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <color attach="background" args={["#111110"]} />
      <fog attach="fog" args={[WALL, 16, 52]} />
      <hemisphereLight args={[DAYLIGHT, WALNUT, 1.25]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-3, 9, 2]} intensity={1.4} color={DAYLIGHT} />
      <directionalLight position={[3, 6, -20]} intensity={0.6} color={DAYLIGHT} />
      <Room />
      {shelfLayout.map(({ shelf, x, z }) => (
        <Shelf key={shelf.id} shelf={shelf} x={x} z={z} serif={fonts.serif} mono={fonts.mono} />
      ))}
      {exhibitLayout.map(({ exhibit, z, side }) => (
        <Pedestal key={exhibit.id} exhibit={exhibit} z={z} side={side} serif={fonts.serif} mono={fonts.mono} />
      ))}
      <CameraRig progress={progress} focus={focus} reduceMotion={reduceMotion} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}
