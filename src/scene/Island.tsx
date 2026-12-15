import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { polarGrid } from "./geometry";
import IslandPlants from "./IslandPlants";
import { ISLAND } from "./pondLayout";
import { seededRandom, toonGradient } from "./toon";

const MOSS_COLORS = ["#7CCB57", "#3E9A3A", "#5DBB4A", "#2E8B3E", "#8FD66A"];
const SPECK_COLORS = ["#F2B33D", "#F26B3A"];
const MOSS_COUNT = 420;

/** Irregular outline of the plant island (1 = nominal radius). */
export function islandOutline(theta: number) {
  return 1 + 0.12 * Math.sin(3 * theta + 0.5) + 0.07 * Math.sin(5 * theta + 1.3) + 0.04 * Math.sin(9 * theta + 2.1);
}

/** Height of the mossy mound; it meets the water (y = 0) at d ≈ 0.92. */
export function islandHeight(d: number) {
  return 0.75 * Math.sqrt(Math.max(0, 1 - d * d)) - 0.3;
}

/** Point on the island surface, in the island's local space. */
export function islandPoint(theta: number, d: number): [number, number, number] {
  const r = islandOutline(theta) * d;
  return [Math.cos(theta) * ISLAND.rx * r, islandHeight(d), Math.sin(theta) * ISLAND.rz * r];
}

function Moss() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const rand = seededRandom(21);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < MOSS_COUNT; i++) {
      const theta = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * 0.95;
      const [x, y, z] = islandPoint(theta, d);
      const s = 0.05 + rand() * 0.09;
      dummy.position.set(x, y + s * 0.2, z);
      dummy.scale.set(s, s * 0.55, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const palette = rand() < 0.06 ? SPECK_COLORS : MOSS_COLORS;
      mesh.setColorAt(i, color.set(palette[Math.floor(rand() * palette.length)]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, MOSS_COUNT]} receiveShadow frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshToonMaterial gradientMap={toonGradient()} />
    </instancedMesh>
  );
}

export default function Island() {
  const mound = useMemo(() => polarGrid(18, 72, islandPoint), []);
  // White foam line where the island meets the water.
  const foam = useMemo(
    () =>
      polarGrid(1, 96, (theta, d) => {
        const r = islandOutline(theta) * (0.915 + d * 0.035);
        return [Math.cos(theta) * ISLAND.rx * r, 0.015, Math.sin(theta) * ISLAND.rz * r];
      }),
    [],
  );

  return (
    <group position={[ISLAND.x, 0, ISLAND.z]}>
      <mesh geometry={mound} castShadow receiveShadow>
        <meshToonMaterial color="#4FA83E" gradientMap={toonGradient()} />
      </mesh>
      <mesh geometry={foam} renderOrder={2}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <Moss />
      <IslandPlants />
    </group>
  );
}
