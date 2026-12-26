import { useLanguage } from '../hooks/useLanguage';
import { LINKEDIN_RECOMMENDATIONS_URL, RECOMMENDATIONS } from '../data/recommendations';
import './Recommendations.css';

const COPY = {
  en: {
    title: 'Recommended by colleagues',
    sub: 'Written by people I worked with, copied unchanged from my LinkedIn profile.',
    verify: 'Verify on LinkedIn',
    relation: { manager: 'Was Abid’s direct manager', mentor: 'Was Abid’s mentor', team: 'Worked with Abid in the same team', 'worked-together': 'Worked with Abid at a different company' },
  },
  ar: {
    title: 'توصيات من الزملاء',
    sub: 'كتبها أشخاص عملتُ معهم، منقولة كما هي من ملفي على لينكدإن.',
    verify: 'تحقق على لينكدإن',
    relation: { manager: 'كان المدير المباشر لعابد', mentor: 'كان مرشدًا لعابد', team: 'عمل مع عابد في الفريق نفسه', 'worked-together': 'عمل مع عابد في شركة مختلفة' },
  },
};

/** Real recommendations from LinkedIn, quoted word for word, with a link so a recruiter can check them. */
export default function Recommendations() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  return (
    <div className="rec" role="region" aria-label={c.title}>
      <div className="rec-head">
        <p>{c.sub}</p>
        <a href={LINKEDIN_RECOMMENDATIONS_URL} target="_blank" rel="noopener noreferrer">{c.verify} ↗</a>
      </div>
      <ul className="rec-grid">
        {RECOMMENDATIONS.map((r) => (
          <li key={r.name}>
            <blockquote lang="en" dir="ltr">“{r.text}”</blockquote>
            <footer>
              <strong>{r.name}</strong>
              <span>{r.title}</span>
              <small>{c.relation[r.relation]} · {r.date}</small>
            </footer>
          </li>
        ))}
      </ul>
    </div>
  );
}
