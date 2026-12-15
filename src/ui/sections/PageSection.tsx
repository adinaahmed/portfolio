import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import type { Section } from "../../store/useStore";

/** Children that fade up one after another once the panel scrolls into view. */
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
export const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 150, damping: 20 } },
};

/** A content section: a centred frosted-glass panel with a clear heading. */
export default function PageSection({
  id,
  title,
  kicker,
  decoration,
  className = "",
  children,
}: {
  id: Section;
  title: string;
  kicker?: string;
  /** Something small and playful shown beside the heading (decorative). */
  decoration?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`page-section page-section--${id} ${className}`} aria-labelledby={`${id}-title`}>
      <motion.div
        className="section-panel glass"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ type: "spring", stiffness: 90, damping: 20 }}
      >
        <header className={decoration ? "section-head section-head--decorated" : "section-head"}>
          <div>
            {kicker && <p className="section-kicker">{kicker}</p>}
            <h2 id={`${id}-title`}>{title}</h2>
          </div>
          {decoration}
        </header>
        {children}
      </motion.div>
    </section>
  );
}
