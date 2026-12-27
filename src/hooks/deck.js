const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);
const WIDE = typeof window === 'undefined' ? null : window.matchMedia('(min-width: 1024px)');

/** Full-screen pages are for wide screens. Phones, tablets, the admin preview and ?scroll=1 keep a normal scroll. */
export const DECK_ON = Boolean(WIDE?.matches)
  && !params.has('preview') && !params.has('preview-tab') && !params.has('scroll');

// Crossing the breakpoint (resizing the window, rotating a tablet) swaps the layout, which needs a fresh start.
if (WIDE && !params.has('preview') && !params.has('preview-tab')) {
  WIDE.addEventListener('change', () => window.location.reload());
}

// Windows with animation effects switched off ask for reduced motion; ?motion=1 plays the slide anyway.
if (typeof document !== 'undefined' && params.has('motion')) document.documentElement.dataset.forceMotion = '1';
