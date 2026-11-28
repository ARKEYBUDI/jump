export class ResourceSystem {
  constructor(scene, resourceConfig = {}) {
    this.scene = scene;
    this.maxJumps = resourceConfig.maxJumps ?? null;
    this.maxDashes = resourceConfig.maxDashes ?? null;
    this.maxShots = resourceConfig.maxShots ?? null;

    this.jumpsLeft = this.maxJumps;
    this.dashesLeft = this.maxDashes;
    this.shotsLeft = this.maxShots;

    this.exhaustedTimer = null;
  }

  hasLimitedResources() {
    return this.maxJumps !== null || this.maxDashes !== null || this.maxShots !== null;
  }

  canJump() {
    return this.jumpsLeft === null || this.jumpsLeft > 0;
  }

  canDash() {
    return this.dashesLeft === null || this.dashesLeft > 0;
  }

  canShoot() {
    return this.shotsLeft === null || this.shotsLeft > 0;
  }

  consumeJump() {
    if (this.jumpsLeft === null) return true;
    if (this.jumpsLeft <= 0) return false;
    this.jumpsLeft -= 1;
    this.notifyAndCheckExhaustion();
    return true;
  }

  consumeDash() {
    if (this.dashesLeft === null) return true;
    if (this.dashesLeft <= 0) return false;
    this.dashesLeft -= 1;
    this.notifyAndCheckExhaustion();
    return true;
  }

  consumeShot() {
    if (this.shotsLeft === null) return true;
    if (this.shotsLeft <= 0) return false;
    this.shotsLeft -= 1;
    this.notifyAndCheckExhaustion();
    return true;
  }

  notifyAndCheckExhaustion() {
    if (this.scene.updateHud) {
      this.scene.updateHud();
    }

    // Jika seluruh jatah aksi aktif sudah 0, beri waktu singkat untuk meluncur ke finish;
    // jika belum sampai finish setelah momentum habis, picu respawn otomatis.
    const jumpsEmpty = this.jumpsLeft !== null && this.jumpsLeft <= 0;
    const dashesEmpty = this.dashesLeft === null ? true : this.dashesLeft <= 0;
    const shotsEmpty = this.shotsLeft === null ? true : this.shotsLeft <= 0;

    const allRelevantEmpty =
      (this.maxJumps !== null && jumpsEmpty && dashesEmpty) ||
      (this.maxShots !== null && shotsEmpty && dashesEmpty);

    if (allRelevantEmpty && !this.exhaustedTimer) {
      this.exhaustedTimer = this.scene.time.delayedCall(1150, () => {
        if (this.scene && !this.scene.levelCompleted && !this.scene.isDead) {
          this.scene.killPlayer('OUT OF MOVES!');
        }
      });
    }
  }

  formatHudString() {
    const parts = [];
    if (this.jumpsLeft !== null) parts.push(`LOMPAT: ${this.jumpsLeft}/${this.maxJumps}`);
    if (this.dashesLeft !== null) parts.push(`DASH: ${this.dashesLeft}/${this.maxDashes}`);
    if (this.shotsLeft !== null) parts.push(`PELURU: ${this.shotsLeft}/${this.maxShots}`);
    return parts.length > 0 ? parts.join('  |  ') : 'AKSI: TAK TERBATAS';
  }
}
