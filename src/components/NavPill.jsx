import { useEffect, useMemo, useRef, useState } from 'react';
import { useAdmin } from '../hooks/useAdmin';
import { useLocale } from '../hooks/useLocale';
import { PROJECT_GROUPS, projectGroups, visibleProjects } from '../data/siteModel';
import { previewFor } from '../data/previews';
import { playClickSound } from '../utils/audio';

const GROUP_LABEL = { uiux: 'filterUiux', social: 'filterSocial', branding: 'filterBranding', concepts: 'filterConcepts' };

// The desktop link pill: a gold highlight slides to the hovered link and rests on the section in view.
// Hovering or focusing "Work" opens a small menu of project categories that filters the portfolio.
export default function NavPill({ links, active, linkedin }) {
  const { content: english } = useAdmin();
  const content = useLocale();
  const t = content.text;
  const pill = useRef(null);
  const lens = useRef(null);
  const closeTimer = useRef(0);
  const hovering = useRef(false);
  const [mega, setMega] = useState(false);

  const groups = useMemo(() => {
    const byId = new Map(english.projects.map((p) => [p.id, projectGroups(p)]));
    const shown = visibleProjects(content.projects);
    return PROJECT_GROUPS.map((group) => {
      const items = shown.filter((p) => byId.get(p.id)?.includes(group));
      return { group, count: items.length, cover: items[0] ? previewFor(items[0], import.meta.env.BASE_URL).cover : '' };
    }).filter((g) => g.count > 0);
  }, [english, content]);

  const moveLens = (target) => {
    const el = lens.current; const box = pill.current;
    if (!el || !box) return;
    if (!target) { el.style.opacity = '0'; return; }
    const a = target.getBoundingClientRect(); const b = box.getBoundingClientRect();
    el.style.width = `${a.width}px`;
    el.style.transform = `translateX(${a.left - b.left}px)`;
    el.style.opacity = '1';
  };
  const restLens = () => { hovering.current = false; moveLens(active ? pill.current?.querySelector(`a[href="#${active}"]`) : null); };

  // Re-seat the highlight after every render (language, active section) unless a link is being hovered.
  useEffect(() => {
    const seat = () => { if (!hovering.current) restLens(); };
    seat();
    window.addEventListener('resize', seat);
    return () => window.removeEventListener('resize', seat);
  });
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const openMega = () => { clearTimeout(closeTimer.current); setMega(true); };
  const closeMega = () => { clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setMega(false), 160); };

  const pick = (group) => {
    setMega(false);
    window.dispatchEvent(new CustomEvent('work-filter', { detail: group }));
    document.getElementById('work')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    playClickSound();
  };

  return (
    <div className="nav-pill-wrap" onMouseLeave={closeMega} onKeyDown={(e) => { if (e.key === 'Escape') setMega(false); }}>
      <div className="nav-pill" ref={pill} onMouseLeave={restLens}
        onMouseMove={(e) => pill.current?.style.setProperty('--mx', `${e.clientX - pill.current.getBoundingClientRect().left}px`)}>
        <span className="nav-lens" ref={lens} aria-hidden="true" />
        {links.map(({ label, href, download }) => {
          const isWork = href === '#work';
          return (
            <a key={label} href={href} download={download} data-active={href === `#${active}` ? 'true' : undefined}
              aria-haspopup={isWork && groups.length ? 'true' : undefined} aria-expanded={isWork && groups.length ? mega : undefined}
              onMouseEnter={(e) => { hovering.current = true; moveLens(e.currentTarget); if (isWork) openMega(); else closeMega(); }}
              onFocus={(e) => { hovering.current = true; moveLens(e.currentTarget); if (isWork) openMega(); }}
              onBlur={restLens}>
              {label}
            </a>
          );
        })}
        {linkedin && (
          <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="nav-pill-icon"
            onMouseEnter={(e) => { hovering.current = true; moveLens(e.currentTarget); closeMega(); }}
            onFocus={(e) => { hovering.current = true; moveLens(e.currentTarget); }} onBlur={restLens}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
              <rect x="3" y="3" width="18" height="18" rx="3.5" /><path d="M8 11v5" /><path d="M8 7.9h.01" /><path d="M12 16v-5" /><path d="M12 13.2a2.2 2.2 0 0 1 4.4 0V16" />
            </svg>
          </a>
        )}
      </div>
      {mega && groups.length > 0 && (
        <div className="nav-mega" role="menu" onMouseEnter={openMega} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) closeMega(); }}>
          <button type="button" role="menuitem" className="nav-mega-all" onClick={() => pick('all')}>{t.filterAll} →</button>
          {groups.map(({ group, count, cover }) => (
            <button key={group} type="button" role="menuitem" onClick={() => pick(group)}>
              {cover && <img src={cover} alt="" width="64" height="48" loading="lazy" />}
              <span><strong>{t[GROUP_LABEL[group]]}</strong><small>{count}</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
