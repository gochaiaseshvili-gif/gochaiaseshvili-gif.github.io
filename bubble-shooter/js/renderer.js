/**
 * High-FPS 3D Crystal Glossy Canvas Renderer for New Bubble Shooter
 * Features:
 * - Pre-rendered DPR-scaled crystal 3D bubble sprites with subsurface glass glow
 * - Cached subtle honeycomb background pattern + drifting soft bokeh orbs + glass side rails
 * - Sculpted 3D rotating cannon turret with color-matched glow + luminous pearl aim + ghost bubble
 * - Comet flight trail, 4-point starburst sparkles, 3D arcade multiplier buckets with light beams
 */
(function (global) {
  "use strict";

  const BUBBLE_PALETTE = [
    { id: 0, name: "red",    core: "#ff9aa4", mid: "#f01e3c", deep: "#7e041a", glow: "rgba(255, 72, 102, 0.42)", rim: "rgba(255, 205, 212, 0.65)", particle: "#ff3855" },
    { id: 1, name: "blue",   core: "#85d0ff", mid: "#146eff", deep: "#06277a", glow: "rgba(38, 132, 255, 0.42)", rim: "rgba(182, 228, 255, 0.68)", particle: "#2484ff" },
    { id: 2, name: "green",  core: "#7effbe", mid: "#07ba64", deep: "#014c28", glow: "rgba(16, 207, 116, 0.40)", rim: "rgba(186, 255, 220, 0.64)", particle: "#10cf74" },
    { id: 3, name: "yellow", core: "#fff99c", mid: "#f7b500", deep: "#8f4d00", glow: "rgba(255, 198, 26, 0.44)", rim: "rgba(255, 250, 188, 0.72)", particle: "#ffca1a" },
    { id: 4, name: "violet", core: "#f0adff", mid: "#9e24ff", deep: "#43047d", glow: "rgba(176, 68, 255, 0.42)", rim: "rgba(238, 198, 255, 0.66)", particle: "#b547ff" },
    { id: 5, name: "cyan",   core: "#a6fbff", mid: "#00bcd4", deep: "#004c60", glow: "rgba(0, 214, 240, 0.42)",  rim: "rgba(202, 253, 255, 0.68)", particle: "#00d9f0" }
  ];

  const THEMES = {
    lavender: {
      id: "lavender",
      name: "Crystal Lake",
      photo: "assets/bg-lake.jpg",
      swatch: "url('assets/bg-lake.jpg') center/cover",
      bgTop: "#27637a",
      bgMid: "#19485e",
      bgBot: "#0e2d40",
      fieldTop: "rgba(255, 255, 255, 0.0)",
      fieldBot: "rgba(8, 28, 42, 0.10)",
      hexStroke: "rgba(210, 244, 255, 0.025)",
      bokehColors: ["rgba(255,255,255,0.22)", "rgba(164,236,248,0.16)", "rgba(216,196,255,0.14)"],
      railLight: "rgba(200, 244, 255, 0.38)",
      railDark: "rgba(6, 22, 36, 0.50)",
      ceilTop: "#1a4d66",
      ceilMid: "#22607d",
      ceilBot: "#12364a",
      ceilLip: "#67e8f9",
      deckMid: "rgba(12, 40, 58, 0.68)",
      deckBot: "rgba(8, 26, 40, 0.94)",
      labelColor: "#d6f2ff",
      ringFill: "rgba(14, 48, 68, 0.84)",
      ringStroke: "rgba(165, 232, 252, 0.50)",
      dark: true
    },
    ocean: {
      id: "ocean",
      name: "Real Water",
      photo: "assets/bg-water.jpg?v=2",
      swatch: "url('assets/bg-water.jpg?v=2') center/cover",
      bgTop: "#0e6799",
      bgMid: "#0a4c78",
      bgBot: "#062c4d",
      fieldTop: "rgba(255, 255, 255, 0.0)",
      fieldBot: "rgba(4, 24, 46, 0.08)",
      hexStroke: "rgba(180, 240, 255, 0.025)",
      bokehColors: ["rgba(210,248,255,0.22)", "rgba(120,224,255,0.16)", "rgba(255,255,255,0.18)"],
      railLight: "rgba(164, 236, 255, 0.38)",
      railDark: "rgba(3, 22, 42, 0.52)",
      ceilTop: "#0a4e7a",
      ceilMid: "#0e6496",
      ceilBot: "#073657",
      ceilLip: "#38bdf8",
      deckMid: "rgba(6, 38, 68, 0.68)",
      deckBot: "rgba(4, 24, 46, 0.94)",
      labelColor: "#cbeeff",
      ringFill: "rgba(10, 50, 86, 0.84)",
      ringStroke: "rgba(125, 222, 255, 0.52)",
      dark: true
    },
    sunset: {
      id: "sunset",
      name: "Sunset Beach",
      photo: "assets/bg-sunset.jpg",
      swatch: "url('assets/bg-sunset.jpg') center/cover",
      bgTop: "#9c4b5c",
      bgMid: "#66304c",
      bgBot: "#2c1830",
      fieldTop: "rgba(255, 255, 255, 0.0)",
      fieldBot: "rgba(34, 12, 28, 0.12)",
      hexStroke: "rgba(255, 220, 200, 0.025)",
      bokehColors: ["rgba(255,232,196,0.24)", "rgba(255,176,156,0.18)", "rgba(255,255,255,0.16)"],
      railLight: "rgba(255, 212, 186, 0.40)",
      railDark: "rgba(36, 12, 26, 0.52)",
      ceilTop: "#6d2e46",
      ceilMid: "#873b56",
      ceilBot: "#4c1e33",
      ceilLip: "#fb923c",
      deckMid: "rgba(48, 20, 40, 0.68)",
      deckBot: "rgba(28, 12, 28, 0.94)",
      labelColor: "#ffe4d4",
      ringFill: "rgba(56, 24, 46, 0.84)",
      ringStroke: "rgba(255, 198, 168, 0.52)",
      dark: true
    },
    midnight: {
      id: "midnight",
      name: "Cosmic Galaxy",
      photo: "assets/bg-space.jpg",
      swatch: "url('assets/bg-space.jpg') center/cover",
      bgTop: "#161f42",
      bgMid: "#0f1633",
      bgBot: "#080c1f",
      fieldTop: "rgba(255, 255, 255, 0.0)",
      fieldBot: "rgba(6, 10, 28, 0.12)",
      hexStroke: "rgba(150, 180, 255, 0.03)",
      bokehColors: ["rgba(140,180,255,0.18)", "rgba(196,130,255,0.16)", "rgba(86,232,255,0.14)"],
      railLight: "rgba(158, 190, 255, 0.36)",
      railDark: "rgba(6, 10, 26, 0.60)",
      ceilTop: "#232e5c",
      ceilMid: "#2e3d75",
      ceilBot: "#171f42",
      ceilLip: "#818cf8",
      deckMid: "rgba(16, 22, 48, 0.72)",
      deckBot: "rgba(8, 12, 30, 0.96)",
      labelColor: "#c7d6ff",
      ringFill: "rgba(24, 34, 68, 0.86)",
      ringStroke: "rgba(138, 166, 252, 0.50)",
      dark: true
    }
  };

  class BubbleRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false }) || canvas.getContext("2d");
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.bubbleSkin = "crystal";
      this.sprites = [];
      this.specialSprites = {};
      this.cachedRadius = 0;
      this.cachedDpr = 0;
      this.spritePad = 8;

      this.hexPatternCache = {};
      this._backdropCache = null;
      this._backdropKey = "";
      this._frameGradCache = {};
      this._willPopGlow = null;
      this.bokehOrbs = this._createBokehOrbs();

      // Preload all 4 offline photorealistic theme backgrounds (relative paths, zero CDN)
      this.bgImages = {};
      Object.keys(THEMES).forEach((id) => {
        const t = THEMES[id];
        if (!t.photo) return;
        const img = new Image();
        const entry = { img, ready: false };
        img.onload = () => {
          entry.ready = true;
          this._backdropKey = "";
        };
        img.src = t.photo;
        this.bgImages[id] = entry;
      });
    }

    ensureThemeImage(themeId) {
      const t = THEMES[themeId];
      if (!t || !t.photo) return;
      let entry = this.bgImages[themeId];
      if (entry && entry.img && !entry.img.src) {
        entry.ready = false;
        entry.img.src = t.photo;
      }
    }

    releaseUnusedBitmaps(activeThemeId, aggressive) {
      if (this._backdropCache) {
        this._backdropCache.width = 0;
        this._backdropCache.height = 0;
        this._backdropCache = null;
        this._backdropKey = "";
      }
      if (this._willPopGlow) {
        this._willPopGlow.width = 0;
        this._willPopGlow.height = 0;
        this._willPopGlow = null;
      }
      this._frameGradCache = {};
      this.hexPatternCache = {};

      if (aggressive && this.bgImages) {
        Object.keys(this.bgImages).forEach((id) => {
          if (id === activeThemeId) return;
          const entry = this.bgImages[id];
          if (entry && entry.img && entry.img.src) {
            entry.ready = false;
            entry.img.src = "";
          }
        });
      }
    }

    _createBokehOrbs() {
      const orbs = [];
      for (let i = 0; i < 8; i++) {
        orbs.push({
          nx: (i * 0.14 + 0.08) % 1,
          ny: (i * 0.21 + 0.12) % 1,
          r: 22 + (i % 4) * 14,
          speedY: 0.012 + (i % 3) * 0.006,
          driftX: 10 + (i % 3) * 8,
          phase: i * 1.35,
          colorIdx: i % 3
        });
      }
      return orbs;
    }

    getPalette() {
      return BUBBLE_PALETTE;
    }

    getThemes() {
      return THEMES;
    }

    setBubbleSkin(skinId) {
      const next = (skinId === "fruits" || skinId === "flowers") ? skinId : "crystal";
      if (this.bubbleSkin === next) return;
      this.bubbleSkin = next;
      if (this.cachedRadius > 0) {
        this._buildSprites(this.cachedRadius);
      }
    }

    resize(cssWidth, cssHeight, bubbleRadius) {
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(cssWidth * this.dpr));
      this.canvas.height = Math.max(1, Math.round(cssHeight * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._backdropKey = "";

      if (Math.abs(bubbleRadius - this.cachedRadius) > 0.25 || this.dpr !== this.cachedDpr) {
        this._buildSprites(bubbleRadius);
      }
    }

    _getHexPattern(theme) {
      if (this.hexPatternCache[theme.id]) return this.hexPatternCache[theme.id];
      const s = 18;
      const w = s * 3;
      const h = Math.round(s * Math.sqrt(3));
      const tile = document.createElement("canvas");
      tile.width = w;
      tile.height = h;
      const c = tile.getContext("2d");
      c.strokeStyle = theme.hexStroke;
      c.lineWidth = 1;

      const drawHex = (cx, cy) => {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i;
          const px = cx + s * Math.cos(ang);
          const py = cy + s * Math.sin(ang);
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.stroke();
      };

      drawHex(0, 0);
      drawHex(w, 0);
      drawHex(0, h);
      drawHex(w, h);
      drawHex(w / 2, h / 2);

      const pat = this.ctx.createPattern(tile, "repeat");
      this.hexPatternCache[theme.id] = pat;
      return pat;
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

    _drawDropShadow(c, cx, cy, r) {
      const sx = cx + r * 0.08;
      const sy = cy + r * 0.16;
      const sr = r * 1.15;
      const grad = c.createRadialGradient(sx, sy, r * 0.48, sx, sy, sr);
      grad.addColorStop(0.0, "rgba(20, 30, 62, 0.30)");
      grad.addColorStop(0.66, "rgba(20, 30, 62, 0.15)");
      grad.addColorStop(1.0, "rgba(20, 30, 62, 0)");
      c.beginPath();
      c.arc(sx, sy, sr, 0, Math.PI * 2);
      c.fillStyle = grad;
      c.fill();
    }

    _drawGlossSpecular(c, cx, cy, r) {
      // Primary crisp crystal top-left specular
      c.save();
      c.translate(cx - r * 0.32, cy - r * 0.36);
      c.rotate(-Math.PI / 4.3);
      const specGrad = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.48);
      specGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.98)");
      specGrad.addColorStop(0.48, "rgba(255, 255, 255, 0.50)");
      specGrad.addColorStop(1.0, "rgba(255, 255, 255, 0)");
      c.scale(1.18, 0.64);
      c.beginPath();
      c.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      c.fillStyle = specGrad;
      c.fill();
      c.restore();

      // Secondary pinpoint glint
      c.beginPath();
      c.arc(cx - r * 0.54, cy - r * 0.04, Math.max(1.3, r * 0.10), 0, Math.PI * 2);
      c.fillStyle = "rgba(255, 255, 255, 0.80)";
      c.fill();

      // Delicate bottom-right crystal bounce arc
      c.save();
      c.beginPath();
      c.arc(cx, cy, r * 0.84, Math.PI * 0.14, Math.PI * 0.48);
      c.strokeStyle = "rgba(255, 255, 255, 0.38)";
      c.lineWidth = Math.max(1.2, r * 0.085);
      c.lineCap = "round";
      c.stroke();
      c.restore();

      // Outer Fresnel glass rim
      c.beginPath();
      c.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255, 255, 255, 0.36)";
      c.lineWidth = 1.15;
      c.stroke();
    }

    _drawColorFacet(c, cx, cy, r, colorIndex) {
      c.save();
      c.strokeStyle = "rgba(255, 255, 255, 0.24)";
      c.lineWidth = Math.max(1.1, r * 0.075);
      c.lineCap = "round";
      c.lineJoin = "round";
      const s = r * 0.34;
      c.beginPath();
      if (colorIndex === 0) {
        c.moveTo(cx, cy - s); c.lineTo(cx + s, cy); c.lineTo(cx, cy + s); c.lineTo(cx - s, cy); c.closePath();
      } else if (colorIndex === 1) {
        c.moveTo(cx, cy - s); c.lineTo(cx + s * 0.9, cy + s * 0.75); c.lineTo(cx - s * 0.9, cy + s * 0.75); c.closePath();
      } else if (colorIndex === 2) {
        c.arc(cx, cy, s * 0.72, 0, Math.PI * 2);
      } else if (colorIndex === 3) {
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3 - Math.PI / 6;
          const px = cx + Math.cos(ang) * s * 0.88;
          const py = cy + Math.sin(ang) * s * 0.88;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
      } else if (colorIndex === 4) {
        c.rect(cx - s * 0.65, cy - s * 0.65, s * 1.3, s * 1.3);
      } else {
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? s : s * 0.42;
          const ang = (i * Math.PI) / 4;
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
      }
      c.stroke();
      c.restore();
    }

    _drawFruitArt(c, cx, cy, r, colorIndex) {
      c.save();
      if (colorIndex === 0) {
        // Red -> Juicy Strawberry
        const sy = cy + r * 0.06;
        c.fillStyle = "rgba(255, 255, 255, 0.28)";
        c.strokeStyle = "rgba(255, 255, 255, 0.78)";
        c.lineWidth = Math.max(1.1, r * 0.075);
        c.beginPath();
        c.moveTo(cx, sy + r * 0.48);
        c.quadraticCurveTo(cx - r * 0.44, sy + r * 0.14, cx - r * 0.34, sy - r * 0.22);
        c.quadraticCurveTo(cx, sy - r * 0.36, cx + r * 0.34, sy - r * 0.22);
        c.quadraticCurveTo(cx + r * 0.44, sy + r * 0.14, cx, sy + r * 0.48);
        c.closePath();
        c.fill();
        c.stroke();
        // Green leaf crown
        c.fillStyle = "#4ade80";
        c.beginPath();
        c.moveTo(cx - r * 0.26, sy - r * 0.24);
        c.lineTo(cx - r * 0.08, sy - r * 0.44);
        c.lineTo(cx, sy - r * 0.28);
        c.lineTo(cx + r * 0.08, sy - r * 0.44);
        c.lineTo(cx + r * 0.26, sy - r * 0.24);
        c.closePath();
        c.fill();
        // Tiny golden seeds
        c.fillStyle = "#fef08a";
        [[-0.14, -0.06], [0.14, -0.06], [0, 0.06], [-0.1, 0.20], [0.1, 0.20]].forEach(([dx, dy]) => {
          c.beginPath();
          c.arc(cx + dx * r, sy + dy * r, Math.max(0.9, r * 0.055), 0, Math.PI * 2);
          c.fill();
        });
      } else if (colorIndex === 1) {
        // Yellow -> Lemon Citrus Slice
        c.strokeStyle = "rgba(255, 255, 255, 0.85)";
        c.lineWidth = Math.max(1.2, r * 0.08);
        c.beginPath();
        c.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = "rgba(255, 255, 255, 0.26)";
        c.fill();
        c.lineWidth = Math.max(0.9, r * 0.055);
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          c.beginPath();
          c.moveTo(cx, cy);
          c.lineTo(cx + Math.cos(ang) * r * 0.42, cy + Math.sin(ang) * r * 0.42);
          c.stroke();
        }
        c.fillStyle = "#fffbeb";
        c.beginPath();
        c.arc(cx, cy, r * 0.09, 0, Math.PI * 2);
        c.fill();
      } else if (colorIndex === 2) {
        // Green -> Kiwi Slice
        c.fillStyle = "rgba(236, 253, 245, 0.68)";
        c.beginPath();
        c.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "rgba(255, 255, 255, 0.48)";
        c.lineWidth = Math.max(1.0, r * 0.065);
        c.beginPath();
        c.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = "#14532d";
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4;
          c.beginPath();
          c.arc(cx + Math.cos(ang) * r * 0.31, cy + Math.sin(ang) * r * 0.31, Math.max(0.9, r * 0.055), 0, Math.PI * 2);
          c.fill();
        }
      } else if (colorIndex === 3) {
        // Blue -> Blueberry
        c.fillStyle = "rgba(219, 234, 254, 0.32)";
        c.strokeStyle = "rgba(255, 255, 255, 0.80)";
        c.lineWidth = Math.max(1.2, r * 0.075);
        c.beginPath();
        c.arc(cx, cy + r * 0.05, r * 0.38, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        // Top calyx blossom crown
        c.fillStyle = "#dbeafe";
        c.beginPath();
        c.moveTo(cx - r * 0.16, cy - r * 0.28);
        c.lineTo(cx - r * 0.07, cy - r * 0.44);
        c.lineTo(cx, cy - r * 0.32);
        c.lineTo(cx + r * 0.07, cy - r * 0.44);
        c.lineTo(cx + r * 0.16, cy - r * 0.28);
        c.closePath();
        c.fill();
      } else if (colorIndex === 4) {
        // Purple -> Grape Bunch
        const coords = [
          [-0.20, -0.10], [0, -0.10], [0.20, -0.10],
          [-0.10, 0.09], [0.10, 0.09],
          [0, 0.28]
        ];
        c.fillStyle = "rgba(250, 245, 255, 0.72)";
        c.strokeStyle = "rgba(107, 33, 168, 0.45)";
        c.lineWidth = 0.9;
        coords.forEach(([dx, dy]) => {
          c.beginPath();
          c.arc(cx + dx * r, cy + dy * r, r * 0.125, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        });
        c.fillStyle = "#4ade80";
        c.beginPath();
        c.ellipse(cx + r * 0.10, cy - r * 0.31, r * 0.16, r * 0.08, -0.4, 0, Math.PI * 2);
        c.fill();
      } else {
        // Cyan -> Mint & Water Dew
        c.fillStyle = "rgba(236, 254, 255, 0.78)";
        c.beginPath();
        c.ellipse(cx - r * 0.14, cy + r * 0.04, r * 0.24, r * 0.13, -0.55, 0, Math.PI * 2);
        c.ellipse(cx + r * 0.15, cy - r * 0.02, r * 0.22, r * 0.12, 0.55, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(cx, cy - r * 0.26, r * 0.09, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    _drawFlowerArt(c, cx, cy, r, colorIndex) {
      c.save();
      const petals = colorIndex === 1 ? 8 : colorIndex === 2 ? 4 : colorIndex >= 4 ? 6 : 5;
      const rotOffset = colorIndex === 2 ? Math.PI / 4 : -Math.PI / 2;
      const dist = colorIndex === 1 ? r * 0.27 : r * 0.24;
      const pLen = colorIndex === 1 ? r * 0.21 : colorIndex === 2 ? r * 0.22 : r * 0.23;
      const pWid = colorIndex === 1 ? r * 0.11 : colorIndex === 2 ? r * 0.18 : r * 0.155;

      c.fillStyle = "rgba(255, 255, 255, 0.78)";
      c.strokeStyle = "rgba(255, 255, 255, 0.92)";
      c.lineWidth = 0.85;
      for (let i = 0; i < petals; i++) {
        const ang = rotOffset + (i * Math.PI * 2) / petals;
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;
        c.beginPath();
        c.ellipse(px, py, pLen, pWid, ang, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }

      if (colorIndex === 2) {
        // Stem + bright dew center on Clover
        c.strokeStyle = "rgba(255, 255, 255, 0.88)";
        c.lineWidth = Math.max(1.3, r * 0.085);
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(cx, cy + r * 0.08);
        c.quadraticCurveTo(cx + r * 0.08, cy + r * 0.34, cx + r * 0.20, cy + r * 0.48);
        c.stroke();
        c.fillStyle = "#ecfdf5";
        c.beginPath();
        c.arc(cx, cy, r * 0.11, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = colorIndex === 1 ? "#f59e0b" : "#fde047";
        c.beginPath();
        c.arc(cx, cy, r * 0.15, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(cx - r * 0.04, cy - r * 0.04, r * 0.045, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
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
      const r = Math.max(2, radius - 0.6);

      // 1. Standard 6 crystal 3D spheres with subsurface glass glow
      for (let i = 0; i < BUBBLE_PALETTE.length; i++) {
        const pal = BUBBLE_PALETTE[i];
        const { off, c } = this._makeOffscreen(logicalSize);

        this._drawDropShadow(c, cx, cy, r);

        const bodyGrad = c.createRadialGradient(cx - r * 0.32, cy - r * 0.35, r * 0.05, cx, cy, r);
        bodyGrad.addColorStop(0.0, pal.core);
        bodyGrad.addColorStop(0.42, pal.mid);
        bodyGrad.addColorStop(0.86, pal.deep);
        bodyGrad.addColorStop(1.0, pal.deep);

        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = bodyGrad;
        c.fill();

        // Subsurface translucent glass luminance near bottom-center
        c.save();
        c.beginPath();
        c.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
        c.clip();
        const subGrad = c.createRadialGradient(cx + r * 0.14, cy + r * 0.44, r * 0.05, cx + r * 0.14, cy + r * 0.40, r * 0.86);
        subGrad.addColorStop(0.0, pal.rim);
        subGrad.addColorStop(0.52, "rgba(255,255,255,0.08)");
        subGrad.addColorStop(1.0, "rgba(255,255,255,0)");
        c.fillStyle = subGrad;
        c.fillRect(cx - r, cy - r, r * 2, r * 2);
        c.restore();

        if (this.bubbleSkin === "fruits") {
          this._drawFruitArt(c, cx, cy, r, i);
        } else if (this.bubbleSkin === "flowers") {
          this._drawFlowerArt(c, cx, cy, r, i);
        } else {
          this._drawColorFacet(c, cx, cy, r, i);
        }
        this._drawGlossSpecular(c, cx, cy, r);
        this.sprites.push({ canvas: off, logicalSize });
      }

      // 2. Stone obstacle orb
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.32, r * 0.08, cx, cy, r);
        g.addColorStop(0.0, "#dce3ec");
        g.addColorStop(0.46, "#64748b");
        g.addColorStop(0.88, "#334155");
        g.addColorStop(1.0, "#1e293b");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = g;
        c.fill();

        c.strokeStyle = "rgba(226, 232, 240, 0.42)";
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        c.stroke();

        c.fillStyle = "rgba(241, 245, 249, 0.56)";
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
        centerGlow.addColorStop(0, "rgba(255,255,255,0.92)");
        centerGlow.addColorStop(0.42, "rgba(255,255,255,0.14)");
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

        const core = c.createRadialGradient(cx, cy + r * 0.06, 0, cx, cy + r * 0.06, r * 0.58);
        core.addColorStop(0, "#fff8be");
        core.addColorStop(0.45, "#f97316");
        core.addColorStop(1, "rgba(239, 68, 68, 0)");
        c.beginPath();
        c.arc(cx, cy + r * 0.06, r * 0.58, 0, Math.PI * 2);
        c.fillStyle = core;
        c.fill();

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
        g.addColorStop(0.0, "#e6fbff");
        g.addColorStop(0.45, "#06b6d4");
        g.addColorStop(0.88, "#1d4ed8");
        g.addColorStop(1.0, "#1e1b4b");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = g;
        c.fill();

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

      // 7. Golden Pearl orb (Mission Collectible)
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);
        const pg = c.createRadialGradient(cx - r * 0.3, cy - r * 0.34, r * 0.06, cx, cy, r);
        pg.addColorStop(0.0, "#ffffff");
        pg.addColorStop(0.32, "#fef3c7");
        pg.addColorStop(0.72, "#fbbf24");
        pg.addColorStop(1.0, "#b45309");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = pg;
        c.fill();

        c.beginPath();
        c.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
        c.strokeStyle = "rgba(255, 255, 255, 0.72)";
        c.lineWidth = 1.6;
        c.stroke();

        this._drawFourPointStar(c, cx, cy, r * 0.48, "#fff8dc", 0.92);
        this._drawGlossSpecular(c, cx, cy, r);
        this.specialSprites.pearl = { canvas: off, logicalSize };
      }

      // 8. Crystal Butterfly Bubble (Peaceful Rescue Collectible)
      {
        const { off, c } = this._makeOffscreen(logicalSize);
        this._drawDropShadow(c, cx, cy, r);

        // Translucent iridescent glass bubble shell
        const bg = c.createRadialGradient(cx - r * 0.28, cy - r * 0.32, r * 0.08, cx, cy, r);
        bg.addColorStop(0.0, "rgba(255, 255, 255, 0.92)");
        bg.addColorStop(0.45, "rgba(244, 114, 182, 0.34)");
        bg.addColorStop(0.82, "rgba(56, 189, 248, 0.42)");
        bg.addColorStop(1.0, "rgba(168, 85, 247, 0.68)");
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = bg;
        c.fill();

        // Painted butterfly inside the crystal bubble
        this._paintButterflyShape(c, cx, cy + r * 0.04, r * 0.62, 1.0, "#f43f5e", "#fbbf24");

        // Outer crystal rim
        c.beginPath();
        c.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
        c.strokeStyle = "rgba(255, 255, 255, 0.86)";
        c.lineWidth = 1.8;
        c.stroke();

        this._drawGlossSpecular(c, cx, cy, r);
        this.specialSprites.butterfly = { canvas: off, logicalSize };
      }
    }

    _paintButterflyShape(c, cx, cy, size, wingSpread, primaryCol, accentCol) {
      c.save();
      c.translate(cx, cy);
      const ws = Math.max(0.24, wingSpread);

      // Upper wings
      [-1, 1].forEach((dir) => {
        c.save();
        c.scale(dir * ws, 1);
        const wg = c.createLinearGradient(0, -size, size, size * 0.4);
        wg.addColorStop(0, "#ffffff");
        wg.addColorStop(0.35, accentCol);
        wg.addColorStop(1, primaryCol);
        c.fillStyle = wg;
        c.beginPath();
        c.moveTo(0, -size * 0.1);
        c.bezierCurveTo(size * 0.55, -size * 1.05, size * 1.25, -size * 0.55, size * 0.82, size * 0.08);
        c.bezierCurveTo(size * 0.55, size * 0.25, size * 0.2, size * 0.15, 0, size * 0.05);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.75)";
        c.lineWidth = 0.9;
        c.stroke();

        // Lower wings
        c.fillStyle = primaryCol;
        c.beginPath();
        c.moveTo(0, size * 0.05);
        c.bezierCurveTo(size * 0.78, size * 0.12, size * 0.88, size * 0.82, size * 0.34, size * 0.76);
        c.bezierCurveTo(size * 0.14, size * 0.72, 0.04, size * 0.38, 0, size * 0.22);
        c.closePath();
        c.fill();
        c.restore();
      });

      // Delicate body
      c.fillStyle = "#451a03";
      c.beginPath();
      c.ellipse(0, size * 0.08, Math.max(1.2, size * 0.11), size * 0.48, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    drawBubble(colorId, x, y, scale, alpha, special, obstacle, bonus, specialTile) {
      const ctx = this.ctx;
      const spriteKey = special || (
        specialTile === "pearl"
          ? "pearl"
          : specialTile === "butterfly"
            ? "butterfly"
            : specialTile === "rainbow"
              ? "rainbow"
              : null
      );
      if (this.sprites.length === 0 && this.cachedRadius > 0) {
        this._buildSprites(this.cachedRadius);
      }
      const sp = spriteKey
        ? this.specialSprites[spriteKey]
        : obstacle === "stone"
          ? this.specialSprites.stone
          : this.sprites[colorId];

      const s = scale || 1;
      const r = Math.max(4, this.cachedRadius * s);

      ctx.save();
      if (alpha !== undefined && alpha < 1) {
        ctx.globalAlpha = Math.max(0, alpha);
      }
      if (sp && sp.canvas && sp.canvas.width > 0 && sp.canvas.height > 0) {
        const size = sp.logicalSize * s;
        const half = size / 2;
        ctx.drawImage(sp.canvas, x - half, y - half, size, size);
      } else {
        const pal = BUBBLE_PALETTE[colorId] || BUBBLE_PALETTE[0];
        ctx.beginPath();
        ctx.arc(x, y, r * 0.94, 0, Math.PI * 2);
        ctx.fillStyle = pal ? pal.mid : "#ef4444";
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = pal ? pal.rim : "rgba(255,255,255,0.8)";
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - r * 0.28, y - r * 0.28, r * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.fill();
      }

      // Frosted Ice crystalline shell
      if (obstacle === "ice") {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.96, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(210, 246, 255, 0.44)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.45, y - r * 0.25);
        ctx.lineTo(x + r * 0.1, y - r * 0.55);
        ctx.lineTo(x + r * 0.48, y + r * 0.1);
        ctx.moveTo(x - r * 0.35, y + r * 0.38);
        ctx.lineTo(x + r * 0.15, y + r * 0.12);
        ctx.stroke();
      }

      // Time Bonus (+8s / Ceiling Up) tile badge
      if (specialTile === "time" && !special) {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.94, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(34, 211, 238, 0.96)";
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.font = `900 ${Math.max(8, Math.round(r * 0.54))}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = "rgba(8, 47, 73, 0.88)";
        ctx.strokeText("+8s", x, y + 0.5);
        ctx.fillStyle = "#ecfeff";
        ctx.fillText("+8s", x, y + 0.5);
      }

      // Golden Pearl subtle aura ring
      if (specialTile === "pearl" && !special) {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.98, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
        ctx.lineWidth = 2.1;
        ctx.stroke();
      }

      // Star x2 golden ring & emblem
      if (bonus === 2 && !special && !specialTile && obstacle !== "stone") {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.92, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 224, 102, 0.92)";
        ctx.lineWidth = 2.0;
        ctx.stroke();

        ctx.font = `900 ${Math.max(9, Math.round(r * 0.66))}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = "rgba(31, 41, 66, 0.78)";
        ctx.strokeText("x2", x, y + 0.5);
        ctx.fillStyle = "#fff8b8";
        ctx.fillText("x2", x, y + 0.5);
      }

      ctx.restore();
    }

    _drawFourPointStar(ctx, x, y, outerR, color, alpha) {
      const innerR = outerR * 0.28;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? outerR : innerR;
        const ang = (i * Math.PI) / 4;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _ensureBackdropCache(theme, metrics) {
      const { width, height, playLeft, playRight, playTop, playWidth, launcherY, radius } = metrics;
      const bgEntry = this.bgImages[theme.id];
      const bgReady = !!(bgEntry && bgEntry.ready && bgEntry.img.naturalWidth > 0);
      const key = `${theme.id}|${width}|${height}|${Math.round(playWidth)}|${this.dpr}|${bgReady ? 1 : 0}|${Math.round(launcherY)}`;
      if (this._backdropCache && this._backdropKey === key) return this._backdropCache;

      const off = this._backdropCache || document.createElement("canvas");
      off.width = Math.max(1, Math.round(width * this.dpr));
      off.height = Math.max(1, Math.round(height * this.dpr));
      const c = off.getContext("2d", { alpha: false });
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const bgGrad = c.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, theme.bgTop);
      bgGrad.addColorStop(0.55, theme.bgMid);
      bgGrad.addColorStop(1, theme.bgBot);
      c.fillStyle = bgGrad;
      c.fillRect(0, 0, width, height);

      if (bgReady && playLeft > 2) {
        const iw = bgEntry.img.naturalWidth;
        const ih = bgEntry.img.naturalHeight;
        const outerScale = Math.max(width / iw, height / ih);
        const ow = iw * outerScale;
        const oh = ih * outerScale;
        c.save();
        c.globalAlpha = 0.42;
        c.drawImage(bgEntry.img, (width - ow) * 0.5, (height - oh) * 0.5, ow, oh);
        c.restore();
      }

      c.save();
      const fieldGrad = c.createLinearGradient(0, playTop, 0, height);
      fieldGrad.addColorStop(0, theme.fieldTop);
      fieldGrad.addColorStop(1, theme.fieldBot);
      c.fillStyle = fieldGrad;
      c.fillRect(playLeft, playTop, playWidth, height - playTop);

      c.beginPath();
      c.rect(playLeft, playTop, playWidth, height - playTop);
      c.clip();

      if (bgReady) {
        const iw = bgEntry.img.naturalWidth;
        const ih = bgEntry.img.naturalHeight;
        const fh = height - playTop;
        const scale = Math.max(playWidth / iw, fh / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        c.drawImage(bgEntry.img, playLeft + (playWidth - dw) * 0.5, playTop + (fh - dh) * 0.5, dw, dh);
      }

      const hexPat = this._getHexPattern(theme);
      if (hexPat) {
        c.fillStyle = hexPat;
        c.fillRect(playLeft, playTop, playWidth, height - playTop);
      }
      c.restore();

      // Glossy beveled glass side rails
      c.fillStyle = theme.railLight;
      c.fillRect(playLeft - 2, playTop, 2, height - playTop);
      c.fillRect(playRight, playTop, 2, height - playTop);
      c.fillStyle = theme.railDark;
      c.fillRect(playLeft, playTop, 1, height - playTop);
      c.fillRect(playRight - 1, playTop, 1, height - playTop);

      // Launcher deck bottom fade
      const deckTop = launcherY - radius * 1.48;
      const deckGrad = c.createLinearGradient(0, deckTop, 0, height);
      deckGrad.addColorStop(0, "rgba(0,0,0,0)");
      deckGrad.addColorStop(0.28, theme.deckMid);
      deckGrad.addColorStop(1, theme.deckBot);
      c.fillStyle = deckGrad;
      c.fillRect(playLeft, deckTop, playWidth, height - deckTop);

      this._backdropCache = off;
      this._backdropKey = key;
      return off;
    }

    render(state, nowSec) {
      const ctx = this.ctx;
      const theme = THEMES[state.themeId] || THEMES.lavender;
      const { width, height, playLeft, playRight, playTop, playWidth } = state.metrics;

      // 1. Blit pre-rendered static scenic backdrop (60 FPS Android WebView fast path)
      const backdrop = this._ensureBackdropCache(theme, state.metrics);
      if (backdrop && backdrop.width > 0 && backdrop.height > 0) {
        ctx.drawImage(backdrop, 0, 0, width, height);
      } else {
        ctx.fillStyle = theme.bgMid || "#0a4c78";
        ctx.fillRect(0, 0, width, height);
      }

      // Ambient animated overlay + drifting luminous bokeh clipped to playfield
      ctx.save();
      ctx.beginPath();
      ctx.rect(playLeft, playTop, playWidth, height - playTop);
      ctx.clip();

      this._drawThemeScenery(ctx, theme, playLeft, playTop, playWidth, height - playTop, nowSec);

      for (let i = 0; i < this.bokehOrbs.length; i++) {
        const o = this.bokehOrbs[i];
        const py = ((o.ny - nowSec * o.speedY) % 1 + 1) % 1;
        const bx = playLeft + o.nx * playWidth + Math.sin(nowSec * 0.7 + o.phase) * o.driftX;
        const by = playTop + py * (height - playTop);
        ctx.beginPath();
        ctx.arc(bx, by, o.r, 0, Math.PI * 2);
        ctx.fillStyle = theme.bokehColors[o.colorIdx];
        ctx.fill();
      }
      ctx.restore();

      // Fever x2 golden perimeter aura & Luxury Star-Unlocked Frame
      this._drawLuxuryFrame(ctx, state, nowSec);

      if (state.auroraFlash > 0) {
        ctx.save();
        const aAlpha = Math.min(0.62, state.auroraFlash * 0.55);
        const aCol = state.auroraColor || "rgba(251, 191, 36, 1)";
        const topGlow = ctx.createLinearGradient(0, playTop, 0, playTop + 110);
        topGlow.addColorStop(0, aCol.replace(/[\d.]+\)$/, `${(aAlpha * 0.48).toFixed(2)})`));
        topGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = topGlow;
        ctx.fillRect(playLeft, playTop, playWidth, 110);

        ctx.strokeStyle = aCol.replace(/[\d.]+\)$/, `${aAlpha.toFixed(2)})`);
        ctx.lineWidth = 4.5;
        ctx.strokeRect(playLeft + 2, playTop + 2, playWidth - 4, height - playTop - 4);
        ctx.restore();
      }

      if (state.feverShots > 0) {
        ctx.save();
        const pulse = 0.55 + 0.45 * Math.sin(nowSec * 9);
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.44 + 0.36 * pulse})`;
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

      // 4. 3D Arcade Drop Multiplier Buckets
      this._drawBuckets(ctx, state, theme);

      // 5. Luminous pearl trajectory & translucent 3D ghost bubble
      if (state.isAiming && !state.aimCancelled && state.trajectory && state.trajectory.points.length >= 2) {
        this._drawTrajectory(ctx, state, nowSec);
      }

      // 6. Grid bubbles with shockwave ripple offsets & idle jewel glint
      const grid = state.grid;
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const cell = row[c];
          if (!cell) continue;
          const pos = state.cellToXY(r, c);
          const scale = cell.popAnim > 0 ? 1 + Math.sin(cell.popAnim * Math.PI) * 0.14 : 1;
          const bx = pos.x + (cell.ox || 0);
          const by = pos.y + (cell.oy || 0);
          this.drawBubble(cell.color, bx, by, scale, 1, null, cell.obstacle, cell.bonus, cell.specialTile);

          if (cell.glint > 0) {
            const gAlpha = Math.sin(cell.glint * Math.PI);
            this._drawFourPointStar(
              ctx,
              bx - this.cachedRadius * 0.34,
              by - this.cachedRadius * 0.34,
              this.cachedRadius * 0.44 * gAlpha,
              "#ffffff",
              gAlpha * 0.95
            );
          }
        }
      }

      // 7. Falling detached bubbles
      for (let i = 0; i < state.fallingBubbles.length; i++) {
        const fb = state.fallingBubbles[i];
        this.drawBubble(fb.color, fb.x, fb.y, fb.scale, fb.alpha, null, fb.obstacle, fb.bonus, fb.specialTile);
      }

      // 8. Luminous Comet Flight Trail + Active flying shot
      this._drawShotTrail(ctx, state);
      if (state.shot) {
        this.drawBubble(state.shot.color, state.shot.x, state.shot.y, 1.02, 1, state.shot.special);
      }

      // 9. 3D Sculpted Launcher Turret, SWAP & Power-Up Orbs
      this._drawLauncher(ctx, state, theme, nowSec);

      // 10. Lightning beams, pop rings, starburst particles & freed fluttering butterflies
      this._drawEffects(ctx, state);
      this._drawFlyingButterflies(ctx, state, nowSec);

      // 11. Floating score popups & combo/fever callouts
      this._drawFloatTexts(ctx, state);

      if (state.feverShots > 0) {
        this._drawFeverPill(ctx, state, nowSec);
      }

      ctx.restore();
    }

    _drawThemeScenery(ctx, theme, x, y, w, h, nowSec) {
      ctx.save();

      // Subtle living 60 FPS ambient overlay per theme (photo background is cached in _backdropCache)
      if (theme.id === "midnight") {
        // Twinkling starfield over Cosmic Galaxy
        for (let i = 0; i < 22; i++) {
          const sx = x + ((i * 73.1) % 100) * 0.01 * w;
          const sy = y + ((i * 41.7) % 85) * 0.01 * h;
          const tw = 0.25 + 0.75 * Math.abs(Math.sin(nowSec * (1.1 + (i % 4) * 0.4) + i * 1.7));
          ctx.fillStyle = `rgba(224, 242, 254, ${tw * 0.8})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (theme.id === "ocean") {
        // Lightweight swaying sunbeams & rising realistic sea bubbles
        ctx.fillStyle = "rgba(220, 250, 255, 0.08)";
        for (let i = 0; i < 3; i++) {
          const sway = Math.sin(nowSec * 0.55 + i * 1.4) * 18;
          const bx = x + w * (0.20 + i * 0.30) + sway;
          ctx.beginPath();
          ctx.moveTo(bx - 16, y);
          ctx.lineTo(bx + 24, y);
          ctx.lineTo(bx + 84, y + h * 0.68);
          ctx.lineTo(bx - 36, y + h * 0.68);
          ctx.closePath();
          ctx.fill();
        }
        for (let i = 0; i < 12; i++) {
          const py = ((1 - ((nowSec * (0.04 + (i % 4) * 0.014) + i * 0.13) % 1)) + 1) % 1;
          const bx = x + ((i * 37.3) % 94 + 3) * 0.01 * w + Math.sin(nowSec * 1.6 + i) * 5;
          const by = y + py * h;
          const br = 2 + (i % 3) * 1.4;
          ctx.strokeStyle = "rgba(224, 248, 255, 0.42)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          ctx.beginPath();
          ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Gentle floating sunlit dust / mist sparkles for Sunset Beach & Crystal Lake
        for (let i = 0; i < 12; i++) {
          const py = ((1 - ((nowSec * 0.025 + i * 0.11) % 1)) + 1) % 1;
          const bx = x + ((i * 43.7) % 92 + 4) * 0.01 * w + Math.sin(nowSec * 1.1 + i) * 7;
          const by = y + py * h;
          const tw = 0.25 + 0.55 * Math.abs(Math.sin(nowSec * 1.4 + i * 2.1));
          ctx.fillStyle = `rgba(255, 250, 235, ${tw})`;
          ctx.beginPath();
          ctx.arc(bx, by, 1.5 + (i % 2) * 1.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawCeiling(ctx, state, theme) {
      const { playLeft, playWidth, playTop } = state.metrics;
      const ceilBottom = playTop + state.visualCeilingY;
      if (ceilBottom <= 0) return;

      const ceilGrad = ctx.createLinearGradient(0, 0, 0, ceilBottom);
      ceilGrad.addColorStop(0, theme.ceilTop);
      ceilGrad.addColorStop(0.80, theme.ceilMid);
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

      // Vivid red countdown progress bar along descending ceiling (always visible; inner pill shown once ceiling descends)
      if (state.roundTimeMax > 0 && state.mode === "playing") {
        const frac = Math.max(0, Math.min(1, state.roundTimeLeft / state.roundTimeMax));
        const urgent = state.customTimerSec > 0 && state.roundTimeLeft <= 10.0;
        const barW = playWidth * frac;
        ctx.fillStyle = urgent
          ? (Math.sin(performance.now() * 0.018) > 0 ? "#ff1e3c" : "#f97316")
          : "#e11d48";
        ctx.fillRect(playLeft, Math.max(0, ceilBottom - 4), barW, 4);

        if (state.visualCeilingY > 16) {
          const totalSecs = Math.max(0, Math.ceil(state.roundTimeLeft));
          const mins = Math.floor(totalSecs / 60);
          const remSecs = totalSecs % 60;
          const label = `⏱ ${mins}:${remSecs < 10 ? "0" : ""}${remSecs}`;
          const pulse = urgent ? 1 + 0.08 * Math.abs(Math.sin(performance.now() * 0.015)) : 1;

          ctx.save();
          const badgeW = 74;
          const badgeH = 20;
          const bx = playLeft + playWidth / 2;
          const by = Math.max(12, ceilBottom - 14.5);
          ctx.translate(bx, by);
          ctx.scale(pulse, pulse);

          this._roundRect(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, 10);
          const pillGrad = ctx.createLinearGradient(0, -badgeH / 2, 0, badgeH / 2);
          pillGrad.addColorStop(0, urgent ? "#ff2a46" : "#f43f5e");
          pillGrad.addColorStop(1, urgent ? "#b91c1c" : "#be123c");
          ctx.fillStyle = pillGrad;
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.font = "900 12px system-ui, -apple-system, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(label, 0, 0.5);
          ctx.restore();
        }
      }
    }

    _drawDangerLine(ctx, state, nowSec) {
      const { playLeft, playRight, dangerY } = state.metrics;
      const warning = state.nearDanger;
      const pulse = warning ? 0.55 + 0.45 * Math.sin(nowSec * 8) : 0.34;

      ctx.save();
      if (warning) {
        const warnGrad = ctx.createLinearGradient(0, dangerY - 24, 0, dangerY + 6);
        warnGrad.addColorStop(0, "rgba(240, 30, 60, 0)");
        warnGrad.addColorStop(1, `rgba(240, 30, 60, ${0.18 * pulse})`);
        ctx.fillStyle = warnGrad;
        ctx.fillRect(playLeft, dangerY - 24, playRight - playLeft, 30);
      }

      ctx.strokeStyle = warning
        ? `rgba(235, 35, 68, ${0.65 + 0.32 * pulse})`
        : "rgba(200, 82, 102, 0.36)";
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

        // Rising light beam when a bubble scores in this bucket
        if (flash > 0.05) {
          const beamH = 44 * flash;
          const beamGrad = ctx.createLinearGradient(0, by - beamH, 0, by);
          const rgb = isGold ? "245, 158, 11" : isBlue ? "59, 110, 246" : "16, 185, 129";
          beamGrad.addColorStop(0, `rgba(${rgb}, 0)`);
          beamGrad.addColorStop(1, `rgba(${rgb}, ${0.38 * flash})`);
          ctx.fillStyle = beamGrad;
          ctx.fillRect(bx + 2, by - beamH, bw - 4, beamH);
        }

        // 3D beveled glossy arcade pocket
        this._roundRect(ctx, bx, by, bw, bh, 8);
        const pGrad = ctx.createLinearGradient(0, by, 0, by + bh);
        if (flash > 0.05) {
          pGrad.addColorStop(0, isGold ? "#fbbf24" : isBlue ? "#60a5fa" : "#34d399");
          pGrad.addColorStop(1, isGold ? "#d97706" : isBlue ? "#2563eb" : "#059669");
        } else if (isGold) {
          pGrad.addColorStop(0, theme.dark ? "rgba(251, 191, 36, 0.34)" : "rgba(254, 243, 199, 0.92)");
          pGrad.addColorStop(1, theme.dark ? "rgba(217, 119, 6, 0.24)" : "rgba(253, 214, 130, 0.72)");
        } else if (isBlue) {
          pGrad.addColorStop(0, theme.dark ? "rgba(96, 165, 250, 0.26)" : "rgba(232, 240, 255, 0.90)");
          pGrad.addColorStop(1, theme.dark ? "rgba(37, 99, 235, 0.18)" : "rgba(202, 218, 252, 0.72)");
        } else {
          pGrad.addColorStop(0, theme.dark ? "rgba(148, 163, 184, 0.20)" : "rgba(244, 247, 255, 0.88)");
          pGrad.addColorStop(1, theme.dark ? "rgba(100, 116, 139, 0.14)" : "rgba(218, 226, 246, 0.72)");
        }
        ctx.fillStyle = pGrad;
        ctx.fill();

        // Top glossy rim highlight
        ctx.strokeStyle = isGold
          ? "rgba(245, 158, 11, 0.65)"
          : isBlue
            ? "rgba(59, 110, 246, 0.44)"
            : "rgba(110, 128, 174, 0.34)";
        ctx.lineWidth = isGold ? 1.5 : 1.2;
        ctx.stroke();

        ctx.font = "900 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = flash > 0.05
          ? "#ffffff"
          : (isGold ? (theme.dark ? "#fde68a" : "#b45309") : theme.labelColor);
        ctx.fillText("x" + b.mult, bx + bw / 2, by + bh / 2 + 0.5);
      }
      ctx.restore();
    }

    _drawTrajectory(ctx, state, nowSec) {
      const pts = state.trajectory.points;
      const previewColor = state.shot ? state.nextColor : state.activeColor;
      const activeSpecial = state.shot ? null : state.activeSpecial;
      const activeColor = BUBBLE_PALETTE[previewColor] || BUBBLE_PALETTE[0];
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
      const dotSpacing = Math.max(13, radius * 0.84);
      const offset = (nowSec * 90) % dotSpacing;

      let totalLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        totalLen += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      }

      const dots = [];
      let carried = offset;
      let traveled = 0;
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
          const progress = Math.min(1, (traveled + dist) / Math.max(1, totalLen));
          dots.push({ x, y, pr: 4.3 - progress * 1.4 });
          dist += dotSpacing;
        }
        carried = dist - segLen;
        traveled += segLen;
      }

      if (dots.length > 0) {
        // Batched outer luminous halo (1 draw call instead of ~55)
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const hr = d.pr + (state.feverShots > 0 ? 2.8 : 2.2);
          ctx.moveTo(d.x + hr, d.y);
          ctx.arc(d.x, d.y, hr, 0, Math.PI * 2);
        }
        ctx.fill();

        if (state.feverShots > 0) {
          // Fever Rainbow Prism Beam: shimmering spectrum dots
          for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            const hue = Math.round((nowSec * 220 + i * 26) % 360);
            ctx.fillStyle = `hsl(${hue}, 96%, 62%)`;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.pr + 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Batched color-matched inner core (1 draw call)
          ctx.fillStyle = dotColor;
          ctx.beginPath();
          for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            ctx.moveTo(d.x + d.pr, d.y);
            ctx.arc(d.x, d.y, d.pr, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }

      // Translucent 3D Ghost Bubble Preview + Smart Pop-Highlight Glow Ring at exact target slot
      if (state.trajectory.targetCell && activeSpecial !== "fireball") {
        const targetPos = state.cellToXY(state.trajectory.targetCell.r, state.trajectory.targetCell.c);
        const willPop = !!state.trajectory.willPop;
        const pulse = 0.95 + (willPop ? 0.08 : 0.04) * Math.sin(nowSec * (willPop ? 12 : 8));

        if (willPop) {
          // Radiant outer match-confirmation aura (cached offscreen sprite, zero per-frame gradient alloc)
          if (!this._willPopGlow) {
            const gs = 64;
            const { off, c } = this._makeOffscreen(gs);
            const aura = c.createRadialGradient(gs / 2, gs / 2, 6, gs / 2, gs / 2, gs / 2);
            aura.addColorStop(0, "rgba(254, 240, 138, 0.56)");
            aura.addColorStop(0.55, "rgba(52, 211, 153, 0.34)");
            aura.addColorStop(1, "rgba(52, 211, 153, 0)");
            c.fillStyle = aura;
            c.fillRect(0, 0, gs, gs);
            this._willPopGlow = off;
          }
          const glowSize = radius * 3.24 * pulse;
          ctx.drawImage(this._willPopGlow, targetPos.x - glowSize * 0.5, targetPos.y - glowSize * 0.5, glowSize, glowSize);
        }

        this.drawBubble(previewColor, targetPos.x, targetPos.y, 0.96 * pulse, willPop ? 0.56 : 0.36, activeSpecial);

        ctx.globalAlpha = willPop ? 0.98 : 0.86;
        ctx.strokeStyle = willPop ? "#fde047" : dotColor;
        ctx.lineWidth = willPop ? 2.8 : 2.1;
        if (!willPop) {
          ctx.setLineDash([5, 4]);
        }
        ctx.beginPath();
        ctx.arc(targetPos.x, targetPos.y, radius * (willPop ? 1.02 : 0.94) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (willPop) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(targetPos.x, targetPos.y, radius * 1.16 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          this._drawFourPointStar(
            ctx,
            targetPos.x + radius * 0.72,
            targetPos.y - radius * 0.72,
            radius * 0.38 * pulse,
            "#fef08a",
            0.95
          );
        }
      }
      ctx.restore();
    }

    _drawShotTrail(ctx, state) {
      const trail = state.shotTrail;
      if (!trail || trail.length === 0) return;
      ctx.save();
      for (let i = 0; i < trail.length; i++) {
        const t = trail[i];
        const frac = Math.max(0, t.life / t.maxLife);
        ctx.globalAlpha = frac * 0.55;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.size * frac, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawLauncher(ctx, state, theme, nowSec) {
      const { launcherX, launcherY, nextX, nextY, powerX, powerY, radius } = state.metrics;
      const activePal = BUBBLE_PALETTE[state.activeColor] || BUBBLE_PALETTE[0];

      ctx.save();
      const ringR = radius * 1.42;

      // Soft color-matched ambient aura behind turret
      const aura = ctx.createRadialGradient(launcherX, launcherY, ringR * 0.4, launcherX, launcherY, ringR * 1.55);
      aura.addColorStop(0, state.feverShots > 0 ? "rgba(245, 158, 11, 0.36)" : activePal.glow);
      aura.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.beginPath();
      ctx.arc(launcherX, launcherY, ringR * 1.55, 0, Math.PI * 2);
      ctx.fillStyle = aura;
      ctx.fill();

      // Rotating 3D sculpted aiming arrow / nozzle (sharp tip & color-matched)
      ctx.save();
      ctx.translate(launcherX, launcherY);
      ctx.rotate(state.aimAngle);
      const barrelGrad = ctx.createLinearGradient(0, -11, 0, 11);
      if (state.aimCancelled) {
        barrelGrad.addColorStop(0, "#cbd5e1");
        barrelGrad.addColorStop(0.5, "#94a3b8");
        barrelGrad.addColorStop(1, "#64748b");
      } else if (state.feverShots > 0) {
        barrelGrad.addColorStop(0, "#fef08a");
        barrelGrad.addColorStop(0.5, "#f59e0b");
        barrelGrad.addColorStop(1, "#b45309");
      } else {
        barrelGrad.addColorStop(0, activePal.core);
        barrelGrad.addColorStop(0.5, activePal.mid);
        barrelGrad.addColorStop(1, activePal.deep);
      }
      ctx.beginPath();
      ctx.moveTo(ringR + 18, 0);
      ctx.lineTo(ringR - 2, -10.5);
      ctx.lineTo(ringR - 6, -5);
      ctx.lineTo(ringR - 6, 5);
      ctx.lineTo(ringR - 2, 10.5);
      ctx.closePath();
      ctx.fillStyle = barrelGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // 3D Crystal/Metallic Turret Base Ring
      const baseGrad = ctx.createLinearGradient(launcherX, launcherY - ringR, launcherX, launcherY + ringR);
      baseGrad.addColorStop(0, theme.dark ? "#3b4c85" : "#ffffff");
      baseGrad.addColorStop(1, theme.dark ? "#1b254a" : "#dbe4f8");
      ctx.beginPath();
      ctx.arc(launcherX, launcherY, ringR, 0, Math.PI * 2);
      ctx.fillStyle = baseGrad;
      ctx.fill();
      ctx.strokeStyle = theme.ringStroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner recessed socket ring (tinted by Luxury Frame tier!)
      const frameId = state.luxuryFrame || "classic";
      const socketStroke = frameId === "diamond"
        ? "rgba(186, 230, 253, 0.72)"
        : frameId === "rosegold"
          ? "rgba(253, 186, 174, 0.68)"
          : frameId === "pearl"
            ? "rgba(254, 243, 199, 0.64)"
            : (theme.dark ? "rgba(255,255,255,0.14)" : "rgba(110, 130, 180, 0.22)");
      ctx.beginPath();
      ctx.arc(launcherX, launcherY, radius * 1.12, 0, Math.PI * 2);
      ctx.strokeStyle = socketStroke;
      ctx.lineWidth = frameId === "classic" ? 1.5 : 2.3;
      ctx.stroke();

      // Fever x2 counter-rotating golden orbital rings & star sparkles around turret
      if (state.feverShots > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(253, 224, 71, 0.88)";
        ctx.lineWidth = 2.1;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(launcherX, launcherY, ringR + 6, nowSec * 3.2, nowSec * 3.2 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let k = 0; k < 3; k++) {
          const ang = nowSec * 3.6 + (k * Math.PI * 2) / 3;
          const sx = launcherX + Math.cos(ang) * (ringR + 6);
          const sy = launcherY + Math.sin(ang) * (ringR + 6);
          this._drawFourPointStar(ctx, sx, sy, 4.6, "#fef08a", 0.94);
        }
        ctx.restore();
      }

      // Fever / Combo Charge Arc
      const chargeFrac = Math.min(1, state.comboStreak / 5);
      if (chargeFrac > 0) {
        ctx.beginPath();
        ctx.arc(launcherX, launcherY, ringR + 2.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chargeFrac);
        ctx.strokeStyle = state.feverShots > 0 ? "#f59e0b" : "#3b6ef6";
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // Active Bubble in Launcher (or subtle rapid-fire next preview while shot is in flight)
      if (!state.shot && (state.activeColor !== null || state.activeSpecial)) {
        const bob = state.swapAnim > 0 ? 1 + Math.sin(state.swapAnim * Math.PI) * 0.16 : 1;
        this.drawBubble(state.activeColor, launcherX, launcherY, bob, 1, state.activeSpecial);
      } else if (state.shot && state.nextColor !== null) {
        this.drawBubble(state.nextColor, launcherX, launcherY, 0.64, 0.46);
      }

      // Safe Cancel Pill
      if (state.isAiming && state.aimCancelled) {
        ctx.font = "700 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = global.BubbleI18n ? global.BubbleI18n.t("releaseCancel") : "Release to cancel";
        const tw = ctx.measureText(label).width + 18;
        const bx = launcherX - tw / 2;
        const by = launcherY - ringR - 28;
        this._roundRect(ctx, bx, by, tw, 20, 10);
        ctx.fillStyle = "rgba(24, 32, 56, 0.86)";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, launcherX, by + 10.5);
      }

      // DROP countdown pips centered below launcher
      const pipY = Math.min(state.metrics.height - 5, launcherY + ringR + 6);
      const totalPips = state.shotsPerDrop;
      const remaining = Math.max(0, state.shotsUntilDrop);
      const pipGap = 9.5;
      const startX = launcherX - ((totalPips - 1) * pipGap) / 2;
      for (let i = 0; i < totalPips; i++) {
        const px = startX + i * pipGap;
        const isFilled = i < remaining;
        ctx.beginPath();
        ctx.arc(px, pipY, 3.3, 0, Math.PI * 2);
        if (isFilled) {
          ctx.fillStyle = remaining <= 1
            ? (Math.sin(nowSec * 12) > 0 ? "#ef4444" : "#f97316")
            : "#4f74f9";
        } else {
          ctx.fillStyle = theme.dark ? "rgba(148, 163, 184, 0.25)" : "rgba(120, 136, 178, 0.28)";
        }
        ctx.fill();
      }

      // LEFT: SWAP Preview Socket
      const sideRingR = radius * 1.0;
      ctx.beginPath();
      ctx.arc(nextX, nextY, sideRingR, 0, Math.PI * 2);
      ctx.fillStyle = baseGrad;
      ctx.fill();
      ctx.strokeStyle = theme.ringStroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (state.nextColor !== null) {
        this.drawBubble(state.nextColor, nextX, nextY, 0.78, state.swapsLeft > 0 ? 1 : 0.62);
      }
      ctx.font = "800 9px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = state.swapsLeft > 0 ? theme.labelColor : "#d97706";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const swapTxt = global.BubbleI18n
        ? (state.swapsLeft > 0 ? global.BubbleI18n.t("swapLabel", { n: state.swapsLeft }) : global.BubbleI18n.t("swapAdLabel"))
        : (state.swapsLeft > 0 ? `SWAP (${state.swapsLeft})` : "SWAP +AD");
      const swapLabelY = Math.min(state.metrics.height - 10, nextY + sideRingR + 2);
      ctx.fillText(swapTxt, nextX, swapLabelY);

      // RIGHT: Power-Up Charge Socket
      const isReady = state.powerCharge >= state.powerChargeMax;
      const pulse = isReady ? 1 + 0.06 * Math.sin(nowSec * 8) : 1;

      if (isReady) {
        const pGlow = ctx.createRadialGradient(powerX, powerY, sideRingR * 0.4, powerX, powerY, sideRingR * 1.65);
        pGlow.addColorStop(0, "rgba(245, 158, 11, 0.44)");
        pGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.beginPath();
        ctx.arc(powerX, powerY, sideRingR * 1.65, 0, Math.PI * 2);
        ctx.fillStyle = pGlow;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(powerX, powerY, sideRingR * pulse, 0, Math.PI * 2);
      ctx.fillStyle = isReady ? "rgba(254, 243, 199, 0.94)" : baseGrad;
      ctx.fill();
      ctx.strokeStyle = isReady ? "#f59e0b" : theme.ringStroke;
      ctx.lineWidth = isReady ? 2.5 : 1.8;
      ctx.stroke();

      const pFrac = Math.min(1, state.powerCharge / state.powerChargeMax);
      if (pFrac > 0 && !isReady) {
        ctx.beginPath();
        ctx.arc(powerX, powerY, sideRingR + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pFrac);
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.8;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      this.drawBubble(0, powerX, powerY, 0.76 * pulse, isReady ? 1 : 0.44, state.readyPowerType);

      ctx.font = "800 9px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = isReady ? "#d97706" : theme.labelColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const armedTxt = global.BubbleI18n ? global.BubbleI18n.t("armedLabel") : "ARMED!";
      const pLabel = state.activeSpecial && state.activeSpecial !== "fireball"
        ? armedTxt
        : isReady
          ? state.readyPowerType.toUpperCase()
          : `${state.powerCharge}/${state.powerChargeMax} +AD`;
      const powerLabelY = Math.min(state.metrics.height - 10, powerY + sideRingR + 2);
      ctx.fillText(pLabel, powerX, powerLabelY);

      ctx.restore();
    }

    _drawLuxuryFrame(ctx, state, nowSec) {
      const tier = state.luxuryFrame || "classic";
      if (tier === "classic") return;
      const { playLeft, playRight, playTop, playWidth, height } = state.metrics;
      const h = height - playTop;

      ctx.save();
      let c1 = "#fef3c7";
      let c2 = "#e2e8f0";
      let glow = "rgba(255, 255, 255, 0.35)";
      if (tier === "rosegold") {
        c1 = "#fecdd3";
        c2 = "#fb923c";
        glow = "rgba(251, 146, 60, 0.36)";
      } else if (tier === "diamond") {
        c1 = "#e0f2fe";
        c2 = "#818cf8";
        glow = "rgba(125, 211, 252, 0.45)";
      }

      const fKey = `${tier}|${Math.round(playLeft)}|${Math.round(playTop)}|${Math.round(playRight)}|${height}`;
      let railGrad = this._frameGradCache[fKey];
      if (!railGrad) {
        railGrad = ctx.createLinearGradient(playLeft, playTop, playRight, height);
        railGrad.addColorStop(0, c1);
        railGrad.addColorStop(0.5, c2);
        railGrad.addColorStop(1, c1);
        this._frameGradCache[fKey] = railGrad;
      }

      ctx.strokeStyle = glow;
      ctx.lineWidth = 5;
      ctx.strokeRect(playLeft + 1.5, playTop + 1.5, playWidth - 3, h - 3);

      ctx.strokeStyle = railGrad;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(playLeft + 1.5, playTop + 1.5, playWidth - 3, h - 3);

      // Corner jewel glints (Royal Diamond adds travelling sparkle!)
      const glintAlpha = 0.55 + 0.45 * Math.sin(nowSec * 3.4);
      const starR = tier === "diamond" ? 6.5 : 4.8;
      this._drawFourPointStar(ctx, playLeft + 5, playTop + 5, starR, "#ffffff", glintAlpha);
      this._drawFourPointStar(ctx, playRight - 5, playTop + 5, starR, "#ffffff", 1.1 - glintAlpha * 0.5);
      if (tier === "diamond") {
        const travelY = playTop + 16 + ((nowSec * 48) % Math.max(40, h - 32));
        this._drawFourPointStar(ctx, playLeft + 2, travelY, 5.2, "#bae6fd", 0.9);
        this._drawFourPointStar(ctx, playRight - 2, height - (travelY - playTop), 5.2, "#e0e7ff", 0.9);
      }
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
      const tw = ctx.measureText(text).width + 22;
      this._roundRect(ctx, -tw / 2, -11, tw, 22, 11);
      ctx.fillStyle = "rgba(245, 158, 11, 0.96)";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0.5);
      ctx.restore();
    }

    _drawEffects(ctx, state) {
      // Lightning beams
      for (let i = 0; i < state.lightningBeams.length; i++) {
        const b = state.lightningBeams[i];
        const alpha = Math.max(0, b.life / b.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 11 * alpha;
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
        ctx.globalAlpha = Math.max(0, (1 - t) * 0.88);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = Math.max(1, 3.8 * (1 - t));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Starburst sparkles & glossy droplets
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        const alpha = Math.max(0, p.life / p.maxLife);
        if (p.star) {
          this._drawFourPointStar(ctx, p.x, p.y, p.size * (0.6 + 0.8 * alpha), p.color, alpha);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
        ctx.fill();

        if (p.highlight) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.84)";
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.22, p.y - p.size * 0.22, p.size * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawFlyingButterflies(ctx, state, nowSec) {
      const list = state.flyingButterflies;
      if (!list || list.length === 0) return;
      ctx.save();
      for (let i = 0; i < list.length; i++) {
        const bf = list[i];
        const frac = Math.max(0, Math.min(1, bf.life / bf.maxLife));
        const alpha = frac < 0.25 ? frac / 0.25 : 1;
        const flap = 0.24 + 0.76 * Math.abs(Math.sin(nowSec * 19 + bf.phase));
        ctx.globalAlpha = alpha;

        // Soft golden glow trail behind rising butterfly
        const g = ctx.createRadialGradient(bf.x, bf.y, 1, bf.x, bf.y, bf.size * 1.5);
        g.addColorStop(0, "rgba(254, 240, 138, 0.55)");
        g.addColorStop(1, "rgba(244, 114, 182, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bf.x, bf.y, bf.size * 1.5, 0, Math.PI * 2);
        ctx.fill();

        this._paintButterflyShape(ctx, bf.x, bf.y, bf.size, flap, bf.primaryCol, bf.accentCol);
      }
      ctx.restore();
    }

    _drawFloatTexts(ctx, state) {
      for (let i = 0; i < state.floatTexts.length; i++) {
        const ft = state.floatTexts[i];
        const progress = 1 - ft.life / ft.maxLife;
        const alpha = progress < 0.80 ? 1 : Math.max(0, (1 - progress) / 0.20);

        let popScale = 1.0;
        if (ft.isExplosion) {
          // Explosive bomb-burst elastic pop-in: 0.15 -> 1.34 overshoot -> 1.04 gentle pulse
          if (progress < 0.08) {
            const p = progress / 0.08;
            popScale = 0.15 + p * 1.19;
          } else if (progress < 0.16) {
            const p = (progress - 0.08) / 0.08;
            popScale = 1.34 - p * 0.30;
          } else {
            popScale = 1.04 + 0.045 * Math.sin(progress * Math.PI * 10);
          }
        } else {
          popScale = progress < 0.14 ? 0.72 + (progress / 0.14) * 0.36 : 1.0;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(ft.x, ft.y);
        ctx.scale(popScale, popScale);
        ctx.font = `900 ${ft.fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (ft.isExplosion) {
          // Radial golden explosion aura behind text
          const auraR = Math.min(state.metrics.playWidth * 0.46, 150);
          const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, auraR);
          aura.addColorStop(0, "rgba(255, 224, 102, 0.52)");
          aura.addColorStop(0.5, "rgba(249, 115, 22, 0.22)");
          aura.addColorStop(1, "rgba(249, 115, 22, 0)");
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, auraR, 0, Math.PI * 2);
          ctx.fill();

          // Thick dark outer shadow + bright white outline + rich gold-orange gradient fill
          ctx.lineWidth = 9;
          ctx.strokeStyle = "rgba(31, 41, 66, 0.78)";
          ctx.lineJoin = "round";
          ctx.strokeText(ft.text, 0, 2);

          ctx.lineWidth = 5;
          ctx.strokeStyle = "#ffffff";
          ctx.strokeText(ft.text, 0, 0);

          const txtGrad = ctx.createLinearGradient(0, -ft.fontSize * 0.6, 0, ft.fontSize * 0.6);
          txtGrad.addColorStop(0, "#fff8b8");
          txtGrad.addColorStop(0.5, "#fbbf24");
          txtGrad.addColorStop(1, "#f97316");
          ctx.fillStyle = txtGrad;
          ctx.fillText(ft.text, 0, 0);
        } else {
          ctx.lineWidth = ft.isBanner ? 5.5 : 3.8;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
          ctx.lineJoin = "round";
          ctx.strokeText(ft.text, 0, 0);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, 0, 0);
        }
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
