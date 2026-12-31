import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, lazy, Suspense } from 'react';
import { Zap, ArrowRight } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { useLanguage } from '../hooks/useLanguage';
import { parseRows } from '../data/siteModel';
import Rich from './Rich';
const HeroDepth = lazy(() => import('./HeroDepth'));
import depthMaps from '../data/depthMaps.json';

// Depth maps are made by scripts/make_depth.py, one per picture, named after the picture's file.
const depthFor = (src) => {
  const stem = (src || '').split('/').pop().replace(/\.[a-z0-9]+$/i, '');
  return depthMaps.includes(stem) ? `${import.meta.env.BASE_URL}depth/${stem}.png` : '';
};
import './Hero.css';

const MEDIA_DEFAULTS = { type: 'image', src: `${import.meta.env.BASE_URL}hero.jpg`, scale: 1, posX: 50, posY: 25, brightness: 145, contrast: 100, blur: 0, overlayStrength: 28 };

export default function Hero() {
  const content = useLocale();
  const t = content.text;
  const reducedMotion = useReducedMotion();
  const caseStudies = content.projects.filter(project => project.caseLeadScreen && !project.hidden);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);

  // Spotlight + slight parallax that follow the pointer (fine pointers only, never with reduced motion).
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)').matches) return;
    const target = { x: 0.5, y: 0.5 }, cur = { x: 0.5, y: 0.5 };
    let raf = 0, active = false;
    const tick = () => {
      cur.x += (target.x - cur.x) * 0.1; cur.y += (target.y - cur.y) * 0.1;
      el.style.setProperty('--mx', `${(cur.x * 100).toFixed(2)}%`);
      el.style.setProperty('--my', `${(cur.y * 100).toFixed(2)}%`);
      el.style.setProperty('--px', `${((0.5 - cur.x) * 22).toFixed(2)}px`);
      el.style.setProperty('--py', `${((0.5 - cur.y) * 14).toFixed(2)}px`);
      const settled = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) < 0.001;
      raf = active || !settled ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width; target.y = (e.clientY - r.top) / r.height;
      active = true; el.style.setProperty('--spot', '1');
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { active = false; target.x = 0.5; target.y = 0.5; el.style.setProperty('--spot', '0'); if (!raf) raf = requestAnimationFrame(tick); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);

  const { lang } = useLanguage();
  const baseMedia = { ...MEDIA_DEFAULTS, ...(content.hero.media || {}) };
  // A separate picture for the Arabic version replaces both the dark and light images.
  const media = lang === 'ar' && baseMedia.arSrc ? { ...baseMedia, type: 'image', src: baseMedia.arSrc, lightSrc: baseMedia.arLightSrc || '', posY: baseMedia.arPosY ?? Math.min(100, baseMedia.posY + 8) } : baseMedia;
  const look = {
    objectPosition: `${media.posX}% ${media.posY}%`,
    transform: `scale(${media.scale})`,
    transformOrigin: `${media.posX}% ${media.posY}%`,
    filter: `brightness(${media.brightness}%) contrast(${media.contrast}%)${media.blur > 0 ? ` blur(${media.blur}px)` : ''}`,
  };
  const lightLook = {
    ...look,
    filter: `brightness(${media.lightBrightness ?? media.brightness}%) contrast(${media.contrast}%)${media.blur > 0 ? ` blur(${media.blur}px)` : ''}`,
  };
  const darkOnly = media.lightSrc ? 'dark-only' : '';

  return (
    <section ref={ref} className="hero hero-dark" aria-labelledby="hero-title">
      <motion.div className="hero-media" style={reducedMotion ? undefined : { y: mediaY }}>
        <div className="hero-shift">
          {media.type === 'video'
            ? <video className={darkOnly} key={media.src} src={media.src} autoPlay muted loop playsInline preload="metadata" style={look} />
            : media.src && <img className={darkOnly} src={media.src} alt={content.nav.name} fetchPriority="high" style={look} />}
          {media.lightSrc && <img className="light-only" src={media.lightSrc} alt={content.nav.name} fetchPriority="high" style={lightLook} />}
          <Suspense fallback={null}>
          {media.type !== 'video' && depthFor(media.src) && <HeroDepth className={darkOnly} src={media.src} depthSrc={depthFor(media.src)} posX={media.posX} posY={media.posY} look={look} hostRef={ref} />}
          {media.type !== 'video' && media.lightSrc && depthFor(media.lightSrc) && <HeroDepth className="light-only" src={media.lightSrc} depthSrc={depthFor(media.lightSrc)} posX={media.posX} posY={media.posY} look={lightLook} hostRef={ref} />}
          </Suspense>
        </div>
      </motion.div>
      <div className="hero-spot" aria-hidden="true" />
      <div className="hero-shade" style={{ '--strength': media.overlayStrength / 100 }} />

      <div className="hero-body">
        <div className="hero-copy">
          <p className="hero-kicker">{t.heroKicker}</p>
          <h1 id="hero-title"><Rich text={t.heroHeading} mark={{ color: 'var(--accent)' }} /></h1>
          <p className="hero-bio">{content.hero.bio}</p>
          {content.hero.status && <p className="hero-status">{content.hero.status}</p>}
          <div className="hero-actions">
            <a className="hero-btn primary" href={`${import.meta.env.BASE_URL}Abid_Saif_CV.pdf`} download>{lang === 'ar' ? 'تحميل السيرة الذاتية' : 'Download CV'}</a>
            {content.contact.email && <a className="hero-btn" href={`mailto:${content.contact.email}`}>{lang === 'ar' ? 'راسلني' : 'Email me'}</a>}
          </div>
          {caseStudies.length > 0 && (
            <div className="hero-cases">
              {caseStudies.map(project => (
                <a key={project.id} href={`#project=${project.id}`}>
                  {project.title.split(':')[0]} <ArrowRight size={15} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
          <ul className="hero-proof">
            {parseRows(t.heroProof, ['value', 'label']).map(({ value, label }) => (
              <li key={`${value}-${label}`}><strong dir="ltr">{value}</strong><span>{label}</span></li>
            ))}
          </ul>
          <button type="button" className="hero-skim" onClick={() => window.dispatchEvent(new Event('open-skim'))}>
            <span className="hero-skim-ico" aria-hidden="true"><Zap size={16} /></span>
            <span className="hero-skim-text"><small>{lang === 'ar' ? 'ضيق الوقت؟' : 'Short on time?'}</small><b>{lang === 'ar' ? 'عرض سريع في 30 ثانية' : '30-second view'}</b></span>
            <ArrowRight size={17} className="hero-skim-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
