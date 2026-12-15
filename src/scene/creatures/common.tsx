import { useEffect, useState } from "react";
import { Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { toonGradient } from "../toon";

const materials = new Map<string, THREE.MeshToonMaterial>();

/** Shared cel-shaded material per colour (and optional glow). */
export function toon(color: string, emissive?: string) {
  const key = `${color}|${emissive ?? ""}`;
  let m = materials.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
    if (emissive) {
      m.emissive = new THREE.Color(emissive);
      m.emissiveIntensity = 0;
    }
    materials.set(key, m);
  }
  return m;
}

/** Pointer handlers that show a hand cursor over a clickable character. */
export function clickable(onClick: () => void) {
  return {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onClick();
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      document.body.style.cursor = "";
    },
  };
}

/** A speech bubble that pops up above a character and disappears after a few seconds. */
export function SpeechBubble({ text, stamp, y = 1.2, seconds = 4 }: { text: string | null; stamp: number; y?: number; seconds?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!text) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), seconds * 1000);
    return () => window.clearTimeout(t);
  }, [text, stamp, seconds]);
  if (!visible || !text) return null;
  return (
    <Html position={[0, y, 0]} center zIndexRange={[15, 5]} style={{ pointerEvents: "none" }}>
      <div className="speech" role="status" key={stamp}>
        {text}
      </div>
    </Html>
  );
}

/** Eases an angle towards a goal along the shortest way round. */
export function turnTowards(current: number, goal: number, k: number) {
  const diff = Math.atan2(Math.sin(goal - current), Math.cos(goal - current));
  return current + diff * k;
}
