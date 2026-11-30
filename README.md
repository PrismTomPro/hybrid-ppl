# Hybrid PPL

A personal training app for a 6-day program: heavy Push / Pull / Legs, Shoulders & Arms, two kettlebell days, a weekly run and walks. Every set is logged on its own, and every exercise (and each substitute) shows what you did last time and this session's target.

## Install on your phone

- **iPhone (Safari):** open the app's link → Share → **Add to Home Screen**.
- **Android (Chrome):** open the link → ⋮ menu → **Install app**.

After the first open it works fully offline in the gym.

## Your data

Everything you log stays on your phone (nothing is uploaded). Use **Settings → Export** every couple of weeks and keep the file somewhere safe (iCloud Drive, Google Drive, email to yourself). **Import** restores it on a new phone.

## Changing the program

The whole program lives in `src/program.js`: days, exercises, sets, rep ranges and substitutes. Change it, run the tests, commit and push; the phone picks up the new version the next time the app is opened (sometimes it takes two opens).

```
npm test
npm run serve   # http://localhost:5173
```

The design and build plan are in `docs/superpowers/`.
