import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../../store/useStore";
import { ambience } from "../ambience";
import { atSurface, focus, underwater } from "../dive";
import { seededRandom } from "../toon";

const DROPS = 420;
const HEIGHT = 9;
const LENGTH = 0.35;

/** Chance per check that a passing shower starts by itself, and how often it is checked. */
const RANDOM_CHANCE = 0.12;
const CHECK_EVERY = 75;

/**
 * Rain: falling streaks around the camera (the rings on the water are drawn by the water
 * shader). Every so often a short shower also starts by itself.
 */
export default function Rain() {
  const ref = useRef<THREE.LineSegments>(null);
  const drops = useMemo(() => {
    const rand = seededRandom(5150);
    return Array.from({ length: DROPS }, () => ({ x: (rand() - 0.5) * 26, z: (rand() - 0.5) * 18, off: rand() * HEIGHT, speed: 7 + rand() * 3 }));
  }, []);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DROPS * 6), 3));
    return g;
  }, []);
  const material = useMemo(
    () => new THREE.LineBasicMaterial({ color: "#DDF6FF", transparent: true, opacity: 0, depthWrite: false }),
    [],
  );
  const auto = useRef({ nextCheck: CHECK_EVERY, stopAt: 0 });

  useFrame((frame) => {
    const time = frame.clock.elapsedTime;
    const store = useStore.getState();

    // A rare passing shower that starts and stops by itself.
    const a = auto.current;
    if (a.stopAt && time > a.stopAt) {
      a.stopAt = 0;
      if (store.isRaining) store.setRaining(false);
    }
    if (time > a.nextCheck) {
      a.nextCheck = time + CHECK_EVERY;
      if (!store.isRaining && atSurface() && Math.random() < RANDOM_CHANCE) {
        store.setRaining(true);
        a.stopAt = time + 45 + Math.random() * 30;
      }
    }
    if (!store.isRaining) a.stopAt = 0;

    const amount = ambience.rain * (1 - underwater.amount);
    material.opacity = amount * 0.55;
    if (ref.current) ref.current.visible = amount > 0.01;
    if (amount <= 0.01 || store.reducedMotion) {
      if (ref.current && store.reducedMotion) ref.current.visible = false;
      return;
    }
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    drops.forEach((d, i) => {
      const y = HEIGHT - ((time * d.speed + d.off * d.speed) % HEIGHT);
      const x = focus.x + d.x;
      const z = focus.z + d.z;
      pos.setXYZ(i * 2, x, y, z);
      pos.setXYZ(i * 2 + 1, x + 0.04, y - LENGTH, z + 0.02);
    });
    pos.needsUpdate = true;
  });

  return <lineSegments ref={ref} geometry={geometry} material={material} frustumCulled={false} visible={false} renderOrder={5} />;
}
