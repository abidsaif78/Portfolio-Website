import { useSyncExternalStore } from 'react';

const KEY = 'portfolio-shortlist';
const listeners = new Set();
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter((x) => typeof x === 'string').slice(0, 12); } catch { return []; } };
let cache = read();

function write(ids) {
  cache = ids;
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* private mode: keep it in memory */ }
  listeners.forEach((fn) => fn());
}

export const toggleShortlist = (id) => write(cache.includes(id) ? cache.filter((x) => x !== id) : [...cache, id].slice(-12));
export const clearShortlist = () => write([]);
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useShortlist = () => useSyncExternalStore(subscribe, () => cache);

export const shareUrl = (ids) => `${window.location.origin}${window.location.pathname}?shortlist=${ids.map(encodeURIComponent).join(',')}`;
