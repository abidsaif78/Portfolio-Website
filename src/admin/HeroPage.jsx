import { useState } from 'react';
import { ImageInput, Field, Slider } from './fields';
import { FORMS } from './schema';
import { setIn } from '../data/siteModel';

// Matches the fallbacks in components/Hero.jsx.
const DEFAULTS = { scale: 1, posX: 50, posY: 25, brightness: 145, contrast: 100, blur: 0, overlayStrength: 28 };
const LOOKS = [
  ['Original', DEFAULTS],
  ['Bright', { brightness: 150, contrast: 105, blur: 0, overlayStrength: 12 }],
  ['Cinematic', { brightness: 110, contrast: 125, blur: 0, overlayStrength: 40 }],
  ['Moody', { brightness: 85, contrast: 115, blur: 0, overlayStrength: 55 }],
  ['Soft focus', { brightness: 115, contrast: 95, blur: 3, overlayStrength: 35 }],
];
const SLIDERS = [
  ['brightness', 'Brightness', 20, 180, 1, '%'], ['contrast', 'Contrast', 50, 200, 1, '%'], ['overlayStrength', 'Dark overlay', 0, 90, 1, '%'],
  ['blur', 'Blur', 0, 20, 1, 'px'], ['scale', 'Zoom', 1, 2.5, 0.05, '×'],
];
// Headline pieces live with the page text; the bio and main button live with the hero.
const TEXT_KEYS = ['heroKicker', 'heroHeading', 'heroRoles', 'bio', 'heroProof'];
const LINK_KEYS = ['ctaPrimary', 'heroContact'];
const TABS = [['photo', 'Photo'], ['text', 'Text'], ['links', 'Buttons']];

const clamp = value => Math.round(Math.min(100, Math.max(0, value)));
const filterFor = m => `brightness(${m.brightness}%) contrast(${m.contrast}%) blur(${m.blur}px)`;

/** Click or drag on the picture to choose what stays in view when it is cropped. */
function FocalPoint({ media, onChange }) {
  const pick = e => {
    const box = e.currentTarget.getBoundingClientRect();
    onChange({ posX: clamp(((e.clientX - box.left) / box.width) * 100), posY: clamp(((e.clientY - box.top) / box.height) * 100) });
  };
  const nudge = e => {
    const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (!step) return;
    e.preventDefault();
    onChange({ posX: clamp(media.posX + step[0]), posY: clamp(media.posY + step[1]) });
  };
  return (
    <div className="focal" role="application" tabIndex={0} aria-label={`Focus point ${media.posX}% across, ${media.posY}% down. Use arrow keys to move.`}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
      onPointerMove={e => { if (e.buttons === 1) pick(e); }} onKeyDown={nudge}>
      {media.type === 'video'
        ? <video src={media.src} muted loop autoPlay playsInline style={{ filter: filterFor(media) }} />
        : <img src={media.src} alt="Hero background" draggable={false} style={{ filter: filterFor(media) }} />}
      <i className="shade" style={{ opacity: media.overlayStrength / 100 }} />
      <i className="dot" style={{ left: `${media.posX}%`, top: `${media.posY}%` }} />
    </div>
  );
}

export default function HeroPage({ state, edit, library }) {
  const [tab, setTab] = useState('photo');
  const media = { ...DEFAULTS, ...state.en.hero.media };
  const set = (patch, key) => edit(s => ['en', 'ar'].reduce(
    (next, lang) => setIn(next, [lang, 'hero', 'media'], { ...DEFAULTS, ...s.en.hero.media, ...patch }), s), key);
  const upload = src => set({ src, type: /^data:video|\.(mp4|webm)$/i.test(src) ? 'video' : 'image' });
  const isActive = look => Object.entries(look).every(([key, value]) => media[key] === value);

  const all = [
    ...FORMS.hero.fields.map(field => ({ field, group: 'hero' })),
    ...FORMS.text.fields.map(field => ({ field, group: 'text' })),
  ];
  const rows = keys => keys.map(key => all.find(x => x.field.key === key)).map(({ field, group }) => (
    <Field key={field.key} field={field} en={state.en[group][field.key]} ar={state.ar[group][field.key]}
      onChange={(lang, value) => edit(s => setIn(s, [lang, group, field.key], value), `hero.${field.key}.${lang}`)} />
  ));

  return (
    <section className="card" style={{ paddingBottom: 48 }}>
      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>)}
      </div>

      {tab === 'photo' && (<>
        {media.src && (<>
          <p className="hint">Drag on the picture to keep your face in view on every screen size.</p>
          <FocalPoint media={media} onChange={patch => set(patch, 'media.focus')} />
          <p className="hint">One-click looks</p>
          <div className="looks">
            {LOOKS.map(([name, look]) => (
              <button key={name} className={isActive(look) ? 'on' : ''} aria-pressed={isActive(look)} onClick={() => set(look)}>
                {media.type !== 'video' && <img src={media.src} alt="" style={{ filter: filterFor({ ...media, ...look }) }} />}
                <span>{name}</span>
              </button>
            ))}
          </div>
          {SLIDERS.map(([key, label, min, max, step, unit]) => (
            <Slider key={key} label={label} min={min} max={max} step={step} unit={unit} value={media[key]} onChange={v => set({ [key]: v }, `media.${key}`)} />
          ))}
        </>)}
        <Slider label="Arabic picture: move up (+) / down (−)" min={0} max={100} step={1} unit="%" value={media.arPosY ?? Math.min(100, (media.posY ?? 25) + 8)} onChange={v => set({ arPosY: v }, 'media.arPosY')} />
        <div className="pair-head"><span>English picture</span><span>العربية — Arabic picture</span></div>
        <div className="pair">
          <div>
            <p className="hint">ENGLISH · Main image or video</p>
            <ImageInput value={media.src || ''} library={library} label="Upload media" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={upload} />
            <p className="hint">ENGLISH · Light theme (optional)</p>
            <ImageInput value={media.lightSrc || ''} library={library} onChange={lightSrc => set({ lightSrc })} />
          </div>
          <div>
            <p className="hint">ARABIC · Main image (empty = uses the English one)</p>
            <ImageInput value={media.arSrc || ''} library={library} onChange={arSrc => set({ arSrc })} />
            <p className="hint">ARABIC · Light theme (optional)</p>
            <ImageInput value={media.arLightSrc || ''} library={library} onChange={arLightSrc => set({ arLightSrc })} />
          </div>
        </div>
      </>)}

      {tab !== 'photo' && (<>
        <div className="pair-head"><span>English</span><span>العربية</span></div>
        {rows(tab === 'text' ? TEXT_KEYS : LINK_KEYS)}
        {tab === 'text' && <p className="hint">In the headline, *stars* highlight a word. Numbers use one line each: value | label.</p>}
      </>)}
    </section>
  );
}
