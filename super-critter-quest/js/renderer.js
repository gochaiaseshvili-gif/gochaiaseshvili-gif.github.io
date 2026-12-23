// Canvas 2D Renderer for Super Critter Quest
(function (global) {
  const T = 40;

  const THEMES = {
    meadow: {
      skyTop: "#0ea5e9",
      skyBottom: "#bae6fd",
      hillBack: "#86efac",
      hillFront: "#4ade80",
      celestial: "sun",
      stars: false,
    },
    sunset: {
      skyTop: "#ea580c",
      skyBottom: "#fde68a",
      hillBack: "#fdba74",
      hillFront: "#f97316",
      celestial: "sun",
      stars: false,
    },
    twilight: {
      skyTop: "#312e81",
      skyBottom: "#818cf8",
      hillBack: "#4338ca",
      hillFront: "#3730a3",
      celestial: "moon",
      stars: true,
    },
    canyon: {
      skyTop: "#be123c",
      skyBottom: "#fed7aa",
      hillBack: "#fda4af",
      hillFront: "#fb7185",
      celestial: "sun",
      stars: false,
    },
    starlight: {
      skyTop: "#0f172a",
      skyBottom: "#4c1d95",
      hillBack: "#312e81",
      hillFront: "#1e1b4b",
      celestial: "moon",
      stars: true,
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

  class Renderer {
    render(ctx, viewW, viewH, state) {
      const theme = THEMES[state.level.theme] || THEMES.meadow;

      // 1. Sky Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, viewH);
      grad.addColorStop(0, theme.skyTop);
      grad.addColorStop(1, theme.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);

      // 2. Parallax Clouds & Hills
      this._drawBackground(ctx, viewW, viewH, state.camX, state.time, theme);

      ctx.save();
      ctx.translate(-Math.round(state.camX), -Math.round(state.camY));

      // 3. Bridges (closed ghost or open solid)
      for (const b of state.bridges) {
        this._drawBridge(ctx, b);
      }

      // 4. Platforms
      for (const p of state.platforms) {
        this._drawPlatform(ctx, p);
      }

      // 5. Switches
      for (const s of state.switches) {
        this._drawSwitch(ctx, s);
      }

      // 5.5. Springs
      for (const sp of state.springs) {
        this._drawSpring(ctx, sp);
      }

      // 6. Cracked Bricks
      for (const br of state.bricks) {
        if (!br.broken) {
          this._drawBrick(ctx, br, state.player.isBig);
        }
      }

      // 7. Mystery Blocks
      for (const m of state.mysteries) {
        this._drawMystery(ctx, m, state.time);
      }

      // 8. Coins
      for (const c of state.coins) {
        if (!c.collected) {
          this._drawCoin(ctx, c, state.time);
        }
      }

      // 9. Keys
      for (const k of state.keys) {
        if (!k.collected) {
          this._drawKey(ctx, k, state.time);
        }
      }

      // 10. Mushrooms
      for (const mush of state.mushrooms) {
        if (mush.active) {
          this._drawMushroom(ctx, mush);
        }
      }

      // 11. Goal Flag
      this._drawFlag(ctx, state.flag, state.player.hasKey, state.missionMet, state.time);

      // 12. Hazards (Prickly Burrs)
      for (const hz of state.hazards) {
        this._drawHazard(ctx, hz, state.time);
      }

      // 13. Hero Critter
      this._drawPlayer(ctx, state.player, state.time);

      // 14. Particles & Floating Texts
      this._drawParticles(ctx, state.particles);
      this._drawPopups(ctx, state.popups);

      ctx.restore();
    }

    _drawBackground(ctx, viewW, viewH, camX, time, theme) {
      // Twinkling stars for night/twilight themes
      if (theme.stars) {
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 73) % (viewW + 40));
          const sy = 24 + ((i * 47) % 210);
          const alpha = 0.35 + 0.55 * Math.abs(Math.sin(time * 2.2 + i));
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3 === 0 ? 2 : 1.3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sun or Moon
      const celX = viewW - 65;
      const celY = 62;
      if (theme.celestial === "moon") {
        ctx.fillStyle = "rgba(254, 240, 138, 0.2)";
        ctx.beginPath();
        ctx.arc(celX, celY, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(celX, celY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.skyTop;
        ctx.beginPath();
        ctx.arc(celX + 8, celY - 5, 16, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(253, 224, 71, 0.28)";
        ctx.beginPath();
        ctx.arc(celX, celY, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(celX, celY, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clouds
      ctx.fillStyle = theme.stars ? "rgba(226, 232, 240, 0.28)" : "rgba(255, 255, 255, 0.85)";
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 190 - camX * 0.18 + time * 8) % (viewW + 180)) - 90;
        const cy = 50 + (i % 3) * 48;
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.arc(cx + 18, cy - 8, 24, 0, Math.PI * 2);
        ctx.arc(cx + 38, cy, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Back Hills
      ctx.fillStyle = theme.hillBack;
      ctx.globalAlpha = 0.5;
      for (let i = -1; i < 5; i++) {
        const hx = ((i * 220 - camX * 0.22) % (viewW + 260)) - 110;
        ctx.beginPath();
        ctx.arc(hx + 110, viewH + 20, 150, Math.PI, 0);
        ctx.fill();
      }
      // Front Hills
      ctx.fillStyle = theme.hillFront;
      ctx.globalAlpha = 0.4;
      for (let i = -1; i < 6; i++) {
        const hx = ((i * 170 - camX * 0.38) % (viewW + 220)) - 80;
        ctx.beginPath();
        ctx.arc(hx + 85, viewH + 25, 105, Math.PI, 0);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    _drawPlatform(ctx, p) {
      if (p.kind === "ground") {
        // Soil
        ctx.fillStyle = "#92400e";
        ctx.fillRect(p.x, p.y + 8, p.w, p.h - 8);
        // Soil pebbles
        ctx.fillStyle = "#78350f";
        for (let px = p.x + 10; px < p.x + p.w - 10; px += 28) {
          ctx.fillRect(px, p.y + 20, 8, 5);
          ctx.fillRect(px + 12, p.y + 34, 6, 4);
        }
        // Grass top
        ctx.fillStyle = "#22c55e";
        drawRoundedRect(ctx, p.x, p.y, p.w, 12, 4);
        ctx.fill();
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
        // Decorative grass tufts & tiny flowers
        for (let gx = p.x + 18; gx < p.x + p.w - 18; gx += 52) {
          ctx.fillStyle = "#16a34a";
          ctx.beginPath();
          ctx.moveTo(gx, p.y);
          ctx.lineTo(gx + 3, p.y - 6);
          ctx.lineTo(gx + 6, p.y);
          ctx.fill();
          if (Math.floor(gx) % 104 === 18) {
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(gx + 16, p.y - 4, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (p.kind === "wood") {
        ctx.fillStyle = "#b45309";
        drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 6);
        ctx.fill();
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Highlight
        ctx.fillStyle = "#d97706";
        ctx.fillRect(p.x + 4, p.y + 3, p.w - 8, 5);
      } else {
        // Stone
        ctx.fillStyle = "#64748b";
        drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 5);
        ctx.fill();
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(p.x + 3, p.y + 3, p.w - 6, 4);
      }
    }

    _drawBridge(ctx, b) {
      if (!b.open) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, 16);
        ctx.restore();
        return;
      }
      // Solid glowing bridge
      ctx.fillStyle = "#f59e0b";
      drawRoundedRect(ctx, b.x, b.y, b.w, 18, 4);
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      for (let x = b.x + 8; x < b.x + b.w - 10; x += 24) {
        ctx.fillRect(x, b.y + 4, 14, 4);
      }
    }

    _drawSwitch(ctx, s) {
      const baseH = 8;
      const btnH = s.pressed ? 4 : 10;
      // Base
      ctx.fillStyle = "#334155";
      drawRoundedRect(ctx, s.x - 16, s.y - baseH, 32, baseH, 3);
      ctx.fill();
      // Button pad
      ctx.fillStyle = s.pressed ? "#22c55e" : "#ef4444";
      drawRoundedRect(ctx, s.x - 12, s.y - baseH - btnH, 24, btnH, 4);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(s.x - 9, s.y - baseH - btnH + 2, 18, 2);
    }

    _drawSpring(ctx, sp) {
      const squish = sp.bounceTimer > 0 ? Math.sin((sp.bounceTimer / 0.25) * Math.PI) * 6 : 0;
      const topY = sp.y + squish;
      // Base plate
      ctx.fillStyle = "#334155";
      drawRoundedRect(ctx, sp.x + 2, sp.y + 11, sp.w - 4, 5, 2);
      ctx.fill();
      // Coils
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sp.x + 8, sp.y + 11);
      ctx.lineTo(sp.x + 24, topY + 7);
      ctx.lineTo(sp.x + 8, topY + 4);
      ctx.stroke();
      // Red/Gold bouncy cap
      ctx.fillStyle = "#ef4444";
      drawRoundedRect(ctx, sp.x, topY, sp.w, 7, 3);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(sp.x + 4, topY + 1, sp.w - 8, 2);
    }

    _drawBrick(ctx, br, playerIsBig) {
      ctx.fillStyle = "#c2410c";
      drawRoundedRect(ctx, br.x + 1, br.y + 1, T - 2, T - 2, 4);
      ctx.fill();
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Brick mortar lines
      ctx.beginPath();
      ctx.moveTo(br.x + 2, br.y + T / 2);
      ctx.lineTo(br.x + T - 2, br.y + T / 2);
      ctx.moveTo(br.x + T / 2, br.y + 2);
      ctx.lineTo(br.x + T / 2, br.y + T / 2);
      ctx.stroke();

      // Cracks to signal breakability
      ctx.strokeStyle = playerIsBig ? "#fde047" : "#431407";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(br.x + 10, br.y + 8);
      ctx.lineTo(br.x + 18, br.y + 20);
      ctx.lineTo(br.x + 28, br.y + 30);
      ctx.stroke();
    }

    _drawMystery(ctx, m, time) {
      const bumpOffset = m.bumpTimer > 0 ? -Math.sin((m.bumpTimer / 0.16) * Math.PI) * 8 : 0;
      const y = m.y + bumpOffset;

      if (m.used) {
        ctx.fillStyle = "#78716c";
        drawRoundedRect(ctx, m.x + 1, y + 1, T - 2, T - 2, 5);
        ctx.fill();
        ctx.strokeStyle = "#44403c";
        ctx.lineWidth = 2;
        ctx.stroke();
        return;
      }

      const pulse = Math.sin(time * 5) * 0.08 + 1;
      ctx.save();
      ctx.translate(m.x + T / 2, y + T / 2);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#f59e0b";
      drawRoundedRect(ctx, -T / 2 + 1, -T / 2 + 1, T - 2, T - 2, 6);
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Question mark
      ctx.fillStyle = "#fffbeb";
      ctx.font = "900 22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", 0, 1);
      ctx.restore();
    }

    _drawCoin(ctx, c, time) {
      const bob = Math.sin(time * 4 + c.x * 0.1) * 3;
      const spinW = Math.max(0.25, Math.abs(Math.cos(time * 4.5 + c.x * 0.05)));
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.scale(spinW, 1);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(-2, -6, 4, 12);
      ctx.restore();
    }

    _drawKey(ctx, k, time) {
      const bob = Math.sin(time * 3.5) * 4;
      ctx.save();
      ctx.translate(k.x, k.y + bob);
      // Glow
      ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      // Key bow (ring)
      ctx.strokeStyle = "#eab308";
      ctx.fillStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-6, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Key shaft & teeth
      ctx.fillStyle = "#fde047";
      ctx.fillRect(0, -2.5, 15, 5);
      ctx.fillRect(9, 2.5, 3, 5);
      ctx.fillRect(13, 2.5, 3, 4);
      ctx.restore();
    }

    _drawMushroom(ctx, mush) {
      const cx = mush.x + mush.w / 2;
      const cy = mush.y + mush.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      // Stem
      ctx.fillStyle = "#fef3c7";
      drawRoundedRect(ctx, -8, 0, 16, 14, 5);
      ctx.fill();
      // Cute eyes
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-4, 4, 2.5, 4);
      ctx.fillRect(2, 4, 2.5, 4);
      // Red cap
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 1, 14, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // White spots
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-6, -5, 3.2, 0, Math.PI * 2);
      ctx.arc(6, -5, 3.2, 0, Math.PI * 2);
      ctx.arc(0, -9, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawFlag(ctx, flag, hasKey, missionMet, time) {
      const poleX = flag.x;
      const baseY = flag.y;
      const unlocked = !flag.requiresKey || hasKey;

      // Pole base
      ctx.fillStyle = "#334155";
      drawRoundedRect(ctx, poleX - 10, baseY - 10, 20, 10, 3);
      ctx.fill();

      // Pole
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(poleX - 3, baseY - 100, 6, 92);

      // Finial orb
      ctx.fillStyle = unlocked ? "#facc15" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(poleX, baseY - 102, 7, 0, Math.PI * 2);
      ctx.fill();

      // Flag banner
      const wave = Math.sin(time * 5) * 3;
      ctx.fillStyle = unlocked && missionMet ? "#22c55e" : unlocked ? "#38bdf8" : "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(poleX + 3, baseY - 96);
      ctx.quadraticCurveTo(poleX + 20, baseY - 90 + wave, poleX + 38, baseY - 84);
      ctx.lineTo(poleX + 3, baseY - 72);
      ctx.closePath();
      ctx.fill();

      // Lock indicator if key required & not yet collected
      if (flag.requiresKey && !hasKey) {
        ctx.fillStyle = "#f59e0b";
        drawRoundedRect(ctx, poleX - 11, baseY - 52, 22, 18, 4);
        ctx.fill();
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(poleX, baseY - 52, 6, Math.PI, 0);
        ctx.stroke();
      }
    }

    _drawHazard(ctx, hz, time) {
      const cx = hz.x + hz.w / 2;
      const cy = hz.y + hz.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((hz.x * 0.08));

      // Prickly chestnut/burr body
      ctx.fillStyle = "#7c2d12";
      const spikes = 8;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 17 : 12;
        const a = (i * Math.PI) / spikes;
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();

      // Inner face
      ctx.fillStyle = "#a16207";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      // Cute grumpy eyes
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-4, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(4, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-5, -3, 2, 2);
      ctx.fillRect(3, -3, 2, 2);
      ctx.restore();
    }

    _drawPlayer(ctx, p, time) {
      if (p.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
        return; // Blink during invulnerability
      }

      const cx = p.x + p.w / 2;
      const bottomY = p.y + p.h;
      const scale = p.visualScale;

      ctx.save();
      ctx.translate(cx, bottomY);
      ctx.scale(p.facing * scale, scale);

      // Golden Big-Mode aura
      if (p.isBig) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
        ctx.beginPath();
        ctx.arc(0, -18, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      const walkCycle = p.onGround && Math.abs(p.vx) > 15 ? Math.sin(time * 16) : 0;
      const legSwing = !p.onGround ? 4 : walkCycle * 5;

      // Legs / Boots
      ctx.fillStyle = "#78350f";
      drawRoundedRect(ctx, -9 + legSwing, -8, 7, 8, 3);
      ctx.fill();
      drawRoundedRect(ctx, 2 - legSwing, -8, 7, 8, 3);
      ctx.fill();

      // Cute Critter Tail
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(-11, -11, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Fluttering Scarf
      const scarfWave = Math.sin(time * 14) * 2.5;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-6, -20);
      ctx.quadraticCurveTo(-16, -21 + scarfWave, -20, -16 + scarfWave);
      ctx.lineTo(-15, -13 + scarfWave);
      ctx.closePath();
      ctx.fill();

      // Overalls Body
      ctx.fillStyle = "#2563eb";
      drawRoundedRect(ctx, -10, -21, 20, 14, 5);
      ctx.fill();

      // Overall buttons
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(-5, -16, 1.8, 0, Math.PI * 2);
      ctx.arc(5, -16, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Head (Critter face)
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(0, -27, 10.5, 0, Math.PI * 2);
      ctx.fill();

      // Cute Critter Ears
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(-8, -35, 4.2, 0, Math.PI * 2);
      ctx.arc(7, -35, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Adventurer Cap
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, -30, 10.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Cap visor
      ctx.fillStyle = "#dc2626";
      drawRoundedRect(ctx, 2, -32, 10, 4, 2);
      ctx.fill();

      // Expressive Eye
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(4.5, -26, 2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(5, -27.5, 1.2, 1.2);

      // Rosy cheek
      ctx.fillStyle = "rgba(244, 63, 94, 0.45)";
      ctx.beginPath();
      ctx.arc(6.5, -22.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Raised arm when jumping
      ctx.fillStyle = "#ef4444";
      if (!p.onGround) {
        drawRoundedRect(ctx, -13, -27, 5, 10, 2.5);
      } else {
        drawRoundedRect(ctx, -13, -19 + walkCycle * 2, 5, 9, 2.5);
      }
      ctx.fill();

      ctx.restore();
    }

    _drawParticles(ctx, particles) {
      for (const pt of particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
    }

    _drawPopups(ctx, popups) {
      ctx.font = "900 14px sans-serif";
      ctx.textAlign = "center";
      for (const pop of popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = "#0f172a";
        ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  global.SCQRenderer = new Renderer();
})(window);
