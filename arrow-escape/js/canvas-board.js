(function (global) {
  'use strict';

  const COLORS = {
    bg: '#FFFFFF',
    gridDot: '#CBD5E1',
    navy: '#0F172A',
    hint: '#2196F3',
    hintGlow: 'rgba(33, 150, 243, 0.28)',
    error: '#EF4444',
    errorGlow: 'rgba(239, 68, 68, 0.22)'
  };

  // Curated 3D arrow palette (distinct from Red breaker/error and Blue hint)
  const ARROW_PALETTE = [
    { top: '#0F172A', side: '#060B19' }, // Navy
    { top: '#4F46E5', side: '#312E81' }, // Indigo
    { top: '#059669', side: '#065F46' }, // Emerald
    { top: '#D97706', side: '#92400E' }, // Amber
    { top: '#7C3AED', side: '#4C1D95' }, // Violet
    { top: '#0D9488', side: '#115E59' }  // Teal
  ];

  function getArrowColors(arrow, isDark, colorOffset) {
    if (arrow.isBreaker) {
      return { top: COLORS.error, side: '#B91C1C' };
    }
    const idx = Math.abs((arrow.id || 0) - 1 + (colorOffset || 0)) % ARROW_PALETTE.length;
    if (isDark && idx === 0) {
      return { top: '#E2E8F0', side: '#94A3B8' };
    }
    return ARROW_PALETTE[idx];
  }

  function dirToVec(dirName) {
    switch (dirName) {
      case 'UP': return { dx: 0, dy: -1 };
      case 'RIGHT': return { dx: 1, dy: 0 };
      case 'DOWN': return { dx: 0, dy: 1 };
      case 'LEFT': return { dx: -1, dy: 0 };
      default: return { dx: 0, dy: -1 };
    }
  }

  /**
   * Builds a smooth polyline with rounded corners (tail -> head) plus
   * an exit ray extension for slide-out animations.
   */
  function buildArrowGeometry(arrow, originX, originY, cellSize, exitDist) {
    const centers = arrow.cells.map((cell) => ({
      x: originX + (cell.c + 0.5) * cellSize,
      y: originY + (cell.r + 0.5) * cellSize
    }));

    const vec = dirToVec(arrow.dir);
    const head = centers[centers.length - 1];
    // Pull head slightly back from cell edge so arrowhead sits nicely inside the head cell
    const headTip = {
      x: head.x + vec.dx * (cellSize * 0.14),
      y: head.y + vec.dy * (cellSize * 0.14)
    };
    centers[centers.length - 1] = headTip;

    const cornerRadius = cellSize * 0.28;
    const pts = [];
    pts.push(centers[0]);

    for (let i = 1; i < centers.length - 1; i++) {
      const prev = centers[i - 1];
      const curr = centers[i];
      const next = centers[i + 1];

      const v1x = curr.x - prev.x;
      const v1y = curr.y - prev.y;
      const len1 = Math.hypot(v1x, v1y);

      const v2x = next.x - curr.x;
      const v2y = next.y - curr.y;
      const len2 = Math.hypot(v2x, v2y);

      // Check if it's a turn (cross product != 0)
      const cross = v1x * v2y - v1y * v2x;
      if (Math.abs(cross) > 0.01 && len1 > 0 && len2 > 0) {
        const r = Math.min(cornerRadius, len1 * 0.45, len2 * 0.45);
        const pIn = {
          x: curr.x - (v1x / len1) * r,
          y: curr.y - (v1y / len1) * r
        };
        const pOut = {
          x: curr.x + (v2x / len2) * r,
          y: curr.y + (v2y / len2) * r
        };

        // Sample quadratic curve through (pIn, curr, pOut)
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const mt = 1 - t;
          pts.push({
            x: mt * mt * pIn.x + 2 * mt * t * curr.x + t * t * pOut.x,
            y: mt * mt * pIn.y + 2 * mt * t * curr.y + t * t * pOut.y
          });
        }
      } else {
        pts.push(curr);
      }
    }

    if (centers.length > 1) {
      pts.push(headTip);
    }

    // Compute cumulative arc length up to headTip (baseLen)
    const cumLen = [0];
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      cumLen.push(cumLen[i - 1] + d);
    }
    const baseLen = cumLen[cumLen.length - 1];

    // Add exit ray point far outside the canvas
    const exitPt = {
      x: headTip.x + vec.dx * exitDist,
      y: headTip.y + vec.dy * exitDist
    };
    pts.push(exitPt);
    cumLen.push(baseLen + exitDist);

    return { pts, cumLen, baseLen, centers };
  }

  function interpolatePoint(p1, p2, t) {
    return {
      x: p1.x + (p2.x - p1.x) * t,
      y: p1.y + (p2.y - p1.y) * t
    };
  }

  /**
   * Extracts sub-polyline from arc-length [startDist, endDist].
   */
  function slicePolyline(pts, cumLen, startDist, endDist) {
    const result = [];
    const total = cumLen[cumLen.length - 1];
    const s = Math.max(0, Math.min(startDist, total));
    const e = Math.max(s, Math.min(endDist, total));

    if (e - s < 0.5) return result;

    for (let i = 0; i < pts.length - 1; i++) {
      const d0 = cumLen[i];
      const d1 = cumLen[i + 1];
      const segLen = d1 - d0;
      if (segLen < 0.0001) continue;

      if (d1 < s) continue;
      if (d0 > e) break;

      if (d0 <= s && s <= d1) {
        result.push(interpolatePoint(pts[i], pts[i + 1], (s - d0) / segLen));
      } else if (result.length === 0) {
        result.push(pts[i]);
      }

      if (d0 <= e && e <= d1) {
        result.push(interpolatePoint(pts[i], pts[i + 1], (e - d0) / segLen));
        break;
      } else {
        result.push(pts[i + 1]);
      }
    }

    return result;
  }

  function distPointToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  class CanvasBoard {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.callbacks = callbacks || {};

      this.gridSize = 4;
      this.levelNum = 1;
      this.gridStyle = 0; // 0: dots, 1: pluses, 2: soft squares
      this.arrows = [];
      this.animations = new Map(); // arrowId -> anim state
      this.particles = [];
      this.hintArrowId = null;
      this.showGrid = true;
      this.isDarkTheme = false;
      this.gridDotColor = COLORS.gridDot;

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.cellSize = 40;
      this.originX = 0;
      this.originY = 0;

      this.rafId = null;
      this.lastTime = 0;
      this.pulseTime = 0;

      this._onPointerDown = this._handlePointerDown.bind(this);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);

      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(this.canvas.parentElement || this.canvas);

      this.resize();
      this._startLoop();
    }

    setLevel(gridSize, arrows, levelNum) {
      this.gridSize = gridSize;
      this.levelNum = levelNum || 1;
      this.gridStyle = (this.levelNum - 1) % 3;
      this.arrows = arrows.map((a) => ({
        id: a.id,
        cells: a.cells.map((c) => ({ r: c.r, c: c.c })),
        dir: a.dir,
        isBreaker: Boolean(a.isBreaker)
      }));
      this.animations.clear();
      this.particles = [];
      this.hintArrowId = null;
      this._recomputeLayout();
    }

    setShowGrid(val) {
      this.showGrid = Boolean(val);
    }

    setTheme(themeName) {
      this.isDarkTheme = themeName === 'dark';
      if (themeName === 'paper') this.gridDotColor = '#D6C9B8';
      else if (themeName === 'mint') this.gridDotColor = '#A7D7C2';
      else if (themeName === 'dark') this.gridDotColor = '#334155';
      else this.gridDotColor = COLORS.gridDot;
    }

    setHintArrow(arrowId) {
      this.hintArrowId = arrowId;
    }

    paintArrow(arrowId) {
      const arrow = this.arrows.find((a) => a.id === arrowId);
      if (arrow) {
        arrow.isBreaker = true;
      }
    }

    crackArmor(arrowId) {
      const arrow = this.arrows.find((a) => a.id === arrowId);
      if (arrow && arrow.armor > 0) {
        arrow.armor = 0;
        this._spawnExitBurst(arrow);
      }
    }

    unlockKeyLock() {
      this.arrows.forEach((a) => {
        if (a.role === 'lock') {
          a.role = null;
          this._spawnExitBurst(a);
        }
      });
    }

    triggerWinConfetti() {
      const colors = ['#2196F3', '#10B981', '#F59E0B', '#EF4444', '#7C3AED', '#EC4899'];
      const cx = this.width / 2;
      const cy = this.height * 0.42;
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.25;
        const speed = 120 + Math.random() * 200;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          r: 2.8 + Math.random() * 2.6,
          alpha: 0.95,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.35,
          color: colors[i % colors.length],
          gravity: 260
        });
      }
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      this.dpr = Math.min(global.devicePixelRatio || 1, 3);
      this.width = rect.width;
      this.height = rect.height;

      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';

      this._recomputeLayout();
    }

    _recomputeLayout() {
      const pad = Math.min(this.width, this.height) * 0.06;
      const avail = Math.min(this.width, this.height) - pad * 2;
      this.cellSize = Math.max(18, avail / this.gridSize);
      const boardPx = this.cellSize * this.gridSize;
      this.originX = (this.width - boardPx) / 2;
      this.originY = (this.height - boardPx) / 2;

      const exitDist = Math.max(this.width, this.height) + this.cellSize * 2;
      for (let i = 0; i < this.arrows.length; i++) {
        this.arrows[i]._geom = buildArrowGeometry(
          this.arrows[i],
          this.originX,
          this.originY,
          this.cellSize,
          exitDist
        );
      }
    }

    _handlePointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const hitArrow = this._hitTest(px, py);
      if (hitArrow && this.callbacks.onArrowTap) {
        this.callbacks.onArrowTap(hitArrow);
      }
    }

    _hitTest(px, py) {
      const tolerance = Math.max(16, this.cellSize * 0.44);
      let bestArrow = null;
      let bestDist = Infinity;

      for (let i = 0; i < this.arrows.length; i++) {
        const arrow = this.arrows[i];
        const anim = this.animations.get(arrow.id);
        if (anim && anim.type === 'slide') continue;

        const centers = arrow._geom ? arrow._geom.centers : null;
        if (!centers || centers.length === 0) continue;

        let minDist = Infinity;
        if (centers.length === 1) {
          minDist = Math.hypot(px - centers[0].x, py - centers[0].y);
        } else {
          for (let j = 0; j < centers.length - 1; j++) {
            const d = distPointToSegment(
              px, py,
              centers[j].x, centers[j].y,
              centers[j + 1].x, centers[j + 1].y
            );
            if (d < minDist) minDist = d;
          }
        }

        if (minDist <= tolerance && minDist < bestDist) {
          bestDist = minDist;
          bestArrow = arrow;
        }
      }

      return bestArrow;
    }

    triggerSlideOut(arrowId, onComplete) {
      const arrow = this.arrows.find((a) => a.id === arrowId);
      if (!arrow || !arrow._geom) return;

      if (this.hintArrowId === arrowId) {
        this.hintArrowId = null;
      }

      const maxTravel = arrow._geom.baseLen + Math.max(this.width, this.height) * 0.65;
      this._spawnExitBurst(arrow);
      this.animations.set(arrowId, {
        type: 'slide',
        elapsed: 0,
        duration: 0.34,
        maxTravel: maxTravel,
        offset: 0,
        onComplete: onComplete
      });
    }

    _spawnExitBurst(arrow) {
      if (!arrow._geom || !arrow._geom.centers.length) return;
      const head = arrow._geom.centers[arrow._geom.centers.length - 1];
      const vec = dirToVec(arrow.dir);
      const color = getArrowColors(arrow, this.isDarkTheme, this.levelNum).top;
      for (let i = 0; i < 6; i++) {
        const spread = (Math.random() - 0.5) * 1.4;
        const speed = 70 + Math.random() * 90;
        this.particles.push({
          x: head.x,
          y: head.y,
          vx: (vec.dx * speed) + (-vec.dy * spread * 55),
          vy: (vec.dy * speed) + (vec.dx * spread * 55),
          r: 2.2 + Math.random() * 2.2,
          alpha: 0.75,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.15,
          color: color
        });
      }
    }

    triggerBump(arrowId, freeSteps) {
      const maxAdvance = (freeSteps * this.cellSize) + (this.cellSize * 0.18);
      this.animations.set(arrowId, {
        type: 'bump',
        elapsed: 0,
        duration: 0.34,
        maxAdvance: maxAdvance,
        offset: 0,
        shakeX: 0,
        shakeY: 0,
        errorAlpha: 1
      });
    }

    _startLoop() {
      const tick = (now) => {
        const dt = this.lastTime ? Math.min(0.05, (now - this.lastTime) / 1000) : 0.016;
        this.lastTime = now;
        this.pulseTime += dt;

        this._updateAnimations(dt);
        this._render();

        this.rafId = global.requestAnimationFrame(tick);
      };
      this.rafId = global.requestAnimationFrame(tick);
    }

    _updateAnimations(dt) {
      const toRemove = [];

      this.animations.forEach((anim, arrowId) => {
        anim.elapsed += dt;
        const p = Math.min(1, anim.elapsed / anim.duration);

        if (anim.type === 'slide') {
          // Smooth cubic ease-in-out / accelerate out
          const ease = p < 0.3 ? (p / 0.3) * 0.12 : 0.12 + 0.88 * Math.pow((p - 0.3) / 0.7, 1.85);
          anim.offset = ease * anim.maxTravel;

          // Subtle comet trail along the moving tip
          const arrow = this.arrows.find((a) => a.id === arrowId);
          if (arrow && arrow._geom && Math.random() < 0.55) {
            const sub = slicePolyline(arrow._geom.pts, arrow._geom.cumLen, anim.offset, anim.offset + arrow._geom.baseLen);
            if (sub.length > 0) {
              const tailPt = sub[0];
              this.particles.push({
                x: tailPt.x,
                y: tailPt.y,
                vx: (Math.random() - 0.5) * 14,
                vy: (Math.random() - 0.5) * 14,
                r: 1.8,
                alpha: 0.42,
                life: 0,
                maxLife: 0.24,
                color: getArrowColors(arrow, this.isDarkTheme, this.levelNum).top
              });
            }
          }

          if (p >= 1) {
            toRemove.push({ arrowId, anim });
          }
        } else if (anim.type === 'bump') {
          // Quick lunge forward (0..0.28) then damped bounce back (0.28..1)
          if (p < 0.28) {
            const k = p / 0.28;
            anim.offset = anim.maxAdvance * Math.sin(k * Math.PI * 0.5);
          } else {
            const k = (p - 0.28) / 0.72;
            const decay = Math.pow(1 - k, 2);
            anim.offset = anim.maxAdvance * Math.cos(k * Math.PI * 0.5) * decay;
            const shakeAmp = this.cellSize * 0.07 * decay;
            const shakeWave = Math.sin(k * Math.PI * 5);
            anim.shakeX = shakeAmp * shakeWave;
            anim.shakeY = shakeAmp * shakeWave * 0.35;
          }
          anim.errorAlpha = Math.max(0, 1 - p * 1.15);

          if (p >= 1) {
            this.animations.delete(arrowId);
          }
        }
      });

      for (let i = 0; i < toRemove.length; i++) {
        const { arrowId, anim } = toRemove[i];
        this.animations.delete(arrowId);
        this.arrows = this.arrows.filter((a) => a.id !== arrowId);
        if (anim.onComplete) anim.onComplete(arrowId);
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.gravity) pt.vy += pt.gravity * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.96;
        pt.alpha = 0.85 * (1 - pt.life / pt.maxLife);
      }
    }

    _render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // Transparent canvas so revealed background artwork shows cleanly underneath
      ctx.clearRect(0, 0, this.width, this.height);

      // Subtle background grid (style rotates per level: dots / pluses / soft tiles)
      if (this.showGrid) {
        ctx.fillStyle = this.gridDotColor;
        ctx.strokeStyle = this.gridDotColor;
        const dotR = Math.max(1.4, this.cellSize * 0.045);
        for (let r = 0; r < this.gridSize; r++) {
          for (let c = 0; c < this.gridSize; c++) {
            const cx = this.originX + (c + 0.5) * this.cellSize;
            const cy = this.originY + (r + 0.5) * this.cellSize;
            if (this.gridStyle === 1) {
              const arm = Math.max(2, this.cellSize * 0.07);
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(cx - arm, cy);
              ctx.lineTo(cx + arm, cy);
              ctx.moveTo(cx, cy - arm);
              ctx.lineTo(cx, cy + arm);
              ctx.stroke();
            } else if (this.gridStyle === 2) {
              const s = Math.max(3, this.cellSize * 0.11);
              ctx.beginPath();
              ctx.roundRect(cx - s / 2, cy - s / 2, s, s, 2);
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Draw arrows: normal navy first, red pass-through above them, hinted on top
      const normalArrows = [];
      let breakerArrow = null;
      let hintedArrow = null;
      for (let i = 0; i < this.arrows.length; i++) {
        const a = this.arrows[i];
        if (a.id === this.hintArrowId) hintedArrow = a;
        else if (a.isBreaker) breakerArrow = a;
        else normalArrows.push(a);
      }

      for (let i = 0; i < normalArrows.length; i++) {
        this._drawArrow(ctx, normalArrows[i], false);
      }
      if (breakerArrow) {
        this._drawArrow(ctx, breakerArrow, false);
      }
      if (hintedArrow) {
        this._drawArrow(ctx, hintedArrow, true);
      }

      // Draw exit particles
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    _drawArrow(ctx, arrow, isHint) {
      const geom = arrow._geom;
      if (!geom) return;

      const anim = this.animations.get(arrow.id);
      const offset = anim ? anim.offset : 0;
      const shakeX = anim && anim.shakeX ? anim.shakeX : 0;
      const shakeY = anim && anim.shakeY ? anim.shakeY : 0;

      const subPts = slicePolyline(geom.pts, geom.cumLen, offset, offset + geom.baseLen);
      if (subPts.length < 2) return;

      const lineWidth = Math.max(4, Math.min(11, this.cellSize * 0.165));
      const headSize = lineWidth * 1.95;

      const baseColors = getArrowColors(arrow, this.isDarkTheme, this.levelNum);
      let strokeColor = baseColors.top;
      let sideColor = baseColors.side;
      if (isHint) {
        strokeColor = COLORS.hint;
        sideColor = '#1565C0';
      } else if (anim && anim.type === 'bump' && anim.errorAlpha > 0.15) {
        strokeColor = COLORS.error;
        sideColor = '#B91C1C';
      }

      const depth3D = Math.max(2.5, lineWidth * 0.34);

      ctx.save();
      if (shakeX || shakeY) {
        ctx.translate(shakeX, shakeY);
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pulse halo for Hint
      if (isHint) {
        const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 5.2);
        ctx.save();
        ctx.strokeStyle = COLORS.hintGlow;
        ctx.lineWidth = lineWidth * (1.85 + pulse * 0.45);
        ctx.shadowColor = COLORS.hint;
        ctx.shadowBlur = 12 + pulse * 10;
        this._tracePolyline(ctx, subPts);
        ctx.stroke();
        ctx.restore();
      } else if (anim && anim.type === 'bump' && anim.errorAlpha > 0.1) {
        ctx.save();
        ctx.strokeStyle = COLORS.errorGlow;
        ctx.lineWidth = lineWidth * 1.8;
        this._tracePolyline(ctx, subPts);
        ctx.stroke();
        ctx.restore();
      }

      const tip = subPts[subPts.length - 1];
      const prev = subPts[subPts.length - 2];
      const angle = Math.atan2(tip.y - prev.y, tip.x - prev.x);

      // 3D Drop Shadow + Extruded Side Wall
      ctx.save();
      ctx.translate(0, depth3D);
      ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.strokeStyle = sideColor;
      ctx.lineWidth = lineWidth;
      this._tracePolyline(ctx, subPts);
      ctx.stroke();
      this._drawArrowHead(ctx, tip, angle, headSize, sideColor, lineWidth);
      ctx.restore();

      // Main 3D Top Face
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      this._tracePolyline(ctx, subPts);
      ctx.stroke();
      this._drawArrowHead(ctx, tip, angle, headSize, strokeColor, lineWidth);

      // Subtle Top Specular Highlight for glossy 3D feel
      ctx.save();
      ctx.translate(0, -Math.max(0.8, lineWidth * 0.14));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = Math.max(1.2, lineWidth * 0.22);
      this._tracePolyline(ctx, subPts);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    _drawArrowHead(ctx, tip, angle, headSize, color, lineWidth) {
      ctx.save();
      ctx.translate(tip.x, tip.y);
      ctx.rotate(angle);

      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, lineWidth * 0.35);
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(headSize * 0.55, 0);
      ctx.lineTo(-headSize * 0.55, -headSize * 0.56);
      ctx.lineTo(-headSize * 0.32, 0);
      ctx.lineTo(-headSize * 0.55, headSize * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    _tracePolyline(ctx, pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
    }

    destroy() {
      if (this.rafId) {
        global.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    }
  }

  global.CanvasBoard = CanvasBoard;
})(window);
