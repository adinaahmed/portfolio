import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { now, ui } from "../data/portfolio";
import { useStore } from "../store/useStore";
import { useDialogFocus } from "./useDialogFocus";

/** "Currently building" card, opened by the turtle (or from the menu). */
export default function InfoCard() {
  const open = useStore((s) => s.infoCard === "now");
  const setInfoCard = useStore((s) => s.setInfoCard);
  const root = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const close = () => setInfoCard(null);
  useDialogFocus(open, root, closeBtn, close);

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="backdrop" className="card-backdrop card-backdrop--center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
      )}
      {open && (
        <motion.article
          key="now"
          ref={root}
          className="info-card glass"
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-card-title"
          initial={{ opacity: 0, y: 30, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          <button ref={closeBtn} type="button" className="card-close" aria-label={ui.close} onClick={close}>
            <span aria-hidden="true">×</span>
          </button>
          <p className="card-kicker">
            <span aria-hidden="true">🐢 </span>
            {now.motto}
          </p>
          <h2 id="info-card-title">{now.title}</h2>
          {now.building.map((b) => (
            <div key={b.name} className="now-block">
              <h3>{b.name}</h3>
              <p className="muted">{b.status}</p>
              {b.progress.length > 0 && (
                <ul className="card-highlights">
                  {b.progress.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {now.almostComplete.length > 0 && (
            <>
              <h3>{now.almostCompleteHeading}</h3>
              {now.almostComplete.map((b) => (
                <div key={b.name} className="now-block now-block--almost">
                  <h3>{b.name}</h3>
                  <p className="muted">{b.status}</p>
                </div>
              ))}
            </>
          )}
          <h3>{now.learningHeading}</h3>
          <ul className="chips">
            {now.learning.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </motion.article>
      )}
    </AnimatePresence>
  );
}
