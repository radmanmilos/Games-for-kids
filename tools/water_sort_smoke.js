/* Browser smoke for Башта боја: rules, real tap flow, save controls and four viewports. */
'use strict';
const { start, check, sleep } = require('./headless.js');
const { checkRouteWired } = require('./route_contract.js');

(async function () {
  const h = await start({ page: '/pages/water_sort.html', tag: 'water-sort-smoke', width: 1024, height: 800 });
  try {
    let ready = false;
    for (let i = 0; i < 30 && !ready; i++) {
      ready = await h.evalv('typeof window.startWaterSort === "function" && !!window.__waterSort && !!document.querySelector(".ws-tube")');
      if (!ready) await sleep(150);
    }
    check('Башта боја boots once with its game hook and vase board', ready);
    if (!ready) return;

    await h.evalv('window.celebrate = function() {}; window.speech = { speak: function(){}, cancel: function(){} }; window.audioBuses.play = function() {}; window.audioBuses.speakWithDuck = function(t, cb){ if (cb) cb(); }; true');
    const state = async () => JSON.parse(await h.evalv('JSON.stringify(window.__waterSort.state())'));
    await h.evalv('localStorage.removeItem("waterSortSave"); window.__waterSort.loadLevel(1, false)');
    const initial = await state();
    check('level 1 starts with three colours and two empty vases',
      initial.level === 1 && initial.colorCount === 3 && initial.emptyCount === 2, JSON.stringify(initial));
    check('initial board is mixed and contains the expected seven vases',
      initial.tubes.length === 7 && initial.mixedTubeCount >= 2, JSON.stringify(initial));
    check('distinct vessel ornaments are visible on the opening level',
      await h.evalv('document.querySelectorAll(".ws-vessel-ornament").length >= 6 && document.querySelector(".ws-vessel-ornament--flower") && document.querySelector(".ws-vessel-ornament--amphora") && document.querySelector(".ws-vessel-ornament--lantern")'));
    check('the first level immediately presents a playful variety of vessel silhouettes',
      await h.evalv('new Set([...document.querySelectorAll(".ws-vase")].map(v=>[...v.classList].find(c=>c.indexOf("ws-vase--")===0))).size >= 4'));
    check('each vase is a native button with a Serbian accessible label and pressed state',
      await h.evalv('(() => { const b=document.querySelector(".ws-tube"); return !!b && b.tagName === "BUTTON" && b.hasAttribute("aria-label") && b.hasAttribute("aria-pressed") && /Боца/.test(b.getAttribute("aria-label")); })()'));
    check('liquid segments expose non-colour patterns',
      await h.evalv('document.querySelectorAll(".ws-liquid[data-pattern]").length > 0'));
    check('glass vases have layered depth and curved silhouettes',
      await h.evalv('(() => { const v=document.querySelector(".ws-vase"); const c=getComputedStyle(v); return !!v && c.boxShadow !== "none" && c.borderRadius !== "0px"; })()'));
    await h.evalv('window.__waterSort.loadLevel(16, false)');
    check('the final garden chapter has six colours and a cat-shaped goal vase',
      await h.evalv('window.__waterSort.state().level === 16 && window.__waterSort.state().colorCount === 6 && !!document.querySelector(".ws-vase--goal.ws-vase--goal-animal") && !!document.querySelector(".ws-goal-badge")'));
    check('four garden themes are represented by the chapter metadata',
      await h.evalv('window.waterSortLogic.CHAPTERS.map(c=>c.id).join(",") === "meadow,butterfly,moonpond,starflower"'));
    check('chapter scenery follows the current level theme',
      await h.evalv('document.body.dataset.wsTheme === "starflower" && document.getElementById("ws-chapter").textContent === "Врт звезданог цвећа"'));
    const goalState = await state();
    const wrongGoalSource = goalState.tubes.findIndex((tube,index)=>index !== goalState.goalBottle.tubeIndex && tube.length && tube[tube.length-1] !== goalState.goalBottle.color);
    check('the cat goal bottle rejects a different colour', wrongGoalSource >= 0 && await h.evalv('window.waterSortLogic.canPour(window.__waterSort.state().tubes,' + wrongGoalSource + ',' + goalState.goalBottle.tubeIndex + ',window.__waterSort.state().goalBottle) === false'));
    check('the cat goal bottle accepts its marked colour',
      await h.evalv('(()=>{const s=window.__waterSort.state();const b=s.tubes.map(()=>[]);b[0]=[s.goalBottle.color];b[s.goalBottle.tubeIndex]=[s.goalBottle.color];return window.waterSortLogic.canPour(b,0,s.goalBottle.tubeIndex,s.goalBottle);})()'));
    await h.evalv('window.__waterSort.tap(' + wrongGoalSource + '); window.__waterSort.tap(' + goalState.goalBottle.tubeIndex + ')');
    check('offering the cat bottle another colour keeps the source selected and explains the rule',
      await h.evalv('window.__waterSort.state().selected === ' + wrongGoalSource + ' && /Мачка-бокал прима само/.test(document.getElementById("ws-feedback").textContent)'));
    await h.evalv('window.__waterSort.solveForReview()');
    check('solving the final cat-goal stage fills the locked vase and celebrates',
      await h.evalv('window.__waterSort.state().won === true && !!document.querySelector(".ws-tube.is-goal.is-complete .ws-vase--goal") && /Мачка-бокал је напуњена/.test(document.getElementById("ws-win").textContent)'));
    await h.evalv('window.__waterSort.loadLevel(5, false)');
    check('the butterfly greenhouse has a butterfly scene motif and amphora vase',
      await h.evalv('getComputedStyle(document.querySelector(".ws-garden-motif--butterfly")).display === "block" && !!document.querySelector(".ws-vase--amphora")'));
    await h.evalv('window.__waterSort.loadLevel(9, false)');
    check('the moon pond has its moon scene motif and bulb vase',
      await h.evalv('getComputedStyle(document.querySelector(".ws-garden-motif--moon")).display === "block" && !!document.querySelector(".ws-vase--bulb")'));
    await h.evalv('window.__waterSort.loadLevel(13, false)');
    check('the starflower garden has a star cluster and crystal vase',
      await h.evalv('getComputedStyle(document.querySelector(".ws-garden-motif--stars")).display === "block" && !!document.querySelector(".ws-vase--crystal")'));
    await h.evalv('window.__waterSort.loadLevel(1, false)');
    await h.evalv('window.__waterSort.hint()');
    check('the free hint highlights a legal source and destination',
      await h.evalv('!!document.querySelector(".ws-tube.is-hint-source") && !!document.querySelector(".ws-tube.is-hint-target") && /Пробај да сипаш/.test(document.getElementById("ws-feedback").textContent)'));
    check('the garden progress trail contains all sixteen stages',
      await h.evalv('document.querySelectorAll(".ws-progress-dot").length === 16'));
    await h.evalv('window.__waterSort.loadLevel(1, false)');
    check('vase tap targets advertise touch-friendly interaction',
      await h.evalv('getComputedStyle(document.querySelector(".ws-tube")).touchAction === "manipulation"'));

    checkRouteWired('water_sort', 'game-water-sort', 'pages/water_sort.html', {
      back: 'water-sort-back', start: 'startWaterSort', check
    });

    await h.c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    const legal = JSON.parse(await h.evalv('JSON.stringify(window.waterSortLogic.legalMoves(window.__waterSort.state().tubes)[0] || null)'));
    check('initial board offers at least one legal pour', !!legal, JSON.stringify(legal));
    if (legal) {
      await h.evalv('document.querySelectorAll(".ws-tube")[' + legal.from + '].click()');
      const selected = await state();
      check('tapping a source vase selects it', selected.selected === legal.from);
      await h.evalv('document.querySelectorAll(".ws-tube")[' + legal.to + '].click()');
      const moved = await state();
      check('tapping a legal destination performs one pour and records undo',
        moved.historyLength === 1 && moved.selected === -1 && JSON.stringify(moved.tubes) !== JSON.stringify(initial.tubes));
      await sleep(70);
      check('a legal pour visibly lifts and tilts the source while the receiver reacts',
        await h.evalv('(()=>{const s=document.querySelector(".ws-tube.is-pouring");const t=document.querySelector(".ws-tube.is-receiving");return !!s&&!!t&&getComputedStyle(s).animationName.includes("ws-source-lift")&&getComputedStyle(s.querySelector(".ws-vase")).animationName.includes("ws-source-tilt")&&getComputedStyle(t.querySelector(".ws-vase")).animationName.includes("ws-catch-pour");})()'));
      check('the liquid stream is an animated curved path with a moving highlight',
        await h.evalv('(()=>{const p=document.querySelector(".ws-pour-curve");const h=document.querySelector(".ws-pour-highlight");const r=document.querySelector(".ws-pour-ripple");const drops=document.querySelectorAll(".ws-pour-drop animateMotion");const a=p&&p.getAnimations().find(x=>String(x.animationName||"").includes("ws-curve-pour"));return !!p&&!!h&&!!r&&drops.length===3&&p.getAttribute("d").includes("Q")&&!!a&&a.playState==="running"&&getComputedStyle(h).animationName.includes("ws-curve-pour")&&getComputedStyle(r).animationName.includes("ws-ripple-flow")&&getComputedStyle(p.closest(".ws-pour-svg")).zIndex==="20"&&getComputedStyle(p).strokeDasharray!=="none"&&p.getAttribute("pathLength")==="1";})()'));
      const streamTimeAtStart = Number(await h.evalv('(()=>{const p=document.querySelector(".ws-pour-curve");const a=p&&p.getAnimations().find(x=>String(x.animationName||"").includes("ws-curve-pour"));return a? a.currentTime : -1;})()'));
      await sleep(260);
      const streamTimeDuringPour = Number(await h.evalv('(()=>{const p=document.querySelector(".ws-pour-curve");const a=p&&p.getAnimations().find(x=>String(x.animationName||"").includes("ws-curve-pour"));return a? a.currentTime : -1;})()'));
      check('the liquid stream visibly draws from source toward receiver during the pour',
        streamTimeAtStart >= 0 && streamTimeDuringPour > streamTimeAtStart);
      await sleep(560);
      check('the source lift and coloured stream remain present through the main pour beat',
        await h.evalv('(()=>{const s=document.querySelector(".ws-tube.is-pouring");const p=document.querySelector(".ws-pour-curve");return !!s&&!!p&&getComputedStyle(s).animationName.includes("ws-source-lift")&&getComputedStyle(p).animationName.includes("ws-curve-pour");})()'));
      await h.evalv('document.getElementById("ws-undo").click()');
      const undone = await state();
      check('undo restores the exact previous board',
        JSON.stringify(undone.tubes) === JSON.stringify(initial.tubes) && undone.historyLength === 0);
    }

    await h.evalv('window.__waterSort.loadLevel(1, false)');
    const bloomSolution = JSON.parse(await h.evalv('JSON.stringify(window.__waterSort.solution())'));
    let pollinatorSeen = false;
    for (const move of bloomSolution) {
      await h.evalv('window.__waterSort.tap(' + move.from + '); window.__waterSort.tap(' + move.to + ')');
      if (await h.evalv('!!document.querySelector(".ws-pollinator")')) { pollinatorSeen = true; break; }
    }
    check('completing a colour vase grows a flower crown and sends a firefly toward a legal next destination',
      pollinatorSeen && await h.evalv('!!document.querySelector(".ws-bloom-crown")'));
    await h.evalv('window.__waterSort.restart()');
    const reset = await state();
    check('restart restores the deterministic initial board', JSON.stringify(reset.tubes) === JSON.stringify(initial.tubes));

    let mismatch = null;
    for (let from = 0; from < initial.tubes.length && !mismatch; from++) {
      const source = initial.tubes[from];
      if (!source.length) continue;
      for (let to = 0; to < initial.tubes.length; to++) {
        const target = initial.tubes[to];
        if (from !== to && target.length > 0 && target.length < 4 && target[target.length - 1] !== source[source.length - 1]) {
          mismatch = { from: from, to: to };
          break;
        }
      }
    }
    if (mismatch) {
      await h.evalv('document.querySelectorAll(".ws-tube")[' + mismatch.from + '].click()');
      await h.evalv('document.querySelectorAll(".ws-tube")[' + mismatch.to + '].click()');
      const switched = await state();
      check('a mismatched tap never pours liquid and lets the child switch source',
        JSON.stringify(switched.tubes) === JSON.stringify(initial.tubes) && switched.selected === mismatch.to, JSON.stringify(switched));
      check('a mismatched colour gives a brief bottle wobble cue',
        await h.evalv('!!document.querySelector(".ws-tube.is-wrong")'));
      check('a mismatched colour also nudges the play area gently',
        await h.evalv('document.getElementById("ws-board").classList.contains("ws-board--shake")'));
    } else {
      check('mismatched-source switching has a testable mixed pair', false, 'no pair found');
    }

    const won = await h.evalv('window.__waterSort.solveForReview()');
    const savedWin = JSON.parse(await h.evalv('localStorage.getItem("waterSortSave")'));
    check('completion is saved locally without a profile', savedWin.completed === true && savedWin.currentLevel === 1);
    check('the deterministic solution reaches the visible completion state', won === true && (await state()).won === true);
    check('completion adds a small decorative sparkle celebration',
      await h.evalv('document.querySelectorAll(".ws-win-spark").length > 0'));
    check('next-level control appears only after completion', await h.evalv('!document.getElementById("ws-next").hidden'));
    await h.evalv('document.getElementById("ws-next").click()');
    check('next-level advances from level 1 to level 2', (await state()).level === 2);
    await h.navigate('http://127.0.0.1:' + h.port + '/pages/water_sort.html');
    let resumedReady = false;
    for (let attempt = 0; attempt < 30 && !resumedReady; attempt++) {
      resumedReady = await h.evalv('!!window.__waterSort && !!document.querySelector(".ws-tube")');
      if (!resumedReady) await sleep(100);
    }
    check('the next stage resumes after a page reload', resumedReady && (await state()).level === 2);
    await h.evalv('window.__waterSort.loadLevel(16, false)');
    const viewports = [[390, 844], [844, 390], [820, 1180], [1180, 820]];
    for (const size of viewports) {
      await h.c.send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false });
      await sleep(100);
      const geometry = JSON.parse(await h.evalv('JSON.stringify((() => { const els=[...document.querySelectorAll(".ws-tube"),...document.querySelectorAll("#ws-controls button:not([hidden])")]; return els.map(el=>{ const r=el.getBoundingClientRect(); const x=Math.max(1,Math.min(innerWidth-1,r.left+r.width/2)); const y=Math.max(1,Math.min(innerHeight-1,r.top+r.height/2)); const hit=document.elementFromPoint(x,y); return {inside:r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===el||el.contains(hit)),width:r.width,height:r.height}; }); })())'));
      check('all vases and visible controls fit and are hit-testable at ' + size[0] + 'x' + size[1],
        geometry.length > 0 && geometry.every(x => x.inside && x.hit && x.width >= 44 && x.height >= 40),
        JSON.stringify(geometry.filter(x => !x.inside || !x.hit)));
    }

    const external = await h.evalv('document.querySelectorAll("script[src],link[rel=stylesheet]").length && [...document.querySelectorAll("script[src],link[rel=stylesheet]")].filter(el => new URL(el.src || el.href, location.href).origin !== location.origin).length');
    check('page runtime uses no cross-origin script or stylesheet requests', external === 0, String(external));
    const errors = h.getRuntimeErrors();
    check('page has no captured runtime exceptions', errors.length === 0, errors.slice(0, 4).join(' | '));
  } finally {
    await h.close();
  }
}());
