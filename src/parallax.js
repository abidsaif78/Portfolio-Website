// Gentle scroll depth. One scroll listener writes a single CSS variable (--p, -1 to 1) on each section as it
// crosses the screen; parallax.css turns it into small drifts (ambient glow, section titles, project covers).
// Off on touch screens, narrow windows and for visitors who ask for reduced motion.
import './parallax.css';

const wants = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)');
const root = document.documentElement;
const SECTIONS = '#work, #experience, #about, #services, #testimonials, #contact';
let frame = 0;

const update = () => {
  frame = 0;
  const vh = window.innerHeight;
  document.querySelectorAll(SECTIONS).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < -vh * 0.3 || r.top > vh * 1.3) return;
    const p = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
    el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
  });
};
const queue = () => { if (!frame) frame = requestAnimationFrame(update); };

const sync = () => {
  if (wants.matches) {
    root.dataset.parallax = 'on';
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    queue();
  } else {
    delete root.dataset.parallax;
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    document.querySelectorAll(SECTIONS).forEach((el) => el.style.removeProperty('--p'));
  }
};
wants.addEventListener('change', sync);
sync();
