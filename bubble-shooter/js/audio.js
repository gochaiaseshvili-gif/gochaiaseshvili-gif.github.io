/**
 * Pure Web Audio API Synthesizer for Bubble Shooter
 * Includes sounds for Power-Ups (Bomb, Lightning, Rainbow, Fever), Ice crack, and Bucket chimes.
 */
(function (global) {
  "use strict";

  const STORAGE_MUTE_KEY = "com.iasegstudio.bubbleshooter.muted";
  const STORAGE_MUSIC_KEY = "com.iasegstudio.bubbleshooter.musicMuted.v2";
  const LEGACY_MUTE_KEY = "bs_muted_v1";

  // Peaceful acoustic harp arpeggio (Cmaj7 -> Fmaj7 -> Am7 -> G6)
  const HARP_MELODY = [
    261.63, 329.63, 392.00, 493.88,
    349.23, 440.00, 523.25, 659.25,
    440.00, 523.25, 659.25, 587.33,
    392.00, 493.88, 587.33, 523.25
  ];

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = this._loadMute();
      this.musicMuted = this._loadMusicMute();
      this._adSuspended = false;
      this._gamePaused = false;
      this._musicMasterGain = null;
      this._musicTimer = null;
      this._musicStep = 0;
      this._lastAimTick = 0;
      this._lastBucketHit = 0;
      this._lastWallBounce = 0;
    }

    _loadMute() {
      try {
        const val = global.localStorage.getItem(STORAGE_MUTE_KEY);
        if (val !== null) return val === "1";
        return global.localStorage.getItem(LEGACY_MUTE_KEY) === "1";
      } catch (_e) {
        return false;
      }
    }

    _saveMute() {
      try {
        global.localStorage.setItem(STORAGE_MUTE_KEY, this.muted ? "1" : "0");
      } catch (_e) {
        // Ignore
      }
    }

    _loadMusicMute() {
      try {
        const val = global.localStorage.getItem(STORAGE_MUSIC_KEY);
        if (val !== null) return val === "1";
        return true;
      } catch (_e) {
        return true;
      }
    }

    _saveMusicMute() {
      try {
        global.localStorage.setItem(STORAGE_MUSIC_KEY, this.musicMuted ? "1" : "0");
      } catch (_e) {
        // Ignore
      }
    }

    isMuted() {
      return this.muted;
    }

    isMusicMuted() {
      return this.musicMuted;
    }

    toggleMute() {
      this.muted = !this.muted;
      this._saveMute();
      if (!this.muted) {
        this.unlock();
        this.aimTick(true);
      }
      return this.muted;
    }

    toggleMusic() {
      this.musicMuted = !this.musicMuted;
      this._saveMusicMute();
      if (this.musicMuted) {
        this._stopMusicLoop(true);
      } else {
        this.unlock();
        this._ensureMusicLoop();
      }
      return this.musicMuted;
    }

    setGamePaused(paused) {
      this._gamePaused = !!paused;
      if (this._gamePaused) {
        this._stopMusicLoop(true);
      } else if (!this.musicMuted && !this._adSuspended) {
        this._restoreMusicMasterGain();
        this._ensureMusicLoop();
      }
    }

    _getMusicOutput() {
      if (!this.ctx) return null;
      if (!this._musicMasterGain) {
        this._musicMasterGain = this.ctx.createGain();
        this._musicMasterGain.gain.setValueAtTime(1.0, this.ctx.currentTime || 0);
        this._musicMasterGain.connect(this.ctx.destination);
      }
      return this._musicMasterGain;
    }

    _silenceMusicMasterGain() {
      if (!this._musicMasterGain || !this.ctx) return;
      try {
        const now = this.ctx.currentTime || 0;
        const g = this._musicMasterGain.gain;
        if (typeof g.cancelScheduledValues === "function") g.cancelScheduledValues(now);
        g.setValueAtTime(g.value || 1.0, now);
        g.linearRampToValueAtTime(0.0001, now + 0.035);
      } catch (_e) {}
    }

    _restoreMusicMasterGain() {
      if (!this._musicMasterGain || !this.ctx) return;
      try {
        const now = this.ctx.currentTime || 0;
        const g = this._musicMasterGain.gain;
        if (typeof g.cancelScheduledValues === "function") g.cancelScheduledValues(now);
        g.setValueAtTime(1.0, now);
      } catch (_e) {}
    }

    unlock() {
      if ((this.muted && this.musicMuted) || this._adSuspended) return;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.musicMuted && !this._gamePaused) {
        this._restoreMusicMasterGain();
        this._ensureMusicLoop();
      }
    }

    suspend(forFullscreenAd) {
      if (forFullscreenAd) {
        this._adSuspended = true;
      }
      this._stopMusicLoop(true);
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    }

    resume(fromFullscreenAd) {
      if (fromFullscreenAd) {
        this._adSuspended = false;
      }
      if ((this.muted && this.musicMuted) || this._adSuspended) return;
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.musicMuted && !this._gamePaused) {
        this._restoreMusicMasterGain();
        this._ensureMusicLoop();
      }
    }

    _ensureMusicLoop() {
      if (this._musicTimer || this.musicMuted || this._gamePaused || this._adSuspended) return;
      if (typeof global.setInterval !== "function") return;
      this._restoreMusicMasterGain();
      this._musicTimer = global.setInterval(() => {
        this._playHarpStep();
      }, 720);
    }

    _stopMusicLoop(silenceImmediate) {
      if (this._musicTimer) {
        if (typeof global.clearInterval === "function") {
          global.clearInterval(this._musicTimer);
        }
        this._musicTimer = null;
      }
      if (silenceImmediate) {
        this._silenceMusicMasterGain();
      }
    }

    _playHarpStep() {
      if (this.musicMuted || this._gamePaused || this._adSuspended || !this.ctx || this.ctx.state !== "running") return;
      const out = this._getMusicOutput();
      if (!out) return;
      const freq = HARP_MELODY[this._musicStep % HARP_MELODY.length];
      this._musicStep = (this._musicStep + 1) % HARP_MELODY.length;

      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 1.32;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.22, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.030, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(out);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
    }

    _ready() {
      if (this.muted || this._adSuspended) return false;
      if (!this.ctx) this.unlock();
      return !!(this.ctx && this.ctx.state === "running");
    }

    _playTone(opts) {
      if (!this._ready()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + (opts.delay || 0);
      const dur = opts.duration || 0.1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || "sine";

      osc.frequency.setValueAtTime(opts.freqStart, now);
      if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + dur);
      }

      const vol = opts.volume || 0.14;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.012, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    }

    aimTick(force) {
      const nowMs = performance.now();
      if (!force && nowMs - this._lastAimTick < 55) return;
      this._lastAimTick = nowMs;
      this._playTone({ type: "triangle", freqStart: 780, freqEnd: 540, duration: 0.028, volume: 0.045 });
    }

    shoot() {
      this._playTone({ type: "sine", freqStart: 280, freqEnd: 620, duration: 0.085, volume: 0.13 });
    }

    wallBounce() {
      const nowMs = performance.now();
      if (nowMs - this._lastWallBounce < 35) return;
      this._lastWallBounce = nowMs;
      this._playTone({ type: "triangle", freqStart: 520, freqEnd: 340, duration: 0.055, volume: 0.1 });
    }

    snap() {
      this._playTone({ type: "sine", freqStart: 260, freqEnd: 190, duration: 0.05, volume: 0.09 });
    }

    swap() {
      this._playTone({ type: "sine", freqStart: 420, freqEnd: 680, duration: 0.065, volume: 0.095 });
    }

    powerUpArm() {
      [523.25, 783.99, 1046.5].forEach((f, i) => {
        this._playTone({ type: "triangle", freqStart: f, freqEnd: f * 1.05, duration: 0.1, delay: i * 0.04, volume: 0.11 });
      });
    }

    bomb() {
      this._playTone({ type: "sawtooth", freqStart: 165, freqEnd: 38, duration: 0.28, volume: 0.16 });
      this._playTone({ type: "triangle", freqStart: 320, freqEnd: 60, duration: 0.2, delay: 0.02, volume: 0.12 });
    }

    lightning() {
      this._playTone({ type: "sawtooth", freqStart: 1200, freqEnd: 260, duration: 0.18, volume: 0.11 });
      this._playTone({ type: "square", freqStart: 880, freqEnd: 1460, duration: 0.12, delay: 0.04, volume: 0.07 });
    }

    iceCrack() {
      this._playTone({ type: "triangle", freqStart: 1480, freqEnd: 920, duration: 0.07, volume: 0.11 });
      this._playTone({ type: "sine", freqStart: 1960, freqEnd: 1320, duration: 0.06, delay: 0.03, volume: 0.08 });
    }

    bucketHit(mult) {
      const nowMs = performance.now();
      if (nowMs - this._lastBucketHit < 45) return;
      this._lastBucketHit = nowMs;
      const freq = mult >= 5 ? 1046.5 : mult >= 3 ? 880 : 698.46;
      this._playTone({ type: "triangle", freqStart: freq, freqEnd: freq * 1.12, duration: 0.11, volume: 0.11 });
    }

    feverStart() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this._playTone({ type: "sawtooth", freqStart: f, freqEnd: f * 1.03, duration: 0.15, delay: i * 0.045, volume: 0.08 });
      });
    }

    pop(clusterSize, comboLevel) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
      const count = Math.min(6, Math.max(1, clusterSize || 3));
      const baseIdx = Math.min(4, Math.max(0, (comboLevel || 1) - 1));
      for (let i = 0; i < count; i++) {
        const f = scale[Math.min(scale.length - 1, baseIdx + i)];
        this._playTone({
          type: "sine",
          freqStart: f * 0.9,
          freqEnd: f * 1.18,
          duration: 0.095,
          delay: i * 0.03,
          volume: 0.13
        });
      }
    }

    pearlFree() {
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
        this._playTone({ type: "triangle", freqStart: f, freqEnd: f * 1.04, duration: 0.14, delay: idx * 0.045, volume: 0.13 });
      });
    }

    butterflyFree() {
      [880.0, 1174.66, 1396.91, 1760.0].forEach((f, idx) => {
        this._playTone({ type: "sine", freqStart: f, freqEnd: f * 1.06, duration: 0.15, delay: idx * 0.042, volume: 0.12 });
      });
    }

    timeBonus() {
      [659.25, 880.0, 1174.66].forEach((f, idx) => {
        this._playTone({ type: "sine", freqStart: f, freqEnd: f * 1.06, duration: 0.11, delay: idx * 0.04, volume: 0.12 });
      });
    }

    bankShot() {
      [587.33, 880.0, 1174.66].forEach((f, idx) => {
        this._playTone({ type: "triangle", freqStart: f, freqEnd: f * 1.08, duration: 0.12, delay: idx * 0.035, volume: 0.12 });
      });
    }

    giftOpen() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
        this._playTone({ type: "triangle", freqStart: f, freqEnd: f * 1.03, duration: 0.16, delay: idx * 0.055, volume: 0.12 });
      });
    }

    drop(count) {
      const notes = [587.33, 659.25, 783.99, 987.77, 1174.66];
      const steps = Math.min(5, Math.max(2, count || 2));
      for (let i = 0; i < steps; i++) {
        this._playTone({
          type: "triangle",
          freqStart: notes[i],
          freqEnd: notes[i] * 1.04,
          duration: 0.12,
          delay: 0.06 + i * 0.045,
          volume: 0.1
        });
      }
    }

    combo(level) {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const root = pentatonic[Math.min(pentatonic.length - 1, Math.max(0, (level || 1) - 1))];
      const chord = [root, root * 1.25, root * 1.5, root * 2];
      chord.forEach((f, idx) => {
        this._playTone({
          type: "triangle",
          freqStart: f,
          freqEnd: f * 1.02,
          duration: 0.16,
          delay: idx * 0.04,
          volume: 0.1
        });
      });
    }

    rowDrop() {
      this._playTone({ type: "sine", freqStart: 175, freqEnd: 92, duration: 0.16, volume: 0.14 });
    }

    timerTick(lastSecond) {
      this._playTone({
        type: "triangle",
        freqStart: lastSecond ? 1040 : 820,
        freqEnd: lastSecond ? 880 : 680,
        duration: 0.045,
        volume: lastSecond ? 0.08 : 0.055
      });
    }

    stageClear() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, idx) => {
        this._playTone({
          type: "triangle",
          freqStart: f,
          freqEnd: f,
          duration: idx === notes.length - 1 ? 0.34 : 0.14,
          delay: idx * 0.075,
          volume: 0.13
        });
      });
    }

    gameOver() {
      const notes = [392.0, 349.23, 311.13, 261.63];
      notes.forEach((f, idx) => {
        this._playTone({
          type: "sine",
          freqStart: f,
          freqEnd: f * 0.96,
          duration: idx === notes.length - 1 ? 0.36 : 0.16,
          delay: idx * 0.11,
          volume: 0.12
        });
      });
    }
  }

  global.SoundManager = SoundManager;
})(window);
