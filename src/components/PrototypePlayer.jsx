import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { RotateCcw, ArrowLeft, Hand } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import './PrototypePlayer.css';

const COPY = {
  en: { eyebrow: 'Interactive prototype', sub: 'Tap the real screens to move through the app, just like a user would.', hints: 'Show tap hints', restart: 'Restart', back: 'Back', screens: 'Screens', flows: 'Flows', close: 'Close prototype' },
  ar: { eyebrow: 'نموذج تفاعلي', sub: 'اضغط على الشاشات الفعلية للتنقل داخل التطبيق كما يفعل المستخدم.', hints: 'إظهار مواضع الضغط', restart: 'من البداية', back: 'رجوع', screens: 'الشاشات', flows: 'المسارات', close: 'إغلاق النموذج' },
};

const WHOLE_SCREEN = 0.85;
const cleanLabel = (s) => s.replace(/^Tap target:\s*/i, '');

function variants(reduced) {
  return {
    enter: ({ fx, back }) => (reduced || fx === 'dissolve' || fx === 'instant') ? { opacity: 0 } : { x: back ? '-30%' : '100%', opacity: 1 },
    center: { x: 0, opacity: 1 },
    exit: ({ fx, back }) => (reduced || fx === 'dissolve' || fx === 'instant') ? { opacity: 0 } : { x: back ? '100%' : '-30%', opacity: 1 },
  };
}

export default function PrototypePlayer({ prototype, accent, onClose }) {
  const { lang } = useLanguage();
  const t = COPY[lang] || COPY.en;
  const reduced = useReducedMotion();
  const byId = useMemo(() => Object.fromEntries(prototype.screens.map(s => [s.id, s])), [prototype]);
  const [flowId, setFlowId] = useState(prototype.flows[0].id);
  const flow = prototype.flows.find(f => f.id === flowId) || prototype.flows[0];
  const [trail, setTrail] = useState([prototype.flows[0].start]);
  const [motionInfo, setMotionInfo] = useState({ fx: 'dissolve', back: false });
  const [hints, setHints] = useState(true);
  const closeRef = useRef(null);
  const current = byId[trail[trail.length - 1]];
  const variantSet = useMemo(() => variants(reduced), [reduced]);

  const go = useCallback((to, fx = 'push') => {
    if (to === 'back') {
      setMotionInfo({ fx, back: true });
      setTrail(tr => (tr.length > 1 ? tr.slice(0, -1) : tr));
    } else if (byId[to]) {
      setMotionInfo({ fx, back: false });
      setTrail(tr => [...tr, to]);
    }
  }, [byId]);

  const jump = (id) => { setMotionInfo({ fx: 'dissolve', back: false }); setTrail([id]); };
  const restart = () => jump(flow.start);
  const pickFlow = (f) => { setFlowId(f.id); setMotionInfo({ fx: 'dissolve', back: false }); setTrail([f.start]); };
  const goBack = () => go('back');

  useEffect(() => {
    if (!current.auto) return undefined;
    const timer = setTimeout(() => go(current.auto.to, current.auto.fx), current.auto.ms);
    return () => clearTimeout(timer);
  }, [current, go]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); goBack(); }
      else if (e.key === 'r' || e.key === 'R') restart();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  const hasBack = trail.length > 1;

  return (
    <div className={`proto-backdrop${hints ? ' proto-hints' : ''}`} role="dialog" aria-modal="true" aria-label={`${prototype.title} — ${t.eyebrow}`} style={{ '--proto-accent': accent || '#1fcf9c' }} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <button ref={closeRef} type="button" className="proto-close" onClick={onClose} aria-label={t.close}>✕</button>

      <div className="proto-phone" style={{ '--ar': `${prototype.device.w} / ${prototype.device.h}`, '--arn': prototype.device.w / prototype.device.h }}>
        <div className="proto-screen">
          <AnimatePresence initial={false} custom={motionInfo}>
            <motion.div
              key={`${current.id}-${trail.length}`}
              custom={motionInfo}
              variants={variantSet}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: reduced ? 0.01 : 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ position: 'absolute', inset: 0 }}
            >
              <img className="proto-img" src={`${import.meta.env.BASE_URL}${current.src}`} alt={current.name} draggable={false} />
              {current.hot.map((h, i) => {
                const whole = h.w > WHOLE_SCREEN && h.h > WHOLE_SCREEN;
                return (
                  <button
                    key={i} type="button"
                    className={`proto-hot${whole ? '' : ' hint'}`}
                    style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%`, width: `${h.w * 100}%`, height: `${h.h * 100}%` }}
                    aria-label={cleanLabel(h.label)}
                    onClick={() => go(h.to, h.fx)}
                  />
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="proto-mobilebar">
          {prototype.flows.length > 1 && prototype.flows.map(f => (
            <button key={f.id} type="button" className="proto-btn" aria-pressed={f.id === flow.id} onClick={() => pickFlow(f)}>{f.name}</button>
          ))}
          <button type="button" className="proto-btn" onClick={goBack} disabled={!hasBack}><ArrowLeft size={14} />{t.back}</button>
          <button type="button" className="proto-btn" onClick={restart}><RotateCcw size={14} />{t.restart}</button>
          <button type="button" className="proto-btn" aria-pressed={hints} onClick={() => setHints(v => !v)}><Hand size={14} />{t.hints}</button>
        </div>
      </div>

      <aside className="proto-side">
        <div>
          <div className="proto-eyebrow">{t.eyebrow}</div>
          <h2 className="proto-title">{prototype.title}</h2>
        </div>
        <p className="proto-sub">{t.sub}</p>
        {prototype.flows.length > 1 && (
          <div className="proto-row" role="group" aria-label={t.flows}>
            {prototype.flows.map(f => (
              <button key={f.id} type="button" className="proto-btn" aria-pressed={f.id === flow.id} onClick={() => pickFlow(f)}>{f.name}</button>
            ))}
          </div>
        )}
        <div className="proto-row">
          <button type="button" className="proto-btn" onClick={goBack} disabled={!hasBack}><ArrowLeft size={14} />{t.back}</button>
          <button type="button" className="proto-btn" onClick={restart}><RotateCcw size={14} />{t.restart}</button>
          <button type="button" className="proto-btn" aria-pressed={hints} onClick={() => setHints(v => !v)}><Hand size={14} />{t.hints}</button>
        </div>
        <div className="proto-eyebrow" style={{ color: 'rgba(255,255,255,.45)' }}>{t.screens} · {flow.screens.length}</div>
        <nav className="proto-list" aria-label={t.screens}>
          {flow.screens.map(id => byId[id]).map(s => (
            <button key={s.id} type="button" aria-current={s.id === current.id} onClick={() => jump(s.id)}>{s.name}</button>
          ))}
        </nav>
      </aside>
    </div>
  );
}
