import { useEffect, useRef, useState } from 'react';

const DURATION = 1400;
const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts "8+" or "100+" up from 0 once it scrolls into view; text like "CalArts" is shown as is. */
export default function CountUp({ value }) {
  const match = /^(\d+)(.*)$/.exec(String(value).trim());
  const target = match ? Number(match[1]) : null;
  const [shown, setShown] = useState(target);
  const ref = useRef(null);

  useEffect(() => {
    if (target === null || prefersReduced()) return undefined;
    const node = ref.current;
    let frame = 0;
    const run = () => {
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / DURATION);
        setShown(Math.round(target * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      setShown(0);
      run();
    }, { threshold: 0.6 });
    io.observe(node);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [target]);

  if (target === null) return <span>{value}</span>;
  return <span ref={ref}>{shown}{match[2]}</span>;
}
