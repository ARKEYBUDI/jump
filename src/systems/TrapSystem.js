import { GAME_CONSTANTS } from '../config/gameConfig.js';

const TROLL_TAUNTS = [
  'YAAAH KETIPU! :>',
  'JANGAN PERCAYA LANTAI ITU! :>',
  'AWAS JEBAKAN BATMAN! :>',
  'KIRA AMAN YA? :>',
  'HAHA KENA DEH! :>',
  'SABAR BOS, BARU LEVEL Segini :>',
  'SKILL ISSUE? :>'
];

export class TrapSystem {
  constructor(scene) {
    this.scene = scene;
    this.fragileBlocks = [];
    this.fakeBlocks = [];
    this.kaizoBlocks = [];
    this.hiddenSpikes = [];
    this.slidingSpikes = [];
    this.gravityOrbs = [];
    this.deceptiveConfig = null;
    this.deceptiveStepIndex = 0;
    this.deceptiveCooldownUntil = 0;
  }

  getRandomTaunt() {
    return TROLL_TAUNTS[Math.floor(Math.random() * TROLL_TAUNTS.length)];
  }

  registerFragileBlock(sprite) {
    sprite.setData('fragileState', 'idle');
    sprite.setData('originX', sprite.x);
    sprite.setData('originY', sprite.y);
    this.fragileBlocks.push(sprite);
  }

  registerFakeBlock(sprite) {
    sprite.setData('triggered', false);
    sprite.setData('isLethal', false);
    sprite.setData('originX', sprite.x);
    sprite.setData('originY', sprite.y);
    this.fakeBlocks.push(sprite);
  }

  registerKaizoBlock(sprite) {
    sprite.setData('revealed', false);
    sprite.setAlpha(0.01); // Tak terlihat sampai disundul dari bawah!
    this.kaizoBlocks.push(sprite);
  }

  registerHiddenSpike(sprite) {
    sprite.setData('popped', false);
    sprite.setAlpha(0); // Sembunyi total sampai pemain mendekat!
    sprite.body.enable = false;
    this.hiddenSpikes.push(sprite);
  }

  registerSlidingSpike(sprite) {
    sprite.setData('launched', false);
    this.slidingSpikes.push(sprite);
  }

  registerGravityOrb(sprite) {
    sprite.setData('cooldownUntil', 0);
    this.gravityOrbs.push(sprite);
  }

  configureDeceptiveFinish(config) {
    this.deceptiveConfig = config || null;
    this.deceptiveStepIndex = 0;
    this.deceptiveCooldownUntil = 0;
  }

  onHitKaizoBlock(player, block) {
    if (!block || block.getData('revealed')) return;
    // Aktif jika pemain menyundul dari bawah (atau menyentuh saat melompat ke atas)
    if (player.body.velocity.y <= 40 || player.y > block.y) {
      block.setData('revealed', true);
      block.setAlpha(1);
      if (this.scene.playSfx) {
        this.scene.playSfx('trap');
      }
      this.scene.showFloatingAlert(block.x, block.y - 22, 'BONK! BLOK GAIB! :>', '#facc15');
      this.scene.tweens.add({
        targets: block,
        y: block.y - 6,
        duration: 55,
        yoyo: true,
        onComplete: () => {
          if (block.body) block.refreshBody();
        }
      });
    }
  }

