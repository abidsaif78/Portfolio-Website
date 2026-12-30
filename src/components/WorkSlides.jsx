import { useEffect, useState } from 'react';

const PLAY_MS = 1500;

/** The preview artwork: plays through the project while hovered, with arrows to step by hand. */
export default function WorkSlides({ project, cover, pages = [], screens, onOpen }) {
  // The first screen is usually the cover again, so the small cover stands in for it.
  const slides = screens ?? [cover, ...(project.screens || []).slice(1)];
  const [{ index, last }, setView] = useState({ index: 0, last: 0 });
  const [playing, setPlaying] = useState(false);
  const many = slides.length > 1;
  const wrap = i => (i + slides.length) % slides.length;
  const step = by => setView(v => ({ index: wrap(v.index + by), last: v.index }));
  const upcoming = slides[wrap(index + 1)];

  useEffect(() => {
    if (!playing || !many) return undefined;
    const timer = setInterval(() => setView(v => ({ index: (v.index + 1) % slides.length, last: v.index })), PLAY_MS);
    return () => clearInterval(timer);
  }, [playing, many, slides.length]);

  // Only once someone is browsing, so untouched projects cost nothing extra.
  useEffect(() => {
    if (playing || index > 0) new Image().src = upcoming;
  }, [playing, index, upcoming]);

  const play = event => {
    if (event.pointerType === 'mouse' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  };

  // Thumbnails: the cover first, then the small page previews, which stand in for slides 2, 3 and so on.
  const thumbs = [cover, ...pages].slice(0, slides.length);
  const jump = i => setView(v => ({ index: i, last: v.index }));

  return (
    <>
    <div className="work-art">
      <button type="button" className="work-stage" onClick={() => onOpen(project)} tabIndex={-1} aria-hidden="true"
        onPointerEnter={play} onPointerLeave={() => setPlaying(false)}>
        {/* The previous slide stays underneath while the next one fades in. */}
        {last !== index && <img key={`under-${last}`} className={last ? 'page' : undefined} src={slides[last]} alt="" />}
        <img key={index} className={index ? 'page' : undefined} src={slides[index]} alt="" decoding="async" />
      </button>
      {many && (
        <>
          <button type="button" className="work-arrow prev" aria-label="Previous slide" onClick={() => step(-1)}>←</button>
          <button type="button" className="work-arrow next" aria-label="Next slide" onClick={() => step(1)}>→</button>
          <span className="work-count" aria-live="off">{index + 1} / {slides.length}</span>
        </>
      )}
    </div>
    {thumbs.length > 1 && (
      <div className="work-pages" role="group" aria-label="Project screens">
        {thumbs.map((src, i) => (
          <button key={src} type="button" className={i === index ? 'on' : undefined} aria-label={`Screen ${i + 1}`} aria-pressed={i === index} onClick={() => jump(i)}>
            <img src={src} alt="" decoding="async" />
          </button>
        ))}
      </div>
    )}
    </>
  );
}
