// Bottom sheet listing a slot's main exercise and substitutes, each with its own last numbers.
import { EXERCISES } from '../program.js';
import { lastSession } from '../history.js';
import { shortDate } from './shared.js';
import { photoThumb } from './photo.js';

export function openSwap({ slot, currentId, entries, excludeWorkoutId, onPick }) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  const opts = slot.options.filter(id => EXERCISES[id]).map(id => {
    const l = lastSession(entries, id, excludeWorkoutId);
    const s = l && (l.sets.find(x => x.setType === 'top') || l.sets[0]);
    const info = s ? `last ${s.weight}×${s.reps} · ${shortDate(l.date)}` : 'new: pick a weight';
    return `<button class="opt ${id === currentId ? 'on' : ''}" data-id="${id}" style="align-items:center">
      ${photoThumb(id)}<span style="flex:1">${EXERCISES[id].name}${id === slot.options[0] ? ' <span class="muted">main</span>' : ''}</span>
      <span class="muted">${info}</span></button>`;
  }).join('');
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="Swap exercise">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>Swap ${EXERCISES[currentId].name}</b>
    <button class="iconbtn" data-x aria-label="Close">×</button></div>${opts}</div>`;
  bg.addEventListener('click', e => {
    const o = e.target.closest('.opt');
    if (o) { bg.remove(); if (o.dataset.id !== currentId) onPick(o.dataset.id); return; }
    if (e.target === bg || e.target.closest('[data-x]')) bg.remove();
  });
  document.body.appendChild(bg);
}
