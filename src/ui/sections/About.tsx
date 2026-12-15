import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { about, profile, sections } from "../../data/portfolio";
import { nextFunFact } from "../funFacts";
import PageSection from "./PageSection";

/** A card that flips over to a new random fact on every click. */
function FunFactCard() {
  const [fact, setFact] = useState(nextFunFact);
  return (
    <div className="funfact">
      <button type="button" className="funfact__card" onClick={() => setFact(nextFunFact())}>
        <span className="funfact__label">
          {about.funFactHeading} <small>· {about.funFactHint}</small>
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={fact.text}
            className="funfact__body"
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <span className="funfact__icon" aria-hidden="true">
              {fact.icon}
            </span>
            {fact.text}
          </motion.span>
        </AnimatePresence>
      </button>
      <p className="sr-only" aria-live="polite">
        {fact.text}
      </p>
    </div>
  );
}

/** What I'm into right now; empty items are left out, and so is the card if all are empty. */
function CurrentlyCard() {
  // Values are text or lists of names; empty ones are hidden.
  const text = (k: keyof typeof about.currently) => {
    const v: string | string[] = about.currently[k];
    return (Array.isArray(v) ? v.join(", ") : v).trim();
  };
  const items = (Object.keys(about.currently) as (keyof typeof about.currently)[]).filter((k) => text(k));
  if (!items.length) return null;
  return (
    <div className="currently">
      <h3>{about.currentlyHeading}</h3>
      <dl>
        {items.map((k) => (
          <div key={k}>
            <dt>{about.currentlyLabels[k]}</dt>
            <dd>{text(k)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function About() {
  return (
    <PageSection id="about" kicker={sections.about.heading} title={about.hook}>
      <div className={profile.photo ? "about-grid about-grid--photo" : "about-grid"}>
        <div className="about-bio">
          {about.bio.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <aside className="about-side">
          {profile.photo && (
            <figure className="about-photo">
              <img src={profile.photo} alt={profile.photoAlt} loading="lazy" />
            </figure>
          )}
          <FunFactCard />
          <CurrentlyCard />
        </aside>
      </div>

      <h3 className="subheading">{about.lovesHeading}</h3>
      <ul className="loves">
        {about.loves.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </PageSection>
  );
}
