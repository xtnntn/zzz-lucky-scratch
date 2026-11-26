/* ==========================================================================
   ZZZ Lucky Scratch Card - HiDPI Canvas Scratch Foil & Particle Physics
   ========================================================================== */

(function (global) {
  'use strict';

  const ZZZ = (global.ZZZScratch = global.ZZZScratch || {});

  /* ------------------------------------------------------------------------
     Full-Viewport Particle System (Foil Flakes + Celebratory Win Bursts)
     ------------------------------------------------------------------------ */
  class ParticleSystem {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.rafId = null;
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.resize();
      global.addEventListener('resize', () => this.resize());
    }

    resize() {
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = global.innerWidth;
      this.height = global.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    emitFoilFlakes(x, y, vx, vy, count = 4) {
      if (this.reducedMotion) return;
      const palette = ['#d8dbe0', '#aeb3bc', '#9096a0', '#eef0f4'];
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 260) break;
        const angle = Math.random() * Math.PI * 2;
        const spread = 1.2 + Math.random() * 2.8;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: vx * 0.22 + Math.cos(angle) * spread,
          vy: vy * 0.22 + Math.sin(angle) * spread - 1.2,
          gravity: 0.26 + Math.random() * 0.14,
          drag: 0.96,
          size: 2.5 + Math.random() * 4.5,
          aspect: 0.45 + Math.random() * 0.75,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.34,
          color: palette[(Math.random() * palette.length) | 0],
          life: 1,
          decay: 0.024 + Math.random() * 0.022,
          shape: 'flake',
        });
      }
      this._ensureLoop();
    }

    emitWinBurst(rect, mode) {
      if (this.reducedMotion || !rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const palettes = {
        denny: ['#ebef35', '#5ee12b', '#f6f5ef', '#7684f0'],
        poly: ['#46d6ff', '#ff5ca8', '#ffe74c', '#c8f127', '#ffffff'],
        jackpot: ['#fff2a8', '#f5c842', '#ffd147', '#ebef35', '#ff5ca8', '#46d6ff'],
      };
      const colors = palettes[mode] || palettes.denny;
      const count = mode === 'jackpot' ? 68 : mode === 'poly' ? 42 : 24;

      for (let i = 0; i < count; i++) {
        const angle = -Math.PI + Math.random() * Math.PI * 2;
        const speed = (mode === 'jackpot' ? 4.5 : 3.2) + Math.random() * (mode === 'jackpot' ? 8.5 : 6);
        this.particles.push({
          x: cx + (Math.random() - 0.5) * rect.width * 0.7,
          y: cy + (Math.random() - 0.5) * rect.height * 0.5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (mode === 'jackpot' ? 4.2 : 2.6),
          gravity: 0.22 + Math.random() * 0.1,
          drag: 0.975,
          size: 4 + Math.random() * (mode === 'jackpot' ? 7 : 5),
          aspect: 0.45 + Math.random() * 0.6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.28,
          color: colors[(Math.random() * colors.length) | 0],
          life: 1,
          decay: 0.013 + Math.random() * 0.012,
          shape: i % 5 === 0 ? 'star' : 'confetti',
        });
      }
      this._ensureLoop();
    }

    _ensureLoop() {
      if (this.rafId !== null) return;
      const step = () => {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vRot;
          p.life -= p.decay;

          if (p.life <= 0 || p.y > this.height + 40) {
            this.particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.25));
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'star') {
            const s = p.size * 0.75;
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.lineTo(s * 0.28, -s * 0.28);
            ctx.lineTo(s, 0);
            ctx.lineTo(s * 0.28, s * 0.28);
            ctx.lineTo(0, s);
            ctx.lineTo(-s * 0.28, s * 0.28);
            ctx.lineTo(-s, 0);
            ctx.lineTo(-s * 0.28, -s * 0.28);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, (-p.size * p.aspect) / 2, p.size, p.size * p.aspect);
          }
          ctx.restore();
        }

        if (this.particles.length > 0) {
          this.rafId = global.requestAnimationFrame(step);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = global.requestAnimationFrame(step);
    }
  }

  /* ------------------------------------------------------------------------
     Scratchable Metallic Foil Surface
     ------------------------------------------------------------------------ */
  class ScratchSurface {
    constructor(options) {
      this.canvas = options.canvas;
      this.slot = options.slot;
      this.ticket = options.ticket;
      this.reticle = options.reticle;
      this.particles = options.particles;
      this.audio = options.audio;
      this.haptics = options.haptics;
      this.onProgress = options.onProgress;
      this.onReveal = options.onReveal;

      this.ctx = this.canvas.getContext('2d');
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = 0;
      this.height = 0;

      // Fast downsampled coverage grid (48 x 16 = 768 cells)
      this.cols = 48;
      this.rows = 16;
      this.grid = new Uint8Array(this.cols * this.rows);
      this.scratchedCells = 0;
      this.revealThreshold = 0.56;

      this.isPointerDown = false;
      this.activePointerId = null;
      this.activePointerType = 'mouse';
      this.lastPoint = null;
      this.revealed = false;
      this.reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this._bindEvents();
      this._bindCardLighting();
      this.reset();
    }

    _bindCardLighting() {
      if (this.reducedMotion || !this.ticket) return;

      // Desktop subtle specular light + tactile 3D tilt when hovering across the card
      this.ticket.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch' || this.isPointerDown) return;
        const rect = this.ticket.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const rx = (e.clientX - rect.left) / rect.width;
        const ry = (e.clientY - rect.top) / rect.height;
        this._setLighting(rx, ry, 2.8);
      });

      this.ticket.addEventListener('pointerleave', () => {
        if (!this.isPointerDown) {
          this._resetTilt();
        }
      });

      // Subtle passive mobile gyroscope tilt for realistic foil & cardstock sheen
      if ('DeviceOrientationEvent' in global) {
        global.addEventListener(
          'deviceorientation',
          (e) => {
            if (this.isPointerDown || e.gamma === null || e.beta === null) return;
            const nx = Math.max(-1, Math.min(1, e.gamma / 28));
            const ny = Math.max(-1, Math.min(1, (e.beta - 42) / 28));
            this._setLighting(0.5 + nx * 0.38, 0.5 + ny * 0.34, 2.4);
          },
          { passive: true }
        );
      }
    }

    _setLighting(rx, ry, maxDeg) {
      if (this.reducedMotion || !this.ticket) return;
      const cx = Math.max(0, Math.min(1, rx));
      const cy = Math.max(0, Math.min(1, ry));
      const nx = (cx - 0.5) * 2;
      const ny = (cy - 0.5) * 2;
      this.ticket.style.setProperty('--tilt-y', `${(nx * maxDeg).toFixed(2)}deg`);
      this.ticket.style.setProperty('--tilt-x', `${(-ny * maxDeg * 0.85).toFixed(2)}deg`);
      this.ticket.style.setProperty('--light-x', `${(cx * 100).toFixed(1)}%`);
      this.ticket.style.setProperty('--light-y', `${(cy * 100).toFixed(1)}%`);
      this.ticket.style.setProperty('--shadow-x', `${(-nx * 10).toFixed(1)}px`);
      this.ticket.style.setProperty('--shadow-y', `${(22 - ny * 7).toFixed(1)}px`);
    }

    _bindEvents() {
      const c = this.canvas;

      c.addEventListener('pointerdown', (e) => {
        if (this.revealed) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

        this.isPointerDown = true;
        this.activePointerId = e.pointerId;
        this.activePointerType = e.pointerType || 'mouse';
        if (this.ticket) this.ticket.classList.add('is-pressing');
        try {
          c.setPointerCapture(e.pointerId);
        } catch (_) {}

        const pt = this._getLocalPoint(e);
        this.lastPoint = pt;
        this._updateReticle(pt, true, e.pointerType !== 'touch');
        this._scratchSegment(pt, pt, e.clientX, e.clientY, 16, this.activePointerType);
        this.audio.updateScratch(18);
        if (this.haptics) this.haptics.scratchStart();
      });

      c.addEventListener('pointermove', (e) => {
        if (this.revealed) return;
        const pt = this._getLocalPoint(e);

        if (e.pointerType !== 'touch') {
          this._updateReticle(pt, this.isPointerDown, true);
        }

        if (!this.isPointerDown || e.pointerId !== this.activePointerId) return;

        const prev = this.lastPoint || pt;
        const dx = pt.x - prev.x;
        const dy = pt.y - prev.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.5) {
          this._scratchSegment(prev, pt, e.clientX, e.clientY, dist, this.activePointerType);
          this.audio.updateScratch(dist);
          if (this.haptics) this.haptics.scratchMove(dist);
          this._applyMicroTilt(pt);
          this.lastPoint = pt;
        }
      });

      const endStroke = (e) => {
        if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
        this.isPointerDown = false;
        this.activePointerId = null;
        this.lastPoint = null;
        if (this.ticket) this.ticket.classList.remove('is-pressing');
        this.audio.stopScratch();
        if (this.haptics) this.haptics.scratchEnd();
        this._resetTilt();
        if (this.reticle) {
          this.reticle.classList.remove('is-pressing');
          if (e.pointerType === 'touch') {
            this.reticle.classList.remove('is-visible');
          }
        }
      };

      c.addEventListener('pointerup', endStroke);
      c.addEventListener('pointercancel', endStroke);

      // Direct native TouchEvent hooks for iOS Safari Taptic Engine activation during scratch
      let lastTouch = null;
      c.addEventListener(
        'touchstart',
        (e) => {
          if (this.revealed || !e.touches.length) return;
          const t = e.touches[0];
          lastTouch = { x: t.clientX, y: t.clientY };
          if (this.haptics) this.haptics.scratchStart();
        },
        { passive: true }
      );
      c.addEventListener(
        'touchmove',
        (e) => {
          if (this.revealed || !e.touches.length || !lastTouch) return;
          const t = e.touches[0];
          const dist = Math.hypot(t.clientX - lastTouch.x, t.clientY - lastTouch.y);
          lastTouch = { x: t.clientX, y: t.clientY };
          if (dist > 1 && this.haptics) {
            this.haptics.scratchMove(dist);
          }
        },
        { passive: true }
      );
      c.addEventListener(
        'touchend',
        () => {
          lastTouch = null;
          if (!this.revealed && this.haptics) this.haptics.scratchEnd();
        },
        { passive: true }
      );

      c.addEventListener('pointerleave', () => {
        if (!this.isPointerDown && this.reticle) {
          this.reticle.classList.remove('is-visible', 'is-pressing');
        }
      });

      // Handle viewport resize cleanly without wiping already-revealed state
      let resizeRaf = null;
      global.addEventListener('resize', () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          if (!this.revealed) {
            this._sizeCanvas();
            this._paintFoil();
            // Restore erased regions approximately from grid
            this._replayGridErase();
          }
        });
      });
    }

    _sizeCanvas() {
      const rect = this.slot.getBoundingClientRect();
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = Math.max(10, Math.round(rect.width));
      this.height = Math.max(10, Math.round(rect.height));
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _paintFoil() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);

      // 1. Multi-tone metallic silver-pewter brushed latex base
      const grad = ctx.createLinearGradient(0, 0, w, h * 0.85);
      grad.addColorStop(0.0, '#c2c6ce');
      grad.addColorStop(0.18, '#e1e4ea');
      grad.addColorStop(0.38, '#a4aab4');
      grad.addColorStop(0.58, '#d9dde4');
      grad.addColorStop(0.78, '#aeb4be');
      grad.addColorStop(1.0, '#c8ccd4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 2. Fine brushed aluminum horizontal hairlines
      ctx.save();
      for (let y = 0; y < h; y += 2) {
        const a = 0.025 + Math.random() * 0.045;
        ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(28,32,38,${a * 0.8})`;
        ctx.fillRect(0, y, w, 1);
      }
      ctx.restore();

      // 3. Diagonal satin foil security sheen stripes
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = Math.max(6, h * 0.095);
      const step = Math.max(24, w * 0.088);
      for (let x = -h; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.72, h);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Tactile metallic latex stipple speckles
      ctx.save();
      for (let i = 0; i < 640; i++) {
        const gx = Math.random() * w;
        const gy = Math.random() * h;
        const alpha = 0.045 + Math.random() * 0.1;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(34,38,46,${alpha})`;
        ctx.fillRect(gx, gy, 1.4 + Math.random() * 1.8, 1.2);
      }
      ctx.restore();

      // 5. Subtle embossed ZZZ foil watermark
      ctx.save();
      ctx.fillStyle = 'rgba(38, 42, 50, 0.27)';
      ctx.font = `900 ${Math.max(12, Math.round(h * 0.21))}px "Russo One", "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SCRATCH · 刮开涂层', w / 2, h / 2 + 1.2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillText('SCRATCH · 刮开涂层', w / 2, h / 2);
      ctx.restore();

      // 6. Crisp recessed top shadow + bottom highlight lip
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fillRect(0, 0, w, 2);
      ctx.restore();
    }

    _replayGridErase() {
      const ctx = this.ctx;
      const cw = this.width / this.cols;
      const ch = this.height / this.rows;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r * this.cols + c]) {
            ctx.beginPath();
            ctx.arc((c + 0.5) * cw, (r + 0.5) * ch, Math.max(cw, ch) * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    _getLocalPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }

    _updateReticle(pt, pressing, visible) {
      if (!this.reticle) return;
      if (visible) {
        this.reticle.classList.add('is-visible');
      } else {
        this.reticle.classList.remove('is-visible');
      }
      this.reticle.classList.toggle('is-pressing', Boolean(pressing));
      const scale = pressing ? 0.86 : 1;
      this.reticle.style.transform = `translate3d(${pt.x - 17}px, ${pt.y - 17}px, 0) scale(${scale})`;
    }

    _applyMicroTilt(pt) {
      if (this.reducedMotion || !this.ticket) return;
      const rx = 0.2 + (pt.x / this.width) * 0.6;
      const ry = 0.44 + (pt.y / this.height) * 0.32;
      this._setLighting(rx, ry, 3.2);
    }

    _resetTilt() {
      if (!this.ticket) return;
      this.ticket.style.setProperty('--tilt-x', '0deg');
      this.ticket.style.setProperty('--tilt-y', '0deg');
      this.ticket.style.setProperty('--light-x', '32%');
      this.ticket.style.setProperty('--light-y', '24%');
      this.ticket.style.setProperty('--shadow-x', '0px');
      this.ticket.style.setProperty('--shadow-y', '22px');
    }

    _scratchSegment(p1, p2, clientX, clientY, dist, pointerType = 'mouse') {
      const ctx = this.ctx;
      const baseRadius = Math.max(15, Math.min(25, this.height * 0.195));
      const radius = pointerType === 'touch' ? baseRadius * 1.24 : baseRadius;
      const steps = Math.max(1, Math.ceil(dist / 4.5));

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = p1.x + (p2.x - p1.x) * t;
        const y = p1.y + (p2.y - p1.y) * t;

        // Main coin contact oval + subtle ragged edge dabs for organic scraped edges
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.86, -0.35, 0, Math.PI * 2);
        ctx.fill();

        for (let k = 0; k < 3; k++) {
          const ang = Math.random() * Math.PI * 2;
          const off = radius * (0.45 + Math.random() * 0.4);
          ctx.beginPath();
          ctx.arc(x + Math.cos(ang) * off, y + Math.sin(ang) * off, radius * (0.28 + Math.random() * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }

        this._markCoverage(x, y, radius * 0.92);
      }
      ctx.restore();

      // Emit metallic foil crumbs along stroke velocity
      const vx = p2.x - p1.x;
      const vy = p2.y - p1.y;
      const flakeCount = dist > 10 ? 5 : 2;
      this.particles.emitFoilFlakes(clientX, clientY, vx, vy, flakeCount);

      const ratio = this.scratchedCells / (this.cols * this.rows);
      if (typeof this.onProgress === 'function') {
        this.onProgress(Math.min(1, ratio / this.revealThreshold));
      }

      if (ratio >= this.revealThreshold && !this.revealed) {
        this.revealAll();
      }
    }

    _markCoverage(x, y, radius) {
      const cw = this.width / this.cols;
      const ch = this.height / this.rows;
      const minC = Math.max(0, Math.floor((x - radius) / cw));
      const maxC = Math.min(this.cols - 1, Math.floor((x + radius) / cw));
      const minR = Math.max(0, Math.floor((y - radius) / ch));
      const maxR = Math.min(this.rows - 1, Math.floor((y + radius) / ch));
      const rSq = radius * radius;

      for (let r = minR; r <= maxR; r++) {
        const cy = (r + 0.5) * ch;
        for (let c = minC; c <= maxC; c++) {
          const idx = r * this.cols + c;
          if (this.grid[idx]) continue;
          const cx = (c + 0.5) * cw;
          const dx = cx - x;
          const dy = cy - y;
          if (dx * dx + dy * dy <= rSq) {
            this.grid[idx] = 1;
            this.scratchedCells++;
          }
        }
      }
    }

    revealAll() {
      if (this.revealed) return;
      this.revealed = true;
      this.isPointerDown = false;
      this.activePointerId = null;
      this.audio.stopScratch();
      this._resetTilt();

      if (this.reticle) {
        this.reticle.classList.remove('is-visible', 'is-pressing');
      }

      // Sweep remaining silver flakes off the strip
      const rect = this.slot.getBoundingClientRect();
      for (let i = 0; i < 6; i++) {
        const fx = rect.left + (rect.width * (i + 0.5)) / 6;
        const fy = rect.top + rect.height * (0.3 + Math.random() * 0.4);
        this.particles.emitFoilFlakes(fx, fy, (Math.random() - 0.5) * 14, -6 - Math.random() * 6, 4);
      }

      this.canvas.classList.add('is-cleared');
      if (typeof this.onProgress === 'function') {
        this.onProgress(1);
      }
      if (typeof this.onReveal === 'function') {
        this.onReveal(rect);
      }
    }

    reset() {
      this.revealed = false;
      this.isPointerDown = false;
      this.activePointerId = null;
      this.lastPoint = null;
      this.grid.fill(0);
      this.scratchedCells = 0;
      this._resetTilt();

      this.canvas.classList.remove('is-cleared');
      this._sizeCanvas();
      this._paintFoil();

      if (typeof this.onProgress === 'function') {
        this.onProgress(0);
      }
    }
  }

  ZZZ.ParticleSystem = ParticleSystem;
  ZZZ.ScratchSurface = ScratchSurface;
})(window);
