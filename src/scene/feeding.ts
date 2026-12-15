import { useStore } from "../store/useStore";
import { addRipple, isOnIsland, pointer, pondClock } from "./pondLayout";

/** Drops 3-5 food pellets where the pointer touched the water. */
export function feedAtPointer() {
  const { x, z } = pointer;
  // A long hold was a lure, not a feed.
  if (pointer.wasLongPress) {
    pointer.wasLongPress = false;
    return;
  }
  if (isOnIsland(x, z, 0.95)) return;
  const count = 3 + Math.floor(Math.random() * 3);
  useStore.getState().dropPellets(
    Array.from({ length: count }, () => ({
      x: x + (Math.random() - 0.5) * 0.6,
      z: z + (Math.random() - 0.5) * 0.6,
      born: pondClock.time + Math.random() * 0.15,
    })),
  );
  addRipple(x, z, 0.9);
}
