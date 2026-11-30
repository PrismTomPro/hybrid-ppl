// Backup file format. Pure: building and validating only; db.js does the writing.
export const STORES = ['workouts', 'sets', 'runs', 'walks', 'bodyweight'];

export function buildBackup(snapshot, nowIso) {
  const data = {};
  for (const k of STORES) data[k] = snapshot[k] || [];
  data.meta = snapshot.meta || {};
  return JSON.stringify({ app: 'hybrid-ppl', version: 1, exportedAt: nowIso, data });
}

export function parseBackup(text) {
  const bad = { ok: false, error: "That's not a valid backup file from this app. Nothing was changed." };
  let obj;
  try { obj = JSON.parse(text); } catch { return bad; }
  if (!obj || obj.app !== 'hybrid-ppl' || obj.version !== 1 || !obj.data) return bad;
  for (const k of STORES) {
    if (!Array.isArray(obj.data[k])) return bad;
    if (!obj.data[k].every(row => row && typeof row === 'object' && typeof row.id === 'string')) return bad;
  }
  return { ok: true, data: { ...obj.data, meta: obj.data.meta || {} } };
}
