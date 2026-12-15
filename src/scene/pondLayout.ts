// Shared, non-React state of the pond. Values that change every frame (lily pads, pointer,
// ripples, camera view) live here as plain mutable data so the scene can read them each
// frame without React re-rendering.

export const POND = {
  waterY: 0,
  floorY: -2.6,
};

export const ISLAND = { x: 7.6, z: -4.4, rx: 3.4, rz: 2.8 };

export interface LivePad {
  x: number;
  z: number;
  radius: number;
}

/** Current lily pad positions, updated every frame by <LilyPads />. */
export const livePads: LivePad[] = [];

/** Scene clock (seconds), mirrored here so DOM handlers can timestamp things. */
export const pondClock = { time: 0 };

/** Area of the pond visible at rest (world x/z), written by <CameraRig />. */
export const view = { cx: 0, cz: 0, halfWidth: 9, halfDepth: 5.5 };

/** Pointer projected onto the water surface. */
export const pointer = {
  x: 0,
  z: 0,
  /** Normalised device coordinates of the last pointer event. */
  ndcX: 0,
  ndcY: 0,
  active: false,
  /** Smoothed speed across the water (world units / second). */
  speed: 0,
  /** Pressed down (mouse button or finger). */
  down: false,
  /** Scene time when the press started. */
  downAt: 0,
  /** Held long enough to call the koi over (the "lure"). */
  lure: false,
  /** The last press was a long hold, so its click should not drop food. */
  wasLongPress: false,
};

/** Adina's rowing boat on the surface, written by <Boat />. Koi dive away from it. */
export const boat = { x: -100, z: -100, heading: 0, active: false };

/**
 * Part of the pond hidden behind the hero text (lower-left of the screen at the surface).
 * Characters plan their paths around it.
 */
export function inHeroZone(x: number, z: number, margin = 0) {
  const portrait = view.halfWidth < view.halfDepth;
  const left = view.cx - view.halfWidth - margin;
  const right = view.cx + (portrait ? view.halfWidth : -view.halfWidth * 0.15) + margin;
  const top = view.cz + view.halfDepth * (portrait ? 0.3 : 0.15) - margin;
  return x > left && x < right && z > top;
}

export interface Ripple {
  x: number;
  z: number;
  start: number;
  strength: number;
}

export const MAX_RIPPLES = 12;
export const ripples: Ripple[] = Array.from({ length: MAX_RIPPLES }, () => ({ x: 0, z: 0, start: -100, strength: 0 }));
let nextRipple = 0;

/** Starts a ring spreading through the water shader at (x, z). */
export function addRipple(x: number, z: number, strength = 1) {
  const r = ripples[nextRipple];
  r.x = x;
  r.z = z;
  r.start = pondClock.time;
  r.strength = strength;
  nextRipple = (nextRipple + 1) % MAX_RIPPLES;
}

/** True when (x, z) is on (or right next to) the plant island. */
export function isOnIsland(x: number, z: number, margin = 1) {
  const dx = (x - ISLAND.x) / (ISLAND.rx * margin);
  const dz = (z - ISLAND.z) / (ISLAND.rz * margin);
  return dx * dx + dz * dz < 1;
}
