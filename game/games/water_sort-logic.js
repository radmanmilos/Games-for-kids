/* Башта боја — deterministic garden stages and colour-locked flower-vase rules. */
(function (root) {
  'use strict';

  var CAPACITY = 4;
  var LEVELS = 16;
  var BASE_SEED = 0x51A7;
  var PALETTE = [
    { id: 'coral', name: 'корална', genitive: 'коралне', accusative: 'коралну', hex: '#E86D67', mark: '●', pattern: 'dots', markColor: '#FFFDF7' },
    { id: 'amber', name: 'жута', genitive: 'жуте', accusative: 'жуту', hex: '#E9B44C', mark: '◆', pattern: 'diamonds', markColor: '#493C2A' },
    { id: 'leaf', name: 'зелена', genitive: 'зелене', accusative: 'зелену', hex: '#68A879', mark: '✦', pattern: 'stars', markColor: '#FFFDF7' },
    { id: 'sky', name: 'плава', genitive: 'плаве', accusative: 'плаву', hex: '#5CA6C9', mark: '≋', pattern: 'waves', markColor: '#FFFDF7' },
    { id: 'iris', name: 'љубичаста', genitive: 'љубичасте', accusative: 'љубичасту', hex: '#8E7CC3', mark: '◉', pattern: 'rings', markColor: '#FFFDF7' },
    { id: 'berry', name: 'ружичаста', genitive: 'ружичасте', accusative: 'ружичасту', hex: '#C86E9A', mark: '▲', pattern: 'stripes', markColor: '#FFFDF7' }
  ];
  var CHAPTERS = [
    { id: 'meadow', name: 'Јутарња ливада', subtitle: 'Капи росе буде боје.', start: 1, end: 4 },
    { id: 'butterfly', name: 'Стакленик лептира', subtitle: 'Крила лептира чувају тајне.', start: 5, end: 8 },
    { id: 'moonpond', name: 'Месечев рибњак', subtitle: 'Месечина светлуца на води.', start: 9, end: 12 },
    { id: 'starflower', name: 'Врт звезданог цвећа', subtitle: 'Последње боје буде звезде.', start: 13, end: 16 }
  ];

  function cloneTubes(tubes) {
    return tubes.map(function (tube) { return tube.slice(); });
  }

  function normalizeLevel(level) {
    var n = Math.floor(Number(level) || 1);
    return Math.max(1, Math.min(LEVELS, n));
  }

  function colorCountForLevel(level) {
    return Math.min(3 + Math.floor((normalizeLevel(level) - 1) / 4), PALETTE.length);
  }

  function chapterForLevel(level) {
    var n = normalizeLevel(level);
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (n >= CHAPTERS[i].start && n <= CHAPTERS[i].end) return CHAPTERS[i];
    }
    return CHAPTERS[0];
  }

  function goalBottleForLevel(level, colorCount) {
    var n = normalizeLevel(level);
    if (n % 4 !== 0) return null;
    return { tubeIndex: colorCount, color: PALETTE[colorCount - 1].id };
  }

  function topGroup(tube) {
    if (!tube || tube.length === 0) return { color: null, count: 0 };
    var color = tube[tube.length - 1];
    var count = 1;
    for (var i = tube.length - 2; i >= 0 && tube[i] === color; i--) count++;
    return { color: color, count: count };
  }

  function canPour(tubes, from, to, goalBottle) {
    if (!Array.isArray(tubes) || from === to || from < 0 || to < 0 || from >= tubes.length || to >= tubes.length) return false;
    var source = tubes[from];
    var target = tubes[to];
    if (!source || !target || source.length === 0 || target.length >= CAPACITY) return false;
    var color = source[source.length - 1];
    if (goalBottle && to === goalBottle.tubeIndex && color !== goalBottle.color) return false;
    return target.length === 0 || target[target.length - 1] === color;
  }

  function pour(tubes, from, to, goalBottle) {
    if (!canPour(tubes, from, to, goalBottle)) return null;
    var next = cloneTubes(tubes);
    var source = next[from];
    var target = next[to];
    var group = topGroup(source);
    var amount = Math.min(group.count, CAPACITY - target.length);
    for (var i = 0; i < amount; i++) target.push(source.pop());
    return { tubes: next, moved: amount, color: group.color };
  }

  function legalMoves(tubes, goalBottle) {
    var moves = [];
    for (var from = 0; from < tubes.length; from++) {
      if (!tubes[from].length) continue;
      for (var to = 0; to < tubes.length; to++) {
        if (canPour(tubes, from, to, goalBottle)) moves.push({ from: from, to: to });
      }
    }
    return moves;
  }

  function isSolved(tubes, colorCount, goalBottle) {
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
    if (goalBottle) {
      var goal = tubes[goalBottle.tubeIndex];
      if (!goal || goal.length !== CAPACITY || goal.some(function (id) { return id !== goalBottle.color; })) return false;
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

  function replay(tubes, solution, goalBottle) {
    var board = cloneTubes(tubes);
    for (var i = 0; i < solution.length; i++) {
      var result = pour(board, solution[i].from, solution[i].to, goalBottle);
      if (!result) return null;
      board = result.tubes;
    }
    return board;
  }

  function createStage(level, seedOverride) {
    level = normalizeLevel(level);
    var colors = colorCountForLevel(level);
    var activeCount = colors + 2;
    var desiredMoves = 12 + (level - 1) * 2;
    var goalBottle = goalBottleForLevel(level, colors);

    for (var attempt = 0; attempt < 60; attempt++) {
      var seed = (seedOverride == null ? BASE_SEED + level * 1009 : Number(seedOverride)) + attempt * 7919;
      seed = seed >>> 0;
      var random = makeRandom(seed);
      var tubes = [];
      var reverseMoves = [];
      var donors = [];

      if (goalBottle) {
        /* In the solved board the flower bottle owns all four units of its colour.
           Scrambling first pours some of those units into a neighbouring empty vase. */
        for (var c = 0; c < colors - 1; c++) {
          tubes.push([PALETTE[c].id, PALETTE[c].id, PALETTE[c].id, PALETTE[c].id]);
          donors.push(c);
        }
        tubes.push([]);
        tubes.push([goalBottle.color, goalBottle.color, goalBottle.color, goalBottle.color]);
        for (var reserve = 0; reserve < 3; reserve++) tubes.push([]);

        var goalAmount = 1 + Math.floor(random() * 3);
        for (var goalPop = 0; goalPop < goalAmount; goalPop++) tubes[goalBottle.tubeIndex].pop();
        for (var goalPush = 0; goalPush < goalAmount; goalPush++) tubes[goalBottle.tubeIndex - 1].push(goalBottle.color);
        reverseMoves.push({ from: goalBottle.tubeIndex - 1, to: goalBottle.tubeIndex });

        var donor = donors.splice(Math.floor(random() * donors.length), 1)[0];
        var amount = 1 + Math.floor(random() * 3);
        var color = tubes[donor][tubes[donor].length - 1];
        for (var unit = 0; unit < amount; unit++) tubes[donor].pop();
        for (var add = 0; add < amount; add++) tubes[colors + 1].push(color);
        reverseMoves.push({ from: colors + 1, to: donor });
      } else {
        for (var c = 0; c < colors; c++) {
          tubes.push([PALETTE[c].id, PALETTE[c].id, PALETTE[c].id, PALETTE[c].id]);
          donors.push(c);
        }
        for (var empty = 0; empty < 4; empty++) tubes.push([]);

        /* Consume two working empties with partial, reversible transfers.
           Two additional empty vases remain available throughout play. */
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
      }

      for (var step = 0; step < desiredMoves; step++) {
        var candidates = [];
        for (var sourceIndex = 0; sourceIndex < activeCount; sourceIndex++) {
          if (!tubes[sourceIndex].length) continue;
          var top = topGroup(tubes[sourceIndex]);
          if (top.count < 2) continue;
          for (var targetIndex = 0; targetIndex < activeCount; targetIndex++) {
            if (targetIndex === sourceIndex || tubes[targetIndex].length >= CAPACITY) continue;
            if (goalBottle && targetIndex === goalBottle.tubeIndex && top.color !== goalBottle.color) continue;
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
      if (emptyCount !== 2 || mixedCount < 2 || isSolved(tubes, colors, goalBottle)) continue;
      var solvedBoard = replay(tubes, solution, goalBottle);
      if (!solvedBoard || !isSolved(solvedBoard, colors, goalBottle)) continue;

      return {
        level: level,
        colorCount: colors,
        capacity: CAPACITY,
        seed: seed,
        chapter: chapterForLevel(level),
        goalBottle: goalBottle,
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
    CHAPTERS: CHAPTERS,
    cloneTubes: cloneTubes,
    normalizeLevel: normalizeLevel,
    colorCountForLevel: colorCountForLevel,
    chapterForLevel: chapterForLevel,
    goalBottleForLevel: goalBottleForLevel,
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
