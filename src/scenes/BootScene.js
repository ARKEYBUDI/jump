import { GAME_CONSTANTS } from '../config/gameConfig.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.on('loaderror', () => {});
  }

  create() {
    this.generatePlaceholderTextures();
    this.initProceduralAudio();
    this.scene.start('LevelSelectScene');
  }

  generatePlaceholderTextures() {
    const ts = GAME_CONSTANTS.TILE_SIZE;

    // 1. Tile Solid (#) — Rumput Hijau Pixel-Art & Tanah Cokelat Gelap (Persis "Traps Pack")
    if (!this.textures.exists('tile_solid')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Dasar tanah cokelat keunguan gelap
      g.fillStyle(0x3b2731, 1);
      g.fillRect(0, 0, ts, ts);

      // Kerikil tanah gelap & terang
      g.fillStyle(0x2a1b22, 1);
      g.fillRect(4, 16, 6, 6);
      g.fillRect(20, 22, 7, 5);
      g.fillRect(11, 25, 5, 4);
      g.fillStyle(0x523845, 1);
      g.fillRect(14, 15, 5, 5);
      g.fillRect(5, 24, 4, 4);
      g.fillRect(24, 14, 4, 4);

      // Lapisan rumput hijau tua (bayangan bawah rumput)
      g.fillStyle(0x2d6e1e, 1);
      g.fillRect(0, 0, ts, 11);
      g.fillCircle(5, 11, 4);
      g.fillCircle(13, 12, 4);
      g.fillCircle(21, 11, 4);
      g.fillCircle(28, 12, 4);

      // Lapisan rumput hijau cerah utama
      g.fillStyle(0x5cb83c, 1);
      g.fillRect(0, 0, ts, 8);
      g.fillCircle(5, 8, 4);
      g.fillCircle(13, 9, 4);
      g.fillCircle(21, 8, 4);
      g.fillCircle(28, 9, 4);

      // Highlight pucuk rumput hijau muda
      g.fillStyle(0x8be05e, 1);
      g.fillRect(2, 1, 6, 2);
      g.fillRect(11, 1, 8, 2);
      g.fillRect(22, 1, 7, 2);

      // Outline hitam tipis di atas rumput
      g.fillStyle(0x1a1318, 1);
      g.fillRect(0, 0, ts, 1);

      g.generateTexture('tile_solid', ts, ts);
      g.destroy();
    }

    // 1b. Lava Merah & Acid Hijau (Untuk dasar jurang seperti di gambar Traps Pack)
    if (!this.textures.exists('tile_lava')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x9f1239, 1);
      g.fillRect(0, 4, ts, ts - 4);
      g.fillStyle(0xe11d48, 1);
      g.fillRect(0, 4, ts, 14);
      g.fillStyle(0xf43f5e, 1);
      g.fillRect(0, 4, ts, 5);
      // Gelembung lava
      g.fillStyle(0xfda4af, 1);
      g.fillRect(6, 2, 4, 3);
      g.fillRect(20, 1, 3, 3);
      g.fillRect(14, 12, 4, 4);
      g.generateTexture('tile_lava', ts, ts);
      g.destroy();
    }

    if (!this.textures.exists('tile_acid')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x4d7c0f, 1);
      g.fillRect(0, 4, ts, ts - 4);
      g.fillStyle(0x84cc16, 1);
      g.fillRect(0, 4, ts, 14);
      g.fillStyle(0xbef264, 1);
      g.fillRect(0, 4, ts, 5);
      // Gelembung asam
      g.fillStyle(0xecfccb, 1);
      g.fillRect(8, 1, 3, 3);
      g.fillRect(22, 2, 4, 3);
      g.fillRect(12, 14, 4, 4);
      g.generateTexture('tile_acid', ts, ts);
      g.destroy();
    }

    // 2. Tile Fragile (~) — Papan Kayu Miring / Jebakan Pijakan Kayu ("Traps Pack" kiri atas)
    if (!this.textures.exists('tile_fragile')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Penyangga engsel kayu di bawah
      g.fillStyle(0x5c341d, 1);
      g.fillRect(6, 12, 4, 18);
      g.fillRect(22, 12, 4, 18);
      // Papan kayu oranye-cokelat
      g.fillStyle(0xc87d4b, 1);
      g.fillRect(1, 3, ts - 2, 11);
      g.fillStyle(0xe09f6d, 1);
      g.fillRect(2, 4, ts - 4, 3);
      g.lineStyle(2, 0x27160e, 1);
      g.strokeRect(1, 3, ts - 2, 11);
      // Paku & retakan papan
      g.fillStyle(0x27160e, 1);
      g.fillRect(6, 7, 2, 2);
      g.fillRect(24, 7, 2, 2);
      g.fillRect(15, 4, 2, 9);
      g.generateTexture('tile_fragile', ts, ts);
      g.destroy();
    }

    // 3. Tile Fake Trap (!) — Menyamar mirip Rumput/Tanah (#), saat aktif berubah jadi Batu Besar Penghancur (Boulder) / Stalaktit!
    if (!this.textures.exists('tile_fake')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x3b2731, 1);
      g.fillRect(0, 0, ts, ts);
      g.fillStyle(0x2a1b22, 1);
      g.fillRect(5, 16, 6, 6);
      g.fillRect(19, 22, 7, 5);
      g.fillStyle(0x2d6e1e, 1);
      g.fillRect(0, 0, ts, 11);
      g.fillCircle(5, 11, 4);
      g.fillCircle(13, 12, 4);
      g.fillCircle(21, 11, 4);
      g.fillCircle(28, 12, 4);
      g.fillStyle(0x5cb83c, 1);
      g.fillRect(0, 0, ts, 8);
      g.fillCircle(5, 8, 4);
      g.fillCircle(13, 9, 4);
      g.fillCircle(21, 8, 4);
      g.fillCircle(28, 9, 4);
      g.fillStyle(0x8be05e, 1);
      g.fillRect(3, 1, 6, 2);
      g.fillRect(14, 1, 8, 2);
      g.fillStyle(0x1a1318, 1);
      g.fillRect(0, 0, ts, 1);
      g.generateTexture('tile_fake', ts, ts);
      g.destroy();
    }

    // Saat aktif jatuh: Batu Boulder Abu-abu Retak (seperti batu besar di gambar Traps Pack!)
    if (!this.textures.exists('tile_fake_active')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Cincin gantungan besi di atas batu
      g.fillStyle(0x475569, 1);
      g.fillRect(11, 0, 10, 5);
      // Badan batu abu-abu
      g.fillStyle(0x94a3b8, 1);
      g.fillRoundedRect(2, 4, ts - 4, ts - 5, 4);
      // Bayangan kanan batu
      g.fillStyle(0x64748b, 1);
      g.fillRect(22, 6, 7, ts - 9);
      // Highlight kiri batu
      g.fillStyle(0xcbd5e1, 1);
      g.fillRect(5, 7, 8, 5);
      // Outline hitam tegas & retakan
      g.lineStyle(2, 0x1e293b, 1);
      g.strokeRoundedRect(2, 4, ts - 4, ts - 5, 4);
      g.beginPath();
      g.moveTo(8, 26);
      g.lineTo(13, 19);
      g.lineTo(18, 22);
      g.strokePath();
      g.generateTexture('tile_fake_active', ts, ts);
      g.destroy();
    }

    // 3b. Kaizo Invisible Block (?) — Kotak Kayu Misterius saat tersundul
    if (!this.textures.exists('tile_kaizo_shown')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xd97706, 1);
      g.fillRoundedRect(1, 1, ts - 2, ts - 2, 3);
      g.lineStyle(2, 0x27160e, 1);
      g.strokeRoundedRect(1, 1, ts - 2, ts - 2, 3);
      g.fillStyle(0xfef08a, 1);
      g.fillRect(4, 4, ts - 8, 3);
      // Wajah ":>"
      g.fillStyle(0x27160e, 1);
      g.fillRect(9, 11, 3, 3);
      g.fillRect(9, 19, 3, 3);
      g.fillRect(16, 13, 4, 3);
      g.fillRect(20, 16, 3, 3);
      g.fillRect(16, 19, 4, 3);
      g.generateTexture('tile_kaizo_shown', ts, ts);
      g.destroy();
    }

    // 4. Tile Spike (^) — Duri Batu Runcing & Stalaktit Gua + Pancang Kayu ("Traps Pack")
    if (!this.textures.exists('tile_spike')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // 3 Duri batu runcing abu-abu dengan outline gelap & highlight putih
      const peaks = [
        { x1: 1, x2: 12, topX: 6, topY: 8 },
        { x1: 10, x2: 22, topX: 16, topY: 13 },
        { x1: 19, x2: 31, topX: 25, topY: 5 }
      ];
      for (const p of peaks) {
        g.fillStyle(0x94a3b8, 1);
        g.beginPath();
        g.moveTo(p.x1, ts);
        g.lineTo(p.topX, p.topY);
        g.lineTo(p.x2, ts);
        g.closePath();
        g.fillPath();

        // Highlight sisi kiri duri batu
        g.fillStyle(0xe2e8f0, 1);
        g.beginPath();
        g.moveTo(p.x1 + 1, ts);
        g.lineTo(p.topX, p.topY);
        g.lineTo(p.topX, ts);
        g.closePath();
        g.fillPath();

        // Outline hitam pixel-art
        g.lineStyle(2, 0x1e293b, 1);
        g.beginPath();
        g.moveTo(p.x1, ts);
        g.lineTo(p.topX, p.topY);
        g.lineTo(p.x2, ts);
        g.strokePath();
      }
      g.generateTexture('tile_spike', ts, ts);
      g.destroy();
    }

    // 4b. Bear Trap (*) — Jebakan Rahang Besi Bergerigi ("Traps Pack" bawah tengah)
    if (!this.textures.exists('tile_beartrap')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Rahang besi terbuka rata di tanah
      g.fillStyle(0x64748b, 1);
      g.fillRect(2, 24, ts - 4, 7);
      // Gigi-gigi besi tajam
      g.fillStyle(0xe2e8f0, 1);
      for (let x = 3; x <= 25; x += 6) {
        g.fillTriangle(x, 24, x + 5, 24, x + 2, 14);
      }
      g.lineStyle(1.5, 0x1e293b, 1);
      g.strokeRect(2, 24, ts - 4, 7);
      g.generateTexture('tile_beartrap', ts, ts);
      g.destroy();
    }

    // 4c. Bronze Cannon Turret (<) — Meriam Pipa Perunggu T ("Traps Pack" kiri atas)
    if (!this.textures.exists('tile_turret')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Kaki penyangga meriam
      g.fillStyle(0x9a5b32, 1);
      g.fillRect(10, 16, 12, 15);
      g.fillRect(7, 27, 18, 5);
      // Tabung laras horizontal perunggu
      g.fillStyle(0xc87d4b, 1);
      g.fillRoundedRect(2, 6, 28, 12, 3);
      // Highlight laras atas
      g.fillStyle(0xeab68c, 1);
      g.fillRect(4, 8, 24, 3);
      // Moncong cincin depan & belakang
      g.fillStyle(0x7c4321, 1);
      g.fillRect(2, 5, 4, 14);
      g.fillRect(26, 5, 4, 14);
      // Outline gelap
      g.lineStyle(2, 0x27160e, 1);
      g.strokeRoundedRect(2, 6, 28, 12, 3);
      g.strokeRect(10, 18, 12, 13);
      g.generateTexture('tile_turret', ts, ts);
      g.destroy();
    }

    // 4d. Spinning Saw Blade (O) — Gergaji Bundar Besi ("Traps Pack" kanan atas)
    if (!this.textures.exists('tile_saw')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      const cx = 16;
      const cy = 16;
      // 8 Gigi gergaji melingkar
      g.fillStyle(0xe2e8f0, 1);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const aLeft = a - 0.28;
        const aRight = a + 0.28;
        g.fillTriangle(
          cx + Math.cos(aLeft) * 10,
          cy + Math.sin(aLeft) * 10,
          cx + Math.cos(aRight) * 10,
          cy + Math.sin(aRight) * 10,
          cx + Math.cos(a) * 15.5,
          cy + Math.sin(a) * 15.5
        );
      }
      // Piringan utama gergaji
      g.fillStyle(0xcbd5e1, 1);
      g.fillCircle(cx, cy, 11);
      g.lineStyle(2, 0x1e293b, 1);
      g.strokeCircle(cx, cy, 11);
      // Lubang kotak di tengah gergaji (persis gambar!)
      g.fillStyle(0x475569, 1);
      g.fillRect(cx - 4, cy - 4, 8, 8);
      g.fillStyle(0xffffff, 1);
      g.fillRect(cx - 2, cy - 2, 4, 4);
      g.generateTexture('tile_saw', ts, ts);
      g.destroy();
    }

    // 4e. Swinging Pendulum Axe (P) — Kapak Ayun Gantung ("Traps Pack" kanan bawah)
    if (!this.textures.exists('tile_pendulum')) {
      const w = 64;
      const h = 96;
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Engsel bulat di langit-langit
      g.fillStyle(0x64748b, 1);
      g.fillCircle(32, 8, 7);
      g.lineStyle(2, 0x1e293b, 1);
      g.strokeCircle(32, 8, 7);
      // Tiang besi penggantung
      g.fillStyle(0x94a3b8, 1);
      g.fillRect(29, 14, 6, 58);
      g.lineStyle(2, 0x1e293b, 1);
      g.strokeRect(29, 14, 6, 58);
      // Mata kapak kembar melengkung di ujung bawah
      g.fillStyle(0xcbd5e1, 1);
      g.beginPath();
      g.moveTo(6, 62);
      g.lineTo(58, 62);
      g.lineTo(50, 88);
      g.lineTo(32, 94);
      g.lineTo(14, 88);
      g.closePath();
      g.fillPath();
      // Ujung tajam kapak putih terang
      g.fillStyle(0xf8fafc, 1);
      g.beginPath();
      g.moveTo(10, 78);
      g.lineTo(32, 88);
      g.lineTo(54, 78);
      g.lineTo(50, 88);
      g.lineTo(32, 94);
      g.lineTo(14, 88);
      g.closePath();
      g.fillPath();
      g.lineStyle(2.5, 0x1e293b, 1);
      g.beginPath();
      g.moveTo(6, 62);
      g.lineTo(58, 62);
      g.lineTo(50, 88);
      g.lineTo(32, 94);
      g.lineTo(14, 88);
      g.closePath();
      g.strokePath();
      g.generateTexture('tile_pendulum', w, h);
      g.destroy();
    }

    // 4f. Explosive TNT Barrel (@) — Tong Kayu Sabuk Besi Bersumbu ("Traps Pack" kanan bawah)
    if (!this.textures.exists('tile_barrel')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Sumbu di atas tong
      g.lineStyle(2, 0x27160e, 1);
      g.beginPath();
      g.moveTo(18, 6);
      g.lineTo(23, 1);
      g.strokePath();
      g.fillStyle(0xef4444, 1);
      g.fillCircle(23, 2, 2.5);
      // Badan tong kayu cokelat
      g.fillStyle(0xb45309, 1);
      g.fillRoundedRect(5, 6, 22, 25, 5);
      g.fillStyle(0xd97706, 1);
      g.fillRect(8, 8, 7, 21);
      // Sabuk besi perak melingkari tong
      g.fillStyle(0xcbd5e1, 1);
      g.fillRect(5, 11, 22, 4);
      g.fillRect(5, 22, 22, 4);
      g.lineStyle(2, 0x27160e, 1);
      g.strokeRoundedRect(5, 6, 22, 25, 5);
      g.generateTexture('tile_barrel', ts, ts);
      g.destroy();
    }

    // 4g. Decorative Pixel Bush (Semak hijau seperti di gambar Traps Pack)
    if (!this.textures.exists('deco_bush')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x275918, 1);
      g.fillCircle(14, 20, 12);
      g.fillCircle(32, 16, 15);
      g.fillCircle(50, 21, 11);
      g.fillStyle(0x448c27, 1);
      g.fillCircle(14, 18, 10);
      g.fillCircle(32, 14, 13);
      g.fillCircle(48, 19, 9);
      g.fillStyle(0x68b836, 1);
      g.fillCircle(12, 15, 6);
      g.fillCircle(30, 10, 8);
      g.fillCircle(46, 16, 5);
      g.generateTexture('deco_bush', 64, 32);
      g.destroy();
    }

    // 5. Switch Blocks R & B (Active & Inactive)
    this.createSwitchTexture('tile_red_on', 0xe11d48, 0xfda4af, true);
    this.createSwitchTexture('tile_red_off', 0x881337, 0xf43f5e, false);
    this.createSwitchTexture('tile_blue_on', 0x0284c7, 0xbae6fd, true);
    this.createSwitchTexture('tile_blue_off', 0x0c4a6e, 0x38bdf8, false);

    // 6. Gravity Orb (G) — Pedestal Besi dengan Bola Putih Melayang ("Traps Pack" tengah kiri)
    if (!this.textures.exists('tile_gravity')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Bola putih perak melayang
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 14, 8);
      g.fillStyle(0xcbd5e1, 1);
      g.fillCircle(18, 16, 5);
      g.lineStyle(2, 0x1e293b, 1);
      g.strokeCircle(16, 14, 8);
      // Aura ungu tipis
      g.lineStyle(1.5, 0xa855f7, 0.8);
      g.strokeCircle(16, 14, 12);
      g.generateTexture('tile_gravity', ts, ts);
      g.destroy();
    }

    // 7. Movable Platform (Mode Escort) — Jembatan Kayu Berpaku Besi
    if (!this.textures.exists('tile_movable')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xd97706, 1);
      g.fillRect(0, 2, ts, ts - 6);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(2, 4, ts - 4, 5);
      g.lineStyle(2, 0x27160e, 1);
      g.strokeRect(1, 2, ts - 2, ts - 6);
      g.fillStyle(0x475569, 1);
      g.fillCircle(6, 14, 3);
      g.fillCircle(26, 14, 3);
      g.generateTexture('tile_movable', ts, ts);
      g.destroy();
    }

    // 8. Player Sprite — CanvasTexture Dinamis (Bisa Ganti Warna, Baju, Topi, & Mata Secara Live!)
    this.initCharacterCustomizer();

    // 9. EscortRunner Sprite — Karakter Chibi Anak Ayam Petualang Beransel Imut
    if (!this.textures.exists('sprite_runner')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Tas ransel petualang kecil di punggung
      g.fillStyle(0xb45309, 1);
      g.fillRoundedRect(3, 18, 6, 8, 2);
      g.lineStyle(2, 0x23171d, 1);
      g.strokeRoundedRect(3, 18, 6, 8, 2);
      // Sepatu bot oranye mungil
      g.fillStyle(0xea580c, 1);
      g.fillRoundedRect(9, 26, 5, 5, 2);
      g.fillRoundedRect(18, 26, 5, 5, 2);
      g.strokeRoundedRect(9, 26, 5, 5, 2);
      g.strokeRoundedRect(18, 26, 5, 5, 2);
      // Badan torso chibi kuning dengan baju rompi hijau
      g.fillStyle(0x5cb83c, 1);
      g.fillRoundedRect(9, 18, 14, 9, 3);
      g.strokeRoundedRect(9, 18, 14, 9, 3);
      // Tangan sayap mungil di samping badan
      g.fillStyle(0xfacc15, 1);
      g.fillRoundedRect(6, 19, 4, 6, 2);
      g.fillRoundedRect(22, 19, 4, 6, 2);
      g.strokeRoundedRect(6, 19, 4, 6, 2);
      g.strokeRoundedRect(22, 19, 4, 6, 2);
      // Kepala chibi gembil kuning cerah
      g.fillStyle(0xfacc15, 1);
      g.fillRoundedRect(7, 6, 18, 13, 6);
      g.fillStyle(0xfef08a, 1);
      g.fillRoundedRect(9, 7, 14, 9, 4);
      g.strokeRoundedRect(7, 6, 18, 13, 6);
      // Jambul bulu kembar di atas kepala
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(15, 4, 2.5);
      g.fillCircle(18, 4.5, 2);
      // Paruh mungil & pipi merona pink
      g.fillStyle(0xf97316, 1);
      g.fillTriangle(24, 13, 29, 15, 24, 17);
      g.fillStyle(0xf43f5e, 0.85);
      g.fillCircle(11, 15.5, 2);
      // Mata bulat berkilau
      g.fillStyle(0x1e293b, 1);
      g.fillCircle(14, 12.5, 2.5);
      g.fillCircle(21, 12.5, 2.5);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(13.2, 11.7, 1);
      g.fillCircle(20.2, 11.7, 1);
      g.generateTexture('sprite_runner', ts, ts);
      g.destroy();
    }

    // 10. Finish Portal (F)
    if (!this.textures.exists('sprite_finish')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x10b981, 0.45);
      g.fillCircle(16, 16, 15);
      g.lineStyle(3, 0x059669, 1);
      g.strokeCircle(16, 16, 13);
      g.lineStyle(2, 0xa7f3d0, 1);
      g.strokeCircle(16, 16, 9);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 5);
      g.generateTexture('sprite_finish', ts, ts);
      g.destroy();
    }

    // 10b. Hewan Mondar-Mandir Pengganggu 1 (M) — Kucing/Kelinci Jamur Gembil Imut ("Ngerusuh")
    if (!this.textures.exists('sprite_critter_walk')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Kaki-kaki mungil
      g.fillStyle(0x23171d, 1);
      g.fillRoundedRect(7, 26, 5, 5, 2);
      g.fillRoundedRect(20, 26, 5, 5, 2);
      // Telinga kucing/kelinci oranye
      g.fillStyle(0xfb923c, 1);
      g.fillTriangle(6, 12, 8, 2, 14, 9);
      g.fillTriangle(18, 9, 24, 2, 26, 12);
      // Badan bulat gembil krem-oranye
      g.fillStyle(0xfdba74, 1);
      g.fillRoundedRect(4, 9, 24, 19, 8);
      g.fillStyle(0xffedd5, 1);
      g.fillRoundedRect(7, 13, 18, 13, 6);
      // Belang di dahi
      g.fillStyle(0xea580c, 1);
      g.fillRect(14, 10, 4, 3);
      // Pipi pink & mata jahil ">w<"
      g.fillStyle(0xf43f5e, 0.85);
      g.fillCircle(9, 20, 2.2);
      g.fillCircle(23, 20, 2.2);
      g.fillStyle(0x23171d, 1);
      g.fillCircle(12, 17, 2.5);
      g.fillCircle(20, 17, 2.5);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(11.3, 16.2, 1);
      g.fillCircle(19.3, 16.2, 1);
      // Outline
      g.lineStyle(2, 0x23171d, 1);
      g.strokeRoundedRect(4, 9, 24, 19, 8);
      g.generateTexture('sprite_critter_walk', ts, ts);
      g.destroy();
    }

    // 10c. Hewan Terbang Pengganggu (W) — Lebah Gembil / Burung Imut Mondar-Mandir di Udara
    if (!this.textures.exists('sprite_critter_fly')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Sayap mungil putih kebiruan di atas punggung
      g.fillStyle(0xe0f2fe, 0.95);
      g.fillEllipse(12, 7, 9, 10);
      g.fillEllipse(20, 7, 9, 10);
      g.lineStyle(1.5, 0x23171d, 1);
      g.strokeEllipse(12, 7, 9, 10);
      g.strokeEllipse(20, 7, 9, 10);
      // Badan lebah bulat kuning-hitam
      g.fillStyle(0xfacc15, 1);
      g.fillRoundedRect(5, 10, 22, 16, 8);
      g.fillStyle(0x23171d, 1);
      g.fillRect(12, 10, 3, 16);
      g.fillRect(18, 10, 3, 16);
      // Wajah imut & pipi merona
      g.fillStyle(0xf43f5e, 0.85);
      g.fillCircle(9, 20, 2);
      g.fillCircle(8, 16, 2.2);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(7.4, 15.3, 0.9);
      g.lineStyle(2, 0x23171d, 1);
      g.strokeRoundedRect(5, 10, 22, 16, 8);
      g.generateTexture('sprite_critter_fly', ts, ts);
      g.destroy();
    }

    // 10d. Hewan Penyerang (A) — Rubah / Naga Api Chibi Imut (Bisa nembak bola api & dilawan pemain!)
    if (!this.textures.exists('sprite_critter_atk')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Tanduk / Telinga Naga Merah-Emas
      g.fillStyle(0xfacc15, 1);
      g.fillTriangle(6, 10, 5, 1, 13, 8);
      g.fillTriangle(19, 8, 27, 1, 26, 10);
      // Ekor api menyala di belakang
      g.fillStyle(0xf97316, 1);
      g.fillCircle(28, 21, 4);
      // Badan merah muda-merah menyala
      g.fillStyle(0xf43f5e, 1);
      g.fillRoundedRect(5, 8, 22, 20, 7);
      g.fillStyle(0xfecdd3, 1);
      g.fillRoundedRect(8, 12, 16, 13, 5);
      // Mata bulat dengan alis garang tapi imut
      g.fillStyle(0x23171d, 1);
      g.fillCircle(12, 17, 2.6);
      g.fillCircle(20, 17, 2.6);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(11.2, 16.2, 1);
      g.fillCircle(19.2, 16.2, 1);
      g.lineStyle(2, 0x23171d, 1);
      g.beginPath();
      g.moveTo(9, 13);
      g.lineTo(14, 15);
      g.moveTo(23, 13);
      g.lineTo(18, 15);
      g.strokePath();
      g.strokeRoundedRect(5, 8, 22, 20, 7);
      g.generateTexture('sprite_critter_atk', ts, ts);
      g.destroy();
    }

    // 10e. GIANT CUTE BOSS (K) — "KING NYAN-CHONK" (Raja Kucing/Hamster Raksasa 64x64 di Level Akhir!)
    if (!this.textures.exists('sprite_boss')) {
      const bw = 64;
      const bh = 64;
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Jubah raja merah di belakang
      g.fillStyle(0xdc2626, 1);
      g.fillRoundedRect(6, 26, 52, 32, 10);
      // Telinga kucing raksasa
      g.fillStyle(0xf97316, 1);
      g.fillTriangle(10, 22, 12, 4, 26, 16);
      g.fillTriangle(38, 16, 52, 4, 54, 22);
      g.fillStyle(0xf472b6, 1);
      g.fillTriangle(13, 19, 14, 8, 23, 16);
      g.fillTriangle(41, 16, 50, 8, 51, 19);
      // Badan raksasa chonk gembil
      g.fillStyle(0xfb923c, 1);
      g.fillRoundedRect(8, 14, 48, 44, 18);
      // Perut & wajah krem putih
      g.fillStyle(0xfffbeb, 1);
      g.fillRoundedRect(14, 22, 36, 32, 14);
      // Mahkota Raja Emas di atas kepala
      g.fillStyle(0xfacc15, 1);
      g.beginPath();
      g.moveTo(20, 15);
      g.lineTo(18, 3);
      g.lineTo(26, 10);
      g.lineTo(32, 1);
      g.lineTo(38, 10);
      g.lineTo(46, 3);
      g.lineTo(44, 15);
      g.closePath();
      g.fillPath();
      g.lineStyle(2.5, 0x23171d, 1);
      g.strokePath();
      // Pipi merona & mulut kucing "w"
      g.fillStyle(0xf43f5e, 0.85);
      g.fillCircle(18, 36, 4.5);
      g.fillCircle(46, 36, 4.5);
      // Mata besar berkilau + alis raja
      g.fillStyle(0x23171d, 1);
      g.fillCircle(23, 30, 4.5);
      g.fillCircle(41, 30, 4.5);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(21.5, 28.5, 1.8);
      g.fillCircle(39.5, 28.5, 1.8);
      // Kaki cakar gembil
      g.fillStyle(0x23171d, 1);
      g.fillRoundedRect(16, 56, 10, 7, 3);
      g.fillRoundedRect(38, 56, 10, 7, 3);
      g.lineStyle(3, 0x23171d, 1);
      g.strokeRoundedRect(8, 14, 48, 44, 18);
      g.generateTexture('sprite_boss', bw, bh);
      g.destroy();
    }

    // 10f. Star Coin Collectible (C) & Proyektil Bintang/Bola Api
    if (!this.textures.exists('sprite_coin')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(16, 16, 11);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(14, 14, 7);
      g.lineStyle(2.5, 0x23171d, 1);
      g.strokeCircle(16, 16, 11);
      g.fillStyle(0xd97706, 1);
      g.fillRect(14, 10, 4, 12);
      g.generateTexture('sprite_coin', ts, ts);
      g.destroy();
    }

    if (!this.textures.exists('sprite_bullet_player')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(8, 8, 6);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(7, 7, 3);
      g.lineStyle(2, 0x23171d, 1);
      g.strokeCircle(8, 8, 6);
      g.generateTexture('sprite_bullet_player', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('sprite_bullet_enemy')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xf43f5e, 1);
      g.fillCircle(8, 8, 6);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(7, 7, 3);
      g.lineStyle(2, 0x23171d, 1);
      g.strokeCircle(8, 8, 6);
      g.generateTexture('sprite_bullet_enemy', 16, 16);
      g.destroy();
    }

    // 11. Jumpscare Nightmare Horror Face Texture (440x440 — Wajah Horor Mengerikan!)
    if (!this.textures.exists('tex_jumpscare')) {
      const size = 440;
      const g = this.make.graphics({ x: 0, y: 0, add: false });

      // Latar kegelapan pekat dengan kabut merah darah
      g.fillStyle(0x000000, 1);
      g.fillRect(0, 0, size, size);
      g.fillStyle(0x450a0a, 0.85);
      g.fillCircle(220, 220, 210);
      g.fillStyle(0x09090b, 1);
      g.fillCircle(220, 220, 185);

      // Wajah pucat mayat tirus memanjang & retak-retak
      g.fillStyle(0xd4d4d8, 1);
      g.fillEllipse(220, 185, 260, 280);
      g.fillRoundedRect(125, 220, 190, 175, 45);
      g.fillStyle(0xa1a1aa, 0.7);
      g.fillEllipse(135, 210, 55, 130);
      g.fillEllipse(305, 210, 55, 130);

      // Urat-urat hitam & darah menjalar di dahi dan pipi
      g.lineStyle(3, 0x450a0a, 0.9);
      for (let i = 0; i < 14; i++) {
        const sx = 110 + (i * 17) % 220;
        g.beginPath();
        g.moveTo(sx, 70);
        g.lineTo(sx + ((i % 2) * 24 - 12), 130);
        g.lineTo(sx - 8, 175);
        g.strokePath();
      }

      // Rongga mata hitam cekung menganga
      g.fillStyle(0x000000, 1);
      g.fillEllipse(152, 168, 92, 102);
      g.fillEllipse(288, 168, 92, 102);

      // Lelehan darah hitam-merah keluar dari bawah rongga mata
      g.fillStyle(0x7f1d1d, 0.95);
      g.fillRect(132, 210, 8, 65);
      g.fillRect(148, 215, 11, 88);
      g.fillRect(165, 210, 6, 50);
      g.fillRect(272, 212, 9, 75);
      g.fillRect(286, 215, 12, 95);
      g.fillRect(304, 208, 7, 58);

      // Titik pupil mata merah menyala kecil di tengah kegelapan rongga mata (menatap tajam!)
      g.fillStyle(0xdc2626, 1);
      g.fillCircle(152, 168, 11);
      g.fillCircle(288, 168, 11);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(152, 168, 3.5);
      g.fillCircle(288, 168, 3.5);

      // Lubang hidung tengkorak
      g.fillStyle(0x000000, 1);
      g.fillTriangle(220, 192, 202, 236, 218, 236);
      g.fillTriangle(220, 192, 222, 236, 238, 236);

      // Mulut menganga lebar tak wajar (Screaming Jaw)
      g.fillStyle(0x000000, 1);
      g.fillEllipse(220, 322, 185, 145);
      g.lineStyle(6, 0x450a0a, 1);
      g.strokeEllipse(220, 322, 185, 145);

      // Deretan gigi jarum panjang tipis berdarah (Needle Teeth)
      for (let x = 140; x <= 300; x += 13) {
        const distFromCenter = Math.abs(x - 220);
        const yOffset = (distFromCenter * distFromCenter) / 160;
        const toothLen = 42 - distFromCenter * 0.2;

        // Gigi atas
        g.fillStyle(0xe4e4e7, 1);
        g.fillTriangle(x, 258 + yOffset, x + 10, 258 + yOffset, x + 5, 258 + yOffset + toothLen);
        g.fillStyle(0x991b1b, 1);
        g.fillTriangle(x + 2, 258 + yOffset + toothLen - 14, x + 8, 258 + yOffset + toothLen - 14, x + 5, 258 + yOffset + toothLen);

        // Gigi bawah
        g.fillStyle(0xe4e4e7, 1);
        g.fillTriangle(x, 385 - yOffset, x + 10, 385 - yOffset, x + 5, 385 - yOffset - toothLen);
        g.fillStyle(0x991b1b, 1);
        g.fillTriangle(x + 2, 385 - yOffset - toothLen + 14, x + 8, 385 - yOffset - toothLen + 14, x + 5, 385 - yOffset - toothLen);
      }

      g.generateTexture('tex_jumpscare', size, size);
      g.destroy();
    }
  }

  createSwitchTexture(key, fillHex, borderHex, isSolid) {
    if (this.textures.exists(key)) return;
    const ts = GAME_CONSTANTS.TILE_SIZE;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    if (isSolid) {
      g.fillStyle(fillHex, 1);
      g.fillRoundedRect(1, 1, ts - 2, ts - 2, 4);
      g.lineStyle(2, 0x1e293b, 1);
      g.strokeRoundedRect(1, 1, ts - 2, ts - 2, 4);
      g.fillStyle(borderHex, 0.55);
      g.fillRect(6, 5, ts - 12, 4);
    } else {
      g.lineStyle(2, borderHex, 0.85);
      g.strokeRoundedRect(3, 3, ts - 6, ts - 6, 4);
      g.fillStyle(fillHex, 0.28);
      g.fillRoundedRect(6, 6, ts - 12, ts - 12, 3);
    }

    g.generateTexture(key, ts, ts);
    g.destroy();
  }

  initCharacterCustomizer() {
    const SKIN_STORAGE_KEY = 'trial_of_ten_skin_v1';

    const COLORS = [
      { id: 'sky', name: 'Biru Langit', main: '#38bdf8', light: '#bae6fd' },
      { id: 'pink', name: 'Pink Stroberi', main: '#f472b6', light: '#fbcfe8' },
      { id: 'mint', name: 'Hijau Mint', main: '#34d399', light: '#a7f3d0' },
      { id: 'yellow', name: 'Kuning Lemon', main: '#facc15', light: '#fef08a' },
      { id: 'purple', name: 'Ungu Taro', main: '#a855f7', light: '#e9d5ff' },
      { id: 'orange', name: 'Oranye Jeruk', main: '#fb923c', light: '#fed7aa' },
      { id: 'snow', name: 'Putih Susu', main: '#cbd5e1', light: '#ffffff' },
      { id: 'dark', name: 'Hitam Ninja', main: '#334155', light: '#64748b' }
    ];

    const OUTFITS = [
      { id: 'scarf', name: '🧣 Syal Petualang' },
      { id: 'overalls', name: '👖 Baju Kodok' },
      { id: 'tuxedo', name: '🤵 Tuksedo Dasi' },
      { id: 'royal', name: '👑 Jubah Raja' },
      { id: 'ninja', name: '🥷 Sabuk Ninja' },
      { id: 'hoodie', name: '🧥 Hoodie Sporty' },
      { id: 'none', name: '👕 Polos Imut' }
    ];

    const HATS = [
      { id: 'catears', name: '🐱 Telinga Kucing' },
      { id: 'bunny', name: '🐰 Telinga Kelinci' },
      { id: 'leaf', name: '🌱 Tunas Daun' },
      { id: 'crown', name: '👑 Mahkota Raja' },
      { id: 'wizard', name: '🧙 Topi Penyihir' },
      { id: 'halo', name: '😇 Halo Malaikat' },
      { id: 'bow', name: '🎀 Pita Besar' },
      { id: 'cowboy', name: '🤠 Topi Sheriff' },
      { id: 'none', name: '❌ Tanpa Topi' }
    ];

    const EYES = [
      { id: 'cute', name: '🥺 Bulat Berkilau' },
      { id: 'cool', name: '😎 Kacamata Cool' },
      { id: 'happy', name: '😆 Senyum ^w^' },
      { id: 'fierce', name: '😠 Fokus Garang' },
      { id: 'derp', name: '🤪 Kocak :>' }
    ];

    let currentSkin = {
      color: 'sky',
      outfit: 'scarf',
      hat: 'catears',
      eyes: 'cute'
    };

    try {
      const raw = localStorage.getItem(SKIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        currentSkin = {
          color: COLORS.some((c) => c.id === parsed.color) ? parsed.color : 'sky',
          outfit: OUTFITS.some((o) => o.id === parsed.outfit) ? parsed.outfit : 'scarf',
          hat: HATS.some((h) => h.id === parsed.hat) ? parsed.hat : 'catears',
          eyes: EYES.some((e) => e.id === parsed.eyes) ? parsed.eyes : 'cute'
        };
      }
    } catch (_e) {
      // Ignore storage error
    }

    const ts = GAME_CONSTANTS.TILE_SIZE;
    let canvasTex = this.textures.exists('sprite_player')
      ? this.textures.get('sprite_player')
      : this.textures.createCanvas('sprite_player', ts, ts);

    const drawCharacter = (ctx, scale = 1, skin = currentSkin) => {
      ctx.save();
      ctx.clearRect(0, 0, ts * scale, ts * scale);
      ctx.scale(scale, scale);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const colObj = COLORS.find((c) => c.id === skin.color) || COLORS[0];

      // 0. Ekor Menggemaskan & Jubah Belakang
      if (skin.outfit === 'royal') {
        // Jubah merah kerajaan berkibar di belakang
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(8, 18);
        ctx.lineTo(1, 29);
        ctx.lineTo(13, 29);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        // Ekor melengkung lucu di belakang tubuh
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(9, 25);
        ctx.quadraticCurveTo(2, 24, 3, 18);
        ctx.stroke();

        ctx.strokeStyle = colObj.main;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(9, 25);
        ctx.quadraticCurveTo(2, 24, 3, 18);
        ctx.stroke();

        // Ujung ekor putih mungil
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(3, 18, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Sepatu Bot Mungil (Kiri & Kanan) dengan Sol Putih
      ctx.fillStyle = '#23171d';
      ctx.beginPath();
      ctx.roundRect(8.5, 26.5, 5.5, 5, 2);
      ctx.roundRect(18.5, 26.5, 5.5, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(9.5, 27, 3.5, 2.5);
      ctx.fillRect(19.5, 27, 3.5, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9, 29.5, 4.5, 1.2);
      ctx.fillRect(19, 29.5, 4.5, 1.2);

      // 2. Badan / Torso Chibi (Terpisah dari kepala, punya pinggang & baju!)
      let sleeveColor = colObj.main;
      if (skin.outfit === 'tuxedo') sleeveColor = '#1e293b';
      else if (skin.outfit === 'royal') sleeveColor = '#b91c1c';
      else if (skin.outfit === 'ninja') sleeveColor = '#0f172a';
      else if (skin.outfit === 'hoodie') sleeveColor = '#eab308';

      // Dasar torso
      ctx.fillStyle = colObj.main;
      ctx.beginPath();
      ctx.roundRect(9, 18, 14, 10, 4);
      ctx.fill();

      // Detail Kostum / Baju pada Torso
      if (skin.outfit === 'scarf') {
        // Baju petualang + Syal merah tebal dengan ujung berkibar
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(9.5, 20, 13, 7.5);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(7.5, 17.5, 17, 4);
        ctx.fillRect(6, 20, 4, 6);
        ctx.fillStyle = '#fda4af';
        ctx.fillRect(9, 18.2, 13, 1.3);
      } else if (skin.outfit === 'overalls') {
        // Kaos putih + Baju Kodok Denim Biru dengan 2 kancing emas
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(9.5, 18.5, 13, 4);
        sleeveColor = '#ffffff';
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(9.5, 21.5, 13, 6);
        ctx.fillRect(11, 18.5, 2.5, 4);
        ctx.fillRect(18.5, 18.5, 2.5, 4);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(11.3, 21, 1.8, 1.8);
        ctx.fillRect(18.8, 21, 1.8, 1.8);
      } else if (skin.outfit === 'tuxedo') {
        // Jas Tuksedo Hitam + Kemeja Putih V + Dasi Kupu-kupu Merah
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(9.5, 18.5, 13, 9);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(13, 18.5);
        ctx.lineTo(19, 18.5);
        ctx.lineTo(16, 25);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(13.5, 19, 5, 2.4);
      } else if (skin.outfit === 'royal') {
        // Jubah Kerajaan Merah + Kerah Bulu Putih + Sabuk Emas Permata
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(9.5, 18.5, 13, 9);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(8.5, 18, 15, 2.5);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(9.5, 22.5, 13, 2.2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(15, 22, 2.5, 3);
      } else if (skin.outfit === 'ninja') {
        // Gi Ninja Hitam + Sabuk Silang Merah
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(9.5, 18.5, 13, 9);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(9.5, 23, 13, 2.2);
      } else if (skin.outfit === 'hoodie') {
        // Hoodie Kuning Sporty + Tali Hoodie Putih + Kantong Depan
        ctx.fillStyle = '#eab308';
        ctx.fillRect(9.5, 18.5, 13, 9);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(11.5, 22.5, 9, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(13.5, 19, 1.3, 3.2);
        ctx.fillRect(17.5, 19, 1.3, 3.2);
      } else {
        // Polos Imut dengan Bercak Perut Terang Bulat
        ctx.fillStyle = colObj.light;
        ctx.beginPath();
        ctx.ellipse(16, 23, 4.5, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outline Torso
      ctx.strokeStyle = '#23171d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(9, 18, 14, 9.5, 3.5);
      ctx.stroke();

      // 3. Tangan Mungil di Samping Kiri & Kanan Badan
      // Lengan kiri
      ctx.fillStyle = sleeveColor;
      ctx.beginPath();
      ctx.roundRect(5.2, 19, 4.2, 5.8, 2);
      ctx.fill();
      ctx.stroke();
      // Telapak tangan kiri bulat
      ctx.fillStyle = colObj.light;
      ctx.beginPath();
      ctx.arc(7.2, 24.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Lengan kanan
      ctx.fillStyle = sleeveColor;
      ctx.beginPath();
      ctx.roundRect(22.6, 19, 4.2, 5.8, 2);
      ctx.fill();
      ctx.stroke();
      // Telapak tangan kanan bulat
      ctx.fillStyle = colObj.light;
      ctx.beginPath();
      ctx.arc(24.8, 24.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4. Kepala Chibi Berpipi Gembil (Bentuk Chibi dengan Pipi Tembem & Jambul Kecil!)
      ctx.fillStyle = colObj.main;
      ctx.beginPath();
      // Kepala atas + pipi bawah yang sedikit lebih lebar (siluet chibi imut)
      ctx.roundRect(6.5, 5.5, 19, 14, [7, 7, 6, 6]);
      ctx.fill();

      // Highlight dahi & wajah terang
      ctx.fillStyle = colObj.light;
      ctx.beginPath();
      ctx.roundRect(8.5, 7, 15.5, 10.5, 5);
      ctx.fill();

      // Jika outfit ninja, tambahkan ikat kepala merah di dahi
      if (skin.outfit === 'ninja') {
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(6.5, 8.5, 19, 2.6);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(15, 8.8, 4, 2);
      }

      // Outline Kepala Chibi + Jambul Rambut Kecil di Samping Pipi
      ctx.strokeStyle = '#23171d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(6.5, 5.5, 19, 14, [7, 7, 6, 6]);
      ctx.stroke();

      // 5. Pipi Merona Pink & Mulut Kucing "w" Imut
      ctx.fillStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.beginPath();
      ctx.ellipse(9.8, 15.8, 2.2, 1.3, 0, 0, Math.PI * 2);
      ctx.ellipse(23.8, 15.8, 2.2, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mulut kecil "w" (cat smile) di antara kedua mata
      ctx.strokeStyle = '#23171d';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(14.5, 16.2);
      ctx.quadraticCurveTo(15.6, 17.6, 16.8, 16.2);
      ctx.quadraticCurveTo(18.0, 17.6, 19.1, 16.2);
      ctx.stroke();

      // 6. Gaya Mata / Ekspresi Wajah
      if (skin.eyes === 'cool') {
        // Kacamata Hitam Pixel Cool
        ctx.fillStyle = '#09090b';
        ctx.fillRect(8, 11, 17.5, 1.8);
        ctx.fillRect(9.5, 11, 5.8, 4.5);
        ctx.fillRect(18, 11, 5.8, 4.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(10.5, 11.8, 2, 1.6);
        ctx.fillRect(19, 11.8, 2, 1.6);
      } else if (skin.eyes === 'happy') {
        // Mata Senyum Melengkung ^w^
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(10, 14.2);
        ctx.quadraticCurveTo(12.2, 11, 14.5, 14.2);
        ctx.moveTo(19, 14.2);
        ctx.quadraticCurveTo(21.2, 11, 23.5, 14.2);
        ctx.stroke();
      } else if (skin.eyes === 'fierce') {
        // Mata Bersemangat dengan Alis
        ctx.fillStyle = '#23171d';
        ctx.beginPath();
        ctx.arc(12.5, 13.5, 2.3, 0, Math.PI * 2);
        ctx.arc(21, 13.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(11.5, 12.2, 1.5, 1.5);
        ctx.fillRect(20, 12.2, 1.5, 1.5);
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(9.8, 10.5);
        ctx.lineTo(14.8, 12);
        ctx.moveTo(23.8, 10.5);
        ctx.lineTo(18.8, 12);
        ctx.stroke();
      } else if (skin.eyes === 'derp') {
        // Mata Kocak :>
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(12.5, 13.2, 3, 0, Math.PI * 2);
        ctx.arc(21, 13.2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#23171d';
        ctx.fillRect(11, 11.5, 2.2, 2.2);
        ctx.fillRect(21, 13.5, 2.2, 2.2);
      } else {
        // Default: Mata Anime Bulat Besar Berkilau Ganda
        ctx.fillStyle = '#23171d';
        ctx.beginPath();
        ctx.ellipse(12.2, 13.2, 2.3, 2.8, 0, 0, Math.PI * 2);
        ctx.ellipse(21.2, 13.2, 2.3, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Bintang kilau mata atas & bawah
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(11.4, 12.1, 1.15, 0, Math.PI * 2);
        ctx.arc(20.4, 12.1, 1.15, 0, Math.PI * 2);
        ctx.arc(13.0, 14.3, 0.6, 0, Math.PI * 2);
        ctx.arc(22.0, 14.3, 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Topi, Telinga Hewan, & Aksesoris Kepala
      if (skin.hat === 'catears') {
        // Telinga Kucing Runcing Imut + Kumis Kucing di Pipi!
        ctx.fillStyle = colObj.main;
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.6;
        // Telinga kiri
        ctx.beginPath();
        ctx.moveTo(7, 8);
        ctx.lineTo(6, 1.2);
        ctx.lineTo(13, 5.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Telinga kanan
        ctx.beginPath();
        ctx.moveTo(19, 5.8);
        ctx.lineTo(26, 1.2);
        ctx.lineTo(25, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Bagian dalam telinga pink
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.moveTo(8, 6.8);
        ctx.lineTo(7.4, 3);
        ctx.lineTo(11.4, 5.8);
        ctx.closePath();
        ctx.moveTo(20.6, 5.8);
        ctx.lineTo(24.6, 3);
        ctx.lineTo(24, 6.8);
        ctx.closePath();
        ctx.fill();
        // Kumis kucing mungil di pipi kiri & kanan
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(4.5, 14);
        ctx.lineTo(7.5, 14.5);
        ctx.moveTo(4.5, 16.2);
        ctx.lineTo(7.5, 15.8);
        ctx.moveTo(24.5, 14.5);
        ctx.lineTo(27.5, 14);
        ctx.moveTo(24.5, 15.8);
        ctx.lineTo(27.5, 16.2);
        ctx.stroke();
      } else if (skin.hat === 'bunny') {
        // Telinga Kelinci Panjang Menggemaskan (Satu tegak, satu sedikit menekuk lucu!)
        ctx.fillStyle = colObj.light;
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.5;
        // Telinga kiri tegak
        ctx.beginPath();
        ctx.ellipse(11, 3.5, 2.6, 5.2, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Telinga kanan agak miring
        ctx.beginPath();
        ctx.ellipse(21.5, 3.8, 2.6, 5.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bagian dalam pink
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.ellipse(11, 3.8, 1.2, 3.2, -0.15, 0, Math.PI * 2);
        ctx.ellipse(21.5, 4.0, 1.2, 3.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (skin.hat === 'leaf') {
        // Tangkai & 2 Daun Tunas Segar
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(16, 6);
        ctx.lineTo(16, 2.5);
        ctx.stroke();
        ctx.fillStyle = '#5cb83c';
        ctx.beginPath();
        ctx.ellipse(12.5, 3, 3.8, 2.1, -0.35, 0, Math.PI * 2);
        ctx.ellipse(19.5, 3, 3.8, 2.1, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (skin.hat === 'crown') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(8.5, 6.5);
        ctx.lineTo(7.5, 1);
        ctx.lineTo(12.5, 4);
        ctx.lineTo(16, 0.5);
        ctx.lineTo(19.5, 4);
        ctx.lineTo(24.5, 1);
        ctx.lineTo(23.5, 6.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.arc(16, 4.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (skin.hat === 'wizard') {
        ctx.fillStyle = '#6d28d9';
        ctx.beginPath();
        ctx.moveTo(4, 7);
        ctx.lineTo(28, 7);
        ctx.lineTo(17, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(8.5, 5, 15, 2);
      } else if (skin.hat === 'halo') {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(16, 2.2, 7.5, 2.0, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (skin.hat === 'bow') {
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(16, 5.2);
        ctx.lineTo(8.5, 1);
        ctx.lineTo(8.5, 8.5);
        ctx.closePath();
        ctx.moveTo(16, 5.2);
        ctx.lineTo(23.5, 1);
        ctx.lineTo(23.5, 8.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(16, 5.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (skin.hat === 'cowboy') {
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#23171d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(3.5, 5, 25, 2.8, 1.5);
        ctx.roundRect(8.5, 1, 15, 5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(8.5, 4.2, 15, 1.5);
      }

      ctx.restore();
    };

    const refreshGameTexture = () => {
      const ctx = canvasTex.getContext();
      drawCharacter(ctx, 1, currentSkin);
      canvasTex.refresh();
    };

    refreshGameTexture();

    window.characterCustomizer = {
      COLORS,
      OUTFITS,
      HATS,
      EYES,
      getSkin() {
        return { ...currentSkin };
      },
      setSkin(partial) {
        currentSkin = { ...currentSkin, ...partial };
        try {
          localStorage.setItem(SKIN_STORAGE_KEY, JSON.stringify(currentSkin));
        } catch (_e) {
          // Ignore
        }
        refreshGameTexture();
      },
      randomize() {
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
        this.setSkin({
          color: pick(COLORS),
          outfit: pick(OUTFITS),
          hat: pick(HATS),
          eyes: pick(EYES)
        });
      },
      renderToPreviewCanvas(canvasEl) {
        if (!canvasEl) return;
        const ctx = canvasEl.getContext('2d');
        drawCharacter(ctx, 4, currentSkin);
      }
    };
  }

  initProceduralAudio() {
    const AUDIO_STORAGE_KEY = 'trial_of_ten_audio_v1';
    let saved = { muted: false, bgmVolume: 0.6, sfxVolume: 0.8 };
    try {
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        saved = {
          muted: Boolean(parsed.muted),
          bgmVolume: typeof parsed.bgmVolume === 'number' ? parsed.bgmVolume : 0.6,
          sfxVolume: typeof parsed.sfxVolume === 'number' ? parsed.sfxVolume : 0.8
        };
      }
    } catch (_e) {
      // Ignore storage error
    }

    // Melodi Kawaii Music-Box & Marimba Imut (64 step bouncy & playful ala Kirby / Yoshi / Cat Mario!)
    // Nada ceria dengan loncatan oktaf lucu & ornamen bell chime
    const MELODY_NOTES = [
      // Bar 1-2: Pembuka imut melompat-lompat
      523.25, 659.25, 783.99, 1046.5, 880.0, 1046.5, 783.99, 0,
      698.46, 880.0, 783.99, 659.25, 587.33, 783.99, 659.25, 0,
      // Bar 3-4: Variasi genit naik ke nada tinggi
      523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.51, 1046.5, 783.99,
      880.0, 783.99, 698.46, 587.33, 523.25, 1046.5, 523.25, 0,
      // Bar 5-6: Bagian bridge bubbly & lucu
      880.0, 0, 987.77, 1046.5, 783.99, 0, 659.25, 783.99,
      698.46, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99, 0,
      // Bar 7-8: Penutup riang gembira
      1046.5, 987.77, 880.0, 783.99, 698.46, 880.0, 783.99, 659.25,
      587.33, 783.99, 1174.66, 987.77, 1046.5, 0, 1046.5, 0
    ];

    const CHIME_NOTES = [
      0, 0, 1567.98, 0, 0, 1760.0, 0, 1318.51,
      0, 1396.91, 0, 1318.51, 0, 1174.66, 1318.51, 0,
      0, 0, 1567.98, 0, 1760.0, 0, 1567.98, 0,
      1396.91, 0, 1174.66, 0, 1046.5, 1567.98, 2093.0, 0,
      1318.51, 0, 0, 1567.98, 1318.51, 0, 1046.5, 0,
      1174.66, 0, 1318.51, 0, 1174.66, 0, 1567.98, 0,
      1567.98, 0, 1318.51, 0, 1174.66, 0, 1318.51, 0,
      1174.66, 0, 1567.98, 0, 2093.0, 0, 1046.5, 0
    ];

    const BASS_NOTES = [
      261.63, 392.0, 261.63, 392.0, 220.0, 329.63, 220.0, 329.63,
      174.61, 261.63, 196.0, 293.66, 261.63, 329.63, 392.0, 196.0,
      261.63, 392.0, 261.63, 392.0, 293.66, 440.0, 261.63, 392.0,
      174.61, 261.63, 196.0, 293.66, 261.63, 196.0, 261.63, 0,
      220.0, 329.63, 246.94, 392.0, 261.63, 392.0, 220.0, 329.63,
      174.61, 261.63, 196.0, 293.66, 196.0, 293.66, 392.0, 196.0,
      261.63, 392.0, 220.0, 329.63, 174.61, 261.63, 196.0, 329.63,
      196.0, 293.66, 196.0, 246.94, 261.63, 0, 261.63, 0
    ];

    const audioManager = {
      muted: saved.muted,
      bgmVolume: saved.bgmVolume,
      sfxVolume: saved.sfxVolume,
      bgmStep: 0,
      bgmTimer: null,
      scareSilenceUntil: 0,

      save() {
        try {
          localStorage.setItem(
            AUDIO_STORAGE_KEY,
            JSON.stringify({
              muted: this.muted,
              bgmVolume: this.bgmVolume,
              sfxVolume: this.sfxVolume
            })
          );
        } catch (_e) {
          // Ignore
        }
      },

      getContext() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!window._sfxCtx) {
          window._sfxCtx = new AudioCtx();
        }
        if (window._sfxCtx.state === 'suspended') {
          window._sfxCtx.resume().catch(() => {});
        }
        return window._sfxCtx;
      },

      startBgm() {
        if (this.bgmTimer) return;
        const stepMs = 140; // Tempo bouncy imut
        this.bgmTimer = setInterval(() => {
          this.playBgmStep();
        }, stepMs);
      },

      playBgmStep() {
        if (this.muted || this.bgmVolume <= 0.005) return;
        if (Date.now() < this.scareSilenceUntil) return;
        const ctx = this.getContext();
        if (!ctx || ctx.state !== 'running') return;

        const step = this.bgmStep % MELODY_NOTES.length;
        this.bgmStep += 1;

        const leadFreq = MELODY_NOTES[step];
        const chimeFreq = CHIME_NOTES[step];
        const bassFreq = BASS_NOTES[step];
        const now = ctx.currentTime;

        // 1. Suara Lead Kawaii Marimba / Music Box (Triangle + pitch slide "bloop" imut)
        if (leadFreq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          // Efek "bloop" naik sedikit di awal nada agar terdengar kenyal dan lucu
          osc.frequency.setValueAtTime(leadFreq * 0.88, now);
          osc.frequency.exponentialRampToValueAtTime(leadFreq, now + 0.022);

          const vol = 0.11 * this.bgmVolume;
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(vol, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.135);
        }

        // 2. Ornamen Bell Chime Berkilau (Sine wave oktaf tinggi seperti kotak musik)
        if (chimeFreq > 0) {
          const cOsc = ctx.createOscillator();
          const cGain = ctx.createGain();
          cOsc.type = 'sine';
          cOsc.frequency.setValueAtTime(chimeFreq, now);

          const cVol = 0.055 * this.bgmVolume;
          cGain.gain.setValueAtTime(cVol, now);
          cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);

          cOsc.connect(cGain);
          cGain.connect(ctx.destination);
          cOsc.start(now);
          cOsc.stop(now + 0.115);
        }

        // 3. Suara Bass Gelembung Imut (Sine-triangle lembut)
        if (bassFreq > 0) {
          const bOsc = ctx.createOscillator();
          const bGain = ctx.createGain();
          bOsc.type = 'sine';
          bOsc.frequency.setValueAtTime(bassFreq * 1.04, now);
          bOsc.frequency.exponentialRampToValueAtTime(bassFreq, now + 0.03);

          const bVol = 0.095 * this.bgmVolume;
          bGain.gain.setValueAtTime(bVol, now);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);

          bOsc.connect(bGain);
          bGain.connect(ctx.destination);
          bOsc.start(now);
          bOsc.stop(now + 0.13);
        }
      },

      setMuted(val) {
        this.muted = Boolean(val);
        this.save();
      },

      setBgmVolume(val) {
        this.bgmVolume = Math.max(0, Math.min(1, Number(val)));
        this.save();
      },

      setSfxVolume(val) {
        this.sfxVolume = Math.max(0, Math.min(1, Number(val)));
        this.save();
      }
    };

    window.audioManager = audioManager;
    audioManager.startBgm();

    const unlockAudio = () => {
      audioManager.getContext();
      audioManager.startBgm();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });

    // Efek Suara Kartun Imut & Kenyal ("Boing", "Pop", "Twinkle", "Slide Whistle")
    window.playProceduralSfx = (type) => {
      try {
        if (audioManager.muted || audioManager.sfxVolume <= 0.005) return;
        const ctx = audioManager.getContext();
        if (!ctx) return;

        const volScale = audioManager.sfxVolume;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        switch (type) {
          case 'jump':
            // Suara "Boing-oing~!" slime kenyal yang imut
            osc.type = 'sine';
            osc.frequency.setValueAtTime(290, now);
            osc.frequency.exponentialRampToValueAtTime(620, now + 0.055);
            osc.frequency.exponentialRampToValueAtTime(480, now + 0.095);
            osc.frequency.exponentialRampToValueAtTime(840, now + 0.15);
            gain.gain.setValueAtTime(0.16 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now);
            osc.stop(now + 0.165);
            break;
          case 'dash':
            // Suara "Pyuuu-twing~!" peluit gelembung cepat
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.07);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.13);
            gain.gain.setValueAtTime(0.14 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
            osc.start(now);
            osc.stop(now + 0.14);
            break;
          case 'shoot':
            // Suara "Ploink-pop!" gelembung kartun lucu
            osc.type = 'sine';
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(1080, now + 0.045);
            osc.frequency.exponentialRampToValueAtTime(260, now + 0.13);
            gain.gain.setValueAtTime(0.17 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
            osc.start(now);
            osc.stop(now + 0.14);
            break;
          case 'switch':
            // Suara "Pip-pop!" bel lonceng mungil
            osc.type = 'sine';
            osc.frequency.setValueAtTime(659.25, now);
            osc.frequency.setValueAtTime(987.77, now + 0.045);
            gain.gain.setValueAtTime(0.12 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.105);
            break;
          case 'gravity':
            // Suara "Twinkle-ling~✨" tongkat sihir peri
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.setValueAtTime(659.25, now + 0.04);
            osc.frequency.setValueAtTime(783.99, now + 0.08);
            osc.frequency.setValueAtTime(1046.5, now + 0.12);
            osc.frequency.setValueAtTime(1318.51, now + 0.16);
            gain.gain.setValueAtTime(0.13 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.start(now);
            osc.stop(now + 0.225);
            break;
          case 'crumble':
            // Suara "Kuk-luk-plop!" kayu mainan bergoyang
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(349.23, now + 0.04);
            osc.frequency.setValueAtTime(261.63, now + 0.08);
            gain.gain.setValueAtTime(0.13 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            osc.start(now);
            osc.stop(now + 0.135);
            break;
          case 'trap':
          case 'death':
            // Suara "Woop-wiip-womp~ :>" peluit kartun terpeleset kulit pisang!
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(580, now);
            osc.frequency.exponentialRampToValueAtTime(1120, now + 0.065);
            osc.frequency.exponentialRampToValueAtTime(185, now + 0.26);
            gain.gain.setValueAtTime(0.16 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
            osc.start(now);
            osc.stop(now + 0.275);
            break;
          case 'win':
            // Fanfare kotak musik kawaii "Ta-da-da-daaa~♪"
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.setValueAtTime(659.25, now + 0.07);
            osc.frequency.setValueAtTime(783.99, now + 0.14);
            osc.frequency.setValueAtTime(1046.5, now + 0.21);
            osc.frequency.setValueAtTime(1318.51, now + 0.29);
            gain.gain.setValueAtTime(0.16 * volScale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
            osc.start(now);
            osc.stop(now + 0.47);
            break;
          case 'jumpscare': {
            // Matikan musik latar ceria seketika & paksa volume JUMPSCARE NAIK MAKSIMAL dengan Hard Distortion Overdrive!
            audioManager.scareSilenceUntil = Date.now() + 1600;
            const dur = 0.92;

            // Buat kurva WaveShaper Distortion ekstrem agar suara pecah, keras, dan sangat mengagetkan!
            const shaper = ctx.createWaveShaper();
            const k = 420;
            const nSamples = 44100;
            const curve = new Float32Array(nSamples);
            const deg = Math.PI / 180;
            for (let i = 0; i < nSamples; i++) {
              const x = (i * 2) / nSamples - 1;
              curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
            }
            shaper.curve = curve;
            shaper.oversample = '4x';

            const masterScareGain = ctx.createGain();
            // Boost volume hingga penuh (1.0) agar jauh lebih kencang dari suara game biasa!
            masterScareGain.gain.setValueAtTime(1.0, now);
            masterScareGain.gain.setValueAtTime(0.95, now + 0.65);
            masterScareGain.gain.exponentialRampToValueAtTime(0.01, now + dur);

            shaper.connect(masterScareGain);
            masterScareGain.connect(ctx.destination);

            // 1. LEDAKAN TRANSIENT 0ms ("BRAK!!" Gebrakan Awal Tanpa Jeda) + White-Noise Screamer
            const bufferSize = Math.floor(ctx.sampleRate * dur);
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const noiseData = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
              // Stutter / getaran amplitudo kasar setiap 35ms agar terdengar seperti teriakan histeris
              const stutter = Math.sin(i * 0.015) > -0.4 ? 1.0 : 0.45;
              noiseData[i] = (Math.random() * 2 - 1) * stutter;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.Q.setValueAtTime(3.2, now);
            // Rentang 2400Hz - 3600Hz adalah titik paling sensitif dan mengagetkan bagi telinga manusia!
            filter.frequency.setValueAtTime(3200, now);
            filter.frequency.exponentialRampToValueAtTime(1400, now + 0.14);
            filter.frequency.exponentialRampToValueAtTime(3600, now + 0.28);
            filter.frequency.exponentialRampToValueAtTime(1100, now + 0.55);
            filter.frequency.exponentialRampToValueAtTime(2900, now + 0.72);
            filter.frequency.exponentialRampToValueAtTime(700, now + dur);

            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(1.2, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.05, now + dur);
            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(shaper);
            noise.start(now);
            noise.stop(now + dur);

            // 2. JERITAN MONSTER MELENGKING (5 Oscillator FM Screamer di Frekuensi Puncak + LFO Panik)
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.type = 'sawtooth';
            lfo.frequency.setValueAtTime(58, now);
            lfoGain.gain.setValueAtTime(320, now);
            lfo.connect(lfoGain);
            lfo.start(now);
            lfo.stop(now + dur);

            [740, 1110, 1666, 2480, 3320].forEach((f, idx) => {
              const sOsc = ctx.createOscillator();
              const sGain = ctx.createGain();
              sOsc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
              sOsc.frequency.setValueAtTime(f * 1.25, now);
              sOsc.frequency.exponentialRampToValueAtTime(f * 1.65, now + 0.04);
              sOsc.frequency.exponentialRampToValueAtTime(f * 0.75, now + 0.24);
              sOsc.frequency.exponentialRampToValueAtTime(f * 1.45, now + 0.42);
              sOsc.frequency.exponentialRampToValueAtTime(f * 0.52, now + dur);
              lfoGain.connect(sOsc.frequency);

              sGain.gain.setValueAtTime(0.55, now);
              sGain.gain.exponentialRampToValueAtTime(0.01, now + dur);
              sOsc.connect(sGain);
              sGain.connect(shaper);
              sOsc.start(now);
              sOsc.stop(now + dur);
            });

            // 3. GEBRAKAN SUB-BASS JANTUNG ("BOOM!" 140Hz -> 24Hz)
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(145, now);
            osc.frequency.exponentialRampToValueAtTime(32, now + 0.15);
            osc.frequency.exponentialRampToValueAtTime(22, now + 0.85);
            gain.gain.setValueAtTime(1.0, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.88);
            osc.connect(shaper);
            osc.start(now);
            osc.stop(now + 0.9);
            break;
          }
          default:
            break;
        }
      } catch (_err) {
        // Ignore audio policy errors before user gesture
      }
    };
  }
}
