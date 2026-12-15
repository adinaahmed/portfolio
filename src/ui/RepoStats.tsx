import { motion } from "motion/react";
import { useRepoStats } from "../data/github";
import { ui } from "../data/portfolio";

// A few familiar language colours; anything else gets a pond teal.
const LANG_COLORS: Record<string, string> = {
  Python: "#3572A5",
  TypeScript: "#3178C6",
  JavaScript: "#E0B92C",
  HTML: "#E34C26",
  CSS: "#663399",
  Dockerfile: "#384D54",
  Shell: "#89E051",
  "Jupyter Notebook": "#DA5B0B",
  "C++": "#F34B7D",
};
const OTHER = ["#1A9BB5", "#5DBB4A", "#F2B33D", "#E8452C"];

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso.slice(0, 10);
  }
}

/** Live GitHub stars, last update and language mix for a project's repo (if available). */
export default function RepoStats({ url }: { url: string | undefined }) {
  const stats = useRepoStats(url);
  if (!stats) return null;
  const langs = stats.languages.filter((l) => l.share >= 0.01).slice(0, 5);
  const color = (name: string, i: number) => LANG_COLORS[name] ?? OTHER[i % OTHER.length];

  return (
    <motion.div className="repo-stats" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <p className="repo-stats__line">
        <span>
          <span aria-hidden="true">★ </span>
          {stats.stars} {stats.stars === 1 ? ui.githubStar : ui.githubStars}
        </span>
        <span>
          {ui.githubUpdated} {formatDate(stats.updated)}
        </span>
      </p>
      {langs.length > 0 && (
        <>
          <div className="lang-bar" aria-hidden="true">
            {langs.map((l, i) => (
              <span key={l.name} style={{ flexGrow: l.share, background: color(l.name, i) }} />
            ))}
          </div>
          <ul className="lang-list" aria-label={ui.githubLanguages}>
            {langs.map((l, i) => (
              <li key={l.name}>
                <span className="lang-dot" style={{ background: color(l.name, i) }} aria-hidden="true" />
                {l.name} {Math.round(l.share * 100)}%
              </li>
            ))}
          </ul>
        </>
      )}
    </motion.div>
  );
}
