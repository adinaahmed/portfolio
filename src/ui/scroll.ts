import type { Section } from "../store/useStore";

/** Glides the page (and so the camera) to a section. */
export function scrollToSection(id: Section) {
  if (id === "hero") {
    window.scrollTo({ top: 0, behavior: prefersReduced() ? "auto" : "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  // Sections keep a scroll-margin for the header (see .page-section in ui.css).
  el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "start" });
}

function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
