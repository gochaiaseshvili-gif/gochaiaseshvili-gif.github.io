/**
 * High-FPS 3D Glossy Canvas Renderer for Bubble Shooter
 * Supports 4 themes, offscreen-cached 3D spheres, Power-Ups (Rainbow, Bomb, Lightning, Fireball),
 * Obstacles (Ice, Stone, Star x2), Shockwave Ripples, and Drop Multiplier Buckets.
 */
(function (global) {
  "use strict";

  const BUBBLE_PALETTE = [
    { id: 0, name: "red",    core: "#ff8a96", mid: "#f01e3c", deep: "#8c061f", rim: "rgba(255, 195, 204, 0.55)", particle: "#ff3855" },
    { id: 1, name: "blue",   core: "#75c8ff", mid: "#146eff", deep: "#082d8a", rim: "rgba(170, 224, 255, 0.58)", particle: "#2484ff" },
    { id: 2, name: "green",  core: "#6ef7b2", mid: "#08b865", deep: "#02572e", rim: "rgba(176, 255, 214, 0.55)", particle: "#10cf74" },
    { id: 3, name: "yellow", core: "#fff685", mid: "#f7b500", deep: "#9c5700", rim: "rgba(255, 248, 175, 0.62)", particle: "#ffca1a" },
    { id: 4, name: "violet", core: "#ec9eff", mid: "#9e24ff", deep: "#4c058a", rim: "rgba(235, 188, 255, 0.56)", particle: "#b547ff" },
    { id: 5, name: "cyan",   core: "#8efaff", mid: "#00bcd4", deep: "#00566b", rim: "rgba(190, 252, 255, 0.60)", particle: "#00d9f0" }
  ];

  const THEMES = {
    lavender: {
      id: "lavender",
      name: "Soft Lavender",
      swatch: "linear-gradient(135deg, #f2f4fb, #cfd7ec)",
      bgTop: "#f2f4fb",
      bgMid: "#e8edf8",
      bgBot: "#dde4f5",
      fieldFill: "rgba(255, 255, 255, 0.36)",
      wallStroke: "rgba(110, 128, 174, 0.24)",
      ceilTop: "#bcc6e0",
      ceilMid: "#cdd6ec",
      ceilBot: "#9aa7c9",
      ceilLip: "#8896bd",
      deckMid: "rgba(213, 222, 244, 0.62)",
      deckBot: "rgba(202, 213, 238, 0.90)",
      labelColor: "#536082",
      ringFill: "rgba(255, 255, 255, 0.78)",
      ringStroke: "rgba(114, 132, 178, 0.38)",
      dark: false
    },
    ocean: {
      id: "ocean",
      name: "Ocean Mist",
      swatch: "linear-gradient(135deg, #ecf9fc, #b8dfec)",
      bgTop: "#eefafd",
      bgMid: "#dff3f8",
      bgBot: "#cdeaf3",
      fieldFill: "rgba(255, 255, 255, 0.34)",
      wallStroke: "rgba(56, 132, 160, 0.24)",
      ceilTop: "#9cc9d9",
      ceilMid: "#b5dce8",
      ceilBot: "#7ab0c4",
      ceilLip: "#629cb2",
      deckMid: "rgba(195, 228, 240, 0.65)",
      deckBot: "rgba(176, 218, 234, 0.92)",
      labelColor: "#2d5d73",
      ringFill: "rgba(255, 255, 255, 0.80)",
      ringStroke: "rgba(56, 132, 160, 0.38)",
      dark: false
    },
    sunset: {
      id: "sunset",
      name: "Sunset Peach",
      swatch: "linear-gradient(135deg, #fdf3ec, #f2ccb8)",
      bgTop: "#fdf4ee",
      bgMid: "#fae7dc",
      bgBot: "#f4d7c8",
      fieldFill: "rgba(255, 255, 255, 0.34)",
      wallStroke: "rgba(176, 112, 92, 0.24)",
      ceilTop: "#deb6a3",
      ceilMid: "#ebc8b7",
      ceilBot: "#c79680",
      ceilLip: "#b3806a",
      deckMid: "rgba(243, 211, 194, 0.64)",
      deckBot: "rgba(235, 196, 176, 0.92)",
      labelColor: "#754b40",
      ringFill: "rgba(255, 255, 255, 0.80)",
      ringStroke: "rgba(176, 112, 92, 0.38)",
      dark: false
    },
    midnight: {
      id: "midnight",
      name: "Midnight Neon",
      swatch: "linear-gradient(135deg, #212c54, #0d1328)",
      bgTop: "#1a2342",
      bgMid: "#141c36",
      bgBot: "#0e152b",
      fieldFill: "rgba(255, 255, 255, 0.04)",
      wallStroke: "rgba(124, 156, 240, 0.24)",
      ceilTop: "#2c3a66",
      ceilMid: "#36467a",
      ceilBot: "#202c52",
      ceilLip: "#4e63a3",
      deckMid: "rgba(22, 30, 58, 0.72)",
      deckBot: "rgba(14, 20, 42, 0.96)",
      labelColor: "#a8b9e6",
      ringFill: "rgba(32, 44, 80, 0.82)",
      ringStroke: "rgba(124, 156, 240, 0.42)",
      dark: true
    }
  };

  class BubbleRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.dpr = Math.min(global.devicePixelRatio || 1, 2.5);
      this.sprites = [];
      this.specialSprites = {};
      this.cachedRadius = 0;
      this.cachedDpr = 0;
      this.spritePad = 7;
    }

    getPalette() {
      return BUBBLE_PALETTE;
    }

    getThemes() {
      return THEMES;
    }

    resize(cssWidth, cssHeight, bubbleRadius) {
      this.dpr = Math.min(global.devicePixelRatio || 1, 2.5);
      this.canvas.width = Math.max(1, Math.round(cssWidth * this.dpr));
      this.canvas.height = Math.max(1, Math.round(cssHeight * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (Math.abs(bubbleRadius - this.cachedRadius) > 0.25 || this.dpr !== this.cachedDpr) {
        this._buildSprites(bubbleRadius);
      }
    }

    _makeOffscreen(logicalSize) {
      const pixelSize = Math.max(4, Math.ceil(logicalSize * this.dpr));
      const off = document.createElement("canvas");
      off.width = pixelSize;
      off.height = pixelSize;
      const c = off.getContext("2d");
      c.scale(this.dpr, this.dpr);
      return { off, c };
    }

    _drawGlossSpecular(c, cx, cy, r) {
      c.save();
      c.translate(cx - r * 0.33, cy - r * 0.35);
      c.rotate(-Math.PI / 4.4);
      const specGrad = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.44);
      specGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.94)");
      specGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.42)");
      specGrad.addColorStop(1.0, "rgba(255, 255, 255, 0)");
      c.scale(1.15, 0.68);
      c.beginPath();
      c.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      c.fillStyle = specGrad;
      c.fill();
      c.restore();

      c.beginPath();
      c.arc(cx - r * 0.54, cy - r * 0.06, Math.max(1.2, r * 0.095), 0, Math.PI * 2);
      c.fillStyle = "rgba(255, 255, 255, 0.72)";
      c.fill();

      c.beginPath();
      c.arc(cx, cy, r - 0.45, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255, 255, 255, 0.28)";
      c.lineWidth = 1.1;
      c.stroke();
    }

    _drawDropShadow(c, cx, cy, r) {
      const sx = cx + r * 0.08;
      const sy = cy + r * 0.14;
      const sr = r * 1.12;
      const grad = c.createRadialGradient(sx, sy, r * 0.55, sx, sy, sr);
      grad.addColorStop(0.0, "rgba(22, 32, 62, 0.28)");
      grad.addColorStop(0.68, "rgba(22, 32, 62, 0.16)");
      grad.addColorStop(1.0, "rgba(22, 32, 62, 0)");
      c.beginPath();
      c.arc(sx, sy, sr, 0, Math.PI * 2);
      c.fillStyle = grad;
      c.fill();
    }

    _buildSprites(radius) {
      this.cachedRadius = radius;
      this.cachedDpr = this.dpr;
      this.sprites = [];
      this.specialSprites = {};

      const pad = this.spritePad;
      const logicalSize = (radius + pad) * 2;
      const cx = logicalSize / 2;
      const cy = logicalSize / 2;
      const r = Math.max(2, radius - 0.65);

      // 1. Standard 6 glossy color spheres
      for (let i = 0; i < BUBBLE_PALETTE.length; i++) {
        const pal = BUBBLE_PALETTE[i];
        const { off, c } = this._makeOffscreen(logicalSize);

        this._drawDropShadow(c, cx, cy, r);

        const bodyGrad = c.createRadialGradient(cx - r * 0.34, cy - r * 0.36, r * 0.06, cx, cy, r);
        bodyGrad.addColorStop(0.0, pal.core);
        bodyGrad.addColorStop(0.46, pal.mid);
        bodyGrad.addColorStop(0.88, pal.deep);
        bodyGrad.addColorStop(1.0, pal.deep);

        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = bodyGrad;
        c.fill();

        // Inner rim light
        c.save();
        c.beginPath();
        c.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
        c.clip();
        const rimGrad = c.createRadialGradient(cx + r * 0.38, cy + r * 0.42, r * 0.08, cx + r * 0.34, cy + r * 0.38, r * 0.95);
        rimGrad.addColorStop(0.0, pal.rim);
        rimGrad.addColorStop(0.55, "rgba(255,255,255,0)");
        c.fillStyle = rimGrad;
        c.fillRect(cx - r, cy - r, r * 2, r * 2);
        c.restore();

        this._drawGlossSpecular(c, cx, cy, r);
        this.sprites.push({ canvas: off, logicalSize });
      }

      // 2. Stone obstacle orb
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.32, r * 0.08, cx, cy, r);
        g.addColorStop(0.0, "#cbd5e1");
        g.addColorStop(0.48, "#64748b");
        g.addColorStop(0.9, "#334155");
        g.addColorStop(1.0, "#1e293b");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = g;
        c.fill();

        // Subtle stone bevel ring
        c.strokeStyle = "rgba(226, 232, 240, 0.38)";
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        c.stroke();

        // Metallic rivets
        c.fillStyle = "rgba(241, 245, 249, 0.5)";
        for (let a = 0; a < 4; a++) {
          const ang = (Math.PI / 4) + (a * Math.PI / 2);
          c.beginPath();
          c.arc(cx + Math.cos(ang) * r * 0.5, cy + Math.sin(ang) * r * 0.5, 1.5, 0, Math.PI * 2);
          c.fill();
        }
        this.specialSprites.stone = { canvas: off, logicalSize };
      }

      // 3. Rainbow Power-Up orb
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const cols = ["#ff3855", "#ffca1a", "#10cf74", "#00d9f0", "#2484ff", "#b547ff"];
        for (let i = 0; i < 6; i++) {
          const a0 = (i * Math.PI) / 3 - Math.PI / 2;
          const a1 = a0 + Math.PI / 3 + 0.04;
          c.beginPath();
          c.moveTo(cx, cy);
          c.arc(cx, cy, r, a0, a1);
          c.closePath();
          c.fillStyle = cols[i];
          c.fill();
        }
        const centerGlow = c.createRadialGradient(cx, cy, 0, cx, cy, r);
        centerGlow.addColorStop(0, "rgba(255,255,255,0.85)");
        centerGlow.addColorStop(0.42, "rgba(255,255,255,0.12)");
        centerGlow.addColorStop(0.85, "rgba(0,0,0,0.22)");
        centerGlow.addColorStop(1, "rgba(0,0,0,0.36)");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = centerGlow;
        c.fill();
        this._drawGlossSpecular(c, cx, cy, r);
        this.specialSprites.rainbow = { canvas: off, logicalSize };
      }

      // 4. Bomb Power-Up orb
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const g = c.createRadialGradient(cx - r * 0.25, cy - r * 0.28, r * 0.06, cx, cy, r);
        g.addColorStop(0.0, "#64748b");
        g.addColorStop(0.45, "#1e293b");
        g.addColorStop(0.88, "#0f172a");
        g.addColorStop(1.0, "#020617");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = g;
        c.fill();

        // Glowing explosive core
        const core = c.createRadialGradient(cx, cy + r * 0.06, 0, cx, cy + r * 0.06, r * 0.56);
        core.addColorStop(0, "#fff7ae");
        core.addColorStop(0.45, "#f97316");
        core.addColorStop(1, "rgba(239, 68, 68, 0)");
        c.beginPath();
        c.arc(cx, cy + r * 0.06, r * 0.56, 0, Math.PI * 2);
        c.fillStyle = core;
        c.fill();

        // Spark star at top
        c.fillStyle = "#fde047";
        c.beginPath();
        c.arc(cx + r * 0.28, cy - r * 0.52, r * 0.22, 0, Math.PI * 2);
        c.fill();
        this._drawGlossSpecular(c, cx, cy, r);
        this.specialSprites.bomb = { canvas: off, logicalSize };
      }

      // 5. Lightning Power-Up orb
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const g = c.createRadialGradient(cx - r * 0.28, cy - r * 0.3, r * 0.06, cx, cy, r);
        g.addColorStop(0.0, "#e0faff");
        g.addColorStop(0.45, "#06b6d4");
        g.addColorStop(0.88, "#1d4ed8");
        g.addColorStop(1.0, "#1e1b4b");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = g;
        c.fill();

        // Crisp lightning bolt emblem
        c.beginPath();
        c.moveTo(cx + r * 0.08, cy - r * 0.56);
        c.lineTo(cx - r * 0.32, cy + r * 0.04);
        c.lineTo(cx + r * 0.02, cy + r * 0.04);
        c.lineTo(cx - r * 0.12, cy + r * 0.56);
        c.lineTo(cx + r * 0.34, cy - r * 0.06);
        c.lineTo(cx - r * 0.02, cy - r * 0.06);
        c.closePath();
        c.fillStyle = "#fef08a";
        c.fill();
        c.strokeStyle = "#ffffff";
        c.lineWidth = 1.1;
        c.stroke();

        this._drawGlossSpecular(c, cx, cy, r);
        this.specialSprites.lightning = { canvas: off, logicalSize };
      }

      // 6. Fever Fireball orb
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const g = c.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
        g.addColorStop(0.0, "#ffffff");
        g.addColorStop(0.32, "#fde047");
        g.addColorStop(0.68, "#f97316");
        g.addColorStop(1.0, "#dc2626");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = g;
        c.fill();
        this._drawGlossSpecular(c, cx, cy, r);
        this.specialSprites.fireball = { canvas: off, logicalSize };
      }
    }

    drawBubble(colorId, x, y, scale, alpha, special, obstacle, bonus) {
      const ctx = this.ctx;
      const sp = special
        ? this.specialSprites[special]
        : obstacle === "stone"
          ? this.specialSprites.stone
          : this.sprites[colorId];
      if (!sp) return;

      const s = scale || 1;
      const size = sp.logicalSize * s;
      const half = size / 2;

      ctx.save();
      if (alpha !== undefined && alpha < 1) {
        ctx.globalAlpha = Math.max(0, alpha);
      }
      ctx.drawImage(sp.canvas, x - half, y - half, size, size);

      const r = this.cachedRadius * s;

      // Frosted Ice crystalline overlay
      if (obstacle === "ice") {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.96, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(210, 244, 255, 0.42)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.lineWidth = 2.1;
        ctx.stroke();

        // Crystalline ice facets
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.45, y - r * 0.25);
        ctx.lineTo(x + r * 0.1, y - r * 0.55);
        ctx.lineTo(x + r * 0.48, y + r * 0.1);
        ctx.moveTo(x - r * 0.35, y + r * 0.38);
        ctx.lineTo(x + r * 0.15, y + r * 0.12);
        ctx.stroke();
      }

      // Star x2 bonus emblem
      if (bonus === 2 && !special && obstacle !== "stone") {
        ctx.font = `900 ${Math.max(9, Math.round(r * 0.68))}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = "rgba(31, 41, 66, 0.72)";
        ctx.strokeText("x2", x, y + 0.5);
        ctx.fillStyle = "#fff8b8";
        ctx.fillText("x2", x, y + 0.5);
      }

      ctx.restore();
    }

    render(state, nowSec) {
      const ctx = this.ctx;
      const theme = THEMES[state.themeId] || THEMES.lavender;
      const { width, height, playLeft, playRight, playTop, playWidth } = state.metrics;

      // 1. Theme background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, theme.bgTop);
      bgGrad.addColorStop(0.62, theme.bgMid);
      bgGrad.addColorStop(1, theme.bgBot);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Playfield frame & side rails
      ctx.save();
      ctx.fillStyle = theme.fieldFill;
      ctx.fillRect(playLeft, playTop, playWidth, height - playTop);
      ctx.strokeStyle = theme.wallStroke;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(playLeft + 0.5, playTop);
      ctx.lineTo(playLeft + 0.5, height);
      ctx.moveTo(playRight - 0.5, playTop);
      ctx.lineTo(playRight - 0.5, height);
      ctx.stroke();
      ctx.restore();

      // Fever x2 golden perimeter glow
      if (state.feverShots > 0) {
        ctx.save();
        const pulse = 0.55 + 0.45 * Math.sin(nowSec * 9);
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.42 + 0.35 * pulse})`;
        ctx.lineWidth = 5;
        ctx.strokeRect(playLeft + 2.5, playTop + 2.5, playWidth - 5, height - playTop - 5);
        ctx.restore();
      }

      // Screen shake
      ctx.save();
      if (state.shakeTime > 0) {
        const mag = state.shakeIntensity * (state.shakeTime / state.shakeDuration);
        ctx.translate((Math.random() - 0.5) * 2 * mag, (Math.random() - 0.5) * 2 * mag);
      }

      // 2. Descending ceiling bar
      this._drawCeiling(ctx, state, theme);

      // 3. Danger line warning
      this._drawDangerLine(ctx, state, nowSec);

      // 4. Drop Multiplier Buckets (x2 / x3 / x5 / x3 / x2)
      this._drawBuckets(ctx, state, theme);

      // 5. Dotted trajectory & ghost landing slot
      if (state.isAiming && !state.aimCancelled && state.trajectory && state.trajectory.points.length >= 2) {
        this._drawTrajectory(ctx, state, nowSec);
      }

      // 6. Grid bubbles with shockwave ripple offsets
      const grid = state.grid;
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (!cell) continue;
          const pos = state.cellToXY(r, c);
          const scale = cell.popAnim > 0 ? 1 + Math.sin(cell.popAnim * Math.PI) * 0.14 : 1;
          this.drawBubble(
            cell.color,
            pos.x + (cell.ox || 0),
            pos.y + (cell.oy || 0),
            scale,
            1,
            null,
            cell.obstacle,
            cell.bonus
          );
        }
      }

      // 7. Falling detached bubbles
      for (let i = 0; i < state.fallingBubbles.length; i++) {
        const fb = state.fallingBubbles[i];
        this.drawBubble(fb.color, fb.x, fb.y, fb.scale, fb.alpha, null, fb.obstacle, fb.bonus);
      }

      // 8. Active flying shot bubble
      if (state.shot) {
        this.drawBubble(state.shot.color, state.shot.x, state.shot.y, 1, 1, state.shot.special);
      }

      // 9. Bottom launcher, NEXT swap, Power-Up orb, DROP pips
      this._drawLauncher(ctx, state, theme, nowSec);

      // 10. Lightning beams, pop rings & glossy particles
      this._drawEffects(ctx, state);

      // 11. Floating score popups & combo/fever callouts
      this._drawFloatTexts(ctx, state);

      // Fever HUD pill near top of playfield
      if (state.feverShots > 0) {
        this._drawFeverPill(ctx, state, nowSec);
      }

      ctx.restore();
    }

    _drawCeiling(ctx, state, theme) {
      const { playLeft, playWidth, playTop } = state.metrics;
      const ceilBottom = playTop + state.visualCeilingY;
      if (ceilBottom <= 0) return;

      const ceilGrad = ctx.createLinearGradient(0, 0, 0, ceilBottom);
      ceilGrad.addColorStop(0, theme.ceilTop);
      ceilGrad.addColorStop(0.82, theme.ceilMid);
      ceilGrad.addColorStop(1, theme.ceilBot);
      ctx.fillStyle = ceilGrad;
      ctx.fillRect(playLeft, 0, playWidth, ceilBottom);

      if (state.visualCeilingY > 6) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(playLeft, 0, playWidth, ceilBottom - 4);
        ctx.clip();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 4;
        for (let x = playLeft - ceilBottom; x < playLeft + playWidth + ceilBottom; x += 20) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + ceilBottom, ceilBottom);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.fillStyle = theme.ceilLip;
      ctx.fillRect(playLeft, Math.max(0, ceilBottom - 4), playWidth, 4);
    }

    _drawDangerLine(ctx, state, nowSec) {
      const { playLeft, playRight, dangerY } = state.metrics;
      const warning = state.nearDanger;
      const pulse = warning ? 0.55 + 0.45 * Math.sin(nowSec * 8) : 0.34;

      ctx.save();
      if (warning) {
        const warnGrad = ctx.createLinearGradient(0, dangerY - 22, 0, dangerY + 6);
        warnGrad.addColorStop(0, "rgba(240, 30, 60, 0)");
        warnGrad.addColorStop(1, `rgba(240, 30, 60, ${0.15 * pulse})`);
        ctx.fillStyle = warnGrad;
        ctx.fillRect(playLeft, dangerY - 22, playRight - playLeft, 28);
      }

      ctx.strokeStyle = warning
        ? `rgba(235, 35, 68, ${0.65 + 0.32 * pulse})`
        : "rgba(200, 82, 102, 0.38)";
      ctx.lineWidth = warning ? 2.2 : 1.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(playLeft + 6, dangerY);
      ctx.lineTo(playRight - 6, dangerY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    _drawBuckets(ctx, state, theme) {
      const buckets = state.buckets;
      if (!buckets || buckets.length === 0) return;

      ctx.save();
      for (let i = 0; i < buckets.length; i++) {
        const b = buckets[i];
        const flash = b.flash > 0 ? b.flash : 0;
        const pad = 2.5;
        const bx = b.x + pad;
        const bw = b.w - pad * 2;
        const bh = b.h;
        const by = b.y - flash * 3;

        const isGold = b.mult >= 5;
        const isBlue = b.mult === 3;

        this._roundRect(ctx, bx, by, bw, bh, 7);
        if (flash > 0.05) {
          ctx.fillStyle = isGold ? "rgba(245, 158, 11, 0.88)" : isBlue ? "rgba(59, 110, 246, 0.82)" : "rgba(16, 185, 129, 0.82)";
        } else {
          ctx.fillStyle = theme.dark
            ? (isGold ? "rgba(245, 158, 11, 0.22)" : isBlue ? "rgba(59, 110, 246, 0.18)" : "rgba(148, 163, 184, 0.14)")
            : (isGold ? "rgba(245, 158, 11, 0.20)" : isBlue ? "rgba(59, 110, 246, 0.15)" : "rgba(110, 128, 174, 0.12)");
        }
        ctx.fill();

        ctx.strokeStyle = isGold
          ? "rgba(245, 158, 11, 0.55)"
          : isBlue
            ? "rgba(59, 110, 246, 0.40)"
            : "rgba(110, 128, 174, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = "800 10.5px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = flash > 0.05
          ? "#ffffff"
          : (isGold ? (theme.dark ? "#fcd34d" : "#b45309") : theme.labelColor);
        ctx.fillText("x" + b.mult, bx + bw / 2, by + bh / 2 + 0.5);
      }
      ctx.restore();
    }

    _drawTrajectory(ctx, state, nowSec) {
      const pts = state.trajectory.points;
      const activeSpecial = state.activeSpecial;
      const activeColor = BUBBLE_PALETTE[state.activeColor] || BUBBLE_PALETTE[0];
      const dotColor = activeSpecial === "fireball"
        ? "#f97316"
        : activeSpecial === "lightning"
          ? "#06b6d4"
          : activeSpecial === "bomb"
            ? "#ef4444"
            : activeSpecial === "rainbow"
              ? "#a855f7"
              : activeColor.mid;

      const { radius } = state.metrics;
      ctx.save();
      const dotSpacing = Math.max(10, radius * 0.68);
      const offset = (nowSec * 52) % dotSpacing;

      let carried = offset;
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1) continue;

        const ux = dx / segLen;
        const uy = dy / segLen;
        let dist = carried;
        while (dist < segLen) {
          const x = p1.x + ux * dist;
          const y = p1.y + uy * dist;

          ctx.beginPath();
          ctx.arc(x, y, 3.4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.fill();

          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = dotColor;
          ctx.fill();

          dist += dotSpacing;
        }
        carried = dist - segLen;
      }

      if (state.trajectory.targetCell && activeSpecial !== "fireball") {
        const targetPos = state.cellToXY(state.trajectory.targetCell.r, state.trajectory.targetCell.c);
        const pulse = 0.94 + 0.06 * Math.sin(nowSec * 9);

        ctx.beginPath();
        ctx.arc(targetPos.x, targetPos.y, radius * 0.92 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.globalAlpha = 0.22;
        ctx.fill();

        ctx.globalAlpha = 0.88;
        ctx.strokeStyle = dotColor;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(targetPos.x, targetPos.y, radius * 0.92 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    _drawLauncher(ctx, state, theme, nowSec) {
      const { launcherX, launcherY, nextX, nextY, powerX, powerY, radius, playLeft, playRight } = state.metrics;

      ctx.save();
      const deckTop = launcherY - radius * 1.48;
      const deckGrad = ctx.createLinearGradient(0, deckTop, 0, state.metrics.height);
      deckGrad.addColorStop(0, "rgba(0,0,0,0)");
      deckGrad.addColorStop(0.28, theme.deckMid);
      deckGrad.addColorStop(1, theme.deckBot);
      ctx.fillStyle = deckGrad;
      ctx.fillRect(playLeft, deckTop, playRight - playLeft, state.metrics.height - deckTop);

      // Center Turret Ring
      const ringR = radius * 1.38;
      ctx.beginPath();
      ctx.arc(launcherX, launcherY, ringR, 0, Math.PI * 2);
      ctx.fillStyle = theme.ringFill;
      ctx.fill();
      ctx.strokeStyle = theme.ringStroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Combo / Fever Charge Progress Arc around turret ring
      const chargeFrac = Math.min(1, state.comboStreak / 5);
      if (chargeFrac > 0) {
        ctx.beginPath();
        ctx.arc(launcherX, launcherY, ringR + 2.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chargeFrac);
        ctx.strokeStyle = state.feverShots > 0 ? "#f59e0b" : "#3b6ef6";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // Aim Pointer Chevron
      ctx.save();
      ctx.translate(launcherX, launcherY);
      ctx.rotate(state.aimAngle);
      const tipDist = ringR + 10;
      ctx.beginPath();
      ctx.moveTo(tipDist, 0);
      ctx.lineTo(ringR - 1, -6.5);
      ctx.lineTo(ringR - 1, 6.5);
      ctx.closePath();
      ctx.fillStyle = state.aimCancelled ? "#94a3b8" : (state.feverShots > 0 ? "#f59e0b" : "#3b6ef6");
      ctx.fill();
      ctx.restore();

      // Active Bubble in Launcher
      if (!state.shot && (state.activeColor !== null || state.activeSpecial)) {
        const bob = state.swapAnim > 0 ? 1 + Math.sin(state.swapAnim * Math.PI) * 0.16 : 1;
        this.drawBubble(state.activeColor, launcherX, launcherY, bob, 1, state.activeSpecial);
      }

      // Cancel hint pill if user drags below safe aim zone
      if (state.isAiming && state.aimCancelled) {
        ctx.font = "700 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = "Release to cancel";
        const tw = ctx.measureText(label).width + 18;
        const bx = launcherX - tw / 2;
        const by = launcherY - ringR - 26;
        this._roundRect(ctx, bx, by, tw, 20, 10);
        ctx.fillStyle = "rgba(24, 32, 56, 0.84)";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, launcherX, by + 10.5);
      }

      // DROP countdown pips cleanly centered beneath launcher
      const pipY = launcherY + ringR + 8;
      const totalPips = state.shotsPerDrop;
      const remaining = Math.max(0, state.shotsUntilDrop);
      const pipGap = 9.5;
      const startX = launcherX - ((totalPips - 1) * pipGap) / 2;
      for (let i = 0; i < totalPips; i++) {
        const px = startX + i * pipGap;
        const isFilled = i < remaining;
        ctx.beginPath();
        ctx.arc(px, pipY, 3.2, 0, Math.PI * 2);
        if (isFilled) {
          ctx.fillStyle = remaining <= 1
            ? (Math.sin(nowSec * 12) > 0 ? "#ef4444" : "#f97316")
            : "#5b7cfa";
        } else {
          ctx.fillStyle = theme.dark ? "rgba(148, 163, 184, 0.25)" : "rgba(120, 136, 178, 0.28)";
        }
        ctx.fill();
      }

      // LEFT: NEXT Bubble Preview + Swap Hit Zone
      const sideRingR = radius * 0.98;
      ctx.beginPath();
      ctx.arc(nextX, nextY, sideRingR, 0, Math.PI * 2);
      ctx.fillStyle = theme.ringFill;
      ctx.fill();
      ctx.strokeStyle = theme.ringStroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (state.nextColor !== null) {
        this.drawBubble(state.nextColor, nextX, nextY, 0.78, 1);
      }
      ctx.font = "800 9px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = theme.labelColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("SWAP ⇄", nextX, nextY + sideRingR + 4);

      // RIGHT: Power-Up Charge Orb (Rainbow / Bomb / Lightning)
      const isReady = state.powerCharge >= state.powerChargeMax;
      const pulse = isReady ? 1 + 0.06 * Math.sin(nowSec * 8) : 1;

      ctx.beginPath();
      ctx.arc(powerX, powerY, sideRingR * pulse, 0, Math.PI * 2);
      ctx.fillStyle = isReady ? "rgba(254, 243, 199, 0.92)" : theme.ringFill;
      ctx.fill();
      ctx.strokeStyle = isReady ? "#f59e0b" : theme.ringStroke;
      ctx.lineWidth = isReady ? 2.4 : 1.6;
      ctx.stroke();

      // Charge arc around Power-Up orb
      const pFrac = Math.min(1, state.powerCharge / state.powerChargeMax);
      if (pFrac > 0 && !isReady) {
        ctx.beginPath();
        ctx.arc(powerX, powerY, sideRingR + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pFrac);
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      this.drawBubble(0, powerX, powerY, 0.76 * pulse, isReady ? 1 : 0.42, state.readyPowerType);

      ctx.font = "800 9px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = isReady ? "#d97706" : theme.labelColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const pLabel = state.activeSpecial && state.activeSpecial !== "fireball"
        ? "ARMED!"
        : isReady
          ? state.readyPowerType.toUpperCase()
          : `${state.powerCharge}/${state.powerChargeMax}`;
      ctx.fillText(pLabel, powerX, powerY + sideRingR + 4);

      ctx.restore();
    }

    _drawFeverPill(ctx, state, nowSec) {
      const { launcherX, playTop } = state.metrics;
      const pulse = 1 + 0.04 * Math.sin(nowSec * 10);
      ctx.save();
      ctx.translate(launcherX, playTop + Math.max(18, state.visualCeilingY + 18));
      ctx.scale(pulse, pulse);
      const text = `FEVER x2 (${state.feverShots})`;
      ctx.font = "900 11px system-ui, -apple-system, sans-serif";
      const tw = ctx.measureText(text).width + 20;
      this._roundRect(ctx, -tw / 2, -11, tw, 22, 11);
      ctx.fillStyle = "rgba(245, 158, 11, 0.94)";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0.5);
      ctx.restore();
    }

    _drawEffects(ctx, state) {
      // Lightning row-clear beams
      for (let i = 0; i < state.lightningBeams.length; i++) {
        const b = state.lightningBeams[i];
        const alpha = Math.max(0, b.life / b.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 10 * alpha;
        ctx.beginPath();
        ctx.moveTo(state.metrics.playLeft, b.y);
        for (let x = state.metrics.playLeft + 24; x < state.metrics.playRight; x += 24) {
          ctx.lineTo(x, b.y + (Math.random() - 0.5) * 14);
        }
        ctx.lineTo(state.metrics.playRight, b.y);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.5 * alpha;
        ctx.stroke();
        ctx.restore();
      }

      // Expanding pop rings
      for (let i = 0; i < state.popRings.length; i++) {
        const ring = state.popRings[i];
        const t = 1 - ring.life / ring.maxLife;
        const r = ring.startR + (ring.endR - ring.startR) * t;
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - t) * 0.85);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = Math.max(1, 3.5 * (1 - t));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Burst particles
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
        ctx.fill();

        if (p.highlight) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.22, p.y - p.size * 0.22, p.size * 0.26, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawFloatTexts(ctx, state) {
      for (let i = 0; i < state.floatTexts.length; i++) {
        const ft = state.floatTexts[i];
        const progress = 1 - ft.life / ft.maxLife;
        const alpha = progress < 0.72 ? 1 : Math.max(0, (1 - progress) / 0.28);
        const popScale = progress < 0.14 ? 0.75 + (progress / 0.14) * 0.33 : 1.0;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(ft.x, ft.y);
        ctx.scale(popScale, popScale);
        ctx.font = `900 ${ft.fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = ft.isBanner ? 5 : 3.5;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
        ctx.lineJoin = "round";
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  global.BubbleRenderer = BubbleRenderer;
})(window);
