import { html, h, render, useState, useEffect, useLayoutEffect, useRef } from './lib/preact.js';
import * as D from './dates.js'; import * as St from './store.js';
export { html, h, render, useState, useEffect, useLayoutEffect, useRef };
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || St.get().set.calm;
export function useStore() { const [, f] = useState(0); useEffect(() => St.sub(() => f(n => n + 1)), []); return St.get(); }
export function useTick(ms) { const [, f] = useState(0); useEffect(() => { const t = setInterval(() => f(n => n + 1), ms); return () => clearInterval(t); }, [ms]); }

// ---------- icons, drawn for this planner on a 24 grid ----------
const I = {
  today: 'M12 3.2v1.9M12 18.9v1.9M3.2 12h1.9M18.9 12h1.9M5.8 5.8l1.3 1.3M16.9 16.9l1.3 1.3M18.2 5.8l-1.3 1.3M7.1 16.9l-1.3 1.3M12 8.1a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8Z',
  week: 'M4.2 8.8h15.6M8 3.6v3M16 3.6v3M6.2 5.2h11.6a2 2 0 0 1 2 2v10.6a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.2a2 2 0 0 1 2-2ZM8.2 12.6v3.4M12 12.6v3.4M15.8 12.6v3.4',
  goals: 'M3.4 19.4 9.2 9l3.3 5.2 2.3-3.4 5.8 8.6H3.4ZM9.2 9V3.6l4.2 1.7-4.2 1.7',
  habits: 'M19.6 12a7.6 7.6 0 1 1-2.6-5.7M19.8 4.2v3.6h-3.6M8.8 12.2l2.3 2.3 4.3-4.7',
  workout: 'M8.2 12h7.6M5.9 7.4v9.2M8.2 6v12M18.1 7.4v9.2M15.8 6v12M3.4 10.4v3.2M20.6 10.4v3.2',
  focus: 'M12 5.6a7.4 7.4 0 1 0 0 14.8 7.4 7.4 0 0 0 0-14.8ZM9.8 3h4.4M12 9.2V13l2.4 1.6',
  journal: 'M6.6 3.8h10.2a1.6 1.6 0 0 1 1.6 1.6v13.2a1.6 1.6 0 0 1-1.6 1.6H6.6a1.8 1.8 0 0 1-1.8-1.8V5.6a1.8 1.8 0 0 1 1.8-1.8ZM8.2 3.8v16.4M11.4 8.4h3.8M11.4 11.6h3.8',
  settings: 'M4 7.4h8.6M17.4 7.4H20M4 16.6h2.6M11.4 16.6H20M15 5a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 15 5ZM9 14.2A2.4 2.4 0 1 0 9 19a2.4 2.4 0 0 0 0-4.8Z',
  more: 'M5.6 12h.01M12 12h.01M18.4 12h.01', mic: 'M12 3.6a2.8 2.8 0 0 0-2.8 2.8v5a2.8 2.8 0 0 0 5.6 0v-5A2.8 2.8 0 0 0 12 3.6ZM6 11.2a6 6 0 0 0 12 0M12 17.2v3.2',
  plus: 'M12 5.4v13.2M5.4 12h13.2', minus: 'M5.4 12h13.2', check: 'm5.6 12.6 4.2 4.2 8.6-9.2', x: 'm6.6 6.6 10.8 10.8M17.4 6.6 6.6 17.4', left: 'm14.4 5.8-6.2 6.2 6.2 6.2', right: 'm9.6 5.8 6.2 6.2-6.2 6.2', down: 'm5.8 9.4 6.2 6.2 6.2-6.2',
  play: 'M8.4 5.6v12.8l10-6.4-10-6.4Z', pause: 'M8.6 6v12M15.4 6v12', repeat: 'M5 11V9.6a3 3 0 0 1 3-3h10.6M15.8 3.8l2.8 2.8-2.8 2.8M19 13v1.4a3 3 0 0 1-3 3H5.4M8.2 20.2l-2.8-2.8 2.8-2.8', trash: 'M4.8 7h14.4M9.4 7V4.8h5.2V7M6.8 7l.8 12.2h8.8L17.2 7M10.4 10.6v5M13.6 10.6v5', search: 'M10.8 4.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4ZM15.4 15.4l4.2 4.2', bell: 'M6.4 16.4V11a5.6 5.6 0 0 1 11.2 0v5.4l1.4 1.6H5l1.4-1.6ZM10.2 20.2h3.6', fire: 'M12 3.4c.6 3.4 5.2 5.2 5.2 10a5.2 5.2 0 0 1-10.4 0c0-2 1-3.2 2-4.2.2 1.4.8 2 1.6 2.2C10 8.600 10.600 5.600 12 3.400Z',
  storm: 'M7 14.600a3.600 3.600 0 0 1-.2-7.200 5.200 5.200 0 0 1 10-.6 3.900 3.900 0 0 1 .4 7.800M12.600 11.800l-2.400 4h3.400l-2.200 4', rain: 'M7 13.800a3.600 3.600 0 0 1-.2-7.200 5.200 5.200 0 0 1 10-.6 3.900 3.900 0 0 1 .4 7.800H7ZM8.600 17l-1 2.800M12.400 17l-1 2.800M16.200 17l-1 2.800', cloud: 'M7.200 17.400a4 4 0 0 1-.2-8 5.600 5.600 0 0 1 10.700-.5 4.300 4.300 0 0 1 .1 8.500H7.200Z', part: 'M8.600 18.800a3.300 3.300 0 0 1-.1-6.600 4.600 4.600 0 0 1 8.800-.4 3.500 3.500 0 0 1 .1 7H8.600ZM7 9.200a3.800 3.800 0 0 1 6.200-2.900M9.800 2.600v1.200M4.200 5.200l.9.8M3 10.400h1.200M15.400 5.200l-.8.700', sun: 'M12 7.400a4.600 4.600 0 1 0 0 9.200 4.600 4.600 0 0 0 0-9.200ZM12 2.800v1.800M12 19.400v1.800M2.800 12h1.800M19.400 12h1.800M5.500 5.500l1.300 1.300M17.200 17.200l1.300 1.300M18.500 5.500l-1.300 1.300M6.800 17.200l-1.300 1.300',
};
export const Icon = ({ n, s = 22, w = 1.6 }) => html`<svg class="ic" width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${n === 'more' ? 2.6 : w} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${I[n]} /></svg>`;

