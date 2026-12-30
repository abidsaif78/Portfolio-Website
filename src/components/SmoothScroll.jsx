import { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import { DECK_ON } from '../hooks/deck';

export default function SmoothScroll({ children }) {
  useEffect(() => {
    if (DECK_ON) return undefined;
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    /* expose globally so Navigation can call lenis.scrollTo() */
    window.__lenis = lenis;

    // The browser can process the initial fragment before React renders Work.
    // Work loads lazily and the page above it changes height, so keep aligning until it settles
    // or the visitor scrolls on their own.
    let stopAlign = () => {};
    if (window.location.hash === '#work') {
      const started = Date.now();
      const align = () => {
        const work = document.getElementById('work');
        if (work) lenis.scrollTo(work, { immediate: true, offset: -70 });
      };
      const timer = window.setInterval(() => {
        if (Date.now() - started > 4000) stopAlign();
        else align();
      }, 150);
      stopAlign = () => {
        window.clearInterval(timer);
        window.removeEventListener('wheel', stopAlign);
        window.removeEventListener('touchstart', stopAlign);
        window.removeEventListener('keydown', stopAlign);
      };
      window.addEventListener('wheel', stopAlign, { passive: true });
      window.addEventListener('touchstart', stopAlign, { passive: true });
      window.addEventListener('keydown', stopAlign);
      align();
    }

    /* intercept ALL hash anchor clicks site-wide */
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.6 });
        return;
      }
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.6, offset: -70 });
      }
    };
    document.addEventListener('click', handleAnchorClick);

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      stopAlign();
      document.removeEventListener('click', handleAnchorClick);
      window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
