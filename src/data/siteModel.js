// Pure helpers shared by the site, the admin and the tests (no Vite or DOM globals).

import { GUIDE_FONTS, mix, onColor } from './styleGuides.js';

export const ASSET = 'asset:';

export const DEFAULT_THEME = {
  mode: 'dark',
  accent: '#c9a96e', accentLight: '#9c7a3f', accent2: '#6e9e8f', accent3: '#d4826a',
  displayFont: 'Poppins', bodyFont: 'Inter',
};

export const CORNERS = ['rounded', 'soft', 'square'];
export const SPACING = ['regular', 'compact', 'airy'];
export const MOTION = ['full', 'reduced'];
export const FONT_NAME = /^[A-Za-z0-9 ]{2,40}$/;

export const SECTION_IDS = ['work', 'experience', 'about', 'services', 'testimonials', 'contact'];
export const FONTS = [...new Set(['Poppins', 'Inter', 'Cormorant Garamond', 'Cairo', ...GUIDE_FONTS])].sort();

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Objects merge key by key; arrays and primitives from `over` replace the base. */
export function merge(base, over) {
  if (over === undefined) return base;
  if (!isObject(base) || !isObject(over)) return over;
  const out = { ...base };
  for (const k of Object.keys(over)) out[k] = merge(base[k], over[k]);
  return out;
}

export function mapStrings(value, fn) {
  if (typeof value === 'string') return fn(value);
  if (Array.isArray(value)) return value.map(v => mapStrings(v, fn));
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapStrings(v, fn)]));
  return value;
}

// Stored content is independent of the deploy path: "asset:x.jpg" <-> "/Base/x.jpg".
export const toUrls = (state, base) => mapStrings(state, s => (s.startsWith(ASSET) ? base + s.slice(ASSET.length) : s));
export const toAssets = (state, base) => mapStrings(state, s => (base.length > 1 && s.startsWith(base) ? ASSET + s.slice(base.length) : s));

export function setIn(obj, path, value) {
  const [key, ...rest] = path;
  const copy = Array.isArray(obj) ? [...obj] : { ...obj };
  copy[key] = rest.length ? setIn(copy[key] ?? {}, rest, value) : value;
  return copy;
}

