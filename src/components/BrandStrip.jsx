import { useMemo } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import './BrandStrip.css';

const COPY = {
  en: { label: 'Brands in my portfolio', aria: 'Brands featured in my portfolio' },
  ar: { label: 'علامات تجارية في أعمالي', aria: 'العلامات التجارية في أعمالي' },
};
const NOT_CLIENT_WORK = /concept|unofficial|challenge/i;
const NOT_A_BRAND = /^(personal|abid saif|qidms)/i;

/** Brand names come from the visible projects' `company` field: suffixes like "· Qatar" are dropped,
 *  concept and personal pieces are left out, and duplicates collapse. */
function brandNames(projects) {
  const seen = new Map();
  for (const p of projects) {
    if (!p.company || NOT_CLIENT_WORK.test(p.title || '')) continue;
    const name = p.company.split('·')[0].trim();
    if (!name || NOT_A_BRAND.test(name)) continue;
    const key = name.toLowerCase();
    if (!seen.has(key)) seen.set(key, name);
  }
  return [...seen.values()];
}

export default function BrandStrip() {
  const content = useLocale();
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;
  const names = useMemo(() => brandNames(content.projects.filter((p) => p.visible !== false && !p.hidden)), [content.projects]);
  if (names.length < 4) return null;

  const row = (suffix) => names.map((n) => <li key={`${suffix}-${n}`}>{n}</li>);
  return (
    <section className="brand-strip" aria-label={copy.aria}>
      <p className="brand-strip-label">{copy.label}</p>
      <div className="brand-strip-track">
        <ul className="brand-strip-row">{row('a')}</ul>
        <ul className="brand-strip-row" aria-hidden="true">{row('b')}</ul>
      </div>
    </section>
  );
}
