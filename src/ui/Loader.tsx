import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ui } from "../data/portfolio";
import { markRevealed, useLoadProgress } from "../store/loadProgress";

/**
 * Loading screen: a drop of ink spreading through water. The ink grows with the real
 * loading progress (scene code, WebGL, shader compilation, first frames), then floods
 * the screen and fades away to reveal the pond.
 */
export default function Loader() {
  const target = useLoadProgress((s) => s.progress);
  const [shown, setShown] = useState(0);
  const [gone, setGone] = useState(false);
  const shownRef = useRef(0);

  // Ease the displayed value towards the real progress so the ink spreads smoothly.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Time-based easing, so slow devices are not held back by a low frame rate.
      const dt = Math.min(0.5, Math.max(0, (now - last) / 1000));
      last = now;
      const next = shownRef.current + (target - shownRef.current) * (1 - Math.exp(-dt * 7));
      shownRef.current = Math.abs(target - next) < 0.002 ? target : Math.min(1, Math.max(0, next));
      setShown(shownRef.current);
      if (shownRef.current < target) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  useEffect(() => {
    if (shown >= 1) {
      const t = window.setTimeout(() => setGone(true), 450);
      return () => window.clearTimeout(t);
    }
  }, [shown]);

  const pct = Math.round(shown * 100);
  const r = 4 + shown * 64; // ink radius in % of the viewBox

  return (
    <AnimatePresence onExitComplete={markRevealed}>
      {!gone && (
        <motion.div
          className="loader"
          role="progressbar"
          aria-label={ui.loading}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeOut" } }}
        >
          <svg className="loader__ink" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <filter id="ink-spread" x="-50%" y="-50%" width="200%" height="200%">
                <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4">
                  <animate attributeName="baseFrequency" dur="9s" values="0.035;0.045;0.035" repeatCount="indefinite" />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" scale={10 + shown * 14} />
                <feGaussianBlur stdDeviation="0.6" />
              </filter>
              <radialGradient id="ink-fill">
                <stop offset="0%" stopColor="#0B3440" stopOpacity="1" />
                <stop offset="65%" stopColor="#0E4A58" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#127085" stopOpacity="0.5" />
              </radialGradient>
            </defs>
            <g filter="url(#ink-spread)">
              <circle cx="50" cy="50" r={r} fill="url(#ink-fill)" />
              {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2 + 0.4;
                const d = r * 0.8;
                return <circle key={i} cx={50 + Math.cos(a) * d} cy={50 + Math.sin(a) * d} r={r * 0.32} fill="#0E4A58" opacity={0.75} />;
              })}
            </g>
            <circle cx="50" cy={Math.max(6, 50 - 44 * (1 - Math.min(1, shown * 6)))} r={2.2} fill="#0B3440" opacity={shown < 0.16 ? 1 : 0} />
          </svg>
          <div className="loader__label">
            <span>{ui.loading}</span>
            <strong>{pct}%</strong>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
