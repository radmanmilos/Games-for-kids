(function () {
  'use strict';

  var logic = window.waterSortLogic;
  var STORAGE_KEY = 'waterSortSave';
  var currentLevel = 1;
  var furthestCompleted = 0;
  var stage = null;
  var board = [];
  var initialBoard = [];
  var history = [];
  var selected = -1;
  var won = false;
  var started = false;
  var boardEl, levelEl, feedbackEl, undoEl, restartEl, nextEl, chapterEl, chapterSubtitleEl, progressEl, hintEl, winEl, hintTimer = 0;

  function cloneBoard(value) {
    return logic.cloneTubes(value);
  }

  function readSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || data.v !== 1) return null;
      return {
        currentLevel: logic.normalizeLevel(data.currentLevel),
        furthestCompleted: Math.max(0, Math.min(logic.LEVELS, Math.floor(Number(data.furthestCompleted) || 0))),
        completed: data.completed === true
      };
    } catch (_) {
      return null;
    }
  }

  function writeSave(completed) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        v: 1,
        currentLevel: currentLevel,
        furthestCompleted: furthestCompleted,
        completed: completed === true
      }));
    } catch (_) { /* In-memory play remains complete when storage is unavailable. */ }
  }

  function setFeedback(message, kind) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message || '';
    feedbackEl.classList.toggle('is-good', kind === 'good');
    feedbackEl.classList.toggle('is-soft', kind === 'soft');
  }

  function paletteEntry(id) {
    for (var i = 0; i < logic.PALETTE.length; i++) {
      if (logic.PALETTE[i].id === id) return logic.PALETTE[i];
    }
    return logic.PALETTE[0];
  }

  function tubeLabel(index, tube) {
    if (!tube.length) return 'Боца ' + (index + 1) + ', празна.';
    var counts = {};
    tube.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var parts = Object.keys(counts).map(function (id) {
      var color = paletteEntry(id);
      var amount = counts[id];
      var plural = amount === 1 ? 'слој' : (amount >= 2 && amount <= 4 ? 'слоја' : 'слојева');
      return amount + ' ' + plural + ' ' + color.genitive + ' боје';
    });
    var top = paletteEntry(tube[tube.length - 1]);
    return 'Боца ' + (index + 1) + ', ' + parts.join(', ') + '. На врху је ' + top.name + ' боја.';
  }

  function isCompleteTube(tube) {
    if (tube.length !== logic.CAPACITY) return false;
    for (var i = 1; i < tube.length; i++) if (tube[i] !== tube[0]) return false;
    return true;
  }

  function makeLiquid(id, arriving) {
    var spec = paletteEntry(id);
    var layer = document.createElement('span');
    layer.className = 'ws-liquid' + (arriving ? ' is-arriving' : '');
    layer.dataset.pattern = spec.pattern;
    layer.style.setProperty('--ws-liquid', spec.hex);
    layer.style.setProperty('--ws-mark', spec.markColor);
    var mark = document.createElement('span');
    mark.className = 'ws-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = spec.mark;
    layer.appendChild(mark);
    return layer;
  }


  function animatePour(from, to, color) {
    if (!boardEl || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var source = boardEl.querySelector('.ws-tube[data-index="' + from + '"]');
    var target = boardEl.querySelector('.ws-tube[data-index="' + to + '"]');
    if (!source || !target) return;
    source.classList.add('is-pouring');
    target.classList.add('is-receiving');
    var a = source.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    var root = boardEl.getBoundingClientRect();
    var x2 = b.left + b.width * .50 - root.left;
    var x1 = a.left + a.width * (x2 >= a.left + a.width / 2 - root.left ? .82 : .18) - root.left;
    var y1 = a.top + a.height * .13 - root.top;
    var y2 = b.top + b.height * .24 - root.top;
    source.style.setProperty('--ws-pour-tilt', x2 >= x1 ? '28deg' : '-28deg');
    var lift = Math.max(72, Math.min(140, Math.abs(x2 - x1) * .24));
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    path.setAttribute('viewBox', '0 0 ' + Math.max(1, root.width) + ' ' + Math.max(1, root.height));
    path.setAttribute('preserveAspectRatio', 'none');
    path.classList.add('ws-pour-svg');
    path.setAttribute('aria-hidden', 'true');
    var curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    curve.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' Q ' + ((x1 + x2) / 2) + ' ' + (Math.min(y1, y2) - lift) + ' ' + x2 + ' ' + y2);
    curve.setAttribute('pathLength', '1');
    curve.setAttribute('stroke', paletteEntry(color).hex);
    curve.setAttribute('class', 'ws-pour-curve');
    path.appendChild(curve);
    var highlight = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    highlight.setAttribute('d', curve.getAttribute('d'));
    highlight.setAttribute('pathLength', '1');
    highlight.setAttribute('class', 'ws-pour-highlight');
    path.appendChild(highlight);
    for (var dropIndex = 0; dropIndex < 3; dropIndex++) {
      var drop = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      drop.setAttribute('class', 'ws-pour-drop');
      drop.setAttribute('r', dropIndex === 1 ? '5.5' : '4.5');
      drop.setAttribute('fill', paletteEntry(color).hex);
      drop.setAttribute('stroke', 'rgba(255,255,255,.96)');
      drop.setAttribute('stroke-width', '2');
      var motion = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
      motion.setAttribute('dur', '1.05s');
      motion.setAttribute('begin', (dropIndex * .18) + 's');
      motion.setAttribute('repeatCount', 'indefinite');
      motion.setAttribute('rotate', 'auto');
      motion.setAttribute('path', curve.getAttribute('d'));
      drop.appendChild(motion);
      path.appendChild(drop);
    }
    var ripple = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    ripple.setAttribute('d', curve.getAttribute('d'));
    ripple.setAttribute('class', 'ws-pour-ripple');
    path.appendChild(ripple);
    boardEl.appendChild(path);
    window.setTimeout(function () {
      source.classList.remove('is-pouring');
      target.classList.remove('is-receiving');
      if (path.parentNode) path.parentNode.removeChild(path);
    }, 1400);
  }

  function animateBloom(index, color) {
    if (!boardEl || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var source = boardEl.querySelector('.ws-tube[data-index="' + index + '"]');
    if (!source) return;
    var moves = logic.legalMoves(board, stage && stage.goalBottle);
    if (!moves.length) return;
    var target = boardEl.querySelector('.ws-tube[data-index="' + moves[0].to + '"]');
    if (!target) return;
    var root = boardEl.getBoundingClientRect();
    var a = source.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    var firefly = document.createElement('span');
    firefly.className = 'ws-pollinator';
    firefly.setAttribute('aria-hidden', 'true');
    firefly.textContent = '✦';
    firefly.style.left = (a.left + a.width / 2 - root.left) + 'px';
    firefly.style.top = (a.top + a.height * .18 - root.top) + 'px';
    firefly.style.setProperty('--ws-flight-x', (b.left + b.width / 2 - a.left - a.width / 2) + 'px');
    firefly.style.setProperty('--ws-flight-y', (b.top + b.height * .2 - a.top - a.height * .18) + 'px');
    firefly.style.setProperty('--ws-pollinator-color', paletteEntry(color).hex);
    boardEl.appendChild(firefly);
    window.setTimeout(function () { if (firefly.parentNode) firefly.parentNode.removeChild(firefly); }, 1250);
  }

  function animateWrong(index) {
    if (!boardEl) return;
    var target = boardEl.querySelector('.ws-tube[data-index="' + index + '"]');
    if (!target) return;
    target.classList.remove('is-wrong');
    void target.offsetWidth;
    target.classList.add('is-wrong');
    boardEl.classList.remove('ws-board--shake');
    void boardEl.offsetWidth;
    boardEl.classList.add('ws-board--shake');
    window.setTimeout(function () {
      target.classList.remove('is-wrong');
      boardEl.classList.remove('ws-board--shake');
    }, 430);
  }

  function animateWin() {
    if (!boardEl || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var symbols = ['✦', '✧', '❀', '✿', '•', '✦', '✧', '❋'];
    for (var i = 0; i < 18; i++) {
      var spark = document.createElement('span');
      spark.className = 'ws-win-spark';
      spark.setAttribute('aria-hidden', 'true');
      spark.textContent = symbols[i % symbols.length];
      spark.style.left = (12 + (i * 37) % 76) + '%';
      spark.style.top = (28 + (i * 19) % 42) + '%';
      spark.style.animationDelay = (i % 6) * 35 + 'ms';
      spark.style.color = i % 2 ? '#D89B43' : '#6DAD83';
      boardEl.appendChild(spark);
      window.setTimeout(function (node) {
        return function () { if (node.parentNode) node.parentNode.removeChild(node); };
      }(spark), 1150);
    }
  }

  function showHint() {
    var moves = logic.legalMoves(board, stage && stage.goalBottle);
    if (!moves.length) {
      setFeedback('Пробај да вратиш последњи потез или почни поново.', 'soft');
      return;
    }
    moves.sort(function (a, b) {
      var score = function (move) {
        var target = board[move.to];
        var source = board[move.from];
        var top = source[source.length - 1];
        var value = 0;
        if (stage.goalBottle && move.to === stage.goalBottle.tubeIndex) value += 8;
        if (target.length === 3 && target.every(function (id) { return id === top; })) value += 6;
        if (target.length > 0) value += 2;
        if (target.length === 0) value += 1;
        return value;
      };
      return score(b) - score(a);
    });
    var move = moves[0];
    var source = boardEl.querySelector('.ws-tube[data-index="' + move.from + '"]');
    var target = boardEl.querySelector('.ws-tube[data-index="' + move.to + '"]');
    if (hintTimer) window.clearTimeout(hintTimer);
    boardEl.querySelectorAll('.is-hint-source,.is-hint-target').forEach(function (node) {
      node.classList.remove('is-hint-source', 'is-hint-target');
    });
    if (source) source.classList.add('is-hint-source');
    if (target) target.classList.add('is-hint-target');
    setFeedback('Пробај да сипаш из боце ' + (move.from + 1) + ' у боцу ' + (move.to + 1) + '.', 'good');
    hintTimer = window.setTimeout(function () {
      if (source) source.classList.remove('is-hint-source');
      if (target) target.classList.remove('is-hint-target');
      hintTimer = 0;
    }, 1900);
  }

  function renderBoard(arrivingIndex) {
    boardEl.innerHTML = '';
    board.forEach(function (tube, index) {
      var isGoal = !!(stage && stage.goalBottle && stage.goalBottle.tubeIndex === index);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'ws-tube' + (selected === index ? ' is-selected' : '') + (isCompleteTube(tube) ? ' is-complete' : '') + (isGoal ? ' is-goal' : '');
      button.dataset.index = String(index);
      button.setAttribute('aria-pressed', selected === index ? 'true' : 'false');
      var vesselLabel = isGoal ? ' Бокал у облику мачке.' : ' Ваза у облику ' + ['цвета', 'амфоре', 'луковице', 'кристала', 'фењера'][(index + currentLevel - 1) % 5] + '.';
      button.setAttribute('aria-label', tubeLabel(index, tube) + vesselLabel + (isGoal ? ' Прима само ' + paletteEntry(stage.goalBottle.color).accusative + ' боју.' : ''));
      button.setAttribute('aria-describedby', 'ws-instruction');
      var vase = document.createElement('span');
      var vesselStyles = ['flower', 'amphora', 'bulb', 'crystal', 'lantern'];
      var silhouette = isGoal ? ' ws-vase--goal ws-vase--goal-animal' : ' ws-vase--' + vesselStyles[(index + currentLevel - 1) % vesselStyles.length];
      vase.className = 'ws-vase' + silhouette;
      if (isGoal) vase.style.setProperty('--ws-goal-color', paletteEntry(stage.goalBottle.color).hex);
      vase.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('span');
      fill.className = 'ws-vase-fill';
      tube.forEach(function (id, layerIndex) {
        fill.appendChild(makeLiquid(id, arrivingIndex === index && layerIndex === tube.length - 1));
      });
      vase.appendChild(fill);
      button.appendChild(vase);
      if (!isGoal) {
        var ornament = document.createElement('span');
        ornament.className = 'ws-vessel-ornament ws-vessel-ornament--' + vesselStyles[(index + currentLevel - 1) % vesselStyles.length];
        ornament.setAttribute('aria-hidden', 'true');
        button.appendChild(ornament);
      }
      if (isGoal) {
        var goalBadge = document.createElement('span');
        goalBadge.className = 'ws-goal-badge';
        goalBadge.setAttribute('aria-hidden', 'true');
        goalBadge.textContent = '🐱';
        button.appendChild(goalBadge);
      }
      if (isCompleteTube(tube)) {
        var bloom = document.createElement('span');
        bloom.className = 'ws-bloom-crown';
        bloom.setAttribute('aria-hidden', 'true');
        bloom.textContent = '✿';
        button.appendChild(bloom);
        var sprout = document.createElement('span');
        sprout.className = 'ws-sprout';
        sprout.setAttribute('aria-hidden', 'true');
        sprout.textContent = '🌱';
        button.appendChild(sprout);
      }
      button.addEventListener('click', function () { tapTube(index); });
      boardEl.appendChild(button);
    });
    renderControls();
  }

  function renderControls() {
    undoEl.disabled = history.length === 0;
    nextEl.hidden = !won;
    nextEl.textContent = currentLevel >= logic.LEVELS ? '🌷 Поново у башту' : '🌱 Следећи ниво';
    nextEl.setAttribute('aria-label', currentLevel >= logic.LEVELS ? 'Поново у башту' : 'Следећи ниво');
    levelEl.textContent = 'Ниво ' + currentLevel + ' од ' + logic.LEVELS;
    chapterEl.textContent = stage.chapter.name;
    chapterSubtitleEl.textContent = stage.chapter.subtitle;
    chapterEl.dataset.theme = stage.chapter.id;
    progressEl.setAttribute('aria-label', 'Ниво ' + currentLevel + ' од ' + logic.LEVELS + ', завршено ' + furthestCompleted + ' нивоа.');
    progressEl.innerHTML = '';
    for (var i = 1; i <= logic.LEVELS; i++) {
      var dot = document.createElement('span');
      dot.className = 'ws-progress-dot' + (i < currentLevel || i <= furthestCompleted ? ' is-done' : '') + (i === currentLevel ? ' is-current' : '');
      dot.setAttribute('aria-hidden', 'true');
      progressEl.appendChild(dot);
    }
    hintEl.disabled = won;
    winEl.hidden = !won;
    if (won) {
      winEl.textContent = currentLevel % 4 === 0
        ? 'Мачка-бокал је напуњена! Башта је пуна светлости.'
        : 'Све боје су пронашле свој дом!';
    }
  }

  function loadLevel(level, persist) {
    currentLevel = logic.normalizeLevel(level);
    stage = logic.createStage(currentLevel);
    board = cloneBoard(stage.tubes);
    initialBoard = cloneBoard(stage.tubes);
    history = [];
    selected = -1;
    won = false;
    document.body.dataset.wsTheme = stage.chapter.id;
    chapterEl.textContent = stage.chapter.name;
    chapterEl.dataset.theme = stage.chapter.id;
    if (hintTimer) window.clearTimeout(hintTimer);
    setFeedback(stage.goalBottle ? 'Мачка-бокал прима само ' + paletteEntry(stage.goalBottle.color).accusative + ' боју.' : 'Додирни боцу, па изабери где ћеш сипати.', '');
    renderBoard();
    if (persist !== false) writeSave();
  }

  function finishStage() {
    won = true;
    furthestCompleted = Math.max(furthestCompleted, currentLevel);
    setFeedback('Све боје су на свом месту!', 'good');
    writeSave(true);
    renderControls();
    if (window.celebrateFeedback) window.celebrateFeedback();
    if (window.speakSr) window.speakSr('praise');
  }

  function tapTube(index) {
    if (won || !board[index]) return;
    if (selected < 0) {
      if (!board[index].length) {
        setFeedback('Ова боца је празна. Изабери боцу са бојом.', 'soft');
        return;
      }
      selected = index;
      setFeedback('Сада изабери боцу у коју ћеш сипати.', '');
      renderBoard();
      return;
    }
    if (selected === index) {
      selected = -1;
      setFeedback('Избор је поништен.', '');
      renderBoard();
      return;
    }

    if (logic.canPour(board, selected, index, stage.goalBottle)) {
      var sourceIndex = selected;
      var wasComplete = isCompleteTube(board[index]);
      var result = logic.pour(board, selected, index, stage.goalBottle);
      history.push(cloneBoard(board));
      board = result.tubes;
      selected = -1;
      var newlyBloomed = !wasComplete && isCompleteTube(board[index]);
      var completed = logic.isSolved(board, stage.colorCount, stage.goalBottle);
      if (completed) finishStage();
      else {
        setFeedback('Лепо сипање!', 'good');
        if (window.popSound) window.popSound();
      }
      renderBoard(index);
      animatePour(sourceIndex, index, result.color);
      if (newlyBloomed) {
        setFeedback('Ваза је процветала! Свитац показује пут.', 'good');
        animateBloom(index, result.color);
      }
      if (completed) animateWin();
      return;
    }

    var source = board[selected];
    var target = board[index];
    if (stage.goalBottle && index === stage.goalBottle.tubeIndex && source.length && source[source.length - 1] !== stage.goalBottle.color) {
      if (window.gentleMiss) window.gentleMiss();
      setFeedback('Мачка-бокал прима само ' + paletteEntry(stage.goalBottle.color).accusative + ' боју.', 'soft');
      animateWrong(index);
      return;
    }
    if (target.length && source.length && target[target.length - 1] !== source[source.length - 1]) {
      selected = index;
      setFeedback('Изабрана је друга боца.', '');
      renderBoard();
      animateWrong(index);
      return;
    }
    if (window.gentleMiss) window.gentleMiss();
    setFeedback('Овде нема довољно места. Пробај другу боцу.', 'soft');
    renderBoard();
    animateWrong(index);
  }

  function undoMove() {
    if (!history.length) return;
    board = history.pop();
    selected = -1;
    won = false;
    writeSave(false);
    setFeedback('Потез је враћен.', '');
    renderBoard();
  }

  function restartLevel() {
    board = cloneBoard(initialBoard);
    history = [];
    selected = -1;
    won = false;
    setFeedback('Почнимо поново.', '');
    renderBoard();
    writeSave();
  }

  function nextLevel() {
    if (!won) return;
    loadLevel(currentLevel >= logic.LEVELS ? 1 : currentLevel + 1);
  }

  function snapshot() {
    return {
      level: currentLevel,
      colorCount: stage ? stage.colorCount : 0,
      chapter: stage ? stage.chapter.id : null,
      goalBottle: stage && stage.goalBottle ? { tubeIndex: stage.goalBottle.tubeIndex, color: stage.goalBottle.color } : null,
      tubes: cloneBoard(board),
      selected: selected,
      won: won,
      historyLength: history.length,
      furthestCompleted: furthestCompleted,
      emptyCount: board.filter(function (tube) { return tube.length === 0; }).length,
      mixedTubeCount: logic.mixedTubeCount(board)
    };
  }

  function solveForReview() {
    if (!stage) return false;
    var solved = cloneBoard(stage.tubes);
    for (var i = 0; i < stage.solution.length; i++) {
      var result = logic.pour(solved, stage.solution[i].from, stage.solution[i].to, stage.goalBottle);
      if (!result) return false;
      solved = result.tubes;
    }
    if (!logic.isSolved(solved, stage.colorCount, stage.goalBottle)) return false;
    board = solved;
    selected = -1;
    history = [];
    won = true;
    furthestCompleted = Math.max(furthestCompleted, currentLevel);
    setFeedback('Све боје су на свом месту!', 'good');
    writeSave(true);
    renderBoard();
    animateWin();
    return true;
  }

  function startWaterSort() {
    if (started) return;
    started = true;
    boardEl = document.getElementById('ws-board');
    levelEl = document.getElementById('ws-level');
    feedbackEl = document.getElementById('ws-feedback');
    undoEl = document.getElementById('ws-undo');
    restartEl = document.getElementById('ws-restart');
    nextEl = document.getElementById('ws-next');
    chapterEl = document.getElementById('ws-chapter');
    chapterSubtitleEl = document.getElementById('ws-chapter-subtitle');
    progressEl = document.getElementById('ws-progress');
    hintEl = document.getElementById('ws-hint');
    winEl = document.getElementById('ws-win');
    var saved = readSave();
    if (saved) {
      currentLevel = saved.completed ? (saved.currentLevel >= logic.LEVELS ? 1 : saved.currentLevel + 1) : saved.currentLevel;
      furthestCompleted = saved.furthestCompleted;
    }
    undoEl.addEventListener('click', undoMove);
    restartEl.addEventListener('click', restartLevel);
    nextEl.addEventListener('click', nextLevel);
    hintEl.addEventListener('click', showHint);
    loadLevel(currentLevel, true);
    window.__waterSort = {
      state: snapshot,
      tap: tapTube,
      undo: undoMove,
      restart: restartLevel,
      next: nextLevel,
      loadLevel: loadLevel,
      solveForReview: solveForReview,
      solution: function () { return stage ? stage.solution.map(function (m) { return { from: m.from, to: m.to }; }) : []; },
      hint: showHint
    };
  }

  window.startWaterSort = startWaterSort;
}());
