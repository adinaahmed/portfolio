import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../store/useStore";
import { pelletY } from "./koi/koiSim";
import { toonGradient } from "./toon";

const MAX = 40;
const dummy = new THREE.Object3D();

/** Food pellets: they bob on the surface for a moment, then drift down. */
export default function Pellets() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const time = state.clock.elapsedTime;
    const pellets = useStore.getState().pellets;
    pellets.forEach((p, i) => {
      const age = time - p.born;
      dummy.position.set(p.x + Math.sin(age * 1.3 + p.id) * 0.05, pelletY(p, time), p.z + Math.cos(age * 1.1 + p.id) * 0.05);
      dummy.scale.setScalar(Math.min(1, Math.max(0, age) * 6));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.count = pellets.length;
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, MAX]} castShadow frustumCulled={false}>
      <icosahedronGeometry args={[0.065, 1]} />
      <meshToonMaterial color="#C9782E" gradientMap={toonGradient()} />
    </instancedMesh>
  );
}
