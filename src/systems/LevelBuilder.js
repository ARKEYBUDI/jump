import { GAME_CONSTANTS } from '../config/gameConfig.js';

export class LevelBuilder {
  constructor(scene, switchSystem, trapSystem) {
    this.scene = scene;
    this.switchSystem = switchSystem;
    this.trapSystem = trapSystem;

    this.solids = scene.physics.add.staticGroup();
    this.fragiles = scene.physics.add.staticGroup();
    this.kaizoBlocks = scene.physics.add.staticGroup();
    this.jumpscareTraps = scene.physics.add.staticGroup();
    this.surpriseTriggers = scene.physics.add.staticGroup();
    this.switchBlocks = scene.physics.add.staticGroup();
    this.spikes = scene.physics.add.staticGroup();
    this.fakeBlocks = scene.physics.add.group({
      allowGravity: false,
      immovable: true
    });
    this.dynamicHazards = scene.physics.add.group({
      allowGravity: false,
      immovable: true
    });
    this.gravityOrbs = scene.physics.add.staticGroup();
    this.movablePlatforms = scene.physics.add.staticGroup();
    this.coins = scene.physics.add.staticGroup();
    this.critters = scene.physics.add.group({
      allowGravity: false,
      immovable: true
    });

    this.spawnPoint = { x: 96, y: 300 };
    this.finishPortal = null;
    this.movablePlatformList = [];
    this.critterList = [];
    this.totalCoins = 0;
    this.totalTargets = 0;
    this.bossCritter = null;
  }

