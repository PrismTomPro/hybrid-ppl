# Hybrid PPL Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An installable, offline phone web app that runs the user's 6-day hybrid program, logs every set, shows last time and the next target for every exercise and substitute, and wraps it in an Iron-styled, game-like week view.

**Architecture:** Static site, no build step. Pure logic in small ES modules (program data, history lookups, progression, week/XP math, backup) with Node unit tests. A thin UI layer renders screens into one `index.html` from IndexedDB data. Service worker for offline. Hosted on GitHub Pages.

**Tech Stack:** HTML, CSS, vanilla JavaScript ES modules, IndexedDB, Service Worker + Web App Manifest, Node 26 built-in test runner (`node --test`), Git, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-29-hybrid-ppl-tracker-design.md`

## Global Constraints

- Never offer flat barbell bench press or bodyweight dips anywhere (main or sub). Dip machine is allowed.
- Units: pounds. Kettlebell weight is free numeric entry.
- Every exercise slot has a main exercise plus 2–3 substitutes. History is keyed by **exercise**, not slot.
- Targets are always rep **ranges**. Every set is logged individually (weight, reps; RPE on top sets only).
- Numbers are entered by tapping the number (`<input inputmode="decimal">` / `"numeric"`), no +/− steppers.
- Main lifts: top set 4–6 @ RPE 8 (deadlift 3–5) + back-offs at 90% of top weight (6–8; deadlift 1–2×5). Top set at repMax and RPE ≤ 8 → +5 lb (incline press) / +10 lb (squat, deadlift); repMin–(repMax−1) → same; < repMin or RPE 10 → ×0.925 rounded to 5.
- Double progression: all prescribed sets at repMax → +increment; otherwise same weight.
- Deload = block week 6: sets halved (round up), main top = 85% of last top weight rounded to 5.
- Run rotation by block week: 1: 3 mi easy, 2: 4 easy, 3: 5 easy, 4: 3 tempo, 5: 4 easy, 6: 3 easy.
- XP: +10 per set, +25 per set that beats last time, +50 per completed workout, +25 per run, +10 per walk. Level = floor(xp/500)+1. Streak = consecutive weeks with ≥5 completed training days.
- Rest timer: 180 s after a top set, 90 s otherwise.
- Look: Iron (background #111, cards #1d1d1d, text #f2f2f2, muted #9a9a9a, accent #EF9F27, success #97C459), full-bleed day photo/video with dark overlay.
- No runtime dependencies. Offline-capable. Works on iPhone Safari and Android Chrome.

## Review Focus

1. Substitute never done before → no target, card says "First time: pick a starting weight", inputs empty. (Task 2, Task 3 tests.)
2. Fewer sets logged than prescribed (left early) → no weight bump next time. (Task 3 test.)
3. The same exercise in two slots/days (e.g. hack squat as a sub for squat and leg press; Bayesian curl on Thu and as a Fri sub) → last performance follows the exercise everywhere; "remembered variant" stays per slot. (Task 2 test.)
4. Bad backup file (wrong app, broken JSON, missing arrays) → rejected with a message, current data untouched. (Task 5 test.)
5. Typo on a logged set (2050 lb) → tapping it reopens and overwrites the same entry, and the next target uses the corrected value; opening the same day twice in a week reuses one workout. (Task 2 test + Task 6 step.)

---

### Task 1: Repo, dev server, program data

**Files:**
- Create: `package.json`, `.gitignore`, `scripts/serve.mjs`, `src/program.js`
- Test: `tests/program.test.js`

**Interfaces:**
- Produces:
  - `EXERCISES: Record<string, {id, name, increment:number, kind:'barbell'|'db'|'machine'|'cable'|'kb'|'bodyweight'|'carry'}>`
  - `DAYS: Day[]` in Mon→Sun order, `Day = {id:'legs'|'push'|'kbA'|'pull'|'arms'|'kbB'|'rest', name, weekday:0..6 (Mon=0), run?:true, slots: Slot[]}`
  - `Slot = {id, scheme:'main'|'double'|'kb'|'carry', options:string[] (options[0]=main, then 2–3 subs), sets, repMin, repMax, perSide?:true, superset?:'A1'|'A2', backoff?:{sets, repMin, repMax, pct:0.9}, rpeTop?:true}`
  - `BANNED = ['flat-barbell-bench-press','bodyweight-dip']`
  - `dayById(id): Day`, `slotById(id): {day, slot}`

- [ ] **Step 1:** `git init`, `.gitignore` (`node_modules/`), `package.json` `{ "name":"hybrid-ppl","private":true,"type":"module","scripts":{"test":"node --test tests/","serve":"node scripts/serve.mjs"} }`. `scripts/serve.mjs`: zero-dependency static server on `http://localhost:5173` serving the repo root with correct MIME types for html/js/css/json/webmanifest/svg/png/jpg/mp4.
- [ ] **Step 2: Write failing tests** in `tests/program.test.js`:
  - `every day has a unique id and DAYS has 7 entries with weekdays 0..6`
  - `every slot has 3 or 4 options (main + 2–3 subs) and every option exists in EXERCISES`
  - `no option anywhere is in BANNED`
  - `slot ids are unique across all days`
  - `main slots are back-squat (legs), low-incline-barbell-press (push), conventional-deadlift (pull)`; incline press `increment === 5`, squat and deadlift `increment === 10`
  - `only kbA has run: true`
