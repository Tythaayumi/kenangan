/* ============================================================================
   PETUALANGAN AETHER — Game Platformer Ala Super Mario Bros
   6 World + Story, Side-Scrolling Camera, Blok ?, Pipa Hijau, Injak Musuh,
   Trampolin Jamur, Platform Bergerak, WASD (Laptop) & Analog + Jump (HP).
   ============================================================================ */
(function () {
  'use strict';

  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  if (!canvas || !ctx) return;

  var VH = 600;
  var VW = 1000;
  var FALL_ACCEL = 1120;

  // HUD Elements
  var hudLevelBadge = document.getElementById('hud-level-badge');
  var hudLevelName = document.getElementById('hud-level-name');
  var hudWorldSub = document.getElementById('hud-world-sub');
  var hudHearts = document.getElementById('hud-hearts');
  var hudCoins = document.getElementById('hud-coins');
  var hudStars = document.getElementById('hud-stars');
  var hintPill = document.getElementById('hint-pill');

  var btnRestart = document.getElementById('btn-restart');
  var btnSound = document.getElementById('btn-sound');
  var btnStory = document.getElementById('btn-story');
  var btnLevels = document.getElementById('btn-levels');

  var storyModal = document.getElementById('story-modal');
  var storyChapter = document.getElementById('story-chapter');
  var storyTitle = document.getElementById('story-title');
  var storyText = document.getElementById('story-text');
  var storyStartBtn = document.getElementById('story-start-btn');

  var winModal = document.getElementById('win-modal');
  var winEyebrow = document.getElementById('win-eyebrow');
  var winTitle = document.getElementById('win-title');
  var winStars = document.getElementById('win-stars');
  var winScoreLine = document.getElementById('win-score-line');
  var winEpilogue = document.getElementById('win-epilogue');
  var winReplayBtn = document.getElementById('win-replay-btn');
  var winNextBtn = document.getElementById('win-next-btn');

  var goModal = document.getElementById('gameover-modal');
  var goRetryBtn = document.getElementById('go-retry-btn');

  var levelsModal = document.getElementById('levels-modal');
  var levelsGrid = document.getElementById('levels-grid');
  var levelsCloseBtn = document.getElementById('levels-close-btn');
  var totalStarsLabel = document.getElementById('total-stars-label');

  var analogBase = document.getElementById('analog-base');
  var analogKnob = document.getElementById('analog-knob');
  var btnJump = document.getElementById('btn-jump');

  // ================= 6 WORLD CERITA ALA MARIO BROS =================
  var LEVELS = [
    {
      id: 1,
      world: 'WORLD 1-1',
      name: 'Padang Fajar',
      subtitle: 'Awal Petualangan',
      story: 'Mercusuar Bintang di ujung Negeri Awan padam karena kegelapan. Aether berangkat melintasi Padang Fajar! Lari, lompati pipa hijau, sundul blok (?) dari bawah, dan injak Slime Ungu dari atas!',
      epilogue: 'Bendera pertama berkibar! Padang Fajar kembali cerah dan petualangan Aether baru saja dimulai.',
      sky: ['#4fa3f7', '#8fd3fe', '#dff6ff'],
      hillColor: '#5cb85c',
      worldW: 2350,
      start: { x: 80, y: 420 },
      flagX: 2180,
      solids: [
        { x: 0, y: 510, w: 680, h: 110, kind: 'ground' },
        { x: 770, y: 510, w: 570, h: 110, kind: 'ground' },
        { x: 1440, y: 510, w: 910, h: 110, kind: 'ground' },
        { x: 250, y: 392, w: 46, h: 46, kind: 'brick' },
        { x: 296, y: 392, w: 46, h: 46, kind: 'qblock' },
        { x: 342, y: 392, w: 46, h: 46, kind: 'brick' },
        { x: 480, y: 452, w: 64, h: 58, kind: 'pipe' },
        { x: 960, y: 390, w: 46, h: 46, kind: 'qblock' },
        { x: 1006, y: 390, w: 46, h: 46, kind: 'brick' },
        { x: 1052, y: 390, w: 46, h: 46, kind: 'qblock' },
        { x: 1180, y: 440, w: 68, h: 70, kind: 'pipe' },
        { x: 1740, y: 474, w: 46, h: 36, kind: 'brick' },
        { x: 1786, y: 438, w: 46, h: 72, kind: 'brick' },
        { x: 1832, y: 402, w: 46, h: 108, kind: 'brick' },
        { x: 1878, y: 366, w: 46, h: 144, kind: 'brick' }
      ],
      movers: [],
      springs: [],
      enemies: [
        { x: 370, y: 478, minX: 220, maxX: 455, vx: 58 },
        { x: 920, y: 478, minX: 800, maxX: 1145, vx: 65 },
        { x: 1580, y: 478, minX: 1470, maxX: 1710, vx: 68 }
      ],
      coins: [
        { x: 273, y: 345 }, { x: 319, y: 345 }, { x: 365, y: 345 },
        { x: 725, y: 440 }, { x: 983, y: 338 }, { x: 1075, y: 338 },
        { x: 1390, y: 430 }, { x: 1855, y: 310 }
      ],
      stars: [
        { x: 319, y: 280 },
        { x: 1214, y: 345 },
        { x: 1901, y: 285 }
      ]
    },
    {
      id: 2,
      world: 'WORLD 1-2',
      name: 'Tebing Bata Senja',
      subtitle: 'Bukit & Jembatan Gerak',
      story: 'Matahari mulai condong ke barat di Tebing Bata Senja. Lompati jurang dan naiki platform bergerak untuk mencapai bendera kedua!',
      epilogue: 'Senja menyambut kemenanganmu di tebing kedua! Bintang-bintang mulai bermunculan di langit.',
      sky: ['#2b1e4a', '#7c3f68', '#f29f74'],
      hillColor: '#6d4c7d',
      worldW: 2550,
      start: { x: 75, y: 420 },
      flagX: 2380,
      solids: [
        { x: 0, y: 510, w: 460, h: 110, kind: 'ground' },
        { x: 555, y: 476, w: 305, h: 144, kind: 'ground' },
        { x: 960, y: 440, w: 360, h: 180, kind: 'ground' },
        { x: 1455, y: 486, w: 385, h: 134, kind: 'ground' },
        { x: 1945, y: 510, w: 605, h: 110, kind: 'ground' },
        { x: 260, y: 392, w: 46, h: 46, kind: 'qblock' },
        { x: 306, y: 392, w: 46, h: 46, kind: 'brick' },
        { x: 680, y: 355, w: 46, h: 46, kind: 'brick' },
        { x: 726, y: 355, w: 46, h: 46, kind: 'qblock' },
        { x: 1110, y: 382, w: 66, h: 58, kind: 'pipe' },
        { x: 1560, y: 366, w: 46, h: 46, kind: 'qblock' },
        { x: 1606, y: 366, w: 46, h: 46, kind: 'brick' },
        { x: 1652, y: 366, w: 46, h: 46, kind: 'qblock' },
        { x: 2060, y: 474, w: 46, h: 36, kind: 'brick' },
        { x: 2106, y: 438, w: 46, h: 72, kind: 'brick' },
        { x: 2152, y: 402, w: 46, h: 108, kind: 'brick' }
      ],
      movers: [
        { x: 1340, y: 425, w: 100, h: 22, ax: 1340, ay: 425, bx: 1340, by: 325, speed: 1.1 }
      ],
      springs: [],
      enemies: [
        { x: 650, y: 444, minX: 580, maxX: 830, vx: 65 },
        { x: 1020, y: 408, minX: 975, maxX: 1090, vx: 55 },
        { x: 1600, y: 454, minX: 1485, maxX: 1805, vx: 72 }
      ],
      coins: [
        { x: 508, y: 405 }, { x: 910, y: 365 }, { x: 1390, y: 280 },
        { x: 1583, y: 315 }, { x: 1675, y: 315 }, { x: 1892, y: 415 }
      ],
      stars: [
        { x: 749, y: 275 },
        { x: 1390, y: 225 },
        { x: 2175, y: 310 }
      ]
    },
    {
      id: 3,
      world: 'WORLD 1-3',
      name: 'Taman Trampolin',
      subtitle: 'Lompatan Super Tinggi',
      story: 'Pipa-pipa raksasa berdiri di Taman Trampolin! Injak Bantalan Trampolin biru untuk melompat tinggi melewati rintangan.',
      epilogue: 'Lompatan super keren! Taman Trampolin berhasil dilewati dengan mulus.',
      sky: ['#102542', '#1d4e89', '#4fa3d1'],
      hillColor: '#2a7f62',
      worldW: 2600,
      start: { x: 75, y: 420 },
      flagX: 2420,
      solids: [
        { x: 0, y: 510, w: 560, h: 110, kind: 'ground' },
        { x: 650, y: 360, w: 80, h: 260, kind: 'pipe' },
        { x: 730, y: 510, w: 560, h: 110, kind: 'ground' },
        { x: 1410, y: 398, w: 330, h: 222, kind: 'ground' },
        { x: 1860, y: 510, w: 740, h: 110, kind: 'ground' },
        { x: 260, y: 395, w: 46, h: 46, kind: 'qblock' },
        { x: 880, y: 388, w: 46, h: 46, kind: 'brick' },
        { x: 926, y: 388, w: 46, h: 46, kind: 'qblock' },
        { x: 972, y: 388, w: 46, h: 46, kind: 'brick' },
        { x: 1520, y: 278, w: 46, h: 46, kind: 'qblock' },
        { x: 2050, y: 395, w: 74, h: 115, kind: 'pipe' }
      ],
      movers: [],
      springs: [
        { x: 470, y: 488, w: 60, h: 22, power: 760 },
        { x: 1200, y: 488, w: 60, h: 22, power: 740 },
        { x: 1940, y: 488, w: 60, h: 22, power: 760 }
      ],
      enemies: [
        { x: 820, y: 478, minX: 750, maxX: 1150, vx: 68 },
        { x: 1500, y: 366, minX: 1435, maxX: 1710, vx: 65 },
        { x: 2200, y: 478, minX: 2145, maxX: 2360, vx: 65 }
      ],
      coins: [
        { x: 560, y: 270 }, { x: 690, y: 265 }, { x: 949, y: 335 },
        { x: 1320, y: 270 }, { x: 1543, y: 225 }, { x: 2087, y: 285 }
      ],
      stars: [
        { x: 690, y: 210 },
        { x: 1543, y: 175 },
        { x: 2087, y: 225 }
      ]
    },
    {
      id: 4,
      world: 'WORLD 1-4',
      name: 'Jembatan Awan',
      subtitle: 'Pulau Melayang',
      story: 'Aether kini berada tinggi di atas awan! Lompat dari satu jembatan bata melayang ke jembatan lainnya menuju kastil langit.',
      epilogue: 'Kamu melintasi Jembatan Awan dengan tenang! Tinggal dua dunia lagi menuju Mercusuar Bintang.',
      sky: ['#0f1e38', '#20446e', '#6598ba'],
      hillColor: '#3a6b8c',
      worldW: 2650,
      start: { x: 75, y: 420 },
      flagX: 2470,
      solids: [
        { x: 0, y: 510, w: 450, h: 110, kind: 'ground' },
        { x: 660, y: 360, w: 280, h: 36, kind: 'brick' },
        { x: 1050, y: 475, w: 380, h: 145, kind: 'ground' },
        { x: 1640, y: 340, w: 290, h: 36, kind: 'brick' },
        { x: 2040, y: 495, w: 610, h: 125, kind: 'ground' },
        { x: 770, y: 242, w: 46, h: 46, kind: 'qblock' },
        { x: 1180, y: 358, w: 46, h: 46, kind: 'qblock' },
        { x: 1226, y: 358, w: 46, h: 46, kind: 'brick' },
        { x: 2150, y: 458, w: 46, h: 37, kind: 'brick' },
        { x: 2196, y: 422, w: 46, h: 73, kind: 'brick' }
      ],
      movers: [
        { x: 485, y: 475, w: 120, h: 22, ax: 485, ay: 475, bx: 510, by: 365, speed: 1.15 },
        { x: 1470, y: 455, w: 120, h: 22, ax: 1470, ay: 455, bx: 1495, by: 345, speed: 1.15 }
      ],
      springs: [],
      enemies: [
        { x: 720, y: 328, minX: 670, maxX: 905, vx: 60 },
        { x: 1120, y: 443, minX: 1070, maxX: 1395, vx: 72 },
        { x: 1700, y: 308, minX: 1650, maxX: 1895, vx: 62 }
      ],
      coins: [
        { x: 545, y: 330 }, { x: 793, y: 300 }, { x: 1203, y: 305 },
        { x: 1530, y: 305 }, { x: 1785, y: 280 }, { x: 1985, y: 365 }
      ],
      stars: [
        { x: 545, y: 270 },
        { x: 1203, y: 255 },
        { x: 1785, y: 220 }
      ]
    },
    {
      id: 5,
      world: 'WORLD 1-5',
      name: 'Negeri Salju',
      subtitle: 'Desa Musim Dingin',
      story: 'Salju turun lembut di dunia kelima! Jelajahi perbukitan salju, naiki jembatan bergerak, dan kumpulkan semua bintang rahasia.',
      epilogue: 'Desa Salju kembali bercahaya! Gerbang Puncak Mercusuar Bintang kini terbuka di depanmu.',
      sky: ['#101830', '#233b63', '#7ab6d9'],
      hillColor: '#5c8fb3',
      worldW: 2700,
      start: { x: 75, y: 420 },
      flagX: 2520,
      solids: [
        { x: 0, y: 510, w: 390, h: 110, kind: 'ground' },
        { x: 465, y: 492, w: 465, h: 128, kind: 'snow' },
        { x: 1275, y: 462, w: 450, h: 158, kind: 'snow' },
        { x: 2050, y: 492, w: 650, h: 128, kind: 'ground' },
        { x: 640, y: 375, w: 46, h: 46, kind: 'qblock' },
        { x: 686, y: 375, w: 46, h: 46, kind: 'qblock' },
        { x: 1450, y: 342, w: 46, h: 46, kind: 'brick' },
        { x: 1496, y: 342, w: 46, h: 46, kind: 'qblock' },
        { x: 2210, y: 434, w: 64, h: 58, kind: 'pipe' }
      ],
      movers: [
        { x: 960, y: 465, w: 120, h: 22, ax: 960, ay: 465, bx: 1125, by: 445, speed: 1.05 },
        { x: 1760, y: 438, w: 120, h: 22, ax: 1760, ay: 438, bx: 1915, by: 405, speed: 1.15 }
      ],
      springs: [
        { x: 1620, y: 440, w: 58, h: 22, power: 710 }
      ],
      enemies: [
        { x: 560, y: 460, minX: 485, maxX: 890, vx: 72 },
        { x: 1360, y: 430, minX: 1300, maxX: 1585, vx: 72 },
        { x: 2320, y: 460, minX: 2290, maxX: 2475, vx: 68 }
      ],
      coins: [
        { x: 663, y: 320 }, { x: 1080, y: 395 }, { x: 1519, y: 285 },
        { x: 1850, y: 350 }, { x: 2242, y: 365 }
      ],
      stars: [
        { x: 686, y: 270 },
        { x: 1496, y: 235 },
        { x: 1860, y: 275 }
      ]
    },
    {
      id: 6,
      world: 'WORLD 1-6',
      name: 'Puncak Mercusuar Bintang',
      subtitle: 'Babak Terakhir',
      story: 'Inilah babak terakhir! Lewati pipa raksasa, trampolin, dan jembatan melayang untuk mencapai Tiang Bendera Mercusuar Bintang dan menyalakan kembali langit malam!',
      epilogue: 'SELAMAT! Mercusuar Bintang menyala terang kembali! Negeri Awan bersinar penuh bintang berkat petualanganmu. Terima kasih sudah bermain ✦',
      sky: ['#0b0f26', '#211c4d', '#5d346b'],
      hillColor: '#3e2d66',
      worldW: 2900,
      start: { x: 75, y: 420 },
      flagX: 2720,
      solids: [
        { x: 0, y: 510, w: 430, h: 110, kind: 'ground' },
        { x: 525, y: 482, w: 370, h: 138, kind: 'snow' },
        { x: 1030, y: 365, w: 76, h: 255, kind: 'pipe' },
        { x: 1106, y: 492, w: 430, h: 128, kind: 'ground' },
        { x: 1800, y: 345, w: 290, h: 36, kind: 'brick' },
        { x: 2255, y: 492, w: 645, h: 128, kind: 'ground' },
        { x: 650, y: 362, w: 46, h: 46, kind: 'qblock' },
        { x: 1250, y: 375, w: 46, h: 46, kind: 'brick' },
        { x: 1296, y: 375, w: 46, h: 46, kind: 'qblock' },
        { x: 1342, y: 375, w: 46, h: 46, kind: 'brick' },
        { x: 2380, y: 456, w: 46, h: 36, kind: 'brick' },
        { x: 2426, y: 420, w: 46, h: 72, kind: 'brick' },
        { x: 2472, y: 384, w: 46, h: 108, kind: 'brick' },
        { x: 2518, y: 348, w: 46, h: 144, kind: 'brick' }
      ],
      movers: [
        { x: 1585, y: 470, w: 125, h: 22, ax: 1585, ay: 470, bx: 1625, by: 350, speed: 1.15 },
        { x: 2110, y: 360, w: 115, h: 22, ax: 2110, ay: 360, bx: 2110, by: 462, speed: 1.2 }
      ],
      springs: [
        { x: 810, y: 460, w: 60, h: 22, power: 770 }
      ],
      enemies: [
        { x: 620, y: 450, minX: 550, maxX: 785, vx: 72 },
        { x: 1180, y: 460, minX: 1120, maxX: 1500, vx: 78 },
        { x: 1860, y: 313, minX: 1810, maxX: 2055, vx: 68 }
      ],
      coins: [
        { x: 475, y: 410 }, { x: 960, y: 270 }, { x: 1319, y: 320 },
        { x: 1665, y: 300 }, { x: 1945, y: 280 }, { x: 2165, y: 305 }
      ],
      stars: [
        { x: 1068, y: 215 },
        { x: 1665, y: 235 },
        { x: 2541, y: 265 }
      ]
    }
  ];

  // ================= STATE =================
  var SAVE_KEY = 'aether-mario-adventure-v1';
  var progress = loadProgress();
  var levelIdx = Math.min(progress.unlocked - 1, LEVELS.length - 1);
  var lv = LEVELS[levelIdx];

  var state = 'paused'; // 'paused' | 'play' | 'win' | 'gameover'
  var winTimer = null;
  var player = {
    x: 80, y: 420, w: 32, h: 40,
    vx: 0, vy: 0, facing: 1,
    grounded: false,
    coyote: 0, jumpBuf: 0, jumpHeld: false,
    invuln: 0, runAnim: 0, squashX: 1, squashY: 1
  };
  var hearts = 3;
  var coinsCollected = 0;
  var score = 0;

  var solids = [];
  var movers = [];
  var enemies = [];
  var coins = [];
  var stars = [];
  var particles = [];
  var popups = [];
  var flagY = 0;

  var camX = 0;
  var view = { scale: 1, cw: 1000, ch: 600 };
  var input = { left: false, right: false, down: false, analogX: 0, analogY: 0 };
  var soundOn = true;
  var audioCtx = null;
  var lastTime = 0;
  var elapsed = 0;

  // Browser-safe rounded rectangle helper (kompatibel di semua HP lama/baru)
  function drawRoundRect(x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    var rad = Array.isArray(r) ? r[0] : (r || 0);
    rad = Math.min(rad, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function clearInputs() {
    input.left = false;
    input.right = false;
    input.down = false;
    input.analogX = 0;
    input.analogY = 0;
    player.jumpHeld = false;
    if (analogBase) analogBase.classList.remove('is-active');
    if (analogKnob) analogKnob.style.transform = 'translate3d(0,0,0)';
    if (btnJump) btnJump.classList.remove('is-pressed');
  }

  function loadProgress() {
    try {
      var raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (raw && typeof raw.unlocked === 'number' && Array.isArray(raw.stars)) return raw;
    } catch (e) {}
    return { unlocked: 1, stars: [0, 0, 0, 0, 0, 0] };
  }
  function saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) {}
  }

  // ================= RETRO WEB AUDIO SFX =================
  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    var ac = ensureAudio();
    if (!ac) return;
    var now = ac.currentTime;
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol || 0.09, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function sfxJump() { tone(260, 0.16, 'square', 0.07, 620); }
  function sfxCoin() { tone(987.8, 0.08, 'square', 0.07); setTimeout(function () { tone(1318.5, 0.18, 'square', 0.07); }, 65); }
  function sfxStar() { [659, 880, 1175].forEach(function (f, i) { setTimeout(function () { tone(f, 0.16, 'triangle', 0.11); }, i * 55); }); }
  function sfxStomp() { tone(190, 0.12, 'sawtooth', 0.09, 440); }
  function sfxSpring() { tone(200, 0.24, 'triangle', 0.12, 760); }
  function sfxHit() { tone(260, 0.26, 'sawtooth', 0.09, 95); }
  function sfxWin() { [523, 659, 784, 1046, 1318].forEach(function (f, i) { setTimeout(function () { tone(f, 0.26, 'triangle', 0.11); }, i * 85); }); }

  // ================= RESIZE =================
  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.cw = Math.max(300, rect.width);
    view.ch = Math.max(240, rect.height);
    canvas.width = Math.floor(view.cw * dpr);
    canvas.height = Math.floor(view.ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    view.scale = view.ch / VH;
    VW = view.cw / view.scale;
  }

  // ================= LEVEL LOADER =================
  function loadLevel(idx, showStory) {
    if (winTimer) { clearTimeout(winTimer); winTimer = null; }
    clearInputs();
    if (winModal) winModal.classList.remove('is-open');
    if (goModal) goModal.classList.remove('is-open');

    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    lv = LEVELS[levelIdx];
    hearts = 3;
    coinsCollected = 0;
    score = 0;
    flagY = 0;
    particles = [];
    popups = [];

    solids = lv.solids.map(function (s) {
      return { x: s.x, y: s.y, w: s.w, h: s.h, kind: s.kind, used: false, bump: 0 };
    });
    movers = lv.movers.map(function (m) {
      return { x: m.x, y: m.y, w: m.w, h: m.h, ax: m.ax, ay: m.ay, bx: m.bx, by: m.by, speed: m.speed, phase: 0, dx: 0, dy: 0 };
    });
    enemies = lv.enemies.map(function (e) {
      return { x: e.x, y: e.y, w: 34, h: 32, minX: e.minX, maxX: e.maxX, vx: e.vx, alive: true, squash: 0 };
    });
    coins = lv.coins.map(function (c) { return { x: c.x, y: c.y, taken: false }; });
    stars = lv.stars.map(function (s) { return { x: s.x, y: s.y, taken: false }; });

    respawnPlayer();

    if (hudLevelBadge) hudLevelBadge.textContent = lv.world;
    if (hudLevelName) hudLevelName.textContent = lv.name;
    if (hudWorldSub) hudWorldSub.textContent = lv.subtitle;
    updateHud();

    if (showStory) {
      state = 'paused';
      openStoryModal();
    } else {
      state = 'play';
    }
  }

  function respawnPlayer() {
    player.x = lv.start.x;
    player.y = lv.start.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.grounded = false;
    player.coyote = 0;
    player.jumpBuf = 0;
    player.invuln = 1.1;
    player.squashX = 1;
    player.squashY = 1;
    camX = 0;
  }

  function updateHud() {
    if (hudHearts) hudHearts.textContent = '♥'.repeat(Math.max(0, hearts)) + '♡'.repeat(Math.max(0, 3 - hearts));
    if (hudCoins) hudCoins.textContent = '🪙 ' + coinsCollected;
    var sc = stars.filter(function (s) { return s.taken; }).length;
    if (hudStars) hudStars.textContent = '★ ' + sc + '/3';
  }

  // ================= MODALS =================
  function openStoryModal() {
    clearInputs();
    storyChapter.textContent = lv.world + ' • NEGERI AWAN';
    storyTitle.textContent = lv.name;
    storyText.textContent = lv.story;
    storyModal.classList.add('is-open');
  }

  function openWinModal(earnedStars) {
    clearInputs();
    var isFinal = levelIdx === LEVELS.length - 1;
    winEyebrow.textContent = isFinal ? 'SEMUA WORLD SELESAI!' : lv.world + ' CLEAR!';
    winTitle.textContent = lv.name + ' Selesai';
    winStars.textContent = '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
    winScoreLine.textContent = 'Koin: ' + coinsCollected + '  •  Skor: ' + score;
    winEpilogue.textContent = lv.epilogue;
    winNextBtn.textContent = isFinal ? 'Main dari World 1-1 ✦' : 'Lanjut ke ' + LEVELS[levelIdx + 1].world + ' →';
    winModal.classList.add('is-open');
  }

  function openLevelsModal() {
    clearInputs();
    levelsGrid.innerHTML = '';
    var totalS = 0;
    LEVELS.forEach(function (item, idx) {
      var earned = progress.stars[idx] || 0;
      totalS += earned;
      var unlocked = idx < progress.unlocked;
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'level-tile' + (idx === levelIdx ? ' is-current' : '');
      tile.disabled = !unlocked;
      tile.innerHTML =
        '<div class="level-tile-top"><span>' + item.world + '</span><span>' +
        (unlocked ? ('★'.repeat(earned) + '☆'.repeat(3 - earned)) : '🔒 Terkunci') +
        '</span></div>' +
        '<div class="level-tile-name">' + item.name + '</div>' +
        '<div class="level-tile-sub">' + item.subtitle + '</div>';
      if (unlocked) {
        tile.addEventListener('click', function () {
          levelsModal.classList.remove('is-open');
          loadLevel(idx, true);
        });
      }
      levelsGrid.appendChild(tile);
    });
    totalStarsLabel.textContent = totalS + ' / ' + (LEVELS.length * 3);
    levelsModal.classList.add('is-open');
  }

  // ================= PARTICLES & POPUPS =================
  function burst(x, y, color, n) {
    for (var i = 0; i < (n || 12); i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 60 + Math.random() * 170;
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, r: 2.5 + Math.random() * 3, life: 0.55 + Math.random() * 0.35, color: color });
    }
  }
  function addPopup(x, y, text, color) {
    popups.push({ x: x, y: y, text: text, color: color || '#ffe8a8', life: 0.9 });
  }

  function damagePlayer() {
    if (player.invuln > 0 || state !== 'play') return;
    hearts -= 1;
    sfxHit();
    burst(player.x + player.w / 2, player.y + player.h / 2, '#ff5c77', 18);
    updateHud();
    if (hearts <= 0) {
      state = 'gameover';
      clearInputs();
      goModal.classList.add('is-open');
    } else {
      player.invuln = 1.6;
      player.vy = -330;
      player.vx = -player.facing * 180;
    }
  }

  // ================= GAME UPDATE =================
  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function step(dt) {
    elapsed += dt;

    // Update platform bergerak
    for (var mi = 0; mi < movers.length; mi++) {
      var m = movers[mi];
      var ox = m.x, oy = m.y;
      m.phase += dt * m.speed;
      var f = 0.5 - 0.5 * Math.cos(m.phase);
      m.x = m.ax + (m.bx - m.ax) * f;
      m.y = m.ay + (m.by - m.ay) * f;
      m.dx = m.x - ox;
      m.dy = m.y - oy;
    }

    // Animasi pantul blok saat disundul
    for (var si = 0; si < solids.length; si++) {
      if (solids[si].bump > 0) solids[si].bump = Math.max(0, solids[si].bump - dt * 65);
    }

    // Input gerak kiri/kanan (WASD / Panah / Virtual Analog)
    var moveX = input.analogX;
    if (input.left) moveX -= 1;
    if (input.right) moveX += 1;
    moveX = Math.max(-1, Math.min(1, moveX));

    if (Math.abs(moveX) > 0.08) {
      player.facing = moveX > 0 ? 1 : -1;
      if (hintPill) hintPill.classList.add('is-hidden');
    }

    var maxRun = 225;
    var accel = player.grounded ? 1300 : 860;
    var slowDown = player.grounded ? 0.78 : 0.93;

    if (Math.abs(moveX) > 0.06) {
      player.vx += moveX * accel * dt;
      if (Math.abs(player.vx) > maxRun) {
        player.vx = Math.sign(player.vx) * maxRun;
      }
    } else {
      player.vx *= Math.pow(slowDown, dt * 60);
      if (Math.abs(player.vx) < 4) player.vx = 0;
    }

    // Lompat tinggi/pendek sesuai lama tombol ditahan
    var fallRate = FALL_ACCEL;
    if (player.vy < 0 && !player.jumpHeld) fallRate = FALL_ACCEL * 1.85;
    if (input.down || input.analogY > 0.65) fallRate = FALL_ACCEL * 1.45;
    player.vy = Math.min(820, player.vy + fallRate * dt);

    if (player.coyote > 0) player.coyote = Math.max(0, player.coyote - dt);
    if (player.jumpBuf > 0) player.jumpBuf = Math.max(0, player.jumpBuf - dt);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);

    var allBoxes = solids.concat(movers);

    // Gerak X & cek tabrakan samping
    player.x += player.vx * dt;
    if (player.x < 0) { player.x = 0; player.vx = 0; }
    if (player.x + player.w > lv.worldW) { player.x = lv.worldW - player.w; player.vx = 0; }

    for (var i = 0; i < allBoxes.length; i++) {
      var b = allBoxes[i];
      if (aabb(player, b)) {
        if (player.vx > 0) { player.x = b.x - player.w; player.vx = 0; }
        else if (player.vx < 0) { player.x = b.x + b.w; player.vx = 0; }
      }
    }

    // Gerak Y & cek pijakan / sundulan blok
    var wasGrounded = player.grounded;
    player.grounded = false;
    player.y += player.vy * dt;

    for (var j = 0; j < allBoxes.length; j++) {
      var box = allBoxes[j];
      var isMover = typeof box.dx === 'number';
      var stickCheck = isMover && wasGrounded && player.vy >= 0 &&
        player.x + player.w > box.x && player.x < box.x + box.w &&
        Math.abs((player.y + player.h) - box.y) <= 8;

      if (aabb(player, box) || stickCheck) {
        if (player.vy >= 0) {
          player.y = box.y - player.h;
          if (!wasGrounded && player.vy > 220) {
            player.squashX = 1.2; player.squashY = 0.82;
          }
          player.vy = 0;
          player.grounded = true;
          player.coyote = 0.13;
          if (isMover) {
            player.x = Math.max(0, Math.min(lv.worldW - player.w, player.x + box.dx));
          }
        } else if (player.vy < 0) {
          player.y = box.y + box.h;
          player.vy = 40;
          if (box.kind === 'qblock' && !box.used) {
            box.used = true;
            box.bump = 12;
            coinsCollected += 1;
            score += 100;
            sfxCoin();
            burst(box.x + box.w / 2, box.y, '#ffe066', 12);
            addPopup(box.x + box.w / 2, box.y - 12, '+100 🪙', '#ffe066');
            updateHud();
          } else if (box.kind === 'brick') {
            box.bump = 7;
            tone(160, 0.06, 'square', 0.05);
          }
        }
      }
    }

    // Eksekusi lompat (responsif dengan coyote-time & jump-buffer)
    if (player.jumpBuf > 0 && (player.grounded || player.coyote > 0)) {
      player.vy = -565;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuf = 0;
      player.squashX = 0.84;
      player.squashY = 1.2;
      sfxJump();
      burst(player.x + player.w / 2, player.y + player.h, '#ffe8a8', 7);
    }

    // Bantalan Trampolin
    for (var sp = 0; sp < lv.springs.length; sp++) {
      var pad = lv.springs[sp];
      if (aabb(player, pad) && player.vy >= 0) {
        player.y = pad.y - player.h;
        player.vy = -pad.power;
        player.grounded = false;
        player.squashX = 0.8;
        player.squashY = 1.26;
        sfxSpring();
        burst(pad.x + pad.w / 2, pad.y, '#48e5ff', 14);
        addPopup(pad.x + pad.w / 2, pad.y - 16, 'BOING!', '#48e5ff');
      }
    }

    // Animasi lari & pulihkan squash-stretch
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);
    if (player.grounded && Math.abs(player.vx) > 15) {
      player.runAnim += dt * Math.abs(player.vx) * 0.055;
    }

    // Ambil Koin
    for (var ci = 0; ci < coins.length; ci++) {
      var c = coins[ci];
      if (!c.taken && Math.hypot(player.x + player.w / 2 - c.x, player.y + player.h / 2 - c.y) < 28) {
        c.taken = true;
        coinsCollected += 1;
        score += 50;
        sfxCoin();
        burst(c.x, c.y, '#ffe066', 8);
        updateHud();
      }
    }

    // Ambil 3 Bintang Rahasia
    for (var sti = 0; sti < stars.length; sti++) {
      var st = stars[sti];
      if (!st.taken && Math.hypot(player.x + player.w / 2 - st.x, player.y + player.h / 2 - st.y) < 32) {
        st.taken = true;
        score += 300;
        sfxStar();
        burst(st.x, st.y, '#ffd166', 18);
        addPopup(st.x, st.y - 14, '★ +300', '#ffd166');
        updateHud();
      }
    }

    // Musuh Patroli (injak dari atas ala Mario!)
    for (var ei = 0; ei < enemies.length; ei++) {
      var en = enemies[ei];
      if (!en.alive) {
        if (en.squash > 0) en.squash = Math.max(0, en.squash - dt * 2.5);
        continue;
      }
      en.x += en.vx * dt;
      if (en.x < en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); }
      if (en.x + en.w > en.maxX) { en.x = en.maxX - en.w; en.vx = -Math.abs(en.vx); }

      if (aabb(player, en)) {
        var stomping = player.vy > 0 && (player.y + player.h) <= en.y + en.h * 0.62;
        if (stomping) {
          en.alive = false;
          en.squash = 1;
          player.vy = -410;
          score += 200;
          sfxStomp();
          burst(en.x + en.w / 2, en.y + en.h / 2, '#b388ff', 14);
          addPopup(en.x + en.w / 2, en.y - 10, '+200', '#d8b4fe');
        } else {
          damagePlayer();
        }
      }
    }

    // Jatuh ke jurang
    if (player.y > VH + 80) {
      hearts -= 1;
      sfxHit();
      updateHud();
      if (hearts <= 0) {
        state = 'gameover';
        clearInputs();
        goModal.classList.add('is-open');
      } else {
        respawnPlayer();
      }
      return;
    }

    // Sentuh Tiang Bendera Finish!
    if (player.x + player.w >= lv.flagX - 10) {
      handleWin();
      return;
    }

    // Kamera side-scrolling halus
    var targetCam = player.x - VW * 0.36;
    targetCam = Math.max(0, Math.min(Math.max(0, lv.worldW - VW), targetCam));
    camX += (targetCam - camX) * Math.min(1, dt * 7.5);
  }

  function handleWin() {
    if (state === 'win') return;
    state = 'win';
    clearInputs();
    score += 500;
    sfxWin();
    burst(lv.flagX, 220, '#ffd166', 28);
    burst(lv.flagX, 260, '#48e5ff', 22);

    var earned = stars.filter(function (s) { return s.taken; }).length;
    if (earned === 0) earned = 1;
    if (earned > (progress.stars[levelIdx] || 0)) progress.stars[levelIdx] = earned;
    if (levelIdx + 2 > progress.unlocked && levelIdx + 1 < LEVELS.length) progress.unlocked = levelIdx + 2;
    saveProgress();

    winTimer = setTimeout(function () { openWinModal(earned); }, 650);
  }

  // ================= RENDERING =================
  function drawStar(x, y, r, fill) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.45;
      var ang = (i * Math.PI) / 5 - Math.PI / 2;
      var px = x + Math.cos(ang) * rad;
      var py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawHero(p) {
    if (p.invuln > 0 && Math.floor(elapsed * 16) % 2 === 0) return;
    ctx.save();
    var cx = p.x + p.w / 2;
    var by = p.y + p.h;
    ctx.translate(cx, by);
    ctx.scale(p.facing * p.squashX, p.squashY);

    var stride = p.grounded ? Math.sin(p.runAnim) * 5 : 4;
    ctx.fillStyle = '#3b2417';
    drawRoundRect(-10 + stride, -9, 9, 9, 4); ctx.fill();
    drawRoundRect(1 - stride, -9, 9, 9, 4); ctx.fill();

    ctx.fillStyle = '#2b6cb0';
    drawRoundRect(-11, -24, 22, 17, 6); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-7, -21, 3.5, 3.5);
    ctx.fillRect(3.5, -21, 3.5, 3.5);

    ctx.fillStyle = '#ffe0bd';
    ctx.beginPath(); ctx.arc(0, -30, 11, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath(); ctx.arc(4.5, -31, 2.2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(0, -34, 11.5, Math.PI, 0); ctx.fill();
    ctx.fillRect(-10, -35, 24, 4.5);
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath(); ctx.arc(2, -39, 3, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function render(nowMs) {
    var dt = lastTime ? Math.min(0.035, (nowMs - lastTime) / 1000) : 0.016;
    lastTime = nowMs;

    if (state === 'play') step(dt);
    if (state === 'win') flagY = Math.min(220, flagY + dt * 260);

    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var pt = particles[pi];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 380 * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(pi, 1);
    }
    for (var qi = popups.length - 1; qi >= 0; qi--) {
      popups[qi].y -= 36 * dt; popups[qi].life -= dt;
      if (popups[qi].life <= 0) popups.splice(qi, 1);
    }

    var sky = ctx.createLinearGradient(0, 0, 0, view.ch);
    sky.addColorStop(0, lv.sky[0]);
    sky.addColorStop(0.6, lv.sky[1]);
    sky.addColorStop(1, lv.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, view.cw, view.ch);

    ctx.save();
    ctx.scale(view.scale, view.scale);

    // Awan & Bukit Parallax
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (var cl = 0; cl < 7; cl++) {
      var cx = ((cl * 310 - camX * 0.25) % (VW + 360) + (VW + 360)) % (VW + 360) - 160;
      var cy = 75 + (cl % 3) * 58;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy - 10, 32, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = lv.hillColor;
    ctx.globalAlpha = 0.28;
    for (var hl = 0; hl < 6; hl++) {
      var hx = ((hl * 420 - camX * 0.4) % (VW + 500) + (VW + 500)) % (VW + 500) - 220;
      ctx.beginPath();
      ctx.arc(hx, VH + 20, 170, Math.PI, 0);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(-camX, 0);

    // Tanah, Salju, Bata, Blok ?, Pipa Hijau
    for (var i = 0; i < solids.length; i++) {
      var s = solids[i];
      var by = s.y - s.bump;
      if (s.kind === 'ground') {
        ctx.fillStyle = '#8d5524';
        ctx.fillRect(s.x, by, s.w, s.h);
        ctx.fillStyle = '#38b000';
        ctx.fillRect(s.x, by, s.w, 16);
        ctx.fillStyle = '#70e000';
        ctx.fillRect(s.x, by, s.w, 5);
      } else if (s.kind === 'snow') {
        ctx.fillStyle = '#6c7a96';
        ctx.fillRect(s.x, by, s.w, s.h);
        ctx.fillStyle = '#e8f4fc';
        ctx.fillRect(s.x, by, s.w, 15);
      } else if (s.kind === 'brick') {
        ctx.fillStyle = '#c85a32';
        ctx.fillRect(s.x, by, s.w, s.h);
        ctx.strokeStyle = '#6e2c14';
        ctx.lineWidth = 2;
        ctx.strokeRect(s.x + 1, by + 1, s.w - 2, s.h - 2);
        ctx.beginPath();
        ctx.moveTo(s.x, by + s.h / 2); ctx.lineTo(s.x + s.w, by + s.h / 2);
        ctx.moveTo(s.x + s.w / 2, by); ctx.lineTo(s.x + s.w / 2, by + s.h / 2);
        ctx.stroke();
      } else if (s.kind === 'qblock') {
        ctx.fillStyle = s.used ? '#7d6b5d' : '#ffb703';
        drawRoundRect(s.x, by, s.w, s.h, 6); ctx.fill();
        ctx.strokeStyle = s.used ? '#4a3f35' : '#9c5c00';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        if (!s.used) {
          ctx.fillStyle = '#fff9db';
          ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', s.x + s.w / 2, by + s.h / 2 + 1);
        }
      } else if (s.kind === 'pipe') {
        ctx.fillStyle = '#2b9348';
        ctx.fillRect(s.x + 5, by + 22, s.w - 10, s.h - 22);
        ctx.fillStyle = '#55a630';
        ctx.fillRect(s.x + 10, by + 22, 10, s.h - 22);
        ctx.fillStyle = '#2b9348';
        ctx.fillRect(s.x, by, s.w, 24);
        ctx.fillStyle = '#80b918';
        ctx.fillRect(s.x + 6, by + 3, 12, 18);
        ctx.strokeStyle = '#134611';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(s.x, by, s.w, 24);
        ctx.strokeRect(s.x + 5, by + 24, s.w - 10, s.h - 24);
      }
    }

    // Platform Bergerak
    for (var mi = 0; mi < movers.length; mi++) {
      var m = movers[mi];
      ctx.fillStyle = '#3b4d7a';
      drawRoundRect(m.x, m.y, m.w, m.h, 7); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(m.x + 4, m.y, m.w - 8, 5);
    }

    // Bantalan Trampolin
    for (var sp = 0; sp < lv.springs.length; sp++) {
      var pad = lv.springs[sp];
      ctx.fillStyle = '#134e6f';
      drawRoundRect(pad.x, pad.y + 6, pad.w, pad.h - 6, 4); ctx.fill();
      ctx.fillStyle = '#48e5ff';
      drawRoundRect(pad.x - 2, pad.y, pad.w + 4, 9, 4); ctx.fill();
    }

    // Tiang Bendera Finish
    var fx = lv.flagX;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(fx, 185, 7, 325);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(fx + 3.5, 182, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5c77';
    ctx.beginPath();
    ctx.moveTo(fx + 7, 195 + flagY);
    ctx.lineTo(fx + 76, 218 + flagY);
    ctx.lineTo(fx + 7, 242 + flagY);
    ctx.closePath();
    ctx.fill();
    drawStar(fx + 30, 218 + flagY, 8, '#fff7d6');

    // Koin
    for (var ci = 0; ci < coins.length; ci++) {
      var c = coins[ci];
      if (c.taken) continue;
      var cw = Math.max(4, Math.abs(Math.cos(elapsed * 4.2 + ci)) * 12);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(c.x, c.y, cw, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c97b00'; ctx.lineWidth = 2; ctx.stroke();
    }

    // Bintang Rahasia
    for (var sti = 0; sti < stars.length; sti++) {
      var st = stars[sti];
      if (st.taken) continue;
      var bob = Math.sin(elapsed * 3.2 + sti) * 5;
      drawStar(st.x, st.y + bob, 16, '#ffd166');
    }

    // Musuh Patroli
    for (var ei = 0; ei < enemies.length; ei++) {
      var en = enemies[ei];
      if (!en.alive && en.squash <= 0) continue;
      ctx.save();
      var eh = en.alive ? en.h : en.h * 0.35;
      var ey = en.y + (en.h - eh);
      ctx.fillStyle = '#7b2cbf';
      drawRoundRect(en.x, ey, en.w, eh, 10);
      ctx.fill();
      if (en.alive) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(en.x + 11, ey + 13, 4, 0, Math.PI * 2); ctx.arc(en.x + 23, ey + 13, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111';
        var look = en.vx > 0 ? 1.5 : -1.5;
        ctx.beginPath(); ctx.arc(en.x + 11 + look, ey + 13, 2, 0, Math.PI * 2); ctx.arc(en.x + 23 + look, ey + 13, 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    drawHero(player);

    for (var pi2 = 0; pi2 < particles.length; pi2++) {
      var p2 = particles[pi2];
      ctx.globalAlpha = Math.max(0, p2.life);
      ctx.fillStyle = p2.color;
      ctx.beginPath(); ctx.arc(p2.x, p2.y, p2.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (var qi2 = 0; qi2 < popups.length; qi2++) {
      var pp = popups[qi2];
      ctx.globalAlpha = Math.max(0, pp.life);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
    ctx.restore();
    requestAnimationFrame(render);
  }

  // ================= CONTROLS (WASD + MOBILE ANALOG & JUMP) =================
  function triggerJumpDown() {
    ensureAudio();
    if (state !== 'play') return;
    player.jumpBuf = 0.14;
    player.jumpHeld = true;
  }
  function triggerJumpUp() {
    player.jumpHeld = false;
  }

  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearInputs();
  });

  window.addEventListener('keydown', function (e) {
    if (storyModal.classList.contains('is-open') || winModal.classList.contains('is-open') || goModal.classList.contains('is-open')) return;
    var k = e.key.toLowerCase();
    if (k === 'a' || e.key === 'ArrowLeft') input.left = true;
    else if (k === 'd' || e.key === 'ArrowRight') input.right = true;
    else if (k === 's' || e.key === 'ArrowDown') input.down = true;
    else if (k === 'w' || e.key === 'ArrowUp' || e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) triggerJumpDown();
    } else if (k === 'r') {
      loadLevel(levelIdx, false);
    }
  });

  window.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'a' || e.key === 'ArrowLeft') input.left = false;
    else if (k === 'd' || e.key === 'ArrowRight') input.right = false;
    else if (k === 's' || e.key === 'ArrowDown') input.down = false;
    else if (k === 'w' || e.key === 'ArrowUp' || e.code === 'Space') triggerJumpUp();
  });

  // Virtual Analog Joystick (HP)
  if (analogBase && analogKnob) {
    var analogPid = null;
    var maxR = 36;

    function updateAnalog(cx, cy) {
      var rect = analogBase.getBoundingClientRect();
      var dx = cx - (rect.left + rect.width * 0.5);
      var dy = cy - (rect.top + rect.height * 0.5);
      var d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      analogKnob.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      input.analogX = Math.abs(dx) < 5 ? 0 : dx / maxR;
      input.analogY = Math.abs(dy) < 5 ? 0 : dy / maxR;
    }
    function resetAnalog() {
      analogPid = null;
      analogBase.classList.remove('is-active');
      analogKnob.style.transform = 'translate3d(0,0,0)';
      input.analogX = 0; input.analogY = 0;
    }

    analogBase.addEventListener('pointerdown', function (e) {
      e.stopPropagation(); ensureAudio();
      analogPid = e.pointerId;
      analogBase.classList.add('is-active');
      if (analogBase.setPointerCapture) { try { analogBase.setPointerCapture(e.pointerId); } catch (err) {} }
      updateAnalog(e.clientX, e.clientY);
    });
    analogBase.addEventListener('pointermove', function (e) {
      if (e.pointerId !== analogPid) return;
      e.stopPropagation();
      updateAnalog(e.clientX, e.clientY);
    });
    analogBase.addEventListener('pointerup', function (e) { if (e.pointerId === analogPid) resetAnalog(); });
    analogBase.addEventListener('pointercancel', function (e) { if (e.pointerId === analogPid) resetAnalog(); });
  }

  // Tombol JUMP (HP)
  if (btnJump) {
    btnJump.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      btnJump.classList.add('is-pressed');
      triggerJumpDown();
    });
    var endJump = function () { btnJump.classList.remove('is-pressed'); triggerJumpUp(); };
    btnJump.addEventListener('pointerup', endJump);
    btnJump.addEventListener('pointercancel', endJump);
    btnJump.addEventListener('pointerleave', endJump);
  }

  // UI Buttons
  if (btnRestart) btnRestart.addEventListener('click', function () { loadLevel(levelIdx, false); });
  if (btnSound) btnSound.addEventListener('click', function () { soundOn = !soundOn; btnSound.textContent = soundOn ? '🔊' : '🔇'; });
  if (btnStory) btnStory.addEventListener('click', function () { state = 'paused'; openStoryModal(); });
  if (btnLevels) btnLevels.addEventListener('click', openLevelsModal);
  if (levelsCloseBtn) levelsCloseBtn.addEventListener('click', function () { levelsModal.classList.remove('is-open'); });
  if (storyStartBtn) storyStartBtn.addEventListener('click', function () {
    ensureAudio();
    storyModal.classList.remove('is-open');
    state = 'play';
  });
  if (winReplayBtn) winReplayBtn.addEventListener('click', function () {
    winModal.classList.remove('is-open');
    loadLevel(levelIdx, false);
  });
  if (winNextBtn) winNextBtn.addEventListener('click', function () {
    winModal.classList.remove('is-open');
    loadLevel(levelIdx + 1 < LEVELS.length ? levelIdx + 1 : 0, true);
  });
  if (goRetryBtn) goRetryBtn.addEventListener('click', function () {
    goModal.classList.remove('is-open');
    loadLevel(levelIdx, false);
  });

  window.addEventListener('resize', resize);
  resize();
  loadLevel(levelIdx, true);
  requestAnimationFrame(render);
})();
