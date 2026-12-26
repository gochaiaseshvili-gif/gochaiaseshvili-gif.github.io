// Core 60 FPS Physics, Juice, VFX Systems, Missions, Save System & Input Controller
(function (global) {
  const T = global.SCQLevels.TILE_SIZE; // 40
  const SAVE_KEY = "scq_progress_v1";

  const GRAVITY = 1650;
  const MOVE_ACCEL = 1950;
  const MOVE_FRICTION = 1750;
  const MAX_SPEED = 225;
  const JUMP_VEL_SMALL = -665;
  const JUMP_VEL_BIG = -710;
  const SPRING_VEL = -880;
  const LOGICAL_H = 560;
  const MAX_PARTICLES = 240;

  const CONFETTI_COLORS = ["#facc15", "#4ade80", "#38bdf8", "#f472b6", "#fb923c", "#c084fc", "#ffffff"];

  class Game {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");

      // DOM References
      this.elLevelBadge = document.getElementById("hud-level");
      this.elCoinBadge = document.getElementById("hud-coins");
      this.elCoinCount = document.getElementById("coin-count");
      this.elPowerBadge = document.getElementById("hud-power");
      this.elPowerText = document.getElementById("power-indicator");
      this.elKeyPill = document.getElementById("key-indicator");
      this.elMissionBar = document.getElementById("hud-mission");
      this.elMissionText = document.getElementById("mission-text");

      this.overlayMenu = document.getElementById("overlay-menu");
      this.overlayWin = document.getElementById("overlay-win");
      this.overlayFail = document.getElementById("overlay-fail");

      this.elMenuTotalCoins = document.getElementById("menu-total-coins");
      this.elMenuCleared = document.getElementById("menu-cleared-count");
      this.elLevelGrid = document.getElementById("level-grid");
      this.btnPlayCurrent = document.getElementById("btn-play-current");

      this.elWinTitle = document.getElementById("win-title");
      this.elWinSubtitle = document.getElementById("win-subtitle");
      this.elWinCoins = document.getElementById("win-coins");
      this.elWinTotalCoins = document.getElementById("win-total-coins");
      this.btnNextLevel = document.getElementById("btn-next-level");

      this.elFailReason = document.getElementById("fail-reason");

      this.btnFullscreen = document.getElementById("btn-fullscreen");
      this.btnSound = document.getElementById("btn-sound");
      this.btnRestart = document.getElementById("btn-restart");
      this.btnMenu = document.getElementById("btn-menu");

      this.input = { left: false, right: false, jumpHeld: false, jumpPressed: false };
      this.viewW = 360;
      this.viewH = LOGICAL_H;

      this.save = this._loadSave();
      this.currentLevelIdx = Math.max(0, this.save.unlocked - 1);
      this.state = null;
      this.paused = true;
      this.lastTime = 0;

      this._bindUI();
      this._bindControls();
      this._resizeCanvas();
      window.addEventListener("resize", () => this._resizeCanvas());
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          if (global.SCQAudio.suspend) global.SCQAudio.suspend();
        } else {
          this.lastTime = 0;
        }
      });
      if (typeof ResizeObserver !== "undefined") {
        const wrap = document.getElementById("canvas-wrap");
        new ResizeObserver(() => this._resizeCanvas()).observe(wrap);
      }

      this._updateSoundIcon();
      this._renderMenu();
      this.loadLevel(this.currentLevelIdx, false);
      requestAnimationFrame((ts) => this._loop(ts));
    }

    _loadSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const cleared = Array.isArray(parsed.cleared) ? parsed.cleared : [];
          const maxCleared = cleared.length ? Math.max(...cleared) : 0;
          // Auto-unlock next level when new levels are added past a player's old max
          const unlocked = Math.max(1, Number(parsed.unlocked) || 1, maxCleared + 1);
          return {
            unlocked,
            cleared,
            totalCoins: Number(parsed.totalCoins) || 0,
          };
        }
      } catch (e) {}
      return { unlocked: 1, cleared: [], totalCoins: 0 };
    }

    _writeSave() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (e) {}
    }

    _pulseEl(el, cls = "hud-pop") {
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }

    _resizeCanvas() {
      const wrap = document.getElementById("canvas-wrap");
      const rect = wrap.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);

      const aspect = rect.width / rect.height;
      this.viewH = LOGICAL_H;
      this.viewW = Math.max(280, Math.round(LOGICAL_H * aspect));
    }

    _toggleFullscreen() {
      try {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          const el = document.documentElement;
          if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        } else {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
      } catch (e) {}
    }

    _bindUI() {
      if (this.btnFullscreen) {
        this.btnFullscreen.addEventListener("click", () => {
          this._toggleFullscreen();
        });
      }

      this.btnSound.addEventListener("click", () => {
        global.SCQAudio.toggle();
        this._updateSoundIcon();
      });

      this.btnRestart.addEventListener("click", () => {
        this.loadLevel(this.currentLevelIdx, true);
      });

      this.btnMenu.addEventListener("click", () => {
        this.showMenu();
      });

      this.btnPlayCurrent.addEventListener("click", () => {
        this.loadLevel(this.currentLevelIdx, true);
      });

      this.btnNextLevel.addEventListener("click", () => {
        this.loadLevel(this.currentLevelIdx + 1, true);
      });

      document.getElementById("btn-replay-level").addEventListener("click", () => {
        this.loadLevel(this.currentLevelIdx, true);
      });

      document.getElementById("btn-win-menu").addEventListener("click", () => {
        this.showMenu();
      });

      document.getElementById("btn-try-again").addEventListener("click", () => {
        this.loadLevel(this.currentLevelIdx, true);
      });

      document.getElementById("btn-fail-menu").addEventListener("click", () => {
        this.showMenu();
      });
    }

    _bindControls() {
      const bindBtn = (id, key) => {
        const btn = document.getElementById(id);
        const activePointers = new Set();

        const setActive = (isDown) => {
          if (isDown) {
            btn.classList.add("pressed");
            if (key === "jump") {
              if (!this.input.jumpHeld) this.input.jumpPressed = true;
              this.input.jumpHeld = true;
            } else {
              this.input[key] = true;
            }
          } else {
            btn.classList.remove("pressed");
            if (key === "jump") {
              this.input.jumpHeld = false;
            } else {
              this.input[key] = false;
            }
          }
        };

        btn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          activePointers.add(e.pointerId);
          if (btn.setPointerCapture) {
            try { btn.setPointerCapture(e.pointerId); } catch (err) {}
          }
          setActive(true);
        });

        const release = (e) => {
          e.preventDefault();
          activePointers.delete(e.pointerId);
          if (activePointers.size === 0) {
            setActive(false);
          }
        };

        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
        btn.addEventListener("contextmenu", (e) => e.preventDefault());
      };

      const touchBar = document.getElementById("controls");
      if (touchBar) {
        touchBar.addEventListener("contextmenu", (e) => e.preventDefault());
      }

      bindBtn("btn-left", "left");
      bindBtn("btn-right", "right");
      bindBtn("btn-jump", "jump");

      window.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space", " "].includes(e.key)) {
          e.preventDefault();
        }
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") this.input.left = true;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") this.input.right = true;
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
          if (!this.input.jumpHeld) this.input.jumpPressed = true;
          this.input.jumpHeld = true;
        }
        if ((e.key === "r" || e.key === "R") && !this.paused) {
          this.loadLevel(this.currentLevelIdx, true);
        }
      });

      window.addEventListener("keyup", (e) => {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") this.input.left = false;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") this.input.right = false;
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
          this.input.jumpHeld = false;
        }
      });
    }

    _updateSoundIcon() {
      this.btnSound.textContent = global.SCQAudio.enabled ? "🔊" : "🔇";
    }

    _renderMenu() {
      const total = global.SCQLevels.LIST.length;
      const campaignCleared = this.save.cleared.filter((id) => id <= total).length;
      const bonusCleared = this.save.cleared.filter((id) => id > total).length;
      this.elMenuTotalCoins.textContent = this.save.totalCoins;
      this.elMenuCleared.textContent = bonusCleared > 0
        ? `${campaignCleared}/${total} +${bonusCleared}∞`
        : `${campaignCleared}/${total}`;

      const playIdx = Math.max(0, this.save.unlocked - 1);
      this.btnPlayCurrent.textContent = `Play Level ${playIdx + 1}${playIdx >= total ? " ∞" : ""}`;
      this.currentLevelIdx = playIdx;

      this.elLevelGrid.innerHTML = "";
      global.SCQLevels.LIST.forEach((lvl, idx) => {
        const isUnlocked = lvl.id <= this.save.unlocked;
        const isCleared = this.save.cleared.includes(lvl.id);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `lvl-tile ${isCleared ? "cleared" : isUnlocked ? "unlocked" : "locked"}`;
        btn.disabled = !isUnlocked;
        btn.innerHTML = `
          <span class="lvl-num">${lvl.id}</span>
          <span class="lvl-name">${lvl.name}</span>
          <span class="lvl-badge">${isCleared ? "★" : isUnlocked ? "▶" : "🔒"}</span>
        `;
        if (isUnlocked) {
          btn.addEventListener("click", () => {
            this.loadLevel(idx, true);
          });
        }
        this.elLevelGrid.appendChild(btn);
      });
    }

    showMenu() {
      this.paused = true;
      if (this.state) {
        this.state.celebrating = false;
        this.state.winModalShown = false;
      }
      this._renderMenu();
      this.overlayWin.classList.remove("active");
      this.overlayFail.classList.remove("active");
      this.overlayMenu.classList.add("active");
    }

    _createAmbient(theme) {
      const list = [];
      const count = theme === "starlight" ? 26 : theme === "twilight" ? 22 : 18;
      for (let i = 0; i < count; i++) {
        let kind = "pollen";
        let color = "#fef9c3";
        let vx = 8 + Math.random() * 14;
        let vy = -6 + Math.random() * 12;
        let size = 2.2 + Math.random() * 2;

        if (theme === "meadow") {
          if (i % 3 === 0) {
            kind = "petal";
            color = i % 2 === 0 ? "#fbcfe8" : "#fff7ed";
            vx = 18 + Math.random() * 16;
            vy = 14 + Math.random() * 14;
            size = 3.2 + Math.random() * 2;
          } else {
            kind = "pollen";
            color = "#fef08a";
          }
        } else if (theme === "sunset") {
          kind = i % 2 === 0 ? "pollen" : "petal";
          color = i % 2 === 0 ? "#fde68a" : "#fed7aa";
          vx = 14 + Math.random() * 18;
          vy = kind === "petal" ? 12 + Math.random() * 12 : -8 - Math.random() * 10;
        } else if (theme === "twilight") {
          kind = "firefly";
          color = "#fef08a";
          vx = (Math.random() - 0.5) * 20;
          vy = (Math.random() - 0.5) * 14;
          size = 2.4 + Math.random() * 2;
        } else if (theme === "canyon") {
          kind = i % 3 === 0 ? "pollen" : "petal";
          color = i % 2 === 0 ? "#fecdd3" : "#fde68a";
          vx = 20 + Math.random() * 16;
          vy = 14 + Math.random() * 12;
        } else if (theme === "starlight") {
          kind = i % 2 === 0 ? "starlight" : "firefly";
          color = i % 3 === 0 ? "#e9d5ff" : (i % 3 === 1 ? "#fef08a" : "#bae6fd");
          vx = (Math.random() - 0.5) * 12;
          vy = -8 - Math.random() * 12;
          size = 2.6 + Math.random() * 2.4;
        } else if (theme === "sakura") {
          kind = i % 4 === 0 ? "pollen" : "petal";
          color = i % 3 === 0 ? "#fce7f3" : (i % 3 === 1 ? "#f9a8d4" : "#fbcfe8");
          vx = 20 + Math.random() * 18;
          vy = 16 + Math.random() * 16;
          size = 3.2 + Math.random() * 2.4;
        } else if (theme === "aurora") {
          kind = i % 2 === 0 ? "starlight" : "firefly";
          color = i % 3 === 0 ? "#5eead4" : (i % 3 === 1 ? "#a7f3d0" : "#e9d5ff");
          vx = (Math.random() - 0.5) * 14;
          vy = -6 - Math.random() * 12;
          size = 2.6 + Math.random() * 2.4;
        }

        list.push({
          x: Math.random() * 640,
          y: Math.random() * LOGICAL_H,
          vx,
          vy,
          size,
          color,
          kind,
          freq: 1.8 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
        });
      }
      return list;
    }

    loadLevel(idx, startImmediately = true) {
      this.currentLevelIdx = idx;
      const def = global.SCQLevels.getByIndex
        ? global.SCQLevels.getByIndex(idx)
        : global.SCQLevels.LIST[idx];

      this.state = {
        level: def,
        time: 0,
        worldW: def.cols * T,
        worldH: def.rows * T,
        camX: 0,
        camY: 0,
        shakeTime: 0,
        shakeStrength: 0,
        shakeX: 0,
        shakeY: 0,
        hitstop: 0,
        flashAlpha: 0,
        flashColor: "#ffffff",
        revealAlpha: startImmediately ? 0.85 : 0,
        levelCoins: 0,
        coinCombo: 0,
        coinComboTimer: 0,
        switchesPressed: 0,
        missionMet: false,
        hintCooldown: 0,
        celebrating: false,
        celebrateTimer: 0,
        fireworkTimer: 0,
        winModalShown: false,
        runDustTimer: 0,
        auraTimer: 0,
        flagSparkTimer: 0,
        shootingStarTimer: 1.5,
        shootingStars: [],
        ambient: this._createAmbient(def.theme),
        beams: [],
        player: {
          x: def.spawn.col * T,
          y: def.spawn.row * T,
          w: 24,
          h: 34,
          vx: 0,
          vy: 0,
          facing: 1,
          onGround: false,
          coyoteTimer: 0,
          jumpBuffer: 0,
          isBig: false,
          visualScale: 1,
          squashX: 1,
          squashY: 1,
          tilt: 0,
          spinAngle: 0,
          springSpinning: false,
          hasKey: false,
          invulnTimer: 0,
          trail: [],
          trailTimer: 0,
          shadowY: def.spawn.row * T + 34,
          shadowDist: 0,
          wasFallingSpeed: 0,
        },
        platforms: def.platforms.map((p) => ({
          x: p.col * T,
          y: p.row * T,
          w: p.w * T,
          h: p.h * T,
          kind: p.kind,
        })),
        bricks: def.bricks.map((b) => ({
          x: b.col * T,
          y: b.row * T,
          w: T,
          h: T,
          broken: false,
          bumpTimer: 0,
        })),
        mysteries: def.mysteries.map((m) => ({
          x: m.col * T,
          y: m.row * T,
          w: T,
          h: T,
          reward: m.reward,
          used: false,
          bumpTimer: 0,
        })),
        coins: def.coins.map((c) => ({
          x: c.col * T + T / 2,
          y: c.row * T + T / 2,
          collected: false,
        })),
        switches: def.switches.map((s) => ({
          id: s.id,
          x: s.col * T + T / 2,
          y: s.row * T,
          targetBridgeId: s.targetBridgeId,
          pressed: false,
        })),
        bridges: def.bridges.map((b) => ({
          id: b.id,
          x: b.col * T,
          y: b.row * T,
          w: b.w * T,
          h: 18,
          open: false,
          openProgress: 0,
          sparkStep: 0,
        })),
        keys: def.keys.map((k) => ({
          x: k.col * T + T / 2,
          y: k.row * T + T / 2,
          collected: false,
        })),
        hazards: def.hazards.map((h) => ({
          x: h.col * T,
          y: h.row * T - 28,
          w: 28,
          h: 28,
          minX: h.minCol * T,
          maxX: h.maxCol * T,
          speed: h.speed,
          dir: 1,
          kind: h.kind,
        })),
        springs: (def.springs || []).map((sp) => ({
          x: sp.col * T + 4,
          y: sp.row * T - 16,
          w: 32,
          h: 16,
          bounceTimer: 0,
        })),
        mushrooms: [],
        particles: [],
        popups: [],
        flag: {
          x: def.flag.col * T,
          y: def.flag.row * T,
          requiresKey: def.flag.requiresKey,
          offsetY: 0,
        },
      };

      this.input.left = false;
      this.input.right = false;
      this.input.jumpHeld = false;
      this.input.jumpPressed = false;

      if (startImmediately) {
        this.overlayMenu.classList.remove("active");
        this.overlayWin.classList.remove("active");
        this.overlayFail.classList.remove("active");
        this.paused = false;
        this._spawnStarBurst(def.spawn.col * T + 12, def.spawn.row * T + 18, "#fef08a", 8, 95);
      }

      this._syncHUD();
      this._updatePlayerShadow(this._getSolidRects());
      this._updateCamera(1);
    }

    _syncHUD(changed = {}) {
      const s = this.state;
      if (!s) return;
      const m = s.level.mission;
      const wasMet = s.missionMet;

      this.elLevelBadge.textContent = `LVL ${s.level.id}`;
      this.elCoinCount.textContent = s.levelCoins;
      if (changed.coin) this._pulseEl(this.elCoinBadge, "hud-pop");

      if (s.player.isBig) {
        this.elPowerBadge.classList.add("is-big");
        this.elPowerText.textContent = "BIG";
      } else {
        this.elPowerBadge.classList.remove("is-big");
        this.elPowerText.textContent = "Small";
      }
      if (changed.power) this._pulseEl(this.elPowerBadge, "hud-pop");

      if (s.player.hasKey) {
        this.elKeyPill.classList.remove("hidden");
        if (changed.key) this._pulseEl(this.elKeyPill, "hud-pop");
      } else {
        this.elKeyPill.classList.add("hidden");
      }

      const coinsOk = s.levelCoins >= m.minCoins;
      const keyOk = !m.requireKey || s.player.hasKey;
      const swOk = s.switchesPressed >= m.requireSwitches;
      s.missionMet = coinsOk && keyOk && swOk;

      if (s.missionMet) {
        this.elMissionText.textContent = "Mission ready! Reach the Flag!";
        this.elMissionText.classList.add("done");
        if (!wasMet) {
          this._pulseEl(this.elMissionBar, "mission-flash");
          this._spawnRing(s.flag.x, s.flag.y - 84, 8, 48, "#4ade80", 0.55, 3.5);
        }
      } else {
        let text = m.label;
        if (m.minCoins > 0 && !coinsOk) {
          text = `${m.label} (${s.levelCoins}/${m.minCoins})`;
        }
        this.elMissionText.textContent = text;
        this.elMissionText.classList.remove("done");
      }
    }

    _loop(timestamp) {
      const dt = this.lastTime ? Math.min(0.033, Math.max(0.001, (timestamp - this.lastTime) / 1000)) : 0.016;
      this.lastTime = timestamp;

      if (this.state) {
        this._updateAmbientAndAtmosphere(dt);
        if (this.state.celebrating) {
          this._updateCelebration(dt);
        } else if (!this.paused) {
          this._update(dt);
        } else {
          // Gentle alive background animation while menu/fail modal is open
          this._updateParticlesAndPopups(dt);
          this._updateScreenFX(dt);
        }

        const ctx = this.ctx;
        const scaleX = this.canvas.width / this.viewW;
        const scaleY = this.canvas.height / this.viewH;
        ctx.save();
        ctx.scale(scaleX, scaleY);
        global.SCQRenderer.render(ctx, this.viewW, this.viewH, this.state);
        ctx.restore();
      }

      requestAnimationFrame((ts) => this._loop(ts));
    }

    _updateAmbientAndAtmosphere(dt) {
      const s = this.state;
      s.time += dt;

      if (s.revealAlpha > 0) {
        s.revealAlpha = Math.max(0, s.revealAlpha - dt * 2.4);
      }

      // Update ambient particles
      for (const a of s.ambient) {
        a.x += a.vx * dt;
        a.y += a.vy * dt + Math.sin(s.time * a.freq + a.phase) * 10 * dt;
      }

      // Shooting stars for night themes
      if (s.level.theme === "twilight" || s.level.theme === "starlight" || s.level.theme === "aurora") {
        s.shootingStarTimer -= dt;
        if (s.shootingStarTimer <= 0) {
          s.shootingStarTimer = 3.2 + Math.random() * 4.5;
          s.shootingStars.push({
            x: Math.random() * this.viewW * 0.75 + 20,
            y: 20 + Math.random() * 110,
            vx: 260 + Math.random() * 140,
            vy: 95 + Math.random() * 70,
            life: 0.75,
            maxLife: 0.75,
          });
        }
        for (let i = s.shootingStars.length - 1; i >= 0; i--) {
          const st = s.shootingStars[i];
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          st.life -= dt;
          if (st.life <= 0) s.shootingStars.splice(i, 1);
        }
      }
    }

    _updateScreenFX(dt) {
      const s = this.state;
      if (s.flashAlpha > 0) {
        s.flashAlpha = Math.max(0, s.flashAlpha - dt * 2.6);
      }
      if (s.shakeTime > 0) {
        s.shakeTime = Math.max(0, s.shakeTime - dt);
        const falloff = Math.min(1, s.shakeTime * 7);
        const mag = s.shakeStrength * falloff;
        s.shakeX = (Math.random() * 2 - 1) * mag;
        s.shakeY = (Math.random() * 2 - 1) * mag;
      } else {
        s.shakeX = 0;
        s.shakeY = 0;
      }
    }

    _addShake(strength, duration = 0.16) {
      const s = this.state;
      s.shakeStrength = Math.max(s.shakeStrength, strength);
      s.shakeTime = Math.max(s.shakeTime, duration);
    }

    _addFlash(color = "#ffffff", alpha = 0.35) {
      const s = this.state;
      s.flashColor = color;
      s.flashAlpha = Math.max(s.flashAlpha, alpha);
    }

    _getSolidRects() {
      const s = this.state;
      const solids = [...s.platforms];
      for (const b of s.bridges) {
        if (b.open) solids.push(b);
      }
      for (const br of s.bricks) {
        if (!br.broken) solids.push({ ...br, isBrick: true, ref: br });
      }
      for (const m of s.mysteries) {
        solids.push({ ...m, isMystery: true, ref: m });
      }
      return solids;
    }

    _rectsOverlap(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    _updatePlayerShadow(solids) {
      const p = this.state.player;
      const cx = p.x + p.w / 2;
      const feetY = p.y + p.h;
      let bestY = null;
      for (const sol of solids) {
        if (sol.isBrick && sol.ref && sol.ref.broken) continue;
        if (cx >= sol.x + 2 && cx <= sol.x + sol.w - 2 && sol.y >= feetY - 2) {
          if (bestY === null || sol.y < bestY) bestY = sol.y;
        }
      }
      if (bestY !== null) {
        p.shadowY = bestY;
        p.shadowDist = Math.max(0, bestY - feetY);
      } else {
        p.shadowY = undefined;
        p.shadowDist = 999;
      }
    }

    _update(dt) {
      const s = this.state;
      const p = s.player;

      this._updateScreenFX(dt);

      // Brief tactile hitstop freeze-frame
      if (s.hitstop > 0) {
        s.hitstop -= dt;
        this._updateParticlesAndPopups(dt * 0.35);
        return;
      }

      if (s.hintCooldown > 0) s.hintCooldown -= dt;
      if (s.coinComboTimer > 0) {
        s.coinComboTimer -= dt;
        if (s.coinComboTimer <= 0) s.coinCombo = 0;
      }
      if (p.invulnTimer > 0) p.invulnTimer -= dt;

      // Smooth visual scale, squash/stretch & tilt recovery
      const targetScale = p.isBig ? 1.35 : 1.0;
      p.visualScale += (targetScale - p.visualScale) * Math.min(1, dt * 12);
      p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
      p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);
      const targetTilt = (p.vx / MAX_SPEED) * 0.085;
      p.tilt += (targetTilt - p.tilt) * Math.min(1, dt * 11);

      if (p.springSpinning) {
        p.spinAngle += dt * 13 * p.facing;
        if (Math.abs(p.spinAngle) >= Math.PI * 2) {
          p.spinAngle = 0;
          p.springSpinning = false;
        }
      }

      // Block bounce timers
      for (const m of s.mysteries) {
        if (m.bumpTimer > 0) m.bumpTimer = Math.max(0, m.bumpTimer - dt);
      }
      for (const br of s.bricks) {
        if (br.bumpTimer > 0) br.bumpTimer = Math.max(0, br.bumpTimer - dt);
      }
      for (const sp of s.springs) {
        if (sp.bounceTimer > 0) sp.bounceTimer = Math.max(0, sp.bounceTimer - dt);
      }

      // Bridge cascade reveal + sparkle construction juice
      for (const b of s.bridges) {
        if (b.open && b.openProgress < 1) {
          b.openProgress = Math.min(1, b.openProgress + dt * 2.1);
          const count = Math.ceil(b.w / 24);
          const curStep = Math.floor(b.openProgress * count);
          if (curStep > b.sparkStep) {
            b.sparkStep = curStep;
            const sx = Math.min(b.x + b.w - 8, b.x + curStep * 24);
            this._spawnStarBurst(sx, b.y + 8, "#fde047", 4, 80);
            if (global.SCQAudio.bridgeTile) global.SCQAudio.bridgeTile(curStep);
          }
        }
      }

      // Update switch -> bridge energy beams
      for (let i = s.beams.length - 1; i >= 0; i--) {
        const bm = s.beams[i];
        bm.progress += dt * 2.4;
        if (Math.random() < 0.7) {
          const t = Math.min(1, bm.progress);
          const bx = bm.sx + (bm.tx - bm.sx) * t;
          const by = bm.sy + (bm.ty - bm.sy) * t - Math.sin(t * Math.PI) * 58;
          this._pushParticle({
            x: bx, y: by, vx: (Math.random() - 0.5) * 28, vy: (Math.random() - 0.5) * 28,
            size: 5, color: "#4ade80", kind: "star", additive: true, rot: Math.random() * 3,
            life: 0.28, maxLife: 0.28,
          });
        }
        if (bm.progress >= 1) {
          this._spawnRing(bm.tx, bm.ty, 6, 36, "#4ade80", 0.45, 3);
          s.beams.splice(i, 1);
        }
      }

      // Horizontal Movement + Skid Puff detection
      const prevVx = p.vx;
      if (this.input.left) {
        if (p.onGround && prevVx > 95) {
          this._spawnDustPuff(p.x + p.w / 2, p.y + p.h, 3, -1);
        }
        p.vx -= MOVE_ACCEL * dt;
        p.facing = -1;
      } else if (this.input.right) {
        if (p.onGround && prevVx < -95) {
          this._spawnDustPuff(p.x + p.w / 2, p.y + p.h, 3, 1);
        }
        p.vx += MOVE_ACCEL * dt;
        p.facing = 1;
      } else {
        if (p.vx > 0) p.vx = Math.max(0, p.vx - MOVE_FRICTION * dt);
        else if (p.vx < 0) p.vx = Math.min(0, p.vx + MOVE_FRICTION * dt);
      }
      p.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, p.vx));

      // Coyote & Jump Buffer
      if (p.onGround) {
        p.coyoteTimer = 0.11;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      if (this.input.jumpPressed) {
        p.jumpBuffer = 0.12;
        this.input.jumpPressed = false;
      } else {
        p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
      }

      if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {
        p.vy = p.isBig ? JUMP_VEL_BIG : JUMP_VEL_SMALL;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        p.squashX = 0.78;
        p.squashY = 1.26;
        global.SCQAudio.jump(p.isBig);
        this._spawnDustPuff(p.x + p.w / 2, p.y + p.h, 6, 0);
        this._spawnRing(p.x + p.w / 2, p.y + p.h - 2, 4, 22, p.isBig ? "#fde047" : "#ffffff", 0.28, 2.2);
      }

      // Variable jump height
      if (!this.input.jumpHeld && p.vy < -220) {
        p.vy *= 0.86;
      }

      // Gravity
      const wasOnGround = p.onGround;
      p.wasFallingSpeed = p.vy;
      p.vy = Math.min(900, p.vy + GRAVITY * dt);

      const solids = this._getSolidRects();

      // Move X & Resolve
      p.x += p.vx * dt;
      p.x = Math.max(0, Math.min(s.worldW - p.w, p.x));
      for (const sol of solids) {
        if (this._rectsOverlap(p, sol)) {
          if (sol.isBrick && p.isBig) {
            this._smashBrick(sol.ref);
            continue;
          }
          if (p.vx > 0) p.x = sol.x - p.w;
          else if (p.vx < 0) p.x = sol.x + sol.w;
          p.vx = 0;
        }
      }

      // Move Y & Resolve
      p.y += p.vy * dt;
      p.onGround = false;
      for (const sol of solids) {
        if (sol.isBrick && sol.ref.broken) continue;
        if (this._rectsOverlap(p, sol)) {
          if (p.vy > 0) {
            p.y = sol.y - p.h;
            p.vy = 0;
            p.onGround = true;
          } else if (p.vy < 0) {
            p.y = sol.y + sol.h;
            p.vy = 0;
            if (sol.isMystery) {
              this._hitMystery(sol.ref);
            } else if (sol.isBrick) {
              if (p.isBig) {
                this._smashBrick(sol.ref);
              } else {
                sol.ref.bumpTimer = 0.14;
                global.SCQAudio.bump();
                this._addShake(2.2, 0.08);
                this._spawnDustPuff(sol.x + T / 2, sol.y + T, 4, 0);
                this._addPopup(sol.x + T / 2, sol.y - 6, "Need Big!", "#fde68a", 14);
              }
            }
          }
        }
      }

      // Landing Juice!
      if (!wasOnGround && p.onGround && p.wasFallingSpeed > 140) {
        const intensity = Math.min(1, p.wasFallingSpeed / 650);
        p.squashX = 1 + 0.28 * intensity;
        p.squashY = 1 - 0.24 * intensity;
        p.spinAngle = 0;
        p.springSpinning = false;
        this._spawnDustPuff(p.x + p.w / 2, p.y + p.h, 4 + Math.round(intensity * 5), 0);
        if (intensity > 0.35 && global.SCQAudio.land) {
          global.SCQAudio.land(intensity);
        }
      }

      // Running dust puffs
      if (p.onGround && Math.abs(p.vx) > 120) {
        s.runDustTimer -= dt;
        if (s.runDustTimer <= 0) {
          s.runDustTimer = 0.11;
          this._pushParticle({
            x: p.x + p.w / 2 - p.facing * 8,
            y: p.y + p.h - 2,
            vx: -p.facing * (25 + Math.random() * 25),
            vy: -18 - Math.random() * 22,
            size: 6 + Math.random() * 4,
            color: "rgba(255, 255, 255, 0.75)",
            kind: "circle",
            grow: true,
            life: 0.32,
            maxLife: 0.32,
          });
        }
      }

      // Afterimage Motion Trail (spring launch or fast Big-Mode sprint)
      const showTrail = p.springSpinning || p.vy < -580 || (p.isBig && Math.abs(p.vx) > 185);
      if (showTrail) {
        p.trailTimer -= dt;
        if (p.trailTimer <= 0) {
          p.trailTimer = 0.032;
          p.trail.push({
            x: p.x + p.w / 2,
            y: p.y + p.h,
            scale: p.visualScale,
            color: p.isBig ? "#fde047" : "#38bdf8",
            life: 0.22,
            maxLife: 0.22,
          });
          if (p.trail.length > 7) p.trail.shift();
        }
      }
      for (let i = p.trail.length - 1; i >= 0; i--) {
        p.trail[i].life -= dt;
        if (p.trail[i].life <= 0) p.trail.splice(i, 1);
      }

      // Big Mode ambient golden sparkles
      if (p.isBig) {
        s.auraTimer -= dt;
        if (s.auraTimer <= 0) {
          s.auraTimer = 0.16;
          this._pushParticle({
            x: p.x + Math.random() * p.w,
            y: p.y + Math.random() * p.h,
            vx: (Math.random() - 0.5) * 18,
            vy: -30 - Math.random() * 28,
            size: 4 + Math.random() * 3,
            color: "#fef08a",
            kind: "star",
            additive: true,
            rot: Math.random() * Math.PI,
            life: 0.45,
            maxLife: 0.45,
          });
        }
      }

      // Flag ready rising sparkles
      if (s.missionMet && (!s.flag.requiresKey || p.hasKey)) {
        s.flagSparkTimer -= dt;
        if (s.flagSparkTimer <= 0) {
          s.flagSparkTimer = 0.2;
          this._pushParticle({
            x: s.flag.x + (Math.random() - 0.5) * 34,
            y: s.flag.y - 18 - Math.random() * 55,
            vx: (Math.random() - 0.5) * 14,
            vy: -42 - Math.random() * 24,
            size: 4.5 + Math.random() * 2.5,
            color: Math.random() < 0.5 ? "#4ade80" : "#fef08a",
            kind: "star",
            additive: true,
            rot: Math.random() * Math.PI,
            life: 0.65,
            maxLife: 0.65,
          });
        }
      }

      this._updatePlayerShadow(solids);

      // Check Pit Fall
      if (p.y > s.worldH + 50) {
        this._triggerFail("You fell into a pit!");
        return;
      }

      // Update Coins
      for (const c of s.coins) {
        if (!c.collected && this._rectsOverlap(p, { x: c.x - 13, y: c.y - 13, w: 26, h: 26 })) {
          c.collected = true;
          s.levelCoins += 1;
          s.coinCombo += 1;
          s.coinComboTimer = 1.8;
          global.SCQAudio.coin(s.coinCombo - 1);
          this._spawnStarBurst(c.x, c.y, "#fde047", 9, 130);
          this._spawnRing(c.x, c.y, 6, 28, "#facc15", 0.34, 2.5);
          this._addPopup(c.x, c.y - 12, s.coinCombo > 2 ? `+1 x${s.coinCombo}` : "+1", "#fef08a", 15);
          this._syncHUD({ coin: true });
        }
      }

      // Update Keys
      for (const k of s.keys) {
        if (!k.collected && this._rectsOverlap(p, { x: k.x - 15, y: k.y - 15, w: 30, h: 30 })) {
          k.collected = true;
          p.hasKey = true;
          s.hitstop = 0.055;
          global.SCQAudio.key();
          this._addFlash("#fef08a", 0.28);
          this._addShake(3.2, 0.16);
          this._spawnStarBurst(k.x, k.y, "#fef08a", 16, 175);
          this._spawnRing(k.x, k.y, 8, 52, "#fde047", 0.55, 3.5);
          this._spawnRing(k.x, k.y, 4, 34, "#ffffff", 0.38, 2.5);
          this._addPopup(k.x, k.y - 16, "KEY!", "#fef08a", 18);
          this._syncHUD({ key: true });
        }
      }

      // Update Switches
      for (const sw of s.switches) {
        if (!sw.pressed && this._rectsOverlap(p, { x: sw.x - 16, y: sw.y - 18, w: 32, h: 18 })) {
          sw.pressed = true;
          s.switchesPressed += 1;
          s.hitstop = 0.035;
          this._addShake(3.8, 0.18);
          for (const br of s.bridges) {
            if (br.id === sw.targetBridgeId) {
              br.open = true;
              br.openProgress = 0;
              br.sparkStep = 0;
              s.beams.push({
                sx: sw.x,
                sy: sw.y - 10,
                tx: br.x + br.w * 0.5,
                ty: br.y + 8,
                progress: 0,
              });
            }
          }
          global.SCQAudio.switchPress();
          this._spawnStarBurst(sw.x, sw.y - 8, "#4ade80", 14, 145);
          this._spawnRing(sw.x, sw.y - 8, 6, 40, "#4ade80", 0.45, 3);
          this._addPopup(sw.x, sw.y - 26, "BRIDGE!", "#4ade80", 16);
          this._syncHUD();
        }
      }

      // Update Mushrooms
      for (const mush of s.mushrooms) {
        if (!mush.active) continue;
        mush.vy = Math.min(600, mush.vy + GRAVITY * dt);
        mush.x += mush.vx * dt;
        for (const sol of solids) {
          if (sol.isBrick && sol.ref.broken) continue;
          if (this._rectsOverlap(mush, sol)) {
            if (mush.vx > 0) mush.x = sol.x - mush.w;
            else mush.x = sol.x + sol.w;
            mush.vx *= -1;
          }
        }
        mush.y += mush.vy * dt;
        for (const sol of solids) {
          if (sol.isBrick && sol.ref.broken) continue;
          if (this._rectsOverlap(mush, sol)) {
            if (mush.vy > 0) {
              mush.y = sol.y - mush.h;
              mush.vy = 0;
            }
          }
        }
        if (this._rectsOverlap(p, mush)) {
          mush.active = false;
          this._growPlayer();
        }
      }

      // Update Hazards
      for (const hz of s.hazards) {
        hz.x += hz.speed * hz.dir * dt;
        if (hz.x <= hz.minX) {
          hz.x = hz.minX;
          hz.dir = 1;
        } else if (hz.x + hz.w >= hz.maxX) {
          hz.x = hz.maxX - hz.w;
          hz.dir = -1;
        }

        if (p.invulnTimer <= 0 && this._rectsOverlap(p, hz)) {
          if (p.isBig) {
            p.isBig = false;
            p.h = 34;
            p.y += 10;
            p.invulnTimer = 1.6;
            p.vy = -340;
            p.squashX = 1.3;
            p.squashY = 0.72;
            s.hitstop = 0.055;
            this._addFlash("#fb923c", 0.25);
            this._addShake(6, 0.2);
            global.SCQAudio.shrink();
            this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#fb923c", 14, 145);
            this._spawnRing(p.x + p.w / 2, p.y + p.h / 2, 8, 44, "#fb923c", 0.4, 3);
            this._addPopup(p.x + p.w / 2, p.y - 12, "Shrunk!", "#fb923c", 15);
            this._syncHUD({ power: true });
          } else {
            this._addFlash("#fca5a5", 0.28);
            this._addShake(7, 0.24);
            this._spawnStarBurst(p.x + p.w / 2, p.y + p.h / 2, "#fde68a", 10, 130);
            this._triggerFail("Ouch! Watch out for Prickly Burrs!");
            return;
          }
        }
      }

      // Update Springs
      for (const sp of s.springs) {
        if (this._rectsOverlap(p, sp) && p.vy >= -40) {
          p.y = sp.y - p.h;
          p.vy = SPRING_VEL;
          p.onGround = false;
          p.squashX = 0.72;
          p.squashY = 1.36;
          p.springSpinning = true;
          p.spinAngle = 0;
          sp.bounceTimer = 0.28;
          this._addShake(3.2, 0.14);
          global.SCQAudio.spring();
          this._spawnStarBurst(sp.x + sp.w / 2, sp.y, "#fde047", 12, 155);
          this._spawnRing(sp.x + sp.w / 2, sp.y + 4, 6, 36, "#fef08a", 0.35, 3);
          this._addPopup(sp.x + sp.w / 2, sp.y - 16, "BOING!", "#fef08a", 17);
        }
      }

      // Check Flag Goal
      const flagBox = { x: s.flag.x - 16, y: s.flag.y - 96, w: 38, h: 96 };
      if (this._rectsOverlap(p, flagBox)) {
        if (s.missionMet) {
          this._startWinCelebration();
          return;
        } else if (s.hintCooldown <= 0) {
          s.hintCooldown = 1.4;
          global.SCQAudio.bump();
          this._addShake(2.2, 0.1);
          const m = s.level.mission;
          let hint = "Complete Mission!";
          if (m.requireKey && !p.hasKey) hint = "Need Key!";
          else if (s.switchesPressed < m.requireSwitches) hint = "Press Switch!";
          else if (s.levelCoins < m.minCoins) hint = `Need ${m.minCoins} Coins!`;
          this._addPopup(s.flag.x, s.flag.y - 116, hint, "#fca5a5", 15);
        }
      }

      this._updateParticlesAndPopups(dt);
      this._updateCamera(dt * 8);
    }

    _updateParticlesAndPopups(dt) {
      const s = this.state;
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === "confetti") {
          pt.vx *= Math.pow(0.28, dt);
          pt.vy += 120 * dt;
          pt.x += Math.sin(s.time * 5 + pt.phase) * 28 * dt;
          pt.rot += pt.vrot * dt;
        } else if (pt.kind === "circle") {
          pt.vx *= Math.pow(0.15, dt);
          pt.vy -= 18 * dt;
        } else if (pt.kind === "ring") {
          // stationary expanding wave
        } else {
          pt.vy += (pt.gravity !== undefined ? pt.gravity : 420) * dt;
          if (pt.rot !== undefined) pt.rot += (pt.vrot || 4) * dt;
          // Brick debris bounce off ground line softly
          if (pt.bounce && pt.y > 478) {
            pt.y = 478;
            pt.vy *= -0.45;
            pt.vx *= 0.72;
          }
        }
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y -= 38 * dt;
        pop.life -= dt;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }
    }

    _hitMystery(m) {
      if (m.used) {
        global.SCQAudio.bump();
        this._addShake(1.6, 0.06);
        return;
      }
      m.used = true;
      m.bumpTimer = 0.18;
      this._addShake(2.8, 0.11);
      this._spawnStarBurst(m.x + T / 2, m.y + T / 2, "#fde047", 10, 120);

      if (m.reward === "mushroom") {
        global.SCQAudio.sprout();
        this.state.mushrooms.push({
          x: m.x + 6,
          y: m.y - 30,
          w: 28,
          h: 28,
          vx: 85,
          vy: -140,
          active: true,
        });
        this._addPopup(m.x + T / 2, m.y - 16, "MUSHROOM!", "#fca5a5", 16);
      } else {
        global.SCQAudio.coin(this.state.coinCombo);
        this.state.levelCoins += 1;
        this._spawnStarBurst(m.x + T / 2, m.y - 10, "#facc15", 10, 145);
        this._spawnRing(m.x + T / 2, m.y - 6, 5, 28, "#fde047", 0.35, 2.5);
        this._addPopup(m.x + T / 2, m.y - 16, "+1", "#fef08a", 16);
        this._syncHUD({ coin: true });
      }
    }

    _smashBrick(br) {
      if (br.broken) return;
      br.broken = true;
      this.state.hitstop = 0.045;
      this._addShake(6, 0.18);
      global.SCQAudio.smash();

      const cx = br.x + T / 2;
      const cy = br.y + T / 2;
      // Tumbling brick debris chunks
      const brickColors = ["#ea580c", "#c2410c", "#9a3412", "#fdba74"];
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
        const spd = 110 + Math.random() * 140;
        this._pushParticle({
          x: cx + (Math.random() - 0.5) * 18,
          y: cy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 140,
          size: 7 + Math.random() * 5,
          color: brickColors[i % brickColors.length],
          kind: "square",
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 16,
          gravity: 780,
          bounce: true,
          life: 0.72 + Math.random() * 0.25,
          maxLife: 0.95,
        });
      }
      this._spawnStarBurst(cx, cy, "#fde047", 8, 150);
      this._spawnRing(cx, cy, 8, 42, "#fdba74", 0.35, 3);
      this._addPopup(cx, br.y, "SMASH!", "#fdba74", 17);
    }

    _growPlayer() {
      const s = this.state;
      const p = s.player;
      if (!p.isBig) {
        p.isBig = true;
        p.y -= 10;
        p.h = 44;
      }
      p.squashX = 1.32;
      p.squashY = 1.32;
      s.hitstop = 0.06;
      this._addFlash("#fef08a", 0.32);
      this._addShake(4.2, 0.16);
      global.SCQAudio.grow();

      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      this._spawnStarBurst(cx, cy, "#fef08a", 16, 170);
      this._spawnStarBurst(cx, cy, "#f472b6", 8, 130);
      this._spawnRing(cx, cy, 8, 56, "#fde047", 0.5, 3.8);
      this._spawnRing(cx, cy, 4, 38, "#ffffff", 0.35, 2.5);
      this._addPopup(cx, p.y - 16, "BIG MODE!", "#fef08a", 18);
      this._syncHUD({ power: true });
    }

    _pushParticle(pt) {
      const arr = this.state.particles;
      if (arr.length >= MAX_PARTICLES) {
        arr.shift();
      }
      arr.push(pt);
    }

    _spawnDustPuff(x, y, count = 5, biasDir = 0) {
      for (let i = 0; i < count; i++) {
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 14,
          y: y - 2,
          vx: (Math.random() - 0.5) * 85 + biasDir * 55,
          vy: -18 - Math.random() * 48,
          size: 7 + Math.random() * 5,
          color: "rgba(255, 255, 255, 0.85)",
          kind: "circle",
          grow: true,
          life: 0.32 + Math.random() * 0.16,
          maxLife: 0.48,
        });
      }
    }

    _spawnRing(x, y, radius, endRadius, color, duration = 0.4, lineWidth = 3) {
      this._pushParticle({
        x, y, vx: 0, vy: 0,
        radius, endRadius, color, lineWidth,
        kind: "ring", additive: true,
        life: duration, maxLife: duration,
      });
    }

    _spawnStarBurst(x, y, color, count = 10, speed = 135) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const spd = speed * (0.45 + Math.random() * 0.7);
        this._pushParticle({
          x, y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 35,
          size: 5 + Math.random() * 4.5,
          color: i % 3 === 0 ? "#ffffff" : color,
          kind: "star",
          additive: true,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 10,
          gravity: 160,
          life: 0.42 + Math.random() * 0.28,
          maxLife: 0.7,
        });
      }
    }

    _spawnParticles(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = speed * (0.5 + Math.random() * 0.7);
        this._pushParticle({
          x, y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 60,
          size: 4 + Math.random() * 4,
          color,
          kind: "square",
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 12,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
        });
      }
    }

    _spawnConfetti(x, y, count = 26) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const spd = 140 + Math.random() * 210;
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 30,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 7 + Math.random() * 4,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          kind: "confetti",
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 12,
          phase: Math.random() * Math.PI * 2,
          life: 1.8 + Math.random() * 0.9,
          maxLife: 2.7,
        });
      }
    }

    _spawnFirework() {
      const s = this.state;
      const fx = s.flag.x + (Math.random() - 0.5) * 200;
      const fy = s.flag.y - 160 - Math.random() * 140;
      const col = CONFETTI_COLORS[Math.floor(Math.random() * (CONFETTI_COLORS.length - 1))];
      this._spawnStarBurst(fx, fy, col, 14, 145);
      this._spawnRing(fx, fy, 4, 48, col, 0.5, 3);
      if (global.SCQAudio.sparkleChime) global.SCQAudio.sparkleChime();
    }

    _addPopup(x, y, text, color = "#ffffff", size = 15) {
      this.state.popups.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
    }

    _updateCamera(lerpFactor) {
      const s = this.state;
      const p = s.player;
      const targetX = p.x + p.w / 2 - this.viewW * 0.42;
      const maxCamX = Math.max(0, s.worldW - this.viewW);
      const clampedX = Math.max(0, Math.min(maxCamX, targetX));

      const targetY = p.y + p.h / 2 - this.viewH * 0.58;
      const maxCamY = Math.max(0, s.worldH - this.viewH);
      const clampedY = Math.max(0, Math.min(maxCamY, targetY));

      const f = Math.min(1, lerpFactor);
      s.camX += (clampedX - s.camX) * f;
      s.camY += (clampedY - s.camY) * f;
    }

    _startWinCelebration() {
      const s = this.state;
      const p = s.player;
      s.celebrating = true;
      s.celebrateTimer = 1.15;
      s.fireworkTimer = 0.25;
      s.winModalShown = false;
      p.vx = 0;
      p.vy = -420;
      p.squashX = 0.8;
      p.squashY = 1.25;
      p.springSpinning = false;
      p.spinAngle = 0;

      // Save progress right away & always unlock next level (including endless 13+!)
      const lvlId = s.level.id;
      this.save.totalCoins += s.levelCoins;
      if (!this.save.cleared.includes(lvlId)) {
        this.save.cleared.push(lvlId);
      }
      if (lvlId >= this.save.unlocked) {
        this.save.unlocked = lvlId + 1;
      }
      this._writeSave();

      global.SCQAudio.win();
      this._addFlash("#fef9c3", 0.42);
      this._addShake(4.5, 0.22);
      this._spawnConfetti(s.flag.x, s.flag.y - 95, 36);
      this._spawnStarBurst(s.flag.x, s.flag.y - 95, "#fef08a", 18, 190);
      this._spawnRing(s.flag.x, s.flag.y - 95, 10, 72, "#4ade80", 0.65, 4);
      this._addPopup(s.flag.x, s.flag.y - 128, "YAY!", "#fef08a", 22);
    }

    _updateCelebration(dt) {
      const s = this.state;
      const p = s.player;
      this._updateScreenFX(dt);

      // Gentle joyful bounce in place near the flag
      p.vy = Math.min(900, p.vy + GRAVITY * dt);
      p.y += p.vy * dt;
      if (p.y + p.h >= s.flag.y) {
        p.y = s.flag.y - p.h;
        p.vy = -340;
        p.squashX = 1.22;
        p.squashY = 0.8;
        this._spawnDustPuff(p.x + p.w / 2, p.y + p.h, 4, 0);
      }
      p.squashX += (1 - p.squashX) * Math.min(1, dt * 10);
      p.squashY += (1 - p.squashY) * Math.min(1, dt * 10);
      p.tilt = 0;

      // Raise flag slightly & shimmer
      s.flag.offsetY = Math.max(-8, s.flag.offsetY - dt * 28);

      // Periodic joyful sky fireworks & confetti
      s.fireworkTimer -= dt;
      if (s.fireworkTimer <= 0) {
        s.fireworkTimer = s.winModalShown ? 0.95 : 0.36;
        this._spawnFirework();
        if (!s.winModalShown) {
          this._spawnConfetti(s.flag.x + (Math.random() - 0.5) * 60, s.flag.y - 105, 14);
        }
      }

      this._updateParticlesAndPopups(dt);
      this._updatePlayerShadow(this._getSolidRects());
      this._updateCamera(dt * 6);

      if (!s.winModalShown) {
        s.celebrateTimer -= dt;
        if (s.celebrateTimer <= 0) {
          s.winModalShown = true;
          this._openWinModal();
        }
      }
    }

    _openWinModal() {
      const s = this.state;
      const total = global.SCQLevels.LIST.length;
      const isCampaignFinale = s.level.id === total;
      const nextNum = s.level.id + 1;
      this.elWinTitle.textContent = isCampaignFinale ? "Campaign Complete!" : "Level Complete!";
      this.elWinSubtitle.textContent = isCampaignFinale
        ? `All ${total} worlds cleared! Ready for Endless Level ${nextNum}?`
        : s.level.isEndless
          ? `Endless Stage ${s.level.id} — ${s.level.name} cleared!`
          : `Cleared ${s.level.name}!`;
      this.elWinCoins.textContent = s.levelCoins;
      this.elWinTotalCoins.textContent = this.save.totalCoins;
      this.btnNextLevel.textContent = isCampaignFinale
        ? `Bonus Level ${nextNum} ∞ ▶`
        : `Next Level ${nextNum} ▶`;

      this.overlayWin.classList.add("active");
    }

    _triggerFail(reason) {
      this.paused = true;
      global.SCQAudio.fail();
      this.elFailReason.textContent = reason;
      this.overlayFail.classList.add("active");
    }
  }

  global.addEventListener("DOMContentLoaded", () => {
    global.SCQGame = new Game();
  });
})(window);
