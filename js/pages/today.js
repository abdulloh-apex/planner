import { html, useState, useEffect, useRef, useStore, useTick, useLens, Icon, Tick, Figure, Glass, Ring, pop, sheet, act, say, TimePick, DatePick, reduce } from '../ui.js';
import * as D from '../dates.js'; import * as St from '../store.js'; import { parseDay, repeatText } from '../parse.js';
import * as Lf from '../lifts.js'; import { ItemForm } from './item.js'; import { left, toggleRun, setLen } from './focus.js'; import { go } from '../router.js';

const hello = n => { const h = new Date().getHours(), g = h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; return n ? `${g}, ${n}` : g; };
const WL = { oz: 29.5735, ml: 1 };
export const showWater = (ml, u) => u === 'oz' ? Math.round(ml / WL.oz) : Math.round(ml);

// one box that turns a sentence into plans
export function OneLine({ day, setDay, compact }) {
  const s = useStore(), [t, setT] = useState(''), [ov, setOv] = useState({}), [mic, setMic] = useState(false), box = useRef(), list = useRef(), inp = useRef(); useLens(box, { bend: 60, band: 26, blur: 9 });
  const rows = t.trim() ? parseDay(t, { h24: s.set.h24 }).map((p, i) => ({ ...p, ...(/\b(today|tonight)\b/i.test(t) || p.repeat || p.date !== D.today() ? {} : day && day !== D.today() ? { date: day } : {}), ...ov[`${i}:${p.title}`], k: `${i}:${p.title}` })) : [];
  const edit = (r, v) => setOv(o => ({ ...o, [r.k]: { ...o[r.k], ...v } }));
  useEffect(() => { const k = e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); inp.current?.focus(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const addAll = e => {
    e?.preventDefault(); if (!rows.length) { inp.current.focus(); return; }
    const from = [...list.current.querySelectorAll('.pv')].map(x => x.getBoundingClientRect()); const made = rows.map(r => ({ id: St.uid(), title: r.title, date: r.date, time: r.time || null, dur: r.dur || null, repeat: r.repeat || null, done: false }));
    act(q => { q.items.push(...made); }, `Added ${made.length} ${made.length === 1 ? 'thing' : 'things'}`); setT(''); setOv({});
    fly(made, from, day);
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const talk = () => { if (mic) { mic.stop?.(); return; } const r = new SR(); r.lang = navigator.language || 'en-US'; r.interimResults = true; r.onresult = e => setT([...e.results].map(x => x[0].transcript).join(' ')); r.onend = () => { setMic(false); inp.current?.focus(); }; r.onerror = e => { setMic(false); if (e.error === 'not-allowed') say('Allow the microphone in your browser to speak your day'); }; r.start(); setMic(r); };
  return html`<form class=${'one' + (compact ? ' compact' : '')} onSubmit=${addAll}>
    <div class="one-box glass" ref=${box}><input ref=${inp} value=${t} onInput=${e => setT(e.target.value)} placeholder=${mic ? 'Listening' : innerWidth < 720 ? 'gym at 8, call Sam' : 'Try "gym at 8, call Sam tomorrow"'} aria-label="Type your day in one line, like gym at 8, call Sam tomorrow" autocomplete="off" enterkeyhint="done" />
      ${SR && html`<button type="button" class=${'ib' + (mic ? ' live' : '')} aria-label=${mic ? 'Stop listening' : 'Speak your day'} onClick=${talk}><${Icon} n="mic" s=${19} /></button>`}<button class="btn" type="submit">Add</button></div>
    <div class="pvs" ref=${list}>${rows.map((r, i) => html`<div class="pv" key=${i}><b>${r.title}</b>
      <button type="button" class="chip" onClick=${e => pop(e.currentTarget, c => html`<${DatePick} value=${r.date} close=${c} onPick=${v => edit(r, { date: v })} />`, { label: 'Pick a day' })}>${r.repeat ? repeatText(r.repeat) : D.near(r.date)}</button>
      <button type="button" class=${'chip' + (r.time ? '' : ' ghost') + (r.guess ? ' ask' : '')} onClick=${e => pop(e.currentTarget, c => html`<${TimePick} value=${r.time} guess=${r.guess} close=${c} onPick=${v => edit(r, { time: v, guess: false })} />`, { label: 'Pick a time' })}>${r.time ? D.clock(r.time, s.set.h24) + (r.guess ? '?' : '') : 'Add time'}</button>${r.dur && html`<span class="dim">${D.lenText(r.dur)}</span>`}</div>`)}</div>
  </form>`;
}
function fly(made, from, day) {
  if (reduce()) return;
  requestAnimationFrame(() => made.forEach((m, i) => {
    const r = from[i]; if (!r) return; const cell = document.querySelector(`[data-day="${m.date}"]`), card = document.querySelector('[data-land]'), to = (m.date === day && card ? card : cell || document.querySelector('[data-strip]') || card)?.getBoundingClientRect(); if (!to || to.top > innerHeight) return;
    const c = document.createElement('div'); c.className = 'flychip'; c.textContent = m.title; c.style.left = r.left + 'px'; c.style.top = r.top + 'px'; document.body.append(c); const dx = to.left + Math.min(60, to.width / 2) - r.left, dy = to.top + Math.min(54, to.height / 2) - r.top;
    c.animate([{ transform: 'translate(0,0) scale(1)', opacity: .2 }, { transform: 'translate(0,-10px) scale(1.06)', opacity: 1, offset: .18 }, { transform: `translate(${dx * .55 + 40}px,${dy * .42 - 30}px) scale(1.02)`, opacity: 1, offset: .6, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0 }], { duration: 760, delay: i * 90, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }).onfinish = () => { c.remove(); const el = m.date === day ? card : cell; el?.animate([{ boxShadow: '0 0 0 0 rgba(255,197,110,.0)' }, { boxShadow: '0 0 34px 2px rgba(255,197,110,.45)' }, { boxShadow: '0 0 0 0 rgba(255,197,110,0)' }], { duration: 620 }); };
  }));
}

export const openItem = (id, k) => sheet(c => html`<${ItemForm} id=${id} day=${k} close=${c} />`, { label: 'Change this plan' });
export function DayList({ k, empty }) {
  const s = useStore(); useTick(30000); const L = St.dayItems(k), T = D.today(), now = D.hhmm(D.nowMin()), box = useRef(); const nowAt = k === T ? L.findIndex(i => !i.time || i.time > now) : -1; const pos = nowAt < 0 ? L.filter(i => i.time).length : nowAt;
  useEffect(() => { // open on the first thing still to do around now, always with a whole row at the top
    const b = box.current, n = b?.querySelector('.nowline'); if (!n || b.scrollHeight <= b.clientHeight + 4) return; const R = [...b.children], z = R[0].offsetTop, top = x => x.offsetTop - z, open = R.find(x => x !== n && !x.classList.contains('done')), i = R.indexOf(n);
    const want = Math.min(open && top(n) - top(open) >= 0 && top(n) - top(open) < b.clientHeight * .6 ? top(open) : top(R[Math.max(0, i - 1)]), b.scrollHeight - b.clientHeight); b.scrollTop = Math.max(...R.map(top).filter(y => y <= want), 0); }, [k, L.length]);
  if (!L.length) return html`<p class="empty">${empty}</p>`; const line = html`<li class="nowline" key="now"><span>Now</span><i></i><time>${D.clock(now, s.set.h24)}</time></li>`;
  return html`<ul class="list fade" ref=${box}>${L.map((i, n) => html`${k === T && n === pos && L.some(x => x.time) && line}<li key=${i.id} class=${St.isDone(i, k) ? 'done' : ''}><${Tick} on=${St.isDone(i, k)} label=${`${i.title}, done`} onClick=${() => St.tick(i.id, k)} /><button type="button" class="nm" onClick=${() => openItem(i.id, k)}><span>${i.title}</span>${i.repeat && html`<${Icon} n="repeat" s=${13} />`}</button><time>${D.clock(i.time, s.set.h24)}</time></li>`)}${k === T && pos === L.length && L.some(x => x.time) && line}</ul>`;
}
export function PlansCard({ k }) {
  const s = useStore(), T = D.today(), L = St.dayItems(k), done = L.filter(i => St.isDone(i, k)).length; const y = D.add(T, -1), late = k === T ? s.items.filter(i => !i.repeat && !i.done && i.date < T && i.date >= D.add(T, -7)) : [];
  return html`<section class="card glass c-plans" data-land aria-label="Plans"><header><h2>${D.near(k)}</h2><span class="dim">${L.length ? `${done} of ${L.length} done` : ''}</span></header><${DayList} k=${k} empty=${k === T ? 'Nothing planned yet. Type your day in the box above.' : 'Nothing planned for this day yet.'} />
    ${late.length > 0 && html`<button type="button" class="late" onClick=${() => act(q => { q.items.forEach(i => { if (late.some(x => x.id === i.id)) i.date = T; }); }, `Moved ${late.length} to today`)}>${late.length} left from ${late.every(i => i.date === y) ? 'yesterday' : 'this week'}. <u>Move to today</u></button>`}</section>`;
}
function WorkoutCard({ k }) {
  useStore(); const w = Lf.workoutOn(k), n = w && Lf.count(w); const lit = w ? Lf.glow(n.done ? Lf.muscles([k]) : Lf.muscles([k], undefined, w), n.done ? 5 : 9) : {}; const back = w && !n.done && ['lats', 'upperback', 'hams', 'glutes'].some(m => (lit[m] || 0) > .55) && !(lit.chest > .5 || lit.quads > .6);
  return html`<section class="card glass c-work" aria-label="Workout"><div class="stand"><${Figure} view=${back ? 'back' : 'front'} map=${lit} height=${302} label="Body with today's muscles lit" /></div><div class="cw-t"><h2>Workout</h2>${w ? html`<b class="big">${w.name}</b><span class="dim">${w.fin ? 'Finished' : n.done ? `${n.done} of ${n.all} sets` : `${n.all} ${n.all === 1 ? 'set' : 'sets'}`}</span>` : html`<b class="big">${St.get().plans.length ? 'Rest day' : 'No plan yet'}</b><span class="dim">${St.get().plans.length ? 'Muscles grow today' : 'Pick one in a minute'}</span>`}<button type="button" class="btn lamp" onClick=${() => go('workout')}>${w ? (w.fin ? 'See it' : n.done ? 'Continue' : 'Start') : St.get().plans.length ? 'Train anyway' : 'Pick a plan'}</button></div></section>`;
}
function WaterCard({ k }) {
  const s = useStore(), u = s.set.water, n = s.water.log[k] || 0, step = u === 'oz' ? [8, 16] : [250, 500]; const put = v => act(q => { q.water.log[k] = Math.max(0, (q.water.log[k] || 0) + v * WL[u]); });
  return html`<section class="card glass c-water" aria-label="Water"><div class="stand"><${Glass} level=${Math.min(1, n / s.water.goal)} height=${226} /></div><div class="cw-t"><h2>Water</h2><b class="big num">${showWater(n, u)}</b><span class="dim">of ${showWater(s.water.goal, u)} ${u}</span><div class="wb"><button type="button" class="sbtn" onClick=${() => put(step[0])}>+${step[0]}</button><button type="button" class="sbtn" onClick=${() => put(step[1])}>+${step[1]}</button><button type="button" class="sbtn" aria-label=${`Take ${step[0]} ${u} back`} disabled=${!n} onClick=${() => put(-step[0])}><${Icon} n="minus" s=${15} w=${2} /></button></div></div></section>`;
}
function HabitsCard({ k }) {
  const s = useStore(), L = s.habits.filter(h => St.due(h, k)), n = L.filter(h => h.log[k]).length; const flip = h => act(q => { const x = q.habits.find(y => y.id === h.id); if (x.log[k]) delete x.log[k]; else x.log[k] = 1; });
  return html`<section class="card glass c-hab" aria-label="Habits"><header><button type="button" class="hbtn" onClick=${() => go('habits')}><h2>Habits</h2></button><span class="dim">${L.length ? `${n} of ${L.length}` : ''}</span></header>${L.length ? html`<ul class="list fade">${L.map(h => { const st = St.streak(h, k); return html`<li key=${h.id} class=${h.log[k] ? 'done soft' : ''}><${Tick} on=${h.log[k]} label=${`${h.name}, done`} onClick=${() => flip(h)} /><span class="nm"><span>${h.name}</span></span><span class="stk" title="Days in a row">${st > 1 ? st : ''}</span></li>`; })}</ul>` : html`<p class="empty">${s.habits.length ? 'No habits on this day.' : 'Small things you want to do again and again.'}</p>${!s.habits.length && html`<button type="button" class="btn sm" onClick=${() => go('habits')}>Add a habit</button>`}`}</section>`;
}
function FocusCard() {
  const s = useStore(); useTick(1000); const r = s.focus.run, l = r ? left(r) : s.focus.len * 60, on = r && !r.held;
  return html`<section class="card glass c-foc" aria-label="Focus"><button type="button" class="ringbtn" aria-label=${on ? 'Pause focus' : 'Start focus'} onClick=${() => toggleRun()}><${Ring} size=${124} w=${6} p=${r ? l / (r.len * 60) : 1} cls=${on ? 'run' : ''}><b class="num">${r ? D.mmss(l) : s.focus.len}</b><small><${Icon} n=${on ? 'pause' : 'play'} s=${14} w=${2} />${on ? 'Pause' : r ? 'Go on' : 'Focus'}</small><//></button>
    <div class="lens">${[15, 25, 50].map(n => html`<button type="button" class=${'sbtn' + (s.focus.len === n ? ' on' : '')} disabled=${!!r} onClick=${() => setLen(n)}>${n}</button>`)}</div></section>`;
}
export function DayStrip({ k, setK }) {
  const s = useStore(), box = useRef(), [from, setFrom] = useState(D.today()), T = D.today(); useLens(box, { bend: 40, band: 20, blur: 9 }); const n = innerWidth < 720 ? 7 : innerWidth < 1100 ? 10 : 14, days = Array.from({ length: n }, (_, i) => D.add(from, i)), at = days.indexOf(k);
  return html`<nav class="strip glass" ref=${box} data-strip aria-label="Days"><button type="button" class="ib sm" aria-label="Days before" onClick=${() => setFrom(D.add(from, -7))}><${Icon} n="left" s=${16} /></button><div class="days" style=${`--n:${n}`}>${at >= 0 && html`<i class="bead" style=${`transform:translateX(${at * 100}%)`}></i>`}${days.map(d => { const L = St.dayItems(d, s); return html`<button type="button" key=${d} data-day=${d} class=${(d === k ? 'on ' : '') + (d === T ? 'now' : '')} aria-pressed=${d === k} aria-label=${`${D.long(d)}, ${L.length} ${L.length === 1 ? 'plan' : 'plans'}`} onClick=${() => setK(d)}><span>${d === T ? 'Today' : D.dnum(d) === 1 ? D.mon3(d) : D.day3(d)}</span><b class="num">${D.dnum(d)}</b><em>${L.slice(0, L.length > 4 ? 3 : 4).map(i => html`<i class=${St.isDone(i, d) ? 'lit' : ''}></i>`)}${L.length > 4 && html`<small>+${L.length - 3}</small>`}</em></button>`; })}</div><button type="button" class="ib sm" aria-label="Days after" onClick=${() => setFrom(D.add(from, 7))}><${Icon} n="right" s=${16} /></button></nav>`;
}
export function Today() {
  const s = useStore(), [k, setK] = useState(D.today()); useTick(60000); const was = useRef(D.today()); useEffect(() => { const T = D.today(); if (T !== was.current) { if (k === was.current) setK(T); was.current = T; } });
  return html`<div class="page p-today"><header class="hero"><p class="date">${D.long(D.today())}</p><h1>${hello(s.name)}</h1><${OneLine} day=${k} />${s.example && html`<button type="button" class="exnote" onClick=${() => { act(q => { const keep = { name: q.name, set: q.set }; const b = St.blank(); Object.assign(q, b, keep, { ready: true }); }, 'Examples cleared. This planner is yours'); }}>These are example days. <u>Clear them and start mine</u></button>`}</header>
    <div class="cards"><${PlansCard} k=${k} /><${WorkoutCard} k=${k} /><${WaterCard} k=${k} /><${HabitsCard} k=${k} /><${FocusCard} /></div><${DayStrip} k=${k} setK=${setK} /></div>`;
}
