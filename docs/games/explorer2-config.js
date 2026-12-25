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
    jumpCut: 0.45,
    coyoteTicks: 6,
    bufferTicks: 7,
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
     foreground silhouette that moves faster than the world. */
  E.PARALLAX = [
    { id: 'far', factor: 0.18, scale: 1.45, alpha: 0.45, blur: 5, dy: -80, tint: 'rgba(255,246,222,0.30)' },
    { id: 'mid', factor: 0.45, scale: 1.28, alpha: 0.72, blur: 2, dy: -40, tint: 'rgba(255,246,222,0.12)' },
    { id: 'near', factor: 0.75, scale: 1.12, alpha: 1, blur: 0, dy: 0, tint: null },
    { id: 'front', factor: 1.25, scale: 1, alpha: 1, blur: 0, dy: 0, tint: null, foreground: true }
  ];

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

  /* A platform always reaches the world floor, so the dirt band stays thin and
     the painted scenery keeps most of the screen. */
  function pl(x, y, w) { return { x: x, y: y, w: w, h: E.WORLD.h - y }; }
  function orbs(xs, y) { var out = [], i; for (i = 0; i < xs.length; i++) out.push({ x: xs[i], y: y }); return out; }
  function foe(kind, x, range, y) { return { kind: kind, x: x, x0: x, range: range, y: y }; }
  function thorn(x, w) { return { x: x, y: E.WORLD.groundTop - 26, w: w || 88, h: 26 }; }

  /* 14 levels. Gaps stay under 160 px and steps under 60 px so every jump a
     young child makes with one button lands. Boss levels close with an arena. */
  E.LEVELS = [
    /* --- Chapter 1: Прашума ------------------------------------------------ */
    {
      id: 1, chapter: 1, world: 'jungle', name: 'Мали кораци', w: 3600,
      spawn: { x: 140 }, goalX: 3340, checkpointX: 1960,
      platforms: [pl(0, 760, 900), pl(980, 760, 540), pl(1600, 720, 260, 340), pl(1960, 760, 1640)],
      lights: orbs([420, 560, 1040, 1240, 1680], 700).concat(orbs([1720], 660)).concat(orbs([2100, 2300, 2500, 2700], 700)),
      enemies: [], hazards: []
    },
    {
      id: 2, chapter: 1, world: 'valley', name: 'Скок преко потока', w: 3900,
      spawn: { x: 140 }, goalX: 3660, checkpointX: 1920,
      platforms: [pl(0, 760, 860), pl(930, 760, 610), pl(1610, 712, 240, 340), pl(1920, 760, 680), pl(2670, 760, 1230)],
      lights: orbs([300, 520, 1000, 1200], 700).concat(orbs([1660], 650)).concat(orbs([2000, 2200, 2400], 700)).concat(orbs([2900, 3120, 3340], 700)),
      enemies: [foe('walker', 2080, 130), foe('hopper', 2820, 110)],
      hazards: []
    },
    {
      id: 3, chapter: 1, world: 'lake', name: 'Стазе крај језера', w: 4100,
      spawn: { x: 140 }, goalX: 3860, checkpointX: 2160,
      platforms: [pl(0, 760, 700), pl(790, 760, 430), pl(1290, 700, 220, 340), pl(1560, 760, 520), pl(2150, 760, 700), pl(2920, 716, 220, 340), pl(3210, 760, 890)],
      lights: orbs([230, 430, 850, 1050], 700).concat(orbs([1330], 640)).concat(orbs([1640, 1860], 700)).concat(orbs([2250, 2450], 700)).concat(orbs([2960], 656)).concat(orbs([3300, 3520], 700)),
      enemies: [foe('walker', 1700, 120), foe('walker', 2350, 150), foe('flyer', 2600, 140, 600)],
      hazards: [thorn(3570, 90)],
      hazardsSafe: true
    },
    {
      id: 4, chapter: 1, world: 'swamp', name: 'Чувар мочваре', w: 4000, boss: true,
      spawn: { x: 140 }, goalX: 3840, checkpointX: 1520,
      platforms: [pl(0, 760, 700), pl(770, 760, 610), pl(1450, 760, 2550)],
      lights: orbs([320, 520, 900, 1100], 700).concat(orbs([1700, 1900, 2100], 700)),
      enemies: [foe('walker', 1760, 130)],
      hazards: [],
      bosses: [{ x: 3100, y: 640, w: 120, h: 120, hp: 3, range: 380 }]
    },

    /* --- Chapter 2: Пећина ------------------------------------------------- */
    {
      id: 5, chapter: 2, world: 'cave', name: 'Улаз у пећину', w: 3800,
      spawn: { x: 140 }, goalX: 3560, checkpointX: 1660,
      platforms: [pl(0, 760, 760), pl(830, 760, 480), pl(1390, 716, 200, 340), pl(1660, 760, 560), pl(2290, 700, 200, 340), pl(2550, 760, 1250)],
      lights: orbs([260, 460], 700).concat(orbs([900, 1100], 700)).concat(orbs([1440], 656)).concat(orbs([1740, 1940], 700)).concat(orbs([2340], 640)).concat(orbs([2700, 2920], 700)),
      enemies: [foe('hopper', 1760, 120), foe('walker', 2800, 160)],
      hazards: [thorn(3150, 90)]
    },
    {
      id: 6, chapter: 2, world: 'night', name: 'Светло у мраку', w: 4000,
      spawn: { x: 140 }, goalX: 3760, checkpointX: 2200,
      platforms: [pl(0, 760, 700), pl(780, 760, 520), pl(1370, 704, 240, 340), pl(1690, 760, 640), pl(2400, 760, 460), pl(2930, 716, 220, 340), pl(3230, 760, 770)],
      lights: orbs([240, 440], 700).concat(orbs([860, 1060], 700)).concat(orbs([1420], 644)).concat(orbs([1760, 1960, 2160], 700)).concat(orbs([2460, 2660], 700)).concat(orbs([2980], 656)).concat(orbs([3340, 3560], 700)),
      enemies: [foe('flyer', 1900, 150, 590), foe('hopper', 2520, 100), foe('flyer', 3000, 120, 620)],
      hazards: [thorn(3600, 90)]
    },
    {
      id: 7, chapter: 2, world: 'cave', name: 'Камене полце', w: 4200,
      spawn: { x: 140 }, goalX: 3960, checkpointX: 2060,
      platforms: [pl(0, 760, 680), pl(770, 760, 380), pl(1210, 700, 200, 340), pl(1470, 760, 480), pl(2020, 760, 520), pl(2620, 704, 200, 340), pl(2890, 760, 560), pl(3520, 760, 680)],
      lights: orbs([220, 420], 700).concat(orbs([820, 1000], 700)).concat(orbs([1260], 640)).concat(orbs([1540, 1740], 700)).concat(orbs([2100, 2300], 700)).concat(orbs([2670], 644)).concat(orbs([2960, 3160, 3360], 700)).concat(orbs([3600, 3800], 700)),
      enemies: [foe('walker', 2120, 140), foe('hopper', 3000, 120), foe('flyer', 3300, 160, 600)],
      hazards: [thorn(2500, 88)]
    },
    {
      id: 8, chapter: 2, world: 'cave', name: 'Чувар пећине', w: 4000, boss: true,
      spawn: { x: 140 }, goalX: 3860, checkpointX: 1480,
      platforms: [pl(0, 760, 700), pl(770, 760, 640), pl(1430, 760, 2570)],
      lights: orbs([300, 500, 900, 1100], 700).concat(orbs([1700, 1900], 700)),
      enemies: [foe('hopper', 1720, 120)],
      hazards: [],
      bosses: [{ x: 3120, y: 630, w: 130, h: 130, hp: 3, range: 400 }]
    },

    /* --- Chapter 3: Ледена земља ------------------------------------------ */
    {
      id: 9, chapter: 3, world: 'ice', name: 'Први лед', w: 3900,
      spawn: { x: 140 }, goalX: 3660, checkpointX: 1840,
      platforms: [pl(0, 760, 780), pl(870, 760, 460), pl(1400, 708, 220, 340), pl(1680, 760, 520), pl(2260, 760, 440), pl(2760, 716, 220, 340), pl(3050, 760, 850)],
      lights: orbs([260, 480], 700).concat(orbs([930, 1130], 700)).concat(orbs([1450], 648)).concat(orbs([1750, 1950], 700)).concat(orbs([2320, 2520], 700)).concat(orbs([2810], 656)).concat(orbs([3150, 3350], 700)),
      enemies: [foe('walker', 1850, 130), foe('hopper', 2400, 110)],
      hazards: [thorn(3460, 90)]
    },
    {
      id: 10, chapter: 3, world: 'ice', name: 'Ледени мост', w: 4200,
      spawn: { x: 140 }, goalX: 3960, checkpointX: 2120,
      platforms: [pl(0, 760, 680), pl(780, 760, 520), pl(1370, 700, 200, 340), pl(1630, 760, 480), pl(2180, 760, 560), pl(2810, 708, 200, 340), pl(3080, 760, 520), pl(3670, 760, 530)],
      lights: orbs([240, 420], 700).concat(orbs([860, 1060], 700)).concat(orbs([1420], 640)).concat(orbs([1700, 1900], 700)).concat(orbs([2250, 2450], 700)).concat(orbs([2860], 648)).concat(orbs([3140, 3340], 700)).concat(orbs([3740, 3920], 700)),
      enemies: [foe('flyer', 2000, 150, 610), foe('walker', 3250, 140), foe('hopper', 3800, 100)],
      hazards: [thorn(2660, 88)]
    },
    {
      id: 11, chapter: 3, world: 'ice', name: 'Чувар леда', w: 4000, boss: true,
      spawn: { x: 140 }, goalX: 3860, checkpointX: 1500,
      platforms: [pl(0, 760, 720), pl(790, 760, 620), pl(1450, 760, 2550)],
      lights: orbs([300, 520, 920, 1120], 700).concat(orbs([1750, 1950], 700)),
      enemies: [foe('flyer', 1800, 140, 590)],
      hazards: [],
      bosses: [{ x: 3140, y: 630, w: 130, h: 130, hp: 3, range: 400 }]
    },

    /* --- Chapter 4: Ватрена гора ------------------------------------------ */
    {
      id: 12, chapter: 4, world: 'desert', name: 'Топли песак', w: 4000,
      spawn: { x: 140 }, goalX: 3760, checkpointX: 1960,
      platforms: [pl(0, 760, 700), pl(780, 760, 500), pl(1350, 704, 220, 340), pl(1630, 760, 520), pl(2220, 760, 480), pl(2770, 712, 220, 340), pl(3060, 760, 940)],
      lights: orbs([240, 460], 700).concat(orbs([840, 1040], 700)).concat(orbs([1400], 644)).concat(orbs([1700, 1900], 700)).concat(orbs([2300, 2500], 700)).concat(orbs([2820], 652)).concat(orbs([3150, 3350], 700)),
      enemies: [foe('walker', 1800, 140), foe('flyer', 2400, 150, 600)],
      hazards: [thorn(3550, 90)]
    },
    {
      id: 13, chapter: 4, world: 'volcano', name: 'Дим и пепео', w: 4200,
      spawn: { x: 140 }, goalX: 3960, checkpointX: 2140,
      platforms: [pl(0, 760, 660), pl(760, 760, 500), pl(1330, 700, 200, 340), pl(1590, 760, 480), pl(2140, 760, 540), pl(2750, 700, 200, 340), pl(3020, 760, 520), pl(3610, 760, 590)],
      lights: orbs([220, 400], 700).concat(orbs([820, 1020], 700)).concat(orbs([1380], 640)).concat(orbs([1660, 1860], 700)).concat(orbs([2200, 2400], 700)).concat(orbs([2800], 640)).concat(orbs([3080, 3280], 700)).concat(orbs([3680, 3900], 700)),
      enemies: [foe('hopper', 1700, 120), foe('flyer', 2300, 160, 600), foe('walker', 3200, 150)],
      hazards: [thorn(2520, 88), thorn(3450, 88)]
    },
    {
      id: 14, chapter: 4, world: 'volcano', name: 'Чувар ватре', w: 4200, boss: true, final: true,
      spawn: { x: 140 }, goalX: 4060, checkpointX: 1560,
      platforms: [pl(0, 760, 760), pl(830, 760, 620), pl(1510, 760, 2690)],
      lights: orbs([300, 520, 960, 1160], 700).concat(orbs([1750, 1950, 2150], 700)),
      enemies: [foe('flyer', 1850, 140, 590)],
      hazards: [],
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
