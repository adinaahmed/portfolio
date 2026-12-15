import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Soft, gently pulsing golden light around an Ogon (featured) koi. */
export default function GlowHalo() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color("#F2B33D") } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
          void main() {
            float r = length((vUv - 0.5) * 2.0);
            float a = 1.0 - smoothstep(0.0, 1.0, r);
            a = a * a * 0.5 * (0.85 + 0.15 * sin(uTime * 2.0));
            gl_FragColor = vec4(uColor * a, a);
            #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position={[-0.15, 0.05, 0]} material={material} renderOrder={3}>
      <planeGeometry args={[2.8, 1.5]} />
    </mesh>
  );
}