  onStepFragile(actor, block) {
    if (!block || !block.body || block.getData('fragileState') !== 'idle') return;

    block.setData('fragileState', 'shaking');
    if (this.scene.playSfx) {
      this.scene.playSfx('crumble');
    }

    // Bergetar singkat (~190ms) lalu runtuh
    this.scene.tweens.add({
      targets: block,
      x: block.getData('originX') + 3,
      duration: 30,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        if (!block || !block.scene || !block.body) return;
        block.setData('fragileState', 'broken');
        block.x = block.getData('originX');
        block.body.enable = false;
        block.body.checkCollision.none = true;

        this.scene.tweens.add({
          targets: block,
          alpha: 0.1,
          y: block.getData('originY') + 10,
          duration: 120
        });

        // Respawn pijakan rapuh setelah 2.2 detik
        this.scene.time.delayedCall(2200, () => {
          if (!block || !block.scene || !block.body) return;
          block.setData('fragileState', 'idle');
          block.setPosition(block.getData('originX'), block.getData('originY'));
          block.setAlpha(1);
          block.body.enable = true;
          block.body.checkCollision.none = false;
          block.body.updateFromGameObject();
        });
      }
    });
  }

  onTouchGravityOrb(actor, orb) {
    const now = this.scene.time.now;
    if (now < (orb.getData('cooldownUntil') || 0)) return;

    orb.setData('cooldownUntil', now + 650);
    if (actor && typeof actor.flipGravity === 'function') {
      actor.flipGravity();
    }

    this.scene.tweens.add({
      targets: orb,
      scale: 1.35,
      duration: 110,
      yoyo: true
    });
  }

  update(player, finishPortal) {
    if (!player || !player.active) return;

    // 1. Cek blok jebakan palsu (!) — Bisa di langit-langit (ambush jatuh) ATAU lantai palsu (jeblos!)
    for (const block of this.fakeBlocks) {
      if (!block.active || block.getData('triggered')) continue;

      const dx = Math.abs(player.x - block.x);
      const dy = player.y - block.y; // dy > 0 berarti player di bawah blok

      // A) Jebakan Atap / Ambush Atas: jatuh cepat saat pemain lewat di bawahnya
      const isUnderneath = dx < 58 && dy > 16 && dy < 390;
      // B) Lantai Palsu: jeblos saat pemain baru mau menginjaknya!
      const isSteppingOnFakeFloor = dx < 34 && dy >= -38 && dy <= 16;

      if (isUnderneath || isSteppingOnFakeFloor) {
        this.triggerFakeBlock(block, isSteppingOnFakeFloor);
      }
    }

    // 2. Cek Duri Tersembunyi (*) yang tiba-tiba nongol saat didekati!
    for (const spike of this.hiddenSpikes) {
      if (!spike.active || spike.getData('popped')) continue;
      const dist = Phaser.Math.Distance.Between(player.x, player.y, spike.x, spike.y);
      if (dist < 68) {
        spike.setData('popped', true);
        spike.setAlpha(1);
        spike.body.enable = true;
        spike.setScale(0.2);
        if (this.scene.playSfx) this.scene.playSfx('trap');
        this.scene.showFloatingAlert(spike.x, spike.y - 20, 'SURPRISE! :>', '#ef4444');
        this.scene.tweens.add({
          targets: spike,
          scale: 1,
          duration: 110,
          ease: 'Back.easeOut'
        });
      }
    }

    // 3. Cek Duri Geser / Sniper (<) yang meluncur ke arah pemain saat sejajar!
    for (const sSpike of this.slidingSpikes) {
      if (!sSpike.active || sSpike.getData('launched')) continue;
      const dx = sSpike.x - player.x;
      const dy = Math.abs(sSpike.y - player.y);
      if (dy < 44 && dx > 20 && dx < 220) {
        sSpike.setData('launched', true);
        if (this.scene.playSfx) this.scene.playSfx('dash');
        this.scene.showFloatingAlert(sSpike.x, sSpike.y - 22, 'NGEEEENG! :>', '#f43f5e');
        this.scene.tweens.add({
          targets: sSpike,
          x: sSpike.x - 160,
          duration: 520,
          yoyo: true,
          repeat: 1,
          onUpdate: () => {
            if (sSpike.body) sSpike.body.updateFromGameObject();
          }
        });
      }
    }

    // 4. Cek finish menipu (F) — Mendukung multi-step kabur berkali-kali!
    if (
      this.deceptiveConfig &&
      this.deceptiveConfig.enabled &&
      this.hasMoreDeceptiveSteps() &&
      this.scene.time.now >= this.deceptiveCooldownUntil &&
      finishPortal &&
      finishPortal.active
    ) {
      const dist = Phaser.Math.Distance.Between(player.x, player.y, finishPortal.x, finishPortal.y);
      const triggerDist = this.deceptiveConfig.triggerDistance || 78;

      if (dist <= triggerDist) {
        this.triggerDeceptiveFinish(finishPortal);
      }
    }
  }

  hasMoreDeceptiveSteps() {
    if (!this.deceptiveConfig || !this.deceptiveConfig.enabled) return false;
    const steps = this.getDeceptiveSteps();
    return this.deceptiveStepIndex < steps.length;
  }

  getDeceptiveSteps() {
    if (!this.deceptiveConfig) return [];
    if (Array.isArray(this.deceptiveConfig.steps) && this.deceptiveConfig.steps.length > 0) {
      return this.deceptiveConfig.steps;
    }
    if (this.deceptiveConfig.relocateToTile) {
      return [
        {
          relocateToTile: this.deceptiveConfig.relocateToTile,
          spawnHazardTiles: this.deceptiveConfig.spawnHazardTiles || [],
          taunt: 'EITS! PORTALNYA KABUR! :>'
        }
      ];
    }
    return [];
  }

  triggerFakeBlock(block, isFloor = false) {
    if (!block || block.getData('triggered')) return;
    block.setData('triggered', true);
    block.setTexture('tile_fake_active');
    if (this.scene.playSfx) {
      this.scene.playSfx('trap');
    }

    if (isFloor) {
      this.scene.showFloatingAlert(block.x, block.y - 18, 'LANTAI PALSU! :>', '#f43f5e');
    }

    // Bergetar super singkat lalu langsung ambrol!
    this.scene.tweens.add({
      targets: block,
      x: block.x + 3,
      duration: 24,
      yoyo: true,
      repeat: isFloor ? 2 : 3,
      onComplete: () => {
        if (!block || !block.body) return;
        block.setData('isLethal', !isFloor);
        if (isFloor) {
          // Lantai palsu langsung nonaktif collider atasnya agar pemain jeblos ke bawah!
          block.body.checkCollision.none = true;
        }
        block.body.setAllowGravity(true);
        block.body.setImmovable(false);
        block.body.setVelocityY(isFloor ? 480 : 540);
      }
    });
  }

  triggerDeceptiveFinish(finishPortal) {
    const steps = this.getDeceptiveSteps();
    if (this.deceptiveStepIndex >= steps.length) return;

    const currentStep = steps[this.deceptiveStepIndex];
    this.deceptiveStepIndex += 1;
    this.deceptiveCooldownUntil = this.scene.time.now + 450;

    if (this.scene.playSfx) {
      this.scene.playSfx('trap');
    }

    const tile = currentStep.relocateToTile;
    if (tile) {
      const targetX = tile.col * GAME_CONSTANTS.TILE_SIZE + GAME_CONSTANTS.TILE_SIZE / 2;
      const targetY = tile.row * GAME_CONSTANTS.TILE_SIZE + GAME_CONSTANTS.TILE_SIZE / 2;

      const msg = currentStep.taunt || `EITS KABUR LAGI! (${this.deceptiveStepIndex}/${steps.length}) :> `;
      this.scene.showFloatingAlert(finishPortal.x, finishPortal.y - 24, msg, '#f43f5e');

      this.scene.tweens.add({
        targets: finishPortal,
        x: targetX,
        y: targetY,
        duration: 250,
        ease: 'Back.easeOut',
        onComplete: () => {
          if (finishPortal.body) {
            finishPortal.body.reset(targetX, targetY);
          }
        }
      });
    }

    // Munculkan duri kejutan jika dikonfigurasi
    if (Array.isArray(currentStep.spawnHazardTiles) && this.scene.levelBuilder) {
      for (const h of currentStep.spawnHazardTiles) {
        this.scene.levelBuilder.spawnDynamicSpike(h.col, h.row);
      }
    }
  }
}
