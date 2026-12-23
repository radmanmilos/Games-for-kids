/* Cat Forest — cozy-life expansion (task 493).
   Additive extension: keeps the established cat/feeding engine intact while
   adding a timing-led pond loop, rhythmic wood chopping, a furnished interior,
   purposeful home craftables and a gentle synthesized soundtrack. */
(function () {
  'use strict';

  var KEY = 'catForestLife';
  var baseStart = window.startCatForest;
  var hooked = false;
  var hk = null;
  var app = null;
  var stage = null;
  var ui = {};
  var life = {
    houseCrafted: [],
    houseItems: [],
    selectedHomeItem: null,
    sound: true
  };
  var fish = { phase: 'ready', biteAt: 0, biteUntil: 0, resetAt: 0, cycle: 0, reels: 0, lastReelAt: 0, nextTugAt: 0, tugUntil: 0, tugVisible: false };
  var wood = { chops: 0, lastAt: 0, swingUntil: 0 };
  var music = { unlocked: false, nextAt: 0, step: 0 };
  var catMoods = {};
  var catCycles = {};
  var itemSeq = 0;
  var rafId = 0;

  var HOME_RECIPES = [
    { id: 'home-bed', emoji: '🛏️', name: 'Мекани кревет', wood: 2, use: 'rest' },
    { id: 'home-tree', emoji: '🌳', name: 'Мачје дрво', wood: 3, use: 'climb' },
    { id: 'home-toys', emoji: '🧶', name: 'Корпа играчака', wood: 1, use: 'play' },
    { id: 'home-window', emoji: '🪟', name: 'Прозорска клупица', wood: 2, use: 'watch' },
    { id: 'home-shelf', emoji: '📚', name: 'Полица успомена', wood: 2, use: 'display' },
    { id: 'home-lamp', emoji: '🪔', name: 'Топла лампа', wood: 1, use: 'glow' }
  ];
  var HOME_CAT_ART = {
    maca: 'cat-forest-cat', puhko: 'cat-forest-tabby', mica: 'cat-forest-cat', sef: 'cat-forest-tabby',
    cveta: 'cat-forest-cat', tigar: 'cat-forest-tiger', tacka: 'cat-forest-leopard', senka: 'cat-forest-black-cat',
    zvezda: 'cat-forest-black-cat', kralj: 'cat-forest-lion'
  };
  var HOME_ANCHORS = [
    { x: 20, y: 77 }, { x: 68, y: 76 }, { x: 48, y: 84 }, { x: 50, y: 46 }, { x: 17, y: 48 }, { x: 90, y: 82 }
  ];
  var HOME_ANCHORS_PORTRAIT = [
    { x: 18, y: 80 }, { x: 82, y: 80 }, { x: 50, y: 90 }, { x: 50, y: 36 }, { x: 18, y: 55 }, { x: 50, y: 66 }
  ];
  var homeCatMotion = {};
  var MUSIC_NOTES = [392, 587, 494, 392, 440, 587, 494, 440, 392, 494, 587, 784, 659, 587, 494, 440, 392, 587, 659, 587, 494, 392, 440, 494, 587, 784, 659, 587, 494, 440, 392, 0];
  var MUSIC_CHORDS = [[98, 196, 247, 294], [73.42, 146.83, 185, 220], [82.41, 164.81, 196, 246.94], [65.41, 130.81, 164.81, 196]];

  function readLife() {
    try {
      var raw = localStorage.getItem(KEY);
      var saved = raw ? JSON.parse(raw) : null;
      if (!saved || saved.v !== 1) return;
      life.houseCrafted = Array.isArray(saved.houseCrafted) ? saved.houseCrafted.filter(validItem) : [];
      life.houseItems = Array.isArray(saved.houseItems) ? saved.houseItems.filter(validPlaced) : [];
      life.sound = saved.sound !== false;
      life.houseCrafted.concat(life.houseItems).forEach(function (item) {
        var match = /^home-(\d+)$/.exec(item.uid || '');
        if (match) itemSeq = Math.max(itemSeq, Number(match[1]));
      });
    } catch (e) { /* malformed/private storage: keep a fresh room */ }
  }

  function validItem(item) {
    return !!item && HOME_RECIPES.some(function (r) { return r.id === item.id; });
  }

  function validPlaced(item) {
    return validItem(item) && Number.isInteger(item.anchor) && item.anchor >= 0 && item.anchor < HOME_ANCHORS.length;
  }

  function saveLife() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        v: 1,
        houseCrafted: life.houseCrafted,
        houseItems: life.houseItems,
        sound: life.sound
      }));
    } catch (e) { /* private mode/quota never blocks play */ }
  }

  function playTone(bus, frequency, duration, type, volume, delay) {
    if (!life.sound) return;
    try {
      if (window.audioBuses && window.audioBuses.playTone) {
        window.audioBuses.playTone(bus, frequency, duration, type || 'sine', volume || 0.12, delay || 0);
      } else if (window.tone) {
        window.tone(frequency, duration, delay || 0, type || 'sine', volume || 0.12);
      }
    } catch (e) { /* sound is always optional */ }
  }

  function sweep(from, to, duration, volume) {
    if (!life.sound) return;
    try {
      if (window.audioBuses && window.audioBuses.playSweep) window.audioBuses.playSweep('sfx', from, to, duration, 'sine', volume || 0.12);
      else if (window.sweep) window.sweep(from, to, duration, 0, 'sine', volume || 0.12);
    } catch (e) { /* sound is always optional */ }
  }

  function unlockAudio() {
    if (!music.unlocked) {
      music.unlocked = true;
      try {
        if (window.audioBuses && window.audioBuses.getAudioContext) window.audioBuses.getAudioContext();
        else if (window.ctx) window.ctx();
      } catch (e) { /* audio unavailable */ }
      music.nextAt = now() + 180;
    }
  }

  function now() {
    return hk ? hk.state().clock : 0;
  }

  function sfx(kind) {
    if (!life.sound) return;
    if (kind === 'cast') { sweep(520, 920, 0.32, 0.11); playTone('sfx', 740, 0.12, 'sine', 0.08, 0.12); }
    else if (kind === 'bite') { playTone('sfx', 880, 0.12, 'triangle', 0.13); playTone('sfx', 1174, 0.16, 'sine', 0.11, 0.1); }
    else if (kind === 'catch') { [587, 740, 880, 1174].forEach(function (n, i) { playTone('sfx', n, 0.22, 'sine', 0.15, i * 0.09); }); }
    else if (kind === 'reel') { playTone('sfx', 330 + fish.reels * 55, 0.08, 'triangle', 0.08); }
    else if (kind === 'chop') { playTone('sfx', 155, 0.09, 'triangle', 0.18); playTone('sfx', 310, 0.07, 'sine', 0.08, 0.04); }
    else if (kind === 'wood') { [330, 440, 587].forEach(function (n, i) { playTone('sfx', n, 0.16, 'triangle', 0.12, i * 0.08); }); }
    else if (kind === 'craft') { [523, 659, 784].forEach(function (n, i) { playTone('sfx', n, 0.2, 'sine', 0.13, i * 0.1); }); }
    else if (kind === 'place') { playTone('sfx', 440, 0.1, 'triangle', 0.12); playTone('sfx', 660, 0.16, 'sine', 0.1, 0.08); }
    else if (kind === 'door') { playTone('sfx', 330, 0.18, 'triangle', 0.08); playTone('sfx', 494, 0.22, 'sine', 0.08, 0.12); }
    else if (kind === 'cat') { playTone('sfx', 660, 0.12, 'sine', 0.09); playTone('sfx', 880, 0.18, 'sine', 0.08, 0.1); }
    else if (kind === 'tap') { playTone('sfx', 520, 0.05, 'sine', 0.05); }
  }

  function addStyle() {
    if (document.getElementById('cf-life-style')) return;
    var style = document.createElement('style');
    style.id = 'cf-life-style';
    style.textContent = [
      '#cf-life-house-door{position:absolute;left:75%;top:62%;transform:translate(-50%,-50%);z-index:14;width:clamp(58px,8vmin,82px);height:clamp(58px,8vmin,82px);border:3px solid #f8e8c9;border-radius:50%;background:rgba(255,246,222,.94);box-shadow:0 5px 0 rgba(86,62,43,.22),0 0 0 6px rgba(255,255,255,.22);font-size:clamp(32px,5vmin,46px);cursor:pointer}',
      '@media(orientation:portrait){#cf-life-house-door{left:90%;top:56%}}',
      '#cf-life-house-door:before{content:"🚪"}',
      '#app[data-scene="village"] #cf-life-house-door{display:block}',
      '#app:not([data-scene="village"]) #cf-life-house-door{display:none}',
      '#app[data-scene="workshop"] #cf-life-workshop-toggle{display:block}',
      '#app:not([data-scene="workshop"]) #cf-life-workshop-toggle{display:none}',
      '#cf-life-audio{position:absolute;top:clamp(12px,2.6vmin,28px);right:clamp(150px,22vmin,210px);z-index:22;width:clamp(52px,7vmin,66px);height:clamp(52px,7vmin,66px);border:2px solid rgba(111,91,68,.22);border-radius:50%;background:rgba(255,249,235,.94);box-shadow:0 4px 0 rgba(105,85,61,.16);font-size:clamp(25px,4vmin,36px);cursor:pointer}',
      '#cf-life-audio:before{content:attr(data-e)}',
      '#cf-life-bobber:before{content:attr(data-e)}',
      '#cf-life-reel-pips{position:absolute;left:50%;top:calc(58% + clamp(38px,7vmin,58px));z-index:9;transform:translateX(-50%);display:none;gap:9px;padding:8px 12px;border-radius:22px;background:rgba(255,249,230,.88);box-shadow:0 3px 12px rgba(48,61,57,.16);pointer-events:none}',
      '#cf-life-reel-pips.active{display:flex}',
      '.cf-life-reel-pip{width:clamp(18px,2.5vmin,28px);height:clamp(18px,2.5vmin,28px);border:2px solid #a47b54;border-radius:50%;background:#ead8b8;box-shadow:inset 0 2px rgba(255,255,255,.5)}',
      '.cf-life-reel-pip.done{background:#8cae78;border-color:#6e9564;box-shadow:0 0 10px rgba(149,196,123,.5)}',
      '#cf-life-reel-pips.cue{border:2px solid #e5b34b;box-shadow:0 0 0 7px rgba(255,211,102,.62),0 0 22px rgba(255,190,70,.78),0 3px 12px rgba(48,61,57,.16)}',
      '.cf-life-reel-pip.cue{background:#ffd36a;border-color:#9f6429;box-shadow:0 0 0 4px rgba(255,246,214,.95),0 0 18px rgba(255,185,60,.95);transform:scale(1.28)}',
      '#cf-life-bobber.tug{animation:cf-life-fish-tug .22s ease-in-out infinite alternate;filter:drop-shadow(0 0 10px rgba(255,205,91,.95))}',
      '@keyframes cf-life-fish-tug{to{transform:translate(-50%,-8%) scale(1.18) rotate(8deg)}}',
      '#cf-life-bobber.reeling{opacity:1;animation:cf-life-bobber-reel .32s ease-in-out infinite alternate}',
      '@keyframes cf-life-bobber-reel{to{transform:translate(-50%,-78%) rotate(9deg) scale(1.12)}}',
      '#cf-life-rod.reeling{animation:cf-life-rod-reel .34s ease-in-out infinite alternate}',
      '@keyframes cf-life-rod-reel{to{transform:rotate(-9deg) translateY(-7px)}}',
      '#cf-life-rod{position:absolute;left:12%;top:49%;z-index:8;pointer-events:none;transform:rotate(-18deg);width:clamp(70px,8vw,100px);height:clamp(88px,10vw,124px);filter:drop-shadow(0 5px 3px rgba(50,58,54,.2));display:none}',
      '#cf-life-rod:before{content:none}',
      '#cf-life-rod svg{width:100%;height:100%;display:block;overflow:visible}',
      '#app[data-scene="pond"] #cf-life-rod{display:block}',
      '#cf-life-rod.casting{animation:cf-life-rod-cast .58s cubic-bezier(.2,.7,.2,1)}',
      '@keyframes cf-life-rod-cast{0%{transform:rotate(-18deg) translateY(0)}42%{transform:rotate(12deg) translateY(-12px)}100%{transform:rotate(-18deg) translateY(0)}}',
      '#cf-life-bobber{left:50%;top:58%;font-size:0}',
      '#cf-life-bobber:after{content:none}',
      '#cf-life-rod:after{content:none}',
      '#cf-life-line{position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;overflow:visible;opacity:0;transition:opacity .18s ease}',
      '#cf-life-line.active{opacity:1}',
      '#app:not([data-scene="pond"]) #cf-life-line{display:none}',
      '#cf-life-line path{fill:none;stroke:#f8fff7;stroke-width:2.4;stroke-linecap:round;stroke-dasharray:none;filter:drop-shadow(0 1px 2px rgba(34,65,59,.42))}',
      '#cf-life-line.casting path{animation:cf-life-line-cast .62s ease-out}',
      '@keyframes cf-life-line-cast{0%{stroke-dasharray:0 600;opacity:.2}100%{stroke-dasharray:600 0;opacity:1}}',
      '#cf-life-line.reeling path{stroke-width:3.2;stroke-dasharray:none;filter:drop-shadow(0 1px 3px rgba(34,65,59,.55))}',
      '#cf-life-line.caught path{stroke:#fff3c7;stroke-width:3.8;stroke-dasharray:none}',
      '#cf-life-home{position:absolute;inset:0;z-index:24;overflow:hidden;background:#ead8bd}',
      '#cf-life-home[hidden]{display:none}',
      '#cf-life-home-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      '#cf-life-home-exit{position:absolute;left:clamp(12px,2.6vmin,28px);top:clamp(12px,2.6vmin,28px);z-index:8;width:clamp(58px,8vmin,76px);height:clamp(58px,8vmin,76px);border:2px solid #a67b58;border-radius:50%;background:#fff3d9;box-shadow:0 4px 0 rgba(74,53,39,.2);font-size:clamp(30px,5vmin,42px)}',
      '#cf-life-home-exit:before{content:"🏡"}',
      '#cf-life-home-cats,#cf-life-home-items,#cf-life-home-anchors{position:absolute;inset:0}',
      '#cf-life-home-items{pointer-events:none;z-index:3}',
      '#cf-life-home-cats{z-index:4}',
      '#cf-life-home-anchors{z-index:2}',
      '#cf-life-home[data-selecting="true"] #cf-life-home-anchors{z-index:6}',
      '.cf-life-home-item{position:absolute;display:block;transform:translate(-50%,-50%);width:clamp(100px,12vw,168px);height:clamp(75px,9vw,126px);filter:drop-shadow(0 5px 4px rgba(67,47,35,.2))}',
      '.cf-life-home-item svg{width:100%;height:100%;overflow:visible}',
      '.cf-life-home-anchor{position:absolute;transform:translate(-50%,-50%);width:clamp(62px,8vmin,88px);height:clamp(62px,8vmin,88px);border:3px dashed rgba(115,137,96,.68);border-radius:22px;background:rgba(255,249,230,.2);font-size:clamp(24px,4vmin,38px);opacity:.0}',
      '#cf-life-home[data-selecting="true"] .cf-life-home-anchor{opacity:.9;background:rgba(255,249,230,.7)}',
      '.cf-life-home-anchor.occupied{opacity:0;border-style:solid}',
      '.cf-life-home-cat{position:absolute;transform:translate(-50%,-50%);width:clamp(66px,10vmin,98px);height:clamp(66px,10vmin,98px);border:0;border-radius:50%;background:rgba(255,247,224,.62);font-size:clamp(42px,7vmin,64px);filter:drop-shadow(0 6px 4px rgba(72,53,40,.2));transition:left .55s ease,top .55s ease;}',
      '.cf-life-home-cat:after{content:attr(data-mood);position:absolute;right:-10px;top:-12px;font-size:.5em}',
      '.cf-life-home-cat.playing{animation:cf-life-hop .55s ease-in-out 2}',
      '@keyframes cf-life-hop{50%{transform:translate(-50%,-66%) rotate(-5deg)}}',
      '#cf-life-home-tray{position:absolute;z-index:9;right:clamp(12px,2.6vmin,28px);top:clamp(12px,2.6vmin,28px);left:auto;bottom:auto;transform:none;display:flex;gap:8px;max-width:min(46vw,420px);overflow-x:auto;padding:8px;border-radius:24px;background:rgba(255,247,226,.92);box-shadow:0 5px 18px rgba(62,48,38,.18)}',
      '#cf-life-home-tray:empty{display:none}',
      '.cf-life-home-crafted{width:clamp(50px,7vmin,68px);height:clamp(50px,7vmin,68px);border:2px solid #c8a77e;border-radius:16px;background:#fff8e9;font-size:clamp(28px,4.5vmin,40px)}',
      '.cf-life-home-crafted.selected{border-color:#668a68;background:#e3edcf;box-shadow:0 0 0 3px rgba(102,138,104,.25)}',
      '#cf-life-workshop-toggle{position:absolute;z-index:15;left:clamp(12px,2.5vmin,28px);top:clamp(76px,11vmin,104px);width:clamp(58px,8vmin,76px);height:clamp(58px,8vmin,76px);border:2px solid #a67b58;border-radius:18px;background:#fff4dc;font-size:clamp(28px,4.5vmin,40px);box-shadow:0 4px 0 rgba(74,53,39,.18)}',
      '#cf-life-workshop-toggle:before{content:"🛋️"}',
      '#cf-life-home-recipes{position:absolute;z-index:14;left:50%;top:48%;transform:translate(-50%,-50%);width:min(78vw,900px);max-height:70%;overflow:auto;display:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(7px,1.3vmin,14px);padding:8px}',
      '#app[data-scene="workshop"][data-home-crafting="true"] #cf-life-home-recipes{display:grid}',
      '#app[data-scene="workshop"][data-home-crafting="true"] #cf-recipe-grid{display:none}',
      '#app[data-scene="workshop"][data-home-crafting="true"] #cf-crafted-tray,#app[data-scene="workshop"][data-home-crafting="true"] #cf-craft-btn{display:none}',
      '.cf-life-recipe{min-height:clamp(88px,13vmin,120px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:7px;border:2px solid rgba(139,111,77,.28);border-radius:18px;background:rgba(255,248,229,.96);color:#5f594b;box-shadow:0 5px 0 rgba(115,91,63,.14)}',
      '.cf-life-recipe.unavailable{opacity:.52}',
      '.cf-life-recipe.selected{border-color:#78936d;background:#e8edcf}',
      '.cf-life-recipe-icon{display:grid;place-items:center;width:clamp(56px,8vmin,76px);height:clamp(42px,6vmin,58px);flex:none}',
      '.cf-life-recipe-icon svg,.cf-life-home-crafted svg{width:100%;height:100%;display:block}',
      '.cf-life-home-crafted{display:grid;place-items:center;padding:4px}',
      '.cf-life-recipe-name{font-size:clamp(11px,1.55vmin,16px);font-weight:700;text-align:center}',
      '.cf-life-recipe-cost{display:flex;gap:4px;font-size:clamp(16px,2.3vmin,22px)}',
      '#cf-life-workshop-tray{position:absolute;z-index:16;left:50%;bottom:clamp(78px,10vmin,92px);transform:translateX(-50%);display:none;gap:6px;max-width:62vw;overflow-x:auto;padding:6px;border-radius:18px;background:rgba(255,248,229,.88)}',
      '#app[data-scene="workshop"][data-home-crafting="true"] #cf-life-workshop-tray:not(:empty){display:flex}',
      '.cf-life-fishing-bobber{position:absolute;left:50%;top:51%;z-index:7;transform:translate(-50%,-50%);width:clamp(32px,4vmin,46px);height:clamp(44px,5.5vmin,62px);font-size:0;line-height:0;pointer-events:none;opacity:0;filter:drop-shadow(0 4px 4px rgba(30,60,62,.25))}',
      '#cf-life-bobber:before{content:none}',
      '#cf-life-bobber svg{width:100%;height:100%;display:block;overflow:visible}',
      '.cf-life-fishing-bobber.waiting{opacity:1;animation:cf-life-float 1.4s ease-in-out infinite}',
      '.cf-life-fishing-bobber.bite{opacity:1;animation:cf-life-bite .22s ease-in-out infinite alternate}',
      '@keyframes cf-life-float{50%{transform:translate(-50%,-65%)}}',
      '@keyframes cf-life-bite{to{transform:translate(-50%,-20%) scale(1.35)}}',
      '#cf-life-bobber.caught{opacity:1;animation:cf-life-catch .48s cubic-bezier(.2,.8,.3,1)}',
      '@keyframes cf-life-catch{0%{transform:translate(-50%,-50%) scale(.7) rotate(-8deg)}55%{transform:translate(-50%,-95%) scale(1.3) rotate(8deg)}100%{transform:translate(-50%,-50%) scale(1) rotate(0)}}',
      '#cf-fishing-spot.cf-life-cast{background:rgba(242,239,214,.78);border-color:#f7edc7;animation:cf-life-cast .48s ease-out}',
      '@keyframes cf-life-cast{0%{transform:translate(-50%,-50%) rotate(-16deg)}65%{transform:translate(-50%,-50%) rotate(8deg)}100%{transform:translate(-50%,-50%) rotate(0)}}',
      '#cf-fishing-spot.cf-life-bite{background:rgba(255,238,174,.94);border-color:#fff4be;box-shadow:0 0 0 10px rgba(255,231,150,.35),0 0 28px rgba(255,214,100,.72);animation:cf-life-reel .2s ease-in-out infinite alternate}',
      '@keyframes cf-life-reel{to{transform:translate(-50%,-50%) rotate(6deg) scale(1.04)}}',
      '#cf-gather-spot{background:rgba(229,210,174,.9);border-color:#e6c99c}',
      '#cf-gather-spot:after{content:"🪵";position:absolute;right:-13px;bottom:-12px;font-size:.56em;filter:drop-shadow(0 3px 2px rgba(70,49,32,.2))}',
      '#cf-fishing-spot:after{content:"〰️";position:absolute;right:2%;bottom:4%;font-size:.55em;transform:rotate(-18deg)}',
      '#cf-gather-spot.cf-life-chopping{animation:cf-life-axe .32s ease-in-out}',
      '.cf-life-axe{position:absolute;z-index:2;right:-8%;top:-22%;width:clamp(48px,7.5vmin,70px);height:clamp(58px,9vmin,86px);opacity:0;transform:rotate(-48deg);transform-origin:72% 78%;pointer-events:none;filter:drop-shadow(0 4px 3px rgba(62,45,32,.25))}',
      '.cf-life-axe svg{width:100%;height:100%;display:block;overflow:visible}',
      '#cf-gather-spot.cf-life-chopping .cf-life-axe{opacity:1;animation:cf-life-axe-swing .42s cubic-bezier(.25,.72,.28,1) both}',
      '@keyframes cf-life-axe-swing{0%{transform:rotate(-52deg) translate(-4px,-8px)}52%{transform:rotate(24deg) translate(4px,5px)}72%{transform:rotate(12deg) translate(1px,2px)}100%{transform:rotate(-48deg) translate(0,0)}}',
      '@keyframes cf-life-axe{0%{transform:translate(-50%,-50%) rotate(0)}45%{transform:translate(-50%,-50%) rotate(-18deg) scale(1.08)}100%{transform:translate(-50%,-50%) rotate(0)}}',
      '#cf-life-chop-pips{position:absolute;left:50%;top:calc(72% + clamp(76px,10vmin,92px));z-index:8;transform:translateX(-50%);display:flex;gap:8px;pointer-events:none}',
      '.cf-life-chop-pip{width:24px;height:12px;border-radius:12px;background:#9b704e;box-shadow:inset 0 2px rgba(255,255,255,.3)}',
      '.cf-life-chop-pip.done{background:#e7c58d;box-shadow:0 0 8px rgba(255,231,173,.6)}',
      '#cf-fish-basket:before{content:"🪣";font-size:clamp(36px,6vmin,50px)}',
      '#cf-wood-basket:before{content:"🪵";font-size:clamp(36px,6vmin,50px)}',
      '#app.cf-home-open #cf-life-house-door{display:none}',
      '#app.cf-home-open #cf-life-home{display:block}',
      '#app.cf-home-open #cf-world-nav,#app.cf-home-open #cf-plates,#app.cf-home-open #cf-cats,#app.cf-home-open #cf-gifts,#app.cf-home-open #cf-tray,#app.cf-home-open .cf-toggles,#app.cf-home-open #cf-placement-anchors,#app.cf-home-open #cf-fx,#app.cf-home-open #cf-rain{display:none!important}',
      '#app.cf-home-open #cf-scene-bg{opacity:0}',
      '@media(max-width:640px){#cf-life-home-recipes{width:94vw;grid-template-columns:repeat(2,minmax(0,1fr));max-height:70%}#cf-life-workshop-tray{max-width:70vw}}',
      '@media(max-height:500px){#cf-life-home-recipes{top:46%;max-height:70%;width:82vw}#cf-life-workshop-tray{bottom:66px}}',
      '.cf-life-home-cat{transition:left 1.15s cubic-bezier(.2,.7,.25,1),top 1.15s cubic-bezier(.2,.7,.25,1),transform .35s ease;will-change:left,top,transform}',
      '.cf-life-home-cat.walking{transition:left 1.15s cubic-bezier(.2,.7,.25,1),top 1.15s cubic-bezier(.2,.7,.25,1);animation:cf-life-cat-step .26s ease-in-out 4 alternate}',
      '.cf-life-home-cat.playing{animation:cf-life-hop .42s ease-in-out 3}',
      '.cf-life-home-cat{animation:cf-life-cat-idle 3s ease-in-out infinite}',
      '@keyframes cf-life-cat-idle{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.025)}}',
      '@keyframes cf-life-cat-step{from{transform:translate(-50%,-50%) translateY(0)}to{transform:translate(-50%,-50%) translateY(-4px)}}',
      '.cf-life-home-cat.resting{animation:cf-life-rest 2.8s ease-in-out infinite}',
      '@keyframes cf-life-rest{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-47%) scale(.94)}}',
      '.cf-life-home-cat.climbing{animation:cf-life-climb .72s ease-in-out infinite alternate}',
      '@keyframes cf-life-climb{to{transform:translate(-50%,-61%) rotate(-4deg)}}',
      '.cf-life-home-cat.watching{animation:cf-life-watch 2.6s ease-in-out infinite}',
      '@keyframes cf-life-watch{0%,100%{transform:translate(-50%,-50%) rotate(0)}50%{transform:translate(-50%,-53%) rotate(4deg)}}',
      '.cf-life-home-cat.curious{animation:cf-life-curious 1.1s ease-in-out infinite alternate}',
      '@keyframes cf-life-curious{to{transform:translate(-50%,-58%) rotate(5deg)}}',
      '.cf-life-home-cat.cozy{animation:cf-life-cozy 2.8s ease-in-out infinite;filter:drop-shadow(0 0 12px rgba(255,211,126,.72))}',
      '@keyframes cf-life-cozy{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-53%) scale(1.04)}}',
      '.cf-life-home-cat.playing{animation:cf-life-hop .42s ease-in-out 3}',
      '#cf-life-chop-pips{background:rgba(255,248,230,.72);padding:7px 11px;border-radius:20px;box-shadow:0 3px 9px rgba(65,52,38,.12)}',
      '.cf-life-chop-pip{width:clamp(25px,3.2vmin,38px);height:clamp(13px,1.7vmin,19px);transition:transform .14s ease,background .14s ease}',
      '.cf-life-chop-pip.done{transform:scale(1.12);background:#e8bf78}',
      '#cf-life-home[data-selecting="true"] .cf-life-home-anchor{opacity:.96;border-color:#678b63;box-shadow:0 0 0 5px rgba(231,239,208,.48)}',
      '.cf-life-home-item{width:clamp(150px,18vw,220px);height:clamp(112px,13.5vw,165px)}',
      '.cf-life-home-cat{background:transparent;border:0;border-radius:0;width:clamp(88px,12vmin,112px);height:clamp(88px,12vmin,112px);font-size:clamp(56px,8vmin,80px);filter:drop-shadow(0 7px 5px rgba(72,53,40,.2));display:grid;place-items:center}',
      '.cf-life-home-cat .art{width:100%;height:100%;display:block;object-fit:contain}',
      '@media(min-width:700px){#cf-life-home-cats .cf-life-home-cat .art{transform:scale(1.3)}}',
      '.cf-life-home-cat.crowded{width:clamp(88px,12vmin,112px);height:clamp(88px,12vmin,112px)}',
      '@media(orientation:portrait){.cf-life-home-item{width:clamp(108px,27vw,180px);height:clamp(81px,20.25vw,135px)}.cf-life-home-cat{width:clamp(78px,20vw,124px);height:clamp(78px,20vw,124px)}.cf-life-home-cat.crowded{width:clamp(46px,12vw,68px);height:clamp(46px,12vw,68px)}}',
      '.cf-life-home-cat-acc{position:absolute;right:-.08em;top:-.12em;font-size:.48em;line-height:1;filter:drop-shadow(0 2px 2px rgba(72,53,40,.2))}',
      '.cf-life-home-cat[data-mood]:not([data-mood=""])::after{content:attr(data-mood);position:absolute;right:2%;top:-7%;min-width:clamp(26px,3.2vmin,38px);height:clamp(26px,3.2vmin,38px);display:grid;place-items:center;border-radius:50%;background:rgba(255,248,230,.96);border:2px solid rgba(184,145,100,.72);box-shadow:0 3px 8px rgba(72,53,40,.2);font-size:clamp(17px,2.3vmin,25px);line-height:1}',
      '#cf-life-home-tray{max-width:min(46vw,420px);min-height:70px;align-items:center}',
      '.cf-life-recipe{min-height:clamp(100px,15vmin,138px)}',
      '.cf-life-recipe.unavailable{opacity:.66;filter:saturate(.72)}',
      '@media(orientation:portrait){#cf-life-home-tray{max-width:46vw;top:max(12px,env(safe-area-inset-top))}}',
      
      '@media(prefers-reduced-motion:reduce){.cf-life-home-cat,.cf-life-home-cat.playing,.cf-life-home-cat.resting,.cf-life-home-cat.climbing,.cf-life-home-cat.watching,.cf-life-home-cat.curious,.cf-life-home-cat.cozy,.cf-life-fishing-bobber,.cf-life-fishing-bobber.waiting,.cf-life-fishing-bobber.bite,.cf-life-fishing-bobber.caught,#cf-life-rod.casting,#cf-life-rod.reeling,#cf-gather-spot.cf-life-chopping,#cf-fishing-spot.cf-life-bite,#cf-fishing-spot.cf-life-cast{animation:none!important;transition:none!important}#cf-life-line.casting path{animation:none!important;stroke-dasharray:600 0}#cf-gather-spot.cf-life-chopping .cf-life-axe{animation:none!important;opacity:1}.cf-life-fishing-bobber.waiting,.cf-life-fishing-bobber.bite,.cf-life-fishing-bobber.caught{opacity:1}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function updateFishingLine() {
    if (!ui.linePath || !ui.rod || !ui.bobber || !stage) return;
    var stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;
    var start = null, end = null;
    try {
      var rodSvg = ui.rod.querySelector('svg');
      var rodPoint = rodSvg.createSVGPoint(); rodPoint.x = 84; rodPoint.y = 12;
      var rodScreen = rodPoint.matrixTransform(rodSvg.getScreenCTM());
      var bobberSvg = ui.bobber.querySelector('svg');
      var bobberPoint = bobberSvg.createSVGPoint(); bobberPoint.x = 24; bobberPoint.y = 2;
      var bobberScreen = bobberPoint.matrixTransform(bobberSvg.getScreenCTM());
      start = { x: rodScreen.x, y: rodScreen.y };
      end = { x: bobberScreen.x, y: bobberScreen.y };
    } catch (e) { /* fall back to responsive element bounds */ }
    if (!start || !end || !isFinite(start.x) || !isFinite(end.x)) {
      var rodRect = ui.rod.getBoundingClientRect(), bobberRect = ui.bobber.getBoundingClientRect();
      start = { x: rodRect.left + rodRect.width * .84, y: rodRect.top + rodRect.height * .1 };
      end = { x: bobberRect.left + bobberRect.width * .5, y: bobberRect.top + bobberRect.height * (2 / 64) };
    }
    var x1 = (start.x - stageRect.left) / stageRect.width * 1000;
    var y1 = (start.y - stageRect.top) / stageRect.height * 1000;
    var x2 = (end.x - stageRect.left) / stageRect.width * 1000;
    var y2 = (end.y - stageRect.top) / stageRect.height * 1000;
    var cx = x1 + (x2 - x1) * .56;
    var cy = Math.max(y1, y2) + Math.min(72, Math.max(20, Math.abs(x2 - x1) * .055));
    ui.linePath.setAttribute('d', 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
  }

  function addUI() {
    if (document.getElementById('cf-life-home')) return;
    var door = document.createElement('button');
    door.id = 'cf-life-house-door';
    door.type = 'button';
    door.setAttribute('aria-label', 'Уђи у кућу');
    stage.appendChild(door);

    var audio = document.createElement('button');
    audio.id = 'cf-life-audio';
    audio.type = 'button';
    audio.setAttribute('aria-label', 'Звук и музика');
    audio.setAttribute('aria-pressed', life.sound ? 'true' : 'false');
    audio.setAttribute('data-e', life.sound ? '🔊' : '🔇');
    stage.appendChild(audio);

    var rod = document.createElement('span');
    rod.id = 'cf-life-rod';
    rod.setAttribute('aria-hidden', 'true');
    rod.innerHTML = '<svg viewBox="0 0 100 120" focusable="false"><path d="M22 108Q38 52 84 12" fill="none" stroke="#704b38" stroke-width="11" stroke-linecap="round"/><path d="M22 108Q38 52 84 12" fill="none" stroke="#d7aa72" stroke-width="5" stroke-linecap="round"/><path d="M20 90L13 113Q24 122 36 112L33 92Z" fill="#9a6a4c" stroke="#704b38" stroke-width="4"/><circle cx="29" cy="87" r="13" fill="#d9b27d" stroke="#704b38" stroke-width="5"/><circle cx="29" cy="87" r="5" fill="#f5e4c4"/><path d="M30 74Q45 63 55 49" fill="none" stroke="#f2d7a6" stroke-width="3" stroke-linecap="round"/></svg>';
    stage.appendChild(rod);

    var lineSvg = document.createElementNS('http:' + String.fromCharCode(47, 47) + 'www.w3.org/2000/svg', 'svg');
    lineSvg.id = 'cf-life-line';
    lineSvg.setAttribute('viewBox', '0 0 1000 1000');
    lineSvg.setAttribute('preserveAspectRatio', 'none');
    lineSvg.setAttribute('aria-hidden', 'true');
    var linePath = document.createElementNS('http:' + String.fromCharCode(47, 47) + 'www.w3.org/2000/svg', 'path');
    linePath.setAttribute('d', 'M 0 0 Q 0 0 0 0');
    lineSvg.appendChild(linePath);
    stage.appendChild(lineSvg);

    var woodSpot = document.getElementById('cf-gather-spot');
    if (woodSpot && !woodSpot.querySelector('.cf-life-axe')) {
      var axe = document.createElement('span');
      axe.className = 'cf-life-axe';
      axe.setAttribute('aria-hidden', 'true');
      axe.innerHTML = '<svg viewBox="0 0 100 120" focusable="false"><path d="M27 105Q45 68 71 29" fill="none" stroke="#704b38" stroke-width="13" stroke-linecap="round"/><path d="M28 104Q47 67 72 29" fill="none" stroke="#d4a16d" stroke-width="5" stroke-linecap="round"/><path d="M62 39Q57 12 77 7Q98 12 94 35Q88 52 67 53L57 47Z" fill="#c5d2cb" stroke="#667b77" stroke-width="5" stroke-linejoin="round"/><path d="M76 13Q88 20 85 34" fill="none" stroke="#f7f3df" stroke-width="4" stroke-linecap="round"/><path d="M64 47L56 59" stroke="#704b38" stroke-width="6" stroke-linecap="round"/></svg>';
      woodSpot.appendChild(axe);
    }

    var bobber = document.createElement('span');
    bobber.id = 'cf-life-bobber';
    bobber.className = 'cf-life-fishing-bobber';
    bobber.setAttribute('aria-hidden', 'true');
    bobber.innerHTML = '<svg viewBox="0 0 48 64" focusable="false"><path d="M24 2V15" fill="none" stroke="#6d5948" stroke-width="4" stroke-linecap="round"/><path d="M24 12C13 12 7 20 7 32c0 14 7 24 17 24s17-10 17-24c0-12-6-20-17-20Z" fill="#f6f0df" stroke="#6d5948" stroke-width="3"/><path d="M24 12C13 12 7 20 7 32h34c0-12-6-20-17-20Z" fill="#e56b5d"/><path d="M8 31h32" stroke="#fff4e2" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="42" r="3" fill="#c9d8cf"/></svg>';
    stage.appendChild(bobber);

    var reelPips = document.createElement('div');
    reelPips.id = 'cf-life-reel-pips';
    reelPips.setAttribute('aria-hidden', 'true');
    for (var r = 0; r < 3; r++) { var reelPip = document.createElement('span'); reelPip.className = 'cf-life-reel-pip'; reelPips.appendChild(reelPip); }
    stage.appendChild(reelPips);

    var pips = document.createElement('div');
    pips.id = 'cf-life-chop-pips';
    pips.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) {
      var pip = document.createElement('span');
      pip.className = 'cf-life-chop-pip';
      pips.appendChild(pip);
    }
    stage.appendChild(pips);

    var toggle = document.createElement('button');
    toggle.id = 'cf-life-workshop-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Намештај за кућу');
    stage.appendChild(toggle);

    var recipes = document.createElement('div');
    recipes.id = 'cf-life-home-recipes';
    recipes.setAttribute('aria-label', 'Намештај за кућу');
    stage.appendChild(recipes);

    var tray = document.createElement('div');
    tray.id = 'cf-life-workshop-tray';
    tray.setAttribute('aria-label', 'Намештај за постављање');
    stage.appendChild(tray);

    var home = document.createElement('div');
    home.id = 'cf-life-home';
    home.hidden = true;
    home.innerHTML = '<img id="cf-life-home-bg" src="../assets/scenes/cat-forest-home.svg" alt="" decoding="async">' +
      '<div id="cf-life-home-items" aria-hidden="true"></div><div id="cf-life-home-cats"></div><div id="cf-life-home-anchors"></div>' +
      '<button id="cf-life-home-exit" type="button" aria-label="Излаз из куће"></button><div id="cf-life-home-tray" aria-label="Намештај за постављање"></div>';
    stage.appendChild(home);

    ui.door = door;
    ui.audio = audio;
    ui.bobber = bobber;
    ui.reelPips = reelPips;
    ui.rod = rod;
    ui.line = lineSvg;
    ui.linePath = linePath;
    ui.pips = pips;
    ui.toggle = toggle;
    ui.recipes = recipes;
    ui.tray = tray;
    ui.home = home;
    ui.homeBg = home.querySelector('#cf-life-home-bg');
    ui.homeItems = home.querySelector('#cf-life-home-items');
    ui.homeCats = home.querySelector('#cf-life-home-cats');
    ui.homeAnchors = home.querySelector('#cf-life-home-anchors');
    ui.homeTray = home.querySelector('#cf-life-home-tray');
    updateFishingLine();
    ui.homeExit = home.querySelector('#cf-life-home-exit');
  }

  function setSceneArtForHome() {
    if (!ui.homeBg) return;
    ui.homeBg.src = window.innerHeight > window.innerWidth
      ? '../assets/scenes/cat-forest-home-portrait.svg'
      : '../assets/scenes/cat-forest-home.svg';
  }

  function openHome() {
    life.home = true;
    app.classList.add('cf-home-open');
    ui.home.hidden = false;
    setSceneArtForHome();
    renderHome();
    sfx('door');
  }

  function closeHome() {
    var wasOpen = !!life.home;
    life.home = false;
    app.classList.remove('cf-home-open');
    ui.home.hidden = true;
    if (wasOpen) sfx('door');
  }

  function renderHome() {
    if (!ui.home || ui.home.hidden) return;
    ui.home.setAttribute('data-selecting', life.selectedHomeItem ? 'true' : 'false');
    ui.homeItems.innerHTML = '';
    ui.homeAnchors.innerHTML = '';
    for (var i = 0; i < HOME_ANCHORS.length; i++) {
      var anchor = homeAnchors()[i];
      var placed = life.houseItems.filter(function (item) { return item.anchor === i; })[0];
      var hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'cf-life-home-anchor' + (placed ? ' occupied' : '');
      hit.style.left = anchor.x + '%';
      hit.style.top = anchor.y + '%';
      hit.setAttribute('aria-label', placed ? 'Уклони или замени намештај' : 'Постави намештај');
      hit.dataset.anchor = String(i);
      hit.addEventListener('click', function () {
        var index = Number(this.dataset.anchor);
        if (life.selectedHomeItem) placeHomeItem(index);
        else removeHomeItem(index);
      });
      ui.homeAnchors.appendChild(hit);
      if (placed) {
        var visual = document.createElement('span');
        visual.className = 'cf-life-home-item';
        visual.style.left = anchor.x + '%';
        visual.style.top = anchor.y + '%';
        visual.setAttribute('aria-label', placed.name || 'Намештај');
        var svgNs = 'http:' + String.fromCharCode(47, 47) + 'www.w3.org/2000/svg';
        var art = document.createElementNS(svgNs, 'svg');
        art.setAttribute('viewBox', '0 0 160 120');
        art.setAttribute('aria-hidden', 'true');
        var use = document.createElementNS(svgNs, 'use');
        var symbol = placed.id.replace('home-', '');
        var artUrl = '../assets/scenes/cat-forest-home-furniture.svg#' + symbol;
        use.setAttribute('href', artUrl);
        use.setAttribute('width', '160');
        use.setAttribute('height', '120');
        art.appendChild(use);
        visual.appendChild(art);
        ui.homeItems.appendChild(visual);
      }
    }
    renderHomeCats();
    renderHomeTray(ui.homeTray);
  }

  function homeAnchors() { return window.innerHeight > window.innerWidth ? HOME_ANCHORS_PORTRAIT : HOME_ANCHORS; }

  function renderHomeCats() {
    ui.homeCats.innerHTML = '';
    var known = (hk.state().met || []).slice(0, 6);
    var portrait = window.innerHeight > window.innerWidth;
    var positions = [];
    var count = known.length;
    for (var p = 0; p < count; p++) {
      if (portrait) {
        var row = Math.floor(p / 3);
        var rowStart = row * 3;
        var rowCount = Math.min(3, count - rowStart);
        var column = p - rowStart;
        var rowXs = rowCount === 1 ? [50] : rowCount === 2 ? [32, 68] : [18, 50, 82];
        positions.push({ x: rowXs[column], y: row === 0 ? 74 : 91 });
      } else {
        var spread = count <= 1 ? 0.5 : p / (count - 1);
        var startX = count === 2 ? 30 : count === 3 ? 20 : 10;
        var endX = count === 2 ? 70 : count === 3 ? 80 : 90;
        positions.push({ x: count <= 1 ? 50 : startX + spread * (endX - startX), y: 82 });
      }
    }
    homeCatMotion = {};
    for (var i = 0; i < known.length; i++) {
      var cat = hk.data.cats.filter(function (x) { return x.id === known[i]; })[0]; if (!cat) continue;
      var button = document.createElement('button'); button.type = 'button'; button.className = 'cf-life-home-cat' + (known.length > 3 ? ' crowded' : '');
      button.style.left = positions[i].x + '%'; button.style.top = positions[i].y + '%';
      var homeArt = cat.art || HOME_CAT_ART[cat.id];
      if (homeArt && window.Art && window.Art.stemUrl) {
        var catImage = document.createElement('img'); catImage.className = 'art'; catImage.alt = ''; catImage.draggable = false;
        catImage.src = window.Art.stemUrl(homeArt); button.appendChild(catImage);
      } else { button.textContent = cat.emoji; }
      if (cat.acc) { var accessory = document.createElement('span'); accessory.className = 'cf-life-home-cat-acc'; accessory.textContent = cat.acc; button.appendChild(accessory); }
      button.setAttribute('aria-label', 'Поздрави мачку ' + cat.name); button.dataset.cat = cat.id; button.dataset.mood = catMoods[cat.id] || '';
      homeCatMotion[cat.id] = { targetX: positions[i].x, targetY: positions[i].y, homeX: positions[i].x, homeY: positions[i].y, actionClass: '', nextAt: now() + 900 + i * 650, walkUntil: 0, index: i };
      button.addEventListener('click', function () {
        var id = this.dataset.cat, available = life.houseItems.slice().sort(function (a, b) { return a.anchor - b.anchor; });
        var cycle = catCycles[id] || 0, item = available.length ? available[cycle % available.length] : null; catCycles[id] = cycle + 1;
        var recipe = item && HOME_RECIPES.filter(function (x) { return x.id === item.id; })[0];
        var mood = recipe && recipe.use === 'play' ? '🧶' : recipe && recipe.use === 'rest' ? '💤' : recipe && recipe.use === 'climb' ? '✨' : recipe && recipe.use === 'watch' ? '🐦' : recipe && recipe.use === 'display' ? '📚' : recipe && recipe.use === 'glow' ? '✨' : '❤️';
        var motion = homeCatMotion[id];
        if (item && motion && homeAnchors()[item.anchor]) { var target = homeAnchors()[item.anchor]; motion.targetX = Math.min(92, Math.max(8, target.x + (motion.index % 2 ? -4 : 4))); motion.targetY = Math.min(90, Math.max(48, target.y + 8)); motion.nextAt = now() + 2600; motion.walkUntil = now() + 1150; this.classList.add('walking'); this.style.left = motion.targetX + '%'; this.style.top = motion.targetY + '%'; }
        catMoods[id] = mood; this.dataset.mood = mood; this.classList.remove('playing'); void this.offsetWidth; this.classList.add('playing');
        sfx('cat'); if (window.playAnimalSound) window.playAnimalSound('Cat');
      });
      ui.homeCats.appendChild(button);
    }
  }

  function homeBehaviour(use) {
    var map = {
      rest: { className: 'resting', mood: '💤' },
      climb: { className: 'climbing', mood: '✨' },
      play: { className: 'playing', mood: '🧶' },
      watch: { className: 'watching', mood: '🐦' },
      display: { className: 'curious', mood: '📚' },
      glow: { className: 'cozy', mood: '✨' }
    };
    return map[use] || { className: 'curious', mood: '❤️' };
  }

  function clearHomeBehaviour(node) {
    node.classList.remove('playing', 'resting', 'climbing', 'watching', 'curious', 'cozy');
  }

  function updateHomeCats() {
    if (!life.home || !ui.home || ui.home.hidden) return;
    var clock = now(), nodes = ui.homeCats.querySelectorAll('.cf-life-home-cat');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i], motion = homeCatMotion[node.dataset.cat]; if (!motion) continue;
      if (motion.walkUntil && clock >= motion.walkUntil) {
        node.classList.remove('walking');
        if (motion.actionClass) node.classList.add(motion.actionClass);
        motion.walkUntil = 0;
      }
      if (clock < motion.nextAt) continue;
      var anchors = homeAnchors(), placed = life.houseItems.slice().sort(function (a, b) { return a.anchor - b.anchor; })[motion.index] || null;
      if (placed && anchors[placed.anchor]) {
        var recipe = HOME_RECIPES.filter(function (x) { return x.id === placed.id; })[0];
        var behaviour = homeBehaviour(recipe && recipe.use);
        clearHomeBehaviour(node);
        motion.actionClass = behaviour.className;
        node.dataset.mood = behaviour.mood;
        catMoods[node.dataset.cat] = behaviour.mood;
        motion.targetX = Math.min(92, Math.max(8, anchors[placed.anchor].x + (motion.index % 2 ? -5 : 5)));
        motion.targetY = Math.min(92, Math.max(48, anchors[placed.anchor].y + 8));
        motion.nextAt = clock + 5000 + motion.index * 300;
      } else {
        clearHomeBehaviour(node);
        motion.actionClass = '';
        node.dataset.mood = '';
        var phase = (Math.floor(clock / 1800) + motion.index) % 4;
        var driftX = [-4, 0, 4, 0][phase], driftY = [0, -3, 0, 3][phase];
        motion.targetX = Math.min(86, Math.max(14, motion.homeX + driftX));
        motion.targetY = Math.min(92, Math.max(71, motion.homeY + driftY));
        motion.nextAt = clock + 3600 + motion.index * 240;
      }
      node.classList.add('walking');
      node.style.left = motion.targetX + '%';
      node.style.top = motion.targetY + '%';
      motion.walkUntil = clock + 1150;
    }
  }

  function furnitureIcon(itemId, className) {
    var svgNs = 'http:' + String.fromCharCode(47, 47) + 'www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', '0 0 160 120');
    svg.setAttribute('class', className || 'cf-life-furniture-art');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = document.createElementNS(svgNs, 'use');
    use.setAttribute('href', '../assets/scenes/cat-forest-home-furniture.svg#' + String(itemId).replace(/^home-/, ''));
    use.setAttribute('width', '160');
    use.setAttribute('height', '120');
    svg.appendChild(use);
    return svg;
  }

  function renderHomeTray(node) {
    if (!node) return;
    node.innerHTML = '';
    life.houseCrafted.forEach(function (item) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'cf-life-home-crafted' + (life.selectedHomeItem === item.uid ? ' selected' : '');
      button.appendChild(furnitureIcon(item.id, 'cf-life-crafted-art'));
      button.setAttribute('aria-label', 'Изабери ' + item.name);
      button.setAttribute('aria-pressed', life.selectedHomeItem === item.uid ? 'true' : 'false');
      button.addEventListener('click', function () {
        life.selectedHomeItem = life.selectedHomeItem === item.uid ? null : item.uid;
        saveLife();
        renderHome();
        renderHomeTray(ui.tray);
      });
      node.appendChild(button);
    });
  }

  function renderHomeCrafted() {
    renderHomeTray(ui.tray);
    renderHomeTray(ui.homeTray);
  }

  function placeHomeItem(anchor) {
    var index = life.houseCrafted.findIndex(function (item) { return item.uid === life.selectedHomeItem; });
    if (index < 0 || !HOME_ANCHORS[anchor]) return false;
    var old = life.houseItems.filter(function (item) { return item.anchor === anchor; })[0];
    if (old) {
      life.houseItems = life.houseItems.filter(function (item) { return item.anchor !== anchor; });
      life.houseCrafted.push(old);
    }
    var item = life.houseCrafted.splice(index, 1)[0];
    life.houseItems.push({ uid: item.uid, id: item.id, emoji: item.emoji, name: item.name, anchor: anchor });
    life.selectedHomeItem = null;
    saveLife();
    renderHome();
    renderHomeCrafted();
    sfx('place');
    return true;
  }

  function removeHomeItem(anchor) {
    var item = life.houseItems.filter(function (x) { return x.anchor === anchor; })[0];
    if (!item) return false;
    life.houseItems = life.houseItems.filter(function (x) { return x.anchor !== anchor; });
    life.houseCrafted.push(item);
    saveLife();
    renderHome();
    renderHomeCrafted();
    sfx('place');
    return true;
  }

  function canCraft(recipe) {
    var s = hk.state();
    return s.woodCount >= recipe.wood;
  }

  function craftHomeItem(recipe) {
    if (!canCraft(recipe)) return false;
    var s = hk.state();
    hk.setResources(s.fishCount, s.woodCount - recipe.wood, s.keepsakes.slice());
    var item = { uid: 'home-' + (++itemSeq), id: recipe.id, emoji: recipe.emoji, name: recipe.name };
    life.houseCrafted.push(item);
    life.selectedHomeItem = item.uid;
    saveLife();
    renderHomeCrafted();
    renderHomeRecipes();
    sfx('craft');
    return true;
  }

  function renderHomeRecipes() {
    if (!ui.recipes) return;
    ui.recipes.innerHTML = '';
    HOME_RECIPES.forEach(function (recipe) {
      var card = document.createElement('button');
      var available = canCraft(recipe);
      card.type = 'button';
      card.disabled = !available;
      card.className = 'cf-life-recipe' + (available ? '' : ' unavailable');
      card.setAttribute('aria-label', 'Направи: ' + recipe.name + '. Потребно дрва: ' + recipe.wood);
      card.setAttribute('aria-disabled', available ? 'false' : 'true');
      var icon = document.createElement('span');
      icon.className = 'cf-life-recipe-icon';
      icon.appendChild(furnitureIcon(recipe.id, 'cf-life-recipe-art'));
      var name = document.createElement('span');
      name.className = 'cf-life-recipe-name';
      name.textContent = recipe.name;
      var cost = document.createElement('span');
      cost.className = 'cf-life-recipe-cost';
      for (var i = 0; i < recipe.wood; i++) {
        var log = document.createElement('span');
        log.textContent = '🪵';
        cost.appendChild(log);
      }
      card.appendChild(icon); card.appendChild(name); card.appendChild(cost);
      card.addEventListener('click', function () { craftHomeItem(recipe); });
      ui.recipes.appendChild(card);
    });
  }

  function toggleHomeCrafting() {
    var active = app.getAttribute('data-home-crafting') === 'true';
    app.setAttribute('data-home-crafting', active ? 'false' : 'true');
    if (!active) {
      renderHomeRecipes();
      renderHomeCrafted();
    }
    sfx('tap');
  }

  function applyAudio() {
    try {
      if (window.audioBuses && window.audioBuses.setBus) {
        window.audioBuses.setBus('sfx', life.sound ? 1 : 0, 80);
        window.audioBuses.setBus('music', life.sound ? 0.42 : 0, 120);
        window.audioBuses.setBus('speech', life.sound ? 1 : 0, 80);
      }
    } catch (e) { /* optional audio */ }
  }

  function updateAudioButton() {
    applyAudio();
    ui.audio.setAttribute('data-e', life.sound ? '🔊' : '🔇');
    ui.audio.setAttribute('aria-pressed', life.sound ? 'true' : 'false');
    ui.audio.setAttribute('aria-label', life.sound ? 'Искључи звук и музику' : 'Укључи звук и музику');
  }

  function toggleAudio() {
    life.sound = !life.sound;
    saveLife();
    updateAudioButton();
    if (life.sound) {
      unlockAudio();
      sfx('craft');
    }
  }

  function resetFishingUI() {
    if (!ui.bobber || !ui.reelPips || !ui.rod) return;
    ui.bobber.className = 'cf-life-fishing-bobber';
    ui.reelPips.classList.remove('active', 'cue');
    var pips = ui.reelPips.querySelectorAll('.cf-life-reel-pip');
    for (var i = 0; i < pips.length; i++) pips[i].classList.remove('done', 'cue');
    ui.rod.classList.remove('reeling', 'casting');
    if (ui.line) ui.line.classList.remove('active', 'casting', 'reeling', 'caught');
    updateFishingLine();
    var spot = document.getElementById('cf-fishing-spot');
    if (spot) { spot.classList.remove('cf-life-bite', 'cf-life-cast'); spot.dataset.e = '🎣'; spot.setAttribute('aria-label', 'Забаци удицу'); }
  }

  function renderReelPips() {
    var pips = ui.reelPips.querySelectorAll('.cf-life-reel-pip');
    for (var i = 0; i < pips.length; i++) { pips[i].classList.toggle('done', i < fish.reels); pips[i].classList.toggle('cue', fish.phase === 'reeling' && fish.tugVisible && i === fish.reels); }
    ui.reelPips.classList.toggle('active', fish.phase === 'reeling');
    ui.reelPips.classList.toggle('cue', fish.phase === 'reeling' && fish.tugVisible);
  }

  function startReeling() {
    fish.phase = 'reeling';
    fish.reels = 0;
    fish.lastReelAt = now();
    fish.nextTugAt = now() + 650;
    fish.tugUntil = fish.nextTugAt + 1250;
    fish.tugVisible = false;
    ui.bobber.className = 'cf-life-fishing-bobber reeling';
    ui.rod.classList.add('reeling');
    ui.line.classList.remove('casting', 'caught'); ui.line.classList.add('active', 'reeling');
    updateFishingLine();
    var spot = document.getElementById('cf-fishing-spot');
    spot.classList.remove('cf-life-bite');
    spot.classList.add('cf-life-cast');
    spot.dataset.e = '🎣';
    spot.setAttribute('aria-label', 'Сачекај да риба повуче — онда навијај');
    renderReelPips();
    sfx('reel');
  }

  function reelFish() {
    var clock = now();
    if (!fish.tugVisible || clock < fish.nextTugAt || clock > fish.tugUntil) {
      playTone('sfx', 420, 0.06, 'sine', 0.035);
      return;
    }
    fish.reels++;
    fish.lastReelAt = clock;
    fish.tugVisible = false;
    ui.bobber.classList.remove('tug');
    fish.nextTugAt = clock + 650;
    fish.tugUntil = fish.nextTugAt + 1250;
    renderReelPips();
    if (fish.reels >= 3) { catchFish(); return; }
    document.getElementById('cf-fishing-spot').setAttribute('aria-label', 'Сачекај следећи потез рибе — још ' + (3 - fish.reels) + ' пута');
    sfx('reel');
  }

  function startFishing() {
    if (fish.phase !== 'ready') return;
    fish.reels = 0; fish.lastReelAt = 0; renderReelPips();
    ui.rod.classList.remove('reeling');
    fish.phase = 'waiting';
    fish.cycle++;
    fish.biteAt = now() + 2100 + (fish.cycle % 3) * 420;
    ui.bobber.className = 'cf-life-fishing-bobber waiting';

    var spot = document.getElementById('cf-fishing-spot');
    spot.classList.add('cf-life-cast');
    ui.rod.classList.remove('casting');
    void ui.rod.offsetWidth;
    ui.rod.classList.add('casting');
    ui.line.classList.remove('reeling', 'caught'); ui.line.classList.add('active', 'casting');
    updateFishingLine();
    spot.classList.remove('cf-life-bite');
    spot.dataset.e = '🎣';
    spot.setAttribute('aria-label', 'Чекај да риба загризе');
    sfx('cast');
  }

  function catchFish() {
    var s = hk.state();
    if (s.fishCount < 24) hk.setResources(s.fishCount + 1, s.woodCount, s.keepsakes);
    fish.phase = 'caught';
    fish.resetAt = now() + 800;
    fish.reels = 3;
    fish.tugVisible = false;
    ui.reelPips.classList.remove('active', 'cue');
    ui.rod.classList.remove('reeling');
    ui.line.classList.remove('reeling'); ui.line.classList.add('active', 'caught');
    ui.bobber.className = 'cf-life-fishing-bobber caught';
    updateFishingLine();

    var spot = document.getElementById('cf-fishing-spot');
    spot.classList.remove('cf-life-bite');
    spot.classList.add('cf-life-cast');
    spot.dataset.e = '🐟';
    spot.setAttribute('aria-label', 'Уловљена риба');
    sfx('catch');
  }

  function onFishingClick(event) {
    if (event) { event.preventDefault(); event.stopImmediatePropagation(); }
    unlockAudio();
    var clock = now();
    if (fish.phase === 'ready') {
      startFishing();
    } else if (fish.phase === 'bite' && clock <= fish.biteUntil) {
      startReeling();
    } else if (fish.phase === 'reeling') {
      reelFish();
    } else if (fish.phase === 'waiting') {
      playTone('sfx', 420, 0.07, 'sine', 0.05);
    }
  }

  function onWoodClick(event) {
    if (event) { event.preventDefault(); event.stopImmediatePropagation(); } unlockAudio();
    var s = hk.state(); if (s.woodCount >= 50) return;
    var clock = now(), elapsed = wood.lastAt ? clock - wood.lastAt : 0;
    if (wood.chops && elapsed > 1650) wood.chops = 0;
    if (wood.chops && elapsed < 220) { playTone('sfx', 250, 0.045, 'sine', 0.035); return; }
    wood.chops++; wood.lastAt = clock || -1; wood.swingUntil = clock + 420;
    var spot = document.getElementById('cf-gather-spot'); spot.classList.remove('cf-life-chopping'); void spot.offsetWidth; spot.classList.add('cf-life-chopping');
    var pips = ui.pips.querySelectorAll('.cf-life-chop-pip'); for (var i = 0; i < pips.length; i++) pips[i].classList.toggle('done', i < wood.chops);
    sfx('chop');
    if (wood.chops >= 3) { hk.setResources(s.fishCount, s.woodCount + 1, s.keepsakes); wood.chops = 0; wood.lastAt = 0; for (var j = 0; j < pips.length; j++) pips[j].classList.remove('done'); sfx('wood'); }
  }

  function updateMechanics() {
    var clock = now();
    var spot = document.getElementById('cf-fishing-spot');
    if (fish.phase === 'waiting' && clock >= fish.biteAt) {
      fish.phase = 'bite';
      fish.biteUntil = fish.biteAt + 2450;
      ui.bobber.className = 'cf-life-fishing-bobber bite';
      updateFishingLine();

      spot.classList.add('cf-life-bite');
      spot.dataset.e = '🐟';
      spot.setAttribute('aria-label', 'Риба је загризла — повуци удицу');
      sfx('bite');
    } else if (fish.phase === 'bite' && clock > fish.biteUntil) {
      fish.phase = 'ready';
      ui.bobber.className = 'cf-life-fishing-bobber';
      ui.line.classList.remove('active', 'casting', 'reeling', 'caught');
      ui.rod.classList.remove('reeling');
      ui.reelPips.classList.remove('active');
      fish.reels = 0; fish.lastReelAt = 0; fish.nextTugAt = 0; fish.tugUntil = 0; fish.tugVisible = false;
      spot.classList.remove('cf-life-bite', 'cf-life-cast');
      spot.dataset.e = '🎣';
      spot.setAttribute('aria-label', 'Забаци удицу');
    } else if (fish.phase === 'caught' && clock >= fish.resetAt) {
      fish.phase = 'ready';
      ui.rod.classList.remove('reeling');
      ui.bobber.className = 'cf-life-fishing-bobber';
      ui.line.classList.remove('active', 'casting', 'reeling', 'caught');
      ui.reelPips.classList.remove('active', 'cue');
      fish.reels = 0; fish.lastReelAt = 0; fish.nextTugAt = 0; fish.tugUntil = 0; fish.tugVisible = false;
      spot.classList.remove('cf-life-bite', 'cf-life-cast');
      spot.dataset.e = '🎣';
      spot.setAttribute('aria-label', 'Забаци удицу');
    }
    if (fish.phase === 'reeling') {
      if (!fish.tugVisible && clock >= fish.nextTugAt && clock <= fish.tugUntil) {
        fish.tugVisible = true;
        ui.bobber.classList.add('tug');
        updateFishingLine();
        renderReelPips();
        spot.setAttribute('aria-label', 'Риба повлачи — навијај сада');
        sfx('bite');
      } else if (fish.tugVisible && clock > fish.tugUntil) {
        fish.tugVisible = false;
        ui.bobber.classList.remove('tug');
        updateFishingLine();
        fish.nextTugAt = clock + 550;
        fish.tugUntil = fish.nextTugAt + 1250;
        renderReelPips();
        spot.setAttribute('aria-label', 'Сачекај следећи потез рибе — још ' + (3 - fish.reels) + ' пута');
      } else if (!fish.tugVisible && clock > fish.tugUntil) {
        fish.nextTugAt = clock + 550;
        fish.tugUntil = fish.nextTugAt + 1250;
      }
    }
    if (wood.swingUntil && clock >= wood.swingUntil) { var woodSpot = document.getElementById('cf-gather-spot'); if (woodSpot) woodSpot.classList.remove('cf-life-chopping'); wood.swingUntil = 0; }
    if (wood.chops && wood.lastAt && clock - wood.lastAt > 1650) { wood.chops = 0; var resetPips = ui.pips.querySelectorAll('.cf-life-chop-pip'); for (var p = 0; p < resetPips.length; p++) resetPips[p].classList.remove('done'); }
    if (life.home) updateHomeCats();
    if (music.unlocked && life.sound && !document.hidden && clock >= music.nextAt) {
      var step = music.step % MUSIC_NOTES.length;
      var note = MUSIC_NOTES[step], chord = MUSIC_CHORDS[Math.floor(step / 8) % MUSIC_CHORDS.length];
      if (note > 0) {
        playTone('music', note, 0.58, 'sine', 0.038);
        playTone('music', note * 2, 0.28, 'triangle', 0.009, 0.04);
      }
      if (step % 8 === 0) {
        playTone('music', chord[0], 1.9, 'sine', 0.026);
        playTone('music', chord[2], 1.05, 'triangle', 0.014, 0.05);
        playTone('music', chord[3], 0.9, 'sine', 0.011, 0.12);
      } else if (step % 4 === 2) {
        playTone('music', chord[1], 0.52, 'sine', 0.012, 0.04);
      }
      if (step % 8 === 6 && note > 0) playTone('music', note * 1.5, 0.36, 'sine', 0.009, 0.1);
      music.step++;
      music.nextAt = clock + 540;
    }
  }

  function frame() {
    if (hk && app && !document.hidden) updateMechanics();
    rafId = requestAnimationFrame(frame);
  }

  function install() {
    if (hooked || !window.__catForest) return;
    hooked = true;
    hk = window.__catForest;
    app = document.getElementById('app');
    stage = document.getElementById('cf-stage');
    if (!app || !stage) return;
    readLife();
    if (!window.__cfLifeToneWrapped && window.tone) {
      var originalTone = window.tone;
      window.tone = function () { if (life.sound) return originalTone.apply(window, arguments); };
      window.__cfLifeToneWrapped = true;
    }
    if (!window.__cfLifeSweepWrapped && window.sweep) {
      var originalSweep = window.sweep;
      window.sweep = function () { if (life.sound) return originalSweep.apply(window, arguments); };
      window.__cfLifeSweepWrapped = true;
    }
    addStyle();
    addUI();
    updateAudioButton();
    var originalReset = hk.reset;
    hk.reset = function () {
      originalReset();
      life.houseCrafted = []; life.houseItems = []; life.selectedHomeItem = null;
      life.home = false; life.sound = true; music.unlocked = false; music.step = 0; music.nextAt = 0; itemSeq = 0; fish = { phase: 'ready', biteAt: 0, biteUntil: 0, resetAt: 0, cycle: 0, reels: 0, lastReelAt: 0, nextTugAt: 0, tugUntil: 0, tugVisible: false }; resetFishingUI();
      wood = { chops: 0, lastAt: 0, swingUntil: 0 }; catMoods = {}; catCycles = {};
      try { localStorage.removeItem(KEY); } catch (e) {}
      if (ui.home) ui.home.hidden = true;
      app.classList.remove('cf-home-open'); app.setAttribute('data-home-crafting', 'false');
      renderHomeCrafted(); updateAudioButton();
    };

    ui.door.addEventListener('click', openHome);
    ui.homeExit.addEventListener('click', closeHome);
    ui.audio.addEventListener('click', function (event) { event.stopPropagation(); toggleAudio(); });
    ui.toggle.addEventListener('click', toggleHomeCrafting);
    document.getElementById('cf-workshop-path').addEventListener('click', function () {
      if (app.getAttribute('data-home-crafting') === 'true') renderHomeRecipes();
      renderHomeCrafted();
    });
    var pond = document.getElementById('cf-fishing-spot');
    var gather = document.getElementById('cf-gather-spot');
    pond.dataset.e = '🎣';
    pond.setAttribute('aria-label', 'Забаци удицу');
    gather.dataset.e = '🪓';
    gather.setAttribute('aria-label', 'Замахни секиром');
    pond.addEventListener('click', onFishingClick, true);
    gather.addEventListener('click', onWoodClick, true);

    app.addEventListener('click', function () { unlockAudio(); }, true);
    app.addEventListener('pointerdown', function (event) {
      unlockAudio();
      var target = event.target && event.target.closest ? event.target.closest(
        '#cf-pond-path,#cf-wood-path,#cf-workshop-path,#cf-friends,.cf-treat,.cf-plate,.cf-cat,.cf-anchor,.cf-life-home-cat,.cf-life-home-anchor,.cf-recipe-card,.cf-crafted-item'
      ) : null;
      if (target) sfx('tap');
    }, true);
    window.addEventListener('resize', function () {
      updateFishingLine();
      if (life.home) { setSceneArtForHome(); renderHome(); }
    });
    renderHomeCrafted();
    renderHomeRecipes();
    rafId = requestAnimationFrame(frame);
    window.__catForestLife = {
      state: function () {
        return {
          fishing: { phase: fish.phase, biteAt: fish.biteAt, biteUntil: fish.biteUntil, reels: fish.reels, tugVisible: fish.tugVisible, nextTugAt: fish.nextTugAt, tugUntil: fish.tugUntil },
          woodChops: wood.chops,
          woodLastAt: wood.lastAt,
          homeCats: Object.keys(homeCatMotion).map(function (id) { return { id: id, targetX: homeCatMotion[id].targetX, targetY: homeCatMotion[id].targetY, index: homeCatMotion[id].index }; }),
          homeOpen: !!life.home,
          houseCrafted: life.houseCrafted.map(function (x) { return x.id; }),
          houseItems: life.houseItems.map(function (x) { return { id: x.id, anchor: x.anchor }; }),
          sound: life.sound,
          musicUnlocked: music.unlocked,
          musicStep: music.step
        };
      },
      enterHome: openHome,
      exitHome: closeHome,
      stepHomeCats: updateHomeCats,
      stepMechanics: updateMechanics,
      startFishing: startFishing,
      tapFishing: onFishingClick,
      tapWood: onWoodClick,
      craft: function (id) {
        var recipe = HOME_RECIPES.filter(function (r) { return r.id === id; })[0];
        return recipe ? craftHomeItem(recipe) : false;
      },
      place: placeHomeItem,
      remove: removeHomeItem,
      prepareFishBite: function () {
        if (fish.phase === 'ready') startFishing();
        fish.phase = 'bite'; fish.biteUntil = now() + 3500; fish.reels = 0; fish.lastReelAt = 0; fish.nextTugAt = 0; fish.tugUntil = 0; fish.tugVisible = false;
        ui.bobber.className = 'cf-life-fishing-bobber bite';
        ui.rod.classList.remove('casting');
        ui.line.classList.remove('casting', 'reeling', 'caught'); ui.line.classList.add('active');
        updateFishingLine();
        var spot = document.getElementById('cf-fishing-spot');
        spot.classList.add('cf-life-bite'); spot.dataset.e = '🐟';
        spot.setAttribute('aria-label', 'Риба је загризла — повуци удицу'); return true;
      },
      prepareWood: function (n) {
        wood.chops = Math.max(0, Math.min(2, n | 0)); wood.lastAt = now() - 420;
        var pips = ui.pips.querySelectorAll('.cf-life-chop-pip');
        for (var i = 0; i < pips.length; i++) pips[i].classList.toggle('done', i < wood.chops);
        return true;
      },
      setHouseItems: function (items) {
        life.houseItems = (items || []).filter(validPlaced).slice(0, HOME_ANCHORS.length);
        life.houseCrafted = []; life.selectedHomeItem = null; saveLife();
        if (life.home) renderHome(); renderHomeCrafted(); return life.houseItems.length;
      },
      showHomeCrafting: function () {
        app.setAttribute('data-home-crafting', 'true'); renderHomeRecipes(); renderHomeCrafted(); return true;
      },
      reset: function () {
        life = { houseCrafted: [], houseItems: [], selectedHomeItem: null, sound: true, home: false };
        itemSeq = 0;
        music.unlocked = false; music.step = 0; music.nextAt = 0;
        fish = { phase: 'ready', biteAt: 0, biteUntil: 0, resetAt: 0, cycle: 0, reels: 0, lastReelAt: 0, nextTugAt: 0, tugUntil: 0, tugVisible: false };
        resetFishingUI();
        wood = { chops: 0, lastAt: 0, swingUntil: 0 };
        catMoods = {}; catCycles = {};
        try { localStorage.removeItem(KEY); } catch (e) {}
        closeHome();
        renderHomeCrafted(); updateAudioButton();
      },
      recipes: HOME_RECIPES
    };
  }

  if (typeof baseStart === 'function') {
    window.startCatForest = function () {
      baseStart();
      install();
    };
  }
})();