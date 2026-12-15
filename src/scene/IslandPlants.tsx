import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { leafGeometry } from "./geometry";
import { islandPoint } from "./Island";
import { seededRandom, toonGradient } from "./toon";

const LEAF_COLORS = ["#5DBB4A", "#7ED35F", "#8FD96C", "#4AA63D"];

interface LeafSpec {
  pos: [number, number, number];
  yaw: number;
  tilt: number;
  scale: number;
  color: string;
}

interface FlowerSpec {
  theta: number;
  d: number;
  scale: number;
  outer: string;
  inner: string;
}

// Rosettes sit mostly on the side of the island that faces the pond (lower-left on screen).
const ROSETTES: [number, number][] = [
  [2.1, 0.55], [2.9, 0.62], [3.6, 0.5], [4.4, 0.55], [1.5, 0.45], [2.6, 0.2],
  [3.4, 0.28], [0.6, 0.4], [5.3, 0.4], [4.0, 0.78], [1.9, 0.78], [0.2, 0.7],
];

const FLOWERS: FlowerSpec[] = [
  { theta: 2.55, d: 0.42, scale: 1.5, outer: "#E8452C", inner: "#F26B3A" },
  { theta: 3.75, d: 0.36, scale: 1.3, outer: "#F26B3A", inner: "#F7A04B" },
  { theta: 1.75, d: 0.66, scale: 1.1, outer: "#F26B3A", inner: "#F7A04B" },
  { theta: 4.6, d: 0.68, scale: 1.0, outer: "#E8452C", inner: "#F26B3A" },
];

function buildLeaves(): LeafSpec[] {
  const rand = seededRandom(3);
  const leaves: LeafSpec[] = [];
  const pick = () => LEAF_COLORS[Math.floor(rand() * LEAF_COLORS.length)];
  for (const [theta, d] of ROSETTES) {
    const pos = islandPoint(theta, d);
    const count = 5 + Math.floor(rand() * 3);
    const spin = rand() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      leaves.push({
        pos,
        yaw: spin + (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.3,
        tilt: 0.3 + rand() * 0.35,
        scale: 0.8 + rand() * 0.5,
        color: pick(),
      });
    }
  }
  // Leaves along the rim lean out over the water.
  for (let i = 0; i < 18; i++) {
    const theta = (i / 18) * Math.PI * 2 + rand() * 0.2;
    leaves.push({
      pos: islandPoint(theta, 0.82),
      yaw: -theta + (rand() - 0.5) * 0.5,
      tilt: 0.08 + rand() * 0.12,
      scale: 1.0 + rand() * 0.35,
      color: pick(),
    });
  }
  return leaves;
}

/** Adds a gentle breeze sway to instanced leaves/petals (stronger towards the tip). */
function useSwayMaterial(time: { value: number }, strength: number) {
  return useMemo(() => {
    const m = new THREE.MeshToonMaterial({ gradientMap: toonGradient(), vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          float swayPhase = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3 + float(gl_InstanceID) * 0.37;
          transformed.y += sin(uTime * 1.2 + swayPhase) * ${strength.toFixed(3)} * transformed.x * transformed.x;`,
        );
    };
    return m;
  }, [time, strength]);
}

export default function IslandPlants() {
  const leaves = useMemo(buildLeaves, []);
  const leafGeo = useMemo(() => leafGeometry({ length: 1.15, width: 0.4, fold: 0.4, droop: 0.3 }), []);
  const petalGeo = useMemo(() => leafGeometry({ length: 0.6, width: 0.22, fold: 0.6, droop: -0.35, rows: 6 }), []);
  const time = useMemo(() => ({ value: 0 }), []);
  const leafMat = useSwayMaterial(time, 0.05);
  const petalMat = useSwayMaterial(time, 0.02);

  const leafRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);
  const petalCount = FLOWERS.length * 20;

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const leafMesh = leafRef.current!;
    leaves.forEach((leaf, i) => {
      dummy.position.set(...leaf.pos);
      dummy.rotation.set(0, leaf.yaw, leaf.tilt, "YZX");
      dummy.scale.setScalar(leaf.scale);
      dummy.updateMatrix();
      leafMesh.setMatrixAt(i, dummy.matrix);
      leafMesh.setColorAt(i, color.set(leaf.color));
    });
    leafMesh.instanceMatrix.needsUpdate = true;
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;

    const petalMesh = petalRef.current!;
    const centerMesh = centerRef.current!;
    let p = 0;
    FLOWERS.forEach((f, fi) => {
      const [x, y, z] = islandPoint(f.theta, f.d);
      const base = y + 0.28 * f.scale;
      const rings = [
        { n: 11, tilt: 0.45, scale: 1, color: f.outer, offset: 0 },
        { n: 9, tilt: 0.95, scale: 0.72, color: f.inner, offset: 0.35 },
      ];
      for (const ring of rings) {
        for (let i = 0; i < ring.n; i++) {
          dummy.position.set(x, base, z);
          dummy.rotation.set(0, ring.offset + (i / ring.n) * Math.PI * 2, ring.tilt, "YZX");
          dummy.scale.setScalar(f.scale * ring.scale);
          dummy.updateMatrix();
          petalMesh.setMatrixAt(p, dummy.matrix);
          petalMesh.setColorAt(p, color.set(ring.color));
          p++;
        }
      }
      dummy.position.set(x, base + 0.04 * f.scale, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.13 * f.scale, 0.08 * f.scale, 0.13 * f.scale);
      dummy.updateMatrix();
      centerMesh.setMatrixAt(fi, dummy.matrix);
    });
    petalMesh.count = p;
    petalMesh.instanceMatrix.needsUpdate = true;
    if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
    centerMesh.instanceMatrix.needsUpdate = true;
  }, [leaves]);

  useFrame((state) => {
    time.value = state.clock.elapsedTime;
  });

  return (
    <group>
      <instancedMesh
        ref={leafRef}
        args={[leafGeo, leafMat, leaves.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh ref={petalRef} args={[petalGeo, petalMat, petalCount]} castShadow frustumCulled={false} />
      <instancedMesh ref={centerRef} args={[undefined, undefined, FLOWERS.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshToonMaterial color="#F2B33D" gradientMap={toonGradient()} />
      </instancedMesh>
    </group>
  );
}
