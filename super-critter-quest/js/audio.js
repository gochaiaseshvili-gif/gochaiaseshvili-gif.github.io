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
        this._tone(240, 520, 0.16, "triangle", 0.15);
      } else {
        this._tone(300, 640, 0.14, "square", 0.08);
      }
    }

    coin() {
      this._tone(987.77, 987.77, 0.08, "sine", 0.14, 0);
      this._tone(1318.51, 1318.51, 0.18, "sine", 0.14, 0.07);
    }

    bump() {
      this._tone(180, 95, 0.1, "triangle", 0.14);
    }

    sprout() {
      this._tone(360, 620, 0.18, "sine", 0.12);
    }

    grow() {
      const notes = [330, 415, 494, 659, 830];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.03, 0.09, "triangle", 0.14, idx * 0.055);
      });
    }

    shrink() {
      this._tone(520, 180, 0.25, "sawtooth", 0.09);
    }

    smash() {
      this._tone(220, 75, 0.13, "square", 0.12);
      this._tone(150, 55, 0.14, "triangle", 0.14, 0.03);
    }

    switchPress() {
      this._tone(440, 660, 0.12, "triangle", 0.15, 0);
      this._tone(660, 880, 0.15, "sine", 0.13, 0.08);
    }

    spring() {
      this._tone(260, 740, 0.22, "triangle", 0.16, 0);
      this._tone(520, 980, 0.18, "sine", 0.12, 0.06);
    }

    key() {
      this._tone(784, 784, 0.08, "sine", 0.14, 0);
      this._tone(1046.5, 1046.5, 0.12, "sine", 0.15, 0.08);
      this._tone(1567.98, 1567.98, 0.2, "sine", 0.14, 0.16);
    }

    win() {
      const melody = [523.25, 659.25, 783.99, 1046.5];
      melody.forEach((freq, i) => {
        this._tone(freq, freq, i === melody.length - 1 ? 0.35 : 0.12, "triangle", 0.16, i * 0.11);
      });
    }

    fail() {
      this._tone(340, 190, 0.16, "triangle", 0.14, 0);
      this._tone(220, 110, 0.24, "sine", 0.14, 0.14);
    }
  }

  global.SCQAudio = new SoundFX();
})(window);
