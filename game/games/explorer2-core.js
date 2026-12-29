/* Мала истраживачица 2 — fixed-tick core: platformer physics, lights,
   enemies, guardians, checkpoints, save progress and the boot/loop.
   Rendering and HUD live in their own files. */
(function (E) {
  'use strict';

  var TICK = E.PHYS.tick;
  var COYOTE = E.PHYS.coyoteTicks;
  var BUFFER = E.PHYS.bufferTicks;
  var NEVER = -1e9;
  var SAVE_KEY = 'explorer2.save.v1';
  var S = null;

  var SIZE = {
    walker: { w: 50, h: 46 },
    hopper: { w: 48, h: 44 },
    flyer: { w: 54, h: 40 }
  };

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function approach(v, target, step) {
    return v < target ? Math.min(v + step, target) : Math.max(v - step, target);
  }
  function overlap(p, r) {
    return p.x < r.x + r.w && p.x + p.w > r.x && p.y < r.y + r.h && p.y + p.h > r.y;
  }
  function sfx(freq, dur, type, vol) { if (window.tone) window.tone(freq, dur, 0, type || 'sine', vol || 0.2); }

  /* ---- Save ------------------------------------------------------------- */

  function defaultProgress() {
    return { unlocked: 1, stars: 0, done: false, skills: { doubleJump: false, extraHeart: false, magnet: false } };
  }
  function readProgress() {
    var p = defaultProgress();
    try {
      var raw = window.localStorage && window.localStorage.getItem(SAVE_KEY);
      if (!raw) return p;
      var data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        p.unlocked = clamp(parseInt(data.unlocked, 10) || 1, 1, E.LEVELS.length);
        p.stars = Math.max(0, parseInt(data.stars, 10) || 0);
        p.done = data.done === true;
        p.skills.doubleJump = !!(data.skills && data.skills.doubleJump);
        p.skills.extraHeart = !!(data.skills && data.skills.extraHeart);
        p.skills.magnet = !!(data.skills && data.skills.magnet);
      }
    } catch (err) { /* storage blocked: play without saving */ }
    return p;
  }
  function writeProgress(p) {
    try {
      if (window.localStorage) window.localStorage.setItem(SAVE_KEY, JSON.stringify(p));
    } catch (err) { /* storage blocked: play without saving */ }
    return p;
  }
  E.save = {
    key: SAVE_KEY,
    read: readProgress,
    write: function (p) { return writeProgress(p); },
    reset: function () {
      try { if (window.localStorage) window.localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
      return defaultProgress();
    }
  };

  /* ---- Session ---------------------------------------------------------- */

  function freshPlayer(level) {
    return {
      x: level.spawn.x, y: E.WORLD.groundTop - 46,
      w: 34, h: 46,
      vx: 0, vy: 0, grounded: false, face: 1, lane: 0,
      groundTick: NEVER, pressTick: NEVER, jumpTick: NEVER,
      airJumps: 0, invuln: 0,
      distance: 0, squash: 1, landing: 0, prevBottom: E.WORLD.groundTop, platform: null
    };
  }

  function buildEntities(level) {
    return {
      lights: level.lights.map(function (o, i) {
        return { x: o.x, y: o.y, r: 17, taken: false, bob: i * 0.7, phase: i * 0.35 };
      }),
      enemies: (level.enemies || []).map(function (e, i) {
        var size = SIZE[e.kind] || SIZE.walker;
        var baseY = typeof e.y === 'number' ? e.y : E.WORLD.groundTop - size.h;
        return {
          kind: e.kind, x: e.x, y: baseY, x0: e.x, y0: baseY,
          w: size.w, h: size.h,
          range: e.range || 100,
          dir: i % 2 ? -1 : 1,
          alive: true, phase: i * 21, vx: e.kind === 'walker' ? 62 : 0, vy: 0
        };
      }),
      platforms: level.platforms.map(function (r) {
        var o = { x: r.x, y: r.y, w: r.w, h: r.h, bx: r.x, by: r.y, dx: 0, dy: 0 };
        if (r.oneWay) o.oneWay = true;
        if (r.mv) o.mv = { axis: r.mv.axis, dist: r.mv.dist, speed: r.mv.speed, phase: r.mv.phase || 0 };
        return o;
      }),
      pickups: (level.hearts || []).map(function (h) {
        return { x: h.x, y: h.y, taken: false, bob: h.x * 0.01 };
      }),
      hazards: (level.hazards || []).map(function (h) { return { x: h.x, y: h.y, w: h.w, h: h.h }; }),
      bosses: (level.bosses || []).map(function (b) {
        return { x: b.x, y: b.y, x0: b.x, w: b.w, h: b.h, hp: b.hp || 3, maxHp: b.hp || 3, range: b.range || 380, alive: true, dir: -1, stun: 0, hop: 0 };
      })
    };
  }

  function create(levelId) {
    var level = E.levelById(levelId);
    var prog = readProgress();
    var p = freshPlayer(level);
    var ents = buildEntities(level);
    S = {
      level: level,
      player: p,
      progress: prog,
      skills: prog.skills,
      maxHearts: E.maxHearts(prog.skills),
      hearts: E.maxHearts(prog.skills),
      platforms: ents.platforms,
      pickups: ents.pickups,
      lights: ents.lights,
      enemies: ents.enemies,
      hazards: ents.hazards,
      bosses: ents.bosses,
      lightsTaken: 0,
      lightsTotal: ents.lights.length,
      heartsTaken: 0,
      deaths: 0,
      hit: null,
      finished: false,
      booted: false,
      tick: 0,
      paused: false,
      checkpointX: level.checkpointX || level.spawn.x,
      respawnX: level.spawn.x,
      respawnY: E.WORLD.groundTop - p.h,
      keys: { left: false, right: false, jump: false, laneUp: false, laneDown: false },
      jumpPrev: false, laneUpPrev: false, laneDownPrev: false,
      canvas: null, ctx: null, dpr: 1,
      view: { cssW: 1280, cssH: 800, scale: 1, zoomH: E.CAMERA.viewH, worldW: 1280 / (800 / E.CAMERA.viewH) },
      camera: { x: 0, focusX: p.x + p.w / 2, y: 0, focusY: p.y + p.h / 2, lead: 0 },
      sceneImg: null, sceneReady: false,
      frames: 0
    };
    loadScene(level);
    recentreCamera();
    return S;
  }

  function loadScene(level) {
    var img = new Image();
    S.sceneImg = img;
    S.sceneReady = false;
    img.onload = function () { if (S) S.sceneReady = true; };
    img.onerror = function () { if (window.console) console.warn('explorer2: scene failed', level.world); };
    img.src = E.SCENES[level.world] || E.SCENES.jungle;
  }

  function levelW() { return S.level.w || E.WORLD.w; }
  function maxCameraX() { return Math.max(0, levelW() - S.view.worldW); }
  function maxCameraY() { return Math.max(0, E.WORLD.h - S.view.zoomH); }

  function recentreCamera() {
    var p = S.player;
    S.camera.focusX = p.x + p.w / 2;
    S.camera.focusY = p.y + p.h / 2;
    S.camera.lead = 0;
    S.camera.x = clamp(S.camera.focusX - S.view.worldW / 2, 0, maxCameraX());
    S.camera.y = clamp(S.camera.focusY - S.view.zoomH / 2, 0, maxCameraY());
  }

  function resize() {
    if (!S || !S.canvas) return;
    var canvas = S.canvas;
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(320, Math.round(rect.width) || window.innerWidth);
    var cssH = Math.max(240, Math.round(rect.height) || window.innerHeight);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    S.dpr = dpr;
    S.view.cssW = cssW;
    S.view.cssH = cssH;
    S.view.zoomH = E.CAMERA.viewH;
    S.view.scale = cssH / S.view.zoomH;
    S.view.worldW = cssW / S.view.scale;
    S.camera.x = clamp(S.camera.x, 0, maxCameraX());
    S.camera.y = clamp(S.camera.y, 0, maxCameraY());
    S.camera.focusX = clamp(S.camera.focusX, 0, levelW());
    S.camera.focusY = clamp(S.camera.focusY, 0, E.WORLD.h);
  }

  function respawn() {
    var p = S.player;
    S.hit = null;
    p.x = S.respawnX;
    p.y = S.respawnY;
    p.vx = 0; p.vy = 0;
    p.grounded = false;
    p.airJumps = 0;
    p.invuln = E.PHYS.invulnTicks;
    p.groundTick = NEVER;
    p.pressTick = NEVER;
    p.platform = null;
    recentreCamera();
  }

  function die() {
    S.deaths++;
    S.hearts = S.maxHearts;
    if (window.gentleMiss) window.gentleMiss();
    respawn();
  }

  function hurt(source, fromBelow) {
    var p = S.player;
    if (S.finished || p.invuln > 0) return false;
    var push = p.x + p.w / 2 < source.x + source.w / 2 ? -1 : 1;
    S.hit = { source: source, side: fromBelow ? 0 : push, ticks: 36 };
    S.hearts--;
    p.invuln = E.PHYS.invulnTicks;
    p.vy = -320;
    p.vx = push * E.PHYS.knockV;
    sfx(220, 0.16, 'triangle', 0.22);
    if (S.hearts <= 0) die();
    return true;
  }

  /* ---- Physics ---------------------------------------------------------- */

  /* Moving platforms: patrol or lift, then carry whoever stands on them. */
  function updateMovers() {
    var p = S.player, i, r, off;
    for (i = 0; i < S.platforms.length; i++) {
      r = S.platforms[i];
      if (!r.mv) continue;
      off = Math.sin(S.tick * 0.016 * r.mv.speed + r.mv.phase) * r.mv.dist;
      r.dx = (r.mv.axis === 'y' ? r.bx : r.bx + off) - r.x;
      r.dy = (r.mv.axis === 'y' ? r.by + off : r.by) - r.y;
      r.x += r.dx;
      r.y += r.dy;
      if (p.platform === r) { p.x += r.dx; p.y += r.dy; }
    }
  }

  function moveAndCollide(p) {
    var plats = S.platforms;
    var i, r;

    p.x += p.vx * TICK;
    for (i = 0; i < plats.length; i++) {
      r = plats[i];
      if (r.oneWay || !overlap(p, r)) continue;
      if (p.vx > 0) p.x = r.x - p.w;
      else if (p.vx < 0) p.x = r.x + r.w;
      p.vx = 0;
    }

    var prevBottom = p.y + p.h;
    p.prevBottom = prevBottom;
    p.y += p.vy * TICK;
    p.grounded = false;
    p.platform = null;
    for (i = 0; i < plats.length; i++) {
      r = plats[i];
      if (!overlap(p, r)) continue;
      /* Marked shelves only catch feet crossing the top on the way down. */
      if (p.vy >= 0 && prevBottom <= r.y + 8) {
        p.y = r.y - p.h;
        p.vy = 0;
        p.grounded = true;
        p.platform = r;
      } else if (p.vy < 0 && !r.oneWay) {
        p.y = r.y + r.h;
        p.vy = 0;
      }
    }

    p.x = clamp(p.x, 0, levelW() - p.w);
    if (p.y > E.WORLD.h + 220) die();
  }

  /* ---- Enemies, lights, hazards ---------------------------------------- */

  function updateEnemies() {
    var p = S.player;
    var list = S.enemies, i, e;

    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (!e.alive) continue;
      if (e.kind === 'flyer') {
        e.phase += 1;
        e.x = e.x0 + Math.sin(e.phase * 0.017) * e.range;
        e.y = e.y0 + Math.sin(e.phase * 0.055) * 20;
      } else if (e.kind === 'hopper') {
        e.phase += 1;
        e.vy += 2400 * TICK;
        e.y += e.vy * TICK;
        e.x += e.dir * 70 * TICK;
        if (e.y > e.y0) { e.y = e.y0; e.vy = -640; }
        if (e.x < e.x0 - e.range) { e.x = e.x0 - e.range; e.dir = 1; }
        else if (e.x > e.x0 + e.range) { e.x = e.x0 + e.range; e.dir = -1; }
      } else {
        e.x += e.dir * e.vx * TICK;
        if (e.x < e.x0 - e.range) { e.x = e.x0 - e.range; e.dir = 1; }
        else if (e.x > e.x0 + e.range) { e.x = e.x0 + e.range; e.dir = -1; }
      }
      if (!overlap(p, e)) continue;
      if (p.vy > 0 && p.prevBottom <= e.y + 16) {
        e.alive = false;
        p.vy = -E.PHYS.stompBounce;
        p.airJumps = S.skills.doubleJump ? 1 : 0;
        sfx(660, 0.1, 'square', 0.16);
        sfx(880, 0.08, 'sine', 0.12);
      } else {
        hurt(e);
      }
    }
  }

  function updateBosses() {
    var p = S.player, i, b;
    for (i = 0; i < S.bosses.length; i++) {
      b = S.bosses[i];
      if (!b.alive) continue;
      if (b.stun > 0) { b.stun--; }
      else {
        var toHero = (p.x + p.w / 2) - (b.x + b.w / 2);
        b.dir = toHero < 0 ? -1 : 1;
        if (Math.abs(toHero) < b.range) b.x += b.dir * 74 * TICK;
        b.x = clamp(b.x, b.x0 - b.range, b.x0 + b.range);
      }
      if (!overlap(p, b)) continue;
      if (p.vy > 0 && p.prevBottom <= b.y + 26) {
        b.hp--;
        b.stun = 50;
        p.vy = -E.PHYS.stompBounce;
        p.airJumps = S.skills.doubleJump ? 1 : 0;
        sfx(520, 0.14, 'square', 0.2);
        if (b.hp <= 0) {
          b.alive = false;
          if (window.successChime) window.successChime();
          else sfx(880, 0.2, 'sine', 0.2);
        }
      } else {
        hurt(b);
      }
    }
  }

  function updateLights() {
    var p = S.player, i, l, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (i = 0; i < S.lights.length; i++) {
      l = S.lights[i];
      if (l.taken) continue;
      var dx = cx - l.x, dy = cy - l.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (S.skills.magnet && dist < 170) {
        l.x += dx * 0.14;
        l.y += dy * 0.14;
      }
      if (dist < 52) {
        l.taken = true;
        S.lightsTaken++;
        if (window.popSound) window.popSound();
        sfx(1046, 0.1, 'sine', 0.14);
      }
    }
  }

  /* Heart pickups: one hidden high up per level, restores one heart. */
  function updatePickups() {
    var p = S.player, i, o, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (i = 0; i < S.pickups.length; i++) {
      o = S.pickups[i];
      if (o.taken) continue;
      var dx = cx - o.x, dy = cy - o.y;
      if (dx * dx + dy * dy > 60 * 60) continue;
      o.taken = true;
      S.heartsTaken++;
      if (S.hearts < S.maxHearts) {
        S.hearts++;
        sfx(784, 0.12, 'sine', 0.16);
        sfx(1046, 0.1, 'sine', 0.12);
      }
    }
  }

  function updateHazards() {
    var p = S.player, i, h;
    for (i = 0; i < S.hazards.length; i++) {
      h = S.hazards[i];
      if (overlap(p, h)) { hurt(h, true); return; }
    }
  }

  function updateProgress() {
    var p = S.player;
    if (p.x > S.checkpointX && S.respawnX < S.checkpointX) {
      S.respawnX = S.checkpointX;
      S.respawnY = E.WORLD.groundTop - p.h;
    }
    if (S.finished) return;
    var bossesAlive = false, i;
    for (i = 0; i < S.bosses.length; i++) if (S.bosses[i].alive) bossesAlive = true;
    if (bossesAlive) return;
    if (p.x + p.w / 2 >= S.level.goalX) complete();
  }

  function complete() {
    if (S.finished) return;
    S.finished = true;
    S.paused = true;
    var prog = readProgress();
    prog.unlocked = Math.max(prog.unlocked, Math.min(E.LEVELS.length, S.level.id + 1));
    prog.stars += S.lightsTaken;
    if (S.level.final) prog.done = true;
    writeProgress(prog);
    S.progress = prog;
    if (window.successChime) window.successChime();
    if (E.ui) E.ui.onLevelComplete(S);
  }

  function updateCamera() {
    var cam = S.camera, p = S.player, cfg = E.CAMERA;
    /* On narrow portrait screens the visible world slice is short, so the
       deadzone and look-ahead shrink with it and the hero stays in view. */
    var deadzone = Math.min(cfg.deadzone, S.view.worldW * 0.3);
    var lookAhead = Math.min(cfg.lookAhead, S.view.worldW * 0.22);
    var cx = p.x + p.w / 2;
    var dx = cx - cam.focusX;
    if (Math.abs(dx) > deadzone) cam.focusX += dx - (dx > 0 ? 1 : -1) * deadzone;

    var wantLead = p.face * lookAhead * Math.min(1, Math.abs(p.vx) / E.PHYS.runSpeed);
    cam.lead += (wantLead - cam.lead) * (1 - Math.exp(-cfg.leadRate * TICK));

    var target = clamp(cam.focusX + cam.lead - S.view.worldW / 2, 0, maxCameraX());
    cam.x += (target - cam.x) * (1 - Math.exp(-cfg.followRate * TICK));
    cam.x = clamp(cam.x, 0, maxCameraX());

    var cy = p.y + p.h / 2;
    var dy = cy - cam.focusY;
    if (Math.abs(dy) > cfg.deadzoneY) cam.focusY += dy - (dy > 0 ? 1 : -1) * cfg.deadzoneY;
    var targetY = clamp(cam.focusY - S.view.zoomH / 2, 0, maxCameraY());
    cam.y += (targetY - cam.y) * (1 - Math.exp(-cfg.followRate * TICK));
    cam.y = clamp(cam.y, 0, maxCameraY());
  }

  /* ---- Tick ------------------------------------------------------------- */

  function stepOnce() {
    if (!S) return;
    var p = S.player, k = S.keys, ph = E.PHYS;

    S.tick++;
    if (p.invuln > 0) p.invuln--;
    if (S.hit && --S.hit.ticks <= 0) S.hit = null;

    if (k.laneUp && !S.laneUpPrev) p.lane = Math.min(ph.lanes - 1, p.lane + 1);
    if (k.laneDown && !S.laneDownPrev) p.lane = Math.max(0, p.lane - 1);
    S.laneUpPrev = k.laneUp;
    S.laneDownPrev = k.laneDown;

    var dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    if (dir !== 0) p.face = dir;

    var accel = p.grounded ? ph.groundAccel : ph.groundAccel * ph.airMult;
    if (dir !== 0) p.vx = approach(p.vx, dir * ph.runSpeed, accel * TICK);
    else p.vx = approach(p.vx, 0, (p.grounded ? ph.groundFriction : ph.airFriction) * TICK);

    var pressed = k.jump && !S.jumpPrev;
    if (pressed) p.pressTick = S.tick;
    if (p.grounded && p.vy >= 0) {
      p.groundTick = S.tick;
      p.airJumps = S.skills.doubleJump ? 1 : 0;
    }

    var canBuffer = S.tick - p.pressTick <= BUFFER;
    var canCoyote = S.tick - p.groundTick <= COYOTE;
    if (canBuffer && canCoyote) {
      p.vy = -ph.jumpV;
      p.pressTick = NEVER;
      p.groundTick = NEVER;
      p.grounded = false;
      p.jumpTick = S.tick;
      /* A quick tap must still jump. The cut only applies after a few ticks,
         so a one-frame press no longer turns the jump into a stipple. */
      if (!k.jump && S.tick - p.jumpTick > 5) p.vy *= ph.jumpCut;
      sfx(520, 0.09, 'sine', 0.12);
    } else if (canBuffer && p.airJumps > 0) {
      p.airJumps--;
      p.vy = -ph.doubleJumpV;
      p.pressTick = NEVER;
      sfx(720, 0.1, 'sine', 0.14);
    } else if (!k.jump && S.jumpPrev && p.vy < 0 && S.tick - p.jumpTick > 5) {
      p.vy *= ph.jumpCut;
    }
    S.jumpPrev = k.jump;

    var g = p.vy > 0 ? ph.fallG : ph.riseG;
    if (k.jump && p.vy < 0 && Math.abs(p.vy) < ph.apexV) g *= ph.apexMul;
    p.vy = Math.min(p.vy + g * TICK, ph.maxFall);

    p.distance += Math.abs(p.vx) * TICK;
    updateMovers();
    moveAndCollide(p);

    if (p.grounded) {
      if (p.landing === 0) p.landing = 1;
      p.squash = approach(p.squash, 1, 3 * TICK);
    } else {
      p.landing = 0;
      p.squash = approach(p.squash, 1, 2 * TICK);
    }
    if (p.landing === 1 && p.grounded) { p.squash = 1.18; p.landing = 2; }

    updateEnemies();
    updateBosses();
    updateLights();
    updatePickups();
    updateHazards();
    updateProgress();
    updateCamera();
    if (E.ui) E.ui.sync(S);
  }

  var lastTs = 0;
  var acc = 0;

  function loop(ts) {
    if (!S) return;
    var dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.25) : TICK;
    lastTs = ts;
    if (!S.paused) {
      acc += dt;
      var n = 0;
      while (acc >= TICK && n < 5) { stepOnce(); acc -= TICK; n++; }
      if (n === 5) acc = 0;
    } else {
      acc = 0;
    }
    if (E.render) E.render.draw(S);
    S.frames++;
    requestAnimationFrame(loop);
  }

  /* ---- Public surface --------------------------------------------------- */

  E.startLevel = function (id) {
    var prog = readProgress();
    var target = clamp(id || prog.unlocked, 1, E.LEVELS.length);
    var old = S;
    create(target);
    if (old) {
      S.canvas = old.canvas;
      S.ctx = old.ctx;
      S.dpr = old.dpr;
      S.view = old.view;
    }
    if (S.canvas) resize();
    if (E.ui) E.ui.onLevelStart(S);
    return true;
  };

  E.grantSkill = function (key) {
    var prog = readProgress();
    if (prog.skills[key] === undefined) return prog.skills;
    prog.skills[key] = true;
    writeProgress(prog);
    if (S) {
      S.progress = prog;
      S.skills = prog.skills;
      S.maxHearts = E.maxHearts(prog.skills);
      S.hearts = Math.max(S.hearts, S.maxHearts);
    }
    return prog.skills;
  };

  window.startExplorer2 = function () {
    if (E.booted) return;
    E.booted = true;
    var canvas = document.getElementById('e2-canvas');
    var prog = readProgress();
    create(prog.unlocked);
    S.canvas = canvas;
    S.ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (E.ui) E.ui.init(S);
    resize();
    if (E.ui) E.ui.onLevelStart(S, true);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    requestAnimationFrame(loop);
  };

  /* Test and future-feature surface. Everything reads live session state. */
  window.__explorer2 = {
    state: function () {
      if (!S) return null;
      var p = S.player, i, enemiesAlive = 0, bossesAlive = 0, bossHp = 0;
      for (i = 0; i < S.enemies.length; i++) if (S.enemies[i].alive) enemiesAlive++;
      for (i = 0; i < S.bosses.length; i++) { if (S.bosses[i].alive) { bossesAlive++; bossHp += S.bosses[i].hp; } }
      return {
        level: S.level.id,
        levelName: S.level.name,
        world: S.level.world,
        chapter: E.chapterName(S.level.chapter),
        tick: S.tick,
        paused: S.paused,
        finished: S.finished,
        x: p.x, y: p.y, vx: p.vx, vy: p.vy,
        grounded: p.grounded,
        lane: p.lane,
        invuln: p.invuln,
        airJumps: p.airJumps,
        hearts: S.hearts,
        maxHearts: S.maxHearts,
        heartsTaken: S.heartsTaken,
        heartsTotal: S.pickups.length,
        onMover: !!p.platform && !!p.platform.mv,
        movers: S.platforms.filter(function (r) { return !!r.mv; }).map(function (r) { return { x: r.x, y: r.y, axis: r.mv.axis }; }),
        lightsTaken: S.lightsTaken,
        lightsTotal: S.lightsTotal,
        stars: S.progress.stars,
        unlocked: S.progress.unlocked,
        done: S.progress.done,
        skills: { doubleJump: !!S.skills.doubleJump, extraHeart: !!S.skills.extraHeart, magnet: !!S.skills.magnet },
        enemiesAlive: enemiesAlive,
        bossesAlive: bossesAlive,
        bossHp: bossHp,
        deaths: S.deaths,
        checkpointX: S.respawnX,
        cameraX: S.camera.x,
        cameraMax: maxCameraX(),
        cameraY: S.camera.y,
        cameraMaxY: maxCameraY(),
        worldW: S.view.worldW,
        sceneReady: S.sceneReady,
        overlay: E.ui && E.ui.overlayName ? E.ui.overlayName() : '',
        frames: S.frames
      };
    },
    session: function () { return S; },
    keys: function () { return S ? S.keys : null; },
    layers: function () { return E.PARALLAX; },
    levels: function () { return E.LEVELS; },
    minis: function () { return E.MINI; },
    advance: function (n) { for (var i = 0; i < (n || 1); i++) stepOnce(); return S.tick; },
    setPaused: function (v) { if (S) S.paused = !!v; return S ? S.paused : false; },
    loadLevel: function (id) { return E.startLevel(id); },
    startLevel: function (id) { return E.startLevel(id); },
    respawn: function () { respawn(); return true; },
    teleport: function (x, y) {
      if (!S) return false;
      S.player.x = x;
      if (typeof y === 'number') { S.player.y = y; S.player.vy = 0; }
      recentreCamera();
      return true;
    },
    setHearts: function (n) { if (S) S.hearts = n; return S ? S.hearts : 0; },
    resetProgress: function () { E.save.reset(); if (S) { S.progress = readProgress(); S.skills = S.progress.skills; } return true; },
    progress: function () { return readProgress(); },
    mini: function () { return E.ui && E.ui.miniState ? E.ui.miniState() : null; },
    story: function () { return E.ui && E.ui.storyState ? E.ui.storyState() : null; },
    render: function () { return E.render ? E.render.draw(S) : false; }
  };
})(window.EXPLORER2);
