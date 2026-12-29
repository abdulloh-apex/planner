// Reads "gym at 8, call Sam tomorrow at 9 for 30 min, water plants every day" into separate plans.
import { key, add, today as todayKey, dow, DAYS, MONTHS, hhmm, mins } from './dates.js';
const WD = 'sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?';
const MO = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const wd = s => DAYS.findIndex(d => d.toLowerCase().startsWith(s.toLowerCase().slice(0, 3)));
const mo = s => MONTHS.findIndex(d => d.toLowerCase().startsWith(s.toLowerCase().slice(0, 3)));
const AP = '(a\\.?m\\.?|p\\.?m\\.?)';
const TIMEY = new RegExp(`\\bat\\s+\\d|\\d:\\d\\d|\\b\\d{1,2}\\s*${AP}(?![a-z])|\\b(?:at )?(?:noon|midnight)\\b`, 'i');
const RX = {
  every: /\b(?:every ?day|daily|each day)\b/i,
  everyPart: /\bevery (morning|afternoon|evening|night)\b/i,
  weekdays: /\b(?:every (?:week ?day|work ?day)|on weekdays|weekdays)\b/i,
  weekends: /\b(?:every weekend|on weekends|weekends)\b/i,
  everyWd: new RegExp(`\\b(?:every|each) ((?:${WD})(?:(?:\\s*(?:,|and|&|\\/)\\s*|\\s+)(?:${WD}))*)s?\\b`, 'i'),
  day: /\b(today|tonight|tomorrow|tmrw|tmr|tomorow|tommorow)\b/i,
  inN: /\bin (\d+|a|an|one|two|three) (day|week)s?\b/i,
  nextWeek: /\bnext week\b/i,
  weekend: /\b(?:on |at )?(this|next|the) weekend\b/i,
  nth: /\bon the (\d{1,2})(?:st|nd|rd|th)\b/i,
  md: new RegExp(`\\b(?:on )?(?:the )?(${MO})\\.? (\\d{1,2})(?:st|nd|rd|th)?(?:,? (20\\d\\d))?\\b`, 'i'),
  dm: new RegExp(`\\b(?:on )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)? (?:of )?(${MO})\\b(?:,? (20\\d\\d))?`, 'i'),
  slash: /\b(?:on )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/,
  wd: new RegExp(`\\b(?:(on|this|next|coming) )?(${WD})\\b`, 'i'),
  range: new RegExp(`\\b(from |at )?(\\d{1,2})(?::(\\d{2}))?\\s*${AP}?\\s*(?:-|–|—|to|until|till)\\s*(\\d{1,2})(?::(\\d{2}))?\\s*${AP}?(?![\\w:])`, 'i'),
  at: new RegExp(`\\b(?:at|by|@)\\s*(\\d{1,2})(?::(\\d{2}))?\\s*${AP}?(?![\\w:])`, 'i'),
  colon: new RegExp(`\\b(\\d{1,2}):(\\d{2})\\s*${AP}?(?![\\w:])`, 'i'),
  ap: new RegExp(`\\b(\\d{1,2})()\\s*${AP}(?![\\w])`, 'i'),
  word: /\b(?:at )?(noon|midday|midnight)\b/i,
  inT: /\bin (\d+|an?|half an) ?(h|hr|hrs|hours?|m|min|mins|minutes?)\b/i,
  part: /\b(?:in the |this )?(morning|afternoon|evening)\b|\bat night\b/i,
  dur: /\bfor (\d+(?:\.\d+)?|an?|half an) ?(h|hr|hrs|hours?|m|min|mins|minutes?)\b/i,
};
const num = s => ({ a: 1, an: 1, one: 1, two: 2, three: 3, 'half an': .5 }[String(s).toLowerCase()] ?? Number(s));
const pm = s => s && /^p/i.test(s), am = s => s && /^a/i.test(s);

export function splitDay(text) {
  const out = [];
  // "every mon, wed and fri" is one plan, so its commas are kept
  const keep = text.replace(new RegExp(`\\b(every|each) ((?:${WD})(?:\\s*(?:,|and|&)\\s*(?:and )?(?:${WD}))+)`, 'gi'), (m, e, l) => `${e} ${l.replace(/\s*(?:,|and|&)\s*(?:and )?/gi, ' ')}`);
  for (const raw of keep.split(/[,;\n]+|\band then\b|\bthen\b|\.\s+(?=[A-Za-z])/i)) {
    let rest = raw;
    // "gym at 8 and call Sam at 9": split on "and" only when both sides have a time of their own
    for (;;) {
      const m = [...rest.matchAll(/\s+(?:and|&)\s+/gi)].find(x => TIMEY.test(rest.slice(0, x.index)) && rest.slice(x.index + x[0].length).trim().length > 2);
      if (!m) break;
      out.push(rest.slice(0, m.index)); rest = rest.slice(m.index + m[0].length);
    }
    out.push(rest);
  }
  return out.map(s => s.replace(/^\s*(?:and|also|&|-|\*|•)\s+/i, '').trim()).filter(Boolean);
}

