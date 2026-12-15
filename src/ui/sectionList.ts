import { awards, certifications } from "../data/portfolio";
import { PAGE_SECTIONS, type Section } from "../store/useStore";

/** The achievements section only exists once there is something in it. */
export const hasAchievements = awards.length + certifications.length > 0;

/** Sections actually on the page, top to bottom. */
export const VISIBLE_SECTIONS: Section[] = PAGE_SECTIONS.filter((id) => id !== "achievements" || hasAchievements);

/** Sections listed in the navigation (everything below the hero). */
export const NAV_SECTIONS: Section[] = VISIBLE_SECTIONS.filter((id) => id !== "hero");
