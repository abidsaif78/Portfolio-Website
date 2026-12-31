import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { useLocale } from '../hooks/useLocale';
import { useAdmin } from '../hooks/useAdmin';
import { useLanguage } from '../hooks/useLanguage';
import ProjectModal from './ProjectModal';
import Rich from './Rich';
import { KIND_LABEL, PROJECT_GROUPS, projectGroups, projectKind, visibleProjects } from '../data/siteModel';
import { previewFor } from '../data/previews';
import { projectGallery } from '../data/projectGallery';
import { projectLink, linkedProjectId } from '../data/projectLink';
import PdfDownloads from './PdfDownloads';
import depthMaps from '../data/depthMaps.json';
import { variant } from '../utils/img';
const HeroDepth = lazy(() => import('./HeroDepth'));
import WorkSlides from './WorkSlides';
import './Work.css';

const FIRST_COUNT = 12;
const GROUP_LABEL = { uiux: 'filterUiux', social: 'filterSocial', branding: 'filterBranding', concepts: 'filterConcepts' };

// "Bfare: Brand Guidelines" reads as "Bfare" in the list; the industry sits beside it.
const shortName = title => title.split(/[:：]/)[0].trim();
const small = project => previewFor(project, import.meta.env.BASE_URL);

function libraryPreview(project, filter) {
  if (filter !== 'uiux') return small(project);
  const gallery = projectGallery(project);
  const screens = gallery.uiux?.map(index => gallery.screens[index]);
  return screens?.length ? { cover: screens[0], pages: screens.slice(1), screens } : small(project);
}
// Each project lends its own colour to the row and preview while it is active.
const tint = project => ({ '--tint': project.accent || 'var(--accent)' });

const VISIBLE_ROWS = 6;
const ROW_PX = 106;         // keep in step with --row in Work.css
const SNAP_DELAY = 140;     // ms of wheel silence before the list settles onto a row
const DESKTOP = '(min-width: 901px)';

