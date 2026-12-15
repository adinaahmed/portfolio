import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { polarGrid } from "./geometry";
import { boat, livePads, POND } from "./pondLayout";
import { toonGradient } from "./toon";

interface PadSpec {
  x: number;
  z: number;
  radius: number;
  rot: number;
}

// Decorative pads (the navigation pads come in a later phase).
const PADS: PadSpec[] = [
  { x: -6.6, z: -3.3, radius: 0.8, rot: 0.4 },
  { x: -5.3, z: -4.5, radius: 0.5, rot: 2.1 },
  { x: -7.7, z: 3.4, radius: 0.85, rot: 4.0 },
  { x: -6.2, z: 4.6, radius: 0.48, rot: 1.2 },
  { x: 3.5, z: -4.2, radius: 0.62, rot: 5.1 },
  { x: 4.3, z: -1.9, radius: 0.75, rot: 3.3 },
  { x: 5.9, z: -0.9, radius: 0.48, rot: 0.9 },
  { x: 9.0, z: -0.4, radius: 0.68, rot: 2.6 },
  { x: 6.9, z: 4.1, radius: 0.72, rot: 1.7 },
  { x: 2.4, z: -5.7, radius: 0.42, rot: 4.6 },
];

const NOTCH = 0.55; // radians cut out of each pad
const RING_STOPS = [0, 0.5, 0.56, 0.86, 0.9, 1];
const PAD_LIGHT = new THREE.Color("#B5E68A");
const PAD_MID = new THREE.Color("#8ED06A");
const PAD_RIM = new THREE.Color("#5DAE45");

function padColor(d: number) {
  if (d <= 0.5) return PAD_LIGHT;
  if (d <= 0.86) return PAD_MID;
  return PAD_RIM;
}

export default function LilyPads() {
  const padGeo = useMemo(
    () =>
      polarGrid(
        RING_STOPS.length - 1,
        40,
        (theta, d) => [Math.cos(theta) * d, 0.05 * d * d + (d > 0.95 ? 0.02 : 0), Math.sin(theta) * d],
        { thetaStart: NOTCH / 2, thetaLength: Math.PI * 2 - NOTCH, ringStops: RING_STOPS, colorAt: padColor },
      ),
    [],
  );
  const groups = useRef<(THREE.Group | null)[]>([]);
  const wakes = useRef<(THREE.Mesh | null)[]>([]);
  const phases = useMemo(() => PADS.map((_, i) => i * 1.913), []);
  // Extra drift from the boat's wake: pushed away, then slowly springs back.
  const pushes = useMemo(() => PADS.map(() => ({ x: 0, z: 0, vx: 0, vz: 0 })), []);

  if (livePads.length === 0) PADS.forEach((p) => livePads.push({ x: p.x, z: p.z, radius: p.radius }));

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    PADS.forEach((pad, i) => {
      const g = groups.current[i];
      if (!g) return;
      const ph = phases[i];
      const p = pushes[i];
      let x = pad.x + Math.sin(t * 0.05 + ph) * 0.35;
      let z = pad.z + Math.cos(t * 0.043 + ph * 1.3) * 0.3;
      if (boat.active) {
        const dx = x + p.x - boat.x;
        const dz = z + p.z - boat.z;
        const d = Math.hypot(dx, dz);
        const reach = pad.radius + 1.3;
        if (d < reach && d > 1e-3) {
          const k = (1 - d / reach) * 2.2;
          p.vx += (dx / d) * k * dt;
          p.vz += (dz / d) * k * dt;
        }
      }
      // Spring back towards the pad's own drift, with water drag.
      p.vx += -p.x * 0.15 * dt;
      p.vz += -p.z * 0.15 * dt;
      p.vx *= 1 - Math.min(1, dt * 1.2);
      p.vz *= 1 - Math.min(1, dt * 1.2);
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      x += p.x;
      z += p.z;
      g.position.set(x, POND.waterY + 0.03 + Math.sin(t * 1.1 + ph) * 0.02, z);
      g.rotation.set(Math.sin(t * 0.9 + ph) * 0.03, pad.rot + Math.sin(t * 0.03 + ph) * 0.4, Math.cos(t * 0.8 + ph) * 0.03);
      livePads[i].x = x;
      livePads[i].z = z;

      // A soft ring slowly spreads out from each pad and fades.
      const wake = wakes.current[i];
      if (wake) {
        const k = (t * 0.25 + ph) % 1;
        wake.scale.setScalar(1.05 + k * 0.5);
        (wake.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - k);
      }
    });
  });

  return (
    <group>
      {PADS.map((pad, i) => (
        <group key={i} ref={(el) => void (groups.current[i] = el)} scale={pad.radius}>
          <mesh geometry={padGeo} castShadow receiveShadow>
            <meshToonMaterial vertexColors gradientMap={toonGradient()} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={-0.02} renderOrder={2}>
            <ringGeometry args={[1.0, 1.08, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthWrite={false} />
          </mesh>
          <mesh ref={(el) => void (wakes.current[i] = el)} rotation-x={-Math.PI / 2} position-y={-0.025} renderOrder={2}>
            <ringGeometry args={[1.0, 1.05, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
