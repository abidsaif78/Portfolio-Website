import { useLanguage } from '../hooks/useLanguage';
import { callLinkProps, callLabel } from '../utils/callRequest';
import './HrQuick.css';

const COPY = {
  en: { title: 'Hiring for a larger team?', sub: 'Everything an HR screen needs, in under a minute.', skim: '30-second view', cv: 'View CV', hire: 'Work with me', match: 'Match a job description' },
  ar: { title: 'تُوظّف لفريق كبير؟', sub: 'كل ما تحتاجه مراجعة الموارد البشرية في أقل من دقيقة.', skim: 'عرض في 30 ثانية', cv: 'السيرة الذاتية', hire: 'اعمل معي', match: 'طابق وصفًا وظيفيًا' },
};
const fire = (name) => () => window.dispatchEvent(new Event(name));

/** A quick-path strip for recruiters, placed where a visitor decides to get in touch. */
export default function HrQuick({ contact }) {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  return (
    <aside className="hrq" aria-label={c.title}>
      <strong>{c.title}</strong>
      <span>{c.sub}</span>
      <div>
        <button type="button" onClick={fire('open-skim')}>{c.skim}</button>
        <button type="button" onClick={fire('open-hire')}>{c.hire}</button>
        <button type="button" onClick={fire('open-cv')}>{c.cv}</button>
        {lang === 'en' && <button type="button" onClick={fire('open-jobfit')}>{c.match}</button>}
        <a {...callLinkProps(contact)}>{callLabel(lang)}</a>
      </div>
    </aside>
  );
}
