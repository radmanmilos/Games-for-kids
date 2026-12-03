/* EX-01 deterministic location, inventory, chest, puzzle and enemy persistence tests. */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'game', 'games', 'little_adventure-expansion.js'), 'utf8');
const win = {};
new Function('window', src)(win);
const api = win.little_adventureExpansion;
let fails = 0, passes = 0;
function check(name, ok, detail) {
  if (ok) { passes++; console.log('PASS ' + name); }
  else { fails++; console.log('FAIL ' + name + (detail ? ' [' + detail + ']' : '')); }
}
const g = api.create();
check('starts in overworld', g.state().location === 'island');
check('cannot enter an unknown door', g.enter('missing') === false);
check('nearby exit detection requires proximity', !g.nearbyExit(0,0) && g.nearbyExit(13,-2).id === 'door_baker');
check('enters a house as a distinct location', g.enter('door_baker').location === 'house_baker');
check('return stack restores the island', g.exit().location === 'island');
check('position-based interaction enters a house', g.interact(13,-2).location === 'house_baker' && g.interact(16,-1).location === 'island');
check('coin collection increments exactly once', g.collectCoin('coin_village_01') && !g.collectCoin('coin_village_01') && g.state().coins === 1);
check('coins cannot be collected from the wrong location', !g.collectCoin('coin_baker_01'));
g.enter('door_baker');
check('house chest awards brass key once', g.openChest('chest_baker').id === 'brass_key' && !g.openChest('chest_baker') && g.hasItem('brass_key'));
check('puzzle rejects incorrect answer', !g.solvePuzzle('baker_colors','red-blue-yellow'));
check('puzzle rewards correct solution once', g.solvePuzzle('baker_colors','blue-red-yellow') && !g.solvePuzzle('baker_colors','blue-red-yellow') && g.hasItem('attic_token'));
check('enemy defeat is one-shot and location-scoped', g.defeatEnemy('village_mossling') === false);
g.exit(); g.enter('cave_mouth');
check('cave enemy puffs once', g.defeatEnemy('cave_bat') && !g.defeatEnemy('cave_bat'));
check('cave passage requires the brass key', !g.enter('deep_passage') && g.unlock('cave_iron_door') && g.enter('deep_passage').location === 'cave_depths');
const saved = g.save();
const restored = api.create();
check('save round-trip preserves location, coins, keys, chests, puzzles and defeated enemies', restored.load(saved) &&
  restored.state().location === 'cave_depths' && restored.state().coins === 1 &&
  restored.hasItem('brass_key') && restored.state().chests.chest_baker &&
  restored.state().puzzles.baker_colors && restored.state().defeatedEnemies.cave_bat);
check('old v1 game save without expansion data defaults safely', api.create().load(null));
const before = JSON.stringify(restored.save());
check('invalid location rejected without mutating current state', !restored.load(Object.assign({}, saved, { location:'unknown_room' })) && JSON.stringify(restored.save()) === before);
check('duplicate and unknown coin IDs rejected', !restored.load(Object.assign({}, saved, { coins:['coin_village_01','coin_village_01'] })) &&
  !restored.load(Object.assign({}, saved, { coins:['counterfeit_coin'] })));
check('invalid puzzle/chest/enemy IDs rejected', !restored.load(Object.assign({}, saved, { puzzles:{ unknown:true } })) &&
  !restored.load(Object.assign({}, saved, { chests:{ unknown:true } })) &&
  !restored.load(Object.assign({}, saved, { enemies:{ unknown:true } })));
const castleGame = api.create();
castleGame.enter('castle_gate');
check('castle great hall is locked without royal key', !castleGame.enter('great_hall'));
castleGame.openChest('chest_courtyard');
check('royal key unlocks castle great hall', castleGame.unlock('castle_inner_gate') && castleGame.enter('great_hall').location === 'castle_hall');
check('door exits are defined and connect to known locations', Object.keys(g.definitions().locations).every(id =>
  g.definitions().locations[id].exits.every(exit => !!g.definitions().locations[exit.to])));

const bonusGame = api.create();
bonusGame.enter('door_tinker');
bonusGame.openChest('chest_tinker');
const bonusSave = bonusGame.save();
const bonusLoad = api.create();
check('coin rewards from chests survive save/load', bonusLoad.load(bonusSave) && bonusLoad.state().coins === 5);
check('return stack rejects excessive depth and non-finite coordinates', !bonusLoad.load(Object.assign({}, bonusSave, { stack: new Array(13).fill({ location:'island', spawn:[0,0] }) })) &&
  !bonusLoad.load(Object.assign({}, bonusSave, { stack:[{ location:'island', spawn:[Infinity,0] }] })));

const puzzleGame = api.create();
puzzleGame.enter('door_baker');
check('puzzle rejects invalid symbols', puzzleGame.inputPuzzle('baker_colors','moon') === false);
check('wrong puzzle symbol resets sequence', puzzleGame.inputPuzzle('baker_colors','red').status === 'reset' && puzzleGame.state().puzzleProgress.baker_colors.length === 0);
check('puzzle accepts sequence with progress feedback', puzzleGame.inputPuzzle('baker_colors','blue').status === 'progress' && puzzleGame.inputPuzzle('baker_colors','red').status === 'progress');
check('puzzle solves and awards item at final symbol', puzzleGame.inputPuzzle('baker_colors','yellow').status === 'solved' && puzzleGame.hasItem('attic_token') && puzzleGame.state().puzzles.baker_colors);

const defs = g.definitions();
const knownLocations = Object.keys(defs.locations);
const contentLists = [defs.coins, defs.chests, defs.puzzles, defs.enemies, defs.locks];
const contentIntegrity = contentLists.every(list => list.every(item => knownLocations.includes(item.location))) &&
  contentLists.every(list => new Set(list.map(item => item.id)).size === list.length);
check('all authored expansion content has unique IDs and valid locations', contentIntegrity);
const supportedRoles = ['mossling','bat','stone_guardian','scout','armored_guard','wisp'];
check('each enemy uses a supported visual role', defs.enemies.every(enemy => supportedRoles.includes(enemy.role)));

const revisit = api.create();
revisit.enter('cave_mouth');
revisit.defeatEnemy('cave_bat');
const defeatedSave = revisit.save();
revisit.exit();
revisit.enter('cave_mouth');
check('defeated enemy stays absent after leaving and re-entering', revisit.state().defeatedEnemies.cave_bat && !revisit.defeatEnemy('cave_bat'));
const defeatedRestore = api.create();
check('defeated enemy remains absent after save/load', defeatedRestore.load(defeatedSave) &&
  defeatedRestore.state().defeatedEnemies.cave_bat && !defeatedRestore.defeatEnemy('cave_bat'));

console.log('little_adventure_expansion_logic_smoke: ' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
