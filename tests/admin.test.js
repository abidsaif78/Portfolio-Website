import { test } from 'node:test';
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { merge, toUrls, toAssets, validateState, themeCss, normalizeSections, move, DEFAULT_THEME } from '../src/data/siteModel.js';
import { addItem, duplicateItem, removeItem, moveItem, setItemField } from '../src/admin/listOps.js';
import { historyReducer, initHistory } from '../src/admin/history.js';
import { extractUploads, publish, loadVersion } from '../src/admin/github.js';
import { mediaUsage, replaceMedia, cropRect } from '../src/admin/media.js';
import { summarizeChanges, findWarnings } from '../src/admin/review.js';
import { removeMany, setMany } from '../src/admin/listOps.js';
import { STYLE_GUIDES, contrast, onColor } from '../src/data/styleGuides.js';
import { deliver, formProblem, mailtoUrl } from '../src/data/delivery.js';
import { findText, replaceText } from '../src/admin/search.js';
import { colorWarnings, score } from '../src/admin/health.js';
import { missingParts, fillArabic, titleFromFile } from '../src/admin/projectTools.js';
import { locateText, locateImage, mirrorPath, arabicGaps } from '../src/admin/locate.js';
import { duplicateIndexes } from '../src/admin/dedupe.js';
import { absoluteUrl, injectHead, seoChecks, seoScore } from '../src/data/seo.js';
import { pickFeatured, projectGroups } from '../src/data/siteModel.js';
import { parseRich, parseRows, visibleProjects } from '../src/data/siteModel.js';

const list = () => [{ id: '01', title: 'A' }, { id: '02', title: 'B' }];
const state = () => ({ en: { projects: list() }, ar: { projects: list() }, reviews: { en: [], ar: [] } });
const titles = (s, lang) => s[lang].projects.map(p => p.title).join('');

test('merge replaces arrays and merges objects', () => {
  assert.deepEqual(merge({ a: { b: 1, c: [1, 2] } }, { a: { c: [3] } }), { a: { b: 1, c: [3] } });
});

test('asset paths survive a base path round trip', () => {
  const stored = { src: 'asset:uploads/a.webp', url: 'https://x.test/' };
  assert.equal(toUrls(stored, '/Site/').src, '/Site/uploads/a.webp');
  assert.deepEqual(toAssets(toUrls(stored, '/Site/'), '/Site/'), stored);
});

test('invalid backups are rejected', () => {
  assert.ok(validateState({ en: {} }).length > 0);
  assert.ok(validateState(null).length > 0);
});

test('theme css ignores unsafe values', () => {
  const css = themeCss({ ...DEFAULT_THEME, accent: 'red}body{display:none', displayFont: 'x;}' });
  assert.ok(!css.includes('display:none') && !css.includes('x;}'));
});

test('sections are de-duplicated and completed', () => {
  const out = normalizeSections([{ id: 'contact', visible: false }, { id: 'contact', visible: true }, { id: 'nope' }]);
  assert.equal(out.length, 6);
  assert.deepEqual(out[0], { id: 'contact', visible: false });
});

test('move ignores out of range targets', () => {
  const a = [1, 2];
  assert.equal(move(a, 0, 5), a);
});

test('list operations keep both languages paired and ids unique', () => {
  let s = moveItem(state(), 'projects', 1, 0);
  assert.equal(titles(s, 'en') + titles(s, 'ar'), 'BABA');
  assert.deepEqual(s.en.projects.map(p => p.id), ['01', '02']);
  s = duplicateItem(s, 'projects', 0);
  assert.equal(titles(s, 'ar'), 'BBA');
  s = addItem(removeItem(s, 'projects', 0), 'projects', { title: 'C' });
  assert.equal(titles(s, 'en'), 'BAC');
  assert.equal(new Set(s.en.projects.map(p => p.id)).size, 3);
});

test('shared fields write both languages, translated fields one', () => {
  const one = setItemField(state(), 'projects', 0, 'ar', { key: 'title' }, 'Z');
  assert.equal(titles(one, 'en') + titles(one, 'ar'), 'ABZB');
  const both = setItemField(state(), 'projects', 0, 'en', { key: 'title', shared: true }, 'Z');
  assert.equal(titles(both, 'ar'), 'ZB');
});

