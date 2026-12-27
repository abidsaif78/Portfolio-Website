import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { RotateCcw, ArrowLeft, ChevronLeft, ChevronRight, Hand } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import './PrototypePlayer.css';

const COPY = {
  en: { eyebrow: 'Interactive prototype', sub: 'Tap the real screens to move through the app, just like a user would.', hints: 'Show tap hints', restart: 'Restart', back: 'Back', screens: 'Screens', app: 'App', journey: 'Journey', states: 'Screen states', prev: 'Previous step', next: 'Next step', step: 'Step', close: 'Close prototype' },
  ar: { eyebrow: 'نموذج تفاعلي', sub: 'اضغط على الشاشات الفعلية للتنقل داخل التطبيق كما يفعل المستخدم.', hints: 'إظهار مواضع الضغط', restart: 'من البداية', back: 'رجوع', screens: 'الشاشات', app: 'التطبيق', journey: 'المسار', states: 'حالات الشاشة', prev: 'الخطوة السابقة', next: 'الخطوة التالية', step: 'الخطوة', close: 'إغلاق النموذج' },
};

const WHOLE_SCREEN = 0.85;
const cleanLabel = (s) => s.replace(/^Tap target:\s*/i, '');
const assetUrl = (src) => `${import.meta.env.BASE_URL}${src}`;

function variants(reduced) {
  const fade = (fx) => reduced || fx === 'dissolve' || fx === 'instant';
  return {
    enter: ({ fx, back }) => (fade(fx) ? { opacity: 0 } : { x: back ? '-30%' : '100%', opacity: 1 }),
    center: { x: 0, opacity: 1 },
    exit: ({ fx, back }) => (fade(fx) ? { opacity: 0, pointerEvents: 'none' } : { x: back ? '100%' : '-30%', opacity: 1, pointerEvents: 'none' }),
  };
}

function Chips({ items, activeIndex, onPick, label }) {
  return (
    <div className="proto-row" role="group" aria-label={label}>
      {items.map((text, i) => (
        <button key={text + i} type="button" className="proto-btn" aria-pressed={i === activeIndex} onClick={() => onPick(i)}>{text}</button>
      ))}
    </div>
  );
}

