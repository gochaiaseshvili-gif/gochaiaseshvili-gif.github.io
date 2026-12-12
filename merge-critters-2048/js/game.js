/**
 * Main game engine for New Merge Critters 2048 (Scattered-Tiles Grid Merge)
 * by iase.G. STUDIO.
 */
(function () {
  const COLS = 4;
  const ROWS = 5;
  const STORAGE_KEY = 'nmc_2048_grid_v1';
  const HAMMER_COST = 150;
  const DOUBLE_COST = 200;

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

  const btnSound = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  const btnPause = document.getElementById('btn-pause');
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
  const btnApplySettings = document.getElementById('btn-apply-settings');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartLevel = document.getElementById('btn-restart-level');

  const modalComplete = document.getElementById('modal-level-complete');
  const completeDescEl = document.getElementById('complete-desc');
  const completeRewardEl = document.getElementById('complete-reward');
  const btnNextLevel = document.getElementById('btn-next-level');

  const modalGameover = document.getElementById('modal-gameover');
  const gameoverScoreEl = document.getElementById('gameover-score');
  const gameoverBestEl = document.getElementById('gameover-best');
  const btnRetryLevel = document.getElementById('btn-retry-level');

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
    grid: [], // ROWS x COLS of tile objects or null
  };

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

  function getActiveMission() {
    const baseLvl = window.Levels.getLevelConfig(state.level, state.difficulty);
    const diff = DIFF_CONFIG[state.difficulty] || DIFF_CONFIG.easy;
    const targetValue = state.customTarget ? state.customTarget : baseLvl.targetValue;
    const targetCount = baseLvl.targetCount;
    const reward = baseLvl.reward;
    const text =
      targetCount === 1
        ? `Reach ${targetValue} (1 card)`
        : `Reach ${targetValue} (${targetCount} cards)`;
    return {
      level: state.level,
      targetValue,
      targetCount,
      reward,
      text,
      diffTag: diff.tag,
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
      if (!raw) return false;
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
      state.grid = parsed.grid.map((row, rIdx) =>
        row.slice(0, COLS).map((val, cIdx) => {
          const num = Number(val) || 0;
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

    const pad = 8;
    const availW = viewW - pad * 2;
    const availH = viewH - pad * 2;

    cellGap = Math.max(8, Math.round(Math.min(availW, availH) * 0.032));
    const maxTileByW = (availW - cellGap * (COLS - 1)) / COLS;
    const maxTileByH = (availH - cellGap * (ROWS - 1)) / ROWS;
    tileSize = Math.floor(Math.min(maxTileByW, maxTileByH, 92));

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

  function syncHUD() {
    const lvl = getActiveMission();
    coinEl.textContent = String(state.coins);
    levelNumEl.textContent = String(state.level);
    missionDiffTagEl.textContent = lvl.diffTag;
    missionDiffTagEl.classList.toggle('diff-medium', state.difficulty === 'medium');
    missionDiffTagEl.classList.toggle('diff-hard', state.difficulty === 'hard');
    missionTextEl.textContent = lvl.text;

    const clamped = Math.min(state.missionProgress, lvl.targetCount);
    const pct = Math.min(100, Math.round((clamped / lvl.targetCount) * 100));
    missionFillEl.style.width = `${pct}%`;
    missionProgressEl.textContent = `${clamped} / ${lvl.targetCount}`;

    scoreEl.textContent = String(state.score);
    bestEl.textContent = String(state.bestScore);

    btnHammer.disabled = state.coins < HAMMER_COST || isLevelComplete || isGameOver;
    btnDouble.disabled = state.coins < DOUBLE_COST || isLevelComplete || isGameOver;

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
      boosterBannerText.textContent = 'Tap any tile on the board to smash it!';
    } else if (type === 'double') {
      boosterBanner.classList.remove('hidden');
      boosterBannerText.textContent = 'Tap any tile on the board to double it!';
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
    }
  }

  function triggerLevelComplete(lvl) {
    isLevelComplete = true;
    selectedCell = null;
    state.coins += lvl.reward;
    saveState();
    syncHUD();

    sound.playLevelComplete();
    completeDescEl.textContent = `Level ${lvl.level} goal complete: ${lvl.text}!`;
    completeRewardEl.textContent = `+${lvl.reward} 🪙`;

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
    // If player cannot afford any booster, game over!
    if (state.coins < HAMMER_COST && state.coins < DOUBLE_COST) {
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

    const newValue = dstTile.value * 2;
    state.grid[srcRow][srcCol] = null;
    dstTile.value = newValue;
    dstTile.scale = 1.32;
    dstTile.targetScale = 1;
    selectedCell = null;

    // Score & coin reward
    const gained = newValue;
    state.score += gained;
    if (state.score > state.bestScore) state.bestScore = state.score;

    const coinBonus = newValue >= 64 ? 6 : newValue >= 16 ? 2 : 1;
    state.coins += coinBonus;

    const tier = window.Critters.getTierConfig(newValue);
    spawnParticles(dstTile.x, dstTile.y, tier.top, 20);
    spawnFloatingText(dstTile.x, dstTile.y - 16, `+${gained}  +${coinBonus}🪙`, '#ffd147');

    sound.playMerge(1, newValue);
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
      state.coins -= HAMMER_COST;
      setActiveBooster(null);

      const tier = window.Critters.getTierConfig(tile.value);
      spawnParticles(tile.x, tile.y, tier.top, 22);
      spawnFloatingText(tile.x, tile.y - 10, 'SMASH!', '#ff7b7b');
      sound.playHammer();

      state.grid[row][col] = null;
      saveState();
      syncHUD();
    } else if (activeBooster === 'double') {
      if (state.coins < DOUBLE_COST) {
        setActiveBooster(null);
        return;
      }
      state.coins -= DOUBLE_COST;
      setActiveBooster(null);

      tile.value *= 2;
      tile.scale = 1.34;
      tile.targetScale = 1;

      const tier = window.Critters.getTierConfig(tile.value);
      spawnParticles(tile.x, tile.y, tier.top, 22);
      spawnFloatingText(tile.x, tile.y - 14, `${tile.value}!`, '#3ad4ff');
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
  missionBarBtn.addEventListener('click', openSettingsModal);

  btnResume.addEventListener('click', () => {
    isPaused = false;
    modalPause.classList.add('hidden');
  });

  btnRestartLevel.addEventListener('click', () => {
    isPaused = false;
    modalPause.classList.add('hidden');
    resetBoardForLevel(state.level, true);
  });

  btnNextLevel.addEventListener('click', () => {
    modalComplete.classList.add('hidden');
    resetBoardForLevel(state.level + 1, true);
  });

  btnRetryLevel.addEventListener('click', () => {
    modalGameover.classList.add('hidden');
    resetBoardForLevel(state.level, true);
  });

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

    // Draw grid cell slots
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const pos = getCellCenter(r, c);
        const x = pos.x - tileSize / 2;
        const y = pos.y - tileSize / 2;
        const radius = Math.min(16, tileSize * 0.2);

        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        window.Critters.roundRectPath(ctx, x, y, tileSize, tileSize, radius);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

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
  window.addEventListener('resize', resize);
  resize();
  if (!loadState()) {
    resetBoardForLevel(1, false);
  } else {
    resize();
    checkMissionProgress(0);
    syncHUD();
  }
  requestAnimationFrame(tick);
})();
