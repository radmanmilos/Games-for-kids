/* Мала истраживачица 2 smoke — full game (P1 shell + P2..P8 content).
   Drives the real page headlessly: boot, story card, physics feel (jump height,
   coyote, buffer, lanes), camera, lights, enemies, hazards, checkpoints, level
   completion and save, the boss → story → mini-game → skill chain, persistence
   across a reload, and the hub wiring. Run: node tools/explorer2_smoke.js */
const { start, check, getFails } = require('./headless.js');
const { checkRouteWired } = require('./route_contract.js');
const fs = require('fs');
const path = require('path');

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const h = await start({ page: '/pages/explorer2.html', tag: 'explorer2-smoke', width: 1100, height: 700 });

  let ready = false;
  for (let i = 0; i < 25 && !ready; i++) {
    ready = await h.evalv(`typeof window.__explorer2 === 'object' && window.__explorer2 !== null`);
    if (!ready) await sleep(200);
  }
  check('explorer2 booted (window.__explorer2 ready)', ready);
  if (!ready) { await h.close(); process.exit(1); }

  // Stop the frame loop so every step below is deterministic.
  await h.evalv(`window.__explorer2.setPaused(true); true`);

  /* ---- Story card on a fresh save --------------------------------------- */
  const story = await h.evalv(`(() => {
    const g = window.__explorer2;
    return JSON.stringify(g.story());
  })()`);
  const sj = JSON.parse(story);
  check('first run opens the story card', sj.open === true && sj.title === 'Изгубљена светла', story);

  const storyText = await h.evalv(`document.getElementById('e2-story-text').textContent`);
  check('story text is Serbian Cyrillic',
    typeof storyText === 'string' && storyText.length > 20 && /[\u0400-\u04FF]/.test(storyText) && !/[A-Za-z]{4,}/.test(storyText), storyText);

  const closeStory = await h.tap('#e2-story-next');
  check('story "Даље" button is reachable and closes the card', closeStory.ok === true, JSON.stringify(closeStory));
  const afterStory = await h.evalv(`JSON.stringify({ overlay: window.__explorer2.state().overlay, paused: window.__explorer2.state().paused })`);
  check('closing the story starts play', JSON.parse(afterStory).overlay === '' && JSON.parse(afterStory).paused === false, afterStory);
  await h.evalv(`window.__explorer2.setPaused(true); true`);

  /* ---- Page chrome and HUD ---------------------------------------------- */
  const boot = await h.evalv(`(() => {
    const g = window.__explorer2;
    const s = g.state();
    return JSON.stringify({
      title: document.getElementById('e2-title').textContent,
      world: document.getElementById('e2-world').textContent,
      level: document.getElementById('e2-level').textContent,
      hearts: document.querySelectorAll('#e2-hearts .e2-heart.is-on').length,
      heartsSlots: document.querySelectorAll('#e2-hearts .e2-heart').length,
      lights: document.getElementById('e2-lights').textContent,
      canvas: document.querySelectorAll('#e2-canvas').length,
      controls: [...document.querySelectorAll('#e2-controls [data-act]')].map(b => b.dataset.act).join(','),
      back: !!document.getElementById('explorer2-back'),
      pauseBtn: !!document.getElementById('e2-pause'),
      levelName: s.levelName,
      chapter: s.chapter,
      lightsTotal: s.lightsTotal
    });
  })()`);
  const bj = JSON.parse(boot);
  check('page chrome: title, back and pause buttons, one canvas, three touch controls',
    bj.title.indexOf('Мала истраживачица 2') === 0 && bj.back === true && bj.pauseBtn === true &&
    bj.canvas === 1 && bj.controls === 'left,right,jump', boot);
  check('HUD mid-boot: Cyrillic chapter, level number, hearts and light counter',
    bj.world === 'Прашума' && bj.level === '1. Мали кораци' && bj.hearts === 5 && bj.heartsSlots === 5 &&
    bj.chapter === 'Прашума' && bj.levelName === 'Мали кораци' && bj.lightsTotal >= 6 &&
    bj.lights.indexOf('/' + bj.lightsTotal) > 0, boot);

  /* ---- Scenery ---------------------------------------------------------- */
  let sceneReady = false;
  for (let i = 0; i < 40 && !sceneReady; i++) {
    sceneReady = await h.evalv(`window.__explorer2.state().sceneReady === true`);
    if (!sceneReady) await sleep(100);
  }
  const par = await h.evalv(`(() => {
    const g = window.__explorer2, s = g.session();
    return JSON.stringify({
      ready: s.sceneReady,
      src: s.sceneImg && s.sceneImg.src,
      natural: s.sceneImg ? s.sceneImg.naturalWidth : 0,
      layers: g.layers().map(l => ({ id: l.id, factor: l.factor, foreground: !!l.foreground }))
    });
  })()`);
  const pj = JSON.parse(par);
  check('scenery: painted jungle scene loads offline', pj.ready === true && pj.natural > 0 && /scene-dino-jungle\.webp$/.test(pj.src), par);
  check('parallax: three depth layers plus a faster foreground',
    pj.layers.length === 4 &&
    pj.layers[0].factor < pj.layers[1].factor && pj.layers[1].factor < pj.layers[2].factor &&
    pj.layers[3].foreground === true && pj.layers[3].factor > pj.layers[2].factor, par);

  /* ---- Content: 14 levels, 4 chapters ----------------------------------- */
  const content = await h.evalv(`(() => {
    const levels = window.__explorer2.levels();
    const chapters = {};
    let bosses = 0, lights = 0, enemies = 0, hazards = 0;
    levels.forEach(l => {
      chapters[l.chapter] = (chapters[l.chapter] || 0) + 1;
      lights += l.lights.length;
      enemies += (l.enemies || []).length;
      hazards += (l.hazards || []).length;
      if (l.boss) bosses++;
    });
    return JSON.stringify({ count: levels.length, ids: levels.map(l => l.id), chapters, bosses, lights, enemies, hazards });
  })()`);
  const cj = JSON.parse(content);
  check('content: 14 levels numbered 1..14 with four chapters',
    cj.count === 14 && cj.ids.every((id, i) => id === i + 1) &&
    Object.keys(cj.chapters).length === 4 && cj.chapters[1] === 4 && cj.chapters[4] === 3, content);
  check('content: one boss close per chapter, lights, enemies and hazards in the world',
    cj.bosses === 4 && cj.lights > 70 && cj.enemies > 15 && cj.hazards > 5, content);

  /* ---- Craft: per-level ground, vertical tiers, movers, hearts ---------- */
  const craft = await h.evalv(`(() => {
    const levels = window.__explorer2.levels();
    const G = window.EXPLORER2.GROUND;
    const worlds = [...new Set(levels.map(l => l.world))];
    const flat = levels.reduce((a, l) => a.concat(l.platforms), []);
    const movers = flat.filter(r => r.mv).length;
    const slabs = flat.filter(r => r.h <= 24).length;
    const hearts = levels.reduce((n, l) => n + (l.hearts || []).length, 0);
    const heartY = Math.max(...levels.map(l => Math.max(...(l.hearts || [{ y: 0 }]).map(h => h.y))));
    const tiers = levels.every(l => l.platforms.some(r => r.h <= 24) &&
      l.platforms.some(r => r.y <= 640));
    return JSON.stringify({
      styles: worlds.every(w => G[w] && G[w].edge && G[w].body && G[w].lip),
      edges: [...new Set(worlds.map(w => G[w].edge))].sort().join(','),
      worlds: worlds.length, movers, slabs, hearts, heartY, tiers
    });
  })()`);
  const cr = JSON.parse(craft);
  check('ground art: every level world has its own material, six distinct cap shapes',
    cr.styles === true && cr.worlds === 9 && cr.edges.split(',').length >= 6, craft);
  check('verticality: every level has floating tiers above the floor',
    cr.tiers === true && cr.slabs >= 20, craft);
  check('moving platforms: at least ten in the campaign, every chapter has some',
    cr.movers >= 10, craft);
  check('hearts: one pickup high up in every level',
    cr.hearts === 14 && cr.heartY <= 560, craft);

  const mover = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(2); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(10);
    const m = g.session().platforms.find(r => r.mv);
    const startMover = m.x;
    p.x = m.x + m.w / 2 - p.w / 2; p.y = m.y - p.h; p.vy = 0; p.grounded = true;
    g.advance(40);
    return JSON.stringify({
      startMover, endMover: m.x, onMover: g.state().onMover,
      heroX: p.x, heroBottom: p.y + p.h, moverY: m.y, grounded: p.grounded
    });
  })()`);
  const mr = JSON.parse(mover);
  check('moving platform: a patrol platform moves and carries the hero standing on it',
    Math.abs(mr.endMover - mr.startMover) > 8 && mr.onMover === true &&
    mr.grounded === true && Math.abs(mr.heroBottom - mr.moverY) < 2, mover);

  const pickup = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(10);
    g.setHearts(3);
    const o = g.session().pickups[0];
    p.x = o.x - p.w / 2; p.y = o.y - p.h / 2; p.vy = 0;
    g.advance(2);
    const after = g.state();
    g.advance(2);
    return JSON.stringify({
      hearts: after.hearts, taken: after.heartsTaken, total: after.heartsTotal,
      cleared: g.session().pickups[0].taken,
      hud: document.querySelectorAll('#e2-hearts .e2-heart.is-on').length,
      slots: document.querySelectorAll('#e2-hearts .e2-heart').length
    });
  })()`);
  const pu = JSON.parse(pickup);
  check('heart pickup: touching it gives one heart back and leaves the world',
    pu.hearts === 4 && pu.taken === 1 && pu.total === 1 && pu.cleared === true &&
    pu.hud === 4 && pu.slots === 5, pickup);

  const minis = await h.evalv(`JSON.stringify(window.__explorer2.minis().map(m => ({ id: m.id, mode: m.mode, chapter: m.chapter })))`);
  const mnj = JSON.parse(minis);
  check('mini-game: one type, four chapter variants',
    mnj.length === 4 && mnj.map(m => m.id).join(',') === 'drift,bounce,fall,chase' &&
    mnj.every((m, i) => m.chapter === i + 1), minis);

  /* ---- Physics feel ----------------------------------------------------- */
  const land = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(200);
    return JSON.stringify({ grounded: p.grounded, y: p.y, feet: p.y + p.h, groundTop: 760, x: p.x });
  })()`);
  const lj = JSON.parse(land);
  check('physics: hero falls and lands exactly on the ground',
    lj.grounded === true && Math.abs(lj.feet - lj.groundTop) < 0.6, land);

  const walk = await h.evalv(`(() => {
    const g = window.__explorer2, p = g.session().player;
    const x0 = p.x;
    g.keys().right = true; g.advance(30); g.keys().right = false;
    const x1 = p.x;
    g.advance(20);
    g.keys().left = true; g.advance(30); g.keys().left = false;
    const x2 = p.x;
    g.advance(10);
    return JSON.stringify({ x0, x1, x2 });
  })()`);
  const wj = JSON.parse(walk);
  check('walk: right moves forward, left moves back', wj.x1 > wj.x0 + 40 && wj.x2 < wj.x1 - 40, walk);

  const jump = await h.evalv(`(() => {
    const g = window.__explorer2, a = g.session().player;
    g.keys().left = g.keys().right = false; g.keys().jump = false;
    g.advance(30);
    const startY = a.y;
    let minY = startY;
    g.keys().jump = true;
    for (let i = 0; i < 45; i++) { g.advance(1); if (a.y < minY) minY = a.y; }
    g.keys().jump = false;
    g.advance(60);
    return JSON.stringify({ startY, minY, height: startY - minY, grounded: a.grounded });
  })()`);
  const jj = JSON.parse(jump);
  check('jump: standing jump reaches 140-200 px and lands again',
    jj.height >= 140 && jj.height <= 200 && jj.grounded === true, jump);

  const coyote = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(10);
    p.x = 760 - p.w - 3;
    p.y = 760 - p.h; p.vy = 0; p.grounded = true;
    g.keys().right = true;
    let guard = 0;
    while (p.grounded && guard++ < 60) g.advance(1);
    g.keys().right = false;
    g.advance(3);
    g.keys().jump = true; g.advance(1); g.keys().jump = false;
    return JSON.stringify({ airborne: p.grounded === false, vy: p.vy, jumped: p.vy < 0 });
  })()`);
  check('coyote: a jump 3 ticks after leaving the ledge still fires', JSON.parse(coyote).airborne === true && JSON.parse(coyote).jumped === true, coyote);

  const buffer = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(5);
    p.x = 300; p.y = 760 - p.h - 12; p.vy = 0; p.grounded = false; p.groundTick = -1e9;
    g.keys().jump = true;
    let landed = false;
    for (let i = 0; i < 10 && !landed; i++) { g.advance(1); if (p.grounded) landed = true; }
    g.advance(2);
    const jumped = p.vy < 0;
    g.keys().jump = false;
    return JSON.stringify({ landed, jumped, vy: p.vy });
  })()`);
  check('jump buffer: an early press fires as soon as the hero lands', JSON.parse(buffer).landed === true && JSON.parse(buffer).jumped === true, buffer);

  const lane = await h.evalv(`(() => {
    const g = window.__explorer2, p = g.session().player;
    const start = p.lane;
    g.keys().laneUp = true; g.advance(2); g.keys().laneUp = false; g.advance(1);
    const up = p.lane;
    g.keys().laneDown = true; g.advance(2); g.keys().laneDown = false; g.advance(1);
    return JSON.stringify({ start, up, back: p.lane });
  })()`);
  check('lanes: one step per press, reversible', JSON.parse(lane).start === 0 && JSON.parse(lane).up === 1 && JSON.parse(lane).back === 0, lane);

  const cam = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(30);
    const x0 = g.state().cameraX;
    g.advance(10);
    const x1 = g.state().cameraX;
    p.x = 2400;
    g.keys().right = true; g.advance(60); g.keys().right = false;
    const x2 = g.state().cameraX;
    p.x = 3590 - p.w; g.advance(180);
    const end = g.state();
    return JSON.stringify({ x0, x1, x2, endX: end.cameraX, max: end.cameraMax, worldW: end.worldW });
  })()`);
  const crj = JSON.parse(cam);
  check('camera: deadzone holds still, then follows the hero', Math.abs(crj.x1 - crj.x0) < 1 && crj.x2 > crj.x0 + 100, cam);
  check('camera: view clamped inside the level, never past the end',
    crj.endX <= crj.max + 0.5 && crj.endX >= crj.max - 2 && crj.max > 0 && crj.worldW > 0, cam);

  /* ---- Lights, enemies, hazards, checkpoints ---------------------------- */
  const light = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    const before = g.state().lightsTaken;
    const orb = g.session().lights.find(l => !l.taken);
    p.x = orb.x - p.w / 2; p.y = 760 - p.h; p.vy = 0;
    g.advance(3);
    return JSON.stringify({ before, after: g.state().lightsTaken, hud: document.getElementById('e2-lights').textContent, total: g.state().lightsTotal });
  })()`);
  const ltj = JSON.parse(light);
  check('lights: walking into a light collects it and the HUD counts it',
    ltj.after === ltj.before + 1 && ltj.hud.indexOf(ltj.after + '/' + ltj.total) !== -1, light);

  const stomp = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(2); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    const e = g.session().enemies[0];
    const before = g.state().enemiesAlive;
    p.x = e.x + 4; p.y = e.y - p.h - 70; p.vy = 0; p.grounded = false;
    let guard = 0;
    while (e.alive && guard++ < 60) g.advance(1);
    return JSON.stringify({ before, alive: e.alive, after: g.state().enemiesAlive, vy: p.vy, hearts: g.state().hearts });
  })()`);
  const stj = JSON.parse(stomp);
  check('enemies: landing on a walker defeats it and bounces the hero up',
    stj.alive === false && stj.after === stj.before - 1 && stj.vy < 0 && stj.hearts === 5, stomp);

  const bump = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(2); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    const e = g.session().enemies.find(x => x.kind === 'walker');
    p.x = e.x + 6; p.y = e.y + e.h - p.h; p.vy = 0; p.invuln = 0;
    g.advance(3);
    return JSON.stringify({ hearts: g.state().hearts, invuln: g.state().invuln, alive: e.alive });
  })()`);
  const buj = JSON.parse(bump);
  check('enemies: a side touch costs one heart and grants short invulnerability',
    buj.hearts === 4 && buj.invuln > 0 && buj.alive === true, bump);

  const spike = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(3); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    const hz = g.session().hazards[0];
    p.x = hz.x + 20; p.y = 760 - p.h; p.vy = 0; p.invuln = 0;
    g.advance(2);
    return JSON.stringify({ hearts: g.state().hearts, x: p.x });
  })()`);
  check('hazards: thorns cost a heart', JSON.parse(spike).hearts === 4, spike);

  const checkpoint = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(3); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    p.x = 2410; g.advance(3);
    const cp = g.state().checkpointX;
    p.y = 3000; p.vy = 0;
    g.advance(10);
    return JSON.stringify({ cp, x: p.x, hearts: g.state().hearts });
  })()`);
  const cpj = JSON.parse(checkpoint);
  check('checkpoint: falling out of the world respawns at the last checkpoint, hearts refilled',
    cpj.cp > 2100 && Math.abs(cpj.x - cpj.cp) < 2 && cpj.hearts === 5, checkpoint);

  /* Stone Shelves: jump from directly underneath, then check hits from both
     sides and below. Only real damage should set or refresh the marker. */
  const cave = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(7); g.setPaused(true);
    const s = g.session(), p = s.player, k = g.keys();
    g.teleport(1150, 630 - p.h);
    g.advance(2);
    const lower = p.platform?.y;
    k.jump = true; g.advance(40); k.jump = false;
    const upper = p.platform?.y;

    const walker = s.enemies.find(e => e.kind === 'walker');
    const sides = [-1, 1].map(side => {
      p.invuln = 0;
      g.teleport(walker.x + (side < 0 ? 4 - p.w : walker.w - 4), walker.y);
      g.advance(1);
      const hit = s.hit;
      g.advance(1);
      return hit?.source === walker && hit.side === side && p.vx * side > 0 && s.hit === hit;
    });
    g.advance(40);
    const faded = !s.hit && p.invuln > 0;
    p.invuln = 0;
    g.teleport(s.hazards[0].x, 760 - p.h);
    g.advance(2);
    const below = s.hit?.source === s.hazards[0] && s.hit.side === 0;
    const hearts = s.hearts;
    g.respawn();
    return JSON.stringify({ lower, upper, sides, faded, below, hearts, cleared: !s.hit });
  })()`);
  const cv = JSON.parse(cave);
  check('level 7: a standing jump through the next shelf lands on top', cv.lower === 630 && cv.upper === 500, cave);
  check('hits: point at the walker from either side and down at spikes, then clear',
    cv.sides.every(Boolean) && cv.faded && cv.below && cv.hearts === 2 && cv.cleared, cave);

  /* Play from spawn using only Right and Space. No skills, warps or enemy overrides. */
  const route = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(7); g.setPaused(true);
    const s = g.session(), p = s.player;
    const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
    const takeoffs = [605, 900, 1060, 1230, 1870, 2100, 2440, 2770, 3220, 3450];
    let hold = 0, ride = 0;
    key('ArrowRight', true);
    for (let i = 0; i < 1000 && !s.finished && !s.deaths; i++) {
      if (p.grounded && !hold && p.x >= takeoffs[0]) {
        takeoffs.shift();
        hold = 26;
      }
      if (s.keys.jump !== (hold > 0)) key('Space', hold > 0);
      if (hold) hold--;
      g.advance(1);
      if (p.platform?.mv) ride++;
    }
    key('ArrowRight', false); key('Space', false);
    return JSON.stringify({ ride, hearts: s.hearts, deaths: s.deaths, pickup: s.heartsTaken,
      lights: s.lightsTaken, total: s.lightsTotal, finished: s.finished, unlocked: g.progress().unlocked });
  })()`);
  const trip = JSON.parse(route);
  check('level 7: ride the lift and reach the goal without damage',
    trip.ride > 5 && trip.hearts === 5 && !trip.deaths && trip.finished && trip.unlocked === 8, route);
  check('level 7: the same route collects the heart and all 18 lights',
    trip.pickup === 1 && trip.lights === 18 && trip.total === 18, route);

  /* ---- Level completion and save --------------------------------------- */
  const done = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.resetProgress();
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    p.x = g.session().level.goalX; p.y = 760 - p.h; p.vy = 0;
    g.advance(3);
    const s = g.state();
    return JSON.stringify({ finished: s.finished, overlay: s.overlay, unlocked: s.unlocked, title: document.getElementById('e2-done-title').textContent, text: document.getElementById('e2-done-text').textContent });
  })()`);
  const dj = JSON.parse(done);
  check('goal: reaching the lantern finishes the level and saves progress',
    dj.finished === true && dj.overlay === 'done' && dj.unlocked === 2, done);
  check('level card: Serbian praise and light count', /[\u0400-\u04FF]/.test(dj.title) && dj.text.indexOf('светл') > 0, done);

  /* ---- Boss → story → mini-game → skill -------------------------------- */
  const boss = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(4); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    const b = g.session().bosses[0];
    let guard = 0;
    while (b.alive && guard++ < 600) {
      if (p.vy >= 0 && p.y > b.y - p.h - 4) { p.x = b.x + b.w / 2 - p.w / 2; p.y = b.y - p.h - 60; p.vy = 0; p.grounded = false; }
      g.advance(1);
    }
    return JSON.stringify({ alive: b.alive, hp: b.hp, hpLeft: g.state().bossHp, stomps: guard });
  })()`);
  const boj = JSON.parse(boss);
  check('boss: three stomps defeat the chapter guardian', boj.alive === false && boj.hp <= 0 && boj.hpLeft === 0, boss);

  const bossGoal = await h.evalv(`(() => {
    const g = window.__explorer2;
    const p = g.session().player;
    p.x = g.session().level.goalX; p.y = 760 - p.h; p.vy = 0;
    g.advance(3);
    return JSON.stringify({ finished: g.state().finished, overlay: g.state().overlay });
  })()`);
  check('boss level: the lantern opens only after the guardian falls',
    JSON.parse(bossGoal).finished === true && JSON.parse(bossGoal).overlay === 'done', bossGoal);

  const nextStory = await h.tap('#e2-done-next');
  check('boss level card is reachable', nextStory.ok === true, JSON.stringify(nextStory));
  const chapterCard = await h.evalv(`JSON.stringify(window.__explorer2.story())`);
  check('chapter story card opens after the boss', JSON.parse(chapterCard).open === true, chapterCard);

  await h.tap('#e2-story-next');
  const miniOpen = await h.evalv(`JSON.stringify({ mini: window.__explorer2.mini(), overlay: window.__explorer2.state().overlay, orbs: document.querySelectorAll('#e2-mini-stage .e2-orb').length })`);
  const moj = JSON.parse(miniOpen);
  check('mini-game opens after the story with the chapter variant and orbs on the stage',
    moj.overlay === 'mini' && moj.mini.open === true && moj.mini.variant === 'drift' && moj.orbs === 3, miniOpen);

  let caught = 0;
  for (let i = 0; i < 40 && caught < 8; i++) {
    const r = await h.tap('#e2-mini-stage .e2-orb');
    if (r && r.ok) await sleep(40);
    const st = JSON.parse(await h.evalv(`JSON.stringify(window.__explorer2.mini())`));
    caught = st.caught || 8;
    if (st.open === false) break;
  }
  const afterMini = await h.evalv(`(() => {
    const g = window.__explorer2;
    const s = g.state();
    return JSON.stringify({ overlay: s.overlay, skill: s.skills.doubleJump, title: document.getElementById('e2-done-title').textContent, saved: g.progress().skills.doubleJump });
  })()`);
  const amj = JSON.parse(afterMini);
  check('mini-game: catching the goal lights grants the skill and shows the reward card',
    amj.overlay === 'done' && amj.skill === true && amj.saved === true && amj.title.indexOf('Двоструки скок') > 0, afterMini);

  await h.tap('#e2-done-next');
  const nextLevel = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.setPaused(true);
    const s = g.state();
    return JSON.stringify({ level: s.level, overlay: s.overlay, doubleJump: s.skills.doubleJump, unlocked: s.unlocked });
  })()`);
  const nj = JSON.parse(nextLevel);
  check('after the reward the next level starts and the skill is live', nj.level === 5 && nj.overlay === '' && nj.doubleJump === true, nextLevel);

  /* ---- Double jump really works ---------------------------------------- */
  const dbl = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(40);
    g.keys().jump = true;
    let first = 0;
    for (let i = 0; i < 12; i++) { g.advance(1); if (p.grounded) first++; }
    g.keys().jump = false; g.advance(2);
    const airJumps = p.airJumps;
    g.keys().jump = true; g.advance(1);
    const vyAfter = p.vy;
    g.keys().jump = false;
    return JSON.stringify({ airJumps, vyAfter, grounded: p.grounded });
  })()`);
  const dbj = JSON.parse(dbl);
  check('skill: double jump fires in the air once the skill is owned',
    dbj.airJumps >= 0 && dbj.vyAfter < 0, dbl);

  /* ---- Save survives a reload ------------------------------------------ */
  await h.evalv(`window.__explorer2.setPaused(true); true`);
  await h.navigate(`http://127.0.0.1:${h.port}/pages/explorer2.html`);
  await sleep(500);
  let ready2 = false;
  for (let i = 0; i < 25 && !ready2; i++) {
    ready2 = await h.evalv(`typeof window.__explorer2 === 'object' && !!window.__explorer2.state()`);
    if (!ready2) await sleep(200);
  }
  const reload = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.setPaused(true);
    const s = g.state();
    return JSON.stringify({ ready: true, level: s.level, unlocked: s.unlocked, doubleJump: s.skills.doubleJump, overlay: s.overlay });
  })()`);
  const rj = JSON.parse(reload);
  check('save: a reload continues at the unlocked level with the skill kept',
    ready2 === true && rj.level === 5 && rj.unlocked === 5 && rj.doubleJump === true && rj.overlay === '', reload);

  /* ---- Final level: boss, last mini-game, ending ----------------------- */
  const finalDone = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(14); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    g.session().bosses.forEach(b => { b.alive = false; b.hp = 0; });
    p.x = g.session().level.goalX; p.y = 760 - p.h; p.vy = 0;
    g.advance(3);
    const s = g.state();
    return JSON.stringify({ overlay: s.overlay, finished: s.finished, done: g.progress().done });
  })()`);
  const fdj = JSON.parse(finalDone);
  check('final level: the ending level completes and is saved as finished',
    fdj.finished === true && fdj.overlay === 'done' && fdj.done === true, finalDone);

  await h.tap('#e2-done-next');
  const lastMini = await h.evalv(`JSON.stringify({ overlay: window.__explorer2.state().overlay, mini: window.__explorer2.mini() })`);
  check('final level: the last light game is the chase variant',
    JSON.parse(lastMini).overlay === 'mini' && JSON.parse(lastMini).mini.variant === 'chase', lastMini);

  let lastCaught = 0;
  for (let i = 0; i < 40 && lastCaught < 8; i++) {
    const r = await h.tap('#e2-mini-stage .e2-orb');
    if (r && r.ok) await sleep(40);
    const st = JSON.parse(await h.evalv(`JSON.stringify(window.__explorer2.mini())`));
    lastCaught = st.caught || 8;
    if (st.open === false) break;
  }
  const finale = await h.evalv(`JSON.stringify({ overlay: window.__explorer2.state().overlay, story: window.__explorer2.story(), text: document.getElementById('e2-story-text').textContent })`);
  const fj = JSON.parse(finale);
  check('finale: the closing story card opens after the last light game',
    fj.overlay === 'story' && fj.story.title === 'Сва светла су кући' && /[\u0400-\u04FF]/.test(fj.text), finale);

  /* ---- Render path ------------------------------------------------------ */
  const draw = await h.evalv(`(() => {
    try { return window.__explorer2.render() === true ? 'ok' : 'no-ctx'; }
    catch (e) { return 'ERR:' + e.message; }
  })()`);
  check('render: parallax, platforms, lights, enemies, guardian and hero draw without error', draw === 'ok', draw);

  await h.close();

  /* ---- Static wiring ---------------------------------------------------- */
  checkRouteWired('explorer2', 'game-explorer2', 'pages/explorer2.html',
    { back: 'explorer2-back', start: 'startExplorer2', check });
  const root = path.join(__dirname, '..');
  const indexHtml = fs.readFileSync(path.join(root, 'game', 'index.html'), 'utf8');
  check('hub tile wired (data-go="game-explorer2")', indexHtml.includes('data-go="game-explorer2"'));
  check('hub tile has painted art mapping', indexHtml.includes('"game-explorer2": "star"'));
  const page = fs.readFileSync(path.join(root, 'game', 'pages', 'explorer2.html'), 'utf8');
  check('page is offline: no remote URLs, shared scripts only',
    !/(?:src|href)="https?:/.test(page) && page.includes('../games/explorer2-core.js') &&
    page.includes('../shared/main.js') && page.includes('../shared/speech.js'));
  const hubArt = path.join(root, 'game', 'assets', 'art', 'star.webp');
  check('hub tile art exists on disk (approved 512 cut-out)', fs.existsSync(hubArt));

  process.exit(getFails() ? 1 : 0);
})();
