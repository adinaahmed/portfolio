import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { koiLegend, projects, ui } from "../data/portfolio";
import { useStore } from "../store/useStore";
import KoiSwatch from "./KoiSwatch";
import RepoStats from "./RepoStats";
import { scrollToSection } from "./scroll";
import { statusClass } from "./status";
import { MENU_BUTTON_ID } from "./useDialogFocus";

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
};
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

/** One titled block of the project page. */
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.section variants={item} className="card-block">
      <h3>{title}</h3>
      {children}
    </motion.section>
  );
}

/** "Title: the rest" becomes a bold lead-in followed by the rest. */
function Lead({ text }: { text: string }) {
  const i = text.indexOf(": ");
  if (i < 0 || i > 60) return <>{text}</>;
  return (
    <>
      <strong>{text.slice(0, i)}:</strong> {text.slice(i + 2)}
    </>
  );
}

/** Details of the chosen project. Closes with the X button, Esc, or a click outside. */
export default function ProjectCard() {
  const selectedId = useStore((s) => s.selectedProjectId);
  const selectProject = useStore((s) => s.selectProject);
  const project = projects.find((p) => p.id === selectedId);
  const legend = koiLegend.find((l) => l.pattern === project?.koi);
  const card = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const isOpen = Boolean(project);

  const close = () => selectProject(null);
  // "Request a demo": close the card, then glide to the contact form.
  const goToContact = useRef(false);
  const requestDemo = () => {
    goToContact.current = true;
    selectProject(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement;
    closeBtn.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        selectProject(null);
        return;
      }
      if (e.key !== "Tab" || !card.current) return;
      // Keep keyboard focus inside the card while it is open.
      const focusables = card.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (goToContact.current) {
        goToContact.current = false;
        scrollToSection("contact");
        document.querySelector<HTMLElement>("#contact input, #contact textarea")?.focus({ preventScroll: true });
        return;
      }
      const back = returnFocus.current;
      if (back instanceof HTMLElement && document.contains(back) && back !== document.body) back.focus();
      else document.getElementById(MENU_BUTTON_ID)?.focus({ preventScroll: true });
    };
  }, [isOpen, selectProject]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="backdrop"
          className="card-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        />
      )}
      {project && (
        <motion.article
          key={project.id}
          ref={card}
          className="project-card panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-card-title"
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
        >
          <button ref={closeBtn} className="card-close" aria-label={ui.closeProject} onClick={close}>
            <span aria-hidden="true">×</span>
          </button>

          <motion.div variants={list} initial="hidden" animate="show">
            <motion.header variants={item} className="card-header">
              <KoiSwatch pattern={project.koi} size={52} />
              <div>
                {legend && (
                  <p className="card-kicker">
                    {legend.name} · {legend.category}
                  </p>
                )}
                <h2 id="project-card-title">{project.name}</h2>
                <p className="card-tagline">{project.tagline}</p>
              </div>
            </motion.header>

            <motion.div variants={item} className="card-meta">
              <span className={statusClass(project.status)}>
                {project.status}
              </span>
              {project.featured && <span className="badge-featured">{ui.featured}</span>}
              <span className="card-context">{project.context}</span>
            </motion.div>

            <motion.div variants={item} className="card-actions">
              {project.github && (
                <a
                  className="btn btn--primary"
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ui.githubLabel} ${ui.newTab}`}
                >
                  {ui.githubLabel}
                </a>
              )}
              {project.video && (
                <a
                  className={project.github ? "btn" : "btn btn--primary"}
                  href={project.video}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ui.watchDemo.replace("▶ ", "")} ${ui.newTab}`}
                >
                  {ui.watchDemo}
                </a>
              )}
              {project.demo && (
                <a className="btn" href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`${ui.demoLabel} ${ui.newTab}`}>
                  {ui.demoLabel}
                </a>
              )}
              {project.demoOnRequest && (
                <button type="button" className="btn btn--primary" onClick={requestDemo}>
                  {ui.requestDemo}
                </button>
              )}
              {!project.github && !project.video && !project.demo && !project.demoOnRequest && (
                <span className="btn btn--muted" aria-disabled="true">
                  {ui.privateLabel}
                </span>
              )}
            </motion.div>
            {project.privateNote && (
              <motion.p variants={item} className="card-private-note">
                {project.privateNote}
              </motion.p>
            )}

            {project.github && <RepoStats url={project.github} />}

            {/* Each block appears only when the project has that information. */}
            {(project.problem || project.solution || project.description) && (
              <Block title={ui.overviewHeading}>
                {project.problem || project.solution ? (
                  <div className="card-overview">
                    {project.problem && (
                      <div>
                        <h4>{ui.problemHeading}</h4>
                        <p>{project.problem}</p>
                      </div>
                    )}
                    {project.solution && (
                      <div>
                        <h4>{ui.solutionHeading}</h4>
                        <p>{project.solution}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="card-description">{project.description}</p>
                )}
              </Block>
            )}

            {project.role && (
              <motion.section variants={item} className="card-role" aria-labelledby="project-card-role">
                <h3 id="project-card-role">{ui.roleHeading}</h3>
                <p>{project.role}</p>
              </motion.section>
            )}

            {project.videoEmbed && (
              <motion.div variants={item} className="card-video">
                {/* Mounted only while the card is open; the player itself loads lazily. */}
                <iframe
                  src={project.videoEmbed}
                  title={`${project.name} ${ui.videoTitle}`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </motion.div>
            )}

            {project.decisions?.length ? (
              <Block title={ui.decisionsHeading}>
                <div className="decisions-wrap">
                  <table className="decisions">
                    <thead>
                      <tr>
                        <th scope="col">{ui.decisionsColumns.decision}</th>
                        <th scope="col">{ui.decisionsColumns.problem}</th>
                        <th scope="col">{ui.decisionsColumns.algorithm}</th>
                        <th scope="col">{ui.decisionsColumns.baseline}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.decisions.map((d) => (
                        <tr key={d.decision}>
                          <th scope="row" data-label={ui.decisionsColumns.decision}>{d.decision}</th>
                          <td data-label={ui.decisionsColumns.problem}>{d.problem}</td>
                          <td data-label={ui.decisionsColumns.algorithm}>{d.algorithm}</td>
                          <td data-label={ui.decisionsColumns.baseline}>{d.baseline}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Block>
            ) : null}

            {project.featureGroups?.length ? (
              <Block title={ui.featuresHeading}>
                <div className="feature-groups">
                  {project.featureGroups.map((g) => (
                    <div key={g.title} className="feature-group">
                      {g.title && <h4>{g.title}</h4>}
                      <ul className="card-highlights">
                        {g.items.map((t) => (
                          <li key={t}>
                            <Lead text={t} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Block>
            ) : project.highlights?.length ? (
              <Block title={ui.highlightsHeading}>
                <ul className="card-highlights">
                  {project.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </Block>
            ) : null}

            {project.howItWorks?.length ? (
              <Block title={ui.howItWorksHeading}>
                <ol className="how-steps">
                  {project.howItWorks.map((step) => (
                    <li key={step.title}>
                      <strong>{step.title}</strong>
                      <p>{step.text}</p>
                    </li>
                  ))}
                </ol>
              </Block>
            ) : null}

            {project.results?.length ? (
              <Block title={project.resultsHeading ?? ui.resultsHeading}>
                {project.resultsIntro && <p className="card-note">{project.resultsIntro}</p>}
                <dl className="result-tiles">
                  {project.results.map((r) => (
                    <div key={r.metric} className="result-tile">
                      <dt>{r.metric}</dt>
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </Block>
            ) : null}

            {project.challenges?.length ? (
              <Block title={project.challengesHeading ?? ui.challengesHeading}>
                <ul className="card-list card-list--challenges">
                  {project.challenges.map((c) => (
                    <li key={c}>
                      <Lead text={c} />
                    </li>
                  ))}
                </ul>
              </Block>
            ) : null}

            {project.inProgress?.length ? (
              <Block title={ui.inProgressHeading}>
                <ul className="card-list card-list--progress">
                  {project.inProgress.map((c) => (
                    <li key={c}>
                      <Lead text={c} />
                    </li>
                  ))}
                </ul>
              </Block>
            ) : null}

            {project.learned?.length ? (
              <Block title={ui.learnedHeading}>
                <ul className="card-highlights card-highlights--learned">
                  {project.learned.map((c) => (
                    <li key={c}>
                      <Lead text={c} />
                    </li>
                  ))}
                </ul>
              </Block>
            ) : null}

            <Block title={ui.techHeading}>
              {project.techGroups?.length ? (
                <dl className="tech-groups">
                  {project.techGroups.map((g) => (
                    <div key={g.title}>
                      <dt>{g.title}</dt>
                      <dd>
                        <ul className="chips">
                          {g.items.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <ul className="chips">
                  {project.tech.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </Block>
          </motion.div>
        </motion.article>
      )}
    </AnimatePresence>
  );
}
