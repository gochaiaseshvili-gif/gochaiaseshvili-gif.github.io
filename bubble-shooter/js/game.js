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
    currentStageRound: "com.iasegstudio.bubbleshooter.currentStageRound",
    currentStageScore: "com.iasegstudio.bubbleshooter.currentStageScore",
    endlessBest: "com.iasegstudio.bubbleshooter.endlessBest",
    endlessWaves: "com.iasegstudio.bubbleshooter.endlessWaves",
    theme: "com.iasegstudio.bubbleshooter.theme",
    bubbleSkin: "com.iasegstudio.bubbleshooter.bubbleSkin",
    difficulty: "com.iasegstudio.bubbleshooter.difficulty",
    playerName: "com.iasegstudio.bubbleshooter.playerName",
    nameAsked: "com.iasegstudio.bubbleshooter.nameAsked",
    customTimerSec: "com.iasegstudio.bubbleshooter.customTimerSec",
    totalStars: "com.iasegstudio.bubbleshooter.totalStars",
    roundStarsMap: "com.iasegstudio.bubbleshooter.roundStarsMap",
    streakDays: "com.iasegstudio.bubbleshooter.streakDays",
    lastClaimDate: "com.iasegstudio.bubbleshooter.lastClaimDate",
    roundsSinceGift: "com.iasegstudio.bubbleshooter.roundsSinceGift"
  };

  const DIFFICULTIES = {
    easy: {
      id: "easy",
      label: "Easy",
      desc: "Relaxed pace • No timer drop • 4–5 colors",
      maxColors: 5,
      startColors: 4,
      rowOffset: 0,
      shotsBase: 8,
      shotsMin: 7,
      roundTimeSec: 70,
      dropIntervalSec: 0,
      iceRate: 0.04,
      stoneRate: 0.02,
      powerChargeMax: 3,
      scoreMult: 1.0
    },
    medium: {
      id: "medium",
      label: "Medium",
      desc: "Balanced drop • 1.2x Score",
      maxColors: 6,
      startColors: 4,
      rowOffset: 0,
      shotsBase: 6,
      shotsMin: 5,
      roundTimeSec: 60,
      dropIntervalSec: 18,
      iceRate: 0.085,
      stoneRate: 0.045,
      powerChargeMax: 3,
      scoreMult: 1.2
    },
    hard: {
      id: "hard",
      label: "Hard",
      desc: "Fast drop • 1.5x Score",
      maxColors: 6,
      startColors: 5,
      rowOffset: 1,
      shotsBase: 5,
      shotsMin: 4,
      roundTimeSec: 50,
      dropIntervalSec: 13,
      iceRate: 0.13,
      stoneRate: 0.075,
      powerChargeMax: 4,
      scoreMult: 1.5
    }
  };

  class BubbleShooterGame {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.stageWrap = document.getElementById("stage-wrap");
      this.boardFrame = document.getElementById("board-frame");

      // HUD
      this.elScore = document.getElementById("hud-score");
      this.elBest = document.getElementById("hud-best");
      this.elRound = document.getElementById("hud-round");
      this.elRoundLabel = document.getElementById("hud-round-label");
      this.btnLang = document.getElementById("btn-lang");
      this.btnTheme = document.getElementById("btn-theme");
      this.btnSound = document.getElementById("btn-sound");
      this.btnMusic = document.getElementById("btn-music");
      this.iconSoundOn = document.getElementById("icon-sound-on");
      this.iconSoundOff = document.getElementById("icon-sound-off");
      this.elSoundState = document.getElementById("lbl-sound-state");
      this.btnRestart = document.getElementById("btn-restart");
      this.btnPause = document.getElementById("btn-pause");
      this.btnSettings = document.getElementById("btn-settings");
      this.elTimerPill = document.getElementById("hud-timer-pill");
      this.btnChooseTime = document.getElementById("btn-choose-time");
      this.elGoalPill = document.getElementById("hud-goal-pill");
      this.elHudStars = document.getElementById("hud-stars");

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
      this.overlayPause = document.getElementById("overlay-pause");
      this.overlayTimer = document.getElementById("overlay-timer");
      this.overlaySettings = document.getElementById("overlay-settings");
      this.btnCloseSettings = document.getElementById("btn-close-settings");
      this.btnAdPrivacy = document.getElementById("btn-ad-privacy");
      this.btnPrivacyPolicy = document.getElementById("btn-privacy-policy");
      this.elLangGrid = document.getElementById("lang-grid");

      this.btnDoubleBonus = document.getElementById("btn-double-bonus");
      this.btnOpenGift = document.getElementById("btn-open-gift");
      this.lblOpenGift = document.getElementById("lbl-open-gift");
      this.elClearStars = document.getElementById("clear-stars");
      this.btnReviveAd = document.getElementById("btn-revive-ad");
      this.elDailyStreakBox = document.getElementById("daily-streak-box");
      this.elDailyStreakLabel = document.getElementById("daily-streak-label");
      this.btnClaimDaily = document.getElementById("btn-claim-daily");
      this.elStartTotalStars = document.getElementById("start-total-stars");
      this.btnTimerAuto = document.getElementById("btn-timer-auto");
      this.timerPresetBtns = Array.from(document.querySelectorAll(".timer-preset-btn"));
      this.inputCustomSec = document.getElementById("input-custom-sec");
      this.btnSecDown = document.getElementById("btn-sec-down");
      this.btnSecUp = document.getElementById("btn-sec-up");
      this.btnApplyCustomSec = document.getElementById("btn-apply-custom-sec");
      this.btnCloseTimer = document.getElementById("btn-close-timer");
      this.btnResume = document.getElementById("btn-resume");
      this.btnPauseRestart = document.getElementById("btn-pause-restart");
      this.btnPauseMenu = document.getElementById("btn-pause-menu");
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
      this.elStageRoundPicker = document.getElementById("stage-round-picker");
      this.btnRoundPrev = document.getElementById("btn-round-prev");
      this.btnRoundNext = document.getElementById("btn-round-next");
      this.elStartWorldBadge = document.getElementById("start-world-badge");
      this.elStartCurrentRound = document.getElementById("start-current-round");
      this.elStartLuxuryFrame = document.getElementById("start-luxury-frame");
      this.elStarRoad = document.getElementById("star-road");
      this.btnPlay = document.getElementById("btn-play");
      this.elThemeGrid = document.getElementById("theme-grid");
      this.skinBtns = Array.from(document.querySelectorAll(".skin-btn"));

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
      this.bestRound = Math.max(1, this._loadInt(STORAGE_KEYS.bestRound, 1));
      this.savedStageRound = Math.max(1, this._loadInt(STORAGE_KEYS.currentStageRound, this.bestRound));
      if (this.savedStageRound > this.bestRound) {
        this.bestRound = this.savedStageRound;
        this._saveInt(STORAGE_KEYS.bestRound, this.bestRound);
      }
      this.savedStageScore = Math.max(0, this._loadInt(STORAGE_KEYS.currentStageScore, 0));
      this.endlessBest = this._loadInt(STORAGE_KEYS.endlessBest, 0);
      this.endlessWavesBest = this._loadInt(STORAGE_KEYS.endlessWaves, 1);
      this.themeId = this._loadString(STORAGE_KEYS.theme, "ocean");
      if (!this.themes[this.themeId]) this.themeId = "ocean";
      this.bubbleSkin = this._loadString(STORAGE_KEYS.bubbleSkin, "crystal");
      if (!["crystal", "fruits", "flowers"].includes(this.bubbleSkin)) this.bubbleSkin = "crystal";
      this.difficultyId = this._loadString(STORAGE_KEYS.difficulty, "medium");
      if (!DIFFICULTIES[this.difficultyId]) this.difficultyId = "medium";
      this.playerName = this._loadString(STORAGE_KEYS.playerName, "").trim();
      this.nameAsked = this._loadString(STORAGE_KEYS.nameAsked, "") === "1";
      this.customTimerSec = this._loadInt(STORAGE_KEYS.customTimerSec, 0);
      if (this.customTimerSec > 0 && this.customTimerSec < 10) this.customTimerSec = 10;
      if (this.customTimerSec > 600) this.customTimerSec = 600;
      this.totalStars = this._loadInt(STORAGE_KEYS.totalStars, 0);
      this.luxuryFrame = this._computeLuxuryFrame();
      this.roundStars = this._loadRoundStarsMap();
      this.streakDays = this._loadInt(STORAGE_KEYS.streakDays, 0);
      this.lastClaimDate = this._loadString(STORAGE_KEYS.lastClaimDate, "");
      this.roundsSinceGift = this._loadInt(STORAGE_KEYS.roundsSinceGift, 0);

      // Game mode & state
      this.gameMode = "stage"; // "stage" | "endless"
      this.mode = "start";     // "start" | "playing" | "stage_clear" | "game_over"
      this.isPaused = false;
      this.score = this.savedStageScore;
      this.round = this.savedStageRound; // Round in Stage Mode, Wave in Endless Mode
      this.beatBestThisRun = false;

      this.grid = [];
      this.parityOffset = 0;
      this.ceilingSteps = 0;
      this.visualCeilingY = 0;
      this.shotsPerDrop = 6;
      this.shotsUntilDrop = 6;
      const initialDiff = DIFFICULTIES[this.difficultyId] || DIFFICULTIES.medium;
      this.roundTimeMax = this.customTimerSec > 0 ? this.customTimerSec : initialDiff.roundTimeSec;
      this.roundTimeLeft = this.roundTimeMax;
      this.roundElapsedSec = 0;
      this.dropIntervalSec = 15;
      this.dropTimer = 15;
      this.comboCount = 0;
      this.comboStreak = 0;
      this.feverShots = 0;
      this.nearDanger = false;
      this.roundGoalType = "clear";
      this.pearlsTotal = 0;
      this.pearlsFreed = 0;
      this.butterfliesTotal = 0;
      this.butterfliesFreed = 0;
      this.flyingButterflies = [];
      this.roundStartScore = 0;
      this.starThresholds = [300, 700, 1200];
      this.pendingStartBoost = null;
      this.giftClaimedThisStage = false;
      this._lastTimerHudStr = "";
      this._lastTimerHudCustom = null;
      this._lastTimerHudUrgent = null;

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
      this._fullscreenAdActive = false;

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
      this.queuedShot = null;
      this._aimDirty = false;
      this._lastAimPoint = null;
      this._canvasRect = null;

      // FX & Buckets
      this.buckets = [];
      this.particles = [];
      this.popRings = [];
      this.lightningBeams = [];
      this.shotTrail = [];
      this.fallingBubbles = [];
      this.flyingButterflies = [];
      this.floatTexts = [];
      this.auroraFlash = 0;
      this.auroraColor = "rgba(251, 191, 36, 1)";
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
      this.renderer.setBubbleSkin(this.bubbleSkin);
      this._syncSkinUI();
      this._syncDifficultyUI();
      this._applyTranslations();
      this._bindUI();
      this._bindPointerEvents();
      this._syncSoundIcon();
      this._handleResize();

      this._setupRound(this.round);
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

    _loadRoundStarsMap() {
      let map = {};
      try {
        const raw = global.localStorage.getItem(STORAGE_KEYS.roundStarsMap);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") map = parsed;
        }
      } catch (_e) {}
      for (let r = 1; r < this.bestRound; r++) {
        if (!map[r]) map[r] = 1;
      }
      return map;
    }

    _saveRoundStarsMap() {
      try {
        global.localStorage.setItem(STORAGE_KEYS.roundStarsMap, JSON.stringify(this.roundStars));
      } catch (_e) {}
    }

    _worldForRound(roundNum) {
      const r = Math.max(1, Math.floor(roundNum || 1));
      if (r <= 3) return { themeId: "ocean", labelKey: "worldOcean" };
      if (r <= 6) return { themeId: "lavender", labelKey: "worldLake" };
      if (r <= 9) return { themeId: "sunset", labelKey: "worldSunset" };
      return { themeId: "midnight", labelKey: "worldSpace" };
    }

    _computeLuxuryFrame() {
      if (this.totalStars >= 50) return "diamond";
      if (this.totalStars >= 25) return "rosegold";
      if (this.totalStars >= 10) return "pearl";
      return "classic";
    }

    _syncLuxuryFrameUI() {
      this.luxuryFrame = this._computeLuxuryFrame();
      if (!this.elStartLuxuryFrame) return;
      const keyMap = {
        classic: "frameClassic",
        pearl: "framePearl",
        rosegold: "frameRoseGold",
        diamond: "frameDiamond"
      };
      const nextMap = {
        classic: { req: 10, nextKey: "framePearl" },
        pearl: { req: 25, nextKey: "frameRoseGold" },
        rosegold: { req: 50, nextKey: "frameDiamond" }
      };
      const curName = this._t(keyMap[this.luxuryFrame] || "frameClassic");
      const nxt = nextMap[this.luxuryFrame];
      this.elStartLuxuryFrame.textContent = nxt
        ? `${curName} • ${this._t("frameNextGoal", { n: nxt.req, next: this._t(nxt.nextKey) })}`
        : curName;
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
      if (this.renderer && typeof this.renderer.ensureThemeImage === "function") {
        this.renderer.ensureThemeImage(id);
      }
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
          <span class="theme-lock">${unlocked ? (this.themeId === id ? this._t("active") : this._t("select")) : "🔒 " + this._themeUnlockHint(id)}</span>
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

      if (this.btnMusic) {
        this.btnMusic.addEventListener("click", () => {
          this.sound.toggleMusic();
          this._syncSoundIcon();
        });
      }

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
        if (this.overlaySettings) this.overlaySettings.classList.add("hidden");
        this._renderLangPicker();
        this.overlayLang.classList.remove("hidden");
      });

      document.getElementById("btn-close-lang").addEventListener("click", () => {
        this.overlayLang.classList.add("hidden");
      });

      if (this.btnSettings) {
        this.btnSettings.addEventListener("click", () => {
          if (this.isWatchingRewardAd) return;
          this.sound.unlock();
          this._syncSoundIcon();
          this._syncPrivacyButtonsUI();
          if (this.overlaySettings) this.overlaySettings.classList.remove("hidden");
        });
      }

      if (this.btnAdPrivacy) {
        this.btnAdPrivacy.addEventListener("click", () => {
          this.sound.unlock();
          global.BubbleBridge.showPrivacyOptions();
        });
      }

      if (this.btnPrivacyPolicy) {
        this.btnPrivacyPolicy.addEventListener("click", () => {
          this.sound.unlock();
          global.BubbleBridge.openPrivacyPolicy();
        });
      }

      if (this.btnCloseSettings) {
        this.btnCloseSettings.addEventListener("click", () => {
          if (this.overlaySettings) this.overlaySettings.classList.add("hidden");
        });
      }

      this.btnTheme.addEventListener("click", () => {
        this.sound.unlock();
        this._syncSkinUI();
        this._renderThemePicker();
        this.overlayThemes.classList.remove("hidden");
      });

      this.skinBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const skin = btn.getAttribute("data-skin");
          if (!skin || !["crystal", "fruits", "flowers"].includes(skin)) return;
          this.bubbleSkin = skin;
          this._saveString(STORAGE_KEYS.bubbleSkin, skin);
          this.renderer.setBubbleSkin(skin);
          this._syncSkinUI();
          this.sound.unlock();
          this.sound.swap();
        });
      });

      document.getElementById("btn-close-themes").addEventListener("click", () => {
        this.overlayThemes.classList.add("hidden");
      });

      this.btnRestart.addEventListener("click", () => {
        if (this.isWatchingRewardAd) return;
        this.sound.unlock();
        if (this.overlaySettings) this.overlaySettings.classList.add("hidden");
        this.startNewGame();
      });

      if (this.btnPause) {
        this.btnPause.addEventListener("click", () => {
          if (this.mode !== "playing" || this.isWatchingRewardAd) return;
          this._setPaused(true);
          if (this.overlayPause) this.overlayPause.classList.remove("hidden");
        });
      }

      if (this.btnResume) {
        this.btnResume.addEventListener("click", () => {
          this._setPaused(false);
          if (this.overlayPause) this.overlayPause.classList.add("hidden");
        });
      }

      if (this.btnPauseRestart) {
        this.btnPauseRestart.addEventListener("click", () => {
          this._setPaused(false);
          this.startNewGame();
        });
      }

      if (this.btnPauseMenu) {
        this.btnPauseMenu.addEventListener("click", () => {
          this._setPaused(false);
          this._clearPendingTimers();
          this.mode = "start";
          this._hideAllOverlays();
          this._updateStartModal();
          this.overlayStart.classList.remove("hidden");
        });
      }

      if (this.btnChooseTime) {
        this.btnChooseTime.addEventListener("click", () => {
          if (this.isWatchingRewardAd) return;
          this.sound.unlock();
          this._syncTimerPickerUI();
          if (this.overlayTimer) this.overlayTimer.classList.remove("hidden");
        });
      }

      if (this.btnTimerAuto) {
        this.btnTimerAuto.addEventListener("click", () => {
          this.sound.unlock();
          this.sound.swap();
          this._applyCustomTimer(0);
        });
      }

      this.timerPresetBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const sec = parseInt(btn.getAttribute("data-sec"), 10);
          if (!Number.isFinite(sec) || sec <= 0) return;
          this.sound.unlock();
          this.sound.swap();
          this._applyCustomTimer(sec);
        });
      });

      const bindStepper = (btn, delta) => {
        if (!btn) return;
        let holdTimeout = null;
        let repeatInterval = null;
        const stopHold = () => {
          if (holdTimeout) { clearTimeout(holdTimeout); holdTimeout = null; }
          if (repeatInterval) { clearInterval(repeatInterval); repeatInterval = null; }
        };
        btn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          this.sound.unlock();
          stopHold();
          this._stepCustomSec(delta);
          holdTimeout = setTimeout(() => {
            repeatInterval = setInterval(() => this._stepCustomSec(delta), 65);
          }, 350);
        });
        btn.addEventListener("pointerup", stopHold);
        btn.addEventListener("pointercancel", stopHold);
        btn.addEventListener("pointerleave", stopHold);
        btn.addEventListener("blur", stopHold);
      };
      bindStepper(this.btnSecDown, -1);
      bindStepper(this.btnSecUp, 1);

      if (this.btnApplyCustomSec) {
        this.btnApplyCustomSec.addEventListener("click", () => {
          const val = parseInt(this.inputCustomSec ? this.inputCustomSec.value : "", 10);
          if (!Number.isFinite(val) || val < 10) return;
          this.sound.unlock();
          this.sound.swap();
          this._applyCustomTimer(val);
        });
      }

      if (this.btnCloseTimer) {
        this.btnCloseTimer.addEventListener("click", () => {
          if (this.overlayTimer) this.overlayTimer.classList.add("hidden");
        });
      }

      if (this.btnClaimDaily) {
        this.btnClaimDaily.addEventListener("click", () => {
          this.sound.unlock();
          this._claimDailyBonus();
        });
      }

      if (this.btnOpenGift) {
        this.btnOpenGift.addEventListener("click", () => {
          if (this.giftClaimedThisStage) return;
          this.sound.unlock();
          this._claimStageGiftBox();
        });
      }

      this.modeBtnStage.addEventListener("click", () => {
        this.gameMode = "stage";
        this.modeBtnStage.classList.add("is-active");
        this.modeBtnEndless.classList.remove("is-active");
        this.modeBtnStage.setAttribute("aria-selected", "true");
        this.modeBtnEndless.setAttribute("aria-selected", "false");
        if (this.mode === "start") {
          this.round = this.savedStageRound;
          this.score = this.savedStageScore;
          this._setupRound(this.round);
          this._updateHUD();
        }
        this._updateStartModal();
      });

      this.modeBtnEndless.addEventListener("click", () => {
        this.gameMode = "endless";
        this.modeBtnEndless.classList.add("is-active");
        this.modeBtnStage.classList.remove("is-active");
        this.modeBtnEndless.setAttribute("aria-selected", "true");
        this.modeBtnStage.setAttribute("aria-selected", "false");
        if (this.mode === "start") {
          this.round = 1;
          this.score = 0;
          this._setupRound(1);
          this._updateHUD();
        }
        this._updateStartModal();
      });

      if (this.btnRoundPrev) {
        this.btnRoundPrev.addEventListener("click", () => {
          if (this.gameMode !== "stage" || this.savedStageRound <= 1) return;
          this.sound.unlock();
          this.sound.swap();
          this._selectStageRound(this.savedStageRound - 1);
        });
      }

      if (this.btnRoundNext) {
        this.btnRoundNext.addEventListener("click", () => {
          if (this.gameMode !== "stage" || this.savedStageRound >= this.bestRound) return;
          this.sound.unlock();
          this.sound.swap();
          this._selectStageRound(this.savedStageRound + 1);
        });
      }

      this.diffBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.isWatchingRewardAd) return;
          const id = btn.getAttribute("data-diff");
          if (!DIFFICULTIES[id]) return;
          const changed = this.difficultyId !== id;
          this.difficultyId = id;
          this._saveString(STORAGE_KEYS.difficulty, id);
          this._syncDifficultyUI();
          this.sound.unlock();
          if (changed) this.sound.swap();
          if (this.mode === "start") {
            this._setupRound(this.gameMode === "stage" ? this.savedStageRound : 1);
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
        global.BubbleBridge.onStageClear();
        this._startNextRound();
      });

      this.btnDoubleBonus.addEventListener("click", () => {
        if (this.doubleBonusClaimed || this.isWatchingRewardAd) return;
        this.sound.unlock();
        this._watchRewardedAd("double_bonus", this.btnDoubleBonus, () => {
          this.doubleBonusClaimed = true;
          this._addScore(this.lastStageBonus);
          if (this.gameMode === "stage") {
            this.savedStageScore = this.score;
            this._saveInt(STORAGE_KEYS.currentStageScore, this.savedStageScore);
          }
          this.elClearBonus.textContent = this._t("doubleBonusClaimedText", { n: (this.lastStageBonus * 2).toLocaleString() });
          this.elClearScore.textContent = this.score.toLocaleString();
          this.btnDoubleBonus.textContent = this._t("bonusClaimedBtn");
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
            this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.45, this._t("calloutSwaps"), "#10b981", 26, true);
          } else if (offer === "powerup") {
            this.powerCharge = this.powerChargeMax;
            this.activeSpecial = this.readyPowerType;
            this.swapAnim = 1.0;
            this.sound.powerUpArm();
            this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.45, this.readyPowerType.toUpperCase() + "!", "#f59e0b", 26, true);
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
        global.BubbleBridge.onGameOver();
        this.startNewGame();
      });

      document.getElementById("btn-back-menu").addEventListener("click", () => {
        this._clearPendingTimers();
        this.mode = "start";
        this._hideAllOverlays();
        this._updateStartModal();
        this.overlayStart.classList.remove("hidden");
      });

      const resetPointer = () => {
        this.isAiming = false;
        this.aimCancelled = false;
        this.activePointerId = null;
        this.trajectory = null;
        this.queuedShot = null;
        this._aimDirty = false;
        this._lastAimPoint = null;
      };
      global.addEventListener("blur", resetPointer);
      global.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (this.handleBackNavigation()) {
            e.preventDefault();
          }
        }
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          resetPointer();
          this.sound.suspend(false);
          if (this.renderer && typeof this.renderer.releaseUnusedBitmaps === "function") {
            this.renderer.releaseUnusedBitmaps(this.themeId, false);
          }
          if (this.mode === "playing" && !this.isWatchingRewardAd) {
            this._setPaused(true);
            if (this.overlayPause) this.overlayPause.classList.remove("hidden");
          }
        } else {
          this._lastFrameTime = performance.now();
          if (this.renderer && typeof this.renderer.ensureThemeImage === "function") {
            this.renderer.ensureThemeImage(this.themeId);
          }
          if (!this._fullscreenAdActive) {
            this.sound.resume(false);
          }
        }
      });

      const resizeTarget = this.stageWrap || this.boardFrame;
      if (typeof ResizeObserver === "function" && resizeTarget) {
        this._resizeObserver = new ResizeObserver(() => this._handleResize());
        this._resizeObserver.observe(resizeTarget);
      }
      if (global.visualViewport) {
        global.visualViewport.addEventListener("resize", () => this._handleResize());
      }
      global.addEventListener("resize", () => this._handleResize());
      global.addEventListener("orientationchange", () => {
        this._handleResize();
        setTimeout(() => this._handleResize(), 180);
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
      this._syncTimerSubText();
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

    _syncTimerSubText() {
      const el = document.getElementById("timer-sub");
      if (!el) return;
      el.textContent = this.playerName
        ? this._t("timerSubNamed", { name: this.playerName })
        : this._t("timerSub");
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
      setText("name-local-note", t("nameLocalNote"));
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
      setText("lbl-start-best", t("bestScore"));
      setText("lbl-clear-score", t("score"));
      setText("lbl-clear-next", t("nextStageLabel"));
      setText("lbl-over-score", t("finalScore"));
      setText("lbl-over-best", t("bestScore"));
      setText("lbl-start-stars", t("starsLabel"));
      setText("btn-choose-time", "⏱ " + t("chooseTime"));
      setText("timer-title", t("timerTitle"));
      this._syncTimerSubText();
      setText("btn-timer-auto", t("timerAutoBtn"));
      setText("btn-apply-custom-sec", t("timerApply"));
      setText("btn-close-timer", t("done"));
      if (this.inputCustomSec) this.inputCustomSec.placeholder = t("timerCustomPlaceholder");
      setText("pause-title", t("pausedTitle"));
      setText("pause-sub", t("pausedSub"));
      setText("btn-resume", t("resume"));
      setText("btn-pause-restart", t("restart"));
      setText("btn-pause-menu", t("changeMode"));
      setText("lbl-btn-theme", t("themesShort"));
      setText("settings-title", t("settingsTitle"));
      setText("btn-lang", t("changeLanguage"));
      setText("btn-restart", t("restartGame"));
      setText("btn-ad-privacy", t("adPrivacyBtn"));
      setText("btn-privacy-policy", t("privacyPolicyBtn"));
      setText("btn-close-settings", t("done"));
      this._syncPrivacyButtonsUI();
      setText("lbl-bubble-style", t("bubbleStyleLabel"));
      this.skinBtns.forEach((btn) => {
        const s = btn.getAttribute("data-skin");
        if (s === "crystal") btn.textContent = t("skinCrystal");
        else if (s === "fruits") btn.textContent = t("skinFruits");
        else if (s === "flowers") btn.textContent = t("skinFlowers");
      });
      this._syncSkinUI();
      this._syncSoundIcon();
      this._syncDailyStreakUI();
      this._updateTimerHUD(true);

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

    _syncPrivacyButtonsUI() {
      if (!this.btnAdPrivacy) return;
      const showUmp = !!(global.BubbleBridge &&
        typeof global.BubbleBridge.isPrivacyOptionsRequired === "function" &&
        global.BubbleBridge.isPrivacyOptionsRequired());
      this.btnAdPrivacy.classList.toggle("hidden", !showUmp);
    }

    onFullscreenAdState(active) {
      this._fullscreenAdActive = !!active;
      if (this._fullscreenAdActive) {
        this.sound.suspend(true);
        if (this.renderer && typeof this.renderer.releaseUnusedBitmaps === "function") {
          this.renderer.releaseUnusedBitmaps(this.themeId, false);
        }
      } else {
        this._lastFrameTime = performance.now();
        if (!document.hidden) {
          this.sound.resume(true);
        }
      }
    }

    onLowMemory() {
      if (this.renderer && typeof this.renderer.releaseUnusedBitmaps === "function") {
        this.renderer.releaseUnusedBitmaps(this.themeId, true);
      }
    }

    handleBackNavigation() {
      if (this.isWatchingRewardAd || this._fullscreenAdActive) return true;
      const isOpen = (el) => !!(el && !el.classList.contains("hidden"));

      if (isOpen(this.overlayLang)) {
        this.overlayLang.classList.add("hidden");
        return true;
      }
      if (isOpen(this.overlayThemes)) {
        this.overlayThemes.classList.add("hidden");
        return true;
      }
      if (isOpen(this.overlaySettings)) {
        this.overlaySettings.classList.add("hidden");
        return true;
      }
      if (isOpen(this.overlayTimer)) {
        this.overlayTimer.classList.add("hidden");
        return true;
      }
      if (isOpen(this.overlayReward)) {
        this.overlayReward.classList.add("hidden");
        this.pendingRewardOffer = null;
        return true;
      }
      if (isOpen(this.overlayName)) {
        this._finishNamePrompt(false);
        return true;
      }
      if (isOpen(this.overlayPause)) {
        this._setPaused(false);
        this.overlayPause.classList.add("hidden");
        return true;
      }
      if (this.mode === "playing") {
        this._setPaused(true);
        if (this.overlayPause) this.overlayPause.classList.remove("hidden");
        return true;
      }
      if (this.mode === "stage_clear" || this.mode === "game_over") {
        this._clearPendingTimers();
        this.mode = "start";
        this._hideAllOverlays();
        this._updateStartModal();
        if (this.overlayStart) this.overlayStart.classList.remove("hidden");
        return true;
      }
      return false;
    }

    _syncSkinUI() {
      this.skinBtns.forEach((btn) => {
        const active = btn.getAttribute("data-skin") === this.bubbleSkin;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-checked", active ? "true" : "false");
      });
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
      if (this.elSoundState) {
        this.elSoundState.textContent = this._t(muted ? "soundOff" : "soundOn");
      }
      if (this.btnMusic && typeof this.sound.isMusicMuted === "function") {
        const mMuted = this.sound.isMusicMuted();
        this.btnMusic.textContent = this._t(mMuted ? "musicOff" : "musicOn");
        this.btnMusic.setAttribute("aria-pressed", mMuted ? "true" : "false");
      }
    }

    _handleResize() {
      const frameRect = this.boardFrame.getBoundingClientRect();
      const stageRect = this.stageWrap ? this.stageWrap.getBoundingClientRect() : frameRect;
      const height = Math.floor(frameRect.height);
      const availWidth = Math.floor(stageRect.width > 10 ? stageRect.width : frameRect.width);
      if (availWidth < 10 || height < 10) return;

      const isCompactH = height < 480;
      const playTop = isCompactH ? 10 : 18;
      // Guarantee >= 13.8 hex rows vertically (8 max initial rows + ~5.8 full empty playable rows above dangerY)
      const maxRadiusByHeight = isCompactH
        ? Math.max(7, (height - 16) / 27.9)
        : Math.max(8, (height - 27) / 28.7);
      const maxPlayWidth = Math.min(availWidth - 4, maxRadiusByHeight * 2 * COLS);
      const playWidth = Math.max(154, maxPlayWidth);

      let width = availWidth;
      if (this.stageWrap && this.boardFrame && this.boardFrame.style) {
        const targetFrameW = Math.min(availWidth, Math.max(324, Math.ceil(playWidth + 4)));
        const nextStyleW = targetFrameW + "px";
        if (this.boardFrame.style.width !== nextStyleW) {
          this.boardFrame.style.width = nextStyleW;
        }
        width = targetFrameW;
      } else {
        width = Math.max(Math.ceil(playWidth), Math.floor(frameRect.width));
      }
      this._canvasRect = this.canvas.getBoundingClientRect();

      const playLeft = Math.max(0, (width - playWidth) / 2);
      const playRight = playLeft + playWidth;

      const diameter = playWidth / COLS;
      const radius = diameter / 2;
      const rowH = radius * SQRT3;

      const launcherX = playLeft + playWidth / 2;
      const launcherY = height - Math.max(22, radius * (isCompactH ? 1.65 : 2.05));
      const sideOffset = Math.min(playWidth * 0.35, Math.max(radius * 2.8, playWidth * 0.31));
      const nextX = launcherX - sideOffset;
      const nextY = launcherY + 2;
      const powerX = launcherX + sideOffset;
      const powerY = launcherY + 2;

      const bucketH = Math.max(14, Math.min(21, Math.round(radius * 1.25)));
      const bucketY = launcherY - radius * (isCompactH ? 1.68 : 2.05) - bucketH * 0.5;
      const dangerY = Math.max(playTop + rowH * 9.5, bucketY - (isCompactH ? 6 : 9));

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

      if (this.shot) {
        const s = this.shot;
        const minX = playLeft + radius;
        const maxX = playRight - radius;
        s.x = Math.max(minX, Math.min(maxX, s.x));
        s.y = Math.max(playTop + radius, Math.min(launcherY, s.y));
        if (s.points && s.points.length > 0) {
          for (let i = 0; i < s.points.length; i++) {
            s.points[i].x = Math.max(minX, Math.min(maxX, s.points[i].x));
          }
          if (s.targetCell) {
            const snapped = this.cellToPhysicsXY(s.targetCell.r, s.targetCell.c);
            s.points[s.points.length - 1].x = snapped.x;
            s.points[s.points.length - 1].y = snapped.y;
          }
        }
      }

      if (this.isAiming && !this.aimCancelled) {
        this.trajectory = this._traceShot(launcherX, launcherY, this.aimAngle, this.activeSpecial === "fireball");
        this._aimDirty = false;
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
          if (cell && cell.obstacle !== "stone" && cell.specialTile !== "pearl" && cell.specialTile !== "butterfly" && cell.specialTile !== "rainbow") {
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

    _selectStageRound(roundNum) {
      const clamped = Math.max(1, Math.min(this.bestRound, Math.floor(roundNum)));
      this.savedStageRound = clamped;
      this._saveInt(STORAGE_KEYS.currentStageRound, clamped);
      if (clamped === 1) {
        this.savedStageScore = 0;
        this._saveInt(STORAGE_KEYS.currentStageScore, 0);
      }
      this.round = clamped;
      this.score = this.savedStageScore;
      this._applyTheme(this._worldForRound(this.round).themeId);
      this._setupRound(this.round);
      this._updateHUD();
      this._updateStartModal();
    }

    startNewGame() {
      this._clearPendingTimers();
      if (this.gameMode === "stage") {
        this.round = Math.max(1, this.savedStageRound || 1);
        this.score = Math.max(0, this.savedStageScore || 0);
      } else {
        this.round = 1;
        this.score = 0;
      }
      this.beatBestThisRun = false;
      this.reviveUsedThisRun = false;
      this.mode = "playing";
      this._hideAllOverlays();
      this._setupRound(this.round);
      this._updateHUD();
    }

    _startNextRound() {
      this._clearPendingTimers();
      const nextR = Math.max(this.round + 1, this.savedStageRound || 1);
      this.round = nextR;
      this.savedStageRound = nextR;
      this._saveInt(STORAGE_KEYS.currentStageRound, this.savedStageRound);
      if (this.round > this.bestRound) {
        this.bestRound = this.round;
        this._saveInt(STORAGE_KEYS.bestRound, this.bestRound);
      }
      this.savedStageScore = this.score;
      this._saveInt(STORAGE_KEYS.currentStageScore, this.savedStageScore);
      this._applyTheme(this._worldForRound(this.round).themeId);
      this.mode = "playing";
      this._hideAllOverlays();
      this._setupRound(this.round);
      this._updateHUD();
    }

    _computeDropIntervalSec(roundNum) {
      const diff = this._getDifficulty();
      if (diff.dropIntervalSec <= 0) return 0;
      const minFloor = diff.id === "hard" ? 9.5 : 14.0;
      let sec = Math.max(minFloor, diff.dropIntervalSec - (Math.max(1, roundNum) - 1) * 0.35);
      if (this.customTimerSec > diff.roundTimeSec && diff.roundTimeSec > 0) {
        const scale = Math.min(2.5, this.customTimerSec / diff.roundTimeSec);
        sec = Math.round(sec * scale * 10) / 10;
      }
      return sec;
    }

    _setPaused(paused) {
      this.isPaused = !!paused;
      if (this.sound && typeof this.sound.setGamePaused === "function") {
        this.sound.setGamePaused(this.isPaused);
      }
    }

    _setupRound(roundNum) {
      this._setPaused(false);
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
      this.giftClaimedThisStage = false;
      this.powerCharge = roundNum === 1 ? 1 : 0; // slight head-start on Round 1
      this.readyPowerType = POWER_CYCLE[this.powerCycleIdx % POWER_CYCLE.length];

      if (this.pendingStartBoost) {
        if (this.pendingStartBoost.swaps) this.swapsLeft += this.pendingStartBoost.swaps;
        if (this.pendingStartBoost.power) {
          this.readyPowerType = this.pendingStartBoost.power;
          this.powerCharge = this._getDifficulty().powerChargeMax;
          this.activeSpecial = this.pendingStartBoost.power;
        }
        if (this.pendingStartBoost.bonus) {
          this._addScore(this.pendingStartBoost.bonus);
        }
        this.pendingStartBoost = null;
      }

      this.shot = null;
      this.queuedShot = null;
      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      this._aimDirty = false;
      this._lastAimPoint = null;
      this._canvasRect = null;
      this.trajectory = null;
      this.particles = [];
      this.popRings = [];
      this.lightningBeams = [];
      this.shotTrail = [];
      this.fallingBubbles = [];
      this.flyingButterflies = [];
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
      // Custom Timer (>0 = Countdown limit chosen by player) vs Auto (>0 display timer, NEVER ends game)
      this.roundTimeMax = this.customTimerSec > 0 ? this.customTimerSec : diff.roundTimeSec;
      this.roundTimeLeft = this.roundTimeMax;
      this.roundElapsedSec = 0;
      this.dropIntervalSec = this._computeDropIntervalSec(roundNum);
      this.dropTimer = this.dropIntervalSec > 0 ? this.dropIntervalSec + 3.0 : 0;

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

      // Place exciting on-board Special Tiles (Clear / Pearls / Butterflies rotating missions, +8s Time tiles, On-Board Rainbow)
      this.roundGoalType = "clear";
      this.pearlsTotal = 0;
      this.pearlsFreed = 0;
      this.butterfliesTotal = 0;
      this.butterfliesFreed = 0;

      const pickBoardCells = () => {
        const list = [];
        for (let rr = 1; rr < this.grid.length; rr++) {
          const row = this.grid[rr];
          if (!row) continue;
          for (let cc = 0; cc < row.length; cc++) {
            const c = row[cc];
            if (c && !c.obstacle && !c.specialTile) list.push({ r: rr, c: cc, cell: c });
          }
        }
        return list;
      };

      if (!isEndless && roundNum % 3 === 2) {
        const midR = Math.max(1, Math.min(this.grid.length - 2, 2));
        const row = this.grid[midR];
        if (row && row.length >= 7) {
          const targetCols = [2, Math.floor(row.length / 2), row.length - 3];
          targetCols.forEach((cc) => {
            if (row[cc]) {
              row[cc].obstacle = null;
              row[cc].bonus = 1;
              row[cc].specialTile = "pearl";
              this.pearlsTotal++;
            }
          });
          if (this.pearlsTotal > 0) this.roundGoalType = "pearls";
        }
      } else if (!isEndless && roundNum % 3 === 0) {
        const midR = Math.max(1, Math.min(this.grid.length - 2, 2));
        const row = this.grid[midR];
        if (row && row.length >= 7) {
          const targetCols = [1, Math.floor(row.length / 2), row.length - 2];
          targetCols.forEach((cc) => {
            if (row[cc]) {
              row[cc].obstacle = null;
              row[cc].bonus = 1;
              row[cc].specialTile = "butterfly";
              this.butterfliesTotal++;
            }
          });
          if (this.butterfliesTotal > 0) this.roundGoalType = "butterflies";
        }
      }

      const poolAfterPearls = pickBoardCells();
      if (poolAfterPearls.length >= 2) {
        const timePick = poolAfterPearls[Math.floor(poolAfterPearls.length * 0.35)];
        if (timePick) {
          timePick.cell.specialTile = "time";
          timePick.cell.bonus = 1;
        }
      }
      if ((roundNum >= 2 || isEndless) && poolAfterPearls.length >= 4) {
        const rbPick = poolAfterPearls[Math.floor(poolAfterPearls.length * 0.72)];
        if (rbPick && !rbPick.cell.specialTile) {
          rbPick.cell.specialTile = "rainbow";
          rbPick.cell.bonus = 1;
        }
      }

      const bCount = this._countBoardBubbles();
      const baseTarget = Math.max(250, bCount * 28);
      this.starThresholds = [Math.round(baseTarget * 0.45), baseTarget, Math.round(baseTarget * 1.6)];
      this.roundStartScore = this.score;

      this._syncGoalAndStarsHUD();
      this._updateTimerHUD(true);

      this.activeColor = this._pickNextColor(colorCount);
      this.nextColor = this._pickNextColor(colorCount);
      if (this.activeColor === this.nextColor) {
        const avail = this._getActiveColorsOnBoard();
        if (avail.length > 1) {
          this.nextColor = avail[(avail.indexOf(this.activeColor) + 1) % avail.length];
        }
      }

      if (this.mode === "playing" && !isEndless) {
        const missionMsg = this.roundGoalType === "pearls"
          ? this._t("missionPearlsCallout", { n: roundNum, p: this.pearlsTotal })
          : this.roundGoalType === "butterflies"
            ? this._t("missionButterfliesCallout", { n: roundNum, p: this.butterfliesTotal })
            : this._t("missionClearCallout", { n: roundNum });
        const missionCol = this.roundGoalType === "pearls"
          ? "#fbbf24"
          : this.roundGoalType === "butterflies"
            ? "#f472b6"
            : "#38bdf8";
        this.floatTexts.push({
          x: this.metrics.launcherX,
          y: this.metrics.height * 0.43,
          vy: -6,
          text: missionMsg,
          color: missionCol,
          fontSize: 22,
          isBanner: true,
          life: 1.65,
          maxLife: 1.65
        });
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

    _getCanvasPoint(e, refresh) {
      if (refresh || !this._canvasRect) {
        this._canvasRect = this.canvas.getBoundingClientRect();
      }
      return { x: e.clientX - this._canvasRect.left, y: e.clientY - this._canvasRect.top };
    }

    _onPointerDown(e) {
      if (this.mode !== "playing" || this.isPaused) return;
      this.sound.unlock();
      if (this.isAiming && this.activePointerId !== null) return;
      this.activePointerId = null;

      const pt = this._getCanvasPoint(e, true);
      const { nextX, nextY, powerX, powerY, launcherX, launcherY, radius } = this.metrics;

      // 1. Tap NEXT preview to swap / change shooter bubble color
      if (Math.hypot(pt.x - nextX, pt.y - nextY) <= radius * 1.65) {
        if (!this.shot) this._changeShooterColor();
        return;
      }

      // 2. Tap Power-Up orb to arm / disarm ready Power-Up
      if (Math.hypot(pt.x - powerX, pt.y - powerY) <= radius * 1.65) {
        if (!this.shot) this._togglePowerUpArm();
        return;
      }

      this.activePointerId = e.pointerId;
      this.pointerDownX = pt.x;
      this.pointerDownY = pt.y;
      this.pointerDownTime = performance.now();
      this.pointerDownOnLauncher = !this.shot && Math.hypot(pt.x - launcherX, pt.y - launcherY) <= radius * 1.25;

      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (_err) {}

      this.isAiming = true;
      this._lastAimPoint = pt;
      this._updateAimFromPoint(pt.x, pt.y, false, true);
    }

    _onPointerMove(e) {
      if (!this.isAiming) {
        if (e.pointerType === "mouse" && this.mode === "playing" && !this.isPaused) {
          const pt = this._getCanvasPoint(e, false);
          const { launcherX, launcherY, radius } = this.metrics;
          let dx = pt.x - launcherX;
          let dy = pt.y - launcherY;
          if (dy > -radius * 0.25) dy = -radius * 0.25;
          let angle = Math.atan2(dy, dx);
          if (angle > 0) angle = dx >= 0 ? MAX_AIM_ANGLE : MIN_AIM_ANGLE;
          this.aimAngle = Math.max(MIN_AIM_ANGLE, Math.min(MAX_AIM_ANGLE, angle));
        }
        return;
      }
      if (e.pointerId !== this.activePointerId) return;
      const pt = this._getCanvasPoint(e, false);
      this._lastAimPoint = pt;
      this._updateAimFromPoint(pt.x, pt.y, true, false);
    }

    _onPointerUp(e) {
      if (!this.isAiming || e.pointerId !== this.activePointerId) return;
      const pt = this._getCanvasPoint(e);
      const dragDist = Math.hypot(pt.x - this.pointerDownX, pt.y - this.pointerDownY);
      const elapsed = performance.now() - this.pointerDownTime;

      // Quick tap directly on the shooter bubble changes its color instead of firing!
      if (this.pointerDownOnLauncher && !this.shot && dragDist < 8 && elapsed < 240) {
        this.isAiming = false;
        this.aimCancelled = false;
        this.activePointerId = null;
        this._aimDirty = false;
        this._lastAimPoint = null;
        this.trajectory = null;
        try { this.canvas.releasePointerCapture(e.pointerId); } catch (_err) {}
        this._changeShooterColor();
        return;
      }

      this._updateAimFromPoint(pt.x, pt.y, false, true);
      const canFireNow = !this.aimCancelled && !this.shot && this.trajectory &&
        (this.trajectory.targetCell || this.activeSpecial === "fireball");
      const shouldQueue = !this.aimCancelled && !!this.shot;
      const queuedAngle = this.aimAngle;

      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      this._aimDirty = false;
      this._lastAimPoint = null;
      this._canvasRect = null;
      try { this.canvas.releasePointerCapture(e.pointerId); } catch (_err) {}

      if (canFireNow) {
        this._fireShot(this.trajectory);
      } else if (shouldQueue) {
        this.queuedShot = { angle: queuedAngle, time: performance.now() };
      }
      this.trajectory = null;
    }

    _onPointerCancel(e) {
      if (e.pointerId !== this.activePointerId) return;
      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      this._aimDirty = false;
      this._lastAimPoint = null;
      this._canvasRect = null;
      this.queuedShot = null;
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
        this.elRewardTitle.textContent = this._t("outOfSwapsTitle");
        this.elRewardDesc.textContent = this._t("outOfSwapsDesc");
        this.btnRewardWatch.textContent = this._t("watchAdSwaps");
      } else {
        const pName = this.readyPowerType.charAt(0).toUpperCase() + this.readyPowerType.slice(1);
        this.elRewardTitle.textContent = this._t("instantPowerTitle", { p: pName });
        this.elRewardDesc.textContent = this._t("instantPowerDesc", { p: pName });
        this.btnRewardWatch.textContent = this._t("watchAdPower", { p: pName.toUpperCase() });
      }
      this.btnRewardWatch.disabled = false;
      this.overlayReward.classList.remove("hidden");
    }

    _watchRewardedAd(rewardType, buttonEl, onGranted) {
      this.isWatchingRewardAd = true;
      const origText = buttonEl ? buttonEl.textContent : "";
      if (buttonEl) {
        buttonEl.disabled = true;
        buttonEl.textContent = this._t("loadingAd");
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
            const pos = this.cellToPhysicsXY(r, c);
            this._onCellRemoved(row[c], pos);
            this._spawnPopBurst(pos.x, pos.y, row[c].color);
            row[c] = null;
            hadAny = true;
          }
        }
        if (hadAny) clearedRows++;
      }

      this.ceilingSteps = Math.max(0, this.ceilingSteps - 2);
      if (this.customTimerSec > 0) {
        this.roundTimeLeft = Math.max(20, Math.min(this.roundTimeMax + 20, this.roundTimeLeft + 20));
      }
      this.dropTimer = this.dropIntervalSec;
      this.shotsUntilDrop = this.shotsPerDrop;
      this.nearDanger = false;

      this._detachFloatingBubbles();
      this._postShotCheck(true, false);
      this.sound.feverStart();
      this._triggerShake(0.22, 5.5);
      this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, this._t("calloutContinued"), "#10b981", 26, true);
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

    _updateAimFromPoint(px, py, allowTick, traceNow) {
      const { launcherX, launcherY, radius } = this.metrics;
      if (py > launcherY + radius * 1.35) {
        this.aimCancelled = true;
        this._aimDirty = false;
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

      if (allowTick && Math.abs(angle - this.lastTickAngle) >= 0.14) {
        this.lastTickAngle = angle;
        this.sound.aimTick(false);
      }

      if (traceNow !== false) {
        this.trajectory = this._traceShot(launcherX, launcherY, angle, this.activeSpecial === "fireball");
        this._aimDirty = false;
      } else {
        this._aimDirty = true;
      }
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
      const step = Math.max(4.0, radius * 0.34);

      let x = startX;
      let y = startY;
      let prevX = startX;
      let prevY = startY;
      let snapX = startX;
      let snapY = startY;
      let vx = Math.cos(angle);
      let vy = Math.sin(angle);

      const points = [{ x, y, bounce: false }];
      let bounces = 0;
      const maxSteps = 650;

      for (let s = 0; s < maxSteps; s++) {
        prevX = x;
        prevY = y;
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
            snapX = x;
            snapY = y;
            break;
          }

          x = wallX;
          y = hitY;
          if (!isFireball && this._hitsAnyBubble(x, y, hitDistSq)) {
            snapX = (prevX + x) * 0.5;
            snapY = (prevY + y) * 0.5;
            break;
          }

          vx = -vx;
          bounces++;
          points.push({ x, y, bounce: true });
          if (bounces > 4) {
            snapX = x;
            snapY = y;
            break;
          }
          continue;
        }

        if (nextY <= ceilY) {
          const ct = Math.abs(nextY - y) > 1e-6 ? Math.max(0, Math.min(1, (ceilY - y) / (nextY - y))) : 0;
          x = Math.max(minX, Math.min(maxX, x + (nextX - x) * ct));
          y = ceilY;
          snapX = x;
          snapY = y;
          break;
        }

        x = nextX;
        y = nextY;

        if (!isFireball && this._hitsAnyBubble(x, y, hitDistSq)) {
          snapX = (prevX + x) * 0.5;
          snapY = (prevY + y) * 0.5;
          break;
        }
        snapX = x;
        snapY = y;
      }

      const targetCell = isFireball ? null : this._findBestSnapCell(snapX, snapY);
      let willPop = false;
      if (targetCell) {
        const snapPos = this.cellToPhysicsXY(targetCell.r, targetCell.c);
        points.push({ x: snapPos.x, y: snapPos.y, bounce: false });
        willPop = this._wouldShotPopAt(targetCell.r, targetCell.c);
      } else {
        points.push({ x: snapX, y: snapY, bounce: false });
      }
      return { points, targetCell, willPop };
    }

    _wouldShotPopAt(r, c) {
      const previewSpecial = this.shot ? null : this.activeSpecial;
      if (previewSpecial) return true;
      const previewColor = this.shot ? this.nextColor : this.activeColor;
      const neighbors = this.getNeighbors(r, c);
      const matched = new Set();
      for (let i = 0; i < neighbors.length; i++) {
        const n = neighbors[i];
        const cell = this._getCell(n.r, n.c);
        if (!cell || cell.obstacle === "stone") continue;
        if (cell.specialTile === "rainbow" || cell.specialTile === "butterfly" || cell.specialTile === "pearl") {
          if (cell.specialTile === "rainbow") return true;
          continue;
        }
        if (cell.color === previewColor) {
          const grp = this._findColorCluster(n.r, n.c, previewColor);
          for (let j = 0; j < grp.length; j++) {
            matched.add(grp[j].r + "," + grp[j].c);
            if (matched.size >= 2) return true;
          }
        }
      }
      return matched.size >= 2;
    }

    _hitsAnyBubble(x, y, hitDistSq) {
      const { playLeft, playTop, radius, diameter, rowH } = this.metrics;
      const baseY = playTop + this.ceilingSteps * rowH + radius;
      const approxRow = Math.round((y - baseY) / rowH);
      const rStart = Math.max(0, approxRow - 2);
      const rEnd = Math.min(this.grid.length - 1, approxRow + 2);
      const pOff = this.parityOffset;

      for (let r = rStart; r <= rEnd; r++) {
        const row = this.grid[r];
        if (!row) continue;
        const startX = playLeft + (((r + pOff) & 1) === 1 ? diameter : radius);
        const cy = baseY + r * rowH;
        const dy = y - cy;
        const dySq = dy * dy;
        if (dySq > hitDistSq) continue;
        for (let c = 0; c < row.length; c++) {
          if (!row[c]) continue;
          const dx = x - (startX + c * diameter);
          if (dx * dx + dySq <= hitDistSq) return true;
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
      this.queuedShot = null;
      const pts = traj.points;
      const speed = Math.max(3600, this.metrics.height * 6.4);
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
        hadBounce: pts.some((p) => p.bounce),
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
        const hadBounce = !!s.hadBounce;
        const endX = s.x;
        const endY = s.y;
        const fHits = s.fireballHits;
        this.shot = null;
        this._resolveLanding(target, landedColor, landedSpecial, endX, endY, fHits, hadBounce);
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
          const pos = this.cellToPhysicsXY(r, c);
          if ((x - pos.x) ** 2 + (y - pos.y) ** 2 <= hitRadSq) {
            row[c] = null;
            shotObj.fireballHits++;
            this._onCellRemoved(cell, pos);
            this._spawnPopBurst(pos.x, pos.y, cell.color);
            this._addScore(35 * (this.feverShots > 0 ? 2 : 1));
          }
        }
      }
    }

    _onCellRemoved(cell, pos) {
      if (!cell || !cell.specialTile) return;
      if (cell.specialTile === "pearl") {
        this._freePearl(pos.x, pos.y);
      } else if (cell.specialTile === "butterfly") {
        this._freeButterfly(pos.x, pos.y);
      } else if (cell.specialTile === "time") {
        this._triggerTimeTileBonus(pos.x, pos.y);
      }
    }

    _freePearl(x, y) {
      this.pearlsFreed += 1;
      const gain = 250 * (this.feverShots > 0 ? 2 : 1);
      this._addScore(gain);
      this.sound.pearlFree();
      this._spawnPopBurst(x, y, 1);
      this._spawnFloatText(x, y - 10, this._t("calloutPearl"), "#fbbf24", 19, true);
      this._syncGoalAndStarsHUD();
    }

    _freeButterfly(x, y) {
      this.butterfliesFreed += 1;
      const gain = 280 * (this.feverShots > 0 ? 2 : 1);
      this._addScore(gain);
      if (typeof this.sound.butterflyFree === "function") {
        this.sound.butterflyFree();
      } else {
        this.sound.pearlFree();
      }
      this._spawnPopBurst(x, y, 4);
      this._spawnFloatText(x, y - 12, this._t("calloutButterfly"), "#f472b6", 19, true);

      const wingPalettes = [
        ["#f43f5e", "#fbbf24"],
        ["#a855f7", "#38bdf8"],
        ["#ec4899", "#fde047"]
      ];
      const wp = wingPalettes[this.butterfliesFreed % wingPalettes.length];
      this.flyingButterflies.push({
        x,
        y,
        baseX: x,
        vy: -115 - Math.random() * 25,
        swayAmp: 16 + Math.random() * 12,
        swayFreq: 4.5 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        size: Math.max(10, this.metrics.radius * 0.78),
        primaryCol: wp[0],
        accentCol: wp[1],
        sparkleCd: 0.08,
        life: 2.1,
        maxLife: 2.1
      });
      this._syncGoalAndStarsHUD();
    }

    _triggerTimeTileBonus(x, y) {
      this.sound.timeBonus();
      this.roundTimeLeft = Math.min(this.roundTimeMax + 8, this.roundTimeLeft + 8);
      this._updateTimerHUD(true);
      if (this.customTimerSec > 0) {
        this._spawnFloatText(x, y - 10, this._t("calloutTimePlus"), "#06b6d4", 19, true);
      } else {
        this.ceilingSteps = Math.max(0, this.ceilingSteps - 1);
        this._addScore(150);
        this._spawnFloatText(x, y - 10, this._t("calloutTimeAuto"), "#06b6d4", 19, true);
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
          const pos = this.cellToPhysicsXY(r, c);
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

    _resolveLanding(targetCell, color, special, endX, endY, fireballHits, hadBounce) {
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

      let r = targetCell.r;
      let c = targetCell.c;
      if (r < 0 || r >= MAX_ROWS || c < 0 || c >= this.colsInRow(r) || this._getCell(r, c)) {
        const fallback = this._findBestSnapCell(endX, endY);
        if (!fallback) {
          this._advanceShooterQueue(true);
          return;
        }
        r = fallback.r;
        c = fallback.c;
      }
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
              this._onCellRemoved(cell, pos);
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
            this._onCellRemoved(cell, pos);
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
          if (nCell.specialTile === "pearl" || nCell.specialTile === "butterfly") {
            toPop.set(n.r + "," + n.c, n);
            continue;
          }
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
          this._onCellRemoved(cell, pos);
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

      // Expand any popped on-board Rainbow Wildcard tile to also burst its immediate non-stone neighbors!
      const adjacentRainbowPop = [];
      let touchesOnBoardRainbow = false;
      for (let i = 0; i < cluster.length; i++) {
        const cc = this._getCell(cluster[i].r, cluster[i].c);
        if (cc && cc.specialTile === "rainbow") {
          touchesOnBoardRainbow = true;
          this.getNeighbors(cluster[i].r, cluster[i].c).forEach((rn) => adjacentRainbowPop.push(rn));
        }
      }

      if (cluster.length >= 3 || (touchesOnBoardRainbow && cluster.length >= 2)) {
        this.comboCount += 1;
        this.comboStreak += 1;
        this.powerCharge = Math.min(this.powerChargeMax, this.powerCharge + 1);

        const clusterMap = new Map();
        cluster.forEach((it) => clusterMap.set(it.r + "," + it.c, it));
        adjacentRainbowPop.forEach((rn) => {
          const rc = this._getCell(rn.r, rn.c);
          if (rc && rc.obstacle !== "stone") clusterMap.set(rn.r + "," + rn.c, rn);
        });
        const finalCluster = Array.from(clusterMap.values());

        let starMult = 1;
        let crackedIce = 0;

        // Pop matching cluster (Ice bubbles in cluster crack instead of instant pop!)
        for (let i = 0; i < finalCluster.length; i++) {
          const item = finalCluster[i];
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
            this._onCellRemoved(cell, pos);
            this._spawnPopBurst(pos.x, pos.y, cell.color);
          }
        }

        // Crack adjacent Ice bubbles and free adjacent Golden Pearls!
        for (let i = 0; i < finalCluster.length; i++) {
          const neighbors = this.getNeighbors(finalCluster[i].r, finalCluster[i].c);
          for (let j = 0; j < neighbors.length; j++) {
            const n = neighbors[j];
            const nCell = this._getCell(n.r, n.c);
            if (!nCell) continue;
            if (nCell.obstacle === "ice") {
              nCell.obstacle = null;
              nCell.popAnim = 1.0;
              crackedIce++;
              const pos = this.cellToXY(n.r, n.c);
              this._spawnIceShards(pos.x, pos.y);
            } else if (nCell.specialTile === "pearl" || nCell.specialTile === "butterfly") {
              const pos = this.cellToXY(n.r, n.c);
              this.grid[n.r][n.c] = null;
              this._onCellRemoved(nCell, pos);
            }
          }
        }
        if (crackedIce > 0) this.sound.iceCrack();

        const dropped = this._detachFloatingBubbles();
        if (dropped.length >= 4) {
          this.powerCharge = Math.min(this.powerChargeMax, this.powerCharge + 1);
        }

        const comboMult = 1 + (this.comboCount - 1) * 0.25;
        const bankMult = hadBounce ? 2 : 1;
        const popPoints = Math.round(finalCluster.length * 20 * comboMult * starMult * feverMult * bankMult);
        this._addScore(popPoints);

        // Reward fast combos / Endless clears when a custom timer is active
        if (this.customTimerSec > 0) {
          if (this.gameMode === "endless") {
            const extraSec = this.comboCount >= 2 ? 6 : 4;
            this.roundTimeLeft = Math.min(this.roundTimeMax + 15, this.roundTimeLeft + extraSec);
          } else if (this.comboCount >= 2 || dropped.length >= 4) {
            this.roundTimeLeft = Math.min(this.roundTimeMax + 15, this.roundTimeLeft + 3);
          } else {
            this.roundTimeLeft = Math.min(this.roundTimeMax + 15, this.roundTimeLeft + 1.5);
          }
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
          this._spawnDiamondShower(28, "rgba(251, 191, 36, 1)");
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.38, "FEVER x2!", "#f59e0b", 32, true);
          global.BubbleBridge.onCombo();
        } else if (hadBounce) {
          this.sound.bankShot();
          this._spawnDiamondShower(14, "rgba(56, 189, 248, 1)");
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.40, this._t("calloutBankShot"), "#f59e0b", 26, true);
        } else if (dropped.length >= 5) {
          this._spawnDiamondShower(22, "rgba(244, 114, 182, 1)");
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, this._t("calloutBigDrop"), "#f59e0b", 28, true);
          this._triggerShake(0.22, 5.5);
        } else if (this.comboCount >= 2) {
          this._spawnDiamondShower(16, "rgba(167, 139, 250, 1)");
          const cText = this.comboCount >= 3 ? `${this._t("calloutDazzling")} x${this.comboCount}` : `COMBO x${this.comboCount}!`;
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.42, cText, "#a855f7", 27, true);
          this._triggerShake(0.18, 4);
        } else if (finalCluster.length >= 5) {
          this._spawnFloatText(this.metrics.launcherX, this.metrics.height * 0.44, this._t("calloutNice"), "#10b981", 26, true);
        }

        this.sound.pop(finalCluster.length, this.comboCount);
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
      if (this.isAiming && !this.aimCancelled) {
        this.trajectory = this._traceShot(this.metrics.launcherX, this.metrics.launcherY, this.aimAngle, this.activeSpecial === "fireball");
        this._aimDirty = false;
      }
      this._checkDangerAndGameOver();
    }

    _dropAllRemainingStones() {
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (cell && cell.obstacle === "stone") {
            const pos = this.cellToPhysicsXY(r, c);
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

    _dropAllRemainingBubbles(triggerTileEffects) {
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (!cell) continue;
          const pos = this.cellToPhysicsXY(r, c);
          this.fallingBubbles.push({
            color: cell.color,
            obstacle: cell.obstacle,
            bonus: cell.bonus,
            specialTile: cell.specialTile,
            x: pos.x,
            y: pos.y,
            vx: (Math.random() - 0.5) * 160,
            vy: -100 - Math.random() * 90,
            scale: 1,
            alpha: 1
          });
          if (triggerTileEffects) {
            this._onCellRemoved(cell, pos);
          }
          row[c] = null;
        }
      }
    }

    _isStageCollectGoalMet() {
      if (this.roundGoalType === "pearls") return this.pearlsFreed >= this.pearlsTotal && this.pearlsTotal > 0;
      if (this.roundGoalType === "butterflies") return this.butterfliesFreed >= this.butterfliesTotal && this.butterfliesTotal > 0;
      return false;
    }

    _postShotCheck(_didClear, consumedNormalBubble) {
      // If Pearl or Butterfly rescue goal is complete, drop remaining board into multiplier buckets & win!
      if (this._isStageCollectGoalMet() && this.mode === "playing") {
        this._dropAllRemainingBubbles(false);
        this._handleStageClear();
        return;
      }

      // Prevent soft-lock if only non-colored tiles (stone / rainbow / stranded collectible) remain
      if (this._countBoardBubbles() > 0 && this._getActiveColorsOnBoard().length === 0) {
        this._dropAllRemainingStones();
        this._detachFloatingBubbles();
        if (this._isStageCollectGoalMet() && this.mode === "playing") {
          this._dropAllRemainingBubbles(false);
          this._handleStageClear();
          return;
        }
        if (this._countBoardBubbles() > 0) {
          this._dropAllRemainingBubbles(true);
        }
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

      if (this.mode === "playing" && !this.shot && this.queuedShot) {
        const queued = this.queuedShot;
        this.queuedShot = null;
        if (performance.now() - queued.time <= 800) {
          const nextTraj = this._traceShot(
            this.metrics.launcherX,
            this.metrics.launcherY,
            queued.angle,
            this.activeSpecial === "fireball"
          );
          if (nextTraj && (nextTraj.targetCell || this.activeSpecial === "fireball")) {
            this.aimAngle = queued.angle;
            this._fireShot(nextTraj);
          }
        }
      }

      if (this.isAiming && !this.aimCancelled) {
        this._aimDirty = true;
      }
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
          if (cell && cell.obstacle !== "stone" && cell.specialTile !== "pearl" && cell.specialTile !== "butterfly" && (cell.color === color || cell.specialTile === "rainbow")) {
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
            const pos = this.cellToPhysicsXY(r, c);
            this.fallingBubbles.push({
              color: cell.color,
              obstacle: cell.obstacle,
              bonus: cell.bonus,
              specialTile: cell.specialTile,
              x: pos.x,
              y: pos.y,
              vx: (Math.random() - 0.5) * 150,
              vy: -95 - Math.random() * 85,
              scale: 1,
              alpha: 1
            });
            this._onCellRemoved(cell, pos);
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
      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      this.queuedShot = null;
      this._aimDirty = false;
      this._lastAimPoint = null;
      this._canvasRect = null;
      this.trajectory = null;
      const completedRound = this.round;
      const nextRoundNum = completedRound + 1;
      const timeBonus = this.customTimerSec > 0
        ? Math.max(0, Math.ceil(this.roundTimeLeft)) * 15
        : Math.max(0, Math.round((90 - Math.min(90, this.roundElapsedSec)) * 5));
      const bonus = 500 * completedRound + timeBonus;
      this.lastStageBonus = bonus;
      this.doubleBonusClaimed = false;
      this._addScore(bonus);

      // Persist unlocked next round & cumulative score immediately so progress is never lost on exit
      if (this.gameMode === "stage") {
        this.savedStageRound = nextRoundNum;
        this._saveInt(STORAGE_KEYS.currentStageRound, this.savedStageRound);
        if (nextRoundNum > this.bestRound) {
          this.bestRound = nextRoundNum;
          this._saveInt(STORAGE_KEYS.bestRound, this.bestRound);
        }
        this.savedStageScore = this.score;
        this._saveInt(STORAGE_KEYS.currentStageScore, this.savedStageScore);
      }

      // Award 1-3 Stars, save per-round Star Map & update 3-Round Gift Chest counter
      const earnedStars = Math.max(1, this._getRoundStars());
      if (this.gameMode === "stage") {
        const prevBestStars = this.roundStars[completedRound] || 0;
        if (earnedStars > prevBestStars) {
          this.roundStars[completedRound] = earnedStars;
          this._saveRoundStarsMap();
        }
      }
      this.totalStars += earnedStars;
      this.luxuryFrame = this._computeLuxuryFrame();
      this._saveInt(STORAGE_KEYS.totalStars, this.totalStars);
      if (this.elClearStars) {
        this.elClearStars.textContent = "★".repeat(earnedStars) + "☆".repeat(3 - earnedStars);
      }

      // Launch celebratory Victory Bubble Fountain & Diamond Shower!
      this._spawnVictoryFountain(6);
      this._spawnDiamondShower(26, "rgba(251, 191, 36, 1)");

      this.roundsSinceGift += 1;
      this._saveInt(STORAGE_KEYS.roundsSinceGift, this.roundsSinceGift);
      if (this.btnOpenGift) {
        const showGift = this.roundsSinceGift >= 3;
        this.btnOpenGift.classList.toggle("hidden", !showGift);
        this.btnOpenGift.classList.remove("is-opened");
        this.btnOpenGift.disabled = false;
        if (this.lblOpenGift) {
          this.lblOpenGift.textContent = this._t("giftBoxBtn");
        } else {
          this.btnOpenGift.textContent = this._t("giftBoxBtn");
        }
      }

      this.sound.stageClear();
      const praiseText = global.BubbleI18n
        ? global.BubbleI18n.getRoundPraise(completedRound, this.playerName)
        : this._t("calloutStageClear");

      // Explosive celebration + multi-wave fireworks show!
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
        life: 1.85,
        maxLife: 1.85
      });
      this.popRings.push(
        { x: cx, y: cy, startR: 16, endR: this.metrics.playWidth * 0.52, color: "#fbbf24", life: 0.55, maxLife: 0.55 },
        { x: cx, y: cy, startR: 10, endR: this.metrics.playWidth * 0.36, color: "#ff3855", life: 0.40, maxLife: 0.40 }
      );
      this._triggerShake(0.26, 6);
      this._spawnConfettiBurst(cx, cy, 56);

      // Schedule 3 extra celebratory firework bursts across the sky
      const fwSpots = [
        { delay: 350,  x: this.metrics.playLeft + this.metrics.playWidth * 0.26, y: this.metrics.height * 0.28, count: 38, col: "#38bdf8" },
        { delay: 800,  x: this.metrics.playLeft + this.metrics.playWidth * 0.74, y: this.metrics.height * 0.30, count: 38, col: "#c084fc" },
        { delay: 1250, x: cx, y: this.metrics.height * 0.25, count: 52, col: "#fbbf24" }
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

      if (this.elClearPraise) {
        this.elClearPraise.textContent = praiseText;
        this.elClearPraise.classList.remove("hidden");
      }
      this.elClearTitle.textContent = this._t("roundComplete", { n: completedRound });
      this.elClearBonus.textContent = this._t("stageTimeBonus", { n: bonus.toLocaleString() });
      this.elClearScore.textContent = this.score.toLocaleString();
      this.elClearNextRound.textContent = this._t("roundLabel", { n: nextRoundNum });
      this.btnDoubleBonus.disabled = false;
      this.btnDoubleBonus.textContent = this._t("watchAd2x", { n: bonus.toLocaleString() });

      const delayMs = 1200;
      this._stageClearTimer = setTimeout(() => {
        if (this.mode === "stage_clear") {
          this.elClearScore.textContent = this.score.toLocaleString();
          this.overlayStageClear.classList.remove("hidden");
        }
      }, delayMs);
    }

    _spawnVictoryFountain(count) {
      const { launcherX, bucketY, radius } = this.metrics;
      const n = Math.max(3, count || 6);
      for (let i = 0; i < n; i++) {
        const frac = n > 1 ? i / (n - 1) - 0.5 : 0;
        this.fallingBubbles.push({
          color: i % this.palette.length,
          obstacle: null,
          bonus: 1,
          specialTile: null,
          x: launcherX + frac * radius * 2.2,
          y: bucketY - radius * 0.6,
          vx: frac * 260 + (Math.random() - 0.5) * 32,
          vy: -530 - Math.random() * 120,
          scale: 0.94,
          alpha: 1
        });
      }
    }

    _handleGameOver(reasonText) {
      this.mode = "game_over";
      this.isAiming = false;
      this.aimCancelled = false;
      this.activePointerId = null;
      this.queuedShot = null;
      this._aimDirty = false;
      this._lastAimPoint = null;
      this._canvasRect = null;
      this.trajectory = null;
      this.sound.gameOver();
      this._triggerShake(0.28, 7);

      const bestVal = this.gameMode === "endless" ? this.endlessBest : this.bestScore;
      this.elOverScore.textContent = this.score.toLocaleString();
      this.elOverBest.textContent = bestVal.toLocaleString();
      this.elOverThirdLabel.textContent = this.gameMode === "endless" ? this._t("wave") : this._t("round");
      this.elOverRound.textContent = String(this.round);
      this.elOverNewBest.classList.toggle("hidden", !this.beatBestThisRun);
      if (this.elOverReason) {
        this.elOverReason.textContent = reasonText || this._t("reasonDanger");
      }
      if (this.btnReviveAd) {
        this.btnReviveAd.classList.toggle("hidden", this.reviveUsedThisRun);
        this.btnReviveAd.disabled = false;
        this.btnReviveAd.textContent = this._t("watchAdContinue");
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
      this._syncGoalAndStarsHUD();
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
      const activeStageRound = Math.max(1, this.savedStageRound || 1);
      if (this.gameMode === "endless") {
        this.elStartBestScore.textContent = this.endlessBest.toLocaleString();
        this.elStartSecondLabel.textContent = this._t("topWave");
        this.elStartBestRound.textContent = String(this.endlessWavesBest);
        if (this.elStageRoundPicker) this.elStageRoundPicker.classList.add("hidden");
        if (this.btnPlay) this.btnPlay.textContent = this._t("playNow");
      } else {
        this.elStartBestScore.textContent = this.bestScore.toLocaleString();
        this.elStartSecondLabel.textContent = this._t("topRound");
        this.elStartBestRound.textContent = String(this.bestRound);
        if (this.elStageRoundPicker) {
          this.elStageRoundPicker.classList.remove("hidden");
        }
        const worldInfo = this._worldForRound(activeStageRound);
        if (this.elStartWorldBadge) {
          this.elStartWorldBadge.textContent = this._t(worldInfo.labelKey);
        }
        if (this.elStartCurrentRound) {
          this.elStartCurrentRound.textContent = this._t("roundLabel", { n: activeStageRound });
        }
        this._renderStarRoad(activeStageRound);
        if (this.btnRoundPrev) {
          this.btnRoundPrev.disabled = activeStageRound <= 1;
        }
        if (this.btnRoundNext) {
          this.btnRoundNext.disabled = activeStageRound >= this.bestRound;
        }
        if (this.btnPlay) {
          this.btnPlay.textContent = activeStageRound > 1
            ? `${this._t("playNow")} • ${this._t("roundLabel", { n: activeStageRound })}`
            : this._t("playNow");
        }
      }
      if (this.elStartTotalStars) {
        this.elStartTotalStars.textContent = `${this.totalStars} ★`;
      }
      this._syncLuxuryFrameUI();
      this._syncDailyStreakUI();
    }

    _renderStarRoad(activeStageRound) {
      if (!this.elStarRoad) return;
      this.elStarRoad.innerHTML = "";
      const maxVisible = 5;
      const startR = Math.max(1, Math.min(activeStageRound - 2, Math.max(1, this.bestRound - 3)));
      for (let i = 0; i < maxVisible; i++) {
        const r = startR + i;
        const unlocked = r <= this.bestRound;
        const stars = Math.min(3, Math.max(0, this.roundStars[r] || 0));
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "star-node" +
          (r === activeStageRound ? " is-current" : "") +
          (!unlocked ? " is-locked" : "");
        btn.disabled = !unlocked;
        const starStr = unlocked ? ("★".repeat(stars) + "☆".repeat(3 - stars)) : "🔒";
        btn.innerHTML = `<span class="star-node-num">${r}</span><span class="star-node-stars">${starStr}</span>`;
        if (unlocked) {
          btn.addEventListener("click", () => {
            this.sound.unlock();
            this.sound.swap();
            this._selectStageRound(r);
          });
        }
        this.elStarRoad.appendChild(btn);
      }
    }

    _todayDateKey(offsetDays) {
      const d = new Date(Date.now() + (offsetDays || 0) * 86400000);
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    _syncDailyStreakUI() {
      if (!this.btnClaimDaily || !this.elDailyStreakLabel) return;
      const today = this._todayDateKey(0);
      const claimedToday = this.lastClaimDate === today;
      const yesterday = this._todayDateKey(-1);
      const displayDay = claimedToday
        ? Math.max(1, this.streakDays)
        : (this.lastClaimDate === yesterday ? (this.streakDays % 7) + 1 : 1);
      this.elDailyStreakLabel.textContent = this._t("dailyStreakLabel", { d: displayDay });
      this.btnClaimDaily.disabled = claimedToday;
      this.btnClaimDaily.textContent = claimedToday
        ? this._t("dailyClaimed", { d: displayDay })
        : this._t("dailyClaimBtn", { d: displayDay });
    }

    _claimDailyBonus() {
      const today = this._todayDateKey(0);
      if (this.lastClaimDate === today) return;
      const yesterday = this._todayDateKey(-1);
      const nextDay = this.lastClaimDate === yesterday ? (this.streakDays % 7) + 1 : 1;
      this.streakDays = nextDay;
      this.lastClaimDate = today;
      this._saveInt(STORAGE_KEYS.streakDays, this.streakDays);
      this._saveString(STORAGE_KEYS.lastClaimDate, today);

      const swapsBoost = 2 + Math.min(3, Math.floor(nextDay / 2));
      const powerBoost = nextDay >= 3 ? POWER_CYCLE[nextDay % POWER_CYCLE.length] : null;
      this.pendingStartBoost = { swaps: swapsBoost, power: powerBoost, bonus: nextDay * 50 };
      this.sound.giftOpen();
      this._syncDailyStreakUI();
    }

    _claimStageGiftBox() {
      this.giftClaimedThisStage = true;
      this.roundsSinceGift = 0;
      this._saveInt(STORAGE_KEYS.roundsSinceGift, 0);
      const roll = this.round % 3;
      let msg;
      if (roll === 0) {
        this.pendingStartBoost = { swaps: 3, power: "bomb", bonus: 0 };
        msg = this._t("giftClaimedSwaps");
      } else if (roll === 1) {
        this.pendingStartBoost = { swaps: 2, power: "rainbow", bonus: 0 };
        msg = this._t("giftClaimedRainbow");
      } else {
        this._addScore(400);
        if (this.gameMode === "stage") {
          this.savedStageScore = this.score;
          this._saveInt(STORAGE_KEYS.currentStageScore, this.savedStageScore);
        }
        msg = this._t("giftClaimedScore");
      }
      if (this.btnOpenGift) {
        this.btnOpenGift.disabled = true;
        this.btnOpenGift.classList.add("is-opened");
        if (this.lblOpenGift) {
          this.lblOpenGift.textContent = msg;
        } else {
          this.btnOpenGift.textContent = msg;
        }
      }
      this.sound.giftOpen();
      this._spawnDiamondShower(22, "rgba(236, 72, 153, 1)");
      this._spawnConfettiBurst();
    }

    _getRoundStars() {
      const gained = Math.max(0, this.score - this.roundStartScore);
      if (gained >= this.starThresholds[2]) return 3;
      if (gained >= this.starThresholds[1]) return 2;
      if (gained >= this.starThresholds[0]) return 1;
      return 0;
    }

    _syncGoalAndStarsHUD() {
      if (this.elGoalPill) {
        if (this.roundGoalType === "pearls") {
          this.elGoalPill.classList.remove("hidden");
          this.elGoalPill.textContent = `🦪 ${Math.min(this.pearlsFreed, this.pearlsTotal)}/${this.pearlsTotal}`;
        } else if (this.roundGoalType === "butterflies") {
          this.elGoalPill.classList.remove("hidden");
          this.elGoalPill.textContent = `🦋 ${Math.min(this.butterfliesFreed, this.butterfliesTotal)}/${this.butterfliesTotal}`;
        } else {
          this.elGoalPill.classList.add("hidden");
        }
      }
      if (this.elHudStars) {
        const st = this._getRoundStars();
        this.elHudStars.textContent = "★".repeat(st) + "☆".repeat(3 - st);
        this.elHudStars.classList.toggle("has-stars", st > 0);
      }
    }

    _syncTimerPickerUI() {
      this._syncTimerSubText();
      if (this.btnTimerAuto) {
        this.btnTimerAuto.classList.toggle("is-active", this.customTimerSec === 0);
      }
      this.timerPresetBtns.forEach((b) => {
        const sec = parseInt(b.getAttribute("data-sec"), 10);
        b.classList.toggle("is-active", this.customTimerSec > 0 && sec === this.customTimerSec);
      });
      if (this.inputCustomSec) {
        const cur = this.customTimerSec > 0 ? this.customTimerSec : this._getDifficulty().roundTimeSec;
        this.inputCustomSec.value = String(cur);
      }
    }

    _stepCustomSec(delta) {
      if (!this.inputCustomSec) return;
      const parsed = parseInt(this.inputCustomSec.value, 10);
      const fallback = this.customTimerSec > 0 ? this.customTimerSec : this._getDifficulty().roundTimeSec;
      const base = Number.isFinite(parsed) ? parsed : fallback;
      const next = Math.max(10, Math.min(600, base + delta));
      this.inputCustomSec.value = String(next);
      this.sound.aimTick(false);
    }

    _applyCustomTimer(sec) {
      const clean = sec > 0 ? Math.max(10, Math.min(600, Math.round(sec))) : 0;
      this.customTimerSec = clean;
      this._saveInt(STORAGE_KEYS.customTimerSec, clean);
      const diff = this._getDifficulty();
      this.roundTimeMax = clean > 0 ? clean : diff.roundTimeSec;
      this.roundTimeLeft = this.roundTimeMax;
      this.roundElapsedSec = 0;
      this.dropIntervalSec = this._computeDropIntervalSec(this.round);
      this.dropTimer = this.dropIntervalSec > 0 ? this.dropIntervalSec + 1.5 : 0;
      this._syncTimerPickerUI();
      this._updateTimerHUD(true);
      if (this.overlayTimer) this.overlayTimer.classList.add("hidden");
    }

    _updateTimerHUD(force) {
      if (!this.elTimerPill) return;
      const isCustom = this.customTimerSec > 0;
      const secs = Math.max(0, Math.ceil(this.roundTimeLeft));
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      const secStr = rem < 10 ? "0" + rem : String(rem);
      const txt = `⏱ ${mins}:${secStr}`;
      const urgent = isCustom && this.mode === "playing" && this.roundTimeLeft <= 10.0;

      if (force || txt !== this._lastTimerHudStr) {
        this._lastTimerHudStr = txt;
        this.elTimerPill.textContent = txt;
      }
      if (force || isCustom !== this._lastTimerHudCustom) {
        this._lastTimerHudCustom = isCustom;
        this.elTimerPill.classList.toggle("is-custom", isCustom);
        if (this.btnChooseTime) this.btnChooseTime.classList.toggle("is-custom-active", isCustom);
      }
      if (force || urgent !== this._lastTimerHudUrgent) {
        this._lastTimerHudUrgent = urgent;
        this.elTimerPill.classList.toggle("is-urgent", urgent);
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
      if (this.overlayPause) this.overlayPause.classList.add("hidden");
      if (this.overlayTimer) this.overlayTimer.classList.add("hidden");
      if (this.overlaySettings) this.overlaySettings.classList.add("hidden");
    }

    /* ========================================================================
       Visual Effects
       ======================================================================== */

    _pushParticle(p) {
      if (this.particles.length >= 95) {
        this.particles.splice(0, this.particles.length - 94);
      }
      this.particles.push(p);
    }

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
        this._pushParticle({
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
        this._pushParticle({
          x, y,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 30,
          size: 2.8 + Math.random() * 2.5,
          color: i % 2 === 0 ? "#e0f7ff" : "#7dd3fc",
          highlight: true, gravity: 420,
          life: 0.36 + Math.random() * 0.18, maxLife: 0.54
        });
      }
    }

    _spawnDiamondShower(count, auroraColor) {
      this.auroraFlash = 1.0;
      if (auroraColor) this.auroraColor = auroraColor;
      const { playLeft, playWidth, playTop } = this.metrics;
      const cols = ["#ffffff", "#fef08a", "#bae6fd", "#f9a8d4", "#ddd6fe"];
      const n = Math.max(8, count || 18);
      for (let i = 0; i < n; i++) {
        this.particles.push({
          x: playLeft + Math.random() * playWidth,
          y: playTop + Math.random() * 24,
          vx: (Math.random() - 0.5) * 90,
          vy: 120 + Math.random() * 190,
          gravity: 160,
          size: 4.0 + Math.random() * 4.5,
          color: cols[i % cols.length],
          star: true,
          life: 0.65 + Math.random() * 0.45,
          maxLife: 1.1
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
        this._pushParticle({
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

      if (this.isAiming && !this.aimCancelled && this._aimDirty) {
        this.trajectory = this._traceShot(
          this.metrics.launcherX,
          this.metrics.launcherY,
          this.aimAngle,
          this.activeSpecial === "fireball"
        );
        this._aimDirty = false;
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
      if (this.auroraFlash > 0) this.auroraFlash = Math.max(0, this.auroraFlash - dt * 1.45);

      // Smart Timer: Auto mode (customTimerSec === 0) NEVER ends the game; Custom timer counts down & ends at 0!
      const themeModalOpen = this.overlayThemes && !this.overlayThemes.classList.contains("hidden");
      const langModalOpen = this.overlayLang && !this.overlayLang.classList.contains("hidden");
      const rewardModalOpen = this.overlayReward && !this.overlayReward.classList.contains("hidden");
      const pauseModalOpen = this.overlayPause && !this.overlayPause.classList.contains("hidden");
      const timerModalOpen = this.overlayTimer && !this.overlayTimer.classList.contains("hidden");
      const settingsModalOpen = this.overlaySettings && !this.overlaySettings.classList.contains("hidden");
      const isActivePlay = this.mode === "playing" && !this.isPaused && !pauseModalOpen && !timerModalOpen && !settingsModalOpen && !themeModalOpen && !langModalOpen && !rewardModalOpen && !this.isWatchingRewardAd && !this._fullscreenAdActive;

      if (isActivePlay) {
        this.roundElapsedSec += dt;
        const prevSec = Math.ceil(this.roundTimeLeft);
        this.roundTimeLeft = Math.max(0, this.roundTimeLeft - dt);
        const curSec = Math.ceil(this.roundTimeLeft);

        if (this.customTimerSec > 0) {
          if (curSec !== prevSec && curSec >= 1 && curSec <= 5) {
            this.sound.timerTick(curSec === 1);
          }
          if (this.roundTimeLeft <= 0) {
            this._updateTimerHUD(true);
            this._handleGameOver(this._t("reasonTime"));
            return;
          }
        } else if (this.roundTimeLeft <= 0) {
          this.roundTimeLeft = this.roundTimeMax > 0 ? this.roundTimeMax : 60;
        }
        this._updateTimerHUD(false);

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

      if (this.shot && !this.isPaused && !timerModalOpen && !pauseModalOpen && !settingsModalOpen) this._updateShot(dt);

      // Falling bubbles -> land in x2 / x3 / x5 multiplier buckets!
      const { playLeft, playRight, radius, bucketY } = this.metrics;
      for (let i = this.fallingBubbles.length - 1; i >= 0; i--) {
        const fb = this.fallingBubbles[i];
        fb.vy += 1650 * dt;
        fb.x += fb.vx * dt;
        fb.y += fb.vy * dt;

        if (fb.x < playLeft + radius) {
          fb.x = playLeft + radius;
          fb.vx = Math.abs(fb.vx) * 0.72;
        } else if (fb.x > playRight - radius) {
          fb.x = playRight - radius;
          fb.vx = -Math.abs(fb.vx) * 0.72;
        }

        if (fb.y >= bucketY && fb.vy > 0) {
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
            if (this.mode === "stage_clear" && this.gameMode === "stage") {
              this.savedStageScore = this.score;
              this._saveInt(STORAGE_KEYS.currentStageScore, this.savedStageScore);
              if (this.elClearScore) this.elClearScore.textContent = this.score.toLocaleString();
            }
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

      for (let i = this.flyingButterflies.length - 1; i >= 0; i--) {
        const bf = this.flyingButterflies[i];
        bf.life -= dt;
        if (bf.life <= 0) {
          this.flyingButterflies.splice(i, 1);
          continue;
        }
        const elapsed = bf.maxLife - bf.life;
        bf.y += bf.vy * dt;
        bf.x = bf.baseX + Math.sin(elapsed * bf.swayFreq + bf.phase) * bf.swayAmp;
        bf.sparkleCd -= dt;
        if (bf.sparkleCd <= 0) {
          bf.sparkleCd = 0.09;
          this.particles.push({
            x: bf.x + (Math.random() - 0.5) * 10,
            y: bf.y + 6,
            vx: (Math.random() - 0.5) * 35,
            vy: 18 + Math.random() * 25,
            gravity: 40,
            size: 3.4,
            color: bf.accentCol,
            isStar: true,
            life: 0.45,
            maxLife: 0.45
          });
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
      requestAnimationFrame(this._loop);
      try {
        const dt = Math.min(0.05, Math.max(0.001, (nowMs - this._lastFrameTime) / 1000));
        this._lastFrameTime = nowMs;
        this._update(dt);
        this.renderer.render(this, nowMs / 1000);
      } catch (err) {
        if (typeof console !== "undefined" && console.error) {
          console.error("Game loop frame error:", err);
        }
      }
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
