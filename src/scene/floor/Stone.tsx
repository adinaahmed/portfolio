import { useEffect, useMemo, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { floorHeightAt } from "../dive";
import { toonGradient } from "../toon";
import { engravedTexture, type EngraveLine } from "./engrave";
import { STONE_TOP, stoneGeometry } from "./stoneGeometry";

export interface StoneProps {
  /** World position on the pond floor. */
  x: number;
  z: number;
  /** Footprint (world units) and height of the stone. */
  width: number;
  depth: number;
  height?: number;
  rotation?: number;
  color: string;
  lines?: EngraveLine[];
  variant?: number;
  ink?: string;
  /** Makes the stone interactive: hover or tap to glow, lift and show this name. */
  name?: string;
}

const GLOW = new THREE.Color("#BFF6FF");

/** A flat-topped stone resting on the pond floor, optionally with engraved text on top. */
export default function Stone({ x, z, width, depth, height = 0.4, rotation = 0, color, lines, variant = 0, ink, name }: StoneProps) {
  const geometry = stoneGeometry(variant);
  const material = useMemo(() => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), emissive: GLOW, emissiveIntensity: 0 }), [color]);
  const lift = useRef<THREE.Group>(null);
  const [active, setActive] = useState(false);
  const tapTimer = useRef(0);
  const label = useMemo(() => {
    if (!lines?.length) return null;
    const w = width * 1.28;
    const d = depth * 1.15;
    const map = engravedTexture(lines, w / d, ink);
    const mat = new THREE.MeshToonMaterial({
      map,
      transparent: true,
      depthWrite: false,
      gradientMap: toonGradient(),
      emissive: GLOW,
      emissiveIntensity: 0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    return { w, d, mat };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines), width, depth, ink]);

  useEffect(
    () => () => {
      material.dispose();
      label?.mat.map?.dispose();
      label?.mat.dispose();
    },
    [material, label],
  );

  useFrame((_, delta) => {
    if (!name || !lift.current) return;
    const k = 1 - Math.exp(-delta * 10);
    lift.current.position.y += ((active ? 0.3 : 0) - lift.current.position.y) * k;
    material.emissiveIntensity += ((active ? 0.45 : 0) - material.emissiveIntensity) * k;
    if (label) label.mat.emissiveIntensity = material.emissiveIntensity;
  });

  const handlers = name
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setActive(true);
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          setActive(false);
          document.body.style.cursor = "";
        },
        // Tap (touch screens have no hover): light up for a few seconds.
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          setActive(true);
          window.clearTimeout(tapTimer.current);
          tapTimer.current = window.setTimeout(() => setActive(false), 3000);
        },
      }
    : {};
  useEffect(() => () => window.clearTimeout(tapTimer.current), []);

  // Sit on the lowest point of the floor under the stone, sunk in slightly.
  const y = Math.min(floorHeightAt(x - width * 0.5, z), floorHeightAt(x + width * 0.5, z), floorHeightAt(x, z)) - 0.04;
  const sy = height / STONE_TOP;

  return (
    <group position={[x, y, z]} rotation-y={rotation}>
      <group ref={lift}>
        <mesh geometry={geometry} material={material} scale={[width / 2, sy, depth / 2]} castShadow receiveShadow {...handlers} />
        {label && (
          <mesh rotation-x={-Math.PI / 2} position-y={height + 0.008} material={label.mat} renderOrder={2}>
            <planeGeometry args={[label.w * 0.5, label.d * 0.5]} />
          </mesh>
        )}
        {name && active && (
          <Html position={[0, height + 0.5, 0]} center zIndexRange={[15, 5]} style={{ pointerEvents: "none" }}>
            <div className="stone-label">{name}</div>
          </Html>
        )}
      </group>
    </group>
  );
}
