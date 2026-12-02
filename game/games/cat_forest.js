/* ---------------- МАЧЈА ШУМА (Cat Forest) ----------------
   Feed visiting emoji cats; each visit leaves a gift that grows into the
   forest. Calm, wordless, no fail states. Plan package:
   resources/General_reviews/Cat_Forest/ (01_TECH_DESIGN.md is the contract).
   CF-01 shell · CF-03 static stage · CF-04 engine core (below): constants,
   clock, seedable RNG, state, render() and the __catForest test hook.
   CF-06 adds the cat/treat/gift data and the weighted picker; CF-07 the cat
   actor lifecycle (walk in, sit, eat, leave) fully driven by the game clock.
   CF-08 the gift that a finished visit leaves and the forest it grows into.
   CF-09 the cuddle tap: hearts, meow and the spoken name, changing nothing else.
   CF-10 the first-visit nicety, the setTime hook and the gentle idle hint.
   CF-11 the ☀️/🌙 toggle: night sky, stars and the swish cue, all on data-time.
   CF-14 persistence: the forest and the met cats survive closing the app
   (localStorage, one key, validated on load, never in the render loop).
   Gameplay arrives card by card — nothing here is visible to the child yet. */

(function () {
  'use strict';

  /* Every tunable lives here (PS §6); no magic numbers anywhere else. CF-22
     play-test tuning edits these values and nothing else. */
  var CF = {
    PLATES: 3,
    MAX_CATS: 3,
    ARRIVE_MIN: 2500,
    ARRIVE_MAX: 4000,
    ENTER_MIN: 2200,
    ENTER_MAX: 3000,
    SIT_MS: 900,
    EAT_MIN: 8000,
    EAT_MAX: 14000,
    LEAVE_MIN: 2200,
    LEAVE_MAX: 3000,
    UNLIKED_FACTOR: 0.25,
    GIFT_CAP: 5,
    DECOR_MAX: 4,
    GIFT_FLY_MS: 600,
    PARTICLE_CAP: 12,
    SPEECH_GAP_MS: 1500,
    MEOW_GAP_MS: 300,
    IDLE_HINT_MS: 10000,
    FIRST_HINT_MS: 1500,
    HINT_MS: 1200,
    HINT_REPEAT_MAX: 3,
    RAIN_DROPS: 24,
    DROP_PAD: 24,
    DRAG_START_PX: 8,
    DT_CLAMP_MS: 100,
    STEP_MS: 50
  };

  /* ---- data (CF-06; TD §3, PS §5) --------------------------------------
     ids are ASCII code ids; names are the approved D9 Cyrillic strings. A new
     cat or treat is a data-only change, so every list lives here in one place. */
  var TREATS = [
    { id: 'fish',    emoji: '🐟', name: 'Риба' },
    { id: 'milk',    emoji: '🥛', name: 'Млеко' },
    { id: 'chicken', emoji: '🍗', name: 'Пилетина' },
    { id: 'sushi',   emoji: '🍣', name: 'Суши' },
    { id: 'cookie',  emoji: '🍪', name: 'Колачић' }
  ];

  /* `acc` is the accessory drawn over the body emoji; `fallbackEmoji` covers
     devices that do not render the 🐈‍⬛ ZWJ glyph as one (D7, probed later). */
  var CATS = [
    { id: 'maca',   name: 'Маца', fact: 'Воли мирно јутро и меко ћебе.', place: 'Трем',     emoji: '🐱', art: 'cat-forest-cat', acc: null, likes: ['fish', 'milk'],      weight: 1.0 },
    { id: 'puhko',  name: 'Пухко', fact: 'Најрадије дрема на сунцу.', place: 'Сунчани праг',    emoji: '🐈', acc: null, likes: ['milk', 'cookie'],    weight: 1.0 },
    { id: 'mica',   name: 'Мица', fact: 'Радознала је и воли цвеће.', place: 'Башта',     emoji: '🐱', art: 'cat-forest-cat', acc: '🎀', likes: ['cookie', 'chicken'], weight: 0.8 },
    { id: 'sef',    name: 'Шеф', fact: 'Пажљиво посматра птице.', place: 'Клупица',      emoji: '🐈', acc: '🎩', likes: ['chicken', 'sushi'],  weight: 0.7 },
    { id: 'cveta',  name: 'Цвета', fact: 'Воли мирисно цвеће.', place: 'Цветни кутак',    emoji: '🐱', art: 'cat-forest-cat', acc: '🌸', likes: ['milk', 'sushi'],     weight: 0.7 },
    { id: 'tigar',  name: 'Тигар', fact: 'Воли да истражује стазице.', place: 'Шумска стаза',    emoji: '🐯', acc: null, likes: ['chicken', 'fish'],   weight: 0.5 },
    { id: 'tacka',  name: 'Тачка', fact: 'Тиха је и воли сенку дрвећа.', place: 'Хладовина',    emoji: '🐆', acc: null, likes: ['sushi', 'fish'],     weight: 0.5 },
    { id: 'senka',  name: 'Сенка', fact: 'Највише воли мирне ноћи.', place: 'Под звездама',    emoji: '🐈‍⬛', fallbackEmoji: '🐱', acc: null, likes: ['fish'], weight: 1.0, night: true },
    { id: 'zvezda', name: 'Звездица', fact: 'Радује се светлуцавим звездама.', place: 'Ноћна башта', emoji: '🐈', acc: '⭐', likes: ['milk', 'sushi'],     weight: 0.7, night: true },
    { id: 'kralj',  name: 'Краљ', fact: 'Воли друштво и дуге дремке.', place: 'Топли праг',     emoji: '🦁', art: 'cat-forest-lion', acc: '👑', likes: [],                    weight: 0.4, needsAllPlates: true }
  ];

  var GIFTS = ['🌸', '🌷', '🍄', '🍀', '🦋'];

  /* Workshop recipes use gathered wood and a specific keepsake left by a cat. */
  var RECIPES = [
    { id: 'pot', emoji: '🪴', name: 'Саксија', wood: 1, gift: '🌸' },
    { id: 'birdhouse', emoji: '🏠', name: 'Кућица', wood: 2, gift: '🍀' },
    { id: 'lantern', emoji: '🏮', name: 'Фењер', wood: 1, gift: '🦋' },
    { id: 'bench', emoji: '🪑', name: 'Клупа', wood: 2, gift: '🌷' },
    { id: 'fence', emoji: '🌿', name: 'Зелена оградица', wood: 3, gift: '🍄' },
    { id: 'chime', emoji: '🎐', name: 'Звонце', wood: 1, gift: '🌸' }
  ];

  /* Bowl locations are authored in each village SVG's viewBox, not as
     arbitrary viewport percentages. measure() projects these points through
     the same centered cover/crop transform as the background artwork. */
  var FEED_ANCHORS = [
    { id: 'porch.feed.1', landscape: { x: 680, y: 714 }, portrait: { x: 300, y: 948 }, plate: 0 },
    { id: 'porch.feed.2', landscape: { x: 805, y: 714 }, portrait: { x: 450, y: 948 }, plate: 1 },
    { id: 'porch.feed.3', landscape: { x: 930, y: 714 }, portrait: { x: 600, y: 948 }, plate: 2 }
  ];

  /* Four connected spaces share one state machine. The village is the
     feeding/home scene; pond and woodland own their gathering interactions;
     workshop owns recipe crafting and reversible decoration placement. The
     friends diary is an overlay, not a fifth scene. `state.scene` selects the
     full-bleed local illustration and scene-specific controls through render(). */
  var SCENES = ['village', 'pond', 'woodland', 'workshop'];
  var SCENE_ART = {
    village: '../assets/scenes/cat-forest-village.svg',
    pond: '../assets/scenes/cat-forest-pond.svg',
    woodland: '../assets/scenes/cat-forest-woodland.svg',
    workshop: '../assets/scenes/cat-forest-workshop.svg'
  };
  var SCENE_ART_PORTRAIT = {
    village: '../assets/scenes/cat-forest-village-portrait.svg',
    pond: '../assets/scenes/cat-forest-pond-portrait.svg',
    woodland: '../assets/scenes/cat-forest-woodland-portrait.svg',
    workshop: '../assets/scenes/cat-forest-workshop-portrait.svg'
  };
  var DEFAULT_SCENE = 'village';
  var DECOR_ANCHORS = [
    { id: 'garden.left.high', x: 0.10, y: 0.48 },
    { id: 'garden.right.high', x: 0.90, y: 0.48 },
    { id: 'garden.left.low', x: 0.10, y: 0.68 },
    { id: 'garden.right.low', x: 0.90, y: 0.68 }
  ];

  var started = false;

  /* ---- state (TD §5) ---------------------------------------------------- */
  function newPlate(idx) {
    return { idx: idx, state: 'empty', treat: null, arriveMs: 0, catId: null };
  }

  function newState() {
    var plates = [];
    for (var i = 0; i < CF.PLATES; i++) plates.push(newPlate(i));
    return {
      clock: 0,
      paused: false,
      book: false,
      time: 'day',
      weather: 'clear',
      selectedTreat: null,
      plates: plates,
      cats: [],
      gifts: [],
      flights: [],
      decor: [],
      decorCollected: 0,
      met: [],
      lastVisitorId: null,
      visitsThisSession: 0,
      /* Phase 3 diary: total visits per cat (persisted) for the expanded book. */
      visitCounts: {},
      /* Phase 3 diary: first-meet clock timestamp per cat. */
      metTimes: {},
      idle: { sinceMs: 0, hints: 0, firstDone: false },
      fx: { count: 0, parts: [] },
      scene: DEFAULT_SCENE,
      /* Catches made at the pond (Phase 3). Starts at 0; every successful
         catch +1, and a fish set on a plate is not consumed twice. */
      fishCount: 0,
      /* Wood gathered at the woodland (Phase 3). Starts at 0; every successful
         gather +1. No spending mechanic yet — collection itself is the reward. */
      woodCount: 0,
      /* Workshop: cat keepsakes, crafted storage and the selected item. */
      keepsakes: [],
      crafted: [],
      selectedRecipe: null,
      selectedCraftedId: null,
      /* Transient picture hints (no text): a gentle bounce of the tray or of the
         selected treat. Kept in state and timed by the clock so step() can drive
         it in tests; not part of the TD §8 snapshot. */
      nudge: { kind: null, treat: null, until: 0 }
    };
  }

  var state = newState();

  /* ---- seedable RNG (mulberry32, TD §6) ---------------------------------
     Every random draw in the game goes through rnd() — no Math.random() in
     gameplay code — so a seeded run is reproducible. The default seed is taken
     once at boot; seed(n) resets the stream for tests. */
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var rnd = mulberry32(1);

  function seed(n) {
    rnd = mulberry32((n >>> 0) || 1);
    /* Reseeding also clears the session pick history (TD §8): the anti-repeat
       memory and the first-visit nicety's visit count (CF-10), so a seeded run
       is fully reproducible and "the first visit" is testable per seed. */
    state.lastVisitorId = null;
    state.visitsThisSession = 0;
  }

  seed((Math.random() * 0x100000000) >>> 0);

  function rngRange(min, max) {
    return min + Math.floor(rnd() * (max - min + 1));
  }

  /* ---- picker (CF-06; TD §7) -------------------------------------------
     Pure and UI-free: given the treat on the table and the world this instant,
     choose the next visiting cat. Every draw goes through rnd(), so a seeded
     run is reproducible and tests can pin the distribution. */
  function eligibleCats(skipOccupied, night, platesFilled, occupied) {
    return CATS.filter(function (c) {
      if (c.night && !night) return false;                              // night-only cats only at night
      if (c.needsAllPlates && platesFilled !== 3) return false;         // Краљ only with all plates full
      if (!skipOccupied && occupied.indexOf(c.id) !== -1) return false; // a cat already on stage stays out
      return true;
    });
  }

  /* One cumulative-weight draw over `pool`. `noRepeat` drops the anti-repeat
     halving and `relaxLike` drops the non-favourite penalty (fallback only). */
  function weightedPick(pool, treat, lastVisitorId, noRepeat, relaxLike) {
    var total = 0, w = [], i, c, x;
    for (i = 0; i < pool.length; i++) {
      c = pool[i];
      x = c.weight;
      if (!noRepeat && c.id === lastVisitorId) x *= 0.5;
      if (!relaxLike && c.likes.indexOf(treat) === -1) x *= CF.UNLIKED_FACTOR;
      w.push(x);
      total += x;
    }
    var r = rnd() * total, acc = 0;
    for (i = 0; i < pool.length; i++) {
      acc += w[i];
      if (r < acc) return pool[i];
    }
    return pool[pool.length - 1]; // float safety net — the draw never misses
  }

  /* CF-10 step 2 (TD §7): the very first pick of a session only offers the
     friendly heavyweight cats (weight >= FIRST_VISIT_W) that like the placed
     treat — else any heavyweight — so the opening visit is warm and
     predictable. An empty restriction falls through to the normal path, so the
     never-null guarantee is untouched. FIRST_VISIT_W lives outside CF like
     EDGE_FRAC: the smoke pins CF's key set against PS §6. */
  var FIRST_VISIT_W = 1.0;

  function firstVisitPool(pool, treat) {
    var strong = pool.filter(function (c) {
      return c.weight >= FIRST_VISIT_W && c.likes.indexOf(treat) !== -1;
    });
    if (strong.length) return strong;
    return pool.filter(function (c) { return c.weight >= FIRST_VISIT_W; });
  }

  function pickCat(opts) {
    opts = opts || {};
    var treat = opts.treat || null;
    var night = !!opts.night;
    var platesFilled = opts.platesFilled || 0;
    var occupied = opts.occupiedIds || [];
    var last = opts.lastVisitorId || null;

    var pool = eligibleCats(false, night, platesFilled, occupied);
    if (pool.length) {
      if (opts.firstVisit) {
        var opening = firstVisitPool(pool, treat);
        if (opening.length) return weightedPick(opening, treat, last, false, false);
      }
      return weightedPick(pool, treat, last, false, false);
    }

    /* Fallback (TD §7): the normal pool is empty only because every eligible
       cat is occupied, so relax the anti-repeat, then the like penalty, and as
       a last resort the occupied filter — pickCat must never return null. */
    pool = eligibleCats(true, night, platesFilled, occupied);
    if (!pool.length) pool = CATS.slice();
    return weightedPick(pool, treat, last, true, true);
  }

  /* ---- cats: actor lifecycle (CF-07; TD §5, §7) -------------------------
     A cat actor is a JSON-safe record in state.cats; render() projects it to a
     button. Every phase is timed off the game clock through the sub-step loop,
     so step() reproduces a visit exactly and no per-cat timer exists.
     EDGE_FRAC/CAT_LIFT are stage fractions kept out of CF, whose key set the
     smoke pins (PS §6). */
  var EDGE_FRAC = 0.08; // how far past the stage edge a walk starts/ends
  var CAT_LIFT = 0.10;  // fallback lift (stage fraction) until a cat box is measured
  var LIFT_GAP = 12;    // px of air between the cat's feet and the plate's top edge
  /* Measured geometry (px) — cached on resize and whenever a cat box first
     appears, so the lift scales with the actual cat/plate/stage sizes instead
     of a fixed fraction that is too small on short stages (task 388). */
  var catH = 0;   // measured height of a cat button
  var plateH = 0; // measured height of a plate
  var stageH = 0; // measured stage height
  var liftFrac = CAT_LIFT; // lift as a stage fraction, recomputed from catH/plateH/stageH
  var BOB_PX = 6;       // walking-bob amplitude; forced to 0 under reduced motion
  var uidSeq = 0;

  /* Reduced motion (TD §7): one module-level boolean; it switches only the
     decorative bob, never the logic-driven walk itself. */
  var reduceMotion = false;
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotion = mq.matches;
    var onMqChange = function (e) { reduceMotion = e.matches; };
    if (mq.addEventListener) mq.addEventListener('change', onMqChange);
    else if (mq.addListener) mq.addListener(onMqChange);
  }

  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return null;
  }

  function easeOut(p) { return 1 - (1 - p) * (1 - p); }
  function easeIn(p) { return p * p; }

  function phaseDur(phase) {
    if (phase === 'entering') return rngRange(CF.ENTER_MIN, CF.ENTER_MAX);
    if (phase === 'sitting') return CF.SIT_MS;
    if (phase === 'eating') return rngRange(CF.EAT_MIN, CF.EAT_MAX);
    return rngRange(CF.LEAVE_MIN, CF.LEAVE_MAX); // leaving
  }

  function platesFilled() {
    var n = 0;
    for (var i = 0; i < state.plates.length; i++) if (state.plates[i].state !== 'empty') n++;
    return n;
  }

  function spawnCat(plate, cat) {
    state.cats.push({
      uid: ++uidSeq, id: cat.id, plate: plate.idx,
      side: rnd() < 0.5 ? 'L' : 'R', phase: 'entering', t: 0, dur: phaseDur('entering')
    });
    plate.state = 'occupied';
    plate.catId = cat.id;
    state.lastVisitorId = cat.id;
    state.visitsThisSession++; // CF-10: the first-visit nicety applies only while this is 0
  }

  /* The exact arguments the engine passes for a plate right now (CF-10 step 1):
     the spawn path and previewPick() share this one function, so a preview can
     never drift from what a real pick would receive. */
  function pickArgs(plate) {
    return {
      treat: plate.treat,
      night: state.time === 'night',
      platesFilled: platesFilled(),
      occupiedIds: state.cats.map(function (c) { return c.id; }),
      lastVisitorId: state.lastVisitorId,
      firstVisit: state.visitsThisSession === 0
    };
  }

  /* Arrival timers (TD §7): a treat plate counts down on the game clock and a
     cat spawns when it elapses and a slot is free; otherwise the plate waits
     (no deadlock — cats always leave). */
  function updateArrivals(dt) {
    for (var i = 0; i < state.plates.length; i++) {
      var plate = state.plates[i];
      if (plate.state !== 'treat') continue;
      plate.arriveMs -= dt;
      if (plate.arriveMs > 0 || state.cats.length >= CF.MAX_CATS) continue;
      var cat = pickCat(pickArgs(plate));
      if (cat) spawnCat(plate, cat);
    }
  }

  /* One sub-step can cross at most one phase boundary (every duration is much
     larger than STEP_MS), so the leftover time is carried by hand. */
  function advanceCat(c) {
    var overflow = c.t - c.dur;
    if (c.phase === 'entering') {
      c.phase = 'sitting';
      c.dur = phaseDur('sitting');
      if (state.met.indexOf(c.id) === -1) { // first sit = met (TD §5)
        state.met.push(c.id);
        state.metTimes[c.id] = state.clock;
        save(); // CF-14: a cat first sitting is one of the two save points
        var here = catPos(c); // CF-09 step 5: one decorative sparkle burst around the cat
        spawnFx(here.x, here.y, '✨', FX_BURST);
      }
      // Increment visit count for this cat (every sit = a visit)
      state.visitCounts[c.id] = (state.visitCounts[c.id] || 0) + 1;
    } else if (c.phase === 'sitting') {
      c.phase = 'eating';
      c.dur = phaseDur('eating');
      if (state.fishCount > 0) {
        state.fishCount--;
        renderFishBasket();
        save();
      }
    } else if (c.phase === 'eating') {
      endEating(c);
      c.phase = 'leaving';
      c.dur = phaseDur('leaving');
    } else {
      removeCat(c);
      return;
    }
    c.t = overflow > 0 ? overflow : 0;
  }

  function updateCats(dt) {
    for (var i = state.cats.length - 1; i >= 0; i--) {
      var c = state.cats[i];
      c.t += dt;
      if (c.t >= c.dur) advanceCat(c);
    }
  }

  function endEating(c) {
    var plate = state.plates[c.plate];
    if (plate) { plate.state = 'empty'; plate.treat = null; plate.catId = null; plate.arriveMs = 0; }
    spawnGift(c.plate); // the finished visit leaves a gift on the freed plate (CF-08)
  }

  function removeCat(c) {
    var i = state.cats.indexOf(c);
    if (i !== -1) state.cats.splice(i, 1);
  }

  /* forceCat (TD §8): spawn a named cat, bypassing the picker, so tests and the
     geometry checks never depend on the RNG. */
  function forceCat(catId, plateIdx) {
    var plate = state.plates[plateIdx];
    var cat = catById(catId);
    if (!plate || !cat || plate.state === 'occupied' || state.cats.length >= CF.MAX_CATS) return false;
    spawnCat(plate, cat);
    render();
    return true;
  }

  /* ---- cuddle (CF-09; PS §4) --------------------------------------------
     Tapping a cat in any phase is joyful and always safe: hearts, a throttled
     meow and the spoken name. It changes nothing else — no timers, no met, no
     counters — so the throttle stamps live outside state (next to uidSeq) and
     nothing in the snapshot moves. Every cue is guarded; the game works
     silently when audio or TTS is unavailable. */
  var lastMeowMs = -1e9;   // first tap always meows; then MEOW_GAP_MS on the game clock
  var lastSpeakMs = -1e9;  // SPEECH_GAP_MS on the game clock (step() drives it in tests)

  function cuddle(c) {
    if (state.cats.indexOf(c) === -1) return; // the node is dropped in the render that ends a visit
    var pos = catPos(c);
    spawnFx(pos.x, pos.y, '❤️', reduceMotion ? 1 : FX_BURST);
    if (state.clock - lastMeowMs >= CF.MEOW_GAP_MS) {
      lastMeowMs = state.clock;
      /* audio.js keys are capitalized: 'Cat' maps to assets/audio/cat.ogg
         (audio.js:99) and falls back internally; the documented sweep is the
         last resort (CF-09 step 2). No audio file is ever added here. */
      if (window.playAnimalSound) window.playAnimalSound('Cat');
      else if (window.sweep) window.sweep(600, 900, 0.18, 0, 'sine', 0.2);
    }
    if (state.clock - lastSpeakMs >= CF.SPEECH_GAP_MS) {
      lastSpeakMs = state.clock;
      var cat = catById(c.id);
      if (cat) {
        if (window.audioBuses && window.audioBuses.speakWithDuck) window.audioBuses.speakWithDuck(cat.name);
        else if (window.speech && window.speech.speak) window.speech.speak(cat.name);
      }
    }
    render();
  }

  /* ---- world + gentle guidance (CF-10; PS §4, TD §7) ---------------------
     setTime flips only state.time (CF-11 wires the ☀️/🌙 button to this same
     function); the idle hint is picture-only guidance — the tray bounces, never
     a word, and only while the forest is quiet (no treat out, no cat on stage),
     at most CF.HINT_REPEAT_MAX times until the next interaction. */
  function setTime(t) {
    if (t !== 'day' && t !== 'night') return false;
    state.time = t;
    save();
    render();
    return true;
  }

  /* CF-11 (PS §4/§5): the child's ☀️/🌙 switch. It flips through the very same
     setTime the hook exposes, plus the soft swish — down for night, up for day
     (PS §5 sound table). The state flip is all that matters; the cue is a
     guarded nicety. Cats already on stage are untouched: only NEW picks see
     the new time (pickArgs reads state.time when it is asked). */
  function onDayNightClick() {
    var next = state.time === 'day' ? 'night' : 'day';
    setTime(next);
    if (window.sweep) {
      window.sweep(next === 'night' ? 900 : 400, next === 'night' ? 400 : 900,
        0.25, 0, 'sine', 0.2);
    }
  }

  /* CF-12 (TP §3.10): the 🌧️ switch — mirrors setTime exactly (validate, flip
     state.weather, project through render). Weather never affects gameplay
     (card: out of scope), and rain is visual only: audio.js and adventure.js     expose no ambient/noise helper and the card forbids adding a shared one
     (step 3), so there is deliberately no cue here. */
  function setWeather(w) {
    if (w !== 'clear' && w !== 'rain') return false;
    state.weather = w;
    save();
    render();
    return true;
  }

  function onRainClick() {
    setWeather(state.weather === 'rain' ? 'clear' : 'rain');
  }

  /* Scene transitions are deliberately lightweight: render() projects the
     selected scene's background and controls from state, while long-lived
     resources, visitors and decorations remain intact across every visit.
     Scene identity is persisted in the current save schema. */
  function enterScene(name) {
    if (name === 'workshop') renderRecipeGrid();
    return true;
  }

  function exitScene(name) {
    // Preserve durable progress across scenes; only the workshop's transient
    // recipe selection is cleared when the child leaves that space.
    if (name === 'workshop') {
      state.selectedRecipe = null;
      if (els.recipeGrid) {
        var cards = els.recipeGrid.querySelectorAll('.cf-recipe-card');
        for (var i = 0; i < cards.length; i++) {
          cards[i].classList.remove('selected');
        }
      }
    }
    return true;
  }

  function setScene(name) {
    if (SCENES.indexOf(name) === -1) return false;
    if (state.scene === name) return true;
    exitScene(state.scene);
    state.scene = name;
    enterScene(name);
    save();
    render();
    return true;
  }

  /* previewPick (TD §8): the picks the engine would make for this plate right
     now, through the same pickArgs the spawn path uses. Side-effect free apart
     from the RNG stream itself (same contract as the pick hook). */
  function previewPick(plateIdx, n) {
    var plate = state.plates[plateIdx];
    var out = [];
    if (!plate) return out;
    var opts = pickArgs(plate);
    for (var i = 0; i < n; i++) out.push(pickCat(opts).id);
    return out;
  }

  /* Idle hint (TD §7): the clock accumulates since the last interaction; while
     the forest is quiet the tray bounces once per idle window — one early
     welcome hint at FIRST_HINT_MS if nothing was touched, then repeats at
     IDLE_HINT_MS up to HINT_REPEAT_MAX. A treat on any plate or a cat on stage
     suppresses the hint entirely (regression risk from the card), but the clock
     keeps counting so guidance returns right after a visit ends. The bounce
     reuses the CF-05 nudge channel, so it is clock-driven and self-clearing. */
  function updateIdle(dt) {
    state.idle.sinceMs += dt;
    if (state.cats.length > 0 || platesFilled() > 0) return;
    if (!state.idle.firstDone && state.idle.sinceMs >= CF.FIRST_HINT_MS) {
      state.idle.firstDone = true;
      state.idle.sinceMs = 0;
      state.nudge = { kind: 'hint', treat: null, until: state.clock + CF.HINT_MS };
    } else if (state.idle.hints < CF.HINT_REPEAT_MAX && state.idle.sinceMs >= CF.IDLE_HINT_MS) {
      state.idle.hints++;
      state.idle.sinceMs = 0;
      state.nudge = { kind: 'hint', treat: null, until: state.clock + CF.HINT_MS };
    }
  }

  /* Any real pointer interaction restarts the idle windows and the hint budget
     (TD §7 "any interaction resets hints to 0"). Synthetic .click() in tests
     dispatches no pointerdown, so step-driven hint scenarios stay exact. */
  function onAppPointerDown() {
    state.idle.sinceMs = 0;
    state.idle.hints = 0;
    state.idle.firstDone = true;
  }

  /* ---- DOM handles and the render projection ----------------------------
     render() is a pure projection of state to the DOM (TD §6): positions and
     classes come from state, never from CSS transitions, which is what keeps
     the hook's step() exact in tests. Layers are filled by later cards. */
  var els = null;
  var geom = null;    // { plates:[{x,y}] } in stage fractions, cached on resize (TD §7)
  var catEls = {};    // actor uid -> button; DOM refs stay out of the JSON-safe state

  function cacheEls() {
    els = {
      app: document.getElementById('app'),
      stage: document.getElementById('cf-stage'),
      cats: document.getElementById('cf-cats'),
      decor: document.getElementById('cf-decor'),
      gifts: document.getElementById('cf-gifts'),
      fx: document.getElementById('cf-fx'),
      rain: document.getElementById('cf-rain'),
      tray: document.getElementById('cf-tray'),
      dayNight: document.getElementById('cf-daynight'),
      rainBtn: document.getElementById('cf-rain-btn'),
      friends: document.getElementById('cf-friends'),
      book: document.getElementById('cf-book'),
      bookClose: document.getElementById('cf-book-close'),
      bookGrid: document.querySelector('#cf-book .cf-book-grid'),
      treats: [].slice.call(document.querySelectorAll('#cf-tray .cf-treat')),
      plates: [].slice.call(document.querySelectorAll('#cf-plates .cf-plate')),
      plateTreats: [].slice.call(document.querySelectorAll('#cf-plates .cf-plate-treat')),
      pondSpot: document.getElementById('cf-fishing-spot'),
      fishBasket: document.getElementById('cf-fish-basket'),
      pondScene: document.getElementById('cf-pond-scene'),
      sceneBg: document.getElementById('cf-scene-bg'),
      pondBack: document.getElementById('cf-pond-back'),
      pondPath: document.getElementById('cf-pond-path'),
      woodScene: document.getElementById('cf-woodland-scene'),
      woodSpot: document.getElementById('cf-gather-spot'),
      woodBasket: document.getElementById('cf-wood-basket'),
      woodBack: document.getElementById('cf-wood-back'),
      woodPath: document.getElementById('cf-wood-path'),
      workshopScene: document.getElementById('cf-workshop-scene'),
      recipeGrid: document.getElementById('cf-recipe-grid'),
      craftBtn: document.getElementById('cf-craft-btn'),
      workshopBack: document.getElementById('cf-workshop-back'),
      workshopPath: document.getElementById('cf-workshop-path'),
      keepsakeBasket: document.getElementById('cf-keepsake-basket'),
      craftedTray: document.getElementById('cf-crafted-tray'),
      anchors: [].slice.call(document.querySelectorAll('#cf-placement-anchors .cf-anchor'))
    };
  }

  /* T321: the static CSS-driven sites (plates, tray treats, trees, stars, rain
     button) declare their glyph in data-e and the page's `::before{content:attr()}`
     draws it. Paint the illustration over it once at boot when one exists;
     `art-painted` switches the pseudo-element off (see cat_forest.html). Glyphs
     with no art stem (✨) simply keep the emoji through the same call. */
  function paintStaticGlyphs() {
    if (!window.Art || !window.Art.fillAttr) return;
    var lists = [
      document.querySelectorAll('#cf-plates .cf-plate'),
      document.querySelectorAll('#cf-tray .cf-treat'),
      document.querySelectorAll('.cf-tree'),
      document.querySelectorAll('.cf-star'),
      document.querySelectorAll('.cf-book-empty'),
      [els.rainBtn],
      [els.pondSpot]
    ];
    for (var l = 0; l < lists.length; l++) {
      for (var i = 0; i < lists[l].length; i++) {
        var el = lists[l][i];
        var g = el && el.getAttribute('data-e');
        if (g) window.Art.fillAttr(el, 'data-e', g);
      }
    }
    // Also paint gift/book entries and dynamic plate content
  }

  /* Project porch-authored SVG coordinates through object-fit:cover. Geometry
     is measured on resize/image load, never inside tick() (TD §7/§10). */
  function measure() {
    if (!els || !els.stage) return;
    var sr = els.stage.getBoundingClientRect();
    if (!sr.width || !sr.height) return;
    stageH = sr.height;
    var img = els.sceneBg;
    var naturalW = img && img.naturalWidth ? img.naturalWidth : (window.innerHeight > window.innerWidth ? 900 : 1600);
    var naturalH = img && img.naturalHeight ? img.naturalHeight : (window.innerHeight > window.innerWidth ? 1600 : 1000);
    var portraitArt = naturalH > naturalW;
    var scale = Math.max(sr.width / naturalW, sr.height / naturalH);
    var offsetX = (sr.width - naturalW * scale) / 2;
    var offsetY = (sr.height - naturalH * scale) / 2;
    plateH = 0;
    var plates = [];
    for (var i = 0; i < els.plates.length; i++) {
      var anchor = FEED_ANCHORS[i];
      var point = anchor && (portraitArt ? anchor.portrait : anchor.landscape);
      var el = els.plates[i];
      if (point && el) {
        el.style.left = ((offsetX + point.x * scale) / sr.width * 100) + '%';
        el.style.top = ((offsetY + point.y * scale) / sr.height * 100) + '%';
      }
      var pr = el.getBoundingClientRect();
      plates.push({ x:(pr.left+pr.width/2-sr.left)/sr.width, y:(pr.top+pr.height/2-sr.top)/sr.height });
      plateH = Math.max(plateH, pr.height);
    }
    var catNode = els.cats.querySelector('.cf-cat');
    catH = catNode ? catNode.getBoundingClientRect().height : Math.max(56,Math.min(64,Math.max(34,Math.min(window.innerWidth,window.innerHeight)*0.10)));
    /* Cat settles behind the bowl's front rim; bowl and food stay foreground. */
    liftFrac = stageH ? (catH/2 + plateH*0.12 + 2)/stageH : CAT_LIFT;
    geom = { plates:plates };
  }
