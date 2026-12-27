/* Мала истраживачица 2 — HUD, story cards, level cards, the light-catching
   mini-game (four variants), speech and input wiring.
   Gameplay actions: left/right/jump/laneUp/laneDown. */
(function (E) {
  'use strict';

  var ACTION_BY_CODE = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'jump', KeyZ: 'jump', KeyX: 'jump',
    ArrowUp: 'laneUp', KeyW: 'laneUp',
    ArrowDown: 'laneDown', KeyS: 'laneDown'
  };

  var hud = { world: null, level: null, hearts: null, lights: null, lightsCount: null, lightsTotal: null, progress: null };
  /* Input is layered: keyboard booleans plus a held-pointer count per action.
     A key and a finger on the same action therefore never cancel each other,
     and two fingers on left + jump stay independent. */
  var kb = { left: false, right: false, jump: false };
  var hold = { left: 0, right: 0, jump: 0 };
  var pointers = {};
  var panels = { story: null, done: null, mini: null, pause: null };
  var els = {};
  var lastSig = '';
  var overlay = '';
  var pendingNext = null;
  var mini = null;
  var S = null;

  function $(id) { return document.getElementById(id); }

  function show(panel, name) {
    for (var k in panels) if (panels[k]) panels[k].hidden = panels[k] !== panel;
    overlay = panel ? name : '';
  }

  function speak(text) {
    if (!text || !window.speech || !window.speech.speak) return;
    try { window.speech.speak(text); } catch (err) { /* no voice available */ }
  }

  function init(session) {
    S = session;
    hud.world = $('e2-world');
    hud.level = $('e2-level');
    hud.hearts = $('e2-hearts');
    hud.lights = $('e2-lights');
    hud.lightsCount = $('e2-lights-count');
    hud.lightsTotal = $('e2-lights-total');
    hud.progress = $('e2-progressbar');

    panels.story = $('e2-story');
    panels.done = $('e2-done');
    panels.mini = $('e2-mini');
    panels.pause = $('e2-pause-card');
    els.storyTitle = $('e2-story-title');
    els.storyText = $('e2-story-text');
    els.storyNext = $('e2-story-next');
    els.doneTitle = $('e2-done-title');
    els.doneText = $('e2-done-text');
    els.doneNext = $('e2-done-next');
    els.doneAgain = $('e2-done-again');
    els.miniTitle = $('e2-mini-title');
    els.miniRule = $('e2-mini-rule');
    els.miniCount = $('e2-mini-count');
    els.miniStage = $('e2-mini-stage');
    els.pauseBtn = $('e2-pause');
    els.pauseResume = $('e2-pause-resume');
    els.pauseRestart = $('e2-pause-restart');

    var canvas = $('e2-canvas');
    if (canvas) canvas.addEventListener('pointerdown', function () { if (window.ctx) window.ctx(); });

    window.addEventListener('keydown', function (e) {
      if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); e.preventDefault(); return; }
      if ((e.code === 'Enter' || e.code === 'Space') && (overlay === 'story')) { advanceStory(); e.preventDefault(); return; }
      var act = ACTION_BY_CODE[e.code];
      if (!act || !S) return;
      e.preventDefault();
      if (e.repeat) return;
      if (act in kb) { kb[act] = true; applyKeys(); }
      else S.keys[act] = true;
    });
    window.addEventListener('keyup', function (e) {
      var act = ACTION_BY_CODE[e.code];
      if (!act || !S) return;
      e.preventDefault();
      if (act in kb) { kb[act] = false; applyKeys(); }
      else S.keys[act] = false;
    });
    window.addEventListener('blur', function () { reset(S); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) reset(S); });

    function releasePointer(id) {
      var rec = pointers[id];
      if (!rec) return;
      delete pointers[id];
      hold[rec.act] = Math.max(0, (hold[rec.act] || 0) - 1);
      rec.el.classList.remove('is-down');
      applyKeys();
    }
    /* Capture keeps the finger glued to the button it started on: a small slide
       no longer drops the press (the old pointerleave did), and a second finger
       on jump is tracked by its own pointer id. */
    window.addEventListener('pointerup', function (e) { releasePointer(e.pointerId); });
    window.addEventListener('pointercancel', function (e) { releasePointer(e.pointerId); });

    var buttons = document.querySelectorAll('#e2-controls [data-act]');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        var act = btn.dataset.act;
        btn.addEventListener('pointerdown', function (e) {
          if (e.button > 0) return;
          if (e.pointerId !== undefined && pointers[e.pointerId]) return;
          e.preventDefault();
          if (e.pointerId !== undefined) {
            pointers[e.pointerId] = { act: act, el: btn };
            try { btn.setPointerCapture(e.pointerId); } catch (err) { /* no capture: window release still works */ }
          }
          hold[act] = (hold[act] || 0) + 1;
          btn.classList.add('is-down');
          applyKeys();
        });
        btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      })(buttons[i]);
    }

    if (els.storyNext) els.storyNext.addEventListener('click', advanceStory);
    if (els.doneNext) els.doneNext.addEventListener('click', function () { runPending(); });
    if (els.doneAgain) els.doneAgain.addEventListener('click', function () { E.startLevel(S.level.id); });
    if (els.pauseBtn) els.pauseBtn.addEventListener('click', togglePause);
    if (els.pauseResume) els.pauseResume.addEventListener('click', togglePause);
    if (els.pauseRestart) els.pauseRestart.addEventListener('click', function () { E.startLevel(S.level.id); });

    sync(S, true);
  }

  function applyKeys() {
    if (!S) return;
    S.keys.left = kb.left || hold.left > 0;
    S.keys.right = kb.right || hold.right > 0;
    S.keys.jump = kb.jump || hold.jump > 0;
  }

  function reset(session) {
    if (!session) return;
    kb.left = kb.right = kb.jump = false;
    hold.left = hold.right = hold.jump = 0;
    pointers = {};
    for (var k in session.keys) session.keys[k] = false;
    var down = document.querySelectorAll('#e2-controls .is-down');
    for (var i = 0; i < down.length; i++) down[i].classList.remove('is-down');
  }

  /* Hearts are drawn shapes, not text glyphs: they stay crisp at every size and
     read as part of the art. The count is mirrored in the aria-label. */
  var HEART_PATH = 'M12 21.2 3.9 13.4C1.5 11 1.5 7.2 3.9 4.9 6.2 2.6 10 2.6 12.3 5L12 5.3 11.7 5C14 2.6 17.8 2.6 20.1 4.9 22.5 7.2 22.5 11 20.1 13.4Z';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function renderHearts(session) {
    var n = session.maxHearts, box = hud.hearts, i, svg, path;
    if (box.childElementCount !== n) {
      box.innerHTML = '';
      for (i = 0; i < n; i++) {
        svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', 'e2-heart');
        svg.setAttribute('aria-hidden', 'true');
        path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', HEART_PATH);
        path.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(path);
        box.appendChild(svg);
      }
    }
    for (i = 0; i < box.children.length; i++) {
      box.children[i].classList.toggle('is-on', i < session.hearts);
    }
    box.setAttribute('aria-label', 'Срца: ' + session.hearts + ' од ' + n);
  }

  function sync(session, force) {
    if (!hud.hearts) return;
    var sig = session.level.id + '|' + session.hearts + '|' + session.maxHearts + '|' +
      session.lightsTaken + '|' + Math.round(session.player.x / 24);
    if (!force && sig === lastSig) return;
    lastSig = sig;
    hud.world.textContent = E.chapterName(session.level.chapter);
    hud.level.textContent = session.level.id + '. ' + session.level.name;
    renderHearts(session);
    if (hud.lightsCount) hud.lightsCount.textContent = String(session.lightsTaken);
    if (hud.lightsTotal) hud.lightsTotal.textContent = '/' + session.lightsTotal;
    if (hud.progress) {
      var pct = Math.max(0, Math.min(1, session.player.x / Math.max(1, session.level.goalX)));
      hud.progress.style.transform = 'scaleX(' + pct.toFixed(3) + ')';
    }
  }

  /* ---- Story cards ------------------------------------------------------ */

  function storyText(key) {
    var card = E.STORY[key];
    return card ? card.lines.join(' ') : '';
  }

  function showStory(key, next) {
    var card = E.STORY[key];
    if (!card) { if (next) next(); return; }
    if (els.storyTitle) els.storyTitle.textContent = card.title;
    if (els.storyText) els.storyText.textContent = storyText(key);
    if (els.storyNext) els.storyNext.textContent = key === 'finale' ? 'Од почетка' : 'Даље';
    pendingNext = key === 'finale' ? function () { E.startLevel(1); } : next;
    show(panels.story, 'story');
    S.paused = true;
    speak(storyText(key));
  }

  function advanceStory() {
    if (overlay !== 'story') return;
    var next = pendingNext;
    pendingNext = null;
    if (window.speech && window.speech.cancel) {
      try { window.speech.cancel(); } catch (err) { /* ignore */ }
    }
    show(null, '');
    if (next) next(); else resume();
  }

  function showCard(title, text, buttonLabel, next) {
    if (els.doneTitle) els.doneTitle.textContent = title;
    if (els.doneText) els.doneText.textContent = text;
    if (els.doneNext) els.doneNext.textContent = buttonLabel || 'Даље';
    pendingNext = next;
    show(panels.done, 'done');
    S.paused = true;
  }

  function runPending() {
    var next = pendingNext;
    pendingNext = null;
    show(null, '');
    if (next) next(); else resume();
  }

  /* ---- Level flow ------------------------------------------------------- */

  function onLevelStart(session, boot) {
    S = session;
    show(null, '');
    sync(S, true);
    S.paused = false;
    if (boot && isFresh()) {
      showStory('intro', function () { resume(); });
      return;
    }
    resume();
  }

  function isFresh() {
    var p = E.save.read();
    return p.unlocked === 1 && p.stars === 0 && !p.done;
  }

  function resume() {
    show(null, '');
    S.paused = false;
  }

  function togglePause() {
    if (overlay === 'pause') { resume(); return; }
    if (overlay) return;
    show(panels.pause, 'pause');
    S.paused = true;
  }

  function skillForChapter(chapter) {
    if (chapter === 1) return 'doubleJump';
    if (chapter === 2) return 'extraHeart';
    if (chapter === 3) return 'magnet';
    return null;
  }

  function onLevelComplete(session) {
    S = session;
    var level = S.level;
    var lightsText = S.lightsTaken >= S.lightsTotal && S.lightsTotal > 0
      ? 'Сва светла су твоја! ' + S.lightsTotal + ' од ' + S.lightsTotal + '.'
      : 'Ухватила си ' + S.lightsTaken + ' од ' + S.lightsTotal + ' светла.';

    if (level.final) {
      /* The last guardian is down: one last light game, then the ending. */
      showCard('Последњи чувар је побеђен!', lightsText, 'Даље', function () { openMini(4); });
      return;
    }

    if (level.boss) {
      showCard('Браво!', lightsText, 'Даље', function () {
        showStory('ch' + level.chapter, function () { openMini(level.chapter); });
      });
      return;
    }

    var next = Math.min(E.LEVELS.length, level.id + 1);
    showCard('Стигла си до циља!', lightsText, 'Даље', function () { E.startLevel(next); });
  }

  /* ---- Mini-game: catch the light, four variants ------------------------ */

  function openMini(chapter) {
    var cfg = E.MINI[(chapter - 1) % E.MINI.length];
    var stage = els.miniStage;
    if (!stage) { finishMini(cfg, chapter); return; }
    while (stage.firstChild) stage.removeChild(stage.firstChild);
    if (els.miniTitle) els.miniTitle.textContent = cfg.title;
    if (els.miniRule) els.miniRule.textContent = cfg.rule;
    if (els.miniCount) els.miniCount.textContent = '0 / ' + cfg.goal;

    mini = { cfg: cfg, chapter: chapter, caught: 0, orbs: [], raf: 0, last: 0, open: true };
    show(panels.mini, 'mini');
    S.paused = true;

    for (var i = 0; i < cfg.count; i++) mini.orbs.push(makeOrb(cfg, i));
    mini.last = 0;
    mini.raf = window.requestAnimationFrame(miniLoop);
  }

  function makeOrb(cfg, index) {
    var stage = els.miniStage;
    var w = stage.clientWidth || 320;
    var h = stage.clientHeight || 260;
    var size = cfg.size;
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'e2-orb e2-orb--' + cfg.mode;
    el.setAttribute('aria-label', 'Лампица');
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    stage.appendChild(el);

    var orb = {
      el: el, size: size,
      x: (w - size) * ((index + 1) / (cfg.count + 1)),
      y: (h - size) * (0.25 + 0.5 * ((index * 7) % 10) / 10),
      vx: cfg.mode === 'fall' ? 0 : (index % 2 ? -1 : 1) * cfg.speed,
      vy: cfg.mode === 'fall' ? cfg.speed : (cfg.mode === 'chase' ? cfg.speed * 0.7 : cfg.speed * 0.6)
    };
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      catchOrb(orb);
    });
    placeOrb(orb);
    return orb;
  }

  function placeOrb(orb) {
    orb.el.style.transform = 'translate(' + Math.round(orb.x) + 'px,' + Math.round(orb.y) + 'px)';
  }

  function catchOrb(orb) {
    if (!mini || !mini.open) return;
    mini.caught++;
    if (els.miniCount) els.miniCount.textContent = mini.caught + ' / ' + mini.cfg.goal;
    if (window.popSound) window.popSound();
    if (mini.caught >= mini.cfg.goal) { finishMini(mini.cfg, mini.chapter); return; }
    var stage = els.miniStage;
    var w = stage.clientWidth || 320;
    var h = stage.clientHeight || 260;
    if (mini.cfg.mode === 'chase') {
      orb.x = (w - orb.size) * (0.15 + 0.7 * ((mini.caught * 3) % 10) / 10);
      orb.y = (h - orb.size) * (0.15 + 0.7 * ((mini.caught * 7) % 10) / 10);
    } else {
      orb.x = (w - orb.size) * ((mini.caught * 5) % 10) / 10;
      orb.y = (h - orb.size) * ((mini.caught * 3) % 10) / 10;
    }
    placeOrb(orb);
  }

  function miniLoop(ts) {
    if (!mini || !mini.open) return;
    var dt = mini.last ? Math.min((ts - mini.last) / 1000, 0.05) : 0.016;
    mini.last = ts;
    var stage = els.miniStage;
    var w = stage.clientWidth || 320;
    var h = stage.clientHeight || 260;
    for (var i = 0; i < mini.orbs.length; i++) {
      var orb = mini.orbs[i];
      var maxX = w - orb.size;
      var maxY = h - orb.size;
      if (mini.cfg.mode === 'fall') {
        orb.y += orb.vy * dt;
        if (orb.y > maxY) { orb.y = 0; orb.x = (maxX) * (0.1 + 0.8 * ((mini.caught + i) % 9) / 9); }
      } else {
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        if (orb.x < 0) { orb.x = 0; orb.vx = Math.abs(orb.vx); }
        if (orb.x > maxX) { orb.x = maxX; orb.vx = -Math.abs(orb.vx); }
        if (orb.y < 0) { orb.y = 0; orb.vy = Math.abs(orb.vy); }
        if (orb.y > maxY) { orb.y = maxY; orb.vy = -Math.abs(orb.vy); }
      }
      placeOrb(orb);
    }
    mini.raf = window.requestAnimationFrame(miniLoop);
  }

  function showFinale() {
    if (window.celebrateFeedback) window.celebrateFeedback();
    if (els.storyTitle) els.storyTitle.textContent = E.STORY.finale.title;
    if (els.storyText) els.storyText.textContent = storyText('finale') + ' Укупно светала: ' + E.save.read().stars + '.';
    if (els.storyNext) els.storyNext.textContent = 'Од почетка';
    pendingNext = function () { E.startLevel(1); };
    show(panels.story, 'story');
    S.paused = true;
    speak(storyText('finale'));
  }

  function finishMini(cfg, chapter) {
    if (mini) {
      mini.open = false;
      if (mini.raf) window.cancelAnimationFrame(mini.raf);
    }
    mini = null;
    show(null, '');
    var skill = skillForChapter(chapter);
    if (window.successChime) window.successChime();
    if (chapter >= 4) { showFinale(); return; }
    if (!skill) { E.startLevel(Math.min(E.LEVELS.length, S.level.id + 1)); return; }
    var info = E.SKILLS[skill];
    E.grantSkill(skill);
    showCard('Ново умеће: ' + info.name, info.text, 'Даље', function () {
      E.startLevel(Math.min(E.LEVELS.length, S.level.id + 1));
    });
    speak(info.name + '. ' + info.text);
  }

  function miniState() {
    if (!mini) return { open: false };
    return { open: mini.open, variant: mini.cfg.id, caught: mini.caught, goal: mini.cfg.goal, orbs: mini.orbs.length };
  }

  function storyState() {
    return { open: overlay === 'story', title: els.storyTitle ? els.storyTitle.textContent : '' };
  }

  E.ui = {
    init: init,
    sync: sync,
    reset: reset,
    onLevelStart: onLevelStart,
    onLevelComplete: onLevelComplete,
    overlayName: function () { return overlay; },
    miniState: miniState,
    storyState: storyState,
    advanceStory: advanceStory,
    runPending: runPending
  };
})(window.EXPLORER2);
