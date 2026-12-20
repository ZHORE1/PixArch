'use strict';
const ASSETS = {
  player: {
    key: 'player', path: 'assets/character/tilemap-characters_packed.png',
    frameWidth: 24, frameHeight: 24,
    idle: [0], walk: [0, 1], jump: 1,
    body: { w: 12, h: 18, offsetX: 6, offsetY: 5 }
  },
  tiles: { key: 'tiles', path: 'assets/environment/tilemap_packed.png', frameWidth: 18, frameHeight: 18 },
  backgrounds: { key: 'bg', path: 'assets/environment/tilemap-backgrounds_packed.png', frameWidth: 24, frameHeight: 24 },
  coin: { key: 'coin', path: 'assets/items/coin.png', frameWidth: 18, frameHeight: 18, frames: [0, 1] },
  flag: { key: 'flag', path: 'assets/items/flag.png' },
  spike: { key: 'spike', path: 'assets/obstacles/spike.png' }
};

const TILE_FRAMES = {
  groundTop:  { l: 20,  m: [21, 22],   r: 23 },
  groundFill: { l: 120, m: [121, 122], r: 123 },
  groundBot:  { l: 140, m: [141, 142], r: 143 },
  platform:   { l: 0,   m: [1, 2],     r: 3 }
};
const BG_FRAMES = { sky: [0, 1, 2, 3], hills: [8, 9, 10, 11], deep: [16, 17, 18, 19] };
const DECOR_FRAMES = { sprout: 124, sprouts: 125, tree: 126, cactus: 127, fence: 105 };

const T = 18;
const COLS = 100, ROWS = 12;
const WORLD_W = COLS * T, WORLD_H = ROWS * T;
const GAME_W = 384, GAME_H = 216;
const GROUND_ROW = 9;
const GROUND_Y = GROUND_ROW * T;

const GRAVITY = 800, MOVE_SPEED = 100, JUMP_VELOCITY = 330;
const COYOTE_TIME = 0.10, JUMP_BUFFER = 0.12;

const LEVEL = {
  startCol: 2,
  flagCol: 95,
  ground: [[0, 12], [15, 26], [41, 58], [62, 76], [80, 99]],
  platforms: [
    { c: 28, r: 7, w: 3 }, { c: 33, r: 6, w: 3 }, { c: 38, r: 7, w: 3 },
    { c: 66, r: 6, w: 5 },
    { c: 82, r: 7, w: 3 }, { c: 90, r: 6, w: 3 }
  ],
  spikes: [
    { c: 21, w: 2 }, { c: 49, w: 2 }, { c: 54, w: 2 }, { c: 68, w: 2 }, { c: 87, w: 2 }
  ],
  coins: [
    [4, 8], [5, 7], [6, 6], [7, 7], [8, 8], [10, 8], [13, 7], [14, 7],
    [17, 8], [18, 8], [19, 8], [21, 6], [22, 6], [24, 8],
    [29, 6], [30, 6], [34, 5], [39, 6],
    [44, 8], [45, 8], [49, 6], [50, 6], [53, 8], [54, 6], [55, 5], [56, 6],
    [60, 6], [63, 8], [67, 5], [68, 5], [69, 5], [73, 8], [75, 8],
    [78, 6], [81, 8], [83, 6], [87, 6], [88, 6], [91, 5], [93, 8], [94, 8]
  ],
  decor: [
    [1, 'fence'], [4, 'sprout'], [10, 'tree'], [16, 'sprouts'], [25, 'tree'],
    [43, 'sprout'], [57, 'tree'], [64, 'sprouts'], [74, 'tree'], [82, 'sprout'], [92, 'tree'], [97, 'sprouts']
  ]
};

const $ = (id) => document.getElementById(id);
const show = (id) => $(id).classList.remove('hidden');
const hide = (id) => $(id).classList.add('hidden');

const IS_TOUCH = window.matchMedia('(pointer: coarse)').matches ||
                 navigator.maxTouchPoints > 0 || /[?&]touch=1/.test(location.search);

