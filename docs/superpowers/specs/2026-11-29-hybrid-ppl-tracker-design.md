# Hybrid PPL Program + Progress Tracker — Design

Date: 2026-11-29
Status: draft for approval (rev 2: substitutions, arm priority, core in all directions)

## 1. Intent

A personal 6-day training program and a phone app that runs it.

**Who:** one advanced lifter (10 years of training), training at a fully equipped commercial gym (Core24, Charlotte NC). Sessions run 45–80 min.

**Goal, in the user's words:** a "chiseled physique: big arms and legs, big chest, solid defined core", and to "feel powerful." **Arms are the top size priority.** The core should be trained in every direction, for strength and for abs that show at the right body fat.

**Why an app:** the user's current spreadsheet (the Pure Bodybuilding PPL sheet) has no last-time lookup. You scroll back to find what you did. The app's core job is to show, for every exercise **and every substitute**, what was lifted last time, and to suggest this week's target, so progressive overload happens on autopilot.

## 2. Goals, non-goals, anti-goals

**Goals**
- Heavy Push / Pull / Legs days that build real strength on a main lift each, plus muscle-building work.
- Two kettlebell days (one strength/core, one power), one shoulders & arms day, one run a week (3–5 mi, varying), and a 1-hour walk every other day.
- Arms trained directly 4×/week at roughly 14–16 hard sets each for biceps and triceps.
- Core trained in all five directions every week (§5, Core map).
- 2–3 ready substitutes for every exercise. Picking one fills in that exercise's own weight from last time.
- An installable web app that works offline at the gym, stays available when the user's PC is off, and shows previous performance plus a suggested target for every exercise.
- Easy to tweak later without a rebuild. Usage budget matters to the user.

**Non-goals (v1)**
- Nutrition or calorie tracking. Bodyweight logging only.
- Accounts, multiple users, cloud sync, App Store distribution.
- In-app program editor. Program changes are made by editing one program data file.
- Rest timer, charts beyond a simple main-lift trend, social features.

