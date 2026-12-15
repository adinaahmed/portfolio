import { footer, profile, ui } from "../data/portfolio";
import { SocialIcons } from "./SocialLinks";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner glass">
        <SocialIcons email />
        <a className="text-link" href={`mailto:${profile.email}`} aria-label={`${ui.emailAria}: ${profile.email}`}>
          {profile.email}
        </a>
        <p className="site-footer__note">{footer.note}</p>
      </div>
    </footer>
  );
}
