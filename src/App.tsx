import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { loadGithubStats } from "./data/github";
import { ui } from "./data/portfolio";
import { markFailed, markLoaded } from "./store/loadProgress";
import { useStore } from "./store/useStore";
import AudioDriver from "./ui/AudioDriver";
import Loader from "./ui/Loader";
import Header from "./ui/Header";
import Overlay from "./ui/Overlay";
import Page from "./ui/Page";
import Zen from "./ui/Zen";
import "./ui/ui.css";

markLoaded("boot");

// The 3D scene is its own chunk, so the page (and the loading screen) appear right away.
const PondCanvas = lazy(() =>
  import("./scene/PondCanvas").then((m) => {
    markLoaded("scene");
    return m;
  }),
);

/** If WebGL is unavailable the page still works: the plain HTML sections hold everything. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    markFailed();
  }
  render() {
    return this.state.failed ? <div className="scene-fallback" aria-hidden="true" /> : this.props.children;
  }
}

export default function App() {
  // Follow the system "reduce motion" setting, also when it changes while the page is open.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => useStore.getState().setReducedMotion(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lite mode also drops the blur behind the sections (see .scene-veil in ui.css).
  const lite = useStore((s) => s.lite);
  useEffect(() => {
    document.documentElement.classList.toggle("lite", lite);
  }, [lite]);

  useEffect(() => {
    // Warm the GitHub cache in the background so project cards show live data straight away.
    const id = window.setTimeout(() => void loadGithubStats(), 1500);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SceneBoundary>
        <Suspense fallback={null}>
          <PondCanvas />
        </Suspense>
      </SceneBoundary>
      <a className="skip-link" href="#main">
        {ui.skipToContent}
      </a>
      {/* Softly blurs and dims the pond while a section fills the screen (driven by Page). */}
      <div className="scene-veil" aria-hidden="true" />
      <Header />
      <Page />
      <Overlay />
      <Zen />
      <AudioDriver />
      <Loader />
    </MotionConfig>
  );
}
