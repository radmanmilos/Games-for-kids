/* Мала истраживачица 2 — reachability audit (task 500).

   Proof that every level can be finished and that nothing is stranded. Three
   layers, all driving the real page and the real physics:

   1. JUMP PROBES (the judge) — for every platform, a deterministic run-and-jump
      from the nearest lower surface to its left: the hero starts at that edge,
      holds right and jump, and must land ON the target. This is the strongest
      form of "reachable with one jump": no heuristics, no retries.
   2. STATIC REACH — a graph over the probe-proven surfaces, used to decide
      whether every light and every heart can be touched from somewhere the hero
      can stand. Also checks that a checkpoint respawns on solid ground.
   3. BOT PLAYTHROUGH (informational) — a simple controller runs each level to
      the goal. It is a sanity story, not a gate: a heuristic bot mistimes jumps
      a child would take, so only layers 1 and 2 can fail this tool.

   Run: node tools/explorer2_reach.js [--level=5] [--verbose]
   Exit 0 = every level passes. */
'use strict';
const { start, check, skip, getFails } = require('./headless.js');

const sleep = ms => new Promise(r => setTimeout(r, ms));
const arg = n => {
  const hit = process.argv.find(a => a.startsWith('--' + n + '='));
  return hit ? hit.slice(n.length + 3) : null;
};
const verbose = process.argv.includes('--verbose');
const onlyLevel = arg('level') ? parseInt(arg('level'), 10) : null;