export function parseDay(text, { now = new Date(), h24 = false } = {}) {
  const T = key(now), nowM = now.getHours() * 60 + now.getMinutes();
  let sticky = null; const parts = splitDay(text);
  return parts.map((src, idx) => {
    let s = ` ${src} `, date = null, time = null, end = null, dur = null, guess = false, repeat = null, bias = null, m;
    const cut = r => { const k = s.match(r); if (k) s = s.slice(0, k.index) + ' ' + s.slice(k.index + k[0].length); return k; };
    if ((m = cut(RX.everyPart))) { repeat = { kind: 'daily' }; bias = m[1].toLowerCase(); }
    else if ((m = cut(RX.weekdays))) repeat = { kind: 'days', days: [1, 2, 3, 4, 5] };
    else if ((m = cut(RX.weekends))) repeat = { kind: 'days', days: [0, 6] };
    else if ((m = cut(RX.every))) repeat = { kind: 'daily' };
    else if ((m = cut(RX.everyWd))) repeat = { kind: 'days', days: [...new Set(m[1].match(new RegExp(WD, 'gi')).map(wd))].sort() };
    const at0 = s.trim();
    let lead = false; const mark = k => { lead = k && at0.toLowerCase().startsWith(k[0].trim().toLowerCase()); };
    if ((m = cut(RX.dur))) { const n = num(m[1]); dur = Math.round(/^h/i.test(m[2]) ? n * 60 : n); }
    if (!repeat) {
      if ((m = cut(RX.day))) { mark(m); const w = m[1].toLowerCase(); date = /^t(o|m)m/.test(w) || w === 'tmr' ? add(T, 1) : T; if (w === 'tonight') bias = 'evening'; }
      else if ((m = cut(RX.inN))) { mark(m); date = add(T, num(m[1]) * (/^w/i.test(m[2]) ? 7 : 1)); }
      else if ((m = s.match(RX.md)) && +m[2] >= 1 && +m[2] <= 31) { cut(RX.md); mark(m); date = ymd(m[3], mo(m[1]), +m[2], now); }
      else if ((m = s.match(RX.dm)) && +m[1] >= 1 && +m[1] <= 31) { cut(RX.dm); mark(m); date = ymd(m[3], mo(m[2]), +m[1], now); }
      else if ((m = s.match(RX.slash)) && +m[1] <= 12 && +m[2] <= 31 && +m[1] > 0 && +m[2] > 0) { cut(RX.slash); mark(m); date = ymd(m[3] && (m[3].length === 2 ? '20' + m[3] : m[3]), m[1] - 1, +m[2], now); }
      else if ((m = s.match(RX.wd)) && wdOk(s, m)) {
        cut(RX.wd); mark(m); let n = (wd(m[2]) - dow(T) + 7) % 7; if (n === 0 && !/this/i.test(m[1] || '')) n = 7; if (/next/i.test(m[1] || '') && n < 7) n += (wd(m[2]) + 6) % 7 > (dow(T) + 6) % 7 ? 7 : 0; date = add(T, n);
      } else if ((m = cut(RX.weekend))) { mark(m); let n = (6 - dow(T) + 7) % 7; if (/next/i.test(m[1])) n += 7; date = add(T, n); }
      else if ((m = s.match(RX.nth)) && +m[1] >= 1 && +m[1] <= 31) { cut(RX.nth); mark(m); let y = now.getFullYear(), q = now.getMonth(); if (+m[1] < now.getDate()) q++; date = key(new Date(y, q, +m[1])); }
      else if ((m = cut(RX.nextWeek))) { mark(m); date = add(T, ((1 - dow(T) + 7) % 7) || 7); }
    }
    if ((m = s.match(RX.part)) && !/good (morning|evening|afternoon)|(morning|evening|afternoon|night) \w+/i.test(s.trim())) { cut(RX.part); bias = bias || (m[1] || 'night').toLowerCase(); }
    const hint = bias ? null : /\b(breakfast|wake|sunrise)\b/i.test(s) ? 'a' : /\b(dinner|supper|bed|sleep|party|movie|sunset)\b/i.test(s) ? 'p' : null;
    const setT = (h, mi, ap) => {
      h = +h; mi = +mi || 0; if (h > 24 || mi > 59) return null; if (h === 24) h = 0;
      if (ap || h > 12 || h === 0) { if (pm(ap) && h < 12) h += 12; if (am(ap) && h === 12) h = 0; return { t: hhmm(h * 60 + mi), g: false }; }
      if (bias) { const want = bias === 'morning' ? 'a' : 'p'; if (want === 'p' && h < 12) h += 12; if (want === 'a' && h === 12) h = 0; return { t: hhmm(h * 60 + mi), g: false }; }
      if (h24) return { t: hhmm(h * 60 + mi), g: false };
      if (hint) return { t: hhmm((h % 12) * 60 + mi + (hint === 'p' && h !== 12 ? 720 : 0)), g: true };
      const a = (h % 12) * 60 + mi, p = a + 720, d = date || (sticky && !repeat ? sticky : T);
      if (d === T && !repeat) return { t: hhmm(a > nowM ? a : p), g: true };
      return { t: hhmm(h === 12 || h < 7 ? p : a), g: true };
    };
    if ((m = s.match(RX.range)) && (m[1] || m[3] || m[4] || m[6] || m[7])) {
      const b = setT(m[5], m[6], m[7]), a = setT(m[2], m[3], m[4] || (m[7] && (+m[2] % 12) * 60 + (+m[3] || 0) <= (+m[5] % 12) * 60 + (+m[6] || 0) ? m[7] : m[7] ? (pm(m[7]) ? 'am' : 'pm') : null));
      if (a && b) { cut(RX.range); time = a.t; guess = a.g; let e = mins(b.t), st = mins(a.t); if (e <= st && b.g) e += 720; if (e <= st) e += 1440; dur = Math.min(e - st, 1440); }
    }
    if (!time) for (const r of ['at', 'colon', 'ap']) if ((m = s.match(RX[r]))) { const a = setT(m[1], m[2], m[3]); if (a) { cut(RX[r]); time = a.t; guess = a.g; break; } }
    if (!time && (m = cut(RX.word))) time = /midnight/i.test(m[1]) ? '00:00' : '12:00';
    if (!time && (m = cut(RX.inT))) { const n = num(m[1]) * (/^h/i.test(m[2]) ? 60 : 1); const t = nowM + n; date = add(T, Math.floor(t / 1440)); time = hhmm(t); }
    if (!time && bias) { time = { morning: '09:00', afternoon: '14:00', evening: '19:00', night: '21:00' }[bias]; guess = true; if (bias === 'evening' && (date || T) === T && nowM >= 1140) time = hhmm(Math.min(1410, Math.ceil((nowM + 30) / 30) * 30)); }
    if (date && lead && idx === 0) sticky = date;
    let title = s.replace(/\s+/g, ' ').trim().replace(/^(?:i (?:need|have|want|got) to|i'?ll|remember to|remind me to|to|then|and)\s+/i, '').replace(/^(?:on|at|by|from|@|:|-)\s+/i, '').replace(/^[:\-–.\s]+/, '').replace(/(?:\s+(?:on|at|by|from|and|in|the|@|-))+$/i, '').replace(/[.\s]+$/, '').trim();
    if (!title) title = src;
    title = title[0].toUpperCase() + title.slice(1);
    if (repeat && !date) { date = T; if (repeat.kind === 'days') while (!repeat.days.includes(dow(date))) date = add(date, 1); }
    return { title, date: date || sticky || T, time, dur, guess, repeat };
  });
}
function wdOk(s, m) { // "sat" and "sun" alone are words too: "sat with Mia", "sun cream"
  if (/^(sat|sun|mon|wed|fri)$/i.test(m[2]) && !m[1]) { const rest = s.slice(m.index + m[0].length).trim(); return !rest || TIMEY.test(rest) || /^(morning|evening|night|afternoon|\d)/i.test(rest); }
  return true;
}
function ymd(y, mth, d, now) {
  if (y) return key(new Date(+y, mth, d));
  const k = key(new Date(now.getFullYear(), mth, d));
  return k < key(now) ? key(new Date(now.getFullYear() + 1, mth, d)) : k;
}
export const repeatText = r => !r ? '' : r.kind === 'daily' ? 'Every day' : r.days.join() === '1,2,3,4,5' ? 'Weekdays' : r.days.join() === '0,6' ? 'Weekends' : 'Every ' + r.days.map(d => DAYS[d].slice(0, 3)).join(', ');
