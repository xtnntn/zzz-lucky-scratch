/* ==========================================================================
   ZZZ Lucky Scratch Card - Procedural Web Audio Foley & Synth Engine
   Zero external dependencies + optional custom assets/sfx-*.mp3 overrides.
   ========================================================================== */

(function (global) {
  'use strict';

  const ZZZ = (global.ZZZScratch = global.ZZZScratch || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.scratchGain = null;
      this.scratchFilter = null;
      this.scratchDecayTimer = null;
      this.customBuffers = {};
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled) {
        this.stopScratch();
      }
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this._buildScratchChain();
        this._probeCustomSfx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _buildScratchChain() {
      const ctx = this.ctx;
      // 2-second textured gritty noise buffer (blend of white + pink-ish grit)
      const length = Math.floor(ctx.sampleRate * 2);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.08;
        b1 = 0.85 * b1 + white * 0.18;
        // Micro-crackles simulate latex foil scraping off paper
        const grit = Math.random() > 0.985 ? (Math.random() * 2 - 1) * 0.9 : 0;
        data[i] = Math.max(-1, Math.min(1, white * 0.32 + b1 * 0.45 + b0 * 0.25 + grit));
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 820;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2150;
      bp.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      src.connect(hp);
      hp.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.scratchFilter = bp;
      this.scratchGain = gain;
    }

    _probeCustomSfx() {
      // Only fetch custom audio when served over HTTP(S) to avoid file:// CORS warnings
      if (!/^https?:$/i.test(global.location.protocol)) return;
      const files = {
        win: 'assets/sfx-win.mp3',
        poly: 'assets/sfx-poly.mp3',
        jackpot: 'assets/sfx-jackpot.mp3',
        deal: 'assets/sfx-deal.mp3',
      };
      Object.entries(files).forEach(([key, url]) => {
        fetch(url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
          .then((decoded) => {
            if (decoded) this.customBuffers[key] = decoded;
          })
          .catch(() => {});
      });
    }

    _playCustomBuffer(key, volume = 0.7) {
      if (!this.customBuffers[key] || !this.ctx) return false;
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = this.customBuffers[key];
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      return true;
    }

    updateScratch(speedPx) {
      const ctx = this.ensureContext();
      if (!ctx || !this.scratchGain || !this.scratchFilter) return;

      const normalized = Math.min(1, Math.max(0.08, speedPx / 34));
      const now = ctx.currentTime;
      const targetGain = 0.045 + normalized * 0.145;
      const targetFreq = 1650 + normalized * 1450;

      this.scratchGain.gain.setTargetAtTime(targetGain, now, 0.02);
      this.scratchFilter.frequency.setTargetAtTime(targetFreq, now, 0.025);

      if (this.scratchDecayTimer) {
        clearTimeout(this.scratchDecayTimer);
      }
      this.scratchDecayTimer = setTimeout(() => {
        this.stopScratch();
      }, 65);
    }

    stopScratch() {
      if (!this.ctx || !this.scratchGain) return;
      const now = this.ctx.currentTime;
      this.scratchGain.gain.setTargetAtTime(0, now, 0.025);
    }

    playDeal() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (this._playCustomBuffer('deal', 0.65)) return;

      // Crisp paper flick / card snap
      const now = ctx.currentTime;
      const dur = 0.11;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.sin(t * Math.PI) * (1 - t * 0.6);
        ch[i] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(3400, now + dur);
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playReveal(currency, isJackpot) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.stopScratch();

      if (isJackpot) {
        if (this._playCustomBuffer('jackpot', 0.8)) return;
        this._playJackpotSynth(ctx);
      } else if (currency === 'poly') {
        if (this._playCustomBuffer('poly', 0.75)) return;
        this._playPolySynth(ctx);
      } else {
        if (this._playCustomBuffer('win', 0.7)) return;
        this._playDennySynth(ctx);
      }
    }

    _playTone(ctx, freq, startOffset, duration, type, peakGain, detune = 0) {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    _playDennySynth(ctx) {
      // Crisp arcade double coin-clink
      this._playTone(ctx, 880, 0, 0.14, 'triangle', 0.16);
      this._playTone(ctx, 1318.5, 0.075, 0.28, 'triangle', 0.18);
      this._playTone(ctx, 1760, 0.075, 0.18, 'sine', 0.06);
    }

    _playPolySynth(ctx) {
      // Bright street-synth polychrome arpeggio (C5 - E5 - G5 - C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._playTone(ctx, n, idx * 0.055, 0.34, 'triangle', 0.15);
        this._playTone(ctx, n * 2, idx * 0.055 + 0.01, 0.22, 'sine', 0.05);
      });
    }

    _playJackpotSynth(ctx) {
      // Golden Poop 60 Polychrome upbeat fanfare
      const fanfare = [
        { f: 523.25, t: 0.0, d: 0.16 },
        { f: 659.25, t: 0.07, d: 0.16 },
        { f: 783.99, t: 0.14, d: 0.18 },
        { f: 1046.5, t: 0.22, d: 0.22 },
        { f: 1318.5, t: 0.31, d: 0.52 },
      ];
      fanfare.forEach(({ f, t, d }) => {
        this._playTone(ctx, f, t, d, 'triangle', 0.17);
        this._playTone(ctx, f, t, d, 'sawtooth', 0.045, 7);
        this._playTone(ctx, f * 2, t + 0.015, d * 0.75, 'sine', 0.06);
      });
      // Shimmering final major9 sparkle chord
      [1046.5, 1318.5, 1567.98, 2093].forEach((f, idx) => {
        this._playTone(ctx, f, 0.34 + idx * 0.025, 0.65, 'sine', 0.055);
      });
    }
  }

  ZZZ.audio = new SoundEngine();
})(window);
