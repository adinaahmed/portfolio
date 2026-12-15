import { motion } from "motion/react";
import { profile, sections, ui } from "../../data/portfolio";
import ContactForm from "../ContactForm";
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from "../icons";
import PageSection from "./PageSection";

const lift = { whileHover: { x: 4 }, whileTap: { scale: 0.97 } };

export default function Contact() {
  const t = sections.contact;
  return (
    <PageSection id="contact" title={t.heading}>
      <div className="contact-grid">
        <div>
          <p className="section-intro">{t.intro}</p>
          <p className="open-to">
            <span className="open-to__label">{t.openToLabel}:</span>
            <span className="sr-only"> {t.openTo.join(", ")}</span>
            <span className="open-to__chips" aria-hidden="true">
              {t.openTo.map((o) => (
                <span key={o} className="open-to__chip">
                  {o}
                </span>
              ))}
            </span>
          </p>
          <motion.a
            className="btn btn--primary btn--big ripple"
            href={`mailto:${profile.email}`}
            aria-label={`${t.emailButton}: ${profile.email}`}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <MailIcon />
            <span>{t.emailButton}</span>
          </motion.a>
          <ContactForm />
        </div>
        <aside className="contact-aside">
          <h3 className="subheading">{t.otherWays}</h3>
          <ul className="contact-list">
            <li>
              <motion.a {...lift} className="contact-link ripple" href={`mailto:${profile.email}`} aria-label={`${ui.emailAria}: ${profile.email}`}>
                <MailIcon />
                <span>{profile.email}</span>
              </motion.a>
            </li>
            <li>
              <motion.a {...lift} className="contact-link ripple" href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label={ui.linkedinAria}>
                <LinkedInIcon />
                <span>{ui.linkedin}</span>
              </motion.a>
            </li>
            <li>
              <motion.a {...lift} className="contact-link ripple" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label={ui.githubAria}>
                <GitHubIcon />
                <span>{ui.github}</span>
              </motion.a>
            </li>
            <li>
              <motion.a {...lift} className="contact-link contact-link--cv ripple" href={profile.cv} download>
                <DownloadIcon />
                <span>{ui.cv}</span>
              </motion.a>
            </li>
          </ul>
        </aside>
      </div>
    </PageSection>
  );
}
