const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);
const WIDE = typeof window === 'undefined' ? null : window.matchMedia('(min-width: 1024px)');

/** Keep the full-screen experience available as an opt-in on wide screens. */
export const DECK_ON = Boolean(WIDE?.matches)
  && params.has('deck')
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  && !params.has('preview') && !params.has('preview-tab') && !params.has('scroll');

// Crossing the breakpoint (resizing the window, rotating a tablet) swaps the layout, which needs a fresh start.
if (WIDE && params.has('deck') && !params.has('preview') && !params.has('preview-tab')) {
  WIDE.addEventListener('change', () => window.location.reload());
}

// Windows with animation effects switched off ask for reduced motion; ?motion=1 plays the slide anyway.
if (typeof document !== 'undefined' && params.has('motion')) document.documentElement.dataset.forceMotion = '1';
