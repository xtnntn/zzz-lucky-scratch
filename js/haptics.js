/* ==========================================================================
   ZZZ Lucky Scratch Card - Cross-Platform Haptic Feedback Engine
   - Android Chrome / Edge / Firefox: motor-calibrated navigator.vibrate()
     (uses >=16ms pulses & >=75ms spacing so ERM/LRA motors cleanly spin up)
   - iOS Safari 17.4–26.4: <label><input type="checkbox" switch></label> trigger
   - iOS Safari 26.5+: transparent real-tap <label> switch overlay on key CTAs
     (Apple blocked programmatic label.click() in 26.5+; real taps still fire)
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
          'position:fixed;left:0;bottom:0;width:54px;height:34px;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;';

        const input = document.createElement('input');
        input.type = 'checkbox';
        input.id = 'zzz-ios-haptic-switch';
        input.setAttribute('switch', '');
        input.tabIndex = -1;
        // Keep real layout box (NOT display:none) so WebKit synthesizes Taptic Engine feedback
        input.style.cssText = 'width:51px;height:31px;margin:0;';

        const label = document.createElement('label');
        label.htmlFor = input.id;
        label.style.cssText = 'display:block;width:51px;height:31px;';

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

    /* Attach a real-tap transparent iOS switch overlay onto a button (works on iOS 26.5+ too) */
    attachIOSTapTarget(el) {
      if (!this.isIOS || this.hasVibrate || !el || el.dataset.iosHapticBound) return;
      el.dataset.iosHapticBound = '1';
      el.style.position = el.style.position || 'relative';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      input.setAttribute('aria-hidden', 'true');
      input.tabIndex = -1;
      input.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0.001;cursor:pointer;z-index:2;';
      input.addEventListener('click', (e) => {
        // Keep focus & visual button click intact while letting the real switch toggle fire Taptic Engine
        if (!this.enabled && el.id !== 'btn-haptic') {
          e.preventDefault();
        }
      });
      el.appendChild(input);
    }

    _vibrate(pattern) {
      if (!this.enabled) return false;
      if (this.hasVibrate) {
        try {
          return navigator.vibrate(pattern);
        } catch (_) {
          return false;
        }
      }
      if (this.isIOS && this.iosSwitchLabel) {
        try {
          this.iosSwitchLabel.click();
          return true;
        } catch (_) {}
      }
      return false;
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

    testPulse() {
      // Perceptible test confirmation when user toggles haptics ON
      this._vibrate([24, 40, 28]);
    }

    tap() {
      this._vibrate(18);
    }

    scratchStart() {
      if (!this.enabled) return;
      const now = performance.now();
      // Deduplicate when both touchstart and pointerdown fire on the same tap
      if (now - this.lastScratchPulseAt < 35) return;
      this.travelAccumulator = 0;
      this.lastScratchPulseAt = now;
      this._vibrate(18);
    }

    scratchMove(distPx) {
      if (!this.enabled) return;
      this.travelAccumulator += distPx;
      const now = performance.now();
      // Keep >=65-75ms spacing so Android motors spin up cleanly and iOS ticks feel rhythmic
      const minInterval = this.isIOS ? 65 : distPx > 18 ? 72 : 95;
      const minTravel = this.isIOS ? 18 : 28;
      if (this.travelAccumulator < minTravel || now - this.lastScratchPulseAt < minInterval) {
        return;
      }

      this.travelAccumulator = 0;
      this.lastScratchPulseAt = now;
      this._vibrate(distPx > 20 ? 22 : 16);
    }

    scratchEnd() {
      if (this.enabled && this.isIOS && !this.hasVibrate) {
        // Subtle tactile release confirmation on iOS Safari touchend
        this._vibrate(14);
      }
      this.travelAccumulator = 0;
    }

    reveal(currency, isJackpot) {
      if (!this.enabled) return;
      if (this.hasVibrate) {
        if (isJackpot) {
          this._vibrate([40, 45, 45, 45, 55, 55, 90]);
        } else if (currency === 'poly') {
          this._vibrate([30, 40, 35, 40, 60]);
        } else {
          this._vibrate([28, 45, 40]);
        }
      } else if (this.isIOS) {
        this._vibrate(20);
        if (isJackpot) {
          setTimeout(() => this._vibrate(20), 90);
          setTimeout(() => this._vibrate(20), 180);
        } else if (currency === 'poly') {
          setTimeout(() => this._vibrate(20), 95);
        }
      }
    }

    deal() {
      this._vibrate([18, 32, 24]);
    }
  }

  ZZZ.haptics = new HapticsEngine();
})(window);