function geomPlate(idx) {
    return (geom && geom.plates[idx]) || { x: 0.3 + idx * 0.2, y: 0.48 };
  }

  function catDir(c) {
    if (c.phase === 'leaving') return geomPlate(c.plate).x < 0.5 ? -1 : 1; // walk out the nearer edge
    return c.side === 'L' ? 1 : -1;
  }

  function catPos(c) {
    var plate = geomPlate(c.plate);
    var p = c.dur > 0 ? c.t / c.dur : 1;
    if (p < 0) p = 0; else if (p > 1) p = 1;
    var x;
    if (c.phase === 'entering') {
      var from = c.side === 'L' ? -EDGE_FRAC : 1 + EDGE_FRAC;
      x = from + (plate.x - from) * easeOut(p);
    } else if (c.phase === 'leaving') {
      var to = plate.x < 0.5 ? -EDGE_FRAC : 1 + EDGE_FRAC;
      x = plate.x + (to - plate.x) * easeIn(p);
    } else {
      x = plate.x;
    }
    return { x: x, y: plate.y - liftFrac }; // lifted so the treat on the plate stays visible
  }

  function makeCatEl(c) {
    var cat = catById(c.id);
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'cf-cat';
    el.setAttribute('data-cat', c.id);
    el.setAttribute('aria-label', cat ? cat.name : '');
    var body = document.createElement('span');
    body.className = 'cf-cat-body';
    if (cat && cat.art && window.Art && window.Art.stemUrl) {
      var u = window.Art.stemUrl(cat.art);
      var oldImg = body.querySelector(':scope > img.art');
      if (u) {
        var img = oldImg || document.createElement('img');
        img.className = 'art';
        img.alt = '';
        img.draggable = false;
        img.src = u;
        if (!oldImg) body.insertBefore(img, body.firstChild);
        body.classList.add('art-painted');
      } else {
        if (oldImg) oldImg.remove();
        body.classList.remove('art-painted');
      }
      body.dataset.emoji = cat.emoji || '';
      body.setAttribute('data-e', cat.emoji || '');
    } else if (window.Art && window.Art.fillAttr) {
      window.Art.fillAttr(body, 'data-e', cat ? cat.emoji : '');
    } else {
      body.setAttribute('data-e', cat ? cat.emoji : '');
    }
    el.appendChild(body);
    if (cat && cat.acc) {
      var acc = document.createElement('span');
      acc.className = 'cf-cat-acc';
      if (window.Art && window.Art.fillAttr) window.Art.fillAttr(acc, 'data-e', cat.acc);
      else acc.setAttribute('data-e', cat.acc);
      el.appendChild(acc);
    }
    el.addEventListener('click', function () { cuddle(c); }); // CF-09: any visible phase is a safe cuddle
    return el;
  }

  function renderCats() {
    if (!els || !els.cats) return;
    if (!geom) measure();
    var alive = {}, i, uid;
    for (i = 0; i < state.cats.length; i++) alive[state.cats[i].uid] = true;
    for (uid in catEls) {
      if (!alive[uid]) { // gone: drop the node (no leaks, TD §10)
        if (catEls[uid].parentNode) catEls[uid].parentNode.removeChild(catEls[uid]);
        delete catEls[uid];
      }
    }
    // Create/append any missing cat elements first so their boxes can be
    // measured — the lift (catH/plateH/stageH) only becomes exact once a cat
    // node exists in the layout. Positioning happens after re-measure() below.
    for (i = 0; i < state.cats.length; i++) {
      var c = state.cats[i];
      var el = catEls[c.uid];
      if (!el) { el = makeCatEl(c); catEls[c.uid] = el; els.cats.appendChild(el); }
    }
    // Re-measure now that cat boxes exist so liftFrac uses a real catH.
    measure();
    for (i = 0; i < state.cats.length; i++) {
      var c = state.cats[i];
      var el = catEls[c.uid];
      var pos = catPos(c);
      el.style.left = (pos.x * 100) + '%';
      el.style.top = (pos.y * 100) + '%';
      el.style.setProperty('--dir', String(catDir(c)));
      /* Walk-bob: a per-frame transform value from the game clock (never a CSS
         animation loop), zero while sitting/eating and under reduced motion. */
      var moving = c.phase === 'entering' || c.phase === 'leaving';
      var bob = moving && !reduceMotion ? Math.sin((state.clock + c.uid * 90) / 110) * -BOB_PX : 0;
      el.style.setProperty('--bob', bob.toFixed(2) + 'px');
    }
  }

  function render() {
    if (!els || !els.app) return;
    els.app.setAttribute('data-time', state.time);
    els.app.setAttribute('data-weather', state.weather);
    /* The scene id selects the corresponding illustrated background and controls. */
    els.app.setAttribute('data-scene', state.scene);
    if (els.sceneBg) {
      var portrait = window.innerHeight > window.innerWidth;
      var artSet = portrait ? SCENE_ART_PORTRAIT : SCENE_ART;
      var sceneArt = artSet[state.scene] || artSet.village;
      if (els.sceneBg.getAttribute('src') !== sceneArt) {
        geom = null;
        els.sceneBg.setAttribute('src', sceneArt);
      }
    }
    /* CF-11: the toggle's pressed state mirrors the world; the glyph and the
       whole night palette hang off data-time in CSS. */
    if (els.dayNight) els.dayNight.setAttribute('aria-pressed', state.time === 'night' ? 'true' : 'false');
    /* CF-12: the rain switch mirrors state.weather the same way. */
    if (els.rainBtn) els.rainBtn.setAttribute('aria-pressed', state.weather === 'rain' ? 'true' : 'false');
    /* Scene art is an offline SVG background selected by the data-scene attribute. */
    if (els.pondPath) els.pondPath.setAttribute('aria-pressed', state.scene === 'pond' ? 'true' : 'false');
    if (els.woodPath) els.woodPath.setAttribute('aria-pressed', state.scene === 'woodland' ? 'true' : 'false');
    if (els.workshopPath) els.workshopPath.setAttribute('aria-pressed', state.scene === 'workshop' ? 'true' : 'false');

    for (var i = 0; i < els.treats.length; i++) {
      var el = els.treats[i];
      var on = state.selectedTreat === el.getAttribute('data-treat');
      el.classList.toggle('cf-selected', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.classList.toggle('cf-bounce', on && state.nudge.kind === 'treat' && state.clock < state.nudge.until);
    }

    for (var j = 0; j < els.plates.length; j++) {
      var plate = state.plates[j];
      var pt = els.plateTreats[j];
      if (!pt) continue;
      if (plate && plate.treat) {
        pt.setAttribute('data-treat', plate.treat);
        // Look up treat emoji by id
        var treatEmoji = null;
        for (var ti = 0; ti < TREATS.length; ti++) {
          if (TREATS[ti].id === plate.treat) { treatEmoji = TREATS[ti].emoji; break; }
        }
        var glyph = treatEmoji || plate.treat;
        pt.setAttribute('data-e', glyph);
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(pt, 'data-e', glyph);
      } else {
        pt.removeAttribute('data-treat');
        pt.removeAttribute('data-e');
        pt.innerHTML = '';
      }
    }

    if (els.tray) {
      els.tray.classList.toggle('cf-hint', state.nudge.kind === 'hint' && state.clock < state.nudge.until);
    }

    renderDecor();
    renderFishBasket();
    renderWoodBasket();
    renderKeepsakeBasket();
    renderCraftedTray();
    renderRecipeGrid();
    renderCats();
    renderGifts();
    renderFlights();
    renderFx();
    renderRain();
    renderBook();
  }

  /* CF-12: the drops layer is pure state projection — no RNG anywhere, so a
     rebuild is byte-identical every time (TD §6). At most CF.RAIN_DROPS <i>
     nodes exist and only while it rains: clear empties the layer (AC1). Each     drop gets its own x/phase/duration/park values so the sheet never falls     as one; the stylesheet parks them at --y under reduced motion, still
     visible but motionless (card step 2). */
  function renderRain() {
    if (!els || !els.rain) return;
    var want = state.weather === 'rain' ? CF.RAIN_DROPS : 0;
    if (els.rain.children.length === want) return;
    while (els.rain.firstChild) els.rain.removeChild(els.rain.firstChild);
    for (var i = 0; i < want; i++) {
      var d = document.createElement('i');
      d.style.setProperty('--x', ((i + 0.5) / want * 100).toFixed(2) + '%');
      d.style.setProperty('--d', (-(i * 0.061 % 1.3)).toFixed(3) + 's');
      d.style.setProperty('--dur', (1.05 + (i % 3) * 0.17).toFixed(2) + 's');
      d.style.setProperty('--y', (10 + (i * 137) % 76) + 'vh');
      els.rain.appendChild(d);
    }
  }

/* CF-13 step 2: the fish basket shows up to this many sprites; the internal
   count stays generous and never discards a catch (plan §3.2). A module
   constant, not a CF property — it is a visual cap, not a gameplay rule. */
var FISH_BASKET_CAP = 24;

/* Wood basket capacity — generous for collection, no gameplay limit. */
var WOOD_BASKET_CAP = 50;

  var RESOURCE_VISUAL_CAP = 4;

  function renderResourceBasket(node, count, className, glyph) {
    if (!node) return;
    var shown = Math.min(count, RESOURCE_VISUAL_CAP);
    var sig = 'n' + shown;
    if (node.getAttribute('data-sig') === sig) return;
    node.setAttribute('data-sig', sig);
    while (node.firstChild) node.removeChild(node.firstChild);
    for (var i = 0; i < shown; i++) {
      var item = document.createElement('span');
      item.className = className;
      item.setAttribute('aria-hidden', 'true');
      item.setAttribute('data-e', glyph);
      if (window.Art && window.Art.fillAttr) window.Art.fillAttr(item, 'data-e', glyph);
      node.appendChild(item);
    }
  }

  function renderFishBasket() { if (els) renderResourceBasket(els.fishBasket, state.fishCount, 'cf-fish-sprite', '🐟'); }
  function renderWoodBasket() { if (els) renderResourceBasket(els.woodBasket, state.woodCount, 'cf-wood-sprite', '🪵'); }

  function renderKeepsakeBasket() {
    if (!els || !els.keepsakeBasket) return;
    var icons = [];
    for (var k = 0; k < state.keepsakes.length; k++) if (icons.indexOf(state.keepsakes[k]) === -1) icons.push(state.keepsakes[k]);
    var sig = icons.join('|');
    if (els.keepsakeBasket.getAttribute('data-sig') === sig) return;
    els.keepsakeBasket.setAttribute('data-sig', sig);
    while (els.keepsakeBasket.firstChild) els.keepsakeBasket.removeChild(els.keepsakeBasket.firstChild);
    for (var i = 0; i < icons.length; i++) {
      var item = document.createElement('span');
      item.className = 'cf-keepsake-sprite';
      item.setAttribute('data-e', icons[i]);
      if (window.Art && window.Art.fillAttr) window.Art.fillAttr(item, 'data-e', icons[i]);
      els.keepsakeBasket.appendChild(item);
    }
  }

  function recipeCanCraft(recipe) {
    return !!recipe && state.woodCount >= recipe.wood && state.keepsakes.indexOf(recipe.gift) !== -1;
  }

  function renderRecipeGrid() {
    if (!els || !els.recipeGrid) return;
    var sig = JSON.stringify([state.selectedRecipe, state.woodCount, state.keepsakes]);
    if (els.recipeGrid.getAttribute('data-sig') === sig) return;
    els.recipeGrid.setAttribute('data-sig', sig);
    while (els.recipeGrid.firstChild) els.recipeGrid.removeChild(els.recipeGrid.firstChild);
    for (var i = 0; i < RECIPES.length; i++) {
      (function (r) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'cf-recipe-card';
        card.dataset.id = r.id;
        card.setAttribute('aria-pressed', state.selectedRecipe === r.id ? 'true' : 'false');
        card.setAttribute('aria-label', 'Изабери: ' + r.name);
        var art = document.createElement('span');
        art.className = 'cf-recipe-emoji';
        art.setAttribute('data-e', r.emoji);
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(art, 'data-e', r.emoji);
        var name = document.createElement('span');
        name.className = 'cf-recipe-name';
        name.textContent = r.name;
        var cost = document.createElement('span');
        cost.className = 'cf-recipe-cost';
        for (var w = 0; w < r.wood; w++) {
          var wood = document.createElement('span');
          wood.setAttribute('data-e', '🪵');
          if (window.Art && window.Art.fillAttr) window.Art.fillAttr(wood, 'data-e', '🪵');
          cost.appendChild(wood);
        }
        var gift = document.createElement('span');
        gift.setAttribute('data-e', r.gift);
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(gift, 'data-e', r.gift);
        cost.appendChild(gift);
        card.appendChild(art); card.appendChild(name); card.appendChild(cost);
        card.classList.toggle('selected', state.selectedRecipe === r.id);
        card.classList.toggle('unavailable', !recipeCanCraft(r));
        card.addEventListener('click', function () { selectRecipe(r.id); });
        els.recipeGrid.appendChild(card);
      })(RECIPES[i]);
    }
    if (els.craftBtn) els.craftBtn.disabled = !recipeCanCraft(RECIPES.filter(function (r) { return r.id === state.selectedRecipe; })[0]);
  }

  function selectRecipe(id) {
    if (!RECIPES.some(function (r) { return r.id === id; })) return false;
    state.selectedRecipe = id;
    renderRecipeGrid();
    return true;
  }

  function selectCrafted(uid) {
    if (!state.crafted.some(function (item) { return item.uid === uid; })) return false;
    state.selectedCraftedId = uid;
    renderCraftedTray();
    render();
    return true;
  }

  function renderCraftedTray() {
    if (!els || !els.craftedTray) return;
    var sig = JSON.stringify([state.crafted.map(function (x) { return [x.uid, x.emoji]; }), state.selectedCraftedId]);
    if (els.craftedTray.getAttribute('data-sig') === sig) return;
    els.craftedTray.setAttribute('data-sig', sig);
    while (els.craftedTray.firstChild) els.craftedTray.removeChild(els.craftedTray.firstChild);
    for (var i = 0; i < state.crafted.length; i++) {
      (function (item) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'cf-crafted-item';
        card.setAttribute('aria-label', 'Изабери украс');
        card.setAttribute('aria-pressed', state.selectedCraftedId === item.uid ? 'true' : 'false');
        card.dataset.uid = String(item.uid);
        card.setAttribute('data-e', item.emoji);
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(card, 'data-e', item.emoji);
        card.classList.toggle('selected', state.selectedCraftedId === item.uid);
        card.addEventListener('click', function () { selectCrafted(item.uid); });
        els.craftedTray.appendChild(card);
      })(state.crafted[i]);
    }
  }

  function placeCrafted(anchorIndex) {
    if (!DECOR_ANCHORS[anchorIndex] || state.selectedCraftedId === null) return false;
    var itemIndex = state.crafted.findIndex(function (item) { return item.uid === state.selectedCraftedId; });
    if (itemIndex === -1) return false;
    var item = state.crafted[itemIndex];
    var oldIndex = state.decor.findIndex(function (d) { return d.s === anchorIndex; });
    if (oldIndex !== -1) {
      var old = state.decor.splice(oldIndex, 1)[0];
      state.crafted.push({ uid: ++uidSeq, id: old.id || ('stored-' + old.uid), emoji: old.e });
    }
    state.crafted.splice(itemIndex, 1);
    state.decor.push({ uid: item.uid, id: item.id, e: item.emoji, s: anchorIndex });
    state.selectedCraftedId = null;
    save();
    render();
    return true;
  }

  function removeDecoration(anchorIndex) {
    var index = state.decor.findIndex(function (d) { return d.s === anchorIndex; });
    if (index === -1) return false;
    var old = state.decor.splice(index, 1)[0];
    state.crafted.push({ uid: ++uidSeq, id: old.id || ('stored-' + old.uid), emoji: old.e });
    save();
    render();
    return true;
  }

  function craftNow() {
    var recipe = RECIPES.filter(function (r) { return r.id === state.selectedRecipe; })[0];
    if (!recipeCanCraft(recipe)) return false;
    var giftIndex = state.keepsakes.indexOf(recipe.gift);
    if (giftIndex === -1) return false;
    state.woodCount -= recipe.wood;
    state.keepsakes.splice(giftIndex, 1);
    var item = { uid: ++uidSeq, id: recipe.id, emoji: recipe.emoji };
    state.crafted.push(item);
    state.selectedCraftedId = item.uid;
    state.selectedRecipe = null;
    save();
    render();
    return true;
  }

