export class SwitchSystem {
  constructor(scene, initialState = 'R') {
    this.scene = scene;
    this.activeState = initialState === 'B' ? 'B' : 'R';
    this.redBlocks = [];
    this.blueBlocks = [];
  }

  registerBlock(sprite, color) {
    if (color === 'R') {
      this.redBlocks.push(sprite);
    } else if (color === 'B') {
      this.blueBlocks.push(sprite);
    }
    this.applySingleBlockState(sprite, color);
  }

  toggle() {
    this.activeState = this.activeState === 'R' ? 'B' : 'R';
    this.applyAllStates();
    if (this.scene.playSfx) {
      this.scene.playSfx('switch');
    }
    if (this.scene.onSwitchStateChanged) {
      this.scene.onSwitchStateChanged(this.activeState);
    }
  }

  applyAllStates() {
    for (const block of this.redBlocks) {
      this.applySingleBlockState(block, 'R');
    }
    for (const block of this.blueBlocks) {
      this.applySingleBlockState(block, 'B');
    }
  }

  applySingleBlockState(sprite, color) {
    if (!sprite || !sprite.body) return;
    const isActive = this.activeState === color;

    if (isActive) {
      sprite.setTexture(color === 'R' ? 'tile_red_on' : 'tile_blue_on');
      sprite.setAlpha(1);
      sprite.body.enable = true;
      sprite.body.checkCollision.none = false;
      sprite.body.checkCollision.up = true;
      sprite.body.checkCollision.down = true;
      sprite.body.checkCollision.left = true;
      sprite.body.checkCollision.right = true;
    } else {
      sprite.setTexture(color === 'R' ? 'tile_red_off' : 'tile_blue_off');
      sprite.setAlpha(0.32);
      sprite.body.enable = false;
      sprite.body.checkCollision.none = true;
    }
  }
}
