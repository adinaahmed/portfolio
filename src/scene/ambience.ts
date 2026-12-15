// Smoothly changing "mood" values shared by the whole scene. They follow the store's
// day/night flag over a couple of seconds so lights, water and koi all change together.
import * as THREE from "three";

export const ambience = {
  /** 0 = day, 1 = night (eased). */
  night: 0,
  /** 0 = dry, 1 = full rain (eased). */
  rain: 0,
};

export const PALETTE = {
  daySky: new THREE.Color("#1A9BB5"),
  dayDeep: new THREE.Color("#0F6E86"),
  nightSky: new THREE.Color("#0B2A3E"),
  nightDeep: new THREE.Color("#061A2A"),
};
