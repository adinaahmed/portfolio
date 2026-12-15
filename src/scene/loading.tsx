import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { markLoaded } from "../store/loadProgress";

export { markLoaded };

/** Compiles every shader up front (so the first dive does not stutter), then waits for real frames. */
export function SceneReady() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    const afterFrames = (n: number) => {
      if (cancelled) return;
      if (n <= 0) markLoaded("frames");
      else raf = requestAnimationFrame(() => afterFrames(n - 1));
    };
    // Give every component one frame to mount its meshes before compiling.
    raf = requestAnimationFrame(() => {
      gl.compileAsync(scene, camera)
        .catch(() => undefined)
        .then(() => {
          if (cancelled) return;
          markLoaded("compiled");
          afterFrames(3);
        });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [gl, scene, camera]);

  return null;
}
