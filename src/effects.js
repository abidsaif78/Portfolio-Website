// Pointer-driven 3D tilt + glare for any element marked .work-art.
// Delegated listeners: one pair for the whole page, no per-card setup.
const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const MAX_TILT = 7; // degrees

if (fine.matches) {
  let card = null;
  const reset = (el) => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--glare', '0'); };

  document.addEventListener('pointermove', (e) => {
    const next = e.target instanceof Element ? e.target.closest('.work-art') : null;
    if (card && card !== next) reset(card);
    card = next;
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--ry', `${((x - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${((0.5 - y) * 2 * MAX_TILT).toFixed(2)}deg`);
    card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    card.style.setProperty('--glare', '1');
  }, { passive: true });

  document.addEventListener('pointerleave', () => { if (card) reset(card); card = null; });
}
