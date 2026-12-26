import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import { useScrollLock } from '../hooks/useScrollLock';
import { parseRows } from '../data/siteModel';
import { bestProjects } from '../utils/proof';
import { shortName } from '../utils/semantic';
import { callRequestHref } from '../utils/callRequest';
import { RECOMMENDATIONS, LINKEDIN_RECOMMENDATIONS_URL } from '../data/recommendations';
import CaseFacts from './CaseFacts';
import './HirePage.css';

export const OPEN_HIRE = 'open-hire';
const TOP_PROJECTS = 3;
const QUOTES = ['Aamir S.', 'Muhammad Ibrahim Khan', 'Momina Arif'];
const CERT_COUNT = 4;
const COPY = {
  en: { title: 'Work with me', who: 'What I do', roles: 'Roles I am looking for', level: 'Senior level · Permanent roles · English, Arabic', proof: 'My three strongest projects', open: 'Open case study', say: 'What colleagues say', verify: 'Verify on LinkedIn', certs: 'Certifications', tools: 'Tools', email: 'Email me', call: 'Request a 15-min call', resume: 'Resume (PDF)', cv: 'Printable CV', copy: 'Copy this page link', copied: 'Link copied', close: 'Close' },
  ar: { title: 'اعمل معي', who: 'ماذا أفعل', roles: 'الأدوار التي أبحث عنها', level: 'مستوى أول · وظائف دائمة · العربية والإنجليزية', proof: 'أقوى ثلاثة مشاريع', open: 'افتح دراسة الحالة', say: 'ماذا يقول الزملاء', verify: 'تحقق على لينكدإن', certs: 'الشهادات', tools: 'الأدوات', email: 'راسلني', call: 'اطلب مكالمة 15 دقيقة', resume: 'السيرة الذاتية (PDF)', cv: 'السيرة الذاتية للطباعة', copy: 'انسخ رابط هذه الصفحة', copied: 'تم نسخ الرابط', close: 'إغلاق' },
};
const strip = (s) => String(s || '').replace(/\*/g, '');

/** One shareable page for a hiring manager: roles, strongest work, proof from colleagues, and how to reach me. */
export default function HirePage() {
  const content = useLocale();
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_HIRE, show);
    if (new URLSearchParams(window.location.search).get('view') === 'hire') show();
    return () => window.removeEventListener(OPEN_HIRE, show);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  useScrollLock(open);
  const best = useMemo(() => bestProjects(content.projects, TOP_PROJECTS), [content.projects]);
  if (!open) return null;

  const t = content.text;
  const { nav, contact, hero } = content;
  const base = import.meta.env.BASE_URL;
  const pageUrl = `${window.location.origin}${window.location.pathname}?view=hire`;
  const quotes = RECOMMENDATIONS.filter((r) => QUOTES.includes(r.name));
  const certs = parseRows(t.certs, ['year', 'name', 'issuer']).slice(0, CERT_COUNT);
  const tools = parseRows(t.software, ['icon', 'name']).map((r) => r.name);
  const goProject = (id) => { setOpen(false); setTimeout(() => { window.location.hash = `project=${id}`; }, 80); };
  const copyLink = () => {
    navigator.clipboard?.writeText(pageUrl).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => {});
  };

  return createPortal(
    <div className="hire-root" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} role="dialog" aria-modal="true" aria-label={c.title} data-scroll-ok>
      <div className="hire-bar">
        <strong>{c.title}</strong>
        <button type="button" className="hire-x" onClick={close} aria-label={c.close}>✕</button>
      </div>
      <main className="hire-page">
        <header className="hire-head">
          <h1>{nav.name}</h1>
          <p className="hire-sub">{nav.subtitle}</p>
          <p className="hire-meta">{[contact.location, contact.availability].filter(Boolean).join(' · ')}</p>
          <p className="hire-meta">{c.level}</p>
        </header>

        <section>
          <h2>{c.who}</h2>
          <p>{strip(hero.bio)}</p>
          {hero.roles?.length > 0 && (<>
            <h3>{c.roles}</h3>
            <ul className="hire-chips">{hero.roles.map((r) => <li key={r}>{r}</li>)}</ul>
          </>)}
        </section>

        <section>
          <h2>{c.proof}</h2>
          {best.map((p) => (
            <article key={p.id} className="hire-project">
              <h3>{shortName(p.title)}</h3>
              <CaseFacts project={p} lang={lang} accent={p.accent} />
              <button type="button" className="hire-link" onClick={() => goProject(p.id)}>{c.open} →</button>
            </article>
          ))}
        </section>

        {quotes.length > 0 && (
          <section>
            <h2>{c.say}</h2>
            {quotes.map((q) => (
              <blockquote key={q.name} lang="en" dir="ltr">
                “{q.text}”
                <footer>{q.name}, {q.title.split('|')[0].trim()}</footer>
              </blockquote>
            ))}
            <a className="hire-link" href={LINKEDIN_RECOMMENDATIONS_URL} target="_blank" rel="noopener noreferrer">{c.verify} ↗</a>
          </section>
        )}

        {certs.length > 0 && (
          <section>
            <h2>{c.certs}</h2>
            <ul className="hire-list">{certs.map((x) => <li key={x.name}>{x.name}<span>{x.issuer} · {x.year}</span></li>)}</ul>
          </section>
        )}

        {tools.length > 0 && (
          <section>
            <h2>{c.tools}</h2>
            <p>{tools.join(' · ')}</p>
          </section>
        )}
      </main>

      <footer className="hire-actions">
        <a href={callRequestHref(contact.email)}>{c.call}</a>
        <a href={`mailto:${contact.email}`}>{c.email}</a>
        <a href={`${base}Abid_Saif_CV.pdf`} download>{c.resume}</a>
        <button type="button" onClick={() => { setOpen(false); setTimeout(() => window.dispatchEvent(new Event('open-cv')), 80); }}>{c.cv}</button>
        <button type="button" onClick={copyLink}>{copied ? c.copied : c.copy}</button>
      </footer>
    </div>,
    document.body,
  );
}
