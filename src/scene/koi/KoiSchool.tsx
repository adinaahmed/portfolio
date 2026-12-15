import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { projects } from "../../data/portfolio";
import { useStore, type Pellet } from "../../store/useStore";
import { addRipple } from "../pondLayout";
import Koi from "./Koi";
import { koiBodyGeometry, koiFinGeometry } from "./koiGeometry";
import { ambience } from "../ambience";
import { createKoiUniforms, koiNight, type KoiUniforms } from "./koiMaterials";
import { createAgents, liveKoi, updateAgents, type KoiAgent } from "./koiSim";

const PELLET_LIFETIME = 30; // seconds before an uneaten pellet dissolves

/** One koi per project plus a few small decorative ones, driven by a boids simulation. */
export default function KoiSchool() {
  // Lite mode keeps only the project koi plus a couple of small ones.
  const lite = useStore((s) => s.lite);
  const agents = useMemo(() => createAgents(projects, lite ? 2 : 5), [lite]);
  const uniforms = useMemo(() => new Map<string, KoiUniforms>(agents.map((a) => [a.id, createKoiUniforms()])), [agents]);
  const bodyGeometry = useMemo(() => koiBodyGeometry(), []);
  const finGeometry = useMemo(() => koiFinGeometry(), []);
  const groups = useRef(new Map<string, THREE.Group>());

  liveKoi.length = 0;
  liveKoi.push(...agents);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const time = state.clock.elapsedTime;
    const store = useStore.getState();
    koiNight.value = ambience.night;

    const expired = store.pellets.filter((p) => time - p.born > PELLET_LIFETIME).map((p) => p.id);
    if (expired.length) store.removePellets(expired);

    updateAgents(agents, dt, {
      time,
      pellets: store.pellets,
      selectedId: store.selectedProjectId,
      hoveredId: store.hoveredProjectId,
      raining: store.isRaining,
      onEat: (pellet: Pellet, koi: KoiAgent) => {
        useStore.getState().eatPellet(pellet.id);
        addRipple(koi.x, koi.z, koi.y > -0.8 ? 0.7 : 0.35); // a little splash
      },
    });

    for (const a of agents) {
      const g = groups.current.get(a.id);
      if (g) {
        g.position.set(a.x, a.y, a.z);
        g.rotation.y = a.heading;
      }
      const u = uniforms.get(a.id)!;
      u.uTime.value = time;
      u.uSwimPhase.value = a.swimPhase;
      u.uSwimAmp.value = a.swimAmp;

      // A ring on the water when the chosen koi reaches the surface.
      const selected = a.projectId !== null && a.projectId === store.selectedProjectId;
      if (selected && !a.surfaced && a.y > -0.32) {
        a.surfaced = true;
        addRipple(a.x, a.z, 1);
      } else if (!selected) {
        a.surfaced = false;
      }
    }
  });

  return (
    <group>
      {agents.map((a) => (
        <Koi
          key={a.id}
          agent={a}
          project={projects.find((p) => p.id === a.projectId)}
          uniforms={uniforms.get(a.id)!}
          bodyGeometry={bodyGeometry}
          finGeometry={finGeometry}
          register={(g) => {
            if (g) groups.current.set(a.id, g);
            else groups.current.delete(a.id);
          }}
        />
      ))}
    </group>
  );
}
