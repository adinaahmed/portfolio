import { motion } from "motion/react";
import { experience, sections } from "../../data/portfolio";
import PageSection, { rise, stagger } from "./PageSection";

/** A vertical timeline of internships, newest first, with a pebble on each stop. */
export default function Experience() {
  return (
    <PageSection id="experience" title={sections.experience.heading}>
      <motion.ol className="timeline" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        {experience.map((e) => (
          <motion.li key={`${e.role}-${e.org}`} variants={rise}>
            <span className="timeline__pebble" aria-hidden="true" />
            <p className="timeline__period">{e.period}</p>
            <h3>{e.role}</h3>
            <p className="timeline__org">{e.org}</p>
            {e.points.length > 0 && (
              <ul>
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </motion.li>
        ))}
      </motion.ol>
    </PageSection>
  );
}
