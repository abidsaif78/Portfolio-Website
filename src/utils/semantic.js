// One small in-browser model (all-MiniLM-L6-v2, ~23 MB) shared by the job-fit matcher, the chat's
// grounded answers and the palette's related results. It only ranks text that is already on the site,
// so it never invents anything. If the model cannot load, a keyword score keeps everything working.

const MODEL = 'Xenova/all-MiniLM-L6-v2';
const STUDY = ['role', 'problem', 'solution', 'process', 'result', 'metrics', 'evidence'];
const STOP = new Set('a an the and or of to for in on at with by from is are was were be as it its this that these those you your we our they their i my me will can must should have has had not but if than then so such also into over under about across per via'.split(' '));

const clean = (s) => String(s || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
const lines = (s) => String(s || '').split('\n').map(clean).filter(Boolean);
export const shortName = (title) => clean(title).split(/[:：]/)[0].trim();

let extractorPromise = null;
let status = 'idle';
const cache = new Map();

export const modelStatus = () => status;

function loadExtractor(onProgress) {
  if (!extractorPromise) {
    status = 'loading';
    extractorPromise = import('@huggingface/transformers')
      .then(({ pipeline }) => pipeline('feature-extraction', MODEL, { dtype: 'q8', progress_callback: onProgress }))
      .then((fn) => { status = 'ready'; return fn; })
      .catch((err) => { status = 'failed'; extractorPromise = null; throw err; });
  }
  return extractorPromise;
}

async function embed(texts, onProgress) {
  const need = [...new Set(texts)].filter((t) => !cache.has(t));
  if (need.length) {
    const fn = await loadExtractor(onProgress);
    for (let i = 0; i < need.length; i += 16) {
      const batch = need.slice(i, i + 16);
      const out = await fn(batch, { pooling: 'mean', normalize: true });
      const dim = out.dims[1];
      batch.forEach((t, k) => cache.set(t, out.data.slice(k * dim, (k + 1) * dim)));
    }
  }
  return texts.map((t) => cache.get(t));
}

const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * b[i]; return s; };
const words = (s) => clean(s).toLowerCase().split(/[^a-z0-9+%]+/).filter((w) => w.length > 2 && !STOP.has(w));
const lexical = (a, b) => { const x = new Set(words(a)); const y = words(b); return x.size && y.length ? y.filter((w) => x.has(w)).length / Math.sqrt(x.size * y.length) : 0; };

/** Every passage of site content that can be quoted back: one per project line, job, service and bio. */
export function buildPassages(content) {
  const out = [];
  const add = (ref, quote, text) => { if (quote && (quote.length >= 28 || /\d/.test(quote))) out.push({ ref, quote, text: text || quote }); };
  (content?.projects || []).filter((p) => !p.hidden).forEach((p) => {
    const name = shortName(p.title);
    const ref = { type: 'project', id: p.id, title: p.kind === 'concept' ? `${name} (concept)` : name };
    add(ref, clean(p.desc), `${name}. ${clean(p.desc)}`);
    STUDY.forEach((k) => lines(p[k]).forEach((l) => add(ref, l.replace(/\s*\|\s*/, ' · '), `${name} ${k}: ${l.replace('|', ' ')}`)));
  });
  (content?.experience || []).forEach((j) => {
    add({ type: 'job', id: j.company, title: `${j.role}, ${j.company}` }, clean(j.desc), `${j.role} at ${j.company}. ${clean(j.desc)}`);
  });
  (content?.services || []).forEach((s) => add({ type: 'service', id: 'services', title: s.title }, clean(s.desc), `${s.title}. ${clean(s.desc)}`));
  add({ type: 'about', id: 'about', title: 'About' }, clean(content?.text?.aboutSecond), clean(content?.text?.aboutSecond));
  return out;
}

async function scoreMatrix(queries, passages, onProgress) {
  try {
    const [qv, pv] = await Promise.all([embed(queries, onProgress), embed(passages.map((p) => p.text), onProgress)]);
    return qv.map((q) => pv.map((p) => dot(q, p)));
  } catch {
    return queries.map((q) => passages.map((p) => lexical(q, p.text) * 0.9));
  }
}

