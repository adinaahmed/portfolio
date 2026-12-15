import { Fragment, useEffect } from "react";
import { dive, SECTION_STATION } from "../scene/dive";
import { useStore, type Section } from "../store/useStore";
import Footer from "./Footer";
import { VISIBLE_SECTIONS } from "./sectionList";
import About from "./sections/About";
import Achievements from "./sections/Achievements";
import Contact from "./sections/Contact";
import Education from "./sections/Education";
import Experience from "./sections/Experience";
import Glance from "./sections/Glance";
import Hero from "./sections/Hero";
import Leadership from "./sections/Leadership";
import Projects from "./sections/Projects";
import Skills from "./sections/Skills";

const SECTION_COMPONENTS: Record<Section, () => React.JSX.Element | null> = {
  hero: Hero,
  about: About,
  glance: Glance,
  projects: Projects,
  education: Education,
  experience: Experience,
  leadership: Leadership,
  skills: Skills,
  achievements: Achievements,
  contact: Contact,
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Follows the page scroll:
 * - the dive: the camera holds still while a section is read, and moves on in the pond break after it;
 * - the veil: the pond behind softly blurs and dims while a section fills the screen, and clears in the breaks;
 * - the current section, for the header links.
 */
function usePageScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const mid = vh / 2;
      const items = VISIBLE_SECTIONS.map((id) => ({ id, el: document.getElementById(id) })).filter(
        (x): x is { id: Section; el: HTMLElement } => x.el !== null,
      );
      if (!items.length) return;
      const rects = items.map((x) => x.el.getBoundingClientRect());

      let station = SECTION_STATION[items[items.length - 1].id];
      let current: Section = items[0].id;
      // How much of the middle half of the screen is covered by sections (the hero doesn't count):
      // a centred pond break leaves it empty, any section in the middle fills it, however short.
      const bandTop = vh * 0.25;
      const bandBottom = vh * 0.75;
      let coverage = 0;
      for (let i = 0; i < items.length; i++) {
        const r = rects[i];
        if (r.top <= mid) current = items[i].id;
        if (items[i].id !== "hero") coverage += Math.max(0, Math.min(bandBottom, r.bottom) - Math.max(bandTop, r.top)) / (bandBottom - bandTop);
      }
      for (let i = 0; i < items.length; i++) {
        const r = rects[i];
        if (mid < r.top) {
          station = SECTION_STATION[items[i].id];
          break;
        }
        if (mid <= r.bottom) {
          station = SECTION_STATION[items[i].id];
          break;
        }
        const next = rects[i + 1];
        if (next && mid < next.top) {
          // In the pond break between two sections: glide from one station to the next.
          const f = smoothstep(r.bottom, next.top, mid);
          station = SECTION_STATION[items[i].id] + (SECTION_STATION[items[i + 1].id] - SECTION_STATION[items[i].id]) * f;
          break;
        }
      }
      dive.station = station;

      const veil = smoothstep(0.08, 0.45, coverage);
      root.style.setProperty("--veil", veil.toFixed(3));
      root.classList.toggle("veiled", veil > 0.01);

      if (useStore.getState().section !== current) useStore.getState().setSection(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Sections change height as their content animates in and images load.
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // The page should not scroll away while a card is open.
  const locked = useStore((s) => s.selectedProjectId !== null || s.infoCard !== null);
  useEffect(() => {
    document.documentElement.classList.toggle("scroll-locked", locked);
  }, [locked]);
}

/** The scrolling page: content sections with short, empty "pond breaks" between them. */
export default function Page() {
  usePageScroll();
  return (
    <main id="main" className="page ui-layer">
      {VISIBLE_SECTIONS.map((id, i) => {
        const Component = SECTION_COMPONENTS[id];
        return (
          <Fragment key={id}>
            {i > 0 && <div className="pond-break" aria-hidden="true" />}
            <Component />
          </Fragment>
        );
      })}
      <Footer />
    </main>
  );
}
