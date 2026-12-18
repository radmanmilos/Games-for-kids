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
  var boardEl, levelEl, feedbackEl, undoEl, restartEl, nextEl;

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
    var x = a.left + a.width / 2 - root.left;
    var y = a.top + a.height * .22 - root.top;
    var dx = b.left + b.width / 2 - a.left - a.width / 2;
    var dy = b.top + b.height * .26 - a.top - a.height * .22;
    var stream = document.createElement('span');
    stream.className = 'ws-pour-stream';
    stream.style.left = x + 'px';
    stream.style.top = y + 'px';
    stream.style.width = Math.sqrt(dx * dx + dy * dy) + 'px';
    stream.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
    stream.style.setProperty('--ws-pour-color', paletteEntry(color).hex);
    boardEl.appendChild(stream);
    window.setTimeout(function () {
      source.classList.remove('is-pouring');
      target.classList.remove('is-receiving');
      if (stream.parentNode) stream.parentNode.removeChild(stream);
    }, 560);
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

  function renderBoard(arrivingIndex) {
    boardEl.innerHTML = '';
    board.forEach(function (tube, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'ws-tube' + (selected === index ? ' is-selected' : '') + (isCompleteTube(tube) ? ' is-complete' : '');
      button.dataset.index = String(index);
      button.setAttribute('aria-pressed', selected === index ? 'true' : 'false');
      button.setAttribute('aria-label', tubeLabel(index, tube));
      button.setAttribute('aria-describedby', 'ws-instruction');
      var vase = document.createElement('span');
      vase.className = 'ws-vase' + (stage && stage.level % 4 === 0 && index === stage.colorCount + 1 ? ' ws-vase--flower' : (stage && stage.level % 3 === 0 && index % 4 === 1 ? ' ws-vase--bulb' : ''));
      vase.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('span');
      fill.className = 'ws-vase-fill';
      tube.forEach(function (id, layerIndex) {
        fill.appendChild(makeLiquid(id, arrivingIndex === index && layerIndex === tube.length - 1));
      });
      vase.appendChild(fill);
      button.appendChild(vase);
      if (isCompleteTube(tube)) {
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
    nextEl.textContent = currentLevel >= logic.LEVELS ? '🌷 Поново од почетка' : '🌱 Следећи ниво';
    nextEl.setAttribute('aria-label', currentLevel >= logic.LEVELS ? 'Поново од почетка' : 'Следећи ниво');
    levelEl.textContent = 'Ниво ' + currentLevel + ' од ' + logic.LEVELS;
  }

  function loadLevel(level, persist) {
    currentLevel = logic.normalizeLevel(level);
    stage = logic.createStage(currentLevel);
    board = cloneBoard(stage.tubes);
    initialBoard = cloneBoard(stage.tubes);
    history = [];
    selected = -1;
    won = false;
    setFeedback('Додирни боцу, па изабери где ћеш сипати.', '');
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

    if (logic.canPour(board, selected, index)) {
      var sourceIndex = selected;
      var result = logic.pour(board, selected, index);
      history.push(cloneBoard(board));
      board = result.tubes;
      selected = -1;
      var completed = logic.isSolved(board, stage.colorCount);
      if (completed) finishStage();
      else {
        setFeedback('Лепо сипање!', 'good');
        if (window.popSound) window.popSound();
      }
      renderBoard(index);
      animatePour(sourceIndex, index, result.color);
      if (completed) animateWin();
      return;
    }

    var source = board[selected];
    var target = board[index];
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
      var result = logic.pour(solved, stage.solution[i].from, stage.solution[i].to);
      if (!result) return false;
      solved = result.tubes;
    }
    if (!logic.isSolved(solved, stage.colorCount)) return false;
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
    var saved = readSave();
    if (saved) {
      currentLevel = saved.completed ? (saved.currentLevel >= logic.LEVELS ? 1 : saved.currentLevel + 1) : saved.currentLevel;
      furthestCompleted = saved.furthestCompleted;
    }
    undoEl.addEventListener('click', undoMove);
    restartEl.addEventListener('click', restartLevel);
    nextEl.addEventListener('click', nextLevel);
    loadLevel(currentLevel, true);
    window.__waterSort = {
      state: snapshot,
      tap: tapTube,
      undo: undoMove,
      restart: restartLevel,
      next: nextLevel,
      loadLevel: loadLevel,
      solveForReview: solveForReview,
      solution: function () { return stage ? stage.solution.map(function (m) { return { from: m.from, to: m.to }; }) : []; }
    };
  }

  window.startWaterSort = startWaterSort;
}());