export const Tick = ({ on, label, onClick, size = 22 }) => html`<button type="button" class=${'tick' + (on ? ' on' : '')} style=${`--s:${size}px`} role="checkbox" aria-checked=${!!on} aria-label=${label} onClick=${e => { e.stopPropagation(); onClick(e); }}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4" /><path d="m7.200 12.500 3.300 3.300 6.400-7" /></svg></button>`;
export const Seg = ({ value, options, onChange, label }) => html`<div class="seg" role="radiogroup" aria-label=${label}>${options.map(([v, t]) => html`<button type="button" role="radio" aria-checked=${v === value} class=${v === value ? 'on' : ''} onClick=${() => onChange(v)}>${t}</button>`)}</div>`;

// ---------- toast with Undo ----------
let sayFn = () => {}; export const say = (text, mark) => sayFn({ text, mark, id: Math.random() });
export function Toast() {
  const [t, set] = useState(null); sayFn = set;
  useEffect(() => { if (!t) return; const q = setTimeout(() => set(null), 6500); return () => clearTimeout(q); }, [t && t.id]);
  return html`<div class="toast-w" role="status" aria-live="polite">${t && html`<div class="toast glass" key=${t.id}><span>${t.text}</span>${t.mark !== undefined && html`<button type="button" class="link" onClick=${() => { St.undo(t.mark); set(null); }}>Undo</button>`}<button type="button" class="ib sm" aria-label="Close" onClick=${() => set(null)}><${Icon} n="x" s=${15} /></button></div>`}</div>`;
}
// do something, then offer Undo
export function act(fn, text) { const m = St.undoMark(); St.set(fn); if (text) say(text, m); }

