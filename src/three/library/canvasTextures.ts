import * as THREE from "three";

import type { Exhibit } from "@/data/exhibits";

/**
 * Text drawn into textures: gold-foil titles on spines and covers, and the
 * engraved brass plates on the bookcases. White on transparent, used as an
 * alpha map, so the foil itself is a real metallic material that catches light.
 */

export function cssFont(variable: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

function finish(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** Spine foil: two bands top and bottom, and the title running down the spine. */
export function spineFoil(title: string | null, note: string | null, serif: string, mono: string): THREE.CanvasTexture {
  // The canvas is drawn the way the spine stands: across (u) by up (v).
  const width = 128;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#000";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#fff";
    // raised-band rules near head and tail, thick enough to read at a distance
    for (const y of [48, 70, 92, height - 104, height - 82, height - 60]) context.fillRect(8, y, width - 16, 9);
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(Math.PI / 2);
    context.textAlign = "center";
    context.textBaseline = "middle";
    if (title) {
      let size = 60;
      context.font = `${size}px ${serif}`;
      while (context.measureText(title).width > height - 230 && size > 30) {
        size -= 2;
        context.font = `${size}px ${serif}`;
      }
      context.fillText(title, 0, note ? -12 : 2);
      if (note) {
        context.font = `20px ${mono}`;
        context.fillText(note.toUpperCase(), 0, 32);
      }
    } else {
      // plain volumes: a short label panel across the spine, a third of the way down
      context.rotate(-Math.PI / 2);
      context.fillRect(-46, -height * 0.2 - 40, 92, 8);
      context.fillRect(-46, -height * 0.2 + 32, 92, 8);
    }
    context.restore();
  }
  return finish(canvas);
}

/** Cover foil for the exhibition books: a double frame and the skill's name. */
export function coverFoil(exhibit: Exhibit, serif: string, mono: string): THREE.CanvasTexture {
  const width = 512;
  const height = 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#000";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#fff";
    context.lineWidth = 6;
    context.strokeRect(32, 32, width - 64, height - 64);
    context.lineWidth = 2;
    context.strokeRect(48, 48, width - 96, height - 96);
    context.fillStyle = "#fff";
    context.textAlign = "center";
    context.textBaseline = "middle";
    let size = 70;
    const wrap = () => {
      context.font = `${size}px ${serif}`;
      const lines: string[] = [];
      let line = "";
      for (const word of exhibit.name.split(" ")) {
        const trial = line ? `${line} ${word}` : word;
        if (context.measureText(trial).width > width - 150 && line) {
          lines.push(line);
          line = word;
        } else {
          line = trial;
        }
      }
      lines.push(line);
      return lines;
    };
    let lines = wrap();
    while (lines.some((item) => context.measureText(item).width > width - 130) && size > 40) {
      size -= 4;
      lines = wrap();
    }
    lines.forEach((item, index) => {
      context.fillText(item, width / 2, height * 0.42 + (index - (lines.length - 1) / 2) * size * 1.1);
    });
    context.font = `22px ${mono}`;
    const proof = exhibit.proof.length
      ? `PROVEN IN ${exhibit.proof.length} PROJECT${exhibit.proof.length > 1 ? "S" : ""}`
      : "NOT YET PROVEN IN PUBLIC";
    context.fillText(proof, width / 2, height * 0.73);
  }
  return finish(canvas);
}

/** An engraved brass plate: dark lettering on polished brass. */
export function plateTexture(name: string, serif: string): THREE.CanvasTexture {
  const width = 1024;
  const height = 160;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    const brass = context.createLinearGradient(0, 0, 0, height);
    brass.addColorStop(0, "#e2c27c");
    brass.addColorStop(0.5, "#b8924a");
    brass.addColorStop(1, "#8c6a30");
    context.fillStyle = brass;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "rgba(60,40,10,0.6)";
    context.lineWidth = 6;
    context.strokeRect(10, 10, width - 20, height - 20);
    context.fillStyle = "#3a2810";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `84px ${serif}`;
    context.fillText(name, width / 2, height / 2 + 4);
  }
  const texture = finish(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
