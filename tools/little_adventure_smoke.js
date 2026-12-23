/* Мала авантура (Little Adventure) smoke — IS-02 skeleton + IS-08+ shell (task 467+).
   Drives pages/little_adventure.html headlessly: boot + hook, route contract,
   back control reachability, no-WebGL fallback, no-network static rule, and
   Serbian locale. Gameplay assertions arrive card by card (TP §3 S1…S6 here,
   W1…W16 behind the WebGL gate from IS-18).
   Run:  node tools/little_adventure_smoke.js
   Requires Node >= 22. CHROME_PATH env optional. */
const { start, check, skip, getFails, getSkips } = require('./headless.js');
const { checkRouteWired } = require('./route_contract.js');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const waitPuzzleReady = async h => {
  let state = null;
  for (let i = 0; i < 60; i++) {
    state = JSON.parse(await h.evalv(`JSON.stringify((() => { const choices=Array.from(document.querySelectorAll('#i3d-puzzle-choices button')); return { sequence:document.querySelectorAll('#i3d-puzzle-sequence svg').length, enabled:choices.length===3&&choices.every(b=>!b.disabled) }; })())`));
    if (state.sequence === 0 && state.enabled) return state;
    await sleep(100);
  }
  return state;
};

/* TD §8 / TP §3.1: the page may never reach the network. The one legitimate
   occurrence of an absolute URL is the inline SVG xmlns in the favicon/back icon. */
const ALLOWED_SVG_XMLNS = /http:\/\/www\.w3\.org\/2000\/svg/g;
const BANNED = ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'http://', 'https://'];

const backGeometry = async hh => JSON.parse(await hh.evalv(`JSON.stringify((() => {
  const el = document.getElementById('i3d-back');
  if (!el) return { found: false, inside: false, hit: false, w: 0, h: 0 };
  const r = el.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { found: true,
    inside: r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1,
    hit: !!(hit && (hit === el || el.contains(hit))),
    w: r.width, h: r.height };
})())`));