**Anti-goals (a failure even if it works)**
- Logging that's slow or fiddly mid-set. Logging a set or swapping an exercise must take a couple of taps.
- Ever suggesting flat barbell bench press or bodyweight dips (user can't do them; dip machine is fine).
- A substitute that starts blank or borrows the wrong exercise's weight when it has its own history.
- Losing training history. There must be an export/backup.

## 3. Constraints

- No flat barbell bench, no bodyweight dips. Dip machine is OK.
- Units: pounds. Kettlebells are logged at whatever weight the gym's bells are; the app accepts any number.
- Sessions ≤ 80 min of lifting. The Wednesday run may be done later in the day.
- Must work on the user's phone without the PC running (static hosting).
- The user's PC is Windows; building happens there.

## 4. Approaches considered

**Program structure**
- *Upper / Lower / Arms ×2* (proposed first): best spread of fatigue, arms 4×/week. **Rejected by the user**, who wants to keep Push/Pull/Legs.
- *PPL ×2 with kettlebell finishers*: familiar, but drops the arms day, stacks swings on pull days, and sessions run long.
- **Chosen (user's design):** heavy Push, Pull, Legs once each, plus Shoulders & Arms, plus two dedicated kettlebell days. Ordered to keep hard hinge/hamstring work apart (§5). Arm and core work is spread across all six days to reach the targets without lengthening any single session too much.

**App**
- **Chosen: installable web app (PWA)**, static-hosted, data on the phone, export/import backup. Cheapest to build and tweak, works on iPhone and Android, works offline.
- *React Native / Expo app*: more native feel, but more setup, an Apple $99/yr account on iPhone, and more usage to build and change.
- *Smart Google Sheet*: fastest, but clumsy on a phone mid-set and hard to keep improving.

## 5. The program

### Weekly layout

| Day | Session | Main lift | Arms | Core |
|---|---|---|---|---|
| Mon | Legs (heavy) | Back squat | — | Flexion (hanging leg raise) |
| Tue | Push (heavy) | Low-incline barbell press | Triceps | Loaded flexion (cable crunch) |
| Wed | Kettlebell A (strength + core) + Run | — | Biceps + triceps superset | Anti-extension, anti-lateral flexion, lateral |
| Thu | Pull (heavy) | Conventional deadlift | Biceps | Anti-rotation (Pallof) |
| Fri | Shoulders & Arms | — | Biceps + triceps, done first | Rotation (woodchop) |
| Sat | Kettlebell B (power) | — | Biceps + triceps superset | Bracing (swings, carries) |
| Sun | Off | — | — | — |
| Every other day | 1-hour walk | — | — | — |

**Why this order:** squats (Mon), deadlifts (Thu) and swings (Sat) hit the same lower back and hamstrings, so each gets at least 2 days of space. KB A on Wednesday has no ballistics, so Thursday's deadlift starts fresh. The run sits on the lightest leg day.

The app follows a **sequence, not the calendar**. "Next workout" is the next day in order, so a missed day doesn't break anything. Any day can be picked manually.

### Arm plan (why this will grow your arms)
- **Frequency:** direct arm work on 5 of 6 days. Biceps 4×/week (Wed, Thu, Fri, Sat), triceps 4×/week (Tue, Wed, Fri, Sat), plus the dip machine and all pressing and pulling.
- **Volume:** about **16 direct sets/week for biceps** and **14 direct + 3 dip-machine sets for triceps**. That sits in the high-growth range the research found for advanced lifters (12–20+ per priority muscle), while leaving recovery for the heavy days.
- **Stretch-biased picks:** overhead triceps extensions (one study found 1.5× more long-head growth than pushdowns; the long head is most of the triceps' size), incline and Bayesian curls (biceps worked at full stretch), and preacher curls. Each arm gets a mix of stretched, mid-range and fully contracted exercises.
- **Effort:** arm sets end 0–1 reps short of failure. The last set may go to failure.
- **Friday puts arms first,** while you're fresh, before the shoulder work.
- **Honest caveat:** at 10 years of training, arm growth is slow, around fractions of an inch per year. It also needs a small calorie surplus (Nutrition Booklet: 5–15% surplus when building). The app's last-time numbers are how you'll see it working: rising weights on curls and extensions at the same reps.

### Core map (all directions, every week)

| Direction | What it does for you | Exercise (day) |
|---|---|---|
| **Flexion, loaded** | Thickens the "six-pack" muscle so it shows more when lean | Cable crunch (Tue); hanging leg raise (Mon) |
| **Rotation** | Builds the obliques, the lines along the sides of the abs | Cable woodchop, high-to-low (Fri) |
| **Anti-rotation** | Resisting twisting, for a strong braced trunk under heavy lifts | Pallof press (Thu); single-arm KB work |
| **Anti-extension** | Deep abdominal strength, protects the lower back | Ab wheel rollout (Wed) |
| **Lateral / anti-lateral flexion** | Obliques and the deep side muscles; a solid, thick waist without blocky bulk | Suitcase carry, KB windmill (Wed) |
| **Bracing under load** | The "powerful" feeling: a rigid trunk when lifting and swinging | Squat, deadlift, swings, farmer carries, get-ups |

- About **15 direct core sets a week**, plus carries and get-ups.
- Loaded core moves (cable crunch, woodchop, Pallof, leg raise with an ankle or DB weight) use the same double progression as everything else, so the app pushes them forward like any other lift.
- Abs show at roughly 10–12% body fat. That part is diet; this plan makes sure there's thick, strong muscle underneath when you get there.

### Blocks and deloads
- 6-week blocks: weeks 1–5 progress; **week 6 is a deload** (about half the sets, effort eased to 3–4 reps short of failure, main lifts at ~85% of the week-5 top set).
- v1 runs one template. Variety comes through the substitutes.

### Effort and progression rules

**Main lifts** (squat, incline press, deadlift): one **top set** of 4–6 reps at about 2 reps short of failure (RPE 8), then **2 back-off sets** of 6–8 at ~90% of the top-set weight.
- Hit 6 reps on the top set at RPE ≤ 8 → next time add **5 lb** (incline press) or **10 lb** (squat, deadlift).
- Hit 4–5 → repeat the weight.
- Under 4, or RPE 10 → drop 5–10%.
- Deadlift uses 3–5 reps on the top set and 1–2 back-off sets of 5.
- The app logs RPE on top sets only and tracks an estimated 1-rep max (Epley: weight × (1 + reps/30)) for a trend line.

**Everything else:** double progression. Each exercise has a rep range (e.g. 8–10). When every working set reaches the top of the range, next time add weight (5 lb on most; 2.5–5 lb on small isolation lifts if the gym has them), then build reps back up. Sets end about 0–2 reps short of failure. The last set of isolation lifts may go to failure.

**Kettlebells:** within a bell, progress reps → sets → shorter rest. When every set hits the target, the app suggests the next bell up, starting at the bottom of the range.

### Sessions (starting template; tweakable)

Sets × reps. **Subs** are the 2–3 ready swaps for each exercise. Each sub keeps its own history, so swapping fills in that exercise's own weight from last time. Nothing in any sub list is flat barbell bench or bodyweight dips.

**Mon — Legs (heavy)** (~70 min)
1. Back squat: top 1×4–6 + 2×6–8 back-off. Subs: hack squat, Smith squat, safety-bar squat.
2. Seated leg curl: 3×8–10. Subs: lying leg curl, Nordic curl (assisted), single-leg machine curl.
3. Leg press: 3×8–10. Subs: hack squat, pendulum squat, belt squat.
4. Leg extension: 3×10–12. Subs: sissy squat, single-leg extension, reverse Nordic.
5. Hip adduction machine: 2×10–12. Subs: cable adduction, Copenhagen plank.
6. Standing calf raise: 3×10–12. Subs: leg-press calf press, seated calf raise, Smith calf raise.
7. Hanging leg raise: 3×10–15 (add a DB between the feet once 15 is easy). Subs: Roman chair leg raise, reverse crunch on decline bench, captain's chair raise.

**Tue — Push (heavy)** (~75 min)
1. Low-incline barbell press (about 15–30°): top 1×4–6 + 2×6–8 back-off. Subs: low-incline Smith press, heavy flat DB press, incline machine press.
2. Flat dumbbell press: 3×8–10. Subs: machine chest press, low-incline DB press, Smith low-incline press.
3. Cable lateral raise: 3×12–15. Subs: DB lateral raise, machine lateral raise, lean-away DB raise.
4. Pec deck: 3×12–15. Subs: cable flye (mid), DB flye, bent-over cable flye.
5. Dip machine: 3×8–10. Subs: decline machine press, close-grip Smith press, close-grip DB press.
6. Overhead cable triceps extension (bar or rope): 3×10–12. Subs: seated DB French press, EZ overhead extension, single-arm overhead cable extension.
7. Cable crunch: 3×10–12. Subs: weighted decline crunch, machine crunch, kneeling band crunch.

**Wed — Kettlebell A: strength + core** (~45 min) **+ Run**
1. Double KB clean & press: 5×5. Subs: single-arm KB press (5×5 per side), KB bottoms-up press, seated DB press.
2. Turkish get-up: 3×2 per side (slow). Subs: half get-up, KB arm bar.
3. Suitcase carry (one KB, one side at a time): 4×40 yd. Subs: single-arm front-rack carry, single-arm overhead carry.
4. Bench-supported single-arm KB row: 3×10–12 per side. Subs: single-arm DB row, KB gorilla row, chest-supported DB row.
5. KB windmill: 3×5 per side. Subs: KB side bend, cable side bend, weighted side plank.
6. Ab wheel rollout: 3×8–15. Subs: body-saw plank, stability-ball rollout, barbell rollout.
7. Arm superset, 3 rounds: A1 cable curl 3×10–12 (subs: EZ-bar curl, DB curl, KB curl) / A2 single-arm overhead cable triceps extension 3×10–12 (subs: KB skull crusher, DB overhead extension, rope overhead extension).
8. **Run:** 3 → 4 → 5 mi rotation week to week, conversational pace. Week 4 of each block is a tempo run (middle mile(s) comfortably hard). Deload week is 3 mi easy. Run after the KB work or later that day.

**Thu — Pull (heavy)** (~75 min)
1. Conventional deadlift: top 1×3–5 + 1–2×5 back-off. Subs: trap-bar deadlift, sumo deadlift, block pull.
2. Weighted pull-up: 3×6–8. Subs: lat pulldown, weighted chin-up, machine pulldown.
3. Chest-supported row (machine or T-bar): 3×8–10. Subs: seal row, cable row, single-arm machine row.
4. Cross-body lat pull-around: 3×10–12. Subs: single-arm lat pulldown, straight-arm pulldown, lat-focused cable row.
5. Reverse pec deck: 3×12–15. Subs: face pull, rear-delt cable flye, rear-delt DB raise.
6. Bayesian cable curl: 3×10–12. Subs: incline DB curl, behind-body single-arm cable curl, lying cable curl.
7. Hammer curl: 2×10–12. Subs: rope hammer curl, cross-body hammer curl, reverse-grip EZ curl.
8. Pallof press: 3×10–12 per side. Subs: half-kneeling Pallof, cable anti-rotation hold, landmine anti-rotation.

**Fri — Shoulders & Arms** (~75 min, arms first)
1. EZ-bar preacher curl: 3×8–12. Subs: machine preacher curl, single-arm DB preacher, spider curl.
2. EZ-bar skull crusher (to behind the head): 3×10–12. Subs: cable skull crusher, DB skull crusher, Smith JM press.
3. Seated DB shoulder press: 3×8–10. Subs: machine shoulder press, standing barbell press, Arnold press.
4. Cuffed cable lateral raise: 4×10–15. Subs: DB lateral raise, machine lateral raise, cross-body cable Y-raise.
5. Incline DB stretch curl: 2×12–15. Subs: Bayesian cable curl, drag curl, cable curl.
6. Triceps pressdown: 2×12–15. Subs: rope pressdown, diverging pressdown, cable kickback.
7. Rear-delt cable flye: 3×12–15. Subs: reverse pec deck, face pull, chest-supported rear-delt raise.
8. Cable woodchop, high-to-low: 3×10–12 per side. Subs: low-to-high woodchop, landmine rotation, half-kneeling cable chop.

**Sat — Kettlebell B: power + conditioning** (~45 min)
1. One-arm KB swing: 10 sets of 10 every minute on the minute, alternating arms. Subs: two-hand swing, double KB swing, hip-hinge cable pull-through (if hips/back need a break).
2. KB snatch: 5×5 per side. Subs: KB high pull, single-arm DB snatch, KB clean & push press.
3. Double KB clean: 5×3. Subs: single-arm KB clean, dead clean, DB hang clean.
4. KB goblet squat: 3×8–12 (moderate, 2 days before heavy squats). Subs: double front-rack KB squat, DB goblet squat, KB split squat.
5. Farmer carry, heavy: 3×60 yd. Subs: trap-bar carry, KB front-rack carry, DB farmer carry.
6. Arm superset, 3 rounds: A1 machine preacher curl 3×10–12 (subs: KB curl, spider curl, cable curl) / A2 cable kickback 3×12–15 (subs: KB kickback, rope pressdown, DB kickback).

*Reference:* the user's kettlebell muscle-gain article (gym-mikolo.com) recommends swings, goblet squats, clean & press, snatches, get-ups and rows at about 3 sets of 6–15. Both KB days cover that list. The article cites no studies, so the set/rep choices here follow the research notes.

**Weekly volume check (direct sets):** biceps ~16, triceps ~14 (+3 dip machine), chest ~12 (+ overlap), side delts ~10, rear delts ~6, back ~12, quads ~12, hamstrings ~5 + deadlift + swings, core ~15 + carries and get-ups.

### Walks and bodyweight
- 1-hour walk every other day: logged as a check-off with minutes.
- Bodyweight: optional log entry, for watching the trend toward ab definition. Nutrition otherwise lives outside the app (the Nutrition Booklet still applies).

## 6. The app

### What the user sees

**Today screen** (opens here):
```
Week 3 of 6 · Tue · PUSH (heavy)              [Pick another day]

Low-incline barbell press        Last (Nov 22): top 205×6 @8 · 185×8, 185×7
  Target: top 210×4–6 @8, back-offs 190×6–8
  [ 210 ]lb × [ 6 ] RPE [8]  ✓     + set
Flat DB press   3×8–10           Last: 80×10, 80×10, 80×9      [⇄ Swap]
  Target: 80×10 all sets → then 85
  ...
```
**Swap sheet** (tap ⇄):
```
Swap Flat DB press for:
  Machine chest press        last: 180×10 (Nov 8)
  Low-incline DB press       last: 70×10 (Oct 25)
  Smith low-incline press    never done: pick a starting weight
```
- Each exercise shows **last performance** (by exercise, wherever it was last done) and a **target** from the rules in §5.
- **Substitutes:** the swap sheet lists that slot's 2–3 subs, each with its own last weight and date. Picking one fills in its last weight and target. The slot remembers the last variant used, so next week opens on it (one tap to switch back).
- **Every set is logged individually:** each set row has its own weight, reps, and Log button, and shows last time's numbers for that same set. Targets are always shown as **rep ranges** (e.g. top 4–6, back-offs 6–8, accessories 8–10), never a single number.
- **Entering numbers: tap the number itself** and the phone's number pad opens to type the value (no +/− steppers). Weight and reps prefill from the target, so an unchanged set is a single tap on Log.
- After logging, the set shows a **Beat last / Matched / Below last** badge. Reps outside the range get a note ("below range", or "above range: add weight next time"). Tapping a logged set reopens it for correction.
- **Rest timer** starts automatically on Log (3 min after top sets, 90 s otherwise), with Skip.
- **Progress ring** in the header fills as sets are logged. When every set of an exercise hits the top of its range, a banner shows next time's weight.
- Prototype reviewed with three styles: A · Iron (dark/amber), B · Clean (light/blue), C · Arcade (dark/purple with XP, levels, streak). **Chosen: Iron look (near-black, amber accent, bold numbers) with Arcade's game features.**

**Home screen: the week** (the app opens here):
```
[ full-bleed photo, dark overlay ]
Level 7 · 340/500 XP  ▓▓▓▓▓▓░░░   4-week streak
Block week 3 of 6
Mon  Legs            ✓  +185 XP
Tue  Push            ●  Today: 0/21 sets
Wed  KB A + Run 4 mi ○
Thu  Pull            ○
Fri  Shoulders/Arms  ○
Sat  KB B            ○
Sun  Rest
Walks 2/4 · Run 0/4 mi · Sets 22/120 · PRs this week 3
```
- Each day is a tile with its photo, status (done / today / upcoming / missed) and XP earned. Tap a tile to open that day's workout screen (the logging screen above). Swipe or arrows move to previous weeks to look back.
- The week is laid out Mon–Sun, but a missed day can still be opened and done later in the week. "Today" highlights the first unfinished day, so the earlier "sequence, not calendar" rule still holds.

**Photo or video backgrounds:**
- Every workout day (Legs, Push, KB A, Pull, Shoulders & Arms, KB B, Run, Rest) has its own background, shown full-bleed at the top of the day screen and on its home tile. A dark gradient overlay keeps text readable.
- The app ships with one free-licensed stock photo per day (Pexels or Unsplash license, which allows free use; Claude asks before downloading them). Files are compressed to about 200 KB each so the offline app stays light.
- **Settings → Backgrounds:** replace any day's background with a photo or short video from the phone (videos play muted and looping; capped at about 20 MB, stored on the phone with the rest of the data, and included in backups optionally since they're large).

**Game features (from Arcade):**
- XP: +10 per logged set, +25 for beating last time on a set, +50 for finishing a session, +25 for the run, +10 per walk.
- Levels every 500 XP, with a level-up animation. Streak = consecutive weeks with at least 5 of 6 sessions done.
- "PR" burst animation when a main lift's estimated 1RM is a new best.
- Beat-last badges, progress ring and rest timer as described above.
- Supersets show as paired cards (A1/A2).
- Kettlebell days show the bell weight and a "move up" hint when earned.
- Wednesday adds a **run card**: target distance for this week; enter distance + time; pace is calculated; shows last run of the same distance.
- A walk card on walk days (check + minutes).

**History screen:** list of sessions by date. Tap an exercise to see its history; main lifts show an estimated-1RM line.

**Settings:** export backup (JSON file), import backup, restart/advance block week, bodyweight log.

### Data
- All data lives on the phone (IndexedDB), with persistent storage requested so the browser doesn't clear it.
- Records: workouts (date, day, block week), set entries (exercise ID, slot ID, set type: top/back-off/working/kb, weight, reps, RPE optional), runs (date, distance, time), walks (date, minutes), bodyweight (date, lb).
- History is keyed by **exercise**, not slot, so a substitute's numbers follow it to any day it's used.
- **The program is a single data file** (days, slots, main exercise, 2–3 subs per slot, sets, rep ranges, progression type, increments, supersets). Tweaks = edit that file and redeploy.
- **Backup:** iPhone Safari can clear storage for web pages that haven't been used for a while. An app added to the home screen is generally exempt, but export is the safety net. The app reminds the user to export if it's been 2+ weeks.

### Platform and hosting (Claude's calls)
- Plain HTML/CSS/JavaScript, no build step. Keeps tweaks cheap.
- Service worker + web app manifest so it installs to the home screen and works fully offline.
- Hosted free on **GitHub Pages**, which serves it 24/7 independent of the user's PC. The user creates a free GitHub account themselves. Claude pushes code and redeploys on tweaks.
- Progression logic, last-performance lookup and substitute lookup live in plain modules with unit tests (Node's built-in test runner).

## 7. Left to the builder
- Exact visual style (dark, high-contrast, big tap targets recommended for gym use).
- IndexedDB wrapper choice (a tiny hand-rolled helper is fine).
- Rounding: barbell targets to the nearest 5 lb; dumbbells to the gym's DB steps (assume 5 lb).

## 8. Open items for the user
- Phone: iPhone or Android? (Design works on both; it only changes install instructions.)
- Confirm the low-incline barbell press is OK as the heavy push lift. If not, heavy flat DB press becomes the main lift.
