// The training program as data. Edit this file to tweak exercises, sets, reps or subs.
// Slot.options[0] is the main exercise; the rest are 2-3 ready substitutes.

export const BANNED = ['flat-barbell-bench-press', 'bodyweight-dip'];

const E = {};
const ex = (id, name, kind, increment) => { E[id] = { id, name, kind, increment }; };

// barbell
ex('back-squat', 'Back squat', 'barbell', 10);
ex('smith-squat', 'Smith squat', 'machine', 10);
ex('safety-bar-squat', 'Safety-bar squat', 'barbell', 10);
ex('low-incline-barbell-press', 'Low-incline barbell press', 'barbell', 5);
ex('conventional-deadlift', 'Conventional deadlift', 'barbell', 10);
ex('trap-bar-deadlift', 'Trap-bar deadlift', 'barbell', 10);
ex('sumo-deadlift', 'Sumo deadlift', 'barbell', 10);
ex('block-pull', 'Block pull', 'barbell', 10);
ex('standing-barbell-press', 'Standing barbell press', 'barbell', 5);
ex('ez-preacher-curl', 'EZ-bar preacher curl', 'barbell', 5);
ex('ez-skull-crusher', 'EZ-bar skull crusher', 'barbell', 5);
ex('ez-bar-curl', 'EZ-bar curl', 'barbell', 5);
ex('ez-overhead-extension', 'EZ-bar overhead extension', 'barbell', 5);
ex('reverse-grip-ez-curl', 'Reverse-grip EZ curl', 'barbell', 5);
ex('barbell-rollout', 'Barbell rollout', 'bodyweight', 0);
// machines
ex('hack-squat', 'Hack squat', 'machine', 10);
ex('pendulum-squat', 'Pendulum squat', 'machine', 10);
ex('belt-squat', 'Belt squat', 'machine', 10);
ex('leg-press', 'Leg press', 'machine', 10);
ex('seated-leg-curl', 'Seated leg curl', 'machine', 5);
ex('lying-leg-curl', 'Lying leg curl', 'machine', 5);
ex('single-leg-machine-curl', 'Single-leg machine curl', 'machine', 5);
ex('assisted-nordic-curl', 'Nordic curl (assisted)', 'bodyweight', 0);
ex('leg-extension', 'Leg extension', 'machine', 5);
ex('single-leg-extension', 'Single-leg extension', 'machine', 5);
ex('sissy-squat', 'Sissy squat', 'bodyweight', 5);
ex('reverse-nordic', 'Reverse Nordic', 'bodyweight', 0);
ex('hip-adduction', 'Hip adduction machine', 'machine', 5);
ex('cable-adduction', 'Cable adduction', 'cable', 2.5);
ex('copenhagen-plank', 'Copenhagen plank', 'bodyweight', 0);
ex('standing-calf-raise', 'Standing calf raise', 'machine', 10);
ex('leg-press-calf-press', 'Leg-press calf press', 'machine', 10);
ex('seated-calf-raise', 'Seated calf raise', 'machine', 10);
ex('smith-calf-raise', 'Smith calf raise', 'machine', 10);
ex('low-incline-smith-press', 'Low-incline Smith press', 'machine', 5);
ex('incline-machine-press', 'Incline machine press', 'machine', 5);
ex('machine-chest-press', 'Machine chest press', 'machine', 5);
ex('pec-deck', 'Pec deck', 'machine', 5);
ex('dip-machine', 'Dip machine', 'machine', 5);
ex('decline-machine-press', 'Decline machine press', 'machine', 5);
ex('close-grip-smith-press', 'Close-grip Smith press', 'machine', 5);
ex('smith-jm-press', 'Smith JM press', 'machine', 5);
ex('machine-lateral-raise', 'Machine lateral raise', 'machine', 5);
ex('machine-shoulder-press', 'Machine shoulder press', 'machine', 5);
ex('chest-supported-row', 'Chest-supported row', 'machine', 5);
ex('single-arm-machine-row', 'Single-arm machine row', 'machine', 5);
ex('machine-pulldown', 'Machine pulldown', 'machine', 5);
ex('reverse-pec-deck', 'Reverse pec deck', 'machine', 5);
ex('machine-preacher-curl', 'Machine preacher curl', 'machine', 5);
ex('machine-crunch', 'Machine crunch', 'machine', 5);
// dumbbells
ex('flat-db-press', 'Flat dumbbell press', 'db', 5);
ex('low-incline-db-press', 'Low-incline DB press', 'db', 5);
ex('heavy-flat-db-press', 'Heavy flat DB press', 'db', 5);
ex('close-grip-db-press', 'Close-grip DB press', 'db', 5);
ex('db-flye', 'DB flye', 'db', 5);
ex('db-lateral-raise', 'DB lateral raise', 'db', 2.5);
ex('lean-away-db-raise', 'Lean-away DB raise', 'db', 2.5);
ex('seated-db-french-press', 'Seated DB French press', 'db', 5);
ex('db-overhead-extension', 'DB overhead extension', 'db', 5);
ex('db-skull-crusher', 'DB skull crusher', 'db', 5);
ex('seated-db-shoulder-press', 'Seated DB shoulder press', 'db', 5);
ex('arnold-press', 'Arnold press', 'db', 5);
ex('seated-db-press', 'Seated DB press', 'db', 5);
ex('incline-db-curl', 'Incline DB curl', 'db', 2.5);
ex('incline-db-stretch-curl', 'Incline DB stretch curl', 'db', 2.5);
ex('hammer-curl', 'Hammer curl', 'db', 5);
ex('cross-body-hammer-curl', 'Cross-body hammer curl', 'db', 5);
ex('db-curl', 'DB curl', 'db', 5);
ex('drag-curl', 'Drag curl', 'db', 5);
ex('spider-curl', 'Spider curl', 'db', 2.5);
ex('single-arm-db-preacher', 'Single-arm DB preacher curl', 'db', 2.5);
ex('db-kickback', 'DB kickback', 'db', 2.5);
ex('single-arm-db-row', 'Single-arm DB row', 'db', 5);
ex('chest-supported-db-row', 'Chest-supported DB row', 'db', 5);
ex('seal-row', 'Seal row', 'db', 5);
ex('rear-delt-db-raise', 'Rear-delt DB raise', 'db', 2.5);
ex('chest-supported-rear-delt-raise', 'Chest-supported rear-delt raise', 'db', 2.5);
ex('db-goblet-squat', 'DB goblet squat', 'db', 5);
ex('db-farmer-carry', 'DB farmer carry', 'carry', 5);
ex('single-arm-db-snatch', 'Single-arm DB snatch', 'db', 5);
ex('db-hang-clean', 'DB hang clean', 'db', 5);
// cables
ex('cable-lateral-raise', 'Cable lateral raise', 'cable', 2.5);
ex('cuffed-cable-lateral-raise', 'Cuffed cable lateral raise', 'cable', 2.5);
ex('cross-body-cable-y-raise', 'Cross-body cable Y-raise', 'cable', 2.5);
ex('cable-flye', 'Cable flye (mid)', 'cable', 5);
ex('bent-over-cable-flye', 'Bent-over cable flye', 'cable', 5);
ex('overhead-cable-triceps-extension', 'Overhead cable triceps extension', 'cable', 5);
ex('single-arm-overhead-cable-extension', 'Single-arm overhead cable extension', 'cable', 2.5);
ex('rope-overhead-extension', 'Rope overhead extension', 'cable', 5);
ex('cable-skull-crusher', 'Cable skull crusher', 'cable', 5);
ex('triceps-pressdown', 'Triceps pressdown', 'cable', 5);
ex('rope-pressdown', 'Rope pressdown', 'cable', 5);
ex('diverging-pressdown', 'Diverging pressdown', 'cable', 5);
ex('cable-kickback', 'Cable kickback', 'cable', 2.5);
ex('cable-crunch', 'Cable crunch', 'cable', 5);
ex('kneeling-band-crunch', 'Kneeling band crunch', 'bodyweight', 0);
ex('lat-pulldown', 'Lat pulldown', 'cable', 5);
ex('cable-row', 'Cable row', 'cable', 5);
ex('cross-body-lat-pull-around', 'Cross-body lat pull-around', 'cable', 2.5);
ex('single-arm-lat-pulldown', 'Single-arm lat pulldown', 'cable', 2.5);
ex('straight-arm-pulldown', 'Straight-arm pulldown', 'cable', 5);
ex('lat-focused-cable-row', 'Lat-focused cable row', 'cable', 5);
ex('face-pull', 'Face pull', 'cable', 5);
ex('rear-delt-cable-flye', 'Rear-delt cable flye', 'cable', 2.5);
ex('bayesian-cable-curl', 'Bayesian cable curl', 'cable', 2.5);
ex('behind-body-cable-curl', 'Behind-body single-arm cable curl', 'cable', 2.5);
ex('lying-cable-curl', 'Lying cable curl', 'cable', 2.5);
ex('rope-hammer-curl', 'Rope hammer curl', 'cable', 5);
ex('cable-curl', 'Cable curl', 'cable', 5);
ex('pallof-press', 'Pallof press', 'cable', 2.5);
ex('half-kneeling-pallof', 'Half-kneeling Pallof press', 'cable', 2.5);
ex('cable-anti-rotation-hold', 'Cable anti-rotation hold', 'cable', 2.5);
ex('landmine-anti-rotation', 'Landmine anti-rotation', 'barbell', 5);
ex('cable-woodchop-high-low', 'Cable woodchop, high-to-low', 'cable', 2.5);
ex('cable-woodchop-low-high', 'Cable woodchop, low-to-high', 'cable', 2.5);
ex('landmine-rotation', 'Landmine rotation', 'barbell', 5);
ex('half-kneeling-cable-chop', 'Half-kneeling cable chop', 'cable', 2.5);
ex('cable-side-bend', 'Cable side bend', 'cable', 5);
ex('hip-hinge-cable-pull-through', 'Cable pull-through', 'cable', 5);
// bodyweight / core
ex('weighted-pull-up', 'Weighted pull-up', 'bodyweight', 5);
ex('weighted-chin-up', 'Weighted chin-up', 'bodyweight', 5);
ex('hanging-leg-raise', 'Hanging leg raise', 'bodyweight', 5);
ex('roman-chair-leg-raise', 'Roman chair leg raise', 'bodyweight', 5);
ex('decline-reverse-crunch', 'Reverse crunch (decline bench)', 'bodyweight', 5);
ex('captains-chair-raise', "Captain's chair raise", 'bodyweight', 5);
ex('weighted-decline-crunch', 'Weighted decline crunch', 'bodyweight', 5);
ex('ab-wheel-rollout', 'Ab wheel rollout', 'bodyweight', 0);
ex('body-saw-plank', 'Body-saw plank', 'bodyweight', 0);
ex('stability-ball-rollout', 'Stability-ball rollout', 'bodyweight', 0);
ex('weighted-side-plank', 'Weighted side plank', 'bodyweight', 5);
// kettlebells
ex('double-kb-clean-press', 'Double KB clean & press', 'kb', 0);
ex('single-arm-kb-press', 'Single-arm KB press', 'kb', 0);
ex('kb-bottoms-up-press', 'KB bottoms-up press', 'kb', 0);
ex('turkish-get-up', 'Turkish get-up', 'kb', 0);
ex('half-get-up', 'Half get-up', 'kb', 0);
ex('kb-arm-bar', 'KB arm bar', 'kb', 0);
ex('suitcase-carry', 'Suitcase carry', 'carry', 0);
ex('single-arm-front-rack-carry', 'Single-arm front-rack carry', 'carry', 0);
ex('single-arm-overhead-carry', 'Single-arm overhead carry', 'carry', 0);
ex('kb-row', 'Bench-supported single-arm KB row', 'kb', 0);
ex('kb-gorilla-row', 'KB gorilla row', 'kb', 0);
ex('kb-windmill', 'KB windmill', 'kb', 0);
ex('kb-side-bend', 'KB side bend', 'kb', 0);
ex('kb-curl', 'KB curl', 'kb', 0);
ex('kb-skull-crusher', 'KB skull crusher', 'kb', 0);
ex('kb-kickback', 'KB kickback', 'kb', 0);
ex('one-arm-kb-swing', 'One-arm KB swing', 'kb', 0);
ex('two-hand-kb-swing', 'Two-hand KB swing', 'kb', 0);
ex('double-kb-swing', 'Double KB swing', 'kb', 0);
ex('kb-snatch', 'KB snatch', 'kb', 0);
ex('kb-high-pull', 'KB high pull', 'kb', 0);
ex('kb-clean-push-press', 'KB clean & push press', 'kb', 0);
ex('double-kb-clean', 'Double KB clean', 'kb', 0);
ex('single-arm-kb-clean', 'Single-arm KB clean', 'kb', 0);
ex('kb-dead-clean', 'KB dead clean', 'kb', 0);
ex('kb-goblet-squat', 'KB goblet squat', 'kb', 0);
ex('double-front-rack-kb-squat', 'Double front-rack KB squat', 'kb', 0);
ex('kb-split-squat', 'KB split squat', 'kb', 0);
ex('farmer-carry', 'Farmer carry', 'carry', 5);
ex('trap-bar-carry', 'Trap-bar carry', 'carry', 10);
ex('kb-front-rack-carry', 'KB front-rack carry', 'carry', 0);

