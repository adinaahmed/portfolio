import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../store/useStore";
import { ambience, PALETTE } from "./ambience";
import { focus, underwater } from "./dive";

const DAY = { ambient: new THREE.Color("#dcfaff"), ambientI: 1.35, sun: new THREE.Color("#fff6e2"), sunI: 1.8 };
const NIGHT = { ambient: new THREE.Color("#7088c8"), ambientI: 0.8, sun: new THREE.Color("#bcd0f7"), sunI: 0.85 };
const SUN_OFFSET = new THREE.Vector3(-4.5, 16, -4);

/**
 * Toon materials divide by PI, so ambient + sun ≈ PI gives full palette colour in light.
 * The sun (or moon) comes from the upper-left, so shadows fall down-right on the pond floor.
 * The light follows the camera's focus so the floor sections get shadows too, and eases
 * between day and night. It also drives the background colour and the underwater fog.
 */
export default function Lights() {
  const ambient = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const scene = useThree((s) => s.scene);
  const atmosphere = useMemo(() => ({ bg: new THREE.Color(), deep: new THREE.Color(), fog: new THREE.FogExp2("#0F6E86", 0) }), []);

  useEffect(() => {
    scene.background = atmosphere.bg;
    scene.fog = atmosphere.fog;
    if (sun.current) scene.add(sun.current.target);
    const target = sun.current?.target;
    return () => {
      scene.fog = null;
      if (target) scene.remove(target);
    };
  }, [scene, atmosphere]);

  useFrame((_, delta) => {
    const wantNight = useStore.getState().isNight ? 1 : 0;
    ambience.night += (wantNight - ambience.night) * (1 - Math.exp(-delta * 1.6));
    if (Math.abs(ambience.night - wantNight) < 0.001) ambience.night = wantNight;
    const wantRain = useStore.getState().isRaining ? 1 : 0;
    ambience.rain += (wantRain - ambience.rain) * (1 - Math.exp(-delta * 0.8));
    if (Math.abs(ambience.rain - wantRain) < 0.001) ambience.rain = wantRain;
    const n = ambience.night;
    const r = ambience.rain;
    const u = underwater.amount;

    if (ambient.current) {
      ambient.current.color.copy(DAY.ambient).lerp(NIGHT.ambient, n);
      ambient.current.intensity = THREE.MathUtils.lerp(DAY.ambientI, NIGHT.ambientI, n) + u * 0.15 + r * 0.25;
    }
    if (sun.current) {
      sun.current.color.copy(DAY.sun).lerp(NIGHT.sun, n);
      sun.current.intensity = THREE.MathUtils.lerp(DAY.sunI, NIGHT.sunI, n) * (1 - u * 0.25) * (1 - r * 0.35);
      sun.current.position.set(focus.x + SUN_OFFSET.x, focus.y + SUN_OFFSET.y, focus.z + SUN_OFFSET.z);
      sun.current.target.position.set(focus.x, focus.y, focus.z);
      sun.current.target.updateMatrixWorld();
    }

    const surface = atmosphere.bg.copy(PALETTE.daySky).lerp(PALETTE.nightSky, n);
    const deep = atmosphere.deep.copy(PALETTE.dayDeep).lerp(PALETTE.nightDeep, n);
    surface.lerp(deep, u);
    atmosphere.fog.color.copy(atmosphere.bg);
    atmosphere.fog.density = u * 0.045;
  });

  return (
    <>
      <ambientLight ref={ambient} color="#dcfaff" intensity={1.35} />
      <directionalLight
        ref={sun}
        color="#fff6e2"
        intensity={1.8}
        position={[-4.5, 16, -4]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-radius={10}
        shadow-blurSamples={16}
        shadow-intensity={0.85}
        shadow-bias={-0.0005}
      />
    </>
  );
}
