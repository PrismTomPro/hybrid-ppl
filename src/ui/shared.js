// Small UI helpers shared by screens.
import { addDays, weekdayOf } from '../week.js';

export function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.getElementById('toasts').appendChild(t);
  setTimeout(() => t.remove(), 1700);
}

export function burst(big, small) {
  const b = document.createElement('div');
  b.className = 'burst';
  b.innerHTML = `<div><b>${big}</b><span>${small}</span></div>`;
  document.body.appendChild(b);
  buzz([60, 40, 120]);
  setTimeout(() => b.remove(), 2300);
}

/** Bottom sheet with a title and HTML body; closes on tap outside or ×. */
export function sheet(title, body) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="${title}"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
    <b style="font-size:17px">${title}</b><button class="iconbtn" data-x aria-label="Close">×</button></div>${body}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-x]')) bg.remove(); });
  document.body.appendChild(bg);
}

export const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

export function ring(done, total, size = 52) {
  const r = size / 2 - 5, c = 2 * Math.PI * r, p = total ? done / total : 0;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="${done} of ${total} sets">
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.15)" stroke-width="5"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"
    stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset .4s"/>
  <text x="50%" y="50%" dy="4" text-anchor="middle">${done}/${total}</text></svg>`;
}

export function fmtTime(sec) {
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = String(sec % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function parseTime(text) {
  const parts = String(text).trim().split(':').map(Number);
  if (!parts.length || parts.some(n => !Number.isFinite(n) || n < 0)) return NaN;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = iso => `${MON[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`;
export const dayLabel = (cs, pos) => { const d = addDays(cs, pos); return `${DOW[weekdayOf(d)]} ${shortDate(d)}`; };
export const DOW_SHORT = DOW;