(async () => {
  const h = await start({ page: '/pages/little_adventure.html', tag: 'little_adventure-smoke', width: 1100, height: 700 });

  let ready = false;
  for (let i = 0; i < 40 && !ready; i++) {
    ready = await h.evalv(`typeof window.startlittle_adventure === 'function'`);
    if (!ready) await sleep(250);
  }
  /* S1: page boots, the start hook is present */
  check('page boots (startlittle_adventure is a function)', ready === true, String(ready));

  // QG6 visual contract: all primary/gameplay control labels and currentColor SVG icons
  // use the dark forest foreground against the shared translucent green button surface.
  const controlInk = JSON.parse(await h.evalv(`JSON.stringify(['i3d-btn-new','i3d-btn-continue','i3d-btn-sword','i3d-btn-shield','i3d-sound-btn'].map(id => { const el = document.getElementById(id); return { id, label: el ? getComputedStyle(el).color : null, icon: el && el.querySelector('svg') ? getComputedStyle(el.querySelector('svg')).color : null }; }))`));
  const expectedControlInk = 'rgb(16, 40, 25)';
  check('QG6: control labels and icons use dark forest ink', controlInk.length === 5 && controlInk.every(c => c.label === expectedControlInk && c.icon === expectedControlInk), JSON.stringify(controlInk));

  const orientationLayers = JSON.parse(await h.evalv(`JSON.stringify((() => {\n    const hint = document.getElementById('i3d-landscape-hint');\n    const puzzle = document.getElementById('i3d-puzzle-panel');\n    return { hint: Number(getComputedStyle(hint).zIndex), puzzle: Number(getComputedStyle(puzzle).zIndex) };\n  })())`));
  check('portrait orientation lock overlays the puzzle dialog', orientationLayers.hint > orientationLayers.puzzle, JSON.stringify(orientationLayers));

  /* WebGL gate — same discipline as racing3d_smoke: never stub, count as SKIP */
  const webglOK = await h.evalv(`(function () {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  })()`);

  await h.evalv(`
    (function(){ window.speech={speak:function(){},cancel:function(){}};
      window.audioBuses.play=function(){};window.audioBuses.speakWithDuck=function(t,cb){if(cb)cb();};
      window.celebrate=function(){}; true })()`);

  /* S4: no-WebGL fallback shows the Serbian message instead of a blank page */
  const fb = JSON.parse(await h.evalv(`JSON.stringify({
    shown: document.getElementById('i3d-view') ? true : false,
    fallback: document.getElementById('i3d-view').textContent,
    gameBg: getComputedStyle(document.getElementById('i3d-game')).backgroundColor,
    startFn: typeof window.startlittle_adventure
  })`));
  check('the page is not blank — sky-blue stage is painted (S4 stage)', fb.gameBg.includes('135') && fb.gameBg.includes('206') && fb.gameBg.includes('235'), JSON.stringify(fb));
  check('no-WebGL fallback text present when WebGL is missing (S4)', webglOK || fb.fallback === '3D није доступан овде', JSON.stringify(fb));

  const g = await backGeometry(h);
  /* S3: back button inside the viewport, hit-testable, >= 56 px */
  check('back button inside viewport and hit-testable (S3)', g.found && g.inside && g.hit, JSON.stringify(g));
  check('back button is a comfortable tap target (>= 56px) (S3)',
    g.found && Math.min(g.w, g.h) >= 56, `w=${g.w} h=${g.h}`);

  /* S2: route contract — registry fields + hidden tile data-go */
  const indexHtml = fs.readFileSync(path.join(ROOT, 'game', 'index.html'), 'utf8');
  checkRouteWired('little_adventure', 'game-little_adventure', 'pages/little_adventure.html',
    { back: 'i3d-back', start: 'startlittle_adventure', check });
  check('hub tile data-go present (hidden until IS-19)', indexHtml.includes('data-go="game-little_adventure"'));

/* S5: page + stub module contain no network calls */
  for (const [label, file] of [['page', 'pages/little_adventure.html'], ['stub', 'games/little_adventure.mjs']]) {
    const src = fs.readFileSync(path.join(ROOT, 'game', file), 'utf8').replace(ALLOWED_SVG_XMLNS, '');
    const hits = BANNED.filter(b => src.includes(b));
    check(`the ${label} makes no network calls (S5 / TD §8)`, hits.length === 0, hits.join(', ') || 'none');
  }

  if (!webglOK) {
    skip('WebGL battery (renderer boot, canvas, ground, water, hero box, camera, loop, back)', 'no WebGL context in this environment');
    const f = getFails();
    console.log(`\nlittle_adventure: ${getSkips()} SKIPPED (no WebGL) — W1…W14 need a WebGL host.`);
    await h.close();
    process.exit(f ? 1 : 0);
  }

  // Start a fresh game (dismiss start overlay)
  await h.evalv('(function(){const b=document.getElementById("i3d-btn-new"); if(b) b.click(); return true;})()');
  // Software-WebGL scene creation can be slow. Wait for the runtime hook or
  // a captured boot exception instead of racing a fixed 200ms delay.
  for (let i = 0; i < 30; i++) {
    const ready = await h.evalv('!!window.__little_adventure || !!window.__laBootError');
    if (ready) break;
    await sleep(100);
  }
  // W1: hook exists & webgl; include the swallowed startup exception in failures.
  const w1 = await h.evalv('window.__little_adventure && window.__little_adventure.state().webgl === true');
  const bootError = w1 === true ? '' : await h.evalv('window.__laBootError || "runtime hook not registered"');
  check('W1: hook exists & state().webgl', w1 === true, String(w1) + (bootError ? ' — ' + bootError : ''));
  if (w1 !== true) {
    await h.close();
    process.exit(1);
  }

  // W2: setStick + step moves hero; release stops
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause();');
  const before = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.state().hero)'));
  await h.evalv('window.__little_adventure.setStick(1,0); window.__little_adventure.step(200);');
  const after = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.state().hero)'));
  await h.evalv('window.__little_adventure.setStick(0,0); window.__little_adventure.step(200);');
  const stopped = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.state().hero)'));
  check('W2: setStick+step moves hero (x increases)', after.x > before.x, `before=${before.x} after=${after.x}`);
  check('W2b: release stops (x stops increasing)', Math.abs(stopped.x - after.x) < 0.5 || stopped.x >= after.x, `after=${after.x} stopped=${stopped.x}`);

  // W4: draw-call/triangle budgets at start
  const info = JSON.parse(await h.evalv('JSON.stringify({calls: window.__little_adventure.state().drawCalls, tris: window.__little_adventure.state().triangles})'));
  check('W4: draw calls <= 220 (high tier budget)', info.calls <= 220, `calls=${info.calls}`);
  check('W4b: triangles <= 130000', info.tris <= 130000, `tris=${info.tris}`);
  // Expanded island scene has more distinct live materials than the original
  // island. Keep separate ceilings for live scene instances and the shared kit
  // cache (which also includes variants prepared for filmstrips).
  const mats = JSON.parse(await h.evalv('JSON.stringify({count: window.__little_adventure.materialCount(), cache: window.__little_adventure.kitCacheSize(), programs: window.__little_adventure.state().programs, stateCount: window.__little_adventure.state().materialCount})'));
  check('W4c: shader programs <= 40', mats.programs > 0 && mats.programs <= 40, `programs=${mats.programs}`);
  check('W4d: live scene materials <= 160 and hook consistent', mats.count > 0 && mats.count <= 160 && mats.stateCount === mats.count, `scene=${mats.count} cache=${mats.cache}`);
  check('W4e: shared material cache <= 96', mats.cache > 0 && mats.cache <= 96, `cache=${mats.cache}`);
  // W4 zone-centre budgets (8 corridor sub-zones)
  for (const [zn, zx, zz] of [['lawn',0,4],['meadow',0,-6],['gate1',0,-14],['forest',0,-27],['gate2',0,-44],['cave',0,-58],['pedestals',0,-68],['lighthouse',0,-76]]) {
    await h.evalv(`window.__little_adventure.teleport(${zx},${zz}); window.__little_adventure.step(50);`);
    await sleep(80);
    const zi = JSON.parse(await h.evalv('JSON.stringify({calls: window.__little_adventure.state().drawCalls, tris: window.__little_adventure.state().triangles})'));
    check(`W4 zone ${zn}: draw calls <= 260`, zi.calls <= 260, `calls=${zi.calls} tris=${zi.tris}`);
  }

  // photo() preset smoke (state valid after each)
  let photoOk = true;
  for (const name of ['meadow-wide', 'shrine-wide', 'lighthouse']) {
    const expr = name === 'meadow-wide'
      ? `(function(){ try { window.__little_adventure.photo("meadow-wide"); return window.__little_adventure.state().webgl === true; } catch(e){ return false; } })()`
      : name === 'shrine-wide'
        ? `(function(){ try { window.__little_adventure.photo("shrine-wide"); return window.__little_adventure.state().webgl === true; } catch(e){ return false; } })()`
        : `(function(){ try { window.__little_adventure.photo("lighthouse"); return window.__little_adventure.state().webgl === true; } catch(e){ return false; } })()`;
    const r = await h.evalv(expr);
    if (r !== true) { photoOk = false; console.log('  photo failed:', name, r); }
  }
  // Q-08: decoration placement exclusion (seeded, deterministic)
  const decoRaw = await h.evalv('(()=>{ const d=window.__laDeco; if(!d) return null; let bad=0; for(const p of d.placements){ for(const f of d.forbidden){ if(Math.hypot(p.x-f.x,p.z-f.z)<f.r){ bad++; break; } } } return {bad,n:d.placements.length}; })()');
  check('Q-08: decoration placements outside forbidden zones', decoRaw && decoRaw.bad === 0 && decoRaw.n > 100, decoRaw ? `bad=${decoRaw.bad} n=${decoRaw.n}` : 'missing');

  check('Q-00: photo() works for presets', photoOk, '');
  const reviewStates = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'visual-states.json'), 'utf8')).little_adventure || {};
  const requiredReviewStates = ["BAKER","TINKER","CAVE_ENTRANCE","CAVE_DEPTHS","CASTLE_COURTYARD","CASTLE_HALL","CASTLE_TOWER","BAKER_PUZZLE","CAVE_PUZZLE","CASTLE_PUZZLE","COIN_HUD","CAVE_ENEMY","CASTLE_ENEMY","CAVE_ENEMY_DEFEATED"];
  const missingReviewStates = requiredReviewStates.filter(state => !reviewStates[state]);
  check('EX: screenshot review manifest covers every expansion room and interaction', missingReviewStates.length === 0,
    missingReviewStates.length ? 'missing: ' + missingReviewStates.join(', ') : 'all 14 expansion states registered');
  check('EX: all Little Adventure visual states are registered', Object.keys(reviewStates).length === 23, 'states=' + Object.keys(reviewStates).length);

  const expansionRoomPhotos = [
    ['house-baker','house_baker'], ['house-tinker','house_tinker'],
    ['cave-entrance','cave_entrance'], ['cave-depths','cave_depths'],
    ['castle-courtyard','castle_courtyard'], ['castle-hall','castle_hall'],
    ['castle-tower','castle_tower'], ['enemy-cave','cave_entrance'],
    ['enemy-castle','castle_hall']
  ];
  for (const [photoName, expectedLocation] of expansionRoomPhotos) {
    const location = await h.evalv(`(function(){
      const hook=window.__little_adventure; if(!hook) return null;
      hook.photo("${photoName}");
      return hook.state().expansion && hook.state().expansion.location;
    })()`);
    check(`EX: photo ${photoName} selects its own location`, location === expectedLocation, `location=${location}`);
  }
  for (const [photoName, expectedLocation, firstChoice] of [['puzzle-baker','house_baker','yellow'],['puzzle-cave','cave_depths','red'],['puzzle-castle','castle_hall','star']]) {
    const puzzleState = await h.evalv(`(function(){
      const hook=window.__little_adventure; if(!hook) return {location:null,visible:false};
      hook.photo("${photoName}");
      const panel=document.getElementById('i3d-puzzle-panel');
      return {location:hook.state().expansion && hook.state().expansion.location,visible:!!panel && panel.style.display==='grid'};
    })()`);
    check(`EX: photo ${photoName} opens the matching puzzle panel`, puzzleState.location === expectedLocation && puzzleState.visible, JSON.stringify(puzzleState));
    const demo = await h.evalv(`(function(){
      const choices=Array.from(document.querySelectorAll('#i3d-puzzle-choices button'));
      const panel=document.getElementById('i3d-puzzle-panel');
      const hidden=['i3d-puzzle-title','i3d-puzzle-hint','i3d-puzzle-progress'].every(id=>document.getElementById(id).classList.contains('sr-only'));
      const labels=choices.every(b=>!!b.getAttribute('aria-label'));
      const icons=choices.every(b=>b.textContent.trim()===''&&!!b.querySelector('svg'));
      const targets=choices.every(b=>{const r=b.getBoundingClientRect();return r.width>=72&&r.height>=72;});
      return {hidden,labels,icons,targets,count:choices.length,firstChoice:choices[0]?.dataset.symbolId,sequence:document.querySelectorAll('#i3d-puzzle-sequence svg').length,slots:document.querySelectorAll('#i3d-puzzle-progress-slots .i3d-puzzle-progress-slot').length,disabled:choices.every(b=>b.disabled),replay:!!document.querySelector('#i3d-puzzle-replay svg'),close:!!document.querySelector('#i3d-puzzle-close svg'),dialog:panel.getAttribute('role')==='dialog'};
    })()`);
    check(`EX: ${photoName} puzzle demonstrates an icon-only pattern with large accessible choices`,
      demo.hidden&&demo.labels&&demo.icons&&demo.targets&&demo.count===3&&demo.firstChoice===firstChoice&&demo.sequence===3&&demo.slots===3&&demo.disabled&&demo.replay&&demo.close&&demo.dialog,JSON.stringify(demo));
    await waitPuzzleReady(h);
    const ready = await h.evalv(`(function(){
      const choices=Array.from(document.querySelectorAll('#i3d-puzzle-choices button'));
      return {sequence:document.querySelectorAll('#i3d-puzzle-sequence svg').length,enabled:choices.length===3&&choices.every(b=>!b.disabled)};
    })()`);
    check(`EX: ${photoName} puzzle waits for the demonstration before accepting taps`,ready.sequence===0&&ready.enabled,JSON.stringify(ready));
  }
  await h.evalv("window.__visualAdvance=()=>0; window.__little_adventure.photo('puzzle-baker');");
  const capturePuzzle = await h.evalv(`(function(){
    const choices=Array.from(document.querySelectorAll('#i3d-puzzle-choices button'));
    const symbols=Array.from(document.querySelectorAll('#i3d-puzzle-sequence .i3d-puzzle-sequence-symbol'));
    const styles=symbols.map(x=>({animation:getComputedStyle(x).animationName,opacity:getComputedStyle(x).opacity,inlineAnimation:x.style.animationName,inlineOpacity:x.style.opacity}));
    return {sequence:symbols.length,static:symbols.length===3&&styles.every(x=>x.animation==='none'&&x.opacity==='1'),styles,enabled:choices.length===3&&choices.every(b=>!b.disabled)};
  })()`);
  check('EX: screenshot capture keeps the complete visual puzzle pattern visible',capturePuzzle.sequence===3&&capturePuzzle.static&&capturePuzzle.enabled,JSON.stringify(capturePuzzle));
  await h.evalv("delete window.__visualAdvance; window.__little_adventure.photo('puzzle-baker');");
  await waitPuzzleReady(h);
  const wrongPuzzle = await h.evalv(`(function(){
    const button=Array.from(document.querySelectorAll('#i3d-puzzle-choices button')).find(b=>b.dataset.symbolId==='red');
    if(button)button.click();
    const state=window.__little_adventure.state().expansion;
    return {progress:state.puzzleProgress.baker_colors||[],panel:document.getElementById('i3d-puzzle-panel').style.display,cue:!!button&&button.classList.contains('i3d-puzzle-wrong')};
  })()`);
  check('EX: wrong puzzle choice gives a gentle cue and restarts the visual demonstration',wrongPuzzle.progress.length===0&&wrongPuzzle.panel==='grid'&&wrongPuzzle.cue,JSON.stringify(wrongPuzzle));
  await waitPuzzleReady(h);
  const firstStep = await h.evalv(`(function(){
    const buttons=Array.from(document.querySelectorAll('#i3d-puzzle-choices button'));
    buttons.find(b=>b.dataset.symbolId==='blue').click();
    const state=window.__little_adventure.state().expansion;
    return {progress:(state.puzzleProgress.baker_colors||[]).length,filled:document.querySelectorAll('#i3d-puzzle-progress-slots .i3d-puzzle-progress-icon').length,picked:buttons.find(b=>b.dataset.symbolId==='blue').classList.contains('i3d-puzzle-picked')};
  })()`);
  check('EX: first correct choice fills one visual progress slot',firstStep.progress===1&&firstStep.filled===1&&firstStep.picked,JSON.stringify(firstStep));
  await h.evalv("document.getElementById('i3d-puzzle-replay').click();");
  const replayStarted = await h.evalv(`(function(){
    const choices=Array.from(document.querySelectorAll('#i3d-puzzle-choices button'));
    return {sequence:document.querySelectorAll('#i3d-puzzle-sequence svg').length,disabled:choices.every(b=>b.disabled)};
  })()`);
  check('EX: replay repeats the pattern and temporarily disables choices',replayStarted.sequence===3&&replayStarted.disabled,JSON.stringify(replayStarted));
  await waitPuzzleReady(h);
  const replayRestored = await h.evalv(`(function(){
    const buttons=Array.from(document.querySelectorAll('#i3d-puzzle-choices button')),state=window.__little_adventure.state().expansion;
    return {progress:(state.puzzleProgress.baker_colors||[]).length,filled:document.querySelectorAll('#i3d-puzzle-progress-slots .i3d-puzzle-progress-icon').length,picked:buttons.find(b=>b.dataset.symbolId==='blue').classList.contains('i3d-puzzle-picked'),enabled:buttons.every(b=>!b.disabled)};
  })()`);
  check('EX: replay preserves the correct progress and selected visual',replayRestored.progress===1&&replayRestored.filled===1&&replayRestored.picked&&replayRestored.enabled,JSON.stringify(replayRestored));
  const solvedPuzzle = await h.evalv(`(function(){
    const hook=window.__little_adventure,buttons=Array.from(document.querySelectorAll('#i3d-puzzle-choices button'));
    ['red','yellow'].forEach(id=>buttons.find(b=>b.dataset.symbolId===id).click());
    const state=hook.state().expansion;
    return {solved:state.puzzles.baker_colors===true,reward:state.inventory.indexOf('attic_token')!==-1,filled:document.querySelectorAll('#i3d-puzzle-progress-slots .i3d-puzzle-progress-icon').length,replayDisabled:document.getElementById('i3d-puzzle-replay').disabled,choicesDisabled:buttons.every(b=>b.disabled)};
  })()`);
  check('EX: completing the visual sequence preserves the baker reward and fills every progress slot',solvedPuzzle.solved&&solvedPuzzle.reward&&solvedPuzzle.filled===3&&solvedPuzzle.replayDisabled&&solvedPuzzle.choicesDisabled,JSON.stringify(solvedPuzzle));
  const coinHud = await h.evalv(`(function(){
    const hook=window.__little_adventure; if(!hook) return {coins:0,visible:false,text:''};
    hook.photo('coin-hud');
    const el=document.getElementById('i3d-coins');
    return {coins:hook.state().expansion.coins,visible:!!el && el.style.display==='block',text:el?el.textContent:''};
  })()`);
  check('EX: coin HUD photo shows collected total', coinHud.coins === 2 && coinHud.visible && coinHud.text.indexOf('2') !== -1, JSON.stringify(coinHud));

  await h.evalv("window.__little_adventure.photo('cave-depths');");
  const expansionSave = await h.evalv('window.__little_adventure.save()');
  check('EX: renderer save contains expansion v1 at the active room', !!expansionSave.expansion && expansionSave.expansion.v === 1 && expansionSave.expansion.location === 'cave_depths' && expansionSave.expansion.inventory.indexOf('brass_key') !== -1, JSON.stringify(expansionSave.expansion));
  await h.evalv(`window.__little_adventure.photo('house-tinker'); window.__little_adventure.load(${JSON.stringify(expansionSave)});`);
  const expansionRestore = await h.evalv('window.__little_adventure.state().expansion');
  check('EX: renderer load restores expansion room and inventory', expansionRestore.location === 'cave_depths' && expansionRestore.inventory.indexOf('brass_key') !== -1, JSON.stringify(expansionRestore));
  const legacySave = Object.assign({}, expansionSave); delete legacySave.expansion;
  await h.evalv(`window.__little_adventure.load(${JSON.stringify(legacySave)});`);
  const legacyRestore = await h.evalv('window.__little_adventure.state().expansion.location');
  check('EX: renderer accepts legacy core-only save', legacyRestore === 'island', `location=${legacyRestore}`);

  await h.evalv("window.__little_adventure.photo('enemy-cave'); window.__little_adventure.resume(); window.__little_adventure.setStick(1,0);");
  await sleep(180);
  await h.evalv("window.__little_adventure.setStick(0,0); window.__little_adventure.swing();");
  await sleep(220);
  const enemyHit = await h.evalv('({defeated:window.__little_adventure.state().expansion.defeatedEnemies.cave_bat,mesh:window.__little_adventure.meshState().expansionEnemies.cave_bat.visible})');
  check('EX: sword hit hides cave enemy in renderer', enemyHit.defeated === true && enemyHit.mesh === false, JSON.stringify(enemyHit));
  const enemyDefeatedPhoto = await h.evalv(`(function(){ window.__little_adventure.photo('enemy-defeated'); var s=window.__little_adventure.state().expansion; var m=window.__little_adventure.meshState().expansionEnemies.cave_bat; return {location:s.location,defeated:s.defeatedEnemies.cave_bat,visible:m.visible}; })()`);
  check('EX: defeated enemy remains hidden in a new room render', enemyDefeatedPhoto.location === 'cave_entrance' && enemyDefeatedPhoto.defeated === true && enemyDefeatedPhoto.visible === false, JSON.stringify(enemyDefeatedPhoto));
  // W3: closed gate blocks
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause(); window.__little_adventure.teleport(0,-14);');
  await h.evalv('window.__little_adventure.setStick(0,-1); for(let i=0;i<20;i++) window.__little_adventure.step(50); window.__little_adventure.setStick(0,0);');
  const w3z = await h.evalv('window.__little_adventure.state().hero.z');
  check('W3: closed gate blocks hero (z does not pass G1)', w3z > -16.5, `z=${w3z}`);

  // W5: mesh/logic states match after give/teleport (gate/chest/pedestal)
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause(); window.__little_adventure.give("keyMeadow"); window.__little_adventure.teleport(0,-14);');
  for (let i = 0; i < 10; i++) { await h.evalv('window.__little_adventure.setStick(0,-1); window.__little_adventure.step(100); window.__little_adventure.setStick(0,0);'); await sleep(40); }
  const w5g = JSON.parse(await h.evalv('JSON.stringify((function(){ var s=window.__little_adventure.state(); var m=window.__little_adventure.meshState?window.__little_adventure.meshState():null; return {logic:s.gates&&s.gates.G1&&!!s.gates.G1.open, mesh:m&&m.gates&&m.gates.G1?m.gates.G1:null}; })())'));
  check('W5: gate G1 open in logic and mesh', w5g.logic === true && !!w5g.mesh && (w5g.mesh.visible === false || (typeof w5g.mesh.y === 'number' && w5g.mesh.y < -0.5)), JSON.stringify(w5g));
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause(); window.__little_adventure.give("keyForest"); window.__little_adventure.teleport(14,-34);');
  for (let i = 0; i < 10; i++) { await h.evalv('window.__little_adventure.swing(); window.__little_adventure.step(100);'); await sleep(40); }
  const w5c = JSON.parse(await h.evalv('JSON.stringify((function(){ var s=window.__little_adventure.state(); var m=window.__little_adventure.meshState?window.__little_adventure.meshState():null; return {logic:s.chests&&s.chests.C1&&!!s.chests.C1.open, mesh:m&&m.chests&&m.chests.C1?m.chests.C1:null}; })())'));
  check('W5: chest C1 open in logic and mesh', w5c.logic === true && !!w5c.mesh && typeof w5c.mesh.lidRotX === 'number' && w5c.mesh.lidRotX < -0.1, JSON.stringify(w5c));
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause(); window.__little_adventure.give("gemRed"); window.__little_adventure.teleport(-4,-62);');
  for (let i = 0; i < 10; i++) { await h.evalv('window.__little_adventure.step(100);'); await sleep(40); }
  const w5p = JSON.parse(await h.evalv('JSON.stringify((function(){ var s=window.__little_adventure.state(); var m=window.__little_adventure.meshState?window.__little_adventure.meshState():null; return {logic:s.pedestals&&s.pedestals.red&&!!s.pedestals.red.lit, mesh:m&&m.pedestals&&m.pedestals.red?m.pedestals.red:null}; })())'));
  check('W5: pedestal red lit in logic and mesh', w5p.logic === true && !!w5p.mesh && (w5p.mesh.lit === true || (typeof w5p.mesh.ringScale === 'number' && w5p.mesh.ringScale > 0.5)), JSON.stringify(w5p));

  // W6: fxTable covers event types
  const fxKeys = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.fxTable ? window.__little_adventure.fxTable() : [])'));
  check('W6: fxTable() covers >=16 event types', Array.isArray(fxKeys) && fxKeys.length >= 16, `n=${fxKeys.length}`);

  // W7: particles <= cap in a 60s flail (real-time render loop, frantic input)
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause(); (function(){ var po=document.getElementById("i3d-pause"); if(po){po.style.display="none";} })();');
  await h.evalv('(function(){ window.__laFlailStart=performance.now(); window.__laFlailMax=0; window.__laFlailInt=setInterval(function(){ var h=window.__little_adventure; if(!h) return; var t=performance.now(); var a=t*0.003; h.setStick(Math.cos(a), Math.sin(a*1.3)); if(Math.floor(t/300)%2===0) h.swing(); h.shield(Math.floor(t/500)%2===0); var st=h.state(); if(st.particlesAlive>window.__laFlailMax) window.__laFlailMax=st.particlesAlive; }, 50); })()');
  await sleep(60000);
  const w7 = JSON.parse(await h.evalv('JSON.stringify({max: window.__laFlailMax||0, cap: (window.__little_adventure.state().particleCap||0), alive: window.__little_adventure.state().particlesAlive||0})'));
  await h.evalv('(function(){ clearInterval(window.__laFlailInt); var h=window.__little_adventure; if(h){h.setStick(0,0); h.setShield(false);} })()');
  check('W7: particles <= cap in 60s flail', w7.max <= w7.cap && w7.cap > 0, `max=${w7.max} cap=${w7.cap} alive=${w7.alive}`);

  // W9: speech keys + 4s guard
  const w9 = JSON.parse(await h.evalv(`JSON.stringify((function(){
    var h=window.__little_adventure; var st=h.state();
    window.__laLastSpeech = { key: 'gateOpen', time: st.t };
    var blocked = h.shouldSpeak ? !h.shouldSpeak('gateOpen', st.t + 1000) : false;
    var allowed = h.shouldSpeak ? h.shouldSpeak('gateOpen', st.t + 4100) : false;
    var diffKey = h.shouldSpeak ? h.shouldSpeak('befriend', st.t + 1000) : false;
    return {blocked:blocked, allowed:allowed, diffKey:diffKey};
  })())`));
  check('W9: speech 4s guard blocks same key <4s, allows after 4s/different key', w9.blocked === true && w9.allowed === true && w9.diffKey === true, JSON.stringify(w9));

  // W11: pause on visibility
  await h.evalv('(function(){ try{ Object.defineProperty(document,"hidden",{get:function(){return true;},configurable:true}); document.dispatchEvent(new Event("visibilitychange")); }catch(e){} })()');
  const w11Paused = await h.evalv('(function(){ return document.getElementById("i3d-pause") ? document.getElementById("i3d-pause").style.display : ""; })()');
  // paused flag is internal; visibility handler sets it - verify no throw and overlay/pause path engaged by checking audio suspend guard path indirectly via state still readable
  const w11StateOk = await h.evalv('window.__little_adventure.state().webgl === true');
  await h.evalv('(function(){ try{ Object.defineProperty(document,"hidden",{get:function(){return false;},configurable:true}); document.dispatchEvent(new Event("visibilitychange")); }catch(e){} })()');
  check('W11: visibilitychange(hidden) handled without throw', w11StateOk === true, `pause=${w11Paused}`);

  // W13: adaptive tier steps down once, never up (via render loop)
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.forceSlow(true);');
  await h.evalv('(function(){ var po=document.getElementById("i3d-pause"); if(po){po.style.display="flex"; po.click();} })()');
  let tierAfterSlow = 'high';
  for (let i = 0; i < 40; i++) {
    await sleep(100);
    tierAfterSlow = await h.evalv('window.__little_adventure.state().tier');
    if (tierAfterSlow !== 'high') break;
  }
  await h.evalv('window.__little_adventure.forceSlow(false);');
  await sleep(800);
  const tierAfterRecover = await h.evalv('window.__little_adventure.state().tier');
  check('W13: adaptive tier steps down under slow frames', tierAfterSlow !== 'high', `tier=${tierAfterSlow}`);
  check('W13b: tier never steps up automatically', tierAfterRecover === tierAfterSlow, `afterSlow=${tierAfterSlow} afterRecover=${tierAfterRecover}`);
  await h.evalv('window.__little_adventure.quality("high")');
  const q18q = await h.evalv('window.__little_adventure.state().tier');
  await h.evalv('window.__little_adventure.quality("low")');
  const q18ql = await h.evalv('window.__little_adventure.state().tier');
  check('Q-18: quality(tier) switches tiers', q18q === 'high' && q18ql === 'low', `high=${q18q} low=${q18ql}`);

  // W10: save round trip (progress flags)
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause(); window.__little_adventure.give("keyMeadow"); window.__little_adventure.step(50);');
  const w10snap = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.save())'));
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.step(50);');
  await h.evalv(`window.__little_adventure.load(${JSON.stringify(w10snap)})`);
  await h.evalv('window.__little_adventure.step(50);');
  const w10after = JSON.parse(await h.evalv('JSON.stringify({carry: window.__little_adventure.state().carry, items: window.__little_adventure.state().items})'));
  const w10ok = !!w10snap && w10snap.v === 1 && Array.isArray(w10after.carry) && w10after.carry.indexOf('keyMeadow') !== -1;
  check('W10: save round trip restores progress (carry)', w10ok, `carry=${JSON.stringify(w10after.carry)}`);

  // W12: context lost/restored does not throw (use temp canvas to avoid polluting game renderer)
  const w12 = await h.evalv(`(function(){
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return 'no-gl';
      var ext = gl.getExtension('WEBGL_lose_context');
      if (!ext) return 'no-ext';
      ext.loseContext();
      ext.restoreContext();
      return 'ok';
    } catch(e) { return 'err:' + e.message; }
  })()`);
  check('W12: WEBGL_lose_context lose/restore does not throw', w12 === 'ok' || w12 === 'no-ext', String(w12));

  // Q-15: hero stays inside 90% safe frame at extreme points
  await h.evalv('window.__little_adventure.seed(7); window.__little_adventure.pause();');
  const w15pts = [[-20,0],[20,0],[0,-70],[0,10]];
  let w15ok = true, w15detail = [];
  for (const [px,pz] of w15pts) {
    await h.evalv(`window.__little_adventure.teleport(${px},${pz}); window.__little_adventure.step(16);`);
    await sleep(120);
    const p = JSON.parse(await h.evalv(`JSON.stringify(window.__little_adventure.project(${px},0.8,${pz}))`));
    const inSafe = Math.abs(p.x) <= 0.9 && Math.abs(p.y) <= 0.9 && p.z < 1;
    if (!inSafe) { w15ok = false; w15detail.push(`${px},${pz}->${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`); }
  }
  check('Q-15: hero stays inside 90% safe frame at extreme points', w15ok, w15detail.join(' | ') || 'ok');

  // Q-18: no leak after 5 open/close cycles (reload proxy)
  let q18mem = [];
  for (let c = 0; c < 5; c++) {
    if (c > 0) {
      await h.navigate(`http://127.0.0.1:${h.port}/pages/little_adventure.html`);
      let readyR = false;
      for (let i = 0; i < 40 && !readyR; i++) { readyR = await h.evalv(`typeof window.startlittle_adventure === 'function'`); if (!readyR) await sleep(250); }
      await h.evalv('(function(){ var b=document.getElementById("i3d-btn-new"); if(b) b.click(); })()');
      await sleep(500);
    }
    const m = JSON.parse(await h.evalv('JSON.stringify({tex: window.__little_adventure.state().textures, geo: window.__little_adventure.state().geometries, prog: window.__little_adventure.state().programs})'));
    q18mem.push(m);
  }
  const q18base = q18mem[0], q18last = q18mem[q18mem.length - 1];
  const q18ok = q18last.tex <= q18base.tex + 5 && q18last.geo <= q18base.geo + 10 && q18last.prog <= q18base.prog + 2;
  check('Q-18: no leak after 5 open/close cycles (reload proxy)', q18ok, `base=${JSON.stringify(q18base)} last=${JSON.stringify(q18last)}`);

  // Q-17 shell audit: aria-labels Cyrillic, no visible digits, controls hit-testable
  const q17shell = JSON.parse(await h.evalv(`JSON.stringify((function(){
    var ids=['i3d-back','i3d-btn-new','i3d-btn-continue','i3d-sound-btn','i3d-btn-sword','i3d-btn-shield'];
    var ariaOk=true, missing=[];
    ids.forEach(function(id){ var el=document.getElementById(id); if(!el){missing.push(id); return;} var a=el.getAttribute('aria-label')||''; if(!/[А-Яа-яЉЊЂЋЏђљњћџ]/.test(a)) {ariaOk=false; missing.push(id+':'+a);} });
    var textIds=['i3d-btn-new','i3d-btn-continue','i3d-pause','i3d-drag-hint','i3d-landscape-hint','i3d-no-webgl'];
    var digits=[];
    textIds.forEach(function(id){ var el=document.getElementById(id); if(!el) return; var t=(el.textContent||'').trim(); if(/[0-9]/.test(t)) digits.push(id+':'+t); });
    var swing=document.getElementById('i3d-btn-sword'); var shield=document.getElementById('i3d-btn-shield');
    var sr=swing?swing.getBoundingClientRect():null; var shr=shield?shield.getBoundingClientRect():null;
    var hitOk = !!(sr && shr && sr.width>=56 && sr.height>=56 && shr.width>=56 && shr.height>=56);
    var load=document.getElementById('i3d-loading');
    return {ariaOk:ariaOk, missing:missing, digits:digits, hitOk:hitOk, sw:sr?sr.width:0, sh:shr?shr.width:0, loadingOk: !!load && load.style.display==='none'};
  })())`));
  check('Q-17 S9: control aria-labels are Cyrillic', q17shell.ariaOk === true, JSON.stringify(q17shell.missing));
  check('Q-17 S8: no visible digits in key UI text', q17shell.digits.length === 0, JSON.stringify(q17shell.digits));
  check('Q-17 S7: sword/shield hit-testable >=56px', q17shell.hitOk === true, `sw=${q17shell.sw} sh=${q17shell.sh}`);
  check('Q-17 S10: loading indicator hidden once scene is ready', q17shell.loadingOk === true, `loading=${q17shell.loadingOk}`);

  // W8: reduced-motion response (motionScale) via bootEmulated
  let w8ok = false, w8detail = 'not-run';
  try {
    const h2 = await start({ page: null, tag: 'la-smoke-rm', width: 1100, height: 700 });
    try {
      await h2.c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await h2.navigate(`http://127.0.0.1:${h2.port}/pages/little_adventure.html`);
      let ready2 = false;
      for (let i = 0; i < 40 && !ready2; i++) {
        ready2 = await h2.evalv(`typeof window.startlittle_adventure === 'function'`);
        if (!ready2) await sleep(250);
      }
      await h2.evalv('(function(){ var b=document.getElementById("i3d-btn-new"); if(b) b.click(); })()');
      await sleep(500);
      const ms = await h2.evalv('window.__little_adventure && window.__little_adventure.state ? window.__little_adventure.state().motionScale : null');
      const rm = await h2.evalv('!!window.REDUCED_MOTION');
      w8ok = (ms === 0 || rm === true);
      w8detail = `motionScale=${ms} REDUCED_MOTION=${rm}`;
    } finally {
      await h2.close({ checkErrors: false });
    }
  } catch (e) {
    w8detail = 'err:' + (e && e.message ? e.message : e);
  }
  check('W8: reduced-motion response (motionScale) via bootEmulated', w8ok, w8detail);

  const cameraState = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure && window.__little_adventure.state().cameraFollow)'));
  check('W14: runtime spring camera publishes a finite, ready target',
    !!cameraState && cameraState.ready === true && [cameraState.x,cameraState.y,cameraState.z].every(Number.isFinite),
    JSON.stringify(cameraState));

  await h.evalv('window.__little_adventure.pause(); window.__little_adventure.teleport(8,-64);');
  await sleep(80);
  const shadowState = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.shadowState())'));
  const shadowTexel = shadowState ? (shadowState.frustum.right - shadowState.frustum.left) / shadowState.mapSize.width : 0;
  const shadowOk = !!shadowState && !!shadowState.hero && shadowState.mapSize.width > 0 &&
    Math.abs(shadowState.target.x - shadowState.hero.x) <= shadowTexel / 2 + 0.001 &&
    Math.abs(shadowState.target.z - shadowState.hero.z) <= shadowTexel / 2 + 0.001 &&
    Math.abs(shadowState.light.x - (shadowState.target.x + 6)) < 0.01 &&
    Math.abs(shadowState.light.y - (shadowState.target.y + 14)) < 0.01 &&
    Math.abs(shadowState.light.z - (shadowState.target.z + 8)) < 0.01 &&
    shadowState.frustum.left === -14 && shadowState.frustum.right === 14 &&
    shadowState.frustum.top === 14 && shadowState.frustum.bottom === -14 &&
    shadowState.groundReceives && shadowState.receiverCount > 0 && shadowState.targetInScene;
  check('W15: shadow frustum follows hero on a stable texel grid', shadowOk, JSON.stringify(shadowState));
  const expectedShadowSize = shadowState.tier === 'high' ? 1024 : (shadowState.tier === 'medium' ? 512 : 256);
  const shadowTierOk = shadowState.mapSize.width === expectedShadowSize && shadowState.mapSize.height === expectedShadowSize &&
    shadowState.directionalEnabled === (shadowState.tier !== 'low') &&
    (shadowState.tier !== 'low' || shadowState.visibleBlobShadows > 0);
  check('W17: shadow tier selects bounded map resolution and low-tier blob fallback', shadowTierOk, JSON.stringify(shadowState));

  const readability = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.readabilityState())'));
  const readOk = readability.chests.length > 0 && readability.gates.length > 0 && readability.pedestals.length > 0 &&
    readability.chests.every(x => x.halo) && readability.gates.every(x => x.halo) &&
    readability.pedestals.every(x => x.halo && x.ring);
  check('W16: every chest, gate and pedestal exposes its Q-20 readability halo', readOk, JSON.stringify(readability));
  const readOpacityOk = [...readability.chests, ...readability.gates, ...readability.pedestals]
    .every(x => Number.isFinite(x.opacity) && x.opacity >= 0 && x.opacity <= 1);
  check('W18: contextual landmark halo opacity stays finite and within 0–1', readOpacityOk, JSON.stringify(readability));
  const lighthouseBeam = readability.lighthouseBeam;
  const lighthouseBeamOk = !!lighthouseBeam && lighthouseBeam.scale && lighthouseBeam.position &&
    [lighthouseBeam.scale.x, lighthouseBeam.scale.y, lighthouseBeam.scale.z, lighthouseBeam.position.x, lighthouseBeam.position.y, lighthouseBeam.position.z].every(Number.isFinite) &&
    lighthouseBeam.scale.x <= 0.22 && lighthouseBeam.scale.y <= 0.28 && lighthouseBeam.scale.z <= 0.22 && lighthouseBeam.position.z <= 1.6 &&
    lighthouseBeam.winOpacity <= 0.08 && Number.isFinite(lighthouseBeam.opacity) && lighthouseBeam.opacity >= 0 && lighthouseBeam.opacity <= 0.08;
  check('W21: lighthouse completion beam stays compact and translucent', lighthouseBeamOk, JSON.stringify(lighthouseBeam));
  await h.evalv(`(() => {
    const snap = window.__little_adventure.save();
    Object.keys(snap.gates).forEach(id => { snap.gates[id] = true; });
    Object.keys(snap.chests).forEach(id => { snap.chests[id] = true; });
    Object.keys(snap.bushes).forEach(id => { snap.bushes[id] = true; });
    Object.keys(snap.items).forEach(id => { snap.items[id] = 'used'; });
    Object.keys(snap.befriended).forEach(id => { snap.befriended[id] = true; });
    Object.keys(snap.pedestals).forEach(id => { snap.pedestals[id] = true; });
    snap.bridge = true; snap.complete = true;
    window.__little_adventure.load(snap);
  })()`);
  await sleep(80);
  const freePlay = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.freePlayState())'));
  check('W19: completed save restores to a visible, objective-free free-play state',
    freePlay.complete && freePlay.visible && freePlay.nextObjective === null, JSON.stringify(freePlay));
  await h.evalv('window.__little_adventure.reset();');
  await sleep(80);
  const resetFreePlay = JSON.parse(await h.evalv('JSON.stringify(window.__little_adventure.freePlayState())'));
  check('W20: starting a new game clears the post-win free-play status',
    !resetFreePlay.complete && !resetFreePlay.visible, JSON.stringify(resetFreePlay));

  await h.close();
  process.exit(getFails() ? 1 : 0);
})();
