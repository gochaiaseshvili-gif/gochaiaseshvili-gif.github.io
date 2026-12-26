// Web Audio API Synthesizer for Super Critter Quest (no external audio files)
(function (global) {
  const SOUND_KEY = "scq_sound_enabled_v1";

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      try {
        const saved = localStorage.getItem(SOUND_KEY);
        if (saved !== null) this.enabled = saved === "true";
      } catch (e) {}
    }

    _ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      try {
        localStorage.setItem(SOUND_KEY, String(this.enabled));
      } catch (e) {}
      if (this.enabled) {
        this.coin();
      }
      return this.enabled;
    }

    suspend() {
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    }

    _tone(freqStart, freqEnd, duration, type = "sine", gainVal = 0.14, delay = 0) {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    jump(isBig = false) {
      if (isBig) {
        this._tone(240, 540, 0.16, "triangle", 0.15, 0);
        this._tone(360, 720, 0.11, "sine", 0.07, 0.02);
      } else {
        this._tone(310, 660, 0.14, "square", 0.07, 0);
        this._tone(420, 820, 0.1, "sine", 0.06, 0.02);
      }
    }

    land(intensity = 0.5) {
      const g = Math.min(0.11, 0.04 + intensity * 0.06);
      this._tone(135, 62, 0.07, "triangle", g, 0);
    }

    coin(combo = 0) {
      const boost = Math.min(6, combo) * 45;
      this._tone(987.77 + boost, 987.77 + boost, 0.08, "sine", 0.13, 0);
      this._tone(1318.51 + boost * 1.15, 1318.51 + boost * 1.15, 0.19, "sine", 0.14, 0.065);
      this._tone(1975.53 + boost * 1.3, 2100 + boost * 1.3, 0.12, "triangle", 0.05, 0.11);
    }

    bump() {
      this._tone(190, 92, 0.11, "triangle", 0.14);
    }

    sprout() {
      const notes = [330, 440, 554, 659];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.05, 0.08, "sine", 0.1, idx * 0.04);
      });
    }

    grow() {
      const notes = [330, 415, 494, 659, 830, 988];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.03, 0.1, "triangle", 0.13, idx * 0.05);
        this._tone(n * 1.5, n * 1.52, 0.08, "sine", 0.05, idx * 0.05 + 0.02);
      });
    }

    shrink() {
      this._tone(520, 180, 0.25, "sawtooth", 0.08);
      this._tone(400, 140, 0.22, "triangle", 0.08, 0.05);
    }

    smash() {
      this._tone(230, 72, 0.14, "square", 0.11);
      this._tone(160, 52, 0.16, "triangle", 0.14, 0.025);
      this._tone(520, 260, 0.09, "triangle", 0.06, 0.04);
    }

    switchPress() {
      this._tone(440, 660, 0.12, "triangle", 0.14, 0);
      this._tone(660, 880, 0.16, "sine", 0.12, 0.075);
      this._tone(1108.73, 1318.51, 0.18, "sine", 0.07, 0.14);
    }

    bridgeTile(step = 0) {
      const base = 380 + Math.min(8, step) * 58;
      this._tone(base, base * 1.12, 0.08, "triangle", 0.09, 0);
    }

    spring() {
      this._tone(250, 780, 0.24, "triangle", 0.15, 0);
      this._tone(500, 1060, 0.2, "sine", 0.11, 0.055);
      this._tone(740, 1320, 0.15, "sine", 0.06, 0.1);
    }

    key() {
      this._tone(784, 784, 0.09, "sine", 0.14, 0);
      this._tone(1046.5, 1046.5, 0.12, "sine", 0.14, 0.075);
      this._tone(1318.51, 1318.51, 0.14, "triangle", 0.11, 0.15);
      this._tone(1567.98, 1620, 0.26, "sine", 0.13, 0.22);
    }

    sparkleChime() {
      const notes = [880, 1046.5, 1174.66, 1318.51, 1567.98];
      const f = notes[Math.floor(Math.random() * notes.length)];
      this._tone(f, f * 1.08, 0.22, "sine", 0.08, 0);
      this._tone(f * 1.5, f * 1.55, 0.18, "sine", 0.04, 0.03);
    }

    win() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      melody.forEach((freq, i) => {
        const last = i === melody.length - 1;
        this._tone(freq, freq, last ? 0.45 : 0.13, "triangle", 0.14, i * 0.105);
        this._tone(freq * 2, freq * 2, last ? 0.35 : 0.09, "sine", 0.05, i * 0.105 + 0.02);
      });
      this._tone(523.25, 523.25, 0.48, "sine", 0.09, 0.42);
      this._tone(659.25, 659.25, 0.48, "sine", 0.08, 0.44);
      this._tone(783.99, 783.99, 0.48, "sine", 0.08, 0.46);
    }

    fail() {
      this._tone(340, 195, 0.16, "triangle", 0.13, 0);
      this._tone(230, 112, 0.26, "sine", 0.13, 0.13);
    }
  }

  global.SCQAudio = new SoundFX();
})(window);
