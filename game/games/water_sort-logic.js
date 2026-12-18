/* Башта боја — pure water-sort rules and deterministic stage generation. */
(function (root) {
  'use strict';

  var CAPACITY = 4;
  var LEVELS = 12;
  var BASE_SEED = 0x51A7;
  var PALETTE = [
    { id: 'coral', name: 'корална', genitive: 'коралне', hex: '#E86D67', mark: '●', pattern: 'dots', markColor: '#FFFDF7' },
    { id: 'amber', name: 'жута', genitive: 'жуте', hex: '#E9B44C', mark: '◆', pattern: 'diamonds', markColor: '#493C2A' },
    { id: 'leaf', name: 'зелена', genitive: 'зелене', hex: '#68A879', mark: '✦', pattern: 'stars', markColor: '#FFFDF7' },
    { id: 'sky', name: 'плава', genitive: 'плаве', hex: '#5CA6C9', mark: '≋', pattern: 'waves', markColor: '#FFFDF7' },
    { id: 'iris', name: 'љубичаста', genitive: 'љубичасте', hex: '#8E7CC3', mark: '◉', pattern: 'rings', markColor: '#FFFDF7' },
    { id: 'berry', name: 'ружичаста', genitive: 'ружичасте', hex: '#C86E9A', mark: '▲', pattern: 'stripes', markColor: '#FFFDF7' }
  ];

  function cloneTubes(tubes) {
    return tubes.map(function (tube) { return tube.slice(); });
  }

  function normalizeLevel(level) {
    var n = Math.floor(Number(level) || 1);
    return Math.max(1, Math.min(LEVELS, n));
  }

  function colorCountForLevel(level) {
    return Math.min(3 + Math.floor((normalizeLevel(level) - 1) / 3), PALETTE.length);
  }

  function topGroup(tube) {
    if (!tube || tube.length === 0) return { color: null, count: 0 };
    var color = tube[tube.length - 1];
    var count = 1;
    for (var i = tube.length - 2; i >= 0 && tube[i] === color; i--) count++;
    return { color: color, count: count };
  }

  function canPour(tubes, from, to) {
    if (!Array.isArray(tubes) || from === to || from < 0 || to < 0 || from >= tubes.length || to >= tubes.length) return false;
    var source = tubes[from];
    var target = tubes[to];
    if (!source || !target || source.length === 0 || target.length >= CAPACITY) return false;
    var color = source[source.length - 1];
    return target.length === 0 || target[target.length - 1] === color;
  }

  function pour(tubes, from, to) {
    if (!canPour(tubes, from, to)) return null;
    var next = cloneTubes(tubes);
    var source = next[from];
    var target = next[to];
    var group = topGroup(source);
    var amount = Math.min(group.count, CAPACITY - target.length);
    for (var i = 0; i < amount; i++) target.push(source.pop());
    return { tubes: next, moved: amount, color: group.color };
  }

  function legalMoves(tubes) {
    var moves = [];
    for (var from = 0; from < tubes.length; from++) {
      if (!tubes[from].length) continue;
      for (var to = 0; to < tubes.length; to++) {
        if (canPour(tubes, from, to)) moves.push({ from: from, to: to });
      }
    }
    return moves;
  }

  function isSolved(tubes, colorCount) {
    var full = 0;
    var seen = Object.create(null);
    for (var i = 0; i < tubes.length; i++) {
      var tube = tubes[i];
      if (tube.length === 0) continue;
      if (tube.length !== CAPACITY) return false;
      for (var j = 1; j < tube.length; j++) if (tube[j] !== tube[0]) return false;
      if (seen[tube[0]]) return false;
      seen[tube[0]] = true;
      full++;
    }
    return full === colorCount;
  }

  function mixedTubeCount(tubes) {
    return tubes.reduce(function (count, tube) {
      return count + (new Set(tube).size > 1 ? 1 : 0);
    }, 0);
  }

  function makeRandom(seed) {
    var state = seed >>> 0;
    return function () {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function replay(tubes, solution) {
    var board = cloneTubes(tubes);
    for (var i = 0; i < solution.length; i++) {
      var result = pour(board, solution[i].from, solution[i].to);
      if (!result) return null;
      board = result.tubes;
    }
    return board;
  }

  function createStage(level, seedOverride) {
    level = normalizeLevel(level);
    var colors = colorCountForLevel(level);
    var activeCount = colors + 2;
    var desiredMoves = 10 + (level - 1) * 3;

    for (var attempt = 0; attempt < 40; attempt++) {
      var seed = (seedOverride == null ? BASE_SEED + level * 1009 : Number(seedOverride)) + attempt * 7919;
      seed = seed >>> 0;
      var random = makeRandom(seed);
      var tubes = [];
      for (var c = 0; c < colors; c++) tubes.push([PALETTE[c].id, PALETTE[c].id, PALETTE[c].id, PALETTE[c].id]);
      for (var empty = 0; empty < 4; empty++) tubes.push([]);
      var reverseMoves = [];
      var donors = [];
      for (var d = 0; d < colors; d++) donors.push(d);

      /* Consume the two working empties with partial, reversible transfers.
         Two additional empty vases are reserved and remain available in play. */
      for (var first = 0; first < 2; first++) {
        var donorPick = Math.floor(random() * donors.length);
        var donor = donors.splice(donorPick, 1)[0];
        var amount = 1 + Math.floor(random() * 3);
        var color = tubes[donor][tubes[donor].length - 1];
        for (var unit = 0; unit < amount; unit++) tubes[donor].pop();
        var target = colors + first;
        for (var add = 0; add < amount; add++) tubes[target].push(color);
        reverseMoves.push({ from: target, to: donor });
      }

      for (var step = 0; step < desiredMoves; step++) {
        var candidates = [];
        for (var sourceIndex = 0; sourceIndex < activeCount; sourceIndex++) {
          if (!tubes[sourceIndex].length) continue;
          var top = topGroup(tubes[sourceIndex]);
          if (top.count < 2) continue;
          for (var targetIndex = 0; targetIndex < activeCount; targetIndex++) {
            if (targetIndex === sourceIndex || tubes[targetIndex].length >= CAPACITY) continue;
            if (tubes[targetIndex].length && tubes[targetIndex][tubes[targetIndex].length - 1] === top.color) continue;
            var maxAmount = Math.min(top.count - 1, CAPACITY - tubes[targetIndex].length);
            if (maxAmount > 0) candidates.push({ from: sourceIndex, to: targetIndex, max: maxAmount });
          }
        }
        if (!candidates.length) break;
        var chosen = candidates[Math.floor(random() * candidates.length)];
        var moved = 1 + Math.floor(random() * chosen.max);
        var movedColor = tubes[chosen.from][tubes[chosen.from].length - 1];
        for (var pop = 0; pop < moved; pop++) tubes[chosen.from].pop();
        for (var push = 0; push < moved; push++) tubes[chosen.to].push(movedColor);
        reverseMoves.push({ from: chosen.to, to: chosen.from });
      }

      var solution = reverseMoves.slice().reverse();
      var emptyCount = tubes.filter(function (tube) { return tube.length === 0; }).length;
      var mixedCount = mixedTubeCount(tubes);
      if (emptyCount !== 2 || mixedCount < 2 || isSolved(tubes, colors)) continue;
      var solvedBoard = replay(tubes, solution);
      if (!solvedBoard || !isSolved(solvedBoard, colors)) continue;

      return {
        level: level,
        colorCount: colors,
        capacity: CAPACITY,
        seed: seed,
        tubes: cloneTubes(tubes),
        solution: solution,
        mixedTubeCount: mixedCount,
        emptyCount: emptyCount
      };
    }
    throw new Error('Could not create a valid deterministic water-sort stage ' + level);
  }

  var api = {
    CAPACITY: CAPACITY,
    LEVELS: LEVELS,
    PALETTE: PALETTE,
    cloneTubes: cloneTubes,
    normalizeLevel: normalizeLevel,
    colorCountForLevel: colorCountForLevel,
    topGroup: topGroup,
    canPour: canPour,
    pour: pour,
    legalMoves: legalMoves,
    isSolved: isSolved,
    mixedTubeCount: mixedTubeCount,
    createStage: createStage
  };

  if (root) root.waterSortLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
}(typeof window !== 'undefined' ? window : null));
