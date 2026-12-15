import { useEffect, useRef } from "react";
import { setAmbientSound, setRainSound } from "../audio/ambient";
import { useStore } from "../store/useStore";

/** Keeps the ambient sound (and its rain layer) in step with the toggles. Off by default. */
export default function AudioDriver() {
  const soundOn = useStore((s) => s.soundOn);
  const isRaining = useStore((s) => s.isRaining);
  const started = useRef(false);

  useEffect(() => {
    if (!soundOn && !started.current) return; // never create audio until asked
    started.current = true;
    setAmbientSound(soundOn);
  }, [soundOn]);

  useEffect(() => {
    setRainSound(isRaining);
  }, [isRaining]);

  return null;
}
