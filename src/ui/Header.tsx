import { useEffect, useState } from "react";
import { profile, sections, ui } from "../data/portfolio";
import { useStore } from "../store/useStore";
import Menu from "./Menu";
import { scrollToSection } from "./scroll";
import { NAV_SECTIONS } from "./sectionList";
import { SocialIcons } from "./SocialLinks";

/** Hidden while scrolling down (more room for the page), shown again on any scroll up. */
function useHideOnScrollDown() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) setHidden(false);
      else if (y > last + 6) setHidden(true);
      else if (y < last - 6) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}

/**
 * Slim header: name and section links in a bar that slides away on scroll-down,
 * GitHub, LinkedIn and the menu always within reach on the right.
 */
export default function Header() {
  const hidden = useHideOnScrollDown();
  const section = useStore((s) => s.section);
  return (
    <header className={hidden ? "site-header ui-layer site-header--hidden" : "site-header ui-layer"}>
      <div className="topbar glass">
        <a
          className="brand"
          href="#hero"
          title={ui.backToTop}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("hero");
          }}
        >
          {profile.name}
        </a>
        <nav className="topnav" aria-label={ui.mainNav}>
          <ul>
            {NAV_SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={section === id ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(id);
                  }}
                >
                  {sections[id].label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="header-actions">
        <SocialIcons />
        <Menu />
      </div>
    </header>
  );
}
