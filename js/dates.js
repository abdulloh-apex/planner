// Dates are plain "2027-01-05" strings in the visitor's own time zone.
const p2 = n => String(n).padStart(2, '0');
export const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => key(new Date());
export const add = (k, n) => { const d = toDate(k); return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
export const diff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
export const dow = k => toDate(k).getDay();
export const weekOf = (k, start = 1) => { const first = add(k, -((dow(k) - start + 7) % 7)); return Array.from({ length: 7 }, (_, i) => add(first, i)); };
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const day3 = k => DAYS[dow(k)].slice(0, 3);
export const mon3 = k => MONTHS[toDate(k).getMonth()].slice(0, 3);
export const dnum = k => toDate(k).getDate();
export const long = k => `${DAYS[dow(k)]}, ${MONTHS[toDate(k).getMonth()]} ${dnum(k)}`;
export const short = k => `${mon3(k)} ${dnum(k)}`;
export function near(k) {
  const n = diff(today(), k);
  if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
  if (n > 1 && n < 7) return DAYS[dow(k)];
  return `${day3(k)}, ${short(k)}` + (toDate(k).getFullYear() !== new Date().getFullYear() ? ` ${toDate(k).getFullYear()}` : '');
}
export const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const hhmm = n => { n = ((Math.round(n) % 1440) + 1440) % 1440; return `${p2(Math.floor(n / 60))}:${p2(n % 60)}`; };
export function clock(t, h24) {
  if (!t) return ''; const [h, m] = t.split(':').map(Number);
  return h24 ? `${h}:${p2(m)}` : `${h % 12 || 12}:${p2(m)} ${h < 12 ? 'AM' : 'PM'}`;
}
export const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? `${h}:${p2(Math.floor(s / 60) % 60)}` : Math.floor(s / 60)) + ':' + p2(s % 60); };
export const lenText = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
