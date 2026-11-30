// IndexedDB storage. Everything lives on the phone.
import { STORES } from './backup.js';

const NAME = 'hybrid-ppl';
let dbp;

export function openDb() {
  dbp ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of [...STORES, 'media', 'meta']) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

const done = req => new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
const store = async (name, mode = 'readonly') => (await openDb()).transaction(name, mode).objectStore(name);

export const all = async name => done((await store(name)).getAll());
export const get = async (name, id) => done((await store(name)).get(id));
export const put = async (name, obj) => done((await store(name, 'readwrite')).put(obj));
export const del = async (name, id) => done((await store(name, 'readwrite')).delete(id));

export async function getMeta() {
  return (await get('meta', 'meta')) || { id: 'meta', slotVariants: {} };
}
export async function setMeta(patch) {
  const m = { ...(await getMeta()), ...patch, id: 'meta' };
  await put('meta', m);
  return m;
}

export async function requestPersist() {
  try { if (navigator.storage?.persist) return await navigator.storage.persist(); } catch {}
  return false;
}

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

/** One workout per day per week: reuse it if it exists. */
export async function getOrCreateWorkout(weekStartIso, dayId, todayIso, blockWeek) {
  const found = (await all('workouts')).find(w => w.weekStart === weekStartIso && w.dayId === dayId);
  if (found) return found;
  const w = { id: uid(), date: todayIso, weekStart: weekStartIso, dayId, blockWeek };
  await put('workouts', w);
  return w;
}

export async function snapshot() {
  const out = {};
  for (const s of STORES) out[s] = await all(s);
  const { id, ...meta } = await getMeta();
  out.meta = meta;
  return out;
}

/** Replace all data in one transaction (only called after parseBackup said ok). */
export async function importAll(data) {
  const db = await openDb();
  const tx = db.transaction([...STORES, 'meta'], 'readwrite');
  const result = new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = tx.onabort = () => rej(tx.error || new Error('Import cancelled')); });
  try {
    for (const s of STORES) {
      const os = tx.objectStore(s);
      os.clear();
      for (const row of data[s]) os.put(row);
    }
    tx.objectStore('meta').put({ ...data.meta, id: 'meta' });
  } catch (err) {
    tx.abort(); // nothing is cleared unless every row went in
    throw err;
  }
  return result;
}
