import { useLanguage } from '../hooks/useLanguage';
import './ClientStrip.css';

const BASE = import.meta.env.BASE_URL;
const COPY = {
  en: 'Trusted by teams in government, healthcare, tech and retail',
  ar: 'تثق بي فرق في القطاع الحكومي والرعاية الصحية والتقنية والتجزئة',
};

/** Only clients Abid has worked for. `file` is cropped from his own brand work; `gray` files are background-free grayscale versions. Entries without a file show the name as text. */
const CLIENTS = [
  { name: 'Ministry of Interior', ar: 'وزارة الداخلية' },
  { name: 'Atlantis', file: 'clients/atlantis-tech-gray.png' },
  { name: 'Khuld', file: 'clients/khuld-gray.png' },
  { name: 'Marcha Marlo', file: 'clients/marcha-marlo-gray.png' },
  { name: 'RAI', file: 'clients/rai-gray.png' },
  { name: 'H&S Real Estate', file: 'clients/hs-real-estate-gray.png' },
  { name: 'Halfur Tech', file: 'clients/halfur-gray.png' },
  { name: 'RAMC Events', file: 'clients/ramc-gray.png' },
  { name: 'Capital Smart City', file: 'clients/smartcity-gray.png' },
  { name: 'Kulud Pharmacy', file: 'clients/kulud-gray.png' },
  { name: 'International Medical Company', file: 'clients/imc-gray.png' },
  { name: 'TriLink Internet', file: 'clients/trilink-gray.png' },
  { name: 'Bfare', file: 'clients/bfare-gray.png' },
];

export default function ClientStrip() {
  const { lang } = useLanguage();
  return (
    <section className="client-strip" aria-label={COPY[lang] || COPY.en}>
      <p className="client-strip-label">{COPY[lang] || COPY.en}</p>
      <div className="client-strip-track">
        {[0, 1].map((copy) => (
          <ul className="client-strip-list" key={copy} aria-hidden={copy ? 'true' : undefined}>
            {CLIENTS.map((c) => {
              const label = lang === 'ar' && c.ar ? c.ar : c.name;
              return (
                <li key={c.name}>
                  {c.file
                    ? <img src={`${BASE}logos/${c.file}`} alt={copy ? '' : label} loading="lazy" />
                    : <span className="client-strip-text">{label}</span>}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
