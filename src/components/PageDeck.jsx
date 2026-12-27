import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import './PageDeck.css';

const DURATION = 900;
const COOLDOWN = 1300;
const TYPING = 'input, textarea, select, [contenteditable="true"]';

function indexFromHash(pages) {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith('project=')) return Math.max(0, pages.findIndex(p => p.id === 'work'));
  return Math.max(0, pages.findIndex(p => p.id === hash));
}

/** Shows one section at a time as a full-screen page; wheel, keys, dots and menu links move between them. */
export default function PageDeck({ pages }) {
  const t = useLocale().text;
  const [active, setActive] = useState(() => indexFromHash(pages));
  const [leaving, setLeaving] = useState(null);
  const [dir, setDir] = useState(1);
  const [moved, setMoved] = useState(false);
  const activeRef = useRef(active);
  const pageEls = useRef([]);
  const lockUntil = useRef(0);
  const leaveTimer = useRef(0);
  const ids = pages.map(p => p.id).join('|');

  const go = useCallback((next) => {
    if (next < 0 || next >= pages.length || next === activeRef.current) return;
    const prev = activeRef.current;
    activeRef.current = next;
    setMoved(true);
    setDir(next > prev ? 1 : -1);
    setLeaving(prev);
    setActive(next);
    lockUntil.current = Date.now() + COOLDOWN;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setLeaving(null), DURATION);
    pageEls.current[next]?.scrollTo({ top: 0 });
    window.dispatchEvent(new CustomEvent('deck-change', { detail: { id: pages[next].id } }));
  }, [pages]);

  useEffect(() => { window.dispatchEvent(new CustomEvent('deck-change', { detail: { id: pages[activeRef.current]?.id } })); }, [pages]);

  useEffect(() => {
    const blocked = (e) => document.body.style.overflow === 'hidden' || e.target.closest?.('[role="dialog"]');
    const onWheel = (e) => {
      if (e.defaultPrevented || e.ctrlKey || blocked(e)) return;
      if (Math.abs(e.deltaY) < 6 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const el = pageEls.current[activeRef.current];
      if (!el) return;
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      const atTop = el.scrollTop <= 0;
      if (e.deltaY > 0 && atEnd) { e.preventDefault(); if (Date.now() > lockUntil.current) go(activeRef.current + 1); }
      else if (e.deltaY < 0 && atTop) { e.preventDefault(); if (Date.now() > lockUntil.current) go(activeRef.current - 1); }
    };
    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || blocked(e) || e.target.closest?.(TYPING)) return;
      const el = pageEls.current[activeRef.current];
      const step = { ArrowDown: 0.2, ArrowUp: -0.2, PageDown: 0.85, PageUp: -0.85, ' ': e.shiftKey ? -0.85 : 0.85 }[e.key];
      if (e.key === 'Home') { e.preventDefault(); go(0); return; }
      if (e.key === 'End') { e.preventDefault(); go(pages.length - 1); return; }
      if (step === undefined || !el) return;
      if (e.key === ' ' && e.target.closest?.('button, a, summary')) return;
      e.preventDefault();
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      if (step > 0 && atEnd) { if (Date.now() > lockUntil.current) go(activeRef.current + 1); return; }
      if (step < 0 && el.scrollTop <= 0) { if (Date.now() > lockUntil.current) go(activeRef.current - 1); return; }
      el.scrollBy({ top: step * el.clientHeight, behavior: 'smooth' });
    };
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      const to = hash === '#' ? 0 : pages.findIndex(p => `#${p.id}` === hash);
      if (to < 0) return;
      e.preventDefault();
      go(to);
    };
    const onHash = () => {
      const id = window.location.hash.slice(1);
      const to = id.startsWith('project=') ? pages.findIndex(p => p.id === 'work') : pages.findIndex(p => p.id === id);
      if (to >= 0) go(to);
    };
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function patched(...args) {
      const page = this.closest?.('.deck-page');
      const at = page ? pageEls.current.indexOf(page) : -1;
      if (at >= 0) go(at);
      return original.apply(this, args);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHash);
    return () => {
      Element.prototype.scrollIntoView = original;
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHash);
    };
  }, [go, pages]);

  const labelFor = (id) => ({ hero: 'Home', work: t.navWork, experience: t.navExperience, about: t.navAbout, contact: t.navContact }[id]
    || id.charAt(0).toUpperCase() + id.slice(1));

  return (
    <>
      <div className="deck" data-moved={moved || undefined}>
        {pages.map((page, i) => (
          <div key={page.id} ref={el => { pageEls.current[i] = el; }} data-page={page.id}
            className={`deck-page${i === active ? ' is-active' : ''}${i === leaving ? ' is-leaving' : ''}`}
            data-dir={i === active || i === leaving ? dir : undefined}
            aria-hidden={i === active ? undefined : true} inert={i === active ? undefined : true}>
            {page.node}
          </div>
        ))}
      </div>
      <nav className="deck-dots" aria-label="Pages" key={ids}>
        {pages.map((page, i) => (
          <button key={page.id} type="button" className={i === active ? 'on' : undefined} onClick={() => go(i)}
            aria-label={labelFor(page.id)} aria-current={i === active ? 'page' : undefined}>
            <span>{labelFor(page.id)}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
