import * as THREE from "three";

const cache = new Map<number, THREE.BufferGeometry>();

/**
 * A smooth river stone with a flat top to carve text into: a lathe profile (radius 1,
 * height 0.42) whose outline is pushed in and out a little so no two stones look the same.
 */
export function stoneGeometry(variant: number) {
  const key = variant % 5;
  const hit = cache.get(key);
  if (hit) return hit;

  const profile = [
    [0, 0],
    [0.84, 0],
    [0.97, 0.07],
    [1.0, 0.19],
    [0.95, 0.31],
    [0.84, 0.39],
    [0.72, 0.42],
    [0, 0.42],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(profile, 28);
  const pos = g.attributes.position;
  const a = 1.3 + key * 0.9;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const theta = Math.atan2(z, x);
    const k = 1 + 0.07 * Math.sin(theta * 3 + a) + 0.04 * Math.sin(theta * 5 + a * 2.1);
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  cache.set(key, g);
  return g;
}

/** Top of the flat face, in the stone's local units. */
export const STONE_TOP = 0.42;
