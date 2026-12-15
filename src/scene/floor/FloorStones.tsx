import { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { education, experience, leadership, skills, stoneLabels } from "../../data/portfolio";
import { FLOOR_STATIONS, floorHeightAt } from "../dive";
import { seededRandom, toonGradient } from "../toon";
import { wrapLabel } from "./engrave";
import Stone from "./Stone";

const STONE_COLORS = ["#9DBDB6", "#B3CBC0", "#8EAFA9", "#A9C4BC", "#C1D3C8"];
// One tint per skill group so the clusters read as groups.
const GROUP_COLORS = ["#E7B9A6", "#B8D7A3", "#A9C9DE", "#E3D19C"];
const PATH_COLOR = "#8FB0AA";

function usePortrait() {
  const size = useThree((s) => s.size);
  return size.width < size.height;
}

/** About: a big tablet with the name, then stones for education and leadership. */
function AboutStones() {
  const st = FLOOR_STATIONS.about;
  const portrait = usePortrait();
  const s = portrait ? 0.88 : 1;
  return (
    <group>
      <Stone
        x={st.x}
        z={st.z - 2 * s}
        width={4.2 * s}
        depth={1.9 * s}
        height={0.6}
        color="#C7D8CE"
        variant={2}
        lines={[{ text: stoneLabels.about.title, size: 1.25, bold: true }, { text: stoneLabels.about.subtitle, size: 0.7 }]}
      />
      {education.slice(0, 3).map((e, i, list) => (
        <Stone
          key={e.institution}
          x={st.x + (i - (list.length - 1) / 2) * 2.4 * s}
          z={st.z + (0.3 + (i === 1 ? 0.15 : 0)) * s}
          width={2.2 * s}
          depth={1.25 * s}
          rotation={(i - (list.length - 1) / 2) * -0.05}
          color={STONE_COLORS[i + 1]}
          variant={i + 3}
          lines={[{ text: e.degree.split(" (")[0], bold: true }, { text: e.institution.split(",")[0], size: 0.8 }, { text: e.period, size: 0.7 }]}
        />
      ))}
      {leadership.slice(0, 3).map((l, i) => (
        <Stone
          key={l.org}
          x={st.x + (i - 1) * 2.35 * s}
          z={st.z + (2.3 + (i === 1 ? 0.25 : 0)) * s}
          width={2.1 * s}
          depth={1.25 * s}
          rotation={(i - 1) * -0.06}
          color={STONE_COLORS[(i + 2) % STONE_COLORS.length]}
          variant={i}
          lines={[
            { text: l.short, bold: true },
            // The newest role, e.g. "Vice President".
            ...wrapLabel((l.roles[0]?.title ?? "").split(",")[0], 16).map((text) => ({ text, size: 0.72 })),
            ...(l.roles[0]?.period ? [{ text: l.roles[0].period, size: 0.62 }] : []),
          ]}
        />
      ))}
    </group>
  );
}

const STONES_PER_GROUP = 6;

/** Skills: one cluster of engraved stones per group, with a bigger stone naming the group. */
function SkillStones() {
  const st = FLOOR_STATIONS.skills;
  const portrait = usePortrait();
  // A few stones per group, with short labels ("Computer vision (YOLOv8, OpenCV)" → "Computer vision");
  // the full lists are in the Skills section.
  const groups = Object.entries(skills).map(([g, items]) => [g, items.slice(0, STONES_PER_GROUP).map((t) => t.split(" (")[0])] as const);
  // No text panel here, so the stones get the whole view and can be big.
  const region = portrait ? { w: 7.4, h: 10.5 } : { w: 13, h: 8.6 };
  const cols = portrait ? 2 : 4;
  const cw = region.w / cols;
  const ch = region.h / Math.ceil(groups.length / cols);
  const rand = seededRandom(11);

  return (
    <group>
      {groups.map(([group, items], gi) => {
        const cx = st.x - region.w / 2 + cw * (gi % cols) + cw / 2;
        const cz = st.z - region.h / 2 + ch * Math.floor(gi / cols) + ch / 2;
        const perRow = 3;
        const rows = Math.ceil(items.length / perRow) + 1;
        const cellW = (cw * 0.94) / perRow;
        const cellH = (ch * 0.92) / rows;
        return (
          <group key={group}>
            <Stone
              x={cx}
              z={cz - (ch * 0.92) / 2 + cellH / 2}
              width={Math.min(cw * 0.8, 3.4)}
              depth={cellH * 0.92}
              height={0.5}
              color={GROUP_COLORS[gi % GROUP_COLORS.length]}
              variant={gi}
              lines={[{ text: group, bold: true }]}
            />
            {items.map((item, i) => {
              const row = Math.floor(i / perRow) + 1;
              const inRow = Math.min(perRow, items.length - (row - 1) * perRow);
              const col = i % perRow;
              const x = cx + (col - (inRow - 1) / 2) * cellW + (rand() - 0.5) * cellW * 0.08;
              const z = cz - (ch * 0.92) / 2 + cellH * (row + 0.5) + (rand() - 0.5) * cellH * 0.1;
              return (
                <Stone
                  key={item}
                  x={x}
                  z={z}
                  width={cellW * 0.9}
                  depth={cellH * 0.82}
                  height={0.3}
                  rotation={(rand() - 0.5) * 0.16}
                  color={STONE_COLORS[(i + gi) % STONE_COLORS.length]}
                  variant={i + gi}
                  lines={wrapLabel(item, 13).map((text) => ({ text, bold: true }))}
                    />
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

/** Small pebbles along a curve, for the timeline path between experience stones. */
function PathPebbles({ points }: { points: THREE.Vector3[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = points.length;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const rand = seededRandom(5);
    const dummy = new THREE.Object3D();
    points.forEach((p, i) => {
      const s = 0.13 + rand() * 0.08;
      dummy.position.set(p.x, floorHeightAt(p.x, p.z) + s * 0.2, p.z);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.scale.set(s * 1.3, s * 0.5, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [points]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow receiveShadow frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshToonMaterial color={PATH_COLOR} gradientMap={toonGradient()} />
    </instancedMesh>
  );
}

/** Experience: a pebble path through time, oldest first, with a big engraved stone per role. */
function ExperiencePath() {
  const st = FLOOR_STATIONS.experience;
  const portrait = usePortrait();
  const roles = useMemo(() => [...experience].reverse(), []);
  const spots = useMemo(
    () =>
      roles.map((_, i) => {
        const t = roles.length === 1 ? 0 : i / (roles.length - 1) - 0.5;
        return portrait
          ? new THREE.Vector3(st.x + (i % 2 === 0 ? -0.9 : 0.9), 0, st.z + t * 6.4)
          : new THREE.Vector3(st.x + t * 5.8, 0, st.z + (i % 2 === 0 ? 0.8 : -0.8));
      }),
    [roles, portrait, st],
  );
  const path = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const curve = new THREE.CatmullRomCurve3(spots, false, "catmullrom", 0.5);
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const p = curve.getPoint(i / n);
      // Leave a gap around each big stone.
      if (spots.every((s) => Math.hypot(s.x - p.x, s.z - p.z) > 1.35)) pts.push(p);
    }
    // A few stray pebbles leading in and out.
    const first = spots[0];
    const last = spots[spots.length - 1];
    const dir = last.clone().sub(first).normalize();
    for (let k = 1; k <= 3; k++) {
      pts.push(first.clone().addScaledVector(dir, -1.3 - k * 0.45));
      pts.push(last.clone().addScaledVector(dir, 1.3 + k * 0.45));
    }
    return pts;
  }, [spots]);

  return (
    <group>
      <PathPebbles points={path} />
      {roles.map((r, i) => (
        <Stone
          key={r.role}
          x={spots[i].x}
          z={spots[i].z}
          width={2.5}
          depth={1.75}
          height={0.5}
          rotation={(i - 1) * 0.05}
          color={STONE_COLORS[(i + 1) % STONE_COLORS.length]}
          variant={i + 1}
          lines={[
            { text: stoneLabels.experienceShort[roles.length - 1 - i] ?? r.org, size: 1.1, bold: true },
            ...wrapLabel(r.role, 18).map((text) => ({ text, size: 0.72 })),
            { text: r.period, size: 0.62 },
          ]}
        />
      ))}
    </group>
  );
}

export default function FloorStones() {
  return (
    <group>
      <AboutStones />
      <SkillStones />
      <ExperiencePath />
    </group>
  );
}
