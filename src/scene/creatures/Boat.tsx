import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { characters } from "../../data/portfolio";
import { useStore } from "../../store/useStore";
import { scrollToSection } from "../../ui/scroll";
import { ambience } from "../ambience";
import { atSurface } from "../dive";
import { glowTexture } from "../glowTexture";
import { addRipple, boat, POND, view } from "../pondLayout";
import { clickable, SpeechBubble, toon, turnTowards } from "./common";

const WOOD = "#B9764A";
const WOOD_DARK = "#80492C";
const SKIN = "#F2C6A4";
const HAIR = "#2B1B17";
const TOP = "#E8452C";
const LANTERN = "#FFB35C";

/** Lazy loop across the upper part of the pond, away from the island and the hero text. */
function pathPoint(u: number, out: THREE.Vector2) {
  const portrait = view.halfWidth < view.halfDepth;
  const cx = view.cx - view.halfWidth * (portrait ? 0.35 : 0.2);
  const cz = view.cz - view.halfDepth * (portrait ? 0.45 : 0.45);
  const rx = view.halfWidth * (portrait ? 0.4 : 0.5);
  const rz = view.halfDepth * (portrait ? 0.2 : 0.22);
  return out.set(cx + Math.cos(u) * rx, cz + Math.sin(u) * rz + Math.sin(u * 3) * 0.25);
}

/** One oar: pivots at the oarlock, sweeps back and dips into the water. */
function Oar({ side }: { side: 1 | -1 }) {
  return (
    <group position={[0.05, 0.22, side * 0.4]}>
      <group name={`oar-${side}`}>
        <mesh position={[0, 0, side * 0.55]} rotation-x={Math.PI / 2} material={toon(WOOD_DARK)} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 1.1, 6]} />
        </mesh>
        <mesh position={[0, -0.02, side * 1.08]} material={toon(WOOD)} castShadow>
          <boxGeometry args={[0.16, 0.025, 0.3]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Adina rowing a little wooden boat across the pond. Its wake nudges the lily pads and the
 * koi dive out of its way. Click it to say hi and go to the About section.
 */
export default function Boat() {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const lanternRef = useRef<THREE.Group>(null);
  const [bubble, setBubble] = useState({ text: null as string | null, stamp: 0 });
  const state = useRef({ u: Math.PI * 0.8, heading: 0, lastWake: 0, rowPhase: 0, placed: false });
  const tmp = useMemo(() => ({ p: new THREE.Vector2(), q: new THREE.Vector2() }), []);
  const glow = useMemo(
    () =>
      new THREE.SpriteMaterial({ map: glowTexture(), color: LANTERN, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }),
    [],
  );
  const lanternPaper = toon("#FFE9C4", LANTERN);

  useFrame((frame, delta) => {
    const g = group.current;
    if (!g) return;
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    const time = frame.clock.elapsedTime;
    const reduced = useStore.getState().reducedMotion;

    s.u += dt * (reduced ? 0.06 : 0.11);
    pathPoint(s.u, tmp.p);
    pathPoint(s.u + 0.02, tmp.q);
    const goal = Math.atan2(-(tmp.q.y - tmp.p.y), tmp.q.x - tmp.p.x);
    s.heading = s.placed ? turnTowards(s.heading, goal, Math.min(1, dt * 2)) : goal;
    s.placed = true;

    g.position.set(tmp.p.x, POND.waterY + 0.02 + Math.sin(time * 1.4) * 0.02, tmp.p.y);
    g.rotation.set(Math.sin(time * 1.1) * 0.03, s.heading, Math.cos(time * 1.3) * 0.025);

    boat.x = tmp.p.x;
    boat.z = tmp.p.y;
    boat.heading = s.heading;
    boat.active = atSurface();

    // Rowing: both oars sweep together; the body leans into each stroke.
    s.rowPhase += dt * 2.2;
    const stroke = Math.sin(s.rowPhase);
    for (const side of [1, -1] as const) {
      const oar = g.getObjectByName(`oar-${side}`);
      if (oar) {
        oar.rotation.y = side * stroke * 0.45;
        oar.rotation.x = side * (0.18 + Math.max(0, Math.cos(s.rowPhase)) * 0.2);
      }
    }
    if (body.current) body.current.rotation.z = stroke * 0.12;

    // A soft wake behind the boat.
    if (time - s.lastWake > 1.1 && boat.active) {
      s.lastWake = time;
      addRipple(tmp.p.x - Math.cos(s.heading) * 1.1, tmp.p.y + Math.sin(s.heading) * 1.1, 0.35);
    }

    // At night she holds up a glowing lantern.
    const n = ambience.night;
    if (lanternRef.current) lanternRef.current.visible = n > 0.02;
    lanternPaper.emissiveIntensity = 1.3 * n;
    glow.opacity = 0.85 * n * (0.92 + Math.sin(time * 8) * 0.06);
  });

  const onClick = () => {
    setBubble({ text: characters.boatGreeting, stamp: Date.now() });
    window.setTimeout(() => scrollToSection("about"), 1400);
  };

  return (
    <group ref={group} position={[-100, 0, -100]}>
      <group {...clickable(onClick)}>
        {/* Hull: the lower half of a stretched sphere, with a darker inside. */}
        <mesh scale={[1.15, 0.42, 0.5]} material={toon(WOOD)} castShadow>
          <sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        </mesh>
        <mesh position-y={0.005} rotation-x={-Math.PI / 2} scale={[1.08, 0.44, 1]} material={toon(WOOD_DARK)}>
          <circleGeometry args={[1, 28]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} material={toon(WOOD)} castShadow>
          <boxGeometry args={[0.22, 0.04, 0.88]} />
        </mesh>
        {/* Adina, seated, rowing. */}
        <group ref={body} position={[0, 0.06, 0]}>
          <mesh position-y={0.24} material={toon(TOP)} castShadow>
            <coneGeometry args={[0.2, 0.42, 10]} />
          </mesh>
          <mesh position-y={0.52} material={toon(SKIN)} castShadow>
            <sphereGeometry args={[0.15, 14, 12]} />
          </mesh>
          <mesh position={[-0.03, 0.56, 0]} scale={[1.05, 0.95, 1.05]} material={toon(HAIR)} castShadow>
            <sphereGeometry args={[0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          </mesh>
          <mesh position={[-0.08, 0.68, 0]} material={toon(HAIR)} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
          </mesh>
          {/* Arms reaching to the oars. */}
          {[1, -1].map((side) => (
            <mesh key={side} position={[0.06, 0.3, side * 0.2]} rotation-x={side * 1.1} material={toon(TOP)}>
              <cylinderGeometry args={[0.04, 0.04, 0.32, 6]} />
            </mesh>
          ))}
        </group>
        <Oar side={1} />
        <Oar side={-1} />
        {/* Night lantern on a little pole at the bow. */}
        <group ref={lanternRef} position={[0.75, 0.05, 0]} visible={false}>
          <mesh position-y={0.25} material={toon(WOOD_DARK)}>
            <cylinderGeometry args={[0.015, 0.015, 0.5, 5]} />
          </mesh>
          <mesh position-y={0.55} material={lanternPaper}>
            <cylinderGeometry args={[0.09, 0.08, 0.16, 8]} />
          </mesh>
          <sprite position-y={0.55} scale={1.6} material={glow} renderOrder={4} />
        </group>
        {/* Bigger invisible target, easier to click or tap. */}
        <mesh scale={[1.4, 0.8, 0.8]} position-y={0.3}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
      <SpeechBubble text={bubble.text} stamp={bubble.stamp} y={1.3} seconds={3} />
    </group>
  );
}
