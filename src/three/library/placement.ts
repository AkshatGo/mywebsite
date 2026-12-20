import type { LibraryBook, LibraryShelf } from "@/data/library";

import { BAYS, BOARDS, BOARD_TOP, BOOK_FRONT_Z, seeded } from "./layout";

/**
 * Where every book on a bookcase stands. Titled books (real projects, skills,
 * hackathons) go at eye level in the bays the camera sees beside the panel;
 * plain volumes in muted leather fill the rest, with the odd gap, leaning
 * book or lying stack so the shelf reads as used.
 */

export interface PlacedBook {
  key: string;
  book: LibraryBook | null;
  x: number;
  y: number;
  z: number;
  thickness: number;
  height: number;
  depth: number;
  /** Lean around the book's own depth axis, in radians. */
  tilt: number;
  /** Lying flat on its side. */
  lying: boolean;
  color: string;
}

/** Real binding colours: deep greens, oxbloods, navies, browns, a little tan and black. */
const leathers = [
  "#3b5a45", "#2e4636", "#6e2f2a", "#56241f", "#2b3a55", "#24304a",
  "#5a4330", "#4a3526", "#7a5c3a", "#8a6a44", "#2a2622", "#3f4a3f",
  "#6b4a2e", "#33414a", "#7d3a2c", "#4d5a38",
];

const GAP = 0.004;

/** Faded cloth bindings for the sunlit reading room. */
const cloths = [
  "#8fa38f", "#b7a27c", "#9aa9b8", "#c9b99a", "#7f8f7a", "#a8846a",
  "#d8cdb6", "#6f7f8f", "#b48d74", "#9c9a86", "#e2d8c3", "#5f6f66",
];

export interface PlacementOptions {
  /** Share of each bay that plain volumes fill, 0 to 1. */
  fill?: number;
  /** Lighter cloth bindings instead of dark leather. */
  palette?: "leather" | "cloth";
  /** Leave the top board empty. */
  clearTop?: boolean;
}

export function placeBooks(shelf: LibraryShelf, shelfIndex: number, options: PlacementOptions = {}): PlacedBook[] {
  const { fill = 1, palette = "leather", clearTop = false } = options;
  const random = seeded(1009 + shelfIndex * 7919);
  const placed: PlacedBook[] = [];
  const colours = palette === "cloth" ? cloths : leathers;
  const pick = () => colours[Math.floor(random() * colours.length)] ?? "#4a3526";

  // Bays in the order the titled books fill them: the panel sits on the far
  // side of the screen, so titles start in the bay nearest the viewer's eye.
  const bayOrder = shelf.side === "left" ? [0, 1, 2] : [2, 1, 0];
  const cursor = BOARDS.map(() => BAYS.map((bay) => bay.start + 0.03));
  const bayEnd = (bayIndex: number) => {
    const bay = BAYS[bayIndex];
    return bay ? bay.start + bay.width - 0.03 : 0;
  };

  const put = (board: number, bay: number, book: LibraryBook | null, size?: { t: number; h: number }) => {
    const t = size?.t ?? 0.032 + random() * 0.05;
    const h = size?.h ?? 0.46 + random() * 0.26;
    const d = Math.min(0.36, 0.24 + h * 0.18 + random() * 0.04);
    const x = cursor[board]?.[bay] ?? 0;
    const row = cursor[board];
    if (row) row[bay] = x + t + GAP + random() * 0.003;
    placed.push({
      key: book ? book.id : `${shelf.id}-${board}-${bay}-${placed.length}`,
      book,
      x: x + t / 2,
      y: (BOARDS[board] ?? 0) + BOARD_TOP + h / 2,
      z: BOOK_FRONT_Z - d / 2,
      thickness: t,
      height: h,
      depth: d,
      tilt: 0,
      lying: false,
      color: book ? book.color : pick(),
    });
  };

  // Titled books: eye-level boards first.
  let board = 2;
  let bayStep = 0;
  for (const book of shelf.books) {
    const t = 0.05 + book.weight * 0.05;
    const h = 0.6 + random() * 0.08;
    let bay = bayOrder[bayStep] ?? 0;
    while ((cursor[board]?.[bay] ?? 0) + t > bayEnd(bay) - 0.25) {
      bayStep += 1;
      if (bayStep >= bayOrder.length) {
        bayStep = 0;
        board = board === 2 ? 1 : 3;
      }
      bay = bayOrder[bayStep] ?? 0;
    }
    put(board, bay, book, { t, h });
  }

  // Plain volumes fill every bay, with a little life in them.
  BOARDS.forEach((_, boardIndex) => {
    BAYS.forEach((__, bay) => {
      const top = boardIndex === BOARDS.length - 1;
      if (top && clearTop) return;
      const start = BAYS[bay]?.start ?? 0;
      const span = bayEnd(bay) - start;
      const share = fill >= 1 ? 1 : Math.max(0, Math.min(1, fill * (0.6 + random() * 0.8)));
      const limit = Math.min(bayEnd(bay) - (top ? 0.9 + random() * 0.5 : 0), start + span * share);
      while ((cursor[boardIndex]?.[bay] ?? 0) < limit - 0.08) {
        const roll = random();
        const x = cursor[boardIndex]?.[bay] ?? 0;
        if (roll < 0.035 && x + 0.5 < limit) {
          // a short stack lying flat
          const count = 2 + Math.floor(random() * 3);
          let y = (BOARDS[boardIndex] ?? 0) + BOARD_TOP;
          const width = 0.42 + random() * 0.08;
          for (let i = 0; i < count; i += 1) {
            const t = 0.035 + random() * 0.025;
            placed.push({
              key: `${shelf.id}-${boardIndex}-${bay}-s${placed.length}`,
              book: null,
              x: x + width / 2 + (random() - 0.5) * 0.02,
              y: y + t / 2,
              z: BOOK_FRONT_Z - 0.16,
              thickness: t,
              height: width - i * 0.02,
              depth: 0.3,
              tilt: 0,
              lying: true,
              color: pick(),
            });
            y += t;
          }
          const row = cursor[boardIndex];
          if (row) row[bay] = x + width + 0.02;
        } else if (roll < 0.07) {
          // a gap, and the next book leans into it
          const row = cursor[boardIndex];
          if (row) row[bay] = x + 0.08 + random() * 0.12;
          put(boardIndex, bay, null);
          const leaning = placed[placed.length - 1];
          if (leaning) {
            leaning.tilt = 0.12 + random() * 0.1;
            leaning.x -= Math.sin(leaning.tilt) * leaning.height * 0.5;
            leaning.y -= (1 - Math.cos(leaning.tilt)) * leaning.height * 0.5;
          }
        } else {
          put(boardIndex, bay, null);
        }
      }
    });
  });

  return placed;
}
