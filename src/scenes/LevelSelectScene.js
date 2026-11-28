import { GAME_CONSTANTS } from '../config/gameConfig.js';
import { LEVELS } from '../levels/levelRegistry.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  create() {
    const progress = this.loadProgress();

    // 1. Background Langit Biru Cerah, Pita Retro, Awan Fluffy, & Bukit Hijau ala "Traps Pack"
    const bg = this.add.graphics();
    bg.fillStyle(0x4a90c2, 1);
    bg.fillRect(0, 0, GAME_CONSTANTS.WIDTH, 125);
    bg.fillStyle(0x64ade0, 1);
    bg.fillRect(0, 125, GAME_CONSTANTS.WIDTH, 145);
    bg.fillStyle(0x88c8f2, 1);
    bg.fillRect(0, 270, GAME_CONSTANTS.WIDTH, 270);

    // Pita garis langit pixel-art
    bg.fillStyle(0x74b9e8, 0.55);
    for (let y = 115; y <= 135; y += 5) {
      bg.fillRect(0, y, GAME_CONSTANTS.WIDTH, 2);
    }

    // Awan putih lembut
    for (const cx of [140, 480, 820]) {
      bg.fillStyle(0xd0e8fa, 1);
      bg.fillCircle(cx - 42, 196, 36);
      bg.fillCircle(cx, 184, 48);
      bg.fillCircle(cx + 46, 196, 36);
      bg.fillStyle(0xffffff, 1);
      bg.fillCircle(cx - 42, 188, 34);
      bg.fillCircle(cx, 174, 46);
      bg.fillCircle(cx + 46, 188, 34);
    }

    // Bukit rumput hijau di belakang
    bg.fillStyle(0x529433, 1);
    bg.fillEllipse(240, 455, 520, 110);
    bg.fillEllipse(730, 455, 540, 115);

    // 2. Diorama Pijakan Rumput, Lava, Acid, & Jebakan Lucu di Bawah Menu (Persis Gambar Traps Pack!)
    this.createMenuDiorama();

    // 3. Banner Putih Berbingkai Hitam Tegas persis logo "Traps Pack"
    const titleShadow = this.add.rectangle(GAME_CONSTANTS.WIDTH / 2 + 4, 46 + 4, 480, 56, 0x23171d, 0.35);
    titleShadow.setOrigin(0.5);
    const titleBox = this.add.rectangle(GAME_CONSTANTS.WIDTH / 2, 46, 480, 56, 0xffffff, 1);
    titleBox.setStrokeStyle(4, 0x23171d);

    this.add.text(GAME_CONSTANTS.WIDTH / 2, 46, '❖ TRIAL OF TEN : TRAPS PACK', {
      fontSize: '22px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#23171d'
    }).setOrigin(0.5);

    // Subtitle pill lucu
    const subBox = this.add.rectangle(GAME_CONSTANTS.WIDTH / 2, 88, 560, 24, 0xfffbeb, 0.95);
    subBox.setStrokeStyle(2, 0x23171d);
    this.add.text(
      GAME_CONSTANTS.WIDTH / 2,
      88,
      '✨ Pilih Level Petualanganmu — Awas Banyak Jebakan Iseng & Jumpscare! :>',
      {
        fontSize: '12px',
        fontFamily: 'Segoe UI, sans-serif',
        fontStyle: 'bold',
        color: '#23171d'
      }
    ).setOrigin(0.5);

    // 4. Grid 5 kolom x 2 baris untuk Kartu Level 1 - 10 (Desain Papan Kertas/Kayu Imut!)
    const cols = 5;
    const cardW = 164;
    const cardH = 142;
    const gapX = 16;
    const gapY = 18;
    const startX = (GAME_CONSTANTS.WIDTH - (cols * cardW + (cols - 1) * gapX)) / 2 + cardW / 2;
    const startY = 182;

    const cardIcons = [
      'sprite_critter_walk',
      'sprite_coin',
      'tile_gravity',
      'sprite_critter_fly',
      'sprite_coin',
      'sprite_runner',
      'tile_movable',
      'sprite_bullet_player',
      'sprite_critter_atk',
      'sprite_boss'
    ];

    LEVELS.forEach((lvl, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const isUnlocked = lvl.id <= progress.unlockedLevel;
      const isCompleted = progress.completedLevels.includes(lvl.id);

      // Bayangan kartu bergaya kartun pixel-art
      this.add.rectangle(x + 3, y + 4, cardW, cardH, 0x23171d, 0.35);

      const bgColor = isCompleted ? 0xdcfce7 : isUnlocked ? 0xfffbeb : 0xe2e8f0;
      const headerColor = isCompleted ? 0x16a34a : isUnlocked ? 0x5cb83c : 0x94a3b8;

      const card = this.add.rectangle(x, y, cardW, cardH, bgColor, 1);
      card.setStrokeStyle(3, 0x23171d);

      // Pita header rumput di bagian atas kartu
      const header = this.add.rectangle(x, y - cardH / 2 + 16, cardW - 6, 26, headerColor, 1);
      header.setStrokeStyle(2, 0x23171d);

      this.add.text(x, y - cardH / 2 + 16, `LEVEL ${String(lvl.id).padStart(2, '0')}`, {
        fontSize: '15px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);

      // Ikon mini jebakan/hewan lucu di tengah atas kartu
      const iconKey = cardIcons[idx] || 'sprite_player';
      const icon = this.add.image(x - 48, y - 10, iconKey);
      if (iconKey === 'tile_pendulum' || iconKey === 'sprite_boss') {
        icon.setScale(0.46);
      } else {
        icon.setScale(0.85);
      }
      if (!isUnlocked) {
        icon.setTint(0x64748b);
      }

      const modeBadgeColor =
        lvl.mode === 'escort'
          ? '#d97706'
          : lvl.mode === 'recoil'
          ? '#e11d48'
          : lvl.mode === 'resource'
          ? '#c2410c'
          : lvl.mode === 'mashup'
          ? '#7e22ce'
          : '#15803d';

      this.add.text(x + 12, y - 14, lvl.mode.toUpperCase(), {
        fontSize: '11px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: isUnlocked ? modeBadgeColor : '#64748b'
      }).setOrigin(0.5);

      const shortTitle = lvl.name.replace(/^LV \d+:\s*/, '');
      this.add.text(x, y + 16, shortTitle, {
        fontSize: '11px',
        fontFamily: 'Segoe UI, sans-serif',
        fontStyle: 'bold',
        color: isUnlocked ? '#23171d' : '#64748b',
        align: 'center',
        wordWrap: { width: cardW - 18 }
      }).setOrigin(0.5);

      // Tombol status di bagian bawah kartu
      const pillColor = isCompleted ? 0x22c55e : isUnlocked ? 0xfacc15 : 0xcbd5e1;
      const statusPill = this.add.rectangle(x, y + 48, cardW - 24, 24, pillColor, 1);
      statusPill.setStrokeStyle(2, 0x23171d);

      const statusLabel = isCompleted ? '★ TAMAT!' : isUnlocked ? '► MAIN!' : '🔒 TERKUNCI';
      this.add.text(x, y + 48, statusLabel, {
        fontSize: '12px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: '#23171d'
      }).setOrigin(0.5);

      if (isUnlocked) {
        card.setInteractive({ useHandCursor: true });
        card.on('pointerover', () => {
          card.setFillStyle(0xfef08a, 1);
          statusPill.setScale(1.06);
        });
        card.on('pointerout', () => {
          card.setFillStyle(bgColor, 1);
          statusPill.setScale(1);
        });
        card.on('pointerdown', () => {
          if (window.playProceduralSfx) window.playProceduralSfx('switch');
          this.scene.start('GameScene', { levelId: lvl.id });
        });
      }
    });

    this.createFooterButtons();
  }

  createMenuDiorama() {
    const ts = 32;
    const floorY = 524;

    // Barisan tanah rumput dengan kolam Lava Merah & Acid Hijau di tengah
    for (let col = 0; col < 30; col++) {
      const x = col * ts + 16;
      if (col === 13 || col === 14) {
        this.add.image(x, floorY, 'tile_lava');
      } else if (col === 16 || col === 17) {
        this.add.image(x, floorY, 'tile_acid');
      } else {
        this.add.image(x, floorY, 'tile_solid');
      }
    }

    // Dekorasi semak, karakter imut melompat-lompat, hewan mondar-mandir, & Raja Boss di atas rumput
    this.add.image(85, floorY - 28, 'deco_bush');
    this.add.image(860, floorY - 28, 'deco_bush');
    this.add.image(140, floorY - 32, 'sprite_critter_walk');
    this.add.image(210, floorY - 32, 'sprite_coin');
    this.add.image(765, floorY - 46, 'sprite_boss').setScale(0.75);

    const saw = this.add.image(690, floorY - 36, 'tile_saw');
    this.tweens.add({
      targets: saw,
      angle: 360,
      duration: 900,
      repeat: -1
    });

    const hero = this.add.image(56, floorY - 32, 'sprite_player');
    const vip = this.add.image(900, floorY - 32, 'sprite_runner').setFlipX(true);
    this.tweens.add({
      targets: [hero, vip],
      y: floorY - 44,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeOut'
    });
  }

  createFooterButtons() {
    const progress = this.loadProgress();
    const allUnlocked = progress.unlockedLevel >= LEVELS.length;

    // Bayangan tombol tunggal
    this.add.rectangle(GAME_CONSTANTS.WIDTH / 2 + 3, 480 + 3, 270, 34, 0x23171d, 0.35);

    const btnBg = this.add.rectangle(
      GAME_CONSTANTS.WIDTH / 2,
      480,
      270,
      34,
      allUnlocked ? 0xfb923c : 0xa3e635,
      1
    );
    btnBg.setStrokeStyle(3, 0x23171d).setInteractive({ useHandCursor: true });

    const btnLabel = this.add.text(
      GAME_CONSTANTS.WIDTH / 2,
      480,
      allUnlocked ? '🔒 TUTUP / KUNCI LEVEL' : '🔓 BUKA SEMUA LEVEL',
      {
        fontSize: '14px',
        fontFamily: 'monospace',
        fontStyle: 'bold',
        color: '#23171d'
      }
    ).setOrigin(0.5);

    btnBg.on('pointerover', () => {
      btnBg.setScale(1.04);
      btnLabel.setScale(1.04);
    });
    btnBg.on('pointerout', () => {
      btnBg.setScale(1);
      btnLabel.setScale(1);
    });

    btnBg.on('pointerdown', () => {
      const current = this.loadProgress();
      if (current.unlockedLevel >= LEVELS.length) {
        // Tutup kembali level (kembali ke Level 1 saja)
        current.unlockedLevel = 1;
        localStorage.setItem(GAME_CONSTANTS.STORAGE_KEY, JSON.stringify(current));
        if (window.playProceduralSfx) window.playProceduralSfx('crumble');
      } else {
        // Buka semua level 1 - 10
        current.unlockedLevel = LEVELS.length;
        localStorage.setItem(GAME_CONSTANTS.STORAGE_KEY, JSON.stringify(current));
        if (window.playProceduralSfx) window.playProceduralSfx('win');
      }
      this.scene.restart();
    });
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem(GAME_CONSTANTS.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Number(parsed.unlockedLevel) || 1,
          completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : []
        };
      }
    } catch (_e) {
      // Fallback default
    }
    return {
      unlockedLevel: 1,
      completedLevels: []
    };
  }
}
