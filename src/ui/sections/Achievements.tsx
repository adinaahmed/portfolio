import { motion } from "motion/react";
import { awards, certifications, sections, ui, type Award } from "../../data/portfolio";
import { hasAchievements } from "../sectionList";
import PageSection, { rise, stagger } from "./PageSection";

function AwardList({ heading, items }: { heading: string; items: Award[] }) {
  const t = sections.achievements;
  if (!items.length) return null;
  return (
    <div className="award-group">
      <h3 className="subheading">{heading}</h3>
      <motion.ul className="card-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        {items.map((a) => (
          <motion.li key={a.title} variants={rise} className="info-tile">
            {a.date && <p className="info-tile__period">{a.date}</p>}
            <h3>{a.title}</h3>
            {a.issuer && <p className="info-tile__org">{a.issuer}</p>}
            {a.description && <p className="info-tile__text">{a.description}</p>}
            {a.link && (
              <a className="text-link" href={a.link} target="_blank" rel="noopener noreferrer" aria-label={`${t.viewLabel}: ${a.title} ${ui.newTab}`}>
                {t.viewLabel}
              </a>
            )}
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}

/** Hidden entirely until there is at least one achievement or certification in portfolio.ts. */
export default function Achievements() {
  if (!hasAchievements) return null;
  const t = sections.achievements;
  return (
    <PageSection id="achievements" title={t.heading}>
      <AwardList heading={t.awardsHeading} items={awards} />
      <AwardList heading={t.certificationsHeading} items={certifications} />
    </PageSection>
  );
}
