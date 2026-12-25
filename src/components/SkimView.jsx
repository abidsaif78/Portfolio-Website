import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import { KIND_LABEL, parseRows, projectKind, visibleProjects } from '../data/siteModel';
import { shortName } from '../utils/semantic';
import './JobFit.css';
import './SkimView.css';

export const OPEN_SKIM = 'open-skim';
const TOP = 3;
const COPY = {
  en: { title: 'Abid Saif in 30 seconds', proof: 'Strongest proof', tools: 'Tools', open: 'Open case study', match: 'Match a job description', email: 'Email', cv: 'Resume (PDF)', close: 'Close' },
  ar: { title: 'عابد سيف في 30 ثانية', proof: 'أقوى الأعمال', tools: 'الأدوات', open: 'افتح دراسة الحالة', match: 'طابق وصفًا وظيفيًا', email: 'البريد', cv: 'السيرة الذاتية (PDF)', close: 'إغلاق' },
};
const clip = (s, n) => (s.length > n ? `${s.slice(0, n).trim()}…` : s);
const firstSentence = (s) => String(s || '').split(/(?<=[.!?])\s/)[0];

// Strong evidence first: a percentage result, then any written result, then any metric. Concepts are left out.
function evidenceScore(p) {
  const rows = parseRows(p.metrics, ['value', 'label']);
  if (rows.some((r) => /%/.test(r.value))) return 3;
  if (p.result) return 2;
  return rows.length ? 1 : 0;
}
function headline(p) {
  const rows = parseRows(p.metrics, ['value', 'label']);
  const stat = rows.find((r) => /%/.test(r.value));
  if (stat) return { stat: stat.value, text: stat.label };
  return { stat: '', text: clip(firstSentence(p.result) || firstSentence(p.desc), 130) };
}

// A single screen for a recruiter who is skimming: who, how senior, the best proof, and how to reach me.
export default function SkimView() {
  const content = useLocale();
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const [open, setOpen] = useState(false);
  const returnTo = useRef(null);
  const close = useCallback(() => { setOpen(false); returnTo.current?.focus?.(); }, []);

  useEffect(() => {
    const show = () => { returnTo.current = document.activeElement; setOpen(true); };
    window.addEventListener(OPEN_SKIM, show);
    if (new URLSearchParams(window.location.search).get('view') === 'skim') show();
    return () => window.removeEventListener(OPEN_SKIM, show);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  const best = useMemo(() => visibleProjects([...(content.projects || [])])
    .filter((p) => projectKind(p) !== 'concept')
    .map((p) => ({ p, score: evidenceScore(p) + (p.featured ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score).slice(0, TOP).map((x) => x.p), [content.projects]);

  if (!open) return null;
  const t = content.text;
  const base = import.meta.env.BASE_URL;
  const tools = parseRows(t.software, ['icon', 'name']).map((r) => r.name);
  const go = (id) => { setOpen(false); setTimeout(() => { window.location.hash = `project=${id}`; }, 80); };
  const link = (href, label, extra) => <a className="skim-link" href={href} {...extra}>{label}</a>;

  return (
    <div className="cmdk-backdrop jf-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="cmdk jf skim" role="dialog" aria-modal="true" aria-labelledby="skim-title">
        <div className="jf-head">
          <h2 id="skim-title">{c.title}</h2>
          <button type="button" className="jf-x" onClick={close} aria-label={c.close}>✕</button>
        </div>
        <div className="jf-body">
          <div className="skim-who">
            <strong>{content.nav.name}</strong>
            <span>{content.nav.subtitle}</span>
            {content.nav.available && <em>{content.nav.availableText}</em>}
          </div>
          <ul className="skim-facts">
            {parseRows(t.heroProof, ['value', 'label']).map((r) => <li key={r.label}><b>{r.value}</b><span>{r.label}</span></li>)}
            <li><b>{content.contact.location}</b><span>{content.contact.availability}</span></li>
          </ul>
          <h3 className="jf-label">{c.proof}</h3>
          <ol className="jf-results">
            {best.map((p) => {
              const h = headline(p);
              return (
                <li key={p.id}>
                  <div className="jf-top"><strong>{shortName(p.title)}</strong><span className="jf-band good">{(KIND_LABEL[lang] || KIND_LABEL.en)[projectKind(p)]}</span></div>
                  {p.role && <p className="skim-role">{p.role}</p>}
                  <p className="skim-result">{h.stat && <b>{h.stat}</b>} {h.text}</p>
                  <button type="button" className="jf-open" onClick={() => go(p.id)}>{c.open} →</button>
                </li>
              );
            })}
          </ol>
          {tools.length > 0 && (<><h3 className="jf-label">{c.tools}</h3><p className="skim-tools">{tools.join(' · ')}</p></>)}
          <div className="skim-actions">
            {link(`mailto:${content.contact.email}`, c.email)}
            {content.contact.linkedin && link(content.contact.linkedin, 'LinkedIn', { target: '_blank', rel: 'noopener noreferrer' })}
            {content.contact.behance && link(content.contact.behance, 'Behance', { target: '_blank', rel: 'noopener noreferrer' })}
            {link(`${base}Abid_Saif_CV.pdf`, c.cv, { download: true })}
            {lang === 'en' && <button type="button" className="skim-link" onClick={() => { setOpen(false); setTimeout(() => window.dispatchEvent(new Event('open-jobfit')), 80); }}>{c.match}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
