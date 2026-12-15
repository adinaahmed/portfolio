import { useMemo } from "react";
import { Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Project } from "../../data/portfolio";
import { useStore } from "../../store/useStore";
import GlowHalo from "./GlowHalo";
import { createBodyMaterial, createDepthMaterial, createFinMaterial, type KoiUniforms } from "./koiMaterials";
import type { KoiAgent } from "./koiSim";

interface KoiProps {
  agent: KoiAgent;
  project: Project | undefined;
  uniforms: KoiUniforms;
  bodyGeometry: THREE.BufferGeometry;
  finGeometry: THREE.BufferGeometry;
  register: (group: THREE.Group | null) => void;
}

const EYE_GEO = new THREE.SphereGeometry(0.03, 10, 8);
const EYE_MAT = new THREE.MeshBasicMaterial({ color: "#1E1E1E" });

export default function Koi({ agent, project, uniforms, bodyGeometry, finGeometry, register }: KoiProps) {
  const body = useMemo(() => createBodyMaterial(agent.pattern, agent.seed, uniforms), [agent, uniforms]);
  const fins = useMemo(() => createFinMaterial(agent.pattern, uniforms), [agent, uniforms]);
  const bodyDepth = useMemo(() => createDepthMaterial(uniforms, false), [uniforms]);
  const finDepth = useMemo(() => createDepthMaterial(uniforms, true), [uniforms]);

  const projectId = project?.id ?? null;
  const hovered = useStore((s) => projectId !== null && s.hoveredProjectId === projectId);
  const selected = useStore((s) => projectId !== null && s.selectedProjectId === projectId);

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    useStore.getState().setHovered(projectId);
    document.body.style.cursor = "pointer";
  };
  const onOut = () => {
    if (useStore.getState().hoveredProjectId === projectId) useStore.getState().setHovered(null);
    document.body.style.cursor = "";
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    useStore.getState().setHovered(null);
    useStore.getState().selectProject(projectId);
    document.body.style.cursor = "";
  };

  return (
    <group ref={register} scale={agent.scale}>
      <mesh geometry={bodyGeometry} material={body} customDepthMaterial={bodyDepth} castShadow />
      <mesh geometry={finGeometry} material={fins} customDepthMaterial={finDepth} castShadow renderOrder={0} />
      <mesh geometry={EYE_GEO} material={EYE_MAT} position={[0.6, 0.075, 0.105]} />
      <mesh geometry={EYE_GEO} material={EYE_MAT} position={[0.6, 0.075, -0.105]} />
      {agent.pattern === "ogon" && <GlowHalo />}
      {project && (
        <mesh position-x={-0.1} scale={[1.0, 0.4, 0.5]} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
      {project && hovered && !selected && (
        <Html position={[0, 0.75, 0]} center zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
          <div className="koi-label">{project.name}</div>
        </Html>
      )}
    </group>
  );
}
