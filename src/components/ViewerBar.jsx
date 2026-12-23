import { useState } from 'react';
import { LayoutGrid, Maximize, Minimize, Link2, Download, Keyboard } from 'lucide-react';
import { projectLink } from '../data/projectLink';

const COPY = {
  en: {
    all: 'All screens', cinema: 'Cinema mode', exit: 'Exit cinema', share: 'Copy link to this screen', copied: 'Link copied ✓', save: 'Download this screen', keys: 'Keyboard shortcuts',
    rows: [['← →', 'Previous / next screen'], ['G', 'All screens'], ['F', 'Cinema mode'], ['[ ]', 'Previous / next project'], ['+ − 0', 'Zoom in / out / fit'], ['Esc', 'Close']],
  },
  ar: {
    all: 'كل الشاشات', cinema: 'وضع العرض', exit: 'إنهاء وضع العرض', share: 'نسخ رابط هذه الشاشة', copied: 'تم نسخ الرابط ✓', save: 'تنزيل هذه الشاشة', keys: 'اختصارات لوحة المفاتيح',
    rows: [['← →', 'الشاشة السابقة / التالية'], ['G', 'كل الشاشات'], ['F', 'وضع العرض'], ['[ ]', 'المشروع السابق / التالي'], ['+ − 0', 'تكبير / تصغير / ملاءمة'], ['Esc', 'إغلاق']],
  },
};

const button = (active, accent) => ({
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', minWidth: '44px', height: '44px', padding: '0 12px', borderRadius: '100px', cursor: 'pointer',
  background: active ? accent + '26' : 'rgba(8,8,8,0.62)', backdropFilter: 'blur(12px)', border: `1px solid ${active ? accent : 'rgba(242,237,232,0.1)'}`,
  color: active ? accent : '#f2ede8', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '12px', textDecoration: 'none', transition: 'all 0.25s',
});

/** Floating toolbar over the artwork: overview, cinema mode, share, download, shortcuts. */
export default function ViewerBar({ lang, project, screen, src, accent, overview, cinema, compact, onOverview, onCinema }) {
  const copy = COPY[lang] || COPY.en;
  const [copied, setCopied] = useState(false);
  const [help, setHelp] = useState(false);

  const share = async () => {
    const link = projectLink(project, screen + 1);
    try { await navigator.clipboard.writeText(link); } catch { window.prompt(copy.share, link); return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const filename = `${project.title.split(/[:：]/)[0].trim().replace(/\W+/g, '-').toLowerCase()}-${screen + 1}${src.match(/\.\w+$/)?.[0] || '.jpg'}`;

  return (
    <div style={{ position: 'absolute', top: compact ? '12px' : '24px', left: compact ? '12px' : '24px', zIndex: 100, display: 'flex', gap: compact ? '6px' : '8px', direction: 'ltr' }}>
      <button type="button" onClick={onOverview} aria-pressed={overview} title={`${copy.all} (G)`} style={button(overview, accent)}><LayoutGrid size={16} />{!compact && copy.all}</button>
      <button type="button" onClick={onCinema} aria-pressed={cinema} title={`${cinema ? copy.exit : copy.cinema} (F)`} style={button(cinema, accent)} aria-label={cinema ? copy.exit : copy.cinema}>
        {cinema ? <Minimize size={16} /> : <Maximize size={16} />}
      </button>
      <button type="button" onClick={share} title={copy.share} style={button(copied, accent)} aria-label={copy.share} aria-live="polite">
        <Link2 size={16} />{copied && copy.copied}
      </button>
      <a href={src} download={filename} title={copy.save} aria-label={copy.save} style={button(false, accent)}><Download size={16} /></a>
      {!compact && <div style={{ position: 'relative' }}>
        <button type="button" onClick={() => setHelp(h => !h)} aria-expanded={help} title={copy.keys} aria-label={copy.keys} style={button(help, accent)}><Keyboard size={16} /></button>
        {help && (
          <div role="note" style={{ position: 'absolute', top: '52px', left: 0, zIndex: 5, width: '260px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(8,8,8,0.92)', backdropFilter: 'blur(14px)', border: '1px solid rgba(242,237,232,0.1)' }}>
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 14px', direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {copy.rows.map(([k, v]) => (
                <div key={k} style={{ display: 'contents' }}>
                  <dt style={{ fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 800, color: accent, direction: 'ltr' }}>{k}</dt>
                  <dd style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(242,237,232,0.7)' }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>}
    </div>
  );
}
