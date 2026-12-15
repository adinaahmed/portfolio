import { motion } from "motion/react";
import { education, sections } from "../../data/portfolio";
import PageSection, { rise, stagger } from "./PageSection";

export default function Education() {
  const t = sections.education;
  return (
    <PageSection id="education" title={t.heading}>
      <motion.ul className="card-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        {education.map((e) => (
          <motion.li key={e.institution} variants={rise} className="info-tile">
            <p className="info-tile__period">{e.period}</p>
            <h3>{e.degree}</h3>
            <p className="info-tile__org">{e.institution}</p>
            {e.cgpa && (
              <p className="info-tile__meta">
                <strong>{t.cgpaLabel}:</strong> {e.cgpa}
              </p>
            )}
            {e.courses && e.courses.length > 0 && (
              <>
                <h4>{t.coursesLabel}</h4>
                <ul className="chips chips--small">
                  {e.courses.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </>
            )}
            {e.awards && e.awards.length > 0 && (
              <>
                <h4>{t.awardsLabel}</h4>
                <ul className="tidy-list">
                  {e.awards.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </>
            )}
          </motion.li>
        ))}
      </motion.ul>
    </PageSection>
  );
}
