// Exercises, the muscles they work, and the maths for sets.
import { get } from './store.js'; import { today, add, weekOf, dow, mmss } from './dates.js';
const L = (n, main, help = [], alias = [], kind = 'w') => ({ n, main, help, alias, kind });
export const MUSCLES = { chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Sides', traps: 'Traps', lats: 'Lats', upperback: 'Upper back', lowerback: 'Lower back', glutes: 'Glutes', quads: 'Quads', hams: 'Hamstrings', calves: 'Calves' };
export const LIFTS = [
  L('Bench press', ['chest'], ['shoulders', 'triceps'], ['bench', 'flat bench', 'bp']), L('Incline bench press', ['chest'], ['shoulders', 'triceps'], ['incline bench', 'incline']), L('Dumbbell press', ['chest'], ['shoulders', 'triceps'], ['db press', 'dumbbell bench']),
  L('Incline dumbbell press', ['chest'], ['shoulders', 'triceps'], ['incline db press', 'incline db']), L('Chest fly', ['chest'], ['shoulders'], ['fly', 'flys', 'flyes', 'cable fly', 'pec deck']), L('Push-up', ['chest'], ['triceps', 'shoulders', 'abs'], ['pushup', 'pushups', 'push up', 'push ups', 'push-ups'], 'b'), L('Dip', ['chest', 'triceps'], ['shoulders'], ['dips'], 'b'),
  L('Overhead press', ['shoulders'], ['triceps', 'traps'], ['ohp', 'press', 'shoulder press', 'military press']), L('Dumbbell shoulder press', ['shoulders'], ['triceps'], ['db shoulder press']), L('Lateral raise', ['shoulders'], ['traps'], ['lateral raises', 'side raise', 'laterals', 'lat raise']), L('Front raise', ['shoulders'], [], ['front raises']), L('Rear delt fly', ['shoulders', 'upperback'], [], ['reverse fly', 'rear delts']), L('Face pull', ['upperback'], ['shoulders', 'traps'], ['face pulls']),
  L('Triceps pushdown', ['triceps'], [], ['pushdown', 'pushdowns', 'tricep pushdown', 'rope pushdown']), L('Skull crusher', ['triceps'], [], ['skull crushers', 'skullcrusher']), L('Overhead triceps extension', ['triceps'], [], ['tricep extension', 'triceps extension']), L('Close-grip bench press', ['triceps'], ['chest', 'shoulders'], ['close grip bench']),
  L('Pull-up', ['lats'], ['biceps', 'upperback', 'forearms'], ['pullup', 'pullups', 'pull up', 'pull ups', 'pull-ups'], 'b'), L('Chin-up', ['lats', 'biceps'], ['upperback', 'forearms'], ['chinup', 'chinups', 'chin up', 'chin ups', 'chin-ups'], 'b'), L('Lat pulldown', ['lats'], ['biceps', 'upperback'], ['pulldown', 'pulldowns', 'lat pull down']), L('Barbell row', ['upperback', 'lats'], ['biceps', 'lowerback'], ['row', 'rows', 'bent over row', 'bb row']), L('Dumbbell row', ['lats', 'upperback'], ['biceps'], ['db row', 'one arm row']), L('Seated cable row', ['upperback', 'lats'], ['biceps'], ['cable row', 'seated row']), L('Shrug', ['traps'], ['forearms'], ['shrugs']),
  L('Biceps curl', ['biceps'], ['forearms'], ['curl', 'curls', 'bicep curl', 'barbell curl', 'dumbbell curl', 'db curl']), L('Hammer curl', ['biceps', 'forearms'], [], ['hammer curls', 'hammers']), L('Preacher curl', ['biceps'], ['forearms'], ['preacher']), L('Wrist curl', ['forearms'], [], ['wrist curls']), L('Farmer carry', ['forearms', 'traps'], ['abs'], ['farmer walk', 'farmers walk', 'farmers carry']),
  L('Squat', ['quads', 'glutes'], ['hams', 'lowerback'], ['squats', 'back squat']), L('Front squat', ['quads'], ['glutes', 'abs'], []), L('Goblet squat', ['quads', 'glutes'], ['abs'], ['goblet']), L('Bodyweight squat', ['quads', 'glutes'], ['hams'], ['air squat', 'air squats', 'bodyweight squats'], 'b'), L('Leg press', ['quads', 'glutes'], ['hams'], []), L('Leg extension', ['quads'], [], ['leg extensions']), L('Lunge', ['quads', 'glutes'], ['hams'], ['lunges', 'walking lunge']), L('Bulgarian split squat', ['quads', 'glutes'], ['hams'], ['split squat', 'split squats', 'bss']),
  L('Deadlift', ['hams', 'glutes', 'lowerback'], ['traps', 'forearms', 'lats'], ['deadlifts', 'dl']), L('Romanian deadlift', ['hams', 'glutes'], ['lowerback'], ['rdl', 'rdls']), L('Leg curl', ['hams'], [], ['leg curls', 'hamstring curl']), L('Hip thrust', ['glutes'], ['hams'], ['hip thrusts', 'glute bridge']), L('Back extension', ['lowerback'], ['glutes', 'hams'], ['back extensions', 'hyperextension'], 'b'), L('Calf raise', ['calves'], [], ['calf raises', 'calves']),
  L('Plank', ['abs'], ['obliques', 'shoulders'], ['planks'], 't'), L('Side plank', ['obliques'], ['abs'], [], 't'), L('Sit-up', ['abs'], ['obliques'], ['situp', 'situps', 'sit up', 'sit ups', 'sit-ups'], 'b'), L('Crunch', ['abs'], [], ['crunches'], 'b'), L('Hanging leg raise', ['abs'], ['forearms'], ['leg raise', 'leg raises'], 'b'), L('Russian twist', ['obliques'], ['abs'], ['russian twists', 'twists'], 'b'), L('Mountain climber', ['abs'], ['shoulders', 'quads'], ['mountain climbers'], 'b'), L('Burpee', ['quads', 'chest'], ['shoulders', 'abs', 'triceps'], ['burpees'], 'b'), L('Jump rope', ['calves'], ['shoulders', 'forearms'], ['skipping'], 't'), L('Kettlebell swing', ['glutes', 'hams'], ['lowerback', 'shoulders'], ['kb swing', 'swings', 'kettlebell swings']),
  L('Run', ['quads', 'calves'], ['hams', 'glutes'], ['running', 'ran', 'jog', 'easy run'], 'c'), L('Ride', ['quads'], ['calves', 'glutes'], ['bike', 'cycling', 'cycle'], 'c'), L('Walk', ['calves'], ['quads'], ['walking'], 'c'), L('Swim', ['lats', 'shoulders'], ['abs', 'triceps'], ['swimming'], 'c'), L('Rowing machine', ['lats', 'quads'], ['upperback', 'biceps'], ['erg', 'rower'], 'c'),
];
export const all = () => [...LIFTS, ...get().custom];
export const find = n => all().find(x => x.n === n) || { n, main: [], help: [], alias: [], kind: 'w' };
export function match(q) {
  q = q.toLowerCase().trim(); if (!q) return null; const A = all();
  return A.find(x => x.n.toLowerCase() === q || x.alias.includes(q)) || A.find(x => x.n.toLowerCase().startsWith(q)) || A.find(x => x.alias.some(a => a.startsWith(q))) || (q.length > 2 && A.find(x => x.n.toLowerCase().includes(q))) || null;
}
export const suggest = q => { q = q.toLowerCase().trim(); const A = all(); if (!q) return A.slice(0, 60); const sc = x => { const n = x.n.toLowerCase(); return x.alias.includes(q) || n === q ? 0 : n.startsWith(q) ? 1 : x.alias.some(a => a.startsWith(q)) ? 2 : n.includes(q) ? 3 : x.main.some(m => MUSCLES[m].toLowerCase().startsWith(q)) ? 4 : 9; }; return A.map(x => [sc(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
// weights are kept in kg, distances in km; shown in the visitor's own units
const LB = 2.2046226;
export const showW = kg => { const u = get().set.weight; const v = u === 'lb' ? kg * LB : kg; return +(Math.round(v * 4) / 4).toFixed(2); };
export const toKg = v => get().set.weight === 'lb' ? v / LB : v;
export const stepW = () => toKg(get().set.weight === 'lb' ? 5 : 2.5);
export const showD = km => +(get().set.dist === 'mi' ? km / 1.609344 : km).toFixed(2);
export const toKm = v => get().set.dist === 'mi' ? v * 1.609344 : v;
export const setText = (s, kind) => { const U = get().set; return kind === 'c' ? [s.d ? `${showD(s.d)} ${U.dist}` : '', s.t ? mmss(s.t) : ''].filter(Boolean).join(' in ') || 'Not logged' : kind === 't' ? mmss(s.t || 0) : kind === 'b' ? (s.w ? `${s.r} reps +${showW(s.w)} ${U.weight}` : `${s.r} reps`) : `${showW(s.w)} ${U.weight} × ${s.r}`; };
export function parseSet(text) {
  const t = text.trim().toLowerCase().replace(/×/g, 'x'); if (!t) return null;
  const m = t.match(/^([a-z][a-z\-' ]*?)(?=\s*\d|$)(.*)$/); if (!m) return { say: 'Start with the exercise, like bench 60 x 8' };
  const x = match(m[1]); let r = m[2].trim();
  if (!x) return { say: `I don't know "${m[1].trim()}" yet. Add it under your list first.`, unknown: m[1].trim() };
  if (x.kind === 'c') {
    const d = r.match(/(\d+(?:[.,]\d+)?)\s*(km|k|mi|miles?|m)?\b(?!:)/), tm = r.match(/(\d+):(\d{2})(?::(\d{2}))?|(\d+)\s*(?:min|m(?=\s|$)|minutes)/);
    let km = 0; if (d && !(tm && tm.index === d.index)) { const v = +d[1].replace(',', '.'); km = /^k/.test(d[2] || '') ? v : /^mi/.test(d[2] || '') ? v * 1.609344 : d[2] === 'm' ? v / 1000 : toKm(v); }
    let s = 0; if (tm) s = tm[4] ? tm[4] * 60 : tm[3] ? tm[1] * 3600 + tm[2] * 60 + +tm[3] : tm[1] * 60 + +tm[2];
    return km || s ? { x, sets: [{ d: km, t: s }] } : { x, say: `${x.n}: add the distance and time, like ${x.n.toLowerCase()} 5 km 24:10` };
  }
  if (x.kind === 't') { const tm = r.match(/(\d+):(\d{2})/), q = r.match(/(\d+)\s*(s|sec|m|min)?/); const s = tm ? tm[1] * 60 + +tm[2] : q ? q[1] * (/^m/.test(q[2] || '') ? 60 : 1) : 0; return s ? { x, sets: [{ t: s }] } : { x, say: `${x.n}: add the time, like ${x.n.toLowerCase()} 45s` }; }
  const n = r.match(/^(\d+(?:[.,]\d+)?)\s*(kg|kgs|lb|lbs|pounds?)?\s*(?:x|by|for|,|\s)?\s*(\d+)?\s*(?:reps?)?\s*(?:x\s*(\d+))?/);
  if (!n) return { x, say: x.kind === 'b' ? `${x.n}: add the reps, like ${x.n.toLowerCase()} 15` : `${x.n}: add the weight, like ${x.n.toLowerCase()} ${get().set.weight === 'lb' ? '135' : '60'} x 8` };
  const a = +n[1].replace(',', '.');
  if (x.kind === 'b' && !n[2] && (!n[3] || true)) { const cnt = n[3] ? Math.min(12, +n[3]) : 1; return { x, sets: Array.from({ length: cnt }, () => ({ w: 0, r: a })) }; }
  if (!n[3]) return { x, say: `${x.n} at ${n[1]}: add the reps, like ${x.n.toLowerCase()} ${n[1]} x 8` };
  const kg = n[2] ? (/^k/.test(n[2]) ? a : a / LB) : toKg(a);
  return { x, sets: Array.from({ length: Math.min(12, +(n[4] || 1)) }, () => ({ w: kg, r: +n[3] })) };
}
const better = (a, b, kind) => !b ? true : kind === 'c' ? (a.d >= b.d * .995 && b.d && a.d ? (a.d > b.d * 1.005 ? true : a.t && b.t && a.t < b.t) : a.d > b.d) : kind === 't' ? a.t > b.t : a.w > b.w + .01 || (Math.abs(a.w - b.w) <= .01 && a.r > b.r);
export function best(name, before = '9999', s = get()) { const kind = find(name).kind; let b = null; for (const d of Object.keys(s.workouts).sort()) { if (d >= before) break; for (const e of s.workouts[d].ex) if (e.n === name) for (const q of e.sets) if (q.done && better(q, b, kind)) b = { ...q, day: d }; } return b; }
export const isBest = (q, name, day) => { const b = best(name, day); return !!b && better(q, b, find(name).kind); };
export const last = (name, before) => { for (const d of Object.keys(get().workouts).filter(d => d < before).sort().reverse()) { const e = get().workouts[d].ex.find(x => x.n === name && x.sets.some(q => q.done)); if (e) return { day: d, sets: e.sets.filter(q => q.done) }; } return null; };
export function muscles(days, s = get(), planned) { const m = {}; const put = (e, n) => { const x = find(e.n); x.main.forEach(k => m[k] = (m[k] || 0) + n); x.help.forEach(k => m[k] = (m[k] || 0) + n * .5); }; for (const d of days) for (const e of (planned || s.workouts[d])?.ex || []) put(e, planned ? e.sets.length : e.sets.filter(q => q.done).length); return m; }
export const glow = (m, full = 6) => Object.fromEntries(Object.entries(m).filter(x => x[1] > 0).map(([k, n]) => [k, Math.min(1, .34 + .66 * (n / full))]));
export const volume = days => days.reduce((a, d) => a + (get().workouts[d]?.ex || []).reduce((b, e) => b + e.sets.reduce((c, q) => c + (q.done && q.w ? q.w * q.r : 0), 0), 0), 0);
export const planFor = k => get().plans.find(p => p.id === get().week[dow(k)]);
const zero = { get w() { return { w: toKg(get().set.weight === 'lb' ? 45 : 20), r: 8 }; }, b: { w: 0, r: 10 }, t: { t: 45 }, c: { d: 0, t: 0 } };
export function draftSets(name, n, day) { const l = last(name, day), k = find(name).kind; return Array.from({ length: n }, (_, i) => ({ ...(l ? strip(l.sets[Math.min(i, l.sets.length - 1)]) : zero[k]) })); }
const strip = q => { const { done, ...r } = q; delete r.day; return r; };
export function workoutOn(k) { const s = get(); if (s.workouts[k]) return s.workouts[k]; const p = planFor(k); return p ? { name: p.name, ex: p.ex.map(e => ({ n: e.n, sets: draftSets(e.n, e.sets, k) })) } : null; }
export const count = w => ({ done: w.ex.reduce((a, e) => a + e.sets.filter(q => q.done).length, 0), all: w.ex.reduce((a, e) => a + e.sets.length, 0) });
const P = (name, ...ex) => ({ name, ex: ex.map(([n, sets]) => ({ n, sets })) });
export const STARTERS = [
  { id: 'gym3', t: 'Push, pull, legs', d: 'Gym, 3 days a week', week: { 1: 0, 3: 1, 5: 2 }, plans: [P('Push day', ['Bench press', 4], ['Overhead press', 3], ['Incline dumbbell press', 3], ['Lateral raise', 2], ['Triceps pushdown', 2]), P('Pull day', ['Deadlift', 3], ['Lat pulldown', 3], ['Seated cable row', 3], ['Face pull', 2], ['Biceps curl', 2]), P('Leg day', ['Squat', 4], ['Romanian deadlift', 3], ['Leg press', 3], ['Leg curl', 2], ['Calf raise', 3])] },
  { id: 'full', t: 'Whole body', d: 'Gym, 2 days a week', week: { 2: 0, 5: 1 }, plans: [P('Whole body A', ['Squat', 3], ['Bench press', 3], ['Seated cable row', 3], ['Plank', 2]), P('Whole body B', ['Deadlift', 3], ['Overhead press', 3], ['Lat pulldown', 3], ['Hanging leg raise', 2])] },
  { id: 'home', t: 'No equipment', d: 'At home, 3 days a week', week: { 1: 0, 3: 1, 6: 0 }, plans: [P('Home strength', ['Push-up', 3], ['Bodyweight squat', 3], ['Plank', 3], ['Lunge', 2]), P('Home sweat', ['Burpee', 3], ['Mountain climber', 3], ['Sit-up', 3], ['Jump rope', 2])] },
  { id: 'run', t: 'Start running', d: 'Outside, 3 days a week', week: { 2: 0, 4: 0, 0: 1 }, plans: [P('Easy run', ['Run', 1]), P('Long run', ['Run', 1], ['Calf raise', 2])] },
];
