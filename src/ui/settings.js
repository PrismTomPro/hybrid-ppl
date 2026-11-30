// Settings: backup, block start, bodyweight, backgrounds.
import { all, put, getMeta, setMeta, snapshot, importAll, uid } from '../db.js';
import { buildBackup, parseBackup } from '../backup.js';
import { todayIso, weekStart } from '../week.js';
import { bgFor, setCustom, clearCustom } from '../media.js';
import { toast, shortDate } from './shared.js';
import { tabBar } from './home.js';

const BGS = [['legs', 'Legs'], ['push', 'Push'], ['kbA', 'Kettlebell A'], ['pull', 'Pull'], ['arms', 'Shoulders & Arms'], ['kbB', 'Kettlebell B'], ['run', 'Run'], ['rest', 'Rest']];

export async function renderSettings(root) {
  const meta = await getMeta();
  const bws = (await all('bodyweight')).sort((a, b) => (a.date < b.date ? 1 : -1));
  const thumbs = await Promise.all(BGS.map(async ([k, name]) => {
    const bg = await bgFor(k);
    const media = bg.type === 'video' ? `<video src="${bg.url}" muted playsinline style="width:56px;height:40px;object-fit:cover;border-radius:6px"></video>`
      : `<img src="${bg.url}" alt="" style="width:56px;height:40px;object-fit:cover;border-radius:6px" onerror="this.style.visibility='hidden'">`;
    return `<div class="field">${media}<span style="flex:1">${name}</span>
      <label class="chip" style="cursor:pointer">Change<input type="file" accept="image/*,video/*" data-bg="${k}" hidden></label>
      <button class="chip" data-reset="${k}">Reset</button></div>`;
  }));
  root.innerHTML = `<div class="wrap" style="padding-top:calc(14px + env(safe-area-inset-top))"><a href="#/">‹ This week</a><h2>Settings</h2>
    <div class="card"><h3>Backup</h3><div class="muted">Your log lives on this phone. Export a copy now and then.</div>
      <div class="field"><span>Last export: ${meta.lastExportAt ? shortDate(meta.lastExportAt) : 'never'}</span><button class="btn" data-a="export">Export</button></div>
      <div class="field"><span>Restore from a backup file</span><label class="btn ghost" style="cursor:pointer">Import<input type="file" accept="application/json,.json" data-a="import" hidden></label></div></div>
    <div class="card"><h3>Training block</h3><div class="field"><span>Block started (week 1)</span><input type="date" value="${meta.blockStart || ''}" data-a="block"></div></div>
    <div class="card"><h3>Bodyweight</h3><div class="field"><input class="num" name="bw" inputmode="decimal" placeholder="lb" aria-label="Bodyweight"><button class="btn" data-a="bw">Save</button></div>
      ${bws.slice(0, 5).map(b => `<div class="field"><span class="muted">${shortDate(b.date)}</span><b>${b.lb} lb</b></div>`).join('')}</div>
    <div class="card"><h3>Backgrounds</h3><div class="muted">Use your own photo or a short video (muted, looping) for any day.</div>${thumbs.join('')}
      <div class="muted" style="margin-top:8px"><a href="img/bg/CREDITS.md">Photo credits</a></div></div></div>`;

  root.insertAdjacentHTML('beforeend', tabBar('settings'));
  const rerender = () => renderSettings(root);
  root.onclick = async e => {
    const a = e.target.closest('[data-a]')?.dataset.a, reset = e.target.closest('[data-reset]')?.dataset.reset;
    if (reset) { await clearCustom(reset); return rerender(); }
    if (a === 'export') {
      const today = todayIso();
      const blob = new Blob([buildBackup(await snapshot(), today)], { type: 'application/json' });
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `hybrid-ppl-backup-${today}.json` });
      document.body.appendChild(link); link.click(); link.remove();
      await setMeta({ lastExportAt: today });
      toast('Backup saved');
      return rerender();
    }
    if (a === 'bw') {
      const lb = parseFloat(root.querySelector('[name=bw]').value);
      if (!(lb > 0)) { toast('Enter your bodyweight'); return; }
      await put('bodyweight', { id: uid(), date: todayIso(), lb });
      return rerender();
    }
  };
  root.onchange = async e => {
    const t = e.target;
    if (t.dataset.a === 'block' && t.value) { await setMeta({ blockStart: weekStart(t.value) }); toast('Block start updated'); return rerender(); }
    if (t.dataset.a === 'import' && t.files[0]) {
      const r = parseBackup(await t.files[0].text());
      if (!r.ok) { toast(r.error); t.value = ''; return; }
      if (!confirm(`Replace everything on this phone with this backup (${r.data.sets.length} sets)? This can't be undone.`)) { t.value = ''; return; }
      try { await importAll(r.data); } catch { toast("Couldn't restore that file. Nothing was changed."); t.value = ''; return; }
      toast('Backup restored');
      location.hash = '#/';
      return;
    }
    if (t.dataset.bg && t.files[0]) {
      const err = await setCustom(t.dataset.bg, t.files[0]);
      if (err) toast(err); else toast('Background updated');
      return rerender();
    }
  };
  root.oninput = root.onfocusin = root.ontouchstart = root.ontouchend = null;
}
