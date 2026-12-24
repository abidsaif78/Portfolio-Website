import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Monitor, Moon, Pencil, RotateCw, Smartphone, Sun, Tablet } from 'lucide-react';
import { BASE } from '../data/siteState';

const DEVICES = { desktop: [1440, Monitor, 900], tablet: [820, Tablet, 1180], mobile: [390, Smartphone, 844] };

export default function Preview({ state, section, onPick }) {
  const frame = useRef(null);
  const stage = useRef(null);
  const [device, setDevice] = useState('desktop');
  const [lang, setLang] = useState('en');
  const [light, setLight] = useState(null); // null follows the style
  const isLight = light ?? state.theme.mode === 'light';
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(false);

  const sendEditing = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'preview-edit', on: editing }, window.location.origin);
  }, [editing]);
  useEffect(() => { sendEditing(); }, [sendEditing]);

  useEffect(() => {
    const onMessage = e => {
      if (e.source !== frame.current?.contentWindow || e.origin !== window.location.origin || e.data?.type !== 'preview-pick') return;
      onPick({ texts: e.data.texts, src: e.data.src, lang });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onPick, lang]);

  // A full-size copy of the draft in its own tab, kept in step with every edit.
  const tab = useRef(null);
  const sendToTab = useCallback(() => {
    if (tab.current && !tab.current.closed) tab.current.postMessage({ type: 'preview-state', state, lang, light }, window.location.origin);
  }, [state, lang, light]);
  useEffect(() => { sendToTab(); }, [sendToTab]);
  useEffect(() => {
    const onTabReady = e => {
      if (tab.current && e.source === tab.current && e.origin === window.location.origin && e.data?.type === 'preview-ready') sendToTab();
    };
    window.addEventListener('message', onTabReady);
    return () => window.removeEventListener('message', onTabReady);
  }, [sendToTab]);
  const openTab = () => { tab.current = window.open(`${BASE}?preview-tab=1`, '_blank'); };

  const send = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'preview-state', state, lang, light }, window.location.origin);
  }, [state, lang, light]);

  useEffect(() => { const t = setTimeout(send, 250); return () => clearTimeout(t); }, [send]);

  // Only a page change scrolls the preview, so typing never makes it jump.
  const scroll = useCallback(() => {
    if (section) frame.current?.contentWindow?.postMessage({ type: 'preview-scroll', section }, window.location.origin);
  }, [section]);
  useEffect(() => { const t = setTimeout(scroll, 400); return () => clearTimeout(t); }, [scroll, device]);

  useEffect(() => {
    const onReady = e => {
      if (e.source === frame.current?.contentWindow && e.origin === window.location.origin && e.data?.type === 'preview-ready') { send(); sendEditing(); setTimeout(scroll, 800); }
    };
    window.addEventListener('message', onReady);
    return () => window.removeEventListener('message', onReady);
  }, [send, scroll, sendEditing]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const [width, , height] = DEVICES[device];
  const scale = Math.min(1, size.width / width, size.height / height) || 1;

  return (
    <div className="preview">
      <div className="toolbar">
        <button className={`btn${editing ? ' primary' : ''}`} aria-pressed={editing} onClick={() => setEditing(v => !v)}>
          <Pencil size={13} /> {editing ? 'Click anything to edit' : 'Edit on page'}
        </button>
        {Object.entries(DEVICES).map(([key, [, Icon]]) => (
          <button key={key} className={`icon${device === key ? ' on' : ''}`} aria-label={`${key} preview`} aria-pressed={device === key} onClick={() => setDevice(key)}><Icon size={16} /></button>
        ))}
        <button className="btn ghost" aria-label="Switch preview language" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{lang === 'en' ? 'EN' : 'AR'}</button>
        <button className="icon" aria-label="Switch preview theme" onClick={() => setLight(!isLight)}>{isLight ? <Sun size={16} /> : <Moon size={16} />}</button>
        <button className="btn ghost" aria-label="Open preview in a new tab" title="Open the draft in a new tab, before publishing" onClick={openTab}><ExternalLink size={13} /> New tab</button>
        <button className="icon" aria-label="Reload preview" onClick={() => setVersion(v => v + 1)}><RotateCw size={15} /></button>
        <span className="hint">{width} × {height}</span>
      </div>
      <div className="stage" ref={stage}>
        <div style={{ width: width * scale, height: height * scale, margin: '0 auto', overflow: 'hidden' }}>
          <iframe key={version} ref={frame} title="Site preview" src={`${BASE}?preview=1`}
            style={{ width, height, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0 }} />
        </div>
      </div>
    </div>
  );
}