const PixArch = {
  scene: null,
  autostart: false,
  touch: { left: false, right: false, jumpHeld: false, jumpPressed: false },

  resetTouch() {
    this.touch.left = this.touch.right = this.touch.jumpHeld = this.touch.jumpPressed = false;
    ['btn-left', 'btn-right', 'btn-jump'].forEach((id) => $(id).classList.remove('active'));
  },
  enterPlayUI() {
    hide('menu'); hide('gameover'); hide('victory'); show('hud');
    if (IS_TOUCH) show('touch-controls');
  },
  play() {
    const s = this.scene;
    if (!s || s.state !== 'menu') return;
    this.resetTouch();
    this.enterPlayUI();
    s.beginPlay();
  },
  restart() {
    this.resetTouch();
    this.autostart = true;
    this.enterPlayUI();
    if (this.scene) this.scene.scene.restart();
  },
  updateHud(score, total) { $('coin-count').textContent = score + ' / ' + total; },
  gameOver(score, total) {
    $('go-coins').textContent = score + ' / ' + total;
    hide('touch-controls'); show('gameover');
  },
  victory(score, total) {
    $('vic-coins').textContent = score + ' / ' + total;
    hide('touch-controls'); show('victory');
  },
  loadError(files) {
    const p = $('load-error').querySelector('.panel');
    p.innerHTML = '<h2 class="bad">Aset gagal dimuat</h2><p class="sub">File berikut tidak ditemukan:</p>' +
      '<p style="word-break:break-all;font-size:14px">' + files.join('<br>') + '</p>' +
      '<p class="sub">Periksa nama file / lokasi folder di <b>ASSETS</b> (game.js) dan jalankan lewat server (bukan file://).</p>';
    hide('menu'); show('load-error');
  }
};

function bindTouchButton(id, onDown, onUp) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
    el.classList.add('active'); onDown();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) =>
    el.addEventListener(ev, () => { el.classList.remove('active'); onUp(); }));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
bindTouchButton('btn-left',  () => (PixArch.touch.left = true),  () => (PixArch.touch.left = false));
bindTouchButton('btn-right', () => (PixArch.touch.right = true), () => (PixArch.touch.right = false));
bindTouchButton('btn-jump',  () => { PixArch.touch.jumpHeld = true; PixArch.touch.jumpPressed = true; },
                             () => (PixArch.touch.jumpHeld = false));
window.addEventListener('blur', () => PixArch.resetTouch());
document.addEventListener('contextmenu', (e) => e.preventDefault());

$('btn-play').addEventListener('click', () => PixArch.play());
$('btn-restart').addEventListener('click', () => PixArch.restart());
$('btn-again').addEventListener('click', () => PixArch.restart());

