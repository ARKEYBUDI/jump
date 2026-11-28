import { GAME_CONSTANTS } from '../config/gameConfig.js';
import { getLevelById, LEVELS } from '../levels/levelRegistry.js';
import { SwitchSystem } from '../systems/SwitchSystem.js';
import { TrapSystem } from '../systems/TrapSystem.js';
import { ResourceSystem } from '../systems/ResourceSystem.js';
import { LevelBuilder } from '../systems/LevelBuilder.js';
import { Player } from '../entities/Player.js';
import { EscortRunner } from '../entities/EscortRunner.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.currentLevelId = data && data.levelId ? Number(data.levelId) : 1;
    this.levelData = getLevelById(this.currentLevelId);
    this.isDead = false;
    this.levelCompleted = false;
    this.isDraggingPlatform = false;
    this.coinsCollected = 0;
    this.targetsDefeated = 0;
    this.playerHp = this.levelData.playerHp || 3;
    this.invulnerableUntil = 0;
    this.lastShoveTime = 0;
  }

  create() {
    // 1. Inisialisasi Sistem
    this.switchSystem = new SwitchSystem(this, this.levelData.initialSwitchState || 'R');
    this.trapSystem = new TrapSystem(this);
    this.resourceSystem = new ResourceSystem(this, this.levelData.resources || {});
    this.levelBuilder = new LevelBuilder(this, this.switchSystem, this.trapSystem);

    // 2. Bangun Grid Level
    const built = this.levelBuilder.build(this.levelData);
    this.worldWidth = built.worldWidth;
    this.worldHeight = built.worldHeight;
    this.finishPortal = built.finishPortal;

    // Background Langit Biru Pixel-Art, Awan Putih, & Bukit Hijau ala "Traps Pack"
    this.createOutdoorBackground();

    // Lacak state drag untuk platform mode escort agar tidak memicu tembakan recoil
    this.input.on('dragstart', () => {
      this.isDraggingPlatform = true;
    });
    this.input.on('dragend', () => {
      this.time.delayedCall(50, () => {
        this.isDraggingPlatform = false;
      });
    });

    // 3. Buat Player
    this.player = new Player(
      this,
      built.spawnPoint.x,
      built.spawnPoint.y,
      this.levelData,
      this.resourceSystem,
      this.switchSystem
    );

    // 4. Buat EscortRunner jika mode escort
    this.escortRunner = null;
    if (this.levelData.mode === 'escort' && this.levelData.escortConfig) {
      const ts = GAME_CONSTANTS.TILE_SIZE;
      const rTile = this.levelData.escortConfig.runnerSpawnTile || { col: 4, row: 10 };
      const rx = rTile.col * ts + ts / 2;
      const ry = rTile.row * ts + ts / 2;
      this.escortRunner = new EscortRunner(
        this,
        rx,
        ry,
        this.levelData.escortConfig.runnerSpeed || GAME_CONSTANTS.ESCORT.SPEED
      );
    }

    // 5. Setup Collider & Overlap Fisika
    this.setupCollisions();

    // 6. Setup Kamera
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // 7. Setup HUD & Tombol Shortcut (R untuk Restart, ESC untuk Level Select)
    this.createHud();
    this.setupSceneShortcuts();
  }

  setupCollisions() {
    const lb = this.levelBuilder;

    this.playerBullets = this.physics.add.group({
      allowGravity: false
    });
    this.enemyBullets = this.physics.add.group({
      allowGravity: false
    });

    // Collider Player dengan elemen solid
    this.physics.add.collider(this.player, lb.solids);
    this.physics.add.collider(this.player, lb.switchBlocks);
    this.physics.add.collider(this.player, lb.movablePlatforms);
    this.physics.add.collider(this.player, lb.kaizoBlocks, (player, block) => {
      this.trapSystem.onHitKaizoBlock(player, block);
    });

    // Peluru kena tembok hilang
    this.physics.add.collider(this.playerBullets, lb.solids, (bullet) => bullet.destroy());
    this.physics.add.collider(this.enemyBullets, lb.solids, (bullet) => bullet.destroy());

    // Peluru Player mengenai Hewan / Boss!
    this.physics.add.overlap(this.playerBullets, lb.critters, (bullet, critter) => {
      if (!bullet.active || !critter.active) return;
      bullet.destroy();
      this.damageCritter(critter, 1, 'TEMBAKAN KENA! ✨');
    });

    // Peluru Musuh mengenai Player!
    this.physics.add.overlap(this.player, this.enemyBullets, (_player, bullet) => {
      if (!bullet.active) return;
      bullet.destroy();
      this.hurtOrShovePlayer('KENA TEMBAKAN HEWAN! 🔥', true);
    });

    // Koleksi Koin Bintang Emas (C)
    this.physics.add.overlap(this.player, lb.coins, (_player, coin) => {
      if (!coin.active) return;
      coin.destroy();
      this.coinsCollected += 1;
      this.playSfx('switch');
      this.spawnDustEffect(coin.x, coin.y, 0xfacc15);
      this.showFloatingAlert(coin.x, coin.y - 18, `★ BINTANG ${this.coinsCollected}/${lb.totalCoins}!`, '#d97706');
      this.updateHud();
    });

    // Interaksi Player dengan Hewan (Injak Kepala vs Diseruduk / Diganggu / Jumpscare!)
    this.physics.add.overlap(this.player, lb.critters, (player, critter) => {
      if (!critter.active || this.isDead || this.levelCompleted) return;
      if (critter.getData('isJumpscare') || critter.getData('jumpscare')) {
        const sKey = critter.getData('scareKey');
        if (sKey) {
          if (!window._triggeredScares) window._triggeredScares = new Set();
          window._triggeredScares.add(sKey);
        }
        this.triggerJumpscare(critter.getData('scareMsg') || 'HEWAN ITU BUKAN HEWAN BIASA!!');
        return;
      }

      const isBoss = critter.getData('kind') === 'boss';
      const topThreshold = isBoss ? critter.y - 16 : critter.y - 8;

      // Jika pemain jatuh dari atas mengenai kepala hewan -> BOING! Injak Kepala!
      if (player.body.velocity.y >= -30 && player.y < topThreshold) {
        player.body.setVelocityY(-430 * player.gravityDirection);
        this.playSfx('jump');
        this.damageCritter(critter, isBoss ? 2 : 2, 'BOING! INJAK KEPALA! :>');
      } else {
        // Bersentuhan dari samping:
        const kind = critter.getData('kind');
        const pushDir = player.x < critter.x ? -1 : 1;
        if (kind === 'walk' || kind === 'fly') {
          // Hewan pengganggu ("ngerusuh"): mendorong/mental pemain dengan jahil!
          const now = this.time.now;
          if (now - this.lastShoveTime > 420) {
            this.lastShoveTime = now;
            player.body.setVelocity(pushDir * 390, -250 * player.gravityDirection);
            this.playSfx('jump');
            this.showFloatingAlert(critter.x, critter.y - 22, 'MEONG! MINGGIR BOS! :>', '#ea580c');
          }
        } else {
          // Hewan Penyerang (A) atau Raja Boss (K): mengurangi HP & mementalkan pemain!
          player.body.setVelocity(pushDir * 420, -270 * player.gravityDirection);
          this.hurtOrShovePlayer(isBoss ? 'DISERUDUK RAJA MEONG! 🐾' : 'DIGIGIT HEWAN PENYERANG! 🔥', true);
        }
      }
    });

    // Collider Player dengan pijakan rapuh (~)
    this.physics.add.collider(this.player, lb.fragiles, (player, block) => {
      this.trapSystem.onStepFragile(player, block);
    });

    // Overlap/Collider Player dengan bahaya (^, !, O गergaji, dan P kapak ayun)
    this.physics.add.overlap(this.player, lb.spikes, () => {
      this.killPlayer('KENA JEBAKAN TAJAM!');
    });
    this.physics.add.overlap(this.player, lb.dynamicHazards, () => {
      this.killPlayer('TEBASAN GERGAJI / KAPAK AYUN!');
    });
    this.physics.add.overlap(this.player, lb.fakeBlocks, (_player, block) => {
      if (block.getData('isLethal')) {
        this.killPlayer('CRUSHED BY TRAP BLOCK!');
      }
    });
    this.physics.add.collider(this.player, lb.fakeBlocks, (_player, block) => {
      this.trapSystem.triggerFakeBlock(block);
    });

    // Overlap Player dengan Gravity Orb (G)
    this.physics.add.overlap(this.player, lb.gravityOrbs, (player, orb) => {
      this.trapSystem.onTouchGravityOrb(player, orb);
    });

    // Overlap & Collider Player dengan Blok Rumput Terkutuk (@ — 100% mirip rumput biasa tanpa aba-aba!)
    const onTouchHauntedBlock = (_player, trap) => {
      const sKey = trap.getData('scareKey');
      if (sKey) {
        if (!window._triggeredScares) window._triggeredScares = new Set();
        window._triggeredScares.add(sKey);
      }
      this.triggerJumpscare(trap.getData('scareMsg') || 'BLOK RUMPUT TERKUTUK!!');
    };
    this.physics.add.overlap(this.player, lb.jumpscareTraps, onTouchHauntedBlock);
    this.physics.add.collider(this.player, lb.jumpscareTraps, onTouchHauntedBlock);

    // Jika Mode Escort, EscortRunner yang harus menyentuh Finish F dan dijaga dari duri
    if (this.escortRunner) {
      this.physics.add.collider(this.escortRunner, lb.solids);
      this.physics.add.collider(this.escortRunner, lb.switchBlocks);
      this.physics.add.collider(this.escortRunner, lb.movablePlatforms);
      this.physics.add.collider(this.escortRunner, lb.fragiles, (runner, block) => {
        this.trapSystem.onStepFragile(runner, block);
      });
      this.physics.add.overlap(this.escortRunner, lb.spikes, () => {
        this.killPlayer('ESCORT RUNNER DIED!');
      });
      this.physics.add.overlap(this.escortRunner, lb.dynamicHazards, () => {
        this.killPlayer('ESCORT RUNNER SLICED!');
      });
      // Hewan nakal juga bisa mengganggu VIP jika tidak disingkirkan pemain!
      this.physics.add.overlap(this.escortRunner, lb.critters, (runner, critter) => {
        if (!critter.active) return;
        runner.body.setVelocityY(-260);
        this.damageCritter(critter, 2, 'VIP MENENDANG HEWAN! 🐣');
      });

      if (this.finishPortal) {
        this.physics.add.overlap(this.escortRunner, this.finishPortal, () => {
          this.handleLevelWin();
        });
      }
    } else if (this.finishPortal) {
      // Mode normal / star hunt / hunter / boss: Player menyentuh Finish F
      this.physics.add.overlap(this.player, this.finishPortal, () => {
        if (!this.isObjectiveComplete()) {
          const now = this.time.now;
          if (now - this.lastShoveTime > 700) {
            this.lastShoveTime = now;
            this.playSfx('trap');
            this.showFloatingAlert(
              this.finishPortal.x,
              this.finishPortal.y - 28,
              this.getObjectivePendingMessage(),
              '#e11d48'
            );
          }
          return;
        }
        // Cegah menang jika finish masih punya langkah kabur (troll portal!)
        if (this.trapSystem.hasMoreDeceptiveSteps()) {
          this.trapSystem.triggerDeceptiveFinish(this.finishPortal);
          return;
        }
        this.handleLevelWin();
      });
    }
  }

  createOutdoorBackground() {
    const bg = this.add.graphics().setDepth(-20);

    // Lapisan pita langit biru pixel-art (persis gambar referensi Traps Pack)
    bg.fillStyle(0x4a90c2, 1);
    bg.fillRect(0, 0, this.worldWidth, 130);
    bg.fillStyle(0x5ca4d6, 1);
    bg.fillRect(0, 130, this.worldWidth, 120);
    bg.fillStyle(0x74b9e8, 1);
    bg.fillRect(0, 250, this.worldWidth, 140);
    bg.fillStyle(0x98d1f7, 1);
    bg.fillRect(0, 390, this.worldWidth, this.worldHeight - 390);

    // Garis-garis pita tipis horizontal langit retro
    bg.fillStyle(0x68aee0, 0.55);
    for (let y = 115; y <= 145; y += 6) {
      bg.fillRect(0, y, this.worldWidth, 2);
    }
    bg.fillStyle(0x88c6f0, 0.55);
    for (let y = 235; y <= 265; y += 6) {
      bg.fillRect(0, y, this.worldWidth, 2);
    }

    // Gugusan awan putih tebal berlapis bayangan biru muda
    for (let cx = 120; cx < this.worldWidth; cx += 340) {
      const cy = 190 + ((cx / 340) % 2) * 45;
      bg.fillStyle(0xd0e8fa, 1);
      bg.fillCircle(cx - 45, cy + 16, 38);
      bg.fillCircle(cx, cy + 12, 52);
      bg.fillCircle(cx + 50, cy + 18, 40);
      bg.fillCircle(cx + 90, cy + 24, 30);

      bg.fillStyle(0xffffff, 1);
      bg.fillCircle(cx - 45, cy + 8, 36);
      bg.fillCircle(cx, cy, 50);
      bg.fillCircle(cx + 48, cy + 8, 38);
      bg.fillCircle(cx + 88, cy + 16, 28);
    }

    // Perbukitan rumput hijau di kejauhan
    bg.fillStyle(0x529433, 1);
    for (let hx = 0; hx < this.worldWidth; hx += 420) {
      bg.fillEllipse(hx + 210, 420, 480, 120);
    }
    bg.fillStyle(0x68b836, 1);
    bg.fillRect(0, 385, this.worldWidth, 90);
  }

  createHud() {
    // HUD Ringkas & Bersih (Panduan cara main dipindahkan ke Menu Setting agar tidak mengganggu layar game)
    const leftCard = this.add.rectangle(165, 22, 310, 32, 0xffffff, 0.92);
    leftCard.setStrokeStyle(3, 0x23171d).setScrollFactor(0).setDepth(100);

    const rightCard = this.add.rectangle(725, 22, 454, 32, 0xfffbeb, 0.92);
    rightCard.setStrokeStyle(3, 0x23171d).setScrollFactor(0).setDepth(100);

    this.hudTitle = this.add.text(20, 14, `❖ ${this.levelData.name}`, {
      fontSize: '13px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#23171d'
    }).setScrollFactor(0).setDepth(101);

    this.hudStatus = this.add.text(GAME_CONSTANTS.WIDTH - 18, 8, '', {
      fontSize: '11px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#e11d48',
      align: 'right'
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(101);

    this.hudResources = this.add.text(GAME_CONSTANTS.WIDTH - 18, 22, '', {
      fontSize: '10px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#b45309',
      align: 'right'
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(101);

    this.updateHud();
  }

  updateHud() {
    if (!this.hudStatus || !this.hudResources) return;

    const sw = this.switchSystem ? this.switchSystem.activeState : 'R';
    const progressPct = this.player && this.worldWidth
      ? Math.min(100, Math.max(0, Math.round((this.player.x / (this.worldWidth - 96)) * 100)))
      : 0;

    const objText = this.getObjectiveHudString();
    this.hudStatus.setText(`${objText}  |  BLOK: [${sw === 'R' ? 'MERAH (R)' : 'BIRU (B)'}]  |  JARAK: ${progressPct}%`);
    this.hudStatus.setColor(sw === 'R' ? '#e11d48' : '#0284c7');

    const hearts = '❤️'.repeat(Math.max(0, this.playerHp));
    this.hudResources.setText(`NYAWA: ${hearts}  |  ${this.resourceSystem.formatHudString()}`);
  }

  getObjectiveHudString() {
    const lb = this.levelBuilder;
    if (!lb) return 'MISI: CAPAI FINISH';
    if (this.levelData.objective === 'collect_stars' || lb.totalCoins > 0) {
      return `★ BINTANG: ${this.coinsCollected}/${lb.totalCoins}`;
    }
    if (this.levelData.objective === 'boss_fight' && lb.bossCritter && lb.bossCritter.active) {
      const hp = lb.bossCritter.getData('hp');
      const maxHp = lb.bossCritter.getData('maxHp');
      return `👑 BOSS HP: ${hp}/${maxHp}`;
    }
    if (this.levelData.objective === 'hunt_critters' || lb.totalTargets > 0) {
      return `🎯 LAWAN HEWAN: ${this.targetsDefeated}/${lb.totalTargets}`;
    }
    if (this.levelData.mode === 'escort') {
      return '🐣 MISI: KAWAL VIP';
    }
    return '🏁 MISI: CAPAI FINISH';
  }

  isObjectiveComplete() {
    const lb = this.levelBuilder;
    if (!lb) return true;
    if (this.levelData.objective === 'collect_stars' && this.coinsCollected < lb.totalCoins) {
      return false;
    }
    if (
      (this.levelData.objective === 'hunt_critters' || this.levelData.objective === 'boss_fight') &&
      this.targetsDefeated < lb.totalTargets
    ) {
      return false;
    }
    return true;
  }

  getObjectivePendingMessage() {
    const lb = this.levelBuilder;
    if (this.levelData.objective === 'collect_stars') {
      return `BELUM BISA MASUK! KUMPULKAN ${lb.totalCoins - this.coinsCollected} ★ BINTANG LAGI! :> `;
    }
    if (this.levelData.objective === 'boss_fight') {
      return 'KALAHKAN RAJA MEONG DULU BOS! (TEMBAK KLIK/J/X ATAU INJAK!) :>';
    }
    return `KALAHKAN ${lb.totalTargets - this.targetsDefeated} HEWAN PENYERANG LAGI! (KLIK/J/X) :> `;
  }

  onSwitchStateChanged() {
    this.updateHud();
  }

  setupSceneShortcuts() {
    this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
  }

  update(time, delta) {
    if (window.isSettingsOpen) return;

    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.instantRestart();
      return;
    }

    if (this.isDead || this.levelCompleted) return;

    this.player.update(time, delta);
    if (this.escortRunner) {
      this.escortRunner.update(time, delta);
      if (this.escortRunner.y > this.worldHeight + 48 || this.escortRunner.y < -48) {
        this.killPlayer('ESCORT RUNNER FELL!');
        return;
      }
    }

    this.trapSystem.update(this.player, this.finishPortal);
    this.updateCritters(time, delta);
    this.updateHud();

    // Cek keluar batas atas/bawah map
    if (this.player.y > this.worldHeight + 48 || this.player.y < -48) {
      this.killPlayer('OUT OF BOUNDS!');
    }
  }

  killPlayer(reason = 'FAILED!') {
    if (this.isDead || this.levelCompleted) return;
    this.isDead = true;

    this.playSfx('death');
    this.cameras.main.shake(140, 0.012);
    this.spawnDustEffect(this.player.x, this.player.y, 0xef4444);

    this.player.setVisible(false);
    this.player.body.enable = false;

    const taunt = this.trapSystem ? this.trapSystem.getRandomTaunt() : reason;
    this.showFloatingAlert(this.player.x, this.player.y - 16, `${reason} — ${taunt}`, '#ef4444');

    // Respawn instan < 1 detik (380 ms)
    this.time.delayedCall(380, () => {
      this.instantRestart();
    });
  }

  triggerJumpscare(reason = 'KENA JUMPSCARE! :>') {
    if (this.isDead || this.levelCompleted) return;
    this.isDead = true;

    this.playSfx('jumpscare');
    this.player.setVisible(false);
    this.player.body.enable = false;

    // 1. Layar kilat strobe merah-hitam penuh & guncangan kamera ekstrem
    this.cameras.main.shake(520, 0.048);

    const flashBg = this.add.rectangle(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2,
      GAME_CONSTANTS.WIDTH,
      GAME_CONSTANTS.HEIGHT,
      0x991b1b,
      0.95
    ).setScrollFactor(0).setDepth(990);

    this.tweens.add({
      targets: flashBg,
      fillColor: { from: 0x991b1b, to: 0x000000 },
      alpha: { from: 1, to: 0.92 },
      duration: 55,
      yoyo: true,
      repeat: 7
    });

    // 2. Wajah monster jumpscare melompat ke layar
    const face = this.add.image(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2 - 10,
      'tex_jumpscare'
    ).setScrollFactor(0).setDepth(995).setScale(0.25);

    this.tweens.add({
      targets: face,
      scaleX: 1.55,
      scaleY: 1.55,
      angle: { from: -10, to: 10 },
      duration: 75,
      ease: 'Back.easeOut',
      yoyo: false
    });

    // Getarkan wajah jumpscare secara liar
    this.tweens.add({
      targets: face,
      x: GAME_CONSTANTS.WIDTH / 2 + 18,
      y: GAME_CONSTANTS.HEIGHT / 2 - 22,
      duration: 26,
      yoyo: true,
      repeat: 18
    });

    // 3. Teks merah darah mencekam di bagian bawah jumpscare
    this.add.text(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT - 44,
      `🩸 ${reason} 🩸`,
      {
        fontSize: '24px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: '#ef4444',
        backgroundColor: '#000000',
        padding: { x: 16, y: 6 }
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(999);

    // Respawn setelah 820 ms
    this.time.delayedCall(820, () => {
      this.instantRestart();
    });
  }

  instantRestart() {
    this.scene.restart({ levelId: this.currentLevelId });
  }

  handleLevelWin() {
    if (this.levelCompleted || this.isDead) return;
    this.levelCompleted = true;

    this.playSfx('win');
    this.player.body.setVelocity(0, 0);
    this.player.body.setAllowGravity(false);
    if (this.escortRunner && this.escortRunner.body) {
      this.escortRunner.body.setVelocity(0, 0);
    }

    this.saveLevelProgress(this.currentLevelId);

    const hasNext = this.currentLevelId < LEVELS.length;
    this.add.rectangle(
      GAME_CONSTANTS.WIDTH / 2 + 5,
      GAME_CONSTANTS.HEIGHT / 2 + 5,
      480,
      146,
      0x23171d,
      0.4
    ).setScrollFactor(0).setDepth(199);

    const banner = this.add.rectangle(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2,
      480,
      146,
      0xffffff,
      1
    ).setScrollFactor(0).setDepth(200);
    banner.setStrokeStyle(4, 0x23171d);

    const ribbon = this.add.rectangle(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2 - 46,
      472,
      36,
      0x5cb83c,
      1
    ).setScrollFactor(0).setDepth(200);
    ribbon.setStrokeStyle(2, 0x23171d);

    this.add.text(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2 - 46,
      '★ STAGE CLEAR! ★',
      {
        fontSize: '16px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: '#ffffff'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(201);

    this.add.text(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2 - 2,
      hasNext ? `LEVEL ${this.currentLevelId} BERHASIL DITAKLUKKAN! :>` : 'SEMUA 10 LEVEL TAMAT! GGWP! :>',
      {
        fontSize: '20px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: '#23171d'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(201);

    this.add.text(
      GAME_CONSTANTS.WIDTH / 2,
      GAME_CONSTANTS.HEIGHT / 2 + 34,
      hasNext ? 'Bersiap menuju jebakan level berikutnya...' : 'Kembali ke menu Level Select...',
      {
        fontSize: '14px',
        fontFamily: 'Segoe UI, sans-serif',
        fontStyle: 'bold',
        color: '#15803d'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(201);

    this.time.delayedCall(1100, () => {
      if (hasNext) {
        this.scene.restart({ levelId: this.currentLevelId + 1 });
      } else {
        this.scene.start('LevelSelectScene');
      }
    });
  }

  saveLevelProgress(completedId) {
    try {
      const raw = localStorage.getItem(GAME_CONSTANTS.STORAGE_KEY);
      const data = raw
        ? JSON.parse(raw)
        : { unlockedLevel: 1, completedLevels: [] };

      if (!Array.isArray(data.completedLevels)) {
        data.completedLevels = [];
      }
      if (!data.completedLevels.includes(completedId)) {
        data.completedLevels.push(completedId);
      }
      data.unlockedLevel = Math.min(LEVELS.length, Math.max(Number(data.unlockedLevel) || 1, completedId + 1));

      localStorage.setItem(GAME_CONSTANTS.STORAGE_KEY, JSON.stringify(data));
    } catch (_e) {
      // Ignore storage error
    }
  }

  showFloatingAlert(x, y, message, color = '#23171d') {
    const txt = this.add.text(x, y, ` ${message} `, {
      fontSize: '13px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: color === '#f8fafc' ? '#23171d' : color,
      backgroundColor: '#fffbeb',
      padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setDepth(150);
    txt.setStroke('#23171d', 2);

    this.tweens.add({
      targets: txt,
      y: y - 28,
      alpha: 0,
      duration: 700,
      onComplete: () => txt.destroy()
    });
  }

  spawnDustEffect(x, y, colorHex = 0x38bdf8) {
    for (let i = 0; i < 6; i++) {
      const p = this.add.circle(
        x + Phaser.Math.Between(-8, 8),
        y + Phaser.Math.Between(-6, 6),
        Phaser.Math.Between(3, 5),
        colorHex,
        0.9
      );
      this.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-24, 24),
        y: p.y + Phaser.Math.Between(-20, 20),
        alpha: 0,
        scale: 0.2,
        duration: 240,
        onComplete: () => p.destroy()
      });
    }
  }

  spawnProjectileVisual(x, y, angle) {
    if (!this.playerBullets) return;
    const bullet = this.playerBullets.create(x, y, 'sprite_bullet_player');
    bullet.body.setAllowGravity(false);
    bullet.body.setCircle(6, 2, 2);
    const speed = 560;
    bullet.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

    this.time.delayedCall(950, () => {
      if (bullet && bullet.active) bullet.destroy();
    });
  }

  spawnEnemyProjectile(x, y, angle, speed = 290) {
    if (!this.enemyBullets) return;
    const fb = this.enemyBullets.create(x, y, 'sprite_bullet_enemy');
    fb.body.setAllowGravity(false);
    fb.body.setCircle(6, 2, 2);
    fb.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

    this.time.delayedCall(2100, () => {
      if (fb && fb.active) fb.destroy();
    });
  }

  updateCritters(time, delta) {
    const lb = this.levelBuilder;
    if (!lb || !lb.critterList) return;
    const dt = delta / 1000;

    for (const c of lb.critterList) {
      if (!c.active || !c.body) continue;

      const kind = c.getData('kind');
      const originX = c.getData('originX');
      const originY = c.getData('originY');
      const range = c.getData('patrolRange');
      const speed = c.getData('speed');
      let dir = c.getData('dir');
      const phase = c.getData('phaseOffset') || 0;

      // Gerak mondar-mandir horizontal
      c.x += dir * speed * dt;
      if (c.x > originX + range) {
        c.x = originX + range;
        dir = -1;
        c.setData('dir', dir);
      } else if (c.x < originX - range) {
        c.x = originX - range;
        dir = 1;
        c.setData('dir', dir);
      }

      c.setFlipX(dir < 0);

      // Gerak naik-turun / goyang lucu sesuai jenis hewan
      if (kind === 'fly') {
        c.y = originY + Math.sin((time + phase) * 0.006) * 18;
        c.angle = Math.sin((time + phase) * 0.015) * 8;
      } else if (kind === 'boss') {
        // Boss melompat-lompat kecil sambil mondar-mandir
        c.y = originY - Math.abs(Math.sin((time + phase) * 0.0045)) * 28;
        c.angle = Math.sin((time + phase) * 0.012) * 6;
      } else {
        // Goyang waddle hewan darat
        c.angle = Math.sin((time + phase) * 0.02) * 8;
      }

      c.body.reset(c.x, c.y);

      const label = c.getData('label');
      if (label && label.active) {
        label.setPosition(c.x, c.y - (kind === 'boss' ? 38 : 22));
      }

      // Logika Menyerang untuk Hewan Penyerang (A) & Boss (K)
      if ((kind === 'attacker' || kind === 'boss') && this.player && this.player.active) {
        const dist = Phaser.Math.Distance.Between(c.x, c.y, this.player.x, this.player.y);
        const maxRange = kind === 'boss' ? 540 : 380;
        if (dist < maxRange && time >= (c.getData('nextShotTime') || 0)) {
          const cooldown = kind === 'boss' ? 1450 : 1850;
          c.setData('nextShotTime', time + cooldown);

          const baseAngle = Phaser.Math.Angle.Between(c.x, c.y, this.player.x, this.player.y);
          if (kind === 'boss') {
            // Boss menembakkan 3 bola api menyebar!
            this.spawnEnemyProjectile(c.x, c.y, baseAngle - 0.22, 310);
            this.spawnEnemyProjectile(c.x, c.y, baseAngle, 330);
            this.spawnEnemyProjectile(c.x, c.y, baseAngle + 0.22, 310);
            this.showFloatingAlert(c.x, c.y - 52, 'MEONG FIREBALL!! 🔥🐾', '#e11d48');
          } else {
            this.spawnEnemyProjectile(c.x, c.y, baseAngle, 280);
          }
          this.playSfx('shoot');
        }
      }
    }
  }

  damageCritter(critter, amount = 1, hitMsg = 'KENA!') {
    if (!critter || !critter.active) return;
    let hp = (critter.getData('hp') || 1) - amount;
    const maxHp = critter.getData('maxHp') || 1;
    const kind = critter.getData('kind');
    critter.setData('hp', hp);

    this.spawnDustEffect(critter.x, critter.y, 0xfacc15);

    const label = critter.getData('label');
    if (hp > 0) {
      this.playSfx('switch');
      if (label && label.active) {
        label.setText(kind === 'boss' ? `👑 RAJA MEONG (${hp}/${maxHp})` : `🔥 ❤️${hp}`);
      }
      this.showFloatingAlert(critter.x, critter.y - 26, `${hitMsg} (HP: ${hp})`, '#d97706');
      this.tweens.add({
        targets: critter,
        scaleX: 1.25,
        scaleY: 0.75,
        duration: 90,
        yoyo: true
      });
    } else {
      // Hewan / Boss K.O.!
      this.playSfx('win');
      if (label && label.active) label.destroy();
      if (kind === 'attacker' || kind === 'boss') {
        this.targetsDefeated += 1;
      }
      this.showFloatingAlert(
        critter.x,
        critter.y - 24,
        kind === 'boss' ? '👑 RAJA MEONG K.O.! PORTAL TERBUKA! 🎉' : 'HEWAN K.O.! 💥',
        '#15803d'
      );
      critter.destroy();
      this.updateHud();
    }
  }

  hurtOrShovePlayer(reason, dealDamage = true) {
    const now = this.time.now;
    if (now < this.invulnerableUntil || this.isDead || this.levelCompleted) return;
    this.invulnerableUntil = now + 950;

    if (dealDamage) {
      this.playerHp -= 1;
      this.updateHud();
      if (this.playerHp <= 0) {
        this.killPlayer(reason);
        return;
      }
    }

    this.playSfx('trap');
    this.cameras.main.shake(110, 0.01);
    this.showFloatingAlert(this.player.x, this.player.y - 24, `${reason} (❤️ SISA ${this.playerHp})`, '#e11d48');

    // Efek kedip kebal sementara
    this.tweens.add({
      targets: this.player,
      alpha: 0.35,
      duration: 80,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        if (this.player && this.player.active) this.player.setAlpha(1);
      }
    });
  }

  playSfx(type) {
    if (window.playProceduralSfx) {
      window.playProceduralSfx(type);
    }
  }
}
