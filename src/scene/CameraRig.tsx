import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../store/useStore";
import { dive, FLOOR_STATIONS, floorHeightAt, focus, STATIONS, underwater, type FloorSection } from "./dive";
import { liveKoi } from "./koi/koiSim";
import { view } from "./pondLayout";

const BASE_FOV = 45;
const ZOOM_ON_KOI = 0.62; // camera distance when a koi is chosen, relative to the resting distance

interface Pose {
  look: THREE.Vector3;
  dist: number;
  /** Angle from straight down (radians): the camera sits a little "south" of what it looks at. */
  pitch: number;
  fov: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Mostly top-down camera driven by the page scroll: it rests above the pond for the hero,
 * drifts closer through the first sections, then dives below the surface to the pond floor.
 * When a project koi is chosen it glides towards it, leaving room for the card.
 */
export default function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const poses = useRef<Pose[]>([]);
  const rest = useRef({ dist: 13, aspect: 1.6, placed: false });
  const tmp = useMemo(
    () => ({ look: new THREE.Vector3(), goalLook: new THREE.Vector3(), goalPos: new THREE.Vector3(), fov: BASE_FOV }),
    [],
  );

  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2));
    const wantWidth = portrait ? 10 : 16;
    const height = Math.max(11 / (2 * tanHalf), wantWidth / (2 * tanHalf * aspect));
    // Portrait screens frame the island corner at the top, like a phone-wallpaper pond.
    const [tx, tz] = portrait ? [3, -1.2] : [0, 0];
    rest.current.dist = height;
    rest.current.aspect = aspect;

    view.cx = tx;
    view.cz = tz;
    view.halfDepth = height * tanHalf;
    view.halfWidth = view.halfDepth * aspect;

    const hero: Pose = { look: new THREE.Vector3(tx, 0, tz), dist: height, pitch: 0.22, fov: BASE_FOV };
    // Mid-water: a little closer and lower, still near the koi.
    const projDist = height * (portrait ? 0.95 : 0.86);
    const projects: Pose = { look: new THREE.Vector3(tx, 0, tz), dist: projDist, pitch: 0.3, fov: BASE_FOV };
    // Floor sections: under the water, looking down at an angle at the stones.
    // Per-section framing on wide screens: distance and angle from straight down.
    const WIDE: Record<FloorSection, { dist: number; pitch: number }> = {
      about: { dist: 10, pitch: 0.52 },
      skills: { dist: 13, pitch: 0.45 },
      experience: { dist: 10, pitch: 0.55 },
      contact: { dist: 8.5, pitch: 0.85 },
    };
    const floor = (key: FloorSection): Pose => {
      const st = FLOOR_STATIONS[key];
      const y = floorHeightAt(st.x, st.z);
      if (portrait) {
        const fov = 62;
        const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
        const dist = key === "skills" ? 14 : 11.8;
        const pitch = key === "contact" ? 0.8 : 0.66;
        const up = 0.15;
        return { look: new THREE.Vector3(st.x, y, st.z + (dist * t * up) / Math.cos(pitch)), dist, pitch, fov };
      }
      const { dist, pitch } = WIDE[key];
      // The shrine is tall, so look a little higher.
      const lift = key === "contact" ? 1.3 : 0;
      return {
        look: new THREE.Vector3(st.x, y + lift, st.z),
        dist,
        pitch,
        fov: BASE_FOV,
      };
    };
    poses.current = STATIONS.map((s) => (s === "hero" ? hero : s === "projects" ? projects : floor(s as FloorSection)));

    if (!rest.current.placed) {
      rest.current.placed = true;
      tmp.look.copy(hero.look);
      camera.position.set(tx, height * Math.cos(hero.pitch), tz + height * Math.sin(hero.pitch));
      camera.lookAt(tmp.look);
    }
  }, [camera, size, tmp]);

  useFrame((_, delta) => {
    const list = poses.current;
    if (!list.length) return;

    // Blend between the two nearest stations (the page already holds still while a section is read).
    const s = Math.min(Math.max(dive.station, 0), list.length - 1);
    const i = Math.min(Math.floor(s), list.length - 2);
    const t = smooth(s - i);
    const a = list[i];
    const b = list[i + 1];
    tmp.goalLook.lerpVectors(a.look, b.look, t);
    let dist = THREE.MathUtils.lerp(a.dist, b.dist, t);
    let pitch = THREE.MathUtils.lerp(a.pitch, b.pitch, t);
    const fov = THREE.MathUtils.lerp(a.fov, b.fov, t);

    const selectedId = useStore.getState().selectedProjectId;
    const koi = selectedId ? liveKoi.find((k) => k.projectId === selectedId) : undefined;
    if (koi) {
      const r = rest.current;
      dist = r.dist * ZOOM_ON_KOI;
      pitch = 0.22;
      const halfDepth = dist * Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2));
      const halfWidth = halfDepth * r.aspect;
      // Card on the right (desktop) or as a bottom sheet (portrait): keep the koi in the free space.
      if (r.aspect >= 1) tmp.goalLook.set(koi.x + halfWidth * 0.34, 0, koi.z);
      else tmp.goalLook.set(koi.x, 0, koi.z + halfDepth * 0.5);
    }

    tmp.goalPos.set(tmp.goalLook.x, tmp.goalLook.y + dist * Math.cos(pitch), tmp.goalLook.z + dist * Math.sin(pitch));
    const k = 1 - Math.exp(-delta * 2.6);
    camera.position.lerp(tmp.goalPos, k);
    tmp.look.lerp(tmp.goalLook, k);
    camera.lookAt(tmp.look);
    const wantFov = koi ? BASE_FOV : fov;
    if (Math.abs(camera.fov - wantFov) > 0.01) {
      camera.fov += (wantFov - camera.fov) * k;
      camera.updateProjectionMatrix();
    }

    focus.x = tmp.look.x;
    focus.y = tmp.look.y;
    focus.z = tmp.look.z;
    underwater.amount = Math.min(1, Math.max(0, (0.3 - camera.position.y) / 2.8));
  });

  return null;
}
