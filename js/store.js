// Everything a visitor adds lives in this browser only (localStorage). Nothing is sent anywhere.
import { today, add, dow, key } from './dates.js';
const KEY = 'glass-planner/v1';
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const us = /^en-(US|LR|MM)/i.test(navigator.language || '');
const h24 = (() => { try { return !new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12; } catch { return false; } })();
export const blank = () => ({
  v: 1, name: '', ready: false, example: false, made: today(),
  set: { sky: 'auto', h24, week: us ? 0 : 1, weight: us ? 'lb' : 'kg', water: us ? 'oz' : 'ml', dist: us ? 'mi' : 'km', rest: 90, alerts: false, calm: false },
  items: [], habits: [], goals: [], water: { goal: us ? 1893 : 2000, log: {} },
  plans: [], week: {}, workouts: {}, custom: [], focus: { len: 25, log: {}, run: null }, journal: {},
});
let S = blank(); const subs = new Set(); let past = []; let broken = false;
function fill(a, b) { for (const k in b) if (a[k] === undefined) a[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') fill(a[k], b[k]); return a; }
export function load() { try { const r = localStorage.getItem(KEY); if (r) S = fill(JSON.parse(r), blank()); } catch { broken = true; } return S; }
export const get = () => S;
export const canSave = () => !broken;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); broken = false; } catch { broken = true; } }
const tell = () => subs.forEach(f => f());
export const sub = f => { subs.add(f); return () => subs.delete(f); };
// change the planner; "silent" changes (typing, timers) are not steps for Undo
export function set(fn, { silent = false } = {}) {
  if (!silent) { past.push(JSON.stringify(S)); if (past.length > 40) past.shift(); }
  fn(S); save(); tell();
}
export const undoMark = () => past.length;
export function undo(to = past.length - 1) { if (to < 0 || !past[to]) return false; const run = S.focus.run; S = JSON.parse(past[to]); S.focus.run = run; past.length = to; save(); tell(); return true; }
export function replace(obj) { past.push(JSON.stringify(S)); S = fill(obj, blank()); save(); tell(); }
export function wipe() { past = []; S = blank(); try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } tell(); }
export const dump = () => JSON.stringify(S, null, 1);
// another tab changed the planner
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = fill(JSON.parse(e.newValue), blank()); tell(); } catch { /* keep what is here */ } } });

// ---- plans on days ----
export const onDay = (i, k) => i.repeat ? k >= i.date && !(i.until && k > i.until) && !i.skip?.[k] && (i.repeat.kind === 'daily' || i.repeat.days.includes(dow(k))) : i.date === k;
export const isDone = (i, k) => i.repeat ? !!i.doneOn?.[k] : !!i.done;
export const dayItems = (k, s = S) => s.items.filter(i => onDay(i, k)).sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : 0);
export function tick(id, k) { set(s => { const i = s.items.find(x => x.id === id); if (!i) return; if (i.repeat) { i.doneOn ||= {}; if (i.doneOn[k]) delete i.doneOn[k]; else i.doneOn[k] = 1; } else i.done = !i.done; }); }
// ---- habits ----
export const due = (h, k) => h.days.includes(dow(k));
export function streak(h, k = today()) {
  let n = 0, d = k; if (!h.log[d]) d = add(d, -1);
  for (let i = 0; i < 1500; i++) { if (due(h, d)) { if (!h.log[d]) break; n++; } else if (h.log[d]) n++; d = add(d, -1); if (d < h.made && !h.log[d]) break; }
  return n;
}
export function bestStreak(h) { const ks = Object.keys(h.log).sort(); if (!ks.length) return 0; let best = 0, n = 0, d = ks[0]; const end = today(); for (let i = 0; i < 4000 && d <= end; i++) { if (h.log[d]) { n++; best = Math.max(best, n); } else if (due(h, d) && d !== end) n = 0; d = add(d, 1); } return best; }
// ---- goals ----
export function goalProgress(g, s = S) {
  if (g.habit) { const h = s.habits.find(x => x.id === g.habit); if (h) { const n = Object.keys(h.log).filter(k => k >= g.made).length; const t = g.target?.n || 0; return { now: n, of: t, p: t ? Math.min(1, n / t) : 0, unit: g.target?.unit || 'times' }; } }
  if (g.target?.n) return { now: g.target.now || 0, of: g.target.n, p: Math.min(1, (g.target.now || 0) / g.target.n), unit: g.target.unit || '' };
  if (g.steps.length) { const n = g.steps.filter(x => x.done).length; return { now: n, of: g.steps.length, p: n / g.steps.length, unit: 'steps' }; }
  return { now: 0, of: 0, p: g.done ? 1 : 0, unit: '' };
}
