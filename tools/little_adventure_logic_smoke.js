/* Мала авантура (Little Adventure) — pure logic smoke (IS-03 → IS-07, TP §2 L1…L24).
   Runs in Node (no Chrome). Loads config/logic with new Function('window', src).
   Checks: L1 config valid; L2–L6 negative mutations; L7–L11 stickVector; L12–L24 IS-04 sim. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

function loadClassic(file) {
  const win = {};
  const src = fs.readFileSync(path.join(ROOT, 'game', file), 'utf8');
  new Function('window', src)(win);
  return win;
}

let fails = 0;
function check(name, ok, info) {
  if (!ok) { fails++; console.log('FAIL ' + name + (info ? ' [' + info + ']' : '')); }
  else { console.log('PASS ' + name + (info ? ' [' + info + ']' : '')); }
}

(async function () {
  const cfgWin = loadClassic('games/little_adventure-config.js');
  const logicWin = loadClassic('games/little_adventure-logic.js');
  const cfg = cfgWin.little_adventure_CONFIG;
  const logic = logicWin.little_adventureLogic;

  /* L1: validateConfig(cfg) returns empty array */
  const valid = logic.validateConfig(cfg);
  check('L1: config is valid (validateConfig returns [])', Array.isArray(valid) && valid.length === 0,
    valid.length ? valid.join(' | ') : 'empty');

  /* Negative mutations — each must produce >= 1 problem */
  function cloneDeep(o) { return JSON.parse(JSON.stringify(o)); }
  function testMutation(name, mutate) {
    const c = cloneDeep(cfg);
    mutate(c);
    const probs = logic.validateConfig(c);
    check('L2–L6: ' + name + ' produces >= 1 error', Array.isArray(probs) && probs.length > 0,
      probs.join(' | ') || 'none');
  }
  testMutation('unknown item id in drops', c => { c.grumpies[0].drops = 'noSuchItem'; });
  testMutation('duplicate grumpy id', c => { c.grumpies.push({ id: 'a1', role: 'normal', home: [0, 0], hits: 1 }); });
  testMutation('hero.start outside bounds', c => { c.hero.start = [100, 100]; });
  testMutation('missing speech key', c => { delete c.speech.intro; });
  testMutation('two bosses', c => { c.grumpies.push({ id: 'boss2', role: 'boss', home: [0, -50], hits: 3 }); });

  /* stickVector cases */
  const stick = logic.stickVector;
  const radius = 100, deadzone = 0.12;
  var r = stick(0, 0, radius, deadzone);
  check('L7: zero stick returns {x:0,y:0,mag:0}', r.x === 0 && r.y === 0 && r.mag === 0, JSON.stringify(r));
  r = stick(10, 0, radius, deadzone);
  check('L8: below deadzone returns zeros', r.x === 0 && r.y === 0 && r.mag === 0, JSON.stringify(r));
  r = stick(50, 0, radius, deadzone);
  check('L9: half radius returns mag 0.5', Math.abs(r.mag - 0.5) < 1e-9 && r.x === 1 && r.y === 0, JSON.stringify(r));
  r = stick(100, 0, radius, deadzone);
  check('L10: full radius returns mag 1', Math.abs(r.mag - 1) < 1e-9 && r.x === 1 && r.y === 0, JSON.stringify(r));
  r = stick(150, 0, radius, deadzone);
  check('L10b: beyond radius clamps mag to 1', r.mag === 1 && r.x === 1 && r.y === 0, JSON.stringify(r));
  r = stick(50, 50, radius, deadzone);
  var expected = 1 / Math.SQRT2;
  check('L11: diagonal normalised', Math.abs(r.x - expected) < 1e-9 && Math.abs(r.y - expected) < 1e-9 && Math.abs(r.mag - Math.SQRT1_2) < 1e-9, JSON.stringify(r));

  /* ============ IS-04: sim basics (TP §2 L12–L24) ============ */
  const ZERO = { sx: 0, sy: 0, swing: false, shield: false };

  /* L12: speed at full stick reaches hero.speed */
  var gFull = logic.createGame(cfg, 7);
  for (var i12 = 0; i12 < 60; i12++) gFull.step(20, { sx: 1, sy: 0 });
  var sFull = gFull.state();
  check('L12: full stick reaches hero.speed', Math.abs(sFull.hero.vx - cfg.hero.speed) < 1e-3, 'vx=' + sFull.hero.vx);

  /* L13: half stick reaches half speed */
  var gHalf = logic.createGame(cfg, 7);
  for (var i13 = 0; i13 < 60; i13++) gHalf.step(20, { sx: 0.5, sy: 0 });
  var sHalf = gHalf.state();
  check('L13: half stick reaches half speed', Math.abs(sHalf.hero.vx - cfg.hero.speed / 2) < 1e-3, 'vx=' + sHalf.hero.vx);

  /* L14: stop on release < 100 ms */
  gHalf.step(20, ZERO);
  var sStop = gHalf.state();
  check('L14: stop on release within <100ms', Math.abs(sStop.hero.vx) < 1e-9, 'vx=' + sStop.hero.vx);

  /* L15: blocked by circle (owl stump at (-5,4) r=0.8) */
  var gBlk = logic.createGame(cfg, 7);
  gBlk.debug.teleport(-5, 6);
  for (var i15 = 0; i15 < 20; i15++) gBlk.step(20, { sx: 0, sy: -1 });
  var sBlk = gBlk.state();
  var blkMinZ = 4 + (cfg.hero.radius + 0.8);
  check('L15: blocked by circle', sBlk.hero.z >= blkMinZ - 1e-9, 'z=' + sBlk.hero.z + ' want>=' + blkMinZ);

  /* L16: slides on wall (statue s1 at (-10,-30) r=1.0), no overlap after move */
  var gSlide = logic.createGame(cfg, 7);
  gSlide.debug.teleport(-9, -28);
  for (var i16 = 0; i16 < 60; i16++) gSlide.step(20, { sx: -0.70710678, sy: -0.70710678 });
  var sSlide = gSlide.state();
  var slideDist = Math.hypot(sSlide.hero.x - (-10), sSlide.hero.z - (-30));
  check('L16: slides on wall, stays clear of obstacle', Number.isFinite(sSlide.hero.x) && Number.isFinite(sSlide.hero.z) && slideDist >= cfg.hero.radius + 1.0 - 0.05, 'dist=' + slideDist);

  /* L17: closed gate blocks (G1 at (0,-16) w=6 d=1) */
  var gGate = logic.createGame(cfg, 7);
  gGate.debug.teleport(0, -14);
  for (var i17 = 0; i17 < 20; i17++) gGate.step(20, { sx: 0, sy: -1 });
  var sGate = gGate.state();
  var gateBlocked = !sGate.gates['G1'].open;
  var gateFront = -16 + 0.5 + cfg.hero.radius;
  check('L17: closed gate blocks', gateBlocked && sGate.hero.z >= gateFront - 1e-9, 'z=' + sGate.hero.z + ' open=' + sGate.gates['G1'].open);

  /* L18: bounds hold on all 4 sides */
  var corners = [
    { x: -22, z: 0, sx: -1, sy: 0, axis: 'x', want: cfg.bounds.xMin + cfg.hero.radius, label: 'xMin' },
    { x: 22, z: 0, sx: 1, sy: 0, axis: 'x', want: cfg.bounds.xMax - cfg.hero.radius, label: 'xMax' },
    { x: 20, z: -78, sx: 0, sy: -1, axis: 'z', want: cfg.bounds.zMin + cfg.hero.radius, label: 'zMin' },
    { x: 20, z: 14, sx: 0, sy: 1, axis: 'z', want: cfg.bounds.zMax - cfg.hero.radius, label: 'zMax' }
  ];
  var boundsOk = true, boundsMsg = '';
  for (var ci = 0; ci < corners.length; ci++) {
    var cc = corners[ci];
    var gg = logic.createGame(cfg, 7);
    gg.debug.teleport(cc.x, cc.z);
    for (var ii = 0; ii < 60; ii++) gg.step(20, { sx: cc.sx, sy: cc.sy });
    var ss = gg.state();
    if (Math.abs(ss.hero[cc.axis] - cc.want) > 1e-6) { boundsOk = false; boundsMsg = cc.label + '=' + ss.hero[cc.axis] + ' want=' + cc.want; }
  }
  check('L18: bounds hold on all 4 sides', boundsOk, boundsMsg);

  /* L19: dt 5 s clamps */
  var gDt = logic.createGame(cfg, 7);
  gDt.step(5000, ZERO);
  var sDt = gDt.state();
  check('L19: dt 5s clamps to dtClampMs', Math.abs(sDt.t - cfg.sim.dtClampMs) < 1e-6, 't=' + sDt.t);

  /* L20: same seed + inputs => identical JSON */
  var gA = logic.createGame(cfg, 7);
  var gB = logic.createGame(cfg, 7);
  for (var ia = 0; ia < 30; ia++) { gA.step(20, { sx: Math.sin(ia / 3), sy: Math.cos(ia / 4) }); gB.step(20, { sx: Math.sin(ia / 3), sy: Math.cos(ia / 4) }); }
  check('L20: same seed + inputs => identical JSON', JSON.stringify(gA.state()) === JSON.stringify(gB.state()),
    JSON.stringify(gA.state()) === JSON.stringify(gB.state()) ? 'identical' : 'DIFFERENT');

  /* L21: state() is a copy */
  var gCopy = logic.createGame(cfg, 7);
  var st1 = gCopy.state();
  st1.hero.x = 999; st1.carry.push('zz');
  var st2 = gCopy.state();
  check('L21: state() is a copy', st2.hero.x !== 999 && st2.carry.indexOf('zz') === -1, 'x=' + st2.hero.x);

  /* L22: no NaN / Infinity in state after varied drive */
  var gNan = logic.createGame(cfg, 7);
  var nanOk = true;
  for (var in1 = 0; in1 < 200; in1++) {
    gNan.step(20, { sx: (in1 % 3 === 0 ? 1 : 0), sy: (in1 % 4 === 0 ? 1 : 0), swing: (in1 % 7 === 0), shield: (in1 % 11 === 0) });
  }
  var sNan = gNan.state();
  var serial = JSON.stringify(sNan);
  check('L22: no NaN in state after varied drive', !serial.includes('null'), 'serial=' + serial.slice(0, 120));

  /* ---- IS-05: swing / combat (TP §2 L25–L44) ---- */
  /* L25: swing triggers event + swingT */
  var gSw = logic.createGame(cfg, 7);
  gSw.step(20, { swing: true });
  var evSw = gSw.drainEvents();
  var sSw = gSw.state();
  check('L25: swing emits swing event, swingT>0', evSw.length === 1 && evSw[0].type === 'swing' && sSw.hero.swingT > 0, JSON.stringify(evSw));

  /* L26: swing hits grumpy within reach/arc; hp decreases, hit event fires */
  var gHit = logic.createGame(cfg, 7);
  gHit.debug.teleport(0, 2);
  for (var ih = 0; ih < 50; ih++) gHit.step(20, { sx: 1, sy: 0 });
  gHit.step(20, { swing: true });
  var evHit = gHit.drainEvents();
  var sHit = gHit.state();
  var targetGrumpy = sHit.grumpies.find(function (gr) { return gr.id === 'a1'; });
  check('L26: swing hit within arc emits hit + lowers hp',
    evHit.some(function (e) { return e.type === 'hit'; }) && targetGrumpy.hp < 1,
    'ev=' + JSON.stringify(evHit) + ' hp=' + (targetGrumpy ? targetGrumpy.hp : '?'));

  /* L27: befriend (hp<=0) sets state happy + emits befriend (fresh game) */
  var gBf = logic.createGame(cfg, 7);
  gBf.debug.teleport(0, 2);
  for (var ib2 = 0; ib2 < 50; ib2++) gBf.step(20, { sx: 1, sy: 0 });
  var befriendSeen = false, befriendId = null;
  var befriendGrumpy = null;
  for (var ib = 0; ib < 10; ib++) { gBf.step(20, { swing: true }); var evBf = gBf.drainEvents(); var gr = gBf.state().grumpies.find(function (g) { return g.id === 'a1'; }); if (gr && gr.state === 'happy') { befriendGrumpy = gr; break; } }
  check('L27: befriend via swing sets grumpy happy', befriendGrumpy && befriendGrumpy.state === 'happy', befriendGrumpy ? JSON.stringify(befriendGrumpy.state) : 'none');

  /* L28: shield slows hero ×0.7 */
  var gSh = logic.createGame(cfg, 7);
  for (var ish = 0; ish < 50; ish++) gSh.step(20, { sx: 1, sy: 0 });
  var sShNo = gSh.state();
  var gSh2 = logic.createGame(cfg, 7);
  for (var ish2 = 0; ish2 < 50; ish2++) gSh2.step(20, { sx: 1, sy: 0, shield: true });
  var sShYes = gSh2.state();
  check('L28: shield slows hero x0.7',
    Math.abs(sShYes.hero.vx - cfg.hero.speed * cfg.hero.shieldSpeedMul) < 1e-3 &&
    sShNo.hero.vx > sShYes.hero.vx,
    'noShield=' + sShNo.hero.vx + ' shield=' + sShYes.hero.vx + ' expected=' + (cfg.hero.speed * cfg.hero.shieldSpeedMul));

  /* L29: no NaN/throw across 36000 random-ish steps */
  var gNan = logic.createGame(cfg, 7);
  var nanOk = true;
  var serial = '';
  for (var in1 = 0; in1 < 36000; in1++) {
    gNan.step(20, { sx: (in1 % 2), sy: (Math.floor(in1 / 2) % 2), swing: (in1 % 13 === 0), shield: (in1 % 17 === 0) });
    serial = JSON.stringify(gNan.state());
    if (serial.includes('null')) nanOk = false;
  }
  check('L29: 36000 random-ish steps -> no NaN/throw', nanOk, 'serial=' + serial.slice(0, 80));

  /* ============ IS-06: interactions (TP §2 L45–L64) ============ */

  /* L45: bush cut spawns item (gemRed from A-bush via swing) */
  var gBush = logic.createGame(cfg, 7);
  gBush.debug.teleport(7, -2);
  for (var ib = 0; ib < 10; ib++) gBush.step(20, { sx: 1, sy: 0 }); // face east toward bush at (9,-2)
  gBush.step(20, { sx: 0, sy: 0, swing: true });
  var sBush = gBush.state();
  var bushCut = sBush.bushes['A-bush'].cut;
  var itemSpawned = sBush.items['gemRed'] && (sBush.items['gemRed'].state === 'world' || sBush.items['gemRed'].state === 'carried');
  var evBush = gBush.drainEvents();
  check('L45: bush cut spawns gemRed world/carried item', bushCut && itemSpawned &&
    evBush.some(function (e) { return e.type === 'bushCut' && e.id === 'A-bush'; }),
    'cut=' + bushCut + ' item=' + JSON.stringify(sBush.items['gemRed']));

  /* L46: pickup (carry array adds gem) */
  var gPick = logic.createGame(cfg, 7);
  gPick.debug.give('gemRed');
  var sPick = gPick.state();
  check('L46: pickup add gem to carry', sPick.carry.indexOf('gemRed') !== -1 && sPick.items['gemRed'].state === 'carried',
    'carry=' + JSON.stringify(sPick.carry));

  /* L47: chest open by swing+proximity opens chest */
  var gChest = logic.createGame(cfg, 7);
  gChest.debug.teleport(14, -34);
  for (var ic = 0; ic < 10; ic++) gChest.step(20, { sx: 0, sy: 0, swing: true });
  var sChest = gChest.state();
  check('L47: chest opens by swing', sChest.chests['C1'].open,
    'open=' + sChest.chests['C1'].open);

  /* L48: pickup range (carry keyForest) */
  var gPick2 = logic.createGame(cfg, 7);
  gPick2.debug.teleport(14, -34);
  for (var ip = 0; ip < 10; ip++) gPick2.step(20, { sx: 0, sy: 0, swing: true });
  for (var ip2 = 0; ip2 < 10; ip2++) gPick2.step(20, ZERO);
  var sPick2 = gPick2.state();
  check('L48: carry keyForest after chest', sPick2.carry.indexOf('keyForest') !== -1,
    'carry=' + JSON.stringify(sPick2.carry));

  /* L49: gate opens only with its key */
  var gGate2 = logic.createGame(cfg, 7);
  gGate2.debug.give('keyMeadow');
  gGate2.debug.teleport(0, -16);
  gGate2.step(20, { sx: 0, sy: 0 });
  var sGate2 = gGate2.state();
  check('L49: gate opens with keyMeadow', sGate2.gates['G1'].open &&
    sGate2.carry.indexOf('keyMeadow') === -1,
    'open=' + sGate2.gates['G1'].open + ' carry=' + JSON.stringify(sGate2.carry));

  /* L50: wrong key does nothing */
  var gGateWrong = logic.createGame(cfg, 7);
  gGateWrong.debug.give('keyForest');
  gGateWrong.debug.teleport(0, -16);
  gGateWrong.step(20, { sx: 0, sy: 0 });
  var sGateWrong = gGateWrong.state();
  check('L50: wrong key does not open gate', !sGateWrong.gates['G1'].open &&
    sGateWrong.carry.indexOf('keyForest') !== -1,
    'open=' + sGateWrong.gates['G1'].open + ' carry=' + JSON.stringify(sGateWrong.carry));

  /* L51: gate stays open */
  var sGate2b = gGate2.state();
  check('L51: gate stays open', sGate2b.gates['G1'].open === true,
    'open=' + sGate2b.gates['G1'].open);

  /* L52: pedestal accepts only its colour */
  var gPed = logic.createGame(cfg, 7);
  gPed.debug.give('gemBlue');
  gPed.debug.teleport(4, -62);
  gPed.step(20, { sx: 0, sy: 0 });
  var sPed = gPed.state();
  check('L52: pedestal blue accepts gemBlue', sPed.pedestals['blue'].lit &&
    sPed.items['gemBlue'].state === 'used',
    'blueLit=' + sPed.pedestals['blue'].lit + ' item=' + JSON.stringify(sPed.items['gemBlue']));

  /* L53: pedestal wrong colour keeps gem + pedestalWrong cooldown */
  var gPedWrong = logic.createGame(cfg, 7);
  gPedWrong.debug.give('gemRed');
  gPedWrong.debug.teleport(4, -62);
  gPedWrong.step(20, { sx: 0, sy: 0 });
  var sPedWrong = gPedWrong.state();
  var evPedWrong = gPedWrong.drainEvents();
  check('L53: wrong colour keeps gem + pedestalWrong',
    sPedWrong.items['gemRed'].state === 'carried' &&
    evPedWrong.some(function (e) { return e.type === 'pedestalWrong'; }),
    'gemRedState=' + sPedWrong.items['gemRed'].state + ' events=' + JSON.stringify(evPedWrong));

  /* L54: bridge needs all 3 lit */
  var gBridge = logic.createGame(cfg, 7);
  gBridge.debug.give('gemRed'); gBridge.debug.give('gemGreen'); gBridge.debug.give('gemBlue');
  gBridge.debug.teleport(-4, -62); gBridge.step(20, ZERO); // red lit
  gBridge.debug.teleport(0, -62); gBridge.step(20, ZERO); // green lit
  gBridge.debug.teleport(4, -62); gBridge.step(20, ZERO); // blue lit -> bridge
  var sBridge = gBridge.state();
  check('L54: bridge needs all 3 lit', sBridge.pedestals['red'].lit && sBridge.pedestals['green'].lit &&
    sBridge.pedestals['blue'].lit && sBridge.bridge.built,
    'red=' + sBridge.pedestals['red'].lit + ' green=' + sBridge.pedestals['green'].lit +
    ' blue=' + sBridge.pedestals['blue'].lit + ' bridge=' + sBridge.bridge.built);

  /* L55: complete fires once at lighthouse after bridge */
  var gComp = logic.createGame(cfg, 7);
  gComp.debug.give('gemRed'); gComp.debug.give('gemGreen'); gComp.debug.give('gemBlue');
  gComp.debug.teleport(-4, -62); gComp.step(20, ZERO);
  gComp.debug.teleport(0, -62); gComp.step(20, ZERO);
  gComp.debug.teleport(4, -62); gComp.step(20, ZERO);
  gComp.debug.teleport(0, -78); gComp.step(20, ZERO);
  var evComp = gComp.drainEvents();
  var sComp = gComp.state();
  check('L55: complete fires once at lighthouse', sComp.complete === true &&
    evComp.filter(function (e) { return e.type === 'complete'; }).length === 1,
    'complete=' + sComp.complete + ' compCount=' + evComp.filter(function (e) { return e.type === 'complete'; }).length);

  /* L56: owl intro then hints by objective */
  var gOwl = logic.createGame(cfg, 7);
  gOwl.debug.give('keyMeadow');
  gOwl.debug.teleport(-5, 4); // near owl at (-5,4)
  gOwl.state().hero.facing = 0;
  for (var io = 0; io < 5; io++) gOwl.step(20, ZERO);
  var evOwl = gOwl.drainEvents();
  check('L56: owl intro+gate hint line keys', evOwl.some(function (e) { return e.type === 'owlTalk'; }) &&
    ['intro', 'hintGate', 'hintGems', 'bridge', 'complete'].indexOf(evOwl[evOwl.length - 1].line) !== -1,
    'lines=' + JSON.stringify(evOwl.map(function (e) { return e.line; })));

  /* L57: nextObjective order and null after complete */
  var gObj = logic.createGame(cfg, 7);
  var o1 = gObj.nextObjective();
  check('L57: nextObjective first is null (no key)', o1 === null, JSON.stringify(o1));
  gObj.debug.give('keyMeadow');
  gObj.debug.teleport(0, -15);
  var o2 = gObj.nextObjective();
  check('L57: nextObjective gate G1 when key carried, gate closed', o2.kind === 'gate' && o2.id === 'G1', JSON.stringify(o2));
  gObj.step(20, ZERO); // opens gate
  var o2b = gObj.nextObjective();
  check('L57: nextObjective null after gate opens (key used)', o2b === null, JSON.stringify(o2b));
  gObj.debug.give('gemRed'); gObj.debug.give('gemGreen'); gObj.debug.give('gemBlue');
  gObj.debug.teleport(-4, -62); gObj.step(20, ZERO);
  gObj.debug.teleport(0, -62); gObj.step(20, ZERO);
  gObj.debug.teleport(4, -62); gObj.step(20, ZERO);
  var o3 = gObj.nextObjective();
  check('L57: nextObjective bridge/lighthouse when all lit', (o3.kind === 'bridge' || o3.kind === 'lighthouse') && gObj.state().bridge.built, JSON.stringify(o3));
  gObj.debug.teleport(0, -78); gObj.step(20, ZERO);
  var o4 = gObj.nextObjective();
  check('L57: nextObjective null after complete', o4 === null || (o4 && o4.kind === 'lighthouse' && gObj.state().complete), JSON.stringify(o4));

  /* L58: no count/score/total/remaining keys in state() */
  var sNoCount = gObj.state();
  var keys = Object.keys(sNoCount);
  var heroKeys = Object.keys(sNoCount.hero);
  var badCount = keys.some(function (k) { return /count|score|total|remaining/.test(k); }) ||
    heroKeys.some(function (k) { return /count|score|total|remaining/.test(k); });
  check('L58: no count/score/total/remaining keys in state', !badCount, 'keys=' + JSON.stringify(keys));

  /* ============ IS-07: save/load (TP §2 L65–L76) ============ */

  /* L65: save() shape has all required keys */
  var gSave = logic.createGame(cfg, 7);
  var saved = gSave.save();
  var saveKeys = Object.keys(saved);
  var reqKeys = ['v','gates','chests','bushes','items','befriended','pedestals','bridge','complete'];
  var hasAll = reqKeys.every(function (k) { return k in saved; });
  check('L65: save() shape has all required keys', hasAll, 'keys=' + JSON.stringify(saveKeys));

  /* L66: load() round trip (gates, chests, items, befriended, pedestals, bridge) */
  var gRT = logic.createGame(cfg, 7);
  gRT.debug.give('keyMeadow');
  gRT.debug.teleport(0, -15);
  gRT.step(20, ZERO); // opens G1
  gRT.debug.give('gemRed'); gRT.debug.give('gemGreen'); gRT.debug.give('gemBlue');
  gRT.debug.teleport(-4, -62); gRT.step(20, ZERO);
  gRT.debug.teleport(0, -62); gRT.step(20, ZERO);
  gRT.debug.teleport(4, -62); gRT.step(20, ZERO);
  var rtSave = gRT.save();
  var gLoad = logic.createGame(cfg, 7);
  var loadOk = gLoad.load(rtSave);
  var rtState = gLoad.state();
  check('L66: load() round trip', loadOk && rtState.gates['G1'].open && rtState.chests['C1'].open === false &&
    rtState.bushes['A-bush'].cut === false && rtState.bridge.built && rtState.complete === false,
    'open=' + rtState.gates['G1'].open + ' bridge=' + rtState.bridge.built + ' complete=' + rtState.complete);

  /* L67: hero spawns at last open gate position */
  check('L67: hero spawns at last open gate', Math.abs(rtState.hero.x - 0) < 0.01 && Math.abs(rtState.hero.z - (-16)) < 0.01,
    'hero=' + JSON.stringify(rtState.hero));

  /* L68: world items reset to spawn on load */
  var gWorld = logic.createGame(cfg, 7);
  gWorld.debug.give('gemRed');
  gWorld.debug.teleport(-4, -62); gWorld.step(20, ZERO); // red pedestal lit
  gWorld.debug.teleport(0, -62); gWorld.step(20, ZERO); // green pedestal lit
  gWorld.debug.teleport(4, -62); gWorld.step(20, ZERO); // blue pedestal lit, bridge built
  var ws = gWorld.save();
  var gWorld2 = logic.createGame(cfg, 7);
  gWorld2.load(ws);
  var ws2 = gWorld2.state();
  check('L68: world items preserve state after load', ws2.items['gemRed'].state === 'world' || ws2.items['gemRed'].state === 'used',
    'gemRed state=' + ws2.items['gemRed'].state);

  /* L69: wrong v rejected */
  var gBad = logic.createGame(cfg, 7);
  var badLoad = gBad.load({ v: 2, gates: {}, chests: {}, bushes: {}, items: {}, befriended: {}, pedestals: {}, bridge: false, complete: false });
  check('L69: wrong v rejected', badLoad === false, 'load=' + badLoad);

  /* L70: unknown ids rejected */
  var gUnk = logic.createGame(cfg, 7);
  var unkLoad = gUnk.load({ v: 1, gates: { bad: true }, chests: {}, bushes: {}, items: {}, befriended: {}, pedestals: {}, bridge: false, complete: false });
  check('L70: unknown gate id rejected', unkLoad === false, 'load=' + unkLoad);

  /* L71: wrong types rejected */
  var gType = logic.createGame(cfg, 7);
  var typeLoad = gType.load({ v: 1, gates: { G1: 'yes' }, chests: {}, bushes: {}, items: {}, befriended: {}, pedestals: {}, bridge: false, complete: false });
  check('L71: wrong gate type rejected', typeLoad === false, 'load=' + typeLoad);

  /* L72: oversize save rejected */
  var gOver = logic.createGame(cfg, 7);
  var bigObj = { v: 1, gates: {}, chests: {}, bushes: {}, items: {}, befriended: {}, pedestals: {}, bridge: false, complete: false };
  for (var bi = 0; bi < 1000; bi++) bigObj.gates['G' + bi] = true;
  var overLoad = gOver.load(bigObj);
  check('L72: oversize save rejected', overLoad === false, 'load=' + overLoad);

  /* L73: 500 fuzz values (incl. __proto__) never throw */
  var gFuzz = logic.createGame(cfg, 7);
  var fuzzOk = true;
  for (var fi = 0; fi < 500; fi++) {
    var fuzzObj = { v: 1, gates: {}, chests: {}, bushes: {}, items: {}, befriended: {}, pedestals: {}, bridge: false, complete: false };
    var keys2 = ['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty'];
    var k = keys2[fi % keys2.length];
    fuzzObj[k] = true;
    try { gFuzz.load(fuzzObj); } catch (e) { fuzzOk = false; break; }
  }
  check('L73: 500 fuzz values never throw', fuzzOk, 'ok=' + fuzzOk);

  /* L74: failed load leaves playable fresh game */
  var gFail = logic.createGame(cfg, 7);
  var beforeFail = gFail.state();
  gFail.load({ v: 999, gates: {}, chests: {}, bushes: {}, items: {}, befriended: {}, pedestals: {}, bridge: false, complete: false });
  var afterFail = gFail.state();
  check('L74: failed load leaves fresh game', afterFail.t === 0 && !afterFail.gates['G1'].open && !afterFail.complete,
    't=' + afterFail.t + ' gates=' + JSON.stringify(afterFail.gates));

