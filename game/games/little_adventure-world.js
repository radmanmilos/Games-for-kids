/* little_adventure-world.js — decoration/landmark builders (Q-08). */
(function (root) {
  'use strict';
  var W = root.little_adventureWorld = root.little_adventureWorld || {};

  function mulberry32(a) { return function () { var t = a += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Pure seeded scatter planner: the renderer and Node smoke share exactly
  // the same exclusion and spacing rules.
  W.createScatterPlanner = function (cfg, seed, terrain) {
    var rng = mulberry32((seed == null ? 12345 : seed) >>> 0);
    var forbidden = [], forbiddenRects = [];
    function addForbidden(x, z, r) { forbidden.push({ x: x, z: z, r: r + 1.5 }); }
    addForbidden(0, 10, 5); addForbidden(0, 4, 5);
    (cfg.obstacles || []).forEach(function (o) { addForbidden(o.x, o.z, o.r); });
    (cfg.gates || []).forEach(function (g) { addForbidden(g.pos[0], g.pos[1], 1); });
    (cfg.chests || []).forEach(function (c) { addForbidden(c.pos[0], c.pos[1], 1); });
    (cfg.pedestals || []).forEach(function (p) { addForbidden(p.pos[0], p.pos[1], 0.6); });
    (cfg.bushes || []).forEach(function (b) { addForbidden(b.pos[0], b.pos[1], b.radius || 1.2); });
    addForbidden(-7, -2, 3.8); addForbidden(7, -30, 3.4); addForbidden(-10, -68, 3.6);
    (cfg.walls || []).forEach(function (w) { forbiddenRects.push({ x:w.x,z:w.z,halfW:w.w/2+0.8,halfD:w.d/2+1.2 }); });
    function isForbidden(x,z,radius) {
      radius=radius||0;
      for(var i=0;i<forbidden.length;i++){var f=forbidden[i];if(Math.hypot(x-f.x,z-f.z)<f.r+radius)return true;}
      for(var j=0;j<forbiddenRects.length;j++){var r=forbiddenRects[j],dx=Math.max(0,Math.abs(x-r.x)-r.halfW),dz=Math.max(0,Math.abs(z-r.z)-r.halfD);if((dx===0&&dz===0)||dx*dx+dz*dz<radius*radius)return true;}
      return false;
    }
    function allowed(x, z, o, positions) {
      if (Math.abs(x) < (o.corridor || 3)) return false;
      if (o.zMin != null && z < o.zMin) return false;
      if (o.zMax != null && z > o.zMax) return false;
      if (isForbidden(x,z,o.extraR||0)) return false;
      // Decorative props must sit on the island, not the beach/water fade.
      // Keep the authored adventure lane clear so the winding path reads.
      if (terrain && terrain.maskAt && terrain.maskAt(x, z) < (o.minLandMask == null ? 0.985 : o.minLandMask)) return false;
      if (terrain && terrain.pathAt && terrain.pathAt(x, z) > (o.maxPath == null ? 0.42 : o.maxPath)) return false;
      if (terrain && terrain.surfaceAt) {
        var surface = terrain.surfaceAt(x, z, true);
        if (surface.kind === 'water' || surface.kind === 'beach') return false;
      }
      var spacing = o.minSpacing || 0;
      for (var j = 0; j < positions.length; j++) {
        if (Math.hypot(x - positions[j].x, z - positions[j].z) < spacing) return false;
      }
      return true;
    }
    function collectPositions(count, o) {
      var positions = [], rotations = [], scales = []; o = o || {};
      var tries = 0;
      while (positions.length < count && tries < count * 50) {
        tries++;
        var x = (rng() * 44) - 22, z = (rng() * 90) - 76;
        if (!allowed(x, z, o, positions)) continue;
        positions.push({ x: x, z: z });
        rotations.push(rng() * Math.PI * 2);
        scales.push(0.85 + rng() * 0.4);
      }
      return { positions: positions, rotations: rotations, scales: scales };
    }
    function collectPatch(count, cx, cz, radius, o) {
      var positions = [], rotations = [], scales = []; o = o || {};
      var tries = 0;
      while (positions.length < count && tries < count * 70) {
        tries++;
        var a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * radius;
        var x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        if (!allowed(x, z, o, positions)) continue;
        positions.push({ x: x, z: z });
        rotations.push(rng() * Math.PI * 2);
        scales.push(0.82 + rng() * 0.36);
      }
      return { positions: positions, rotations: rotations, scales: scales };
    }
    return { forbidden: forbidden, forbiddenRects: forbiddenRects, isForbidden: isForbidden, collectPositions: collectPositions, collectPatch: collectPatch };
  };

  W.buildDecor = function (opts) {
    var THREE = opts.THREE, scene = opts.scene, mats = opts.mats, cfg = opts.cfg, terrain = opts.terrain;
    var reducedMotion = !!opts.reducedMotion, waterUniforms = opts.waterUniforms;
    var hAt = function (x, z) { return terrain && terrain.heightAt ? terrain.heightAt(x, z) : 0; };
    var planner = W.createScatterPlanner(cfg, opts.seed, terrain);
    var forbidden = planner.forbidden;
    var collectPositions = planner.collectPositions;
    var collectPatch = planner.collectPatch;

    function makeInstanced(geometry, material, placement, y, yFn) {
      var mesh = new THREE.InstancedMesh(geometry, material, placement.positions.length);
      var dummy = new THREE.Object3D();
      placement.positions.forEach(function (p, i) {
        var yy = yFn ? yFn(p.x, p.z, y) : y;
        dummy.position.set(p.x, yy, p.z); dummy.rotation.y = placement.rotations[i];
        dummy.scale.setScalar((placement.scales && placement.scales[i]) || 1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.count = placement.positions.length; mesh.instanceMatrix.needsUpdate = true; return mesh;
    }
    var mToon = function (c) { return mats ? mats.toon(c, { flat: true }) : new THREE.MeshLambertMaterial({ color: c, flatShading: true }); };
    // Physical zone boundaries are also visible: never ship invisible blockers.
    (cfg.walls || []).forEach(function (wallCfg) {
      var wall = new THREE.Mesh(new THREE.BoxGeometry(wallCfg.w, 1.35, wallCfg.d), mToon(0x87979A));
      wall.position.set(wallCfg.x, hAt(wallCfg.x, wallCfg.z) + 0.675, wallCfg.z);
      wall.castShadow = true; wall.receiveShadow = true; scene.add(wall);
      var cap = new THREE.Mesh(new THREE.BoxGeometry(wallCfg.w + 0.16, 0.14, wallCfg.d + 0.16), mToon(0xB8B6A8));
      cap.position.set(wallCfg.x, hAt(wallCfg.x, wallCfg.z) + 1.39, wallCfg.z);
      cap.castShadow = true; cap.receiveShadow = true; scene.add(cap);
    });
    var decoPlacements = [];
    var trackDeco = function (pl) { (pl.positions || []).forEach(function (p) { decoPlacements.push(p); }); return pl; };

    // Zone-specific tree silhouettes: rounded meadow crowns, layered forest
    // pines and blossom-tinted shrine trees.
    function translated(geo, x, y, z) { geo.translate(x, y, z); return geo; }
    function addRoundTrees(pl, trunkColor, deepColor, lightColor) {
      scene.add(makeInstanced(new THREE.CylinderGeometry(0.15, 0.24, 1.25, 7), mToon(trunkColor), pl, 0, function (x, z) { return hAt(x, z) + 0.62; }));
      scene.add(makeInstanced(translated(new THREE.SphereGeometry(0.92, 9, 7), 0, 2.0, 0), mToon(deepColor), pl, 0, function (x, z) { return hAt(x, z); }));
      scene.add(makeInstanced(translated(new THREE.SphereGeometry(0.62, 8, 6), 0.56, 2.12, 0.12), mToon(lightColor), pl, 0, function (x, z) { return hAt(x, z); }));
      scene.add(makeInstanced(translated(new THREE.SphereGeometry(0.54, 8, 6), -0.54, 2.08, -0.1), mToon(deepColor), pl, 0, function (x, z) { return hAt(x, z); }));
    }
    function addPineTrees(pl) {
      scene.add(makeInstanced(new THREE.CylinderGeometry(0.12, 0.2, 1.45, 7), mToon(0x805438), pl, 0, function (x, z) { return hAt(x, z) + 0.72; }));
      scene.add(makeInstanced(translated(new THREE.ConeGeometry(0.94, 1.65, 8), 0, 1.65, 0), mToon(0x286A49), pl, 0, function (x, z) { return hAt(x, z); }));
      scene.add(makeInstanced(translated(new THREE.ConeGeometry(0.72, 1.35, 8), 0, 2.35, 0), mToon(0x347F52), pl, 0, function (x, z) { return hAt(x, z); }));
      scene.add(makeInstanced(translated(new THREE.ConeGeometry(0.48, 1.0, 8), 0, 2.92, 0), mToon(0x4A965C), pl, 0, function (x, z) { return hAt(x, z); }));
    }
    function addBlossomTrees(pl) {
      addRoundTrees(pl, 0x7D563D, 0x5D875F, 0x8EAE72);
      scene.add(makeInstanced(translated(new THREE.SphereGeometry(0.2, 7, 5), 0.12, 2.55, 0.42), mToon(0xF4AFC8), pl, 0, function (x, z) { return hAt(x, z); }));
    }
    var treeA = trackDeco(collectPositions(35, { zMin: -16, zMax: 8, minSpacing: 3.2 }));
    var treeB = trackDeco(collectPositions(25, { zMin: -46, zMax: -16, minSpacing: 3.6 }));
    var treeC = trackDeco(collectPositions(18, { zMin: -80, zMax: -46, minSpacing: 3.8 }));
    addRoundTrees(treeA, 0xA66B3A, 0x347D42, 0x59A85B);
    addPineTrees(treeB);
    addBlossomTrees(treeC);

    // Blade-like grass replaces the old pebble-like ico tufts. Wind sway is
    // still frozen for reduced-motion users.
    var tuftPlacement = trackDeco(collectPositions(145, { minSpacing: 0.9 }));
    var tuftGeo = translated(new THREE.ConeGeometry(0.14, 0.72, 5), 0, 0.36, 0);
    var tuftMat = mToon(0x6FB35A);
    tuftMat.onBeforeCompile = function (shader) {
      shader.uniforms.uTime = waterUniforms.uTime;
      shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat wy = max(0.0, transformed.y);\nfloat wind = ' + (reducedMotion ? '0.0' : '1.0') + ';\ntransformed.x += sin(uTime * 1.2 + instanceMatrix[3][0] * 0.3) * wy * 0.08 * wind;');
    };
    tuftMat.customProgramCacheKey = function () { return 'la-tuft-wind-v2'; };
    scene.add(makeInstanced(tuftGeo, tuftMat, tuftPlacement, 0, function (x, z) { return hAt(x, z); }));

    // Three flower silhouettes in clustered drifts with per-instance palettes.
    var meadowFlowers = trackDeco(collectPatch(42, -12, 3, 4.2, { zMin: -12, zMax: 8, minSpacing: 0.48 }));
    var meadowFlowers2 = trackDeco(collectPatch(30, 13, -8, 3.4, { zMin: -14, zMax: 0, minSpacing: 0.48 }));
    var forestFlowers = trackDeco(collectPatch(34, -13, -31, 3.5, { zMin: -42, zMax: -20, minSpacing: 0.5 }));
    var shrineFlowers = trackDeco(collectPatch(32, 13, -64, 3.8, { zMin: -76, zMax: -52, minSpacing: 0.5 }));
    function makeFlowerHeads(geometry, placement, colors, yOffset) {
      var mesh = new THREE.InstancedMesh(geometry, mToon(0xFFFFFF), placement.positions.length);
      var dummy = new THREE.Object3D();
      placement.positions.forEach(function (p, i) {
        dummy.position.set(p.x, hAt(p.x, p.z) + yOffset, p.z);
        dummy.rotation.y = placement.rotations[i];
        dummy.scale.setScalar((placement.scales && placement.scales[i]) || 1);
        dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
        if (mesh.setColorAt && THREE.Color) mesh.setColorAt(i, new THREE.Color(colors[i % colors.length]));
      });
      mesh.count = placement.positions.length; mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = false; mesh.receiveShadow = true; scene.add(mesh);
    }
    var allFlowers = { positions: [], rotations: [], scales: [] };
    [meadowFlowers, meadowFlowers2, forestFlowers, shrineFlowers].forEach(function (pl) {
      allFlowers.positions = allFlowers.positions.concat(pl.positions);
      allFlowers.rotations = allFlowers.rotations.concat(pl.rotations);
      allFlowers.scales = allFlowers.scales.concat(pl.scales);
    });
    scene.add(makeInstanced(new THREE.CylinderGeometry(0.025, 0.035, 0.3, 5), mToon(0x4E8A48), allFlowers, 0, function (x, z) { return hAt(x, z) + 0.15; }));
    makeFlowerHeads(new THREE.SphereGeometry(0.15, 8, 6), { positions: meadowFlowers.positions.concat(meadowFlowers2.positions), rotations: meadowFlowers.rotations.concat(meadowFlowers2.rotations), scales: meadowFlowers.scales.concat(meadowFlowers2.scales) }, [0xFFD65A,0xF5A6C8,0xFFFFFF], 0.34);
    makeFlowerHeads(new THREE.DodecahedronGeometry(0.14, 0), forestFlowers, [0xE86D67,0xF6E6C8,0xD59ACB], 0.32);
    makeFlowerHeads(new THREE.ConeGeometry(0.14, 0.2, 5), shrineFlowers, [0x9C82E8,0x7CD7D0,0xF6E6C8], 0.35);

    // Ground cover and zone-specific prop details.
    var rockPl = trackDeco(collectPositions(34, { minSpacing: 1.35 }));
    scene.add(makeInstanced(new THREE.DodecahedronGeometry(0.34, 0), mToon(0x9AA0A6), rockPl, 0, function (x, z) { return hAt(x, z) + 0.16; }));
    var mushPl = trackDeco(collectPositions(22, { zMin: -46, zMax: -16, minSpacing: 1.1 }));
    scene.add(makeInstanced(new THREE.CylinderGeometry(0.045, 0.065, 0.2, 6), mToon(0xE8D5B5), mushPl, 0, function (x, z) { return hAt(x, z) + 0.1; }));
    scene.add(makeInstanced(new THREE.SphereGeometry(0.14, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2), mToon(0xD84335), mushPl, 0, function (x, z) { return hAt(x, z) + 0.2; }));
    scene.add(makeInstanced(new THREE.SphereGeometry(0.045, 5, 4), mToon(0xFFF1D6), mushPl, 0, function (x, z) { return hAt(x, z) + 0.28; }));
    var logPl = trackDeco(collectPositions(12, { zMin: -44, zMax: -18, minSpacing: 2.2 }));
    var logGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.7, 7); logGeo.rotateZ(Math.PI / 2);
    scene.add(makeInstanced(logGeo, mToon(0x80583F), logPl, 0, function (x, z) { return hAt(x, z) + 0.2; }));
    var fernPl = trackDeco(collectPositions(28, { zMin: -45, zMax: -17, minSpacing: 1.4 }));
    scene.add(makeInstanced(translated(new THREE.ConeGeometry(0.12, 0.58, 5), 0, 0.29, 0), mToon(0x397C50), fernPl, 0, function (x, z) { return hAt(x, z); }));

    var lanternPl = trackDeco(collectPositions(8, { zMin: -80, zMax: -46, minSpacing: 2.8 }));
    scene.add(makeInstanced(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 6), mToon(0x8D6E63), lanternPl, 0, function (x, z) { return hAt(x, z) + 0.45; }));
    scene.add(makeInstanced(new THREE.SphereGeometry(0.1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xFFD54F, transparent: true, opacity: 0.8 }), lanternPl, 0, function (x, z) { return hAt(x, z) + 0.75; }));
    var runePl = trackDeco(collectPositions(10, { zMin: -80, zMax: -46, minSpacing: 3.0 }));
    scene.add(makeInstanced(new THREE.BoxGeometry(0.25, 1.2, 0.25), mToon(0x607D8B), runePl, 0, function (x, z) { return hAt(x, z) + 0.6; }));
    var runeGeo = new THREE.TorusGeometry(0.2, 0.035, 6, 12); runeGeo.rotateX(Math.PI / 2); runeGeo.translate(0, 1.1, 0);
    scene.add(makeInstanced(runeGeo, mToon(0x9B82E8), runePl, 0, function (x, z) { return hAt(x, z); }));

    // Stepping stones frame the central adventure path without narrowing it.
    var pathStones = { positions: [], rotations: [], scales: [] };
    for (var si = 0; si < 24; si++) {
      var sz = 7 - si * 3.55;
      [-1, 1].forEach(function (side) {
        var sx = side * 5.85, scale = 0.8 + (si % 4) * 0.08;
        if (planner.isForbidden(sx, sz, 0.32 * scale)) return;
        pathStones.positions.push({ x: sx, z: sz });
        pathStones.rotations.push((si % 3) * 0.18 + (side < 0 ? 0.1 : 0));
        pathStones.scales.push(scale);
      });
    }
    trackDeco(pathStones);
    scene.add(makeInstanced(new THREE.DodecahedronGeometry(0.32, 0), mToon(0xB9B4A6), pathStones, 0, function (x, z) { return hAt(x, z) + 0.06; }));

    // Authored silhouettes: blossom tree, hollow elderwood and shrine gate.
    var animatedLandmarks=[];
    function addLandmarkA(){
      var x=-7,z=-2,y=hAt(x,z),g=new THREE.Group(),bark=mToon(0x875333),leaf=mToon(0x43864A),petal=mToon(0xF4AFCB);
      var trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.42,2.45,9),bark);trunk.position.y=1.22;g.add(trunk);
      for(var i=0;i<3;i++){var root=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.2,1,6),bark),a=i*Math.PI*2/3;root.position.set(Math.cos(a)*0.38,0.32,Math.sin(a)*0.38);root.rotation.z=Math.cos(a)*0.62;root.rotation.x=Math.sin(a)*0.62;g.add(root);}
      var crown=new THREE.Mesh(new THREE.SphereGeometry(1.42,10,8),leaf);crown.position.y=2.78;g.add(crown);
      [[-0.72,3.05,0.38],[0.68,3.18,0.32],[0.08,3.62,-0.42],[-0.5,2.7,-0.58],[0.72,2.75,-0.48]].forEach(function(p,i){var m=new THREE.Mesh(new THREE.SphereGeometry(i===2?0.68:0.58,8,6),mToon(i%2?0x5B9A55:0x367A45));m.position.set(p[0],p[1],p[2]);g.add(m);});
      [[-0.88,3.4,0.2],[0.88,3.52,0.08],[-0.15,4,-0.32],[0.48,3.05,-0.72],[-0.62,2.95,-0.62],[0.05,3.4,0.8]].forEach(function(p,i){var m=new THREE.Mesh(new THREE.SphereGeometry(0.27+(i%2)*0.05,7,5),petal);m.position.set(p[0],p[1],p[2]);g.add(m);});
      var ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,0.07,5,18),mToon(0xC5B58B));ring.rotation.x=Math.PI/2;ring.position.y=0.08;g.add(ring);g.position.set(x,y,z);scene.add(g);
    }
    function addLandmarkB(){
      var x=7,z=-30,y=hAt(x,z),g=new THREE.Group(),bark=mToon(0x75513B),moss=mToon(0x547E4A);
      var base=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.28,2.5,8),bark);base.rotation.z=Math.PI/2;base.position.set(0,0.24,0);g.add(base);
      var arch=new THREE.Mesh(new THREE.TorusGeometry(1.12,0.25,7,20,Math.PI),bark);arch.position.set(0,1.2,0);g.add(arch);
      var inner=new THREE.Mesh(new THREE.TorusGeometry(0.72,0.075,6,16,Math.PI),moss);inner.position.set(0,1.2,-0.04);g.add(inner);
      [[-0.7,1.15,0.12],[0.55,1.5,-0.1],[0,2.1,0.1]].forEach(function(p,i){var m=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.04,0.72+i*0.16,5),moss);m.position.set(p[0],p[1],p[2]);m.rotation.z=(i-1)*0.18;g.add(m);});
      [[-1.05,0.34,0.18],[0.92,0.3,-0.12]].forEach(function(p,i){var m=new THREE.Mesh(new THREE.SphereGeometry(0.3,7,5),mToon(i?0x8BA85A:0x9AB96B));m.position.set(p[0],p[1],p[2]);g.add(m);});
      g.position.set(x,y,z);scene.add(g);
    }
    function addLandmarkC(){
      var x=-10,z=-68,y=hAt(x,z),g=new THREE.Group(),stone=mToon(0x77858A),pale=mToon(0xA9B1AC);
      var baseL=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.28,1),pale);baseL.position.set(-1.22,0.14,0);g.add(baseL);
      var baseR=baseL.clone();baseR.position.x=1.22;g.add(baseR);
      var p1=new THREE.Mesh(new THREE.CylinderGeometry(0.23,0.36,2.35,7),stone);p1.position.set(-1.22,1.3,0);g.add(p1);
      var p2=new THREE.Mesh(new THREE.CylinderGeometry(0.23,0.36,2.35,7),stone);p2.position.set(1.22,1.3,0);g.add(p2);
      var lintel=new THREE.Mesh(new THREE.BoxGeometry(3.15,0.42,0.92),pale);lintel.position.y=2.55;g.add(lintel);
      var crown=new THREE.Mesh(new THREE.BoxGeometry(3.55,0.18,1.12),stone);crown.position.y=2.84;g.add(crown);
      var rune=new THREE.Mesh(new THREE.TorusGeometry(0.48,0.065,7,22),mToon(0x9C82E8));rune.position.set(0,2.02,0.5);g.add(rune);
      var crystal=new THREE.Mesh(new THREE.DodecahedronGeometry(0.34,0),new THREE.MeshBasicMaterial({color:0xB9A4FF,transparent:true,opacity:0.82,depthWrite:false}));crystal.position.set(0,2.02,0.5);g.add(crystal);
      animatedLandmarks.push({rune:rune,crystal:crystal});g.position.set(x,y,z);scene.add(g);
    }
    addLandmarkA();addLandmarkB();addLandmarkC();

    return { forbidden:forbidden,forbiddenRects:planner.forbiddenRects,isForbidden:planner.isForbidden,placements:decoPlacements,
      update:function(time){var t=Number(time)||0;animatedLandmarks.forEach(function(item){if(reducedMotion){item.rune.rotation.y=0;item.crystal.rotation.y=0;item.crystal.scale.setScalar(1);}else{item.rune.rotation.y=t*0.18;item.crystal.rotation.y=-t*0.32;item.crystal.scale.setScalar(1+Math.sin(t*1.7)*0.055);}});}
    };
  };
})(window);
