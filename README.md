# Hybrid PPL

A personal training app for a 6-day program: heavy Push / Pull / Legs, Shoulders & Arms, two kettlebell days, a weekly run and walks. Every set is logged on its own, and every exercise (and each substitute) shows what you did last time and this session's target.

## Install on your phone

- **iPhone (Safari):** open the app's link → Share → **Add to Home Screen**.
- **Android (Chrome):** open the link → ⋮ menu → **Install app**.

After the first open it works fully offline in the gym.

## Your data

Everything you log stays on your phone (nothing is uploaded). Use **Settings → Export** every couple of weeks and keep the file somewhere safe (iCloud Drive, Google Drive, email to yourself). **Import** restores it on a new phone.

## Changing the program

The whole program lives in `src/program.js`: days, exercises, sets, rep ranges and substitutes. Change it, run the tests, **bump `CACHE` in `sw.js`** (e.g. `hppl-v2` → `hppl-v3`), commit and push. The phone downloads the new version in the background and uses it the next time the app is opened. Any new file must also be added to `CORE` in `sw.js`.

```
npm test
npm run serve   # http://localhost:5173
```

The design and build plan are in `docs/superpowers/`.
