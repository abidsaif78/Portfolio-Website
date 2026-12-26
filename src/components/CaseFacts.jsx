import { headline } from '../utils/proof';
import './CaseFacts.css';

const LABELS = {
  en: { role: 'My role', challenge: 'The challenge', result: 'The result' },
  ar: { role: 'دوري', challenge: 'التحدي', result: 'النتيجة' },
};
const clip = (s, n) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '')}…`;
};
const firstSentence = (s) => String(s || '').split(/(?<=[.!?])\s/)[0];

/** Three quick facts at the top of a case study, taken only from the project's own written fields. */
export default function CaseFacts({ project, lang, accent }) {
  const l = LABELS[lang] || LABELS.en;
  const role = String(project.role || '').trim();
  const challenge = clip(firstSentence(project.problem).trim(), 150);
  const { stat, text } = headline(project, 150);
  const hasResult = Boolean(stat || String(project.result || '').trim());
  const tiles = [
    role && { key: 'role', label: l.role, stat: '', text: role },
    challenge && { key: 'challenge', label: l.challenge, stat: '', text: challenge },
    hasResult && text && { key: 'result', label: l.result, stat, text },
  ].filter(Boolean);
  if (tiles.length < 2) return null;
  return (
    <dl className="case-facts" style={{ '--cf-accent': accent }}>
      {tiles.map((t) => (
        <div key={t.key} className="case-fact">
          <dt>{t.label}</dt>
          <dd>{t.stat && <b>{t.stat}</b>}{t.text}</dd>
        </div>
      ))}
    </dl>
  );
}
