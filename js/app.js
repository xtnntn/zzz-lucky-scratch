/* ==========================================================================
   ZZZ Lucky Scratch Card - Game Loop, Prize Pool, Stats & Interactions
   ========================================================================== */

(function (global) {
  'use strict';

  const ZZZ = (global.ZZZScratch = global.ZZZScratch || {});
  const STORAGE_KEY = 'zzz_lucky_scratch_stats_v1';

  /* Authentic 5 patterns & 8 reward outcomes from ZZZ Howl's Newsstand */
  const PATTERNS = [
    {
      id: 'bones',
      name: '三根骨头',
      rewardsLabel: '2888 丁尼',
      isGold: false,
    },
    {
      id: 'bowls',
      name: '三个狗碗',
      rewardsLabel: '5888 丁尼',
      isGold: false,
    },
    {
      id: 'meat',
      name: '三大肉排',
      rewardsLabel: '8888 / 12888 丁尼<br/>或 10 菲林',
      isGold: false,
    },
    {
      id: 'howl',
      name: '三嗷呜笑脸',
      rewardsLabel: '20 / 40 菲林',
      isGold: false,
    },
    {
      id: 'poop',
      name: '三个金便便',
      rewardsLabel: '60 菲林（头奖）',
      isGold: true,
    },
  ];

  const PRIZE_POOL = [
    { pattern: 'bones', currency: 'denny', amount: 2888, weight: 34.0, tag: '三根骨头 · 小确幸' },
    { pattern: 'bowls', currency: 'denny', amount: 5888, weight: 25.0, tag: '三个狗碗 · 汪汪加餐' },
    { pattern: 'meat', currency: 'denny', amount: 8888, weight: 14.0, tag: '三大肉排 · 丰盛大餐' },
    { pattern: 'meat', currency: 'denny', amount: 12888, weight: 8.0, tag: '三大肉排 · 超级大丰收' },
    { pattern: 'meat', currency: 'poly', amount: 10, weight: 8.0, tag: '三大肉排 · 惊喜菲林' },
    { pattern: 'howl', currency: 'poly', amount: 20, weight: 5.5, tag: '三嗷呜笑脸 · 好运连连' },
    { pattern: 'howl', currency: 'poly', amount: 40, weight: 3.5, tag: '三嗷呜笑脸 · 旺财暴击' },
    { pattern: 'poop', currency: 'poly', amount: 60, weight: 2.0, tag: '三个金便便 · 欧皇头奖', isJackpot: true },
  ];

  const TOTAL_WEIGHT = PRIZE_POOL.reduce((acc, item) => acc + item.weight, 0);

  function drawPrize() {
    let r = Math.random() * TOTAL_WEIGHT;
    for (const entry of PRIZE_POOL) {
      r -= entry.weight;
      if (r <= 0) return entry;
    }
    return PRIZE_POOL[0];
  }

  function defaultStats() {
    return {
      denny: 0,
      poly: 0,
      count: 0,
      soundEnabled: true,
      hapticsEnabled: true,
      hits: { bones: 0, bowls: 0, meat: 0, howl: 0, poop: 0 },
    };
  }

  function loadStats() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultStats();
      const parsed = JSON.parse(raw);
      return {
        denny: Number(parsed.denny) || 0,
        poly: Number(parsed.poly) || 0,
        count: Number(parsed.count) || 0,
        soundEnabled: parsed.soundEnabled !== false,
        hapticsEnabled: parsed.hapticsEnabled !== false,
        hits: Object.assign({ bones: 0, bowls: 0, meat: 0, howl: 0, poop: 0 }, parsed.hits || {}),
      };
    } catch (_) {
      return defaultStats();
    }
  }

  function saveStats(stats) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (_) {}
  }

  /* Smooth rolling counter helper */
  function animateCounter(el, from, to, duration = 420) {
    const start = performance.now();
    const diff = to - from;
    if (diff === 0) {
      el.textContent = to.toLocaleString('en-US');
      return;
    }
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      // Expo ease-out
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(from + diff * eased);
      el.textContent = val.toLocaleString('en-US');
      if (p < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }

  function init() {
    const dom = {
      scenePhoto: document.getElementById('scene-photo'),
      fxCanvas: document.getElementById('fx-canvas'),
      hudDennyIcon: document.getElementById('hud-denny-icon'),
      hudPolyIcon: document.getElementById('hud-poly-icon'),
      statDenny: document.getElementById('stat-denny'),
      statPoly: document.getElementById('stat-poly'),
      statCount: document.getElementById('stat-count'),
      btnHaptic: document.getElementById('btn-haptic'),
      btnSound: document.getElementById('btn-sound'),
      btnReset: document.getElementById('btn-reset'),
      ticket: document.getElementById('ticket'),
      ticketShellImg: document.getElementById('ticket-shell-img'),
      ticketWordmark: document.getElementById('ticket-wordmark'),
      ticketStamp: document.getElementById('ticket-stamp'),
      scratchSlot: document.getElementById('scratch-slot'),
      prizeBackdrop: document.getElementById('prize-backdrop'),
      prizeArt: document.getElementById('prize-art'),
      scratchCanvas: document.getElementById('scratch-canvas'),
      scratchReticle: document.getElementById('scratch-reticle'),
      dockScratching: document.getElementById('dock-scratching'),
      scratchPct: document.getElementById('scratch-pct'),
      progressFill: document.getElementById('progress-fill'),
      btnQuickReveal: document.getElementById('btn-quick-reveal'),
      dockRevealed: document.getElementById('dock-revealed'),
      rewardTierPill: document.getElementById('reward-tier-pill'),
      rewardAmount: document.getElementById('reward-amount'),
      rewardCurrencyIcon: document.getElementById('reward-currency-icon'),
      btnNext: document.getElementById('btn-next'),
      btnGuide: document.getElementById('btn-guide'),
      guideSummary: document.getElementById('guide-summary'),
      prizeGuideWrap: document.getElementById('prize-guide-wrap'),
      guideList: document.getElementById('guide-list'),
    };

    let stats = loadStats();
    let currentPrize = null;
    let isDealing = false;
    let resetConfirmTimer = null;

    // Render static ticket chrome
    dom.ticketWordmark.innerHTML = ZZZ.assets.SVG.wordmark;
    dom.ticketStamp.innerHTML = ZZZ.assets.SVG.stamp;

    const refreshAssetSlots = () => {
      dom.hudDennyIcon.innerHTML = ZZZ.assets.renderCurrencyIcon('denny');
      dom.hudPolyIcon.innerHTML = ZZZ.assets.renderCurrencyIcon('poly');

      if (ZZZ.assets.customImages.cardFrame) {
        dom.ticketShellImg.src = ZZZ.assets.customImages.cardFrame;
        dom.ticket.classList.add('is-photo-card');
      } else {
        dom.ticket.classList.remove('is-photo-card');
      }

      if (ZZZ.assets.customImages.bg) {
        dom.scenePhoto.style.backgroundImage = `url("${ZZZ.assets.customImages.bg}")`;
        dom.scenePhoto.classList.add('is-loaded');
      }

      if (currentPrize) {
        dom.prizeArt.innerHTML = ZZZ.assets.renderPrizeArt(currentPrize.pattern);
        dom.rewardCurrencyIcon.innerHTML = ZZZ.assets.renderCurrencyIcon(currentPrize.currency);
      }

      renderGuide();
    };

    const syncStatsUI = (animated = false, prevStats = null) => {
      if (animated && prevStats) {
        animateCounter(dom.statDenny, prevStats.denny, stats.denny, 460);
        animateCounter(dom.statPoly, prevStats.poly, stats.poly, 460);
        dom.statCount.textContent = stats.count.toLocaleString('en-US');

        const bumpedPill =
          stats.poly > prevStats.poly
            ? dom.statPoly.closest('.stat-pill')
            : dom.statDenny.closest('.stat-pill');
        if (bumpedPill) {
          bumpedPill.classList.remove('is-bumping');
          void bumpedPill.offsetWidth;
          bumpedPill.classList.add('is-bumping');
          setTimeout(() => bumpedPill.classList.remove('is-bumping'), 260);
        }
      } else {
        dom.statDenny.textContent = stats.denny.toLocaleString('en-US');
        dom.statPoly.textContent = stats.poly.toLocaleString('en-US');
        dom.statCount.textContent = stats.count.toLocaleString('en-US');
      }

      dom.btnSound.setAttribute('aria-pressed', String(stats.soundEnabled));
      ZZZ.audio.setEnabled(stats.soundEnabled);
      if (dom.btnHaptic) {
        dom.btnHaptic.setAttribute('aria-pressed', String(stats.hapticsEnabled));
      }
      if (ZZZ.haptics) {
        ZZZ.haptics.setEnabled(stats.hapticsEnabled);
      }
      renderGuide();
    };

    const renderGuide = () => {
      let unlockedCount = 0;
      const html = PATTERNS.map((pat) => {
        const hits = stats.hits[pat.id] || 0;
        if (hits > 0) unlockedCount++;
        const classes = ['guide-item'];
        if (hits > 0) classes.push('is-unlocked');
        if (pat.isGold) classes.push('is-gold');
        return `
          <li class="${classes.join(' ')}">
            <div class="guide-thumb">${ZZZ.assets.renderPrizeArt(pat.id)}</div>
            <div class="guide-meta">
              <span class="guide-name">${pat.name}</span>
              <span class="guide-hits">×${hits}</span>
            </div>
            <div class="guide-rewards">${pat.rewardsLabel}</div>
          </li>
        `;
      }).join('');

      dom.guideList.innerHTML = html;
      dom.guideSummary.textContent = `${unlockedCount} / ${PATTERNS.length} 图案`;
    };

    // Initialize particle overlay & scratch surface
    const particles = new ZZZ.ParticleSystem(dom.fxCanvas);

    const scratchSurface = new ZZZ.ScratchSurface({
      canvas: dom.scratchCanvas,
      slot: dom.scratchSlot,
      ticket: dom.ticket,
      reticle: dom.scratchReticle,
      particles,
      audio: ZZZ.audio,
      haptics: ZZZ.haptics,
      onProgress: (ratio) => {
        const pct = Math.min(100, Math.round(ratio * 100));
        dom.scratchPct.textContent = `${pct}%`;
        dom.progressFill.style.transform = `scaleX(${Math.min(1, ratio).toFixed(3)})`;
      },
      onReveal: (slotRect) => {
        handleReveal(slotRect);
      },
    });

    function prepareCard() {
      currentPrize = drawPrize();
      const isGold = currentPrize.pattern === 'poop';

      dom.ticket.classList.remove('is-jackpot');
      dom.prizeBackdrop.classList.toggle('is-gold', isGold);
      dom.prizeBackdrop.classList.remove('is-shimmering');
      dom.prizeArt.innerHTML = ZZZ.assets.renderPrizeArt(currentPrize.pattern);

      // Reset dock back to scratching state
      dom.dockRevealed.hidden = true;
      dom.dockRevealed.classList.remove('is-poly', 'is-jackpot');
      dom.dockScratching.hidden = false;

      scratchSurface.reset();
    }

    function handleReveal(slotRect) {
      if (!currentPrize) return;

      const prev = { ...stats };
      stats.count += 1;
      if (currentPrize.currency === 'poly') {
        stats.poly += currentPrize.amount;
      } else {
        stats.denny += currentPrize.amount;
      }
      stats.hits[currentPrize.pattern] = (stats.hits[currentPrize.pattern] || 0) + 1;
      saveStats(stats);
      syncStatsUI(true, prev);

      // Visual sheen + particle burst + sound
      dom.prizeBackdrop.classList.remove('is-shimmering');
      void dom.prizeBackdrop.offsetWidth;
      dom.prizeBackdrop.classList.add('is-shimmering');

      if (currentPrize.isJackpot) {
        dom.ticket.classList.add('is-jackpot');
      }

      const burstMode = currentPrize.isJackpot
        ? 'jackpot'
        : currentPrize.currency === 'poly'
        ? 'poly'
        : 'denny';

      particles.emitWinBurst(slotRect, burstMode);
      ZZZ.audio.playReveal(currentPrize.currency, Boolean(currentPrize.isJackpot));
      if (ZZZ.haptics) {
        ZZZ.haptics.reveal(currentPrize.currency, Boolean(currentPrize.isJackpot));
      }

      // Reveal reward readout right below the card
      dom.rewardTierPill.textContent = currentPrize.tag;
      dom.rewardAmount.textContent = currentPrize.amount.toLocaleString('en-US');
      dom.rewardCurrencyIcon.innerHTML = ZZZ.assets.renderCurrencyIcon(currentPrize.currency);

      dom.dockRevealed.classList.toggle('is-poly', currentPrize.currency === 'poly');
      dom.dockRevealed.classList.toggle('is-jackpot', Boolean(currentPrize.isJackpot));
      dom.dockScratching.hidden = true;
      dom.dockRevealed.hidden = false;
    }

    function dealNextCard(instant = false) {
      if (isDealing) return;
      isDealing = true;
      ZZZ.audio.playDeal();
      if (ZZZ.haptics) ZZZ.haptics.deal();

      if (instant || global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        prepareCard();
        isDealing = false;
        return;
      }

      dom.ticket.classList.add('is-leaving');
      setTimeout(() => {
        dom.ticket.classList.remove('is-leaving');
        dom.ticket.classList.add('is-entering');
        prepareCard();
        // Force style flush so enter transition plays smoothly
        void dom.ticket.offsetWidth;
        requestAnimationFrame(() => {
          dom.ticket.classList.remove('is-entering');
          setTimeout(() => {
            isDealing = false;
          }, 210);
        });
      }, 165);
    }

    // Button listeners
    dom.btnQuickReveal.addEventListener('click', () => {
      if (!scratchSurface.revealed) {
        if (ZZZ.haptics) ZZZ.haptics.tap();
        scratchSurface.revealAll();
      }
    });

    dom.btnNext.addEventListener('click', () => {
      dealNextCard(false);
    });

    if (dom.btnHaptic) {
      dom.btnHaptic.addEventListener('click', () => {
        stats.hapticsEnabled = !stats.hapticsEnabled;
        saveStats(stats);
        syncStatsUI(false);
        if (stats.hapticsEnabled && ZZZ.haptics) {
          ZZZ.haptics.testPulse();
        }
      });
    }

    // Bind real-tap iOS switch overlays onto key buttons for iOS 26.5+ Taptic Engine support
    if (ZZZ.haptics) {
      ZZZ.haptics.attachIOSTapTarget(dom.btnQuickReveal);
      ZZZ.haptics.attachIOSTapTarget(dom.btnNext);
      ZZZ.haptics.attachIOSTapTarget(dom.btnHaptic);
      ZZZ.haptics.attachIOSTapTarget(dom.btnGuide);
    }

    dom.btnSound.addEventListener('click', () => {
      stats.soundEnabled = !stats.soundEnabled;
      saveStats(stats);
      syncStatsUI(false);
      if (ZZZ.haptics) ZZZ.haptics.tap();
      if (stats.soundEnabled) {
        ZZZ.audio.playDeal();
      }
    });

    // Two-step confirm-in-place Reset Stats
    dom.btnReset.addEventListener('click', () => {
      if (ZZZ.haptics) ZZZ.haptics.tap();
      if (!dom.btnReset.classList.contains('is-confirming')) {
        dom.btnReset.classList.add('is-confirming');
        dom.btnReset.setAttribute('aria-label', '再次点击确认清零所有累计战绩');
        resetConfirmTimer = setTimeout(() => {
          dom.btnReset.classList.remove('is-confirming');
          dom.btnReset.setAttribute('aria-label', '清空累计战绩');
        }, 3000);
        return;
      }

      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      dom.btnReset.classList.remove('is-confirming');
      dom.btnReset.setAttribute('aria-label', '清空累计战绩');

      const keepSound = stats.soundEnabled;
      const keepHaptics = stats.hapticsEnabled;
      stats = defaultStats();
      stats.soundEnabled = keepSound;
      stats.hapticsEnabled = keepHaptics;
      saveStats(stats);
      syncStatsUI(false);
    });

    // Expandable 5-tier collection drawer
    dom.btnGuide.addEventListener('click', () => {
      if (ZZZ.haptics) ZZZ.haptics.tap();
      const open = dom.prizeGuideWrap.getAttribute('data-open') === 'true';
      const next = !open;
      dom.prizeGuideWrap.setAttribute('data-open', String(next));
      dom.btnGuide.setAttribute('aria-expanded', String(next));
    });

    // Keyboard shortcuts (instant response for high-frequency keyboard use)
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const key = e.key.toLowerCase();
      if ((key === ' ' || key === 'enter') && scratchSurface.revealed) {
        e.preventDefault();
        dealNextCard(true);
      } else if (key === 'r' && !scratchSurface.revealed) {
        e.preventDefault();
        scratchSurface.revealAll();
      } else if (key === 'm') {
        e.preventDefault();
        dom.btnSound.click();
      } else if (key === 'v' && dom.btnHaptic) {
        e.preventDefault();
        dom.btnHaptic.click();
      }
    });

    // Boot sequence
    refreshAssetSlots();
    syncStatsUI(false);
    prepareCard();
    ZZZ.assets.probeCustomAssets(refreshAssetSlots);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
