import type { KoiPattern, Project } from "../../data/portfolio";
import type { Pellet } from "../../store/useStore";
import { boat, ISLAND, livePads, POND, pointer, view } from "../pondLayout";
import { seededRandom } from "../toon";

export interface KoiAgent {
  id: string;
  /** Set for koi that stand for a project; decorative koi have null. */
  projectId: string | null;
  pattern: KoiPattern;
  scale: number;
  seed: number;
  x: number;
  z: number;
  y: number;
  vx: number;
  vz: number;
  /** rotation.y of the koi group (head points along local +x). */
  heading: number;
  wander: number;
  cruise: number;
  depth: number;
  boost: number;
  swimPhase: number;
  swimAmp: number;
  surfaced: boolean;
}

/** Every koi currently in the pond, for the camera and other readers. */
export const liveKoi: KoiAgent[] = [];

const DECOR_PATTERNS: KoiPattern[] = ["kohaku", "showa", "asagi", "kohaku", "showa"];

export function createAgents(projects: Project[], decorCount = DECOR_PATTERNS.length): KoiAgent[] {
  const rand = seededRandom(42);
  const spot = () => {
    for (;;) {
      const x = view.cx + (rand() - 0.5) * view.halfWidth * 1.6;
      const z = view.cz + (rand() - 0.5) * view.halfDepth * 1.6;
      if (!insideIsland(x, z, 1.3)) return { x, z };
    }
  };
  const make = (id: string, projectId: string | null, pattern: KoiPattern, scale: number, cruise: number, depth: number) => {
    const { x, z } = spot();
    const angle = rand() * Math.PI * 2;
    return {
      id,
      projectId,
      pattern,
      scale,
      seed: rand() * 10,
      x,
      z,
      y: depth,
      vx: Math.cos(angle) * cruise,
      vz: Math.sin(angle) * cruise,
      heading: Math.atan2(-Math.sin(angle), Math.cos(angle)),
      wander: (rand() - 0.5) * 1.5,
      cruise,
      depth,
      boost: 0,
      swimPhase: rand() * 6,
      swimAmp: 0.1,
      surfaced: false,
    };
  };

  const agents: KoiAgent[] = projects.map((p) =>
    make(`koi-${p.id}`, p.id, p.koi, p.koi === "ogon" ? 1.6 : 1.3, p.koi === "ogon" ? 0.36 : 0.42, -0.75 - rand() * 0.3),
  );
  DECOR_PATTERNS.slice(0, decorCount).forEach((pattern, i) =>
    agents.push(make(`decor-${i}`, null, pattern, 0.75 + rand() * 0.15, 0.48 + rand() * 0.14, -1.35 - rand() * 0.4)),
  );
  return agents;
}

function insideIsland(x: number, z: number, margin: number) {
  const dx = (x - ISLAND.x) / (ISLAND.rx * margin);
  const dz = (z - ISLAND.z) / (ISLAND.rz * margin);
  return dx * dx + dz * dz < 1;
}

/** Height of a food pellet: it floats for a moment, then sinks slowly to the floor. */
export function pelletY(p: Pellet, time: number) {
  const age = Math.max(0, time - p.born);
  return Math.max(POND.floorY + 0.08, -0.02 - Math.max(0, age - 0.6) * 0.3);
}

export interface SimContext {
  time: number;
  pellets: Pellet[];
  selectedId: string | null;
  hoveredId: string | null;
  /** In the rain koi shelter under the lily pads. */
  raining: boolean;
  onEat: (pellet: Pellet, koi: KoiAgent) => void;
}

const W = { sep: 2.2, align: 0.35, coh: 0.12, wander: 0.6, cruise: 0.7, edge: 2.5, island: 4, pad: 4, flee: 7, food: 2.4, lure: 2.2, shelter: 1.4, boat: 3.5 };
const LURE_RANGE = 7;
const BOAT_RANGE = 2.2;
const MAX_FORCE = 2.6;
const FOOD_RANGE = 7;
const SCARE_RANGE = 2.6;
const SCARE_SPEED = 2.2;

function wrapAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

