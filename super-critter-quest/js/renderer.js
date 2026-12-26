// Canvas 2D Renderer for Super Critter Quest (Enhanced Polish & VFX)
(function (global) {
  const T = 40;

  const THEMES = {
    meadow: {
      skyTop: "#0284c7",
      skyMid: "#38bdf8",
      skyBottom: "#e0f2fe",
      mist: "rgba(224, 242, 254, 0.32)",
      mountain: "#7dd3fc",
      hillBack: "#6ee7b7",
      hillFront: "#34d399",
      hillRim: "#bbf7d0",
      grassTop: "#22c55e",
      grassLight: "#4ade80",
      grassDark: "#15803d",
      stoneRim: "#86efac",
      cloudTop: "rgba(255, 255, 255, 0.96)",
      cloudShade: "rgba(186, 230, 253, 0.72)",
      celestial: "sun",
      sunColor: "#fef08a",
      sunCore: "#fffbeb",
      rayColor: "rgba(254, 240, 138, 0.14)",
      stars: false,
      birds: true,
    },
    sunset: {
      skyTop: "#c2410c",
      skyMid: "#f97316",
      skyBottom: "#fef3c7",
      mist: "rgba(254, 215, 170, 0.32)",
      mountain: "#fb923c",
      hillBack: "#fdba74",
      hillFront: "#ea580c",
      hillRim: "#ffedd5",
      grassTop: "#65a30d",
      grassLight: "#a3e635",
      grassDark: "#3f6212",
      stoneRim: "#fde68a",
      cloudTop: "rgba(255, 247, 237, 0.92)",
      cloudShade: "rgba(251, 146, 60, 0.55)",
      celestial: "sun",
      sunColor: "#fde047",
      sunCore: "#fefce8",
      rayColor: "rgba(253, 224, 71, 0.18)",
      stars: false,
      birds: true,
    },
    twilight: {
      skyTop: "#1e1b4b",
      skyMid: "#3730a3",
      skyBottom: "#818cf8",
      mist: "rgba(165, 180, 252, 0.2)",
      mountain: "#312e81",
      hillBack: "#4338ca",
      hillFront: "#312e81",
      hillRim: "#a5b4fc",
      grassTop: "#0d9488",
      grassLight: "#2dd4bf",
      grassDark: "#115e59",
      stoneRim: "#c4b5fd",
      cloudTop: "rgba(224, 231, 255, 0.35)",
      cloudShade: "rgba(99, 102, 241, 0.22)",
      celestial: "moon",
      sunColor: "#fef08a",
      sunCore: "#fffbeb",
      rayColor: "rgba(224, 231, 255, 0.08)",
      stars: true,
      birds: false,
    },
    canyon: {
      skyTop: "#9f1239",
      skyMid: "#f43f5e",
      skyBottom: "#fed7aa",
      mist: "rgba(254, 205, 211, 0.28)",
      mountain: "#e11d48",
      hillBack: "#fda4af",
      hillFront: "#be123c",
      hillRim: "#ffe4e6",
      grassTop: "#d97706",
      grassLight: "#fbbf24",
      grassDark: "#92400e",
      stoneRim: "#fecdd3",
      cloudTop: "rgba(255, 241, 242, 0.9)",
      cloudShade: "rgba(251, 113, 133, 0.45)",
      celestial: "sun",
      sunColor: "#fed7aa",
      sunCore: "#fffbeb",
      rayColor: "rgba(254, 215, 170, 0.16)",
      stars: false,
      birds: true,
    },
    starlight: {
      skyTop: "#090d1f",
      skyMid: "#1e1b4b",
      skyBottom: "#581c87",
      mist: "rgba(192, 132, 252, 0.18)",
      mountain: "#1e1b4b",
      hillBack: "#312e81",
      hillFront: "#1e1b4b",
      hillRim: "#e9d5ff",
      grassTop: "#4f46e5",
      grassLight: "#818cf8",
      grassDark: "#312e81",
      stoneRim: "#f0abfc",
      cloudTop: "rgba(233, 213, 255, 0.28)",
      cloudShade: "rgba(88, 28, 135, 0.25)",
      celestial: "moon",
      sunColor: "#fef08a",
      sunCore: "#ffffff",
      rayColor: "rgba(216, 180, 254, 0.08)",
      stars: true,
      birds: false,
    },
    sakura: {
      skyTop: "#38bdf8",
      skyMid: "#f9a8d4",
      skyBottom: "#fff1f2",
      mist: "rgba(255, 228, 230, 0.36)",
      mountain: "#f472b6",
      hillBack: "#f9a8d4",
      hillFront: "#fb7185",
      hillRim: "#ffe4e6",
      grassTop: "#ec4899",
      grassLight: "#fbcfe8",
      grassDark: "#be185d",
      stoneRim: "#fecdd3",
      cloudTop: "rgba(255, 241, 242, 0.96)",
      cloudShade: "rgba(249, 168, 212, 0.6)",
      celestial: "sun",
      sunColor: "#fef3c7",
      sunCore: "#ffffff",
      rayColor: "rgba(254, 240, 138, 0.16)",
      stars: false,
      birds: true,
    },
    aurora: {
      skyTop: "#041625",
      skyMid: "#0f2e47",
      skyBottom: "#134e4a",
      mist: "rgba(94, 234, 212, 0.18)",
      mountain: "#0f3a4a",
      hillBack: "#115e59",
      hillFront: "#0d4a4c",
      hillRim: "#99f6e4",
      grassTop: "#14b8a6",
      grassLight: "#99f6e4",
      grassDark: "#0f766e",
      stoneRim: "#a5f3fc",
      cloudTop: "rgba(204, 251, 241, 0.24)",
      cloudShade: "rgba(17, 94, 89, 0.22)",
      celestial: "moon",
      sunColor: "#fef9c3",
      sunCore: "#ffffff",
      rayColor: "rgba(94, 234, 212, 0.1)",
      stars: true,
      birds: false,
      aurora: true,
    },
  };

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawStarShape(ctx, cx, cy, outerR, innerR, points = 4) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  class Renderer {
    render(ctx, viewW, viewH, state) {
      const theme = THEMES[state.level.theme] || THEMES.meadow;

      // 1. Multi-stop Sky Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, viewH);
      grad.addColorStop(0, theme.skyTop);
      grad.addColorStop(0.55, theme.skyMid);
      grad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);

      // 2. Parallax Celestial, Rays, Mountains, Clouds & Hills
      this._drawBackground(ctx, viewW, viewH, state.camX, state.time, theme, state.shootingStars);

      // 3. Soft ambient viewport motes behind foreground
      if (state.ambient) {
        this._drawAmbient(ctx, state.ambient, viewW, viewH, state.time, theme);
      }

      // 4. Camera Shake + World Space
      const sx = state.shakeX || 0;
      const sy = state.shakeY || 0;
      ctx.save();
      ctx.translate(-Math.round(state.camX) + sx, -Math.round(state.camY) + sy);

      // 5. Bridges (blueprint outline or cascading golden deck)
      for (const b of state.bridges) {
        this._drawBridge(ctx, b, state.time);
      }

      // 6. Platforms (with theme-aware rims, grass blades & flowers)
      for (const p of state.platforms) {
        this._drawPlatform(ctx, p, theme, state.time);
      }

      // 7. Switches (glow pulse + bobbing arrow hint)
      for (const s of state.switches) {
        this._drawSwitch(ctx, s, state.time);
      }

      // 8. Springs (elastic coil + sheen + chevron hint)
      for (const sp of state.springs) {
        this._drawSpring(ctx, sp, state.time);
      }

      // 9. Cracked Bricks
      for (const br of state.bricks) {
        if (!br.broken) {
          this._drawBrick(ctx, br, state.player.isBig, state.time);
        }
      }

      // 10. Mystery Blocks
      for (const m of state.mysteries) {
        this._drawMystery(ctx, m, state.time);
      }

      // 11. Coins
      for (const c of state.coins) {
        if (!c.collected) {
          this._drawCoin(ctx, c, state.time);
        }
      }

      // 12. Keys
      for (const k of state.keys) {
        if (!k.collected) {
          this._drawKey(ctx, k, state.time);
        }
      }

      // 13. Mushrooms
      for (const mush of state.mushrooms) {
        if (mush.active) {
          this._drawMushroom(ctx, mush, state.time);
        }
      }

      // 14. Goal Flag & Podium
      this._drawFlag(ctx, state.flag, state.player.hasKey, state.missionMet, state.time);

      // 15. Switch -> Bridge Glow Beams
      if (state.beams && state.beams.length > 0) {
        this._drawBeams(ctx, state.beams);
      }

      // 16. Hazards (Prickly Burrs)
      for (const hz of state.hazards) {
        this._drawHazard(ctx, hz, state.time);
      }

      // 17. Hero Critter (Shadow, Trail & Expressive Character)
      this._drawPlayerTrail(ctx, state.player);
      this._drawPlayerShadow(ctx, state.player);
      this._drawPlayer(ctx, state.player, state.time, state.celebrating);

      // 18. Particles & Floating Popups
      this._drawParticles(ctx, state.particles);
      this._drawPopups(ctx, state.popups);

      ctx.restore();

      // 19. Subtle Screen Flash (Grow, Key, Hurts, Win Fireworks)
      if (state.flashAlpha > 0.005) {
        ctx.save();
        ctx.fillStyle = state.flashColor || "#ffffff";
        ctx.globalAlpha = Math.min(0.65, state.flashAlpha);
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      }

      // 20. Soft Level-Start Reveal
      if (state.revealAlpha > 0.005) {
        ctx.save();
        ctx.fillStyle = "#0f172a";
        ctx.globalAlpha = Math.min(1, state.revealAlpha);
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      }
    }

    _drawBackground(ctx, viewW, viewH, camX, time, theme, shootingStars) {
      // Twinkling multi-point stars
      if (theme.stars) {
        for (let i = 0; i < 36; i++) {
          const sx = (i * 83 + 17) % (viewW + 24);
          const sy = 16 + ((i * 53) % 245);
          const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(time * (1.8 + (i % 4) * 0.45) + i * 1.3));
          ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
          if (i % 5 === 0) {
            const sz = 2.4 + twinkle * 2.2;
            drawStarShape(ctx, sx, sy, sz, sz * 0.3, 4);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Occasional shooting stars
        if (shootingStars) {
          for (const st of shootingStars) {
            const prog = 1 - st.life / st.maxLife;
            const alpha = Math.sin(prog * Math.PI);
            ctx.save();
            ctx.globalAlpha = alpha * 0.9;
            const tailX = st.x - st.vx * 0.14;
            const tailY = st.y - st.vy * 0.14;
            const g = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
            g.addColorStop(0, "rgba(255, 255, 255, 1)");
            g.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.strokeStyle = g;
            ctx.lineWidth = 2.2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
            ctx.fillStyle = "#fffbeb";
            drawStarShape(ctx, st.x, st.y, 4.5, 1.3, 4);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // Shimmering northern lights curtains for aurora theme
      if (theme.aurora) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let band = 0; band < 2; band++) {
          const baseY = 115 + band * 45;
          const g = ctx.createLinearGradient(0, baseY - 60, 0, baseY + 60);
          g.addColorStop(0, "rgba(45, 212, 191, 0)");
          g.addColorStop(0.5, band === 0 ? "rgba(52, 211, 153, 0.2)" : "rgba(168, 85, 247, 0.16)");
          g.addColorStop(1, "rgba(45, 212, 191, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0, baseY + 60);
          for (let x = 0; x <= viewW + 24; x += 24) {
            const wy = baseY + Math.sin(x * 0.015 + time * (0.7 + band * 0.25) + band * 2) * 26;
            ctx.lineTo(x, wy - 48);
          }
          ctx.lineTo(viewW + 24, baseY + 60);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Celestial Body (Sun with rotating god-rays OR Moon with dreamy halo)
      const celX = viewW - 68;
      const celY = 66;
      if (theme.celestial === "moon") {
        const halo = ctx.createRadialGradient(celX, celY, 10, celX, celY, 72);
        halo.addColorStop(0, "rgba(254, 249, 195, 0.35)");
        halo.addColorStop(0.45, "rgba(196, 181, 253, 0.12)");
        halo.addColorStop(1, "rgba(196, 181, 253, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(celX, celY, 72, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(celX, celY);
        ctx.rotate(-0.2);
        ctx.fillStyle = theme.sunColor;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.skyTop;
        ctx.beginPath();
        ctx.arc(9, -5, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Rotating sunbeams
        ctx.save();
        ctx.translate(celX, celY);
        ctx.rotate(time * 0.08);
        ctx.fillStyle = theme.rayColor;
        const rayCount = 10;
        for (let i = 0; i < rayCount; i++) {
          const a = (i * Math.PI * 2) / rayCount;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a - 0.11) * 190, Math.sin(a - 0.11) * 190);
          ctx.lineTo(Math.cos(a + 0.11) * 190, Math.sin(a + 0.11) * 190);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        const halo = ctx.createRadialGradient(celX, celY, 12, celX, celY, 78);
        halo.addColorStop(0, "rgba(255, 251, 235, 0.65)");
        halo.addColorStop(0.35, "rgba(253, 224, 71, 0.25)");
        halo.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(celX, celY, 78, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = theme.sunColor;
        ctx.beginPath();
        ctx.arc(celX, celY, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.sunCore;
        ctx.beginPath();
        ctx.arc(celX - 4, celY - 4, 15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Far Clouds (slower parallax)
      for (let i = 0; i < 4; i++) {
        const span = viewW + 240;
        const cx = ((((i * 210 - camX * 0.08 + time * 4) % span) + span) % span) - 120;
        const cy = 62 + (i % 2) * 38;
        this._drawCloud(ctx, cx, cy, 0.72, theme.cloudTop, theme.cloudShade, 0.55);
      }

      // Tiny peaceful distant birds gliding on daytime themes
      if (theme.birds) {
        ctx.strokeStyle = "rgba(30, 41, 59, 0.35)";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const span = viewW + 160;
          const bx = ((((i * 195 + time * (16 + i * 3) - camX * 0.12) % span) + span) % span) - 80;
          const by = 110 + i * 24 + Math.sin(time * 2.1 + i * 2) * 5;
          const flap = Math.sin(time * 7 + i * 1.9) * 3.5;
          ctx.beginPath();
          ctx.moveTo(bx - 7, by + flap);
          ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
          ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by + flap);
          ctx.stroke();
        }
      }

      // Distant Mountain Peaks
      ctx.save();
      ctx.fillStyle = theme.mountain;
      ctx.globalAlpha = theme.stars ? 0.38 : 0.28;
      const mSpan = 260;
      const mStart = Math.floor((camX * 0.12) / mSpan) - 1;
      for (let i = mStart; i < mStart + Math.ceil(viewW / mSpan) + 3; i++) {
        const mx = i * mSpan - camX * 0.12;
        const peakH = 140 + ((Math.abs(i * 37) % 5) * 26);
        ctx.beginPath();
        ctx.moveTo(mx - 60, viewH);
        ctx.quadraticCurveTo(mx + mSpan * 0.5, viewH - peakH - 55, mx + mSpan + 60, viewH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Near Clouds
      for (let i = 0; i < 5; i++) {
        const span = viewW + 260;
        const cx = ((((i * 185 - camX * 0.18 + time * 9) % span) + span) % span) - 110;
        const cy = 48 + (i % 3) * 44;
        this._drawCloud(ctx, cx, cy, 0.95 + (i % 2) * 0.18, theme.cloudTop, theme.cloudShade, 0.9);
      }

      // Back Rolling Hills (with sunlit rim curve)
      const hbSpan = 240;
      const hbStart = Math.floor((camX * 0.24) / hbSpan) - 1;
      for (let i = hbStart; i < hbStart + Math.ceil(viewW / hbSpan) + 3; i++) {
        const hx = i * hbSpan - camX * 0.24 + 120;
        const r = 135 + (Math.abs(i * 13) % 3) * 18;
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = theme.hillBack;
        ctx.beginPath();
        ctx.arc(hx, viewH + 22, r, Math.PI, 0);
        ctx.fill();
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = theme.hillRim;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(hx, viewH + 22, r - 2, Math.PI + 0.35, -0.35);
        ctx.stroke();
      }

      // Front Rolling Hills
      const hfSpan = 190;
      const hfStart = Math.floor((camX * 0.38) / hfSpan) - 1;
      for (let i = hfStart; i < hfStart + Math.ceil(viewW / hfSpan) + 3; i++) {
        const hx = i * hfSpan - camX * 0.38 + 95;
        const r = 98 + (Math.abs(i * 19) % 3) * 14;
        ctx.globalAlpha = 0.52;
        ctx.fillStyle = theme.hillFront;
        ctx.beginPath();
        ctx.arc(hx, viewH + 24, r, Math.PI, 0);
        ctx.fill();
        ctx.globalAlpha = 0.26;
        ctx.strokeStyle = theme.hillRim;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hx, viewH + 24, r - 2, Math.PI + 0.3, -0.3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Soft horizon atmospheric mist
      const mist = ctx.createLinearGradient(0, viewH - 140, 0, viewH);
      mist.addColorStop(0, "rgba(255,255,255,0)");
      mist.addColorStop(1, theme.mist);
      ctx.fillStyle = mist;
      ctx.fillRect(0, viewH - 140, viewW, 140);
    }

    _drawCloud(ctx, cx, cy, scale, topCol, shadeCol, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;

      // Lower shade
      ctx.fillStyle = shadeCol;
      ctx.beginPath();
      ctx.arc(2, 5, 19, 0, Math.PI * 2);
      ctx.arc(20, -2, 23, 0, Math.PI * 2);
      ctx.arc(40, 5, 17, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit puff top
      ctx.fillStyle = topCol;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.arc(18, -8, 24, 0, Math.PI * 2);
      ctx.arc(38, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawAmbient(ctx, ambient, viewW, viewH, time, theme) {
      for (const a of ambient) {
        const ax = (((a.x % viewW) + viewW) % viewW);
        const ay = (((a.y % viewH) + viewH) % viewH);
        const pulse = 0.45 + 0.55 * Math.sin(time * a.freq + a.phase);

        if (a.kind === "firefly") {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const g = ctx.createRadialGradient(ax, ay, 0, ax, ay, a.size * 3.8);
          g.addColorStop(0, `rgba(254, 240, 138, ${(0.85 * pulse).toFixed(2)})`);
          g.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ax, ay, a.size * 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (a.kind === "starlight") {
          ctx.save();
          ctx.globalAlpha = 0.35 + pulse * 0.55;
          ctx.fillStyle = a.color;
          drawStarShape(ctx, ax, ay, a.size * (0.8 + pulse * 0.6), a.size * 0.28, 4);
          ctx.fill();
          ctx.restore();
        } else if (a.kind === "petal") {
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(time * 1.4 + a.phase);
          ctx.globalAlpha = theme.stars ? 0.45 : 0.68;
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, a.size * 1.35, a.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // soft golden pollen mote
          ctx.save();
          ctx.globalAlpha = 0.25 + pulse * 0.4;
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.arc(ax, ay, a.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    _drawPlatform(ctx, p, theme, time) {
      if (p.kind === "ground") {
        // Rich soil gradient
        const soilGrad = ctx.createLinearGradient(0, p.y + 8, 0, p.y + p.h);
        soilGrad.addColorStop(0, "#9a4a12");
        soilGrad.addColorStop(0.45, "#7c320b");
        soilGrad.addColorStop(1, "#451a03");
        ctx.fillStyle = soilGrad;
        drawRoundedRect(ctx, p.x, p.y + 8, p.w, p.h - 8, 5);
        ctx.fill();

        // Soil subtle edge shading & pebbles
        ctx.fillStyle = "rgba(69, 26, 3, 0.55)";
        for (let px = p.x + 12; px < p.x + p.w - 14; px += 28) {
          drawRoundedRect(ctx, px, p.y + 20, 9, 6, 3);
          ctx.fill();
          drawRoundedRect(ctx, px + 13, p.y + 38, 7, 5, 2.5);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(217, 119, 6, 0.22)";
        for (let px = p.x + 22; px < p.x + p.w - 18; px += 46) {
          ctx.beginPath();
          ctx.arc(px, p.y + 28, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Grass rim overhang shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(p.x + 2, p.y + 12, p.w - 4, 4);

        // Grass lip
        ctx.fillStyle = theme.grassTop;
        drawRoundedRect(ctx, p.x - 1, p.y, p.w + 2, 13, 5);
        ctx.fill();
        ctx.fillStyle = theme.grassDark;
        ctx.fillRect(p.x + 2, p.y + 10, p.w - 4, 3);
        // Sunlit top sheen
        ctx.fillStyle = theme.grassLight;
        drawRoundedRect(ctx, p.x + 3, p.y + 2, p.w - 6, 4, 2);
        ctx.fill();

        // Decorative swaying grass tufts & little blossoms
        for (let gx = p.x + 16; gx < p.x + p.w - 18; gx += 48) {
          const sway = Math.sin(time * 2.4 + gx * 0.08) * 1.8;
          ctx.fillStyle = theme.grassDark;
          ctx.beginPath();
          ctx.moveTo(gx, p.y + 1);
          ctx.lineTo(gx + 3 + sway, p.y - 7);
          ctx.lineTo(gx + 6, p.y + 1);
          ctx.fill();

          if (Math.floor(gx) % 96 === 16) {
            const fx = gx + 18 + sway * 0.6;
            const fy = p.y - 5;
            // Stem
            ctx.strokeStyle = theme.grassDark;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(gx + 18, p.y);
            ctx.lineTo(fx, fy);
            ctx.stroke();
            // Petals
            ctx.fillStyle = theme.stars ? "#e9d5ff" : (Math.floor(gx) % 192 === 16 ? "#fff7ed" : "#fbcfe8");
            for (let k = 0; k < 4; k++) {
              const a = (k * Math.PI) / 2;
              ctx.beginPath();
              ctx.arc(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.arc(fx, fy, 1.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (p.kind === "wood") {
        // Soft drop shadow
        ctx.fillStyle = "rgba(15, 23, 42, 0.2)";
        drawRoundedRect(ctx, p.x + 2, p.y + 5, p.w, p.h, 7);
        ctx.fill();

        const wGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
        wGrad.addColorStop(0, "#d97706");
        wGrad.addColorStop(0.55, "#b45309");
        wGrad.addColorStop(1, "#78350f");
        ctx.fillStyle = wGrad;
        drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 6);
        ctx.fill();

        // Plank grain
        ctx.strokeStyle = "rgba(120, 53, 15, 0.45)";
        ctx.lineWidth = 1.5;
        for (let px = p.x + 28; px < p.x + p.w - 8; px += 28) {
          ctx.beginPath();
          ctx.moveTo(px, p.y + 3);
          ctx.lineTo(px, p.y + p.h - 3);
          ctx.stroke();
        }
        // Highlight & rivets
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(p.x + 5, p.y + 3, p.w - 10, 4);
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath();
        ctx.arc(p.x + 8, p.y + p.h / 2 + 2, 2.2, 0, Math.PI * 2);
        ctx.arc(p.x + p.w - 8, p.y + p.h / 2 + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#5c270b";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 6);
        ctx.stroke();
      } else {
        // Beveled Stone Block
        ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
        drawRoundedRect(ctx, p.x + 2, p.y + 5, p.w, p.h, 6);
        ctx.fill();

        const stGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
        stGrad.addColorStop(0, "#94a3b8");
        stGrad.addColorStop(0.5, "#64748b");
        stGrad.addColorStop(1, "#475569");
        ctx.fillStyle = stGrad;
        drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 5);
        ctx.fill();

        // Carved joints
        ctx.strokeStyle = "rgba(30, 41, 59, 0.45)";
        ctx.lineWidth = 1.6;
        for (let px = p.x + 32; px < p.x + p.w - 8; px += 32) {
          ctx.beginPath();
          ctx.moveTo(px, p.y + 2);
          ctx.lineTo(px, p.y + p.h - 2);
          ctx.stroke();
        }
        // Theme-tinted sunlit rim
        ctx.fillStyle = theme.stoneRim;
        ctx.globalAlpha = 0.7;
        drawRoundedRect(ctx, p.x + 3, p.y + 2, p.w - 6, 4.5, 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 5);
        ctx.stroke();
      }
    }

    _drawBridge(ctx, b, time) {
      if (!b.open) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 + 0.25 * Math.sin(time * 4)).toFixed(2)})`;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -time * 18;
        ctx.lineWidth = 2.2;
        drawRoundedRect(ctx, b.x + 2, b.y + 2, b.w - 4, 16, 4);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const progress = b.openProgress !== undefined ? b.openProgress : 1;
      const tileW = 24;
      const count = Math.ceil(b.w / tileW);

      // Soft warm glow under bridge
      ctx.save();
      ctx.fillStyle = "rgba(251, 191, 36, 0.18)";
      drawRoundedRect(ctx, b.x, b.y - 3, b.w * progress, 24, 6);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < count; i++) {
        const localT = Math.max(0, Math.min(1, progress * count - i));
        if (localT <= 0.01) continue;
        const px = b.x + i * tileW;
        const pw = Math.min(tileW - 1, b.x + b.w - px);
        const dropOffset = (1 - localT) * 14;

        ctx.save();
        ctx.globalAlpha = localT;
        ctx.translate(px + pw / 2, b.y + 9 - dropOffset);
        ctx.scale(0.85 + localT * 0.15, localT);

        const bg = ctx.createLinearGradient(0, -9, 0, 9);
        bg.addColorStop(0, "#fcd34d");
        bg.addColorStop(0.55, "#f59e0b");
        bg.addColorStop(1, "#b45309");
        ctx.fillStyle = bg;
        drawRoundedRect(ctx, -pw / 2, -9, pw, 18, 4);
        ctx.fill();

        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "#fef9c3";
        ctx.fillRect(-pw / 2 + 3, -6, pw - 6, 3.5);
        ctx.restore();
      }
    }

    _drawSwitch(ctx, s, time) {
      const baseH = 9;
      const btnH = s.pressed ? 4 : 11;

      if (!s.pressed) {
        // Pulsing beacon halo
        const pulse = 0.5 + 0.5 * Math.sin(time * 5);
        ctx.save();
        const g = ctx.createRadialGradient(s.x, s.y - 12, 4, s.x, s.y - 12, 26 + pulse * 6);
        g.addColorStop(0, "rgba(248, 113, 113, 0.45)");
        g.addColorStop(1, "rgba(248, 113, 113, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 12, 26 + pulse * 6, 0, Math.PI * 2);
        ctx.fill();

        // Bobbing down chevron hint
        const bob = Math.sin(time * 5.5) * 4;
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(s.x - 6, s.y - 34 + bob);
        ctx.lineTo(s.x, s.y - 28 + bob);
        ctx.lineTo(s.x + 6, s.y - 34 + bob);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = "rgba(74, 222, 128, 0.25)";
        ctx.beginPath();
        ctx.arc(s.x, s.y - 8, 22, Math.PI, 0);
        ctx.fill();
        ctx.restore();
      }

      // Metallic bevel base
      ctx.fillStyle = "#334155";
      drawRoundedRect(ctx, s.x - 17, s.y - baseH, 34, baseH, 3);
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.fillRect(s.x - 14, s.y - baseH + 1, 28, 2);

      // Button pad
      ctx.fillStyle = s.pressed ? "#22c55e" : "#ef4444";
      drawRoundedRect(ctx, s.x - 13, s.y - baseH - btnH, 26, btnH, 4);
      ctx.fill();
      ctx.strokeStyle = s.pressed ? "#15803d" : "#991b1b";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.fillRect(s.x - 9, s.y - baseH - btnH + 2, 18, 2.5);
    }

    _drawSpring(ctx, sp, time) {
      const t = sp.bounceTimer > 0 ? sp.bounceTimer / 0.28 : 0;
      const bounceOffset = t > 0 ? -Math.sin(t * Math.PI * 2.5) * t * 11 : 0;
      const topY = sp.y + bounceOffset;

      // Subtle floating up chevron hint
      const bob = Math.sin(time * 5 + sp.x * 0.05) * 3;
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(sp.x + 11, sp.y - 8 + bob);
      ctx.lineTo(sp.x + sp.w / 2, sp.y - 13 + bob);
      ctx.lineTo(sp.x + sp.w - 11, sp.y - 8 + bob);
      ctx.stroke();
      ctx.restore();

      // Base plate
      ctx.fillStyle = "#1e293b";
      drawRoundedRect(ctx, sp.x + 2, sp.y + 11, sp.w - 4, 5, 2);
      ctx.fill();

      // Metallic coil spring
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3.2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(sp.x + 7, sp.y + 11);
      ctx.lineTo(sp.x + sp.w - 7, (sp.y + 11 + topY + 6) * 0.5 + 1);
      ctx.lineTo(sp.x + 7, topY + 6);
      ctx.stroke();

      // Bouncy cap
      const capGrad = ctx.createLinearGradient(0, topY, 0, topY + 8);
      capGrad.addColorStop(0, "#f87171");
      capGrad.addColorStop(0.55, "#ef4444");
      capGrad.addColorStop(1, "#991b1b");
      ctx.fillStyle = capGrad;
      drawRoundedRect(ctx, sp.x - 1, topY, sp.w + 2, 8, 4);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      drawRoundedRect(ctx, sp.x + 4, topY + 1.5, sp.w - 8, 2.5, 1.5);
      ctx.fill();
    }

    _drawBrick(ctx, br, playerIsBig, time) {
      const bump = br.bumpTimer > 0 ? -Math.sin((br.bumpTimer / 0.14) * Math.PI) * 5 : 0;
      const y = br.y + bump;

      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      drawRoundedRect(ctx, br.x + 3, y + 4, T - 2, T - 2, 5);
      ctx.fill();

      const brGrad = ctx.createLinearGradient(0, y, 0, y + T);
      brGrad.addColorStop(0, "#ea580c");
      brGrad.addColorStop(0.55, "#c2410c");
      brGrad.addColorStop(1, "#7c2d12");
      ctx.fillStyle = brGrad;
      drawRoundedRect(ctx, br.x + 1, y + 1, T - 2, T - 2, 4);
      ctx.fill();

      ctx.strokeStyle = "#5c1f0a";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Specular rim
      ctx.fillStyle = "rgba(254, 215, 170, 0.4)";
      ctx.fillRect(br.x + 4, y + 3, T - 8, 3);

      // Brick mortar lines
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(br.x + 2, y + T / 2);
      ctx.lineTo(br.x + T - 2, y + T / 2);
      ctx.moveTo(br.x + T / 2, y + 2);
      ctx.lineTo(br.x + T / 2, y + T / 2);
      ctx.moveTo(br.x + T / 4, y + T / 2);
      ctx.lineTo(br.x + T / 4, y + T - 2);
      ctx.moveTo(br.x + (T * 3) / 4, y + T / 2);
      ctx.lineTo(br.x + (T * 3) / 4, y + T - 2);
      ctx.stroke();

      // Cracks — shimmer golden when Big Mode is active!
      if (playerIsBig) {
        const glow = 0.65 + 0.35 * Math.sin(time * 7 + br.x * 0.1);
        ctx.strokeStyle = `rgba(254, 240, 138, ${glow.toFixed(2)})`;
        ctx.lineWidth = 2.6;
      } else {
        ctx.strokeStyle = "#431407";
        ctx.lineWidth = 2;
      }
      ctx.beginPath();
      ctx.moveTo(br.x + 9, y + 7);
      ctx.lineTo(br.x + 17, y + 18);
      ctx.lineTo(br.x + 14, y + 25);
      ctx.moveTo(br.x + 17, y + 18);
      ctx.lineTo(br.x + 29, y + 29);
      ctx.stroke();
    }

    _drawMystery(ctx, m, time) {
      const bumpOffset = m.bumpTimer > 0 ? -Math.sin((m.bumpTimer / 0.18) * Math.PI) * 9 : 0;
      const y = m.y + bumpOffset;

      if (m.used) {
        ctx.fillStyle = "#57534e";
        drawRoundedRect(ctx, m.x + 1, y + 1, T - 2, T - 2, 5);
        ctx.fill();
        ctx.strokeStyle = "#292524";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Corner rivets
        ctx.fillStyle = "#44403c";
        for (const [rx, ry] of [[7, 7], [T - 7, 7], [7, T - 7], [T - 7, T - 7]]) {
          ctx.beginPath();
          ctx.arc(m.x + rx, y + ry, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      const cx = m.x + T / 2;
      const cy = y + T / 2;
      const pulse = Math.sin(time * 5 + m.x * 0.05) * 0.045 + 1;

      // Soft warm golden glow behind active mystery block
      ctx.save();
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 32);
      halo.addColorStop(0, "rgba(253, 224, 71, 0.35)");
      halo.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);

      const mg = ctx.createLinearGradient(0, -T / 2, 0, T / 2);
      mg.addColorStop(0, "#fde047");
      mg.addColorStop(0.45, "#f59e0b");
      mg.addColorStop(1, "#d97706");
      ctx.fillStyle = mg;
      drawRoundedRect(ctx, -T / 2 + 1, -T / 2 + 1, T - 2, T - 2, 7);
      ctx.fill();

      // Glossy diagonal sheen sweep
      const sweep = ((time * 0.9 + m.x * 0.01) % 2.4) - 0.7;
      if (sweep > -0.5 && sweep < 1.2) {
        ctx.save();
        drawRoundedRect(ctx, -T / 2 + 2, -T / 2 + 2, T - 4, T - 4, 6);
        ctx.clip();
        ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
        ctx.beginPath();
        const sx = -T / 2 + sweep * T;
        ctx.moveTo(sx - 8, -T / 2);
        ctx.lineTo(sx + 6, -T / 2);
        ctx.lineTo(sx - 6, T / 2);
        ctx.lineTo(sx - 20, T / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, -T / 2 + 1, -T / 2 + 1, T - 2, T - 2, 7);
      ctx.stroke();

      // Corner rivets
      ctx.fillStyle = "#fef3c7";
      for (const [rx, ry] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shadowed bold ?
      ctx.font = "900 23px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#78350f";
      ctx.fillText("?", 1.5, 2.5);
      ctx.fillStyle = "#fffbeb";
      ctx.fillText("?", 0, 1);
      ctx.restore();

      // Tiny orbiting sparkle dot
      const sa = time * 2.5 + m.x;
      if (Math.sin(sa * 1.7) > 0.3) {
        const spX = cx + Math.cos(sa) * 20;
        const spY = cy - 16 + Math.sin(sa * 2) * 5;
        ctx.fillStyle = "#fffbeb";
        drawStarShape(ctx, spX, spY, 4.5, 1.3, 4);
        ctx.fill();
      }
    }

    _drawCoin(ctx, c, time) {
      const bob = Math.sin(time * 4 + c.x * 0.1) * 3.5;
      const phase = time * 4.5 + c.x * 0.05;
      const spinW = Math.max(0.22, Math.abs(Math.cos(phase)));
      const y = c.y + bob;

      ctx.save();
      // Soft golden halo
      const halo = ctx.createRadialGradient(c.x, y, 2, c.x, y, 18);
      halo.addColorStop(0, "rgba(250, 204, 21, 0.32)");
      halo.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(c.x, y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(c.x, y);

      // Edge thickness
      ctx.save();
      ctx.scale(spinW, 1);
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.arc(2, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();

      // Coin face gradient
      const cg = ctx.createLinearGradient(-10, -10, 10, 10);
      cg.addColorStop(0, "#fef08a");
      cg.addColorStop(0.5, "#facc15");
      cg.addColorStop(1, "#eab308");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Embossed inner ring + center bar
      ctx.strokeStyle = "#fef9c3";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      drawRoundedRect(ctx, -2.2, -5.5, 4.4, 11, 2);
      ctx.fill();
      ctx.restore();

      // Periodic sparkle glint
      if (Math.sin(phase * 1.5) > 0.78) {
        ctx.fillStyle = "#ffffff";
        drawStarShape(ctx, 7, -8, 5, 1.3, 4);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawKey(ctx, k, time) {
      const bob = Math.sin(time * 3.6) * 4.5;
      const tilt = Math.sin(time * 2.4) * 0.14;

      ctx.save();
      ctx.translate(k.x, k.y + bob);

      // Pulsing radiant halo
      const pulse = 1 + Math.sin(time * 4.5) * 0.18;
      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 26 * pulse);
      halo.addColorStop(0, "rgba(254, 240, 138, 0.58)");
      halo.addColorStop(0.6, "rgba(250, 204, 21, 0.2)");
      halo.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting sparkles
      for (let i = 0; i < 2; i++) {
        const a = time * 3.2 + i * Math.PI;
        ctx.fillStyle = "#fffbeb";
        drawStarShape(ctx, Math.cos(a) * 18, Math.sin(a) * 11, 4.2, 1.2, 4);
        ctx.fill();
      }

      ctx.rotate(tilt);
      // Key bow (ring)
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-7, 0, 7.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-7, 0, 7.5, 0, Math.PI * 2);
      ctx.stroke();

      // Key shaft & teeth with dark outline
      ctx.fillStyle = "#a16207";
      drawRoundedRect(ctx, -1, -3.5, 18, 7, 2);
      ctx.fill();
      ctx.fillRect(9, 2.5, 4.2, 6.2);
      ctx.fillRect(14, 2.5, 3.6, 4.8);

      ctx.fillStyle = "#fef08a";
      drawRoundedRect(ctx, 0, -2.5, 16, 5, 1.5);
      ctx.fill();
      ctx.fillRect(9.5, 2, 3, 5.5);
      ctx.fillRect(14.5, 2, 2.4, 4);
      ctx.restore();
    }

    _drawMushroom(ctx, mush, time) {
      const cx = mush.x + mush.w / 2;
      const cy = mush.y + mush.h / 2;
      const wobble = Math.sin(time * 9) * 0.05;

      ctx.save();
      ctx.translate(cx, cy);

      // Soft warm power-up halo
      const halo = ctx.createRadialGradient(0, -2, 3, 0, -2, 22);
      halo.addColorStop(0, "rgba(254, 202, 202, 0.35)");
      halo.addColorStop(1, "rgba(254, 202, 202, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -2, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(1 + wobble, 1 - wobble);

      // Stem
      const stGrad = ctx.createLinearGradient(0, 0, 0, 14);
      stGrad.addColorStop(0, "#fef9c3");
      stGrad.addColorStop(1, "#fde68a");
      ctx.fillStyle = stGrad;
      drawRoundedRect(ctx, -8.5, 0, 17, 14, 5.5);
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Cute eyes + rosy cheeks
      ctx.fillStyle = "#1e293b";
      drawRoundedRect(ctx, -4.5, 3.5, 2.6, 4.6, 1.2);
      ctx.fill();
      drawRoundedRect(ctx, 2, 3.5, 2.6, 4.6, 1.2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-4, 4, 1.2, 1.4);
      ctx.fillRect(2.5, 4, 1.2, 1.4);
      ctx.fillStyle = "rgba(244, 63, 94, 0.38)";
      ctx.beginPath();
      ctx.arc(-5.5, 8.5, 1.8, 0, Math.PI * 2);
      ctx.arc(5.5, 8.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Glossy Red Cap
      const capGrad = ctx.createRadialGradient(-4, -8, 2, 0, -2, 16);
      capGrad.addColorStop(0, "#fca5a5");
      capGrad.addColorStop(0.35, "#ef4444");
      capGrad.addColorStop(1, "#b91c1c");
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(0, 1, 14.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#7f1d1d";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // White spots
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-6.5, -5, 3.4, 0, Math.PI * 2);
      ctx.arc(6.5, -5, 3.4, 0, Math.PI * 2);
      ctx.arc(0, -9.5, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawFlag(ctx, flag, hasKey, missionMet, time) {
      const poleX = flag.x;
      const baseY = flag.y;
      const unlocked = !flag.requiresKey || hasKey;
      const ready = unlocked && missionMet;

      // Celebratory glow pillar when mission is complete
      if (ready) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
        const beam = ctx.createLinearGradient(poleX, baseY - 125, poleX, baseY);
        beam.addColorStop(0, "rgba(74, 222, 128, 0)");
        beam.addColorStop(0.55, `rgba(74, 222, 128, ${(0.18 + pulse * 0.12).toFixed(2)})`);
        beam.addColorStop(1, "rgba(250, 204, 21, 0.25)");
        ctx.fillStyle = beam;
        ctx.fillRect(poleX - 24, baseY - 125, 48, 125);
      }

      // Stepped Podium Base
      ctx.fillStyle = "#1e293b";
      drawRoundedRect(ctx, poleX - 16, baseY - 8, 32, 8, 3);
      ctx.fill();
      ctx.fillStyle = "#475569";
      drawRoundedRect(ctx, poleX - 11, baseY - 15, 22, 8, 3);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(poleX - 8, baseY - 14, 16, 2);

      // Gleaming Pole
      const pGrad = ctx.createLinearGradient(poleX - 3, 0, poleX + 3, 0);
      pGrad.addColorStop(0, "#cbd5e1");
      pGrad.addColorStop(0.45, "#f8fafc");
      pGrad.addColorStop(1, "#64748b");
      ctx.fillStyle = pGrad;
      ctx.fillRect(poleX - 3.5, baseY - 104, 7, 92);

      // Subtle golden stripe wraps
      ctx.fillStyle = ready ? "#4ade80" : "#facc15";
      for (let sy = baseY - 88; sy < baseY - 18; sy += 20) {
        ctx.fillRect(poleX - 3.5, sy, 7, 3);
      }

      // Finial Orb + Halo
      const orbY = baseY - 108;
      if (ready || unlocked) {
        const g = ctx.createRadialGradient(poleX, orbY, 2, poleX, orbY, 20);
        g.addColorStop(0, ready ? "rgba(74, 222, 128, 0.7)" : "rgba(250, 204, 21, 0.5)");
        g.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(poleX, orbY, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = ready ? "#fde047" : unlocked ? "#facc15" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(poleX, orbY, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath();
      ctx.arc(poleX - 2, orbY - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Waving Flag Banner (shifts slightly higher when raised on win)
      const flagTop = baseY - 100 + (flag.offsetY || 0);
      const wave1 = Math.sin(time * 5.2) * 3.5;
      const wave2 = Math.sin(time * 5.2 - 1.4) * 5;
      const flagColor = ready ? "#22c55e" : unlocked ? "#38bdf8" : "#94a3b8";
      const flagDark = ready ? "#15803d" : unlocked ? "#0284c7" : "#64748b";

      ctx.fillStyle = flagColor;
      ctx.beginPath();
      ctx.moveTo(poleX + 3, flagTop);
      ctx.quadraticCurveTo(poleX + 20, flagTop + 4 + wave1, poleX + 44, flagTop + 12 + wave2);
      ctx.quadraticCurveTo(poleX + 24, flagTop + 21 + wave1, poleX + 3, flagTop + 28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = flagDark;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Star emblem on banner
      ctx.fillStyle = ready ? "#fef08a" : "rgba(255, 255, 255, 0.85)";
      drawStarShape(ctx, poleX + 18, flagTop + 14 + wave1 * 0.5, 6.5, 3, 5);
      ctx.fill();

      // Animated Padlock if key required and missing
      if (flag.requiresKey && !hasKey) {
        const wob = Math.sin(time * 4) * 0.08;
        ctx.save();
        ctx.translate(poleX, baseY - 48);
        ctx.rotate(wob);
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -8, 6.5, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        drawRoundedRect(ctx, -11, -8, 22, 18, 4);
        ctx.fill();
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // Keyhole
        ctx.fillStyle = "#451a03";
        ctx.beginPath();
        ctx.arc(0, -1, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-1.2, 0, 2.4, 5);
        ctx.restore();
      }
    }

    _drawBeams(ctx, beams) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const bm of beams) {
        const t = bm.progress;
        const x = bm.sx + (bm.tx - bm.sx) * t;
        const y = bm.sy + (bm.ty - bm.sy) * t - Math.sin(t * Math.PI) * 58;

        // Trailing glow line
        ctx.strokeStyle = "rgba(74, 222, 128, 0.65)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        const pt = Math.max(0, t - 0.16);
        const px = bm.sx + (bm.tx - bm.sx) * pt;
        const py = bm.sy + (bm.ty - bm.sy) * pt - Math.sin(pt * Math.PI) * 58;
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();

        // Bright head orb
        const g = ctx.createRadialGradient(x, y, 2, x, y, 16);
        g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        g.addColorStop(0.4, "rgba(74, 222, 128, 0.8)");
        g.addColorStop(1, "rgba(74, 222, 128, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawHazard(ctx, hz, time) {
      const cx = hz.x + hz.w / 2;
      const cy = hz.y + hz.h / 2;

      // Ground contact shadow
      ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
      ctx.beginPath();
      ctx.ellipse(cx, hz.y + hz.h + 1, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      const sq = 1 + Math.sin(time * 10 + hz.x * 0.05) * 0.04;
      ctx.scale(sq, 2 - sq);

      ctx.save();
      ctx.rotate(hz.x * 0.09);

      // Spiky chestnut burr body
      const bGrad = ctx.createRadialGradient(-4, -4, 3, 0, 0, 18);
      bGrad.addColorStop(0, "#b45309");
      bGrad.addColorStop(1, "#451a03");
      ctx.fillStyle = bGrad;
      const spikes = 10;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 17.5 : 12;
        const a = (i * Math.PI) / spikes;
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#290e02";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Cute grumpy face (keeps upright so eyes stay readable!)
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();

      const lookX = hz.dir * 1.2;
      const blinking = (time + hz.minX * 0.01) % 3.8 > 3.65;
      if (blinking) {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-6, -1.5);
        ctx.lineTo(-2, -1.5);
        ctx.moveTo(2, -1.5);
        ctx.lineTo(6, -1.5);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-3.8, -1.5, 2.7, 0, Math.PI * 2);
        ctx.arc(3.8, -1.5, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(-3.8 + lookX, -1.5, 1.4, 0, Math.PI * 2);
        ctx.arc(3.8 + lookX, -1.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Cute furrowed brows
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-6.5, -5.5);
        ctx.lineTo(-1.5, -3.5);
        ctx.moveTo(6.5, -5.5);
        ctx.lineTo(1.5, -3.5);
        ctx.stroke();
      }

      ctx.restore();
    }

    _drawPlayerTrail(ctx, p) {
      if (!p.trail || p.trail.length === 0) return;
      for (const tr of p.trail) {
        const alpha = (tr.life / tr.maxLife) * (p.isBig ? 0.36 : 0.25);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.ellipse(tr.x, tr.y - 14 * tr.scale, 10 * tr.scale, 14 * tr.scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawPlayerShadow(ctx, p) {
      if (p.shadowY === undefined || p.shadowDist > 160) return;
      const factor = Math.max(0, 1 - p.shadowDist / 160);
      const cx = p.x + p.w / 2;
      ctx.save();
      ctx.globalAlpha = factor * 0.32;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(cx, p.shadowY + 1, (11 + 4 * p.visualScale - 4) * factor + 4, 3.8 * factor + 1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawPlayer(ctx, p, time, celebrating) {
      if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
        return; // Brief invulnerability blink
      }

      const cx = p.x + p.w / 2;
      const bottomY = p.y + p.h;
      const scale = p.visualScale;
      const breathe = p.onGround && Math.abs(p.vx) < 12 ? Math.sin(time * 3.8) * 0.025 : 0;
      const sx = (p.squashX || 1) - breathe * 0.6;
      const sy = (p.squashY || 1) + breathe;
      const tilt = p.tilt || 0;
      const spin = p.spinAngle || 0;

      ctx.save();
      ctx.translate(cx, bottomY);

      // Golden Big-Mode radiant aura
      if (p.isBig) {
        const pulse = 1 + Math.sin(time * 6) * 0.08;
        const g = ctx.createRadialGradient(0, -18 * scale, 6, 0, -18 * scale, 30 * scale * pulse);
        g.addColorStop(0, "rgba(254, 240, 138, 0.36)");
        g.addColorStop(0.65, "rgba(250, 204, 21, 0.14)");
        g.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -18 * scale, 30 * scale * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      if (spin) {
        ctx.translate(0, -18 * scale);
        ctx.rotate(spin);
        ctx.translate(0, 18 * scale);
      } else {
        ctx.rotate(tilt);
      }

      ctx.scale(p.facing * scale * sx, scale * sy);

      const walkCycle = p.onGround && Math.abs(p.vx) > 15 ? Math.sin(time * 18) : 0;
      const legSwing = !p.onGround ? 4.5 : walkCycle * 5.2;

      // Dynamic Fluttering Scarf (multi-segment feel)
      const speedFactor = Math.min(1.8, Math.abs(p.vx) / 140);
      const scarfWave = Math.sin(time * (12 + speedFactor * 6)) * (2.5 + speedFactor * 1.6);
      const scarfTailLift = p.vy < -60 ? 5 : (p.vy > 100 ? -6 : 0);
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.moveTo(-5, -20);
      ctx.quadraticCurveTo(-13 - speedFactor * 3, -21 + scarfWave * 0.5, -22 - speedFactor * 4, -17 + scarfWave + scarfTailLift);
      ctx.lineTo(-19 - speedFactor * 3, -12 + scarfWave + scarfTailLift);
      ctx.quadraticCurveTo(-11, -15, -4, -16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(-6, -20);
      ctx.quadraticCurveTo(-13 - speedFactor * 3, -20 + scarfWave * 0.4, -20 - speedFactor * 4, -17 + scarfWave + scarfTailLift);
      ctx.lineTo(-19 - speedFactor * 3, -14.5 + scarfWave + scarfTailLift);
      ctx.quadraticCurveTo(-12, -17, -6, -18);
      ctx.closePath();
      ctx.fill();

      // Cute Critter Tail
      const tailBob = Math.sin(time * 10) * 1.2;
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(-11, -11 + tailBob, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.arc(-12, -12 + tailBob, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Boots (with rounded soles & highlights)
      ctx.fillStyle = "#5c270b";
      drawRoundedRect(ctx, -9 + legSwing, -8, 8, 8, 3.2);
      ctx.fill();
      drawRoundedRect(ctx, 2 - legSwing, -8, 8, 8, 3.2);
      ctx.fill();
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-7 + legSwing, -6.5, 4, 2.5);
      ctx.fillRect(4 - legSwing, -6.5, 4, 2.5);

      // Overalls Body (with crisp outline & shading)
      const bodyGrad = ctx.createLinearGradient(-10, -21, 10, -7);
      bodyGrad.addColorStop(0, "#3b82f6");
      bodyGrad.addColorStop(1, "#1d4ed8");
      ctx.fillStyle = bodyGrad;
      drawRoundedRect(ctx, -10.5, -21.5, 21, 14.5, 5.5);
      ctx.fill();
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Red shirt collar peek
      ctx.fillStyle = "#ef4444";
      drawRoundedRect(ctx, -8, -22, 16, 4.5, 2);
      ctx.fill();

      // Overall golden buttons
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-5, -16, 2, 0, Math.PI * 2);
      ctx.arc(5, -16, 2, 0, Math.PI * 2);
      ctx.fill();

      // Scarf knot
      ctx.fillStyle = "#facc15";
      drawRoundedRect(ctx, -7, -21.5, 14, 3.6, 1.8);
      ctx.fill();

      // Head (Critter face)
      const headGrad = ctx.createRadialGradient(2, -29, 2, 0, -27, 11);
      headGrad.addColorStop(0, "#fef3c7");
      headGrad.addColorStop(1, "#fcd34d");
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(0, -27.5, 10.6, 0, Math.PI * 2);
      ctx.fill();

      // Cute Critter Ears (with inner pink)
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(-8, -35.5, 4.4, 0, Math.PI * 2);
      ctx.arc(7, -35.5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fda4af";
      ctx.beginPath();
      ctx.arc(-8, -35.5, 2.2, 0, Math.PI * 2);
      ctx.arc(7, -35.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Adventurer Cap
      const capGrad = ctx.createLinearGradient(0, -40, 0, -29);
      capGrad.addColorStop(0, "#f87171");
      capGrad.addColorStop(0.5, "#ef4444");
      capGrad.addColorStop(1, "#b91c1c");
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(0, -30.5, 10.8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // Gold star crest badge on cap
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(2.5, -35.5, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      drawStarShape(ctx, 2.5, -35.5, 2.6, 1.1, 5);
      ctx.fill();

      // Cap visor
      ctx.fillStyle = "#dc2626";
      drawRoundedRect(ctx, 1.5, -32.2, 11.2, 4.2, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.fillRect(3, -31.5, 7, 1.2);

      // Expressive Eye (blinks periodically or cheers on win!)
      const isBlinking = !celebrating && (time % 4.1) > 3.96;
      if (celebrating) {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(4.5, -26, 2.6, Math.PI, 0);
        ctx.stroke();
      } else if (isBlinking) {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(2.4, -26);
        ctx.lineTo(6.6, -26);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(4.6, -26.5, 2.2, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(5.3, -27.8, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(3.6, -25.1, 0.9, 0.9);
      }

      // Cute smile
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 1.3;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (celebrating || !p.onGround) {
        ctx.arc(4.5, -22.2, 2.3, 0.1, Math.PI - 0.1);
      } else {
        ctx.arc(4.8, -23.2, 1.8, 0.15, Math.PI - 0.25);
      }
      ctx.stroke();

      // Rosy cheek
      ctx.fillStyle = "rgba(244, 63, 94, 0.48)";
      ctx.beginPath();
      ctx.ellipse(7.2, -23, 2.4, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gloved Arm (raised when jumping or cheering!)
      ctx.fillStyle = "#ef4444";
      if (celebrating || !p.onGround) {
        drawRoundedRect(ctx, -13.5, -28.5, 5.2, 10.5, 2.6);
        ctx.fill();
        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.arc(-11, -29.5, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawRoundedRect(ctx, -13.5, -19.5 + walkCycle * 2.2, 5.2, 9.2, 2.6);
        ctx.fill();
        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.arc(-11, -10.5 + walkCycle * 2.2, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawParticles(ctx, particles) {
      for (const pt of particles) {
        const lifeT = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        ctx.save();
        if (pt.additive) ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = lifeT * (pt.baseAlpha !== undefined ? pt.baseAlpha : 1);

        if (pt.kind === "ring") {
          const r = pt.radius + (pt.endRadius - pt.radius) * (1 - lifeT);
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = Math.max(1, (pt.lineWidth || 3) * lifeT);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(1, r), 0, Math.PI * 2);
          ctx.stroke();
        } else if (pt.kind === "circle") {
          const sz = pt.grow ? pt.size * (1 + (1 - lifeT) * 0.9) : pt.size * (0.4 + lifeT * 0.6);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.5, sz * 0.5), 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.kind === "star") {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot || 0);
          ctx.fillStyle = pt.color;
          const sz = pt.size * (0.55 + lifeT * 0.65);
          drawStarShape(ctx, 0, 0, sz, sz * 0.32, 4);
          ctx.fill();
        } else if (pt.kind === "confetti") {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot || 0);
          ctx.scale(Math.max(0.2, Math.abs(Math.cos((pt.rot || 0) * 1.4))), 1);
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size * 0.6, -pt.size * 0.35, pt.size * 1.2, pt.size * 0.7);
        } else {
          // rotating debris square / chip
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot || 0);
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
        }

        ctx.restore();
      }
    }

    _drawPopups(ctx, popups) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const pop of popups) {
        const elapsed = pop.maxLife - pop.life;
        const lifeT = Math.max(0, pop.life / pop.maxLife);
        // Elastic pop-in scale during first 0.16s
        const popScale = elapsed < 0.16 ? 0.4 + Math.sin((elapsed / 0.16) * (Math.PI * 0.65)) * 0.85 : 1;

        ctx.save();
        ctx.translate(pop.x, pop.y);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = Math.min(1, lifeT * 1.6);
        ctx.font = `900 ${pop.size || 15}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.lineWidth = 4;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeText(pop.text, 0, 0);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, 0, 0);
        ctx.restore();
      }
    }
  }

  global.SCQRenderer = new Renderer();
})(window);
