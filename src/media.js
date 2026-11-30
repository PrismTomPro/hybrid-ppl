// Day backgrounds: a bundled photo per day, or the user's own photo/video stored on the phone.
import { get, put, del } from './db.js';

const LIMIT = { image: 10 * 1024 * 1024, video: 20 * 1024 * 1024 };
const urls = new Map();

export async function bgFor(key) {
  const custom = await get('media', key);
  if (custom) {
    if (!urls.has(key)) urls.set(key, URL.createObjectURL(custom.blob));
    return { type: custom.type, url: urls.get(key) };
  }
  return { type: 'image', url: `img/bg/${key}.jpg` };
}

export async function setCustom(key, file) {
  const type = file.type.startsWith('video') ? 'video' : file.type.startsWith('image') ? 'image' : null;
  if (!type) return 'Pick a photo or a video.';
  if (file.size > LIMIT[type]) return type === 'video' ? 'That video is over 20 MB. Trim it and try again.' : 'That photo is over 10 MB.';
  await put('media', { id: key, type, blob: file });
  if (urls.has(key)) { URL.revokeObjectURL(urls.get(key)); urls.delete(key); }
  return null;
}

export async function clearCustom(key) {
  await del('media', key);
  if (urls.has(key)) { URL.revokeObjectURL(urls.get(key)); urls.delete(key); }
}

export const bgHtml = bg => bg.type === 'video'
  ? `<video class="bgm" src="${bg.url}" autoplay muted loop playsinline></video>`
  : `<img class="bgm" src="${bg.url}" alt="" onerror="this.remove()">`;
