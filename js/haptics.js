/* ==========================================================================
   ZZZ Lucky Scratch Card - Dual-Layer Haptic Feedback Engine
   - Android / standard browsers: navigator.vibrate() tactile patterns
   - iOS Safari 17.4+: native Taptic Engine via hidden <input type="checkbox" switch>
   ========================================================================== */

(function (global) {
  'use strict';

  const ZZZ = (global.ZZZScratch = global.ZZZScratch || {});

  class HapticsEngine {
    constructor() {
      this.enabled = true;
      this.hasVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
      this.isIOS =
        typeof navigator !== 'undefined' &&
        (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
          (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

      this.iosSwitchLabel = null;
      this.lastScratchPulseAt = 0;
      this.travelAccumulator = 0;

      if (!this.hasVibrate && this.isIOS) {
        this._mountIOSSwitch();
      }
    }

    _mountIOSSwitch() {
      if (typeof document === 'undefined') return;
      const mount = () => {
        if (this.iosSwitchLabel || !document.body) return;
        const wrap = document.createElement('div');
        wrap.setAttribute('aria-hidden', 'true');
        wrap.style.cssText =
          'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:0;';

        const input = document.createElement('input');
        input.type = 'checkbox';
        input.id = 'zzz-ios-haptic-switch';
        input.setAttribute('switch', '');
        input.tabIndex = -1;

        const label = document.createElement('label');
        label.htmlFor = input.id;

        wrap.appendChild(input);
        wrap.appendChild(label);
        document.body.appendChild(wrap);
        this.iosSwitchLabel = label;
      };

      if (document.body) {
        mount();
      } else {
        document.addEventListener('DOMContentLoaded', mount, { once: true });
      }
    }

    _triggerIOSTick() {
      if (!this.iosSwitchLabel) return;
      try {
        this.iosSwitchLabel.click();
      } catch (_) {}
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled && this.hasVibrate) {
        try {
          navigator.vibrate(0);
        } catch (_) {}
      }
    }

    isSupported() {
      return this.hasVibrate || this.isIOS;
    }

    tap() {
      if (!this.enabled) return;
      if (this.hasVibrate) {
        try {
          navigator.vibrate(8);
        } catch (_) {}
      } else if (this.isIOS) {
        this._triggerIOSTick();
      }
    }

    scratchStart() {
      if (!this.enabled) return;
      this.travelAccumulator = 0;
      this.lastScratchPulseAt = performance.now();
      if (this.hasVibrate) {
        try {
          navigator.vibrate(6);
        } catch (_) {}
      } else if (this.isIOS) {
        this._triggerIOSTick();
      }
    }

    scratchMove(distPx) {
      if (!this.enabled) return;
      this.travelAccumulator += distPx;
      const now = performance.now();
      // Emit crisp gritty micro-pulses proportional to finger travel distance
      const minInterval = distPx > 16 ? 38 : 54;
      if (this.travelAccumulator < 20 || now - this.lastScratchPulseAt < minInterval) {
        return;
      }

      this.travelAccumulator = 0;
      this.lastScratchPulseAt = now;

      if (this.hasVibrate) {
        try {
          const pulse = distPx > 18 ? [6, 14, 5] : 5;
          navigator.vibrate(pulse);
        } catch (_) {}
      } else if (this.isIOS) {
        // Light periodic tick on iOS within active touch gesture
        this._triggerIOSTick();
      }
    }

    scratchEnd() {
      this.travelAccumulator = 0;
    }

    reveal(currency, isJackpot) {
      if (!this.enabled) return;
      if (this.hasVibrate) {
        try {
          if (isJackpot) {
            navigator.vibrate([22, 34, 24, 34, 30, 42, 52]);
          } else if (currency === 'poly') {
            navigator.vibrate([16, 30, 20, 30, 28]);
          } else {
            navigator.vibrate([12, 34, 18]);
          }
        } catch (_) {}
      } else if (this.isIOS) {
        this._triggerIOSTick();
      }
    }

    deal() {
      if (!this.enabled) return;
      if (this.hasVibrate) {
        try {
          navigator.vibrate([7, 22, 10]);
        } catch (_) {}
      } else if (this.isIOS) {
        this._triggerIOSTick();
      }
    }
  }

  ZZZ.haptics = new HapticsEngine();
})(window);