  build(levelData) {
    const grid = levelData.grid || [];
    const ts = GAME_CONSTANTS.TILE_SIZE;

    for (let row = 0; row < grid.length; row++) {
      const line = grid[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        const x = col * ts + ts / 2;
        const y = row * ts + ts / 2;

        switch (ch) {
          case '#': {
            const tile = this.solids.create(x, y, 'tile_solid');
            tile.refreshBody();
            // Tambahkan dekorasi semak hijau di beberapa pijakan rumput yang aman
            if (
              row >= 4 &&
              row <= 13 &&
              col > 4 &&
              col < line.length - 5 &&
              col % 11 === 0 &&
              grid[row - 1]?.[col] === '.' &&
              grid[row - 1]?.[col + 1] === '.'
            ) {
              this.scene.add.image(x + 12, y - 24, 'deco_bush').setDepth(-2).setAlpha(0.92);
            }
            break;
          }
          case '~': {
            const fragile = this.fragiles.create(x, y, 'tile_fragile');
            fragile.refreshBody();
            this.trapSystem.registerFragileBlock(fragile);
            break;
          }
          case '!': {
            const fake = this.fakeBlocks.create(x, y, 'tile_fake');
            fake.body.setAllowGravity(false);
            fake.body.setImmovable(true);
            this.trapSystem.registerFakeBlock(fake);
            break;
          }
          case '^': {
            // Jika di dasar parit (row >= 14), tambahkan kolam Lava Merah / Acid Hijau ala "Traps Pack"
            if (row >= 14) {
              const fluidTex = Math.floor(col / 8) % 2 === 0 ? 'tile_lava' : 'tile_acid';
              this.scene.add.image(x, y + 2, fluidTex).setDepth(2);
            }
            this.createSpike(x, y, row, grid);
            break;
          }
          case '*': {
            // Bear Trap (Jebakan Rahang Besi Bergerigi yang tersembunyi di rumput lalu menutup mendadak!)
            const bTrap = this.spikes.create(x, y, 'tile_beartrap');
            bTrap.refreshBody();
            bTrap.body.setSize(20, 14);
            bTrap.body.setOffset(6, 16);
            this.trapSystem.registerHiddenSpike(bTrap);
            break;
          }
          case '<': {
            // Bronze Cannon / Meriam Perunggu yang menembakkan peluru / meluncur saat pemain sejajar!
            const turret = this.spikes.create(x, y, 'tile_turret');
            turret.refreshBody();
            turret.body.setSize(22, 20);
            turret.body.setOffset(5, 10);
            this.trapSystem.registerSlidingSpike(turret);
            break;
          }
          case 'O': {
            // Spinning Circular Saw Blade (Gergaji Bundar Besi Berputar & Patroli)
            this.createSawBlade(x, y);
            break;
          }
          case 'P': {
            // Swinging Pendulum Axe (Kapak Ayun Gantung Langit-Langit)
            this.createPendulumAxe(x, y);
            break;
          }
          case '?': {
            const kaizo = this.kaizoBlocks.create(x, y, 'tile_kaizo_shown');
            kaizo.refreshBody();
            this.trapSystem.registerKaizoBlock(kaizo);
            break;
          }
          case 'R':
          case 'B': {
            const tex = ch === 'R' ? 'tile_red_on' : 'tile_blue_on';
            const block = this.switchBlocks.create(x, y, tex);
            block.refreshBody();
            this.switchSystem.registerBlock(block, ch);
            break;
          }
          case 'G': {
            const orb = this.gravityOrbs.create(x, y, 'tile_gravity');
            orb.body.setCircle(11, 5, 5);
            this.trapSystem.registerGravityOrb(orb);
            this.scene.tweens.add({
              targets: orb,
              y: y - 4,
              duration: 700,
              yoyo: true,
              repeat: -1
            });
            break;
          }
          case 'S': {
            this.spawnPoint = { x, y };
            break;
          }
          case 'F': {
            this.finishPortal = this.scene.physics.add.staticSprite(x, y, 'sprite_finish');
            this.finishPortal.body.setSize(22, 26);
            this.finishPortal.refreshBody();
            this.scene.tweens.add({
              targets: this.finishPortal,
              scaleX: 1.12,
              scaleY: 1.12,
              duration: 550,
              yoyo: true,
              repeat: -1
            });
            break;
          }
          case '$':
          case 'J': {
            // Hewan Kucing Imut Terkutuk (100% tampak seperti kucing M biasa tanpa aba-aba, tapi kalau kesenggol -> JUMPSCARE!)
            const scareKey = `L${levelData.id}_C_${col}_${row}`;
            const alreadyScared = window._triggeredScares && window._triggeredScares.has(scareKey);
            const c = this.createCritter(x, y, 'walk');
            if (!alreadyScared) {
              c.setData('isJumpscare', true);
              c.setData('scareKey', scareKey);
              c.setData('scareMsg', 'HEWANNYA KESURUPAN!!');
            }
            break;
          }
          case 'V': {
            // Lebah Terbang Imut Terkutuk (100% tampak seperti lebah W biasa tanpa aba-aba, tapi kalau kesenggol -> JUMPSCARE!)
            const scareKey = `L${levelData.id}_V_${col}_${row}`;
            const alreadyScared = window._triggeredScares && window._triggeredScares.has(scareKey);
            const c = this.createCritter(x, y, 'fly');
            if (!alreadyScared) {
              c.setData('isJumpscare', true);
              c.setData('scareKey', scareKey);
              c.setData('scareMsg', 'LEBAHNYA KESURUPAN!!');
            }
            break;
          }
          case '@': {
            // Blok Rumput Terkutuk (100% IDENTIK dengan blok rumput # biasa tanpa aba-aba, begitu diinjak -> JUMPSCARE!)
            const scareKey = `L${levelData.id}_B_${col}_${row}`;
            const alreadyScared = window._triggeredScares && window._triggeredScares.has(scareKey);
            if (alreadyScared) {
              const safeTile = this.solids.create(x, y, 'tile_solid');
              safeTile.refreshBody();
            } else {
              const hauntedFloor = this.jumpscareTraps.create(x, y, 'tile_solid');
              hauntedFloor.setData('scareKey', scareKey);
              hauntedFloor.setData('scareMsg', 'BLOK RUMPUT TERKUTUK!!');
              hauntedFloor.body.setSize(30, 34);
              hauntedFloor.body.setOffset(1, -2);
            }
            break;
          }
          case 'h': {
            const trigger = this.surpriseTriggers.create(x, y, 'tile_solid');
            trigger.setVisible(false);
            trigger.setData('scareMsg', 'KAMU MENGINJAK SESUATU... TERLAMBAT!');
            trigger.setData('triggered', false);
            trigger.body.setSize(24, 24);
            trigger.refreshBody();
            break;
          }
          case 'C': {
            // Koin Bintang Emas (Untuk misi Pemburu Bintang!)
            const coin = this.coins.create(x, y, 'sprite_coin');
            coin.body.setCircle(11, 5, 5);
            this.totalCoins += 1;
            this.scene.tweens.add({
              targets: coin,
              y: y - 5,
              scaleX: 1.1,
              scaleY: 1.1,
              duration: 520,
              yoyo: true,
              repeat: -1
            });
            break;
          }
          case 'M': {
            // Hewan Mondar-Mandir Pengganggu (Kucing/Kelinci Jamur Imut yang suka ngedorong & ngerusuh!)
            this.createCritter(x, y, 'walk');
            break;
          }
          case 'H': {
            const critter = this.createCritter(x, y, 'walk');
            critter.setData('jumpscare', true);
            break;
          }
          case 'W': {
            // Hewan Terbang Mondar-Mandir (Lebah Gembil yang menghalangi jalur lompatan!)
            this.createCritter(x, y, 'fly');
            break;
          }
          case 'A': {
            // Hewan Penyerang (Rubah/Naga Api Imut yang menembakkan bola api & harus dilawan!)
            this.createCritter(x, y, 'attacker');
            this.totalTargets += 1;
            break;
          }
          case 'K': {
            // GIANT CUTE BOSS ("KING NYAN-CHONK" — Raja Kucing Gembil di Level Akhir!)
            this.createCritter(x, y - 16, 'boss');
            this.totalTargets += 1;
            break;
          }
          default:
            break;
        }
      }
    }

    if (levelData.escortConfig && Array.isArray(levelData.escortConfig.movablePlatforms)) {
      for (const cfg of levelData.escortConfig.movablePlatforms) {
        this.createMovablePlatform(cfg);
      }
    }

    this.trapSystem.configureDeceptiveFinish(levelData.deceptiveFinish);
    this.switchSystem.applyAllStates();

    return {
      spawnPoint: this.spawnPoint,
      finishPortal: this.finishPortal,
      worldWidth: (grid[0]?.length || 30) * ts,
      worldHeight: (grid.length || 16) * ts
    };
  }

