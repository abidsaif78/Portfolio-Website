import { useEffect } from 'react';

/** Stops the page behind a dialog from scrolling (wheel, touch and keys) while `locked` is true. */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return undefined;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    const stop = (e) => { if (!e.target.closest?.('[data-scroll-ok]')) e.preventDefault(); };
    window.addEventListener('wheel', stop, { passive: false, capture: true });
    window.addEventListener('touchmove', stop, { passive: false, capture: true });
    return () => {
      html.style.overflow = prev;
      window.removeEventListener('wheel', stop, { capture: true });
      window.removeEventListener('touchmove', stop, { capture: true });
    };
  }, [locked]);
}
