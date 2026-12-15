import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { leafGeometry } from "../geometry";

// Koi-local space: head at +x, tail at -x, back facing +y.
export const KOI_HEAD_X = 0.75;
export const KOI_TAIL_X = -0.75;

/** Smooth, slightly flattened body; widest about 60% of the way from tail to head. */
export function koiBodyGeometry(rows = 40, ring = 18): THREE.BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const u = i / rows; // 0 tail .. 1 head
    const x = KOI_TAIL_X + u * (KOI_HEAD_X - KOI_TAIL_X);
    const r = i === 0 || i === rows ? 0 : Math.max(0.02, 0.24 * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.36)), 0.8));
    for (let j = 0; j < ring; j++) {
      const phi = (j / ring) * Math.PI * 2;
      const s = Math.sin(phi);
      const y = r * 0.8 * s * (s < 0 ? 0.6 : 1);
      positions.push(x, y, r * Math.cos(phi));
    }
  }
  const index: number[] = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j;
      const b = i * ring + ((j + 1) % ring);
      const c = (i + 1) * ring + j;
      const d = (i + 1) * ring + ((j + 1) % ring);
      index.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/** Flowing forked tail fin, lying flat so it reads well from above. */
function tailFinGeometry(): THREE.BufferGeometry {
  const rows = 8;
  const across = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1];
  const positions: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const s = i / rows;
    const w = 0.035 + 0.36 * Math.pow(s, 0.85);
    for (const v of across) {
      const fork = 1 - 0.38 * (1 - Math.abs(v)) * s; // the middle is shorter: a forked tail
      positions.push(KOI_TAIL_X + 0.06 - s * 0.5 * fork, 0, v * w);
    }
  }
  const cols = across.length;
  const index: number[] = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      index.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(index);
  return geo;
}

/** A side fin attached at (x, z), sweeping back and outwards. */
function sideFin(x: number, side: 1 | -1, length: number, width: number): THREE.BufferGeometry {
  const fin = leafGeometry({ length, width, fold: 0, droop: 0, rows: 6 });
  fin.deleteAttribute("color");
  fin.rotateY(Math.PI + side * -0.95); // point backwards and out to the side
  fin.translate(x, -0.02, side * 0.12);
  return fin;
}

/** All fins merged into one geometry (tail, pectoral and pelvic fins). */
export function koiFinGeometry(): THREE.BufferGeometry {
  const parts = [
    tailFinGeometry(),
    sideFin(0.36, 1, 0.38, 0.17),
    sideFin(0.36, -1, 0.38, 0.17),
    sideFin(-0.22, 1, 0.22, 0.1),
    sideFin(-0.22, -1, 0.22, 0.1),
  ];
  for (const g of parts) g.deleteAttribute("normal"); // recomputed once after merging
  const merged = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
  merged.computeVertexNormals();
  return merged;
}
