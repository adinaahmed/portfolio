import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ambience } from "../ambience";
import { FLOOR_STATIONS, floorHeightAt, focus, underwater } from "../dive";
import { glowTexture } from "../glowTexture";
import { seededRandom, toonGradient } from "../toon";

const CLUMPS = 46;
const PER_CLUMP = 5;
const BLADES = CLUMPS * PER_CLUMP;

/** A tall ribbon of seaweed, base at y = 0, with a dark-to-light green gradient. */
function bladeGeometry() {
  const g = new THREE.PlaneGeometry(0.22, 2.4, 1, 10);
  g.translate(0, 1.2, 0);
  const pos = g.attributes.position;
  const colors: number[] = [];
  const dark = new THREE.Color("#2E8B3E");
  const light = new THREE.Color("#7CCB5E");
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / 2.4;
    pos.setX(i, pos.getX(i) * (1 - t * 0.75)); // taper towards the tip
    c.copy(dark).lerp(light, t);
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return g;
}

/** Swaying seaweed around the edges of the deep floor, away from the section stones. */
function Seaweed() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const time = useMemo(() => ({ value: 0 }), []);
  const geometry = useMemo(() => bladeGeometry(), []);
  const material = useMemo(() => {
    const m = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, gradientMap: toonGradient() });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45;
        float h = position.y / 2.4;
        transformed.x += sin(uTime * 0.9 + ph + h * 2.2) * h * h * 0.45;
        transformed.z += cos(uTime * 0.7 + ph * 1.3 + h * 1.7) * h * h * 0.25;`,
      );
    };
    return m;
  }, [time]);

  useLayoutEffect(() => {
    const mesh = ref.current!;
    const rand = seededRandom(23);
    const dummy = new THREE.Object3D();
    const stations = Object.values(FLOOR_STATIONS);
    let i = 0;
    for (let c = 0; c < CLUMPS; c++) {
      let x = 0;
      let z = 0;
      for (let tries = 0; tries < 40; tries++) {
        x = (rand() - 0.5) * 40;
        z = 12 + rand() * 46;
        const clear = stations.every((s) => Math.hypot((x - s.x) * 0.75, z - s.z) > 6.2);
        if (clear) break;
      }
      for (let b = 0; b < PER_CLUMP; b++, i++) {
        const bx = x + (rand() - 0.5) * 0.9;
        const bz = z + (rand() - 0.5) * 0.9;
        dummy.position.set(bx, floorHeightAt(bx, bz) - 0.05, bz);
        dummy.rotation.set(0, rand() * Math.PI, 0);
        const s = 0.6 + rand() * 0.8;
        dummy.scale.set(1, s, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    time.value = state.clock.elapsedTime;
  });

  return <instancedMesh ref={ref} args={[geometry, material, BLADES]} frustumCulled={false} />;
}

const BUBBLES = 70;

/** Little bubbles rising around the camera's focus while it is under water. */
function Bubbles() {
  const ref = useRef<THREE.Points>(null);
  const seeds = useMemo(() => {
    const rand = seededRandom(31);
    return Array.from({ length: BUBBLES }, () => ({ x: (rand() - 0.5) * 18, z: (rand() - 0.5) * 12, speed: 0.4 + rand() * 0.6, off: rand() * 12 }));
  }, []);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BUBBLES * 3), 3));
    return g;
  }, []);
  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: glowTexture(),
        color: "#DFFBFF",
        size: 0.16,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    [],
  );

  useFrame((state) => {
    const amount = underwater.amount;
    material.opacity = amount * 0.8;
    if (ref.current) ref.current.visible = amount > 0.01;
    if (amount <= 0.01) return;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    seeds.forEach((b, i) => {
      const x = focus.x + b.x;
      const z = focus.z + b.z;
      const floor = floorHeightAt(x, z);
      const span = -0.3 - floor;
      const y = floor + ((t * b.speed + b.off) % span);
      pos.setXYZ(i, x + Math.sin(t * 2 + b.off) * 0.08, y, z);
    });
    pos.needsUpdate = true;
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}

/** Faint drifting specks in the deep water that glow at night. */
function Plankton() {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const rand = seededRandom(41);
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(160 * 3);
    for (let i = 0; i < 160; i++) {
      const x = (rand() - 0.5) * 30;
      const z = 12 + rand() * 44;
      arr.set([x, floorHeightAt(x, z) + 0.6 + rand() * 6, z], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: glowTexture(),
        color: "#9FF3E4",
        size: 0.12,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useFrame((state) => {
    material.opacity = underwater.amount * (0.25 + ambience.night * 0.6);
    if (ref.current) {
      ref.current.visible = underwater.amount > 0.01;
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.25;
    }
  });
  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}

export default function DeepLife() {
  return (
    <group>
      <Seaweed />
      <Bubbles />
      <Plankton />
    </group>
  );
}
