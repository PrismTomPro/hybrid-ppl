// Exercise photos: a two-frame thumbnail that flips between start and end position,
// and a full-size view on tap. Photos: free-exercise-db (public domain).
import { PHOTOS } from '../photos.js';
import { EXERCISES } from '../program.js';

const src = (id, f) => `img/ex/${PHOTOS[id]}-${f}.jpg`;

export function photoHtml(id, size = '') {
  if (!PHOTOS[id]) return '';
  return `<button class="exph ${size}" data-a="photo" data-ex="${id}" aria-label="Show how to do ${EXERCISES[id]?.name || 'this exercise'}">
    <img src="${src(id, 0)}" loading="lazy" alt=""><img class="f2" src="${src(id, 1)}" loading="lazy" alt=""></button>`;
}

export const photoThumb = id => (PHOTOS[id]
  ? `<span class="exph sm"><img src="${src(id, 0)}" loading="lazy" alt=""><img class="f2" src="${src(id, 1)}" loading="lazy" alt=""></span>` : '');

export function openPhoto(id) {
  if (!PHOTOS[id]) return;
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <b>${EXERCISES[id]?.name || ''}</b><button class="iconbtn" aria-label="Close">×</button></div>
    <div class="exbig"><figure><img src="${src(id, 0)}" alt="Start position"><figcaption class="muted">Start</figcaption></figure>
    <figure><img src="${src(id, 1)}" alt="End position"><figcaption class="muted">Finish</figcaption></figure></div></div>`;
  bg.addEventListener('click', () => bg.remove());
  document.body.appendChild(bg);
}
