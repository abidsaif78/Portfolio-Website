import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAdmin } from '../hooks/useAdmin';
import { search, openRef } from '../utils/semantic';

const SECTIONS = [['work', 'Work'], ['experience', 'Experience'], ['about', 'About'], ['services', 'Services'], ['testimonials', 'Testimonials'], ['contact', 'Contact']];
const dohaTime = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Qatar' }).format(new Date());

// Ctrl/Cmd+K (or "/") opens a quick launcher: jump to a section, open a project, switch theme,
// get the resume or email. It drives the page through the same links and buttons visitors already use.
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(dohaTime);
  const [projects, setProjects] = useState([]);
  const [related, setRelated] = useState({ q: '', list: [] });
  const { content } = useAdmin();
  const inputRef = useRef(null);
  const returnTo = useRef(null);

  const close = useCallback(() => { setOpen(false); returnTo.current?.focus?.(); }, []);
  const show = useCallback(() => {
    returnTo.current = document.activeElement;
    setQuery(''); setIndex(0); setTime(dohaTime());
    setProjects([...document.querySelectorAll('.work-row')].map((row) => ({ name: row.querySelector('.work-name')?.textContent || '', el: row.querySelector('button') })).filter((p) => p.name));
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (open) close(); else show(); }
      else if (e.key === '/' && !typing && !open) { e.preventDefault(); show(); }
      else if (e.key === 'Escape' && open) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close, show]);

  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    const clock = setInterval(() => setTime(dohaTime()), 15000);
    return () => { clearTimeout(t); clearInterval(clock); };
  }, [open]);

  const base = useMemo(() => {
    const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    const click = (sel) => () => document.querySelector(sel)?.click();
    const email = document.querySelector('a[href^="mailto:"]')?.getAttribute('href')?.replace('mailto:', '');
    const list = [
      ...SECTIONS.filter(([id]) => document.getElementById(id)).map(([id, label]) => ({ group: 'Go to', label, run: go(id) })),
      ...projects.map((p) => ({ group: 'Projects', label: p.name, run: () => { document.getElementById('work')?.scrollIntoView(); setTimeout(() => p.el?.click(), 350); } })),
      { group: 'Actions', label: 'Work with me page (for hiring managers)', run: () => window.dispatchEvent(new Event('open-hire')) },
      { group: 'Actions', label: 'Printable CV (save as PDF)', run: () => window.dispatchEvent(new Event('open-cv')) },
      { group: 'Actions', label: '30-second view', run: () => window.dispatchEvent(new Event('open-skim')) },
      { group: 'Actions', label: 'Match a job description', run: () => window.dispatchEvent(new Event('open-jobfit')) },
      { group: 'Actions', label: 'Switch light / dark theme', run: click('button[aria-label^="Switch to"]') },
      { group: 'Actions', label: 'Download resume (PDF)', run: click('a[href$="Abid_Saif_CV.pdf"]') },
      ...(email ? [
        { group: 'Actions', label: `Email ${email}`, run: click('a[href^="mailto:"]') },
        { group: 'Actions', label: 'Copy email address', run: () => navigator.clipboard?.writeText(email) },
      ] : []),
    ];
    const q = query.trim().toLowerCase();
    return q ? list.filter((i) => i.label.toLowerCase().includes(q)) : list;
  }, [projects, query]);

  // Few literal hits for a plain-English phrase: look for related work by meaning (runs in the browser).
  const q = query.trim();
  const wantsRelated = open && q.length >= 3 && /[a-z]/i.test(q) && base.length < 2;
  useEffect(() => {
    if (!wantsRelated) return undefined;
    let live = true;
    const t = setTimeout(() => {
      search(q, content, { limit: 4 }).then((hits) => { if (live) setRelated({ q, list: hits.filter((h) => h.score >= 0.3) }); }).catch(() => {});
    }, 450);
    return () => { live = false; clearTimeout(t); };
  }, [wantsRelated, q, content]);
  const items = useMemo(() => {
    const extra = wantsRelated && related.q === q
      ? related.list.map((h) => ({ group: 'Related by meaning', label: `${h.ref.title}: ${h.quote.length > 72 ? `${h.quote.slice(0, 72)}…` : h.quote}`, run: () => openRef(h.ref) }))
      : [];
    return [...base, ...extra];
  }, [base, related, wantsRelated, q]);

  useEffect(() => { document.querySelector('.cmdk-item.on')?.scrollIntoView({ block: 'nearest' }); }, [index, open]);

  if (!open) return null;
  const run = (item) => { if (!item) return; setOpen(false); setTimeout(item.run, 60); };
  const onInputKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(items[index]); }
  };
  let lastGroup = '';

  return (
    <div className="cmdk-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="cmdk" role="dialog" aria-modal="true" aria-label="Quick navigation">
        <div className="cmdk-head">
          <input ref={inputRef} value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} onKeyDown={onInputKey}
            placeholder="Search sections, projects, actions…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-activedescendant={items[index] ? `cmdk-${index}` : undefined} />
          <span className="cmdk-time" title="Local time in Doha">Doha · {time}</span>
        </div>
        <ul id="cmdk-list" role="listbox">
          {items.length === 0 && <li className="cmdk-empty">Nothing found for “{query}”</li>}
          {items.map((item, i) => {
            const header = item.group !== lastGroup ? <li key={`g-${item.group}`} className="cmdk-group" role="presentation">{item.group}</li> : null;
            lastGroup = item.group;
            return [header, (
              <li key={`${item.group}-${item.label}`} id={`cmdk-${i}`} role="option" aria-selected={i === index} className={`cmdk-item${i === index ? ' on' : ''}`}
                onMouseMove={() => setIndex(i)} onClick={() => run(item)}>{item.label}</li>
            )];
          })}
        </ul>
        <div className="cmdk-foot"><span>↑↓ navigate</span><span>↵ select</span><span>esc close</span></div>
      </div>
    </div>
  );
}
