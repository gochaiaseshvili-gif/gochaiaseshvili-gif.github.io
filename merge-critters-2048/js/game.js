/**
 * Main game engine for New Merge Critters 2048 (Scattered-Tiles Grid Merge)
 * by iase.G. STUDIO.
 */
(function () {
  const COLS = 4;
  const ROWS = 5;
  const STORAGE_KEY = 'nmc_2048_grid_v2';
  const LEGACY_STORAGE_KEY = 'nmc_2048_grid_v1';
  const SHUFFLE_COST = 100;
  const HAMMER_COST = 150;
  const DOUBLE_COST = 200;
  const ALBUM_TIERS = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];

  const INITIAL_POOL = [
    { value: 2, weight: 34 },
    { value: 4, weight: 30 },
    { value: 8, weight: 20 },
    { value: 16, weight: 11 },
    { value: 32, weight: 5 },
  ];

  const REFILL_POOL = [
    { value: 2, weight: 50 },
    { value: 4, weight: 38 },
    { value: 8, weight: 12 },
  ];

  // DOM elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const btnCoinAd = document.getElementById('btn-coin-ad');
  const coinEl = document.getElementById('coin-count');
  const levelNumEl = document.getElementById('level-num');
  const topDiffBar = document.getElementById('top-diff-bar');
  const missionBarBtn = document.getElementById('mission-bar-btn');
  const missionDiffTagEl = document.getElementById('mission-diff-tag');
  const missionTextEl = document.getElementById('mission-text');
  const missionFillEl = document.getElementById('mission-progress-fill');
  const missionProgressEl = document.getElementById('mission-progress-text');
  const scoreEl = document.getElementById('score-value');
  const bestEl = document.getElementById('best-value');

  const btnDaily = document.getElementById('btn-daily');
  const dailyDot = document.getElementById('daily-dot');
  const btnAlbum = document.getElementById('btn-album');
  const btnSound = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  const btnPause = document.getElementById('btn-pause');
  const btnUndo = document.getElementById('btn-undo');
  const btnShuffle = document.getElementById('btn-shuffle');
  const btnHammer = document.getElementById('btn-hammer');
  const btnDouble = document.getElementById('btn-double');

  const boosterBanner = document.getElementById('booster-banner');
  const boosterBannerText = document.getElementById('booster-banner-text');
  const btnCancelBooster = document.getElementById('btn-cancel-booster');

  const modalPause = document.getElementById('modal-pause');
  const pauseLevelEl = document.getElementById('pause-level');
  const pauseScoreEl = document.getElementById('pause-score');
  const diffGroup = document.getElementById('diff-group');
  const targetGroup = document.getElementById('target-group');
  const themeGroup = document.getElementById('theme-group');
  const langSelect = document.getElementById('lang-select');
  const btnHaptics = document.getElementById('btn-haptics');
  const btnAdPrivacy = document.getElementById('btn-ad-privacy');
  const btnApplySettings = document.getElementById('btn-apply-settings');
  const btnCloseMenu = document.getElementById('btn-close-menu');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartLevel = document.getElementById('btn-restart-level');
  const btnResetLvl1 = document.getElementById('btn-reset-lvl1');

  const modalAlbum = document.getElementById('modal-album');
  const btnCloseAlbum = document.getElementById('btn-close-album');
  const albumSubtitle = document.getElementById('album-subtitle');
  const albumGrid = document.getElementById('album-grid');

  const modalComplete = document.getElementById('modal-level-complete');
  const completeDescEl = document.getElementById('complete-desc');
  const completeRewardEl = document.getElementById('complete-reward');
  const btnDoubleReward = document.getElementById('btn-double-reward');
  const btnNextLevel = document.getElementById('btn-next-level');

  const modalGameover = document.getElementById('modal-gameover');
  const gameoverScoreEl = document.getElementById('gameover-score');
  const gameoverBestEl = document.getElementById('gameover-best');
  const btnReviveAd = document.getElementById('btn-revive-ad');
  const btnRetryLevel = document.getElementById('btn-retry-level');
  const toastEl = document.getElementById('toast');

  const sound = new window.SoundManager();

  // Layout metrics (CSS pixels)
  let viewW = 360;
  let viewH = 480;
  let dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  let gridRect = { x: 0, y: 0, w: 0, h: 0 };
  let cellGap = 10;
  let tileSize = 70;

  const DIFF_CONFIG = {
    easy: { label: 'Easy', tag: 'EASY' },
    medium: { label: 'Med', tag: 'MED' },
    hard: { label: 'Hard', tag: 'HARD' },
  };

  // Game state
  let state = {
    level: 1,
    coins: 300,
    score: 0,
    bestScore: 0,
    missionProgress: 0,
    difficulty: 'easy',
    customTarget: null, // null = auto from level, or number (64..4096)
    haptics: localStorage.getItem('nmc_2048_haptics') !== '0',
    lastDailyDate: localStorage.getItem('nmc_2048_daily') || '',
    themeIndex: localStorage.getItem('nmc_2048_theme') || 'auto',
    unlockedTiers: [2, 4, 8, 16, 32],
    grid: [], // ROWS x COLS of tile objects or null
  };

  let undoSnapshot = null;
  let comboCount = 0;
  let lastMergeTime = 0;
  let lastLevelReward = 0;
  let rewardDoubledThisLevel = false;
  let toastTimer = null;

  let draftDifficulty = 'easy';
  let draftTarget = null;

  let isPaused = false;
  let isLevelComplete = false;
  let isGameOver = false;
  let activeBooster = null; // 'hammer' | 'double' | null
  let selectedCell = null; // { row, col } | null

  // Visual entities
  let nextTileId = 1;
  let particles = [];
  let floatingTexts = [];
  let ambientStars = Array.from({ length: 14 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2,
    vy: 0.00025 + Math.random() * 0.00045,
    phase: Math.random() * Math.PI * 2,
  }));
  let dragState = {
    pointerId: null,
    active: false, // true once moved > threshold
    sourceRow: -1,
    sourceCol: -1,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    hoverRow: -1,
    hoverCol: -1,
  };

  function pickFromPool(pool) {
    const total = pool.reduce((acc, item) => acc + item.weight, 0);
    let r = Math.random() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) return item.value;
    }
    return pool[0].value;
  }

  function getCellCenter(row, col) {
    const cx = gridRect.x + col * (tileSize + cellGap) + tileSize / 2;
    const cy = gridRect.y + row * (tileSize + cellGap) + tileSize / 2;
    return { x: cx, y: cy };
  }

  function createTileObj(value, row, col, popIn = false) {
    const pos = getCellCenter(row, col);
    return {
      id: nextTileId++,
      value,
      x: pos.x,
      y: pos.y,
      targetX: pos.x,
      targetY: pos.y,
      scale: popIn ? 0.2 : 1,
      targetScale: 1,
    };
  }

  function createEmptyGrid() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  function getEmptyCells() {
    const empty = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!state.grid[r][c]) empty.push({ row: r, col: c });
      }
    }
    return empty;
  }

  function countTiles() {
    let count = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (state.grid[r][c]) count++;
      }
    }
    return count;
  }

  function hasAnyMatchingPair() {
    const seen = new Set();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = state.grid[r][c];
        if (!tile) continue;
        if (seen.has(tile.value)) return true;
        seen.add(tile.value);
      }
    }
    return false;
  }

  function populateInitialGrid() {
    state.grid = createEmptyGrid();
    const cells = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        cells.push({ row: r, col: c });
      }
    }
    // Shuffle cells
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }

    // Fill 16 of 20 cells with scattered power-of-2 tiles
    const initialCount = 16;
    for (let i = 0; i < initialCount; i++) {
      const { row, col } = cells[i];
      const val = pickFromPool(INITIAL_POOL);
      state.grid[row][col] = createTileObj(val, row, col, true);
    }

    // Guarantee at least one matching pair exists
    if (!hasAnyMatchingPair()) {
      const first = state.grid[cells[0].row][cells[0].col];
      const second = state.grid[cells[1].row][cells[1].col];
      if (first && second) {
        second.value = first.value;
      }
    }
  }

  function getRefillPool() {
    const extraTwo = Math.min(24, (state.level - 1) * 4);
    return [
      { value: 2, weight: 50 + extraTwo },
      { value: 4, weight: 38 },
      { value: 8, weight: Math.max(4, 12 - Math.floor((state.level - 1) * 1.5)) },
    ];
  }

  function spawnRandomTile(pool = getRefillPool()) {
    const empty = getEmptyCells();
    if (empty.length === 0) return false;
    const spot = empty[Math.floor(Math.random() * empty.length)];
    const val = pickFromPool(pool);
    state.grid[spot.row][spot.col] = createTileObj(val, spot.row, spot.col, true);
    return true;
  }

  const t = (key, vars) => (window.I18N ? window.I18N.t(key, vars) : key);

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    if (topDiffBar) {
      const baseVals = { easy: 128, medium: 256, hard: 512 };
      topDiffBar.querySelectorAll('.top-diff-btn').forEach((btn) => {
        const d = btn.dataset.diff;
        btn.textContent = `${t(d)} · ${baseVals[d]}`;
      });
    }
    if (diffGroup) {
      const baseVals = { easy: '128+', medium: '256+', hard: '512+' };
      diffGroup.querySelectorAll('.seg-btn').forEach((btn) => {
        const d = btn.dataset.diff;
        btn.textContent = `${t(d)} (${baseVals[d]})`;
      });
    }
    syncHUD();
  }

  function populateLanguageSelect() {
    if (!langSelect || !window.I18N) return;
    langSelect.innerHTML = '';
    window.I18N.LANGUAGES.forEach((lang) => {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = lang.name;
      langSelect.appendChild(opt);
    });
    langSelect.value = window.I18N.getLanguage();
  }

  function getActiveMission() {
    const baseLvl = window.Levels.getLevelConfig(state.level, state.difficulty);
    const diff = DIFF_CONFIG[state.difficulty] || DIFF_CONFIG.easy;
    const targetValue = state.customTarget ? state.customTarget : baseLvl.targetValue;
    const targetCount = baseLvl.targetCount;
    const reward = baseLvl.reward;
    const text =
      targetCount === 1
        ? t('reachOne', { val: targetValue })
        : t('reachMany', { val: targetValue, n: targetCount });
    return {
      level: state.level,
      targetValue,
      targetCount,
      reward,
      text,
      diffTag: t(state.difficulty).toUpperCase(),
    };
  }

  function vibrate(ms = 14) {
    if (!state.haptics) return;
    if (navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(ms);
      } catch (_) {}
    }
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2200);
  }

  function getTodayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function isDailyReady() {
    return state.lastDailyDate !== getTodayStr();
  }

  function unlockTier(val) {
    if (!state.unlockedTiers.includes(val)) {
      state.unlockedTiers.push(val);
    }
  }

  function pushUndoSnapshot() {
    undoSnapshot = {
      score: state.score,
      missionProgress: state.missionProgress,
      grid: state.grid.map((row) => row.map((tile) => (tile ? tile.value : 0))),
    };
  }

  function saveState() {
    const serialized = {
      level: state.level,
      coins: state.coins,
      score: state.score,
      bestScore: state.bestScore,
      missionProgress: state.missionProgress,
      difficulty: state.difficulty,
      customTarget: state.customTarget,
      unlockedTiers: state.unlockedTiers,
      grid: state.grid.map((row) => row.map((tile) => (tile ? tile.value : 0))),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // Preserve coins and bestScore from previous save while starting cleanly at Level 1
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          const legacy = JSON.parse(legacyRaw);
          if (legacy) {
            state.coins = Math.max(300, Number(legacy.coins) || 300);
            state.bestScore = Math.max(0, Number(legacy.bestScore) || 0);
          }
        }
        return false;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.grid) || parsed.grid.length !== ROWS) {
        return false;
      }
      state.level = Math.max(1, Number(parsed.level) || 1);
      state.coins = Math.max(0, Number(parsed.coins) ?? 300);
      state.score = Math.max(0, Number(parsed.score) || 0);
      state.bestScore = Math.max(state.score, Number(parsed.bestScore) || 0);
      state.missionProgress = Math.max(0, Number(parsed.missionProgress) || 0);
      state.difficulty = DIFF_CONFIG[parsed.difficulty] ? parsed.difficulty : 'easy';
      state.customTarget = parsed.customTarget ? Number(parsed.customTarget) : null;
      if (Array.isArray(parsed.unlockedTiers)) {
        state.unlockedTiers = Array.from(new Set([2, 4, 8, 16, 32, ...parsed.unlockedTiers]));
      }
      state.grid = parsed.grid.map((row, rIdx) =>
        row.slice(0, COLS).map((val, cIdx) => {
          const num = Number(val) || 0;
          if (num > 0) unlockTier(num);
          return num > 0 ? createTileObj(num, rIdx, cIdx, false) : null;
        })
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  function resetBoardForLevel(levelNum, keepCoinsAndBest = true) {
    state.level = levelNum;
    state.missionProgress = 0;
    state.score = keepCoinsAndBest ? state.score : 0;
    isLevelComplete = false;
    isGameOver = false;
    selectedCell = null;
    undoSnapshot = null;
    comboCount = 0;
    lastMergeTime = 0;
    rewardDoubledThisLevel = false;
    setActiveBooster(null);
    particles = [];
    floatingTexts = [];
    populateInitialGrid();
    saveState();
    syncHUD();
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    viewW = Math.max(260, rect.width);
    viewH = Math.max(300, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);

    const pad = 4;
    const availW = viewW - pad * 2;
    const availH = viewH - pad * 2;

    cellGap = Math.max(6, Math.round(Math.min(availW, availH) * 0.024));
    const maxTileByW = (availW - cellGap * (COLS - 1)) / COLS;
    const maxTileByH = (availH - cellGap * (ROWS - 1)) / ROWS;
    tileSize = Math.floor(Math.min(maxTileByW, maxTileByH, 112));

    const totalW = COLS * tileSize + (COLS - 1) * cellGap;
    const totalH = ROWS * tileSize + (ROWS - 1) * cellGap;
    gridRect.w = totalW;
    gridRect.h = totalH;
    gridRect.x = Math.round((viewW - totalW) / 2);
    gridRect.y = Math.round((viewH - totalH) / 2);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = state.grid[r]?.[c];
        if (tile) {
          const pos = getCellCenter(r, c);
          tile.x = pos.x;
          tile.y = pos.y;
          tile.targetX = pos.x;
          tile.targetY = pos.y;
        }
      }
    }
  }

  const LEVEL_THEMES = [
    { bg: 'radial-gradient(circle at 50% 15%, #2c255e 0%, #14112b 70%)', badge: 'linear-gradient(135deg, #6842ff, #9b4dff)', slot: 'rgba(255, 255, 255, 0.06)', stroke: 'rgba(255, 255, 255, 0.11)', accent: '#3ad4ff' },
    { bg: 'radial-gradient(circle at 50% 15%, #134e4a 0%, #091e26 70%)', badge: 'linear-gradient(135deg, #10b981, #06b6d4)', slot: 'rgba(59, 227, 140, 0.07)', stroke: 'rgba(59, 227, 140, 0.16)', accent: '#3be38c' },
    { bg: 'radial-gradient(circle at 50% 15%, #5c1d5e 0%, #1d0b2b 70%)', badge: 'linear-gradient(135deg, #ec4899, #f97316)', slot: 'rgba(255, 95, 162, 0.07)', stroke: 'rgba(255, 95, 162, 0.16)', accent: '#ff70b8' },
    { bg: 'radial-gradient(circle at 50% 15%, #163d7a 0%, #091533 70%)', badge: 'linear-gradient(135deg, #3b82f6, #06b6d4)', slot: 'rgba(58, 212, 255, 0.07)', stroke: 'rgba(58, 212, 255, 0.16)', accent: '#60a5fa' },
    { bg: 'radial-gradient(circle at 50% 15%, #5c3114 0%, #211008 70%)', badge: 'linear-gradient(135deg, #f59e0b, #ef4444)', slot: 'rgba(255, 209, 71, 0.07)', stroke: 'rgba(255, 209, 71, 0.16)', accent: '#ffd147' },
    { bg: 'radial-gradient(circle at 50% 15%, #3b1c75 0%, #120929 70%)', badge: 'linear-gradient(135deg, #a855f7, #ec4899)', slot: 'rgba(192, 132, 252, 0.08)', stroke: 'rgba(192, 132, 252, 0.18)', accent: '#e879f9' },
  ];

  function getCurrentTheme(levelNum) {
    if (state.themeIndex !== 'auto') {
      const idx = Number(state.themeIndex);
      if (!Number.isNaN(idx) && LEVEL_THEMES[idx]) {
        return LEVEL_THEMES[idx];
      }
    }
    return LEVEL_THEMES[(Math.max(1, levelNum) - 1) % LEVEL_THEMES.length];
  }

  function applyLevelTheme(levelNum) {
    const theme = getCurrentTheme(levelNum);
    document.body.style.background = theme.bg;
    const badgeEl = document.querySelector('.level-badge');
    if (badgeEl) badgeEl.style.background = theme.badge;
    return theme;
  }

  function syncHUD() {
    const lvl = getActiveMission();
    applyLevelTheme(state.level);
    coinEl.textContent = String(state.coins);
    levelNumEl.textContent = String(state.level);
    if (missionDiffTagEl) {
      missionDiffTagEl.textContent = lvl.diffTag;
      missionDiffTagEl.classList.toggle('diff-medium', state.difficulty === 'medium');
      missionDiffTagEl.classList.toggle('diff-hard', state.difficulty === 'hard');
    }
    if (missionTextEl) missionTextEl.textContent = lvl.text;

    const clamped = Math.min(state.missionProgress, lvl.targetCount);
    const pct = Math.min(100, Math.round((clamped / lvl.targetCount) * 100));
    if (missionFillEl) missionFillEl.style.width = `${pct}%`;
    if (missionProgressEl) missionProgressEl.textContent = `${clamped} / ${lvl.targetCount}`;

    scoreEl.textContent = String(state.score);
    bestEl.textContent = String(state.bestScore);

    if (btnUndo) btnUndo.disabled = !undoSnapshot || isLevelComplete || isGameOver;
    if (btnShuffle) btnShuffle.disabled = state.coins < SHUFFLE_COST || isLevelComplete || isGameOver;
    btnHammer.disabled = state.coins < HAMMER_COST || isLevelComplete || isGameOver;
    btnDouble.disabled = state.coins < DOUBLE_COST || isLevelComplete || isGameOver;

    if (dailyDot) dailyDot.classList.toggle('hidden', !isDailyReady());
    if (btnHaptics) {
      btnHaptics.textContent = state.haptics ? 'ON' : 'OFF';
      btnHaptics.classList.toggle('active', state.haptics);
    }

    if (topDiffBar) {
      topDiffBar.querySelectorAll('.top-diff-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.diff === state.difficulty);
      });
    }

    soundIcon.textContent = sound.enabled ? '🔊' : '🔇';
  }

  function setActiveBooster(type) {
    activeBooster = type;
    if (type) selectedCell = null;

    btnHammer.classList.toggle('active', type === 'hammer');
    btnDouble.classList.toggle('active', type === 'double');

    if (type === 'hammer') {
      boosterBanner.classList.remove('hidden');
      boosterBannerText.textContent = t('bannerHammer');
    } else if (type === 'double') {
      boosterBanner.classList.remove('hidden');
      boosterBannerText.textContent = t('bannerDouble');
    } else {
      boosterBanner.classList.add('hidden');
    }
  }

  function spawnParticles(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 3.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.7,
        size: 3 + Math.random() * 4,
        color,
        life: 1,
        decay: 0.024 + Math.random() * 0.02,
      });
    }
  }

  function spawnFloatingText(x, y, text, color = '#ffd147') {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1,
    });
  }

  function countTilesAtLeast(minValue) {
    let count = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = state.grid[r]?.[c];
        if (tile && tile.value >= minValue) count++;
      }
    }
    return count;
  }

  function checkMissionProgress(createdValue) {
    const lvl = getActiveMission();
    const prevProgress = state.missionProgress;
    if (createdValue >= lvl.targetValue) {
      state.missionProgress += 1;
    }
    const onBoard = countTilesAtLeast(lvl.targetValue);
    if (onBoard > state.missionProgress) {
      state.missionProgress = onBoard;
    }
    syncHUD();
    if (state.missionProgress >= lvl.targetCount && !isLevelComplete) {
      triggerLevelComplete(lvl);
    } else if (createdValue >= lvl.targetValue && state.missionProgress > prevProgress) {
      const msg =
        state.missionProgress === 1
          ? t('goalFirstToast')
          : t('goalProgressToast', { done: state.missionProgress, total: lvl.targetCount });
      showToast(msg);
    }
  }

  function triggerLevelComplete(lvl) {
    isLevelComplete = true;
    selectedCell = null;
    lastLevelReward = lvl.reward;
    rewardDoubledThisLevel = false;
    state.coins += lvl.reward;
    saveState();
    syncHUD();

    vibrate([25, 40, 35]);
    sound.playLevelComplete();
    completeDescEl.textContent = t('winDesc', { n: lvl.level, goal: lvl.text });
    completeRewardEl.textContent = `+${lvl.reward} 🪙`;
    if (btnDoubleReward) {
      btnDoubleReward.disabled = false;
      btnDoubleReward.classList.remove('hidden');
    }

    setTimeout(() => {
      modalComplete.classList.remove('hidden');
    }, 320);
  }

  function checkNoMovesLeft() {
    if (isLevelComplete || isGameOver) return;
    const emptyCount = getEmptyCells().length;
    if (emptyCount > 0) return;
    if (hasAnyMatchingPair()) return;

    // Board is full and no matching pairs exist.
    // If player cannot afford any booster, show No Moves Left (with Rewarded Ad revive option).
    if (state.coins < SHUFFLE_COST && state.coins < HAMMER_COST && state.coins < DOUBLE_COST) {
      isGameOver = true;
      selectedCell = null;
      sound.playInvalid();
      gameoverScoreEl.textContent = String(state.score);
      gameoverBestEl.textContent = String(state.bestScore);
      modalGameover.classList.remove('hidden');
    }
  }

  function mergeTiles(srcRow, srcCol, dstRow, dstCol) {
    if (srcRow === dstRow && srcCol === dstCol) return false;
    const srcTile = state.grid[srcRow]?.[srcCol];
    const dstTile = state.grid[dstRow]?.[dstCol];
    if (!srcTile || !dstTile || srcTile.value !== dstTile.value) return false;

    pushUndoSnapshot();

    const now = Date.now();
    if (now - lastMergeTime <= 2600) {
      comboCount += 1;
    } else {
      comboCount = 1;
    }
    lastMergeTime = now;

    const newValue = dstTile.value * 2;
    unlockTier(newValue);
    state.grid[srcRow][srcCol] = null;
    dstTile.value = newValue;
    dstTile.scale = 1.32;
    dstTile.targetScale = 1;
    selectedCell = null;

    // Score & coin reward (with combo bonus)
    const gained = newValue * comboCount;
    state.score += gained;
    if (state.score > state.bestScore) state.bestScore = state.score;

    const baseCoins = newValue >= 64 ? 6 : newValue >= 16 ? 2 : 1;
    const coinBonus = baseCoins + (comboCount >= 2 ? comboCount : 0);
    state.coins += coinBonus;

    const tier = window.Critters.getTierConfig(newValue);
    spawnParticles(dstTile.x, dstTile.y, tier.top, 20 + Math.min(12, comboCount * 3));
    const floatMsg =
      comboCount >= 2
        ? `${t('comboText', { n: comboCount })} +${coinBonus}🪙`
        : `+${gained}  +${coinBonus}🪙`;
    spawnFloatingText(dstTile.x, dstTile.y - 16, floatMsg, comboCount >= 2 ? '#3be38c' : '#ffd147');

    vibrate(comboCount >= 2 ? 22 : 14);
    sound.playMerge(comboCount, newValue);
    checkMissionProgress(newValue);

    // Spawn a new tile in an empty spot so the board stays active
    if (!isLevelComplete) {
      spawnRandomTile();
      if (countTiles() < 6) {
        spawnRandomTile();
      }
    }

    saveState();
    syncHUD();
    checkNoMovesLeft();
    return true;
  }

  function applyBoosterToTile(row, col) {
    const tile = state.grid[row]?.[col];
    if (!tile) return;

    if (activeBooster === 'hammer') {
      if (state.coins < HAMMER_COST) {
        setActiveBooster(null);
        return;
      }
      pushUndoSnapshot();
      state.coins -= HAMMER_COST;
      setActiveBooster(null);

      const tier = window.Critters.getTierConfig(tile.value);
      spawnParticles(tile.x, tile.y, tier.top, 22);
      spawnFloatingText(tile.x, tile.y - 10, t('smashText'), '#ff7b7b');
      vibrate(20);
      sound.playHammer();

      state.grid[row][col] = null;
      saveState();
      syncHUD();
    } else if (activeBooster === 'double') {
      if (state.coins < DOUBLE_COST) {
        setActiveBooster(null);
        return;
      }
      pushUndoSnapshot();
      state.coins -= DOUBLE_COST;
      setActiveBooster(null);

      tile.value *= 2;
      unlockTier(tile.value);
      tile.scale = 1.34;
      tile.targetScale = 1;

      const tier = window.Critters.getTierConfig(tile.value);
      spawnParticles(tile.x, tile.y, tier.top, 22);
      spawnFloatingText(tile.x, tile.y - 14, `${tile.value}!`, '#3ad4ff');
      vibrate(18);
      sound.playDouble();

      state.score += tile.value;
      if (state.score > state.bestScore) state.bestScore = state.score;
      checkMissionProgress(tile.value);

      saveState();
      syncHUD();
      checkNoMovesLeft();
    }
  }

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function getCellAt(x, y) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const pos = getCellCenter(r, c);
        if (
          x >= pos.x - tileSize / 2 - cellGap / 2 &&
          x <= pos.x + tileSize / 2 + cellGap / 2 &&
          y >= pos.y - tileSize / 2 - cellGap / 2 &&
          y <= pos.y + tileSize / 2 + cellGap / 2
        ) {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }

  // Pointer interactions (drag-to-merge + tap-to-select/merge + booster tap)
  canvas.addEventListener('pointerdown', (e) => {
    if (isPaused || isLevelComplete || isGameOver) return;
    sound.ensureContext();
    const pt = getCanvasCoords(e.clientX, e.clientY);
    const cell = getCellAt(pt.x, pt.y);

    if (!cell) {
      selectedCell = null;
      return;
    }

    const tile = state.grid[cell.row][cell.col];

    if (activeBooster) {
      if (tile) {
        applyBoosterToTile(cell.row, cell.col);
      } else {
        sound.playInvalid();
      }
      return;
    }

    if (!tile) {
      selectedCell = null;
      return;
    }

    dragState.pointerId = e.pointerId;
    dragState.active = false;
    dragState.sourceRow = cell.row;
    dragState.sourceCol = cell.col;
    dragState.startX = pt.x;
    dragState.startY = pt.y;
    dragState.x = pt.x;
    dragState.y = pt.y;
    dragState.hoverRow = -1;
    dragState.hoverCol = -1;
  });

  window.addEventListener('pointermove', (e) => {
    if (dragState.pointerId !== e.pointerId) return;
    const pt = getCanvasCoords(e.clientX, e.clientY);
    const dx = pt.x - dragState.startX;
    const dy = pt.y - dragState.startY;

    if (!dragState.active && Math.hypot(dx, dy) > 8) {
      dragState.active = true;
      selectedCell = null;
      sound.playPickup();
    }

    if (dragState.active) {
      dragState.x = pt.x;
      dragState.y = pt.y;
      const hover = getCellAt(pt.x, pt.y);
      if (hover) {
        dragState.hoverRow = hover.row;
        dragState.hoverCol = hover.col;
      } else {
        dragState.hoverRow = -1;
        dragState.hoverCol = -1;
      }
    }
  });

  function finishPointer(e) {
    if (dragState.pointerId !== e.pointerId) return;
    const wasDragging = dragState.active;
    const srcR = dragState.sourceRow;
    const srcC = dragState.sourceCol;
    const dstR = dragState.hoverRow;
    const dstC = dragState.hoverCol;

    dragState.pointerId = null;
    dragState.active = false;
    dragState.sourceRow = -1;
    dragState.sourceCol = -1;
    dragState.hoverRow = -1;
    dragState.hoverCol = -1;

    if (wasDragging) {
      if (dstR !== -1 && dstC !== -1 && (dstR !== srcR || dstC !== srcC)) {
        const merged = mergeTiles(srcR, srcC, dstR, dstC);
        if (!merged) {
          sound.playInvalid();
        }
      }
      return;
    }

    // Tap-to-select / Tap-to-merge
    const tappedTile = state.grid[srcR]?.[srcC];
    if (!tappedTile) return;

    if (!selectedCell) {
      selectedCell = { row: srcR, col: srcC };
      tappedTile.scale = 1.12;
      sound.playPickup();
    } else if (selectedCell.row === srcR && selectedCell.col === srcC) {
      selectedCell = null;
    } else {
      const prevTile = state.grid[selectedCell.row]?.[selectedCell.col];
      if (prevTile && prevTile.value === tappedTile.value) {
        mergeTiles(selectedCell.row, selectedCell.col, srcR, srcC);
      } else {
        selectedCell = { row: srcR, col: srcC };
        tappedTile.scale = 1.12;
        sound.playPickup();
      }
    }
  }

  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);

  function syncSettingsButtons() {
    diffGroup.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === draftDifficulty);
    });
    const targetValStr = draftTarget ? String(draftTarget) : 'auto';
    targetGroup.querySelectorAll('.target-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === targetValStr);
    });
    if (themeGroup) {
      themeGroup.querySelectorAll('.target-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.theme === String(state.themeIndex));
      });
    }
  }

  function openSettingsModal() {
    if (isLevelComplete || isGameOver) return;
    isPaused = true;
    draftDifficulty = state.difficulty;
    draftTarget = state.customTarget;
    pauseLevelEl.textContent = String(state.level);
    pauseScoreEl.textContent = String(state.score);
    syncSettingsButtons();
    modalPause.classList.remove('hidden');
  }

  diffGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    draftDifficulty = btn.dataset.diff;
    sound.playPickup();
    syncSettingsButtons();
  });

  targetGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.target-btn');
    if (!btn) return;
    draftTarget = btn.dataset.target === 'auto' ? null : Number(btn.dataset.target);
    sound.playPickup();
    syncSettingsButtons();
  });

  if (themeGroup) {
    themeGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.target-btn');
      if (!btn) return;
      state.themeIndex = btn.dataset.theme;
      localStorage.setItem('nmc_2048_theme', state.themeIndex);
      sound.playPickup();
      applyLevelTheme(state.level);
      syncSettingsButtons();
    });
  }

  if (langSelect) {
    langSelect.addEventListener('change', () => {
      if (window.I18N) {
        window.I18N.setLanguage(langSelect.value);
        applyTranslations();
      }
    });
  }

  btnApplySettings.addEventListener('click', () => {
    const changed =
      draftDifficulty !== state.difficulty || draftTarget !== state.customTarget;
    state.difficulty = draftDifficulty;
    state.customTarget = draftTarget;
    isPaused = false;
    modalPause.classList.add('hidden');
    if (changed) {
      resetBoardForLevel(state.level, true);
    } else {
      saveState();
      syncHUD();
    }
  });

  // UI Button Listeners
  btnSound.addEventListener('click', () => {
    sound.setEnabled(!sound.enabled);
    if (sound.enabled) sound.playPickup();
    syncHUD();
  });

  if (topDiffBar) {
    topDiffBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.top-diff-btn');
      if (!btn || isPaused || isLevelComplete || isGameOver) return;
      const nextDiff = btn.dataset.diff;
      if (!DIFF_CONFIG[nextDiff] || nextDiff === state.difficulty) return;
      sound.ensureContext();
      sound.playPickup();
      state.difficulty = nextDiff;
      state.customTarget = null;
      resetBoardForLevel(state.level, true);
    });
  }

  btnPause.addEventListener('click', openSettingsModal);
  if (missionBarBtn) missionBarBtn.addEventListener('click', openSettingsModal);

  if (btnCloseMenu) {
    btnCloseMenu.addEventListener('click', () => {
      isPaused = false;
      modalPause.classList.add('hidden');
    });
  }

  btnResume.addEventListener('click', () => {
    isPaused = false;
    modalPause.classList.add('hidden');
  });

  btnRestartLevel.addEventListener('click', () => {
    isPaused = false;
    modalPause.classList.add('hidden');
    resetBoardForLevel(state.level, true);
  });

  if (btnResetLvl1) {
    btnResetLvl1.addEventListener('click', () => {
      isPaused = false;
      modalPause.classList.add('hidden');
      state.score = 0;
      resetBoardForLevel(1, true);
    });
  }

  function shuffleBoard(removeTwoIfFull = false) {
    const tiles = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (state.grid[r][c]) {
          tiles.push(state.grid[r][c].value);
        }
      }
    }
    if (tiles.length === 0) return;

    if (removeTwoIfFull && tiles.length >= ROWS * COLS) {
      tiles.sort((a, b) => a - b);
      tiles.splice(0, 2);
    }

    const cells = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        cells.push({ row: r, col: c });
      }
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }

    state.grid = createEmptyGrid();
    tiles.forEach((val, idx) => {
      const { row, col } = cells[idx];
      state.grid[row][col] = createTileObj(val, row, col, true);
    });

    if (!hasAnyMatchingPair() && tiles.length >= 2) {
      const firstCell = cells[0];
      const secondCell = cells[1];
      state.grid[secondCell.row][secondCell.col].value =
        state.grid[firstCell.row][firstCell.col].value;
    }

    selectedCell = null;
    saveState();
    syncHUD();
  }

  function renderAlbumModal() {
    if (!albumGrid) return;
    albumGrid.innerHTML = '';
    const discovered = ALBUM_TIERS.filter((v) => state.unlockedTiers.includes(v)).length;
    if (albumSubtitle) {
      albumSubtitle.textContent = t('unlockedCount', { n: discovered, total: ALBUM_TIERS.length });
    }
    const localDpr = Math.min(window.devicePixelRatio || 1, 2);
    ALBUM_TIERS.forEach((val) => {
      const unlocked = state.unlockedTiers.includes(val);
      const tier = window.Critters.getTierConfig(val);
      const item = document.createElement('div');
      item.className = 'album-item' + (unlocked ? '' : ' locked');

      const c = document.createElement('canvas');
      c.width = Math.round(54 * localDpr);
      c.height = Math.round(54 * localDpr);
      const cCtx = c.getContext('2d');
      cCtx.setTransform(localDpr, 0, 0, localDpr, 0, 0);
      window.Critters.drawCard(cCtx, val, 3, 3, 48, 48);

      const label = document.createElement('span');
      label.className = 'album-name';
      label.textContent = unlocked ? tier.name : '???';

      item.appendChild(c);
      item.appendChild(label);
      albumGrid.appendChild(item);
    });
  }

  btnNextLevel.addEventListener('click', () => {
    modalComplete.classList.add('hidden');
    const advance = () => resetBoardForLevel(state.level + 1, true);
    if (window.AdsManager) {
      window.AdsManager.maybeShowInterstitial(state.level, advance);
    } else {
      advance();
    }
  });

  btnRetryLevel.addEventListener('click', () => {
    modalGameover.classList.add('hidden');
    const retry = () => resetBoardForLevel(state.level, true);
    if (window.AdsManager) {
      window.AdsManager.maybeShowInterstitial(state.level, retry);
    } else {
      retry();
    }
  });

  if (btnDoubleReward) {
    btnDoubleReward.addEventListener('click', () => {
      if (rewardDoubledThisLevel || !window.AdsManager) return;
      btnDoubleReward.disabled = true;
      window.AdsManager.showRewarded(() => {
        rewardDoubledThisLevel = true;
        state.coins += lastLevelReward;
        completeRewardEl.textContent = `+${lastLevelReward * 2} 🪙`;
        btnDoubleReward.classList.add('hidden');
        saveState();
        syncHUD();
        sound.playDouble();
      });
    });
  }

  if (btnReviveAd) {
    btnReviveAd.addEventListener('click', () => {
      if (!window.AdsManager) return;
      window.AdsManager.showRewarded(() => {
        isGameOver = false;
        modalGameover.classList.add('hidden');
        shuffleBoard(true);
        sound.playDouble();
      });
    });
  }

  if (btnCoinAd) {
    btnCoinAd.addEventListener('click', () => {
      if (isPaused || isLevelComplete || isGameOver || !window.AdsManager) return;
      window.AdsManager.showRewarded(() => {
        state.coins += 150;
        saveState();
        syncHUD();
        sound.playDouble();
        showToast('+150 🪙');
      });
    });
  }

  if (btnDaily) {
    btnDaily.addEventListener('click', () => {
      sound.ensureContext();
      if (!isDailyReady()) {
        sound.playPickup();
        showToast(t('dailyClaimed'));
        return;
      }
      state.lastDailyDate = getTodayStr();
      localStorage.setItem('nmc_2048_daily', state.lastDailyDate);
      state.coins += 100;
      saveState();
      syncHUD();
      vibrate(20);
      sound.playLevelComplete();
      showToast(t('dailyReady'));
    });
  }

  if (btnAlbum) {
    btnAlbum.addEventListener('click', () => {
      if (isLevelComplete || isGameOver) return;
      sound.ensureContext();
      sound.playPickup();
      isPaused = true;
      renderAlbumModal();
      modalAlbum.classList.remove('hidden');
    });
  }

  if (btnCloseAlbum) {
    btnCloseAlbum.addEventListener('click', () => {
      isPaused = false;
      modalAlbum.classList.add('hidden');
    });
  }

  if (btnHaptics) {
    btnHaptics.addEventListener('click', () => {
      state.haptics = !state.haptics;
      localStorage.setItem('nmc_2048_haptics', state.haptics ? '1' : '0');
      if (state.haptics) vibrate(15);
      syncHUD();
    });
  }

  if (btnAdPrivacy) {
    btnAdPrivacy.addEventListener('click', () => {
      if (window.AdsManager) {
        window.AdsManager.showPrivacyOptions(() => showToast(t('adPrivacyToast')));
      }
    });
  }

  if (btnUndo) {
    btnUndo.addEventListener('click', () => {
      if (isPaused || isLevelComplete || isGameOver || !undoSnapshot) return;
      sound.ensureContext();
      sound.playPickup();
      state.score = undoSnapshot.score;
      state.missionProgress = undoSnapshot.missionProgress;
      state.grid = undoSnapshot.grid.map((row, rIdx) =>
        row.map((val, cIdx) => (val > 0 ? createTileObj(val, rIdx, cIdx, false) : null))
      );
      undoSnapshot = null;
      selectedCell = null;
      saveState();
      syncHUD();
    });
  }

  if (btnShuffle) {
    btnShuffle.addEventListener('click', () => {
      if (isPaused || isLevelComplete || isGameOver) return;
      if (state.coins < SHUFFLE_COST) {
        sound.playInvalid();
        return;
      }
      sound.ensureContext();
      pushUndoSnapshot();
      state.coins -= SHUFFLE_COST;
      vibrate(18);
      sound.playDouble();
      shuffleBoard(false);
    });
  }

  btnHammer.addEventListener('click', () => {
    if (isPaused || isLevelComplete || isGameOver) return;
    if (state.coins < HAMMER_COST) {
      sound.playInvalid();
      return;
    }
    sound.playPickup();
    setActiveBooster(activeBooster === 'hammer' ? null : 'hammer');
  });

  btnDouble.addEventListener('click', () => {
    if (isPaused || isLevelComplete || isGameOver) return;
    if (state.coins < DOUBLE_COST) {
      sound.playInvalid();
      return;
    }
    sound.playPickup();
    setActiveBooster(activeBooster === 'double' ? null : 'double');
  });

  btnCancelBooster.addEventListener('click', () => {
    setActiveBooster(null);
  });

  // Visibility & memory hygiene
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      sound.suspend();
    } else {
      sound.resume();
    }
  });

  // 60 FPS Render Loop
  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    const draggedTile =
      dragState.active && dragState.sourceRow !== -1
        ? state.grid[dragState.sourceRow]?.[dragState.sourceCol]
        : null;

    const activeMatchValue = draggedTile
      ? draggedTile.value
      : selectedCell
        ? state.grid[selectedCell.row]?.[selectedCell.col]?.value ?? null
        : null;

    const theme = getCurrentTheme(state.level);

    // Ambient floating starlight sparkles
    const nowSec = performance.now() * 0.002;
    for (const s of ambientStars) {
      s.y -= s.vy;
      if (s.y < -0.02) {
        s.y = 1.02;
        s.x = Math.random();
      }
      const alpha = 0.16 + 0.18 * Math.sin(nowSec + s.phase);
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, alpha);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(s.x * viewW, s.y * viewH, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3D Glassmorphic Board Tray
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 28, 0.34)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    window.Critters.roundRectPath(
      ctx,
      gridRect.x - 8,
      gridRect.y - 8,
      gridRect.w + 16,
      gridRect.h + 16,
      22
    );
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw recessed 3D grid cell sockets
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const pos = getCellCenter(r, c);
        const x = pos.x - tileSize / 2;
        const y = pos.y - tileSize / 2;
        const radius = Math.min(18, tileSize * 0.23);

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
        window.Critters.roundRectPath(ctx, x, y, tileSize, tileSize, radius);
        ctx.fill();

        ctx.fillStyle = theme.slot;
        window.Critters.roundRectPath(ctx, x + 1, y + 3, tileSize - 2, tileSize - 4, Math.max(4, radius - 1));
        ctx.fill();

        ctx.strokeStyle = theme.stroke;
        ctx.lineWidth = 1;
        window.Critters.roundRectPath(ctx, x, y, tileSize, tileSize, radius);
        ctx.stroke();
        ctx.restore();
      }
    }

    const activeMission = getActiveMission();

    // Draw stationary tiles
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = state.grid[r][c];
        if (!tile) continue;

        const isDraggedSource =
          dragState.active && r === dragState.sourceRow && c === dragState.sourceCol;
        if (isDraggedSource) continue;

        tile.x += (tile.targetX - tile.x) * 0.28;
        tile.y += (tile.targetY - tile.y) * 0.28;

        const isSelected =
          selectedCell && selectedCell.row === r && selectedCell.col === c;
        const desiredScale = isSelected ? 1.07 : tile.targetScale;
        tile.scale += (desiredScale - tile.scale) * 0.24;

        const w = tileSize * tile.scale;
        const h = tileSize * tile.scale;
        const drawX = tile.x - w / 2;
        const drawY = tile.y - h / 2;

        window.Critters.drawCard(ctx, tile.value, drawX, drawY, w, h);

        // Green highlight & checkmark badge for completed mission target tiles
        if (tile.value >= activeMission.targetValue) {
          ctx.save();
          const radius = Math.min(16, w * 0.2);
          ctx.fillStyle = 'rgba(59, 227, 140, 0.22)';
          window.Critters.roundRectPath(ctx, drawX, drawY, w, h, radius);
          ctx.fill();

          ctx.strokeStyle = '#3be38c';
          ctx.lineWidth = 3.5;
          window.Critters.roundRectPath(ctx, drawX - 1, drawY - 1, w + 2, h + 2, radius);
          ctx.stroke();

          const badgeR = Math.max(8, w * 0.14);
          const bx = drawX + w - badgeR * 0.8;
          const by = drawY + badgeR * 0.8;
          ctx.fillStyle = '#3be38c';
          ctx.beginPath();
          ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#092616';
          ctx.font = `900 ${Math.round(badgeR * 1.25)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✓', bx, by + 0.5);
          ctx.restore();
        }

        // Highlight selected or matching target tiles
        const isMatchTarget =
          activeMatchValue !== null &&
          tile.value === activeMatchValue &&
          !isSelected;

        if (isSelected || isMatchTarget) {
          const isHoveredTarget =
            dragState.active &&
            dragState.hoverRow === r &&
            dragState.hoverCol === c &&
            isMatchTarget;

          ctx.save();
          ctx.strokeStyle = isSelected
            ? '#ffd147'
            : isHoveredTarget
              ? '#3be38c'
              : 'rgba(58, 212, 255, 0.85)';
          ctx.lineWidth = isSelected || isHoveredTarget ? 3.5 : 2.2;
          const radius = Math.min(16, w * 0.2);
          window.Critters.roundRectPath(ctx, drawX - 1, drawY - 1, w + 2, h + 2, radius);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Draw dragged tile on top
    if (draggedTile) {
      const dw = tileSize * 1.08;
      const dh = tileSize * 1.08;
      window.Critters.drawCard(
        ctx,
        draggedTile.value,
        dragState.x - dw / 2,
        dragState.y - dh / 2,
        dw,
        dh,
        { alpha: 0.96 }
      );
    }

    // Update & draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Update & draw floating texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 0.85;
      ft.life -= 0.022;
      if (ft.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  // Initialize
  if (window.AdsManager) window.AdsManager.init(sound);
  populateLanguageSelect();
  window.addEventListener('resize', resize);
  resize();
  if (!loadState()) {
    resetBoardForLevel(1, false);
  } else {
    resize();
    checkMissionProgress(0);
    syncHUD();
  }
  applyTranslations();
  requestAnimationFrame(tick);
})();
