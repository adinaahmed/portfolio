import { useEffect, useState } from "react";
import { useLoadProgress } from "../store/loadProgress";

const KEY = "koi-pond:visited";
const SHOW_FOR = 8000; // ms

/** True only on the very first visit (remembered in localStorage). */
const firstVisit = (() => {
  try {
    if (localStorage.getItem(KEY)) return false;
    localStorage.setItem(KEY, "1");
    return true;
  } catch {
    return true; // storage blocked: show the tips, they hide by themselves anyway
  }
})();

/** Whether to show the "scroll to dive" cue and the tips: first visit only, for a few seconds. */
export function useFirstVisitTips() {
  // Count from the moment the pond is revealed, not while the loading screen is up.
  const loaded = useLoadProgress((s) => s.revealed);
  const [expired, setExpired] = useState(!firstVisit);
  useEffect(() => {
    if (!loaded || expired) return;
    const t = window.setTimeout(() => setExpired(true), SHOW_FOR + 1500);
    return () => window.clearTimeout(t);
  }, [loaded, expired]);
  return loaded && !expired;
}