const refKey = (r) => `${r.type}:${r.id}`;

/** Top matches for one question or phrase, best passage per source. */
export async function search(query, content, { limit = 4, onProgress } = {}) {
  const passages = buildPassages(content);
  const [row] = await scoreMatrix([clean(query)], passages, onProgress);
  const best = new Map();
  row.forEach((score, i) => { const k = refKey(passages[i].ref); if (!best.has(k) || best.get(k).score < score) best.set(k, { ref: passages[i].ref, quote: passages[i].quote, score }); });
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Splits a pasted job description into readable chunks (bullets, sentences), merged to a useful size. */
export function chunkJob(text) {
  const parts = String(text || '').split(/\n+|(?<=[.;!?])\s+/).map(clean).filter((s) => s.length > 3);
  // A short first line with no full stop is the job title, not a requirement.
  if (parts.length > 3 && parts[0].length < 80 && !/[.;!?]$/.test(parts[0])) parts.shift();
  const out = []; let cur = '';
  parts.forEach((s) => { cur = cur ? `${cur} ${s}` : s; if (cur.length >= 36) { out.push(cur.slice(0, 400)); cur = ''; } });
  if (cur.length > 20) out.push(cur.slice(0, 400));
  return out.slice(0, 14);
}

const band = (s) => (s >= 0.46 ? 'Strong match' : s >= 0.37 ? 'Good match' : 'Partial match');
const COVERED = 0.5;
const PARTIAL = 0.4;

/**
 * How well each project and job covers a job description, with the line that backs each point,
 * plus a requirement-by-requirement check that says plainly which asks the site does not evidence.
 */
export async function matchJob(jobText, content, { onProgress } = {}) {
  const needs = chunkJob(jobText);
  if (!needs.length) return { results: [], coverage: [] };
  const passages = buildPassages(content);
  const matrix = await scoreMatrix(needs, passages, onProgress);
  const groups = new Map();
  passages.forEach((p, j) => {
    const k = refKey(p.ref);
    if (!groups.has(k)) groups.set(k, { ref: p.ref, idx: [] });
    groups.get(k).idx.push(j);
  });
  const best = (i, idx) => idx.reduce((m, j) => (matrix[i][j] > m.s ? { s: matrix[i][j], j } : m), { s: -1, j: -1 });
  const scored = [...groups.values()].filter((g) => g.ref.type === 'project' || g.ref.type === 'job').map((g) => {
    const pairs = needs.map((need, i) => { const b = best(i, g.idx); return { need, proof: passages[b.j].quote, s: b.s }; });
    const score = pairs.reduce((a, p) => a + p.s, 0) / pairs.length;
    return { ref: g.ref, score, label: band(score), pairs: pairs.sort((a, b) => b.s - a.s).filter((p, i, all) => all.findIndex((q) => q.proof === p.proof) === i).slice(0, 2) };
  });
  const ranked = scored.filter((r) => r.ref.type === 'project').sort((a, b) => b.score - a.score);
  const projects = ranked.slice(0, 3);
  const jobs = scored.filter((r) => r.ref.type === 'job').sort((a, b) => b.score - a.score).slice(0, 1);
  const all = passages.map((_, j) => j);
  const coverage = needs.map((need, i) => {
    const b = best(i, all);
    return { need, s: b.s, state: b.s >= COVERED ? 'covered' : b.s >= PARTIAL ? 'partial' : 'gap', proof: passages[b.j].quote, ref: passages[b.j].ref };
  });
  return { results: [...projects, ...jobs], coverage, ranking: ranked.map((r) => r.ref.id) };
}

export function openRef(ref) {
  if (ref.type === 'project') window.location.hash = `project=${ref.id}`;
  else document.getElementById(ref.type === 'job' ? 'experience' : ref.id)?.scrollIntoView({ behavior: 'smooth' });
}
