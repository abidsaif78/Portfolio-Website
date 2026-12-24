const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);

/** Full-screen pages are for desktop with a mouse; phones, touch, reduced motion and the admin preview keep a normal scroll. */
export const DECK_ON = typeof window !== 'undefined'
  && window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  && !params.has('preview') && !params.has('preview-tab') && !params.has('scroll')
  && window.location.hash !== '#admin';
