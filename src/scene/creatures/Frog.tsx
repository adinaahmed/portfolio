import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { croak } from "../../audio/ambient";
import { useStore } from "../../store/useStore";
import { nextFunFact } from "../../ui/funFacts";
import { addRipple, inHeroZone, livePads, POND } from "../pondLayout";
import { clickable, SpeechBubble, toon, turnTowards } from "./common";

const GREEN = "#5DBB4A";
const DARK = "#2E8B3E";
const BELLY = "#C9E8A0";
const HOP_TIME = 0.9;

/**
 * A frog sitting on a lily pad, hopping to another pad now and then. Click it to hear a
 * croak (if sound is on) and a fun fact.
 */
export default function Frog() {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const [bubble, setBubble] = useState({ text: null as string | null, stamp: 0 });
  const s = useRef({ pad: -1, from: -1, hopStart: -10, nextHop: 6, heading: 0, offX: 0.1, offZ: 0.1 });

  const choosePad = (exclude: number) => {
    const options = livePads
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => i !== exclude && !inHeroZone(p.x, p.z, 1.2) && p.radius >= 0.55);
    if (!options.length) return exclude;
    if (exclude >= 0) {
      // Prefer a nearby pad: frogs hop, they don't fly.
      const cur = livePads[exclude];
      options.sort((a, b) => Math.hypot(a.p.x - cur.x, a.p.z - cur.z) - Math.hypot(b.p.x - cur.x, b.p.z - cur.z));
      return options[Math.floor(Math.random() * Math.min(3, options.length))].i;
    }
    return options[Math.floor(Math.random() * options.length)].i;
  };

  useFrame((frame) => {
    const g = group.current;
    if (!g || !livePads.length) return;
    const st = s.current;
    const time = frame.clock.elapsedTime;
    if (st.pad < 0 || st.pad >= livePads.length) st.pad = choosePad(-1);
    if (st.pad < 0) return;

    if (time > st.nextHop && time - st.hopStart > HOP_TIME) {
      const next = choosePad(st.pad);
      if (next !== st.pad) {
        st.from = st.pad;
        st.pad = next;
        st.hopStart = time;
      }
      st.nextHop = time + 8 + Math.random() * 8;
    }

    const to = livePads[st.pad];
    const k = (time - st.hopStart) / HOP_TIME;
    let x = to.x + st.offX;
    let z = to.z + st.offZ;
    let y = POND.waterY + 0.1;
    if (k < 1 && st.from >= 0) {
      const from = livePads[st.from];
      const e = k * k * (3 - 2 * k);
      x = THREE.MathUtils.lerp(from.x + st.offX, x, e);
      z = THREE.MathUtils.lerp(from.z + st.offZ, z, e);
      y += Math.sin(Math.PI * k) * 0.9;
      st.heading = Math.atan2(-(to.z - from.z), to.x - from.x);
      if (body.current) body.current.scale.set(1, 1 + Math.sin(Math.PI * k) * 0.25, 1);
      if (k > 0.97 && st.from >= 0) {
        addRipple(to.x, to.z, 0.55); // landing splash
        st.from = -1;
      }
    } else {
      // Sit, breathe, and look around now and then.
      st.heading = turnTowards(st.heading, st.heading + Math.sin(time * 0.3) * 0.3, 0.01);
      if (body.current) body.current.scale.set(1, 1 + Math.sin(time * 3) * 0.03, 1);
    }
    g.position.set(x, y + Math.sin(time * 1.1) * 0.015, z);
    g.rotation.y = st.heading;
  });

  const onClick = () => {
    if (useStore.getState().soundOn) croak();
    const fact = nextFunFact();
    setBubble({ text: `${fact.icon} ${fact.text}`, stamp: Date.now() });
    useStore.getState().unlock("frog");
    // A little jump of surprise.
    if (body.current) body.current.position.y = 0.15;
    window.setTimeout(() => body.current && (body.current.position.y = 0), 180);
  };

  return (
    <group ref={group} position={[-100, 0, -100]}>
      <group ref={body} {...clickable(onClick)}>
        <mesh position-y={0.12} scale={[0.26, 0.17, 0.22]} material={toon(GREEN)} castShadow>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
        <mesh position={[0.08, 0.06, 0]} scale={[0.2, 0.08, 0.17]} material={toon(BELLY)}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
        {/* Bulging eyes. */}
        {[1, -1].map((side) => (
          <group key={side} position={[0.13, 0.27, side * 0.1]}>
            <mesh material={toon(GREEN)}>
              <sphereGeometry args={[0.065, 10, 8]} />
            </mesh>
            <mesh position={[0.02, 0.025, 0]} material={toon("#FFFFFF")}>
              <sphereGeometry args={[0.045, 10, 8]} />
            </mesh>
            <mesh position={[0.045, 0.04, 0]} material={toon("#1E1E1E")}>
              <sphereGeometry args={[0.022, 6, 6]} />
            </mesh>
          </group>
        ))}
        {/* Folded back legs and little front feet. */}
        {[1, -1].map((side) => (
          <group key={side}>
            <mesh position={[-0.12, 0.06, side * 0.2]} scale={[0.17, 0.07, 0.08]} rotation-y={side * 0.4} material={toon(DARK)} castShadow>
              <sphereGeometry args={[1, 10, 6]} />
            </mesh>
            <mesh position={[0.2, 0.02, side * 0.12]} scale={[0.07, 0.03, 0.05]} material={toon(DARK)}>
              <sphereGeometry args={[1, 8, 6]} />
            </mesh>
          </group>
        ))}
        <mesh scale={[0.45, 0.4, 0.4]} position-y={0.15}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
      <SpeechBubble text={bubble.text} stamp={bubble.stamp} y={0.75} seconds={6} />
    </group>
  );
}
