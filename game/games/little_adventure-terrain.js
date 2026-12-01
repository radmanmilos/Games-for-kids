/* little_adventure-terrain.js — sculpted island terrain + biome surface field. Node-testable. */
(function () {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function generate(cfg, seed) {
    seed = seed || 12345;
    const bounds = cfg.bounds || { xMin: -24, xMax: 24, zMin: -80, zMax: 16 };
    const cx = (bounds.xMin + bounds.xMax) / 2, cz = (bounds.zMin + bounds.zMax) / 2;
    const hw = (bounds.xMax - bounds.xMin) / 2, hd = (bounds.zMax - bounds.zMin) / 2, margin = 10;
    function landMask(x, z) {
      const nx = (x - cx) / (hw + margin), nz = (z - cz) / (hd + margin);
      const d = Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(nz), 2.5);
      if (d <= 1) return 1;
      if (d <= 1.35) return 1 - (d - 1) / 0.35;
      return 0;
    }
    function maskAt(x, z) { return clamp(landMask(x, z), 0, 1); }
    function hash2(x, z) { const n = Math.sin(x * 127.1 + z * 311.7 + seed * 0.01) * 43758.5453; return n - Math.floor(n); }
    function biomeAt(z) { return z > -14 ? 'A' : (z > -48 ? 'B' : 'C'); }
    function pathAt(x, z) {
      const centre = Math.sin((z + 18) * 0.09) * 0.38 + Math.sin(z * 0.21) * 0.22;
      return 1 - smooth(1.15, 1.9, Math.abs(x - centre));
    }
    function heightAt(x, z) {
      const inside = x >= bounds.xMin + 2 && x <= bounds.xMax - 2 && z >= bounds.zMin + 2 && z <= bounds.zMax - 2;
      if (inside) return (hash2(x, z) - 0.5) * 0.05;
      const m = maskAt(x, z); if (m <= 0) return -1.5;
      const dist = Math.max(Math.abs(x - cx) / hw, Math.abs(z - cz) / hd);
      const shoulder = smooth(1.0, 1.34, dist);
      const broad = Math.sin(x * 0.16 + z * 0.05) * 0.28 + Math.cos(z * 0.12 - x * 0.07) * 0.22;
      const detail = (hash2(x * 0.3, z * 0.3) - 0.5) * 0.5;
      const ridge = Math.max(0, 0.62 + broad + detail), upland = shoulder * (0.45 + ridge * 1.15);
      return Math.min(3.2, upland) * m - (1 - m) * 0.55;
    }
    function surfaceAt(x, z, fast) {
      const mask = maskAt(x, z), height = heightAt(x, z);
      const slope = fast ? 0 : Math.max(Math.abs(heightAt(x + 0.55, z) - heightAt(x - 0.55, z)),Math.abs(heightAt(x, z + 0.55) - heightAt(x, z - 0.55)));
      const path = pathAt(x, z), biome = biomeAt(z);
      let kind = biome === 'A' ? 'meadow' : (biome === 'B' ? 'forest' : 'shrine');
      if (mask < 0.12) kind = 'water'; else if (mask < 0.98) kind = 'beach'; else if (fast ? (height > 0.65 && mask > 0.55) : (height > 0.28 && slope > 0.2)) kind = 'rock'; else if (path > 0.35) kind = 'path';
      return { kind, biome, mask, height, slope, path };
    }
    function colorAt(x, z) {
      const s = surfaceAt(x, z, true);
      const meadow = [0.39,0.69,0.31], forest = [0.23,0.49,0.31], shrine = [0.58,0.55,0.45];
      const beach = [0.72,0.63,0.43], water = [0.12,0.30,0.43], rock = [0.43,0.46,0.43], path = [0.57,0.43,0.29];
      // Soften the two biome seams rather than painting hard horizontal bands.
      const forestShrine = shrine.map((v,i)=>mix(v,forest[i],smooth(-52,-44,z)));
      const biome = forestShrine.map((v,i)=>mix(v,meadow[i],smooth(-18,-10,z)));
      // Blend water -> sand -> biome, keeping the shoreline readable without
      // a one-vertex colour cliff at the land-mask thresholds.
      const shore = smooth(0.08,0.42,s.mask), inland = smooth(0.62,0.985,s.mask);
      let c = water.map((v,i)=>mix(v,beach[i],shore));
      c = c.map((v,i)=>mix(v,biome[i],inland));
      // Elevated outer shoulders get a muted stone wash; the playable route
      // stays flat and is overlaid last so it remains visually legible.
      const rockWeight = smooth(0.52,0.9,s.height) * smooth(0.25,0.7,s.mask);
      c = c.map((v,i)=>mix(v,rock[i],rockWeight));
      const pathWeight = smooth(0.15,0.85,s.path) * smooth(0.55,0.95,s.mask);
      c = c.map((v,i)=>mix(v,path[i],pathWeight));
      const variation = (hash2(x * 0.24, z * 0.24) - 0.5) * 0.045;
      return c.map(v=>clamp(v+variation,0.02,1));
    }
    const gridW=96,gridH=160,extentX=(hw+margin)*1.45,extentZ=(hd+margin)*1.45;
    const stepX=extentX*2/gridW,stepZ=extentZ*2/gridH,startX=cx-extentX,startZ=cz-extentZ,verts=[],colors=[];
    // Extend the ground beyond the shoreline fade to avoid a hard rectangular edge.
    for(let j=0;j<=gridH;j++)for(let i=0;i<=gridW;i++){const x=startX+i*stepX,z=startZ+j*stepZ,h=heightAt(x,z),c=colorAt(x,z);verts.push(x,h,z);colors.push(c[0],c[1],c[2]);}
    return {heightAt,maskAt,pathAt,biomeAt,surfaceAt,colorAt,verts,colors,gridW,gridH,stepX,stepZ,startX,startZ};
  }
  window.little_adventureTerrain={generate};
})();
