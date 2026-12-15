import { create } from "zustand";
import { pondBadges, ui, type BadgeId } from "../data/portfolio";

/** Page sections, top to bottom. */
export const PAGE_SECTIONS = [
  "hero",
  "about",
  "glance",
  "projects",
  "education",
  "experience",
  "leadership",
  "skills",
  "achievements",
  "contact",
] as const;
export type Section = (typeof PAGE_SECTIONS)[number];

export interface Pellet {
  id: number;
  x: number;
  z: number;
  /** Scene clock time (seconds) when the pellet was dropped. */
  born: number;
}

export interface Toast {
  id: number;
  text: string;
  /** "badge" toasts show an achievement icon. */
  icon?: string;
  kind: "info" | "badge";
}

const MAX_PELLETS = 40;
const SAVE_KEY = "koi-pond:progress:v1";

/** Weak devices (few cores or little memory) start in "lite" mode: fewer koi, no post-processing. */
function detectLite() {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 8;
    const memory = nav.deviceMemory ?? 8;
    return cores <= 4 || memory <= 4 || new URLSearchParams(location.search).has("lite");
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

interface Saved {
  achievements: Partial<Record<BadgeId, true>>;
}

function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<Saved>;
      return { achievements: s.achievements ?? {} };
    }
  } catch {
    // Private mode or corrupt data: start fresh.
  }
  return { achievements: {} };
}

function save(data: Saved) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Storage unavailable: progress just won't persist.
  }
}

interface PondState {
  selectedProjectId: string | null;
  hoveredProjectId: string | null;
  section: Section;
  isNight: boolean;
  soundOn: boolean;
  isRaining: boolean;
  lite: boolean;
  reducedMotion: boolean;
  zen: boolean;
  pellets: Pellet[];
  toasts: Toast[];
  /** "now" opens the "Currently building" card (from the turtle or the menu). */
  infoCard: "now" | null;
  unlocked: Partial<Record<BadgeId, true>>;

  selectProject: (id: string | null) => void;
  setHovered: (id: string | null) => void;
  setSection: (section: Section) => void;
  toggleNight: () => void;
  toggleSound: () => void;
  setRaining: (on: boolean) => void;
  setLite: (lite: boolean) => void;
  setReducedMotion: (on: boolean) => void;
  setZen: (on: boolean) => void;
  dropPellets: (pellets: Omit<Pellet, "id">[]) => void;
  eatPellet: (id: number) => void;
  removePellets: (ids: number[]) => void;
  pushToast: (text: string, icon?: string, kind?: Toast["kind"]) => void;
  dropToast: (id: number) => void;
  setInfoCard: (card: "now" | null) => void;
  unlock: (id: BadgeId) => void;
}

let nextPelletId = 1;
let nextToastId = 1;
const saved = loadSaved();

export const useStore = create<PondState>((set, get) => ({
  selectedProjectId: null,
  hoveredProjectId: null,
  section: "hero",
  isNight: false,
  soundOn: false, // ambient sound is off by default
  isRaining: false,
  lite: detectLite(),
  reducedMotion: prefersReducedMotion(),
  zen: false,
  pellets: [],
  toasts: [],
  infoCard: null,
  unlocked: saved.achievements,

  selectProject: (id) => set({ selectedProjectId: id }),
  setHovered: (id) => set({ hoveredProjectId: id }),
  setSection: (section) => {
    set({ section });
    // The contact shrine sits on the pond floor: reaching it means the whole dive is done.
    if (section === "contact") get().unlock("depths");
  },
  toggleNight: () => {
    const isNight = !get().isNight;
    set({ isNight });
    if (isNight) get().unlock("night");
  },
  toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
  setRaining: (isRaining) => {
    set({ isRaining });
    if (isRaining) get().unlock("rain");
  },
  setLite: (lite) => set({ lite }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setZen: (zen) => set({ zen }),
  dropPellets: (pellets) => {
    set((s) => ({
      pellets: [...s.pellets, ...pellets.map((p) => ({ ...p, id: nextPelletId++ }))].slice(-MAX_PELLETS),
    }));
    get().unlock("fed");
  },
  eatPellet: (id) => set((s) => ({ pellets: s.pellets.filter((p) => p.id !== id) })),
  removePellets: (ids) => set((s) => ({ pellets: s.pellets.filter((p) => !ids.includes(p.id)) })),
  pushToast: (text, icon, kind = "info") => set((s) => ({ toasts: [...s.toasts, { id: nextToastId++, text, icon, kind }].slice(-4) })),
  dropToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setInfoCard: (infoCard) => set({ infoCard }),
  unlock: (id) => {
    const { unlocked, pushToast } = get();
    if (unlocked[id]) return;
    const next = { ...unlocked, [id]: true as const };
    set({ unlocked: next });
    save({ achievements: next });
    const a = pondBadges.find((x) => x.id === id);
    if (a) pushToast(`${ui.achievementUnlocked}: ${a.title}`, a.icon, "badge");
    if (pondBadges.every((x) => next[x.id])) pushToast(ui.secretUnlocked, "💌", "badge");
  },
}));
