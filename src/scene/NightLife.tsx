import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ambience } from "./ambience";
import { glowTexture } from "./glowTexture";
import { ISLAND, isOnIsland, POND } from "./pondLayout";
import { seededRandom, toonGradient } from "./toon";

const LANTERNS = 6;
const FIREFLIES = 70;
const WARM = "#FFB35C";

/** Paper lanterns floating on the pond at night, each with a warm pool of light on the water. */
function FloatingLanterns() {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const root = useRef<THREE.Group>(null);
  const paths = useMemo(() => {
    const rand = seededRandom(77);
    return Array.from({ length: LANTERNS }, (_, i) => {
      let cx = 0;
      let cz = 0;
      do {
        cx = (rand() - 0.5) * 16;
        cz = (rand() - 0.5) * 9;
      } while (isOnIsland(cx, cz, 1.6));
      return { cx, cz, r: 0.6 + rand() * 1.2, speed: (0.03 + rand() * 0.04) * (i % 2 ? 1 : -1), phase: rand() * 6.3 };
    });
  }, []);
  const paper = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color: "#FFE9C4",
        emissive: WARM,
        emissiveIntensity: 1.2,
        gradientMap: toonGradient(),
      }),
    [],
  );
  const wood = useMemo(() => new THREE.MeshToonMaterial({ color: "#5A3A2A", gradientMap: toonGradient() }), []);
  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({ map: glowTexture(), color: WARM, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    [],
  );
  const poolMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTexture(),
        color: "#FF9F45",
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state) => {
    const n = ambience.night;
    if (root.current) root.current.visible = n > 0.01;
    if (n <= 0.01) return;
    const t = state.clock.elapsedTime;
    const flicker = 0.92 + Math.sin(t * 9.1) * 0.05 + Math.sin(t * 5.3) * 0.03;
    paper.emissiveIntensity = 1.3 * n * flicker;
    glowMat.opacity = 0.75 * n * flicker;
    poolMat.opacity = 0.45 * n * flicker;
    paths.forEach((p, i) => {
      const g = groups.current[i];
      if (!g) return;
      const a = p.phase + t * p.speed;
      // Rises out of the water as night falls.
      g.position.set(p.cx + Math.cos(a) * p.r, POND.waterY - 0.5 + n * 0.5 + Math.sin(t * 1.2 + p.phase) * 0.03, p.cz + Math.sin(a) * p.r);
      g.rotation.y = a * 0.5;
    });
  });

  return (
    <group ref={root} visible={false}>
      {paths.map((_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <mesh position-y={0.06} material={wood}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 8]} />
          </mesh>
          <mesh position-y={0.26} material={paper}>
            <cylinderGeometry args={[0.2, 0.17, 0.34, 8]} />
          </mesh>
          {/* Paper top, glowing too: from above you look straight into the light. */}
          <mesh position-y={0.47} material={paper}>
            <coneGeometry args={[0.19, 0.12, 8]} />
          </mesh>
          <mesh position-y={0.43} rotation-x={Math.PI / 2} material={wood}>
            <torusGeometry args={[0.18, 0.018, 6, 16]} />
          </mesh>
          <sprite position-y={0.55} scale={1.7} material={glowMat} renderOrder={4} />
          <mesh rotation-x={-Math.PI / 2} position-y={0.02} scale={2.6} material={poolMat} renderOrder={3}>
            <planeGeometry />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Blinking fireflies drifting over the island and the pond edges at night. */
function Fireflies() {
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(91);
    const pos = new Float32Array(FIREFLIES * 3);
    const phase = new Float32Array(FIREFLIES);
    for (let i = 0; i < FIREFLIES; i++) {
      const nearIsland = i < FIREFLIES * 0.55;
      const x = nearIsland ? ISLAND.x + (rand() - 0.5) * ISLAND.rx * 2.6 : (rand() - 0.5) * 22;
      const z = nearIsland ? ISLAND.z + (rand() - 0.5) * ISLAND.rz * 2.6 : (rand() - 0.5) * 13;
      pos.set([x, 0.4 + rand() * 2.2, z], i * 3);
      phase[i] = rand() * 100;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uNight: { value: 0 }, uMap: { value: glowTexture() }, uScale: { value: 1 } },
      vertexShader: `
        uniform float uTime; uniform float uScale;
        attribute float aPhase;
        varying float vBlink;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.4 + aPhase) * 0.6;
          p.z += cos(uTime * 0.33 + aPhase * 1.7) * 0.6;
          p.y += sin(uTime * 0.9 + aPhase * 0.5) * 0.25;
          vBlink = pow(max(0.0, sin(uTime * 1.3 + aPhase)), 3.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uScale * (0.35 + vBlink * 0.25) * 300.0 / -mv.z;
        }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform float uNight;
        varying float vBlink;
        void main() {
          float a = texture2D(uMap, gl_PointCoord).a * (0.25 + vBlink * 0.75) * uNight;
          gl_FragColor = vec4(vec3(1.0, 0.92, 0.45) * a, a);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, []);

  useFrame((state) => {
    const n = ambience.night;
    if (ref.current) ref.current.visible = n > 0.01;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uNight.value = n;
    material.uniforms.uScale.value = state.gl.getPixelRatio();
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} visible={false} renderOrder={5} />;
}

export default function NightLife() {
  return (
    <>
      <FloatingLanterns />
      <Fireflies />
    </>
  );
}