export const EXERCISES = E;

const s = (id, scheme, options, sets, repMin, repMax, extra = {}) => ({ id, scheme, options, sets, repMin, repMax, ...extra });
const main = (id, options, repMin, repMax, backoff) => s(id, 'main', options, 1, repMin, repMax, { rpeTop: true, backoff: { pct: 0.9, ...backoff } });

export const DAYS = [
  { id: 'legs', name: 'Legs', tag: 'heavy', pos: 0, slots: [
    main('legs-squat', ['back-squat', 'hack-squat', 'smith-squat', 'safety-bar-squat'], 4, 6, { sets: 2, repMin: 6, repMax: 8 }),
    s('legs-curl', 'double', ['seated-leg-curl', 'lying-leg-curl', 'assisted-nordic-curl', 'single-leg-machine-curl'], 3, 8, 10),
    s('legs-press', 'double', ['leg-press', 'hack-squat', 'pendulum-squat', 'belt-squat'], 3, 8, 10),
    s('legs-ext', 'double', ['leg-extension', 'sissy-squat', 'single-leg-extension', 'reverse-nordic'], 3, 10, 12),
    s('legs-add', 'double', ['hip-adduction', 'cable-adduction', 'copenhagen-plank'], 2, 10, 12),
    s('legs-calf', 'double', ['standing-calf-raise', 'leg-press-calf-press', 'seated-calf-raise', 'smith-calf-raise'], 3, 10, 12),
    s('legs-core', 'double', ['hanging-leg-raise', 'roman-chair-leg-raise', 'decline-reverse-crunch', 'captains-chair-raise'], 3, 10, 15),
  ] },
  { id: 'push', name: 'Push', tag: 'heavy', pos: 1, slots: [
    main('push-incline', ['low-incline-barbell-press', 'low-incline-smith-press', 'heavy-flat-db-press', 'incline-machine-press'], 4, 6, { sets: 2, repMin: 6, repMax: 8 }),
    s('push-db', 'double', ['flat-db-press', 'machine-chest-press', 'low-incline-db-press', 'low-incline-smith-press'], 3, 8, 10),
    s('push-lateral', 'double', ['cable-lateral-raise', 'db-lateral-raise', 'machine-lateral-raise', 'lean-away-db-raise'], 3, 12, 15),
    s('push-fly', 'double', ['pec-deck', 'cable-flye', 'db-flye', 'bent-over-cable-flye'], 3, 12, 15),
    s('push-dip', 'double', ['dip-machine', 'decline-machine-press', 'close-grip-smith-press', 'close-grip-db-press'], 3, 8, 10),
    s('push-ohext', 'double', ['overhead-cable-triceps-extension', 'seated-db-french-press', 'ez-overhead-extension', 'single-arm-overhead-cable-extension'], 3, 10, 12),
    s('push-core', 'double', ['cable-crunch', 'weighted-decline-crunch', 'machine-crunch', 'kneeling-band-crunch'], 3, 10, 12),
  ] },
  { id: 'kbA', name: 'Kettlebell A', tag: 'strength + core', pos: 2, slots: [
    s('kba-press', 'kb', ['double-kb-clean-press', 'single-arm-kb-press', 'kb-bottoms-up-press', 'seated-db-press'], 5, 5, 5),
    s('kba-tgu', 'kb', ['turkish-get-up', 'half-get-up', 'kb-arm-bar'], 3, 2, 2, { perSide: true }),
    s('kba-carry', 'carry', ['suitcase-carry', 'single-arm-front-rack-carry', 'single-arm-overhead-carry'], 4, 40, 40, { unit: 'yd' }),
    s('kba-row', 'kb', ['kb-row', 'single-arm-db-row', 'kb-gorilla-row', 'chest-supported-db-row'], 3, 10, 12, { perSide: true }),
    s('kba-windmill', 'kb', ['kb-windmill', 'kb-side-bend', 'cable-side-bend', 'weighted-side-plank'], 3, 5, 5, { perSide: true }),
    s('kba-wheel', 'double', ['ab-wheel-rollout', 'body-saw-plank', 'stability-ball-rollout', 'barbell-rollout'], 3, 8, 15),
    s('kba-curl', 'double', ['cable-curl', 'ez-bar-curl', 'db-curl', 'kb-curl'], 3, 10, 12, { superset: 'A1' }),
    s('kba-ohext', 'double', ['single-arm-overhead-cable-extension', 'kb-skull-crusher', 'db-overhead-extension', 'rope-overhead-extension'], 3, 10, 12, { superset: 'A2' }),
  ] },
  { id: 'restRun', name: 'Rest + Run', tag: 'recovery run', pos: 3, run: true, bg: 'run', slots: [] },
  { id: 'pull', name: 'Pull', tag: 'heavy', pos: 4, slots: [
    main('pull-deadlift', ['conventional-deadlift', 'trap-bar-deadlift', 'sumo-deadlift', 'block-pull'], 3, 5, { sets: 2, repMin: 5, repMax: 5 }),
    s('pull-pullup', 'double', ['weighted-pull-up', 'lat-pulldown', 'weighted-chin-up', 'machine-pulldown'], 3, 6, 8),
    s('pull-row', 'double', ['chest-supported-row', 'seal-row', 'cable-row', 'single-arm-machine-row'], 3, 8, 10),
    s('pull-lat', 'double', ['cross-body-lat-pull-around', 'single-arm-lat-pulldown', 'straight-arm-pulldown', 'lat-focused-cable-row'], 3, 10, 12),
    s('pull-rear', 'double', ['reverse-pec-deck', 'face-pull', 'rear-delt-cable-flye', 'rear-delt-db-raise'], 3, 12, 15),
    s('pull-bayesian', 'double', ['bayesian-cable-curl', 'incline-db-curl', 'behind-body-cable-curl', 'lying-cable-curl'], 3, 10, 12),
    s('pull-hammer', 'double', ['hammer-curl', 'rope-hammer-curl', 'cross-body-hammer-curl', 'reverse-grip-ez-curl'], 2, 10, 12),
    s('pull-pallof', 'double', ['pallof-press', 'half-kneeling-pallof', 'cable-anti-rotation-hold', 'landmine-anti-rotation'], 3, 10, 12, { perSide: true }),
  ] },
  { id: 'arms', name: 'Shoulders & Arms', tag: 'arms first', pos: 5, slots: [
    s('arms-preacher', 'double', ['ez-preacher-curl', 'machine-preacher-curl', 'single-arm-db-preacher', 'spider-curl'], 3, 8, 12),
    s('arms-skull', 'double', ['ez-skull-crusher', 'cable-skull-crusher', 'db-skull-crusher', 'smith-jm-press'], 3, 10, 12),
    s('arms-press', 'double', ['seated-db-shoulder-press', 'machine-shoulder-press', 'standing-barbell-press', 'arnold-press'], 3, 8, 10),
    s('arms-lateral', 'double', ['cuffed-cable-lateral-raise', 'db-lateral-raise', 'machine-lateral-raise', 'cross-body-cable-y-raise'], 4, 10, 15),
    s('arms-incline', 'double', ['incline-db-stretch-curl', 'bayesian-cable-curl', 'drag-curl', 'cable-curl'], 2, 12, 15),
    s('arms-pressdown', 'double', ['triceps-pressdown', 'rope-pressdown', 'diverging-pressdown', 'cable-kickback'], 2, 12, 15),
    s('arms-rear', 'double', ['rear-delt-cable-flye', 'reverse-pec-deck', 'face-pull', 'chest-supported-rear-delt-raise'], 3, 12, 15),
    s('arms-chop', 'double', ['cable-woodchop-high-low', 'cable-woodchop-low-high', 'landmine-rotation', 'half-kneeling-cable-chop'], 3, 10, 12, { perSide: true }),
  ] },
  { id: 'kbB', name: 'Kettlebell B', tag: 'power', pos: 6, slots: [
    s('kbb-swing', 'kb', ['one-arm-kb-swing', 'two-hand-kb-swing', 'double-kb-swing', 'hip-hinge-cable-pull-through'], 10, 10, 10),
    s('kbb-snatch', 'kb', ['kb-snatch', 'kb-high-pull', 'single-arm-db-snatch', 'kb-clean-push-press'], 5, 5, 5, { perSide: true }),
    s('kbb-clean', 'kb', ['double-kb-clean', 'single-arm-kb-clean', 'kb-dead-clean', 'db-hang-clean'], 5, 3, 3),
    s('kbb-goblet', 'kb', ['kb-goblet-squat', 'double-front-rack-kb-squat', 'db-goblet-squat', 'kb-split-squat'], 3, 8, 12),
    s('kbb-farmer', 'carry', ['farmer-carry', 'trap-bar-carry', 'kb-front-rack-carry', 'db-farmer-carry'], 3, 60, 60, { unit: 'yd' }),
    s('kbb-curl', 'double', ['machine-preacher-curl', 'kb-curl', 'spider-curl', 'cable-curl'], 3, 10, 12, { superset: 'A1' }),
    s('kbb-kickback', 'double', ['cable-kickback', 'kb-kickback', 'rope-pressdown', 'db-kickback'], 3, 12, 15, { superset: 'A2' }),
  ] },
  { id: 'rest', name: 'Rest', tag: 'full rest', pos: 7, slots: [] },
];

export const dayById = id => DAYS.find(d => d.id === id);

/** First candidate id that is one of the slot's options and still exists; else the slot's main exercise. */
export const resolveExercise = (slot, ...candidates) =>
  candidates.find(id => id && slot.options.includes(id) && EXERCISES[id]) || slot.options[0];

export function slotById(id) {
  for (const day of DAYS) {
    const slot = day.slots.find(x => x.id === id);
    if (slot) return { day, slot };
  }
  return null;
}