export function updateAgents(agents: KoiAgent[], dt: number, ctx: SimContext) {
  const eaten = new Set<number>();

  for (const a of agents) {
    const selected = a.projectId !== null && a.projectId === ctx.selectedId;
    const hovered = a.projectId !== null && a.projectId === ctx.hoveredId;
    let fx = 0;
    let fz = 0;
    let cruise = a.cruise;
    let targetY = a.depth;

    // Flocking: keep some personal space, loosely follow and stay near the others.
    let ax = 0, az = 0, an = 0, cx = 0, cz = 0, cn = 0;
    for (const o of agents) {
      if (o === a) continue;
      const dx = a.x - o.x;
      const dz = a.z - o.z;
      const d = Math.hypot(dx, dz);
      const sepR = 0.55 * (a.scale + o.scale) + 0.3;
      if (d < sepR && d > 1e-4) {
        const k = (1 - d / sepR) * W.sep;
        fx += (dx / d) * k;
        fz += (dz / d) * k;
      }
      if (d < 2.5) { ax += o.vx; az += o.vz; an++; }
      if (d < 3.5) { cx += o.x; cz += o.z; cn++; }
    }
    if (!selected) {
      if (an) {
        const l = Math.hypot(ax, az) || 1;
        fx += ((ax / l) * cruise - a.vx) * W.align;
        fz += ((az / l) * cruise - a.vz) * W.align;
      }
      if (cn) {
        fx += (cx / cn - a.x) * W.coh;
        fz += (cz / cn - a.z) * W.coh;
      }
    }

    // Wander: a slowly drifting turn, so every koi meanders on its own path.
    a.wander = Math.max(-1.2, Math.min(1.2, a.wander + (Math.random() - 0.5) * 2.4 * dt));
    const angle = Math.atan2(a.vz, a.vx) + a.wander * (selected ? 0.3 : 1);

    // Food: swim to the nearest pellet and follow it down as it sinks.
    let food: Pellet | null = null;
    if (!selected) {
      let best = FOOD_RANGE;
      for (const p of ctx.pellets) {
        if (eaten.has(p.id)) continue;
        const d = Math.hypot(p.x - a.x, p.z - a.z);
        if (d < best) { best = d; food = p; }
      }
    }
    if (food) {
      const py = pelletY(food, ctx.time);
      const dx = food.x - a.x;
      const dz = food.z - a.z;
      const d = Math.hypot(dx, dz) || 1;
      cruise = a.cruise * 1.7;
      fx += ((dx / d) * cruise - a.vx) * W.food;
      fz += ((dz / d) * cruise - a.vz) * W.food;
      targetY = Math.max(POND.floorY + 0.35, Math.min(-0.25, py));
      if (d < 0.14 + 0.24 * a.scale && Math.abs(a.y - py) < 0.5) {
        eaten.add(food.id);
        a.boost = 0.6;
        ctx.onEat(food, a);
      }
    } else {
      fx += (Math.cos(angle) * cruise - a.vx) * W.wander;
      fz += (Math.sin(angle) * cruise - a.vz) * W.wander;
    }

    // Hold the pointer down and nearby koi gather around it, curious.
    const luring = pointer.lure && !selected && Math.hypot(pointer.x - a.x, pointer.z - a.z) < LURE_RANGE;
    if (luring && !food) {
      const dx = pointer.x - a.x;
      const dz = pointer.z - a.z;
      const d = Math.hypot(dx, dz) || 1;
      const want = Math.min(1, d / 1.5) * a.cruise * 1.6; // slow down as they arrive
      fx += ((dx / d) * want - a.vx) * W.lure;
      fz += ((dz / d) * want - a.vz) * W.lure;
      cruise = Math.max(0.18, want);
      targetY = -0.45;
    }

    // In the rain, shelter under the nearest lily pad.
    let sheltering = false;
    if (ctx.raining && !selected && !food && !luring) {
      let best = 7;
      let pad: (typeof livePads)[number] | null = null;
      for (const p of livePads) {
        const d = Math.hypot(p.x - a.x, p.z - a.z);
        if (d < best) { best = d; pad = p; }
      }
      if (pad) {
        sheltering = true;
        const dx = pad.x - a.x;
        const dz = pad.z - a.z;
        const d = Math.hypot(dx, dz) || 1;
        const want = Math.min(1, d / (pad.radius + 0.5)) * a.cruise;
        fx += ((dx / d) * want - a.vx) * W.shelter;
        fz += ((dz / d) * want - a.vz) * W.shelter;
        cruise = Math.max(0.12, want);
        targetY = Math.min(targetY, -0.9);
      }
    }

    // Dive away from Adina's boat as it passes overhead.
    if (boat.active && !selected) {
      const dx = a.x - boat.x;
      const dz = a.z - boat.z;
      const d = Math.hypot(dx, dz);
      if (d < BOAT_RANGE && d > 1e-4) {
        const k = 1 - d / BOAT_RANGE;
        fx += (dx / d) * k * W.boat;
        fz += (dz / d) * k * W.boat;
        targetY = Math.min(targetY, POND.floorY + 0.7);
        a.boost = Math.max(a.boost, k * 0.6);
      }
    }

    if (selected) {
      cruise = 0.16;
      targetY = -0.18; // rise to just under the surface
    } else if (hovered) {
      cruise = 0.22; // slow down so it is easy to click
    }

    // Keep a steady cruising speed.
    const speed = Math.hypot(a.vx, a.vz) || 1e-4;
    fx += ((a.vx / speed) * cruise - a.vx) * W.cruise;
    fz += ((a.vz / speed) * cruise - a.vz) * W.cruise;

    // Stay inside the visible pond.
    const m = 1.3;
    const minX = view.cx - view.halfWidth + m, maxX = view.cx + view.halfWidth - m;
    const minZ = view.cz - view.halfDepth + m, maxZ = view.cz + view.halfDepth - m;
    if (a.x < minX) fx += (minX - a.x) * W.edge;
    if (a.x > maxX) fx -= (a.x - maxX) * W.edge;
    if (a.z < minZ) fz += (minZ - a.z) * W.edge;
    if (a.z > maxZ) fz -= (a.z - maxZ) * W.edge;

    // Steer around the plant island.
    {
      const dx = (a.x - ISLAND.x) / (ISLAND.rx * 1.15);
      const dz = (a.z - ISLAND.z) / (ISLAND.rz * 1.15);
      const e = Math.hypot(dx, dz);
      if (e < 1.3) {
        const k = ((1.3 - e) / 1.3) * W.island * 3;
        fx += (dx / (e || 1)) * k;
        fz += (dz / (e || 1)) * k;
      }
    }

    // Swim around lily pads (unless sheltering under one from the rain).
    for (const pad of sheltering ? [] : livePads) {
      const dx = a.x - pad.x;
      const dz = a.z - pad.z;
      const d = Math.hypot(dx, dz);
      // A koi at the surface must not slide under a pad, so it keeps a wider berth.
      const r = pad.radius + (selected ? 1.1 : 0.6) * a.scale;
      if (d < r && d > 1e-4) {
        const k = (1 - d / r) * W.pad * (selected ? 2.5 : 1);
        fx += (dx / d) * k;
        fz += (dz / d) * k;
      }
    }

    // Scatter from a fast-moving cursor or finger (a slow hover only makes a koi curious).
    if (pointer.active && !pointer.lure && pointer.speed > SCARE_SPEED && !selected && !hovered) {
      const dx = a.x - pointer.x;
      const dz = a.z - pointer.z;
      const d = Math.hypot(dx, dz);
      if (d < SCARE_RANGE && d > 1e-4) {
        const k = 1 - d / SCARE_RANGE;
        fx += (dx / d) * k * W.flee;
        fz += (dz / d) * k * W.flee;
        a.boost = Math.max(a.boost, k);
      }
    }

    // Integrate.
    const f = Math.hypot(fx, fz);
    const maxForce = MAX_FORCE * (1 + a.boost * 2);
    if (f > maxForce) { fx *= maxForce / f; fz *= maxForce / f; }
    a.vx += fx * dt;
    a.vz += fz * dt;
    const maxSpeed = cruise * 1.6 + a.boost * 1.6;
    let v = Math.hypot(a.vx, a.vz);
    if (v > maxSpeed) { a.vx *= maxSpeed / v; a.vz *= maxSpeed / v; v = maxSpeed; }
    if (v < 0.1) {
      const k = 0.1 / (v || 1e-4);
      a.vx = (a.vx || 0.1) * k;
      a.vz *= k;
      v = 0.1;
    }
    a.x += a.vx * dt;
    a.z += a.vz * dt;
    a.y += (targetY - a.y) * Math.min(1, dt * (selected ? 1.2 : 1.8));
    a.boost = Math.max(0, a.boost - dt * 0.7);

    // Turn smoothly towards the direction of travel.
    const goal = Math.atan2(-a.vz, a.vx);
    a.heading += wrapAngle(goal - a.heading) * Math.min(1, dt * 5);

    // Tail beat: faster and wider when swimming fast.
    a.swimPhase += dt * (3 + v * 7);
    a.swimAmp += (0.07 + Math.min(v, 1.6) * 0.07 - a.swimAmp) * Math.min(1, dt * 3);
  }
}