test('history coalesces typing and supports undo/redo', () => {
  const edit = (h, v, at) => historyReducer(h, { type: 'edit', change: () => v, key: 'k', at });
  let h = edit(edit(initHistory('a'), 'b', 1000), 'c', 1500);
  assert.equal(h.past.length, 1);
  h = historyReducer(h, { type: 'undo' });
  assert.equal(h.present, 'a');
  assert.equal(historyReducer(h, { type: 'redo' }).present, 'c');
});

test('uploads become files and identical images are stored once', async () => {
  const url = `data:image/webp;base64,${Buffer.from('x').toString('base64')}`;
  const { state: out, files } = await extractUploads({ a: url, b: url });
  assert.equal(files.length, 1);
  assert.equal(out.a, `asset:${files[0].path}`);
  assert.match(files[0].path, /^uploads\/[0-9a-f]{20}\.webp$/);
});

test('publish makes one non-forced commit', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const path = url.split('/repos/o/r')[1];
    calls.push([options.method, path, options.body && JSON.parse(options.body)]);
    return new Response(JSON.stringify({ sha: 'new', object: { sha: 'head' }, tree: { sha: 'tree' } }));
  });
  const draft = { a: `data:image/png;base64,${Buffer.from('y').toString('base64')}`, b: '/S/hero.jpg' };
  const result = await publish({ owner: 'o', repo: 'r', branch: 'main', token: 't' }, draft, '/S/', () => {});
  assert.equal(result.uploads, 1);
  const tree = calls.find(c => c[1] === '/git/trees')[2];
  assert.ok(tree.tree[0].path.startsWith('public/uploads/'));
  assert.match(tree.tree[1].content, /asset:hero\.jpg/);
  assert.deepEqual(calls.at(-1), ['PATCH', '/git/refs/heads/main', { sha: 'new', force: false }]);
});

test('publish stops with a clear message on a bad token', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 401 }));
  await assert.rejects(publish({ owner: 'o', repo: 'r', branch: 'main', token: 'bad' }, {}, '/S/', () => {}), /invalid or expired/);
});

test('rich text and rows parse without HTML', () => {
  assert.deepEqual(parseRich('a *b*\n<i>'), [[{ text: 'a ', marked: false }, { text: 'b', marked: true }], [{ text: '<i>', marked: false }]]);
  assert.deepEqual(parseRows('1 | x\n\n2', ['n', 'label']), [{ n: '1', label: 'x' }, { n: '2', label: '' }]);
});

test('hidden projects are dropped and featured come first without mutating', () => {
  const all = [{ t: 1 }, { t: 2, hidden: true }, { t: 3, featured: true }];
  assert.deepEqual(visibleProjects(all).map(p => p.t), [3, 1]);
  assert.equal(all[0].t, 1);
});

test('bulk edits apply to both languages', () => {
  const s = setMany(state(), 'projects', new Set([1]), { hidden: true });
  assert.ok(s.ar.projects[1].hidden && !s.ar.projects[0].hidden);
  assert.equal(removeMany(s, 'projects', new Set([0, 1])).ar.projects.length, 0);
});

test('media is listed once and removed everywhere', () => {
  const content = { hero: { media: { src: '/h.jpg' } }, projects: [{ title: 'P', image: '/a.jpg', screens: ['/a.jpg', '/b.jpg'] }] };
  const usage = mediaUsage({ en: content, ar: content });
  assert.deepEqual(usage.get('/a.jpg'), ['P · cover', 'P · slideshow']);
  const out = replaceMedia(content, new Map([['/a.jpg', '']]));
  assert.equal(out.projects[0].image, '');
  assert.deepEqual(out.projects[0].screens, ['/b.jpg']);
});

test('crop keeps the requested ratio inside the image', () => {
  assert.deepEqual(cropRect(200, 100, 1, 100, 50), { sx: 100, sy: 0, sw: 100, sh: 100 });
});

