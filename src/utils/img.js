// Light copies of project images live in uploads/w1600 and uploads/w480 (see scripts/make_variants.py).
// Anything without a copy (a fresh admin upload, an external link) keeps its original address.
const UPLOAD = /^(.*\/uploads\/)([^/?#]+)\.[a-z0-9]+$/i;

export const variant = (src, width) => {
  const m = UPLOAD.exec(src || '');
  return m ? `${m[1]}w${width}/${m[2]}.webp` : src;
};

/** onError handler: if a light copy is missing, show the original instead (once). */
export const fallbackTo = (original) => (e) => {
  const img = e.currentTarget;
  if (img.getAttribute('src') !== original) img.src = original;
};

export const preload = (src) => { if (src) { const i = new Image(); i.decoding = 'async'; i.src = src; } };
