import { useEffect, useState } from 'react';
import { AdminContext } from './AdminContextCore';
import { PUBLISHED_STATE } from '../data/siteState';
import { MotionConfig } from 'framer-motion';
import { FONT_NAME, themeCss } from '../data/siteModel';
import { fontsUrl } from '../data/styleGuides';
import { useLanguage } from '../hooks/useLanguage';

/** The admin window this page reports to: its parent inside the preview frame, its opener in a preview tab. */
const previewHost = () => {
  const params = new URLSearchParams(window.location.search);
  if (params.has('preview') && window.parent !== window) return window.parent;
  if (params.has('preview-tab') && window.opener) return window.opener;
  return null;
};

/** Provides the published site; inside the admin preview frame it follows the draft instead. */
export function AdminProvider({ children }) {
  const [state, setState] = useState(PUBLISHED_STATE);
  const { setLang } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [forcedMode, setForcedMode] = useState(null);

  useEffect(() => {
    const host = previewHost();
    if (!host) return undefined;
    const onMessage = e => {
      if (e.origin !== window.location.origin || e.source !== host) return;
      if (e.data?.type === 'preview-scroll') {
        const target = e.data.section === 'top' ? document.body : document.getElementById(e.data.section);
        if (!target) return;
        const top = e.data.section === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY;
        if (window.__lenis) window.__lenis.scrollTo(top, { immediate: true, force: true });
        else window.scrollTo(0, top);
        return;
      }
      if (e.data?.type === 'preview-edit') { setEditing(!!e.data.on); return; }
      if (e.data?.type !== 'preview-state') return;
      setState(e.data.state);
      setLang(e.data.lang);
      setForcedMode(e.data.light === null ? null : e.data.light ? 'light' : 'dark');
    };
    window.addEventListener('message', onMessage);
    host.postMessage({ type: 'preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, [setLang]);

  useEffect(() => {
    if (!editing) return undefined;
    const style = document.createElement('style');
    style.textContent = '*{cursor:pointer!important} .edit-hover{outline:2px dashed #4da3ff!important;outline-offset:2px}';
    document.head.appendChild(style);
    let hovered = null;
    const over = e => {
      hovered?.classList.remove('edit-hover');
      hovered = e.target;
      hovered.classList?.add('edit-hover');
    };
    // Capture phase, so links and buttons do not act while editing.
    const click = e => {
      e.preventDefault();
      e.stopPropagation();
      const images = document.elementsFromPoint(e.clientX, e.clientY).filter(el => el.tagName === 'IMG' || el.tagName === 'VIDEO');
      const texts = [];
      for (let el = e.target, depth = 0; el && el !== document.body && depth < 5; el = el.parentElement, depth += 1) {
        const text = el.textContent?.trim();
        if (text && text.length < 1500) texts.push(text);
      }
      const src = images.map(el => el.currentSrc || el.getAttribute('src') || el.querySelector('source')?.getAttribute('src')).filter(Boolean)[0];
      window.parent.postMessage({ type: 'preview-pick', texts, src }, window.location.origin);
    };
    document.addEventListener('mouseover', over, true);
    document.addEventListener('click', click, true);
    return () => {
      hovered?.classList.remove('edit-hover');
      style.remove();
      document.removeEventListener('mouseover', over, true);
      document.removeEventListener('click', click, true);
    };
  }, [editing]);

  // The built-in fonts already come from index.css.
  const fonts = [...new Set([state.theme.displayFont, state.theme.bodyFont])]
    .filter(f => FONT_NAME.test(f) && !['Poppins', 'Inter', 'Cormorant Garamond', 'Cairo'].includes(f));

  return (
    <AdminContext.Provider value={{ ...state, content: state.en, arContent: state.ar, forcedMode }}>
      {fonts.length > 0 && <link rel="stylesheet" href={fontsUrl(fonts)} />}
      <style>{themeCss(state.theme)}</style>
      <MotionConfig reducedMotion={state.theme.motion === 'reduced' ? 'always' : 'user'}>{children}</MotionConfig>
    </AdminContext.Provider>
  );
}
