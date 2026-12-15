import { motion } from "motion/react";
import { koiLegend, projects, sections, ui, type Project } from "../../data/portfolio";
import { useStore } from "../../store/useStore";
import { ExternalIcon, GitHubIcon } from "../icons";
import KoiSwatch from "../KoiSwatch";
import { scrollToSection } from "../scroll";
import { statusClass } from "../status";
import PageSection, { rise, stagger } from "./PageSection";

const MAX_CHIPS = 6;

/** One project in the grid. The whole card opens the detailed project card. */
function ProjectTile({ project: p }: { project: Project }) {
  const selectProject = useStore((s) => s.selectProject);
  const extra = p.tech.length - MAX_CHIPS;
  return (
    <motion.li variants={rise} className="project-tile" whileHover={{ y: -5 }}>
      <div className={`project-tile__cover project-tile__cover--${p.koi}`}>
        {p.image ? <img src={p.image} alt="" loading="lazy" /> : <KoiSwatch pattern={p.koi} size={96} />}
        {p.featured && <span className="badge-featured">{ui.featured}</span>}
      </div>
      <div className="project-tile__body">
        <h3>
          {/* Stretched over the whole card (see .project-tile__open::after). */}
          <button type="button" className="project-tile__open" onClick={() => selectProject(p.id)}>
            {p.name}
          </button>
        </h3>
        <p className="project-tile__tagline">{p.tagline}</p>
        {p.summary && <p className="project-tile__summary">{p.summary}</p>}
        <ul className="chips chips--small" aria-label={ui.techHeading}>
          {p.tech.slice(0, MAX_CHIPS).map((t) => (
            <li key={t}>{t}</li>
          ))}
          {extra > 0 && (
            <li className="chips__more">
              +{extra} {ui.moreTech}
            </li>
          )}
        </ul>
        <div className="project-tile__foot">
          <span className={statusClass(p.status)}>{p.status}</span>
          <span className="project-tile__links">
            {p.github && (
              <a className="icon-btn icon-btn--small ripple" href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: ${ui.githubLabel} ${ui.newTab}`}>
                <GitHubIcon size={17} />
              </a>
            )}
            {p.demo && (
              <a className="icon-btn icon-btn--small ripple" href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: ${ui.demoLabel} ${ui.newTab}`}>
                <ExternalIcon />
              </a>
            )}
            {p.video && (
              <a className="watch-pill ripple" href={p.video} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: ${ui.watchDemo.replace("▶ ", "")} ${ui.newTab}`}>
                {ui.watchDemo}
              </a>
            )}
            {p.demoOnRequest && (
              <button type="button" className="watch-pill watch-pill--soft ripple" onClick={() => scrollToSection("contact")} aria-label={`${p.name}: ${ui.requestDemo}`}>
                {ui.demoOnRequestPill}
              </button>
            )}
            {!p.github && !p.demo && !p.video && !p.demoOnRequest && <span className="private-pill">{ui.privateLabel}</span>}
          </span>
        </div>
      </div>
    </motion.li>
  );
}

export default function Projects() {
  const t = sections.projects;
  return (
    <PageSection id="projects" title={t.heading}>
      <p className="section-intro">{t.intro}</p>
      <motion.ul className="project-grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
        {projects.map((p) => (
          <ProjectTile key={p.id} project={p} />
        ))}
      </motion.ul>
      <div className="koi-note">
        <p>{t.koiNote}</p>
        <ul className="mini-legend" aria-label={ui.legendTitle}>
          {koiLegend.map((l) => (
            <li key={l.pattern}>
              <KoiSwatch pattern={l.pattern} size={22} />
              {l.category}
            </li>
          ))}
        </ul>
      </div>
    </PageSection>
  );
}
