// Picks and words a project's strongest evidence. Shared by the 30-second view and the CV page.
import { parseRows, projectKind, visibleProjects } from '../data/siteModel';

const clip = (s, n) => (s.length > n ? `${s.slice(0, n).trim()}…` : s);
const firstSentence = (s) => String(s || '').split(/(?<=[.!?])\s/)[0];

// A percentage result counts most, then any written result, then any metric.
function evidenceScore(p) {
  const rows = parseRows(p.metrics, ['value', 'label']);
  if (rows.some((r) => /%/.test(r.value))) return 3;
  if (p.result) return 2;
  return rows.length ? 1 : 0;
}

/** The strongest non-concept projects, best evidence first. */
export function bestProjects(projects, count = 3) {
  return visibleProjects([...(projects || [])])
    .filter((p) => projectKind(p) !== 'concept')
    .map((p) => ({ p, score: evidenceScore(p) + (p.featured ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((x) => x.p);
}

/** { stat, text }: the percentage result if there is one, else the first sentence of the result or description. */
export function headline(p, max = 130) {
  const stat = parseRows(p.metrics, ['value', 'label']).find((r) => /%/.test(r.value));
  if (stat) return { stat: stat.value, text: stat.label };
  return { stat: '', text: clip(firstSentence(p.result) || firstSentence(p.desc), max) };
}
