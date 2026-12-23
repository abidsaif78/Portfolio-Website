import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useAdmin } from '../hooks/useAdmin';
import ProjectModal from './ProjectModal';
import Rich from './Rich';
import { PROJECT_GROUPS, projectGroups, visibleProjects } from '../data/siteModel';
import { previewFor } from '../data/previews';
import PdfDownloads from './PdfDownloads';
import WorkSlides from './WorkSlides';
import './Work.css';

const FIRST_COUNT = 12;
const GROUP_LABEL = { uiux: 'filterUiux', social: 'filterSocial', branding: 'filterBranding', concepts: 'filterConcepts' };

// "Bfare: Brand Guidelines" reads as "Bfare" in the list; the industry sits beside it.
const shortName = title => title.split(/[:：]/)[0].trim();
const small = project => previewFor(project, import.meta.env.BASE_URL);
// Each project lends its own colour to the row and preview while it is active.
const tint = project => ({ '--tint': project.accent || 'var(--accent)' });

const VISIBLE_ROWS = 6;
const ROW_PX = 106;         // keep in step with --row in Work.css
const SNAP_DELAY = 140;     // ms of wheel silence before the list settles onto a row
const DESKTOP = '(min-width: 901px)';

function useDesktop() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(DESKTOP).matches);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const update = () => setDesktop(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

function Row({ project, number, active, onActivate, onFocus, onOpen }) {
  return (
    <li className={active ? 'work-row active' : 'work-row'} style={tint(project)}>
      <button type="button" onPointerEnter={onActivate} onFocus={onFocus} onClick={() => onOpen(project)}>
        <span className="work-num" aria-hidden="true">{String(number).padStart(2, '0')}</span>
        {/* Small cover for touch screens, where there is nothing to hover. */}
        <img className="work-thumb" src={small(project).cover} alt="" loading="lazy" decoding="async" />
        <span className="work-name">{shortName(project.title)}</span>
        <small>{project.industry || project.category}</small>
      </button>
    </li>
  );
}

function Preview({ project, viewLabel, onOpen }) {
  const { cover, pages } = small(project);
  return (
    <aside className="work-preview" style={tint(project)}>
      <WorkSlides key={project.id} project={project} cover={cover} onOpen={onOpen} />
      {pages.length > 0 && (
        <button type="button" className="work-pages" onClick={() => onOpen(project)} tabIndex={-1} aria-hidden="true">
          {pages.map(src => <img key={src} src={src} alt="" decoding="async" />)}
        </button>
      )}
      <h3>{project.title}</h3>
      <p>{project.desc}</p>
      <button type="button" className="work-view" onClick={() => onOpen(project)}>{viewLabel}</button>
      <PdfDownloads project={project} />
    </aside>
  );
}

export default function WorkSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-5% 0px' });
  const content = useLocale();
  const english = useAdmin().content.projects;
  const t = content.text;
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [modalProject, setModalProject] = useState(null);

  const projects = visibleProjects(content.projects);
  // Groups come from the English wording, so they match in both languages.
  const groupsById = new Map(english.map(p => [p.id, projectGroups(p)]));
  const inGroup = (project, group) => groupsById.get(project.id)?.includes(group);
  const groups = PROJECT_GROUPS.filter(group => projects.some(p => inGroup(p, group)));

  const desktop = useDesktop();
  const [offset, setOffset] = useState(0); // rows scrolled off the top; fractional while moving
  const [settling, setSettling] = useState(true); // true = animate onto a whole row
  const windowRef = useRef(null);
  const barRef = useRef(null);
  const dragging = useRef(false);
  const snapTimer = useRef(0);

  const list = projects.filter(p => filter === 'all' || inGroup(p, filter));
  const canExpand = !desktop && list.length > FIRST_COUNT;
  // On desktop every project sits in the scrolling window; phones keep the "show all" list.
  const shown = desktop || expanded ? list : list.slice(0, FIRST_COUNT);
  const active = shown.find(p => p.id === activeId) || shown[0];
  const maxTop = Math.max(0, shown.length - VISIBLE_ROWS);
  const windowTop = Math.min(Math.max(offset, 0), maxTop);

  const snap = () => { setOffset(o => Math.round(Math.min(Math.max(o, 0), maxTop))); setSettling(true); };
  const scrollBy = rows => {
    setSettling(false);
    setOffset(o => Math.min(maxTop, Math.max(0, o + rows)));
    clearTimeout(snapTimer.current);
    snapTimer.current = setTimeout(snap, SNAP_DELAY);
  };

  // Wheel glides the list inside its frame; the page only scrolls once the list hits an end.
  const hasList = Boolean(active);
  useEffect(() => {
    const el = windowRef.current;
    if (!desktop || !el) return;
    const onWheel = e => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const dir = Math.sign(e.deltaY);
      if (!dir || (dir > 0 && windowTop >= maxTop - 0.001) || (dir < 0 && windowTop <= 0.001)) return;
      e.preventDefault();
      e.stopPropagation(); // keeps the page's Lenis smooth-scroll from also moving the page
      // deltaMode 1 = lines (mouse wheels in Firefox)
      scrollBy((e.deltaY * (e.deltaMode === 1 ? 32 : 1)) / ROW_PX);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop, hasList, maxTop, windowTop]);
  useEffect(() => () => clearTimeout(snapTimer.current), []);

  // Scrollbar: click the track or drag the thumb to move the list.
  const moveTo = clientY => {
    const rect = barRef.current.getBoundingClientRect();
    const ratio = (clientY - rect.top) / rect.height - VISIBLE_ROWS / shown.length / 2;
    setSettling(false);
    setOffset(Math.min(maxTop, Math.max(0, ratio * shown.length)));
  };
  const startDrag = e => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); moveTo(e.clientY); };
  const drag = e => { if (dragging.current) moveTo(e.clientY); };
  useEffect(() => {
    const stop = () => { if (dragging.current) { dragging.current = false; snap(); } };
    window.addEventListener('pointerup', stop);
    return () => window.removeEventListener('pointerup', stop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxTop]);

  // Keyboard focus on a row that is out of frame brings it into view.
  const reveal = (project, index) => {
    setActiveId(project.id);
    if (!desktop) return;
    setSettling(true);
    if (index < windowTop) setOffset(index);
    else if (index >= windowTop + VISIBLE_ROWS - 1) setOffset(index - VISIBLE_ROWS + 1);
  };

  // Fetch the small previews before the first hover, so the frame is never empty.
  const wanted = inView ? shown.flatMap(p => { const s = small(p); return [s.cover, ...s.pages]; }).join('\n') : '';
  useEffect(() => {
    if (!wanted || !window.matchMedia('(min-width: 901px)').matches) return;
    wanted.split('\n').forEach(src => { new Image().src = src; });
  }, [wanted]);

  return (
    <section id="work" ref={ref} className="work">
      <motion.header className="work-head" initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <p className="section-label">{t.workLabel}</p>
          <h2>
            <Rich text={t.workHeading} mark={{ WebkitTextStroke: '1.5px var(--text-light)', color: 'transparent' }} />
          </h2>
        </div>
        <p className="work-intro">{t.workIntro}</p>
      </motion.header>

      <div className="work-filters" role="group" aria-label={t.workAll}>
        {['all', ...groups].map(group => (
          <button key={group} type="button" aria-pressed={filter === group} onClick={() => { setFilter(group); setSettling(true); setOffset(0); setActiveId(null); }}>
            {group === 'all' ? t.filterAll : t[GROUP_LABEL[group]]}
          </button>
        ))}
      </div>

      {active && (
        <div className="work-index">
          <div className="work-window" ref={windowRef} data-more-above={windowTop > 0.01} data-more-below={windowTop < maxTop - 0.01}>
            <ol className={settling ? 'work-list settling' : 'work-list'} id="work-list"
              style={desktop ? { transform: `translateY(calc(var(--row) * -${windowTop}))` } : undefined}>
              {shown.map((project, i) => (
                <Row key={project.id} project={project} number={i + 1} active={project.id === active.id}
                  onActivate={() => setActiveId(project.id)} onFocus={() => reveal(project, i)} onOpen={setModalProject} />
              ))}
            </ol>
            {desktop && maxTop > 0 && (
              <div className="work-bar" ref={barRef} onPointerDown={startDrag} onPointerMove={drag} role="scrollbar" aria-orientation="vertical"
                aria-valuemin={0} aria-valuemax={maxTop} aria-valuenow={Math.round(windowTop)} aria-controls="work-list">
                <span className="work-thumb-bar" style={{ height: `${(VISIBLE_ROWS / shown.length) * 100}%`, top: `${(windowTop / shown.length) * 100}%` }} />
              </div>
            )}
          </div>
          <Preview project={active} viewLabel={t.viewProject} onOpen={setModalProject} />
        </div>
      )}

      {canExpand && (
        <button type="button" className="work-more" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
          {expanded ? t.showLess : `${t.showAll} (${projects.length})`}
        </button>
      )}

      {modalProject && <ProjectModal project={modalProject} onClose={() => setModalProject(null)} />}
    </section>
  );
}
