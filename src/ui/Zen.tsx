import { useEffect } from "react";
import { ui } from "../data/portfolio";
import { useStore } from "../store/useStore";

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
}

/**
 * Zen mode: H (or the menu) hides every piece of text and UI, leaving only the pond.
 * Any key or tap brings everything back.
 */
export default function Zen() {
  const zen = useStore((s) => s.zen);

  useEffect(() => {
    document.documentElement.classList.toggle("zen", zen);
  }, [zen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { zen: on, setZen, selectedProjectId, infoCard } = useStore.getState();
      if (on) {
        e.preventDefault();
        setZen(false);
        return;
      }
      if ((e.key === "h" || e.key === "H") && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target) && !selectedProjectId && !infoCard) {
        setZen(true);
      }
    };
    // In zen mode the first tap only brings the page back (it doesn't feed the fish or click a koi).
    let swallowClick = false;
    const onDown = (e: PointerEvent) => {
      if (!useStore.getState().zen) return;
      e.stopPropagation();
      swallowClick = true;
      useStore.getState().setZen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <p className="sr-only" role="status" aria-live="polite">
      {zen ? ui.zenOn : ""}
    </p>
  );
}