- [ ] **Step 3: Run** `npm test` → FAIL (module missing).
- [ ] **Step 4: Implement** `src/program.js` by transcribing spec §5 "Sessions" exactly (exercise names, sets, rep ranges, subs, supersets A1/A2 on Wed and Sat). Ids are kebab-case names. Increments: barbell compounds per Global Constraints, other barbell/machine/cable 5, small isolation (lateral raises, curls on cables, kickbacks) 2.5, kb 0 (bell suggestion instead).
- [ ] **Step 5: Run** `npm test` → PASS.
- [ ] **Step 6: Commit** `feat: program data and dev server` (include the spec and this plan in the first commit).

### Task 2: History lookups

**Files:** Create `src/history.js`; Test `tests/history.test.js`

**Interfaces:**
- Consumes: `SetEntry = {id, workoutId, date:'YYYY-MM-DD', ts:number, dayId, slotId, exerciseId, setType:'top'|'backoff'|'work', setIndex:number, weight:number, reps:number, rpe?:number}`; `Run = {id, date, distanceMi, timeSec}`
- Produces:
  - `lastSession(entries, exerciseId, excludeWorkoutId?) → {workoutId, date, sets: SetEntry[] (by setIndex)} | null`
  - `lastVariant(entries, slotId) → string | null`
  - `lastRunAtDistance(runs, mi) → Run | null` (within ±0.25 mi, latest)
  - `upsertEntry(entries, entry) → SetEntry[]` (replace by id, else append)