export function move(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

/** Rejects imported or stored data whose shape would crash the site. */
export function validateState(state) {
  if (!isObject(state)) return ['File is not a site backup'];
  const problems = [];
  for (const lang of ['en', 'ar']) {
    const c = state[lang];
    if (!isObject(c)) { problems.push(`Missing "${lang}" content`); continue; }
    for (const k of ['nav', 'hero', 'contact']) if (!isObject(c[k])) problems.push(`${lang}.${k} is missing`);
    for (const k of ['projects', 'experience', 'services']) if (!Array.isArray(c[k])) problems.push(`${lang}.${k} is not a list`);
    if (!Array.isArray(state.reviews?.[lang])) problems.push(`reviews.${lang} is not a list`);
  }
  if (!isObject(state.theme)) problems.push('theme is missing');
  if (!isObject(state.seo)) problems.push('seo is missing');
  if (!Array.isArray(state.sections)) problems.push('sections is not a list');
  return problems;
}

const HEX = /^#[0-9a-f]{6}$/i;
const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ');

function surface(bg, text, toward) {
  return `--bg-dark:${bg};--bg-dark-rgb:${channels(bg)};--bg-mid:${mix(bg, toward, 0.035)};--bg-card:${mix(bg, toward, 0.06)};--text-light:${text};--text-rgb:${channels(text)}`;
}

// Components style themselves inline, so shape settings have to override with !important.
function shapeCss(theme) {
  const radius = { soft: ['14px', '8px'], square: ['0', '0'] }[theme.corners];
  const space = { compact: '0.65', airy: '1.35' }[theme.spacing];
  const corners = radius
    ? `[style*="border-radius: 100px"]{border-radius:${radius[0]}!important}[style*="border-radius: 12px"],[style*="border-radius: 16px"],[style*="border-radius: 20px"],[style*="border-radius: 24px"]{border-radius:${radius[1]}!important}.chip{border-radius:${radius[0]}}`
    : '';
  const spacing = space
    ? `main section[id]{padding-top:calc(clamp(56px,5.5vw,80px) * ${space})!important;padding-bottom:calc(clamp(56px,5.5vw,80px) * ${space})!important}`
    : '';
  const motion = theme.motion === 'reduced'
    ? '*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}'
    : '';
  const weight = ['400', '500', '600', '700', '800'].includes(theme.headingWeight) ? theme.headingWeight : '';
  const tracking = { tight: '-0.045em', wide: '0.015em' }[theme.headingTracking];
  const rules = [weight && `font-weight:${weight}!important`, tracking && `letter-spacing:${tracking}!important`,
    theme.headingCase === 'upper' && 'text-transform:uppercase!important'].filter(Boolean).join(';');
  // Arabic has no capitals and must not be letter-spaced.
  const headings = rules ? `:root:not([lang="ar"]) main h2,:root:not([lang="ar"]) main h3{${rules}}` : '';
  // Sizes stay small enough for a long word to fit the two-column sections.
  const size = { big: 'clamp(40px,5.6vw,92px)', huge: 'clamp(48px,7vw,116px)' }[theme.headingSize];
  const sizes = size
    ? `main section[id] h2{font-size:${size}!important;line-height:1.02!important;overflow-wrap:anywhere}main .hero-dark p{font-size:clamp(16px,1.5vw,22px)!important;font-weight:600}`
    : '';
  return corners + spacing + headings + sizes + motion;
}

/** Page colours are only overridden when a style guide supplies a complete, valid set. */
export function themeCss(theme) {
  const color = k => (HEX.test(theme[k]) ? theme[k] : DEFAULT_THEME[k]);
  const font = k => (FONT_NAME.test(theme[k]) ? theme[k] : DEFAULT_THEME[k]);
  const full = ['bg', 'text', 'lightBg', 'lightText'].every(k => HEX.test(theme[k]));
  const dark = full ? `;${surface(theme.bg, theme.text, theme.text)}` : '';
  const light = full ? `;${surface(theme.lightBg, theme.lightText, theme.lightText)}` : '';
  // The original gold keeps its dark button label in both modes.
  const on = k => (full ? onColor(color(k)) : '#080808');
  // The photo hero (and the menu over it) stays dark in light mode, or the picture washes out.
  const ink = full ? theme.text : '#f2ede8';
  const darkSurface = full ? dark : `;--bg-dark-rgb:8, 8, 8;--text-light:${ink};--text-rgb:${channels(ink)}`;
  const hero = `\nhtml.light .hero-dark{--accent:${color('accent')};--on-accent:${on('accent')};--overlay-boost:0;--text-muted:rgba(${channels(ink)},0.6);--border:rgba(${channels(ink)},0.14);--border-h:rgba(${channels(ink)},0.28)${darkSurface};color:${ink}}`;
  return `:root{--accent:${color('accent')};--accent-2:${color('accent2')};--accent-3:${color('accent3')};--on-accent:${on('accent')}${dark}}
html.light{--accent:${color('accentLight')};--on-accent:${on('accentLight')}${light}}${hero}
:root:not([lang="ar"]){--font-display:'${font('displayFont')}',sans-serif;--font-body:'${font('bodyFont')}',sans-serif}${shapeCss(theme)}`;
}

/** Keeps known section ids once each, and appends any that are missing. */
export function normalizeSections(sections) {
  const seen = new Set();
  const kept = (sections || []).filter(s => SECTION_IDS.includes(s.id) && !seen.has(s.id) && seen.add(s.id));
  return [...kept, ...SECTION_IDS.filter(id => !seen.has(id)).map(id => ({ id, visible: true }))];
}

/** "a *b*\nc" -> lines of { text, marked } parts. */
export const parseRich = text => String(text ?? '').split('\n').map(line => line
  .split(/(\*[^*]+\*)/)
  .filter(Boolean)
  .map(part => (/^\*[^*]+\*$/.test(part) ? { text: part.slice(1, -1), marked: true } : { text: part, marked: false })));

/** One entry per line, parts separated by "|". Blank lines are skipped. */
export const parseRows = (text, keys) => String(text ?? '').split('\n').filter(line => line.trim()).map(line => {
  const parts = line.split('|').map(p => p.trim());
  return Object.fromEntries(keys.map((key, i) => [key, parts[i] ?? '']));
});

/** What visitors see: hidden projects removed, featured ones first, otherwise in editor order. */
const LEAD_IDS = ['04', '26', '16'];
const leadRank = p => { const i = LEAD_IDS.indexOf(p.id); return i < 0 ? LEAD_IDS.length : i; };
export const visibleProjects = projects => projects.filter(p => !p.hidden)
  .sort((a, b) => leadRank(a) - leadRank(b) || Number(!!b.featured) - Number(!!a.featured));

export const PROJECT_GROUPS = ['uiux', 'social', 'branding', 'concepts'];
const GROUP_WORDS = { uiux: /ui\/ux|app design|app redesign/i, social: /social|\bads?\b/i, branding: /brand|identity/i, concepts: /concept/i };

const CONCEPT_WORDS = /unofficial|\(concept\)|concept project|personal concept|not affiliated|not commissioned/i;

/** 'concept' (unofficial or self-initiated), 'personal' (own product), or 'client'. An explicit `kind` on the project wins. */
export function projectKind(project) {
  if (['concept', 'personal', 'client'].includes(project.kind)) return project.kind;
  const text = [project.title, project.category, project.company, project.desc].join(' | ');
  if (CONCEPT_WORDS.test(text)) return 'concept';
  if (/personal project/i.test(project.company || '')) return 'personal';
  return 'client';
}

export const KIND_LABEL = {
  en: { concept: '', personal: 'Personal project', client: 'Client work' },
  ar: { concept: '', personal: 'مشروع شخصي', client: 'عمل لعميل' },
};

/**
 * The one filter tab a project belongs to, so no project is repeated across tabs.
 * Order of precedence: social media, then UI/UX (concept or not), then other concepts, then branding.
 * An explicit `group` on the project wins.
 */
export function projectGroups(project) {
  if (PROJECT_GROUPS.includes(project.group)) return [project.group];
  const category = project.category || '';
  if (GROUP_WORDS.social.test(category)) return ['social'];
  const hasUiux = GROUP_WORDS.uiux.test(category)
    || (project.tags || []).some(tag => /^ui\/ux$/i.test(tag.trim()));
  if (hasUiux) return ['uiux'];
  return projectKind(project) === 'concept' ? ['concepts'] : ['branding'];
}

/** Up to three large cards: the ones marked featured, or the first three if none are. */
export function pickFeatured(projects) {
  const marked = projects.filter(p => p.featured);
  return (marked.length ? marked : projects).slice(0, 3);
}
