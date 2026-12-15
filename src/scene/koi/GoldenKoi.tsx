import { useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { ui } from "../../data/portfolio";
import { useStore } from "../../store/useStore";
import { downloadCv } from "../../ui/download";
import { atSurface } from "../dive";
import { glowTexture } from "../glowTexture";
import { addRipple, view } from "../pondLayout";
import GlowHalo from "./GlowHalo";
import { koiBodyGeometry, koiFinGeometry } from "./koiGeometry";
import { createBodyMaterial, createDepthMaterial, createFinMaterial, createKoiUniforms } from "./koiMaterials";

const MIN_WAIT = 45;
const MAX_WAIT = 90;
const CROSS_TIME = 15; // seconds to swim across the view
const SPARKS = 40;
const TRAIL = 36; // glitter left behind while it swims
const TRAIL_LIFE = 1.4;

type Phase = "hidden" | "swimming" | "caught";

/**
 * A rare golden koi that crosses the pond every 45-90 seconds. Catching it (click / tap)
 * downloads the CV with a celebratory splash.
 */
export default function GoldenKoi() {
  const group = useRef<THREE.Group>(null);
  const sparks = useRef<THREE.Points>(null);
  const uniforms = useMemo(() => createKoiUniforms(), []);
  const body = useMemo(() => {
    // Brighter and warmer than the featured (Ogon) project koi, so it reads as something special.
    const m = createBodyMaterial("ogon", 3.3, uniforms);
    m.emissive.set("#FFD45E");
    m.emissiveIntensity = 1.05;
    return m;
  }, [uniforms]);
  const fins = useMemo(() => createFinMaterial("ogon", uniforms), [uniforms]);
  const bodyDepth = useMemo(() => createDepthMaterial(uniforms, false), [uniforms]);
  const finDepth = useMemo(() => createDepthMaterial(uniforms, true), [uniforms]);
  const bodyGeo = useMemo(() => koiBodyGeometry(), []);
  const finGeo = useMemo(() => koiFinGeometry(), []);
  const [visible, setVisible] = useState(false);

  const state = useRef({
    phase: "hidden" as Phase,
    nextAt: MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT),
    start: 0,
    from: new THREE.Vector2(),
    to: new THREE.Vector2(),
    x: 0,
    z: 0,
    heading: 0,
    caughtAt: 0,
    now: 0,
  });

  const sparkGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    return g;
  }, []);
  const sparkDirs = useMemo(
    () => Array.from({ length: SPARKS }, () => new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.3, Math.random() - 0.5).normalize()),
    [],
  );
  const sparkMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: glowTexture(),
        color: "#FFD36B",
        size: 0.35,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const trail = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    return { geometry: g, born: new Float32Array(TRAIL).fill(-100), next: 0, lastEmit: 0 };
  }, []);
  const trailMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: glowTexture(),
        size: 0.28,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const spawn = (time: number) => {
    const s = state.current;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const zA = view.cz + (Math.random() - 0.5) * view.halfDepth * 1.1;
    const zB = view.cz + (Math.random() - 0.5) * view.halfDepth * 1.1;
    s.from.set(view.cx - dir * (view.halfWidth + 1.5), zA);
    s.to.set(view.cx + dir * (view.halfWidth + 1.5), zB);
    s.start = time;
    s.phase = "swimming";
    setVisible(true);
  };

  useFrame((frame, delta) => {
    const time = frame.clock.elapsedTime;
    const s = state.current;
    s.now = time;
    uniforms.uTime.value = time;

    if (s.phase === "hidden") {
      if (time < s.nextAt) return;
      // Only appear while someone is looking at the pond surface with nothing else open.
      if (!atSurface() || useStore.getState().selectedProjectId || document.hidden) {
        s.nextAt = time + 5;
        return;
      }
      spawn(time);
    }

    const g = group.current;
    if (!g) return;

    if (s.phase === "swimming") {
      const t = (time - s.start) / CROSS_TIME;
      if (t >= 1) {
        s.phase = "hidden";
        s.nextAt = time + MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT);
        setVisible(false);
        return;
      }
      const dx = s.to.x - s.from.x;
      const dz = s.to.y - s.from.y;
      const len = Math.hypot(dx, dz);
      // Weave gently side to side along the way.
      const weave = Math.sin(t * Math.PI * 3) * 0.9;
      const nx = -dz / len;
      const nz = dx / len;
      const x = s.from.x + dx * t + nx * weave;
      const z = s.from.y + dz * t + nz * weave;
      const vx = (x - s.x) / Math.max(delta, 1e-3);
      const vz = (z - s.z) / Math.max(delta, 1e-3);
      if (Math.hypot(vx, vz) > 0.05) s.heading = Math.atan2(-vz, vx);
      s.x = x;
      s.z = z;
      g.position.set(x, -0.45 + Math.sin(time * 1.3) * 0.08, z);
      g.rotation.y = s.heading;
      uniforms.uSwimPhase.value += delta * 7;
      uniforms.uSwimAmp.value = 0.12;
      sparkMat.opacity = 0;
      if (time - trail.lastEmit > 0.07) {
        trail.lastEmit = time;
        const i = trail.next;
        trail.next = (trail.next + 1) % TRAIL;
        trail.born[i] = time;
        // From around the tail, a little scattered.
        const tx = x - Math.cos(s.heading) * 0.9 + (Math.random() - 0.5) * 0.35;
        const tz = z + Math.sin(s.heading) * 0.9 + (Math.random() - 0.5) * 0.35;
        (trail.geometry.attributes.position as THREE.BufferAttribute).setXYZ(i, tx, -0.25 + Math.random() * 0.2, tz);
      }
    }
    // Glitter fades (and twinkles) as it ages.
    const tc = trail.geometry.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < TRAIL; i++) {
      const age = time - trail.born[i];
      const k = age < TRAIL_LIFE ? (1 - age / TRAIL_LIFE) * (0.6 + 0.4 * Math.sin(time * 18 + i * 2.1)) : 0;
      tc.setXYZ(i, k * 1.0, k * 0.85, k * 0.45);
    }
    tc.needsUpdate = true;
    trail.geometry.attributes.position.needsUpdate = true;

    if (s.phase === "caught") {
      const age = time - s.caughtAt;
      // Dart down and away, leaving a burst of sparkles behind.
      g.position.y -= delta * 1.8;
      g.position.x += Math.cos(s.heading) * delta * 4;
      g.position.z -= Math.sin(s.heading) * delta * 4;
      uniforms.uSwimPhase.value += delta * 16;
      uniforms.uSwimAmp.value = 0.18;
      const pos = sparkGeo.attributes.position as THREE.BufferAttribute;
      sparkDirs.forEach((d, i) => {
        const r = age * (1.6 + (i % 5) * 0.3);
        pos.setXYZ(i, s.x + d.x * r, Math.max(0, d.y * r * 1.2 - age * age * 0.8), s.z + d.z * r);
      });
      pos.needsUpdate = true;
      sparkMat.opacity = Math.max(0, 1 - age / 1.6);
      if (age > 1.8) {
        s.phase = "hidden";
        s.nextAt = time + MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT);
        setVisible(false);
      }
    }
  });

  const onCatch = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const s = state.current;
    if (s.phase !== "swimming") return;
    s.phase = "caught";
    s.caughtAt = s.now;
    document.body.style.cursor = "";
    addRipple(s.x, s.z, 1.2);
    window.setTimeout(() => addRipple(s.x + 0.4, s.z - 0.3, 0.9), 180);
    window.setTimeout(() => addRipple(s.x - 0.5, s.z + 0.2, 0.8), 360);
    downloadCv();
    useStore.getState().pushToast(ui.goldenKoiCaught, "✨");
    useStore.getState().unlock("golden");
  };

  return (
    <>
      <group ref={group} visible={visible} scale={1.35}>
        <mesh geometry={bodyGeo} material={body} customDepthMaterial={bodyDepth} castShadow />
        <mesh geometry={finGeo} material={fins} customDepthMaterial={finDepth} castShadow />
        <group scale={1.35}>
          <GlowHalo />
        </group>
        {visible && (
          <mesh
            position-x={-0.1}
            scale={[1.3, 0.6, 0.8]}
            onClick={onCatch}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => (document.body.style.cursor = "")}
          >
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        )}
      </group>
      <points geometry={trail.geometry} material={trailMat} visible={visible} frustumCulled={false} renderOrder={5} />
      <points ref={sparks} geometry={sparkGeo} material={sparkMat} visible={visible} frustumCulled={false} renderOrder={5} />
    </>
  );
}