  createSpike(x, y, row, grid) {
    const spike = this.spikes.create(x, y, 'tile_spike');
    const aboveChar = row > 0 && grid[row - 1] ? grid[row - 1][Math.floor(x / GAME_CONSTANTS.TILE_SIZE)] : '.';
    const isCeilingSpike = aboveChar === '#';
    if (isCeilingSpike) {
      spike.setFlipY(true);
    }

    spike.refreshBody();
    spike.body.setSize(18, 14);
    spike.body.setOffset(7, isCeilingSpike ? 2 : 16);
    return spike;
  }

  createSawBlade(x, y) {
    const saw = this.dynamicHazards.create(x, y, 'tile_saw');
    saw.body.setAllowGravity(false);
    saw.body.setImmovable(true);
    saw.body.setCircle(12, 4, 4);

    // Putar gergaji terus-menerus & bergerak patroli kanan-kiri
    this.scene.tweens.add({
      targets: saw,
      angle: 360,
      duration: 650,
      repeat: -1
    });

    this.scene.tweens.add({
      targets: saw,
      x: x + 72,
      duration: 1150,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  createPendulumAxe(x, y) {
    // Visual kapak ayun berporos di engsel atas
    const axeVisual = this.scene.add.image(x, y - 10, 'tile_pendulum').setOrigin(0.5, 0.08).setDepth(15);
    axeVisual.angle = -46;

    // Hitbox berbahaya pada mata kapak di ujung bawah
    const bladeHitbox = this.dynamicHazards.create(x, y + 66, 'tile_saw');
    bladeHitbox.setVisible(false);
    bladeHitbox.body.setAllowGravity(false);
    bladeHitbox.body.setImmovable(true);
    bladeHitbox.body.setCircle(16, 0, 0);

    const armLength = 74;
    this.scene.tweens.add({
      targets: axeVisual,
      angle: 46,
      duration: 1250,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        if (!bladeHitbox.active || !bladeHitbox.body) return;
        const rad = Phaser.Math.DegToRad(axeVisual.angle + 90);
        const hx = axeVisual.x + Math.cos(rad) * armLength;
        const hy = axeVisual.y + Math.sin(rad) * armLength;
        bladeHitbox.setPosition(hx, hy);
        bladeHitbox.body.reset(hx, hy);
      }
    });
  }

  createCritter(x, y, kind) {
    const texMap = {
      walk: 'sprite_critter_walk',
      fly: 'sprite_critter_fly',
      attacker: 'sprite_critter_atk',
      boss: 'sprite_boss'
    };
    const critter = this.critters.create(x, y, texMap[kind] || 'sprite_critter_walk');
    critter.body.setAllowGravity(false);
    critter.body.setImmovable(true);

    const isBoss = kind === 'boss';
    const isAttacker = kind === 'attacker' || isBoss;
    const hp = isBoss ? 10 : kind === 'attacker' ? 2 : 1;

    if (isBoss) {
      critter.body.setSize(52, 52);
      critter.body.setOffset(6, 10);
      this.bossCritter = critter;
    } else {
      critter.body.setSize(24, 22);
      critter.body.setOffset(4, 8);
    }

    critter.setData('kind', kind);
    critter.setData('hp', hp);
    critter.setData('maxHp', hp);
    critter.setData('originX', x);
    critter.setData('originY', y);
    critter.setData('patrolRange', isBoss ? 140 : kind === 'fly' ? 88 : 64);
    critter.setData('speed', isBoss ? 95 : kind === 'attacker' ? 78 : 68);
    critter.setData('dir', 1);
    critter.setData('nextShotTime', this.scene.time.now + Phaser.Math.Between(900, 1700));
    critter.setData('phaseOffset', Phaser.Math.Between(0, 1000));

    if (isAttacker) {
      const label = this.scene.add.text(
        x,
        y - (isBoss ? 40 : 22),
        isBoss ? `👑 RAJA MEONG (${hp}/${hp})` : `🔥 ❤️${hp}`,
        {
          fontSize: isBoss ? '12px' : '10px',
          fontFamily: 'monospace',
          fontStyle: 'bold',
          color: '#23171d',
          backgroundColor: isBoss ? '#fef08a' : '#fecdd3',
          padding: { x: 5, y: 2 }
        }
      ).setOrigin(0.5).setDepth(30);
      critter.setData('label', label);
    }

    this.critterList.push(critter);
    return critter;
  }

  spawnDynamicSpike(col, row) {
    const ts = GAME_CONSTANTS.TILE_SIZE;
    const x = col * ts + ts / 2;
    const y = row * ts + ts / 2;
    const spike = this.spikes.create(x, y, 'tile_spike');
    spike.refreshBody();
    spike.body.setSize(18, 14);
    spike.body.setOffset(7, 16);
    spike.setScale(0.2);
    this.scene.tweens.add({
      targets: spike,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut'
    });
  }

  createMovablePlatform(cfg) {
    const ts = GAME_CONSTANTS.TILE_SIZE;
    const widthPx = (cfg.widthTiles || 4) * ts;
    const x = cfg.col * ts + widthPx / 2;
    const y = cfg.row * ts + ts / 2;

    const plat = this.scene.add.tileSprite(x, y, widthPx, ts, 'tile_movable');
    this.scene.physics.add.existing(plat, true);

    plat.setData('config', cfg);
    plat.setData('startX', x);
    plat.setData('targetX', (cfg.targetCol ?? cfg.minCol) * ts + widthPx / 2);
    plat.setData('minX', cfg.minCol * ts + widthPx / 2);
    plat.setData('maxX', cfg.maxCol * ts + widthPx / 2);
    plat.setData('toggled', false);

    plat.setInteractive({ draggable: true, useHandCursor: true });
    plat.on('drag', (_pointer, dragX) => {
      const clampedX = Phaser.Math.Clamp(dragX, plat.getData('minX'), plat.getData('maxX'));
      plat.x = clampedX;
      plat.body.updateFromGameObject();
    });

    this.movablePlatforms.add(plat);
    this.movablePlatformList.push(plat);
  }

  cycleMovablePlatforms() {
    if (this.movablePlatformList.length === 0) return;

    for (const plat of this.movablePlatformList) {
      const toggled = !plat.getData('toggled');
      plat.setData('toggled', toggled);
      plat.x = toggled ? plat.getData('targetX') : plat.getData('startX');
      plat.body.updateFromGameObject();
    }

    if (this.scene.playSfx) {
      this.scene.playSfx('switch');
    }
  }
}
