/**
 * Web Audio API synthesizer for New Merge Critters 2048.
 * Generates crisp pop, merge, booster, and fanfare sounds with zero external assets.
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('nmc_sound') !== '0';
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    localStorage.setItem('nmc_sound', this.enabled ? '1' : '0');
    if (!this.enabled && this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resume() {
    if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPickup() {
    this.playTone(340, 0.06, 'sine', 0.08, 0, 460);
  }

  playDrop() {
    this.playTone(260, 0.09, 'triangle', 0.14, 0, 170);
  }

  playMerge(combo = 1, tierValue = 4) {
    const tierStep = Math.min(10, Math.max(0, Math.log2(tierValue) - 1));
    const baseFreq = 320 * Math.pow(1.075, Math.min(14, combo - 1 + tierStep * 0.55));
    this.playTone(baseFreq, 0.13, 'triangle', 0.16, 0, baseFreq * 1.28);
    this.playTone(baseFreq * 1.5, 0.16, 'sine', 0.11, 0.045, baseFreq * 1.75);
  }

  playHammer() {
    this.playTone(190, 0.14, 'sawtooth', 0.14, 0, 70);
    this.playTone(120, 0.12, 'square', 0.09, 0.03, 55);
  }

  playDouble() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.14, 'sine', 0.12, idx * 0.045);
    });
  }

  playLevelComplete() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.15, idx * 0.085);
    });
  }

  playInvalid() {
    this.playTone(170, 0.12, 'sawtooth', 0.09, 0, 110);
  }
}

window.SoundManager = SoundManager;
