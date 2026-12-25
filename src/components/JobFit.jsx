import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAdmin } from '../hooks/useAdmin';
import { matchJob, openRef } from '../utils/semantic';
import { useScrollLock } from '../hooks/useScrollLock';
import './JobFit.css';

export const OPEN_JOBFIT = 'open-jobfit';
const MAX_CHARS = 4000;
const STATE_MARK = { covered: '✓', partial: '~', gap: '✕' };
const STATE_NOTE = { covered: 'Shown on this site', partial: 'Partly shown', gap: 'Not shown on this site' };
const clip = (s, n) => (s.length > n ? `${s.slice(0, n).trim()}…` : s);
const roleName = (text) => clip(text.split('\n').map((l) => l.trim()).find(Boolean) || 'this role', 70);

// A recruiter pastes a job description; the page ranks the projects and roles that cover it, quotes the
// line that backs each point, says which requirements the site does not evidence, and can print a
// one-page summary. Everything runs in the browser, so nothing is uploaded.
export default function JobFit() {
  const { content } = useAdmin();
  const [open, setOpen] = useState(false);
  useScrollLock(open);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | working | done | error | short
  const [pct, setPct] = useState(0);
  const [data, setData] = useState({ results: [], coverage: [], role: '' });
  const areaRef = useRef(null);
  const returnTo = useRef(null);

  const close = useCallback(() => { setOpen(false); returnTo.current?.focus?.(); }, []);

  useEffect(() => {
    const show = () => { returnTo.current = document.activeElement; setOpen(true); };
    window.addEventListener(OPEN_JOBFIT, show);
    return () => window.removeEventListener(OPEN_JOBFIT, show);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => areaRef.current?.focus(), 40);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [open, close]);

  if (!open) return null;

  const run = async () => {
    if (text.trim().length < 40) { setPhase('short'); return; }
    setPhase('working'); setPct(0);
    try {
      const found = await matchJob(text, content, { onProgress: (p) => { if (p?.status === 'progress') setPct(Math.round(p.progress || 0)); } });
      setData({ ...found, role: roleName(text) });
      if (found.ranking?.length) window.dispatchEvent(new CustomEvent('work-rank', { detail: { ids: found.ranking, role: roleName(text) } }));
      setPhase(found.results.length ? 'done' : 'error');
    } catch { setPhase('error'); }
  };
  const go = (ref) => { setOpen(false); setTimeout(() => openRef(ref), 80); };
  const print = () => {
    const title = document.title;
    document.title = `Abid Saif - ${data.role}`;
    document.body.classList.add('jf-printing');
    const after = () => { document.body.classList.remove('jf-printing'); document.title = title; window.removeEventListener('afterprint', after); };
    window.addEventListener('afterprint', after);
    window.print();
  };

  const counts = data.coverage.reduce((a, c) => ({ ...a, [c.state]: (a[c.state] || 0) + 1 }), {});
  const gaps = data.coverage.filter((c) => c.state === 'gap');

  return (
    <div className="cmdk-backdrop jf-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="cmdk jf" data-scroll-ok role="dialog" aria-modal="true" aria-labelledby="jf-title">
        <div className="jf-head">
          <h2 id="jf-title">Does Abid fit this role?</h2>
          <button type="button" className="jf-x" onClick={close} aria-label="Close">✕</button>
        </div>
        <div className="jf-body">
          <label htmlFor="jf-text" className="jf-label">Paste the job description</label>
          <textarea id="jf-text" ref={areaRef} value={text} maxLength={MAX_CHARS} rows={6}
            onChange={(e) => { setText(e.target.value); if (phase !== 'working') setPhase('idle'); }}
            placeholder="Responsibilities, requirements, nice-to-haves…" />
          <div className="jf-row">
            <button type="button" className="jf-go" onClick={run} disabled={phase === 'working'}>
              {phase === 'working' ? (pct > 0 && pct < 100 ? `Loading the matcher… ${pct}%` : 'Matching…') : 'Match my work'}
            </button>
            <small>Runs in your browser. The text is never uploaded. First use downloads a ~23 MB model once.</small>
          </div>
          {phase === 'short' && <p className="jf-note" role="alert">Paste a little more of the description (at least a few lines).</p>}
          {phase === 'error' && <p className="jf-note" role="alert">I couldn’t match that. Try pasting the responsibilities and requirements as plain text.</p>}
          {phase === 'done' && (
            <div aria-live="polite">
              <p className="jf-summary">
                <b>{counts.covered || 0}</b> of {data.coverage.length} requirements shown on this site
                {counts.partial ? `, ${counts.partial} partly` : ''}{gaps.length ? `, ${gaps.length} not shown` : ''}.
              </p>
              <ol className="jf-results">
                {data.results.map((r) => (
                  <li key={`${r.ref.type}-${r.ref.id}`}>
                    <div className="jf-top">
                      <strong>{r.ref.title}</strong>
                      <span className={`jf-band ${r.label.split(' ')[0].toLowerCase()}`}>{r.label}</span>
                    </div>
                    {r.pairs.map((p, i) => (
                      <p key={i} className="jf-pair"><span>The role asks</span> {clip(p.need, 110)}<br /><span>My work</span> {p.proof}</p>
                    ))}
                    <button type="button" className="jf-open" onClick={() => go(r.ref)}>{r.ref.type === 'project' ? 'Open this project' : 'See my experience'} →</button>
                  </li>
                ))}
              </ol>
              <h3 className="jf-label jf-h3">Requirement check</h3>
              <ul className="jf-cover">
                {[...data.coverage].sort((a, b) => a.s - b.s).map((c, i) => (
                  <li key={i} className={c.state}>
                    <span className="jf-mark" aria-hidden="true">{STATE_MARK[c.state]}</span>
                    <span><b>{STATE_NOTE[c.state]}.</b> {clip(c.need, 120)}</span>
                  </li>
                ))}
              </ul>
              <button type="button" className="jf-go jf-print" onClick={print}>Download one-page summary (PDF)</button>
            </div>
          )}
        </div>
      </div>
      {phase === 'done' && createPortal(<Sheet data={data} contact={content?.contact} name={content?.nav?.name} subtitle={content?.nav?.subtitle} />, document.body)}
    </div>
  );
}

// Printed as the PDF: only text that is already on the site, laid out for one page.
function Sheet({ data, contact = {}, name, subtitle }) {
  return (
    <article className="jf-sheet" aria-hidden="true">
      <header>
        <h1>{name || 'Abid Saif'}</h1>
        <p>{subtitle || 'Senior Product & Brand Designer'}</p>
        <p className="jf-sheet-meta">{[contact.email, contact.phone, contact.location].filter(Boolean).join('  ·  ')}</p>
        <p className="jf-sheet-meta">{window.location.origin}{window.location.pathname}</p>
      </header>
      <h2>Prepared for: {data.role}</h2>
      {data.results.map((r) => (
        <section key={`${r.ref.type}-${r.ref.id}`}>
          <h3>{r.ref.title} <small>{r.label}</small></h3>
          {r.pairs.map((p, i) => <p key={i}><b>Role asks:</b> {clip(p.need, 140)}<br /><b>My work:</b> {p.proof}</p>)}
        </section>
      ))}
      <section>
        <h3>Requirement check</h3>
        <ul>
          {data.coverage.map((c, i) => <li key={i}>{STATE_MARK[c.state]} {clip(c.need, 110)} <em>({STATE_NOTE[c.state].toLowerCase()})</em></li>)}
        </ul>
      </section>
    </article>
  );
}
