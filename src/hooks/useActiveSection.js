import { useEffect, useState } from 'react';
import { DECK_ON } from './deck';

/** The id of the section crossing the middle of the viewport, or null while the hero is on screen. */
export function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join('|');

  useEffect(() => {
    if (DECK_ON) {
      const onDeck = (e) => setActive(e.detail.id === 'hero' ? null : e.detail.id);
      window.addEventListener('deck-change', onDeck);
      return () => window.removeEventListener('deck-change', onDeck);
    }
    const list = key ? key.split('|') : [];
    const io = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (hit) setActive(hit.target.id);
    }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01, 0.25] });
    list.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const onScroll = () => { if (window.scrollY < window.innerHeight * 0.4) setActive(null); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, [key]);

  return active;
}