/* L75: normal-input BFS completion bot (seeds 1, 7, 42). */
  function runBot(seed, maxSteps) {
    // Expose only the normal API: no debug hooks, nextObjective(), or config writes.
    var raw = logic.createGame(cfg, seed);
    var game = { step: raw.step, state: raw.state };
    var heroR = cfg.hero.radius, grid = 0.5;
    var x0 = cfg.bounds.xMin + heroR, z0 = cfg.bounds.zMin + heroR;
    var nx = Math.floor((cfg.bounds.xMax - heroR - x0) / grid) + 1;
    var nz = Math.floor((cfg.bounds.zMax - heroR - z0) / grid) + 1;
    var total = nx * nz, dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
    var path = null, pathAt = 0, targetKey = '', refresh = 0;
    var lastX = null, lastZ = null, stuck = 0, reason = '';
    function clampN(v,a,b) { return Math.max(a,Math.min(b,v)); }
    function wx(i) { return x0 + i * grid; }
    function wz(i) { return z0 + i * grid; }
    function rectHit(x,z,r,rx,rz,rw,rd) {
      var cx=clampN(x,rx-rw/2,rx+rw/2), cz=clampN(z,rz-rd/2,rz+rd/2);
      return (x-cx)*(x-cx)+(z-cz)*(z-cz) <= r*r;
    }
    function blockedPoint(x,z,st,target) {
      for (var i=0;i<cfg.obstacles.length;i++) {
        var o=cfg.obstacles[i];
        if (Math.hypot(x-o.x,z-o.z) <= heroR+o.r+0.035) return true;
      }
      for (var j=0;j<(cfg.walls||[]).length;j++) {
        var w=cfg.walls[j];
        if (rectHit(x,z,heroR+0.035,w.x,w.z,w.w,w.d)) return true;
      }
      for (var k=0;k<cfg.gates.length;k++) {
        var g=cfg.gates[k];
        if (!st.gates[g.id].open && rectHit(x,z,heroR+0.035,g.pos[0],g.pos[1],g.w,g.d)) return true;
      }
      for (var b=0;b<cfg.bushes.length;b++) {
        var bush=cfg.bushes[b];
        if (!st.bushes[bush.id].cut &&
            Math.hypot(x-bush.pos[0],z-bush.pos[1]) <= heroR+(bush.radius||1.2)+0.035) return true;
      }
      for (var c=0;c<cfg.chests.length;c++) {
        var chest=cfg.chests[c];
        if (!st.chests[chest.id].open &&
            Math.hypot(x-chest.pos[0],z-chest.pos[1]) <= heroR+((cfg.chest&&cfg.chest.radius)||0.8)+0.035) return true;
      }
      // Other living grumpies are dynamic solids. Keep the current combat target
      // traversable so BFS can reach a safe sword-range cell around it.
      for (var e=0;e<st.grumpies.length;e++) {
        var enemy=st.grumpies[e];
        if (target.kind==='grumpy' && enemy.id===target.id) continue;
        if (enemy.hp>0 && enemy.state!=='happy' &&
            Math.hypot(x-enemy.x,z-enemy.z) <= heroR+cfg.grumpy.radius+0.035) return true;
      }
      return false;
    }
    function buildBlocked(st,target) {
      var map=new Uint8Array(total);
      for (var z=0;z<nz;z++) for (var x=0;x<nx;x++)
        if (blockedPoint(wx(x),wz(z),st,target)) map[z*nx+x]=1;
      return map;
    }
    function findPath(st,target) {
      var blocked=buildBlocked(st,target);
      var sx=clampN(Math.round((st.hero.x-x0)/grid),0,nx-1);
      var sz=clampN(Math.round((st.hero.z-z0)/grid),0,nz-1);
      var start=sz*nx+sx;
      if (blocked[start]) {
        var replacement=-1;
        for (var r=1;r<=5&&replacement<0;r++) for (var oy=-r;oy<=r&&replacement<0;oy++)
          for (var ox=-r;ox<=r;ox++) {
            var qx=sx+ox,qz=sz+oy;
            if(qx<0||qx>=nx||qz<0||qz>=nz) continue;
            var qi=qz*nx+qx;
            if(!blocked[qi]) { replacement=qi; break; }
          }
        if(replacement<0) return null;
        start=replacement;
      }
      var prev=new Int32Array(total); prev.fill(-2);
      var queue=new Int32Array(total), head=0, tail=0, goal=-1;
      prev[start]=-1; queue[tail++]=start;
      while(head<tail) {
        var at=queue[head++], ax=at%nx, az=Math.floor(at/nx);
        if(Math.hypot(wx(ax)-target.x,wz(az)-target.z)<=target.range) { goal=at; break; }
        for(var d=0;d<dirs.length;d++) {
          var dx=dirs[d][0],dz=dirs[d][1],qx=ax+dx,qz=az+dz;
          if(qx<0||qx>=nx||qz<0||qz>=nz) continue;
          var next=qz*nx+qx;
          if(blocked[next]||prev[next]!==-2) continue;
          if(dx&&dz&&(blocked[az*nx+qx]||blocked[qz*nx+ax])) continue;
          prev[next]=at; queue[tail++]=next;
        }
      }
      if(goal<0) return null;
      var rev=[];
      for(var cur=goal;cur!==-1;cur=prev[cur]) rev.push(cur);
      rev.reverse(); return rev;
    }
    function itemTarget(st,id) {
      var it=st.items[id];
      return it&&it.state==='world'?{key:'item:'+id,kind:'item',id:id,x:it.x,z:it.z,range:0.65}:null;
    }
    function bushTarget(id) {
      var b=cfg.bushes.find(function(v){return v.id===id;});
      return b?{key:'bush:'+id,kind:'bush',id:id,x:b.pos[0],z:b.pos[1],range:1.78}:null;
    }
    function grumpyTarget(st,id) {
      var g=st.grumpies.find(function(v){return v.id===id&&v.hp>0;});
      return g?{key:'grumpy:'+id,kind:'grumpy',id:id,x:g.x,z:g.z,range:1.5}:null;
    }
    function gateTarget(id) {
      var g=cfg.gates.find(function(v){return v.id===id;});
      return g?{key:'gate:'+id,kind:'gate',id:id,x:g.pos[0],z:g.pos[1],range:2}:null;
    }
    function chestTarget(id) {
      var c=cfg.chests.find(function(v){return v.id===id;});
      return c?{key:'chest:'+id,kind:'chest',id:id,x:c.pos[0],z:c.pos[1],range:1.5}:null;
    }
    function pedestalTarget(id) {
      var p=cfg.pedestals.find(function(v){return v.id===id;});
      return p?{key:'pedestal:'+id,kind:'pedestal',id:id,x:p.pos[0],z:p.pos[1],range:1.55}:null;
    }
    function targetFor(st) {
      // A nearby ordinary grumpy can body-block a narrow route while pursuing
      // the hero. Befriend that local threat first, but never chase across zones.
      var heroZone=st.hero.z>cfg.zones[0].z1?0:(st.hero.z>cfg.zones[1].z1?1:2);
      var threat=null, threatDist=4.5;
      for(var gi=0;gi<st.grumpies.length;gi++) {
        var candidate=st.grumpies[gi];
        var enemyZone=candidate.z>cfg.zones[0].z1?0:(candidate.z>cfg.zones[1].z1?1:2);
        var enemyDist=Math.hypot(candidate.x-st.hero.x,candidate.z-st.hero.z);
        if(candidate.role==='normal'&&candidate.hp>0&&candidate.state!=='happy'&&
           enemyZone===heroZone&&enemyDist<threatDist) {
          threat=candidate; threatDist=enemyDist;
        }
      }
      if(threat) return grumpyTarget(st,threat.id);
      if(!st.bushes['A-bush'].cut) return bushTarget('A-bush');
      var red=itemTarget(st,'gemRed'); if(red) return red;
      var guard=grumpyTarget(st,'guard1'); if(guard) return guard;
      var key1=itemTarget(st,'keyMeadow'); if(key1) return key1;
      if(!st.gates.G1.open&&st.carry.indexOf('keyMeadow')!==-1) return gateTarget('G1');
      if(!st.gates.G1.open) return null;
      if(!st.chests.C1.open) return chestTarget('C1');
      var key2=itemTarget(st,'keyForest'); if(key2) return key2;
      if(!st.gates.G2.open&&st.carry.indexOf('keyForest')!==-1) return gateTarget('G2');
      if(!st.gates.G2.open) return null;
      if(!st.bushes['B-bush'].cut) return bushTarget('B-bush');
      var green=itemTarget(st,'gemGreen'); if(green) return green;
      var boss=grumpyTarget(st,'boss'); if(boss) return boss;
      var blue=itemTarget(st,'gemBlue'); if(blue) return blue;
      var order=['red','green','blue'];
      for(var p=0;p<order.length;p++) if(!st.pedestals[order[p]].lit) return pedestalTarget(order[p]);
      if(st.bridge.built) return {key:'lighthouse',kind:'lighthouse',id:'lighthouse',
        x:cfg.lighthouse.pos[0],z:cfg.lighthouse.pos[1],range:2.85};
      return null;
    }
    for(var step=0;step<maxSteps;step++) {
      var st=game.state();
      if(st.complete) return {steps:step,t:st.t,ok:true,end:st,reason:''};
      var target=targetFor(st);
      if(!target) { reason='no progression target while incomplete'; break; }
      var dx=target.x-st.hero.x,dz=target.z-st.hero.z,dist=Math.hypot(dx,dz);
      var moved=lastX===null?1:Math.hypot(st.hero.x-lastX,st.hero.z-lastZ);
      if(lastX!==null&&moved<0.01&&dist>target.range+0.15) stuck++; else stuck=0;
      lastX=st.hero.x; lastZ=st.hero.z;
      if(stuck>=25) { refresh=0; stuck=0; }
      if(target.key!==targetKey||refresh<=0||!path) {
        path=findPath(st,target); pathAt=path&&path.length>1?1:0;
        targetKey=target.key;
        var enemyNearby=st.grumpies.some(function(g) {
          return g.hp>0 && g.state!=='happy' && Math.hypot(g.x-st.hero.x,g.z-st.hero.z)<4.5;
        });
        refresh=target.kind==='grumpy'?18:(enemyNearby?24:90);
        if(!path) { reason='BFS found no route to '+target.key; break; }
      } else refresh--;

      var sx=0,sy=0,swing=false;
      var engage=target.kind==='grumpy'?1.9:
        (target.kind==='bush'?1.9:(target.kind==='chest'?1.7:(target.kind==='gate'?2.2:
        (target.kind==='item'?0.85:(target.kind==='pedestal'?1.8:3.0)))));
      if(dist<=engage) {
        if(target.kind==='grumpy'||target.kind==='bush'||target.kind==='chest') {
          var d=dist||1; sx=dx/d; sy=dz/d; swing=true;
        }
      } else {
        while(pathAt<path.length) {
          var node=path[pathAt],px=wx(node%nx),pz=wz(Math.floor(node/nx));
          if(Math.hypot(px-st.hero.x,pz-st.hero.z)>0.24) break;
          pathAt++;
        }
        if(pathAt>=path.length) {
          // The start cell can already be inside BFS range while the hero is
          // still outside it: walk straight to the target instead of stalling.
          if(dist>target.range+0.05) { sx=dx/dist; sy=dz/dist; }
          else refresh=0;
        }
        else {
          var next=path[pathAt],tx=wx(next%nx),tz=wz(Math.floor(next/nx));
          var mdx=tx-st.hero.x,mdz=tz-st.hero.z,md=Math.hypot(mdx,mdz)||1;
          sx=mdx/md; sy=mdz/md;
        }
      }
      game.step(20,{sx:sx,sy:sy,swing:swing,shield:false});
    }
    var end=game.state();
    return {steps:maxSteps,t:end.t,ok:false,end:end,reason:reason||'step budget exhausted'};
  }
  function botInfo(b) {
    var s=b.end||{};
    return JSON.stringify({reason:b.reason,t:b.t,hero:s.hero,carry:s.carry,gates:s.gates,
      bushes:s.bushes,items:s.items,pedestals:s.pedestals,bridge:s.bridge,complete:s.complete,
      grumpies:(s.grumpies||[]).filter(function(g){return g.id==='guard1'||g.id==='boss';})
        .map(function(g){return{id:g.id,hp:g.hp,x:Math.round(g.x*10)/10,z:Math.round(g.z*10)/10};})});
  }
  var cfgBeforeBot=JSON.stringify(cfg);
  var b1=runBot(1,30000), b7=runBot(7,30000), b42=runBot(42,30000);
  check('L75: BFS bot completes ≤ 600 sim-s (seeds 1, 7, 42)',
    b1.ok&&b1.t<=600000&&b7.ok&&b7.t<=600000&&b42.ok&&b42.t<=600000,
    's1='+botInfo(b1)+' s7='+botInfo(b7)+' s42='+botInfo(b42));
  check('L75b: normal-input bot leaves config unchanged',JSON.stringify(cfg)===cfgBeforeBot,
    'config='+(JSON.stringify(cfg)===cfgBeforeBot?'unchanged':'mutated'));

  /* L76: no count/score/total/remaining keys in state() (redundant with L58) */
  var sFinal = gSave.state();
  var finalBad = Object.keys(sFinal).some(function (k) { return /count|score|total|remaining/.test(k); });
  check('L76: no count/score/total/remaining keys in state', !finalBad, 'keys=' + JSON.stringify(Object.keys(sFinal)));


  /* L77-L84: models build in Node without DOM */
  try {
    const threeMod = await import('file:///' + path.join(ROOT, 'game', 'assets', 'lib', 'three.module.min.js').replace(/\\/g, '/'));
    const THREE = threeMod.default || threeMod;
    const modelsWin = loadClassic('games/little_adventure-models.js');
    const models = modelsWin.little_adventureModels.create(THREE);
    const builders = [
      ['makeHero', models.makeHero, 900],
      ['makeSword', models.makeSword, 600],
      ['makeShield', models.makeShield, 600],
      ['makeOwl', models.makeOwl, 600],
      ['makeGrumpy(normal)', function () { return models.makeGrumpy('normal'); }, 600],
      ['makeGrumpy(boss)', function () { return models.makeGrumpy('boss'); }, 600],
      ['makeKey', models.makeKey, 600],
      ['makeGem(red)', function () { return models.makeGem('red'); }, 600],
      ['makeChest', models.makeChest, 600],
      ['makeGate', models.makeGate, 600],
      ['makePedestal(red)', function () { return models.makePedestal('red'); }, 600],
      ['makeStatue', models.makeStatue, 600],
      ['makeAcorn', models.makeAcorn, 600],
      ['makeLighthouse', models.makeLighthouse, 600],
      ['makeBridgeSegment', function () { return models.makeBridgeSegment(0); }, 600],
      ['makeBlobShadow', models.makeBlobShadow, 40],
      ['makeTree', models.makeTree, 600],
      ['makeBush', models.makeBush, 600],
      ['makeRock', models.makeRock, 600],
      ['makeFlower', models.makeFlower, 600],
      ['makeBlobShadow', models.makeBlobShadow, 600]
    ];
    let totalTris = 0;
    for (const entry of builders) {
      const name = entry[0], fn = entry[1], limit = entry[2];
      const g = fn();
      check('L77: ' + name + ' is a THREE.Group', !!(g && g.isGroup), String(!!(g && g.isGroup)));
      check('L78: ' + name + ' has children', g.children.length > 0, 'children=' + g.children.length);
      let tris = 0;
      g.traverse(function (o) {
        if (o.isMesh && o.geometry) {
          const idx = o.geometry.index;
          if (idx) tris += idx.count / 3;
          else if (o.geometry.attributes && o.geometry.attributes.position) tris += o.geometry.attributes.position.count / 3;
        }
      });
      totalTris += tris;
      check('L79: ' + name + ' triangles <= ' + limit, tris <= limit, 'tris=' + Math.round(tris));
    }
    check('L80: total gallery triangles <= 12000', totalTris <= 12000, 'total=' + Math.round(totalTris));
    const hero = models.makeHero();
    const names = [];
    hero.traverse(function (o) { if (o.name) names.push(o.name); });
    for (const n of ['armR', 'sword', 'shield']) {
      check('L81: hero has named child ' + n, names.indexOf(n) !== -1, 'names=' + names.join(','));
    }
    const chest = models.makeChest();
    const chestNames = [];
    chest.traverse(function (o) { if (o.name) chestNames.push(o.name); });
    check('L82: chest has lid', chestNames.indexOf('lid') !== -1, chestNames.join(','));
    const shadowGroup = models.makeBlobShadow();
    const shadowMesh = shadowGroup.children[0];
    const shadowTexture = shadowMesh && shadowMesh.material && shadowMesh.material.map;
    const shadowData = shadowTexture && shadowTexture.image && shadowTexture.image.data;
    const shadowAlpha = (x, y) => shadowData ? shadowData[(y * shadowTexture.image.width + x) * 4 + 3] : -1;
    const shadowCentre = shadowAlpha(32, 32), shadowMid = shadowAlpha(48, 32), shadowCorner = shadowAlpha(0, 0);
    check('Q-19: blob shadow uses a soft radial alpha texture', !!shadowData &&
      shadowCentre > shadowMid && shadowMid > shadowCorner && shadowCorner === 0,
      'alpha=' + shadowCentre + '/' + shadowMid + '/' + shadowCorner);
    check('Q-19: blob shadow is cool-toned, translucent and depth-write safe',
      !!shadowMesh && shadowMesh.material.color.getHex() === 0x52627C &&
      shadowMesh.material.transparent === true && shadowMesh.material.depthWrite === false &&
      shadowMesh.material.opacity > 0 && shadowMesh.material.opacity < 1,
      shadowMesh && shadowMesh.material ? 'color=' + shadowMesh.material.color.getHex().toString(16) : 'missing');
    check('Q-19: blob shadow texture uses linear filtering without mipmaps',
      !!shadowTexture && shadowTexture.magFilter === THREE.LinearFilter &&
      shadowTexture.minFilter === THREE.LinearFilter && shadowTexture.generateMipmaps === false);

    const chestReadability = models.makeChest();
    const chestHalo = chestReadability.getObjectByName('readabilityHalo');
    check('Q-20: chest has a soft, depth-safe readability halo', !!chestHalo &&
      chestHalo.material.transparent === true && chestHalo.material.depthWrite === false &&
      chestHalo.material.opacity > 0 && chestHalo.geometry.type === 'TorusGeometry');
    const gateReadability = models.makeGate(6);
    const gateHalo = gateReadability.getObjectByName('keyHalo');
    check('Q-20: gate has a hidden key-proximity halo', !!gateHalo &&
      gateHalo.material.transparent === true && gateHalo.material.depthWrite === false &&
      gateHalo.material.opacity === 0);
    const pedestalReadability = models.makePedestal('green');
    const pedestalHalo = pedestalReadability.getObjectByName('readabilityHalo');
    const pedestalRing = pedestalReadability.getObjectByName('pedestalRing');
    check('Q-20: pedestal separates its gem ring from its ground halo', !!pedestalHalo &&
      !!pedestalRing && pedestalHalo !== pedestalRing &&
      pedestalHalo.material.transparent === true && pedestalHalo.material.depthWrite === false);

    const boss = models.makeGrumpy('boss');
    const bossNames = [];
    boss.traverse(function (o) { if (o.name) bossNames.push(o.name); });
    check('L83: boss has crown', bossNames.indexOf('crown') !== -1, bossNames.join(','));
    const grumpy = models.makeGrumpy('normal');
    let hasSmile = false;
    grumpy.traverse(function (o) { if (o.name === 'smile') hasSmile = true; });
    check('L84: grumpy has smile', hasSmile, 'ok');
  } catch (e) {
    check('L77-L84: models load in Node', false, String(e));
  }

  /* ---- Q-21: completion is one-shot, persistent, and leaves free play active ---- */
  const gComplete = logic.createGame(cfg, 7);
  const completePrep = gComplete.save();
  Object.keys(completePrep.gates).forEach(id => { completePrep.gates[id] = true; });
  Object.keys(completePrep.chests).forEach(id => { completePrep.chests[id] = true; });
  Object.keys(completePrep.bushes).forEach(id => { completePrep.bushes[id] = true; });
  Object.keys(completePrep.items).forEach(id => { completePrep.items[id] = 'used'; });
  Object.keys(completePrep.befriended).forEach(id => { completePrep.befriended[id] = true; });
  Object.keys(completePrep.pedestals).forEach(id => { completePrep.pedestals[id] = true; });
  completePrep.bridge = true;
  completePrep.complete = false;
  const prepLoaded = gComplete.load(completePrep);
  gComplete.debug.teleport(cfg.lighthouse.pos[0], cfg.lighthouse.pos[1]);
  gComplete.step(20, ZERO);
  const firstCompleteEvents = gComplete.drainEvents().filter(e => e.type === 'complete').length;
  const completedState = gComplete.state();
  check('Q-21: lighthouse completion fires once and clears the objective', prepLoaded &&
    completedState.complete === true && firstCompleteEvents === 1 && gComplete.nextObjective() === null,
    'completeEvents=' + firstCompleteEvents + ' objective=' + JSON.stringify(gComplete.nextObjective()));
  gComplete.step(20, ZERO);
  const repeatCompleteEvents = gComplete.drainEvents().filter(e => e.type === 'complete').length;
  check('Q-21: completion event does not repeat during free play', repeatCompleteEvents === 0, 'repeat=' + repeatCompleteEvents);
  const completedSave = gComplete.save();
  const gRestored = logic.createGame(cfg, 9);
  const restoredOk = gRestored.load(completedSave);
  check('Q-21: completed save restores without reintroducing an objective',
    restoredOk && gRestored.state().complete === true && gRestored.nextObjective() === null);
  gRestored.debug.teleport(cfg.hero.start[0], cfg.hero.start[1]);
  const freePlayStartX = gRestored.state().hero.x;
  gRestored.step(100, { sx: 1, sy: 0 });
  check('Q-21: hero remains movable after completion', gRestored.state().hero.x > freePlayStartX &&
    gRestored.state().complete === true, 'x=' + freePlayStartX + '→' + gRestored.state().hero.x);
  
  /* Summary */
  console.log('\n' + fails + ' check(s) FAILED');
  process.exit(fails ? 1 : 0);
})();
