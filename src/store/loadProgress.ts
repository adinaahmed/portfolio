import { create } from "zustand";

// Real loading steps, weighted by roughly how long each takes.
const STEPS = {
  boot: 0.08, // page script running
  scene: 0.32, // 3D scene code downloaded
  context: 0.12, // WebGL context created
  compiled: 0.36, // every shader compiled on the GPU
  frames: 0.12, // first frames drawn
} as const;

export type LoadStep = keyof typeof STEPS;

interface LoadState {
  done: Partial<Record<LoadStep, true>>;
  progress: number;
  failed: boolean;
  /** The loading screen has finished fading out and the pond is visible. */
  revealed: boolean;
}

export const useLoadProgress = create<LoadState>(() => ({ done: {}, progress: 0, failed: false, revealed: false }));

export function markLoaded(step: LoadStep) {
  const { done } = useLoadProgress.getState();
  if (done[step]) return;
  const next = { ...done, [step]: true as const };
  const steps = Object.keys(next) as LoadStep[];
  // Exactly 1 once every step is done (the float sum of the weights can land just below 1).
  const progress =
    steps.length === Object.keys(STEPS).length ? 1 : Math.min(1, steps.reduce((sum, k) => sum + STEPS[k], 0));
  useLoadProgress.setState({ done: next, progress });
}

export function markRevealed() {
  useLoadProgress.setState({ revealed: true });
}

/** Lets the page finish loading without the 3D scene (e.g. no WebGL). */
export function markFailed() {
  useLoadProgress.setState({ failed: true, progress: 1 });
}
