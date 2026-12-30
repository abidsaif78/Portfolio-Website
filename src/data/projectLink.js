// Shareable address of a project (and optionally one of its screens): .../#project=03&screen=5
const params = () => new URLSearchParams(window.location.hash.slice(1));

export const projectLink = (project, screen) =>
  `${window.location.origin}${window.location.pathname}#project=${project.id}${screen > 1 || (screen === 1 && project.caseLeadScreen) ? `&screen=${screen}` : ''}`;

export const linkedProjectId = () => params().get('project');

/** The screen number (0-based) a link points at for this project, or 0. */
export function linkedScreen(project, count) {
  const p = params();
  const requested = p.get('project') === project.id ? p.get('screen') : null;
  const n = requested === null ? project.caseLeadScreen : Number(requested);
  return Number.isInteger(n) && n >= 1 && n <= count ? n - 1 : 0;
}
