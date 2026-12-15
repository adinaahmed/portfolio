import { motion } from "motion/react";
import { profile, ui } from "../data/portfolio";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./icons";

const lift = { whileHover: { y: -2 }, whileTap: { scale: 0.94 } };

/** Round icon buttons (header and footer). A ripple spreads around them on hover. */
export function SocialIcons({ email = false, className = "" }: { email?: boolean; className?: string }) {
  return (
    <ul className={`social-icons ${className}`}>
      <li>
        <motion.a {...lift} className="icon-btn ripple" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label={ui.githubAria}>
          <GitHubIcon />
        </motion.a>
      </li>
      <li>
        <motion.a {...lift} className="icon-btn ripple" href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label={ui.linkedinAria}>
          <LinkedInIcon />
        </motion.a>
      </li>
      {email && (
        <li>
          <motion.a {...lift} className="icon-btn ripple" href={`mailto:${profile.email}`} aria-label={ui.emailAria}>
            <MailIcon />
          </motion.a>
        </li>
      )}
    </ul>
  );
}

/** Labelled GitHub and LinkedIn buttons (hero and contact). */
export function SocialButtons() {
  return (
    <>
      <motion.a {...lift} className="btn btn--glass ripple" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label={ui.githubAria}>
        <GitHubIcon size={18} />
        {ui.github}
      </motion.a>
      <motion.a {...lift} className="btn btn--glass ripple" href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label={ui.linkedinAria}>
        <LinkedInIcon size={18} />
        {ui.linkedin}
      </motion.a>
    </>
  );
}
