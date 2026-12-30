import CaseFacts from './CaseFacts';
import { lazy, Suspense, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useReducedMotion, animate as animateValue } from 'framer-motion';
import PdfDownloads from './PdfDownloads';
import { useLanguage } from '../hooks/useLanguage';
import { useBreakpoint } from '../hooks/useBreakpoint';
import ViewerBar from './ViewerBar';
import ScreenOverview from './ScreenOverview';
import { linkedScreen } from '../data/projectLink';
import { projectGallery } from '../data/projectGallery';
import { createPortal } from 'react-dom';
import { variant, fallbackTo, preload } from '../utils/img';
import { toggleShortlist, useShortlist } from '../utils/shortlist';
import { ZoomIn, ZoomOut, Maximize2, Play } from 'lucide-react';

import { demoKey, hasPrototype, loadPrototype } from '../data/prototypes';
import { KIND_LABEL, projectKind } from '../data/siteModel';
import './CaseViewer.css';

const Launcher = lazy(() => import('./demos/Launcher'));
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;
const SPEEDS = [2000, 3000, 5000];
const GALLERY_COPY = {
  en: { label: 'Case study gallery', uiux: 'UI/UX designs', brand: 'Brand system', all: 'Full gallery' },
  ar: { label: 'معرض دراسة الحالة', uiux: 'تصاميم تجربة وواجهة المستخدم', brand: 'نظام الهوية', all: 'المعرض الكامل' },
};

const STEP_COPY = { en: { prev: 'Previous project', next: 'Next project', all: 'All screens', tryApp: 'Try the app · tap through it' }, ar: { prev: 'المشروع السابق', next: 'المشروع التالي', all: 'كل الشاشات', tryApp: 'جرّب التطبيق · تنقّل داخله' } };
const clampZoom = z => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +z.toFixed(2)));

const STUDY_COPY = {
  en: { role: 'My role', problem: 'The challenge', solution: 'My approach', process: 'The process', result: 'The outcome', metrics: 'By the numbers', evidence: 'Evidence', beforeAfter: 'From draft to finished' },
  ar: { role: 'دوري', problem: 'التحدي', solution: 'أسلوبي', process: 'العملية', result: 'النتيجة', metrics: 'بالأرقام', evidence: 'الأدلة', beforeAfter: 'من المسودة إلى النتيجة' },
};
const STUDY_KEYS = ['role', 'problem', 'solution', 'process', 'result', 'metrics', 'evidence'];
const lines = text => String(text || '').split('\n').map(s => s.trim()).filter(Boolean);
const parseMetrics = text => lines(text).map(l => { const [value, ...rest] = l.split('|'); return { value: value.trim(), label: rest.join('|').trim() }; }).filter(m => m.value);

const COMPARE_HINT = { en: 'Drag the line left for the high-fidelity design', ar: 'اسحب الخط لليسار لرؤية التصميم عالي الدقة' };
const BA_LABEL = { en: { before: 'Draft', after: 'Final' }, ar: { before: 'المسودة', after: 'النهائي' } };

