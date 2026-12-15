import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { profile, sections, ui } from "../../data/portfolio";
import { ArrowDownIcon } from "../icons";
import { scrollToSection } from "../scroll";
import { SocialButtons } from "../SocialLinks";
import { useFirstVisitTips } from "../tips";

/** Name, title and tagline over the open pond, with one call to action and two profile links. */
export default function Hero() {
  const { scrollY } = useScroll();
  // The hero fades and drifts down as the dive begins.
  const opacity = useTransform(scrollY, [0, 320], [1, 0]);
  const y = useTransform(scrollY, [0, 320], [0, 36]);
  const showTips = useFirstVisitTips();
  const letters = Array.from(profile.name);

  return (
    <section id="hero" className="page-section page-section--hero" aria-labelledby="hero-name">
      <motion.div className="hero" style={{ opacity, y }}>
        {profile.photo && (
          <motion.img
            className="hero__photo"
            src={profile.photo}
            alt={profile.photoAlt}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 140, damping: 16 }}
          />
        )}
        <h1 id="hero-name" className="hero__name" aria-label={profile.name}>
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.3 + i * 0.04, type: "spring", stiffness: 140, damping: 16 }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          ))}
        </h1>
        <motion.p className="hero__title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
          {profile.title}
        </motion.p>
        <motion.p className="hero__tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
          {profile.tagline}
        </motion.p>
        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, type: "spring", stiffness: 140, damping: 18 }}
        >
          <motion.button
            type="button"
            className="btn btn--primary ripple"
            onClick={() => scrollToSection("projects")}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            {ui.viewWork}
            <ArrowDownIcon />
          </motion.button>
          <SocialButtons />
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showTips && (
          <motion.button
            type="button"
            className="scroll-cue"
            onClick={() => scrollToSection("about")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            transition={{ delay: 1.6 }}
          >
            <span>{sections.hero.scrollCue}</span>
            <motion.span aria-hidden="true" className="scroll-cue__drop" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} />
          </motion.button>
        )}
      </AnimatePresence>
    </section>
  );
}
