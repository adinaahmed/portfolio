import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ambience } from "../ambience";
import { FLOOR_STATIONS, floorHeightAt } from "../dive";
import { glowTexture } from "../glowTexture";
import { toonGradient } from "../toon";
import Stone from "./Stone";

const STONE = "#AFC3BA";
const FLAME = "#FFB347";

/**
 * Contact: a small stone shrine with a lantern (a tōrō built from simple shapes) that glows
 * softly by day and brightly at night.
 */
export default function Shrine() {
  const st = FLOOR_STATIONS.contact;
  const y = floorHeightAt(st.x, st.z) + 0.35;
  const light = useRef<THREE.PointLight>(null);
  const glow = useRef<THREE.Sprite>(null);
  const stone = useMemo(() => new THREE.MeshToonMaterial({ color: STONE, gradientMap: toonGradient() }), []);
  const roof = useMemo(() => new THREE.MeshToonMaterial({ color: "#7E968F", gradientMap: toonGradient() }), []);
  const fire = useMemo(
    () => new THREE.MeshToonMaterial({ color: "#FFE2A8", emissive: FLAME, emissiveIntensity: 0.6, gradientMap: toonGradient() }),
    [],
  );
  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: FLAME,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state) => {
    const n = ambience.night;
    const flicker = 1 + Math.sin(state.clock.elapsedTime * 7.3) * 0.04 + Math.sin(state.clock.elapsedTime * 13.1) * 0.03;
    if (light.current) light.current.intensity = (2.5 + n * 5) * flicker;
    fire.emissiveIntensity = (0.55 + n * 1.2) * flicker;
    glowMat.opacity = (0.18 + n * 0.45) * flicker;
    if (glow.current) glow.current.scale.setScalar(1.6 + n * 2.2);
  });

  // Hexagonal stone parts, stacked bottom to top.
  const parts: [number, number, number, number][] = [
    // radiusTop, radiusBottom, height, y
    [0.62, 0.72, 0.22, 0.11],
    [0.24, 0.3, 1.25, 0.84],
    [0.62, 0.5, 0.2, 1.56],
  ];

  return (
    <group>
      <Stone x={st.x} z={st.z} width={3.4} depth={2.6} height={0.35} color="#9FB6AD" variant={4} />
      <group position={[st.x, y, st.z]}>
        {parts.map(([rt, rb, h, py], i) => (
          <mesh key={i} position-y={py} material={stone} castShadow receiveShadow>
            <cylinderGeometry args={[rt, rb, h, 6]} />
          </mesh>
        ))}
        {/* Fire box: a glowing core with four stone corner posts. */}
        <mesh position-y={1.96} material={fire}>
          <boxGeometry args={[0.6, 0.5, 0.6]} />
        </mesh>
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <mesh key={`${sx}${sz}`} position={[sx * 0.32, 1.96, sz * 0.32]} material={stone} castShadow>
              <boxGeometry args={[0.12, 0.52, 0.12]} />
            </mesh>
          )),
        )}
        <mesh position-y={2.45} material={roof} castShadow>
          <coneGeometry args={[0.92, 0.5, 6]} />
        </mesh>
        <mesh position-y={2.78} material={roof} castShadow>
          <sphereGeometry args={[0.14, 10, 8]} />
        </mesh>
        <pointLight ref={light} position-y={1.96} color={FLAME} intensity={5} distance={10} decay={1.6} />
        <sprite ref={glow} position-y={1.96} material={glowMat} renderOrder={4} />
      </group>
      {/* Stepping stones leading up to the shrine. */}
      {[
        [-0.3, 2.1, 0.9],
        [0.35, 3.0, 0.8],
        [-0.2, 3.9, 0.75],
      ].map(([dx, dz, s], i) => (
        <Stone key={i} x={st.x + dx} z={st.z + dz} width={s * 1.2} depth={s} height={0.16} color={STONE} variant={i} />
      ))}
      <Stone x={st.x - 2.4} z={st.z - 0.6} width={1.1} depth={0.9} height={0.7} color="#93ADA6" variant={1} />
      <Stone x={st.x + 2.3} z={st.z - 1.1} width={0.9} depth={0.8} height={0.5} color="#A6BEB5" variant={3} />
    </group>
  );
}
