import { useEffect, useRef, type RefObject } from "react";

export const MENU_BUTTON_ID = "lotus-menu-button";

/**
 * Accessible dialog behaviour: focus moves into the dialog when it opens, Tab stays inside,
 * Esc closes it, and focus goes back where it came from when it closes.
 */
export function useDialogFocus(open: boolean, root: RefObject<HTMLElement | null>, first: RefObject<HTMLElement | null>, onClose: () => void) {
  const returnTo = useRef<Element | null>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement;
    first.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
        return;
      }
      if (e.key !== "Tab" || !root.current) return;
      const focusables = root.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, textarea, summary");
      if (!focusables.length) return;
      const a = focusables[0];
      const b = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        b.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const back = returnTo.current;
      if (back instanceof HTMLElement && document.contains(back) && back !== document.body) back.focus({ preventScroll: true });
      else document.getElementById(MENU_BUTTON_ID)?.focus({ preventScroll: true });
    };
  }, [open, root, first]);
}