test('review reports changes and missing fields', () => {
  const content = title => ({ nav: {}, hero: {}, contact: {}, text: {}, experience: [], services: [], projects: [{ id: '01', title, category: 'c', desc: 'd', image: '' }] });
  const make = title => ({ en: content(title), ar: content(title), reviews: { en: [], ar: [] }, theme: {}, seo: {}, sections: [] });
  assert.deepEqual(summarizeChanges(make('A'), make('A')), []);
  assert.deepEqual(summarizeChanges(make('A'), make('B')), ['Projects: added B; removed A']);
  assert.ok(findWarnings(make('A')).includes('A: no cover image'));
});

test('an old version is decoded as UTF-8', async t => {
  const content = Buffer.from(JSON.stringify({ name: 'عابد' })).toString('base64');
  t.mock.method(globalThis, 'fetch', async url => new Response(JSON.stringify(url.includes('/git/blobs/') ? { content } : { sha: 'x' })));
  assert.deepEqual(await loadVersion({ owner: 'o', repo: 'r', branch: 'main', token: 't' }, 'abc'), { name: 'عابد' });
});

test('every designed style is distinct, readable and survives themeCss', () => {
  assert.equal(STYLE_GUIDES.length, 18);
  assert.equal(new Set(STYLE_GUIDES.map(g => g.id)).size, 18);
  assert.equal(STYLE_GUIDES.filter(g => g.theme.headingSize !== 'normal').length, 6);
  assert.ok(STYLE_GUIDES.filter(g => g.theme.mode === 'light').length >= 4);
  for (const { name, theme } of STYLE_GUIDES) {
    for (const [bg, text, accent] of [[theme.bg, theme.text, theme.accent], [theme.lightBg, theme.lightText, theme.accentLight]]) {
      assert.ok(contrast(text, bg) >= 7, `${name}: text on ${bg}`);
      assert.ok(contrast(accent, bg) >= 4, `${name}: accent ${accent} on ${bg}`);
      assert.ok(contrast(onColor(accent), accent) >= 4.5, `${name}: label on ${accent}`);
    }
    const css = themeCss(theme);
    for (const value of [theme.bg, theme.lightBg, theme.accent, theme.displayFont]) assert.ok(css.includes(value), `${name}: ${value}`);
  }
});

test('the original theme leaves page colours alone', () => {
  assert.ok(!themeCss(DEFAULT_THEME).includes('--bg-mid'));
});

const contact = extra => ({ formMode: 'mailto', email: 'a@b.co', formKey: '', formEndpoint: '', ...extra });
const message = { name: 'N', email: 'n@x.co', project: 'A & B', message: 'hi' };

test('mailto delivery encodes the message and opens the email app', async () => {
  let opened = '';
  assert.equal(await deliver(contact(), message, url => { opened = url; }), 'mailto');
  assert.equal(opened, mailtoUrl('a@b.co', message));
  assert.ok(opened.includes('A%20%26%20B'));
});

test('form settings are validated', () => {
  assert.ok(formProblem(contact({ formMode: 'web3forms' })));
  assert.ok(formProblem(contact({ formMode: 'endpoint', formEndpoint: 'http://x.test/f' })));
  assert.equal(formProblem(contact({ formMode: 'endpoint', formEndpoint: 'https://x.test/f' })), '');
});

test('a refused message is an error, not a success', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{"success":false}'));
  await assert.rejects(deliver(contact({ formMode: 'web3forms', formKey: 'k' }), message, () => {}), /refused/);
});

test('replace changes text only, literally, in both languages', () => {
  const s = { en: { projects: [{ title: 'Old (1)', image: '/Old (1).png' }] }, ar: { nav: { name: 'old (1)' } }, reviews: { en: [], ar: [] } };
  assert.equal(findText(s, 'old (1)').length, 2);
  const out = replaceText(s, 'old (1)', '$& new');
  assert.equal(out.en.projects[0].title, '$& new');
  assert.equal(out.en.projects[0].image, '/Old (1).png');
  assert.equal(out.ar.nav.name, '$& new');
});

test('shape settings and custom fonts are emitted safely', () => {
  const css = themeCss({ ...DEFAULT_THEME, corners: 'square', spacing: 'airy', motion: 'reduced', displayFont: 'Lobster Two' });
  assert.ok(css.includes('Lobster Two') && css.includes('border-radius:0') && css.includes('1.35') && css.includes('animation-duration'));
  assert.ok(!themeCss({ ...DEFAULT_THEME, corners: '}x{' }).includes('}x{'));
});