- [ ] **Step 1: Failing tests:**
  - `lastSession returns null for an exercise never logged`
  - `lastSession returns the most recent workout's sets for that exercise, sorted by setIndex`
  - `lastSession finds an exercise logged under a different slot/day` (hack-squat logged in leg-press slot, queried for squat slot use)
  - `lastSession skips excludeWorkoutId` (current workout doesn't count as "last time")
  - `lastVariant returns the exercise most recently used in that slot, independent of other slots`
  - `upsertEntry with an existing id replaces it, and lastSession then returns the corrected weight` (2050 → 205)
  - `lastRunAtDistance matches 4.1 to a 4 mi query and ignores 5 mi runs`
- [ ] **Step 2: Run** `npm test` → FAIL.
- [ ] **Step 3: Implement** in `src/history.js` (latest = greatest `ts`).
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat: history lookups`

### Task 3: Progression targets and badges

**Files:** Create `src/progression.js`; Test `tests/progression.test.js`

**Interfaces:**
- Consumes: `lastSession` result shape, `Slot`, `EXERCISES[id]`
- Produces:
  - `e1rm(weight, reps) → number` (Epley, 1 decimal)
  - `roundTo(weight, step=5) → number`
  - `mainTarget(last, slot, exercise, {deload}) → {top:{weight, repMin, repMax, rpe:8}, backoff:{weight, sets, repMin, repMax}} | null`
  - `doubleTarget(last, slot, exercise, {deload}) → {weight, sets, repMin, repMax, bumped:boolean} | null`
  - `kbTarget(last, slot, {deload}) → {weight, sets, repMin, repMax, moveUp:boolean} | null`
  - `setBadge(entry, lastSet) → 'beat'|'matched'|'below'|null` (beat = heavier, or same weight and more reps)
  - `rangeNote(reps, repMin, repMax) → 'below'|'above'|null`

- [ ] **Step 1: Failing tests** (values from Global Constraints):
  - `mainTarget(null, …) is null`
  - incline: top 205×6 @8 → top 210, backoff 190 (90% of 210 rounded to 5)
  - squat: top 315×6 @8 → 325; top 315×5 @8 → 315; top 315×3 → 290 (315×0.925=291.4→290); top 315×6 @10 → 290
  - deload: last top 325 → top 275 (85%→276.25→275), backoff sets 1 (ceil(2/2))
  - `doubleTarget`: 80×10,10,10 with range 8–10, 3 sets → 85, bumped true; 80×10,10,9 → 80 false; 80×10,10 (only 2 of 3 sets) → 80 false; null last → null; deload → sets 2 (ceil(3/2)), same weight
  - `kbTarget`: all sets at repMax → moveUp true, weight unchanged
  - `setBadge`: 85×8 vs 80×10 → 'beat'; 80×10 vs 80×10 → 'matched'; 80×9 vs 80×10 → 'below'; no lastSet → null
  - `rangeNote(7,8,10)='below'`, `rangeNote(11,8,10)='above'`, `rangeNote(9,8,10)=null`
  - `e1rm(225,5) = 262.5`
- [ ] **Step 2: Run** → FAIL.  **Step 3: Implement.**  **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: progression rules`

### Task 4: Week, block, run and XP math

**Files:** Create `src/week.js`, `src/xp.js`; Test `tests/week.test.js`, `tests/xp.test.js`

**Interfaces:**
- Consumes: `Workout = {id, date, weekStart:'YYYY-MM-DD', dayId, blockWeek:number, completedAt?:number}`, `SetEntry`, `Run`, `Walk = {id, date, minutes}`, `DAYS`
- Produces:
  - `weekStart(iso) → iso` (Monday), `addDays(iso, n) → iso`
  - `blockWeek(blockStartIso, iso) → 1..6`, `isDeload(week) → boolean`
  - `runTarget(week) → {distanceMi, type:'easy'|'tempo'}`
  - `dayStatuses(weekStartIso, workouts, todayIso) → Record<dayId, 'done'|'next'|'upcoming'|'missed'|'rest'>` (`next` = first unfinished training day of the week; unfinished days before today's weekday and not `next` are `missed`)
  - `computeXp({entries, workouts, runs, walks}) → number`
  - `levelInfo(xp) → {level, into, next:500}`
  - `streak(workouts, todayIso) → number`

- [ ] **Step 1: Failing tests:**
  - `weekStart('2026-12-03') === '2026-11-30'`; Sunday maps to the previous Monday
  - `blockWeek` start → 1; +7 days → 2; +41 days → 6; +42 days → 1
  - `runTarget` table for weeks 1–6 exactly as in Global Constraints
  - `dayStatuses`: Mon done, today Wed, Tue not done → Tue is 'next', Wed 'upcoming', Sun 'rest'
  - `computeXp`: prior session of 2 sets (not completed) + new completed session of 3 sets where set 0 beats the prior set 0 + 1 run + 1 walk = 20 + 30 + 25 + 50 + 25 + 10 = 160
  - `levelInfo(1240) → {level:3, into:240, next:500}`
  - `streak`: last two full weeks with 5 and 6 completed days, week before with 4 → 2; current week counts once it reaches 5
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: week, block, run and XP math`

### Task 5: Storage and backup

**Files:** Create `src/db.js`, `src/backup.js`; Test `tests/backup.test.js`

**Interfaces:**
- Produces:
  - `db.js`: `openDb() → Promise<IDBDatabase>`; `all(store)`, `put(store, obj)`, `del(store, id)`, `getMeta() → {blockStart, lastExportAt, slotVariants?}`, `setMeta(patch)`, `requestPersist()`. Stores: `workouts, sets, runs, walks, bodyweight, media, meta`. DB name `hybrid-ppl`, version 1.
  - `getOrCreateWorkout(weekStartIso, dayId, todayIso) → Promise<Workout>` (one workout per day per week)
  - `backup.js`: `buildBackup(snapshot, nowIso) → string` (`{app:'hybrid-ppl', version:1, exportedAt, data:{workouts, sets, runs, walks, bodyweight, meta}}`); `parseBackup(text) → {ok:true, data} | {ok:false, error:string}`

- [ ] **Step 1: Failing tests** (`backup.js` only; `db.js` is browser-only):
  - round trip: `parseBackup(buildBackup(s))` returns `ok:true` with identical data
  - invalid JSON → `ok:false`, error mentions "not a valid backup file"
  - `app !== 'hybrid-ppl'` → `ok:false`
  - missing `sets` array → `ok:false`
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** both files; import writes to IndexedDB only after `ok:true` (clear stores, then put all, in one transaction).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: storage and backup`

### Task 6: Day screen (logging)

**Files:** Create `index.html`, `css/app.css`, `src/app.js` (hash router: `#/` home, `#/day/<weekStart>/<dayId>`, `#/history`, `#/settings`), `src/ui/day.js`, `src/ui/swap.js`

**Interfaces:**
- Consumes: Tasks 1–5.
- Produces: `renderDay(root, {weekStart, dayId}) → Promise<void>`; `openSwap(slot, onPick)`.

- [ ] **Step 1: Implement the screen** per spec §6 "What the user sees":
  - Hero: day photo/video full-bleed (from `bgFor(dayId)`, Task 8; until then a solid #1d1d1d), dark gradient overlay, day name, block week, deload tag in week 6, progress ring (sets done/total).
  - One card per slot showing the current variant (`lastVariant` or main). Each set row: label (Top / Back-off / Set n), target range, last time for that set, weight and reps inputs (tap-to-type, prefilled from target), RPE input on top sets, Log button.
  - Logged rows show weight × reps, the `setBadge` result and `rangeNote`. Tap a logged row to reopen it; Log again overwrites the same entry id.
  - No history → "First time: pick a starting weight", empty inputs.
  - Exercise complete with all sets at repMax → banner "Next time: N lb".
  - Supersets A1/A2 shown as paired cards. KB slots show "Move up a bell" when `moveUp`.
  - Rest timer bar (180/90 s, Skip). XP toast (+10 / +35) on Log.
  - Swap sheet: 2–3 subs with own last weight/date (or "new"). Picking sets `meta.slotVariants[slotId]` and re-renders with that exercise's numbers.
  - Wed: run card (target from `runTarget`, distance + time inputs, pace mm:ss/mi, last run at that distance). Walk card on every other day (check + minutes).
  - "Finish workout" sets `completedAt` (+50 XP).
- [ ] **Step 2: Verify in browser:** `npm run serve`, open `http://localhost:5173/#/day/<this Monday>/push` in the browser pane at mobile size. Log 3 sets, swap the flat DB press to machine press and back, edit a logged set, reload and confirm everything persisted. Check that no flat bench or dips appear anywhere.
- [ ] **Step 3: Commit** `feat: day logging screen`

### Task 7: Home week screen, history, settings

**Files:** Create `src/ui/home.js`, `src/ui/history.js`, `src/ui/settings.js`; Modify `src/app.js`, `css/app.css`

**Interfaces:**
- Produces: `renderHome(root, weekStartIso)`, `renderHistory(root)`, `renderSettings(root)`.

- [ ] **Step 1: Home:** XP bar with level and streak; block week; 7 day tiles with photo, name, status (`dayStatuses`) and XP earned; week totals (walks, run miles, sets, PRs = new best `e1rm` on main lifts this week); prev/next week arrows (and swipe); level-up animation when `levelInfo().level` increases since last view (`meta.lastLevelSeen`); PR burst on the day screen when a main lift's e1RM beats its best.
- [ ] **Step 2: History:** sessions by date; tap an exercise → its sets over time; main lifts show an e1RM line (inline SVG polyline, no library).
- [ ] **Step 3: Settings:** export (download `hybrid-ppl-backup-YYYY-MM-DD.json`, set `lastExportAt`), import (file picker → `parseBackup` → confirm → replace), set block start date, bodyweight entry, backgrounds per day (Task 8), banner on home if `lastExportAt` is more than 14 days ago.
- [ ] **Step 4: Verify in browser:** log on two days, check tile statuses and XP, move between weeks, export, wipe site data, import, confirm restored.
- [ ] **Step 5: Commit** `feat: home week view, history, settings`

### Task 8: Backgrounds

**Files:** Create `src/media.js`, `img/bg/<dayId>.jpg` ×8 (legs, push, kbA, pull, arms, kbB, run, rest); Modify `src/ui/settings.js`

**Interfaces:**
- Produces: `bgFor(dayId) → Promise<{type:'image'|'video', url}>` (custom blob from `media` store, else `img/bg/<dayId>.jpg`); `setCustom(dayId, file)` (images ≤ 10 MB, videos ≤ 20 MB, otherwise an error message); `clearCustom(dayId)`.

- [ ] **Step 1: Ask the user before downloading** the 8 stock photos (name each source page, Pexels or Unsplash free license, ~200 KB each after compression). Save to `img/bg/`; record photographer + URL in `img/bg/CREDITS.md`.
- [ ] **Step 2: Implement** `src/media.js` and the Settings → Backgrounds picker (`<input type="file" accept="image/*,video/*">`). Videos render as `<video muted loop playsinline autoplay>`.
- [ ] **Step 3: Verify in browser:** each tile and hero shows its photo; replace one with a local video and confirm it loops muted and survives reload.
- [ ] **Step 4: Commit** `feat: day backgrounds`

### Task 9: Offline install and deploy

**Files:** Create `manifest.webmanifest`, `sw.js`, `img/icon.svg`, `img/icon-192.png`, `img/icon-512.png`, `README.md`; Modify `index.html`

- [ ] **Step 1: Implement:** manifest (`name:"Hybrid PPL"`, `display:"standalone"`, `background_color:"#111111"`, `theme_color:"#111111"`, icons); `apple-touch-icon` and `apple-mobile-web-app-capable` meta tags; `sw.js` cache-first for all app files and `img/bg/*`, cache name versioned (`hppl-v1`), old caches deleted on activate; `requestPersist()` on first launch. PNG icons generated from the SVG (PowerShell `System.Drawing` is fine).
- [ ] **Step 2: Verify:** in the browser pane, load once, then stop the server and reload: app still works.
- [ ] **Step 3: Deploy:** the user creates a free GitHub account and an empty public repo (`hybrid-ppl`; public is required for free Pages and holds code only, never workout data). Add the remote and push `main`; the user completes the browser sign-in Git opens. Enable Pages (branch `main`, root). Confirm the live URL loads.
- [ ] **Step 4:** `README.md`: install steps (iPhone: Share → Add to Home Screen; Android: menu → Install app), backup advice, how tweaks are deployed.
- [ ] **Step 5: Commit and push** `feat: offline install and deploy`
