/* Мала истраживачица 2 — canvas rendering: horizon-anchored parallax, ground
   art that belongs to each level's painting, floating and moving platforms,
   heart pickups, glowing lights, three designed enemies, the guardians, the
   explorer hero, the lantern veil for dark scenes and a light foreground. */
(function (E) {
  'use strict';

  var TAU = Math.PI * 2;

  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }

  function groundStyle(world) { return E.GROUND[world] || E.GROUND.jungle; }

  /* ---- Scenery ---------------------------------------------------------- */

  /* Every layer is a cover-fit slice whose painted floor sits on the play
     ground line, so the horizon of each painting meets the level's own floor. */
  function drawParallax(ctx, S, layer) {
    var img = S.sceneImg;
    if (!img || !img.naturalWidth) return;
    var view = S.view;
    var scale = view.scale;
    var groundY = (E.WORLD.groundTop - S.camera.y) * scale;
    /* The painting's own floor lands on the ground line; when the camera climbs
       above it, the painting simply fills the screen. */
    var anchor = Math.min(view.cssH, groundY + 26 * scale);
    var baseH = view.cssH;
    var drawH = baseH * layer.scale;
    var ratio = img.naturalWidth / img.naturalHeight;
    var drawW = drawH * ratio;
    if (drawW < view.cssW) {
      var grow = (view.cssW * 1.02) / drawW;
      drawW *= grow;
      drawH *= grow;
    }

    var shift = -S.camera.x * layer.factor * scale;
    shift = ((shift % drawW) + drawW) % drawW;
    var y = anchor - drawH - layer.lift * baseH;

    ctx.save();
    ctx.globalAlpha = layer.alpha;
    ctx.filter = layer.blur ? 'blur(' + (layer.blur * scale).toFixed(2) + 'px)' : 'none';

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

  /* ---- Ground ----------------------------------------------------------- */

  function groundCap(ctx, x, y, w, s, st) {
    var lip = 15 * s;
    if (st.edge === 'rock') {
      roundRect(ctx, x - 2, y - lip * 0.6, w + 4, lip * 1.15, 7 * s);
      ctx.fillStyle = st.lip;
      ctx.fill();
      ctx.fillStyle = st.lipTop;
      roundRect(ctx, x, y - lip * 0.55, w, lip * 0.42, 5 * s);
      ctx.fill();
      /* Block seams read as cut stone. */
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 2 * s;
      var seam = 64 * s;
      for (var bx = x + seam; bx < x + w; bx += seam) {
        ctx.beginPath(); ctx.moveTo(bx, y - lip * 0.5); ctx.lineTo(bx - 6 * s, y + lip * 0.5); ctx.stroke();
      }
    } else if (st.edge === 'snow') {
      ctx.fillStyle = st.lip;
      roundRect(ctx, x - 2, y - lip * 0.5, w + 4, lip * 1.3, lip * 0.6);
      ctx.fill();
      ctx.fillStyle = st.lipTop;
      roundRect(ctx, x, y - lip * 0.45, w, lip * 0.62, lip * 0.4);
      ctx.fill();
      ctx.fillStyle = 'rgba(140,190,225,0.35)';
      ctx.fillRect(x, y + lip * 0.55, w, 4 * s);
    } else if (st.edge === 'sand') {
      ctx.fillStyle = st.lip;
      ctx.beginPath();
      ctx.moveTo(x - 2, y + lip * 0.7);
      for (var dx = 0; dx <= w + 40; dx += 40 * s) {
        ctx.quadraticCurveTo(x + dx + 20 * s, y - lip * 0.75, x + dx + 40 * s, y + lip * 0.4);
      }
      ctx.lineTo(x + w + 10, y + lip);
      ctx.lineTo(x - 2, y + lip);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = st.lipTop;
      ctx.beginPath();
      ctx.moveTo(x, y + lip * 0.45);
      for (var dx2 = 0; dx2 <= w + 40; dx2 += 40 * s) {
        ctx.quadraticCurveTo(x + dx2 + 20 * s, y - lip * 0.55, x + dx2 + 40 * s, y + lip * 0.2);
      }
      ctx.lineTo(x + w, y + lip * 0.5);
      ctx.lineTo(x, y + lip * 0.5);
      ctx.closePath();
      ctx.fill();
    } else if (st.edge === 'mud') {
      ctx.fillStyle = st.lip;
      roundRect(ctx, x - 2, y - lip * 0.4, w + 4, lip, lip * 0.45);
      ctx.fill();
      ctx.fillStyle = st.lipTop;
      ctx.fillRect(x, y - lip * 0.35, w, 3 * s);
      /* Slime puddles along the mud lip. */
      ctx.fillStyle = 'rgba(120,180,110,0.35)';
      for (var mx = 40 * s; mx < w; mx += 150 * s) {
        ctx.beginPath();
        ctx.ellipse(x + mx, y - lip * 0.1, 22 * s, 5 * s, 0, 0, TAU);
        ctx.fill();
      }
    } else if (st.edge === 'ash') {
      ctx.fillStyle = st.lip;
      roundRect(ctx, x - 2, y - lip * 0.45, w + 4, lip * 1.05, 6 * s);
      ctx.fill();
      ctx.fillStyle = st.lipTop;
      ctx.fillRect(x, y - lip * 0.4, w, 3 * s);
      ctx.strokeStyle = 'rgba(255,120,60,0.55)';
      ctx.lineWidth = 2.5 * s;
      for (var ex = 30 * s; ex < w; ex += 110 * s) {
        ctx.beginPath();
        ctx.moveTo(x + ex, y + 2 * s);
        ctx.lineTo(x + ex + 16 * s, y + 9 * s);
        ctx.lineTo(x + ex + 28 * s, y + 4 * s);
        ctx.stroke();
      }
    } else {
      /* Grass: a rounded mossy lip with a bright top edge and short tufts. */
      ctx.fillStyle = st.lip;
      roundRect(ctx, x - 2, y - lip * 0.45, w + 4, lip, lip * 0.5);
      ctx.fill();
      ctx.fillStyle = st.lipTop;
      ctx.fillRect(x, y - lip * 0.42, w, 3.5 * s);
      ctx.fillStyle = st.accent;
      for (var qx = 20 * s; qx < w; qx += 61 * s) {
        ctx.fillRect(x + qx, y - lip * 0.25, 2.5 * s, 8 * s);
      }
    }
  }

  function groundPattern(ctx, S, r, s, y, st) {
    var startX = Math.ceil((S.camera.x - r.x) / 86) * 86;
    var i, gx, px, wy, lx, band;
    if (st.pattern === 'crack') {
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 2 * s;
      for (px = startX; px < r.w; px += 130) {
        gx = (r.x + px - S.camera.x) * s;
        if (gx < -30 || gx > S.view.cssW + 30) continue;
        ctx.beginPath();
        ctx.moveTo(gx, y + 22 * s);
        ctx.lineTo(gx + 9 * s, y + 40 * s);
        ctx.lineTo(gx + 2 * s, y + 62 * s);
        ctx.stroke();
      }
    } else if (st.pattern === 'sparkle' || st.pattern === 'shell') {
      ctx.fillStyle = st.speck;
      for (px = startX; px < r.w; px += 74) {
        gx = (r.x + px - S.camera.x) * s;
        if (gx < -20 || gx > S.view.cssW + 20) continue;
        wy = y + 26 * s + (px % 3) * 11 * s;
        ctx.beginPath();
        ctx.arc(gx, wy, (st.pattern === 'shell' ? 3.2 : 2.2) * s, 0, TAU);
        ctx.fill();
      }
    } else if (st.pattern === 'ember') {
      for (px = startX; px < r.w; px += 96) {
        gx = (r.x + px - S.camera.x) * s;
        if (gx < -20 || gx > S.view.cssW + 20) continue;
        wy = y + 30 * s + (px % 4) * 9 * s;
        ctx.fillStyle = 'rgba(255,140,70,' + (0.18 + (px % 3) * 0.05).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(gx, wy, 3 * s, 0, TAU); ctx.fill();
      }
    } else {
      ctx.fillStyle = st.speck;
      for (px = startX; px < r.w; px += 86) {
        gx = (r.x + px - S.camera.x) * s;
        if (gx < -20 || gx > S.view.cssW + 20) continue;
        ctx.beginPath();
        ctx.ellipse(gx, y + 34 * s + (px % 3) * 9 * s, 9 * s, 4 * s, 0, 0, TAU);
        ctx.fill();
      }
    }
    /* Soft strata keep a long floor from reading as one flat fill. */
    ctx.strokeStyle = st.speck;
    ctx.lineWidth = 3 * s;
    for (band = 1; band <= 2; band++) {
      var by = y + band * 36 * s;
      ctx.beginPath();
      for (lx = -20; lx <= S.view.cssW + 20; lx += 24) {
        wy = by + Math.sin((r.x + lx / s + band * 40) * 0.02) * 5 * s;
        if (lx === -20) ctx.moveTo(lx, wy); else ctx.lineTo(lx, wy);
      }
      ctx.stroke();
    }
  }

  function drawGround(ctx, S, r, st) {
    var s = S.view.scale;
    var x = (r.x - S.camera.x) * s;
    var y = (r.y - S.camera.y) * s;
    var w = r.w * s;
    var h = r.h * s;
    if (x > S.view.cssW || x + w < 0) return;

    var body = ctx.createLinearGradient(0, y, 0, y + h);
    body.addColorStop(0, st.body[0]);
    body.addColorStop(1, st.body[1]);
    ctx.fillStyle = body;
    ctx.fillRect(x, y, w, h);
    /* Soft shadow under the lip so the cap sits on the body. */
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(x, y + 12 * s, w, 5 * s);

    groundPattern(ctx, S, r, s, y, st);
    groundCap(ctx, x, y, w, s, st);
  }

  /* Floating slabs and moving platforms: a plank of the same material with a
     visible underside, so a mid-air step never looks like a cut-off column. */
  function drawSlab(ctx, S, r, st) {
    var s = S.view.scale;
    var x = (r.x - S.camera.x) * s;
    var y = (r.y - S.camera.y) * s;
    var w = r.w * s;
    var h = Math.max(16 * s, r.h * s);
    if (x > S.view.cssW || x + w < 0) return;

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    roundRect(ctx, x + 3 * s, y + 7 * s, w, h, 8 * s);
    ctx.fill();

    /* A plank of the level's own material: wooden body, capped ends, bolts. */
    var body = ctx.createLinearGradient(0, y, 0, y + h);
    body.addColorStop(0, st.body[0]);
    body.addColorStop(1, st.body[1]);
    ctx.fillStyle = body;
    roundRect(ctx, x, y, w, h, 6 * s);
    ctx.fill();

    /* Grain lines so the plank reads as a board, not a coloured bar. */
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1.4 * s;
    for (var gl = 1; gl <= 2; gl++) {
      var gy = y + gl * h * 0.3;
      ctx.beginPath();
      ctx.moveTo(x + 8 * s, gy);
      ctx.lineTo(x + w - 8 * s, gy);
      ctx.stroke();
    }

    ctx.fillStyle = st.lipTop;
    roundRect(ctx, x + 2 * s, y - 1 * s, w - 4 * s, 5 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = st.lip;
    ctx.fillRect(x + 6 * s, y + h - 5 * s, w - 12 * s, 2.5 * s);

    /* Metal bands and bolts at both ends. */
    ctx.fillStyle = 'rgba(60,50,44,0.85)';
    roundRect(ctx, x + 1 * s, y + 1 * s, 6 * s, h - 2 * s, 2 * s);
    ctx.fill();
    roundRect(ctx, x + w - 7 * s, y + 1 * s, 6 * s, h - 2 * s, 2 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.5)';
    ctx.fillRect(x + 3 * s, y + h * 0.45, 2 * s, 2 * s);
    ctx.fillRect(x + w - 5 * s, y + h * 0.45, 2 * s, 2 * s);

    if (r.oneWay) {
      /* Mint lips and paired up marks distinguish jump-through stone. */
      ctx.save();
      ctx.strokeStyle = '#88ffdf';
      ctx.lineWidth = 3 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 8 * s, y + s);
      ctx.lineTo(x + w - 8 * s, y + s);
      for (var edge = -1; edge <= 1; edge += 2) {
        var mark = x + w / 2 + edge * (w / 2 - 24 * s);
        ctx.moveTo(mark - 7 * s, y + 15 * s);
        ctx.lineTo(mark, y + 8 * s);
        ctx.lineTo(mark + 7 * s, y + 15 * s);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (r.mv) {
      /* Motion arrows hint that the platform moves. */
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      var cx = x + w / 2, cy = y + h / 2;
      var dir = r.mv.axis === 'y' ? 1 : 0;
      for (var k = -1; k <= 1; k += 2) {
        ctx.beginPath();
        if (dir) {
          ctx.moveTo(cx, cy + k * 5 * s); ctx.lineTo(cx - 4 * s, cy + k * 1 * s); ctx.lineTo(cx + 4 * s, cy + k * 1 * s);
        } else {
          ctx.moveTo(cx + k * 5 * s, cy); ctx.lineTo(cx + k * 1 * s, cy - 4 * s); ctx.lineTo(cx + k * 1 * s, cy + 4 * s);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  /* ---- Collectibles ----------------------------------------------------- */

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

  /* Heart pickup: a warm red heart with a halo, bobbing like the lights. */
  function drawPickups(ctx, S) {
    var s = S.view.scale, i, o;
    for (i = 0; i < S.pickups.length; i++) {
      o = S.pickups[i];
      if (o.taken) continue;
      var x = (o.x - S.camera.x) * s;
      if (x < -60 || x > S.view.cssW + 60) continue;
      var y = (o.y + Math.sin(S.tick * 0.05 + o.bob) * 5 - S.camera.y) * s;
      var r = 15 * s;

      ctx.save();
      var halo = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8);
      halo.addColorStop(0, 'rgba(255,150,150,0.55)');
      halo.addColorStop(1, 'rgba(255,120,120,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, TAU); ctx.fill();

      ctx.translate(x, y);
      var beat = 1 + Math.sin(S.tick * 0.12) * 0.05;
      ctx.scale(beat, beat);
      ctx.fillStyle = '#ef5f6b';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.85);
      ctx.bezierCurveTo(-r * 1.35, -r * 0.1, -r * 0.6, -r * 1.15, 0, -r * 0.4);
      ctx.bezierCurveTo(r * 0.6, -r * 1.15, r * 1.35, -r * 0.1, 0, r * 0.85);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, -r * 0.4, r * 0.24, r * 0.16, -0.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---- Hazards ---------------------------------------------------------- */

  function drawHazards(ctx, S) {
    var s = S.view.scale, i, h;
    var st = groundStyle(S.level.world);
    var spike = st.edge === 'snow' ? '#cfe9f7' : st.edge === 'sand' ? '#efe0bd' : st.edge === 'ash' ? '#3a2626' : '#7e3f2f';
    var tip = st.edge === 'snow' ? '#ffffff' : st.edge === 'ash' ? '#ff8b52' : '#a85a45';
    for (i = 0; i < S.hazards.length; i++) {
      h = S.hazards[i];
      var x = (h.x - S.camera.x) * s;
      if (x > S.view.cssW || x + h.w * s < 0) continue;
      var y = (h.y - S.camera.y) * s;
      var spikes = Math.max(3, Math.round(h.w / 26));
      var step = (h.w * s) / spikes;
      ctx.fillStyle = spike;
      ctx.beginPath();
      for (var k = 0; k < spikes; k++) {
        ctx.moveTo(x + k * step, y + h.h * s);
        ctx.lineTo(x + k * step + step / 2, y);
        ctx.lineTo(x + k * step + step, y + h.h * s);
      }
      ctx.fill();
      ctx.fillStyle = tip;
      for (var k2 = 0; k2 < spikes; k2++) {
        ctx.beginPath();
        ctx.moveTo(x + k2 * step + step / 2, y);
        ctx.lineTo(x + k2 * step + step * 0.34, y + h.h * 0.38 * s);
        ctx.lineTo(x + k2 * step + step * 0.66, y + h.h * 0.38 * s);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  /* ---- Enemies ---------------------------------------------------------- */

  function enemyShadow(ctx, w, h, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, -1 * s, w * 0.46, h * 0.12, 0, 0, TAU);
    ctx.fill();
  }

  /* A forest beetle: shell plates, six legs, antennae, kind round eyes. */
  function drawWalker(ctx, e, w, h, s) {
    var t = e.phase * 0.12;
    enemyShadow(ctx, w, h, s);
    var step = Math.sin(t) * 2.6 * s;
    ctx.strokeStyle = '#33223f';
    ctx.lineWidth = 2.4 * s;
    ctx.lineCap = 'round';
    /* Three legs a side, splayed so the beetle clearly stands and walks. */
    for (var k = -1; k <= 1; k += 1) {
      for (var side = -1; side <= 1; side += 2) {
        var lx = k * w * 0.24;
        var phase = step * side * (k === 0 ? -1 : 1);
        ctx.beginPath();
        ctx.moveTo(lx, -h * 0.34 - 2 * s);
        ctx.lineTo(lx + side * w * 0.34, -h * 0.18);
        ctx.lineTo(lx + side * w * 0.42, -1 * s + phase);
        ctx.stroke();
      }
    }
    /* Highlight along the shell back. */
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.58, w * 0.42, h * 0.36, 0, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    /* Shell: two plates with a bright rim. */
    var g = ctx.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, '#8d6cb0');
    g.addColorStop(0.55, '#6b4a8a');
    g.addColorStop(1, '#402d55');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.55, w * 0.5, h * 0.5, 0, Math.PI, TAU);
    ctx.quadraticCurveTo(w * 0.5, -h * 0.02, 0, -h * 0.02);
    ctx.quadraticCurveTo(-w * 0.5, -h * 0.02, -w * 0.5, -h * 0.55);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.92);
    ctx.lineTo(0, -h * 0.1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.18, -h * 0.78, w * 0.12, h * 0.07, -0.5, 0, TAU);
    ctx.fill();
    /* Head with antennae and eyes. */
    ctx.fillStyle = '#2f2340';
    ctx.beginPath();
    ctx.arc(e.dir * w * 0.3, -h * 0.72, w * 0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#2f2340';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(e.dir * w * 0.34, -h * 0.85);
    ctx.lineTo(e.dir * w * 0.46, -h * 1.08);
    ctx.moveTo(e.dir * w * 0.24, -h * 0.88);
    ctx.lineTo(e.dir * w * 0.28, -h * 1.12);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(e.dir * w * 0.34, -h * 0.74, w * 0.07, 0, TAU); ctx.fill();
    ctx.fillStyle = '#241a2e';
    ctx.beginPath(); ctx.arc(e.dir * w * 0.36, -h * 0.74, w * 0.035, 0, TAU); ctx.fill();
  }

  /* A pond frog: wide body, big back legs, spotted belly, blinking eyes. */
  function drawHopper(ctx, e, w, h, s) {
    enemyShadow(ctx, w, h, s);
    var squash = e.vy < 0 ? 0.86 : e.vy > 0 ? 1.12 : 1 + Math.sin(e.phase * 0.1) * 0.03;
    ctx.scale(1 / Math.sqrt(squash), squash);

    ctx.fillStyle = '#3f7a44';
    ctx.beginPath();
    ctx.ellipse(-w * 0.36, -h * 0.2, w * 0.16, h * 0.2, 0.4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.36, -h * 0.2, w * 0.16, h * 0.2, -0.4, 0, TAU);
    ctx.fill();

    var g = ctx.createLinearGradient(0, -h * 0.95, 0, -h * 0.05);
    g.addColorStop(0, '#7cc46f');
    g.addColorStop(1, '#3f7a44');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, w * 0.5, h * 0.45, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e9f5cf';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.34, w * 0.3, h * 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#5f9b52';
    ctx.beginPath();
    ctx.arc(-w * 0.22, -h * 0.66, w * 0.07, 0, TAU);
    ctx.arc(w * 0.16, -h * 0.7, w * 0.05, 0, TAU);
    ctx.fill();
    /* Eyes on top and a small smile. */
    var blink = Math.sin(e.phase * 0.05) > 0.96 ? 0.35 : 1;
    ctx.fillStyle = '#f2fbe4';
    ctx.beginPath(); ctx.arc(-w * 0.2, -h * 0.86, w * 0.15 * blink, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.2, -h * 0.86, w * 0.15 * blink, 0, TAU); ctx.fill();
    ctx.fillStyle = '#23351f';
    ctx.beginPath(); ctx.arc(-w * 0.2 + e.dir * w * 0.02, -h * 0.86, w * 0.07 * blink, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.2 + e.dir * w * 0.02, -h * 0.86, w * 0.07 * blink, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2c4a28';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.arc(0, -h * 0.46, w * 0.14, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  /* A night moth: two rounded wings a side, scalloped edges, a fuzzy body with
     a soft face, and dust that drifts while it flaps. */
  function drawFlyer(ctx, e, w, h, s) {
    var flap = Math.sin(e.phase * 0.3);
    var lift = flap * 0.22;
    enemyShadow(ctx, w, h * 0.5, s);
    ctx.translate(0, -h * 0.55 + Math.sin(e.phase * 0.18) * 2.4 * s);

    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.scale(side, 1 - lift);
      var wg = ctx.createLinearGradient(0, 0, 0, -h * 0.9);
      wg.addColorStop(0, '#8a67b8');
      wg.addColorStop(1, '#d8b6f2');
      ctx.fillStyle = wg;
      /* Big upper wing. */
      ctx.beginPath();
      ctx.moveTo(w * 0.05, -h * 0.18);
      ctx.bezierCurveTo(w * 0.28, -h * 0.8, w * 0.78, -h * 0.78, w * 0.86, -h * 0.34);
      ctx.bezierCurveTo(w * 0.9, -h * 0.05, w * 0.6, h * 0.06, w * 0.05, -h * 0.18);
      ctx.fill();
      /* Lower wing. */
      ctx.beginPath();
      ctx.moveTo(w * 0.05, -h * 0.16);
      ctx.bezierCurveTo(w * 0.5, -h * 0.02, w * 0.66, h * 0.22, w * 0.46, h * 0.3);
      ctx.bezierCurveTo(w * 0.28, h * 0.36, w * 0.08, h * 0.16, w * 0.05, -h * 0.16);
      ctx.fill();
      /* Wing spots and a pale dust edge. */
      ctx.fillStyle = 'rgba(255,246,214,0.7)';
      ctx.beginPath(); ctx.arc(w * 0.55, -h * 0.46, w * 0.11, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.36, h * 0.16, w * 0.06, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, -h * 0.2);
      ctx.bezierCurveTo(w * 0.3, -h * 0.62, w * 0.66, -h * 0.66, w * 0.8, -h * 0.36);
      ctx.stroke();
      ctx.restore();
    }

    /* Fuzzy body with a lighter belly. */
    var bg = ctx.createLinearGradient(0, -h * 0.32, 0, h * 0.3);
    bg.addColorStop(0, '#5a3f7c');
    bg.addColorStop(1, '#33234a');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.2, h * 0.32, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,226,170,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.1, w * 0.1, h * 0.16, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,44,0.5)';
    ctx.lineWidth = 1.4 * s;
    for (var ring = -1; ring <= 1; ring++) {
      ctx.beginPath();
      ctx.ellipse(0, ring * h * 0.09, w * 0.17, h * 0.03, 0, 0, TAU);
      ctx.stroke();
    }
    /* Feathered antennae and big friendly eyes. */
    ctx.strokeStyle = '#2a1c3c';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(-w * 0.06, -h * 0.26); ctx.quadraticCurveTo(-w * 0.2, -h * 0.42, -w * 0.26, -h * 0.5);
    ctx.moveTo(w * 0.06, -h * 0.26); ctx.quadraticCurveTo(w * 0.2, -h * 0.42, w * 0.26, -h * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-w * 0.08, -h * 0.22, w * 0.08, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.08, -h * 0.22, w * 0.08, 0, TAU); ctx.fill();
    ctx.fillStyle = '#20142e';
    ctx.beginPath(); ctx.arc(-w * 0.08 + e.dir * w * 0.012, -h * 0.22, w * 0.038, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.08 + e.dir * w * 0.012, -h * 0.22, w * 0.038, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(-w * 0.065, -h * 0.24, w * 0.014, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.095, -h * 0.24, w * 0.014, 0, TAU); ctx.fill();
  }

  function drawEnemies(ctx, S) {
    var s = S.view.scale, i, e;
    for (i = 0; i < S.enemies.length; i++) {
      e = S.enemies[i];
      if (!e.alive) continue;
      var x = (e.x + e.w / 2 - S.camera.x) * s;
      if (x < -90 || x > S.view.cssW + 90) continue;
      var y = (e.y + e.h - S.camera.y) * s;
      var w = e.w * s, h = e.h * s;

      ctx.save();
      ctx.translate(x, y);
      if (e.kind === 'flyer') drawFlyer(ctx, e, w, h, s);
      else if (e.kind === 'hopper') drawHopper(ctx, e, w, h, s);
      else drawWalker(ctx, e, w, h, s);
      ctx.restore();
    }
  }

  /* A friendly guardian: a cloaked forest spirit with a crystal crown. */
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
      var breathe = 1 + Math.sin(S.tick * 0.045) * 0.02;

      ctx.save();
      ctx.translate(x + wobble, y);
      ctx.scale(breathe, 1 / breathe);
      if (b.stun > 0) ctx.globalAlpha = 0.72 + Math.sin(S.tick * 0.6) * 0.2;

      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.46, h * 0.1, 0, 0, TAU); ctx.fill();

      /* Cloak: a floating spirit with a wavy hem and a lit front panel. */
      var grad = ctx.createLinearGradient(0, -h, 0, 0);
      grad.addColorStop(0, '#6b549b');
      grad.addColorStop(0.55, '#42335f');
      grad.addColorStop(1, '#221a36');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, -h * 0.06);
      ctx.quadraticCurveTo(-w * 0.6, -h * 0.72, -w * 0.16, -h * 0.94);
      ctx.quadraticCurveTo(0, -h * 1.06, w * 0.16, -h * 0.94);
      ctx.quadraticCurveTo(w * 0.6, -h * 0.72, w * 0.46, -h * 0.06);
      /* Wavy spirit hem instead of a flat base. */
      ctx.quadraticCurveTo(w * 0.34, h * 0.06, w * 0.22, -h * 0.02);
      ctx.quadraticCurveTo(w * 0.1, h * 0.1, 0, -h * 0.02);
      ctx.quadraticCurveTo(-w * 0.1, h * 0.1, -w * 0.22, -h * 0.02);
      ctx.quadraticCurveTo(-w * 0.34, h * 0.06, -w * 0.46, -h * 0.06);
      ctx.fill();

      /* Robe fold lines. */
      ctx.strokeStyle = 'rgba(255,236,200,0.14)';
      ctx.lineWidth = 1.6 * s;
      for (var f = -1; f <= 1; f++) {
        ctx.beginPath();
        ctx.moveTo(f * w * 0.16, -h * 0.5);
        ctx.quadraticCurveTo(f * w * 0.24, -h * 0.24, f * w * 0.2, -h * 0.04);
        ctx.stroke();
      }

      /* Warm inner light along the front. */
      ctx.fillStyle = 'rgba(255,220,150,0.16)';
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.36, w * 0.2, h * 0.26, 0, 0, TAU);
      ctx.fill();

      /* Belt of light. */
      ctx.strokeStyle = 'rgba(255,225,160,0.55)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, -h * 0.2);
      ctx.quadraticCurveTo(0, -h * 0.06, w * 0.38, -h * 0.2);
      ctx.stroke();

      /* Little floating arms with a spark in each palm. */
      for (var a = -1; a <= 1; a += 2) {
        ctx.fillStyle = '#33284a';
        ctx.beginPath();
        ctx.ellipse(a * w * 0.46, -h * 0.4, w * 0.1, h * 0.09, a * 0.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,225,170,0.5)';
        ctx.beginPath();
        ctx.arc(a * w * 0.52, -h * 0.44, w * 0.03, 0, TAU);
        ctx.fill();
      }

      /* Crown of crystals with a soft glow. */
      var crownGlow = ctx.createRadialGradient(0, -h * 1.05, 0, 0, -h * 1.05, w * 0.36);
      crownGlow.addColorStop(0, 'rgba(255,220,120,0.4)');
      crownGlow.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = crownGlow;
      ctx.beginPath(); ctx.arc(0, -h * 1.05, w * 0.36, 0, TAU); ctx.fill();

      ctx.fillStyle = '#f0c766';
      ctx.beginPath();
      for (var k = 0; k < 3; k++) {
        var cx = -w * 0.26 + k * w * 0.26;
        var cH = k === 1 ? 0.34 : 0.24;
        ctx.moveTo(cx - w * 0.09, -h * 0.94);
        ctx.lineTo(cx, -h * (0.94 + cH));
        ctx.lineTo(cx + w * 0.09, -h * 0.94);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (var k2 = 0; k2 < 3; k2++) {
        var cx2 = -w * 0.26 + k2 * w * 0.26;
        ctx.beginPath();
        ctx.moveTo(cx2 - w * 0.02, -h * 0.96);
        ctx.lineTo(cx2 - w * 0.005, -h * (k2 === 1 ? 1.24 : 1.14));
        ctx.lineTo(cx2 + w * 0.02, -h * 0.96);
        ctx.fill();
      }

      /* Hood shadow + big warm eyes. */
      ctx.fillStyle = 'rgba(18,12,30,0.62)';
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.68, w * 0.3, h * 0.2, 0, 0, TAU);
      ctx.fill();
      var gx = b.dir * w * 0.02;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(-w * 0.14 + gx, -h * 0.68, w * 0.085, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.14 + gx, -h * 0.68, w * 0.085, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2b1f36';
      ctx.beginPath(); ctx.arc(-w * 0.14 + gx * 1.6, -h * 0.68, w * 0.042, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.14 + gx * 1.6, -h * 0.68, w * 0.042, 0, TAU); ctx.fill();

      /* Heart pips above the guardian: little hearts, not a red bar. */
      var pipW = w * 0.2;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      roundRect(ctx, -w * 0.36, -h * 1.62, w * 0.72, h * 0.2, h * 0.1);
      ctx.fill();
      for (var j = 0; j < b.maxHp; j++) {
        var hx = -w * 0.26 + j * w * 0.26, hy = -h * 1.52;
        var r = w * 0.055;
        var lit = j < b.hp;
        ctx.fillStyle = lit ? '#ff8a72' : 'rgba(255,255,255,0.2)';
        ctx.beginPath();
        ctx.moveTo(hx, hy + r);
        ctx.bezierCurveTo(hx - r * 1.6, hy - r * 0.1, hx - r * 0.7, hy - r * 1.4, hx, hy - r * 0.45);
        ctx.bezierCurveTo(hx + r * 0.7, hy - r * 1.4, hx + r * 1.6, hy - r * 0.1, hx, hy + r);
        ctx.fill();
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

  /* ---- Hero ------------------------------------------------------------- */

  /* The painted hero frames are the SAME girl as Мала истраживачица 1 (hat,
     goggles, brown hair, satchel), so the two games read as one story. The
     vector explorer below stays as the fallback until the PNGs decode. */
  var HERO_ART = { w: 237, h: 329, drawH: 86 };
  var HERO_SRC = {
    idle: ['../assets/images/explorer/01_idle_right.png', '../assets/images/explorer/04_idle_right_b.png', '../assets/images/explorer/06_idle_right_c.png'],
    walk: ['../assets/images/explorer/02_walk_right.png'],
    run: ['../assets/images/explorer/03_run_right.png'],
    jump: ['../assets/images/explorer/05_jump_right.png']
  };
  var heroImages = {};

  function heroImage(src) {
    if (!heroImages[src]) {
      var im = new Image();
      im.src = src;
      heroImages[src] = im;
    }
    var img = heroImages[src];
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  function heroFrame(S) {
    var p = S.player, v = Math.abs(p.vx);
    if (!p.grounded) return heroImage(HERO_SRC.jump[0]);
    if (v > 200) return heroImage(HERO_SRC.run[0]);
    if (v > 24) return heroImage(HERO_SRC.walk[0]);
    var idle = HERO_SRC.idle;
    return heroImage(idle[Math.floor(S.tick / 45) % idle.length]);
  }

  function drawHero(ctx, S) {
    var frame = heroFrame(S);
    if (frame) drawHeroSprite(ctx, S, frame);
    else drawHeroVector(ctx, S);
  }

  function drawHeroSprite(ctx, S, frame) {
    var p = S.player, s = S.view.scale;
    var depth = 1 - p.lane * 0.05;
    var laneShift = p.lane * E.PHYS.laneOffset;
    var feetX = (p.x + p.w / 2 - S.camera.x) * s;
    var feetY = (p.y + p.h - laneShift - S.camera.y) * s;
    var drawH = HERO_ART.drawH * s;
    var drawW = drawH * HERO_ART.w / HERO_ART.h;

    ctx.save();
    if (p.invuln > 0 && Math.floor(S.tick / 4) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(feetX, feetY);
    ctx.scale(depth, depth);

    /* Soft contact shadow that fades while she is in the air. */
    var airborne = Math.max(0, Math.min(1, (E.WORLD.groundTop + 2 - (p.y + p.h)) / 160));
    if (airborne > 0) {
      ctx.globalAlpha *= 0.24 * (1 - airborne);
      ctx.fillStyle = '#1d2a1a';
      ctx.beginPath();
      ctx.ellipse(0, 2 * s, 17 * s, 5 * s, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = (p.invuln > 0 && Math.floor(S.tick / 4) % 2 === 0) ? 0.45 : 1;
    }

    var squash = p.squash;
    ctx.scale(p.face || 1, 1);
    ctx.scale(1 / Math.sqrt(squash), squash);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frame, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  /* Fallback explorer: boots, leggings, a red coat with a hood, a teal scarf that
     trails behind, a satchel and the lantern she never puts down. Everything
     is drawn from the feet up so squash/stretch pivots on the ground. */
  function drawHeroVector(ctx, S) {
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

    /* Art is drawn a little larger than the 34x46 hitbox so the child can read
       the face and the lantern at tablet distance. */
    ctx.scale(1.32, 1.32);
    var bodyH = p.h * s;
    var squash = p.squash;
    var rising = p.vy < -60;
    var stretch = rising ? 1.06 : 1;
    var sx = (1 / Math.sqrt(squash)) * stretch;
    var sy = squash / stretch;
    ctx.scale(sx, sy);
    ctx.rotate(p.face * (p.grounded ? Math.min(0.09, Math.abs(p.vx) / 4200) : 0.04));

    var stride = p.grounded && Math.abs(p.vx) > 20 ? Math.sin(p.distance / 9) : 0;
    var bob = p.grounded ? Math.abs(stride) * 1.2 * s : 0;
    ctx.translate(0, -bob);

    /* Boots and legs. */
    ctx.strokeStyle = '#4a3327';
    ctx.lineWidth = 5.4 * s;
    ctx.lineCap = 'round';
    var legSwing = rising ? 0.5 : stride;
    ctx.beginPath();
    ctx.moveTo(-4.5 * s, -13 * s);
    ctx.lineTo(-4.5 * s + legSwing * 7 * s, -3 * s);
    ctx.moveTo(4.5 * s, -13 * s);
    ctx.lineTo(4.5 * s - legSwing * 7 * s, -3 * s);
    ctx.stroke();
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath();
    ctx.ellipse(-4.5 * s + legSwing * 7 * s, -1.6 * s, 4.4 * s, 2.6 * s, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4.5 * s - legSwing * 7 * s, -1.6 * s, 4.4 * s, 2.6 * s, 0, 0, TAU);
    ctx.fill();

    /* Back arm (darker, behind the coat). */
    ctx.strokeStyle = '#8e3527';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(-6 * s, -bodyH + 22 * s);
    ctx.lineTo(-8 * s - stride * 6 * s, -bodyH + 33 * s);
    ctx.stroke();

    /* Coat: flares at the hem, lit from the left. */
    var coat = ctx.createLinearGradient(-10 * s, 0, 10 * s, 0);
    coat.addColorStop(0, '#e0644b');
    coat.addColorStop(0.5, '#c9493a');
    coat.addColorStop(1, '#9b3126');
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-9 * s, -bodyH + 9 * s);
    ctx.lineTo(9 * s, -bodyH + 9 * s);
    ctx.quadraticCurveTo(12 * s, -bodyH * 0.42, 11 * s, -11 * s);
    ctx.quadraticCurveTo(0, -7 * s, -11 * s, -11 * s);
    ctx.quadraticCurveTo(-12 * s, -bodyH * 0.42, -9 * s, -bodyH + 9 * s);
    ctx.fill();
    /* Belt. */
    ctx.fillStyle = '#4c3526';
    ctx.fillRect(-9.5 * s, -bodyH * 0.48, 19 * s, 4 * s);
    ctx.fillStyle = '#f0c766';
    ctx.fillRect(-2 * s, -bodyH * 0.48, 4 * s, 4 * s);
    /* Buttons. */
    ctx.fillStyle = 'rgba(255,235,190,0.7)';
    ctx.beginPath(); ctx.arc(0, -bodyH * 0.62, 1.5 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -bodyH * 0.76, 1.5 * s, 0, TAU); ctx.fill();

    /* Scarf, tails trailing behind the run direction. */
    var tail = -p.face * (14 + Math.abs(p.vx) * 0.028 + (rising ? 5 : 0));
    ctx.fillStyle = '#2f8f8a';
    ctx.beginPath();
    ctx.moveTo(-8 * s, -bodyH + 12 * s);
    ctx.lineTo(8 * s, -bodyH + 12 * s);
    ctx.lineTo(9 * s, -bodyH + 18 * s);
    ctx.lineTo(-9 * s, -bodyH + 18 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#257671';
    ctx.beginPath();
    ctx.moveTo(-p.face * 5 * s, -bodyH + 14 * s);
    ctx.quadraticCurveTo(tail * s, -bodyH + (10 + stride * 2) * s, tail * s * 1.15, -bodyH + (17 + stride * 3) * s);
    ctx.quadraticCurveTo(tail * 0.5 * s, -bodyH + 21 * s, -p.face * 5 * s, -bodyH + 19 * s);
    ctx.closePath();
    ctx.fill();

    /* Front arm + mitten, swinging the opposite way to the near leg. */
    ctx.strokeStyle = '#b8462f';
    ctx.lineWidth = 4.2 * s;
    ctx.beginPath();
    ctx.moveTo(7 * s, -bodyH + 21 * s);
    ctx.lineTo(9 * s + stride * 6 * s, -bodyH + 31 * s);
    ctx.stroke();
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(9 * s + stride * 6 * s, -bodyH + 32 * s, 2.6 * s, 0, TAU);
    ctx.fill();

    /* Satchel on the back hip. */
    ctx.fillStyle = '#8a6a44';
    roundRect(ctx, -p.face * 9 * s - 4 * s, -bodyH * 0.5, 8 * s, 9 * s, 3 * s);
    ctx.fill();
    ctx.strokeStyle = '#6b4f30';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-p.face * 9 * s - 4 * s, -bodyH * 0.5);
    ctx.lineTo(-p.face * 2 * s, -bodyH + 20 * s);
    ctx.stroke();

    /* Head: face, big eyes, blush, smile. */
    var headY = -bodyH - 4 * s;
    ctx.fillStyle = '#f6d3ab';
    ctx.beginPath();
    ctx.arc(0, headY, 11.5 * s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(230,160,130,0.35)';
    ctx.beginPath();
    ctx.ellipse(p.face * 7 * s, headY + 3 * s, 3.4 * s, 2 * s, 0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.ellipse(p.face * 3.4 * s, headY + 0.5 * s, 2.7 * s, 3.2 * s, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.face * 7.8 * s, headY + 0.5 * s, 2.2 * s, 3 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2b2320';
    ctx.beginPath();
    ctx.arc(p.face * 4.1 * s, headY + 0.8 * s, 1.4 * s, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.face * 8.1 * s, headY + 0.8 * s, 1.2 * s, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#b06a4e';
    ctx.lineWidth = 1.3 * s;
    ctx.beginPath();
    ctx.arc(p.face * 5.6 * s, headY + 4.6 * s, 2.2 * s, 0.25, Math.PI - 0.25);
    ctx.stroke();

    /* Hair, hood and a small ponytail. */
    ctx.fillStyle = '#5a3b2a';
    ctx.beginPath();
    ctx.arc(0, headY - 1.6 * s, 12 * s, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-p.face * 10 * s, headY - 2 * s, 4.6 * s, 5.6 * s, p.face * 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3d6b45';
    ctx.beginPath();
    ctx.arc(0, headY - 3.4 * s, 12.4 * s, Math.PI * 1.06, Math.PI * 1.94);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(-3 * s, headY - 8 * s, 6 * s, Math.PI * 1.1, Math.PI * 1.75);
    ctx.fill();

    /* Lantern in the front hand, with a soft warm halo. */
    var lampX = p.face * 11 * s;
    var lampY = -bodyH + 30 * s;
    ctx.strokeStyle = '#4c3526';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY - 8 * s);
    ctx.lineTo(lampX, lampY - 5 * s);
    ctx.stroke();
    var lg = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, 30 * s);
    lg.addColorStop(0, 'rgba(255,220,120,0.5)');
    lg.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lampX, lampY, 30 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd75e';
    roundRect(ctx, lampX - 3.4 * s, lampY - 4 * s, 6.8 * s, 8 * s, 2 * s);
    ctx.fill();
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath(); ctx.arc(lampX, lampY, 1.8 * s, 0, TAU); ctx.fill();

    ctx.restore();
  }

  /* Keep the pointer on the side that was struck, even as the foe moves. */
  function drawHit(ctx, S) {
    var hit = S.hit;
    if (!hit) return;
    var r = hit.source, s = S.view.scale;
    ctx.save();
    ctx.translate((r.x + r.w / 2 - S.camera.x) * s, (r.y + r.h / 2 - S.camera.y) * s);
    ctx.scale(s, s);
    ctx.globalAlpha = Math.min(1, hit.ticks / 14);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 0, r.w / 2 + 8, r.h / 2 + 8, 0, 0, TAU);
    if (hit.side) ctx.rotate(hit.side * Math.PI / 2);
    var tip = -(hit.side ? r.w : r.h) / 2 - 14;
    ctx.moveTo(0, tip);
    ctx.lineTo(-11, tip - 16);
    ctx.lineTo(11, tip - 16);
    ctx.closePath();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#be273f';
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff4d2';
    ctx.stroke();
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

  /* Light foreground: two soft bush rows that frame the floor without hiding
     the painting (they used to cover a third of the screen). */
  function drawForeground(ctx, S) {
    var s = S.view.scale;
    var w = S.view.cssW;
    var h = S.view.cssH;
    var speed = S.camera.x * 1.25 * s;
    var step = 260 * s;
    var offset = ((speed % step) + step) % step;
    var st = groundStyle(S.level.world);

    ctx.save();
    ctx.fillStyle = 'rgba(20,32,22,0.34)';
    ctx.beginPath();
    for (var i = -1; i * step - offset < w + step; i++) {
      var x = i * step - offset;
      var r = 46 * s;
      ctx.moveTo(x - r, h + 10);
      ctx.arc(x, h + 20 * s, r, Math.PI * 1.2, Math.PI * 1.8);
    }
    ctx.fill();

    ctx.fillStyle = st.edge === 'snow' ? 'rgba(230,245,255,0.28)' : 'rgba(20,32,22,0.5)';
    ctx.beginPath();
    for (var j = -1; j * step - offset < w + step; j++) {
      var gx = j * step - offset + 130 * s;
      var gr = 26 * s;
      ctx.moveTo(gx - gr, h + 10);
      ctx.arc(gx, h + 22 * s, gr, Math.PI * 1.25, Math.PI * 1.75);
    }
    ctx.fill();
    ctx.restore();
  }

  /* A gap should read as a deep pit, not as missing paper: paint the band under
     the ground line with the level's own dark earth before the platforms. */
  function drawPitDepth(ctx, S, st) {
    var s = S.view.scale;
    var top = (E.WORLD.groundTop - S.camera.y) * s;
    if (top > S.view.cssH) return;
    var g = ctx.createLinearGradient(0, top, 0, S.view.cssH);
    g.addColorStop(0, st.body[1]);
    g.addColorStop(1, 'rgba(12,10,14,0.92)');
    ctx.fillStyle = g;
    ctx.fillRect(0, top, S.view.cssW, S.view.cssH - top + 1);
  }

  function draw(g) {
    if (!g || !g.ctx) return false;
    var ctx = g.ctx;
    var dpr = g.dpr || 1;
    var w = g.view.cssW;
    var h = g.view.cssH;
    var st = groundStyle(g.level.world);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#bfd9b2';
    ctx.fillRect(0, 0, w, h);

    if (g.sceneReady) {
      for (var i = 0; i < E.PARALLAX.length; i++) {
        if (!E.PARALLAX[i].foreground) drawParallax(ctx, g, E.PARALLAX[i]);
      }
      drawPitDepth(ctx, g, st);
      var plats = g.platforms;
      for (var j = 0; j < plats.length; j++) {
        if (plats[j].mv || plats[j].h <= 24) drawSlab(ctx, g, plats[j], st);
        else drawGround(ctx, g, plats[j], st);
      }
      drawHazards(ctx, g);
      drawCheckpoint(ctx, g);
      drawGoal(ctx, g);
      drawLights(ctx, g);
      drawPickups(ctx, g);
      drawEnemies(ctx, g);
      drawBosses(ctx, g);
      drawHero(ctx, g);
      drawVeil(ctx, g);
      drawForeground(ctx, g);
      drawHit(ctx, g);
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