export default function PrototypePlayer({ prototype, accent, onClose, startAt }) {
  const { lang } = useLanguage();
  const t = COPY[lang] || COPY.en;
  const reduced = useReducedMotion();
  const byId = useMemo(() => Object.fromEntries(prototype.screens.map(s => [s.id, s])), [prototype]);
  const groups = useMemo(() => [...new Set(prototype.flows.map(f => f.group || ''))], [prototype]);
  const [flowId, setFlowId] = useState(startAt?.flow ?? prototype.flows[0].id);
  const flow = prototype.flows.find(f => f.id === flowId) || prototype.flows[0];
  const groupFlows = prototype.flows.filter(f => (f.group || '') === (flow.group || ''));
  const [trail, setTrail] = useState([startAt?.id ?? prototype.flows[0].start]);
  const [motionInfo, setMotionInfo] = useState({ fx: 'dissolve', back: false });
  const [hints, setHints] = useState(true);
  const [variantSel, setVariantSel] = useState({id:startAt?.id, idx:startAt?.idx || 0});
  const closeRef = useRef(null);
  const current = byId[trail[trail.length - 1]];
  const variantSet = useMemo(() => variants(reduced), [reduced]);
  const stepIndex = flow.screens.indexOf(current.id);
  const isJourney = stepIndex >= 0;
  const variantIdx = variantSel.id === current.id ? variantSel.idx : 0;
  const shownSrc = current.variants ? current.variants[variantIdx].src : current.src;

  // Keep the journey picker in step with wherever a tap lands: a screen can belong to another journey.
  const followFlow = useCallback((id) => {
    setFlowId(cur => {
      const here = prototype.flows.find(f => f.id === cur);
      if (here && here.screens.includes(id)) return cur;
      const owner = prototype.flows.find(f => f.screens.includes(id) && (f.group || '') === (here?.group || '')) || prototype.flows.find(f => f.screens.includes(id));
      return owner ? owner.id : cur;
    });
  }, [prototype]);

  const go = useCallback((to, fx = 'push') => {
    if (to === 'back') {
      setMotionInfo({ fx, back: true });
      setTrail(tr => {
        if (tr.length <= 1) return tr;
        // Skip transient screens (calling, loading) that would just auto-advance again.
        let end = tr.length - 1;
        while (end > 1 && byId[tr[end - 1]]?.auto) end -= 1;
        followFlow(tr[end - 1]);
        return tr.slice(0, end);
      });
    } else if (byId[to]) {
      setMotionInfo({ fx, back: false });
      followFlow(to);
      setTrail(tr => [...tr, to]);
    }
  }, [byId, followFlow]);

  const jump = (id) => { setVariantSel({id,idx:0}); setMotionInfo({ fx: 'dissolve', back: false }); setTrail([id]); };
  const restart = () => jump(flow.start);
  const goBack = () => go('back');
  const stepBy = useCallback((dir) => {
    const target = flow.screens[stepIndex + dir];
    if (!target) return;
    setMotionInfo({ fx: 'push', back: dir < 0 });
    setTrail(tr => [...tr, target]);
  }, [flow, stepIndex]);
  const pickFlow = (f) => { setVariantSel({id:f.start,idx:0}); setFlowId(f.id); setMotionInfo({ fx: 'dissolve', back: false }); setTrail([f.start]); };
  const pickGroup = (i) => { const f = prototype.flows.find(x => (x.group || '') === groups[i]); if (f) pickFlow(f); };

  useEffect(() => {
    if (!current.auto || (startAt && !startAt.play && trail.length === 1 && current.id === startAt.id)) return undefined;
    const timer = setTimeout(() => go(current.auto.to, current.auto.fx), current.auto.ms);
    return () => clearTimeout(timer);
  }, [current, go, startAt, trail.length]);

  // Warm the cache for the screens a tap can lead to, so navigation feels instant.
  useEffect(() => {
    const targets = new Set(current.hot.map(h => h.to).filter(to => to !== 'back'));
    if (isJourney && flow.screens[stepIndex + 1]) targets.add(flow.screens[stepIndex + 1]);
    if (current.auto) targets.add(current.auto.to);
    targets.forEach(id => { if (byId[id]) new Image().src = assetUrl(byId[id].src); });
  }, [current, byId, flow, stepIndex, isJourney]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.target instanceof HTMLSelectElement && e.key !== 'Escape') return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); goBack(); }
      else if (e.key === 'ArrowRight' && isJourney) { e.preventDefault(); stepBy(1); }
      else if (e.key === 'r' || e.key === 'R') restart();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, isJourney, stepBy]);

  const hasBack = trail.length > 1;
  const groupIndex = groups.indexOf(flow.group || '');
  const stateChips = current.variants && (
    <Chips items={current.variants.map(v => v.label)} activeIndex={variantIdx} label={t.states}
      onPick={(i) => setVariantSel({ id: current.id, idx: i })} />
  );
  const flowPicker = (
    <>
      {groups.length > 1 && <Chips items={groups} activeIndex={groupIndex} onPick={pickGroup} label={t.app} />}
      {groupFlows.length > 1 && (
        <select className="proto-select" value={flow.id} aria-label={t.journey} onChange={(e) => pickFlow(prototype.flows.find(f => f.id === e.target.value))}>
          {groupFlows.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      )}
    </>
  );
  const stepControls = (
    <>
      <button type="button" className="proto-btn" onClick={goBack} disabled={!hasBack}><ArrowLeft size={14} />{t.back}</button>
      {isJourney && (
        <>
          <button type="button" className="proto-btn" onClick={() => stepBy(-1)} disabled={stepIndex <= 0} aria-label={t.prev}><ChevronLeft size={14} /></button>
          <button type="button" className="proto-btn" onClick={() => stepBy(1)} disabled={stepIndex < 0 || stepIndex >= flow.screens.length - 1} aria-label={t.next}>{t.next}<ChevronRight size={14} /></button>
        </>
      )}
      <button type="button" className="proto-btn" onClick={restart}><RotateCcw size={14} />{t.restart}</button>
      <button type="button" className="proto-btn" aria-pressed={hints} onClick={() => setHints(v => !v)}><Hand size={14} />{t.hints}</button>
    </>
  );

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
              <img className="proto-img" src={assetUrl(shownSrc)} alt={current.name} draggable={false} />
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
        <div className="proto-mobilebar" data-lenis-prevent>
          <select className="proto-select" value={current.id} aria-label={t.screens} onChange={e=>jump(e.target.value)}>{flow.screens.map((id,i)=><option key={id+i} value={id}>{i+1}. {byId[id].name}</option>)}</select>
          {flowPicker}
          {stateChips}
          {stepControls}
        </div>
      </div>

      <aside className="proto-side" data-lenis-prevent>
        <button className="proto-btn" onClick={onClose}>{lang==="ar"?"جميع المسارات":"All journeys"}</button>
        <div>
          <div className="proto-eyebrow">{t.eyebrow}</div>
          <h2 className="proto-title">{prototype.title}</h2>
        </div>
        <p className="proto-sub">{t.sub}</p>
        {flowPicker}
        {isJourney && stepIndex >= 0 && <div className="proto-eyebrow" style={{ color: 'rgba(255,255,255,.55)' }}>{t.step} {stepIndex + 1} / {flow.screens.length} · {current.name}</div>}
        {stateChips}
        <div className="proto-row">{stepControls}</div>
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
