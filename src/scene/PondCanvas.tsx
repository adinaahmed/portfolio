import { useEffect, useState } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useLoadProgress } from "../store/loadProgress";
import { useStore } from "../store/useStore";
import CameraRig from "./CameraRig";
import Boat from "./creatures/Boat";
import Frog from "./creatures/Frog";
import Rain from "./creatures/Rain";
import Skimmers from "./creatures/Skimmers";
import Turtle from "./creatures/Turtle";
import { atSurface } from "./dive";
import Effects from "./Effects";
import { feedAtPointer } from "./feeding";
import DeepLife from "./floor/DeepLife";
import FloorStones from "./floor/FloorStones";
import Shrine from "./floor/Shrine";
import Island from "./Island";
import GoldenKoi from "./koi/GoldenKoi";
import KoiSchool from "./koi/KoiSchool";
import LilyPads from "./LilyPads";
import Lights from "./Lights";
import { markLoaded, SceneReady } from "./loading";
import NightLife from "./NightLife";
import Pellets from "./Pellets";
import PointerTracker from "./PointerTracker";
import PondFloor from "./PondFloor";
import WaterSurface from "./WaterSurface";

/** Watches the frame rate once loading has settled; slow devices drop to lite mode. */
function AdaptiveQuality({ setMaxDpr }: { setMaxDpr: (fn: (d: number) => number) => void }) {
  const ready = useLoadProgress((s) => Boolean(s.done.frames));
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!ready) return;
    // Shader compilation stalls right after loading would look like a slow device: wait a bit.
    const t = window.setTimeout(() => setArmed(true), 4000);
    return () => window.clearTimeout(t);
  }, [ready]);
  if (!armed) return null;
  const goLite = () => {
    setMaxDpr(() => 1);
    useStore.getState().setLite(true);
  };
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={goLite}
      onFallback={goLite}
      onIncline={() => setMaxDpr((d) => Math.min(useStore.getState().lite ? 1.5 : 2, d + 0.25))}
    />
  );
}

export default function PondCanvas() {
  const lite = useStore((s) => s.lite);
  // Pixel ratio cap: lowered (and lite mode switched on) if the frame rate keeps dropping.
  const [maxDpr, setMaxDpr] = useState(lite ? 1.25 : 2);
  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, maxDpr]}
      camera={{ fov: 45, near: 0.1, far: 140 }}
      // z-index 0 keeps the canvas (and the speech bubbles drawn over it) behind the page.
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
      onCreated={() => markLoaded("context")}
      // A click that hits no koi lands on the water: feed the fish (only near the surface).
      onPointerMissed={(e) => {
        if (e.type === "click" && e.button === 0 && atSurface()) feedAtPointer();
      }}
    >
      <AdaptiveQuality setMaxDpr={setMaxDpr} />
      <CameraRig />
      <PointerTracker />
      <Lights />
      <PondFloor />
      <Island />
      <LilyPads />
      <KoiSchool />
      <GoldenKoi />
      <Boat />
      <Turtle />
      <Frog />
      <Skimmers />
      <Rain />
      <Pellets />
      <NightLife />
      <FloorStones />
      <Shrine />
      <DeepLife />
      <WaterSurface />
      {!lite && <Effects />}
      <SceneReady />
    </Canvas>
  );
}