const GameScene = (typeof Phaser === 'undefined') ? null : class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  preload() {
    this.failedFiles = [];
    this.load.on('loaderror', (file) => this.failedFiles.push(file.src || file.key));
    const A = ASSETS;
    this.load.spritesheet(A.player.key, A.player.path, { frameWidth: A.player.frameWidth, frameHeight: A.player.frameHeight });
    this.load.spritesheet(A.tiles.key, A.tiles.path, { frameWidth: A.tiles.frameWidth, frameHeight: A.tiles.frameHeight });
    this.load.spritesheet(A.backgrounds.key, A.backgrounds.path, { frameWidth: A.backgrounds.frameWidth, frameHeight: A.backgrounds.frameHeight });
    this.load.spritesheet(A.coin.key, A.coin.path, { frameWidth: A.coin.frameWidth, frameHeight: A.coin.frameHeight });
    this.load.image(A.flag.key, A.flag.path);
    this.load.image(A.spike.key, A.spike.path);
  }

  create() {
    if (this.failedFiles.length) { PixArch.loadError(this.failedFiles); return; }

    PixArch.scene = this;
    this.state = PixArch.autostart ? 'playing' : 'menu';
    this.score = 0;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.solids = [];

    this.createAnimations();
    this.buildBackground();
    this.buildLevel();
    this.buildPlayer();
    this.buildInput();

    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setRoundPixels(true);

    PixArch.updateHud(0, this.totalCoins);
    if (this.state === 'menu') this.physics.world.pause();
  }

  beginPlay() { this.state = 'playing'; this.physics.world.resume(); }

  createAnimations() {
    const P = ASSETS.player, C = ASSETS.coin;
    const make = (cfg) => { if (!this.anims.exists(cfg.key)) this.anims.create(cfg); };
    make({ key: 'idle', frames: this.anims.generateFrameNumbers(P.key, { frames: P.idle }), frameRate: 1, repeat: -1 });
    make({ key: 'walk', frames: this.anims.generateFrameNumbers(P.key, { frames: P.walk }), frameRate: 8, repeat: -1 });
    make({ key: 'coin-spin', frames: this.anims.generateFrameNumbers(C.key, { frames: C.frames }), frameRate: 4, repeat: -1 });
  }

  buildBackground() {
    const B = ASSETS.backgrounds.key, size = ASSETS.backgrounds.frameWidth, factor = 0.25;
    const count = Math.ceil((WORLD_W * factor + GAME_W) / size) + 1;
    const rows = Math.ceil(GAME_H / size);
    for (let r = 0; r < rows; r++) {
      const set = r < 5 ? BG_FRAMES.sky : r === 5 ? BG_FRAMES.hills : BG_FRAMES.deep;
      for (let c = 0; c < count; c++) {
        this.add.image(c * size, r * size, B, set[c % set.length])
          .setOrigin(0).setScrollFactor(factor, 0).setDepth(-10);
      }
    }
  }

  pickFrame(set, pos, col) {
    if (pos === 'l') return set.l;
    if (pos === 'r') return set.r;
    return set.m[col % set.m.length];
  }

  addSolid(x, y, w, h) {
    const rect = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false);
    this.physics.add.existing(rect, true);
    this.solids.push(rect);
    return rect;
  }

  buildLevel() {
    const TL = ASSETS.tiles.key;

    // Tanah
    for (const [a, b] of LEVEL.ground) {
      const n = b - a + 1;
      for (let c = a; c <= b; c++) {
        const pos = n === 1 ? 'm' : c === a ? 'l' : c === b ? 'r' : 'm';
        for (let r = GROUND_ROW; r < ROWS; r++) {
          const set = r === GROUND_ROW ? TILE_FRAMES.groundTop : r === ROWS - 1 ? TILE_FRAMES.groundBot : TILE_FRAMES.groundFill;
          this.add.image(c * T, r * T, TL, this.pickFrame(set, pos, c)).setOrigin(0).setDepth(1);
        }
      }
      this.addSolid(a * T, GROUND_Y, n * T, (ROWS - GROUND_ROW) * T);
    }

    // Pijakan melayang
    for (const p of LEVEL.platforms) {
      for (let i = 0; i < p.w; i++) {
        const pos = i === 0 ? 'l' : i === p.w - 1 ? 'r' : 'm';
        this.add.image((p.c + i) * T, p.r * T, TL, this.pickFrame(TILE_FRAMES.platform, pos, p.c + i)).setOrigin(0).setDepth(1);
      }
      this.addSolid(p.c * T, p.r * T, p.w * T, T);
    }

    // Dekorasi
    for (const [c, name] of LEVEL.decor) {
      this.add.image(c * T, GROUND_Y - T, TL, DECOR_FRAMES[name]).setOrigin(0).setDepth(0);
    }

    // Duri (rintangan).
    this.spikeZones = [];
    for (const s of LEVEL.spikes) {
      for (let i = 0; i < s.w; i++) {
        this.add.image((s.c + i) * T, GROUND_Y - T, ASSETS.spike.key).setOrigin(0).setDepth(2);
      }
      const zone = this.add.zone(s.c * T + (s.w * T) / 2, GROUND_Y - 4, s.w * T - 4, 7);
      this.physics.add.existing(zone, true);
      this.spikeZones.push(zone);
    }

    // Koin
    this.coins = this.physics.add.staticGroup();
    for (const [c, r] of LEVEL.coins) {
      const coin = this.coins.create(c * T + T / 2, r * T + T / 2, ASSETS.coin.key, 0).setDepth(3);
      coin.anims.play('coin-spin');
    }
    this.totalCoins = LEVEL.coins.length;

    // Garis akhir (bendera 18x36, berdiri di atas tanah)
    this.add.image(LEVEL.flagCol * T, GROUND_Y - 2 * T, ASSETS.flag.key).setOrigin(0).setDepth(2);
    this.flagZone = this.add.zone(LEVEL.flagCol * T + T / 2, GROUND_Y - T, 12, 2 * T);
    this.physics.add.existing(this.flagZone, true);

    // Batas dunia: kiri/kanan/atas tertutup, bawah terbuka (jurang)
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H + 200);
    this.physics.world.setBoundsCollision(true, true, true, false);
  }

  buildPlayer() {
    const P = ASSETS.player;
    this.player = this.physics.add.sprite(LEVEL.startCol * T, GROUND_Y - 12, P.key, P.idle[0]).setDepth(10);
    this.player.body.setSize(P.body.w, P.body.h).setOffset(P.body.offsetX, P.body.offsetY);
    this.player.setCollideWorldBounds(true);
    this.player.body.setMaxVelocityY(600);
    this.player.anims.play('idle');

    for (const s of this.solids) this.physics.add.collider(this.player, s);
    for (const z of this.spikeZones) this.physics.add.overlap(this.player, z, () => this.die());
    this.physics.add.overlap(this.player, this.coins, (_p, coin) => this.collectCoin(coin));
    this.physics.add.overlap(this.player, this.flagZone, () => this.win());
  }

  buildInput() {
    const KB = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      A: KB.A, D: KB.D, LEFT: KB.LEFT, RIGHT: KB.RIGHT, SPACE: KB.SPACE, UP: KB.UP, W: KB.W
    });
  }

  collectCoin(coin) {
    if (this.state !== 'playing' || !coin.active) return;
    coin.destroy();
    this.score += 1;
    PixArch.updateHud(this.score, this.totalCoins);
  }

  die() {
    if (this.state !== 'playing') return;
    this.state = 'dead';
    const p = this.player;
    p.setTint(0xff6b5e);
    p.anims.stop(); p.setFrame(ASSETS.player.jump);
    p.setVelocity(0, -220);
    p.body.checkCollision.none = true;          // jatuh menembus tanah
    this.cameras.main.stopFollow();
    this.time.delayedCall(700, () => PixArch.gameOver(this.score, this.totalCoins));
  }

  win() {
    if (this.state !== 'playing') return;
    this.state = 'won';
    const p = this.player;
    p.setVelocity(0, 0);
    p.anims.play('idle');
    this.time.delayedCall(500, () => PixArch.victory(this.score, this.totalCoins));
  }

  update(_time, delta) {
    if (this.state !== 'playing') return;
    const dt = delta / 1000, p = this.player, body = p.body, k = this.keys, t = PixArch.touch;

    // Jatuh ke jurang
    if (p.y > WORLD_H + 30) { this.die(); return; }

    // Input arah
    const left = k.A.isDown || k.LEFT.isDown || t.left;
    const right = k.D.isDown || k.RIGHT.isDown || t.right;
    const dir = (right ? 1 : 0) - (left ? 1 : 0);
    p.setVelocityX(dir * MOVE_SPEED);
    if (dir !== 0) p.setFlipX(dir < 0);

    const onGround = body.blocked.down || body.touching.down;
    this.coyote = onGround ? COYOTE_TIME : this.coyote - dt;
    const Kb = Phaser.Input.Keyboard;
    const pressed = Kb.JustDown(k.SPACE) || Kb.JustDown(k.UP) || Kb.JustDown(k.W) || t.jumpPressed;
    t.jumpPressed = false;
    this.jumpBuffer = pressed ? JUMP_BUFFER : this.jumpBuffer - dt;
    if (this.jumpBuffer > 0 && this.coyote > 0) {
      p.setVelocityY(-JUMP_VELOCITY);
      this.coyote = 0;
      this.jumpBuffer = 0;
    }

    // Animasi
    if (!onGround) { p.anims.stop(); p.setFrame(ASSETS.player.jump); }
    else if (dir !== 0) p.anims.play('walk', true);
    else p.anims.play('idle', true);
  }
};

if (typeof Phaser === 'undefined') {
  PixArch.loadError(['Phaser 3 (CDN) tidak bisa dimuat. Periksa koneksi internet.']);
} else {
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_W, height: GAME_H,
    backgroundColor: '#dff5f2',
    pixelArt: true, roundPixels: true,
    physics: { default: 'arcade', arcade: { gravity: { y: GRAVITY }, debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [GameScene]
  });
}
