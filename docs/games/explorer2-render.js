/* Мала истраживачица 2 — canvas rendering: parallax depth, painted platform
   caps, glowing lights, enemies, guardians, the paper hero, the lantern veil
   for dark scenes and the foreground silhouette. */
(function (E) {
  'use strict';

  var TAU = Math.PI * 2;

  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }

  function drawParallax(ctx, S, layer) {
    var img = S.sceneImg;
    if (!img || !img.naturalWidth) return;
    var view = S.view;
    var drawH = view.cssH * layer.scale;
    var ratio = img.naturalWidth / img.naturalHeight;
    var drawW = drawH * ratio;

    var shift = -S.camera.x * layer.factor * view.scale;
    shift = ((shift % drawW) + drawW) % drawW;
    var y = layer.dy * view.scale;

    ctx.save();
    ctx.globalAlpha = layer.alpha;
    ctx.filter = layer.blur ? 'blur(' + (layer.blur * view.scale).toFixed(2) + 'px)' : 'none';

    var idx = 0;
    for (var x = shift - drawW; x < view.cssW + drawW; x += drawW) {
      ctx.save();
      if (idx % 2 === 1) {
        /* Mirror every other tile so the seam reads as a fold, not a cut. */
        ctx.translate(x + drawW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, y, drawW, drawH);
      } else {
        ctx.drawImage(img, x, y, drawW, drawH);
      }
      ctx.restore();
      idx++;
    }
    ctx.filter = 'none';
    if (layer.tint) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = layer.tint;
      ctx.fillRect(0, 0, view.cssW, view.cssH);
    }
    ctx.restore();
  }

  function drawGround(ctx, S, r) {
    var s = S.view.scale;
    var x = (r.x - S.camera.x) * s;
    var y = (r.y - S.camera.y) * s;
    var w = r.w * s;
    var h = r.h * s;
    if (x > S.view.cssW || x + w < 0) return;

    var body = ctx.createLinearGradient(0, y, 0, y + h);
    body.addColorStop(0, '#7a5a3a');
    body.addColorStop(1, '#4a3524');
    ctx.fillStyle = body;
    ctx.fillRect(x, y, w, h);

    /* Painted paper cap: a rounded grass lip with a lighter top edge. */
    var lip = 14 * s;
    ctx.fillStyle = '#7fae5a';
    roundRect(ctx, x - 2, y - lip * 0.45, w + 4, lip, lip * 0.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, y - lip * 0.45, w, 3 * s);

    /* A few soft pebbles so long ground lines are not a flat band. */
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    var step = 86 * s;
    var startX = Math.ceil((S.camera.x - r.x) / 86) * 86;
    for (var px = startX; px < r.w; px += 86) {
      var gx = (r.x + px - S.camera.x) * s;
      if (gx < -20 || gx > S.view.cssW + 20) continue;
      ctx.beginPath();
      ctx.ellipse(gx, y + 34 * s + (px % 3) * 9 * s, 9 * s, 4 * s, 0, 0, TAU);
      ctx.fill();
    }
    /* Soft soil strata keep the brown band from reading as a flat fill. */
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 3 * s;
    for (var band = 1; band <= 2; band++) {
      var by = y + band * 34 * s;
      ctx.beginPath();
      for (var lx = -20; lx <= S.view.cssW + 20; lx += 24) {
        var wy = by + Math.sin((r.x + lx / s + band * 40) * 0.02) * 5 * s;
        if (lx === -20) ctx.moveTo(lx, wy); else ctx.lineTo(lx, wy);
      }
      ctx.stroke();
    }

    ctx.fillStyle = '#5d8c45';
    for (var qx = startX; qx < r.w; qx += 61) {
      var hx = (r.x + qx - S.camera.x) * s;
      if (hx < -20 || hx > S.view.cssW + 20) continue;
      ctx.fillRect(hx, y - lip * 0.2, 2.5 * s, 8 * s);
    }
  }

  function drawLights(ctx, S) {
    var s = S.view.scale, i, l;
    for (i = 0; i < S.lights.length; i++) {
      l = S.lights[i];
      if (l.taken) continue;
      var x = (l.x - S.camera.x) * s;
      if (x < -60 || x > S.view.cssW + 60) continue;
      var y = (l.y + Math.sin((S.tick * 0.04) + l.bob) * 6 - S.camera.y) * s;
      var r = 11 * s;

      ctx.save();
      var glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
      glow.addColorStop(0, 'rgba(255,229,140,0.85)');
      glow.addColorStop(0.45, 'rgba(255,205,90,0.28)');
      glow.addColorStop(1, 'rgba(255,190,60,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, TAU); ctx.fill();

      ctx.fillStyle = '#ffd75e';
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff6d4';
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.42, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  function drawHazards(ctx, S) {
    var s = S.view.scale, i, h;
    ctx.fillStyle = '#7e3f2f';
    for (i = 0; i < S.hazards.length; i++) {
      h = S.hazards[i];
      var x = (h.x - S.camera.x) * s;
      if (x > S.view.cssW || x + h.w * s < 0) continue;
      var y = (h.y - S.camera.y) * s;
      var spikes = Math.max(3, Math.round(h.w / 26));
      var step = (h.w * s) / spikes;
      ctx.beginPath();
      for (var k = 0; k < spikes; k++) {
        ctx.moveTo(x + k * step, y + h.h * s);
        ctx.lineTo(x + k * step + step / 2, y);
        ctx.lineTo(x + k * step + step, y + h.h * s);
      }
      ctx.fill();
    }
  }

  function drawEnemies(ctx, S) {
    var s = S.view.scale, i, e;
    for (i = 0; i < S.enemies.length; i++) {
      e = S.enemies[i];
      if (!e.alive) continue;
      var x = (e.x + e.w / 2 - S.camera.x) * s;
      if (x < -80 || x > S.view.cssW + 80) continue;
      var y = (e.y + e.h - S.camera.y) * s;
      var w = e.w * s, h = e.h * s;

      ctx.save();
      ctx.translate(x, y);
      if (e.kind === 'flyer') {
        var flap = Math.sin(e.phase * 0.45) * 0.5;
        ctx.fillStyle = '#6b4a8a';
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.6);
        ctx.quadraticCurveTo(-w * 0.95, -h * (1.1 + flap), -w * 0.55, -h * 0.1);
        ctx.quadraticCurveTo(-w * 0.3, -h * 0.2, 0, -h * 0.35);
        ctx.quadraticCurveTo(w * 0.3, -h * 0.2, w * 0.55, -h * 0.1);
        ctx.quadraticCurveTo(w * 0.95, -h * (1.1 + flap), 0, -h * 0.6);
        ctx.fill();
        ctx.fillStyle = '#3f2b57';
        ctx.beginPath(); ctx.ellipse(0, -h * 0.5, w * 0.24, h * 0.42, 0, 0, TAU); ctx.fill();
      } else if (e.kind === 'hopper') {
        ctx.fillStyle = '#4f9a54';
        ctx.beginPath(); ctx.ellipse(0, -h * 0.45, w * 0.5, h * 0.45, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#3c7440';
        ctx.beginPath(); ctx.ellipse(-w * 0.32, -h * 0.16, w * 0.16, h * 0.14, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(w * 0.32, -h * 0.16, w * 0.16, h * 0.14, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#eaf6d8';
        ctx.beginPath(); ctx.arc(-w * 0.18, -h * 0.72, w * 0.13, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.18, -h * 0.72, w * 0.13, 0, TAU); ctx.fill();
        ctx.fillStyle = '#20301c';
        ctx.beginPath(); ctx.arc(-w * 0.18, -h * 0.72, w * 0.06, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.18, -h * 0.72, w * 0.06, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = '#5b4468';
        roundRect(ctx, -w * 0.5, -h, w, h, h * 0.42);
        ctx.fill();
        ctx.fillStyle = '#3d2c48';
        ctx.beginPath();
        for (var k = 0; k < 4; k++) {
          var sx = -w * 0.34 + k * w * 0.23;
          ctx.moveTo(sx, -h * 0.98);
          ctx.lineTo(sx + w * 0.1, -h * 1.32);
          ctx.lineTo(sx + w * 0.2, -h * 0.98);
        }
        ctx.fill();
        ctx.fillStyle = '#fff3d0';
        ctx.beginPath(); ctx.arc(-w * 0.18, -h * 0.62, w * 0.12, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.18, -h * 0.62, w * 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = '#20301c';
        ctx.beginPath(); ctx.arc(-w * 0.18 + e.dir * w * 0.04, -h * 0.62, w * 0.055, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.18 + e.dir * w * 0.04, -h * 0.62, w * 0.055, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBosses(ctx, S) {
    var s = S.view.scale, i, b;
    for (i = 0; i < S.bosses.length; i++) {
      b = S.bosses[i];
      if (!b.alive) continue;
      var x = (b.x + b.w / 2 - S.camera.x) * s;
      if (x < -260 || x > S.view.cssW + 260) continue;
      var y = (b.y + b.h - S.camera.y) * s;
      var w = b.w * s, h = b.h * s;
      var wobble = Math.sin(S.tick * 0.05) * w * 0.02;

      ctx.save();
      ctx.translate(x + wobble, y);
      if (b.stun > 0) ctx.globalAlpha = 0.72 + Math.sin(S.tick * 0.6) * 0.2;

      /* Shadow body with a warm crown: a friendly guardian, not a horror. */
      var grad = ctx.createLinearGradient(0, -h, 0, 0);
      grad.addColorStop(0, '#4b3a63');
      grad.addColorStop(1, '#2c2340');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.quadraticCurveTo(-w * 0.62, -h * 0.75, 0, -h);
      ctx.quadraticCurveTo(w * 0.62, -h * 0.75, w * 0.5, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f0c766';
      ctx.beginPath();
      for (var k = 0; k < 3; k++) {
        var cx = -w * 0.3 + k * w * 0.3;
        ctx.moveTo(cx - w * 0.1, -h * 0.96);
        ctx.lineTo(cx, -h * 1.2);
        ctx.lineTo(cx + w * 0.1, -h * 0.96);
      }
      ctx.fill();

      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(-w * 0.16, -h * 0.62, w * 0.09, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.16, -h * 0.62, w * 0.09, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2b1f36';
      ctx.beginPath(); ctx.arc(-w * 0.16, -h * 0.62, w * 0.04, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.16, -h * 0.62, w * 0.04, 0, TAU); ctx.fill();

      /* Heart pips above the guardian. */
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, -w * 0.34, -h * 1.5, w * 0.68, h * 0.17, h * 0.09);
      ctx.fill();
      ctx.fillStyle = '#ff8a72';
      var pipW = (w * 0.6) / b.maxHp;
      for (var j = 0; j < b.hp; j++) {
        ctx.fillRect(-w * 0.31 + j * pipW, -h * 1.46, pipW * 0.82, h * 0.1);
      }
      ctx.restore();
    }
  }

  function drawCheckpoint(ctx, S) {
    var s = S.view.scale;
    var cx = S.checkpointX;
    var x = (cx - S.camera.x) * s;
    if (x < -60 || x > S.view.cssW + 60) return;
    var on = S.player.x > cx;
    var y = (E.WORLD.groundTop - S.camera.y) * s;
    ctx.save();
    ctx.strokeStyle = '#6b5136';
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 96 * s); ctx.stroke();
    ctx.fillStyle = on ? '#ffd75e' : '#cbb99a';
    roundRect(ctx, x - 11 * s, y - 104 * s, 22 * s, 22 * s, 7 * s);
    ctx.fill();
    if (on) {
      var g = ctx.createRadialGradient(x, y - 93 * s, 0, x, y - 93 * s, 60 * s);
      g.addColorStop(0, 'rgba(255,220,120,0.55)');
      g.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - 93 * s, 60 * s, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawGoal(ctx, S) {
    var s = S.view.scale;
    var x = (S.level.goalX - S.camera.x) * s;
    if (x < -140 || x > S.view.cssW + 140) return;
    var y = (E.WORLD.groundTop - S.camera.y) * s;
    var open = true, i;
    for (i = 0; i < S.bosses.length; i++) if (S.bosses[i].alive) open = false;

    ctx.save();
    ctx.translate(x, y);
    var glow = ctx.createRadialGradient(0, -70 * s, 0, 0, -70 * s, 110 * s);
    glow.addColorStop(0, open ? 'rgba(255,226,150,0.55)' : 'rgba(210,200,180,0.25)');
    glow.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -70 * s, 110 * s, 0, TAU); ctx.fill();

    ctx.fillStyle = '#f6e8c8';
    roundRect(ctx, -26 * s, -74 * s, 52 * s, 74 * s, 12 * s);
    ctx.fill();
    ctx.fillStyle = open ? '#e8b64a' : '#a49880';
    ctx.fillRect(-26 * s, -18 * s, 52 * s, 5 * s);
    /* Lantern inside the doorway. */
    ctx.fillStyle = open ? '#ffd75e' : '#cfc3aa';
    ctx.beginPath(); ctx.arc(0, -46 * s, 13 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(-4 * s, -50 * s, 4 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawHero(ctx, S) {
    var p = S.player;
    var s = S.view.scale;
    var depth = 1 - p.lane * 0.05;
    var laneShift = p.lane * E.PHYS.laneOffset;
    var feetX = (p.x + p.w / 2 - S.camera.x) * s;
    var feetY = (p.y + p.h - laneShift - S.camera.y) * s;

    ctx.save();
    if (p.invuln > 0 && Math.floor(S.tick / 4) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(feetX, feetY);
    ctx.scale(depth, depth);

    /* Shadow on the ground plane. */
    var airborne = Math.max(0, Math.min(1, (E.WORLD.groundTop + 2 - (p.y + p.h)) / 160));
    if (airborne > 0) {
      ctx.globalAlpha = 0.22 * (1 - airborne);
      ctx.fillStyle = '#1d2a1a';
      ctx.beginPath();
      ctx.ellipse(0, 4 * s, 16 * s, 5 * s, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    var bodyH = p.h * s;
    var squash = p.squash;
    var stretch = p.vy < -60 ? 1.06 : 1;
    var sx = (1 / Math.sqrt(squash)) * stretch;
    var sy = squash / stretch;
    ctx.scale(sx, sy);
    ctx.rotate(p.face * (p.grounded ? Math.min(0.09, Math.abs(p.vx) / 4200) : 0.04));

    /* Legs. */
    var stride = p.grounded && Math.abs(p.vx) > 20 ? Math.sin(p.distance / 9) : 0;
    ctx.strokeStyle = '#3c2b22';
    ctx.lineWidth = 5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4 * s, -10 * s);
    ctx.lineTo(-4 * s + stride * 7 * s, -1 * s);
    ctx.moveTo(4 * s, -10 * s);
    ctx.lineTo(4 * s - stride * 7 * s, -1 * s);
    ctx.stroke();

    /* Arms swing with the stride so the run reads at a distance. */
    ctx.strokeStyle = '#b8462f';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(-7 * s, -bodyH + 20 * s);
    ctx.lineTo(-8 * s - stride * 5 * s, -bodyH + 30 * s);
    ctx.moveTo(7 * s, -bodyH + 20 * s);
    ctx.lineTo(8 * s + stride * 5 * s, -bodyH + 30 * s);
    ctx.stroke();

    /* Coat. */
    var coat = ctx.createLinearGradient(0, -bodyH, 0, 0);
    coat.addColorStop(0, '#d9553f');
    coat.addColorStop(1, '#a63a2c');
    ctx.fillStyle = coat;
    roundRect(ctx, -10 * s, -bodyH + 10 * s, 20 * s, bodyH - 18 * s, 8 * s);
    ctx.fill();

    /* Scarf, tails trailing behind the run direction. */
    ctx.fillStyle = '#2f8f8a';
    ctx.fillRect(-10 * s, -bodyH + 11 * s, 20 * s, 5 * s);
    ctx.beginPath();
    ctx.moveTo(-p.face * 8 * s, -bodyH + 13 * s);
    ctx.lineTo(-p.face * (20 + Math.abs(p.vx) * 0.03) * s, -bodyH + (16 + stride * 2) * s);
    ctx.lineTo(-p.face * 8 * s, -bodyH + 19 * s);
    ctx.closePath();
    ctx.fill();

    /* Head + hood + face. */
    var headY = -bodyH - 3 * s;
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(0, headY, 11.5 * s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3d6b45';
    ctx.beginPath();
    ctx.arc(0, headY - 2 * s, 12 * s, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    ctx.fillStyle = '#2b2320';
    ctx.beginPath();
    ctx.arc(p.face * 3 * s, headY + 0.5 * s, 1.5 * s, 0, TAU);
    ctx.arc(p.face * 7 * s, headY + 0.5 * s, 1.5 * s, 0, TAU);
    ctx.fill();

    /* The lantern the hero always carries. */
    var lampX = p.face * 12 * s;
    var lampY = -bodyH + 22 * s;
    ctx.fillStyle = '#ffd75e';
    ctx.beginPath(); ctx.arc(lampX, lampY, 5 * s, 0, TAU); ctx.fill();
    var lg = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, 26 * s);
    lg.addColorStop(0, 'rgba(255,220,120,0.45)');
    lg.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lampX, lampY, 26 * s, 0, TAU); ctx.fill();

    ctx.restore();
  }

  function drawVeil(ctx, S) {
    var dark = E.DARK_SCENES[S.level.world];
    if (!dark) return;
    var s = S.view.scale;
    var hx = (S.player.x + S.player.w / 2 - S.camera.x) * s;
    var hy = (S.player.y + S.player.h / 2 - S.camera.y) * s;
    var radius = 210 * s;
    var g = ctx.createRadialGradient(hx, hy, radius * 0.22, hx, hy, radius);
    g.addColorStop(0, 'rgba(10,12,26,0)');
    g.addColorStop(0.6, 'rgba(10,12,26,' + (dark * 0.5).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(10,12,26,' + dark.toFixed(3) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S.view.cssW, S.view.cssH);
  }

  function drawForeground(ctx, S) {
    var s = S.view.scale;
    var w = S.view.cssW;
    var h = S.view.cssH;
    var speed = S.camera.x * 1.25 * s;
    var step = 220 * s;
    var offset = ((speed % step) + step) % step;

    ctx.save();
    ctx.fillStyle = 'rgba(26,42,26,0.55)';
    ctx.beginPath();
    for (var i = -1; i * step - offset < w + step; i++) {
      var x = i * step - offset;
      var r = 68 * s;
      ctx.moveTo(x - r, h + 10);
      ctx.arc(x, h + 26 * s, r, Math.PI * 1.15, Math.PI * 1.85);
    }
    ctx.fill();

    ctx.fillStyle = 'rgba(26,42,26,0.8)';
    ctx.beginPath();
    for (var j = -1; j * step - offset < w + step; j++) {
      var gx = j * step - offset + 110 * s;
      var gr = 40 * s;
      ctx.moveTo(gx - gr, h + 10);
      ctx.arc(gx, h + 30 * s, gr, Math.PI * 1.2, Math.PI * 1.8);
    }
    ctx.fill();
    ctx.restore();
  }

  function draw(g) {
    if (!g || !g.ctx) return false;
    var ctx = g.ctx;
    var dpr = g.dpr || 1;
    var w = g.view.cssW;
    var h = g.view.cssH;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#bfd9b2';
    ctx.fillRect(0, 0, w, h);

    if (g.sceneReady) {
      for (var i = 0; i < E.PARALLAX.length; i++) {
        if (!E.PARALLAX[i].foreground) drawParallax(ctx, g, E.PARALLAX[i]);
      }
      var plats = g.level.platforms;
      for (var j = 0; j < plats.length; j++) drawGround(ctx, g, plats[j]);
      drawHazards(ctx, g);
      drawCheckpoint(ctx, g);
      drawGoal(ctx, g);
      drawLights(ctx, g);
      drawEnemies(ctx, g);
      drawBosses(ctx, g);
      drawHero(ctx, g);
      drawVeil(ctx, g);
      drawForeground(ctx, g);
    } else {
      ctx.fillStyle = '#4a3f6b';
      ctx.font = '600 ' + Math.round(h * 0.03) + 'px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Учитавам причу…', w / 2, h / 2);
    }
    return true;
  }

  E.render = { draw: draw };
})(window.EXPLORER2);
