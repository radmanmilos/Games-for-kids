/* little_adventure-models.js — code-built low-poly models (TD §7). Classic script. */
(function () {
  'use strict';

  window.little_adventureModels = {
    create: function (THREE) {
      const mk = (window.little_adventureMaterials && window.little_adventureMaterials.create)
        ? window.little_adventureMaterials.create(THREE)
        : null;
      function mat(color, opts) {
        if (mk && mk.toon) return mk.toon(color, opts);
        return new THREE.MeshLambertMaterial(Object.assign({ color: color, flatShading: true }, opts || {}));
      }
      const P = {
        cream: 0xFFF8ED, gold: 0xFFD23F, purple: 0x4A3F6B, hatGreen: 0x4CAF50,
        peach: 0xF6C9A0, wood: 0xA66B3A, grumpy: 0xC06C84, happy: 0xFFD86B,
        stone: 0x9AA0A6, grassA: 0x9BD37A, grassB: 0x6FB35A, shrine: 0xD9D2C0,
        water: 0x6EC6E8, gemRed: 0xE5484D, gemGreen: 0x3FBF6F, gemBlue: 0x3E8EF7,
        white: 0xFFFFFF, black: 0x222222, brown: 0x8B5A2B, tan: 0xD2B48C,
        red: 0xD32F2F, orange: 0xFF8C00, grey: 0x808080, darkGreen: 0x2E7D32, wallCream: 0xF2D4A7, roofRed: 0xC96B59, roofBlue: 0x5E83A6, windowBlue: 0x8AD5E5, caveDark: 0x30394D, crystal: 0x75D7E8, castleStone: 0x9296A8, banner: 0x7956A5
      };

      function group() { return new THREE.Group(); }
      function mesh(geo, m) { return new THREE.Mesh(geo, m); }

      function makeHero() {
        const g = group();
        const body = mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.7, 8), mat( P.peach));
        body.position.y = 0.35; g.add(body);
        const head = mesh(new THREE.SphereGeometry(0.35, 10, 8), mat( P.peach));
        head.position.y = 0.95; g.add(head);
        const hat = mesh(new THREE.ConeGeometry(0.38, 0.7, 8), mat( P.hatGreen));
        hat.position.set(0, 1.45, -0.05); hat.rotation.x = -0.25; g.add(hat);
        const armR = group(); armR.name = 'armR';
        const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.45, 6);
        const la = mesh(armGeo, mat( P.peach)); la.position.y = -0.22; armR.add(la);
        armR.position.set(0.42, 0.75, 0); g.add(armR);
        const armL = mesh(armGeo, mat( P.peach)); armL.position.set(-0.42, 0.53, 0); g.add(armL);
        const footGeo = new THREE.BoxGeometry(0.18, 0.12, 0.28);
        const f1 = mesh(footGeo, mat( P.brown)); f1.position.set(0.12, 0.06, 0.05); g.add(f1);
        const f2 = mesh(footGeo, mat( P.brown)); f2.position.set(-0.12, 0.06, 0.05); g.add(f2);
        const eyeGeo = new THREE.SphereGeometry(0.06, 6, 4);
        const e1 = mesh(eyeGeo, mat( P.black)); e1.position.set(0.12, 1.0, 0.3); g.add(e1);
        const e2 = mesh(eyeGeo, mat( P.black)); e2.position.set(-0.12, 1.0, 0.3); g.add(e2);
        const sword = makeSword(); sword.name = 'sword'; armR.add(sword); sword.position.set(0, -0.45, 0);
        const shield = makeShield(); shield.name = 'shield'; g.add(shield); shield.position.set(-0.45, 0.6, 0.15);
        return g;
      }

      function makeSword() {
        const g = group();
        const blade = mesh(new THREE.BoxGeometry(0.08, 0.9, 0.04), mat( P.wood));
        blade.position.y = 0.45; g.add(blade);
        const guard = mesh(new THREE.BoxGeometry(0.28, 0.06, 0.1), mat( P.gold));
        guard.position.y = 0; g.add(guard);
        return g;
      }

      function makeShield() {
        const g = group();
        const disc = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 12), mat( P.purple));
        disc.rotation.x = Math.PI / 2; g.add(disc);
        const boss = mesh(new THREE.SphereGeometry(0.08, 8, 6), mat( P.gold));
        boss.position.z = 0.06; g.add(boss);
        return g;
      }

      function makeGrumpy(role) {
        const g = group();
        const body = mesh(new THREE.SphereGeometry(0.6, 12, 8), mat( P.grumpy));
        body.scale.set(1, 0.8, 1); g.add(body);
        const eyeGeo = new THREE.SphereGeometry(0.1, 6, 4);
        const e1 = mesh(eyeGeo, mat( P.black)); e1.position.set(0.18, 0.1, 0.5); g.add(e1);
        const e2 = mesh(eyeGeo, mat( P.black)); e2.position.set(-0.18, 0.1, 0.5); g.add(e2);
        const browGeo = new THREE.BoxGeometry(0.22, 0.05, 0.05);
        const b1 = mesh(browGeo, mat( P.black)); b1.position.set(0.18, 0.28, 0.45); b1.rotation.z = 0.35; b1.name = 'eyebrows'; g.add(b1);
        const b2 = mesh(browGeo, mat( P.black)); b2.position.set(-0.18, 0.28, 0.45); b2.rotation.z = -0.35; g.add(b2);
        const smile = mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 10, Math.PI), mat( P.happy));
        smile.position.set(0, -0.1, 0.5); smile.rotation.x = Math.PI / 2; smile.name = 'smile'; smile.visible = false; g.add(smile);
        if (role === 'boss') {
          g.scale.set(1.8, 1.8, 1.8);
          const crown = group(); crown.name = 'crown';
          for (let i = 0; i < 3; i++) {
            const c = mesh(new THREE.ConeGeometry(0.12, 0.3, 6), mat( P.gold));
            c.position.set((i - 1) * 0.22, 0.85, 0); crown.add(c);
          }
          g.add(crown);
        }
        if (role === 'guard') {
          const leaf = mesh(new THREE.ConeGeometry(0.2, 0.35, 6), mat( P.darkGreen));
          leaf.position.set(0, 0.75, 0); g.add(leaf);
        }
        if (role === 'normal') {
          // small tuft
          const tuft = mesh(new THREE.ConeGeometry(0.12, 0.2, 6), mat( P.grumpy));
          tuft.position.set(0, 0.7, 0); g.add(tuft);
        }
        return g;
      }

      function makeOwl() {
        const g = group();
        const body = mesh(new THREE.SphereGeometry(0.5, 10, 8), mat( P.brown));
        body.scale.set(1, 1.1, 1); g.add(body);
        const eyeGeo = new THREE.SphereGeometry(0.18, 8, 6);
        const e1 = mesh(eyeGeo, mat( P.cream)); e1.position.set(0.18, 0.2, 0.4); g.add(e1);
        const e2 = mesh(eyeGeo, mat( P.cream)); e2.position.set(-0.18, 0.2, 0.4); g.add(e2);
        const p1 = mesh(new THREE.SphereGeometry(0.08, 6, 4), mat( P.black)); p1.position.set(0.18, 0.2, 0.55); g.add(p1);
        const p2 = mesh(new THREE.SphereGeometry(0.08, 6, 4), mat( P.black)); p2.position.set(-0.18, 0.2, 0.55); g.add(p2);
        const beak = mesh(new THREE.ConeGeometry(0.08, 0.2, 6), mat( P.orange));
        beak.position.set(0, 0, 0.6); beak.rotation.x = Math.PI / 2; g.add(beak);
        const wingGeo = new THREE.BoxGeometry(0.1, 0.4, 0.25);
        const w1 = mesh(wingGeo, mat( P.brown)); w1.position.set(0.45, 0, 0); g.add(w1);
        const w2 = mesh(wingGeo, mat( P.brown)); w2.position.set(-0.45, 0, 0); g.add(w2);
        const stump = mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.4, 8), mat( P.wood));
        stump.position.y = -0.65; g.add(stump);
        return g;
      }

      function makeKey() {
        const g = group();
        const ring = mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 12), mat( P.gold));
        ring.position.y = 0.25; g.add(ring);
        const shaft = mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), mat( P.gold));
        shaft.position.y = -0.1; g.add(shaft);
        const tooth = mesh(new THREE.BoxGeometry(0.18, 0.06, 0.08), mat( P.gold));
        tooth.position.set(0.1, -0.32, 0); g.add(tooth);
        const halo = mesh(new THREE.TorusGeometry(0.45, 0.03, 8, 24), mat(P.gold, { transparent: true, opacity: 0.25, emissive: P.gold, emissiveIntensity: 0.2 }));
        halo.name = 'halo'; halo.rotation.x = Math.PI / 2; halo.position.y = 0.05; g.add(halo);
        return g;
      }

      function makeGem(color) {
        const hex = color === 'red' ? P.gemRed : color === 'green' ? P.gemGreen : P.gemBlue;
        const g = group();
        const gem = mesh(new THREE.OctahedronGeometry(0.3), mat( hex, { emissive: hex, emissiveIntensity: 0.25 }));
        g.add(gem);
        const halo = mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 24), mat(hex, { transparent: true, opacity: 0.22, emissive: hex, emissiveIntensity: 0.25 }));
        halo.name = 'halo'; halo.rotation.x = Math.PI / 2; g.add(halo);
        return g;
      }

      function makeChest() {
        const g = group();
        const halo = mesh(new THREE.TorusGeometry(0.72, 0.045, 6, 28),
          mat(P.gold, { transparent: true, opacity: 0.28, emissive: P.gold, emissiveIntensity: 0.2, depthWrite: false }));
        halo.name = 'readabilityHalo'; halo.rotation.x = Math.PI / 2; halo.position.y = 0.035; g.add(halo);
        const base = mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), mat( P.wood));
        base.position.y = 0.25; g.add(base);
        const lid = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 8, 1, true, 0, Math.PI), mat( P.wood));
        lid.name = 'lid'; lid.rotation.z = Math.PI / 2; lid.position.set(0, 0.5, 0); g.add(lid);
        return g;
      }

      function makeGate(width) {
        const g = group();
        g.scale.x = (width || 6) / 6;
        const postGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.2, 6);
        const p1 = mesh(postGeo, mat( P.wood)); p1.position.set(-2.5, 0.6, 0); g.add(p1);
        const p2 = mesh(postGeo, mat( P.wood)); p2.position.set(2.5, 0.6, 0); g.add(p2);
        const topBar = mesh(new THREE.BoxGeometry(5.4, 0.16, 0.18), mat(P.wood));
        topBar.position.set(0, 1.24, 0); g.add(topBar);
        const arch = mesh(new THREE.TorusGeometry(0.45, 0.07, 6, 10, Math.PI), mat(P.gold || 0xD4A017));
        arch.position.set(0, 1.32, 0); g.add(arch);
        const keyHalo = mesh(new THREE.TorusGeometry(0.66, 0.04, 6, 28),
          mat(P.gold, { transparent: true, opacity: 0, emissive: P.gold, emissiveIntensity: 0.35, depthWrite: false }));
        keyHalo.name = 'keyHalo'; keyHalo.position.set(0, 1.32, 0.08); g.add(keyHalo);
        const leafL = new THREE.Group(); leafL.name = 'gateLeafL'; leafL.position.set(-2.4, 0, 0); g.add(leafL);
        const leafR = new THREE.Group(); leafR.name = 'gateLeafR'; leafR.position.set(2.4, 0, 0); g.add(leafR);
        const leafGeo = new THREE.BoxGeometry(2.3, 1.0, 0.12);
        const l1 = mesh(leafGeo, mat(P.wood)); l1.position.set(1.15, 0.6, 0); leafL.add(l1);
        const l2 = mesh(leafGeo, mat(P.wood)); l2.position.set(-1.15, 0.6, 0); leafR.add(l2);
        return g;
      }

      function makePedestal(color) {
        const hex = color === 'red' ? P.gemRed : color === 'green' ? P.gemGreen : P.gemBlue;
        const g = group();
        const base = mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.3, 8), mat( P.stone));
        base.position.y = 0.15; g.add(base);
        const ring = mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 12), mat(hex));
        ring.name = 'pedestalRing'; ring.position.y = 0.35; ring.rotation.x = Math.PI / 2; g.add(ring);
        const halo = mesh(new THREE.TorusGeometry(0.72, 0.045, 6, 28),
          mat(hex, { transparent: true, opacity: 0.18, emissive: hex, emissiveIntensity: 0.22, depthWrite: false }));
        halo.name = 'readabilityHalo'; halo.rotation.x = Math.PI / 2; halo.position.y = 0.035; g.add(halo);
        const beam = mesh(new THREE.CylinderGeometry(0.08, 0.18, 2.2, 8, 1, true), mat(hex, { transparent: true, opacity: 0, emissive: hex, emissiveIntensity: 0.4 }));
        beam.name = 'beam'; beam.position.y = 1.45; g.add(beam);
        return g;
      }

      function makeStatue() {
        const g = group();
        const col = mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.2, 8), mat( P.stone));
        col.position.y = 0.6; g.add(col);
        const mouth = mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 10), mat( P.grey, { emissive: 0x331100, emissiveIntensity: 0.2 }));
        mouth.name = 'statueMouth'; mouth.position.set(0, 0.9, 0.26); mouth.rotation.x = Math.PI / 2; g.add(mouth);
        return g;
      }

      function makeAcorn() {
        const g = group();
        const nut = mesh(new THREE.SphereGeometry(0.25, 8, 6), mat( P.brown));
        g.add(nut);
        const cap = mesh(new THREE.SphereGeometry(0.18, 8, 6), mat( P.tan));
        cap.position.y = 0.15; cap.scale.y = 0.6; g.add(cap);
        return g;
      }

      function makeLighthouse() {
        const g = group();
        const c1 = mesh(new THREE.CylinderGeometry(0.4, 0.6, 1.2, 8), mat( P.red));
        c1.position.y = 0.6; g.add(c1);
        const c2 = mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.2, 8), mat( P.white));
        c2.position.y = 1.8; g.add(c2);
        const c3 = mesh(new THREE.CylinderGeometry(0.3, 0.35, 1.2, 8), mat( P.red));
        c3.position.y = 3.0; g.add(c3);
        const light = mesh(new THREE.SphereGeometry(0.35, 8, 6), mat( P.gold, { emissive: P.gold, emissiveIntensity: 0.4 }));
        light.name = 'lhLight'; light.position.y = 4.0; g.add(light);
        const beam = mesh(new THREE.ConeGeometry(1.8, 8, 12, 1, true), mat( P.gold, { transparent: true, opacity: 0, emissive: P.gold, emissiveIntensity: 0.3 }));
        beam.name = 'lhBeam'; beam.position.set(0, 4.0, 4.0); beam.rotation.x = Math.PI / 2; g.add(beam);
        return g;
      }


      function makeCoin() {
        const g = group();
        const rim = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 12), mat(P.gold));
        rim.rotation.x = Math.PI / 2; g.add(rim);
        const face = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.105, 12), mat(0xFFE58A));
        face.rotation.x = Math.PI / 2; face.position.z = 0.012; g.add(face);
        const mark = mesh(new THREE.SphereGeometry(0.12, 6, 4), mat(P.gold));
        mark.position.z = 0.08; g.add(mark);
        return g;
      }

      function makeHouse(style) {
        const g = group();
        const wall = style === 'tinker' ? 0xC5E1D1 : P.wallCream;
        const roof = style === 'tinker' ? P.roofBlue : P.roofRed;
        const base = mesh(new THREE.BoxGeometry(5.2, 0.35, 4.5), mat(P.stone));
        base.position.y = 0.18; g.add(base);
        const wallMat = mat(wall), roofMat = mat(roof);
        const left = mesh(new THREE.BoxGeometry(0.28, 2.3, 4.1), wallMat); left.position.set(-2.25, 1.35, 0); g.add(left);
        const right = mesh(new THREE.BoxGeometry(0.28, 2.3, 4.1), wallMat); right.position.set(2.25, 1.35, 0); g.add(right);
        const back = mesh(new THREE.BoxGeometry(4.5, 2.3, 0.28), wallMat); back.position.set(0, 1.35, -1.9); g.add(back);
        const frontL = mesh(new THREE.BoxGeometry(1.35, 2.3, 0.28), wallMat); frontL.position.set(-1.55, 1.35, 1.9); g.add(frontL);
        const frontR = mesh(new THREE.BoxGeometry(1.35, 2.3, 0.28), wallMat); frontR.position.set(1.55, 1.35, 1.9); g.add(frontR);
        const lintel = mesh(new THREE.BoxGeometry(1.55, 0.35, 0.3), wallMat); lintel.position.set(0, 2.33, 1.9); g.add(lintel);
        const roofL = mesh(new THREE.BoxGeometry(2.7, 0.25, 4.9), roofMat); roofL.position.set(-1.15, 2.65, 0); roofL.rotation.z = -0.42; g.add(roofL);
        const roofR = mesh(new THREE.BoxGeometry(2.7, 0.25, 4.9), roofMat); roofR.position.set(1.15, 2.65, 0); roofR.rotation.z = 0.42; g.add(roofR);
        const door = mesh(new THREE.BoxGeometry(1.0, 1.85, 0.12), mat(P.wood)); door.position.set(0, 1.05, 2.02); g.add(door);
        const knob = mesh(new THREE.SphereGeometry(0.07, 6, 4), mat(P.gold)); knob.position.set(0.32, 1.05, 2.11); g.add(knob);
        [-1.45, 1.45].forEach((x) => {
          const frame = mesh(new THREE.BoxGeometry(0.82, 0.82, 0.12), mat(P.wood)); frame.position.set(x, 1.65, 2.05); g.add(frame);
          const pane = mesh(new THREE.BoxGeometry(0.62, 0.62, 0.08), mat(P.windowBlue, { emissive: P.windowBlue, emissiveIntensity: 0.08 })); pane.position.set(x, 1.65, 2.13); g.add(pane);
        });
        const chimney = mesh(new THREE.BoxGeometry(0.55, 1.25, 0.55), mat(P.stone)); chimney.position.set(1.55, 3.0, -1.1); g.add(chimney);
        return g;
      }

      function makeCaveEntrance() {
        const g = group();
        const dark = mesh(new THREE.SphereGeometry(1.6, 10, 8), mat(P.caveDark));
        dark.scale.set(1.35, 1.35, 0.28); dark.position.set(0, 1.45, 0); g.add(dark);
        [[-1.8,0.7,0],[1.8,0.7,0],[-1.25,2.3,0],[0,2.8,0],[1.25,2.3,0]].forEach((p,i) => {
          const rock = mesh(new THREE.DodecahedronGeometry(0.85 + (i%2)*0.18, 0), mat(i%2 ? P.stone : 0x687386));
          rock.position.set(p[0],p[1],p[2]); rock.scale.set(1.1,1.15,0.75); g.add(rock);
        });
        const crystal = mesh(new THREE.OctahedronGeometry(0.45,0), mat(P.crystal,{emissive:P.crystal,emissiveIntensity:0.28}));
        crystal.position.set(-2.1,0.8,0.45); g.add(crystal);
        const crystal2 = crystal.clone(); crystal2.position.set(2.05,0.55,0.4); crystal2.scale.setScalar(0.72); g.add(crystal2);
        return g;
      }

      function makeCastle() {
        const g = group();
        const stone = mat(P.castleStone), roof = mat(P.purple), gold = mat(P.gold);
        const wall = mesh(new THREE.BoxGeometry(9,3.5,0.8), stone); wall.position.set(0,1.75,-1.7); g.add(wall);
        [-3.5,3.5].forEach((x) => {
          const tower = mesh(new THREE.CylinderGeometry(1.15,1.35,5.8,8), stone); tower.position.set(x,2.9,-1.2); g.add(tower);
          const cap = mesh(new THREE.ConeGeometry(1.35,1.8,8), roof); cap.position.set(x,6.6,-1.2); g.add(cap);
          const flag = mesh(new THREE.BoxGeometry(0.08,1.25,0.75), gold); flag.position.set(x,7.6,-1.2); g.add(flag);
        });
        const gate = mesh(new THREE.BoxGeometry(2.2,2.6,0.45), mat(P.wood)); gate.position.set(0,1.3,-1.2); g.add(gate);
        for(let i=0;i<7;i++){const merlon=mesh(new THREE.BoxGeometry(0.8,0.65,0.9),stone);merlon.position.set(-3+i,3.8,-1.7);g.add(merlon);}
        return g;
      }

      function makeInterior(kind, dualExit, roomWidthArg, roomDepthArg) {
        const g = group();
        const isCave = kind === 'cave', isCastle = kind === 'castle';
        const floorMat = mat(isCave ? 0x646C78 : (isCastle ? 0xA9A7B8 : 0xC9A77B));
        const wallMat = mat(isCave ? 0x515B6B : (isCastle ? 0xB6B8C8 : 0xEBD6B5));
        const roomWidth = roomWidthArg || (isCastle ? 12 : 10);
        const roomDepth = roomDepthArg || (isCastle ? 10 : 8);
        const floor = mesh(new THREE.BoxGeometry(roomWidth,0.3,roomDepth),floorMat); floor.position.y=0.15;g.add(floor);
        const backZ = -roomDepth / 2;
        if (dualExit) {
          const backSide = (roomWidth - 2.8) / 2;
          const backL = mesh(new THREE.BoxGeometry(backSide,3.4,0.35),wallMat); backL.position.set(-(backSide/2+1.4),1.85,backZ); g.add(backL);
          const backR = backL.clone(); backR.position.x = -backL.position.x; g.add(backR);
          const backLintel = mesh(new THREE.BoxGeometry(2.8,0.45,0.35),wallMat); backLintel.position.set(0,3.32,backZ); g.add(backLintel);
        } else {
          const back=mesh(new THREE.BoxGeometry(roomWidth,3.4,0.35),wallMat);back.position.set(0,1.85,backZ);g.add(back);
        }
        [-1,1].forEach(side=>{const w=mesh(new THREE.BoxGeometry(0.35,3.4,roomDepth),wallMat);w.position.set(side*(roomWidth/2),1.85,0);g.add(w);});
        const frontSide=(roomWidth-2.8)/2;
        const frontL=mesh(new THREE.BoxGeometry(frontSide,3.4,0.35),wallMat);frontL.position.set(-(frontSide/2+1.4),1.85,roomDepth/2);g.add(frontL);
        const frontR=frontL.clone();frontR.position.x=-frontL.position.x;g.add(frontR);
        if(isCave){
          for(let i=0;i<5;i++){const stal=mesh(new THREE.ConeGeometry(0.5+(i%2)*0.2,1.8+(i%3)*0.4,6),mat(0x7D8795));stal.position.set(-4+i*2,0.9,-1.5+(i%2));g.add(stal);}
          for(let i=0;i<3;i++){const cry=mesh(new THREE.OctahedronGeometry(0.48,0),mat(P.crystal,{emissive:P.crystal,emissiveIntensity:0.32}));cry.position.set(-3+i*3,1.1,1);g.add(cry);}
        }else if(isCastle){
          for(let i=0;i<4;i++){const col=mesh(new THREE.CylinderGeometry(0.32,0.42,3.2,8),mat(P.castleStone));col.position.set(-4+i*2.65,1.75,-1);g.add(col);}
          const throne=mesh(new THREE.BoxGeometry(1.6,2.1,1.0),mat(P.purple));throne.position.set(0,1.2,-3.3);g.add(throne);
          const seat=mesh(new THREE.BoxGeometry(1.9,0.25,1.1),mat(P.gold));seat.position.set(0,1.05,-2.9);g.add(seat);
        }else{
          const table=mesh(new THREE.BoxGeometry(2.1,0.22,1.3),mat(P.wood));table.position.set(0,1.0,-0.6);g.add(table);
          for(const x of [-0.8,0.8])for(const z of [-1, -0.2]){const leg=mesh(new THREE.BoxGeometry(0.16,0.9,0.16),mat(P.wood));leg.position.set(x,0.5,z);g.add(leg);}
          const bed=mesh(new THREE.BoxGeometry(2.6,0.55,1.5),mat(0xA9B9D5));bed.position.set(-2.8,0.55,-2.3);g.add(bed);
          const shelf=mesh(new THREE.BoxGeometry(2.4,1.7,0.35),mat(P.wood));shelf.position.set(3.4,1.0,-3.2);g.add(shelf);
        }
        return g;
      }

      function makeExpansionEnemy(role) {
        const g = group();
        const colors = { mossling:0x78B96A, bat:0x7C668E, stone_guardian:0x7E8794, scout:0xD68A5E, armored_guard:0x687A9B, wisp:0x8EDCE8 };
        const color = colors[role] || P.grumpy;
        const body = mesh(role === 'stone_guardian' ? new THREE.DodecahedronGeometry(0.75,0) : new THREE.SphereGeometry(0.65,10,8),mat(color));
        body.position.y = role === 'wisp' ? 1.15 : 0.65; g.add(body);
        const eyeMat = mat(0x222222);
        [-0.18,0.18].forEach(x=>{const eye=mesh(new THREE.SphereGeometry(0.08,6,4),eyeMat);eye.position.set(x,role==='wisp'?1.22:0.78,0.55);g.add(eye);});
        if(role==='bat'){
          [-1,1].forEach(side=>{const wing=mesh(new THREE.ConeGeometry(0.6,1.5,5),mat(color));wing.position.set(side*0.8,0.9,0);wing.rotation.z=side*1.15;g.add(wing);});
        }else if(role==='mossling'){
          const leaf=mesh(new THREE.ConeGeometry(0.35,0.7,5),mat(P.darkGreen));leaf.position.set(0,1.25,0);g.add(leaf);
        }else if(role==='armored_guard'){
          const helm=mesh(new THREE.ConeGeometry(0.5,0.55,6),mat(P.gold));helm.position.y=1.25;g.add(helm);
          const shield=mesh(new THREE.BoxGeometry(0.5,0.7,0.16),mat(P.purple));shield.position.set(0.65,0.7,0.2);g.add(shield);
        }else if(role==='wisp'){
          const halo=mesh(new THREE.TorusGeometry(0.8,0.06,6,12),mat(P.crystal,{emissive:P.crystal,emissiveIntensity:0.35}));halo.position.y=1.15;g.add(halo);
        }
        return g;
      }

      function makeBridgeSegment(i) {
        const colors = [P.gemRed, P.gemGreen, P.gemBlue, P.gold, P.purple];
        const g = group();
        const seg = mesh(new THREE.BoxGeometry(0.8, 0.1, 0.4), mat( colors[i % colors.length]));
        g.add(seg);
        return g;
      }

      function makeTree() {
        const g = group();
        const trunk = mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.9, 6), mat( P.wood));
        trunk.position.y = 0.45; g.add(trunk);
        const crown = mesh(new THREE.ConeGeometry(0.7, 1.4, 8), mat( P.darkGreen));
        crown.position.y = 1.6; g.add(crown);
        return g;
      }

      function makeBush() {
        const g = group();
        const b = mesh(new THREE.IcosahedronGeometry(0.5, 0), mat( P.grassB));
        b.position.y = 0.35; g.add(b);
        return g;
      }

      function makeRock() {
        const g = group();
        const r = mesh(new THREE.DodecahedronGeometry(0.4, 0), mat( P.stone));
        r.position.y = 0.2; g.add(r);
        return g;
      }

      function makeFlower() {
        const g = group();
        const stem = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 4), mat( P.darkGreen));
        stem.position.y = 0.125; g.add(stem);
        const head = mesh(new THREE.SphereGeometry(0.1, 6, 4), mat( P.gold));
        head.position.y = 0.3; g.add(head);
        return g;
      }

      // Q-19: a shared radial alpha texture keeps low-tier contact shadows
      // soft without adding a canvas dependency or one texture per actor.
      const shadowSize = 64;
      const shadowPixels = new Uint8Array(shadowSize * shadowSize * 4);
      for (let y = 0; y < shadowSize; y++) {
        for (let x = 0; x < shadowSize; x++) {
          const dx = (x / (shadowSize - 1)) * 2 - 1;
          const dy = (y / (shadowSize - 1)) * 2 - 1;
          const radius = Math.sqrt(dx * dx + dy * dy);
          const falloff = Math.max(0, 1 - radius);
          const alpha = Math.round(220 * falloff * falloff * (3 - 2 * falloff));
          const at = (y * shadowSize + x) * 4;
          shadowPixels[at] = 255;
          shadowPixels[at + 1] = 255;
          shadowPixels[at + 2] = 255;
          shadowPixels[at + 3] = alpha;
        }
      }
      const shadowTexture = new THREE.DataTexture(
        shadowPixels, shadowSize, shadowSize, THREE.RGBAFormat, THREE.UnsignedByteType
      );
      shadowTexture.magFilter = THREE.LinearFilter;
      shadowTexture.minFilter = THREE.LinearFilter;
      shadowTexture.generateMipmaps = false;
      shadowTexture.needsUpdate = true;
      const blobShadowMat = new THREE.MeshBasicMaterial({
        color: 0x52627C, map: shadowTexture, transparent: true,
        opacity: 0.56, depthWrite: false, side: THREE.DoubleSide
      });
      function makeBlobShadow() {
        const g = group();
        const s = mesh(new THREE.CircleGeometry(0.65, 24), blobShadowMat);
        s.rotation.x = -Math.PI / 2;
        s.position.y = 0.015;
        g.add(s);
        return g;
      }

      return {
        makeHero, makeSword, makeShield, makeOwl, makeGrumpy, makeKey, makeGem,
        makeChest, makeGate, makePedestal, makeStatue, makeAcorn, makeLighthouse,
        makeBridgeSegment, makeTree, makeBush, makeRock, makeFlower, makeBlobShadow,
        makeCoin, makeHouse, makeCaveEntrance, makeCastle, makeInterior, makeExpansionEnemy,
        palette: P
      };
    }
  };
})();