// ---------- floating glass panel next to the thing that opened it ----------
let popFn = () => {}; export const pop = (anchor, view, opt = {}) => popFn({ r: anchor.getBoundingClientRect(), from: anchor, view, ...opt }); export const closePop = () => popFn(null);
export function PopHost() {
  const [p, set] = useState(null); const ref = useRef(); popFn = v => set(v);
  useLayoutEffect(() => {
    if (!p) return; const el = ref.current, b = el.getBoundingClientRect(), W = innerWidth, H = innerHeight; const small = W < 620 && !p.tight;
    if (small) { el.classList.add('sheet'); } else {
      let x = Math.min(W - b.width - 12, Math.max(12, p.r.left - 8)), y = p.r.bottom + 8; if (y + b.height > H - 12) y = Math.max(12, p.r.top - b.height - 8); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.transformOrigin = `${p.r.left + p.r.width / 2 - x}px ${y > p.r.top ? 0 : b.height}px`;
    }
    const f = el.querySelector('[autofocus]') || el.querySelector('button,input'); if (f && !small) f.focus({ preventScroll: true });
    const k = e => { if (e.key === 'Escape') { e.stopPropagation(); set(null); p.from?.focus?.(); } }; addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true);
  }, [p]);
  return p && html`<div class="pop-w" onMouseDown=${e => { if (e.target === e.currentTarget) set(null); }}><div class="pop glass" ref=${ref} role="dialog" aria-label=${p.label || 'Options'}>${p.view(() => set(null))}</div></div>`;
}
let sheetFn = () => {}; export const sheet = (view, opt = {}) => sheetFn({ view, ...opt, from: document.activeElement }); export const closeSheet = () => sheetFn(null);
export function SheetHost() {
  const [p, set] = useState(null); const ref = useRef(); sheetFn = set;
  useEffect(() => {
    if (!p) return; const el = ref.current; (el.querySelector('[data-first]') || el).focus({ preventScroll: true });
    const k = e => { if (document.querySelector('.pop-w')) return; if (e.key === 'Escape') { set(null); p.from?.focus?.(); } if (e.key === 'Tab') { const f = [...el.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [p]);
  return p && html`<div class="sheet-w" onMouseDown=${e => { if (e.target === e.currentTarget) set(null); }}><div class=${'dialog glass ' + (p.cls || '')} ref=${ref} role="dialog" aria-modal="true" aria-label=${p.label} tabindex="-1">${p.view(() => set(null))}</div></div>`;
}

// ---------- time and date pickers ----------
export function TimePick({ value, onPick, close, guess }) {
  const h24 = St.get().set.h24, [t, set] = useState(value || D.hhmm(Math.ceil((D.nowMin() + 1) / 60) * 60)); const m = D.mins(t), H = Math.floor(m / 60), M = m % 60;
  const go = n => { set(D.hhmm(n)); onPick(D.hhmm(n)); };
  return html`<div class="tp"><div class="row sb"><b>${guess ? 'Morning or evening?' : 'Time'}</b>${!h24 && html`<${Seg} label="Morning or evening" value=${H < 12 ? 'a' : 'p'} options=${[['a', 'AM'], ['p', 'PM']]} onChange=${v => go((H % 12 + (v === 'p' ? 12 : 0)) * 60 + M)} />`}</div>
    <div class=${'tg ' + (h24 ? 'h24' : '')}>${(h24 ? Array.from({ length: 24 }, (_, i) => i) : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map(n => { const v = h24 ? n : n % 12 + (H < 12 ? 0 : 12); return html`<button type="button" class=${v === H ? 'on' : ''} onClick=${() => go(v * 60 + M)}>${n}</button>`; })}</div>
    <div class="tg mi">${[0, 15, 30, 45].map(n => html`<button type="button" class=${n === M ? 'on' : ''} onClick=${() => go(H * 60 + n)}>:${String(n).padStart(2, '0')}</button>`)}</div>
    <div class="row sb"><label class="exact">Exact <input type="time" value=${t} onInput=${e => e.target.value && go(D.mins(e.target.value))} /></label><button type="button" class="link" onClick=${() => { onPick(null); close(); }}>No time</button><button type="button" class="btn sm" onClick=${() => { onPick(t); close(); }}>Done</button></div></div>`;
}
export function MonthGrid({ value, onPick, mark }) {
  const st = St.get().set.week; const [m, setM] = useState(value.slice(0, 7)); const first = m + '-01', start = D.add(first, -((D.dow(first) - st + 7) % 7)), T = D.today();
  const mv = n => { const d = D.toDate(first); setM(D.key(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7)); };
  return html`<div class="mg"><div class="row sb"><b>${D.MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}</b><span><button type="button" class="ib sm" aria-label="Month before" onClick=${() => mv(-1)}><${Icon} n="left" s=${16} /></button><button type="button" class="ib sm" aria-label="Month after" onClick=${() => mv(1)}><${Icon} n="right" s=${16} /></button></span></div>
    <div class="mg-g">${Array.from({ length: 7 }, (_, i) => html`<i>${D.DAYS[(i + st) % 7][0]}</i>`)}${Array.from({ length: 42 }, (_, i) => { const k = D.add(start, i); return html`<button type="button" class=${(k === value ? 'on ' : '') + (k === T ? 'now ' : '') + (k.slice(0, 7) !== m ? 'off' : '')} aria-label=${D.long(k)} onClick=${() => onPick(k)}>${D.dnum(k)}${mark && mark(k) && html`<s></s>`}</button>`; })}</div></div>`;
}
export const DatePick = ({ value, onPick, close }) => html`<div class="dp"><div class="quick">${[['Today', 0], ['Tomorrow', 1], ['In a week', 7]].map(([t, n]) => html`<button type="button" class="chip" onClick=${() => { onPick(D.add(D.today(), n)); close(); }}>${t}</button>`)}</div><${MonthGrid} value=${value} onPick=${k => { onPick(k); close(); }} /></div>`;

// ---------- real glass edges: bends what is behind the panel (Chromium), plain frosted glass elsewhere ----------
const canBend = /Chrom(e|ium)\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)'); let lensN = 0;
const svgNS = 'http://www.w3.org/2000/svg'; let defs;
function lensMap(w, h, r, band) {
  const q = .5, W = Math.max(8, Math.round(w * q)), H = Math.max(8, Math.round(h * q)), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), a = im.data; r = Math.min(r, w / 2, h / 2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const X = (i + .5) / q - w / 2, Y = (j + .5) / q - h / 2, dx = Math.abs(X) - (w / 2 - r), dy = Math.abs(Y) - (h / 2 - r); let nx = 0, ny = 0, d;
    if (dx > 0 && dy > 0) { const l = Math.hypot(dx, dy) || 1; nx = dx / l; ny = dy / l; d = r - l; } else if (dx > dy) { nx = 1; d = r - dx; } else { ny = 1; d = r - dy; }
    const t = Math.max(0, 1 - Math.max(0, d) / band), k = t * t * t, o = (j * W + i) * 4; a[o] = 128 - 127 * nx * Math.sign(X) * k; a[o + 1] = 128 - 127 * ny * Math.sign(Y) * k; a[o + 2] = 128; a[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
export function useLens(ref, { bend = 46, band = 22, blur = 7 } = {}) {
  useLayoutEffect(() => {
    const el = ref.current; if (!el || !canBend || innerWidth < 720) return; const id = 'lens' + ++lensN;
    if (!defs) { defs = document.createElementNS(svgNS, 'svg'); defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.style.position = 'absolute'; document.body.append(defs); }
    const f = document.createElementNS(svgNS, 'filter'); f.id = id; f.setAttribute('color-interpolation-filters', 'sRGB'); defs.append(f); let last = '';
    const make = () => { const w = el.offsetWidth, h = el.offsetHeight, r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; if (!w || !h || last === `${w}/${h}`) return; last = `${w}/${h}`; f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', w); f.setAttribute('height', h); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.innerHTML = `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${lensMap(w, h, r, band)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="b" in2="m" scale="${bend}" xChannelSelector="R" yChannelSelector="G"/>`; el.style.backdropFilter = `url(#${id}) saturate(1.5)`; };
    make(); let t; const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(make, 120); }); ro.observe(el); return () => { ro.disconnect(); f.remove(); el.style.backdropFilter = ''; };
  }, []);
}

// ---------- the body figure ----------
const ATLAS = {front:{quads:[0,0,182,192,109,380],calves:[184,0,218,172,91,575],abs:[404,0,90,155,155,223],hams:[496,0,184,150,108,432],obliques:[0,194,146,143,127,220],forearms:[148,194,334,92,33,263],shoulders:[484,194,256,88,72,146],chest:[0,339,160,82,120,153],biceps:[162,339,274,82,63,207],lats:[438,339,184,63,108,208],triceps:[0,423,220,57,90,232],glutes:[222,423,136,33,132,342],traps:[360,423,160,30,120,129]},back:{calves:[0,0,218,180,91,574],traps:[220,0,168,175,116,99],hams:[390,0,184,169,108,414],quads:[576,0,182,159,109,403],lats:[0,182,172,118,114,203],glutes:[174,182,146,115,127,314],lowerback:[322,182,56,97,172,266],forearms:[380,182,334,95,33,262],shoulders:[0,302,256,90,72,146],triceps:[258,302,273,84,63,209],obliques:[533,302,140,79,130,267],upperback:[0,394,168,59,116,177],biceps:[170,394,274,37,63,230]}}; // where each muscle sits in the light picture: x, y, w, h, and its place on the 400 x 825 body
const FIG = {}; const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function loadFig(v) {
  return FIG[v] ||= Promise.all([img(`assets/figure/${v}.webp`), img(`assets/figure/${v}-light.webp`)]).then(([base, L]) => {
    // the light picture is grey; colour each muscle like lamp light once
    const lit = {}; for (const p in ATLAS[v]) { const [sx, sy, w, h, x0, y0] = ATLAS[v][p], c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(L, sx, sy, w, h, 0, 0, w, h); const im = x.getImageData(0, 0, w, h), a = im.data; for (let o = 0; o < a.length; o += 4) { const g = a[o] / 255; a[o] = 255; a[o + 1] = 104 + 100 * g * g; a[o + 2] = 18 + 92 * g * g * g; a[o + 3] = 255 * g; } x.putImageData(im, 0, 0); const m = 44, b = document.createElement('canvas'); b.width = w + m * 2; b.height = h + m * 2; const y = b.getContext('2d'); y.filter = 'blur(15px)'; y.drawImage(c, m, m); lit[p] = { c, b, m, x0, y0, w, h }; }
    return { base, lit };
  });
}
export function Figure({ view = 'front', map = {}, height = 300, label }) {
  const ref = useRef(), st = useRef({ v: {}, raf: 0 });
  useEffect(() => {
    let live = true; const cv = ref.current, s = st.current, dpr = Math.min(2, devicePixelRatio || 1);
    loadFig(view).then(F => {
      if (!live) return; const H = Math.round(height * dpr), W = Math.round(H * F.base.width / F.base.height); if (cv.height !== H || cv.width !== W) { cv.width = W; cv.height = H; }
      const x = cv.getContext('2d'); let t0 = 0;
      const draw = t => { const dt = t0 ? Math.min(.05, (t - t0) / 1000) : .016; t0 = t; let more = false; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(F.base, 0, 0, W, H);
        for (const p in F.lit) { const to = map[p] || 0; let v = s.v[p] || 0; if (reduce()) v = to; else { v += (to - v) * Math.min(1, dt * 5); if (Math.abs(to - v) > .004) more = true; else v = to; } s.v[p] = v; if (v > .003) { const q = F.lit[p], k = H / 825, put = (i, m, how, al) => { x.globalCompositeOperation = how; x.globalAlpha = al; x.drawImage(i, (q.x0 - m) * k, (q.y0 - m) * k, (q.w + m * 2) * k, (q.h + m * 2) * k); }; put(q.b, q.m, 'lighter', v * .8); put(q.c, 0, 'color', Math.min(1, v * 2.2)); put(q.c, 0, 'lighter', v * .56); } }
        if (more && live) s.raf = requestAnimationFrame(draw); };
      cancelAnimationFrame(s.raf); draw(0);
    }).catch(() => {});
    return () => { live = false; cancelAnimationFrame(s.raf); };
  }, [view, height, JSON.stringify(map)]);
  return html`<canvas class="fig" ref=${ref} style=${`height:${height}px`} role="img" aria-label=${label || `Body from the ${view}`}></canvas>`;
}

// ---------- the water glass ----------
export function Glass({ level, height = 230, bump }) {
  const ref = useRef(), S = useRef(null);
  useEffect(() => {
    const cv = ref.current, dpr = Math.min(2, devicePixelRatio || 1), H = height, W = Math.round(height * .57); cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); const N = 36;
    const s = S.current = { lv: level, to: level, vy: 0, a: new Float32Array(N), b: new Float32Array(N), pour: 0, drops: [], t: 0, raf: 0, ice: [{ x: .34, r: .3, y: 0 }, { x: .63, r: -.5, y: 0 }] };
    const top = H * .045, bot = H * .955, tw = W * .47, bw = W * .365, cx = W / 2, floor = bot - H * .062, brim = top + H * .085;
    const half = y => bw + (tw - bw) * (1 - (y - top) / (bot - top)); const rr = 14 * H / 230;
    const body = (inset, y0, y1, r) => { const p = new Path2D(), a = half(y0) - inset, b = half(y1) - inset; p.moveTo(cx - a, y0); p.lineTo(cx - b - (a - b) * 0 , y1 - r); p.quadraticCurveTo(cx - b, y1, cx - b + r, y1); p.lineTo(cx + b - r, y1); p.quadraticCurveTo(cx + b, y1, cx + b, y1 - r); p.lineTo(cx + a, y0); return p; };
    const wall = W * .032;
    function draw() {
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); const yL = floor - (floor - brim) * Math.min(1.02, Math.max(0, s.lv));
      // back rim and glass body
      let g = x.createLinearGradient(cx - tw, 0, cx + tw, 0); g.addColorStop(0, 'rgba(214,234,255,.30)'); g.addColorStop(.14, 'rgba(180,212,245,.07)'); g.addColorStop(.5, 'rgba(180,212,245,.03)'); g.addColorStop(.86, 'rgba(180,212,245,.08)'); g.addColorStop(1, 'rgba(214,234,255,.26)');
      x.fillStyle = g; x.fill(body(0, top, bot, rr)); const ry = W * .038;
      x.strokeStyle = 'rgba(226,241,255,.45)'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, top, half(top) - .5, ry, 0, Math.PI, 0); x.stroke();
      if (s.lv > .004) {
        x.save(); x.clip(body(wall, top, floor, rr * .7)); const hw = half(yL) - wall, surf = i => yL + s.a[i] * H * .1;
        // water
        const w = x.createLinearGradient(0, yL, 0, floor); w.addColorStop(0, 'rgba(120,196,246,.80)'); w.addColorStop(.45, 'rgba(58,146,218,.84)'); w.addColorStop(1, 'rgba(20,84,160,.92)'); x.fillStyle = w;
        x.beginPath(); x.moveTo(cx - tw, floor + 20); for (let i = 0; i < N; i++) x.lineTo(cx - hw - 2 + (2 * hw + 4) * i / (N - 1), surf(i) + ry * .55 * Math.sin(Math.PI * i / (N - 1))); x.lineTo(cx + tw, floor + 20); x.fill();
        // light inside
        const l = x.createLinearGradient(cx - hw, 0, cx + hw, 0); l.addColorStop(0, 'rgba(255,255,255,.34)'); l.addColorStop(.1, 'rgba(255,255,255,.05)'); l.addColorStop(.6, 'rgba(255,255,255,0)'); l.addColorStop(.9, 'rgba(160,220,255,.20)'); l.addColorStop(1, 'rgba(255,255,255,.30)'); x.fillStyle = l; x.fillRect(cx - tw, yL, tw * 2, floor - yL + 8);
        const c = x.createRadialGradient(cx + hw * .2, floor, 2, cx + hw * .2, floor, hw * 1.1); c.addColorStop(0, 'rgba(190,236,255,.46)'); c.addColorStop(1, 'rgba(190,236,255,0)'); x.fillStyle = c; x.fillRect(cx - tw, yL, tw * 2, floor - yL + 8);
        // surface
        const tilt = (s.a[N - 4] - s.a[3]) * H * .1; x.save(); x.translate(cx, yL); x.rotate(Math.atan2(tilt, hw * 2)); const e = x.createLinearGradient(-hw, 0, hw, 0); e.addColorStop(0, 'rgba(214,240,255,.85)'); e.addColorStop(.5, 'rgba(128,200,246,.72)'); e.addColorStop(1, 'rgba(226,246,255,.90)'); x.fillStyle = e; x.beginPath(); x.ellipse(0, 0, hw, ry * .92, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(240,250,255,.75)'; x.lineWidth = .8; x.stroke(); x.restore();
        // ice
        if (s.lv > .16) for (const q of s.ice) { const i = Math.round(q.x * (N - 1)), sz = W * .15, sl = (s.a[Math.min(N - 1, i + 3)] - s.a[Math.max(0, i - 3)]) * 2; x.save(); x.translate(cx - hw + 2 * hw * q.x, surf(i) + sz * .30); x.rotate(q.r + sl); const ig = x.createLinearGradient(-sz / 2, -sz / 2, sz / 2, sz / 2); ig.addColorStop(0, 'rgba(255,255,255,.62)'); ig.addColorStop(.5, 'rgba(214,240,255,.18)'); ig.addColorStop(1, 'rgba(255,255,255,.40)'); x.fillStyle = ig; x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = .8; x.beginPath(); x.roundRect(-sz / 2, -sz / 2, sz, sz, sz * .2); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.30)'; x.beginPath(); x.roundRect(-sz * .32, -sz * .34, sz * .22, sz * .5, sz * .1); x.fill(); x.restore(); }
        for (const d of s.drops) if (d.b) { x.strokeStyle = `rgba(230,246,255,${.6 * d.l})`; x.lineWidth = .8; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); x.stroke(); }
        x.restore();
      }
      if (s.pour > 0) { const wv = Math.sin(s.t * 26) * .8, pw = W * .05 * Math.min(1, s.pour * 6); const pg = x.createLinearGradient(cx - pw, 0, cx + pw, 0); pg.addColorStop(0, 'rgba(210,238,255,.85)'); pg.addColorStop(.5, 'rgba(120,196,246,.55)'); pg.addColorStop(1, 'rgba(220,244,255,.85)'); x.fillStyle = pg; x.beginPath(); x.moveTo(cx - pw, 0); x.quadraticCurveTo(cx - pw * .5 + wv, yL * .5, cx - pw * .7, yL + 6); x.lineTo(cx + pw * .7, yL + 6); x.quadraticCurveTo(cx + pw * .5 + wv, yL * .5, cx + pw, 0); x.fill(); }
      for (const d of s.drops) if (!d.b) { x.fillStyle = `rgba(200,234,255,${.9 * d.l})`; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); x.fill(); }
      // thick base
      const bg = x.createLinearGradient(0, floor, 0, bot); bg.addColorStop(0, 'rgba(220,240,255,.36)'); bg.addColorStop(.4, 'rgba(150,196,236,.10)'); bg.addColorStop(1, 'rgba(230,246,255,.42)'); x.save(); x.clip(body(0, top, bot, rr)); x.fillStyle = bg; x.fillRect(0, floor, W, bot - floor); x.restore();
      // front highlights and edges
      x.save(); x.clip(body(0, top, bot, rr)); x.globalCompositeOperation = 'lighter'; const slope = (tw - bw) * .86; const hl = (px, wd, al) => { const q = x.createLinearGradient(0, top, 0, bot); q.addColorStop(0, `rgba(255,255,255,${al})`); q.addColorStop(.55, `rgba(255,255,255,${al * .45})`); q.addColorStop(1, `rgba(255,255,255,${al * .1})`); x.fillStyle = q; x.beginPath(); x.moveTo(px, top + H * .06); x.lineTo(px + wd, top + H * .06); x.lineTo(px + wd * .85 + slope * .8, bot - H * .12); x.lineTo(px + slope * .8, bot - H * .12); x.fill(); }; hl(cx - tw * .80, W * .06, .34); hl(cx - tw * .60, W * .018, .22); x.restore();
      const eg = x.createLinearGradient(0, top, 0, bot); eg.addColorStop(0, 'rgba(255,255,255,.95)'); eg.addColorStop(.5, 'rgba(214,234,255,.45)'); eg.addColorStop(1, 'rgba(255,255,255,.75)'); x.strokeStyle = eg; x.lineWidth = 1.3; x.stroke(body(.7, top, bot - .7, rr));
      x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, top, half(top) - .7, ry, 0, 0, Math.PI); x.stroke();
    }
    s.draw = draw; s.H = H; s.W = W; s.cx = cx; s.level = () => floor - (floor - brim) * s.lv;
    s.go = () => { if (s.raf) return; let t0 = 0; const step = t => { const dt = t0 ? Math.min(.033, (t - t0) / 1000) : .016; t0 = t; s.t += dt; if (s.pour > 0) { s.pour -= dt; const m = N >> 1; s.b[m] += Math.sin(s.t * 40) * .9 + .5; if (Math.random() < .5) s.drops.push({ x: cx + (Math.random() - .5) * 26, y: s.level() + 10 + Math.random() * 30, vx: 0, vy: -14 - Math.random() * 18, r: 1 + Math.random() * 2, l: 1, b: 1 }); if (Math.random() < .35) s.drops.push({ x: cx, y: s.level(), vx: (Math.random() - .5) * 60, vy: -50 - Math.random() * 50, r: .8 + Math.random(), l: 1 }); }
        s.lv += (s.to - s.lv) * Math.min(1, dt * 3.4); let en = 0; for (let k = 0; k < 3; k++) { for (let i = 0; i < N; i++) { const l = s.a[Math.max(0, i - 1)], r = s.a[Math.min(N - 1, i + 1)]; s.b[i] += ((l + r - 2 * s.a[i]) * 420 - s.a[i] * 26 - s.b[i] * 2.3) * dt / 3; } for (let i = 0; i < N; i++) { s.a[i] += s.b[i] * dt / 3; en += Math.abs(s.b[i]); } } let av = 0; for (let i = 0; i < N; i++) av += s.a[i] / N; for (let i = 0; i < N; i++) s.a[i] = Math.max(-.5, Math.min(.5, s.a[i] - av));
        for (const d of s.drops) { d.x += d.vx * dt; d.y += d.vy * dt; if (!d.b) d.vy += 260 * dt; d.l -= dt * (d.b ? 1.2 : 1.6); if (d.b && d.y < s.level() + 3) d.l = 0; } s.drops = s.drops.filter(d => d.l > 0); draw();
        if (en > .25 || s.pour > 0 || s.drops.length || Math.abs(s.to - s.lv) > .0015) s.raf = requestAnimationFrame(step); else { s.lv = s.to; s.raf = 0; draw(); } }; s.raf = requestAnimationFrame(step); };
    draw(); return () => cancelAnimationFrame(s.raf);
  }, [height]);
  useEffect(() => { const s = S.current; if (!s) return; const up = level > s.to + .001; s.to = level; if (reduce()) { s.lv = level; s.draw(); return; } if (up) s.pour = .75; else for (let i = 0; i < 36; i++) s.b[i] += Math.sin(i / 6) * .8; s.go(); }, [level]);
  const shake = e => { const s = S.current; if (reduce() || !s) return; const r = e.currentTarget.getBoundingClientRect(), i = Math.max(1, Math.min(34, Math.round((e.clientX - r.left) / r.width * 35))); s.b[i] += .9; s.b[i - 1] += .5; s.b[i + 1] += .5; s.go(); };
  return html`<canvas ref=${ref} class="wglass" style=${`width:${Math.round(height * .57)}px;height:${height}px`} role="img" aria-label=${`Water glass, ${Math.round(level * 100)} percent full`} onPointerMove=${shake}></canvas>`;
}
export const Ring = ({ p, size = 120, w = 7, children, cls = '' }) => { const r = size / 2 - w, c = 2 * Math.PI * r; return html`<div class=${'ring ' + cls} style=${`width:${size}px;height:${size}px`}><svg width=${size} height=${size} aria-hidden="true"><circle class="rt" cx=${size / 2} cy=${size / 2} r=${r} stroke-width=${w} /><circle class="rp" cx=${size / 2} cy=${size / 2} r=${r} stroke-width=${w} stroke-dasharray=${c} stroke-dashoffset=${c * (1 - Math.max(0, Math.min(1, p)))} transform=${`rotate(-90 ${size / 2} ${size / 2})`} /></svg><div class="ring-c">${children}</div></div>`; };
// a dial of 60 glass ticks for the big timer
export const Dial = ({ p, size, children, run }) => { const r = size / 2 - 16, c = 2 * Math.PI * r, d = c / 60, on = Math.ceil(Math.max(0, Math.min(1, p)) * 60 - 1e-6); return html`<div class=${'ring dial' + (run ? ' run' : '')} style=${`width:${size}px;height:${size}px`}><svg width=${size} height=${size} aria-hidden="true"><g transform=${`rotate(-90 ${size / 2} ${size / 2})`}>${Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r0 = size / 2 - (big ? 25 : 19), r1 = size / 2 - 5; return html`<line class=${i < on ? 'lt' : ''} x1=${size / 2 + r0 * Math.cos(a)} y1=${size / 2 + r0 * Math.sin(a)} x2=${size / 2 + r1 * Math.cos(a)} y2=${size / 2 + r1 * Math.sin(a)} />`; })}</g></svg><div class="ring-c">${children}</div></div>`; };
