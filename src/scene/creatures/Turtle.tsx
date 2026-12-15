import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../../store/useStore";
import { glowTexture } from "../glowTexture";
import { addRipple, inHeroZone, isOnIsland, POND, view } from "../pondLayout";
import { seededRandom } from "../toon";
import { clickable, toon, turnTowards } from "./common";

const SHELL = "#3E7F45";
const SHELL_TOP = "#6FAF5A";
const SKIN = "#9BCB7A";
const ROCK = "#8FA79E";
const MOSS = "#6FAF5A";

type Phase = "swim" | "surface" | "toRock" | "rest" | "leave";

/** Where the resting rock sits: a quiet corner of the visible pond, away from the hero text. */
function rockSpot(out: THREE.Vector2) {
  const portrait = view.halfWidth < view.halfDepth;
  return portrait
    ? out.set(view.cx - view.halfWidth * 0.55, view.cz - view.halfDepth * 0.08)
    : out.set(view.cx + view.halfWidth * 0.3, view.cz + view.halfDepth * 0.55);
}

/**
 * A turtle that paddles slowly around, comes up for air now and then, and sometimes rests
 * on a rock. Click it to see what I'm building right now.
 */
export default function Turtle() {
  const group = useRef<THREE.Group>(null);
  const rock = useRef<THREE.Group>(null);
  const flippers = useRef<(THREE.Mesh | null)[]>([]);
  const head = useRef<THREE.Mesh>(null);
  const bubble = useRef<THREE.Sprite>(null);
  const rand = useMemo(() => seededRandom(808), []);
  const tmp = useMemo(() => ({ rock: new THREE.Vector2() }), []);
  const s = useRef({
    phase: "swim" as Phase,
    x: 0,
    z: 0,
    y: -1.3,
    heading: 0,
    tx: 0,
    tz: 0,
    timer: 0,
    nextSurface: 14,
    cycles: 0,
    placed: false,
    bubbleAt: -10,
  });
  const bubbleMat = useMemo(
    () => new THREE.SpriteMaterial({ map: glowTexture(), color: "#E9FDFF", transparent: true, depthWrite: false, opacity: 0 }),
    [],
  );

  const pickTarget = () => {
    const st = s.current;
    for (let i = 0; i < 30; i++) {
      const x = view.cx + (rand() - 0.5) * view.halfWidth * 1.5;
      const z = view.cz + (rand() - 0.5) * view.halfDepth * 1.5;
      if (!isOnIsland(x, z, 1.4) && !inHeroZone(x, z, 1)) {
        st.tx = x;
        st.tz = z;
        return;
      }
    }
    st.tx = view.cx;
    st.tz = view.cz - view.halfDepth * 0.3;
  };

  useFrame((frame, delta) => {
    const g = group.current;
    if (!g) return;
    const st = s.current;
    const dt = Math.min(delta, 0.05);
    const time = frame.clock.elapsedTime;
    rockSpot(tmp.rock);
    if (rock.current) rock.current.position.set(tmp.rock.x, POND.waterY, tmp.rock.y);

    if (!st.placed) {
      st.placed = true;
      pickTarget();
      st.x = st.tx;
      st.z = st.tz;
      pickTarget();
    }

    let speed = 0.32;
    let wantY = -1.3;
    st.timer += dt;
    const toward = (tx: number, tz: number) => {
      const dx = tx - st.x;
      const dz = tz - st.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.02) {
        st.heading = turnTowards(st.heading, Math.atan2(-dz, dx), Math.min(1, dt * 1.4));
        const step = Math.min(d, speed * dt);
        st.x += Math.cos(st.heading) * step;
        st.z -= Math.sin(st.heading) * step;
      }
      return d;
    };

    switch (st.phase) {
      case "swim": {
        if (toward(st.tx, st.tz) < 0.4) pickTarget();
        if (st.timer > st.nextSurface) {
          st.timer = 0;
          st.cycles++;
          st.phase = st.cycles % 3 === 0 ? "toRock" : "surface";
        }
        break;
      }
      case "surface": {
        speed = 0.12;
        toward(st.tx, st.tz);
        wantY = st.timer < 5 ? -0.08 : -1.3;
        if (st.timer > 2.2 && st.bubbleAt < time - 6) {
          // A breath: a bubble pops and a little ring spreads.
          st.bubbleAt = time;
          addRipple(st.x + Math.cos(st.heading) * 0.5, st.z - Math.sin(st.heading) * 0.5, 0.45);
        }
        if (st.timer > 7) {
          st.phase = "swim";
          st.timer = 0;
          st.nextSurface = 16 + rand() * 14;
        }
        break;
      }
      case "toRock": {
        wantY = -0.6;
        if (toward(tmp.rock.x, tmp.rock.y) < 0.35) {
          st.phase = "rest";
          st.timer = 0;
          addRipple(st.x, st.z, 0.5);
        }
        break;
      }
      case "rest": {
        wantY = 0.17; // on top of the rock
        st.heading += dt * 0.05;
        if (st.timer > 12) {
          st.phase = "leave";
          st.timer = 0;
          pickTarget();
          addRipple(st.x, st.z, 0.6);
        }
        break;
      }
      case "leave": {
        toward(st.tx, st.tz);
        if (st.timer > 3) {
          st.phase = "swim";
          st.timer = 0;
          st.nextSurface = 16 + rand() * 14;
        }
        break;
      }
    }
    st.y += (wantY - st.y) * Math.min(1, dt * (st.phase === "rest" ? 2 : 0.9));

    g.position.set(st.x, st.y, st.z);
    g.rotation.y = st.heading;

    // Paddle: front flippers sweep in turn with the back ones; slower when resting.
    const pace = st.phase === "rest" ? 0.6 : 3;
    flippers.current.forEach((f, i) => {
      if (!f) return;
      const front = i < 2;
      const side = i % 2 === 0 ? 1 : -1;
      const swing = st.phase === "rest" ? 0 : Math.sin(time * pace + (front ? 0 : Math.PI) + (side > 0 ? 0 : Math.PI * 0.15));
      f.rotation.y = side * (front ? 0.5 : -0.4) + swing * 0.45 * side;
    });
    if (head.current) head.current.position.y = 0.06 + (st.phase === "rest" ? Math.sin(time * 0.8) * 0.03 : 0);

    const age = time - st.bubbleAt;
    if (bubble.current) {
      bubble.current.position.set(st.x + Math.cos(st.heading) * 0.5, 0.05 + age * 0.4, st.z - Math.sin(st.heading) * 0.5);
      bubble.current.scale.setScalar(0.18 + age * 0.12);
    }
    bubbleMat.opacity = age < 1.2 ? 0.9 * (1 - age / 1.2) : 0;
  });

  const onClick = () => {
    useStore.getState().setInfoCard("now");
    useStore.getState().unlock("turtle");
  };

  return (
    <>
      {/* The resting rock, poking just out of the water. */}
      <group ref={rock}>
        <mesh position-y={-0.3} scale={[0.62, 0.48, 0.52]} material={toon(ROCK)} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 1]} />
        </mesh>
        <mesh position={[-0.12, 0.12, 0.1]} scale={[0.3, 0.07, 0.24]} material={toon(MOSS)}>
          <sphereGeometry args={[1, 10, 6]} />
        </mesh>
      </group>

      <group ref={group} position={[-100, -2, -100]}>
        <group {...clickable(onClick)}>
          <mesh scale={[0.55, 0.3, 0.45]} material={toon(SHELL)} castShadow>
            <sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position-y={0.02} scale={[0.4, 0.29, 0.32]} material={toon(SHELL_TOP)}>
            <sphereGeometry args={[1, 6, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position-y={-0.01} scale={[0.52, 0.06, 0.42]} material={toon(SKIN)}>
            <sphereGeometry args={[1, 16, 6]} />
          </mesh>
          <mesh ref={head} position={[0.62, 0.06, 0]} scale={[1.2, 0.9, 1]} material={toon(SKIN)} castShadow>
            <sphereGeometry args={[0.13, 12, 10]} />
          </mesh>
          {[0.7, -0.7].map((zz) => (
            <mesh key={zz} position={[0.7, 0.12, zz * 0.09]} material={toon("#1E1E1E")}>
              <sphereGeometry args={[0.025, 6, 6]} />
            </mesh>
          ))}
          {[
            [0.3, 0.38],
            [0.3, -0.38],
            [-0.3, 0.34],
            [-0.3, -0.34],
          ].map(([x, z], i) => (
            <mesh
              key={i}
              ref={(m) => void (flippers.current[i] = m)}
              position={[x, 0, z]}
              scale={i < 2 ? [0.3, 0.04, 0.13] : [0.2, 0.04, 0.11]}
              material={toon(SKIN)}
              castShadow
            >
              <sphereGeometry args={[1, 10, 6]} />
            </mesh>
          ))}
          <mesh position={[-0.55, 0, 0]} rotation-z={Math.PI / 2} material={toon(SKIN)}>
            <coneGeometry args={[0.05, 0.16, 6]} />
          </mesh>
          <mesh scale={[0.8, 0.45, 0.6]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        </group>
      </group>
      <sprite ref={bubble} material={bubbleMat} renderOrder={4} />
    </>
  );
}
