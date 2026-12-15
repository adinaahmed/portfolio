import * as THREE from "three";

export interface EngraveLine {
  text: string;
  /** Relative size (1 = normal). */
  size?: number;
  bold?: boolean;
}

const FONT = `ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif`;

/** Splits a long label into two lines at the space nearest the middle. */
export function wrapLabel(text: string, maxChars = 14): string[] {
  if (text.length <= maxChars) return [text];
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return best < 0 ? [text] : [text.slice(0, best), text.slice(best + 1)];
}

/**
 * Text that looks chiselled into stone: dark letters with a light lip on the lower-right edge.
 * Drawn on a canvas (no font files needed) and used as a transparent decal on top of a stone.
 */
export function engravedTexture(lines: EngraveLine[], aspect: number, ink = "#24474a") {
  const width = 512;
  const height = Math.max(64, Math.round(width / aspect));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const units = lines.reduce((sum, l) => sum + (l.size ?? 1), 0);
  let base = Math.min((height * 0.8) / (units * 1.2), width * 0.14);
  // Shrink until the widest line fits.
  for (let guard = 0; guard < 30; guard++) {
    const widest = Math.max(
      ...lines.map((l) => {
        ctx.font = `${l.bold ? 800 : 600} ${base * (l.size ?? 1)}px ${FONT}`;
        return ctx.measureText(l.text).width;
      }),
    );
    if (widest <= width * 0.86) break;
    base *= 0.92;
  }

  const total = lines.reduce((sum, l) => sum + base * (l.size ?? 1) * 1.2, 0);
  let y = (height - total) / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const l of lines) {
    const px = base * (l.size ?? 1);
    ctx.font = `${l.bold ? 800 : 600} ${px}px ${FONT}`;
    const lip = Math.max(1, px * 0.06);
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.fillText(l.text, width / 2 + lip, y + lip);
    ctx.fillStyle = ink;
    ctx.fillText(l.text, width / 2, y);
    y += px * 1.2;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