/* ---- gifts, the growing forest and particles (CF-08; TD §5, §7, §10) --
     A finished visit leaves a gift on the freed plate; tapping it flies the
     gift to the next decor slot and it becomes scenery. Everything is
     logic-driven off the game clock (a one-shot decor fade-in is the only CSS
     animation) and capped so the forest never fills up and the child is never
     blocked. Gift/decor/fly coordinates are stage fractions, like the cats. */
  var DECOR_LIFT = 0.02; // a gift sits just above its plate's centre
  /* 14 hand-placed slots on the grass and between the trees — clear of the tray,
     the plate row and the toggles/back controls (PS §4, TP §3.2). */
  var DECOR_SLOTS = [
    { x: 0.10, y: 0.28 }, { x: 0.19, y: 0.17 }, { x: 0.28, y: 0.30 }, { x: 0.37, y: 0.19 },
    { x: 0.46, y: 0.31 }, { x: 0.55, y: 0.18 }, { x: 0.64, y: 0.30 }, { x: 0.73, y: 0.19 },
    { x: 0.82, y: 0.29 }, { x: 0.91, y: 0.20 }, { x: 0.15, y: 0.41 }, { x: 0.42, y: 0.42 },
    { x: 0.62, y: 0.41 }, { x: 0.88, y: 0.41 }
  ];

  /* Slots fill in a fixed shuffled order (TD §7) from a local PRNG seeded by a
     constant, so the spread is varied but never touches the gameplay RNG. */
  function buildDecorOrder() {
    var a = [], r = mulberry32(1337), i, j, t;
    for (i = 0; i < CF.DECOR_MAX; i++) a.push(i);
    for (j = a.length - 1; j > 0; j--) {
      i = Math.floor(r() * (j + 1)); t = a[j]; a[j] = a[i]; a[i] = t;
    }
    return a;
  }

  var decorOrder = buildDecorOrder();
  var giftEls = {};   // gift uid -> button
  var flightEls = {}; // flight uid -> element
  var decorEls = {};  // decor uid -> element
  var fxEls = {};     // particle uid -> element

  function spawnGift(plateIdx) {
    state.gifts.push({ uid: ++uidSeq, emoji: GIFTS[rngRange(0, GIFTS.length - 1)], plate: plateIdx });
    if (state.gifts.length > CF.GIFT_CAP) collectGift(state.gifts[0]); // cap: the oldest auto-collects
  }

  /* The exact function a tap on a gift runs; the auto-collect uses it too, so a
     capped gift leaves with the normal animation (CF-08 step 2). */
  function collectGift(gift) {
    var i = state.gifts.indexOf(gift);
    if (i === -1) return false;
    state.gifts.splice(i, 1);
    state.keepsakes.push(gift.emoji);
    var plate = geomPlate(gift.plate);
    spendSparkle(plate.x, plate.y - DECOR_LIFT - 0.02);
    if (window.softPop && giftEls[gift.uid]) window.softPop(giftEls[gift.uid]);
    if (window.tone) {
      window.tone(880, 0.09, 0, 'sine', 0.18);
      window.tone(1174, 0.1, 0.07, 'sine', 0.12);
    }
    renderKeepsakeBasket();
    renderRecipeGrid();
    save();
    return true;
  }

  function landDecor(emoji, slot) {
    state.decor.push({ uid: ++uidSeq, e: emoji, s: slot });
    if (state.decor.length > CF.DECOR_MAX) state.decor.shift(); // the forest never fills up
    save(); // CF-14: a decoration landing is the other save point
  }

  /* Particles anchor at fixed offsets around their point (stage fractions), so
     a tap never consumes the gameplay RNG stream and seeded runs stay exact.
     n = 1 keeps the exact anchor, so CF-08's gift sparkle lands where it did. */
  var FX_BURST = 3;   // hearts per cuddle / sparkles on a cat's first sit (CF-09)
  var FX_OFFSETS = [{ x: 0, y: 0 }, { x: -0.03, y: -0.05 }, { x: 0.03, y: -0.05 }];

  function spawnFx(x, y, emoji, n) {
    for (var i = 0; i < n; i++) {
      var o = FX_OFFSETS[i % FX_OFFSETS.length];
      state.fx.parts.push({ uid: ++uidSeq, x: x + o.x, y: y + o.y, e: emoji, t: 0, dur: 520 });
      while (state.fx.parts.length > CF.PARTICLE_CAP) state.fx.parts.shift();
    }
    state.fx.count = state.fx.parts.length;
  }

  function spendSparkle(x, y) { spawnFx(x, y, '✨', 1); }

  function updateFlights(dt) {
    for (var i = state.flights.length - 1; i >= 0; i--) {
      var f = state.flights[i];
      f.t += dt;
      if (f.t >= f.dur) { landDecor(f.emoji, f.slot); state.flights.splice(i, 1); }
    }
  }

  function updateFx(dt) {
    for (var i = state.fx.parts.length - 1; i >= 0; i--) {
      var p = state.fx.parts[i];
      p.t += dt;
      if (p.t >= p.dur) state.fx.parts.splice(i, 1);
    }
    state.fx.count = state.fx.parts.length;
  }

  function removeNode(el) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function makeGiftEl(g) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'cf-gift';
    el.setAttribute('aria-label', 'Поклон');
    if (window.Art && window.Art.fillAttr) window.Art.fillAttr(el, 'data-e', g.emoji);
    else el.setAttribute('data-e', g.emoji);
    el.addEventListener('click', function () { collectGift(g); });
    return el;
  }

  function makeFlyEl(emoji) {
    var el = document.createElement('span');
    el.className = 'cf-fly';
    el.setAttribute('aria-hidden', 'true');
    if (window.Art && window.Art.fillAttr) window.Art.fillAttr(el, 'data-e', emoji);
    else el.setAttribute('data-e', emoji);
    return el;
  }

  function makeDecorEl(emoji) {
    var el = document.createElement('span');
    el.className = 'cf-decor-item'; // one-shot fade-in (CSS); decorative only
    el.setAttribute('aria-hidden', 'true');
    if (window.Art && window.Art.fillAttr) window.Art.fillAttr(el, 'data-e', emoji);
    else el.setAttribute('data-e', emoji);
    return el;
  }

  function makeFxEl(emoji) {
    var el = document.createElement('span');
    el.className = 'cf-party';
    el.setAttribute('aria-hidden', 'true');
    if (window.Art && window.Art.fillAttr) window.Art.fillAttr(el, 'data-e', emoji);
    else el.setAttribute('data-e', emoji);
    return el;
  }

  function renderGifts() {
    if (!els || !els.gifts) return;
    if (!geom) measure();
    var alive = {}, i, uid;
    for (i = 0; i < state.gifts.length; i++) alive[state.gifts[i].uid] = true;
    for (uid in giftEls) if (!alive[uid]) { removeNode(giftEls[uid]); delete giftEls[uid]; }
    for (i = 0; i < state.gifts.length; i++) {
      var g = state.gifts[i], el = giftEls[g.uid];
      if (!el) { el = makeGiftEl(g); giftEls[g.uid] = el; els.gifts.appendChild(el); }
      var p = geomPlate(g.plate);
      el.style.left = (p.x * 100) + '%';
      el.style.top = ((p.y - DECOR_LIFT) * 100) + '%';
    }
  }

  function renderFlights() {
    if (!els || !els.fx) return;
    var alive = {}, i, uid;
    for (i = 0; i < state.flights.length; i++) alive[state.flights[i].uid] = true;
    for (uid in flightEls) if (!alive[uid]) { removeNode(flightEls[uid]); delete flightEls[uid]; }
    for (i = 0; i < state.flights.length; i++) {
      var f = state.flights[i], el = flightEls[f.uid];
      if (!el) { el = makeFlyEl(f.emoji); flightEls[f.uid] = el; els.fx.appendChild(el); }
      var q = f.dur > 0 ? f.t / f.dur : 1;
      if (q < 0) q = 0; else if (q > 1) q = 1;
      var e = easeOut(q);
      el.style.left = ((f.from.x + (f.to.x - f.from.x) * e) * 100) + '%';
      el.style.top = ((f.from.y + (f.to.y - f.from.y) * e) * 100) + '%';
      el.style.opacity = String(1 - q * 0.6);
    }
  }

  function renderDecor() {
    if (!els || !els.anchors) return;
    for (var i = 0; i < els.anchors.length; i++) {
      var button = els.anchors[i];
      var anchor = DECOR_ANCHORS[i];
      if (anchor) {
        button.style.left = (anchor.x * 100) + '%';
        button.style.top = (anchor.y * 100) + '%';
      }
      var item = state.decor.filter(function (d) { return d.s === i; })[0] || null;
      button.classList.toggle('has-decor', !!item);
      button.setAttribute('aria-label', item ? 'Украс баште' : 'Постави украс');
      button.setAttribute('aria-pressed', item ? 'true' : 'false');
      var anchorVisible = !!item || state.selectedCraftedId !== null;
      button.tabIndex = anchorVisible ? 0 : -1;
      button.setAttribute('aria-hidden', anchorVisible ? 'false' : 'true');
      if (item) {
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(button, 'data-e', item.e);
        else button.setAttribute('data-e', item.e);
      } else {
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(button, 'data-e', '');
        else {
          button.removeAttribute('data-e');
          var oldArt = button.querySelector(':scope > img.art');
          if (oldArt) oldArt.remove();
          button.classList.remove('art-painted');
        }
      }
    }
    if (els.app) els.app.setAttribute('data-selected-craft', state.selectedCraftedId !== null ? 'true' : 'false');
  }

  function renderFx() {
    if (!els || !els.fx) return;
    var alive = {}, i, uid;
    for (i = 0; i < state.fx.parts.length; i++) alive[state.fx.parts[i].uid] = true;
    for (uid in fxEls) if (!alive[uid]) { removeNode(fxEls[uid]); delete fxEls[uid]; }
    for (i = 0; i < state.fx.parts.length; i++) {
      var p = state.fx.parts[i], el = fxEls[p.uid];
      if (!el) { el = makeFxEl(p.e); fxEls[p.uid] = el; els.fx.appendChild(el); }
      var q = p.dur > 0 ? p.t / p.dur : 1;
      el.style.left = (p.x * 100) + '%';
      el.style.top = (p.y * 100) + '%';
      el.style.opacity = String(1 - q);
    }
  }

  /* Tick order (TD §6): idle/hints → arrivals → cats → gifts → flights → fx →
     clock (last, so a tick's effects and its stamp agree). CF-07 fills arrivals
     and cats; CF-08 flights and fx; CF-10 the idle hint at the front. */
  function tick(dt) {
    updateIdle(dt);
    updateArrivals(dt);
    updateCats(dt);
    updateFlights(dt);
    updateFx(dt);
    state.clock += dt;
    if (state.nudge.kind && state.clock >= state.nudge.until) {
      state.nudge.kind = null;
      state.nudge.treat = null;
    }
  }

  /* Advance the logic by exactly `ms`, in fixed STEP_MS sub-steps, then render
     once. Used by the rAF loop (clamped dt) and by the test hook, so there is
     one code path for both.

     CF-15: while the friends book is open the world is frozen — `step` is the
     advance, so it must be the thing that refuses (card AC2). `state.paused`
     is the rAF gate the tests already use to drive `step` themselves, so the
     book's freeze is its own `state.book` flag: the hook keeps being exact
     for the harness AND a book-open clock stands still. `render` always runs
     (TD §6: pause stops `tick`, not `render`). */
  function step(ms) {
    if (!state.book) {
      var left = ms;
      while (left > 0) {
        var sub = left < CF.STEP_MS ? left : CF.STEP_MS;
        tick(sub);
        left -= sub;
      }
    }
    render();
  }

  var lastTs = 0;
  var acc = 0;

  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = lastTs === 0 ? 0 : Math.min(ts - lastTs, CF.DT_CLAMP_MS);
    lastTs = ts;
    if (dt <= 0 || state.paused || state.book || document.hidden) return; // hidden tab / open book never advances
    /* rAF timestamps carry fractions of a millisecond; carry that remainder in
       `acc` and advance the clock in whole milliseconds so `state.clock` never
       accumulates float drift and the hook's deltas stay exact. */
    acc += dt;
    if (acc >= CF.STEP_MS) {
      var whole = Math.floor(acc);
      step(whole);
      acc -= whole;
    }
  }

  function pause(on) {
    state.paused = !!on;
  }

  /* ---- treats and plates (CF-05; PS §4) ---------------------------------
     There is no failure path: every tap either does the thing or shows a
     picture hint (a bounce), never a message, colour or sound that reads as
     "wrong". */
  function selectTreat(id) {
    state.selectedTreat = state.selectedTreat === id ? null : id;
    render();
  }

  function allPlatesBusy() {
    for (var i = 0; i < state.plates.length; i++) {
      if (state.plates[i].state === 'empty') return false;
    }
    return true;
  }

  function nudge(kind, treat) {
    state.nudge = { kind: kind, treat: treat || null, until: state.clock + CF.HINT_MS };
    render();
  }

  /* The exact function a tap on an empty plate runs; the hook calls this too
     (TD §8), so tests exercise the real path. */
  function place(treat, plateIdx) {
    var plate = state.plates[plateIdx];
    if (!plate || plate.state !== 'empty' || !treat) return false;
    plate.state = 'treat';
    plate.treat = treat;
    plate.arriveMs = rngRange(CF.ARRIVE_MIN, CF.ARRIVE_MAX);
    state.selectedTreat = null;
    render();
    if (window.tone) {
      window.tone(660, 0.12, 0, 'sine', 0.3);
      window.tone(880, 0.12, 0.08, 'sine', 0.25);
    }
    return true;
  }

  function onTreatClick(e) {
    if (suppressClick) { suppressClick = false; return; } // CF-13: the click a drag leaves behind
    selectTreat(e.currentTarget.getAttribute('data-treat'));
  }

  function onPlateClick(e) {
    if (suppressClick) { suppressClick = false; return; } // CF-13 (sorting idiom)
    var plate = state.plates[+e.currentTarget.getAttribute('data-plate')];
    if (!plate) return;
    /* Full forest: if a treat is in hand, it bounces gently; either way nothing
       else happens (PS §4). */
    if (allPlatesBusy()) {
      if (state.selectedTreat) nudge('treat', state.selectedTreat);
      return;
    }
    if (plate.state !== 'empty') return;           // occupied plate: nothing
    if (!state.selectedTreat) { nudge('hint'); return; } // empty-handed: picture hint
    place(state.selectedTreat, plate.idx);
  }

  /* ---- drag placement (CF-13; D8) ---------------------------------------
     Tap-select + tap-plate (CF-05) is untouched: a gesture only becomes a
     drag after CF.DRAG_START_PX of movement, so a plain tap still reaches
     the click handlers. A drag lifts an inert ghost clone (the real treat
     button only dims — it never moves), marks the plate under the pointer
     within CF.DROP_PAD, and on release either runs the very same place()
     path a tap uses or glides the ghost back — never a failure message
     (PS §4). The click a drag leaves behind is swallowed the way sorting
     does it: both click entry points consume the flag and a new gesture
     clears it, so a missed click can never eat the next tap. */
  var suppressClick = false;
  var drag = null; // { el, id, x0, y0, moved, over, ghost }

  function plateAt(x, y) {
    for (var i = 0; i < els.plates.length; i++) {
      var r = els.plates[i].getBoundingClientRect();
      if (x >= r.left - CF.DROP_PAD && x <= r.right + CF.DROP_PAD &&
          y >= r.top - CF.DROP_PAD && y <= r.bottom + CF.DROP_PAD) return i;
    }
    return -1;
  }

  /* AC4 has no engine timer to lean on (AC7 scans the source), so a ghost
     whose transitionend never fires (tab hidden mid-glide) is swept by the
     next pointerdown instead. */
  function sweepGhosts() {
    var stale = document.querySelectorAll('.cf-ghost');
    for (var i = 0; i < stale.length; i++) stale[i].parentNode.removeChild(stale[i]);
  }

  function clearOver() {
    for (var i = 0; i < els.plates.length; i++) els.plates[i].classList.remove('cf-over');
  }

  function endGesture(d) {
    suppressClick = d.moved; // only a real drag swallows its trailing click
    d.el.classList.remove('cf-dragging');
    clearOver();
  }

  function onTreatPointerDown(e) {
    if (drag) return; // a second finger while dragging: ignored
    suppressClick = false; // fresh gesture: nothing left to swallow
    sweepGhosts();
    drag = { el: e.currentTarget, id: e.pointerId, x0: e.clientX, y0: e.clientY,
             moved: false, over: -1, ghost: null };
    try { drag.el.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointers */ }
  }

  function onTreatPointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved) {
      if (Math.abs(dx) + Math.abs(dy) <= CF.DRAG_START_PX) return; // still a tap
      drag.moved = true;
      var r = drag.el.getBoundingClientRect();
      var g = drag.el.cloneNode(true);
      g.className = 'cf-treat cf-ghost' + (drag.el.classList.contains('art-painted') ? ' art-painted' : ''); // size rules only — no live classes
      g.removeAttribute('aria-pressed');
      g.setAttribute('aria-hidden', 'true');
      g.setAttribute('tabindex', '-1');
      g.style.left = r.left + 'px';
      g.style.top = r.top + 'px';
      g.style.width = r.width + 'px';
      g.style.height = r.height + 'px';
      g.style.margin = '0';
      document.body.appendChild(g);
      drag.ghost = g;
      drag.el.classList.add('cf-dragging');
    }
    drag.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    var over = plateAt(e.clientX, e.clientY);
    if (over !== drag.over) {
      clearOver();
      if (over >= 0) els.plates[over].classList.add('cf-over');
      drag.over = over;
    }
  }

  function onTreatPointerUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    endGesture(d);
    if (!d.moved) return; // a tap: the click handlers take it from here
    var treat = d.el.getAttribute('data-treat');
    if (d.over >= 0 && place(treat, d.over)) {
      /* AC4: the placed treat lives on the plate now — its ghost goes away
         the moment it lands, no glide. */
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      return; // the tap path, verbatim
    }
    softReturn(d.ghost); // ground or an occupied plate: glide back, no failure
  }

  function onTreatPointerCancel(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    endGesture(d);
    /* An interrupted gesture has nothing to animate: the node just goes. */
    if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
  }

  /* The miss glides the ghost back to the treat it came from, then removes
     it: the clone's base left/top never moved, so returning is transform -> 0.
     Reduced motion skips the travel (the node still goes away — DECISIONS #8),
     and the removal needs no engine timer (AC7): transitionend removes it,
     sweepGhosts() at the next gesture is the safety net. */
  function softReturn(g) {
    if (!g || !g.parentNode) return;
    if (reduceMotion) { g.parentNode.removeChild(g); return; }
    g.classList.add('cf-return');
    g.style.transform = 'translate(0px,0px)';
    g.addEventListener('transitionend', function done() {
      g.removeEventListener('transitionend', done);
      if (g.parentNode) g.parentNode.removeChild(g);
    });
  }

  /* ---- friends book (CF-15; PS §7, D3) -----------------------------------
     A gentle gallery of the cats the child has MET — never a collection: no
     counts, no percentage, no silhouettes of unmet cats, no hint of how many
     exist. Met cats come from `state.met`, the one array CF-14 persists, so
     the book is exactly the set of friends the forest has made. Opening it
     pauses the game clock (TD §6/§7: `state.paused` stops `tick`, not
     `render`); closing resumes. Focus follows the child: it moves to the
     close button on open and back to the 📖 button on close (card step 3).
     One module-level flag (like `reduceMotion`) remembers which control had
     focus, so a close caused by anything but the button still restores it. */
  var bookCatEls = {};    // cat id -> button; DOM refs stay out of state
  var bookReturnFocus = false;

  function bookDialog() {
    return els && els.book ? els.book : null;
  }

  function openBook() {
    if (state.book) return false;
    state.book = true; // freezes tick/step (and the rAF loop) while it is open
    render();
    var dlg = bookDialog();
    /* Remember only whether the child actually arrived from the 📖 button:
       closing then returns focus where the child expects it. */
    bookReturnFocus = !!(dlg && document.activeElement === els.friends);
    if (els.bookClose) els.bookClose.focus();
    return true;
  }

  function closeBook() {
    if (!state.book) return false;
    state.book = false;
    render();
    if (bookReturnFocus && els.friends) els.friends.focus();
    bookReturnFocus = false;
    return true;
  }

  /* A tap in the book is the CF-09 cuddle: hearts, a throttled meow and the
     spoken name — never a new fact, so `state.met` cannot grow by looking. */
  function cuddleInBook(id) {
    var cat = catById(id);
    if (!cat) return;
    var el = bookCatEls[id];
    var x = 0.5, y = 0.4;
    if (el && els.stage) {
      var r = el.getBoundingClientRect(), sr = els.stage.getBoundingClientRect();
      if (sr.width && sr.height) {
        x = (r.left + r.width / 2 - sr.left) / sr.width;
        y = (r.top + r.height / 2 - sr.top) / sr.height;
      }
    }
    spawnFx(x, y, '❤️', reduceMotion ? 1 : FX_BURST);
    if (state.clock - lastMeowMs >= CF.MEOW_GAP_MS) {
      lastMeowMs = state.clock;
      if (window.playAnimalSound) window.playAnimalSound('Cat');
      else if (window.sweep) window.sweep(600, 900, 0.18, 0, 'sine', 0.2);
    }
    if (state.clock - lastSpeakMs >= CF.SPEECH_GAP_MS) {
      lastSpeakMs = state.clock;
      if (window.audioBuses && window.audioBuses.speakWithDuck) window.audioBuses.speakWithDuck(cat.name);
      else if (window.speech && window.speech.speak) window.speech.speak(cat.name);
    }
    render();
  }

  /* The book grid is a pure projection of `state.met` (like every other
     render helper): the empty 🐾 while no cat has been met, otherwise one
     button per met cat — emoji plus its accessory, so a dressed friend is
     recognisable. Unmet cats simply have no node: there is nothing to count
     and nothing to silhouette. */
  function renderBook() {
    if (!els || !els.book) return;
    els.book.hidden = !state.book;
    if (!state.book) return;
    var grid = els.bookGrid;
    if (!grid) return;
    var want = state.met.length > 0;
    var emptyEl = grid.querySelector('.cf-book-empty');
    var alive = {}, i, id, cat;
    for (i = 0; i < state.met.length; i++) alive[state.met[i]] = true;
    for (id in bookCatEls) {
      if (!alive[id]) { removeNode(bookCatEls[id]); delete bookCatEls[id]; }
    }
    if (want && emptyEl) grid.removeChild(emptyEl);
    if (!want && !emptyEl) {
      emptyEl = document.createElement('span');
      emptyEl.className = 'cf-book-empty';
      emptyEl.setAttribute('aria-hidden', 'true');
      emptyEl.setAttribute('data-e', '🐾');
      if (window.Art && window.Art.fillAttr) window.Art.fillAttr(emptyEl, 'data-e', '🐾');
      grid.appendChild(emptyEl);
    }
    for (i = 0; i < state.met.length; i++) {
      id = state.met[i]; cat = catById(id);
      if (!cat) continue;
      var el = bookCatEls[id];
      if (!el) { el = makeBookCatEl(cat); bookCatEls[id] = el; grid.appendChild(el); }
      /* Discovered-cat cards are stable until the book closes. */
    }
  }

  /* Rebuild the hearts row in place (no new nodes when the count is unchanged,
     so focus on the card survives a cuddle's render). */
  function setBookCatHearts(el, cat) {
    var heartsRow = el.querySelector('.cf-book-cat-hearts');
    if (!heartsRow) return;
    var visits = state.visitCounts[cat.id] || 0;
    var hearts = visits > 5 ? 5 : visits;
    while (heartsRow.childNodes.length > hearts) heartsRow.removeChild(heartsRow.lastChild);
    for (var i = heartsRow.childNodes.length; i < hearts; i++) {
      var hr = document.createElement('span');
      hr.className = 'cf-book-cat-heart';
      hr.setAttribute('data-e', '❤️');
      if (window.Art && window.Art.fillAttr) window.Art.fillAttr(hr, 'data-e', '❤️');
      heartsRow.appendChild(hr);
    }
  }

  function makeBookCatEl(cat) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'cf-book-cat';
    el.setAttribute('data-cat', cat.id);
    el.setAttribute('aria-label', cat.name + '. ' + (cat.fact || ''));
    var body = document.createElement('span');
    body.className = 'cf-book-cat-body';
    if (cat.art && window.Art && window.Art.stemUrl) {
      var bu = window.Art.stemUrl(cat.art);
      var boldImg = body.querySelector(':scope > img.art');
      if (bu) {
        var bimg = boldImg || document.createElement('img');
        bimg.className = 'art';
        bimg.alt = '';
        bimg.draggable = false;
        bimg.src = bu;
        if (!boldImg) body.insertBefore(bimg, body.firstChild);
        body.classList.add('art-painted');
      } else {
        if (boldImg) boldImg.remove();
        body.classList.remove('art-painted');
      }
      body.dataset.emoji = cat.emoji || '';
      body.setAttribute('data-e', cat.emoji || '');
    } else if (window.Art && window.Art.fillAttr) {
      window.Art.fillAttr(body, 'data-e', cat.emoji);
    } else {
      body.setAttribute('data-e', cat.emoji);
    }
    el.appendChild(body);
    if (cat.acc) {
      var acc = document.createElement('span');
      acc.className = 'cf-book-cat-acc';
      if (window.Art && window.Art.fillAttr) window.Art.fillAttr(acc, 'data-e', cat.acc);
      else acc.setAttribute('data-e', cat.acc);
      el.appendChild(acc);
    }
    var name = document.createElement('span');
    name.className = 'cf-book-cat-name';
    name.textContent = cat.name;
    el.appendChild(name);
    var fact = document.createElement('span');
    fact.className = 'cf-book-cat-fact';
    fact.textContent = cat.fact || 'Воли мирне дане.';
    el.appendChild(fact);
    var place = document.createElement('span');
    place.className = 'cf-book-cat-place';
    place.textContent = cat.place || 'Башта';
    el.appendChild(place);
    /* Favourite treats are optional visual clues, never a progress score. */
    var likesRow = document.createElement('div');
    likesRow.className = 'cf-book-cat-likes';
    for (var li = 0; li < cat.likes.length; li++) {
      var treatEmoji = null;
      for (var ti = 0; ti < TREATS.length; ti++) {
        if (TREATS[ti].id === cat.likes[li]) { treatEmoji = TREATS[ti].emoji; break; }
      }
      if (treatEmoji) {
        var lt = document.createElement('span');
        lt.className = 'cf-book-cat-like';
        lt.setAttribute('data-e', treatEmoji);
        if (window.Art && window.Art.fillAttr) window.Art.fillAttr(lt, 'data-e', treatEmoji);
        likesRow.appendChild(lt);
      }
    }
    el.appendChild(likesRow);
    el.addEventListener('click', function () { cuddleInBook(cat.id); });
    return el;
  }

  /* ---- persistence: schema v3 for the expanded village -----------------
     v2 is migrated without losing discovered cats, fish, wood or decorations.
     v1 is intentionally discarded on this full-overhaul version bump. */
  var SAVE_KEY = 'catForestSave';

  function loadSave() {
    var out = {
      met: [], decor: [], fishCount: 0, woodCount: 0, keepsakes: [], crafted: [],
      scene: DEFAULT_SCENE, time: 'day', weather: 'clear', visitCounts: {}, metTimes: {}
    };
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return out;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object' || (s.v !== 2 && s.v !== 3)) return out;
      var i, id, d, slot, used = {};
      if (Array.isArray(s.met)) {
        for (i = 0; i < s.met.length; i++) {
          id = s.met[i];
          if (typeof id === 'string' && catById(id) && out.met.indexOf(id) === -1) out.met.push(id);
        }
      }
      var resources = s.v === 3 && s.resources && typeof s.resources === 'object' ? s.resources : s;
      if (Number.isInteger(resources.fish) && resources.fish >= 0) out.fishCount = Math.min(resources.fish, FISH_BASKET_CAP);
      else if (Number.isInteger(s.fishCount) && s.fishCount >= 0) out.fishCount = Math.min(s.fishCount, FISH_BASKET_CAP);
      if (Number.isInteger(resources.wood) && resources.wood >= 0) out.woodCount = Math.min(resources.wood, WOOD_BASKET_CAP);
      else if (Number.isInteger(s.woodCount) && s.woodCount >= 0) out.woodCount = Math.min(s.woodCount, WOOD_BASKET_CAP);

      if (s.v === 3) {
        if (Array.isArray(s.keepsakes)) {
          for (i = 0; i < s.keepsakes.length; i++) if (GIFTS.indexOf(s.keepsakes[i]) !== -1) out.keepsakes.push(s.keepsakes[i]);
        }
        if (Array.isArray(s.crafted)) {
          for (i = 0; i < s.crafted.length; i++) {
            d = s.crafted[i];
            if (d && typeof d === 'object' && typeof d.e === 'string' &&
                (RECIPES.some(function (r) { return r.emoji === d.e; }) || GIFTS.indexOf(d.e) !== -1)) {
              out.crafted.push({ uid: ++uidSeq, id: typeof d.id === 'string' ? d.id : 'stored-' + i, emoji: d.e });
            }
          }
        }
        if (Array.isArray(s.placedDecorations)) {
          for (i = 0; i < s.placedDecorations.length; i++) {
            d = s.placedDecorations[i];
            if (!d || typeof d !== 'object' || typeof d.e !== 'string' ||
                (RECIPES.every(function (r) { return r.emoji !== d.e; }) && GIFTS.indexOf(d.e) === -1) ||
                !Number.isInteger(d.s) || d.s < 0 || d.s >= DECOR_ANCHORS.length || used[d.s]) continue;
            used[d.s] = true;
            out.decor.push({ uid: ++uidSeq, id: typeof d.id === 'string' ? d.id : 'placed-' + i, e: d.e, s: d.s });
          }
        }
        if (SCENES.indexOf(s.scene) !== -1) out.scene = s.scene;
        if (s.settings && typeof s.settings === 'object') {
          if (s.settings.time === 'day' || s.settings.time === 'night') out.time = s.settings.time;
          if (s.settings.weather === 'clear' || s.settings.weather === 'rain') out.weather = s.settings.weather;
        }
      } else {
        /* v2 -> v3: retain old garden decorations at stable anchors; extras
           move into storage instead of being discarded. */
        if (Array.isArray(s.decor)) {
          for (i = 0; i < s.decor.length; i++) {
            d = s.decor[i];
            if (!d || typeof d !== 'object' || typeof d.e !== 'string' ||
                (RECIPES.every(function (r) { return r.emoji !== d.e; }) && GIFTS.indexOf(d.e) === -1)) continue;
            slot = -1;
            for (var a = 0; a < DECOR_ANCHORS.length; a++) if (!used[a]) { slot = a; break; }
            if (slot !== -1) {
              used[slot] = true;
              out.decor.push({ uid: ++uidSeq, id: 'legacy-' + i, e: d.e, s: slot });
            } else {
              out.crafted.push({ uid: ++uidSeq, id: 'legacy-' + i, emoji: d.e });
            }
          }
        }
      }
      if (s.visitCounts && typeof s.visitCounts === 'object') {
        for (var vk in s.visitCounts) if (catById(vk) && Number.isInteger(s.visitCounts[vk]) && s.visitCounts[vk] >= 0) out.visitCounts[vk] = s.visitCounts[vk];
      }
      if (s.metTimes && typeof s.metTimes === 'object') {
        for (var vkt in s.metTimes) if (catById(vkt) && typeof s.metTimes[vkt] === 'number' && s.metTimes[vkt] >= 0) out.metTimes[vkt] = s.metTimes[vkt];
      }
    } catch (e) { /* malformed or unavailable storage: fresh start */ }
    return out;
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 3,
        met: state.met.slice(),
        resources: { fish: state.fishCount, wood: state.woodCount },
        keepsakes: state.keepsakes.slice(),
        crafted: state.crafted.map(function (d) { return { id: d.id, e: d.emoji }; }),
        placedDecorations: state.decor.map(function (d) { return { id: d.id, e: d.e, s: d.s }; }),
        scene: state.scene,
        settings: { time: state.time, weather: state.weather },
        visitCounts: state.visitCounts,
        metTimes: state.metTimes
      }));
    } catch (e) { /* private mode / quota: play on */ }
  }

  /* reset (TD §8): clear the world AND the save — the test hook's way to get
     a fresh forest on the same page. The element maps are deliberately NOT
     cleared: render() drops every node whose actor left state, so the DOM is
     swept by the same projection that maintains it in normal play. */
  function reset() {
    state = newState();
    lastMeowMs = -1e9;
    lastSpeakMs = -1e9;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* private mode */ }
    render();
  }

  /* ---- test hook (TD §8; the game itself never reads it) ---------------- */
  function snapshot() {
    return {
      clock: state.clock,
      time: state.time,
      weather: state.weather,
      selectedTreat: state.selectedTreat,
      paused: state.paused,
      book: state.book,
      plates: state.plates.map(function (p) {
        return { idx: p.idx, state: p.state, treat: p.treat, arriveMs: p.arriveMs, catId: p.catId };
      }),
      cats: state.cats.map(function (c) {
        return { uid: c.uid, id: c.id, plate: c.plate, side: c.side, phase: c.phase, t: c.t, dur: c.dur };
      }),
      gifts: state.gifts.map(function (g) {
        return { uid: g.uid, emoji: g.emoji, plate: g.plate };
      }),
      decor: state.decor.map(function (d) {
        return { e: d.e, s: d.s };
      }),
      met: state.met.slice(),
      fishCount: state.fishCount,
      woodCount: state.woodCount,
      keepsakes: state.keepsakes.slice(),
      crafted: state.crafted.map(function (item) { return { uid: item.uid, id: item.id, emoji: item.emoji }; }),
      placedDecorations: state.decor.map(function (d) { return { e: d.e, s: d.s }; }),
      scene: state.scene,
      selectedRecipe: state.selectedRecipe,
      selectedCraftedId: state.selectedCraftedId,
      idle: { sinceMs: state.idle.sinceMs, hints: state.idle.hints, firstDone: state.idle.firstDone },
      timers: {
        arrive: state.plates.filter(function (p) { return p.state === 'treat'; }).map(function (p) { return p.arriveMs; }),
        cats: state.cats.map(function (c) { return { id: c.id, t: c.t, dur: c.dur }; })
      },
      config: CF
    };
  }

  function startCatForest() {
    if (started) return; // main.js boots each page once; a second call would double every handler and the rAF loop
    started = true;

    /* CF-14: restore the saved met cats and forest before the first render
       (TD §9). loadSave() validates and never throws; a missing or broken
       save simply leaves the fresh state untouched. */
    var saved = loadSave();
    state.met = saved.met;
    state.decor = saved.decor;
    state.keepsakes = saved.keepsakes;
    state.crafted = saved.crafted;
    state.visitCounts = saved.visitCounts;
    state.metTimes = saved.metTimes;
    state.fishCount = saved.fishCount;
    state.woodCount = saved.woodCount;
    state.scene = saved.scene;
    state.time = saved.time;
    state.weather = saved.weather;

    cacheEls();
    paintStaticGlyphs();
    if (els.sceneBg) els.sceneBg.addEventListener('load', function () { geom=null; measure(); renderCats(); renderGifts(); });
    measure();
    window.addEventListener('resize', function () { geom=null; render(); measure(); renderCats(); renderGifts(); });
    render();

    window.__catForest = {
      state: snapshot,
      seed: seed,
      rand: function (n) {
        var out = [];
        for (var i = 0; i < n; i++) out.push(rnd());
        return out;
      },
      pause: pause,
      step: step,
      place: place,
      forceCat: forceCat,
      /* `pick` is the documented hook (TD §8); the two trailing arguments let
         CF-06 tests exercise the occupied/last-visitor rules without a new
         method. The engine itself never reads the hook. */
      pick: function (treat, night, platesFilled, n, occupiedIds, lastVisitorId) {
        var out = [];
        for (var i = 0; i < n; i++) {
          out.push(pickCat({
            treat: treat, night: night, platesFilled: platesFilled,
            occupiedIds: occupiedIds || [], lastVisitorId: lastVisitorId || null
          }).id);
        }
        return out;
      },
      /* CF-10 (TD §8): the picks the engine would make for a plate right now,
         and the time switch CF-11's button will call. */
      previewPick: previewPick,
      setTime: setTime,
      setWeather: setWeather, // CF-12
      reset: reset,           // CF-14: clear state and storage (TD §8)
      openBook: openBook,     // CF-15: the exact functions the buttons call
      closeBook: closeBook,
      /* Test-only helpers for deterministic resource/workshop persistence coverage. */
      setResources: function (fish, wood, keepsakes) {
        state.fishCount = Math.max(0, Math.min(FISH_BASKET_CAP, fish | 0));
        state.woodCount = Math.max(0, Math.min(WOOD_BASKET_CAP, wood | 0));
        if (Array.isArray(keepsakes)) state.keepsakes = keepsakes.filter(function (g) { return GIFTS.indexOf(g) !== -1; });
        else if (Number.isInteger(keepsakes) && keepsakes > 0) state.keepsakes = Array(keepsakes).fill('🌸');
        render(); save();
      },
      selectRecipe: selectRecipe,
      craftNow: craftNow,
      selectCrafted: selectCrafted,
      placeCrafted: placeCrafted,
      removeDecoration: removeDecoration,
      setScene: setScene,
      setMet: function (ids) {
        state.met = (ids || []).filter(function (id, i, list) { return catById(id) && list.indexOf(id) === i; });
        save(); renderBook(); return state.met.length;
      },
      /* Read-only view of the DATA tables so the smoke can assert the roster
         (AC5). Inspection only — nothing here changes behaviour. */
      data: { treats: TREATS, cats: CATS, gifts: GIFTS, recipes: RECIPES, anchors: FEED_ANCHORS, decorAnchors: DECOR_ANCHORS }
    };

    els.treats.forEach(function (el) {
      el.addEventListener('click', onTreatClick);
      /* CF-13: the whole gesture lives on the treat; clicks stay the single
         entry point for taps, and a drag swallows the click it leaves. */
      el.addEventListener('pointerdown', onTreatPointerDown);
      el.addEventListener('pointermove', onTreatPointerMove);
      el.addEventListener('pointerup', onTreatPointerUp);
      el.addEventListener('pointercancel', onTreatPointerCancel);
    });
    els.plates.forEach(function (el) { el.addEventListener('click', onPlateClick); });
    els.dayNight.addEventListener('click', onDayNightClick); // CF-11
    els.rainBtn.addEventListener('click', onRainClick);      // CF-12
    els.app.addEventListener('pointerdown', onAppPointerDown); // CF-10: any real touch restarts the idle windows
    els.friends.addEventListener('click', openBook);   // CF-15
    els.bookClose.addEventListener('click', closeBook); // CF-15
    els.pondBack.addEventListener('click', function () { setScene('village'); });
    els.pondPath.addEventListener('click', function () { setScene('pond'); });
    els.woodBack.addEventListener('click', function () { setScene('village'); });
    els.woodPath.addEventListener('click', function () { setScene('woodland'); });
    els.workshopBack.addEventListener('click', function () { setScene('village'); });
    els.workshopPath.addEventListener('click', function () { setScene('workshop'); });
    if (els.craftBtn) els.craftBtn.addEventListener('click', function () { craftNow(); });
    if (els.anchors) els.anchors.forEach(function (el) {
      el.addEventListener('click', function () {
        var index = Number(this.getAttribute('data-anchor'));
        if (state.selectedCraftedId !== null) placeCrafted(index);
        else removeDecoration(index);
      });
    });

    /* Phase 3 woodland gathering: tap the gather spot → wood +1 in the basket.
       Generous collection; no failure state, no timer, no shortage. */
    els.woodSpot.addEventListener('click', function () {
      if (state.woodCount < WOOD_BASKET_CAP) {
        state.woodCount++;
        renderWoodBasket();
        renderRecipeGrid();
        save();
      }
      if (window.tone) {
        window.tone(700, 0.08, 0, 'sine', 0.15);
        window.tone(500, 0.08, 0.05, 'sine', 0.2);
      }
    });

    /* CF-13 step 2: pond fishing interaction.
       Tap the fishing spot → increment fish count; a fish sprite is added to the
       basket; every catch is a gift. No failure state, no timer, no shortage. */
    els.pondSpot.addEventListener('click', function () {
      if (state.fishCount < FISH_BASKET_CAP) {
        state.fishCount++;
        renderFishBasket();
        save();
      }
      if (window.tone) {
        window.tone(880, 0.1, 0, 'sine', 0.15);
        window.tone(660, 0.1, 0.08, 'sine', 0.2);
      }
    });

    /* CF-10 step 4: one spoken welcome prompt at boot (PS §5, D9). Best-effort
       with the sorting idiom — a silent failure is fine and nothing depends
       on it (TTS pronunciation is a playtest question on the tablet). */
    if (window.audioBuses && window.audioBuses.speakWithDuck) window.audioBuses.speakWithDuck('Нахрани мачиће!');
    else if (window.speech && window.speech.speak) window.speech.speak('Нахрани мачиће!');

    lastTs = 0;
    // A tab that woke up must not jump the clock by the time it slept.
    document.addEventListener('visibilitychange', function () {
      lastTs = 0;
    });
    requestAnimationFrame(frame);
  }

  window.startCatForest = startCatForest;
})();
