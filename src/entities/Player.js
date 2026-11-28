import { GAME_CONSTANTS } from '../config/gameConfig.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, levelData, resourceSystem, switchSystem) {
    super(scene, x, y, 'sprite_player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.levelData = levelData;
    this.resourceSystem = resourceSystem;
    this.switchSystem = switchSystem;

    this.body.setSize(20, 26);
    this.body.setOffset(6, 6);
    this.setCollideWorldBounds(false);
    this.body.setMaxVelocityY(GAME_CONSTANTS.PLAYER.MAX_FALL_SPEED);

    this.gravityDirection = 1; // 1 = normal, -1 = terbalik
    this.facing = 1; // 1 = kanan, -1 = kiri
    this.jumpsUsedInAir = 0;
    this.maxJumpsAllowed = 1; // Hanya 1x lompat (Single Jump)
    this.jumpsRemaining = 1;
    this.wasGrounded = false;
    this.lastGroundedTime = 0;
    this.lastJumpTime = 0;
    this.isDashing = false;
    this.dashCooldownUntil = 0;
    this.recoilCooldownUntil = 0;

    this.setupInputs();
  }

  setupInputs() {
    const kb = this.scene.input.keyboard;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys({
      A: Phaser.Input.Keyboard.KeyCodes.A,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      W: Phaser.Input.Keyboard.KeyCodes.W,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      K: Phaser.Input.Keyboard.KeyCodes.K,
      J: Phaser.Input.Keyboard.KeyCodes.J,
      X: Phaser.Input.Keyboard.KeyCodes.X,
      E: Phaser.Input.Keyboard.KeyCodes.E,
      Z: Phaser.Input.Keyboard.KeyCodes.Z
    });

    // Klik mouse untuk tembak (Star Blaster untuk lawan hewan ATAU dorongan Recoil)
    this.pointerDownHandler = (pointer) => {
      if (!this.active || this.scene.isDead || this.scene.levelCompleted || window.isSettingsOpen) return;
      if (this.scene.isDraggingPlatform) return;

      const worldPoint = pointer.positionToCamera(this.scene.cameras.main);
      const angle = Phaser.Math.Angle.Between(this.x, this.y, worldPoint.x, worldPoint.y);

      if (this.levelData.allowRecoil) {
        this.performRecoilShot(angle);
      } else if (this.levelData.allowBlaster !== false) {
        this.performBlasterShot(angle);
      }
    };
    this.scene.input.on('pointerdown', this.pointerDownHandler);
  }

  isGrounded() {
    return this.gravityDirection === 1
      ? this.body.blocked.down
      : this.body.blocked.up;
  }

  update(time) {
    if (!this.active || this.scene.isDead || this.scene.levelCompleted) return;

    const grounded = this.isGrounded();
    const notRisingFromJump =
      time - this.lastJumpTime > 120 &&
      this.body.velocity.y * this.gravityDirection >= -2;

    if (grounded && notRisingFromJump && !this.isDashing) {
      this.jumpsUsedInAir = 0;
      this.jumpsRemaining = this.maxJumpsAllowed;
      this.lastGroundedTime = time;
      this.wasGrounded = true;
    } else if (!grounded) {
      this.wasGrounded = false;
    }

    // 1. Input Aksi Lingkungan / Geser Platform (E atau Z)
    if (
      Phaser.Input.Keyboard.JustDown(this.keys.E) ||
      Phaser.Input.Keyboard.JustDown(this.keys.Z)
    ) {
      if (this.scene.levelBuilder) {
        this.scene.levelBuilder.cycleMovablePlatforms();
      }
    }

    // 2. Input Dash (Shift atau K)
    const dashPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.SHIFT) ||
      Phaser.Input.Keyboard.JustDown(this.keys.K);

    if (
      dashPressed &&
      this.levelData.allowDash !== false &&
      !this.isDashing &&
      time >= this.dashCooldownUntil
    ) {
      this.tryDash(time);
    }

    // 3. Input Tembak / Recoil via Keyboard (J atau X)
    const shootPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.J) ||
      Phaser.Input.Keyboard.JustDown(this.keys.X);

    if (shootPressed) {
      if (this.levelData.allowRecoil) {
        // Mode Recoil: Tombol J/X menembak ke arah bawah-belakang agar karakter terlontar maju-atas
        const down = this.cursors.down.isDown || this.keys.S.isDown;
        const up = this.cursors.up.isDown || this.keys.W.isDown;
        let aimX = -this.facing * 0.55;
        let aimY = 0.83 * this.gravityDirection;

        if (down) {
          aimX = 0;
          aimY = 1 * this.gravityDirection;
        } else if (up) {
          aimX = 0;
          aimY = -1 * this.gravityDirection;
        }
        const angle = Math.atan2(aimY, aimX);
        this.performRecoilShot(angle);
      } else if (this.levelData.allowBlaster !== false) {
        // Mode Star Blaster (Lawan Hewan / Boss): Tembak lurus ke arah hadap pemain!
        const angle = this.facing >= 0 ? 0 : Math.PI;
        this.performBlasterShot(angle);
      }
    }

    // Jika sedang dash, tahan kecepatan horizontal
    if (this.isDashing) {
      return;
    }

    // 4. Gerak Kiri / Kanan
    const moveLeft = this.cursors.left.isDown || this.keys.A.isDown;
    const moveRight = this.cursors.right.isDown || this.keys.D.isDown;

    if (moveLeft) {
      this.facing = -1;
      this.setFlipX(true);
      this.body.setVelocityX(
        Phaser.Math.Linear(this.body.velocity.x, -GAME_CONSTANTS.PLAYER.MOVE_SPEED, grounded ? 0.45 : 0.25)
      );
    } else if (moveRight) {
      this.facing = 1;
      this.setFlipX(false);
      this.body.setVelocityX(
        Phaser.Math.Linear(this.body.velocity.x, GAME_CONSTANTS.PLAYER.MOVE_SPEED, grounded ? 0.45 : 0.25)
      );
    } else {
      // Redam kecepatan horizontal
      this.body.setVelocityX(this.body.velocity.x * (grounded ? 0.72 : 0.94));
      if (Math.abs(this.body.velocity.x) < 8) {
        this.body.setVelocityX(0);
      }
    }

    // Animasi goyang waddle imut saat berjalan & miring sedikit saat di udara
    if (grounded && Math.abs(this.body.velocity.x) > 25) {
      this.angle = Math.sin(time * 0.028) * 6;
    } else if (!grounded) {
      this.angle = Phaser.Math.Clamp(this.body.velocity.y * 0.015 * this.facing, -10, 10);
    } else {
      this.angle = 0;
    }

    // 5. Lompat / Lompat Ganda (Spasi, W, atau Panah Atas)
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

    if (jumpPressed && this.levelData.allowJump !== false) {
      this.tryJump(grounded);
    }
  }

  tryJump(grounded) {
    const now = this.scene.time.now;
    if (now - this.lastJumpTime < 120) {
      return;
    }

    const withinCoyote = now - this.lastGroundedTime <= 90;
    const canSingleJump =
      (grounded || withinCoyote) &&
      this.jumpsUsedInAir === 0 &&
      this.jumpsRemaining > 0;

    // Wajib di tanah — hanya bisa 1x lompat (tidak bisa lompat lagi di udara!)
    if (!canSingleJump) {
      return;
    }

    if (!this.resourceSystem.canJump()) {
      this.scene.showFloatingAlert(this.x, this.y - 20, 'NO JUMPS LEFT!', '#f97316');
      return;
    }

    this.resourceSystem.consumeJump();
    this.body.setVelocityY(-GAME_CONSTANTS.PLAYER.JUMP_VELOCITY * this.gravityDirection);
    this.jumpsUsedInAir = 1;
    this.jumpsRemaining = 0;
    this.lastJumpTime = now;
    this.lastGroundedTime = 0;

    // Efek squash & stretch kenyal yang imut saat melompat!
    this.setScale(0.84, 1.18);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.easeOut'
    });

    if (this.scene.playSfx) {
      this.scene.playSfx('jump');
    }

    this.scene.spawnDustEffect(this.x, this.y + 12 * this.gravityDirection, 0x38bdf8);

    if (this.levelData.switchOnJump && this.switchSystem) {
      this.switchSystem.toggle();
    }
  }

  tryDash(time) {
    if (!this.resourceSystem.canDash()) {
      this.scene.showFloatingAlert(this.x, this.y - 20, 'NO DASHES LEFT!', '#f97316');
      return;
    }

    this.resourceSystem.consumeDash();
    this.isDashing = true;
    this.dashCooldownUntil = time + GAME_CONSTANTS.PLAYER.DASH_COOLDOWN;

    this.body.setAllowGravity(false);
    this.body.setVelocityY(0);
    this.body.setVelocityX(this.facing * GAME_CONSTANTS.PLAYER.DASH_SPEED);

    if (this.scene.playSfx) {
      this.scene.playSfx('dash');
    }

    this.scene.spawnDustEffect(this.x, this.y, 0xfacc15);

    this.scene.time.delayedCall(GAME_CONSTANTS.PLAYER.DASH_DURATION, () => {
      if (!this.active || !this.body) return;
      this.isDashing = false;
      this.body.setAllowGravity(true);
      this.body.setVelocityX(this.facing * GAME_CONSTANTS.PLAYER.MOVE_SPEED * 0.8);
    });
  }

  performRecoilShot(angle) {
    const now = this.scene.time.now;
    if (now < this.recoilCooldownUntil) return;

    if (!this.resourceSystem.canShoot()) {
      this.scene.showFloatingAlert(this.x, this.y - 20, 'NO AMMO LEFT!', '#f43f5e');
      return;
    }

    this.resourceSystem.consumeShot();
    this.recoilCooldownUntil = now + GAME_CONSTANTS.PLAYER.RECOIL_COOLDOWN;

    // Proyektil ditembakkan ke arah sudut bidikan, pemain terdorong ke arah berlawanan
    const force = GAME_CONSTANTS.PLAYER.RECOIL_FORCE;
    const recoilVx = -Math.cos(angle) * force;
    const recoilVy = -Math.sin(angle) * force;

    this.body.setVelocity(recoilVx, recoilVy);

    if (recoilVx !== 0) {
      this.facing = recoilVx > 0 ? 1 : -1;
      this.setFlipX(this.facing < 0);
    }

    if (this.scene.playSfx) {
      this.scene.playSfx('shoot');
    }

    this.scene.spawnProjectileVisual(this.x, this.y, angle);

    if (this.levelData.switchOnShoot && this.switchSystem) {
      this.switchSystem.toggle();
    }
  }

  performBlasterShot(angle) {
    const now = this.scene.time.now;
    if (now < this.recoilCooldownUntil) return;
    this.recoilCooldownUntil = now + 210;

    if (Math.cos(angle) !== 0) {
      this.facing = Math.cos(angle) >= 0 ? 1 : -1;
      this.setFlipX(this.facing < 0);
    }

    if (this.scene.playSfx) {
      this.scene.playSfx('shoot');
    }

    this.scene.spawnProjectileVisual(this.x, this.y, angle);
  }

  flipGravity() {
    this.gravityDirection *= -1;
    this.setFlipY(this.gravityDirection === -1);

    // Arcade Physics default gravity = +1100; untuk membalik gravitasi menjadi -1100,
    // setGravityY(-2200) ketika terbalik dan 0 ketika normal.
    if (this.gravityDirection === -1) {
      this.body.setGravityY(-GAME_CONSTANTS.GRAVITY * 2);
    } else {
      this.body.setGravityY(0);
    }

    this.body.setVelocityY(120 * this.gravityDirection);

    if (this.scene.playSfx) {
      this.scene.playSfx('gravity');
    }
    if (this.scene.updateHud) {
      this.scene.updateHud();
    }
  }

  destroy(fromScene) {
    if (this.scene && this.pointerDownHandler) {
      this.scene.input.off('pointerdown', this.pointerDownHandler);
    }
    super.destroy(fromScene);
  }
}
