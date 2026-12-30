import { useEffect, useState } from 'react';
import CommandPalette from './CommandPalette';
import ChatWidget from './ChatWidget';
import JobFit from './JobFit';
import SkimView from './SkimView';
import CvView from './CvView';
import HirePage from './HirePage';
import Shortlist from './Shortlist';
import { initAnalytics } from '../utils/analytics';
import { useLanguage } from '../hooks/useLanguage';

const SECTION_IDS = ['work', 'experience', 'about', 'services', 'testimonials', 'contact'];
const RING = 2 * Math.PI * 20;

// Small UX helpers: highlights the nav link for the section on screen, a back-to-top button with a
// scroll-progress ring, and (on phones) a sticky "Contact" bar once the hero is scrolled past.
export default function UxExtras() {
  const { lang } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [past, setPast] = useState(false);
  const [atContact, setAtContact] = useState(false);

  useEffect(() => initAnalytics(), []);

  useEffect(() => {
    const links = () => [...document.querySelectorAll('nav a[href^="#"]')];
    const mark = (id) => links().forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('data-active', 'true'); else a.removeAttribute('data-active');
    });
    const io = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (hit) { mark(hit.target.id); setAtContact(hit.target.id === 'contact'); }
    }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01, 0.25] });
    SECTION_IDS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
        setPast(window.scrollY > window.innerHeight * 0.8);
        if (window.scrollY < window.innerHeight * 0.4) links().forEach((a) => a.removeAttribute('data-active'));
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <>
      <CommandPalette />
      <ChatWidget />
      <JobFit />
      <SkimView />
      <CvView />
      <HirePage />
      <Shortlist />
      <button type="button" className={`cmd-hint${past ? ' show' : ''}`} tabIndex={past ? 0 : -1}
        onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}>
        Search <kbd>Ctrl</kbd><kbd>K</kbd>
      </button>
      <a className="skip-link" href="#work">{lang === 'ar' ? 'انتقل إلى الأعمال' : 'Skip to work'}</a>
      <button type="button" className={`to-top${past ? ' show' : ''}`} onClick={toTop} aria-label="Back to top" tabIndex={past ? 0 : -1}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle className="to-top-track" cx="24" cy="24" r="20" />
          <circle className="to-top-bar" cx="24" cy="24" r="20" strokeDasharray={RING} strokeDashoffset={RING * (1 - progress)} />
          <path d="M24 31V17M17 23l7-7 7 7" />
        </svg>
      </button>
      <a className={`cta-bar${past && !atContact ? ' show' : ''}`} href="#contact" tabIndex={past && !atContact ? 0 : -1}>Let’s work together →</a>
    </>
  );
}
