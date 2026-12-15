import { motion } from "motion/react";
import { sections, skills } from "../../data/portfolio";
import PageSection, { rise, stagger } from "./PageSection";

export default function Skills() {
  return (
    <PageSection id="skills" title={sections.skills.heading}>
      <motion.div className="skill-groups" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
        {Object.entries(skills).map(([group, items]) => (
          <motion.div key={group} variants={rise} className="skill-group">
            <h3>{group}</h3>
            <ul className="chips">
              {items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>
    </PageSection>
  );
}
