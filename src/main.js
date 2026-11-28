import { createPhaserConfig } from './config/gameConfig.js';
import { BootScene } from './scenes/BootScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { GameScene } from './scenes/GameScene.js';

// Matikan context menu klik kanan di area canvas agar kontrol mouse nyaman
window.addEventListener('contextmenu', (e) => {
  if (e.target && e.target.tagName === 'CANVAS') {
    e.preventDefault();
  }
});

const config = createPhaserConfig([BootScene, LevelSelectScene, GameScene]);
const game = new Phaser.Game(config);
window.game = game;

// Sinkronkan batas skala canvas setiap kali ukuran layar berubah agar klik/drag mouse tetap akurat di full-screen
function syncCanvasBounds() {
  if (game && game.scale) {
    game.scale.displaySize.setSize(window.innerWidth, window.innerHeight);
    game.scale.updateBounds();
    game.scale.updateScale();
  }
}

game.events.on('step', () => {
  if (
    game.scale &&
    (Math.abs(game.scale.displaySize.width - window.innerWidth) > 2 ||
      Math.abs(game.scale.displaySize.height - window.innerHeight) > 2)
  ) {
    syncCanvasBounds();
  }
});

window.addEventListener('resize', () => {
  setTimeout(syncCanvasBounds, 50);
});
document.addEventListener('fullscreenchange', () => {
  setTimeout(syncCanvasBounds, 50);
});
setTimeout(syncCanvasBounds, 200);

// ================= LOGIKA MENU SETTING, AUDIO, & PAUSE =================
const modal = document.getElementById('settings-modal');
const settingsToggleBtn = document.getElementById('settings-toggle-btn');
const closeXBtn = document.getElementById('settings-close-x');
const resumeBtn = document.getElementById('resume-game-btn');
const restartBtn = document.getElementById('restart-level-btn');
const exitLevelBtn = document.getElementById('exit-level-btn');
const muteBtn = document.getElementById('mute-toggle-btn');
const bgmSlider = document.getElementById('bgm-slider');
const sfxSlider = document.getElementById('sfx-slider');
const bgmVal = document.getElementById('bgm-val');
const sfxVal = document.getElementById('sfx-val');
const fsBtn = document.getElementById('fullscreen-btn');

window.isSettingsOpen = false;

function getActiveGameScene() {
  if (!game || !game.scene) return null;
  if (game.scene.isActive('GameScene')) {
    return game.scene.getScene('GameScene');
  }
  return null;
}

function syncAudioUiFromManager() {
  const am = window.audioManager;
  if (!am) return;
  const bgmPct = Math.round(am.bgmVolume * 100);
  const sfxPct = Math.round(am.sfxVolume * 100);
  if (bgmSlider) bgmSlider.value = String(bgmPct);
  if (sfxSlider) sfxSlider.value = String(sfxPct);
  if (bgmVal) bgmVal.textContent = `${bgmPct}%`;
  if (sfxVal) sfxVal.textContent = `${sfxPct}%`;
  if (muteBtn) {
    muteBtn.textContent = am.muted ? '🔇 SUARA: MATI (MUTE)' : '🔊 SUARA: AKTIF';
    muteBtn.className = am.muted ? 'action-btn btn-red' : 'action-btn btn-yellow';
  }
}

function openSettingsModal() {
  if (!modal) return;
  window.isSettingsOpen = true;
  modal.classList.remove('hidden');
  syncAudioUiFromManager();

  const gs = getActiveGameScene();
  if (gs && gs.physics && gs.physics.world) {
    gs.physics.world.pause();
  }
  if (restartBtn) restartBtn.style.display = gs ? 'inline-block' : 'none';
  if (exitLevelBtn) exitLevelBtn.style.display = gs ? 'inline-block' : 'none';
}

function closeSettingsModal() {
  if (!modal) return;
  window.isSettingsOpen = false;
  modal.classList.add('hidden');

  const gs = getActiveGameScene();
  if (gs && gs.physics && gs.physics.world) {
    gs.physics.world.resume();
  }
}

window.toggleSettingsModal = () => {
  if (window.isSettingsOpen) {
    closeSettingsModal();
  } else {
    openSettingsModal();
  }
};

if (settingsToggleBtn) {
  settingsToggleBtn.addEventListener('click', () => {
    if (window.playProceduralSfx) window.playProceduralSfx('switch');
    window.toggleSettingsModal();
  });
}

if (closeXBtn) {
  closeXBtn.addEventListener('click', closeSettingsModal);
}

if (resumeBtn) {
  resumeBtn.addEventListener('click', () => {
    if (window.playProceduralSfx) window.playProceduralSfx('switch');
    closeSettingsModal();
  });
}

if (restartBtn) {
  restartBtn.addEventListener('click', () => {
    const gs = getActiveGameScene();
    closeSettingsModal();
    if (gs) {
      gs.instantRestart();
    }
  });
}

if (exitLevelBtn) {
  exitLevelBtn.addEventListener('click', () => {
    const gs = getActiveGameScene();
    closeSettingsModal();
    if (gs) {
      gs.scene.start('LevelSelectScene');
    }
  });
}

if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    const am = window.audioManager;
    if (!am) return;
    am.setMuted(!am.muted);
    syncAudioUiFromManager();
    if (!am.muted && window.playProceduralSfx) {
      window.playProceduralSfx('switch');
    }
  });
}

if (bgmSlider) {
  bgmSlider.addEventListener('input', (e) => {
    const am = window.audioManager;
    const val = Number(e.target.value);
    if (bgmVal) bgmVal.textContent = `${val}%`;
    if (am) {
      am.setBgmVolume(val / 100);
    }
  });
}

