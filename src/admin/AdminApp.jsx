import { Fragment, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ChartColumn, Briefcase, ExternalLink, Activity, Command, House, Languages, Eye, FolderOpen, Replace, Image, Layers, LogOut, Mail, MessageSquare, Palette, Redo2, Rocket, Search, Settings, Type, Undo2, User, Wrench } from 'lucide-react';
import { BASE, PUBLISHED_STATE, hydrate, publishedPrint } from '../data/siteState';
import { mapStrings, validateState } from '../data/siteModel';
import { clearDraft, loadDraft, saveDraft } from './storage';
import { historyReducer, initHistory } from './history';
import { DesignEditor, FormEditor, ListEditor } from './Editors';
import Preview from './Preview';
import { BackupCard, HistoryCard, PublishDialog } from './Publish';
import MediaPage from './MediaPage';
import HeroPage from './HeroPage';
import SeoPage from './SeoPage';
import HomePage from './HomePage';
import ArabicPage from './ArabicPage';
import InlineEditor from './InlineEditor';
import { useQuickPublish } from './QuickPublish';
import { summarizeChanges } from './review';
import { locateImage, locateText } from './locate';
import ProjectsPage from './ProjectsPage';
import HealthPage from './HealthPage';
import VisitorsPage from './VisitorsPage';
import StyleBuilder from './StyleBuilder';
import { FindReplace, Palette as CommandPalette } from './Commands';
import StyleGallery from './StyleGallery';
import { signOut } from './auth';
import './admin.css';

const GROUPS = [
  ['', [['home', 'Home', House]]],
  ['Content', [['projects', 'Projects', Layers], ['experience', 'Experience', Briefcase], ['services', 'Services', Wrench], ['reviews', 'Reviews', MessageSquare]]],
  ['Page', [['hero', 'Hero', Image], ['profile', 'Profile', User], ['contact', 'Contact', Mail], ['text', 'Page text', Type], ['arabic', 'Arabic helper', Languages]]],
  ['Look', [['design', 'Design', Palette], ['media', 'Media', FolderOpen]]],
  ['Tools', [['seo', 'SEO', Search], ['health', 'Health', Activity], ['visitors', 'Visitors', ChartColumn], ['settings', 'History', Settings]]],
];
const PAGES = GROUPS.flatMap(([, pages]) => pages);
const IS_LOCAL = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(window.location.hostname);

// Which part of the site the preview scrolls to for each page.
const SECTION_OF = {
  profile: 'top', hero: 'top', projects: 'work', experience: 'experience', services: 'services', reviews: 'testimonials', contact: 'contact',
};

