import { variant, fallbackTo } from '../utils/img';

/** Contact sheet of every screen in a project; click one to jump to it. */
export default function ScreenOverview({ screens, active, accent, title, label, onPick, onClose }) {
  return (
    <div role="dialog" aria-label={label} style={{
      position: 'absolute', inset: 0, zIndex: 90, overflowY: 'auto', padding: '84px 28px 28px',
      background: 'rgba(4,4,4,0.94)', backdropFilter: 'blur(14px)',
    }}>
      <p style={{ position: 'absolute', top: '34px', left: '28px', margin: 0, fontFamily: 'var(--font-display)', fontSize: '11px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: accent }}>
        {label} · {screens.length}
      </p>
      <button type="button" onClick={onClose} aria-label="Close overview"
        style={{ position: 'absolute', top: '24px', right: '84px', height: '44px', padding: '0 18px', borderRadius: '100px', background: 'rgba(242,237,232,0.08)', border: '1px solid rgba(242,237,232,0.12)', color: '#f2ede8', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>
        Esc
      </button>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '14px', direction: 'ltr' }}>
        {screens.map((src, i) => (
          <li key={src + i}>
            <button type="button" onClick={() => onPick(i)} aria-label={`${title} ${i + 1}`}
              style={{
                position: 'relative', display: 'block', width: '100%', padding: 0, cursor: 'pointer', background: '#111', borderRadius: '10px', overflow: 'hidden',
                border: `2px solid ${i === active ? accent : 'rgba(242,237,232,0.08)'}`, opacity: i === active ? 1 : 0.8, transition: 'transform 0.25s, opacity 0.25s, border-color 0.25s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.opacity = 1; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.opacity = i === active ? 1 : 0.8; }}>
              <img src={variant(src, 480)} onError={fallbackTo(src)} alt="" loading="lazy" decoding="async" style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', left: '8px', bottom: '8px', padding: '3px 9px', borderRadius: '100px', background: 'rgba(8,8,8,0.78)', color: i === active ? accent : '#f2ede8', fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 700 }}>
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
