/* Мала истраживачица 2 — data only: physics, camera, scenery, 14 levels in
   four chapters, story cards and the four light-catching mini-game variants.
   Behaviour lives in explorer2-core.js (physics/save), explorer2-render.js
   (canvas) and explorer2-ui.js (HUD, story, mini-game, input). */
window.EXPLORER2 = window.EXPLORER2 || {};
(function (E) {
  'use strict';

  E.TITLE = 'Мала истраживачица 2';
  E.SUBTITLE = 'Изгубљена светла';

  /* World units are pixels at 1:1. The camera maps the full world height to
     the canvas height, so a taller world just means a smaller scale.
     h reaches past the ground so the camera can lift the ground line above the
     touch controls instead of hiding the hero behind them. */
  E.WORLD = { w: 3600, h: 870, groundTop: 760 };

  /* Feel numbers come from the platformer skill: 3.5-tile jump, 0.35 s to
     apex, fall gravity 1.8x rise, 0.1 s coyote, 0.12 s jump buffer. */
  E.PHYS = {
    tick: 1 / 60,
    runSpeed: 300,
    groundAccel: 3000,
    airMult: 0.65,
    groundFriction: 2600,
    airFriction: 900,
    jumpV: 944,
    doubleJumpV: 810,
    riseG: 2623,
    fallG: 4721,
    maxFall: 1100,
    apexV: 220,
    apexMul: 0.5,
    jumpCut: 0.5,
    coyoteTicks: 8,
    bufferTicks: 9,
    invulnTicks: 70,
    knockV: 240,
    stompBounce: 560,
    lanes: 3,
    laneOffset: 9
  };

  /* viewH is the world height the camera shows: a kid-sized zoom where the
     hero is about a tenth of the screen, not a speck. */
  E.CAMERA = { viewH: 500, deadzone: 150, deadzoneY: 80, lookAhead: 130, leadRate: 6, followRate: 8 };

  /* All scenery reuses the painted Dino scenes; one scene per level. */
  E.SCENES = {
    jungle: '../assets/scenes/scene-dino-jungle.webp',
    valley: '../assets/scenes/scene-dino-valley.webp',
    lake: '../assets/scenes/scene-dino-lake.webp',
    swamp: '../assets/scenes/scene-dino-swamp.webp',
    cave: '../assets/scenes/scene-dino-cave.webp',
    desert: '../assets/scenes/scene-dino-desert.webp',
    ice: '../assets/scenes/scene-dino-ice.webp',
    night: '../assets/scenes/scene-dino-night.webp',
    island: '../assets/scenes/scene-dino-island.webp',
    volcano: '../assets/scenes/scene-dino-volcano.webp'
  };

  /* Scenes that need the hero's lantern: a soft dark veil with a warm hole. */
  E.DARK_SCENES = { cave: 0.42, night: 0.34, volcano: 0.20 };

  /* Three depth layers from one painting (scale + blur + haze) plus a dark
     foreground silhouette that moves faster than the world. Every layer is
     anchored so its painted floor sits ON the play ground line: the picture is
     never hidden behind the ground band, and the horizon lines up per level. */
  E.PARALLAX = [
    { id: 'far', factor: 0.18, scale: 1.34, alpha: 0.5, blur: 5, lift: 0.03, tint: 'rgba(255,246,222,0.32)' },
    { id: 'mid', factor: 0.45, scale: 1.18, alpha: 0.8, blur: 2, lift: 0.015, tint: 'rgba(255,246,222,0.12)' },
    { id: 'near', factor: 0.75, scale: 1, alpha: 1, blur: 0, lift: 0, tint: null },
    { id: 'front', factor: 1.25, scale: 1, alpha: 1, blur: 0, lift: 0, tint: null, foreground: true }
  ];

  /* Ground art per level, so the floor belongs to the painting above it.
     edge picks the cap shape; the rest are colours of one shared routine. */
  E.GROUND = {
    jungle: { edge: 'grass', lip: '#6aa84f', lipTop: '#a8d97e', body: ['#7b5a3c', '#4b3626'], speck: 'rgba(0,0,0,0.12)', accent: '#8fd06a', pattern: 'tuft' },
    valley: { edge: 'grass', lip: '#7cb45a', lipTop: '#b6e08a', body: ['#846448', '#523c2a'], speck: 'rgba(0,0,0,0.11)', accent: '#f0d27a', pattern: 'tuft' },
    lake: { edge: 'rock', lip: '#8d9a86', lipTop: '#c3cfb8', body: ['#6c6f63', '#42463d'], speck: 'rgba(255,255,255,0.10)', accent: '#9fd8e8', pattern: 'pebble' },
    swamp: { edge: 'mud', lip: '#5f7a48', lipTop: '#84a065', body: ['#5c4d33', '#382f22'], speck: 'rgba(150,200,120,0.14)', accent: '#7fb069', pattern: 'puddle' },
    cave: { edge: 'rock', lip: '#77808f', lipTop: '#aeb8c6', body: ['#5a6272', '#343a48'], speck: 'rgba(190,220,255,0.12)', accent: '#9fe6d8', pattern: 'crack' },
    night: { edge: 'grass', lip: '#3f6a52', lipTop: '#6d9c7c', body: ['#3f4a44', '#242c2a'], speck: 'rgba(255,240,170,0.10)', accent: '#ffe07a', pattern: 'tuft' },
    ice: { edge: 'snow', lip: '#dff1fb', lipTop: '#ffffff', body: ['#a7c9dd', '#6d8fa8'], speck: 'rgba(255,255,255,0.35)', accent: '#bfe9ff', pattern: 'sparkle' },
    desert: { edge: 'sand', lip: '#e8c887', lipTop: '#f7e0ad', body: ['#c79b5e', '#966b3c'], speck: 'rgba(120,80,40,0.14)', accent: '#f6d79a', pattern: 'dune' },
    volcano: { edge: 'ash', lip: '#6b4a44', lipTop: '#9c6d5e', body: ['#4a3532', '#241a1a'], speck: 'rgba(255,150,80,0.20)', accent: '#ff8b52', pattern: 'ember' },
    island: { edge: 'sand', lip: '#eccd8d', lipTop: '#fbe6b6', body: ['#cda768', '#9b7742'], speck: 'rgba(255,255,255,0.16)', accent: '#fff1c8', pattern: 'shell' }
  };

  E.CHAPTERS = [
    { id: 1, name: 'Прашума' },
    { id: 2, name: 'Пећина' },
    { id: 3, name: 'Ледена земља' },
    { id: 4, name: 'Ватрена гора' }
  ];

  /* Three rewards, one per finished chapter except the last. */
  E.SKILLS = {
    doubleJump: { name: 'Двоструки скок', text: 'Сада могу да скочим и у ваздуху!' },
    extraHeart: { name: 'Срце светлости', text: 'Имам још једно срце. Храброст расте!' },
    magnet: { name: 'Магнет за светла', text: 'Светла сама долете до мене!' }
  };

  /* Story cards. lines are read in order; each one is a short sentence. */
  E.STORY = {
    intro: { title: 'Изгубљена светла', lines: ['Здраво! Ја сам Мала истраживачица.', 'Ветар је однео шумска светла.', 'Помози ми да их вратимо. Идемо!'] },
    ch1: { title: 'Прво светло', lines: ['Браво! Прво светло је опет код нас.', 'Пут води дубоко у пећину.', 'Тамо је мрачно. Држи се близу мене.'] },
    ch2: { title: 'Топла пећина', lines: ['Пећина је опет топла и светао јој је кров.', 'Следеће светло чека на леду.', 'Обуци се топло!'] },
    ch3: { title: 'Лед се топи', lines: ['Лед се топи, а светло сија.', 'Остала је још Ватрена гора.', 'Последње светло је тамо горе.'] },
    finale: { title: 'Сва светла су кући', lines: ['Сва светла су поново у шуми!', 'Шума сија као звездано небо.', 'Хвала ти, пријатељу. Браво!'] }
  };

  /* One mini-game type — catch the drifting light — in four variants, one per
     chapter. goal = lights to catch, speed in px/s. */
  E.MINI = [
    { id: 'drift', chapter: 1, title: 'Ухвати лампице', rule: 'Додирни лампицу да је ухватиш.', mode: 'drift', speed: 55, count: 3, goal: 8, size: 46 },
    { id: 'bounce', chapter: 2, title: 'Одбијене лампице', rule: 'Лампице се одбијају од зидова.', mode: 'bounce', speed: 130, count: 3, goal: 10, size: 44 },
    { id: 'fall', chapter: 3, title: 'Снежне лампице', rule: 'Ухвати лампицу пре него што падне.', mode: 'fall', speed: 105, count: 3, goal: 10, size: 44 },
    { id: 'chase', chapter: 4, title: 'Ватрена лампица', rule: 'Додирни велику лампицу више пута.', mode: 'chase', speed: 230, count: 1, goal: 8, size: 66 }
  ];

  /* A ground column always reaches the world floor, so the dirt band stays thin
     and the painted scenery keeps most of the screen. */
  function pl(x, y, w) { return { x: x, y: y, w: w, h: E.WORLD.h - y }; }
  /* A floating slab: you can walk under it and the sky stays open. */
  function led(x, y, w) { return { x: x, y: y, w: w, h: 22 }; }
  /* A slab that slides: axis 'x' patrols, axis 'y' is a lift. dist in px. */
  function mv(x, y, w, axis, dist, speed, phase) {
    return { x: x, y: y, w: w, h: 22, mv: { axis: axis || 'x', dist: dist || 110, speed: speed || 0.9, phase: phase || 0 } };
  }
  function oneWay(r) { r.oneWay = true; return r; }
  function orbs(xs, y) { var out = [], i; for (i = 0; i < xs.length; i++) out.push({ x: xs[i], y: y }); return out; }
  function foe(kind, x, range, y) { return { kind: kind, x: x, x0: x, range: range, y: y }; }
  function thorn(x, w) { return { x: x, y: E.WORLD.groundTop - 26, w: w || 88, h: 26 }; }
  function heart(x, y) { return { x: x, y: y }; }
  /* A secret climb above a floating slab: one mid step and one high shelf.
     Two bonus lights and the level's heart wait up there. Every step is 125 px
     (one jump is about 170), so a single press still lands each climb. */
  function sec(x) { return [led(x + 110, 500, 145), led(x + 290, 375, 170)]; }
  function secGlow(x) { return orbs([x + 315, x + 435], 340); }

  /* 14 levels. Walk gaps stay under 170 px and steps under 150 px (one jump is
     about 170 px high), so one button still lands every jump. Each level climbs:
     ground at 760, low slabs at 640, mid at 540, high at 450. Moving platforms
     bridge the wide gaps and lifts reach the high lights. Hearts sit up high. */
  E.LEVELS = [
    /* --- Chapter 1: Прашума ------------------------------------------------ */
    {
      id: 1, chapter: 1, world: 'jungle', name: 'Мали кораци', w: 3600,
      spawn: { x: 140 }, goalX: 3340, checkpointX: 1960,
      platforms: [pl(0, 760, 800), pl(920, 760, 780), led(1560, 630, 240), led(1670, 500, 145), led(1850, 375, 170), pl(1700, 760, 700), led(2140, 630, 220), pl(2400, 760, 1200), pl(2880, 620, 220)],
      lights: orbs([380, 560, 980, 1160], 700).concat(orbs([1600, 1720], 560)).concat(orbs([1860, 2040], 700)).concat(orbs([2180], 550)).concat(orbs([2520, 2740], 700)).concat(secGlow(1560)).concat(orbs([2990], 585)),
      enemies: [foe('walker', 2000, 120)], hazards: [],
      hearts: [heart(1935, 345)]
    },
    {
      id: 2, chapter: 1, world: 'valley', name: 'Скок преко потока', w: 3900,
      spawn: { x: 140 }, goalX: 3660, checkpointX: 1920,
      platforms: [pl(0, 760, 860), pl(930, 760, 610), led(1180, 630, 210), led(1290, 500, 145), led(1470, 375, 170), mv(1580, 700, 130, 'x', 90, 0.8), pl(1920, 760, 680), led(2320, 630, 200), pl(2670, 760, 1230)],
      lights: orbs([300, 520, 1000, 1220], 700).concat(orbs([1200, 1300], 540)).concat(orbs([1600, 1720], 640)).concat(orbs([2000, 2200], 700)).concat(orbs([2360], 540)).concat(orbs([2900, 3120, 3340], 700)).concat(secGlow(1180)),
      enemies: [foe('walker', 2080, 130), foe('hopper', 2820, 110)],
      hazards: [],
      hearts: [heart(1555, 345)]
    },
    {
      id: 3, chapter: 1, world: 'lake', name: 'Стазе крај језера', w: 4100,
      spawn: { x: 140 }, goalX: 3860, checkpointX: 2400,
      platforms: [pl(0, 760, 700), pl(790, 760, 730), led(1290, 630, 220), led(1400, 500, 145), led(1580, 375, 170), pl(1560, 760, 520), mv(2110, 680, 130, 'y', 110, 0.7), pl(2360, 760, 850), led(2700, 630, 220), pl(3210, 760, 890)],
      lights: orbs([230, 430, 850, 1050], 700).concat(orbs([1320, 1440], 560)).concat(orbs([1640, 1860], 700)).concat(orbs([2150], 590)).concat(orbs([2450, 2620], 700)).concat(orbs([2740], 540)).concat(orbs([3300, 3520], 700)).concat(secGlow(1290)),
      enemies: [foe('walker', 1700, 120), foe('walker', 2600, 130), foe('flyer', 3050, 130, 520)],
      hazards: [thorn(3570, 90)],
      hearts: [heart(1665, 345)]
    },
    {
      id: 4, chapter: 1, world: 'swamp', name: 'Чувар мочваре', w: 4000, boss: true,
      spawn: { x: 140 }, goalX: 3840, checkpointX: 1520,
      platforms: [pl(0, 760, 700), pl(770, 760, 610), led(1200, 630, 240), led(1310, 500, 145), led(1490, 375, 170), pl(1450, 760, 2550)],
      lights: orbs([320, 520, 900, 1100], 700).concat(orbs([1230, 1360], 560)).concat(orbs([1700, 1900, 2100], 700)).concat(secGlow(1200)),
      enemies: [foe('walker', 1760, 130)], hazards: [],
      hearts: [heart(1575, 345)],
      bosses: [{ x: 3100, y: 640, w: 120, h: 120, hp: 3, range: 380 }]
    },

    /* --- Chapter 2: Пећина ------------------------------------------------- */
    {
      id: 5, chapter: 2, world: 'cave', name: 'Улаз у пећину', w: 3800,
      spawn: { x: 140 }, goalX: 3560, checkpointX: 1660,
      platforms: [pl(0, 760, 760), pl(830, 760, 710), led(1250, 630, 210), led(1360, 500, 145), led(1540, 375, 170), pl(1660, 760, 600), mv(2260, 620, 160, 'y', 70, 0.6), pl(2550, 760, 1250), pl(2900, 620, 180)],
      lights: orbs([260, 460], 700).concat(orbs([900, 1100], 700)).concat(orbs([1280, 1400], 550)).concat(orbs([1740, 1940], 700)).concat(orbs([2320], 540)).concat(orbs([2700, 2920], 700)).concat(secGlow(1250)).concat(orbs([2990], 585)),
      enemies: [foe('hopper', 1760, 120), foe('walker', 2800, 160)],
      hazards: [thorn(3150, 90)],
      hearts: [heart(1625, 345)]
    },
    {
      id: 6, chapter: 2, world: 'night', name: 'Светло у мраку', w: 4000,
      spawn: { x: 140 }, goalX: 3760, checkpointX: 2200,
      platforms: [pl(0, 760, 700), pl(780, 760, 790), led(1250, 630, 240), led(1360, 500, 145), led(1540, 375, 170), pl(1690, 760, 640), mv(2400, 690, 130, 'x', 120, 0.75), pl(2600, 760, 260), pl(2900, 760, 120), led(3010, 630, 220), pl(3230, 760, 770)],
      lights: orbs([240, 440], 700).concat(orbs([860, 1060], 700)).concat(orbs([1280, 1400], 550)).concat(orbs([1760, 1960, 2160], 700)).concat(orbs([2400], 610)).concat(orbs([2680], 700)).concat(orbs([2970], 530)).concat(orbs([3340, 3560], 700)).concat(secGlow(1250)),
      enemies: [foe('flyer', 1900, 150, 560), foe('hopper', 2700, 100), foe('flyer', 3100, 120, 520)],
      hazards: [thorn(3600, 90)],
      hearts: [heart(1625, 345)]
    },
    {
      id: 7, chapter: 2, world: 'cave', name: 'Камене полице', w: 4200,
      spawn: { x: 140 }, goalX: 3960, checkpointX: 2060,
      platforms: [
        pl(0, 760, 680), pl(770, 760, 520),
        oneWay(led(1000, 630, 210)), oneWay(led(1130, 500, 190)), oneWay(led(1290, 375, 190)),
        pl(1370, 760, 580), pl(2020, 760, 900), oneWay(led(2560, 630, 260)),
        oneWay(mv(2920, 675, 160, 'y', 75, 0.65)), pl(3080, 760, 400), pl(3520, 760, 680)
      ],
      lights: orbs([220, 420, 820, 950], 700).concat(orbs([1050], 585)).concat(orbs([1180], 455))
        .concat(orbs([1610, 1740, 2100], 700)).concat(orbs([2240], 595)).concat(orbs([2630], 585)).concat(orbs([3000], 565))
        .concat(orbs([3150], 700)).concat(orbs([3320], 605)).concat(orbs([3650, 3800], 700)).concat(secGlow(1000)),
      enemies: [foe('walker', 2230, 60), foe('hopper', 3330, 75), foe('flyer', 3650, 90, 530)],
      hazards: [thorn(2500, 88)],
      hearts: [heart(1375, 345)]
    },
    {
      id: 8, chapter: 2, world: 'cave', name: 'Чувар пећине', w: 4000, boss: true,
      spawn: { x: 140 }, goalX: 3860, checkpointX: 1480,
      platforms: [pl(0, 760, 700), pl(770, 760, 640), led(1150, 630, 220), led(1260, 500, 145), led(1440, 375, 170), pl(1430, 760, 2570)],
      lights: orbs([300, 500, 900, 1100], 700).concat(orbs([1180, 1300], 550)).concat(orbs([1700, 1900], 700)).concat(secGlow(1150)),
      enemies: [foe('hopper', 1720, 120)], hazards: [],
      hearts: [heart(1525, 345)],
      bosses: [{ x: 3120, y: 630, w: 130, h: 130, hp: 3, range: 400 }]
    },

    /* --- Chapter 3: Ледена земља ------------------------------------------ */
    {
      id: 9, chapter: 3, world: 'ice', name: 'Први лед', w: 3900,
      spawn: { x: 140 }, goalX: 3660, checkpointX: 1840,
      platforms: [pl(0, 760, 780), pl(870, 760, 510), led(1080, 630, 220), led(1190, 500, 145), led(1370, 375, 170), pl(1480, 760, 720), pl(2260, 760, 440), mv(2720, 620, 160, 'x', 80, 0.7), pl(3050, 760, 850)],
      lights: orbs([260, 480], 700).concat(orbs([930, 1130], 700)).concat(orbs([1110, 1230], 550)).concat(orbs([1750, 1950], 700)).concat(orbs([2320, 2520], 700)).concat(orbs([2800], 530)).concat(orbs([3150, 3350], 700)).concat(secGlow(1080)),
      enemies: [foe('walker', 1850, 130), foe('hopper', 2400, 110)],
      hazards: [thorn(3460, 90)],
      hearts: [heart(1455, 345)]
    },
    {
      id: 10, chapter: 3, world: 'ice', name: 'Ледени мост', w: 4200,
      spawn: { x: 140 }, goalX: 3960, checkpointX: 2000,
      platforms: [pl(0, 760, 680), pl(780, 760, 520), mv(1370, 690, 130, 'x', 100, 0.8), pl(1630, 760, 480), pl(2180, 760, 680), led(2640, 630, 210), led(2750, 500, 145), led(2930, 375, 170), led(2930, 760, 300), pl(3300, 760, 900)],
      lights: orbs([240, 420], 700).concat(orbs([860, 1060], 700)).concat(orbs([1370], 610)).concat(orbs([1700, 1900], 700)).concat(orbs([2250, 2450], 700)).concat(orbs([2700], 540)).concat(orbs([3050], 600)).concat(orbs([3400, 3600], 700)).concat(secGlow(2640)),
      enemies: [foe('flyer', 2000, 150, 550), foe('walker', 3450, 140), foe('hopper', 3800, 100)],
      hazards: [thorn(2660, 88)],
      hearts: [heart(3015, 345)]
    },
    {
      id: 11, chapter: 3, world: 'ice', name: 'Чувар леда', w: 4000, boss: true,
      spawn: { x: 140 }, goalX: 3860, checkpointX: 1500,
      platforms: [pl(0, 760, 720), pl(790, 760, 620), led(1180, 630, 220), led(1290, 500, 145), led(1470, 375, 170), pl(1450, 760, 2550)],
      lights: orbs([300, 520, 920, 1120], 700).concat(orbs([1210, 1340], 550)).concat(orbs([1750, 1950], 700)).concat(secGlow(1180)),
      enemies: [foe('flyer', 1800, 140, 560)], hazards: [],
      hearts: [heart(1555, 345)],
      bosses: [{ x: 3140, y: 630, w: 130, h: 130, hp: 3, range: 400 }]
    },

    /* --- Chapter 4: Ватрена гора ------------------------------------------ */
    {
      id: 12, chapter: 4, world: 'desert', name: 'Топли песак', w: 4000,
      spawn: { x: 140 }, goalX: 3760, checkpointX: 1960,
      platforms: [pl(0, 760, 700), pl(780, 760, 800), led(1350, 630, 220), led(1460, 500, 145), led(1640, 375, 170), pl(1630, 760, 520), mv(2220, 690, 130, 'x', 110, 0.7), pl(2480, 760, 580), led(2770, 630, 220), pl(3060, 760, 940)],
      lights: orbs([240, 460], 700).concat(orbs([840, 1040], 700)).concat(orbs([1390, 1510], 550)).concat(orbs([1700, 1900], 700)).concat(orbs([2220], 610)).concat(orbs([2560, 2740], 700)).concat(orbs([2810], 530)).concat(orbs([3150, 3350], 700)).concat(secGlow(1350)),
      enemies: [foe('walker', 1800, 140), foe('flyer', 2600, 140, 540)],
      hazards: [thorn(3550, 90)],
      hearts: [heart(1725, 345)]
    },
    {
      id: 13, chapter: 4, world: 'volcano', name: 'Дим и пепео', w: 4200,
      spawn: { x: 140 }, goalX: 3960, checkpointX: 2140,
      platforms: [pl(0, 760, 660), pl(760, 760, 540), led(1100, 630, 210), led(1210, 500, 145), led(1390, 375, 170), pl(1420, 760, 650), pl(2140, 760, 850), led(2420, 630, 210), mv(3020, 690, 130, 'y', 120, 0.75), pl(3250, 760, 290), pl(3610, 760, 590)],
      lights: orbs([220, 400], 700).concat(orbs([820, 1020], 700)).concat(orbs([1130, 1250], 550)).concat(orbs([1660, 1860], 700)).concat(orbs([2200, 2400], 700)).concat(orbs([2460], 530)).concat(orbs([3020], 600)).concat(orbs([3300, 3500], 700)).concat(orbs([3680, 3900], 700)).concat(secGlow(1100)),
      enemies: [foe('hopper', 1700, 120), foe('flyer', 2300, 150, 550), foe('walker', 3350, 130)],
      hazards: [thorn(2520, 88), thorn(3750, 88)],
      hearts: [heart(1475, 345)]
    },
    {
      id: 14, chapter: 4, world: 'volcano', name: 'Чувар ватре', w: 4200, boss: true, final: true,
      spawn: { x: 140 }, goalX: 4060, checkpointX: 1560,
      platforms: [pl(0, 760, 760), pl(830, 760, 620), led(1180, 630, 230), led(1290, 500, 145), led(1470, 375, 170), pl(1510, 760, 2690), mv(2560, 640, 160, 'x', 110, 0.8)],
      lights: orbs([300, 520, 960, 1160], 700).concat(orbs([1210, 1340], 550)).concat(orbs([1750, 1950, 2150], 700)).concat(secGlow(1180)),
      enemies: [foe('flyer', 1850, 140, 560)], hazards: [],
      hearts: [heart(1555, 345)],
      bosses: [{ x: 3260, y: 620, w: 140, h: 140, hp: 3, range: 420 }]
    }
  ];

  E.levelById = function (id) {
    for (var i = 0; i < E.LEVELS.length; i++) if (E.LEVELS[i].id === id) return E.LEVELS[i];
    return E.LEVELS[0];
  };
  E.chapterName = function (id) {
    for (var i = 0; i < E.CHAPTERS.length; i++) if (E.CHAPTERS[i].id === id) return E.CHAPTERS[i].name;
    return '';
  };
  E.maxHearts = function (skills) { return skills && skills.extraHeart ? 6 : 5; };
})(window.EXPLORER2);
