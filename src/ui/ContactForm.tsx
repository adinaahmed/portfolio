import { useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { profile, sections } from "../data/portfolio";

const text = sections.contact;
const FORM_ID = import.meta.env.VITE_FORMSPREE_ID?.trim();

type Status = "idle" | "sending" | "sent" | "error" | "unconfigured";

/** A paper lantern that drifts up and away across the pond, then fades out. */
function LanternFlight({ from, onDone }: { from: { x: number; y: number }; onDone: () => void }) {
  return createPortal(
    <motion.div
      className="lantern-flight"
      style={{ left: from.x, top: from.y }}
      initial={{ x: "-50%", y: "-50%", scale: 0.3, opacity: 0, rotate: 0 }}
      animate={{
        x: ["-50%", "-30%", "10%", "120%", "260%"],
        y: ["-50%", "-140%", "-320%", "-560%", "-860%"],
        scale: [0.3, 1, 0.95, 0.8, 0.6],
        opacity: [0, 1, 1, 0.9, 0],
        rotate: [0, -6, 5, -4, 3],
      }}
      transition={{ duration: 6.5, ease: "easeInOut", times: [0, 0.12, 0.4, 0.75, 1] }}
      onAnimationComplete={onDone}
      aria-hidden="true"
    >
      <svg viewBox="0 0 60 84" width="60" height="84">
        <defs>
          <radialGradient id="lantern-glow" cx="50%" cy="55%" r="60%">
            <stop offset="0%" stopColor="#FFF4D6" />
            <stop offset="55%" stopColor="#FFC46B" />
            <stop offset="100%" stopColor="#F26B3A" />
          </radialGradient>
        </defs>
        <rect x="18" y="4" width="24" height="7" rx="2" fill="#5A3A2A" />
        <path d="M14 12 Q30 6 46 12 Q56 40 46 70 Q30 76 14 70 Q4 40 14 12 Z" fill="url(#lantern-glow)" />
        <path d="M30 9 V73 M20 12 Q14 40 20 71 M40 12 Q46 40 40 71" stroke="#E08A3A" strokeWidth="1.3" fill="none" opacity="0.7" />
        <rect x="20" y="70" width="20" height="6" rx="2" fill="#5A3A2A" />
        <path d="M30 76 V83" stroke="#5A3A2A" strokeWidth="2" />
      </svg>
    </motion.div>,
    document.body,
  );
}

/**
 * Contact form posting to Formspree (form ID from VITE_FORMSPREE_ID). When sent, the form
 * folds up and becomes a glowing paper lantern that floats away across the pond.
 */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [lantern, setLantern] = useState<{ x: number; y: number } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    if (!FORM_ID) {
      setStatus("unconfigured");
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${encodeURIComponent(FORM_ID)}`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      const r = form.getBoundingClientRect();
      setLantern({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const mail = (
    <a href={`mailto:${profile.email}`} className="text-link">
      {profile.email}
    </a>
  );

  return (
    <div className="contact-form-wrap">
      <AnimatePresence mode="wait" initial={false}>
        {status !== "sent" ? (
          <motion.form
            key="form"
            ref={formRef}
            className="contact-form"
            onSubmit={onSubmit}
            noValidate
            style={{ transformOrigin: "50% 50%" }}
            // Folding: squashes into a narrow glowing strip before the lantern takes off.
            exit={{
              scaleY: [1, 0.2, 0.08],
              scaleX: [1, 0.6, 0.25],
              opacity: [1, 1, 0],
              backgroundColor: ["rgba(255,255,255,0)", "rgba(255,196,107,0.6)", "rgba(255,196,107,0.9)"],
              borderRadius: ["14px", "30px", "40px"],
              transition: { duration: 0.6, ease: "easeIn" },
            }}
          >
            <label>
              <span>{text.nameLabel}</span>
              <input name="name" autoComplete="name" required maxLength={120} />
            </label>
            <label>
              <span>{text.emailLabel}</span>
              <input name="email" type="email" autoComplete="email" required maxLength={200} />
            </label>
            <label>
              <span>{text.messageLabel}</span>
              <textarea name="message" rows={4} required maxLength={5000} />
            </label>
            {/* Spam trap for bots; hidden from people. */}
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />
            <button type="submit" className="btn btn--primary btn--glow" disabled={status === "sending"}>
              {status === "sending" ? text.sending : text.send}
            </button>
            <div role="status" aria-live="polite" className="form-status">
              {status === "error" && (
                <p>
                  {text.error} {mail}
                </p>
              )}
              {status === "unconfigured" && (
                <p>
                  {text.notConfigured} {mail}
                </p>
              )}
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="sent"
            className="contact-sent"
            role="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.5 } }}
            exit={{ opacity: 0 }}
          >
            <h3>{text.sentHeading}</h3>
            <p>{text.sentBody}</p>
            <button type="button" className="btn" onClick={() => setStatus("idle")}>
              {text.sendAnother}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {lantern && <LanternFlight from={lantern} onDone={() => setLantern(null)} />}
    </div>
  );
}
