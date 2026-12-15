import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import causticsGlsl from "../shaders/caustics.glsl?raw";
import vertexShader from "../shaders/water.vert.glsl?raw";
import waterFrag from "../shaders/water.frag.glsl?raw";
import { ambience } from "./ambience";
import { MAX_RIPPLES, POND, pondClock, ripples } from "./pondLayout";

export default function WaterSurface() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uShallow: { value: new THREE.Color("#3ECFD8") },
          uDeep: { value: new THREE.Color("#1A9BB5") },
          uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0)) },
          uNight: { value: 0 },
          uRain: { value: 0 },
          uMoon: { value: new THREE.Vector2(-4.2, -2.6) },
        },
        defines: { RIPPLE_COUNT: MAX_RIPPLES },
        vertexShader,
        fragmentShader: `${causticsGlsl}\n${waterFrag}`,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  useFrame((state) => {
    pondClock.time = state.clock.elapsedTime;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uNight.value = ambience.night;
    material.uniforms.uRain.value = ambience.rain;
    const slots = material.uniforms.uRipples.value as THREE.Vector4[];
    ripples.forEach((r, i) => slots[i].set(r.x, r.z, r.start, r.strength));
  });

  return (
    // Covers the koi pond and the deep basin to the south (see dive.ts).
    <mesh rotation-x={-Math.PI / 2} position={[0, POND.waterY, 16]} material={material} renderOrder={1}>
      <planeGeometry args={[100, 124]} />
    </mesh>
  );
}
