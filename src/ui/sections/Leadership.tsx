import { motion } from "motion/react";
import { leadership, sections, type KoiPattern } from "../../data/portfolio";
import KoiSwatch from "../KoiSwatch";
import PageSection, { rise, stagger } from "./PageSection";

// A little school of koi, each with its own place in the group.
const SCHOOL: { pattern: KoiPattern; x: number; y: number; size: number; delay: number }[] = [
  { pattern: "kohaku", x: 0, y: 14, size: 34, delay: 0 },
  { pattern: "showa", x: 30, y: 0, size: 30, delay: 0.4 },
  { pattern: "ogon", x: 38, y: 28, size: 28, delay: 0.8 },
  { pattern: "asagi", x: 66, y: 12, size: 26, delay: 1.2 },
];

/** Tiny koi swimming together: across, a turn, and back again (decorative). */
function KoiSchool() {
  return (
    <motion.div
      className="koi-school"
      aria-hidden="true"
      animate={{ x: [0, 56, 56, 0, 0], scaleX: [1, 1, -1, -1, 1] }}
      transition={{ duration: 12, times: [0, 0.42, 0.5, 0.92, 1], repeat: Infinity, ease: "easeInOut" }}
    >
      {SCHOOL.map((k) => (
        <motion.span
          key={k.pattern}
          className="koi-school__fish"
          style={{ left: k.x, top: k.y }}
          animate={{ y: [0, -3, 0, 3, 0], rotate: [0, -4, 0, 4, 0] }}
          transition={{ duration: 2.4, delay: k.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          <KoiSwatch pattern={k.pattern} size={k.size} />
        </motion.span>
      ))}
    </motion.div>
  );
}

/** One card per organisation; its roles form a small progression, newest on top. */
export default function Leadership() {
  const t = sections.leadership;
  return (
    <PageSection id="leadership" kicker={t.heading} title={t.hook} decoration={<KoiSchool />}>
      <p className="section-intro section-intro--wide">{t.intro}</p>
      <motion.ul className="org-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
        {leadership.map((org) => (
          <motion.li key={org.org} variants={rise} className="org-card">
            <h3>{org.org}</h3>
            <ol className="role-path">
              {org.roles.map((r) => (
                <li key={r.title}>
                  <span className="role-path__dot" aria-hidden="true" />
                  <p className="role-path__title">{r.title}</p>
                  {r.period?.trim() && <p className="role-path__period">{r.period}</p>}
                  {r.description?.trim() && <p className="role-path__text">{r.description}</p>}
                </li>
              ))}
            </ol>
            {org.images && org.images.length > 0 && (
              <div className="org-card__images">
                {org.images.map((img) => (
                  <img key={img.src} src={img.src} alt={img.alt} loading="lazy" />
                ))}
              </div>
            )}
          </motion.li>
        ))}
      </motion.ul>
    </PageSection>
  );
}
