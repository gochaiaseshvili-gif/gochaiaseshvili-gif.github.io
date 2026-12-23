// Core 60 FPS Physics, Missions, Save System & Input Controller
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

  class Game {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");

      // DOM References
      this.elLevelBadge = document.getElementById("hud-level");
      this.elCoinCount = document.getElementById("coin-count");
      this.elPowerBadge = document.getElementById("hud-power");
      this.elPowerText = document.getElementById("power-indicator");
      this.elKeyPill = document.getElementById("key-indicator");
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
      this.currentLevelIdx = Math.min(this.save.unlocked - 1, global.SCQLevels.LIST.length - 1);
      this.state = null;
      this.running = false;
      this.paused = true;
      this.lastTime = 0;

      this._bindUI();
      this._bindControls();
      this._resizeCanvas();
      window.addEventListener("resize", () => this._resizeCanvas());
      if (typeof ResizeObserver !== "undefined") {
        const wrap = document.getElementById("canvas-wrap");
        new ResizeObserver(() => this._resizeCanvas()).observe(wrap);
      }

      this._updateSoundIcon();
      this._renderMenu();
      this.loadLevel(this.currentLevelIdx, false);
      this._loop(0);
    }

    _loadSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            unlocked: Math.max(1, parsed.unlocked || 1),
            cleared: Array.isArray(parsed.cleared) ? parsed.cleared : [],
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
        const nextIdx = this.currentLevelIdx + 1;
        if (nextIdx < global.SCQLevels.LIST.length) {
          this.loadLevel(nextIdx, true);
        } else {
          this.showMenu();
        }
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

      const touchBar = document.querySelector(".touch-controls");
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
      this.elMenuTotalCoins.textContent = this.save.totalCoins;
      this.elMenuCleared.textContent = `${this.save.cleared.length}/${total}`;

      const playIdx = Math.min(this.save.unlocked - 1, total - 1);
      this.btnPlayCurrent.textContent = `Play Level ${playIdx + 1}`;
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
      this._renderMenu();
      this.overlayWin.classList.remove("active");
      this.overlayFail.classList.remove("active");
      this.overlayMenu.classList.add("active");
    }

    loadLevel(idx, startImmediately = true) {
      this.currentLevelIdx = idx;
      const def = global.SCQLevels.LIST[idx];

      this.state = {
        level: def,
        time: 0,
        worldW: def.cols * T,
        worldH: def.rows * T,
        camX: 0,
        camY: 0,
        levelCoins: 0,
        switchesPressed: 0,
        missionMet: false,
        hintCooldown: 0,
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
          hasKey: false,
          invulnTimer: 0,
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
      }

      this._syncHUD();
      this._updateCamera(1);
    }

    _syncHUD() {
      const s = this.state;
      if (!s) return;
      const m = s.level.mission;

      this.elLevelBadge.textContent = `LVL ${s.level.id}`;
      this.elCoinCount.textContent = s.levelCoins;

      if (s.player.isBig) {
        this.elPowerBadge.classList.add("is-big");
        this.elPowerText.textContent = "BIG";
      } else {
        this.elPowerBadge.classList.remove("is-big");
        this.elPowerText.textContent = "Small";
      }

      if (s.player.hasKey) {
        this.elKeyPill.classList.remove("hidden");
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
      const dt = Math.min(0.033, Math.max(0.001, (timestamp - this.lastTime) / 1000 || 0.016));
      this.lastTime = timestamp;

      if (this.state && !this.paused) {
        this._update(dt);
      }

      if (this.state) {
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

    _update(dt) {
      const s = this.state;
      const p = s.player;
      s.time += dt;
      if (s.hintCooldown > 0) s.hintCooldown -= dt;
      if (p.invulnTimer > 0) p.invulnTimer -= dt;

      // Smooth visual scale transition
      const targetScale = p.isBig ? 1.35 : 1.0;
      p.visualScale += (targetScale - p.visualScale) * Math.min(1, dt * 12);

      // Update Mystery block bounce timers
      for (const m of s.mysteries) {
        if (m.bumpTimer > 0) m.bumpTimer = Math.max(0, m.bumpTimer - dt);
      }
      for (const sp of s.springs) {
        if (sp.bounceTimer > 0) sp.bounceTimer = Math.max(0, sp.bounceTimer - dt);
      }

      // Horizontal Movement
      if (this.input.left) {
        p.vx -= MOVE_ACCEL * dt;
        p.facing = -1;
      } else if (this.input.right) {
        p.vx += MOVE_ACCEL * dt;
        p.facing = 1;
      } else {
        if (p.vx > 0) p.vx = Math.max(0, p.vx - MOVE_FRICTION * dt);
        else if (p.vx < 0) p.vx = Math.min(0, p.vx + MOVE_FRICTION * dt);
      }
      p.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, p.vx));

      // Coyote & Jump Buffer
      if (p.onGround) {
        p.coyoteTimer = 0.1;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      if (this.input.jumpPressed) {
        p.jumpBuffer = 0.11;
        this.input.jumpPressed = false;
      } else {
        p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
      }

      if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {
        p.vy = p.isBig ? JUMP_VEL_BIG : JUMP_VEL_SMALL;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        global.SCQAudio.jump(p.isBig);
        this._spawnParticles(p.x + p.w / 2, p.y + p.h, "#ffffff", 5, 70);
      }

      // Variable jump height
      if (!this.input.jumpHeld && p.vy < -220) {
        p.vy *= 0.86;
      }

      // Gravity
      p.vy = Math.min(900, p.vy + GRAVITY * dt);

      const solids = this._getSolidRects();

      // Move X & Resolve
      p.x += p.vx * dt;
      p.x = Math.max(0, Math.min(s.worldW - p.w, p.x));
      for (const sol of solids) {
        if (this._rectsOverlap(p, sol)) {
          // If Big Mode & hitting a cracked brick horizontally, smash it!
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
            // Head bump!
            if (sol.isMystery) {
              this._hitMystery(sol.ref);
            } else if (sol.isBrick) {
              if (p.isBig) {
                this._smashBrick(sol.ref);
              } else {
                global.SCQAudio.bump();
                this._addPopup(sol.x + T / 2, sol.y - 6, "Need Big!", "#fde68a");
              }
            }
          }
        }
      }

      // Check Pit Fall
      if (p.y > s.worldH + 50) {
        this._triggerFail("You fell into a pit!");
        return;
      }

      // Update Coins
      for (const c of s.coins) {
        if (!c.collected && this._rectsOverlap(p, { x: c.x - 12, y: c.y - 12, w: 24, h: 24 })) {
          c.collected = true;
          s.levelCoins += 1;
          global.SCQAudio.coin();
          this._spawnParticles(c.x, c.y, "#facc15", 8, 120);
          this._addPopup(c.x, c.y - 10, "+1", "#fde047");
          this._syncHUD();
        }
      }

      // Update Keys
      for (const k of s.keys) {
        if (!k.collected && this._rectsOverlap(p, { x: k.x - 14, y: k.y - 14, w: 28, h: 28 })) {
          k.collected = true;
          p.hasKey = true;
          global.SCQAudio.key();
          this._spawnParticles(k.x, k.y, "#fde047", 12, 140);
          this._addPopup(k.x, k.y - 12, "KEY!", "#fde047");
          this._syncHUD();
        }
      }

      // Update Switches
      for (const sw of s.switches) {
        if (!sw.pressed && this._rectsOverlap(p, { x: sw.x - 16, y: sw.y - 18, w: 32, h: 18 })) {
          sw.pressed = true;
          s.switchesPressed += 1;
          for (const br of s.bridges) {
            if (br.id === sw.targetBridgeId) {
              br.open = true;
            }
          }
          global.SCQAudio.switchPress();
          this._spawnParticles(sw.x, sw.y - 8, "#4ade80", 12, 130);
          this._addPopup(sw.x, sw.y - 22, "BRIDGE!", "#4ade80");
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
            global.SCQAudio.shrink();
            this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#fb923c", 12, 130);
            this._addPopup(p.x + p.w / 2, p.y - 10, "Shrunk!", "#fb923c");
            this._syncHUD();
          } else {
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
          sp.bounceTimer = 0.25;
          global.SCQAudio.spring();
          this._spawnParticles(sp.x + sp.w / 2, sp.y, "#fde047", 10, 140);
          this._addPopup(sp.x + sp.w / 2, sp.y - 12, "BOING!", "#fde047");
        }
      }

      // Check Flag Goal
      const flagBox = { x: s.flag.x - 16, y: s.flag.y - 96, w: 38, h: 96 };
      if (this._rectsOverlap(p, flagBox)) {
        if (s.missionMet) {
          this._triggerWin();
          return;
        } else if (s.hintCooldown <= 0) {
          s.hintCooldown = 1.4;
          global.SCQAudio.bump();
          const m = s.level.mission;
          let hint = "Complete Mission!";
          if (m.requireKey && !p.hasKey) hint = "Need Key!";
          else if (s.switchesPressed < m.requireSwitches) hint = "Press Switch!";
          else if (s.levelCoins < m.minCoins) hint = `Need ${m.minCoins} Coins!`;
          this._addPopup(s.flag.x, s.flag.y - 110, hint, "#fca5a5");
        }
      }

      // Update Particles & Popups
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 420 * dt;
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y -= 36 * dt;
        pop.life -= dt;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      this._updateCamera(dt * 8);
    }

    _hitMystery(m) {
      if (m.used) {
        global.SCQAudio.bump();
        return;
      }
      m.used = true;
      m.bumpTimer = 0.16;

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
        this._addPopup(m.x + T / 2, m.y - 14, "MUSHROOM!", "#f87171");
      } else {
        global.SCQAudio.coin();
        this.state.levelCoins += 1;
        this._spawnParticles(m.x + T / 2, m.y - 8, "#facc15", 8, 120);
        this._addPopup(m.x + T / 2, m.y - 14, "+1", "#fde047");
        this._syncHUD();
      }
    }

    _smashBrick(br) {
      if (br.broken) return;
      br.broken = true;
      global.SCQAudio.smash();
      this._spawnParticles(br.x + T / 2, br.y + T / 2, "#c2410c", 14, 180);
      this._addPopup(br.x + T / 2, br.y, "SMASH!", "#fdba74");
    }

    _growPlayer() {
      const p = this.state.player;
      if (!p.isBig) {
        p.isBig = true;
        p.y -= 10;
        p.h = 44;
      }
      global.SCQAudio.grow();
      this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#fde047", 14, 150);
      this._addPopup(p.x + p.w / 2, p.y - 12, "BIG MODE!", "#fde047");
      this._syncHUD();
    }

    _spawnParticles(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = speed * (0.5 + Math.random() * 0.7);
        this.state.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 60,
          size: 4 + Math.random() * 4,
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
        });
      }
    }

    _addPopup(x, y, text, color = "#ffffff") {
      this.state.popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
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

    _triggerWin() {
      this.paused = true;
      global.SCQAudio.win();

      const lvlId = this.state.level.id;
      this.save.totalCoins += this.state.levelCoins;
      if (!this.save.cleared.includes(lvlId)) {
        this.save.cleared.push(lvlId);
      }
      if (lvlId >= this.save.unlocked && lvlId < global.SCQLevels.LIST.length) {
        this.save.unlocked = lvlId + 1;
      }
      this._writeSave();

      const isFinal = this.currentLevelIdx >= global.SCQLevels.LIST.length - 1;
      this.elWinTitle.textContent = isFinal ? "Quest Complete!" : "Level Complete!";
      this.elWinSubtitle.textContent = isFinal
        ? `You cleared all ${global.SCQLevels.LIST.length} levels of Super Critter Quest!`
        : `Cleared ${this.state.level.name}!`;
      this.elWinCoins.textContent = this.state.levelCoins;
      this.elWinTotalCoins.textContent = this.save.totalCoins;
      this.btnNextLevel.textContent = isFinal ? "Back to Levels" : "Next Level ▶";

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
