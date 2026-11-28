import { GAME_CONSTANTS } from '../config/gameConfig.js';

export class EscortRunner extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, speed = GAME_CONSTANTS.ESCORT.SPEED) {
    super(scene, x, y, 'sprite_runner');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.moveSpeed = speed;
    this.direction = 1;

    this.body.setSize(20, 26);
    this.body.setOffset(6, 6);
    this.body.setMaxVelocityY(GAME_CONSTANTS.PLAYER.MAX_FALL_SPEED);

    // Label kecil lucu di atas kepala EscortRunner
    this.tagText = scene.add.text(x, y - 24, '🐣 VIP', {
      fontSize: '10px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#23171d',
      backgroundColor: '#fef08a',
      padding: { x: 4, y: 2 }
    }).setOrigin(0.5);
  }

  update() {
    if (!this.active || !this.body || this.scene.isDead || this.scene.levelCompleted) return;

    this.body.setVelocityX(this.moveSpeed * this.direction);

    // Jika menabrak dinding di depan dan berada di tanah, coba lompat kecil
    const grounded = this.body.blocked.down || this.body.touching.down;
    if (grounded && (this.body.blocked.right || this.body.blocked.left)) {
      this.body.setVelocityY(-340);
    }

    if (this.tagText) {
      this.tagText.setPosition(this.x, this.y - 22);
    }
  }

  destroy(fromScene) {
    if (this.tagText) {
      this.tagText.destroy();
    }
    super.destroy(fromScene);
  }
}
