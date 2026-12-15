import type { ProjectStatus } from "../data/portfolio";

/** The badge class for a project status (each status has its own colour). */
export function statusClass(status: ProjectStatus) {
  if (status === "Completed") return "status status--done";
  if (status === "Almost Complete") return "status status--almost";
  return "status status--wip";
}