const COPY = {
  en: { search: 'Search projects, industries, tags…', clear: 'Clear search', list: 'List view', grid: 'Grid view', sort: 'Sort', featured: 'Featured first', az: 'A to Z',
    surprise: 'Surprise me', copy: 'Copy link', copied: 'Link copied ✓', related: 'More like this', study: 'Case study', screens: n => `${n} screens`, showing: (a, b) => `Showing ${a} of ${b} projects`, none: 'No projects match that search.', reset: 'Clear filters', prev: 'Previous project', next: 'Next project', hint: '↑ ↓ to browse · Enter to open' },
  ar: { search: 'ابحث في المشاريع والمجالات والوسوم…', clear: 'مسح البحث', list: 'عرض قائمة', grid: 'عرض شبكة', sort: 'الترتيب', featured: 'المميز أولاً', az: 'أبجدي',
    surprise: 'فاجئني', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط ✓', related: 'مشاريع مشابهة', study: 'دراسة حالة', screens: n => `${n} شاشات`, showing: (a, b) => `عرض ${a} من ${b} مشروعاً`, none: 'لا توجد مشاريع مطابقة لبحثك.', reset: 'مسح التصفية', prev: 'المشروع السابق', next: 'المشروع التالي', hint: '↑ ↓ للتصفح · Enter للفتح' },
};
const haystack = project => [project.title, project.industry, project.category, project.company, project.year, ...(project.tags || [])].join(' ').toLowerCase();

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

function Row({ project, cover, number, active, onActivate, onFocus, onOpen }) {
  const { lang } = useLanguage();
  return (
    <li className={active ? 'work-row active' : 'work-row'} style={tint(project)}>
      <button type="button" onPointerEnter={onActivate} onFocus={onFocus} onClick={() => onOpen(project)}>
        <span className="work-num" aria-hidden="true">{String(number).padStart(2, '0')}</span>
        {/* Small cover for touch screens, where there is nothing to hover. */}
        <img className="work-thumb" src={cover} alt="" loading="lazy" decoding="async" />
        <span className="work-name">{shortName(project.title)}</span>
        <small>{project.industry || project.category}</small>
        {(KIND_LABEL[lang] || KIND_LABEL.en)[projectKind(project)] && <em className={`work-kind work-kind-${projectKind(project)}`}>{(KIND_LABEL[lang] || KIND_LABEL.en)[projectKind(project)]}</em>}
      </button>
    </li>
  );
}

const hasStudy = project => ['problem', 'solution', 'process', 'result', 'metrics', 'evidence'].some(k => project[k]?.trim());

function ShareButton({ project, labels }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(projectLink(project)); } catch { window.prompt(labels.copy, projectLink(project)); return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return <button type="button" className="work-share" onClick={copy} aria-live="polite">{copied ? labels.copied : `🔗 ${labels.copy}`}</button>;
}

function Preview({ project, preview, viewLabel, onOpen, position, total, onStep, labels, related, onPick }) {
  const { cover, pages, screens } = preview;
  const facts = [project.company?.split('·')[0].trim(), project.year, project.industry].filter(Boolean);
  const screenCount = project.screens?.length || 0;
  return (
    <aside className="work-preview" style={tint(project)}>
      <WorkSlides key={project.id} project={project} cover={cover} pages={pages} screens={screens} onOpen={onOpen} />
      <div className="work-step">
        <button type="button" onClick={() => onStep(-1)} aria-label={labels.prev}>←</button>
        <span aria-hidden="true"><b>{String(position).padStart(2, '0')}</b> / {String(total).padStart(2, '0')}</span>
        <button type="button" onClick={() => onStep(1)} aria-label={labels.next}>→</button>
      </div>
      <h3>{project.title}</h3>
      {(facts.length > 0 || screenCount > 1 || hasStudy(project)) && (
        <ul className="work-facts">
          {facts.map(fact => <li key={fact}>{fact}</li>)}
          {screenCount > 1 && <li>{labels.screens(screenCount)}</li>}
          {hasStudy(project) && <li className="study">✦ {labels.study}</li>}
        </ul>
      )}
      {(project.tags || []).length > 0 && <ul className="work-tags">{project.tags.slice(0, 4).map(tag => <li key={tag}>{tag}</li>)}</ul>}
      <p>{project.desc}</p>
      <div className="work-actions">
        <button type="button" className="work-view" onClick={() => onOpen(project)}>{viewLabel}</button>
        <ShareButton key={project.id} project={project} labels={labels} />
      </div>
      <PdfDownloads project={project} />
      {related.length > 0 && (
        <div className="work-related">
          <p>{labels.related}</p>
          <ul>
            {related.map(item => (
              <li key={item.id} style={tint(item)}>
                <button type="button" onClick={() => onPick(item)}>
                  {shortName(item.title)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

// A grid thumbnail with a depth map tilts in 3D under the pointer (maps come from scripts/make_depth.py).
const depthFor = (src) => {
  const stem = (src || '').split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/-s$/, '');
  return depthMaps.includes(stem) ? `${import.meta.env.BASE_URL}depth/${stem}.png` : '';
};

function GridCard({ project, cover, onOpen, kind }) {
  const hostRef = useRef(null);
  const depthSrc = depthFor(cover);
  const stem = cover.split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/-s$/, '');
  // Small preview copies live in /previews; the full-size texture comes from the uploads folder.
  const texture = cover.includes('/previews/') ? `${import.meta.env.BASE_URL}uploads/w1600/${stem}.webp` : variant(cover, 1600);
  return (
    <li style={tint(project)}>
      <button type="button" ref={hostRef} onClick={() => onOpen(project)}>
        {depthSrc ? (
          <div className="depth-thumb">
            <img src={cover} alt="" loading="lazy" decoding="async" />
            <Suspense fallback={null}><HeroDepth className="depth-canvas" src={texture} depthSrc={depthSrc} posX={50} posY={50} hostRef={hostRef} /></Suspense>
          </div>
        ) : <img src={cover} alt="" loading="lazy" decoding="async" />}
        <span><strong>{project.title}</strong><small>{kind}</small></span>
      </button>
    </li>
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
  const gridRef = useRef(null);
  const [cols, setCols] = useState(1);
  const [leadExtra, setLeadExtra] = useState(0); // extra cells taken by the big first card
  const [activeId, setActiveId] = useState(null);
  const [modalProject, setModalProject] = useState(null);
  const [linkedId, setLinkedId] = useState(linkedProjectId);
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [sort, setSort] = useState('featured');
  const [rank, setRank] = useState(null); // { ids, role } after a job-description match

  const projects = visibleProjects(content.projects);
  const caseStudies = projects.filter(project => project.caseLeadScreen);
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

  useEffect(() => {
    const onRank = e => { setRank(e.detail); setSort('role'); setSettling(true); setOffset(0); setActiveId(null); };
    window.addEventListener('work-rank', onRank);
    return () => window.removeEventListener('work-rank', onRank);
  }, []);

  // The nav's Work menu picks a category from outside this component.
  useEffect(() => {
    const onPick = e => { setFilter(e.detail); setSettling(true); setOffset(0); setActiveId(null); };
    window.addEventListener('work-filter', onPick);
    return () => window.removeEventListener('work-filter', onPick);
  }, []);

  // Count the grid's columns so the first batch always ends on a full row.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    const measure = () => {
      setCols(Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length));
      const first = grid.firstElementChild;
      const next = first && first.nextElementSibling;
      const big = first && next && first.offsetWidth > next.offsetWidth * 1.5;
      setLeadExtra(big ? 3 : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    return () => ro.disconnect();
  }, [view, filter, query]);

  const needle = query.trim().toLowerCase();
  const matched = projects.filter(p => (filter === 'all' || inGroup(p, filter)) && (!needle || needle.split(/\s+/).every(w => haystack(p).includes(w))));
  const rankOf = id => { const i = rank ? rank.ids.indexOf(id) : -1; return i < 0 ? 999 : i; };
  const list = sort === 'role' && rank ? [...matched].sort((a, b) => rankOf(a.id) - rankOf(b.id)) : sort === 'az' ? [...matched].sort((a, b) => shortName(a.title).localeCompare(shortName(b.title))) : matched;
  const countIn = group => projects.filter(p => group === 'all' || inGroup(p, group)).length;
  const restart = () => { setSettling(true); setOffset(0); setActiveId(null); };
  // The grid (any screen) and the phone list start with the best 12; a button opens the rest. The desktop list keeps its scrolling window.
  // The grid shows whole rows only: the smallest count of at least 12 that fills them (the big first card takes 4 cells).
  const firstCount = view === 'grid' ? Math.ceil((FIRST_COUNT + leadExtra) / cols) * cols - leadExtra : FIRST_COUNT;
  const canExpand = list.length > firstCount && (view === 'grid' || !desktop);
  const shown = !canExpand || expanded ? list : list.slice(0, firstCount);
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

  const step = dir => {
    const at = shown.findIndex(p => p.id === active?.id);
    const next = (at + dir + shown.length) % shown.length;
    reveal(shown[next], next);
  };
  // "More like this": other shown projects that share a category with the active one.
  const related = active
    ? shown.filter(p => p.id !== active.id && (groupsById.get(p.id) || []).some(g => (groupsById.get(active.id) || []).includes(g))).slice(0, 3)
    : [];
  const openProject = modalProject || (linkedId ? projects.find(p => p.id === linkedId) : null);
  // Walk to the previous / next project without closing the viewer.
  const stepProject = dir => {
    const at = shown.findIndex(p => p.id === openProject.id);
    if (at < 0 || shown.length < 2) return;
    setModalProject(shown[(at + dir + shown.length) % shown.length]);
    setLinkedId(null);
    if (window.location.hash.includes('project=')) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };
  // The address bar follows the open case study so the link can be copied straight from it.
  const openId = openProject?.id;
  useEffect(() => {
    if (!openId || window.location.hash.includes('project=')) return;
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#project=${openId}`);
  }, [openId]);
  const closeProject = () => {
    setModalProject(null);
    setLinkedId(null);
    if (window.location.hash.includes('project=')) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };
  // A shared link (#project=02) scrolls to the work and opens that project once.
  const arrivedByLink = useRef(Boolean(linkedId));
  useEffect(() => {
    if (arrivedByLink.current) ref.current?.scrollIntoView();
    // A link pasted into a tab that is already open.
    const onHash = () => {
      const id = new URLSearchParams(window.location.hash.slice(1)).get('project');
      setModalProject(null);
      setLinkedId(id);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const surprise = () => { if (shown.length) setModalProject(shown[Math.floor(Math.random() * shown.length)]); };
  // Arrow keys walk the list rows; Enter and Space keep opening the focused project.
  const onListKey = e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const rows = [...e.currentTarget.querySelectorAll('button')];
    const next = rows[rows.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)];
    if (next) { e.preventDefault(); next.focus(); }
  };

  // Fetch the small previews before the first hover, so the frame is never empty.
  const activePreview = active && libraryPreview(active, filter);
  const wanted = inView && activePreview && view === 'list' ? [activePreview.cover, ...activePreview.pages].join('\n') : '';
  useEffect(() => {
    if (!wanted || !window.matchMedia('(min-width: 901px)').matches) return;
    wanted.split('\n').forEach(src => { new Image().src = src; });
  }, [wanted]);

  return (
    <section id="work" ref={ref} className="work" tabIndex={-1} aria-labelledby="selected-work-heading">
      <motion.header className="work-head" initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <p className="section-label">{t.workLabel}</p>
          <h2 id="selected-work-heading">
            <Rich text={t.workHeading} mark={{ color: 'var(--accent)' }} />
          </h2>
        </div>
        <p className="work-intro">{t.workIntro}</p>
      </motion.header>

      {caseStudies.length > 0 && (
        <ul className="work-cases">
          {caseStudies.map(project => (
            <li key={project.id}>
              <a href={`#project=${project.id}`}>
                <img src={['04', '16'].includes(project.id) ? small(project).cover : (project.screens[project.caseLeadScreen - 1] || project.image)} alt="" loading="lazy" decoding="async" />
                <div className="work-case-copy">
                  <p className="section-label">{lang === 'ar' ? 'عمل لعميل · أُطلق' : 'Shipped client work'}</p>
                  <h3>{project.title}</h3>
                  <p>{project.desc}</p>
                  <strong>{c.study} <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span></strong>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}

      <h3 className="work-library-title" id="project-library" tabIndex={-1}>{lang === 'ar' ? 'مكتبة المشاريع' : 'Project library'}</h3>
      <div className="work-filters" role="group" aria-label={t.workAll}>
        {['all', ...groups].map(group => (
          <button key={group} type="button" aria-pressed={filter === group} onClick={() => { setFilter(group); restart(); }}>
            {group === 'all' ? t.filterAll : t[GROUP_LABEL[group]]}<sup>{countIn(group)}</sup>
          </button>
        ))}
      </div>

      <div className="work-tools">
        <label className="work-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input type="search" value={query} placeholder={c.search} aria-label={c.search}
            onChange={e => { setQuery(e.target.value.slice(0, 60)); restart(); }} />
          {query && <button type="button" onClick={() => { setQuery(''); restart(); }} aria-label={c.clear}>×</button>}
        </label>
        <select value={sort} onChange={e => { setSort(e.target.value); restart(); }} aria-label={c.sort}>
          {rank && <option value="role">{`Best for: ${rank.role.slice(0, 28)}`}</option>}
          <option value="featured">{c.featured}</option>
          <option value="az">{c.az}</option>
        </select>
        <button type="button" className="work-surprise" onClick={surprise}>🎲 {c.surprise}</button>
        <div className="work-views" role="group">
          <button type="button" aria-pressed={view === 'list'} aria-label={c.list} onClick={() => setView('list')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <button type="button" aria-pressed={view === 'grid'} aria-label={c.grid} onClick={() => setView('grid')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>
          </button>
        </div>
      </div>
      {rank && sort === 'role' && (
        <p className="work-meta" role="status"><strong>Ordered for “{rank.role}”.</strong> <button type="button" onClick={() => { setSort('featured'); setRank(null); restart(); }} style={{ background: 'none', border: 0, color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline', font: 'inherit' }}>Reset order</button></p>
      )}
      <p className="work-meta" aria-live="polite">{c.showing(list.length, projects.length)}{view === 'list' && desktop && list.length > 1 && <span> · {c.hint}</span>}</p>

      {!active && (
        <div className="work-empty">
          <p>{c.none}</p>
          <button type="button" onClick={() => { setQuery(''); setFilter('all'); restart(); }}>{c.reset}</button>
        </div>
      )}

      {active && view === 'grid' && (
        <ul className="work-grid" ref={gridRef}>
          {shown.map(project => (
            <GridCard key={project.id} project={project} cover={libraryPreview(project, filter).cover} onOpen={setModalProject}
              kind={[project.industry || project.category, (KIND_LABEL[lang] || KIND_LABEL.en)[projectKind(project)]].filter(Boolean).join(' · ')} />
          ))}
        </ul>
      )}

      {active && view === 'list' && (
        <div className="work-index">
          <div className="work-window" ref={windowRef} data-more-above={windowTop > 0.01} data-more-below={windowTop < maxTop - 0.01}>
            <ol className={settling ? 'work-list settling' : 'work-list'} id="work-list" onKeyDown={onListKey}
              style={desktop ? { transform: `translateY(calc(var(--row) * -${windowTop}))` } : undefined}>
              {shown.map((project, i) => (
                <Row key={project.id} project={project} cover={libraryPreview(project, filter).cover} number={i + 1} active={project.id === active.id}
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
          <Preview key={filter} project={active} preview={activePreview} viewLabel={t.viewProject} onOpen={setModalProject}
            position={shown.findIndex(p => p.id === active.id) + 1} total={shown.length} onStep={step} labels={c}
            related={related} onPick={item => reveal(item, shown.findIndex(p => p.id === item.id))} />
        </div>
      )}

      {canExpand && (
        <button type="button" className="work-more" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
          {expanded ? t.showLess : `${lang === 'ar' ? 'عرض المزيد من المشاريع' : 'View more projects'} (${list.length - firstCount})`}
        </button>
      )}

      {openProject && <ProjectModal key={openProject.id} project={openProject} initialGallery={filter === 'branding' ? 'brand' : 'uiux'} number={Math.max(1, list.findIndex(p => p.id === openProject.id) + 1)} onClose={closeProject} onStepProject={stepProject} />}
    </section>
  );
}
