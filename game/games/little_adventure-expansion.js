/* little_adventure-expansion.js — deterministic location, reward and puzzle state (EX-01).
   Classic script: no DOM, Three.js, storage, Date or Math.random. */
(function (root) {
  'use strict';

  var LOCATIONS = {
    island: { kind:'overworld', center:[0,-32], bounds:[-24,24,-80,16], exits:[
      { id:'door_baker', to:'house_baker', trigger:[13,-2], spawn:[16,-2], return:[13,-2] },
      { id:'door_tinker', to:'house_tinker', trigger:[-13,-2], spawn:[-16,-2], return:[-13,-2] },
      { id:'cave_mouth', to:'cave_entrance', trigger:[18,-31], spawn:[17,-22], return:[18,-31] },
      { id:'castle_gate', to:'castle_courtyard', trigger:[-18,-61], spawn:[-17,-47], return:[-18,-61] }
    ] },
    house_baker: { kind:'house', center:[16,-5], bounds:[-5,5,-4,4], exits:[
      { id:'front_door', to:'island', trigger:[16,-1], spawn:[13,-2], return:[16,-2] }
    ] },
    house_tinker: { kind:'house', center:[-16,-5], bounds:[-5,5,-4,4], exits:[
      { id:'front_door', to:'island', trigger:[-16,-1], spawn:[-13,-2], return:[-16,-2] }
    ] },
    cave_entrance: { kind:'cave', center:[17,-27], bounds:[-6,6,-5,5], exits:[
      { id:'cave_exit', to:'island', trigger:[17,-22], spawn:[18,-31], return:[17,-22] },
      { id:'deep_passage', to:'cave_depths', trigger:[17,-32], spawn:[17,-40], return:[17,-32], requiresLock:'cave_iron_door' }
    ] },
    cave_depths: { kind:'cave', center:[17,-40], bounds:[-6,6,-5,5], exits:[
      { id:'upper_passage', to:'cave_entrance', trigger:[17,-35], spawn:[17,-22], return:[17,-35] }
    ] },
    castle_courtyard: { kind:'castle', center:[-17,-52], bounds:[-6,6,-5,5], exits:[
      { id:'castle_exit', to:'island', trigger:[-17,-47], spawn:[-18,-61], return:[-17,-47] },
      { id:'great_hall', to:'castle_hall', trigger:[-17,-57], spawn:[-7,-52], return:[-17,-57], requiresLock:'castle_inner_gate' }
    ] },
    castle_hall: { kind:'castle', center:[-7,-52], bounds:[-5,5,-5,5], exits:[
      { id:'hall_exit', to:'castle_courtyard', trigger:[-7,-47], spawn:[-17,-52], return:[-7,-47] },
      { id:'tower_stairs', to:'castle_tower', trigger:[-7,-57], spawn:[3,-52], return:[-7,-57] }
    ] },
    castle_tower: { kind:'castle', center:[3,-52], bounds:[-5,5,-4,4], exits:[
      { id:'tower_stairs_down', to:'castle_hall', trigger:[3,-48], spawn:[-7,-52], return:[3,-48] }
    ] }
  };
  var COINS = [
    { id:'coin_village_01', location:'island', pos:[9,-10] }, { id:'coin_village_02', location:'island', pos:[-9,-10] },
    { id:'coin_village_03', location:'island', pos:[18,-20] }, { id:'coin_baker_01', location:'house_baker', pos:[14,-4] },
    { id:'coin_baker_02', location:'house_baker', pos:[18,-4] }, { id:'coin_tinker_01', location:'house_tinker', pos:[-17,-4] },
    { id:'coin_cave_01', location:'cave_entrance', pos:[16,-27] }, { id:'coin_cave_02', location:'cave_depths', pos:[17,-40] },
    { id:'coin_cave_03', location:'cave_depths', pos:[20,-39] }, { id:'coin_castle_01', location:'castle_courtyard', pos:[-17,-57] },
    { id:'coin_castle_02', location:'castle_hall', pos:[-7,-52] }, { id:'coin_castle_03', location:'castle_tower', pos:[3,-52] }
  ];
  var CHESTS = [
    { id: 'chest_baker', location: 'house_baker', pos:[19,-4], reward: { kind: 'item', id: 'brass_key' } },
    { id: 'chest_tinker', location: 'house_tinker', pos:[-19,-4], reward: { kind: 'coins', amount: 5 } },
    { id: 'chest_cave', location: 'cave_depths', pos:[20,-40], reward: { kind: 'item', id: 'moon_crystal' } },
    { id: 'chest_courtyard', location: 'castle_courtyard', pos:[-20,-52], reward: { kind: 'item', id: 'royal_key' } },
    { id: 'chest_tower', location: 'castle_tower', pos:[5,-52], reward: { kind: 'coins', amount: 10 } }
  ];
  var PUZZLES = [
    { id:'baker_colors', location:'house_baker', pos:[14,-4], title:'Боје у пекари', hint:'Погледај траке изнад полице и понови њихов редослед.', answer:'blue-red-yellow', reward:'attic_token', symbols:[{id:'blue',label:'Плава'},{id:'red',label:'Црвена'},{id:'yellow',label:'Жута'}] },
    { id:'cave_crystals', location:'cave_depths', pos:[16,-40], title:'Светлећи кристали', hint:'Прати светла од најслабијег ка најјачем.', answer:'green-blue-red', reward:'sun_gem', symbols:[{id:'green',label:'Зелена'},{id:'blue',label:'Плава'},{id:'red',label:'Црвена'}] },
    { id:'castle_stars', location:'castle_hall', pos:[-5,-52], title:'Звездана врата', hint:'Погледај знакове на стубовима и запамти редослед.', answer:'sun-moon-star', reward:'crown_shard', symbols:[{id:'sun',label:'Сунце'},{id:'moon',label:'Месец'},{id:'star',label:'Звезда'}] }
  ];
  var ENEMIES = [
    { id:'village_mossling', location:'island', role:'mossling', pos:[0,-20] },
    { id:'cave_bat', location:'cave_entrance', role:'bat', pos:[20,-27] },
    { id:'cave_guardian', location:'cave_depths', role:'stone_guardian', pos:[16,-40] },
    { id:'castle_scout', location:'castle_courtyard', role:'scout', pos:[-20,-52] },
    { id:'castle_knight', location:'castle_hall', role:'armored_guard', pos:[-7,-54] },
    { id:'tower_wisp', location:'castle_tower', role:'wisp', pos:[3,-52] }
  ];
  var LOCKS = [
    { id:'cave_iron_door', location:'cave_entrance', item:'brass_key', pos:[17,-32] },
    { id:'castle_inner_gate', location:'castle_courtyard', item:'royal_key', pos:[-18,-52] }
  ];

  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function ids(list) { return list.map(function (x) { return x.id; }); }
  function uniqueKnown(list, known) {
    if (!Array.isArray(list)) return false;
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      if (typeof list[i] !== 'string' || known.indexOf(list[i]) < 0 || seen[list[i]]) return false;
      seen[list[i]] = true;
    }
    return true;
  }
  var ALL_COIN_IDS = ids(COINS);
  CHESTS.forEach(function (chest) {
    if (chest.reward.kind === 'coins') for (var i = 0; i < chest.reward.amount; i++) ALL_COIN_IDS.push('chestcoin_' + chest.id + '_' + i);
  });
  function emptyFlags(list) {
    var out = {};
    list.forEach(function (x) { out[x.id] = false; });
    return out;
  }
  function create() {
    var location = 'island', stack = [], coins = [], inventory = [];
    var chests = emptyFlags(CHESTS), puzzles = emptyFlags(PUZZLES), enemies = emptyFlags(ENEMIES), locks = emptyFlags(LOCKS);
    var events = [];
    var puzzleProgress = {};

    function emit(type, id, extra) {
      var e = { type: type, id: id };
      if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
      events.push(e);
    }
    function current() { return copy(LOCATIONS[location]); }
    function nearbyExit(x, z, radius) {
      if (typeof x !== 'number' || typeof z !== 'number' || !isFinite(x) || !isFinite(z)) return null;
      var limit = typeof radius === 'number' ? Math.max(0, radius) : 2.6;
      var exits = LOCATIONS[location].exits;
      for (var i = 0; i < exits.length; i++) {
        var t = exits[i].trigger;
        if (t && Math.hypot(x - t[0], z - t[1]) <= limit) return copy(exits[i]);
      }
      return null;
    }
    function interact(x, z, radius) {
      var target = nearbyExit(x, z, radius);
      if (!target) return false;
      if (stack.length && target.to === stack[stack.length - 1].location) return exit();
      return enter(target.id);
    }
    function enter(exitId) {
      var exits = LOCATIONS[location].exits, target = null;
      for (var i = 0; i < exits.length; i++) if (exits[i].id === exitId) target = exits[i];
      if (!target || (target.requiresLock && !locks[target.requiresLock])) return false;
      stack.push({ location: location, spawn: target.return.slice() });
      location = target.to;
      emit('enterLocation', location, { from: stack[stack.length - 1].location, spawn: target.spawn.slice() });
      return { location: location, spawn: target.spawn.slice() };
    }
    function exit() {
      if (!stack.length) return false;
      var previous = stack.pop();
      location = previous.location;
      emit('exitLocation', location, { spawn: previous.spawn.slice() });
      return { location: location, spawn: previous.spawn.slice() };
    }
    function collectCoin(id) {
      var coin = COINS.filter(function (x) { return x.id === id; })[0];
      if (!coin || coin.location !== location || coins.indexOf(id) !== -1) return false;
      coins.push(id); emit('coinCollected', id, { total: coins.length }); return true;
    }
    function addItem(id) { if (inventory.indexOf(id) === -1) inventory.push(id); }
    function openChest(id) {
      var chest = CHESTS.filter(function (x) { return x.id === id; })[0];
      if (!chest || chest.location !== location || chests[id]) return false;
      chests[id] = true;
      if (chest.reward.kind === 'coins') {
        for (var i = 0; i < chest.reward.amount; i++) coins.push('chestcoin_' + id + '_' + i);
      } else addItem(chest.reward.id);
      emit('chestOpened', id, { reward: copy(chest.reward), total: coins.length });
      return copy(chest.reward);
    }
    function solvePuzzle(id, answer) {
      var puzzle = PUZZLES.filter(function (x) { return x.id === id; })[0];
      if (!puzzle || puzzle.location !== location || puzzles[id] || answer !== puzzle.answer) return false;
      puzzles[id] = true; addItem(puzzle.reward);
      emit('puzzleSolved', id, { reward: puzzle.reward }); return true;
    }
    function inputPuzzle(id, symbol) {
      var puzzle = PUZZLES.filter(function (x) { return x.id === id; })[0];
      if (!puzzle || puzzle.location !== location || puzzles[id] || puzzle.symbols.map(function (x) { return x.id; }).indexOf(symbol) < 0) return false;
      var sequence = puzzle.answer.split('-'), progress = (puzzleProgress[id] || []).slice();
      if (symbol !== sequence[progress.length]) {
        puzzleProgress[id] = [];
        emit('puzzleReset', id);
        return { status:'reset', step:0, total:sequence.length };
      }
      progress.push(symbol);
      if (progress.length === sequence.length) {
        puzzleProgress[id] = [];
        solvePuzzle(id, puzzle.answer);
        return { status:'solved', step:sequence.length, total:sequence.length };
      }
      puzzleProgress[id] = progress;
      emit('puzzleStep', id, { step:progress.length, total:sequence.length });
      return { status:'progress', step:progress.length, total:sequence.length };
    }
    function defeatEnemy(id) {
      var enemy = ENEMIES.filter(function (x) { return x.id === id; })[0];
      if (!enemy || enemy.location !== location || enemies[id]) return false;
      enemies[id] = true; emit('enemyPuffed', id, { role: enemy.role }); return true;
    }
    function unlock(id) {
      var lock = LOCKS.filter(function (x) { return x.id === id; })[0];
      if (!lock || lock.location !== location || locks[id] || inventory.indexOf(lock.item) < 0) return false;
      locks[id] = true; emit('lockOpened', id); return true;
    }
    function state() {
      return {
        location: location, locationData: current(), returnDepth: stack.length,
        coins: coins.length, collectedCoins: coins.slice(), inventory: inventory.slice(),
        chests: copy(chests), puzzles: copy(puzzles), puzzleProgress: copy(puzzleProgress), defeatedEnemies: copy(enemies), locks: copy(locks)
      };
    }
    function save() {
      return { v: 1, location: location, stack: copy(stack), coins: coins.slice(), inventory: inventory.slice(),
        chests: copy(chests), puzzles: copy(puzzles), enemies: copy(enemies), locks: copy(locks) };
    }
    function load(data) {
      if (data == null) { reset(); return true; }
      if (!data || data.v !== 1 || !own(LOCATIONS, data.location) || !Array.isArray(data.stack) || data.stack.length > 12 ||
          !uniqueKnown(data.coins, ALL_COIN_IDS) || !uniqueKnown(data.inventory, ['brass_key','moon_crystal','royal_key','attic_token','sun_gem','crown_shard'])) return false;
      var knownLocations = Object.keys(LOCATIONS);
      for (var i = 0; i < data.stack.length; i++) {
        var frame = data.stack[i];
        if (!frame || knownLocations.indexOf(frame.location) < 0 || !Array.isArray(frame.spawn) || frame.spawn.length !== 2 ||
            typeof frame.spawn[0] !== 'number' || typeof frame.spawn[1] !== 'number' || !isFinite(frame.spawn[0]) || !isFinite(frame.spawn[1])) return false;
      }
      function validFlags(value, known) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
        var keys = Object.keys(value);
        for (var j = 0; j < keys.length; j++) if (known.indexOf(keys[j]) < 0 || typeof value[keys[j]] !== 'boolean') return false;
        return true;
      }
      if (!validFlags(data.chests, ids(CHESTS)) || !validFlags(data.puzzles, ids(PUZZLES)) ||
          !validFlags(data.enemies, ids(ENEMIES)) || !validFlags(data.locks, ids(LOCKS))) return false;
      location = data.location; stack = copy(data.stack); coins = data.coins.slice(); inventory = data.inventory.slice();
      chests = emptyFlags(CHESTS); puzzles = emptyFlags(PUZZLES); enemies = emptyFlags(ENEMIES); locks = emptyFlags(LOCKS);
      [chests,puzzles,enemies,locks].forEach(function (dst, n) {
        var src = [data.chests,data.puzzles,data.enemies,data.locks][n];
        Object.keys(src).forEach(function (k) { dst[k] = src[k]; });
      });
      events.length = 0; puzzleProgress = {}; return true;
    }
    function reset() {
      location = 'island'; stack = []; coins = []; inventory = [];
      chests = emptyFlags(CHESTS); puzzles = emptyFlags(PUZZLES); enemies = emptyFlags(ENEMIES); locks = emptyFlags(LOCKS);
      events.length = 0; puzzleProgress = {};
    }
    function drainEvents() { var out = events.slice(); events.length = 0; return out; }
    return { state: state, save: save, load: load, reset: reset, enter: enter, exit: exit, nearbyExit: nearbyExit, interact: interact,
      collectCoin: collectCoin, openChest: openChest, solvePuzzle: solvePuzzle, inputPuzzle: inputPuzzle,
      defeatEnemy: defeatEnemy, unlock: unlock, hasItem: function (id) { return inventory.indexOf(id) >= 0; },
      drainEvents: drainEvents, definitions: function () { return { locations: copy(LOCATIONS), coins: copy(COINS), chests: copy(CHESTS), puzzles: copy(PUZZLES), enemies: copy(ENEMIES), locks: copy(LOCKS) }; } };
  }
  root.little_adventureExpansion = { create: create, validateSave: function (data) { var game = create(); return game.load(data); } };
})(window);
