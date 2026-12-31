import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import { parseRows } from '../data/siteModel';
import { shortName } from '../utils/semantic';
import { bestProjects, headline } from '../utils/proof';
import './CvView.css';


export const OPEN_CV = 'open-cv';
const COPY = {
  en: { summary: 'Summary', experience: 'Experience', work: 'Selected work', skills: 'Skills', tools: 'Tools', education: 'Education', certs: 'Certifications', links: 'Links', toolsUsed: 'Tools', print: 'Print / Save as PDF', close: 'Close', hint: 'Plain one-column layout that applicant tracking systems can read. In the print window choose “Save as PDF”.' },
  ar: { summary: 'نبذة', experience: 'الخبرة', work: 'أعمال مختارة', skills: 'المهارات', tools: 'الأدوات', education: 'التعليم', certs: 'الشهادات', links: 'الروابط', toolsUsed: 'الأدوات', print: 'طباعة / حفظ PDF', close: 'إغلاق', hint: 'تصميم بسيط من عمود واحد تقرؤه أنظمة التوظيف. اختر «حفظ بصيغة PDF» في نافذة الطباعة.' },
};
const strip = (s) => String(s || '').replace(/\*/g, '');
const WORK_COUNT = 3;

// A plain, single-column CV built from the site's own content, so it always matches what the site says.
export default function CvView() {
  const content = useLocale();
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_CV, show);
    if (new URLSearchParams(window.location.search).get('view') === 'cv') show();
    return () => window.removeEventListener(OPEN_CV, show);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  const work = useMemo(() => bestProjects(content.projects, WORK_COUNT), [content.projects]);
  if (!open) return null;

  const t = content.text;
  const { nav, contact } = content;
  const site = `${window.location.origin}${window.location.pathname}`;
  const skills = parseRows(t.skills, ['group', 'items']);
  const tools = parseRows(t.software, ['icon', 'name']).map((r) => r.name);
  const certs = parseRows(t.certs, ['year', 'name', 'issuer']);
  const phone = contact.phone ? contact.phone.replace(/\s+/g, ' ') : '';
  const line = [contact.email, phone, contact.location].filter(Boolean).join('  |  ');

  const print = () => {
    const title = document.title;
    document.title = `${nav.name} - CV`;
    const after = () => { document.title = title; window.removeEventListener('afterprint', after); };
    window.addEventListener('afterprint', after);
    window.print();
  };

  return createPortal(
    <div className="cv-root" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <div className="cv-bar">
        <p>{c.hint}</p>
        <button type="button" className="cv-print" onClick={print}>{c.print}</button>
        <button type="button" className="cv-close" onClick={close} aria-label={c.close}>✕</button>
      </div>
      <article className="cv-paper">
        <header>
          <h1>{nav.name}</h1>
          <p className="cv-title">{nav.subtitle}</p>
          <p>{line}</p>
          <p>{contact.cvLine || (lang === 'ar' ? 'مستوى أول · وظائف دائمة · اللغات: العربية والإنجليزية' : 'Senior level · Permanent roles · Languages: English, Arabic')}</p>
          <p>{[site, contact.linkedin, contact.behance].filter(Boolean).join('  |  ')}</p>
        </header>

        <h2>{c.summary}</h2>
        <p>{strip(content.hero.bio)}</p>

        <h2>{c.experience}</h2>
        {content.experience.map((job) => (
          <section key={job.id}>
            <h3>{job.role} — {job.company}</h3>
            <p className="cv-meta">{[job.sub, job.period].filter(Boolean).join('  |  ')}</p>
            {job.desc && <p>{job.desc}</p>}
            {job.tools?.length > 0 && <p className="cv-meta">{c.toolsUsed}: {job.tools.join(', ')}</p>}
          </section>
        ))}

        {work.length > 0 && (<>
          <h2>{c.work}</h2>
          <ul>
            {work.map((p) => {
              const h = headline(p, 160);
              return <li key={p.id}><b>{shortName(p.title)}</b>{p.role ? ` — ${p.role}` : ''}. {h.stat ? `${h.stat} ${h.text}` : h.text}</li>;
            })}
          </ul>
        </>)}

        <h2>{c.skills}</h2>
        <ul>{skills.map((s) => <li key={s.group}><b>{s.group}:</b> {s.items}</li>)}</ul>
        {tools.length > 0 && <p><b>{c.tools}:</b> {tools.join(', ')}</p>}

        <h2>{c.education}</h2>
        <p><b>{t.degree}</b><br />{t.school}</p>

        {certs.length > 0 && (<>
          <h2>{c.certs}</h2>
          <ul>{certs.map((x) => <li key={x.name}>{x.year} — {x.name}{x.issuer ? `, ${x.issuer}` : ''}</li>)}</ul>
        </>)}
      </article>
    </div>,
    document.body,
  );
}