if (sfxSlider) {
  sfxSlider.addEventListener('input', (e) => {
    const am = window.audioManager;
    const val = Number(e.target.value);
    if (sfxVal) sfxVal.textContent = `${val}%`;
    if (am) {
      am.setSfxVolume(val / 100);
    }
  });
}

if (fsBtn) {
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });
}

// Shortcut tombol ESC untuk membuka/menutup Menu Setting kapan saja
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (window.isSkinModalOpen) {
      closeSkinModal();
    } else {
      window.toggleSettingsModal();
    }
  }
});

// ================= LOGIKA MENU KUSTOMISASI SKIN & BAJU KARAKTER =================
const skinModal = document.getElementById('skin-modal');
const skinToggleBtn = document.getElementById('skin-toggle-btn');
const skinCloseXBtn = document.getElementById('skin-close-x');
const skinSaveBtn = document.getElementById('skin-save-btn');
const skinRandomBtn = document.getElementById('skin-random-btn');
const skinPreviewCanvas = document.getElementById('skin-preview-canvas');
const skinSummaryLabel = document.getElementById('skin-summary-label');

const colorContainer = document.getElementById('skin-color-options');
const outfitContainer = document.getElementById('skin-outfit-options');
const hatContainer = document.getElementById('skin-hat-options');
const eyeContainer = document.getElementById('skin-eye-options');

window.isSkinModalOpen = false;

function renderSkinOptionsUi() {
  const cc = window.characterCustomizer;
  if (!cc) return;
  const skin = cc.getSkin();

  // Render Preview Canvas & Ringkasan Nama Gaya
  cc.renderToPreviewCanvas(skinPreviewCanvas);
  const colName = cc.COLORS.find((c) => c.id === skin.color)?.name || '';
  const outName = cc.OUTFITS.find((o) => o.id === skin.outfit)?.name || '';
  const hatName = cc.HATS.find((h) => h.id === skin.hat)?.name || '';
  if (skinSummaryLabel) {
    skinSummaryLabel.textContent = `${colName} • ${outName} • ${hatName}`;
  }

  // 1. Swatch Warna Tubuh
  if (colorContainer) {
    colorContainer.innerHTML = '';
    cc.COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch ${skin.color === c.id ? 'active' : ''}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${c.main}"></span><span>${c.name}</span>`;
      btn.addEventListener('click', () => {
        if (window.playProceduralSfx) window.playProceduralSfx('switch');
        cc.setSkin({ color: c.id });
        renderSkinOptionsUi();
      });
      colorContainer.appendChild(btn);
    });
  }

  // 2. Pilihan Baju / Kostum
  if (outfitContainer) {
    outfitContainer.innerHTML = '';
    cc.OUTFITS.forEach((o) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `skin-chip ${skin.outfit === o.id ? 'active' : ''}`;
      btn.textContent = o.name;
      btn.addEventListener('click', () => {
        if (window.playProceduralSfx) window.playProceduralSfx('switch');
        cc.setSkin({ outfit: o.id });
        renderSkinOptionsUi();
      });
      outfitContainer.appendChild(btn);
    });
  }

  // 3. Pilihan Topi & Aksesoris Kepala
  if (hatContainer) {
    hatContainer.innerHTML = '';
    cc.HATS.forEach((h) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `skin-chip ${skin.hat === h.id ? 'active' : ''}`;
      btn.textContent = h.name;
      btn.addEventListener('click', () => {
        if (window.playProceduralSfx) window.playProceduralSfx('switch');
        cc.setSkin({ hat: h.id });
        renderSkinOptionsUi();
      });
      hatContainer.appendChild(btn);
    });
  }

  // 4. Pilihan Gaya Mata / Wajah
  if (eyeContainer) {
    eyeContainer.innerHTML = '';
    cc.EYES.forEach((e) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `skin-chip ${skin.eyes === e.id ? 'active' : ''}`;
      btn.textContent = e.name;
      btn.addEventListener('click', () => {
        if (window.playProceduralSfx) window.playProceduralSfx('switch');
        cc.setSkin({ eyes: e.id });
        renderSkinOptionsUi();
      });
      eyeContainer.appendChild(btn);
    });
  }
}

function openSkinModal() {
  if (!skinModal) return;
  if (window.isSettingsOpen) closeSettingsModal();
  window.isSkinModalOpen = true;
  window.isSettingsOpen = true; // Pause game saat pilih baju
  skinModal.classList.remove('hidden');
  renderSkinOptionsUi();

  const gs = getActiveGameScene();
  if (gs && gs.physics && gs.physics.world) {
    gs.physics.world.pause();
  }
}

function closeSkinModal() {
  if (!skinModal) return;
  window.isSkinModalOpen = false;
  window.isSettingsOpen = false;
  skinModal.classList.add('hidden');

  const gs = getActiveGameScene();
  if (gs && gs.physics && gs.physics.world) {
    gs.physics.world.resume();
  }
}

if (skinToggleBtn) {
  skinToggleBtn.addEventListener('click', () => {
    if (window.playProceduralSfx) window.playProceduralSfx('switch');
    if (window.isSkinModalOpen) {
      closeSkinModal();
    } else {
      openSkinModal();
    }
  });
}

if (skinCloseXBtn) {
  skinCloseXBtn.addEventListener('click', closeSkinModal);
}

if (skinSaveBtn) {
  skinSaveBtn.addEventListener('click', () => {
    if (window.playProceduralSfx) window.playProceduralSfx('win');
    closeSkinModal();
  });
}

if (skinRandomBtn) {
  skinRandomBtn.addEventListener('click', () => {
    if (window.characterCustomizer) {
      if (window.playProceduralSfx) window.playProceduralSfx('jump');
      window.characterCustomizer.randomize();
      renderSkinOptionsUi();
    }
  });
}
