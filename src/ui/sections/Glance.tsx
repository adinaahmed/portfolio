import { motion } from "motion/react";
import { atAGlance, sections } from "../../data/portfolio";
import PageSection, { rise, stagger } from "./PageSection";

/** A clean profile card: the facts on one side, what I build on the other. */
export default function Glance() {
  const g = atAGlance;
  const facts: [string, string][] = [
    [g.labels.name, g.name],
    [g.labels.university, g.university],
    [g.labels.degree, g.degree],
    [g.labels.currently, g.currently],
    [g.labels.graduation, g.graduation],
    [g.labels.age, g.age],
  ];

  return (
    <PageSection id="glance" title={sections.glance.heading}>
      <div className="glance">
        <dl className="glance-facts">
          {facts
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>

        <div className="glance-build">
          <h3 className="subheading">{g.labels.mainDirection}</h3>
          <motion.ul className="chips chips--strong" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {g.mainDirection.map((d) => (
              <motion.li key={d} variants={rise}>
                {d}
              </motion.li>
            ))}
          </motion.ul>

          <h3 className="subheading">{g.labels.alsoBuildsWith}</h3>
          <motion.ul className="chips chips--light" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {g.alsoBuildsWith.map((d) => (
              <motion.li key={d} variants={rise}>
                {d}
              </motion.li>
            ))}
          </motion.ul>

        </div>
      </div>
    </PageSection>
  );
}
