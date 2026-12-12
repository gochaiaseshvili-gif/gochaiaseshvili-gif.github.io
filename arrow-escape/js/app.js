(function (global) {
  'use strict';

  const STORAGE = {
    level: 'nae_current_level',
    maxLevel: 'nae_max_level',
    difficulty: 'nae_difficulty',
    hints: 'nae_hints',
    paints: 'nae_paints',
    showGrid: 'nae_show_grid',
    theme: 'nae_theme',
    perfectStreak: 'nae_perfect_streak',
    unlockedArt: 'nae_unlocked_art'
  };

  const MAX_HEARTS = 3;

  const state = {
    currentLevel: Math.max(1, parseInt(localStorage.getItem(STORAGE.level) || '1', 10)),
    maxUnlocked: Math.max(1, parseInt(localStorage.getItem(STORAGE.maxLevel) || '1', 10)),
    difficulty: localStorage.getItem(STORAGE.difficulty) || 'easy',
    hints: parseInt(localStorage.getItem(STORAGE.hints) || '5', 10),
    paints: parseInt(localStorage.getItem(STORAGE.paints) || '4', 10),
    paintMode: false,
    showGrid: localStorage.getItem(STORAGE.showGrid) !== 'false',
    theme: localStorage.getItem(STORAGE.theme) || 'white',
    perfectStreak: parseInt(localStorage.getItem(STORAGE.perfectStreak) || '0', 10),
    unlockedArt: Math.max(0, parseInt(localStorage.getItem(STORAGE.unlockedArt) || '0', 10)),
    hearts: MAX_HEARTS,
    levelData: null,
    activeArrows: [],
    isLocked: false
  };

  const els = {};
  let board = null;
  let toastTimer = null;

  function cacheDom() {
    els.canvas = document.getElementById('game-canvas');
    els.boardBgArt = document.getElementById('board-bg-art');
    els.hudLevel = document.getElementById('hud-level');
    els.hudDiff = document.getElementById('hud-difficulty');
    els.hudHearts = document.getElementById('hud-hearts');
    els.btnBack = document.getElementById('btn-back');
    els.btnRestart = document.getElementById('btn-restart');
    els.btnGrid = document.getElementById('btn-grid');
    els.btnPaint = document.getElementById('btn-paint');
    els.paintBadge = document.getElementById('paint-badge');
    els.btnHint = document.getElementById('btn-hint');
    els.hintBadge = document.getElementById('hint-badge');
    els.btnSettings = document.getElementById('btn-settings');
    els.diffTabs = Array.from(document.querySelectorAll('.diff-tab'));

    els.levelsOverlay = document.getElementById('levels-overlay');
    els.levelsGrid = document.getElementById('levels-grid');
    els.btnCloseLevels = document.getElementById('btn-close-levels');
    els.btnOpenGallery = document.getElementById('btn-open-gallery');

    els.galleryModal = document.getElementById('gallery-modal');
    els.galleryGrid = document.getElementById('gallery-grid');
    els.btnCloseGallery = document.getElementById('btn-close-gallery');

    els.winModal = document.getElementById('win-modal');
    els.winTitle = document.getElementById('win-title');
    els.winStreakBadge = document.getElementById('win-streak-badge');
    els.btnNextLevel = document.getElementById('btn-next-level');

    els.loseModal = document.getElementById('lose-modal');
    els.btnWatchRevive = document.getElementById('btn-watch-revive');
    els.btnLoseRestart = document.getElementById('btn-lose-restart');

    els.hintModal = document.getElementById('hint-modal');
    els.btnWatchHint = document.getElementById('btn-watch-hint');
    els.btnCloseHintModal = document.getElementById('btn-close-hint-modal');

    els.paintModal = document.getElementById('paint-modal');
    els.btnWatchPaint = document.getElementById('btn-watch-paint');
    els.btnClosePaintModal = document.getElementById('btn-close-paint-modal');

    els.settingsModal = document.getElementById('settings-modal');
    els.btnCloseSettings = document.getElementById('btn-close-settings');
    els.toggleSound = document.getElementById('toggle-sound');
    els.toggleHaptics = document.getElementById('toggle-haptics');
    els.toggleGridSetting = document.getElementById('toggle-grid-setting');
    els.selectLanguage = document.getElementById('select-language');
    els.themeSwatches = Array.from(document.querySelectorAll('.theme-swatch'));
    els.btnAdPrivacy = document.getElementById('btn-ad-privacy');

    els.toast = document.getElementById('toast');
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2000);
  }

  function renderHearts() {
    els.hudHearts.innerHTML = '';
    for (let i = 0; i < MAX_HEARTS; i++) {
      const filled = i < state.hearts;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'heart-icon ' + (filled ? 'filled' : 'empty'));
      svg.innerHTML = '<path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>';
      els.hudHearts.appendChild(svg);
    }
  }

  function renderHintBadge() {
    els.hintBadge.textContent = state.hints > 0 ? String(state.hints) : '+';
  }

  function renderPaintUI() {
    els.paintBadge.textContent = state.paints > 0 ? String(state.paints) : '+';
    els.btnPaint.classList.toggle('active', state.paintMode);
  }

  function syncGridUI() {
    els.btnGrid.classList.toggle('active', state.showGrid);
    els.toggleGridSetting.checked = state.showGrid;
    board.setShowGrid(state.showGrid);
  }

  function updateBackgroundReveal() {
    if (!els.boardBgArt || !state.levelData) return;
    const total = state.levelData.arrows.length || 1;
    const cleared = total - state.activeArrows.length;
    const ratio = cleared / total;
    const opacity = ratio >= 1 ? 0.95 : (0.16 + ratio * 0.56);
    els.boardBgArt.style.opacity = opacity.toFixed(2);
  }

  function applyTheme(themeName) {
    const valid = ['white', 'paper', 'mint', 'dark'].includes(themeName) ? themeName : 'white';
    state.theme = valid;
    localStorage.setItem(STORAGE.theme, valid);
    if (valid === 'white') {
      document.body.removeAttribute('data-theme');
    } else {
      document.body.setAttribute('data-theme', valid);
    }
    if (board) board.setTheme(valid);
    if (els.themeSwatches) {
      els.themeSwatches.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.theme === valid);
      });
    }
  }

  function applyTranslations() {
    if (!global.I18N) return;
    const t = global.I18N.t;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    if (state.levelData) {
      const diffKey = state.levelData.difficulty.toLowerCase();
      els.hudLevel.textContent = t('level') + ' ' + state.levelData.level;
      els.hudDiff.textContent = t(diffKey);
      els.winTitle.textContent = t('winTitle', { n: state.levelData.level });
    }
  }

  function populateLanguageSelect() {
    if (!global.I18N || !els.selectLanguage) return;
    els.selectLanguage.innerHTML = '';
    global.I18N.LANGUAGES.forEach((lang) => {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = lang.name;
      if (lang.code === global.I18N.getLanguage()) opt.selected = true;
      els.selectLanguage.appendChild(opt);
    });
  }

  function loadLevel(levelNum) {
    state.currentLevel = levelNum;
    if (levelNum > state.maxUnlocked) {
      state.maxUnlocked = levelNum;
      localStorage.setItem(STORAGE.maxLevel, String(state.maxUnlocked));
    }
    localStorage.setItem(STORAGE.level, String(state.currentLevel));

    state.hearts = MAX_HEARTS;
    state.isLocked = false;
    state.paintMode = false;
    state.levelData = global.LevelGenerator.generateLevel(levelNum, state.difficulty);
    state.activeArrows = state.levelData.arrows.slice();

    const diffKey = state.levelData.difficulty.toLowerCase();
    els.hudLevel.textContent = global.I18N.t('level') + ' ' + state.levelData.level;
    els.hudDiff.textContent = global.I18N.t(diffKey);
    els.hudDiff.className = 'diff-badge diff-' + diffKey;

    els.diffTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.diff === diffKey);
    });

    renderHearts();
    renderHintBadge();
    renderPaintUI();
    hideAllModals();

    if (global.BackgroundArt && els.boardBgArt) {
      const theme = global.BackgroundArt.getThemeForLevel(levelNum);
      els.boardBgArt.innerHTML = theme.svg;
    }
    updateBackgroundReveal();

    board.setLevel(state.levelData.gridSize, state.activeArrows, levelNum);
  }

  function hideAllModals() {
    els.winModal.classList.add('hidden');
    els.loseModal.classList.add('hidden');
    els.hintModal.classList.add('hidden');
    els.paintModal.classList.add('hidden');
    els.settingsModal.classList.add('hidden');
    els.levelsOverlay.classList.add('hidden');
    if (els.galleryModal) els.galleryModal.classList.add('hidden');
  }

  function handleArrowTap(arrow) {
    if (state.isLocked || state.hearts <= 0) return;

    if (state.paintMode) {
      if (arrow.isBreaker) {
        showToast(global.I18N.t('toastAlreadyRed'));
        return;
      }
      arrow.isBreaker = true;
      board.paintArrow(arrow.id);
      state.paints = Math.max(0, state.paints - 1);
      localStorage.setItem(STORAGE.paints, String(state.paints));
      state.paintMode = false;
      renderPaintUI();
      global.SoundFX.playHint();
      global.HapticsFX.light();
      showToast(global.I18N.t('toastPaintedRed'));
      return;
    }

    const info = global.LevelGenerator.getBlockingInfo(
      arrow,
      state.activeArrows,
      state.levelData.gridSize
    );

    if (info.clear) {
      global.SoundFX.playSlideOut();
      global.HapticsFX.light();
      state.activeArrows = state.activeArrows.filter((a) => a.id !== arrow.id);
      updateBackgroundReveal();

      const remaining = state.activeArrows.length;
      board.triggerSlideOut(arrow.id, () => {
        if (remaining === 0 && !state.isLocked) {
          onLevelWin();
        }
      });
    } else {
      global.SoundFX.playThud();
      global.HapticsFX.error();
      board.triggerBump(arrow.id, info.freeSteps);
      state.hearts = Math.max(0, state.hearts - 1);
      renderHearts();

      if (state.hearts === 0) {
        state.isLocked = true;
        setTimeout(() => {
          els.loseModal.classList.remove('hidden');
        }, 360);
      }
    }
  }

  function onLevelWin() {
    state.isLocked = true;
    global.SoundFX.playWin();
    global.HapticsFX.success();
    board.triggerWinConfetti();

    if (state.currentLevel > state.unlockedArt) {
      state.unlockedArt = state.currentLevel;
      localStorage.setItem(STORAGE.unlockedArt, String(state.unlockedArt));
    }

    const nextLvl = state.currentLevel + 1;
    if (nextLvl > state.maxUnlocked) {
      state.maxUnlocked = nextLvl;
      localStorage.setItem(STORAGE.maxLevel, String(state.maxUnlocked));
    }

    if (els.winStreakBadge) {
      if (state.hearts === MAX_HEARTS) {
        state.perfectStreak += 1;
        if (state.perfectStreak >= 3) {
          state.perfectStreak = 0;
          state.hints += 1;
          state.paints += 1;
          localStorage.setItem(STORAGE.hints, String(state.hints));
          localStorage.setItem(STORAGE.paints, String(state.paints));
          renderHintBadge();
          renderPaintUI();
          els.winStreakBadge.textContent = global.I18N.t('streakReward');
          els.winStreakBadge.className = 'streak-pill bonus';
        } else {
          els.winStreakBadge.textContent = global.I18N.t('streakProgress', { n: state.perfectStreak });
          els.winStreakBadge.className = 'streak-pill';
        }
        localStorage.setItem(STORAGE.perfectStreak, String(state.perfectStreak));
      } else {
        state.perfectStreak = 0;
        localStorage.setItem(STORAGE.perfectStreak, '0');
        els.winStreakBadge.className = 'streak-pill hidden';
      }
    }

    els.winTitle.textContent = global.I18N.t('winTitle', { n: state.currentLevel });
    setTimeout(() => {
      els.winModal.classList.remove('hidden');
    }, 520);
  }

  function openGalleryModal() {
    if (!global.BackgroundArt || !els.galleryGrid) return;
    global.SoundFX.playTap();
    els.galleryGrid.innerHTML = '';
    const themes = global.BackgroundArt.THEMES || [];
    const unlockedCount = Math.max(state.unlockedArt, state.maxUnlocked - 1);
    themes.forEach((theme, idx) => {
      const unlocked = idx < unlockedCount;
      const card = document.createElement('div');
      card.className = 'gallery-item' + (unlocked ? '' : ' locked');
      card.innerHTML =
        '<div class="gallery-thumb">' + theme.svg + '</div>' +
        '<div class="gallery-name">' + (unlocked ? theme.name : (global.I18N.t('level') + ' ' + (idx + 1))) + '</div>';
      els.galleryGrid.appendChild(card);
    });
    els.galleryModal.classList.remove('hidden');
  }

  function useHint() {
    if (state.isLocked) return;
    if (state.hints <= 0) {
      global.SoundFX.playTap();
      els.hintModal.classList.remove('hidden');
      return;
    }

    const hintArrow = global.LevelGenerator.findHintArrow(
      state.activeArrows,
      state.levelData.solutionIds,
      state.levelData.gridSize
    );

    if (hintArrow) {
      state.hints -= 1;
      localStorage.setItem(STORAGE.hints, String(state.hints));
      renderHintBadge();
      board.setHintArrow(hintArrow.id);
      global.SoundFX.playHint();
      global.HapticsFX.light();
    }
  }

  function openLevelsOverlay() {
    global.SoundFX.playTap();
    els.levelsGrid.innerHTML = '';
    const totalShown = Math.max(50, state.maxUnlocked + 5);
    for (let i = 1; i <= totalShown; i++) {
      const btn = document.createElement('button');
      btn.className = 'level-cell';
      btn.textContent = String(i);

      if (i === state.currentLevel) {
        btn.classList.add('current');
      } else if (i < state.maxUnlocked) {
        btn.classList.add('completed');
      }

      btn.addEventListener('click', () => {
        global.SoundFX.playTap();
        loadLevel(i);
      });
      els.levelsGrid.appendChild(btn);
    }
    els.levelsOverlay.classList.remove('hidden');
  }

  function bindEvents() {
    els.btnBack.addEventListener('click', openLevelsOverlay);
    els.diffTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const diff = tab.dataset.diff;
        if (diff && diff !== state.difficulty) {
          global.SoundFX.playTap();
          state.difficulty = diff;
          localStorage.setItem(STORAGE.difficulty, diff);
          loadLevel(state.currentLevel);
        }
      });
    });
    els.btnCloseLevels.addEventListener('click', () => {
      global.SoundFX.playTap();
      els.levelsOverlay.classList.add('hidden');
    });

    if (els.btnOpenGallery) {
      els.btnOpenGallery.addEventListener('click', openGalleryModal);
    }
    if (els.btnCloseGallery) {
      els.btnCloseGallery.addEventListener('click', () => {
        global.SoundFX.playTap();
        els.galleryModal.classList.add('hidden');
      });
    }

    els.btnRestart.addEventListener('click', () => {
      global.SoundFX.playTap();
      loadLevel(state.currentLevel);
    });

    els.btnGrid.addEventListener('click', () => {
      global.SoundFX.playTap();
      state.showGrid = !state.showGrid;
      localStorage.setItem(STORAGE.showGrid, String(state.showGrid));
      syncGridUI();
    });

    els.btnHint.addEventListener('click', useHint);

    els.btnPaint.addEventListener('click', () => {
      if (state.isLocked) return;
      global.SoundFX.playTap();
      if (state.paints <= 0) {
        els.paintModal.classList.remove('hidden');
        return;
      }
      state.paintMode = !state.paintMode;
      renderPaintUI();
      if (state.paintMode) {
        showToast(global.I18N.t('toastTapToRed'));
      }
    });

    els.btnNextLevel.addEventListener('click', async () => {
      global.SoundFX.playTap();
      const finished = state.currentLevel;
      await global.AdMobHooks.showInterstitialOnTransition(finished);
      loadLevel(finished + 1);
    });

    els.btnWatchRevive.addEventListener('click', async () => {
      global.SoundFX.playTap();
      els.btnWatchRevive.disabled = true;
      const res = await global.AdMobHooks.watchAdForRevive();
      els.btnWatchRevive.disabled = false;
      if (res && res.rewarded) {
        state.hearts = Math.min(MAX_HEARTS, state.hearts + (res.hearts || 1));
        state.isLocked = false;
        renderHearts();
        els.loseModal.classList.add('hidden');
        showToast(global.I18N.t('toastRevived'));
      }
    });

    els.btnLoseRestart.addEventListener('click', () => {
      global.SoundFX.playTap();
      loadLevel(state.currentLevel);
    });

    els.btnWatchHint.addEventListener('click', async () => {
      global.SoundFX.playTap();
      els.btnWatchHint.disabled = true;
      const res = await global.AdMobHooks.watchAdForHint();
      els.btnWatchHint.disabled = false;
      if (res && res.rewarded) {
        state.hints += (res.amount || 1);
        localStorage.setItem(STORAGE.hints, String(state.hints));
        renderHintBadge();
        els.hintModal.classList.add('hidden');
        showToast(global.I18N.t('toastHintEarned'));
        useHint();
      }
    });

    els.btnCloseHintModal.addEventListener('click', () => {
      global.SoundFX.playTap();
      els.hintModal.classList.add('hidden');
    });

    els.btnWatchPaint.addEventListener('click', async () => {
      global.SoundFX.playTap();
      els.btnWatchPaint.disabled = true;
      const res = await global.AdMobHooks.watchAdForPaint();
      els.btnWatchPaint.disabled = false;
      if (res && res.rewarded) {
        state.paints += (res.amount || 1);
        localStorage.setItem(STORAGE.paints, String(state.paints));
        state.paintMode = true;
        renderPaintUI();
        els.paintModal.classList.add('hidden');
        showToast(global.I18N.t('toastPaintEarned'));
      }
    });

    els.btnClosePaintModal.addEventListener('click', () => {
      global.SoundFX.playTap();
      els.paintModal.classList.add('hidden');
    });

    els.btnSettings.addEventListener('click', () => {
      global.SoundFX.playTap();
      els.toggleSound.checked = global.SoundFX.enabled;
      els.toggleHaptics.checked = global.HapticsFX.enabled;
      els.toggleGridSetting.checked = state.showGrid;
      els.settingsModal.classList.remove('hidden');
    });

    els.btnCloseSettings.addEventListener('click', () => {
      global.SoundFX.playTap();
      els.settingsModal.classList.add('hidden');
    });

    els.toggleSound.addEventListener('change', (e) => {
      global.SoundFX.setEnabled(e.target.checked);
      if (e.target.checked) global.SoundFX.playTap();
    });

    els.toggleHaptics.addEventListener('change', (e) => {
      global.HapticsFX.setEnabled(e.target.checked);
      if (e.target.checked) global.HapticsFX.light();
    });

    els.toggleGridSetting.addEventListener('change', (e) => {
      state.showGrid = e.target.checked;
      localStorage.setItem(STORAGE.showGrid, String(state.showGrid));
      syncGridUI();
    });

    els.selectLanguage.addEventListener('change', (e) => {
      global.I18N.setLanguage(e.target.value);
      global.SoundFX.playTap();
      applyTranslations();
    });

    els.themeSwatches.forEach((btn) => {
      btn.addEventListener('click', () => {
        global.SoundFX.playTap();
        applyTheme(btn.dataset.theme);
      });
    });

    els.btnAdPrivacy.addEventListener('click', async () => {
      global.SoundFX.playTap();
      const opened = await global.AdMobHooks.showPrivacyOptionsForm();
      if (!opened) {
        showToast(global.I18N.t('toastAdPrivacyAndroid'));
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        global.SoundFX.suspendForExternal();
      } else {
        global.SoundFX.resumeFromExternal();
      }
    });
  }

  function init() {
    cacheDom();
    populateLanguageSelect();
    board = new global.CanvasBoard(els.canvas, {
      onArrowTap: handleArrowTap
    });
    applyTheme(state.theme);
    syncGridUI();
    bindEvents();
    loadLevel(state.currentLevel);
    applyTranslations();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