test('health flags low contrast and never scores below zero', () => {
  assert.ok(colorWarnings({ text: '#777777', bg: '#777777' }).length > 0);
  assert.equal(score([{ weight: 500 }]), 0);
});

test('project helpers report gaps and fill only empty Arabic fields', () => {
  const en = { title: 'T', category: 'C', desc: 'D', image: '/a.png', tags: ['x'] };
  const ar = { title: 'ع', category: '', desc: '', tags: [] };
  assert.deepEqual(missingParts(en, ar), ['Arabic text']);
  const out = fillArabic({ en: { projects: [en] }, ar: { projects: [ar] } }, 0);
  assert.equal(out.ar.projects[0].title, 'ع');
  assert.equal(out.ar.projects[0].category, 'C');
  assert.deepEqual(missingParts(en, out.ar.projects[0]), []);
  assert.equal(titleFromFile('metrash_app-design (2).png'), 'Metrash App Design');
});

test('clicked text and images map back to their fields', () => {
  const s = { en: { text: { workHeading: 'Projects that\n*define* work' }, projects: [{ title: 'P', image: '/B/a.png' }] }, ar: { text: { workHeading: '' }, projects: [{ title: 'P', image: '/B/a.png' }] }, reviews: { en: [], ar: [] } };
  assert.deepEqual(locateText(s, 'PROJECTS THATDEFINE WORK', 'en'), [['en', 'text', 'workHeading']]);
  assert.deepEqual(locateImage(s, 'http://localhost/B/a.png', 'en'), [['en', 'projects', 0, 'image']]);
  assert.deepEqual(mirrorPath(['reviews', 'en', 0, 'text'], 'ar'), ['reviews', 'ar', 0, 'text']);
  const gaps = arabicGaps(s);
  assert.deepEqual(gaps.map(g => [g.path.at(-1), g.missing]), [['workHeading', true], ['title', false]]);
});

test('look-alike images are flagged and the first one is kept', () => {
  const picture = value => new Uint8Array(1000).fill(value);
  const edited = picture(200);
  edited.fill(0, 0, 20);
  assert.deepEqual(duplicateIndexes([picture(200), picture(201), edited, null, picture(10)]), [1]);
});

const seoState = seo => {
  const content = { nav: { name: 'A "B" </script>', subtitle: 'Designer' }, hero: { bio: 'Bio', roles: ['UI'], media: { type: 'image', src: 'asset:hero.jpg' } }, contact: { location: 'Doha' } };
  return { en: content, ar: content, seo };
};

test('share tags are written safely into the page', () => {
  const html = injectHead('<head><title>old</title></head>', seoState({ hideFromSearch: true }));
  assert.ok(!html.includes('<title>old') && html.includes('noindex'));
  assert.equal(html.match(/<\/script>/g).length, 1);
  assert.ok(html.includes('content="A &quot;B&quot;'));
  assert.ok(html.includes('og:image" content="https://abidsaif78.github.io/Portfolio-Website/hero.jpg'));
  assert.equal(absoluteUrl('data:image/png;base64,x', 'https://x.test/'), '');
});

test('suggestions raise the SEO score', () => {
  const before = seoChecks(seoState({}));
  const patch = Object.fromEntries(before.filter(c => !c.ok && c.suggest).map(c => [c.suggest.key, c.suggest.value]));
  assert.ok(seoScore(seoChecks(seoState(patch))) > seoScore(before));
});

test('projects fall into filter groups and three are featured', () => {
  assert.deepEqual(projectGroups({ category: 'Concept Project (Unofficial)', tags: ['UI/UX'] }), ['uiux', 'concepts']);
  assert.deepEqual(projectGroups({ category: 'Branding & Social Media', tags: [] }), ['social', 'branding']);
  assert.deepEqual(projectGroups({ category: 'Infographic Design' }), []);
  const list = [{ n: 1 }, { n: 2, featured: true }, { n: 3 }, { n: 4 }];
  assert.deepEqual(pickFeatured(list).map(p => p.n), [2]);
  assert.deepEqual(pickFeatured(list.map(p => ({ n: p.n }))).map(p => p.n), [1, 2, 3]);
});
