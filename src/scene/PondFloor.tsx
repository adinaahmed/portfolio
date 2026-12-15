import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import causticsGlsl from "../shaders/caustics.glsl?raw";
import { DEEP_FLOOR_Y, floorHeightAt } from "./dive";
import { seededRandom, toonGradient } from "./toon";

const PEBBLE_COLORS = ["#2C8C9C", "#57B3B5", "#1F7A8C", "#7FC8C2", "#3E9FA8"];
const PEBBLE_COUNT = 46;
const DEEP_PEBBLE_COUNT = 90;

// The floor covers the koi pond, the slope and the deep basin where the floor sections live.
const FLOOR = { minX: -32, maxX: 32, minZ: -24, maxZ: 60 };

function floorGeometry() {
  const w = FLOOR.maxX - FLOOR.minX;
  const d = FLOOR.maxZ - FLOOR.minZ;
  const g = new THREE.PlaneGeometry(w, d, 128, 168);
  g.rotateX(-Math.PI / 2);
  g.translate((FLOOR.minX + FLOOR.maxX) / 2, 0, (FLOOR.minZ + FLOOR.maxZ) / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, floorHeightAt(pos.getX(i), pos.getZ(i)));
  g.computeVertexNormals();
  return g;
}

/** Toon floor with animated caustics; its pattern and the shadows on it wobble like refraction. */
function useFloorMaterial() {
  const time = useMemo(() => ({ value: 0 }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshToonMaterial({ color: "#36B8C4", gradientMap: toonGradient() });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      const header = `#include <common>\nuniform float uTime;\nvarying vec2 vFloorPos;\nvarying float vFloorY;\n${causticsGlsl}`;
      shader.vertexShader = shader.vertexShader.replace("#include <common>", header).replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vFloorPos = (modelMatrix * vec4(transformed, 1.0)).xz;
        vFloorY = (modelMatrix * vec4(transformed, 1.0)).y;
        #ifdef USE_SHADOWMAP
          worldPosition.xz += pondWobble(vFloorPos, uTime) * 1.6;
        #endif`,
      );
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", header).replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec2 fp = vFloorPos + pondWobble(vFloorPos, uTime);
        float sand = pondNoise(fp * 0.35) * 0.6 + pondNoise(fp * 1.4) * 0.4;
        diffuseColor.rgb *= mix(0.86, 1.06, smoothstep(0.38, 0.62, sand));
        float e = pondCausticEdge(fp * 0.36, uTime * 0.4);
        float band = (1.0 - smoothstep(0.014, 0.03, e)) * 0.5 + (1.0 - smoothstep(0.03, 0.09, e)) * 0.14;
        float strength = 0.25 + 0.75 * smoothstep(0.25, 0.7, pondNoise(fp * 0.16 + uTime * 0.04));
        // Deeper floor: darker, bluer, with softer caustics.
        float deep = 1.0 - smoothstep(${DEEP_FLOOR_Y.toFixed(1)}, -3.0, vFloorY);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 1.0, 0.96), band * strength * (1.0 - deep * 0.55));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.8, 0.9), deep);`,
      );
    };
    return m;
  }, [time]);
  return { material, time };
}

function Pebbles() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const rand = seededRandom(7);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < PEBBLE_COUNT + DEEP_PEBBLE_COUNT; i++) {
      const s = 0.12 + rand() * 0.32;
      const deep = i >= PEBBLE_COUNT;
      const x = deep ? (rand() - 0.5) * 34 : (rand() - 0.5) * 26;
      const z = deep ? 14 + rand() * 42 : (rand() - 0.5) * 17;
      dummy.position.set(x, floorHeightAt(x, z) + s * 0.15, z);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.scale.set(s * (1 + rand() * 0.5), s * 0.45, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(PEBBLE_COLORS[i % PEBBLE_COLORS.length]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, PEBBLE_COUNT + DEEP_PEBBLE_COUNT]} castShadow receiveShadow frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshToonMaterial gradientMap={toonGradient()} />
    </instancedMesh>
  );
}

export default function PondFloor() {
  const { material, time } = useFloorMaterial();
  const geometry = useMemo(() => floorGeometry(), []);
  useFrame((state) => {
    time.value = state.clock.elapsedTime;
  });

  return (
    <group>
      <mesh geometry={geometry} material={material} receiveShadow />
      <Pebbles />
    </group>
  );
}
