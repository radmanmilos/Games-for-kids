/* Pure Node regression tests for Башта боја puzzle logic and stage solvability. */
'use strict';
const logic = require('../game/games/water_sort-logic.js');
let passed = 0;
let failed = 0;
function check(name, ok, detail) {
  if (ok) { passed++; console.log('PASS ' + name); }
  else { failed++; console.error('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

for (let level = 1; level <= logic.LEVELS; level++) {
  const stage = logic.createStage(level);
  const again = logic.createStage(level);
  const expectedColors = logic.colorCountForLevel(level);
  check('level ' + level + ' uses the planned colour band', stage.colorCount === expectedColors);
  check('level ' + level + ' has two empty vases', stage.emptyCount === 2 && stage.tubes.filter(t => t.length === 0).length === 2);
  check('level ' + level + ' begins mixed and unsolved', stage.mixedTubeCount >= 2 && !logic.isSolved(stage.tubes, expectedColors));
  check('level ' + level + ' contains exactly four units of every colour',
    logic.PALETTE.slice(0, expectedColors).every(c => stage.tubes.reduce((n, t) => n + t.filter(x => x === c.id).length, 0) === logic.CAPACITY));
  check('level ' + level + ' has Serbian genitive palette labels', logic.PALETTE.slice(0, expectedColors).every(c => !!c.genitive));
  check('level ' + level + ' is deterministic', JSON.stringify(stage.tubes) === JSON.stringify(again.tubes) && JSON.stringify(stage.solution) === JSON.stringify(again.solution));
  let board = logic.cloneTubes(stage.tubes);
  let legal = true;
  for (const move of stage.solution) {
    const result = logic.pour(board, move.from, move.to);
    if (!result) { legal = false; break; }
    board = result.tubes;
  }
  check('level ' + level + ' recorded solution is legal and reaches the solved state',
    legal && logic.isSolved(board, expectedColors), 'solution moves=' + stage.solution.length);
}

const sample = [['red', 'blue', 'blue'], ['blue', 'blue', 'blue'], [], []];
const moved = logic.pour(sample, 0, 1);
check('pour transfers only the contiguous top group into a matching top', !!moved && moved.moved === 1 && moved.tubes[0].join(',') === 'red,blue' && moved.tubes[1].join(',') === 'blue,blue,blue,blue');
check('pour does not mutate the original board', sample[0].join(',') === 'red,blue,blue' && sample[1].join(',') === 'blue,blue,blue');
check('empty source is rejected', logic.pour([[], [], []], 0, 1) === null);
check('same source and destination are rejected', logic.pour([['red'], []], 0, 0) === null);
check('mismatched destination top is rejected', logic.pour([['red'], ['blue']], 0, 1) === null);
check('full destination is rejected', logic.pour([['red'], ['red', 'red', 'red', 'red']], 0, 1) === null);
check('a solved board requires full monochrome vases for every colour',
  logic.isSolved([['red', 'red', 'red', 'red'], ['blue', 'blue', 'blue', 'blue'], []], 2));
check('duplicate full vases of the same colour are not a solved board',
  !logic.isSolved([['red', 'red', 'red', 'red'], ['red', 'red', 'red', 'red'], []], 2));

console.log('\nwater_sort_logic_smoke: ' + passed + ' passed, ' + failed + ' failed');
if (failed) process.exitCode = 1;
