import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";

/** Subtle bloom on the brightest glints plus a soft vignette. Skipped in lite mode. */
export default function Effects() {
  return (
    <EffectComposer>
      <Bloom intensity={0.35} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
      <Vignette offset={0.3} darkness={0.45} />
    </EffectComposer>
  );
}
