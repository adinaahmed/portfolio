import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { atSurface } from "./dive";
import { addRipple, pointer, POND, pondClock } from "./pondLayout";

const LURE_DELAY = 0.3; // seconds of holding before the koi come over

/**
 * Projects the mouse / finger onto the water surface every frame (the camera can move),
 * tracks how fast it moves, and leaves a trail of ripples behind it.
 */
export default function PointerTracker() {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const tools = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -POND.waterY),
      ndc: new THREE.Vector2(),
      hit: new THREE.Vector3(),
    }),
    [],
  );
  const trail = useRef({ x: 0, z: 0, travelled: 0, ready: false });

  const project = () => {
    tools.ndc.set(pointer.ndcX, pointer.ndcY);
    tools.raycaster.setFromCamera(tools.ndc, camera);
    if (tools.raycaster.ray.intersectPlane(tools.plane, tools.hit)) {
      pointer.x = tools.hit.x;
      pointer.z = tools.hit.z;
    }
  };

  useEffect(() => {
    const el = gl.domElement;
    let touchTimer = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.ndcX = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.ndcY = -((e.clientY - r.top) / r.height) * 2 + 1;
      if (!pointer.active || e.type === "pointerdown") {
        project(); // jump straight here, without counting it as fast movement
        trail.current.x = pointer.x;
        trail.current.z = pointer.z;
      }
      pointer.active = true;
      window.clearTimeout(touchTimer);
      if (e.type === "pointerdown" && e.button === 0) {
        pointer.down = true;
        pointer.downAt = pondClock.time;
        pointer.wasLongPress = false;
      }
    };
    const release = () => {
      if (pointer.down && pondClock.time - pointer.downAt > LURE_DELAY + 0.1) pointer.wasLongPress = true;
      pointer.down = false;
      pointer.lure = false;
    };
    const onLeave = () => {
      release();
      pointer.active = false;
      pointer.speed = 0;
    };
    const onUp = (e: PointerEvent) => {
      release();
      if (e.pointerType !== "mouse") touchTimer = window.setTimeout(onLeave, 300);
    };
    // A finger that starts scrolling the page is not a hold.
    const onCancel = () => release();
    // Long presses on touch screens should not open the context menu over the pond.
    const onContext = (e: Event) => {
      if (pointer.lure) e.preventDefault();
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("contextmenu", onContext);
    return () => {
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("contextmenu", onContext);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerup", onUp);
      window.clearTimeout(touchTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, camera]);

  useFrame((_, delta) => {
    if (!pointer.active) return;
    project();
    // Holding still (or moving slowly) calls the koi over.
    pointer.lure = pointer.down && atSurface() && pondClock.time - pointer.downAt > LURE_DELAY;
    const t = trail.current;
    const moved = Math.hypot(pointer.x - t.x, pointer.z - t.z);
    t.x = pointer.x;
    t.z = pointer.z;
    const dt = Math.max(delta, 1e-3);
    pointer.speed += (moved / dt - pointer.speed) * (1 - Math.exp(-dt * 12));
    t.travelled += moved;
    if (t.travelled > 0.6 && pointer.speed > 0.6) {
      addRipple(pointer.x, pointer.z, Math.min(0.6, Math.max(0.25, pointer.speed / 6)));
      t.travelled = 0;
    }
  });

  return null;
}
