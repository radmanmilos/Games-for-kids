/* little_adventure-anim.js — pure animation toolkit (no THREE). Loaded as classic script. */
(function () {
  'use strict';
  const A = {};

  A.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Easings: endpoints 0->0, 1->1
  A.outCubic = (t) => 1 - Math.pow(1 - t, 3);
  A.inOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  A.smoothstep = (t) => t * t * (3 - 2 * t);
  A.outBack = (t, s) => {
    s = s == null ? 1.70158 : s;
    const u = t - 1;
    return u * u * ((s + 1) * u + s) + 1;
  };
  A.outElastic = (t) => {
    if (t === 0 || t === 1) return t;
    const p = 0.3;
    return Math.pow(2, -10 * t) * Math.sin(((t - p / 4) * (2 * Math.PI)) / p) + 1;
  };

  // Spring (semi-implicit Euler), returns {x, v}
  A.spring = (x, v, target, k, d, dt) => {
    const f = -k * (x - target) - d * v;
    const nv = v + f * dt;
    const nx = x + nv * dt;
    return { x: nx, v: nv };
  };

  // Q-19: quantize the shadow target to the shadow-map texel grid.
  A.shadowMapSizeForTier = (tier) => tier === 'high' ? 1024 : (tier === 'medium' ? 512 : 256);
  A.snapShadowTarget = (x, z, worldSpan, mapSize) => {
    const span = Math.max(0.001, Number(worldSpan) || 28);
    const size = Math.max(1, Math.floor(Number(mapSize) || 1024));
    const texelSize = span / size;
    const sx = Math.round((Number.isFinite(x) ? x : 0) / texelSize) * texelSize;
    const sz = Math.round((Number.isFinite(z) ? z : 0) / texelSize) * texelSize;
    return { x: sx, z: sz, texelSize, errorX: (Number.isFinite(x) ? x : 0) - sx, errorZ: (Number.isFinite(z) ? z : 0) - sz };
  };

  // Q-20: normalized proximity weight for contextual landmark emphasis.
  A.proximityStrength = (distance, range) => {
    const d = Number.isFinite(distance) ? Math.max(0, distance) : Infinity;
    const r = Number.isFinite(range) && range > 0 ? range : 1;
    return A.clamp(1 - d / r, 0, 1);
  };

  A.springChain = (chain, parentVelocity, dt, k, d) => {
    k = k == null ? 80 : k; d = d == null ? 12 : d;
    // chain: array of {x,v,target?}; each follows previous with lag
    let prev = parentVelocity || 0;
    for (let i = 0; i < chain.length; i++) {
      const node = chain[i];
      const tgt = i === 0 ? 0 : chain[i - 1].x * 0.3;
      const r = A.spring(node.x || 0, node.v || 0, tgt, k, d, dt);
      node.x = r.x; node.v = r.v;
      prev = r.x;
    }
    return chain;
  };

  // Envelope: array of [t, value] keyframes, returns interpolated value
  A.envelope = (t, keys, ease) => {
    if (!keys || keys.length === 0) return 0;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1];
    let i = 0;
    while (i < keys.length - 1 && t > keys[i + 1][0]) i++;
    const t0 = keys[i][0], v0 = keys[i][1];
    const t1 = keys[i + 1][0], v1 = keys[i + 1][1];
    const u = (t - t0) / (t1 - t0);
    const e = ease ? ease(u) : u;
    return v0 + (v1 - v0) * e;
  };

  // Blend weight toward target, max step dt/blendTime
  A.blend = (w, target, dt, blendTime) => {
    blendTime = blendTime || 0.1;
    const maxStep = dt / blendTime;
    const diff = target - w;
    if (Math.abs(diff) <= maxStep) return target;
    return w + (diff > 0 ? maxStep : -maxStep);
  };

  // Seeded idle noise (deterministic)
  A.idleNoise = (seed, t) => {
    // simple pseudo-noise
    const s = (seed * 9301 + 49297) % 233280;
    return Math.sin(t * 1.3 + s * 0.001) * 0.5 + Math.sin(t * 2.7 + s * 0.002) * 0.25;
  };

  // Filmstrip: pose an array of rigs at evenly spaced times (pure: returns array of pose objects via evaluator)
  A.sheet = (evaluator, state, frames, duration, opts) => {
    const out = [];
    for (let i = 0; i < frames; i++) {
      const t = (frames <= 1) ? 0 : (i / (frames - 1)) * duration;
      out.push(evaluator(state, t, opts || {}));
    }
    return out;
  };

  // Evaluators (pure) — return pivot transforms
  A.evalHero = (state, t, opts) => {
    opts = opts || {};
    const ms = opts.motionScale == null ? 1 : opts.motionScale;
    const s = (state && state.hero) ? state.hero : (state || {});
    const speed = Math.hypot(s.vx || 0, s.vz || 0);
    const speed01 = Math.min(1, speed / 5.0);
    const DEG = Math.PI / 180;
    const swingFrac = s.swingFrac != null ? s.swingFrac : (s.swingT ? 1 - (s.swingT / 350) : 0);
    const swingPhase = Math.max(0, Math.min(1, swingFrac));
    // AD §4 swing 3-phase: windup 0-0.26 (0 -> -25deg), strike 0.26-0.57 (-25 -> 85deg), recover 0.57-1 (85 -> 0deg)
    let armRrx = 0;
    if (swingPhase > 0 && swingPhase < 0.26) {
      armRrx = (-25 * DEG) * (swingPhase / 0.26) * ms;
    } else if (swingPhase >= 0.26 && swingPhase < 0.57) {
      armRrx = (-25 * DEG + (110 * DEG) * ((swingPhase - 0.26) / 0.31)) * ms;
    } else if (swingPhase >= 0.57 && swingPhase < 1) {
      const u = (swingPhase - 0.57) / 0.43;
      const over = 10 * DEG * Math.sin(u * Math.PI) * (1 - u);
      armRrx = (85 * DEG * (1 - u) + over) * ms;
    }

    const phase = opts.phase != null ? opts.phase : (t * speed01 * 2 * Math.PI);
    const stride = Math.sin(phase);
    const liftL = Math.max(0, Math.cos(phase));
    const liftR = Math.max(0, Math.cos(phase + Math.PI));
    const breath = (0.5 + 0.5 * Math.sin(t * 1.7)) * ms;
    const legA = stride * 0.62 * speed01 * ms;
    const armSwing = stride * 0.42 * speed01 * ms;
    const bob = speed01 > 0.01 ? Math.sin(phase * 2) * 0.055 * speed01 * ms : Math.sin(t * 1.8) * 0.018 * ms;
    const lean = 0.12 * speed01 * ms;
    const shieldUp = !!s.shield;
    const bumpT = s.bumpT || 0;
    const bumpFrac = bumpT > 0 ? Math.max(0, Math.min(1, 1 - bumpT / 200)) : 0;
    const pickupFrac = s.pickupFrac != null ? Math.max(0, Math.min(1, s.pickupFrac)) : 0;
    const celebrateFrac = s.celebrateFrac != null ? Math.max(0, Math.min(1, s.celebrateFrac)) : 0;

    let rootPy = bob;
    let rootRx = 0, rootRy = s.facing || 0, rootSx = 1, rootSy = 1, rootSz = 1;
    let torsoRx = lean, torsoRy = -stride * 0.035 * speed01 * ms, torsoPy = breath * 0.008;
    let torsoSy = 1 + (1 - speed01) * breath * 0.012;
    let torsoSxz = 1 / Math.sqrt(torsoSy);
    let armLrx = -armSwing + (shieldUp ? -1.2 * ms : 0);
    let armLrz = shieldUp ? 0.35 * ms : 0;
    let headRy = Math.sin(t * 0.72) * 0.045 * ms;
    let headRx = -0.025 * speed01 * ms + Math.sin(t * 1.1) * 0.018 * ms;
    let forearmRrx = -0.08 * speed01 * ms;
    let forearmLrx = shieldUp ? -0.24 * ms : 0.035 * speed01 * ms;

    if (bumpFrac > 0) {
      const bsy = 1 - 0.18 * Math.sin(bumpFrac * Math.PI) * ms;
      rootSy = bsy; rootSx = 1 / Math.sqrt(Math.max(0.01, bsy)); rootSz = rootSx;
      rootPy += Math.sin(bumpFrac * Math.PI) * 0.25 * ms;
      torsoRx += -0.25 * ms * Math.sin(bumpFrac * Math.PI);
    }
    if (pickupFrac > 0) {
      armRrx = -2.2 * ms * Math.sin(pickupFrac * Math.PI);
      armLrx = -1.8 * ms * Math.sin(pickupFrac * Math.PI);
      rootPy += Math.sin(pickupFrac * Math.PI) * 0.05 * ms;
    }
    if (celebrateFrac > 0) {
      const hop = Math.abs(Math.sin(celebrateFrac * Math.PI * 2)) * 0.18 * ms;
      rootPy += hop;
      rootRy += celebrateFrac * Math.PI * 2 * ms;
      armRrx = -2.4 * ms;
      armLrx = -2.4 * ms;
    }

    // swing overrides armR
    if (swingPhase > 0) armRrx = armRrx;

    const hat1 = (Math.sin(t * 1.5) * 0.07 - stride * 0.09 * speed01) * ms;
    const hat2 = (Math.sin(t * 1.5 + 0.5) * 0.055 - stride * 0.065 * speed01) * ms;
    const hat3 = (Math.sin(t * 1.5 + 1) * 0.04 - stride * 0.045 * speed01) * ms;
    const sc1 = (Math.sin(t * 2 + 0.3) * 0.075 - stride * 0.16 * speed01) * ms;
    const sc2 = (Math.sin(t * 2 + 0.8) * 0.06 - stride * 0.13 * speed01) * ms;
    const sc3 = (Math.sin(t * 2 + 1.3) * 0.045 - stride * 0.10 * speed01) * ms;
    forearmRrx += swingPhase > 0 ? -0.16 * Math.sin(swingPhase * Math.PI) * ms : 0;
    if (pickupFrac > 0) { forearmRrx -= 0.18 * Math.sin(pickupFrac * Math.PI) * ms; forearmLrx -= 0.14 * Math.sin(pickupFrac * Math.PI) * ms; }
    if (celebrateFrac > 0) { torsoSy += 0.015 * ms; torsoSxz = 1 / Math.sqrt(torsoSy); }

    return {
      root: { py: rootPy, rx: rootRx, ry: rootRy, sx: rootSx, sy: rootSy, sz: rootSz },
      hips: { ry: stride * 0.08 * speed01 * ms, rx: stride * 0.025 * speed01 * ms },
      torso: { rx: torsoRx, ry: torsoRy, py: torsoPy, sx: torsoSxz, sy: torsoSy, sz: torsoSxz },
      armR: { rx: armRrx },
      armL: { rx: armLrx, rz: armLrz },
      forearmR: { rx: forearmRrx },
      forearmL: { rx: forearmLrx },
      handR: { rz: (swingPhase > 0 ? -0.12 : 0) * ms },
      handL: { rz: shieldUp ? -0.12 * ms : 0.025 * stride * speed01 * ms },
      legL: { rx: legA },
      legR: { rx: -legA },
      shinL: { rx: liftL * 0.24 * speed01 * ms },
      shinR: { rx: liftR * 0.24 * speed01 * ms },
      footL: { rx: -liftL * 0.12 * speed01 * ms },
      footR: { rx: -liftR * 0.12 * speed01 * ms },
      head: { ry: headRy, rx: headRx },
      hatTip1: { rz: hat1 },
      hatTip2: { rz: hat2 },
      hatTip3: { rz: hat3 },
      scarf1: { rz: sc1 },
      scarf2: { rz: sc2 },
      scarf3: { rz: sc3 }
    };
  };

  A.evalGrumpy = (g, t, opts) => {
    opts = opts || {};
    const ms = opts.motionScale == null ? 1 : opts.motionScale;
    const state = (g && g.state) || 'idle';
    const idle = Math.sin(t * 1.2) * 0.03 * ms;
    let hop = state === 'approach' ? Math.abs(Math.sin(t * 4)) * 0.15 * ms : 0;
    const body = { sx: 1, sy: 1, sz: 1 };
    let headRy = Math.sin(t * 0.8) * 0.1 * ms;
    let armLrx = state === 'hit' || state === 'retreat' ? -0.6 * ms : 0;
    let armRrx = state === 'hit' || state === 'retreat' ? 0.6 * ms : 0;
    let rootRy = 0;

    // Hit squash: 0.7 in 80ms, outElastic back over 350ms (AD §4) — volume-preserving
    const hitT = g && g.hitT > 0 ? (430 - g.hitT) : -1;
    if (hitT >= 0 && hitT <= 430) {
      let sy = 1;
      if (hitT < 80) sy = 1 - 0.3 * (hitT / 80);
      else { const u = Math.min(1, (hitT - 80) / 350); sy = 0.7 + (1 - 0.7) * A.outElastic(u); }
      sy = 1 + (sy - 1) * ms;
      const sxz = sy > 0.01 ? 1 / Math.sqrt(sy) : 1;
      body.sx = sxz; body.sy = sy; body.sz = sxz;
      armLrx = -0.6 * ms; armRrx = 0.6 * ms;
    }

    // Befriend elastic pop: scale 1.25->1 over 400ms, volume-preserving
    const befT = g && g.befriendT > 0 ? (400 - g.befriendT) : -1;
    if (befT >= 0 && befT <= 400) {
      const u = Math.min(1, befT / 400);
      let sy = 1.25 - 0.25 * A.outElastic(u);
      sy = 1 + (sy - 1) * ms;
      const sxz = sy > 0.01 ? 1 / Math.sqrt(sy) : 1;
      body.sx = sxz; body.sy = sy; body.sz = sxz;
    }

    // Notice pop (AD §4): scale pop 1.15 in 140ms
    if (state === 'notice') {
      const nf = g.noticeFrac != null ? g.noticeFrac : ((t * 1000 % 140) / 140);
      const pop = 1 + 0.15 * Math.sin(Math.min(1, nf) * Math.PI) * ms;
      body.sy = pop; body.sx = 1 / Math.sqrt(Math.max(0.01, pop)); body.sz = body.sx;
      headRy += 0.12 * ms;
    }

    // Happy dance (AD §4): hop-dance @1.2 Hz ±0.12u
    if (state === 'happy' || state === 'happyDance') {
      hop = Math.abs(Math.sin(t * Math.PI * 2 * 1.2)) * 0.12 * ms;
      armLrx = -0.8 * ms; armRrx = -0.8 * ms;
      rootRy = Math.sin(t * 1.2) * 0.25 * ms;
    }

    // Boss stomp (AD §4): stomp ring / heavy hop
    if (state === 'stomp' || state === 'bossStomp') {
      const sf = g.stompFrac != null ? g.stompFrac : ((t % 0.8) / 0.8);
      hop = sf < 0.35 ? (sf / 0.35) * 0.25 * ms : Math.max(0, (1 - (sf - 0.35) / 0.65)) * 0.05 * ms;
      const sy = sf < 0.35 ? 1 + 0.12 * (sf / 0.35) * ms : 1 - 0.12 * Math.max(0, 1 - (sf - 0.35) / 0.2) * ms;
      body.sy = sy; body.sx = 1 / Math.sqrt(Math.max(0.01, sy)); body.sz = body.sx;
    }

    const walking = state === 'approach' || state === 'retreat';
    const gait = walking ? Math.sin(t * 5.2) : 0;
    const happyBeat = state === 'happy' || state === 'happyDance' ? Math.sin(t * Math.PI * 2 * 1.2) : 0;
    const tuft = Math.sin(t * 2.1) * 0.06 * ms;
    return {
      root: { py: idle + hop, ry: rootRy, rz: gait * 0.035 * ms },
      body: body,
      head: { ry: headRy + gait * 0.04 * ms },
      armL: { rx: armLrx + gait * 0.16 * ms },
      armR: { rx: armRrx - gait * 0.16 * ms },
      feetL: { rx: gait * 0.28 * ms + happyBeat * 0.16 * ms },
      feetR: { rx: -gait * 0.28 * ms - happyBeat * 0.16 * ms },
      tuft1: { rz: tuft },
      tuft2: { rz: -tuft * 0.7 },
      tuft3: { rz: tuft * 0.45 }
    };
  };

  A.evalOwl = (owl, heroPos, speaking, t, opts) => {
    opts = opts || {};
    const ms = opts.motionScale == null ? 1 : opts.motionScale;
    const idlePhase = t * 2.1;
    const bob = (Math.sin(idlePhase) * 0.018 + (speaking ? Math.sin(t * 6) * 0.045 : 0)) * ms;
    let ry = 0;
    const ox = owl && (owl.pos ? owl.pos[0] : owl.x);
    const oz = owl && (owl.pos ? owl.pos[1] : owl.z);
    if (heroPos && ox != null && oz != null) {
      const dx = (heroPos.x || 0) - ox;
      const dz = (heroPos.z || 0) - oz;
      ry = Math.atan2(dx, dz);
      const limit = (70 * Math.PI) / 180;
      ry = Math.max(-limit, Math.min(limit, ry));
    }
    const blinkPhase = t % 4.1;
    const blink = blinkPhase < 0.14 ? 1 : 0.001;
    const flap = (speaking ? Math.sin(t * 8) * 0.2 : Math.sin(idlePhase * 0.8) * 0.045) * ms;
    return {
      root: { py: bob },
      body: { rz: Math.sin(idlePhase * 0.6) * 0.025 * ms },
      head: { ry: ry * ms, rx: Math.sin(idlePhase * 0.7) * 0.025 * ms },
      lidL: { sy: blink },
      lidR: { sy: blink },
      wingL: { rz: flap },
      wingR: { rz: -flap },
      tail: { rz: Math.sin(idlePhase * 1.1) * 0.06 * ms }
    };
  };


  // Bounded spring-follow camera with velocity look-ahead and gentle zone framing.
  A.createCameraRig = (camera, bounds) => {
    camera = camera || {};
    const offset = Array.isArray(camera.offset) ? camera.offset : [0, 13, 11];
    const finite = (v, fallback) => Number.isFinite(v) ? v : fallback;
    return { offset:{x:finite(offset[0],0),y:finite(offset[1],13),z:finite(offset[2],11)},
      bounds:bounds||{xMin:-24,xMax:24,zMin:-80,zMax:16},
      position:{x:0,y:0,z:0},positionVelocity:{x:0,y:0,z:0},
      target:{x:0,y:0,z:0},targetVelocity:{x:0,y:0,z:0},ready:false };
  };
  A.updateCameraRig = (rig, hero, dt, options) => {
    if (!rig || !hero) return null;
    options=options||{};
    const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
    dt=A.clamp(finite(dt,0),0,0.05);
    const vx=finite(hero.vx,0),vz=finite(hero.vz,0),speed=Math.hypot(vx,vz),reduced=!!options.reducedMotion;
    const lookAhead=reduced?0:A.clamp(speed*0.32,0,2);
    let tx=finite(hero.x,0)+(speed>0.01?vx/speed*lookAhead:0);
    let tz=finite(hero.z,0)+(speed>0.01?vz/speed*lookAhead:0);
    if(options.focus&&!reduced){const w=A.clamp(finite(options.focus.weight,0),0,0.65);tx+=(finite(options.focus.x,tx)-tx)*w;tz+=(finite(options.focus.z,tz)-tz)*w;}
    tx=A.clamp(tx,rig.bounds.xMin,rig.bounds.xMax);tz=A.clamp(tz,rig.bounds.zMin,rig.bounds.zMax);
    const zone=options.zone||'A',zoneLift=zone==='C'?0.75:(zone==='B'?0.25:0);
    const zoom=reduced?0:A.clamp(speed/5,0,1)*0.55;
    const wantedTarget={x:tx,y:finite(options.groundY,0)+0.68,z:tz};
    const wantedPosition={x:tx+rig.offset.x,y:rig.offset.y+zoneLift+zoom*0.4,z:tz+rig.offset.z+zoom*0.65};
    // Hard repositioning (teleport/load/respawn) snaps the rig: easing across
    // the level would leave the hero outside the safe frame for seconds.
    const jump=Math.hypot(wantedTarget.x-rig.target.x,wantedTarget.z-rig.target.z);
    if(!rig.ready||jump>8){
      Object.assign(rig.position,wantedPosition);Object.assign(rig.target,wantedTarget);
      for(const axis of ['x','y','z']){rig.positionVelocity[axis]=0;rig.targetVelocity[axis]=0;}
      rig.ready=true;
    } else {
      const steps=Math.max(1,Math.ceil(dt/(1/60))),h=dt/steps,k=reduced?46:34,d=reduced?14:12;
      for(let i=0;i<steps;i++)for(const axis of ['x','y','z']){
        const p=A.spring(rig.position[axis],rig.positionVelocity[axis],wantedPosition[axis],k,d,h);
        rig.position[axis]=p.x;rig.positionVelocity[axis]=p.v;
        const q=A.spring(rig.target[axis],rig.targetVelocity[axis],wantedTarget[axis],k,d,h);
        rig.target[axis]=q.x;rig.targetVelocity[axis]=q.v;
      }
    }
    return {position:{x:rig.position.x,y:rig.position.y,z:rig.position.z},target:{x:rig.target.x,y:rig.target.y,z:rig.target.z},lookAhead,zone};
  };

  // filmstrip mode helper for renderer
  A.filmstrip = (evaluator, state, frames, duration, opts) => A.sheet(evaluator, state, frames, duration, opts);

  window.little_adventureAnim = A;
})();
