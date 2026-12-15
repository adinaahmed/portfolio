// The "dive": scrolling the page moves the camera from the water surface down to the pond floor.
// The floor slopes away south of the koi pond into a deeper basin where the floor sections live.
import type { Section } from "../store/useStore";
import { POND } from "./pondLayout";

/** Camera stations in diving order: surface, mid-water, then the pond floor. */
export type Station = "hero" | "projects" | "about" | "experience" | "skills" | "contact";
export const STATIONS: Station[] = ["hero", "projects", "about", "experience", "skills", "contact"];

/**
 * Where each page section sits in the dive (a float over STATIONS). The camera holds still
 * while a section is read and moves on during the pond break after it.
 */
export const SECTION_STATION: Record<Section, number> = {
  hero: 0,
  about: 0.35,
  glance: 0.7,
  projects: 1,
  education: 2,
  experience: 3,
  leadership: 3.5,
  skills: 4,
  achievements: 4.5,
  contact: 5,
};

export const DEEP_FLOOR_Y = -11;
const SLOPE_START = 7.5;
const SLOPE_END = 17;

/** Where each pond-floor section sits (world x, z) on the deep floor. */
export const FLOOR_STATIONS = {
  about: { x: 0, z: 22 },
  experience: { x: 0, z: 31 },
  skills: { x: 0, z: 40 },
  contact: { x: 0, z: 49 },
} as const;

export type FloorSection = keyof typeof FLOOR_STATIONS;

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Height of the pond floor at (x, z): the shallow koi pond, a slope, then the deep basin. */
export function floorHeightAt(x: number, z: number) {
  const t = smoothstep(SLOPE_START, SLOPE_END, z);
  const ripple = Math.sin(x * 0.45 + z * 0.3) * 0.18 + Math.sin(x * 0.17 - z * 0.52) * 0.22;
  return POND.floorY + (DEEP_FLOOR_Y - POND.floorY) * t + ripple * t;
}

/**
 * Scroll position as a float over STATIONS (0 = surface, 1 = mid-water, 2 = first floor stones, ...),
 * written by the page scroll and read by the camera every frame.
 */
export const dive = { station: 0 };

/** How far under the surface the camera is (0 at or above the water, up to 1 when deep). */
export const underwater = { amount: 0 };

/** True while the camera is near the surface, where koi feeding and the golden koi happen. */
export function atSurface() {
  return dive.station < 1.5;
}

/** The point the camera is looking at, for lights and effects that follow the view. */
export const focus = { x: 0, y: 0, z: 0 };