function CompareSlider({ before, after, title, label, accent, fill = false, start = 50 }) {
  const [pos, setPos] = useState(start);
  const box = useRef(null);
  const move = (clientX) => {
    const r = box.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const chip = { position: 'absolute', top: 10, padding: '4px 10px', borderRadius: 100, background: 'rgba(0,0,0,0.65)', color: '#fff', font: '800 10px var(--font-display)', letterSpacing: '0.12em', textTransform: 'uppercase', pointerEvents: 'none' };
  return (
    <div ref={box} role="slider" tabIndex={0} aria-label={`${title}: ${label.before} / ${label.after}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
      onPointerMove={(e) => { if (e.buttons) move(e.clientX); }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        e.stopPropagation();
        setPos(p => Math.max(0, Math.min(100, p + (e.key === 'ArrowRight' ? 5 : -5))));
      }}
      style={{ ...(fill ? { position: 'absolute', inset: 0, background: '#0d0d0d' } : { position: 'relative', borderRadius: 10, border: '1px solid #262626', background: '#111' }), overflow: 'hidden', touchAction: 'pan-y', cursor: 'ew-resize', userSelect: 'none', direction: 'ltr' }}>
      <img src={after} alt="" draggable={false} loading={fill ? 'eager' : 'lazy'} style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' } : { width: '100%', display: 'block' }} />
      <img src={before} alt="" draggable={false} loading={fill ? 'eager' : 'lazy'} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fill ? 'contain' : 'cover', clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <span style={{ ...chip, left: 10, ...(fill ? { top: 'auto', bottom: 16 } : {}) }}>{label.before}</span>
      <span style={{ ...chip, right: 10, ...(fill ? { top: 'auto', bottom: 16 } : {}) }}>{label.after}</span>
      <span aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 2, background: accent, transform: 'translateX(-1px)', pointerEvents: 'none' }}>
        <span style={{ position: 'absolute', top: '50%', left: '50%', width: 36, height: 36, borderRadius: '50%', background: accent, color: '#000', transform: 'translate(-50%,-50%)', display: 'grid', placeItems: 'center', font: '800 14px var(--font-display)' }}>⇆</span>
      </span>
    </div>
  );
}

function BeforeAfter({ items, accent, lang }) {
  const fallback = BA_LABEL[lang] || BA_LABEL.en;
  const tag = { fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: accent, margin: '0 0 6px' };
  const shot = { width: '100%', display: 'block', borderRadius: '10px', border: '1px solid #262626', background: '#111' };
  return (
    <div style={{ display: 'grid', gap: '26px' }}>
      {items.map((it, i) => {
        const label = { ...fallback, ...(it.labels || {}) };
        return (
        <figure key={i} style={{ margin: 0 }}>
          <figcaption style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '14px', color: 'rgba(242,237,232,0.9)', marginBottom: 10 }}>{it.title}</figcaption>
          {it.before ? (
            <CompareSlider before={it.before} after={it.after} title={it.title} label={label} accent={accent} start={it.start ?? 50} />
          ) : (
            <div>
              <p style={tag}>{label.after}</p>
              <img src={it.after} alt={`${it.title}: ${label.after}`} loading="lazy" style={shot} />
            </div>
          )}
          {it.caption && <p dir="auto" style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: 1.7, color: 'rgba(242,237,232,0.6)', margin: '10px 0 0' }}>{it.caption}</p>}
        </figure>
        );
      })}
    </div>
  );
}

function StudyBody({ k, text, accent }) {
  const bodyStyle = { fontFamily: 'var(--font-body)', fontSize: '15px', lineHeight: 1.8, color: 'rgba(242,237,232,0.72)', margin: 0 };
  if (k === 'process') {
    return (
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '10px' }}>
        {lines(text).map((step, i) => (
          <li key={i} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: '12px', alignItems: 'start' }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: `${accent}22`, color: accent, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '12px', display: 'grid', placeItems: 'center' }}>{i + 1}</span>
            <span dir="auto" style={bodyStyle}>{step}</span>
          </li>
        ))}
      </ol>
    );
  }
  if (k === 'evidence') {
    return (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '10px' }}>
        {lines(text).map((l, i) => {
          const [label, ...rest] = l.split('|');
          return (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(96px, 130px) 1fr', gap: '12px', alignItems: 'baseline' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: accent }}>{label.trim()}</span>
              <span dir="auto" style={bodyStyle}>{rest.join('|').trim()}</span>
            </li>
          );
        })}
      </ul>
    );
  }
  if (k === 'metrics') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px' }}>
        {parseMetrics(text).map((m, i) => (
          <div key={i} style={{ border: `1px solid ${accent}40`, borderRadius: '14px', padding: '14px 16px', background: `${accent}0f` }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '26px', color: accent, lineHeight: 1.1 }}>{m.value}</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(242,237,232,0.6)', marginTop: 4 }}>{m.label}</div>
          </div>
        ))}
      </div>
    );
  }
  return <p dir="auto" style={bodyStyle}>{text}</p>;
}

export default function ProjectModal({ project, number, onClose, onStepProject, initialGallery = 'uiux' }) {
  const saved = useShortlist();
  const gallery = useMemo(() => projectGallery(project), [project]);
  const [section, setSection] = useState(() => {
    if (!gallery.uiux) return 'all';
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get('project') !== project.id || !hash.has('screen')) return initialGallery;
    const index = linkedScreen(project, gallery.screens.length);
    return ['uiux', 'brand'].find(key => gallery[key].includes(index)) || 'all';
  });
  const [activeScreen, setActiveScreen] = useState(() => {
    // Without an explicit screen in the link, open on the first slide of the chosen gallery.
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get('project') !== project.id || !hash.has('screen')) return 0;
    const index = gallery[section].indexOf(linkedScreen(project, gallery.screens.length));
    return Math.max(0, index);
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(SPEEDS[1]);
  const [overview, setOverview] = useState(false);
  const [cinema, setCinema] = useState(false);
  const [proto, setProto] = useState(false);
  const [protoData, setProtoData] = useState(null);
  const [protoLoading, setProtoLoading] = useState(false);
  useEffect(() => {
    if (!project?.title) return undefined;
    const previous = document.title;
    document.title = `${project.title} | Abid Saif`;
    return () => { document.title = previous; };
  }, [project?.title]);
  const canTry = hasPrototype(project?.id);
  const openPrototype = async () => {
    setProtoLoading(true);
    try { setProtoData(await loadPrototype(project.id)); setProto(true); } finally { setProtoLoading(false); }
  };
  const cardRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const timerRef = useRef(null);
  const boundsRef = useRef(null);
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const scaleMV = useMotionValue(1);
  const { lang } = useLanguage();
  const { isMobile, isTablet } = useBreakpoint();
  const narrow = isMobile || isTablet;
  const studyCopy = STUDY_COPY[lang] || STUDY_COPY.en;
  const stepCopy = STEP_COPY[lang] || STEP_COPY.en;
  const study = STUDY_KEYS.filter(k => project?.[k]?.trim());

  useEffect(() => {
    const controls = animateValue(scaleMV, zoom, { duration: reducedMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] });
    return controls.stop;
  }, [zoom, scaleMV, reducedMotion]);

  const screenIndexes = gallery[section];
  const screens = useMemo(() => screenIndexes.map(index => gallery.screens[index]), [gallery, screenIndexes]);
  const galleryCopy = GALLERY_COPY[lang] || GALLERY_COPY.en;
  const switchGallery = key => {
    resetZoom();
    setIsPlaying(false);
    setOverview(false);
    setSection(key);
    setActiveScreen(0);
  };
  const comparePair = project?.beforeAfter?.find((it) => it.before && it.before === screens[activeScreen]) || null;

  // Warm the next and previous screens so flipping through a project never shows a blank frame.
  useEffect(() => {
    [activeScreen + 1, activeScreen - 1].forEach((i) => preload(variant(screens[(i + screens.length) % screens.length], 1600)));
  }, [activeScreen, screens]);

  const resetPan = useCallback(() => {
    animateValue(panX, 0, { duration: 0.25, ease: [0.16, 1, 0.3, 1] });
    animateValue(panY, 0, { duration: 0.25, ease: [0.16, 1, 0.3, 1] });
  }, [panX, panY]);

  const resetZoom = useCallback(() => {
    setZoom(1);
    resetPan();
  }, [resetPan]);

  const zoomIn  = useCallback(() => setZoom(z => clampZoom(z + ZOOM_STEP)), []);
  const zoomOut = useCallback(() => setZoom(z => {
    const next = clampZoom(z - ZOOM_STEP);
    if (next === 1) resetPan();
    return next;
  }), [resetPan]);

  const toggleZoom = useCallback(() => {
    if (zoom > 1) resetZoom();
    else setZoom(2.5);
  }, [zoom, resetZoom]);

  const nextScreen = useCallback(() => {
    if (!screens.length) return;
    resetZoom();
    setActiveScreen(s => s === screens.length - 1 ? 0 : s + 1);
  }, [screens.length, resetZoom]);

  const prevScreen = useCallback(() => {
    if (!screens.length) return;
    resetZoom();
    setActiveScreen(s => s === 0 ? screens.length - 1 : s - 1);
  }, [screens.length, resetZoom]);

  const toggleCinema = useCallback(() => {
    setCinema(on => {
      const next = !on;
      if (next) cardRef.current?.requestFullscreen?.().catch(() => {});
      else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      return next;
    });
  }, []);

  // Leaving browser fullscreen with Esc also leaves cinema mode.
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement) setCinema(false); };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const handleKey = useCallback((e) => {
    if (proto || e.defaultPrevented) return;
    if (e.key === 'Tab') {
      const card = cardRef.current;
      const focusable = [...card.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
        .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length);
      const first = focusable[0], last = focusable.at(-1), active = document.activeElement;
      if (!first) return;
      if (!card.contains(active) || (e.shiftKey ? active === first : active === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (overview) setOverview(false);
      else if (cinema) toggleCinema();
      else onClose();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
    if (e.key === 'g' || e.key === 'G') setOverview(v => !v);
    if (e.key === 'f' || e.key === 'F') toggleCinema();
    if (e.key === '[') onStepProject?.(-1);
    if (e.key === ']') onStepProject?.(1);
    if (e.key === 'ArrowRight') nextScreen();
    if (e.key === 'ArrowLeft')  prevScreen();
    if (e.key === '+' || e.key === '=') zoomIn();
    if (e.key === '-' || e.key === '_') zoomOut();
    if (e.key === '0') resetZoom();
  }, [onClose, onStepProject, proto, overview, cinema, toggleCinema, nextScreen, prevScreen, zoomIn, zoomOut, resetZoom]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  useEffect(() => {
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const closeButtons = [...cardRef.current.querySelectorAll('[data-case-close]')];
    closeButtons.find(button => button.getClientRects().length)?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previous?.isConnected && previous !== document.body) previous.focus({ preventScroll: true });
      else document.getElementById('work')?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (isPlaying && screens.length > 1) {
      timerRef.current = setInterval(nextScreen, playSpeed);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, nextScreen, playSpeed, screens.length]);

  if (!project) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 10000,
          background: 'rgba(2,2,2,0.96)',
          backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '2vw',
        }}
      >
        <motion.div
          key="modal-card"
          ref={cardRef}
          className={`case-viewer${narrow && !cinema ? ' case-viewer-narrow' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 40 }}
          transition={reducedMotion ? { duration: 0 } : { type: 'spring', damping: 30, stiffness: 300, mass: 0.8 }}
          onClick={e => e.stopPropagation()}
          style={{
            '--case-label': `color-mix(in srgb, ${project.accent || '#c9a96e'} 55%, #fff)`,
            width: '100%', maxWidth: cinema ? 'none' : '1400px', height: cinema ? '100dvh' : narrow ? '94dvh' : '85vh',
            background: '#060606',
            border: '1px solid rgba(242,237,232,0.08)',
            borderRadius: cinema ? 0 : '24px',
            overflow: narrow && !cinema ? 'auto' : 'hidden',
            display: narrow && !cinema ? 'flex' : 'grid',
            flexDirection: 'column',
            gridTemplateColumns: cinema || narrow ? '1fr' : '420px 1fr',
            boxShadow: '0 50px 150px rgba(8,8,8,1)',
            position: 'relative',
          }}
        >
          {narrow && !cinema && (
            <div className="case-viewer-top">
              <button type="button" data-case-close onClick={onClose}>{lang === 'ar' ? 'إغلاق' : 'Close'}</button>
            </div>
          )}
          {/* ── LEFT: Project Info ── */}
          <div style={{
            display: cinema ? 'none' : 'flex', flexDirection: 'column', order: narrow && !project.caseLeadScreen ? 2 : 0, minHeight: 0,
            flexShrink: 0,
            padding: narrow ? '26px 22px' : '48px 40px',
            borderRight: '1px solid rgba(242,237,232,0.05)',
            overflowY: narrow ? 'visible' : 'auto',
            background: '#080808',
            position: 'relative',
            zIndex: 5,
          }}>
            {/* Top badge */}
            <div style={{ marginBottom: '32px' }}>
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: '10px', fontWeight: 700,
                letterSpacing: '0.12em', color: 'var(--case-label)', textTransform: 'uppercase',
                background: project.accent + '12', border: `1px solid ${project.accent}33`,
                padding: '6px 16px', borderRadius: '100px',
              }}>{project.category}</span>
            </div>

            {/* ID + Title */}
            <div style={{
              fontFamily: 'var(--font-serif)', fontStyle: 'italic',
              fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px',
            }}>{String(number || project.id).padStart(2, '0')}</div>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontWeight: 900,
              fontSize: 'clamp(28px, 4vw, 42px)', lineHeight: 1.05, letterSpacing: '-0.04em',
              color: '#f2ede8', margin: '0 0 12px',
            }}>{project.title}</h2>
            <p style={{
              fontFamily: 'var(--font-body)', fontSize: '14px',
              color: 'var(--case-label)', fontWeight: 700, marginBottom: '28px',
              letterSpacing: '0.02em',
            }}>{project.company}</p>
            {(KIND_LABEL[lang] || KIND_LABEL.en)[projectKind(project)] && (
            <p style={{ margin: '-14px 0 10px' }}>
              <span style={{ display: 'inline-block', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', padding: '5px 12px', borderRadius: '999px', border: `1px solid ${projectKind(project) === 'client' ? project.accent + '66' : 'rgba(230,180,80,.5)'}`, color: projectKind(project) === 'client' ? project.accent : '#e6b450' }}>
                {(KIND_LABEL[lang] || KIND_LABEL.en)[projectKind(project)]}
              </span>
            </p>
            )}
            <CaseFacts project={project} lang={lang} accent={project.accent} />
            {narrow && project.caseLeadScreen && <a className="case-viewer-link" href="#case-gallery" onClick={e => {
              e.preventDefault();
              const gallery = cardRef.current.querySelector('#case-gallery');
              gallery.scrollIntoView({ block: 'start' });
              gallery.focus({ preventScroll: true });
            }}>{lang === 'ar' ? 'انتقل إلى صور المنتج' : 'Jump to product visuals'}</a>}
            <button type="button" onClick={() => toggleShortlist(project.id)} aria-pressed={saved.includes(project.id)}
              style={{ margin: '0 0 24px', padding: '8px 16px', borderRadius: 100, cursor: 'pointer', font: '800 12px var(--font-display)', background: saved.includes(project.id) ? project.accent : 'transparent', color: saved.includes(project.id) ? '#000' : project.accent, border: `1px solid ${project.accent}` }}>
              {saved.includes(project.id) ? '✓ In your shortlist' : '+ Add to shortlist'}
            </button>
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('print-project', { detail: project.id }))}
              style={{ margin: '0 0 24px 8px', padding: '8px 16px', borderRadius: 100, cursor: 'pointer', font: '800 12px var(--font-display)', background: 'transparent', color: 'rgba(242,237,232,0.8)', border: '1px solid rgba(242,237,232,0.3)' }}>
              One-page PDF
            </button>

            {/* Year & Details */}
            {project.year && <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
              <div style={{
                background: '#111', border: '1px solid #222',
                borderRadius: '10px', padding: '10px 16px',
                fontFamily: 'var(--font-body)', fontSize: '13px',
                color: '#999',
              }}>
                {project.year}
              </div>
            </div>}

            {/* Description */}
            <p style={{
              fontFamily: 'var(--font-body)', fontSize: '15px', lineHeight: 1.85,
              color: 'var(--text-muted)', marginBottom: '32px',
            }}>{project.desc}</p>

            {study.length > 0 && (
              <div style={{ display: 'grid', gap: '22px', marginBottom: '36px', paddingTop: '28px', borderTop: '1px solid #1d1d1d' }}>
                {study.map(k => (
                  <div key={k}>
                    <p style={{
                      fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 800, letterSpacing: '0.15em',
                      color: 'var(--case-label)', textTransform: 'uppercase', margin: '0 0 8px',
                    }}>{studyCopy[k]}</p>
                    <StudyBody k={k} text={project[k]} accent={project.accent} />
                  </div>
                ))}
              </div>
            )}

            {project.beforeAfter?.length > 0 && (
              <div style={{ marginBottom: '36px' }}>
                <p style={{
                  fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 800, letterSpacing: '0.15em',
                  color: 'var(--case-label)', textTransform: 'uppercase', margin: '0 0 12px',
                }}>{project.caseLeadScreen ? (lang === 'ar' ? 'مقارنة الموقع الإلكتروني' : 'Website comparison') : studyCopy.beforeAfter}</p>
                <BeforeAfter items={project.beforeAfter} accent={project.accent} lang={lang} />
              </div>
            )}
            {project.caseConceptId && (
              <a className="case-viewer-link" href={`#project=${project.caseConceptId}`}>
                {lang === 'ar' ? 'شاهد التصوّر المستقل' : 'See the separate design concept'}
              </a>
            )}

            {canTry && (
              <button type="button" onClick={openPrototype} disabled={protoLoading} style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '20px',
                padding: '14px 22px', borderRadius: '100px', border: 'none', cursor: 'pointer',
                background: project.accent, color: '#06130f', fontWeight: 800, fontSize: '14px',
                fontFamily: 'var(--font-display)', letterSpacing: '0.01em',
                boxShadow: `0 10px 30px ${project.accent}55`,
              }}>
                <Play size={16} fill="currentColor" />{stepCopy.tryApp}
              </button>
            )}

            <div style={{ marginBottom: '32px', '--tint': project.accent }}><PdfDownloads project={project} /></div>

            {/* Keywords / Tags */}
            <div style={{ marginBottom: '40px' }}>
              <p style={{
                fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 800,
                letterSpacing: '0.15em', color: '#555', textTransform: 'uppercase',
                marginBottom: '16px',
              }}>Keywords</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(project.tags || []).map(t => (
                  <span key={t} style={{
                    fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600,
                    background: '#111', border: '1px solid #1a1a1a',
                    borderRadius: '8px', padding: '6px 14px', color: '#888',
                    letterSpacing: '0.02em', transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = project.accent; e.currentTarget.style.borderColor = project.accent + '44'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#888'; e.currentTarget.style.borderColor = '#1a1a1a'; }}
                  >{t}</span>
                ))}
              </div>
            </div>

            {/* Screen counter */}
            {screens.length > 1 && (
              <div style={{
                marginTop: 'auto', paddingTop: '32px',
                borderTop: '1px solid #1a1a1a',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: '#444' }}>
                  <span style={{ color: project.accent, fontWeight: 700 }}>
                    {String(activeScreen + 1).padStart(2, '0')}
                  </span> / {String(screens.length).padStart(2, '0')}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {screens.length > 1 && (
                    <button 
                      onClick={() => setIsPlaying(!isPlaying)}
                      style={{ 
                        background: isPlaying ? project.accent + '22' : 'none', 
                        border: `1px solid ${isPlaying ? project.accent : '#222'}`, 
                        color: isPlaying ? project.accent : '#555', 
                        borderRadius: '100px', padding: '0 12px', 
                        fontSize: '10px', fontWeight: 800, cursor: 'pointer',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {isPlaying ? 'PAUSE SLIDESHOW' : 'AUTO PLAY'}
                    </button>
                  )}
                  {screens.length > 1 && (
                    <button type="button" aria-label="Autoplay speed" title="Autoplay speed"
                      onClick={() => setPlaySpeed(s => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])}
                      style={{ background: 'none', border: '1px solid #222', color: '#888', borderRadius: '100px', padding: '0 12px', fontSize: '10px', fontWeight: 800, cursor: 'pointer', letterSpacing: '0.05em' }}
                    >{playSpeed / 1000}s</button>
                  )}
                  <button onClick={prevScreen} aria-label="Previous screen" style={{ background: 'none', border: '1px solid #222', color: '#888', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
                  <button onClick={nextScreen} aria-label="Next screen" style={{ background: 'none', border: '1px solid #222', color: '#888', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</button>
                </div>
              </div>
            )}

            {onStepProject && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '28px', paddingTop: '22px', borderTop: '1px solid rgba(242,237,232,0.06)' }}>
                {[[-1, '← ' + stepCopy.prev], [1, stepCopy.next + ' →']].map(([dir, text]) => (
                  <button key={dir} type="button" onClick={() => onStepProject(dir)}
                    style={{ flex: 1, minHeight: '44px', padding: '0 12px', borderRadius: '100px', cursor: 'pointer', background: 'transparent', border: `1px solid ${project.accent}55`, color: '#f2ede8', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '11px', direction: 'ltr' }}>
                    {text}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT: Draggable Slideshow ── */}
          <div id="case-gallery" tabIndex={-1} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative', order: narrow ? 1 : 0, minHeight: narrow && !cinema ? 'min(410px, 78dvh)' : 0, flexShrink: 0, background: `radial-gradient(ellipse at 50% 38%, ${project.accent}22, #080808 68%)` }}>
            
            {/* Close button (top right) */}
            {(!narrow || cinema) && <button type="button" data-case-close aria-label={lang === 'ar' ? 'إغلاق دراسة الحالة' : 'Close case study'}
              onClick={onClose}
              style={{
                position: 'absolute', top: narrow ? '12px' : '24px', right: narrow ? '12px' : '24px', zIndex: 100,
                width: '44px', height: '44px', borderRadius: '50%',
                background: 'rgba(8,8,8,0.5)', border: '1px solid rgba(242,237,232,0.1)',
                color: '#f2ede8', fontSize: '18px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(12px)',
                transition: 'all 0.3s var(--ease-out)',
              }}
              onMouseEnter={e => { e.currentTarget.style.scale = '1.1'; e.currentTarget.style.background = '#e05555'; }}
              onMouseLeave={e => { e.currentTarget.style.scale = '1'; e.currentTarget.style.background = 'rgba(8,8,8,0.5)'; }}
            >✕</button>}

            {gallery.uiux && (
              <div className="case-gallery-switch" role="group" aria-label={galleryCopy.label}>
                {(gallery.uiux.length + gallery.brand.length === gallery.all.length && section !== 'all' ? ['uiux', 'brand'] : ['uiux', 'brand', 'all']).map(key => (
                  <button key={key} type="button" aria-pressed={section === key}
                    onClick={() => switchGallery(key)}>{galleryCopy[key]}</button>
                ))}
              </div>
            )}
            <ViewerBar lang={lang} project={project} screen={screenIndexes[activeScreen]} src={screens[activeScreen]} accent={project.accent}
              overview={overview} cinema={cinema} compact={narrow} onOverview={() => setOverview(v => !v)} onCinema={toggleCinema} />
            {overview && (
              <ScreenOverview screens={screens} active={activeScreen} accent={project.accent} title={project.title} label={stepCopy.all}
                onPick={i => { resetZoom(); setActiveScreen(i); setOverview(false); }} onClose={() => setOverview(false)} />
            )}

            {proto && protoData && createPortal(
              <Suspense fallback={<div className="proto-backdrop">Loading…</div>}>
                <Launcher app={demoKey(project.id)} prototype={protoData} onClose={() => setProto(false)} />
              </Suspense>,
              document.body
            )}

            {/* Slideshow area */}
            <div ref={boundsRef} style={{ flex: 1, position: 'relative', cursor: zoom > 1 ? 'grab' : 'zoom-in', overflow: 'hidden' }}>
              <AnimatePresence initial={false} custom={activeScreen}>
                <motion.div
                  key={activeScreen}
                  drag="x"
                  dragListener={zoom === 1}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(e, { offset }) => {
                    if (zoom > 1) return;
                    const swipe = offset.x;
                    if (swipe < -100 && activeScreen < screens.length - 1) nextScreen();
                    else if (swipe > 100 && activeScreen > 0) prevScreen();
                  }}
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    position: 'absolute', inset: 0,
                    width: '100%', height: '100%',
                  }}
                >
                  <motion.img
                    src={zoom > 1 ? screens[activeScreen] : variant(screens[activeScreen], 1600)}
                    onError={fallbackTo(screens[activeScreen])}
                    alt={`${project.title} screen ${activeScreen + 1}`}
                    decoding="sync"
                    onDoubleClick={toggleZoom}
                    drag
                    dragListener={zoom > 1}
                    dragConstraints={boundsRef}
                    dragElastic={0.08}
                    dragMomentum={false}
                    style={{
                      width: '100%', height: '100%',
                      objectFit: 'contain', objectPosition: 'center',
                      x: panX, y: panY, scale: scaleMV,
                      willChange: zoom > 1 ? 'transform' : 'auto',
                      cursor: zoom > 1 ? 'grab' : 'zoom-in',
                      touchAction: 'none',
                    }}
                  />
                </motion.div>
              </AnimatePresence>

              {comparePair && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
                  <CompareSlider key={comparePair.before} fill start={comparePair.start ?? 50} before={comparePair.before} after={comparePair.after} title={comparePair.title} label={{ ...(BA_LABEL[lang] || BA_LABEL.en), ...(comparePair.labels || {}) }} accent={project.accent} />
                  <p style={{ position: 'absolute', bottom: 128, left: '50%', transform: 'translateX(-50%)', margin: 0, padding: '6px 14px', borderRadius: 100, background: 'rgba(8,8,8,0.72)', color: '#f2ede8', font: '700 12px var(--font-body)', pointerEvents: 'none', whiteSpace: 'nowrap' }}>{(COMPARE_HINT[lang] || COMPARE_HINT.en)}</p>
                </div>
              )}

              {/* Side arrows: on the image itself, so they never scroll out of view */}
              {screens.length > 1 && [
                ['left', '←', prevScreen, 'Previous slide'],
                ['right', '→', nextScreen, 'Next slide'],
              ].map(([side, glyph, go, label]) => (
                <button key={side} type="button" onClick={go} aria-label={label}
                  style={{
                    position: 'absolute', [side]: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 20,
                    width: '52px', height: '52px', borderRadius: '50%', cursor: 'pointer',
                    background: 'rgba(8,8,8,0.72)', backdropFilter: 'blur(8px)',
                    border: `1px solid ${project.accent}`, color: '#f2ede8', fontSize: '20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr',
                  }}
                >{glyph}</button>
              ))}

              {/* Zoom controls */}
              <div style={{
                position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
                display: 'flex', alignItems: 'center', gap: '2px', zIndex: 20,
                background: 'rgba(8,8,8,0.6)', backdropFilter: 'blur(8px)',
                borderRadius: '100px', padding: '4px',
                border: '1px solid rgba(242,237,232,0.08)',
              }}>
                <button onClick={zoomOut} disabled={zoom <= MIN_ZOOM} aria-label="Zoom out"
                  style={{
                    width: '44px', height: '44px', borderRadius: '50%', background: 'none', border: 'none',
                    color: zoom <= MIN_ZOOM ? '#3a3a3a' : '#f2ede8', cursor: zoom <= MIN_ZOOM ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.2s',
                  }}
                ><ZoomOut size={16} /></button>
                <button onClick={resetZoom} aria-label="Reset zoom to fit"
                  style={{
                    minWidth: '56px', height: '44px', padding: '0 10px', borderRadius: '100px',
                    background: 'none', border: 'none', color: 'rgba(242,237,232,0.65)',
                    fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                  }}
                >{zoom === 1 ? <><Maximize2 size={12} /> FIT</> : `${Math.round(zoom * 100)}%`}</button>
                <button onClick={zoomIn} disabled={zoom >= MAX_ZOOM} aria-label="Zoom in"
                  style={{
                    width: '44px', height: '44px', borderRadius: '50%', background: 'none', border: 'none',
                    color: zoom >= MAX_ZOOM ? '#3a3a3a' : '#f2ede8', cursor: zoom >= MAX_ZOOM ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.2s',
                  }}
                ><ZoomIn size={16} /></button>
              </div>

              {/* Progress bar (bottom of image) */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px',
                background: 'rgba(242,237,232,0.05)', zIndex: 10,
              }}>
                <motion.div
                  initial={false}
                  animate={{ width: `${((activeScreen + 1) / screens.length) * 100}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  style={{ height: '100%', background: project.accent, boxShadow: `0 0 20px ${project.accent}88` }}
                />
              </div>

            </div>

            {/* Thumbnail Strip (Bottom) */}
            {screens.length > 1 && (
              <div style={{
                display: 'flex', gap: '8px', padding: '20px 24px',
                background: '#040404', borderTop: '1px solid rgba(242,237,232,0.04)',
                overflowX: 'auto', flexShrink: 0, scrollbarWidth: 'none',
                alignItems: 'center',
              }}>
                {screens.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveScreen(i)}
                    style={{
                      flexShrink: 0, width: '84px', height: '56px',
                      borderRadius: '8px', overflow: 'hidden', cursor: 'pointer',
                      border: `2px solid ${i === activeScreen ? project.accent : 'transparent'}`,
                      padding: 0, background: 'none',
                      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                      opacity: i === activeScreen ? 1 : 0.4,
                      transform: i === activeScreen ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    <img src={variant(src, 480)} onError={fallbackTo(src)} alt={`thumb ${i + 1}`} loading="lazy" decoding="async"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
