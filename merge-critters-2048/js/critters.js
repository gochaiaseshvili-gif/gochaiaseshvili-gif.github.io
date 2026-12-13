/**
 * Critter tiers, vibrant palettes, and custom Canvas vector character artwork
 * for New Merge Critters 2048.
 */
(function () {
  const TIERS = {
    2: {
      name: 'Chick',
      top: '#ffe45e',
      bottom: '#f9b208',
      border: '#d68900',
      text: '#5c3400',
      badgeBg: 'rgba(255,255,255,0.45)',
    },
    4: {
      name: 'Bunny',
      top: '#ffb6d9',
      bottom: '#ff6ba8',
      border: '#cc3b78',
      text: '#5e0a31',
      badgeBg: 'rgba(255,255,255,0.42)',
    },
    8: {
      name: 'Fox',
      top: '#ff9f59',
      bottom: '#f05a28',
      border: '#b8370c',
      text: '#4d1400',
      badgeBg: 'rgba(255,255,255,0.4)',
    },
    16: {
      name: 'Elephant',
      top: '#8be0ff',
      bottom: '#379eff',
      border: '#176bc2',
      text: '#082c59',
      badgeBg: 'rgba(255,255,255,0.42)',
    },
    32: {
      name: 'Panda',
      top: '#79f2be',
      bottom: '#1fc488',
      border: '#0c8a5c',
      text: '#053b26',
      badgeBg: 'rgba(255,255,255,0.42)',
    },
    64: {
      name: 'Dino',
      top: '#b7f55b',
      bottom: '#56c227',
      border: '#358a0f',
      text: '#1a4a05',
      badgeBg: 'rgba(255,255,255,0.42)',
    },
    128: {
      name: 'Lion',
      top: '#ffd257',
      bottom: '#ff8c24',
      border: '#bf5700',
      text: '#4f2000',
      badgeBg: 'rgba(255,255,255,0.42)',
    },
    256: {
      name: 'Dragon',
      top: '#ff7b7b',
      bottom: '#d9264d',
      border: '#990c2b',
      text: '#fff5f7',
      badgeBg: 'rgba(0,0,0,0.22)',
    },
    512: {
      name: 'Unicorn',
      top: '#d59bff',
      bottom: '#9146ff',
      border: '#5e1ec7',
      text: '#ffffff',
      badgeBg: 'rgba(0,0,0,0.22)',
    },
    1024: {
      name: 'Alien',
      top: '#5ef2e6',
      bottom: '#2b59ff',
      border: '#1935a8',
      text: '#ffffff',
      badgeBg: 'rgba(0,0,0,0.25)',
    },
    2048: {
      name: 'Crown King',
      top: '#ffe66d',
      bottom: '#b84bff',
      border: '#7618bd',
      text: '#ffffff',
      badgeBg: 'rgba(0,0,0,0.28)',
    },
  };

  function getTierConfig(value) {
    if (TIERS[value]) return TIERS[value];
    return {
      name: 'Legend',
      top: '#ff9ce6',
      bottom: '#5242ff',
      border: '#2c1eb8',
      text: '#ffffff',
      badgeBg: 'rgba(0,0,0,0.28)',
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawEyes(ctx, lx, rx, y, r = 2.4, color = '#241b35') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lx, y, r, 0, Math.PI * 2);
    ctx.arc(rx, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(lx - r * 0.3, y - r * 0.3, r * 0.36, 0, Math.PI * 2);
    ctx.arc(rx - r * 0.3, y - r * 0.3, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCheeks(ctx, lx, rx, y, r = 2.8) {
    ctx.fillStyle = 'rgba(255, 105, 135, 0.45)';
    ctx.beginPath();
    ctx.arc(lx, y, r, 0, Math.PI * 2);
    ctx.arc(rx, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Draws a cute critter centered at (0, 0) inside roughly [-20, 20] box,
   * scaled by `scale`.
   */
  function drawCritterIcon(ctx, value, cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    switch (value) {
      case 2: {
        // Chick
        ctx.fillStyle = '#fff394';
        ctx.beginPath();
        ctx.arc(0, 1, 13, 0, Math.PI * 2);
        ctx.fill();
        // Hair tuft
        ctx.beginPath();
        ctx.ellipse(-2, -13, 3, 5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(2, -12, 2.5, 4, 0.35, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -5, 5, -1, 2.3);
        drawCheeks(ctx, -8.5, 8.5, 3, 2.5);
        // Beak
        ctx.fillStyle = '#ff7b00';
        ctx.beginPath();
        ctx.moveTo(-3, 2);
        ctx.lineTo(3, 2);
        ctx.lineTo(0, 6.5);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 4: {
        // Bunny
        ctx.fillStyle = '#fff5fa';
        // Ears
        ctx.beginPath();
        ctx.ellipse(-5.5, -12, 3.6, 8.5, -0.15, 0, Math.PI * 2);
        ctx.ellipse(5.5, -12, 3.6, 8.5, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9ec9';
        ctx.beginPath();
        ctx.ellipse(-5.5, -12, 1.8, 5.5, -0.15, 0, Math.PI * 2);
        ctx.ellipse(5.5, -12, 1.8, 5.5, 0.15, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.fillStyle = '#fff5fa';
        ctx.beginPath();
        ctx.arc(0, 2, 12.5, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.8, 4.8, 0.5, 2.2);
        drawCheeks(ctx, -8, 8, 4.2, 2.4);
        // Nose
        ctx.fillStyle = '#ff5c97';
        ctx.beginPath();
        ctx.arc(0, 3.5, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 8: {
        // Fox
        // Ears
        ctx.fillStyle = '#d9480f';
        ctx.beginPath();
        ctx.moveTo(-12, -2);
        ctx.lineTo(-10, -15);
        ctx.lineTo(-2, -8);
        ctx.closePath();
        ctx.moveTo(12, -2);
        ctx.lineTo(10, -15);
        ctx.lineTo(2, -8);
        ctx.closePath();
        ctx.fill();
        // Head
        ctx.fillStyle = '#ff6b2b';
        ctx.beginPath();
        ctx.ellipse(0, 2, 13, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        // White cheeks
        ctx.fillStyle = '#fff3e6';
        ctx.beginPath();
        ctx.ellipse(-6, 5.5, 6.5, 4.5, 0.2, 0, Math.PI * 2);
        ctx.ellipse(6, 5.5, 6.5, 4.5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.8, 4.8, 0, 2.2);
        // Nose
        ctx.fillStyle = '#2b1912';
        ctx.beginPath();
        ctx.arc(0, 5.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 16: {
        // Elephant
        // Big ears
        ctx.fillStyle = '#6ec8ff';
        ctx.beginPath();
        ctx.ellipse(-12, 1, 6, 9, -0.15, 0, Math.PI * 2);
        ctx.ellipse(12, 1, 6, 9, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffb5d8';
        ctx.beginPath();
        ctx.ellipse(-12, 1.5, 3.2, 5.5, -0.15, 0, Math.PI * 2);
        ctx.ellipse(12, 1.5, 3.2, 5.5, 0.15, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.fillStyle = '#9be0ff';
        ctx.beginPath();
        ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.6, 4.6, -2, 2.1);
        // Trunk
        ctx.strokeStyle = '#7bd1ff';
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.quadraticCurveTo(0, 10, 5.5, 10.5);
        ctx.stroke();
        break;
      }
      case 32: {
        // Panda
        ctx.fillStyle = '#22222e';
        ctx.beginPath();
        ctx.arc(-9.5, -9, 4.5, 0, Math.PI * 2);
        ctx.arc(9.5, -9, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Face
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 1, 12.5, 0, Math.PI * 2);
        ctx.fill();
        // Eye patches
        ctx.fillStyle = '#22222e';
        ctx.beginPath();
        ctx.ellipse(-5, -0.5, 3.6, 4.4, -0.25, 0, Math.PI * 2);
        ctx.ellipse(5, -0.5, 3.6, 4.4, 0.25, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.8, 4.8, -0.5, 1.7, '#ffffff');
        // Nose
        ctx.fillStyle = '#22222e';
        ctx.beginPath();
        ctx.ellipse(0, 4.5, 2.5, 1.7, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 64: {
        // Dino
        // Spikes
        ctx.fillStyle = '#ffd147';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 5 - 3, -9);
          ctx.lineTo(i * 5, -15.5);
          ctx.lineTo(i * 5 + 3, -9);
          ctx.closePath();
          ctx.fill();
        }
        // Head
        ctx.fillStyle = '#4ad64a';
        ctx.beginPath();
        ctx.roundRect(-12, -10, 24, 21, 9);
        ctx.fill();
        // Belly/jaw highlight
        ctx.fillStyle = '#b9f589';
        ctx.beginPath();
        ctx.ellipse(0, 6.5, 8.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -5, 5, -2, 2.3);
        // Nostrils
        ctx.fillStyle = '#1f6b1f';
        ctx.beginPath();
        ctx.arc(-2.5, 3.5, 1.1, 0, Math.PI * 2);
        ctx.arc(2.5, 3.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 128: {
        // Lion
        // Mane
        ctx.fillStyle = '#b54500';
        for (let a = 0; a < 10; a++) {
          const ang = (a / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 10.5, 1 + Math.sin(ang) * 10.5, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
        // Face
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(0, 1, 10.5, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.2, 4.2, -0.5, 2);
        ctx.fillStyle = '#78290f';
        ctx.beginPath();
        ctx.moveTo(-2.5, 3);
        ctx.lineTo(2.5, 3);
        ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 256: {
        // Dragon
        // Horns
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.moveTo(-8, -7);
        ctx.lineTo(-12, -16);
        ctx.lineTo(-3, -10);
        ctx.closePath();
        ctx.moveTo(8, -7);
        ctx.lineTo(12, -16);
        ctx.lineTo(3, -10);
        ctx.closePath();
        ctx.fill();
        // Head
        ctx.fillStyle = '#ff4d6d';
        ctx.beginPath();
        ctx.arc(0, 1.5, 12, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.8, 4.8, -1, 2.3, '#fff0f3');
        ctx.fillStyle = '#2b0912';
        ctx.beginPath();
        ctx.arc(-4.8, -1, 1.2, 0, Math.PI * 2);
        ctx.arc(4.8, -1, 1.2, 0, Math.PI * 2);
        ctx.fill();
        // Cute snout
        ctx.fillStyle = '#ff8fa3';
        ctx.beginPath();
        ctx.ellipse(0, 5.5, 6.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 512: {
        // Unicorn
        // Ears
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-8.5, -8, 2.6, 5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(8.5, -8, 2.6, 5, 0.4, 0, Math.PI * 2);
        ctx.fill();
        // Golden Horn
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.moveTo(-3.2, -9);
        ctx.lineTo(0, -19);
        ctx.lineTo(3.2, -9);
        ctx.closePath();
        ctx.fill();
        // Head
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 2, 11.5, 0, Math.PI * 2);
        ctx.fill();
        // Pastel mane
        ctx.fillStyle = '#ff70d9';
        ctx.beginPath();
        ctx.arc(-6, -8, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6be5ff';
        ctx.beginPath();
        ctx.arc(5.5, -8.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.5, 4.5, 0.5, 2.1);
        drawCheeks(ctx, -7.5, 7.5, 4.5, 2.3);
        break;
      }
      case 1024: {
        // Alien
        // Antenna
        ctx.strokeStyle = '#9effa8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(0, -16);
        ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(0, -17, 2.6, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.fillStyle = '#7bf1a8';
        ctx.beginPath();
        ctx.ellipse(0, 1.5, 13, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // 3 cute eyes
        drawEyes(ctx, -5.5, 5.5, 0, 2.1);
        ctx.fillStyle = '#241b35';
        ctx.beginPath();
        ctx.arc(0, -4.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-0.6, -5.1, 0.75, 0, Math.PI * 2);
        ctx.fill();
        // Smile
        ctx.strokeStyle = '#1b4332';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 4.5, 4, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      default: {
        // 2048+ Crown King
        // Royal Crown
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.moveTo(-10, -5);
        ctx.lineTo(-11, -15);
        ctx.lineTo(-4.5, -10);
        ctx.lineTo(0, -17);
        ctx.lineTo(4.5, -10);
        ctx.lineTo(11, -15);
        ctx.lineTo(10, -5);
        ctx.closePath();
        ctx.fill();
        // Crown gems
        ctx.fillStyle = '#ff3b7f';
        ctx.beginPath();
        ctx.arc(0, -9.5, 2, 0, Math.PI * 2);
        ctx.fill();
        // Royal Face
        ctx.fillStyle = '#fff0b3';
        ctx.beginPath();
        ctx.arc(0, 3.5, 11, 0, Math.PI * 2);
        ctx.fill();
        drawEyes(ctx, -4.4, 4.4, 2, 2.1);
        ctx.strokeStyle = '#7a4b00';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 6, 3.8, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
    }

    ctx.restore();
  }

  /**
   * Draws a premium 3D-beveled, glossy critter cube at (x, y) with size (w, h).
   */
  function drawCard(ctx, value, x, y, w, h, opts = {}) {
    const tier = getTierConfig(value);
    const radius = Math.min(18, w * 0.23);
    const alpha = opts.alpha !== undefined ? opts.alpha : 1;

    ctx.save();
    ctx.globalAlpha = alpha;

    const lip = Math.max(7, Math.round(h * 0.125));
    const faceH = h - lip;

    // 1. Soft ambient 3D drop shadow under the cube
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = Math.max(7, w * 0.16);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(4, lip * 0.65);
    ctx.fillStyle = tier.border;
    roundRectPath(ctx, x, y + lip, w, faceH, radius);
    ctx.fill();
    ctx.restore();

    // 2. 3D extruded front/bottom wall with horizontal cylindrical shading
    const wallGrad = ctx.createLinearGradient(x, y + faceH, x + w, y + h);
    wallGrad.addColorStop(0, tier.border);
    wallGrad.addColorStop(0.25, tier.bottom);
    wallGrad.addColorStop(0.75, tier.border);
    wallGrad.addColorStop(1, '#120d24');
    ctx.fillStyle = wallGrad;
    roundRectPath(ctx, x, y + lip, w, faceH, radius);
    ctx.fill();

    // Deepen front wall slightly for clear contrast against top face
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    roundRectPath(ctx, x, y + lip, w, faceH, radius);
    ctx.fill();

    // 3. Main 3D top face with rich diagonal-vertical gradient + radial inner glow
    const faceGrad = ctx.createLinearGradient(x, y, x + w * 0.2, y + faceH);
    faceGrad.addColorStop(0, tier.top);
    faceGrad.addColorStop(1, tier.bottom);
    ctx.fillStyle = faceGrad;
    roundRectPath(ctx, x, y, w, faceH, radius);
    ctx.fill();

    const radialGlow = ctx.createRadialGradient(
      x + w * 0.35,
      y + faceH * 0.3,
      w * 0.05,
      x + w * 0.5,
      y + faceH * 0.5,
      w * 0.72
    );
    radialGlow.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    radialGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = radialGlow;
    roundRectPath(ctx, x, y, w, faceH, radius);
    ctx.fill();

    // Crisp outer contour so adjacent 3D cubes separate cleanly
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.stroke();

    // 4. Crisp 3D bevel: bright top-left rim + subtle dark bottom rim on top face
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.lineWidth = Math.max(1.5, w * 0.026);
    roundRectPath(ctx, x + 1, y + 1, w - 2, faceH - 2, Math.max(4, radius - 1));
    ctx.stroke();

    // Glossy specular shine across upper third
    const glossGrad = ctx.createLinearGradient(x, y, x, y + faceH * 0.4);
    glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = glossGrad;
    roundRectPath(ctx, x + 3, y + 2, w - 6, faceH * 0.36, Math.max(4, radius * 0.72));
    ctx.fill();

    // Specular corner glint dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.18, y + faceH * 0.14, Math.max(2, w * 0.055), Math.max(1.2, w * 0.025), -0.5, 0, Math.PI * 2);
    ctx.fill();

    // 5. Soft circular halo behind critter so it pops cleanly
    const critterCx = x + w / 2;
    const critterCy = y + faceH * 0.4;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(critterCx, critterCy, Math.min(w, faceH) * 0.27, 0, Math.PI * 2);
    ctx.fill();

    // Critter character icon
    const iconScale = Math.min(w, faceH) / 62;
    drawCritterIcon(ctx, value, critterCx, critterCy, iconScale);

    // 6. Clean number pill at bottom of top face
    const digits = String(value).length;
    const fontSize = Math.round(w * (digits >= 4 ? 0.21 : digits === 3 ? 0.25 : 0.29));
    ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const numY = y + faceH * 0.81;
    const pillW = Math.min(w * 0.78, Math.max(w * 0.44, digits * fontSize * 0.68 + 10));
    const pillH = Math.max(14, fontSize * 1.18);
    ctx.fillStyle = tier.badgeBg;
    roundRectPath(ctx, x + (w - pillW) / 2, numY - pillH / 2, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillText(String(value), x + w / 2, numY + 1.2);
    ctx.fillStyle = tier.text;
    ctx.fillText(String(value), x + w / 2, numY);

    ctx.restore();
  }

  window.Critters = {
    getTierConfig,
    drawCard,
    roundRectPath,
  };
})();