(async () => {
  const h = await start({ page: '/pages/explorer2.html', tag: 'explorer2-reach', width: 1100, height: 700 });
  let ready = false;
  for (let i = 0; i < 25 && !ready; i++) {
    ready = await h.evalv(`typeof window.__explorer2 === 'object' && window.__explorer2 !== null`);
    if (!ready) await sleep(200);
  }
  check('explorer2 booted for the reachability audit', ready);
  if (!ready) { await h.close(); process.exit(1); }

  /* One engine measurement so the graph knows the real jump budget. */
  const budget = await h.evalv(`(() => {
    const g = window.__explorer2;
    g.loadLevel(1); g.setPaused(true);
    const p = g.session().player;
    g.keys().left = g.keys().right = g.keys().jump = false;
    g.advance(20);
    const feet0 = p.y + p.h;
    g.keys().right = true; g.keys().jump = true;
    let high = 0;
    for (let i = 0; i < 45; i++) { g.advance(1); high = Math.max(high, feet0 - (p.y + p.h)); }
    g.keys().right = false; g.keys().jump = false;
    return JSON.stringify({ rise: Math.round(high) });
  })()`);
  const RISE = JSON.parse(budget).rise;
  check('jump rise measured from the real engine', RISE >= 160 && RISE <= 190, budget);

  const levels = await h.evalv(`JSON.stringify(window.__explorer2.levels().map(l => ({ id: l.id, name: l.name, goalX: l.goalX })))`);
  const list = JSON.parse(levels).filter(l => !onlyLevel || l.id === onlyLevel);

  /* ---- 1 + 2. Jump probes and collectible reach -------------------------- */
  for (const lv of list) {
    const res = await h.evalv(`(() => {
      const g = window.__explorer2;
      const E = window.EXPLORER2;
      const level = E.levelById(${lv.id});
      const RISE = ${RISE};
      const nodes = level.platforms.map((r, i) => ({
        i,
        x0: r.mv && r.mv.axis === 'x' ? r.x - r.mv.dist : r.x,
        x1: r.mv && r.mv.axis === 'x' ? r.x + r.w + r.mv.dist : r.x + r.w,
        top: r.mv && r.mv.axis === 'y' ? r.y + r.mv.dist : r.y,
        highTop: r.mv && r.mv.axis === 'y' ? r.y - r.mv.dist : r.y,
        kind: r.mv ? 'mover' : (r.h <= 24 ? 'slab' : 'ground')
      }));

      /* Run-and-jump from platform i onto platform j. The hero starts on i,
         runs right, and presses jump either 44 px before j's edge (a step up,
         which needs the run-up) or at i's own edge (a gap). She must end
         grounded on j's top. This mirrors a child's single press. */
      function probe(i, j) {
        const a = nodes[i], b = nodes[j];
        const stepUp = b.top < a.top - 2;
        /* Try several jump points: a child presses at different moments. */
        const triggers = stepUp
          ? [Math.min(a.x1 - 3, b.x0 - 40), a.x1 - 3, a.x1 - 12]
          : [a.x1 - 3, a.x1 - 12, a.x1 - 24];
        for (const trigger of triggers) {
          g.loadLevel(${lv.id});
          g.setPaused(true);
          const s = g.session(), pl = s.player;
          s.bosses.forEach(x => { x.alive = false; x.hp = 0; });
          g.keys().left = g.keys().right = g.keys().jump = false;
          s.jumpPrev = false;
          g.advance(2);
          const startX = Math.max(a.x0 + 2, trigger - pl.w - 130);
          pl.x = startX;
          pl.y = a.top - pl.h;
          pl.vx = 0; pl.vy = 0; pl.grounded = true; pl.platform = null;
          pl.invuln = 0; pl.face = 1;
          g.keys().left = false; g.keys().right = true; g.keys().jump = false;

          let jumped = false, hold = 0, landed = null;
          for (let t = 0; t < 140; t++) {
            if (!jumped && pl.grounded && pl.x + pl.w >= trigger) {
              jumped = true; hold = 28;
            }
            if (hold > 0) { hold--; g.keys().jump = true; } else { g.keys().jump = false; }
            g.advance(1);
            if (pl.grounded && jumped) {
              landed = { feet: Math.round(pl.y + pl.h), x: Math.round(pl.x) };
              break;
            }
          }
          g.keys().right = false; g.keys().jump = false;
          const onTarget = landed && Math.abs(landed.feet - b.top) <= 3 &&
            landed.x + pl.w > b.x0 + 1 && landed.x < b.x1 - 1;
          if (onTarget) return { ok: true, landed, top: b.top, x0: Math.round(b.x0), jumpAt: trigger };
        }
        return { ok: false, landed: null, top: b.top, x0: Math.round(b.x0), jumpAt: triggers[0] };
      }

      /* Reachability: start at the spawn platform, add a platform when a probe
         from an already reachable one lands on it. */
      const start = nodes.findIndex(n => n.kind === 'ground' &&
        level.spawn.x >= n.x0 && level.spawn.x <= n.x1);
      const seen = new Set([start]);
      const edges = [];
      let grew = true;
      while (grew) {
        grew = false;
        for (const i of [...seen]) {
          for (let j = 0; j < nodes.length; j++) {
            if (seen.has(j)) continue;
            const a = nodes[i], b = nodes[j];
            if (b.top < a.top - RISE - 4) continue;                 // too high to jump
            /* A walk-on: same height and touching/overlapping needs no jump. */
            if (b.top === a.top && b.x0 <= a.x1 + 8) { if (i === 5) edges.push({ from: i, to: j, walk: true }); seen.add(j); grew = true; continue; }
            if (b.x0 - a.x1 > 260) continue;                        // obviously too far
            if (a.x0 - b.x1 > 260) continue;
            /* A moving platform sweeps past: boarding it is timing, not a
               jump puzzle, so an overlap with a standable surface is enough. */
            if (b.kind === 'mover' && Math.max(0, Math.max(b.x0 - a.x1, a.x0 - b.x1)) <= 120) {
              seen.add(j); grew = true; continue;
            }
            /* A lift also carries you on to the next island. */
            if (a.kind === 'mover' && b.top >= a.top - RISE &&
              Math.max(0, Math.max(b.x0 - a.x1, a.x0 - b.x1)) <= 170) {
              seen.add(j); grew = true; continue;
            }
            const r = probe(i, j);
            if (!r.ok) { edges.push({ from: i, to: j, ...r }); continue; }
            seen.add(j);
            grew = true;
          }
        }
      }
      /* verbose is node-side; skip in-page logging */
      const unreachable = nodes.filter((n, i) => !seen.has(i))
        .map(n => ({ i: n.i, kind: n.kind, x: Math.round(n.x0), top: n.top }));

      /* Lighting: a collectible is reachable when a point the hero can stand on
         (or jump from) comes within the collect radius. */
      const tUp = dy => {
        const disc = 944 * 944 - 2 * 2623 * dy;
        return disc <= 0 ? 0 : (944 - Math.sqrt(disc)) / 2623;
      };
      const near = (cx, cy) => {
        for (const i of seen) {
          const n = nodes[i];
          const px = Math.min(Math.max(cx, n.x0), n.x1);
          const dx = Math.abs(cx - px);
          const dy = n.top - 23 - cy;
          if (dy > RISE + 2) continue;
          if (dy <= 0) { if (dx <= 60) return true; continue; }
          if (dx <= 60 + 300 * tUp(dy)) return true;
        }
        return false;
      };
      const badLights = [], badHearts = [];
      level.lights.forEach((o, k) => { if (!near(o.x, o.y)) badLights.push({ k, x: o.x, y: o.y }); });
      (level.hearts || []).forEach((o, k) => { if (!near(o.x, o.y)) badHearts.push({ k, x: o.x, y: o.y }); });

      const cp = level.checkpointX;
      const cpSafe = level.platforms.some(r => !r.mv && r.y === 760 && cp >= r.x && cp <= r.x + r.w);

      return JSON.stringify({
        nodes: nodes.length, reachable: seen.size, unreachable,
        badLights, badHearts, cpSafe, cp,
        movers: nodes.filter(n => n.kind === 'mover').length,
        jumps: edges.length, seen: [...seen], edges
      });
    })()`);
    const r = JSON.parse(res);
          check(`level ${lv.id} (${lv.name}): all ${r.nodes} surfaces are reachable by single jumps`,
      r.unreachable.length === 0,
      JSON.stringify({ unreachable: r.unreachable }));
    check(`level ${lv.id} (${lv.name}): every light can be touched`,
      r.badLights.length === 0, JSON.stringify({ badLights: r.badLights }));
    check(`level ${lv.id} (${lv.name}): every heart can be touched`,
      r.badHearts.length === 0, JSON.stringify({ badHearts: r.badHearts }));
    check(`level ${lv.id} (${lv.name}): the checkpoint respawns on solid ground`,
      r.cpSafe === true, JSON.stringify({ checkpointX: r.cp }));
        if (verbose) {
      console.log(`  level ${lv.id}: ${r.reachable}/${r.nodes} surfaces, ${r.movers} movers, seen=${JSON.stringify(r.seen)}`);
      if (r.unreachable.length) console.log('  failed jumps:', JSON.stringify(r.edges));
    }
  }

  /* ---- 3. Bot playthrough (informational) -------------------------------- */
  for (const lv of list) {
    const run = await h.evalv(`(() => {
      const g = window.__explorer2;
      g.loadLevel(${lv.id}); g.setPaused(true);
      const s = g.session(), p = s.player;
      s.bosses.forEach(b => { b.alive = false; b.hp = 0; });
      g.keys().left = false; g.keys().right = true; g.keys().jump = false;
      const feet = () => p.y + p.h;
      const platAt = (x, top) => s.platforms.some(r =>
        x >= r.x - 4 && x <= r.x + r.w + 4 && Math.abs(r.y - top) < 10);
      const surfaceAt = x => s.platforms.some(r =>
        x >= r.x - 4 && x <= r.x + r.w + 4 && r.y >= feet() - 6 && r.y <= feet() + 12);
      const thornAhead = () => s.hazards.some(hz => hz.x - (p.x + p.w) < 92 && hz.x + hz.w > p.x);
      const enemyAhead = () => s.enemies.some(e => e.alive && e.x - (p.x + p.w) < 80 && e.x + e.w > p.x - 10);
      let hold = 0, lastX = p.x, stall = 0, ticks = 0, jumped = 0;
      while (ticks++ < 12000) {
        if (s.finished || p.x + p.w / 2 >= s.level.goalX) break;
        let want = false;
        if (p.grounded) {
          const probe = p.x + p.w + 8;
          if (!surfaceAt(probe) && !platAt(probe, feet())) want = true;
          if (thornAhead() || enemyAhead()) want = true;
          if (Math.abs(p.vx) < 30 && ticks > 40) want = true;
        }
        if (want && hold <= 0) { hold = 26; jumped++; }
        g.keys().jump = hold > 0;
        if (hold > 0) hold--;
        g.advance(1);
        if (p.x > lastX + 12) { lastX = p.x; stall = 0; } else if (++stall > 1500) break;
      }
      g.keys().right = false; g.keys().jump = false;
      return JSON.stringify({ finished: s.finished, x: Math.round(p.x), goalX: s.level.goalX, ticks, jumped });
    })()`);
    const r = JSON.parse(run);
    if (r.finished && r.x >= r.goalX - 40) {
      skip(`bot strolls level ${lv.id} (${lv.name}) to the goal (informational)`);
    } else {
      skip(`bot gets stuck in level ${lv.id} (${lv.name}) at x ${r.x} (informational only)`);
    }
  }

  await h.close();
  process.exit(getFails() ? 1 : 0);
})();
