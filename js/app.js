import { html, render, useState, useEffect, useRef, useStore, useTick, useLens, Icon, Toast, PopHost, SheetHost, closePop, closeSheet, say, sheet } from './ui.js';
import * as D from './dates.js'; import * as St from './store.js'; import { onGo } from './router.js'; import { Sky, skyNow } from './sky.js'; import { fillExample } from './example.js';
import { Today } from './pages/today.js'; import { Week } from './pages/week.js'; import { Goals } from './pages/goals.js'; import { Habits } from './pages/habits.js'; import { Workout } from './pages/workout.js'; import { Focus, checkRun, left } from './pages/focus.js'; import { Journal } from './pages/journal.js'; import { Settings } from './pages/settings.js';
const P = [['today', 'Today', Today], ['week', 'Week', Week], ['goals', 'Goals', Goals], ['habits', 'Habits', Habits], ['workout', 'Workout', Workout], ['focus', 'Focus', Focus], ['journal', 'Journal', Journal], ['settings', 'Settings', Settings]];
const now = () => { const h = location.hash.slice(1); return P.some(p => p[0] === h) ? h : 'today'; };
St.load();
function Rail({ at }) {
  const ref = useRef(); useLens(ref, { bend: 40, band: 20, blur: 9 }); const i = P.findIndex(p => p[0] === at);
  return html`<nav class="rail glass" ref=${ref} aria-label="Planner"><i class=${'bead' + (i === 7 ? ' low' : '')} style=${`--i:${i}`}></i>${P.map(([k, t], n) => html`<a href=${'#' + k} class=${(k === at ? 'on ' : '') + (n === 7 ? 'low' : '')} aria-current=${k === at ? 'page' : undefined}><${Icon} n=${k} s=${23} /><span>${t}</span></a>`)}</nav>`;
}
function Tabs({ at }) {
  const T = ['today', 'week', 'workout', 'goals'], i = T.indexOf(at), m = c => html`<div class="more"><h2>More</h2><div class="more-g">${['habits', 'focus', 'journal', 'settings'].map(k => html`<a href=${'#' + k} onClick=${c}><${Icon} n=${k} s=${26} /><span>${P.find(p => p[0] === k)[1]}</span></a>`)}</div></div>`;
  return html`<nav class="tabs glass" aria-label="Planner"><i class="bead" style=${`--i:${i < 0 ? 4 : i}`}></i>${T.map(k => html`<a href=${'#' + k} class=${k === at ? 'on' : ''} aria-current=${k === at ? 'page' : undefined}><${Icon} n=${k} s=${23} /><span>${P.find(p => p[0] === k)[1]}</span></a>`)}<button type="button" class=${i < 0 ? 'on' : ''} onClick=${() => sheet(m, { label: 'More', cls: 'low' })}><${Icon} n=${i < 0 ? at : 'more'} s=${23} /><span>${i < 0 ? P.find(p => p[0] === at)[1] : 'More'}</span></button></nav>`;
}
function Welcome() {
  const [n, setN] = useState(''); const go = ex => { St.set(s => { s.name = n.trim(); if (ex) fillExample(s); s.ready = true; }, { silent: true }); location.hash = 'today'; };
  return html`<div class="welc"><form class="glass" onSubmit=${e => { e.preventDefault(); go(false); }}><h1>Your days, clear as glass</h1><p>Plans, goals, habits, workouts and a journal in one quiet place. Free, with no account.</p><label>What should it call you?<input class="field lg" autofocus value=${n} maxlength="30" onInput=${e => setN(e.target.value)} placeholder="Your name" autocomplete="given-name" /></label><div class="row"><button class="btn lamp lgb" type="submit">Start my planner</button><button type="button" class="btn quiet lgb" onClick=${() => go(true)}>Look around first</button></div><small class="dim">What you write stays in this browser. Nobody else can see it.</small></form></div>`;
}
function App() {
  const s = useStore(), [at, setAt] = useState(now()); useTick(30000); const main = useRef();
  const [, again] = useState(0); useEffect(() => { let w = innerWidth; const f = () => { if ([720, 900, 1100].some(b => (w < b) !== (innerWidth < b))) again(n => n + 1); w = innerWidth; }; addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  useEffect(() => { const f = () => { setAt(now()); closePop(); closeSheet(); main.current?.scrollTo?.(0, 0); scrollTo(0, 0); }; onGo(f); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { const k = e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.querySelector('.pop-w,.sheet-w')) return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); if (St.undo()) say('Undone'); } else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key >= '1' && e.key <= '8' && St.get().ready) location.hash = P[e.key - 1][0]; }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const run = s.focus.run, lamp = !!run && !run.held, sky = skyNow(), Pg = P.find(p => p[0] === at)[2];
  useEffect(() => { document.title = lamp ? document.title : `${at === 'today' ? 'Glass Planner' : P.find(p => p[0] === at)[1] + ' - Glass Planner'}`; }, [at, lamp]);
  return html`<${Sky} name=${sky} lamp=${lamp || (sky === 'night' && at !== 'focus') || !s.ready} calm=${s.set.calm} />${!s.ready ? html`<${Welcome} />` : html`<${Rail} at=${at} /><main ref=${main} key=${at} class=${'m-' + at}><${Pg} /></main><${Tabs} at=${at} />`}<${Toast} /><${SheetHost} /><${PopHost} />`;
}
// a slow computer gets simpler glass: count the frames while a screen slides in, and after three slow ones switch
let slow = 0; addEventListener('hashchange', () => {
  if (navigator.webdriver && !/[?]slow/.test(location.search) || document.documentElement.classList.contains('lite')) return; let n = 0; const t0 = performance.now();
  requestAnimationFrame(function f(t) { n++; if (t - t0 < 480) { requestAnimationFrame(f); return; } if (document.hidden) return; slow = n < 13 ? slow + 1 : Math.max(0, slow - 1); if (slow >= 3) document.documentElement.classList.add('lite'); });
});
// the focus timer and gentle reminders keep working on every screen
const told = new Set(); setInterval(() => {
  const s = St.get(), r = s.focus.run; if (r) { const d = checkRun(); if (d) note(d, 'Take a short break'); else if (!r.held) document.title = `${D.mmss(left(r))} focus`; }
  if (s.set.alerts) { const T = D.today(), t = D.hhmm(D.nowMin()); for (const i of St.dayItems(T)) if (i.time === t && !St.isDone(i, T) && !told.has(i.id + T)) { told.add(i.id + T); note(i.title, 'Starts now'); say(`Now: ${i.title}`); } }
}, 1000);
function note(t, body) { try { if (St.get().set.alerts && Notification.permission === 'granted' && document.hidden) new Notification(t, { body, icon: 'assets/icon-192.png' }); } catch { /* phones need the installed app for this */ } }
render(html`<${App} />`, document.getElementById('app'));
if (!St.canSave()) say('This browser blocks saving, so your planner will be gone when you close the page');
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
