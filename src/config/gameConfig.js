export const GAME_CONSTANTS = {
  TILE_SIZE: 32,
  WIDTH: 960,
  HEIGHT: 540,
  GRAVITY: 1100,
  STORAGE_KEY: 'trial_of_ten_progress_v1',
  PLAYER: {
    MOVE_SPEED: 255,
    JUMP_VELOCITY: 535,
    DOUBLE_JUMP_VELOCITY: 410,
    DASH_SPEED: 620,
    DASH_DURATION: 160,
    DASH_COOLDOWN: 350,
    RECOIL_FORCE: 540,
    RECOIL_COOLDOWN: 260,
    MAX_FALL_SPEED: 750
  },
  ESCORT: {
    SPEED: 92,
    JUMP_FORCE: 410
  }
};

export function createPhaserConfig(scenes) {
  return {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_CONSTANTS.WIDTH,
    height: GAME_CONSTANTS.HEIGHT,
    backgroundColor: '#4a90c2',
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_CONSTANTS.WIDTH,
      height: GAME_CONSTANTS.HEIGHT
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: GAME_CONSTANTS.GRAVITY },
        debug: false
      }
    },
    scene: scenes
  };
}
