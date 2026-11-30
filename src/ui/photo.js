// Exercise photos (still) and form tips. Source: free-exercise-db (public domain).
import { PHOTOS } from '../photos.js';
import { TIPS } from '../tips.js';
import { EXERCISES } from '../program.js';
import { sheet } from './shared.js';

const src = (id, f) => `img/ex/${PHOTOS[id]}-${f}.jpg`;

export function photoHtml(id, size = '') {
  if (!PHOTOS[id]) return `<span class="exph ${size} none" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8" stroke="#555" stroke-width="2" stroke-linecap="round"/></svg></span>`;
  return `<button class="exph ${size}" data-a="photo" data-ex="${id}" aria-label="Show how to do ${EXERCISES[id]?.name || 'this exercise'}">
    <img src="${src(id, 0)}" loading="lazy" alt=""></button>`;
}

export const photoThumb = id => (PHOTOS[id] ? `<span class="exph sm"><img src="${src(id, 0)}" loading="lazy" alt=""></span>` : '');

export function openPhoto(id) {
  if (!PHOTOS[id]) return;
  if (PHOTOS[id].startsWith('wger-')) { // single drawing showing both positions
    sheet(EXERCISES[id]?.name || '', `<img src="${src(id, 0)}" alt="How to do it" style="width:100%;border-radius:10px;background:#fff">`);
    return;
  }
  sheet(EXERCISES[id]?.name || '', `<div class="exbig"><figure><img src="${src(id, 0)}" alt="Start position"><figcaption class="muted">Start</figcaption></figure>
    <figure><img src="${src(id, 1)}" alt="End position"><figcaption class="muted">Finish</figcaption></figure></div>`);
}

export function openTip(id) {
  const steps = TIPS[PHOTOS[id]] || [];
  sheet(`Tip · ${EXERCISES[id]?.name || ''}`, steps.length
    ? `<ol class="tips">${steps.map(s => `<li>${s}</li>`).join('')}</ol><div class="muted">Form steps from a public exercise library; some substitutes use the closest match.</div>`
    : '<div class="muted">No tip for this one yet.</div>');
}
