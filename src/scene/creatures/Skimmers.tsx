import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../../store/useStore";
import { addRipple, inHeroZone, isOnIsland, POND, view } from "../pondLayout";
import { toonGradient } from "../toon";
import { toon, turnTowards } from "./common";

const DRAGONFLIES = 3;
const FALLERS = 6;

function randomSpot(out: THREE.Vector2, margin = 1) {
  for (let i = 0; i < 20; i++) {
    const x = view.cx + (Math.random() - 0.5) * view.halfWidth * 1.7;
    const z = view.cz + (Math.random() - 0.5) * view.halfDepth * 1.7;
    if (!inHeroZone(x, z, margin)) return out.set(x, z);
  }
  return out.set(view.cx, view.cz - view.halfDepth * 0.4);
}

/** Dragonflies that dart over the water, hover, then dart off again. */
function Dragonflies() {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const wingMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#EAF9FF", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
    [],
  );
  const flies = useMemo(
    () =>
      Array.from({ length: DRAGONFLIES }, (_, i) => ({
        pos: new THREE.Vector3(0, 0.8, 0),
        from: new THREE.Vector3(),
        to: new THREE.Vector3(),
        start: -10,
        dur: 1,
        hoverUntil: i * 1.5,
        heading: 0,
        placed: false,
        color: ["#3E8FD8", "#2BB3A6", "#7A5BD6"][i % 3],
      })),
    [],
  );
  const tmp = useMemo(() => new THREE.Vector2(), []);

  useFrame((frame) => {
    const time = frame.clock.elapsedTime;
    flies.forEach((f, i) => {
      const g = groups.current[i];
      if (!g) return;
      if (!f.placed) {
        randomSpot(tmp);
        f.pos.set(tmp.x, 0.8, tmp.y);
        f.placed = true;
      }
      if (time > f.hoverUntil && time > f.start + f.dur) {
        // Dart somewhere new.
        randomSpot(tmp);
        f.from.copy(f.pos);
        f.to.set(tmp.x, 0.45 + Math.random() * 0.8, tmp.y);
        f.start = time;
        f.dur = 0.7 + f.from.distanceTo(f.to) * 0.18;
        f.hoverUntil = time + f.dur + 1 + Math.random() * 2.5;
        f.heading = Math.atan2(-(f.to.z - f.from.z), f.to.x - f.from.x);
      }
      const k = Math.min(1, (time - f.start) / f.dur);
      if (k < 1) {
        const e = 1 - Math.pow(1 - k, 3);
        f.pos.lerpVectors(f.from, f.to, e);
      }
      const hover = k >= 1 ? 1 : 0.2;
      g.position.set(
        f.pos.x + Math.sin(time * 9 + i) * 0.03 * hover,
        f.pos.y + Math.sin(time * 6 + i * 2) * 0.05 * hover,
        f.pos.z + Math.cos(time * 7 + i) * 0.03 * hover,
      );
      g.rotation.y = turnTowards(g.rotation.y, f.heading, 0.2);
      // Wings shimmer by flapping very fast.
      const flap = 0.35 + Math.abs(Math.sin(time * 40 + i)) * 0.65;
      g.children.forEach((c) => {
        if (c.name === "wing") c.scale.z = flap;
      });
    });
  });

  return (
    <>
      {flies.map((f, i) => (
        <group key={i} ref={(g) => void (groups.current[i] = g)} position={[-100, 1, -100]}>
          <mesh rotation-z={Math.PI / 2} material={toon(f.color)} castShadow>
            <cylinderGeometry args={[0.02, 0.012, 0.5, 6]} />
          </mesh>
          <mesh position-x={0.27} material={toon(f.color)}>
            <sphereGeometry args={[0.045, 8, 6]} />
          </mesh>
          {[0.08, 0.0].map((x) =>
            [1, -1].map((side) => (
              <mesh key={`${x}${side}`} name="wing" position={[x, 0.01, side * 0.17]} rotation-x={-Math.PI / 2} material={wingMat} castShadow>
                <planeGeometry args={[0.1, 0.34]} />
              </mesh>
            )),
          )}
        </group>
      ))}
    </>
  );
}

/** Now and then a leaf or petal drifts down, lands with a little ripple and floats away. */
function FallingLeaves() {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const geo = useMemo(() => {
    const g = new THREE.CircleGeometry(1, 12);
    g.scale(1, 0.45, 1);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const leaves = useMemo(
    () =>
      Array.from({ length: FALLERS }, (_, i) => ({
        state: "waiting" as "waiting" | "falling" | "floating",
        x: 0,
        y: 6,
        z: 0,
        spin: Math.random() * 6,
        at: 3 + i * 4 + Math.random() * 4,
        landed: 0,
        size: 0.12 + Math.random() * 0.08,
        color: ["#F26B3A", "#F7A8B8", "#5DBB4A", "#F2B33D", "#F7A8B8", "#8ED06A"][i % 6],
      })),
    [],
  );
  const mats = useMemo(
    () => leaves.map((l) => new THREE.MeshToonMaterial({ color: l.color, side: THREE.DoubleSide, transparent: true, gradientMap: toonGradient() })),
    [leaves],
  );
  const tmp = useMemo(() => new THREE.Vector2(), []);

  useFrame((frame, delta) => {
    const time = frame.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    leaves.forEach((l, i) => {
      const g = groups.current[i];
      if (!g) return;
      if (l.state === "waiting") {
        g.visible = false;
        if (time < l.at) return;
        randomSpot(tmp, 0);
        if (isOnIsland(tmp.x, tmp.y, 1.1)) {
          l.at = time + 1;
          return;
        }
        Object.assign(l, { state: "falling", x: tmp.x, z: tmp.y, y: 5 + Math.random() * 2 });
      }
      g.visible = true;
      mats[i].opacity = 1;
      if (l.state === "falling") {
        l.y -= dt * 0.7;
        l.spin += dt * 1.5;
        g.position.set(l.x + Math.sin(l.spin * 1.3) * 0.4, l.y, l.z + Math.cos(l.spin) * 0.25);
        g.rotation.set(Math.sin(l.spin * 2) * 0.6, l.spin, Math.cos(l.spin * 1.7) * 0.5);
        if (l.y <= POND.waterY + 0.03) {
          l.state = "floating";
          l.landed = time;
          l.x = g.position.x;
          l.z = g.position.z;
          addRipple(l.x, l.z, 0.35);
        }
      } else {
        const age = time - l.landed;
        l.x += dt * 0.05;
        g.position.set(l.x, POND.waterY + 0.02 + Math.sin(time * 1.5 + i) * 0.01, l.z);
        g.rotation.set(0, l.spin + age * 0.05, 0);
        if (age > 10) mats[i].opacity = Math.max(0, 1 - (age - 10) / 3);
        if (age > 13) {
          l.state = "waiting";
          l.at = time + 4 + Math.random() * 8;
        }
      }
    });
  });

  return (
    <>
      {leaves.map((l, i) => (
        <group key={i} ref={(g) => void (groups.current[i] = g)} visible={false}>
          <mesh geometry={geo} material={mats[i]} scale={l.size * 2} castShadow renderOrder={2} />
        </group>
      ))}
    </>
  );
}

/** Small surface life: dragonflies and drifting leaves (skipped when reduced motion is on). */
export default function Skimmers() {
  const reduced = useStore((s) => s.reducedMotion);
  if (reduced) return null;
  return (
    <>
      <Dragonflies />
      <FallingLeaves />
    </>
  );
}
