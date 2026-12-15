import * as THREE from "three";

type PolarFn = (theta: number, d: number) => [number, number, number];

/**
 * A disc made of rings (d = 0 centre .. 1 edge) so it can be bent into domes and cups.
 * `colorAt` gives an optional per-ring vertex colour.
 */
export function polarGrid(
  rings: number,
  segments: number,
  position: PolarFn,
  options: { thetaStart?: number; thetaLength?: number; ringStops?: number[]; colorAt?: (d: number) => THREE.Color } = {},
): THREE.BufferGeometry {
  const { thetaStart = 0, thetaLength = Math.PI * 2, ringStops, colorAt } = options;
  const closed = thetaLength >= Math.PI * 2 - 1e-6;
  const cols = closed ? segments : segments + 1;
  const stops = ringStops ?? Array.from({ length: rings + 1 }, (_, i) => i / rings);

  const positions: number[] = [];
  const colors: number[] = [];
  for (const d of stops) {
    for (let j = 0; j < cols; j++) {
      const theta = thetaStart + (j / segments) * thetaLength;
      positions.push(...position(theta, d));
      if (colorAt) {
        const c = colorAt(d);
        colors.push(c.r, c.g, c.b);
      }
    }
  }

  const index: number[] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * cols + j;
      const b = i * cols + ((j + 1) % cols);
      const c = (i + 1) * cols + j;
      const d = (i + 1) * cols + ((j + 1) % cols);
      index.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (colorAt) geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/**
 * A pointed leaf or petal lying along +x, with a darker midrib baked into vertex colours.
 * `fold` lifts the edges (V shape), `droop` bends the tip down (negative curls it up).
 */
export function leafGeometry({
  length = 1,
  width = 0.42,
  fold = 0.35,
  droop = 0.25,
  rows = 10,
}: { length?: number; width?: number; fold?: number; droop?: number; rows?: number } = {}): THREE.BufferGeometry {
  const across = [-1, -0.5, 0, 0.5, 1];
  const positions: number[] = [];
  const colors: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const u = i / rows;
    const w = width * Math.sin(Math.PI * Math.pow(u, 0.7));
    for (const v of across) {
      positions.push(u * length, Math.abs(v) * w * fold - droop * u * u * length, v * w);
      const shade = (v === 0 ? 0.7 : Math.abs(v) === 0.5 ? 0.93 : 1.04) * (0.85 + 0.15 * u);
      colors.push(shade, shade, shade);
    }
  }
  const cols = across.length;
  const index: number[] = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      index.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
