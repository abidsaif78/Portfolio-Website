import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bookmark, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useLocale } from '../hooks/useLocale';
import { visibleProjects } from '../data/siteModel';
import { bestProjects, headline } from '../utils/proof';
import { shortName, openRef } from '../utils/semantic';
import { clearShortlist, shareUrl, toggleShortlist, useShortlist } from '../utils/shortlist';
import { callLinkProps, callLabel } from '../utils/callRequest';
import { useScrollLock } from '../hooks/useScrollLock';
import './Shortlist.css';

export const OPEN_SHORTLIST = 'open-shortlist';

function printSheet() {
  document.body.classList.add('sl-printing');
  const after = () => { document.body.classList.remove('sl-printing'); window.removeEventListener('afterprint', after); };
  window.addEventListener('afterprint', after);
  window.print();
}

// A recruiter ticks the projects they like, then forwards one link, a short intro or a one-page PDF.
export default function Shortlist() {
  const content = useLocale();
  const { lang } = useLanguage();
  const mine = useShortlist();
  const fromUrl = () => { const v = new URLSearchParams(window.location.search).get('shortlist'); return v ? v.split(',').map(decodeURIComponent).slice(0, 12) : null; };
  const [shared, setShared] = useState(fromUrl);
  const [open, setOpen] = useState(() => !!fromUrl());
  const [note, setNote] = useState('');
  const [solo, setSolo] = useState(null); // one project printed straight from its case study

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_SHORTLIST, show);
    const onSolo = (e) => { setSolo(e.detail); setTimeout(() => printSheet(), 120); };
    window.addEventListener('print-project', onSolo);
    return () => { window.removeEventListener(OPEN_SHORTLIST, show); window.removeEventListener('print-project', onSolo); };
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useScrollLock(open);
  const ids = shared || mine;
  const items = useMemo(() => {
    const all = visibleProjects(content.projects || []);
    return ids.map((id) => all.find((p) => p.id === id)).filter(Boolean);
  }, [ids, content.projects]);

  const soloProject = solo ? visibleProjects(content.projects || []).find((p) => p.id === solo) : null;
  if (!items.length && !open && !soloProject) return null;

  const flash = (msg) => { setNote(msg); setTimeout(() => setNote(''), 2200); };
  const copy = async (text, msg) => { try { await navigator.clipboard.writeText(text); flash(msg); } catch { flash('Copy blocked: select the text instead'); } };
  const link = shareUrl(items.map((p) => p.id));
  const intro = () => {
    const top = bestProjects(content.projects, 1)[0];
    const h = top ? headline(top) : null;
    return [
      `Abid Saif, senior product and brand designer based in ${content.contact?.location || 'Doha, Qatar'}, 8+ years leading app and brand work.`,
      h ? `Strongest proof: ${shortName(top.title)}${h.stat ? `, ${h.stat} ${h.text}` : `. ${h.text}`}` : '',
      `Portfolio: ${link.split('?')[0]}  ·  ${content.contact?.email || ''}`,
    ].filter(Boolean).join('\n');
  };
  const print = () => { setSolo(null); setTimeout(printSheet, 50); };
  const dismiss = () => { setOpen(false); if (shared) { setShared(null); window.history.replaceState(null, '', window.location.pathname + window.location.hash); } };

  return (
    <>
      {!shared && mine.length > 0 && !open && (
        <button type="button" className="sl-pill" onClick={() => setOpen(true)} aria-label={`Open shortlist, ${mine.length} saved`}>
          <Bookmark size={16} /> Shortlist <b>{mine.length}</b>
        </button>
      )}
      {soloProject && createPortal(
        <article className="sl-solo" aria-hidden="true">
          <h1>{soloProject.company && !soloProject.company.includes(shortName(soloProject.title)) ? `${shortName(soloProject.title)} · ${soloProject.company}` : (soloProject.company || shortName(soloProject.title))}</h1>
          <p className="sl-by">Abid Saif · Senior product and brand designer · {content.contact?.email}</p>
          {soloProject.role && <p><b>Role:</b> {soloProject.role}</p>}
          {(headline(soloProject, 300).stat || headline(soloProject, 300).text) && <p className="sl-big"><b>{headline(soloProject, 300).stat}</b> {headline(soloProject, 300).text}</p>}
          {soloProject.desc && <p>{soloProject.desc}</p>}
          <p className="sl-by">Full case study: {`${window.location.origin}${window.location.pathname}#project=${soloProject.id}`}</p>
        </article>,
        document.body,
      )}
      {open && createPortal(
        <div className="sl-back" onClick={dismiss}>
          <section className="sl" data-scroll-ok role="dialog" aria-modal="true" aria-labelledby="sl-title" onClick={(e) => e.stopPropagation()}>
            <header>
              <h2 id="sl-title">{shared ? 'Projects picked for you' : 'Your shortlist'}</h2>
              <button type="button" onClick={dismiss} aria-label="Close"><X size={18} /></button>
            </header>
            {!items.length ? <p className="sl-empty">Nothing saved yet. Open any project and press “Add to shortlist”.</p> : (
              <>
                <ul className="sl-list">
                  {items.map((p) => (
                    <li key={p.id}>
                      <button type="button" className="sl-open" onClick={() => { dismiss(); setTimeout(() => openRef({ type: 'project', id: p.id }), 80); }}>
                        <strong>{shortName(p.title)}</strong><small>{headline(p).stat ? `${headline(p).stat} ${headline(p).text}` : headline(p).text}</small>
                      </button>
                      {!shared && <button type="button" className="sl-x" onClick={() => toggleShortlist(p.id)} aria-label={`Remove ${shortName(p.title)}`}><X size={15} /></button>}
                    </li>
                  ))}
                </ul>
                <div className="sl-actions">
                  <button type="button" onClick={() => copy(link, 'Link copied')}>Copy link</button>
                  <button type="button" onClick={() => copy(intro(), 'Intro copied')}>Copy 3-line intro</button>
                  <button type="button" onClick={print}>Save as PDF</button>
                  <a className="sl-call" {...callLinkProps(content.contact)}>{callLabel(lang)}</a>
                  {!shared && <button type="button" className="sl-clear" onClick={clearShortlist}>Clear</button>}
                </div>
                <p className="sl-note" role="status">{note}</p>
              </>
            )}
          </section>
          <article className="sl-sheet" aria-hidden="true">
            <h1>Abid Saif · Selected work</h1>
            <p>Senior product and brand designer · {content.contact?.email} · {link.split('?')[0]}</p>
            {items.map((p) => (
              <div key={p.id}><h2>{shortName(p.title)}{p.company ? ` · ${p.company}` : ''}</h2><p>{headline(p, 260).stat} {headline(p, 260).text}</p></div>
            ))}
          </article>
        </div>,
        document.body,
      )}
    </>
  );
}
