import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { pondBadges, profile, sections, thankYouNote, ui } from "../data/portfolio";
import { useStore } from "../store/useStore";
import { CloudIcon, DownloadIcon, LotusIcon, MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon, ZenIcon } from "./icons";
import { scrollToSection } from "./scroll";
import { NAV_SECTIONS } from "./sectionList";
import { MENU_BUTTON_ID } from "./useDialogFocus";

const PANEL_ID = "site-menu";

function Toggle({ pressed, onClick, label, children }: { pressed?: boolean; onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button type="button" className="menu-toggle" aria-pressed={pressed} onClick={onClick}>
      <span className="menu-toggle__icon">{children}</span>
      <span>{label}</span>
    </button>
  );
}

function Badges() {
  const unlocked = useStore((s) => s.unlocked);
  const count = pondBadges.filter((a) => unlocked[a.id]).length;
  const all = count === pondBadges.length;
  return (
    <>
      <p className="menu-note">
        {ui.menuBadges}: {count} / {pondBadges.length} {ui.achievementsProgress}
      </p>
      <ul className="badges">
        {pondBadges.map((a) => {
          const got = Boolean(unlocked[a.id]);
          return (
            <li key={a.id} className={got ? "badge badge--got" : "badge"}>
              <span className="badge__icon" aria-hidden="true">
                {got ? a.icon : "?"}
              </span>
              <span>
                <strong>{got ? a.title : ui.lockedBadge}</strong>
                <small>{a.hint}</small>
              </span>
            </li>
          );
        })}
      </ul>
      {all && (
        <div className="thank-you">
          <h4>{thankYouNote.title}</h4>
          {thankYouNote.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="thank-you__sig">— {thankYouNote.signature}</p>
        </div>
      )}
    </>
  );
}

/**
 * The one menu: CV, night mode and sound up front; section links on small screens;
 * the playful pond extras (rain, zen mode, badges) tucked into a fold at the bottom.
 */
export default function Menu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const isNight = useStore((s) => s.isNight);
  const soundOn = useStore((s) => s.soundOn);
  const isRaining = useStore((s) => s.isRaining);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus({ preventScroll: true });
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const store = useStore.getState;
  const closeThen = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div className="menu">
      <motion.button
        ref={button}
        id={MENU_BUTTON_ID}
        type="button"
        className="icon-btn menu__button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        aria-label={open ? ui.menuClose : ui.menuOpen}
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.9 }}
        animate={{ rotate: open ? 15 : 0 }}
      >
        <LotusIcon open={open} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id={PANEL_ID}
            role="region"
            aria-label={ui.menuTitle}
            className="menu__panel glass"
            initial={{ opacity: 0, scale: 0.92, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -6 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          >
            <a className="menu-cv" href={profile.cv} download>
              <DownloadIcon /> {ui.cv}
            </a>
            <div className="menu-toggles">
              <Toggle pressed={isNight} onClick={store().toggleNight} label={ui.night}>
                {isNight ? <SunIcon /> : <MoonIcon />}
              </Toggle>
              <Toggle pressed={soundOn} onClick={store().toggleSound} label={ui.sound}>
                {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
              </Toggle>
            </div>

            <nav className="menu-jump" aria-label={ui.menuJump}>
              <p className="menu-heading">{ui.menuJump}</p>
              <ul>
                {NAV_SECTIONS.map((id) => (
                  <li key={id}>
                    <button type="button" onClick={closeThen(() => scrollToSection(id))}>
                      {sections[id].label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <details className="menu-section">
              <summary>{ui.menuExtras}</summary>
              <div className="menu-toggles menu-toggles--small">
                <Toggle pressed={isRaining} onClick={() => store().setRaining(!isRaining)} label={ui.rain}>
                  <CloudIcon />
                </Toggle>
                <Toggle onClick={closeThen(() => store().setZen(true))} label={ui.zen}>
                  <ZenIcon />
                </Toggle>
              </div>
              <Badges />
            </details>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
