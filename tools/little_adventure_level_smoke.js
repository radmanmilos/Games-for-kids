/* Little Adventure Level 1 regression smoke (LV-00).
   Node-only: exercises real config/logic through normal step input. Debug
   teleport is used only to set deterministic starting positions. */
const fs=require('fs'),path=require('path'),ROOT=path.resolve(__dirname,'..');
function load(file){const w={};new Function('window',fs.readFileSync(path.join(ROOT,'game',file),'utf8'))(w);return w;}
const cfg=load('games/little_adventure-config.js').little_adventure_CONFIG;
const logic=load('games/little_adventure-logic.js').little_adventureLogic;
let pass=0,fail=0;
function check(n,ok,d){if(ok){pass++;console.log('PASS '+n+(d?' ['+d+']':''));}else{fail++;console.log('FAIL '+n+(d?' ['+d+']':''));}}
function walkTo(g,x,z,limit){let t=0;while(t<(limit||30000)){const s=g.state(),dx=x-s.hero.x,dz=z-s.hero.z,d=Math.hypot(dx,dz);if(d<0.28)break;g.step(50,{sx:dx/(d||1),sy:dz/(d||1),swing:false,shield:false});t+=50;}return g.state();}
function collectBush(bid,iid){const b=cfg.bushes.find(x=>x.id===bid),g=logic.createGame(cfg,7);g.debug.teleport(b.pos[0],b.pos[1]+1.75);g.step(100,{sx:0,sy:-1,swing:false,shield:false});g.step(50,{sx:0,sy:0,swing:true,shield:false});for(let i=0;i<8;i++)g.step(50,{sx:0,sy:0,swing:false,shield:false});let s=g.state(),t=0;while(t<8000&&s.items[iid]&&s.items[iid].state==='world'){const it=s.items[iid],dx=it.x-s.hero.x,dz=it.z-s.hero.z,d=Math.hypot(dx,dz);g.step(50,{sx:dx/(d||1),sy:dz/(d||1),swing:false,shield:false});t+=50;s=g.state();}return {ok:!!(s.items[iid]&&s.items[iid].state==='carried'),state:s.items[iid]&&s.items[iid].state,cut:s.bushes[bid]&&s.bushes[bid].cut};}
function lineCovered(z){const seg=[];(cfg.walls||[]).filter(w=>Math.abs(w.z-z)<0.01).forEach(w=>seg.push([w.x-w.w/2,w.x+w.w/2]));cfg.gates.forEach(g=>{if(Math.abs(g.pos[1]-z)<0.01)seg.push([g.pos[0]-g.w/2,g.pos[0]+g.w/2]);});seg.sort((a,b)=>a[0]-b[0]);let edge=cfg.bounds.xMin;for(const p of seg){if(p[0]-edge>0.9)return false;edge=Math.max(edge,p[1]);}return cfg.bounds.xMax-edge<=0.9;}
const probs=logic.validateConfig(cfg);
check('L1: configuration validates',probs.length===0,probs.join('; ')||'valid');
check('L2: four physical wall segments and two gates exist',cfg.walls.length===4&&cfg.gates.length===2,'walls='+cfg.walls.length+', gates='+cfg.gates.length);
check('L3: gate lines are contiguous and gates span 10u',lineCovered(-16)&&lineCovered(-46)&&cfg.gates.every(g=>g.w===10),'no side bypass gap');
check('L4: chest has >=0.4u interaction margin',(cfg.chest.radius+cfg.hero.radius)<=cfg.interact.chest-0.4,'solid='+(cfg.chest.radius+cfg.hero.radius).toFixed(2)+', range='+cfg.interact.chest);
check('L5: bushes are dynamic solids, not permanent obstacles',cfg.bushes.every(b=>b.radius>=1&&!cfg.obstacles.some(o=>o.id===b.id)),'radius and ownership');
const red=collectBush('A-bush','gemRed'),green=collectBush('B-bush','gemGreen');
check('L6: both bush gems are cut and collected with stick input',red.ok&&green.ok,'red='+red.state+', green='+green.state);
const a=logic.createGame(cfg,1);a.debug.teleport(12,8);const g1=walkTo(a,12,-70);
const b=logic.createGame(cfg,1);b.debug.teleport(12,-20);const g2=walkTo(b,12,-70);
check('L7: neither closed gate can be bypassed around its ends',g1.hero.z>-16&&g2.hero.z>-46&&!g1.gates.G1.open&&!g2.gates.G2.open,'G1 z='+g1.hero.z.toFixed(2)+', G2 z='+g2.hero.z.toFixed(2));
console.log('SUMMARY Little Adventure Level 1: '+pass+' passed, '+fail+' failed');
process.exitCode=fail?1:0;
