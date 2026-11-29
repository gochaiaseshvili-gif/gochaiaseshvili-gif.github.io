/**
 * Bubble Shooter — Complete Engine
 * Features:
 * - Staggered Hex Grid & Deterministic Wall-Bounce Trajectory
 * - Tap-to-Change Color on Shooter Bubble & NEXT Preview
 * - Shockwave Ripple Physics & Drop Multiplier Buckets (x2 / x3 / x5)
 * - Combo-Charged Power-Ups (Rainbow, Bomb, Lightning) & Fever x2 Fireball
 * - Tactical Obstacles (Ice, Stone, Star x2)
 * - Stage Mode & Endless Arcade Mode + 4 Unlockable Themes
 * Package ID: com.iasegstudio.bubbleshooter
 */
(function (global) {
  "use strict";

  const COLS = 11;
  const MAX_ROWS = 22;
  const SQRT3 = Math.sqrt(3);
  const MIN_AIM_ANGLE = -Math.PI + 0.14;
  const MAX_AIM_ANGLE = -0.14;
  const POWER_CYCLE = ["rainbow", "bomb", "lightning"];
  const BUCKET_MULTS = [2, 3, 5, 3, 2];

  const STORAGE_KEYS = {
    bestScore: "com.iasegstudio.bubbleshooter.bestScore",
    bestRound: "com.iasegstudio.bubbleshooter.bestRound",
    endlessBest: "com.iasegstudio.bubbleshooter.endlessBest",
    endlessWaves: "com.iasegstudio.bubbleshooter.endlessWaves",
    theme: "com.iasegstudio.bubbleshooter.theme",
    difficulty: "com.iasegstudio.bubbleshooter.difficulty",
    playerName: "com.iasegstudio.bubbleshooter.playerName",
    nameAsked: "com.iasegstudio.bubbleshooter.nameAsked"
  };

  const DIFFICULTIES = {
    easy: {
      id: "easy",
      label: "Easy",
      desc: "70s timer • Slow ceiling drop • 4–5 colors",
      maxColors: 5,
      startColors: 4,
      rowOffset: 0,
      shotsBase: 7,
      shotsMin: 6,
      roundTimeSec: 70,
      dropIntervalSec: 22,
      iceRate: 0.04,
      stoneRate: 0.02,
      powerChargeMax: 3,
      scoreMult: 1.0
    },
    medium: {
      id: "medium",
      label: "Medium",
      desc: "60s timer • Balanced drop • 1.2x Score",
      maxColors: 6,
      startColors: 4,
      rowOffset: 0,
      shotsBase: 5,
      shotsMin: 4,
      roundTimeSec: 60,
      dropIntervalSec: 13,
      iceRate: 0.085,
      stoneRate: 0.045,
      powerChargeMax: 3,
      scoreMult: 1.2
    },
    hard: {
      id: "hard",
      label: "Hard",
      desc: "50s timer • Fast drop • 1.5x Score",
      maxColors: 6,
      startColors: 5,
      rowOffset: 1,
      shotsBase: 3,
      shotsMin: 3,
      roundTimeSec: 50,
      dropIntervalSec: 7.5,
      iceRate: 0.13,
      stoneRate: 0.075,
      powerChargeMax: 4,
      scoreMult: 1.5
    }
  };

  class BubbleShooterGame {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.boardFrame = document.getElementById("board-frame");

      // HUD
      this.elScore = document.getElementById("hud-score");
      this.elBest = document.getElementById("hud-best");
      this.elRound = document.getElementById("hud-round");
      this.elRoundLabel = document.getElementById("hud-round-label");
      this.btnLang = document.getElementById("btn-lang");
      this.btnTheme = document.getElementById("btn-theme");
      this.btnSound = document.getElementById("btn-sound");
      this.iconSoundOn = document.getElementById("icon-sound-on");
      this.iconSoundOff = document.getElementById("icon-sound-off");
      this.btnRestart = document.getElementById("btn-restart");

      // Overlays
      this.overlayName = document.getElementById("overlay-name");
      this.inputPlayerName = document.getElementById("input-player-name");
      this.btnSaveName = document.getElementById("btn-save-name");
      this.btnSkipName = document.getElementById("btn-skip-name");
      this.btnPlayerGreeting = document.getElementById("btn-player-greeting");
      this.elClearPraise = document.getElementById("clear-praise");

      this.overlayStart = document.getElementById("overlay-start");
      this.overlayThemes = document.getElementById("overlay-themes");
      this.overlayLang = document.getElementById("overlay-lang");
      this.overlayStageClear = document.getElementById("overlay-stage-clear");
      this.overlayReward = document.getElementById("overlay-reward");
      this.overlayGameOver = document.getElementById("overlay-game-over");
      this.elLangGrid = document.getElementById("lang-grid");

      this.btnDoubleBonus = document.getElementById("btn-double-bonus");
      this.btnReviveAd = document.getElementById("btn-revive-ad");
      this.elRewardTitle = document.getElementById("reward-title");
      this.elRewardDesc = document.getElementById("reward-desc");
      this.btnRewardWatch = document.getElementById("btn-reward-watch");
      this.btnRewardCancel = document.getElementById("btn-reward-cancel");

      this.modeBtnStage = document.getElementById("mode-btn-stage");
      this.modeBtnEndless = document.getElementById("mode-btn-endless");
      this.diffBtns = Array.from(document.querySelectorAll(".diff-btn, .hud-diff-btn"));
      this.elDiffDesc = document.getElementById("diff-desc");
      this.elStartBestScore = document.getElementById("start-best-score");
      this.elStartSecondLabel = document.getElementById("start-second-label");
      this.elStartBestRound = document.getElementById("start-best-round");
      this.elThemeGrid = document.getElementById("theme-grid");

      this.elClearTitle = document.getElementById("clear-round-title");
      this.elClearBonus = document.getElementById("clear-bonus-text");
      this.elClearScore = document.getElementById("clear-score");
      this.elClearNextRound = document.getElementById("clear-next-round");
      this.elOverScore = document.getElementById("over-score");
      this.elOverBest = document.getElementById("over-best");
      this.elOverRound = document.getElementById("over-round");
      this.elOverThirdLabel = document.getElementById("over-third-label");
      this.elOverNewBest = document.getElementById("gameover-new-best");
      this.elOverReason = document.getElementById("over-reason");

      this.sound = new global.SoundManager();
      this.renderer = new global.BubbleRenderer(this.canvas);
      this.palette = this.renderer.getPalette();
      this.themes = this.renderer.getThemes();

      // Persistent stats
      this.bestScore = this._loadInt(STORAGE_KEYS.bestScore, 0);
      this.bestRound = this._loadInt(STORAGE_KEYS.bestRound, 1);
      this.endlessBest = this._loadInt(STORAGE_KEYS.endlessBest, 0);
      this.endlessWavesBest = this._loadInt(STORAGE_KEYS.endlessWaves, 1);
      this.themeId = this._loadString(STORAGE_KEYS.theme, "ocean");
      if (!this.themes[this.themeId]) this.themeId = "ocean";
      this.difficultyId = this._loadString(STORAGE_KEYS.difficulty, "medium");
      if (!DIFFICULTIES[this.difficultyId]) this.difficultyId = "medium";
      this.playerName = this._loadString(STORAGE_KEYS.playerName, "").trim();
      this.nameAsked = this._loadString(STORAGE_KEYS.nameAsked, "") === "1";

      // Game mode & state
      this.gameMode = "stage"; // "stage" | "endless"
      this.mode = "start";     // "start" | "playing" | "stage_clear" | "game_over"
      this.score = 0;
      this.round = 1;          // Round in Stage Mode, Wave in Endless Mode
      this.beatBestThisRun = false;

      this.grid = [];
      this.parityOffset = 0;
      this.ceilingSteps = 0;
      this.visualCeilingY = 0;
      this.shotsPerDrop = 6;
      this.shotsUntilDrop = 6;
      this.roundTimeMax = 50;
      this.roundTimeLeft = 50;
      this.dropIntervalSec = 13;
      this.dropTimer = 13;
      this.comboCount = 0;
      this.comboStreak = 0;
      this.feverShots = 0;
      this.nearDanger = false;

      // Power-ups & Rewarded Ad State
      this.powerCharge = 0;
      this.powerChargeMax = 3;
      this.powerCycleIdx = 0;
      this.readyPowerType = POWER_CYCLE[0];
      this.activeSpecial = null; // null | "rainbow" | "bomb" | "lightning" | "fireball"
      this.swapsLeft = 5;
      this.reviveUsedThisRun = false;
      this.doubleBonusClaimed = false;
      this.lastStageBonus = 0;
      this.pendingRewardOffer = null; // "swaps" | "powerup"
      this.isWatchingRewardAd = false;

      this.activeColor = 0;
      this.nextColor = 1;
      this.swapAnim = 0;

      // Aiming & tap-to-swap on shooter
      this.isAiming = false;
      this.aimCancelled = false;
      this.aimAngle = -Math.PI / 2;
      this.lastTickAngle = -Math.PI / 2;
      this.activePointerId = null;
      this.pointerDownOnLauncher = false;
      this.pointerDownX = 0;
      this.pointerDownY = 0;
      this.pointerDownTime = 0;
      this.trajectory = null;
      this.shot = null;

      // FX & Buckets
      this.buckets = [];
      this.particles = [];
      this.popRings = [];
      this.lightningBeams = [];
      this.shotTrail = [];
      this.fallingBubbles = [];
      this.floatTexts = [];
      this.glintCooldown = 0.8;
      this._scorePopTimer = null;
      this.shakeTime = 0;
      this.shakeDuration = 0.2;
      this.shakeIntensity = 0;

      this.metrics = {
        width: 360, height: 600,
        playLeft: 8, playRight: 352, playTop: 6, playWidth: 344,
        radius: 15.6, diameter: 31.2, rowH: 27,
        launcherX: 180, launcherY: 540,
        nextX: 74, nextY: 544,
        powerX: 286, powerY: 544,
        dangerY: 444, bucketY: 454
      };

      this._stageClearTimer = null;
      this._gameOverTimer = null;
      this._celebrationTimers = [];
      this._lastFrameTime = 0;

      this._applyTheme(this.themeId);
      this._syncDifficultyUI();
      this._applyTranslations();
      this._bindUI();
      this._bindPointerEvents();
      this._syncSoundIcon();
      this._handleResize();

      this._setupRound(1);
      this._updateHUD();
      this._updateStartModal();
      this._syncPlayerGreeting();

      // Ask for player's name on very first launch
      if (!this.nameAsked && !this.playerName && this.overlayName) {
        this.overlayStart.classList.add("hidden");
        this.overlayName.classList.remove("hidden");
      }

      this._lastFrameTime = performance.now();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _loadInt(key, fallback) {
      try {
        const raw = global.localStorage.getItem(key);
        const parsed = parseInt(raw, 10);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
      } catch (_e) {
        return fallback;
      }
    }

    _saveInt(key, val) {
      try {
        global.localStorage.setItem(key, String(Math.floor(val)));
      } catch (_e) {}
    }

    _loadString(key, fallback) {
      try {
        return global.localStorage.getItem(key) || fallback;
      } catch (_e) {
        return fallback;
      }
    }

    _saveString(key, val) {
      try {
        global.localStorage.setItem(key, val);
      } catch (_e) {}
    }

    /* ========================================================================
       UI, Mode Switcher & Unlockable Themes
       ======================================================================== */

    _isThemeUnlocked(_id) {
      return true;
    }

    _themeUnlockHint(id) {
      if (id === "sunset") return "Round 2 or 1,000 pts";
      if (id === "midnight") return "Round 3 or 2,500 pts";
      return "Unlocked";
    }

    _applyTheme(id) {
      if (!this.themes[id]) return;
      this.themeId = id;
      document.body.setAttribute("data-theme", id);
      this._saveString(STORAGE_KEYS.theme, id);
    }

    _renderThemePicker() {
      this.elThemeGrid.innerHTML = "";
      const ids = ["ocean", "lavender", "sunset", "midnight"];
      ids.forEach((id) => {
        const t = this.themes[id];
        const unlocked = this._isThemeUnlocked(id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "theme-card" + (this.themeId === id ? " is-selected" : "") + (!unlocked ? " is-locked" : "");
        btn.innerHTML = `
          <span class="theme-swatch" style="background:${t.swatch}"></span>
          <span class="theme-name">${t.name}</span>
          <span class="theme-lock">${unlocked ? (this.themeId === id ? "Active" : "Select") : "🔒 " + this._themeUnlockHint(id)}</span>
        `;
        btn.addEventListener("click", () => {
          if (!unlocked) return;
          this.sound.unlock();
          this.sound.swap();
          this._applyTheme(id);
          this._renderThemePicker();
        });
        this.elThemeGrid.appendChild(btn);
      });
    }

    _bindUI() {
      this.btnSound.addEventListener("click", () => {
        this.sound.toggleMute();
        this._syncSoundIcon();
      });

      this.btnSaveName.addEventListener("click", () => {
        this._finishNamePrompt(true);
      });

      this.btnSkipName.addEventListener("click", () => {
        this._finishNamePrompt(false);
      });

      this.inputPlayerName.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this._finishNamePrompt(true);
        }
      });

      this.btnPlayerGreeting.addEventListener("click", () => {
        this.inputPlayerName.value = this.playerName;
        this.overlayStart.classList.add("hidden");
        this.overlayName.classList.remove("hidden");
        setTimeout(() => this.inputPlayerName.focus(), 60);
      });

      this.btnLang.addEventListener("click", () => {
        this.sound.unlock();
        this._renderLangPicker();
        this.overlayLang.classList.remove("hidden");
      });

      document.getElementById("btn-close-lang").addEventListener("click", () => {
        this.overlayLang.classList.add("hidden");
      });

      this.btnTheme.addEventListener("click", () => {
        this.sound.unlock();
        this._renderThemePicker();
        this.overlayThemes.classList.remove("hidden");
      });

      document.getElementById("btn-close-themes").addEventListener("click", () => {
        this.overlayThemes.classList.add("hidden");
      });

      this.btnRestart.addEventListener("click", () => {
        this.sound.unlock();
        this.startNewGame();
      });

      this.modeBtnStage.addEventListener("click", () => {
        this.gameMode = "stage";
        this.modeBtnStage.classList.add("is-active");
        this.modeBtnEndless.classList.remove("is-active");
        this.modeBtnStage.setAttribute("aria-selected", "true");
        this.modeBtnEndless.setAttribute("aria-selected", "false");
        this._updateStartModal();
      });

      this.modeBtnEndless.addEventListener("click", () => {
        this.gameMode = "endless";
        this.modeBtnEndless.classList.add("is-active");
        this.modeBtnStage.classList.remove("is-active");
        this.modeBtnEndless.setAttribute("aria-selected", "true");
        this.modeBtnStage.setAttribute("aria-selected", "false");
        this._updateStartModal();
      });

      this.diffBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-diff");
          if (!DIFFICULTIES[id]) return;
          const changed = this.difficultyId !== id;
          this.difficultyId = id;
          this._saveString(STORAGE_KEYS.difficulty, id);
          this._syncDifficultyUI();
          this.sound.unlock();
          if (changed) this.sound.swap();
          if (this.mode === "start") {
            this._setupRound(1);
          } else if (changed) {
            this.startNewGame();
          }
        });
      });

      document.getElementById("btn-play").addEventListener("click", () => {
        this.sound.unlock();
        this.startNewGame();
      });

      document.getElementById("btn-next-stage").addEventListener("click", () => {
        this.sound.unlock();
        this._startNextRound();
      });

      this.btnDoubleBonus.addEventListener("click", () => {
        if (this.doubleBonusClaimed || this.isWatchingRewardAd) return;
        this.sound.unlock();
        this._watchRewardedAd("double_bonus", this.btnDoubleBonus, () => {
          this.doubleBonusClaimed = true;
          this._addScore(this.lastStageBonus);
          this.elClearBonus.textContent = `+${(this.lastStageBonus * 2).toLocaleString()} (2x Bonus Claimed!)`;
          this.elClearScore.textContent = this.score.toLocaleString();
          this.btnDoubleBonus.textContent = "✓ 2x BONUS CLAIMED!";
          this.btnDoubleBonus.disabled = true;
          this.sound.stageClear();
        });
      });

      this.btnReviveAd.addEventListener("click", () => {
        if (this.reviveUsedThisRun || this.isWatchingRewardAd) return;
        this.sound.unlock();
        this._watchRewardedAd("revive", this.btnReviveAd, () => {
          this._applyReviveContinue();
        });
      });

      this.btnRewardWatch.addEventListener("click", () => {
        if (!this.pendingRewardOffer || this.isWatchingRewardAd) return;
        this.sound.unlock();
        const offer = this.pendingRewardOffer;
        this._watchRewardedAd(offer, this.btnRewardWatch, () => {
          this.overlayReward.classList.add("hidden");
          this.pendingRewardOffer = null;
          if (offer === "swaps") {
            this.swapsLeft += 5;
            this.sound.powerUpArm();
            this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.45, "+5 SWAPS!", "#10b981", 26, true);
          } else if (offer === "powerup") {
            this.powerCharge = this.powerChargeMax;
            this.activeSpecial = this.readyPowerType;
            this.swapAnim = 1.0;
            this.sound.powerUpArm();
            this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.45, this.readyPowerType.toUpperCase() + " READY!", "#f59e0b", 26, true);
          }
        });
      });

      this.btnRewardCancel.addEventListener("click", () => {
        if (this.isWatchingRewardAd) return;
        this.overlayReward.classList.add("hidden");
        this.pendingRewardOffer = null;
      });

      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.sound.unlock();
        this.startNewGame();
      });

      document.getElementById("btn-back-menu").addEventListener("click", () => {
        this._clearPendingTimers();
        this.mode = "start";
        this._hideAllOverlays();
        this._updateStartModal();
        this.overlayStart.classList.remove("hidden");
      });

      global.addEventListener("resize", () => this._handleResize());
      global.addEventListener("orientationchange", () => {
        setTimeout(() => this._handleResize(), 120);
      });
    }

    _finishNamePrompt(save) {
      if (save && this.inputPlayerName) {
        const cleaned = this.inputPlayerName.value.trim().slice(0, 18);
        this.playerName = cleaned;
        this._saveString(STORAGE_KEYS.playerName, cleaned);
      }
      this.nameAsked = true;
      this._saveString(STORAGE_KEYS.nameAsked, "1");
      this.overlayName.classList.add("hidden");
      if (this.mode === "start") {
        this.overlayStart.classList.remove("hidden");
      }
      this._syncPlayerGreeting();
    }

    _syncPlayerGreeting() {
      if (!this.btnPlayerGreeting) return;
      if (this.playerName) {
        this.btnPlayerGreeting.textContent = this._t("hiPlayer", { name: this.playerName });
        this.btnPlayerGreeting.classList.remove("hidden");
      } else {
        this.btnPlayerGreeting.classList.add("hidden");
      }
    }

    _t(key, params) {
      return global.BubbleI18n ? global.BubbleI18n.t(key, params) : key;
    }

    _renderLangPicker() {
      if (!this.elLangGrid || !global.BubbleI18n) return;
      const cur = global.BubbleI18n.getLang();
      this.elLangGrid.innerHTML = "";
      global.BubbleI18n.languages.forEach((lang) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lang-card" + (lang.code === cur ? " is-selected" : "");
        btn.innerHTML = `<span>${lang.flag}</span><span>${lang.label}</span>`;
        btn.addEventListener("click", () => {
          this.sound.unlock();
          this.sound.swap();
          global.BubbleI18n.setLang(lang.code);
          this._applyTranslations();
          this._renderLangPicker();
        });
        this.elLangGrid.appendChild(btn);
      });
    }

    _applyTranslations() {
      const t = (k, p) => this._t(k, p);
      const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setText("lbl-score", t("score"));
      setText("lbl-best", t("best"));
      setText("hud-round-label", this.gameMode === "endless" ? t("wave") : t("round"));
      setText("mode-btn-stage", t("stageMode"));
      setText("mode-btn-endless", t("endlessMode"));
      setText("btn-play", t("playNow"));
      setText("themes-title", t("themesTitle"));
      setText("themes-sub", t("themesSub"));
      setText("btn-close-themes", t("done"));
      setText("lang-title", t("langTitle"));
      setText("lang-sub", t("langSub"));
      setText("btn-close-lang", t("done"));
      setText("name-title", t("nameTitle"));
      setText("name-sub", t("nameSub"));
      setText("btn-save-name", t("nameContinue"));
      setText("btn-skip-name", t("nameSkip"));
      if (this.inputPlayerName) this.inputPlayerName.placeholder = t("namePlaceholder");
      this._syncPlayerGreeting();
      setText("btn-next-stage", t("nextRound"));
      setText("btn-play-again", t("playAgain"));
      setText("btn-back-menu", t("changeMode"));
      setText("btn-reward-cancel", t("noThanks"));
      setText("reward-badge", t("freeBoost"));
      setText("gameover-new-best", t("newBest"));

      const startSub = document.querySelector("#overlay-start .modal-subtitle");
      if (startSub) startSub.textContent = t("startSub");
      const hint = document.querySelector("#overlay-start .hint-text");
      if (hint) hint.textContent = t("hintText");
      const clearBadge = document.querySelector("#overlay-stage-clear .badge-pill");
      if (clearBadge) clearBadge.textContent = t("stageClearBadge");
      const overTitle = document.querySelector("#overlay-game-over .modal-title");
      if (overTitle) overTitle.textContent = t("gameOver");

      // Update difficulty button labels & description
      this.diffBtns.forEach((btn) => {
        const id = btn.getAttribute("data-diff");
        if (id) btn.textContent = t(id);
      });
      this._syncDifficultyUI();
      this._updateStartModal();
      this._updateHUD();
    }

    _getDifficulty() {
      return DIFFICULTIES[this.difficultyId] || DIFFICULTIES.medium;
    }

    _syncDifficultyUI() {
      const cfg = this._getDifficulty();
      this.diffBtns.forEach((btn) => {
        const active = btn.getAttribute("data-diff") === cfg.id;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-checked", active ? "true" : "false");
      });
      if (this.elDiffDesc) {
        const descKey = cfg.id === "easy" ? "diffEasyDesc" : cfg.id === "hard" ? "diffHardDesc" : "diffMediumDesc";
        this.elDiffDesc.textContent = this._t(descKey);
      }
    }

    _syncSoundIcon() {
      const muted = this.sound.isMuted();
      this.iconSoundOn.classList.toggle("hidden", muted);
      this.iconSoundOff.classList.toggle("hidden", !muted);
      this.btnSound.classList.toggle("is-muted", muted);
      this.btnSound.setAttribute("aria-pressed", muted ? "true" : "false");
    }

    _handleResize() {
      const rect = this.boardFrame.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = Math.max(380, Math.floor(rect.height));

      const horizontalPad = 4;
      const maxPlayWidth = Math.min(width - horizontalPad * 2, height * 0.82);
      const playWidth = Math.max(240, maxPlayWidth);
      const playLeft = (width - playWidth) / 2;
      const playRight = playLeft + playWidth;
      const playTop = 26;

      const diameter = playWidth / COLS;
      const radius = diameter / 2;
      const rowH = radius * SQRT3;

      const launcherAreaH = Math.max(82, radius * 4.8);
      const launcherX = playLeft + playWidth / 2;
      const launcherY = height - launcherAreaH * 0.56;
      const sideOffset = Math.max(radius * 3.1, playWidth * 0.31);
      const nextX = launcherX - sideOffset;
      const nextY = launcherY + 2;
      const powerX = launcherX + sideOffset;
      const powerY = launcherY + 2;

      const bucketH = 22;
      const bucketY = launcherY - radius * 2.25 - bucketH * 0.5;
      const dangerY = bucketY - 10;

      this.metrics = {
        width, height,
        playLeft, playRight, playTop, playWidth,
        radius, diameter, rowH,
        launcherX, launcherY,
        nextX, nextY,
        powerX, powerY,
        dangerY, bucketY, bucketH
      };

      // Rebuild 5 multiplier buckets across playWidth
      const bw = playWidth / BUCKET_MULTS.length;
      this.buckets = BUCKET_MULTS.map((mult, idx) => ({
        x: playLeft + idx * bw,
        y: bucketY,
        w: bw,
        h: bucketH,
        mult,
        flash: 0
      }));

      this.visualCeilingY = this.ceilingSteps * rowH;
      this.renderer.resize(width, height, radius);

      if (this.isAiming && !this.aimCancelled) {
        this.trajectory = this._traceShot(launcherX, launcherY, this.aimAngle, this.activeSpecial === "fireball");
      }
    }

    /* ========================================================================
       Staggered Hex Grid Helpers
       ======================================================================== */

    isIndentedRow(r) {
      return ((r + this.parityOffset) & 1) === 1;
    }

    colsInRow(r) {
      return this.isIndentedRow(r) ? COLS - 1 : COLS;
    }

    cellToXY(r, c) {
      const { playLeft, playTop, radius, diameter, rowH } = this.metrics;
      const x = playLeft + (this.isIndentedRow(r) ? diameter : radius) + c * diameter;
      const y = playTop + this.visualCeilingY + radius + r * rowH;
      return { x, y };
    }

    cellToPhysicsXY(r, c) {
      const { playLeft, playTop, radius, diameter, rowH } = this.metrics;
      const targetCeilingY = this.ceilingSteps * rowH;
      const x = playLeft + (this.isIndentedRow(r) ? diameter : radius) + c * diameter;
      const y = playTop + targetCeilingY + radius + r * rowH;
      return { x, y };
    }

    getNeighbors(r, c) {
      const indented = this.isIndentedRow(r);
      const deltas = indented
        ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]]
        : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];

      const out = [];
      for (let i = 0; i < deltas.length; i++) {
        const nr = r + deltas[i][0];
        const nc = c + deltas[i][1];
        if (nr >= 0 && nr < MAX_ROWS && nc >= 0 && nc < this.colsInRow(nr)) {
          out.push({ r: nr, c: nc });
        }
      }
      return out;
    }

    _getCell(r, c) {
      if (r < 0 || r >= this.grid.length) return null;
      const row = this.grid[r];
      if (!row || c < 0 || c >= row.length) return null;
      return row[c] || null;
    }

    _setCell(r, c, cell) {
      while (this.grid.length <= r) {
        this.grid.push(new Array(this.colsInRow(this.grid.length)).fill(null));
      }
      this.grid[r][c] = cell;
    }

    _countBoardBubbles() {
      let count = 0;
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          if (row[c]) count++;
        }
      }
      return count;
    }

    _getActiveColorsOnBoard() {
      const present = new Set();
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (cell && cell.obstacle !== "stone") {
            present.add(cell.color);
          }
        }
      }
      return Array.from(present);
    }

    _pickNextColor(fallbackMaxColors) {
      const onBoard = this._getActiveColorsOnBoard();
      if (onBoard.length > 0) {
        return onBoard[Math.floor(Math.random() * onBoard.length)];
      }
      const cap = Math.min(this.palette.length, Math.max(4, fallbackMaxColors || 4));
      return Math.floor(Math.random() * cap);
    }

    /* ========================================================================
       Round Progression, Obstacles & Endless Mode
       ======================================================================== */

    _clearPendingTimers() {
      if (this._stageClearTimer) {
        clearTimeout(this._stageClearTimer);
        this._stageClearTimer = null;
      }
      if (this._gameOverTimer) {
        clearTimeout(this._gameOverTimer);
        this._gameOverTimer = null;
      }
      if (this._celebrationTimers && this._celebrationTimers.length > 0) {
        this._celebrationTimers.forEach((id) => clearTimeout(id));
        this._celebrationTimers = [];
      }
    }

    startNewGame() {
      this._clearPendingTimers();
      this.score = 0;
      this.round = 1;
      this.beatBestThisRun = false;
      this.reviveUsedThisRun = false;
      this.mode = "playing";
      this._hideAllOverlays();
      this._setupRound(1);
      this._updateHUD();
    }

    _startNextRound() {
      this._clearPendingTimers();
      this.round += 1;
      if (this.round > this.bestRound) {
        this.bestRound = this.round;
        this._saveInt(STORAGE_KEYS.bestRound, this.bestRound);
      }
      this.mode = "playing";
      this._hideAllOverlays();
      this._setupRound(this.round);
      this._updateHUD();
    }

    _setupRound(roundNum) {
      this.grid = [];
      this.parityOffset = 0;
      this.ceilingSteps = 0;
      this.visualCeilingY = 0;
      this.comboCount = 0;
      this.comboStreak = 0;
      this.feverShots = 0;
      this.nearDanger = false;
      this.activeSpecial = null;
      this.swapsLeft = 5;
      this.doubleBonusClaimed = false;
      this.powerCharge = roundNum === 1 ? 1 : 0; // slight head-start on Round 1
      this.readyPowerType = POWER_CYCLE[this.powerCycleIdx % POWER_CYCLE.length];

      this.shot = null;
      this.isAiming = false;
      this.aimCancelled = false;
      this.trajectory = null;
      this.particles = [];
      this.popRings = [];
      this.lightningBeams = [];
      this.shotTrail = [];
      this.fallingBubbles = [];
      this.floatTexts = [];

      const diff = this._getDifficulty();
      const isEndless = this.gameMode === "endless";
      this.powerChargeMax = diff.powerChargeMax;

      const stageColors = Math.min(diff.maxColors, diff.startColors + Math.floor((roundNum - 1) / 2));
      const colorCount = isEndless ? Math.min(diff.maxColors, Math.max(diff.startColors, 5)) : stageColors;
      const baseRows = isEndless ? 6 : Math.min(8, 5 + Math.floor((roundNum - 1) / 2));
      const initialRows = Math.max(4, Math.min(8, baseRows + diff.rowOffset));

      const stageShots = Math.max(diff.shotsMin, diff.shotsBase - Math.floor((roundNum - 1) / 3));
      this.shotsPerDrop = isEndless ? Math.max(diff.shotsMin, diff.shotsBase) : stageShots;
      this.shotsUntilDrop = this.shotsPerDrop;
      // Round countdown timer (75s Easy / 50s Medium / 30s Hard) + synced ceiling drop interval
      this.roundTimeMax = diff.roundTimeSec;
      this.roundTimeLeft = this.roundTimeMax;
      this.dropIntervalSec = Math.max(5.0, diff.dropIntervalSec - (roundNum - 1) * 0.45);
      this.dropTimer = this.dropIntervalSec;

      const patternIndex = isEndless ? 0 : (roundNum - 1) % 6;
      const colorPool = [];
      for (let i = 0; i < colorCount; i++) colorPool.push(i);

      for (let r = 0; r < initialRows; r++) {
        const cols = this.colsInRow(r);
        const rowArr = new Array(cols).fill(null);

        for (let c = 0; c < cols; c++) {
          if (!this._patternHasBubble(patternIndex, r, c, cols, initialRows)) continue;

          let color;
          if (patternIndex === 0) {
            color = colorPool[(Math.floor(c / 2) + Math.floor(r / 2)) % colorCount];
          } else if (patternIndex === 1) {
            color = colorPool[(Math.abs(c - Math.floor(cols / 2)) + r) % colorCount];
          } else if (patternIndex === 2) {
            color = colorPool[(r + Math.floor(c / 3)) % colorCount];
          } else if (patternIndex === 3) {
            const sym = Math.min(c, cols - 1 - c);
            color = colorPool[(sym + Math.floor(r / 2)) % colorCount];
          } else if (patternIndex === 4) {
            const base = (Math.floor(c / 2) * 2 + r) % colorCount;
            color = Math.random() < 0.72 ? colorPool[base] : colorPool[Math.floor(Math.random() * colorCount)];
          } else {
            const wave = Math.floor(Math.sin((c + r) * 0.75) * 1.5 + 2) + r;
            color = colorPool[((wave % colorCount) + colorCount) % colorCount];
          }

          if (patternIndex < 4 && Math.random() < 0.2) {
            color = colorPool[Math.floor(Math.random() * colorCount)];
          }

          // Tactical obstacles scaled by difficulty & round
          let obstacle = null;
          let bonus = 1;
          const obstacleStartRound = diff.id === "hard" ? 2 : diff.id === "easy" ? 4 : 3;
          if (r >= 1 && r < initialRows - 1 && (roundNum >= obstacleStartRound || isEndless)) {
            if (diff.iceRate > 0 && Math.random() < diff.iceRate) {
              obstacle = "ice";
            } else if (diff.stoneRate > 0 && r >= 2 && Math.random() < diff.stoneRate) {
              obstacle = "stone";
            }
          }
          if (!obstacle && (roundNum >= 2 || isEndless) && Math.random() < 0.065) {
            bonus = 2;
          }

          rowArr[c] = { color, obstacle, bonus, popAnim: 0, ox: 0, oy: 0 };
        }
        this.grid.push(rowArr);
      }

      // Solid top row anchors
      for (let c = 0; c < this.colsInRow(0); c++) {
        if (!this.grid[0][c]) {
          this.grid[0][c] = { color: colorPool[c % colorCount], obstacle: null, bonus: 1, popAnim: 0, ox: 0, oy: 0 };
        }
      }

      this._removeUnanchoredSilent();
      this.activeColor = this._pickNextColor(colorCount);
      this.nextColor = this._pickNextColor(colorCount);
      if (this.activeColor === this.nextColor) {
        const avail = this._getActiveColorsOnBoard();
        if (avail.length > 1) {
          this.nextColor = avail[(avail.indexOf(this.activeColor) + 1) % avail.length];
        }
      }
    }

    _insertEndlessTopRow() {
      const diff = this._getDifficulty();
      this.parityOffset ^= 1;
      const cols = this.colsInRow(0);
      const colorCount = Math.min(diff.maxColors, this.round >= 6 ? 6 : Math.max(diff.startColors, 5));
      const newRow = new Array(cols).fill(null);

      // Smoothly glide all existing bubbles down by 1 row
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          if (row[c]) {
            row[c].oy = (row[c].oy || 0) - this.metrics.rowH;
          }
        }
      }

      // Never spawn stone on row 0 (prevents ceiling stone soft-lock)
      for (let c = 0; c < cols; c++) {
        const color = Math.floor(Math.random() * colorCount);
        let obstacle = null;
        let bonus = 1;
        if (this.round >= 2 && diff.iceRate > 0 && Math.random() < diff.iceRate * 0.85) obstacle = "ice";
        else if (Math.random() < 0.06) bonus = 2;
        newRow[c] = { color, obstacle, bonus, popAnim: 1.0, ox: 0, oy: -this.metrics.rowH };
      }

      this.grid.unshift(newRow);
      if (this.grid.length > MAX_ROWS) {
        this.grid.length = MAX_ROWS;
      }
      this.round += 1;
      if (this.round > this.endlessWavesBest) {
        this.endlessWavesBest = this.round;
        this._saveInt(STORAGE_KEYS.endlessWaves, this.endlessWavesBest);
      }
      this._updateHUD();
    }

    _patternHasBubble(patternIndex, r, c, cols, totalRows) {
      if (r === 0) return true;
      const mid = (cols - 1) / 2;
      const distMid = Math.abs(c - mid);

      switch (patternIndex) {
        case 0:
          if (r === totalRows - 1 && (c === 0 || c === cols - 1)) return false;
          return true;
        case 1:
          return distMid <= (cols / 2) - Math.max(0, r - 2) * 0.65;
        case 2:
          if (r >= totalRows - 2 && distMid < 1.8) return false;
          return true;
        case 3:
          if (r >= 2 && distMid < 1.1) return false;
          if (r === totalRows - 1 && (c === 0 || c === cols - 1)) return false;
          return true;
        case 4:
          if (r >= 2 && r <= totalRows - 2 && (c === 2 || c === cols - 3) && r % 2 === 1) return false;
          return true;
        case 5:
          if (r === totalRows - 1 && c % 2 === 1) return false;
          return true;
        default:
          return true;
      }
    }

    _removeUnanchoredSilent() {
      const anchored = this._findAnchoredSet();
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          if (row[c] && !anchored.has(r + "," + c)) {
            row[c] = null;
          }
        }
      }
    }

    /* ========================================================================
       Pointer Input (Tap Shooter/NEXT to Change Color, Power-Up Arm, Drag Aim)
       ======================================================================== */

    _bindPointerEvents() {
      this.canvas.addEventListener("pointerdown", (e) => this._onPointerDown(e));
      this.canvas.addEventListener("pointermove", (e) => this._onPointerMove(e));
      this.canvas.addEventListener("pointerup", (e) => this._onPointerUp(e));
      this.canvas.addEventListener("pointercancel", (e) => this._onPointerCancel(e));
    }

    _getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    _onPointerDown(e) {
      if (this.mode !== "playing") return;
      this.sound.unlock();
      if (this.activePointerId !== null) return;

      const pt = this._getCanvasPoint(e);
      const { nextX, nextY, powerX, powerY, launcherX, launcherY, radius } = this.metrics;

      // 1. Tap NEXT preview to swap / change shooter bubble color
      if (!this.shot && Math.hypot(pt.x - nextX, pt.y - nextY) <= radius * 1.65) {
        this._changeShooterColor();
        return;
      }

      // 2. Tap Power-Up orb to arm / disarm ready Power-Up
      if (!this.shot && Math.hypot(pt.x - powerX, pt.y - powerY) <= radius * 1.65) {
        this._togglePowerUpArm();
        return;
      }

      if (this.shot) return;

      this.activePointerId = e.pointerId;
      this.pointerDownX = pt.x;
      this.pointerDownY = pt.y;
      this.pointerDownTime = performance.now();
      this.pointerDownOnLauncher = Math.hypot(pt.x - launcherX, pt.y - launcherY) <= radius * 1.6;

      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (_err) {}

      this.isAiming = true;
      this._updateAimFromPoint(pt.x, pt.y, false);
    }

    _onPointerMove(e) {
      if (!this.isAiming || e.pointerId !== this.activePointerId) return;
      const pt = this._getCanvasPoint(e);
      this._updateAimFromPoint(pt.x, pt.y, true);
    }

    _onPointerUp(e) {
      if (!this.isAiming || e.pointerId !== this.activePointerId) return;
      const pt = this._getCanvasPoint(e);
      const dragDist = Math.hypot(pt.x - this.pointerDownX, pt.y - this.pointerDownY);
      const elapsed = performance.now() - this.pointerDownTime;

      // Quick tap directly on the shooter bubble changes its color instead of firing!
      if (this.pointerDownOnLauncher && dragDist < 11 && elapsed < 280) {
        this.isAiming = false;
        this.aimCancelled = false;
        this.activePointerId = null;
        this.trajectory = null;
        try { this.canvas.releasePointerCapture(e.pointerId); } catch (_err) {}
        this._changeShooterColor();
        return;
      }

      this._updateAimFromPoint(pt.x, pt.y, false);
      const shouldFire = !this.aimCancelled && !this.shot && this.trajectory &&
        (this.trajectory.targetCell || this.activeSpecial === "fireball");

      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      try { this.canvas.releasePointerCapture(e.pointerId); } catch (_err) {}

      if (shouldFire) {
        this._fireShot(this.trajectory);
      }
      this.trajectory = null;
    }

    _onPointerCancel(e) {
      if (e.pointerId !== this.activePointerId) return;
      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      this.trajectory = null;
    }

    /**
     * Changes the shooter bubble color (5 free swaps per round; Watch Ad refills +5 swaps).
     */
    _changeShooterColor() {
      if (this.activeSpecial && this.activeSpecial !== "fireball") {
        this.activeSpecial = null;
      }
      if (this.swapsLeft <= 0) {
        this._openRewardOffer("swaps");
        return;
      }
      this.swapsLeft -= 1;
      if (this.activeColor !== this.nextColor) {
        const tmp = this.activeColor;
        this.activeColor = this.nextColor;
        this.nextColor = tmp;
      } else {
        const avail = this._getActiveColorsOnBoard();
        if (avail.length > 1) {
          const idx = avail.indexOf(this.activeColor);
          this.activeColor = avail[(idx + 1) % avail.length];
        }
      }
      this.swapAnim = 1.0;
      this.sound.swap();
    }

    _togglePowerUpArm() {
      if (this.activeSpecial === "fireball") return;
      if (this.activeSpecial) {
        this.activeSpecial = null;
        this.sound.swap();
        return;
      }
      if (this.powerCharge < this.powerChargeMax) {
        this._openRewardOffer("powerup");
        return;
      }
      this.activeSpecial = this.readyPowerType;
      this.swapAnim = 1.0;
      this.sound.powerUpArm();
      this._spawnFloatText(
        this.metrics.launcherX,
        this.metrics.launcherY - this.metrics.radius * 2.3,
        this.readyPowerType.toUpperCase() + " READY!",
        "#f59e0b",
        18,
        false
      );
    }

    _openRewardOffer(type) {
      if (this.mode !== "playing" || this.isWatchingRewardAd) return;
      this.pendingRewardOffer = type;
      if (type === "swaps") {
        this.elRewardTitle.textContent = "Out of Color Swaps!";
        this.elRewardDesc.textContent = "Watch a short video ad to get +5 free color swaps right now.";
        this.btnRewardWatch.textContent = "▶ WATCH AD — +5 SWAPS";
      } else {
        const pName = this.readyPowerType.charAt(0).toUpperCase() + this.readyPowerType.slice(1);
        this.elRewardTitle.textContent = `Instant ${pName} Orb!`;
        this.elRewardDesc.textContent = `Watch a short video ad to charge & arm ${pName} immediately.`;
        this.btnRewardWatch.textContent = `▶ WATCH AD — GET ${pName.toUpperCase()}`;
      }
      this.btnRewardWatch.disabled = false;
      this.overlayReward.classList.remove("hidden");
    }

    _watchRewardedAd(rewardType, buttonEl, onGranted) {
      this.isWatchingRewardAd = true;
      const origText = buttonEl ? buttonEl.textContent : "";
      if (buttonEl) {
        buttonEl.disabled = true;
        buttonEl.textContent = "LOADING AD...";
      }
      global.BubbleBridge.requestRewardedAd(rewardType, (granted) => {
        this.isWatchingRewardAd = false;
        if (buttonEl) {
          buttonEl.disabled = false;
          buttonEl.textContent = origText;
        }
        if (granted && typeof onGranted === "function") {
          onGranted();
        }
      });
    }

    _applyReviveContinue() {
      this.reviveUsedThisRun = true;
      this._clearPendingTimers();
      this._hideAllOverlays();
      this.mode = "playing";

      // Clear bottom 3 occupied rows with celebratory bursts
      let clearedRows = 0;
      for (let r = this.grid.length - 1; r >= 0 && clearedRows < 3; r--) {
        const row = this.grid[r];
        if (!row) continue;
        let hadAny = false;
        for (let c = 0; c < row.length; c++) {
          if (row[c]) {
            const pos = this.cellToXY(r, c);
            this._spawnPopBurst(pos.x, pos.y, row[c].color);
            row[c] = null;
            hadAny = true;
          }
        }
        if (hadAny) clearedRows++;
      }

      this.ceilingSteps = Math.max(0, this.ceilingSteps - 2);
      this.roundTimeLeft = Math.max(20, Math.min(this.roundTimeMax, this.roundTimeLeft + 20));
      this.dropTimer = this.dropIntervalSec;
      this.shotsUntilDrop = this.shotsPerDrop;
      this.nearDanger = false;

      this._detachFloatingBubbles();
      this._advanceShooterQueue(false);
      this.sound.feverStart();
      this._triggerShake(0.22, 5.5);
      this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, "CONTINUED +20s!", "#10b981", 26, true);
    }

    /**
     * Public hook for Android Rewarded Ads to grant a power-up directly.
     */
    grantPowerUp(type) {
      if (this.mode !== "playing") return;
      this.readyPowerType = POWER_CYCLE.includes(type) ? type : "bomb";
      this.powerCharge = this.powerChargeMax;
      this.activeSpecial = this.readyPowerType;
      this.swapAnim = 1.0;
      this.sound.powerUpArm();
    }

    _updateAimFromPoint(px, py, allowTick) {
      const { launcherX, launcherY, radius } = this.metrics;
      if (py > launcherY + radius * 0.65) {
        this.aimCancelled = true;
        this.trajectory = null;
        return;
      }

      this.aimCancelled = false;
      let dx = px - launcherX;
      let dy = py - launcherY;
      if (dy > -radius * 0.25) dy = -radius * 0.25;

      let angle = Math.atan2(dy, dx);
      if (angle > 0) angle = dx >= 0 ? MAX_AIM_ANGLE : MIN_AIM_ANGLE;
      angle = Math.max(MIN_AIM_ANGLE, Math.min(MAX_AIM_ANGLE, angle));
      this.aimAngle = angle;

      if (allowTick && Math.abs(angle - this.lastTickAngle) >= 0.085) {
        this.lastTickAngle = angle;
        this.sound.aimTick(false);
      }

      this.trajectory = this._traceShot(launcherX, launcherY, angle, this.activeSpecial === "fireball");
    }

    /* ========================================================================
       Wall-Bounce Trajectory & Hex Snap Solver
       ======================================================================== */

    _traceShot(startX, startY, angle, isFireball) {
      const { playLeft, playRight, playTop, radius, diameter, rowH } = this.metrics;
      const minX = playLeft + radius;
      const maxX = playRight - radius;
      const targetCeilingY = this.ceilingSteps * rowH;
      const ceilY = playTop + targetCeilingY + radius;

      const hitDist = diameter * 0.87;
      const hitDistSq = hitDist * hitDist;
      const step = Math.max(2.5, radius * 0.22);

      let x = startX;
      let y = startY;
      let vx = Math.cos(angle);
      let vy = Math.sin(angle);

      const points = [{ x, y, bounce: false }];
      let bounces = 0;
      const maxSteps = 900;

      for (let s = 0; s < maxSteps; s++) {
        const nextX = x + vx * step;
        const nextY = y + vy * step;

        if (nextX <= minX || nextX >= maxX) {
          const wallX = nextX <= minX ? minX : maxX;
          const denom = nextX - x;
          const t = Math.abs(denom) > 1e-6 ? Math.max(0, Math.min(1, (wallX - x) / denom)) : 0;
          const hitY = y + (nextY - y) * t;

          // Prevent steep corner bounce from overshooting above ceiling
          if (hitY <= ceilY) {
            const ct = Math.abs(nextY - y) > 1e-6 ? Math.max(0, Math.min(1, (ceilY - y) / (nextY - y))) : 0;
            x = Math.max(minX, Math.min(maxX, x + (nextX - x) * ct));
            y = ceilY;
            break;
          }

          x = wallX;
          y = hitY;
          if (!isFireball && this._hitsAnyBubble(x, y, hitDistSq)) {
            break;
          }

          vx = -vx;
          bounces++;
          points.push({ x, y, bounce: true });
          if (bounces > 4) break;
          continue;
        }

        if (nextY <= ceilY) {
          const ct = Math.abs(nextY - y) > 1e-6 ? Math.max(0, Math.min(1, (ceilY - y) / (nextY - y))) : 0;
          x = Math.max(minX, Math.min(maxX, x + (nextX - x) * ct));
          y = ceilY;
          break;
        }

        x = nextX;
        y = nextY;

        if (!isFireball && this._hitsAnyBubble(x, y, hitDistSq)) {
          break;
        }
      }

      const targetCell = isFireball ? null : this._findBestSnapCell(x, y);
      if (targetCell) {
        const snapPos = this.cellToPhysicsXY(targetCell.r, targetCell.c);
        points.push({ x: snapPos.x, y: snapPos.y, bounce: false });
      } else {
        points.push({ x, y, bounce: false });
      }
      return { points, targetCell };
    }

    _hitsAnyBubble(x, y, hitDistSq) {
      const { playTop, radius, rowH } = this.metrics;
      const targetCeilingY = this.ceilingSteps * rowH;
      const approxRow = Math.round((y - (playTop + targetCeilingY + radius)) / rowH);
      const rStart = Math.max(0, approxRow - 2);
      const rEnd = Math.min(this.grid.length - 1, approxRow + 2);

      for (let r = rStart; r <= rEnd; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          if (!row[c]) continue;
          const pos = this.cellToPhysicsXY(r, c);
          const dx = x - pos.x;
          const dy = y - pos.y;
          if (dx * dx + dy * dy <= hitDistSq) return true;
        }
      }
      return false;
    }

    _findBestSnapCell(hitX, hitY) {
      const { playTop, radius, rowH } = this.metrics;
      const targetCeilingY = this.ceilingSteps * rowH;
      const approxRow = Math.max(
        0,
        Math.min(MAX_ROWS - 1, Math.round((hitY - (playTop + targetCeilingY + radius)) / rowH))
      );

      const searchRange = (rMin, rMax) => {
        let best = null;
        let bestDistSq = Infinity;
        for (let r = rMin; r <= rMax; r++) {
          const cols = this.colsInRow(r);
          for (let c = 0; c < cols; c++) {
            if (this._getCell(r, c)) continue;
            if (r > 0) {
              const neighbors = this.getNeighbors(r, c);
              let hasAnchor = false;
              for (let i = 0; i < neighbors.length; i++) {
                if (this._getCell(neighbors[i].r, neighbors[i].c)) {
                  hasAnchor = true;
                  break;
                }
              }
              if (!hasAnchor) continue;
            }
            const pos = this.cellToPhysicsXY(r, c);
            const dSq = (hitX - pos.x) ** 2 + (hitY - pos.y) ** 2;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              best = { r, c };
            }
          }
        }
        return best;
      };

      const localBest = searchRange(Math.max(0, approxRow - 2), Math.min(MAX_ROWS - 1, approxRow + 2));
      if (localBest) return localBest;
      return searchRange(0, MAX_ROWS - 1);
    }

    /* ========================================================================
       Shot Execution, Power-Ups, Obstacles, Shockwaves & Bucket Drops
       ======================================================================== */

    _fireShot(traj) {
      const pts = traj.points;
      const speed = Math.max(1000, this.metrics.height * 2.2);
      const special = this.activeSpecial;

      if (special && special !== "fireball") {
        this.powerCharge = 0;
        this.powerCycleIdx = (this.powerCycleIdx + 1) % POWER_CYCLE.length;
        this.readyPowerType = POWER_CYCLE[this.powerCycleIdx];
      }
      this.activeSpecial = null;

      this.shot = {
        color: this.activeColor,
        special,
        points: pts,
        targetCell: traj.targetCell,
        segIndex: 0,
        segProgress: 0,
        x: pts[0].x,
        y: pts[0].y,
        speed,
        fireballHits: 0
      };

      this.sound.shoot();
    }

    _updateShot(dt) {
      const s = this.shot;
      if (!s) return;

      let remaining = s.speed * dt;
      while (remaining > 0 && s.segIndex < s.points.length - 1) {
        const p1 = s.points[s.segIndex];
        const p2 = s.points[s.segIndex + 1];
        const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);

        if (segLen < 0.001) {
          s.segIndex++;
          s.segProgress = 0;
          continue;
        }

        const leftInSeg = segLen - s.segProgress;
        if (remaining >= leftInSeg) {
          remaining -= leftInSeg;
          s.segIndex++;
          s.segProgress = 0;
          s.x = p2.x;
          s.y = p2.y;
          if (p2.bounce) this.sound.wallBounce();
        } else {
          s.segProgress += remaining;
          const t = s.segProgress / segLen;
          s.x = p1.x + (p2.x - p1.x) * t;
          s.y = p1.y + (p2.y - p1.y) * t;
          remaining = 0;
        }

        // Spawn luminous comet trail behind flying bubble
        const trailCol = s.special === "fireball"
          ? "#fb923c"
          : s.special === "lightning"
            ? "#38bdf8"
            : s.special === "bomb"
              ? "#f87171"
              : s.special === "rainbow"
                ? "#c084fc"
                : (this.palette[s.color] ? this.palette[s.color].core : "#ffffff");
        this.shotTrail.push({
          x: s.x,
          y: s.y,
          color: trailCol,
          size: this.metrics.radius * 0.62,
          life: 0.16,
          maxLife: 0.16
        });

        // Fireball pierces and incinerates bubbles along its path
        if (s.special === "fireball") {
          this._fireballPierceAt(s.x, s.y, s);
          if (s.fireballHits >= 8) {
            s.segIndex = s.points.length - 1;
            break;
          }
        }
      }

      if (s.segIndex >= s.points.length - 1) {
        const landedColor = s.color;
        const landedSpecial = s.special;
        const target = s.targetCell;
        const endX = s.x;
        const endY = s.y;
        const fHits = s.fireballHits;
        this.shot = null;
        this._resolveLanding(target, landedColor, landedSpecial, endX, endY, fHits);
      }
    }

    _fireballPierceAt(x, y, shotObj) {
      const hitRadSq = (this.metrics.diameter * 0.92) ** 2;
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (!cell) continue;
          const pos = this.cellToXY(r, c);
          if ((x - pos.x) ** 2 + (y - pos.y) ** 2 <= hitRadSq) {
            row[c] = null;
            shotObj.fireballHits++;
            this._spawnPopBurst(pos.x, pos.y, cell.color);
            this._addScore(35 * (this.feverShots > 0 ? 2 : 1));
          }
        }
      }
    }

    _applyShockwave(originX, originY, strength) {
      const maxDist = this.metrics.diameter * 2.8;
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (!cell) continue;
          const pos = this.cellToXY(r, c);
          const dx = pos.x - originX;
          const dy = pos.y - originY;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < maxDist) {
            const factor = (1 - dist / maxDist) * strength;
            cell.ox = (cell.ox || 0) + (dx / dist) * factor;
            cell.oy = (cell.oy || 0) + (dy / dist) * factor;
          }
        }
      }
    }

    _resolveLanding(targetCell, color, special, endX, endY, fireballHits) {
      const feverMult = this.feverShots > 0 ? 2 : 1;
      if (this.feverShots > 0) {
        this.feverShots--;
      }

      // Special 1: Fireball finish
      if (special === "fireball") {
        this.sound.bomb();
        this._triggerShake(0.24, 6);
        this._applyShockwave(endX, endY, 10);
        this._spawnFloatText(endX, Math.max(60, endY), "FIREBALL!", "#f97316", 26, true);
        this._detachFloatingBubbles();
        this._postShotCheck(fireballHits > 0, false);
        return;
      }

      if (!targetCell) {
        this._advanceShooterQueue(true);
        return;
      }

      const { r, c } = targetCell;
      const centerPos = this.cellToXY(r, c);
      this._applyShockwave(centerPos.x, centerPos.y, 7);

      // Special 2: Bomb Power-Up
      if (special === "bomb") {
        const blastRadSq = (this.metrics.diameter * 2.18) ** 2;
        let destroyed = 0;
        for (let gr = 0; gr < this.grid.length; gr++) {
          const row = this.grid[gr];
          if (!row) continue;
          for (let gc = 0; gc < row.length; gc++) {
            const cell = row[gc];
            if (!cell) continue;
            const pos = this.cellToXY(gr, gc);
            if ((pos.x - centerPos.x) ** 2 + (pos.y - centerPos.y) ** 2 <= blastRadSq) {
              row[gc] = null;
              destroyed++;
              this._spawnPopBurst(pos.x, pos.y, cell.color);
            }
          }
        }
        const gain = Math.max(100, destroyed * 35) * feverMult;
        this._addScore(gain);
        this.sound.bomb();
        this._triggerShake(0.26, 7);
        this._spawnFloatText(centerPos.x, centerPos.y - 8, "+" + gain, "#f97316", 22, false);
        this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, "BOOM!", "#ef4444", 30, true);
        global.BubbleBridge.onCombo();
        this._detachFloatingBubbles();
        this._postShotCheck(true, false);
        return;
      }

      // Special 3: Lightning Row-Clear Power-Up
      if (special === "lightning") {
        const row = this.grid[r];
        let zapped = 0;
        if (row) {
          for (let gc = 0; gc < row.length; gc++) {
            const cell = row[gc];
            if (!cell) continue;
            const pos = this.cellToXY(r, gc);
            row[gc] = null;
            zapped++;
            this._spawnPopBurst(pos.x, pos.y, cell.color);
          }
        }
        this.lightningBeams.push({ y: centerPos.y, life: 0.32, maxLife: 0.32 });
        const gain = Math.max(120, zapped * 40) * feverMult;
        this._addScore(gain);
        this.sound.lightning();
        this._triggerShake(0.22, 5.5);
        this._spawnFloatText(centerPos.x, centerPos.y - 8, "+" + gain, "#0284c7", 22, false);
        this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, "ZAP ROW!", "#06b6d4", 28, true);
        global.BubbleBridge.onCombo();
        this._detachFloatingBubbles();
        this._postShotCheck(true, false);
        return;
      }

      // Special 4: Rainbow Wildcard Power-Up
      if (special === "rainbow") {
        this._setCell(r, c, { color: 0, obstacle: null, bonus: 1, popAnim: 1.0, ox: 0, oy: 0 });
        const neighbors = this.getNeighbors(r, c);
        const toPop = new Map();
        toPop.set(r + "," + c, { r, c });
        let starMult = 1;

        for (let i = 0; i < neighbors.length; i++) {
          const n = neighbors[i];
          const nCell = this._getCell(n.r, n.c);
          if (!nCell || nCell.obstacle === "stone") continue;
          const group = this._findColorCluster(n.r, n.c, nCell.color);
          if (group.length >= 2) {
            group.forEach((g) => toPop.set(g.r + "," + g.c, g));
          }
        }
        if (toPop.size === 1) {
          neighbors.forEach((n) => {
            const nCell = this._getCell(n.r, n.c);
            if (nCell && nCell.obstacle !== "stone") toPop.set(n.r + "," + n.c, n);
          });
        }

        toPop.forEach((item) => {
          const cell = this._getCell(item.r, item.c);
          if (!cell) return;
          if (cell.bonus === 2) starMult = 2;
          const pos = this.cellToXY(item.r, item.c);
          this.grid[item.r][item.c] = null;
          this._spawnPopBurst(pos.x, pos.y, cell.color);
        });

        const gain = toPop.size * 30 * starMult * feverMult;
        this._addScore(gain);
        this.sound.pop(toPop.size, 3);
        this.sound.combo(2);
        this._spawnFloatText(centerPos.x, centerPos.y - 6, "+" + gain, "#9333ea", 22, false);
        this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, "RAINBOW!", "#a855f7", 28, true);
        global.BubbleBridge.onCombo();
        this._detachFloatingBubbles();
        this._postShotCheck(true, false);
        return;
      }

      // Standard Colored Bubble Landing
      this._setCell(r, c, { color, obstacle: null, bonus: 1, popAnim: 1.0, ox: 0, oy: 0 });
      const cluster = this._findColorCluster(r, c, color);

      if (cluster.length >= 3) {
        this.comboCount += 1;
        this.comboStreak += 1;
        this.powerCharge = Math.min(this.powerChargeMax, this.powerCharge + 1);

        let starMult = 1;
        let crackedIce = 0;

        // Pop matching cluster (Ice bubbles in cluster crack instead of instant pop!)
        for (let i = 0; i < cluster.length; i++) {
          const item = cluster[i];
          const cell = this._getCell(item.r, item.c);
          if (!cell) continue;
          const pos = this.cellToXY(item.r, item.c);

          if (cell.obstacle === "ice") {
            cell.obstacle = null;
            cell.popAnim = 1.0;
            crackedIce++;
            this._spawnIceShards(pos.x, pos.y);
          } else {
            if (cell.bonus === 2) starMult = 2;
            this.grid[item.r][item.c] = null;
            this._spawnPopBurst(pos.x, pos.y, cell.color);
          }
        }

        // Also crack any Ice bubbles directly adjacent to the popped cluster
        for (let i = 0; i < cluster.length; i++) {
          const neighbors = this.getNeighbors(cluster[i].r, cluster[i].c);
          for (let j = 0; j < neighbors.length; j++) {
            const n = neighbors[j];
            const nCell = this._getCell(n.r, n.c);
            if (nCell && nCell.obstacle === "ice") {
              nCell.obstacle = null;
              nCell.popAnim = 1.0;
              crackedIce++;
              const pos = this.cellToXY(n.r, n.c);
              this._spawnIceShards(pos.x, pos.y);
            }
          }
        }
        if (crackedIce > 0) this.sound.iceCrack();

        const dropped = this._detachFloatingBubbles();
        if (dropped.length >= 4) {
          this.powerCharge = Math.min(this.powerChargeMax, this.powerCharge + 1);
        }

        const comboMult = 1 + (this.comboCount - 1) * 0.25;
        const popPoints = Math.round(cluster.length * 20 * comboMult * starMult * feverMult);
        this._addScore(popPoints);

        // Reward fast combos / Endless clears with small bonus seconds
        if (this.gameMode === "endless") {
          const extraSec = this.comboCount >= 2 ? 4 : 2;
          this.roundTimeLeft = Math.min(this.roundTimeMax, this.roundTimeLeft + extraSec);
        } else if (this.comboCount >= 2 || dropped.length >= 4) {
          this.roundTimeLeft = Math.min(this.roundTimeMax, this.roundTimeLeft + 2);
        }

        this._spawnFloatText(
          centerPos.x,
          centerPos.y - 6,
          "+" + popPoints + (starMult === 2 ? " ★x2" : ""),
          starMult === 2 ? "#d97706" : "#1f2942",
          20,
          false
        );

        // Trigger Fever x2 Fireball on 5-streak!
        if (this.comboStreak >= 5 && this.feverShots === 0) {
          this.feverShots = 3;
          this.comboStreak = 0;
          this.activeSpecial = "fireball";
          this.sound.feverStart();
          this._triggerShake(0.24, 6);
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.38, "FEVER x2!", "#f59e0b", 32, true);
          global.BubbleBridge.onCombo();
        } else if (dropped.length >= 5) {
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, "BIG DROP!", "#f59e0b", 28, true);
          this._triggerShake(0.22, 5.5);
        } else if (this.comboCount >= 2) {
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, "COMBO x" + this.comboCount + "!", "#3b6ef6", 27, true);
          this._triggerShake(0.18, 4);
        } else if (cluster.length >= 5) {
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.44, "NICE!", "#10b981", 26, true);
        }

        this.sound.pop(cluster.length, this.comboCount);
        global.BubbleBridge.onBubblePop();
        if (dropped.length > 0) this.sound.drop(dropped.length);
        if (this.comboCount >= 2 || dropped.length >= 4) {
          this.sound.combo(this.comboCount);
          global.BubbleBridge.onCombo();
        }

        this._postShotCheck(true, true);
      } else {
        // Non-clearing shot
        this.comboCount = 0;
        this.comboStreak = 0;
        this.sound.snap();
        this.shotsUntilDrop -= 1;

        if (this.shotsUntilDrop <= 0) {
          this._triggerCeilingDrop();
        }

        this._postShotCheck(false, true);
      }
    }

    _triggerCeilingDrop() {
      this.shotsUntilDrop = this.shotsPerDrop;
      this.dropTimer = this.dropIntervalSec;
      if (this.gameMode === "endless") {
        this._insertEndlessTopRow();
      } else {
        this.ceilingSteps += 1;
      }
      this.sound.rowDrop();
      this._triggerShake(0.16, 3.5);
      this._checkDangerAndGameOver();
    }

    _dropAllRemainingStones() {
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (cell && cell.obstacle === "stone") {
            const pos = this.cellToXY(r, c);
            this.fallingBubbles.push({
              color: cell.color,
              obstacle: "stone",
              bonus: 1,
              x: pos.x,
              y: pos.y,
              vx: (Math.random() - 0.5) * 140,
              vy: -90 - Math.random() * 80,
              scale: 1,
              alpha: 1
            });
            row[c] = null;
          }
        }
      }
    }

    _postShotCheck(_didClear, consumedNormalBubble) {
      // Prevent soft-lock if only stone bubbles remain on the board
      if (this._countBoardBubbles() > 0 && this._getActiveColorsOnBoard().length === 0) {
        this._dropAllRemainingStones();
      }

      if (this._countBoardBubbles() === 0) {
        if (this.gameMode === "endless") {
          const bonus = 500;
          this._addScore(bonus);
          this.sound.stageClear();
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.4, "BOARD CLEAR +500!", "#10b981", 25, true);
          this._spawnConfettiBurst();
          for (let i = 0; i < 4; i++) this._insertEndlessTopRow();
          this._advanceShooterQueue(consumedNormalBubble);
          return;
        }
        this._handleStageClear();
        return;
      }

      this._advanceShooterQueue(consumedNormalBubble);
      this._checkDangerAndGameOver();
    }

    _findColorCluster(startR, startC, color) {
      const visited = new Set();
      const queue = [{ r: startR, c: startC }];
      const cluster = [];
      visited.add(startR + "," + startC);

      while (queue.length > 0) {
        const cur = queue.shift();
        cluster.push(cur);

        const neighbors = this.getNeighbors(cur.r, cur.c);
        for (let i = 0; i < neighbors.length; i++) {
          const n = neighbors[i];
          const key = n.r + "," + n.c;
          if (visited.has(key)) continue;
          const cell = this._getCell(n.r, n.c);
          if (cell && cell.obstacle !== "stone" && cell.color === color) {
            visited.add(key);
            queue.push(n);
          }
        }
      }
      return cluster;
    }

    _findAnchoredSet() {
      const anchored = new Set();
      const queue = [];

      if (this.grid[0]) {
        for (let c = 0; c < this.grid[0].length; c++) {
          if (this.grid[0][c]) {
            anchored.add("0," + c);
            queue.push({ r: 0, c });
          }
        }
      }

      while (queue.length > 0) {
        const cur = queue.shift();
        const neighbors = this.getNeighbors(cur.r, cur.c);
        for (let i = 0; i < neighbors.length; i++) {
          const n = neighbors[i];
          const key = n.r + "," + n.c;
          if (anchored.has(key)) continue;
          if (this._getCell(n.r, n.c)) {
            anchored.add(key);
            queue.push(n);
          }
        }
      }
      return anchored;
    }

    _detachFloatingBubbles() {
      const anchored = this._findAnchoredSet();
      const dropped = [];

      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (cell && !anchored.has(r + "," + c)) {
            const pos = this.cellToXY(r, c);
            this.fallingBubbles.push({
              color: cell.color,
              obstacle: cell.obstacle,
              bonus: cell.bonus,
              x: pos.x,
              y: pos.y,
              vx: (Math.random() - 0.5) * 150,
              vy: -95 - Math.random() * 85,
              scale: 1,
              alpha: 1
            });
            dropped.push({ r, c, color: cell.color });
            row[c] = null;
          }
        }
      }
      return dropped;
    }

    _advanceShooterQueue(consumedNormalBubble) {
      const onBoard = this._getActiveColorsOnBoard();
      if (consumedNormalBubble !== false) {
        this.activeColor = this.nextColor;
        this.nextColor = this._pickNextColor(6);
      }
      if (onBoard.length > 0 && !onBoard.includes(this.activeColor)) {
        this.activeColor = onBoard[Math.floor(Math.random() * onBoard.length)];
      }
      if (onBoard.length > 0 && !onBoard.includes(this.nextColor)) {
        this.nextColor = onBoard[Math.floor(Math.random() * onBoard.length)];
      }
    }

    _checkDangerAndGameOver() {
      const { dangerY, radius, rowH } = this.metrics;
      const targetCeilingY = this.ceilingSteps * rowH;
      let maxBottomY = 0;

      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          if (!row[c]) continue;
          const y = this.metrics.playTop + targetCeilingY + radius + r * rowH;
          if (y + radius > maxBottomY) maxBottomY = y + radius;
        }
      }

      this.nearDanger = maxBottomY >= dangerY - rowH * 2.1;
      if (maxBottomY >= dangerY + 2) {
        this._handleGameOver();
      }
    }

    _handleStageClear() {
      this.mode = "stage_clear";
      const timeBonus = Math.max(0, Math.ceil(this.roundTimeLeft)) * 15;
      const bonus = 500 * this.round + timeBonus;
      this.lastStageBonus = bonus;
      this.doubleBonusClaimed = false;
      this._addScore(bonus);

      this.sound.stageClear();
      const praiseText = global.BubbleI18n
        ? global.BubbleI18n.getRoundPraise(this.round, this.playerName)
        : this._t("calloutStageClear");

      // Explosive 4-second bomb-burst celebration + multi-wave fireworks show!
      const cx = this.metrics.launcherX;
      const cy = this.metrics.height * 0.41;
      this.floatTexts.push({
        x: cx,
        y: cy,
        vy: -5,
        text: praiseText,
        color: "#fbbf24",
        fontSize: 31,
        isBanner: true,
        isExplosion: true,
        life: 4.0,
        maxLife: 4.0
      });
      this.popRings.push(
        { x: cx, y: cy, startR: 16, endR: this.metrics.playWidth * 0.52, color: "#fbbf24", life: 0.55, maxLife: 0.55 },
        { x: cx, y: cy, startR: 10, endR: this.metrics.playWidth * 0.36, color: "#ff3855", life: 0.40, maxLife: 0.40 }
      );
      this._triggerShake(0.26, 6);
      this._spawnConfettiBurst(cx, cy, 56);

      // Schedule 3 extra celebratory firework bursts across the sky during the 4 seconds
      const fwSpots = [
        { delay: 650,  x: this.metrics.playLeft + this.metrics.playWidth * 0.26, y: this.metrics.height * 0.28, count: 38, col: "#38bdf8" },
        { delay: 1450, x: this.metrics.playLeft + this.metrics.playWidth * 0.74, y: this.metrics.height * 0.30, count: 38, col: "#c084fc" },
        { delay: 2350, x: cx, y: this.metrics.height * 0.25, count: 52, col: "#fbbf24" }
      ];
      fwSpots.forEach((fw) => {
        const tid = setTimeout(() => {
          if (this.mode !== "stage_clear") return;
          this._spawnConfettiBurst(fw.x, fw.y, fw.count);
          this.popRings.push({ x: fw.x, y: fw.y, startR: 10, endR: this.metrics.playWidth * 0.34, color: fw.col, life: 0.44, maxLife: 0.44 });
          this.sound.pop(3, 4);
        }, fw.delay);
        this._celebrationTimers.push(tid);
      });

      global.BubbleBridge.onStageClear();

      if (this.elClearPraise) {
        this.elClearPraise.textContent = praiseText;
        this.elClearPraise.classList.remove("hidden");
      }
      this.elClearTitle.textContent = this._t("roundComplete", { n: this.round });
      this.elClearBonus.textContent = this._t("stageTimeBonus", { n: bonus.toLocaleString() });
      this.elClearScore.textContent = this.score.toLocaleString();
      this.elClearNextRound.textContent = this._t("roundLabel", { n: this.round + 1 });
      this.btnDoubleBonus.disabled = false;
      this.btnDoubleBonus.textContent = this._t("watchAd2x", { n: bonus.toLocaleString() });

      const delayMs = 3900;
      this._stageClearTimer = setTimeout(() => {
        if (this.mode === "stage_clear") {
          this.elClearScore.textContent = this.score.toLocaleString();
          this.overlayStageClear.classList.remove("hidden");
        }
      }, delayMs);
    }

    _handleGameOver(reasonText) {
      this.mode = "game_over";
      this.isAiming = false;
      this.trajectory = null;
      this.sound.gameOver();
      this._triggerShake(0.28, 7);
      global.BubbleBridge.onGameOver();

      const bestVal = this.gameMode === "endless" ? this.endlessBest : this.bestScore;
      this.elOverScore.textContent = this.score.toLocaleString();
      this.elOverBest.textContent = bestVal.toLocaleString();
      this.elOverThirdLabel.textContent = this.gameMode === "endless" ? "Wave" : "Round";
      this.elOverRound.textContent = String(this.round);
      this.elOverNewBest.classList.toggle("hidden", !this.beatBestThisRun);
      if (this.elOverReason) {
        this.elOverReason.textContent = reasonText || "The bubbles reached the danger line!";
      }
      if (this.btnReviveAd) {
        this.btnReviveAd.classList.toggle("hidden", this.reviveUsedThisRun);
        this.btnReviveAd.disabled = false;
        this.btnReviveAd.textContent = "▶ WATCH AD — CONTINUE (+20s & CLEAR 3 ROWS)";
      }

      this._gameOverTimer = setTimeout(() => {
        if (this.mode === "game_over") {
          this.overlayGameOver.classList.remove("hidden");
        }
      }, 360);
    }

    _addScore(points) {
      const scaled = Math.round(points * this._getDifficulty().scoreMult);
      this.score += scaled;
      if (this.gameMode === "endless") {
        if (this.score > this.endlessBest) {
          this.endlessBest = this.score;
          this.beatBestThisRun = true;
          this._saveInt(STORAGE_KEYS.endlessBest, this.endlessBest);
        }
      } else {
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this.beatBestThisRun = true;
          this._saveInt(STORAGE_KEYS.bestScore, this.bestScore);
        }
      }
      if (this.mode === "stage_clear") {
        this.elClearScore.textContent = this.score.toLocaleString();
      }
      this._updateHUD();
      if (this.elScore) {
        this.elScore.classList.add("is-pop");
        if (this._scorePopTimer) clearTimeout(this._scorePopTimer);
        this._scorePopTimer = setTimeout(() => {
          this.elScore.classList.remove("is-pop");
        }, 150);
      }
    }

    _updateHUD() {
      const bestVal = this.gameMode === "endless" ? this.endlessBest : this.bestScore;
      this.elScore.textContent = this.score.toLocaleString();
      this.elBest.textContent = bestVal.toLocaleString();
      this.elRoundLabel.textContent = this.gameMode === "endless" ? this._t("wave") : this._t("round");
      this.elRound.textContent = String(this.round);
    }

    _updateStartModal() {
      if (this.gameMode === "endless") {
        this.elStartBestScore.textContent = this.endlessBest.toLocaleString();
        this.elStartSecondLabel.textContent = this._t("topWave");
        this.elStartBestRound.textContent = String(this.endlessWavesBest);
      } else {
        this.elStartBestScore.textContent = this.bestScore.toLocaleString();
        this.elStartSecondLabel.textContent = this._t("topRound");
        this.elStartBestRound.textContent = String(this.bestRound);
      }
    }

    _hideAllOverlays() {
      if (this.overlayName) this.overlayName.classList.add("hidden");
      this.overlayStart.classList.add("hidden");
      this.overlayThemes.classList.add("hidden");
      if (this.overlayLang) this.overlayLang.classList.add("hidden");
      this.overlayStageClear.classList.add("hidden");
      this.overlayReward.classList.add("hidden");
      this.overlayGameOver.classList.add("hidden");
    }

    /* ========================================================================
       Visual Effects
       ======================================================================== */

    _spawnPopBurst(x, y, colorId) {
      const pal = this.palette[colorId] || this.palette[0];
      const r = this.metrics.radius;
      this.popRings.push({
        x, y, startR: r * 0.55, endR: r * 1.65, color: pal.particle, life: 0.26, maxLife: 0.26
      });
      for (let i = 0; i < 9; i++) {
        const ang = (Math.PI * 2 * i) / 9 + (Math.random() - 0.5) * 0.45;
        const spd = 80 + Math.random() * 145;
        const isStar = i % 3 === 0;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 22,
          size: isStar ? (5.2 + Math.random() * 3.4) : (3.2 + Math.random() * 3.2),
          color: isStar ? "#ffffff" : (i % 2 === 0 ? pal.core : pal.particle),
          highlight: !isStar,
          star: isStar,
          gravity: isStar ? 160 : 360,
          life: 0.36 + Math.random() * 0.2, maxLife: 0.56
        });
      }
    }

    _spawnIceShards(x, y) {
      for (let i = 0; i < 8; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 120;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 30,
          size: 2.8 + Math.random() * 2.5,
          color: i % 2 === 0 ? "#e0f7ff" : "#7dd3fc",
          highlight: true, gravity: 420,
          life: 0.36 + Math.random() * 0.18, maxLife: 0.54
        });
      }
    }

    _spawnConfettiBurst(originX, originY, count) {
      const cx = originX !== undefined ? originX : this.metrics.launcherX;
      const cy = originY !== undefined ? originY : this.metrics.height * 0.41;
      const total = count || 48;
      for (let i = 0; i < total; i++) {
        const pal = this.palette[i % this.palette.length];
        const ang = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.25;
        const spd = 110 + Math.random() * 280;
        const isStar = i % 3 === 0;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 20,
          y: cy + (Math.random() - 0.5) * 16,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 75,
          size: isStar ? (6.2 + Math.random() * 4.2) : (3.6 + Math.random() * 3.8),
          color: isStar ? "#fff8b8" : pal.particle,
          highlight: !isStar,
          star: isStar,
          gravity: isStar ? 210 : 370,
          life: 1.2 + Math.random() * 0.85, maxLife: 2.05
        });
      }
    }

    _spawnFloatText(x, y, text, color, fontSize, isBanner, customLife) {
      const pad = 54;
      const clampedX = Math.max(this.metrics.playLeft + pad, Math.min(this.metrics.playRight - pad, x));
      const dur = customLife || (isBanner ? 1.15 : 0.78);
      this.floatTexts.push({
        x: clampedX, y, vy: customLife ? -14 : (isBanner ? -38 : -54),
        text, color, fontSize, isBanner,
        life: dur, maxLife: dur
      });
    }

    _triggerShake(duration, intensity) {
      this.shakeDuration = duration;
      this.shakeTime = duration;
      this.shakeIntensity = intensity;
    }

    /* ========================================================================
       Main 60 FPS Loop
       ======================================================================== */

    _update(dt) {
      const targetCeilingY = this.ceilingSteps * this.metrics.rowH;
      if (Math.abs(targetCeilingY - this.visualCeilingY) > 0.25) {
        this.visualCeilingY += (targetCeilingY - this.visualCeilingY) * Math.min(1, dt * 11);
      } else {
        this.visualCeilingY = targetCeilingY;
      }

      // Decay grid bubble snap bounce & shockwave ripple offsets
      const rippleDecay = Math.pow(0.0012, dt);
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (!cell) continue;
          if (cell.popAnim > 0) cell.popAnim = Math.max(0, cell.popAnim - dt * 5.2);
          if (cell.glint > 0) cell.glint = Math.max(0, cell.glint - dt * 2.2);
          if (cell.ox) {
            cell.ox *= rippleDecay;
            if (Math.abs(cell.ox) < 0.08) cell.ox = 0;
          }
          if (cell.oy) {
            cell.oy *= rippleDecay;
            if (Math.abs(cell.oy) < 0.08) cell.oy = 0;
          }
        }
      }

      if (this.swapAnim > 0) this.swapAnim = Math.max(0, this.swapAnim - dt * 5.5);
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

      // Round Countdown Timer (70s Easy / 60s Medium / 50s Hard) + Synced Ceiling Drop
      const themeModalOpen = this.overlayThemes && !this.overlayThemes.classList.contains("hidden");
      const langModalOpen = this.overlayLang && !this.overlayLang.classList.contains("hidden");
      const rewardModalOpen = this.overlayReward && !this.overlayReward.classList.contains("hidden");
      if (this.mode === "playing" && !themeModalOpen && !langModalOpen && !rewardModalOpen && !this.isWatchingRewardAd) {
        const prevSec = Math.ceil(this.roundTimeLeft);
        this.roundTimeLeft = Math.max(0, this.roundTimeLeft - dt);
        const curSec = Math.ceil(this.roundTimeLeft);
        if (curSec !== prevSec && curSec >= 1 && curSec <= 5) {
          this.sound.timerTick(curSec === 1);
        }

        if (this.roundTimeLeft <= 0) {
          this._handleGameOver("Time's up! Clear the board before the timer runs out.");
          return;
        }

        if (!this.shot && this.dropIntervalSec > 0) {
          this.dropTimer -= dt;
          if (this.dropTimer <= 0) {
            this._triggerCeilingDrop();
          }
        }
      }

      // Periodic idle crystal glint on a random bubble
      this.glintCooldown -= dt;
      if (this.glintCooldown <= 0) {
        this.glintCooldown = 0.85 + Math.random() * 0.9;
        const occupied = [];
        for (let r = 0; r < this.grid.length; r++) {
          const row = this.grid[r];
          if (!row) continue;
          for (let c = 0; c < row.length; c++) {
            if (row[c] && row[c].obstacle !== "stone") occupied.push(row[c]);
          }
        }
        if (occupied.length > 0) {
          occupied[Math.floor(Math.random() * occupied.length)].glint = 1.0;
        }
      }

      // Decay comet flight trail
      for (let i = this.shotTrail.length - 1; i >= 0; i--) {
        this.shotTrail[i].life -= dt;
        if (this.shotTrail[i].life <= 0) this.shotTrail.splice(i, 1);
      }

      // Decay bucket flashes
      for (let i = 0; i < this.buckets.length; i++) {
        if (this.buckets[i].flash > 0) {
          this.buckets[i].flash = Math.max(0, this.buckets[i].flash - dt * 3.8);
        }
      }

      if (this.shot) this._updateShot(dt);

      // Falling bubbles -> land in x2 / x3 / x5 multiplier buckets!
      const { playLeft, playRight, radius, bucketY } = this.metrics;
      for (let i = this.fallingBubbles.length - 1; i >= 0; i--) {
        const fb = this.fallingBubbles[i];
        fb.vy += 1120 * dt;
        fb.x += fb.vx * dt;
        fb.y += fb.vy * dt;

        if (fb.x < playLeft + radius) {
          fb.x = playLeft + radius;
          fb.vx = Math.abs(fb.vx) * 0.72;
        } else if (fb.x > playRight - radius) {
          fb.x = playRight - radius;
          fb.vx = -Math.abs(fb.vx) * 0.72;
        }

        if (fb.y >= bucketY) {
          const idx = Math.max(
            0,
            Math.min(this.buckets.length - 1, Math.floor((fb.x - playLeft) / (this.metrics.playWidth / this.buckets.length)))
          );
          const b = this.buckets[idx];
          if (b) {
            b.flash = 1.0;
            const base = fb.obstacle === "stone" ? 50 : 35;
            const gain = base * b.mult * (this.feverShots > 0 ? 2 : 1);
            this._addScore(gain);
            this.sound.bucketHit(b.mult);
            this._spawnFloatText(
              b.x + b.w / 2,
              bucketY - 6,
              "+" + gain,
              b.mult >= 5 ? "#d97706" : "#2563eb",
              16,
              false
            );
            this._spawnPopBurst(fb.x, bucketY, fb.color);
          }
          this.fallingBubbles.splice(i, 1);
        }
      }

      for (let i = this.lightningBeams.length - 1; i >= 0; i--) {
        this.lightningBeams[i].life -= dt;
        if (this.lightningBeams[i].life <= 0) this.lightningBeams.splice(i, 1);
      }

      for (let i = this.popRings.length - 1; i >= 0; i--) {
        this.popRings[i].life -= dt;
        if (this.popRings[i].life <= 0) this.popRings.splice(i, 1);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.life -= dt;
        if (ft.life <= 0) {
          this.floatTexts.splice(i, 1);
          continue;
        }
        ft.y += ft.vy * dt;
        ft.vy *= 0.96;
      }
    }

    _loop(nowMs) {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - this._lastFrameTime) / 1000));
      this._lastFrameTime = nowMs;
      this._update(dt);
      this.renderer.render(this, nowMs / 1000);
      requestAnimationFrame(this._loop);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      global.bubbleShooterApp = new BubbleShooterGame();
    });
  } else {
    global.bubbleShooterApp = new BubbleShooterGame();
  }
})(window);