export default function AdminApp() {
  const [history, dispatch] = useReducer(historyReducer, PUBLISHED_STATE, initHistory);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState('');
  const [page, setPage] = useState('home');
  const [baseline, setBaseline] = useState(PUBLISHED_STATE);
  const [selection, setSelection] = useState(null);
  const [showPreview, setShowPreview] = useState(() => window.innerWidth > 1300);
  const [publishing, setPublishing] = useState(false);
  const [dialog, setDialog] = useState('');
  const [target, setTarget] = useState({ index: null, jump: 0 });
  const state = history.present;
  // Which published version the draft started from; null means unknown or out of date.
  const draftBase = useRef(publishedPrint());
  const [conflict, setConflict] = useState(false);

  const edit = useCallback((change, key) => dispatch({ type: 'edit', change, key, at: Date.now() }), []);

  useEffect(() => {
    document.title = 'Portfolio Admin';
    document.documentElement.dir = 'ltr';
    loadDraft()
      .then(stored => {
        // Drafts saved before this check carry no version.
        const entry = stored?.state ? stored : { state: stored, base: null };
        if (!stored || validateState(entry.state).length) return;
        const draft = hydrate(entry.state);
        const current = entry.base === publishedPrint();
        if (!current && !summarizeChanges(PUBLISHED_STATE, draft).length) return;
        draftBase.current = current ? entry.base : null;
        setConflict(!current);
        dispatch({ type: 'load', state: draft });
        setSaved('Draft restored');
      })
      .catch(() => setSaved('Draft storage is unavailable in this browser'))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready || !history.changed) return undefined;
    const t = setTimeout(() => {
      saveDraft({ state, base: draftBase.current }).then(() => setSaved('Draft saved')).catch(() => setSaved('Draft NOT saved: storage is full'));
    }, 400);
    return () => clearTimeout(t);
  }, [state, ready, history.changed]);

  const goTo = useCallback((key, index = null) => {
    setPage(key);
    setTarget(t => ({ index, jump: t.jump + 1 }));
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.code === 'KeyP') { e.preventDefault(); setShowPreview(v => !v); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const step = e.key === 'ArrowUp' ? -1 : 1;
          setPage(current => PAGES[(PAGES.findIndex(p => p[0] === current) + step + PAGES.length) % PAGES.length][0]);
        }
        return;
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'k') { e.preventDefault(); setDialog('palette'); return; }
      if (key === 'f' && e.shiftKey) { e.preventDefault(); setDialog('find'); return; }
      if (key === 'z') { e.preventDefault(); dispatch({ type: e.shiftKey ? 'redo' : 'undo' }); }
      else if (key === 'y') { e.preventDefault(); dispatch({ type: 'redo' }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const changes = useMemo(() => summarizeChanges(baseline, state), [baseline, state]);
  const published = useCallback(sent => {
    setBaseline(sent);
    setSaved('Published');
    draftBase.current = publishedPrint();
    saveDraft({ state: sent, base: draftBase.current }).catch(() => setSaved('Published, but the draft could not be saved'));
  }, []);
  const [publishNow, toast] = useQuickPublish(state, published);
  // From this computer one click publishes; elsewhere the dialog asks for a token.
  const startPublish = () => {
    if (conflict) setSaved('Choose which version to keep first');
    else if (IS_LOCAL) publishNow();
    else setPublishing(true);
  };
  const keepDraft = () => {
    draftBase.current = publishedPrint();
    setConflict(false);
    saveDraft({ state, base: draftBase.current }).catch(() => setSaved('Draft NOT saved: storage is full'));
  };
  const usePublished = async () => {
    await clearDraft();
    draftBase.current = publishedPrint();
    setConflict(false);
    dispatch({ type: 'load', state: PUBLISHED_STATE });
    setSaved('Showing the published version');
  };

  const onPick = useCallback(({ texts, src, lang }) => {
    for (const text of texts) {
      const paths = locateText(state, text, lang);
      if (paths.length) { setSelection({ kind: 'text', paths }); return; }
    }
    const images = src ? locateImage(state, src, lang) : [];
    if (images.length) setSelection({ kind: 'image', paths: images });
    else setSaved('That part cannot be edited from the page');
  }, [state]);

  const library = useMemo(() => {
    const found = new Set();
    mapStrings(state, s => { if (/^data:image|\.(jpe?g|png|webp)$/i.test(s)) found.add(s); return s; });
    return [...found];
  }, [state]);

  const discard = async () => {
    if (!window.confirm('Discard your draft and go back to the published site? This cannot be undone.')) return;
    await clearDraft();
    draftBase.current = publishedPrint();
    setConflict(false);
    dispatch({ type: 'load', state: PUBLISHED_STATE });
    setSaved('Draft discarded');
  };

  if (!ready) return <div className="adm loading">Loading…</div>;

  // Logging out returns to the public site, where the Login button is.
  const logout = () => { signOut(); window.location.hash = ''; };
  const props = { state, edit, library };
  const title = PAGES.find(p => p[0] === page)[1];

  return (
    <div className="adm">
      <nav aria-label="Admin sections">
        <strong>Studio</strong>
        {GROUPS.map(([group, pages]) => (
          <Fragment key={group || 'top'}>
            {group && <small>{group}</small>}
            {pages.map(([key, label, Icon]) => (
              <button key={key} className={page === key ? 'on' : ''} aria-label={label} aria-current={page === key ? 'page' : undefined} onClick={() => goTo(key)}>
                <Icon size={16} /><span>{label}</span>
              </button>
            ))}
          </Fragment>
        ))}
        <button aria-label="Log out" onClick={logout}><LogOut size={16} /><span>Log out</span></button>
        <a href={BASE} aria-label="View site"><ExternalLink size={16} /><span>View site</span></a>
      </nav>

      <div className="work">
        <header className="top">
          <h1>{title}</h1>
          <span className="hint" role="status">{saved}</span>
          <button className="icon" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!history.past.length} onClick={() => dispatch({ type: 'undo' })}><Undo2 size={16} /></button>
          <button className="icon" aria-label="Redo" title="Redo (Ctrl+Y)" disabled={!history.future.length} onClick={() => dispatch({ type: 'redo' })}><Redo2 size={16} /></button>
          <button className="icon" aria-label="Command palette" title="Command palette (Ctrl+K)" onClick={() => setDialog('palette')}><Command size={16} /></button>
          <button className="icon" aria-label="Find and replace" title="Find and replace (Ctrl+Shift+F)" onClick={() => setDialog('find')}><Replace size={16} /></button>
          <button className={`btn${showPreview ? ' on' : ''}`} aria-pressed={showPreview} onClick={() => setShowPreview(v => !v)}><Eye size={14} /> Preview</button>
          <button className="btn" onClick={logout}><LogOut size={14} /> Log out</button>
          <button className="btn primary" onClick={startPublish}><Rocket size={14} /> Publish{changes.length > 0 && <em className="count">{changes.length}</em>}</button>
        </header>

        {conflict && (
          <div className="conflict" role="alert">
            <span><b>The website changed since this draft was saved.</b> Publishing is paused so nothing gets undone.
              {changes.length > 0 && ` This draft differs in: ${changes.join('; ').slice(0, 220)}`}</span>
            <button className="btn primary" onClick={usePublished}>Use the website version</button>
            <button className="btn" onClick={() => window.confirm('Keep this draft? Publishing it will replace what is on the website now.') && keepDraft()}>Keep my draft</button>
          </div>
        )}
        <div className={`panes${showPreview ? ' with-preview' : ''}`}>
          <main>
            {page === 'home' && <HomePage state={state} changes={changes} goTo={goTo} onPublish={startPublish} />}
            {page === 'arabic' && <ArabicPage state={state} edit={edit} />}
            {['profile', 'contact', 'text'].includes(page) && <FormEditor key={page} name={page} {...props} />}
            {page === 'hero' && <HeroPage {...props} />}
            {page === 'projects' && <ProjectsPage key={target.jump} start={target.index} {...props} />}
            {['experience', 'services', 'reviews'].includes(page) && <ListEditor key={`${page}-${target.jump}`} name={page} start={target.index} {...props} />}
            {page === 'media' && <MediaPage {...props} />}
            {page === 'design' && (<>
              <StyleGallery {...props} />
              <StyleBuilder {...props} />
              <DesignEditor {...props} />
            </>)}
            {page === 'visitors' && <VisitorsPage />}
            {page === 'health' && <HealthPage state={state} goTo={goTo} />}
            {page === 'seo' && <SeoPage {...props} />}
            {page === 'settings' && (<>
              <HistoryCard edit={edit} />
              <BackupCard state={state} edit={edit} onDiscard={discard} />
            </>)}
          </main>
          {showPreview && (
            <div className="preview-wrap">
              <Preview state={state} section={SECTION_OF[page]} onPick={onPick} />
              {selection && <InlineEditor {...props} selection={selection} onClose={() => setSelection(null)} />}
            </div>
          )}
        </div>
      </div>

      {toast}
      {dialog === 'palette' && (
        <CommandPalette state={state} pages={PAGES} goTo={goTo} onClose={() => setDialog('')} actions={[
          { label: 'Undo', run: () => dispatch({ type: 'undo' }) }, { label: 'Redo', run: () => dispatch({ type: 'redo' }) },
          { label: 'Publish', run: startPublish }, { label: 'Show or hide preview', run: () => setShowPreview(v => !v) },
          { label: 'Find and replace', run: () => setDialog('find') },
        ]} />
      )}
      {dialog === 'find' && <FindReplace state={state} edit={edit} goTo={goTo} onClose={() => setDialog('')} />}
      {publishing && <PublishDialog state={state} onPublished={published} onClose={() => setPublishing(false)} />}
    </div>
  );
}
