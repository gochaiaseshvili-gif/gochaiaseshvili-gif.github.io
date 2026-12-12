(function (global) {
  'use strict';

  /**
   * AdMob & UMP Privacy Hook Interface for Capacitor Android Integration.
   *
   * Replace the fallback dev-mode promises with your Capacitor AdMob plugin calls
   * (e.g., @capacitor-community/admob or a custom @JavascriptInterface AndroidBridge)
   * using Google Test Ad Unit IDs during closed testing and production IDs at launch.
   */
  const AdMobHooks = {
    // Closed-testing pacing: fewer ads so testers can play comfortably
    IS_CLOSED_TESTING: true,
    _lastInterstitialAt: 0,

    // Official Google Test Ad Unit IDs (Android)
    TEST_IDS: {
      banner: 'ca-app-pub-3940256099942544/6300978111',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917'
    },

    /**
     * Hook: Watch Rewarded Ad for +1 Hint
     * @returns {Promise<{rewarded: boolean, amount: number}>}
     */
    async watchAdForHint() {
      if (global.SoundFX) global.SoundFX.suspendForExternal();
      try {
        if (global.AndroidAdBridge && typeof global.AndroidAdBridge.showRewardedHint === 'function') {
          const ok = await global.AndroidAdBridge.showRewardedHint();
          return { rewarded: Boolean(ok), amount: ok ? 1 : 0 };
        }
        // Web / Preview fallback hook
        await new Promise((resolve) => setTimeout(resolve, 450));
        return { rewarded: true, amount: 1 };
      } finally {
        if (global.SoundFX) global.SoundFX.resumeFromExternal();
      }
    },

    /**
     * Hook: Watch Rewarded Ad for +1 Red Paint
     * @returns {Promise<{rewarded: boolean, amount: number}>}
     */
    async watchAdForPaint() {
      if (global.SoundFX) global.SoundFX.suspendForExternal();
      try {
        if (global.AndroidAdBridge && typeof global.AndroidAdBridge.showRewardedPaint === 'function') {
          const ok = await global.AndroidAdBridge.showRewardedPaint();
          return { rewarded: Boolean(ok), amount: ok ? 1 : 0 };
        }
        await new Promise((resolve) => setTimeout(resolve, 450));
        return { rewarded: true, amount: 1 };
      } finally {
        if (global.SoundFX) global.SoundFX.resumeFromExternal();
      }
    },

    /**
     * Hook: Watch Rewarded Ad to Revive (+1 Heart)
     * @returns {Promise<{rewarded: boolean, hearts: number}>}
     */
    async watchAdForRevive() {
      if (global.SoundFX) global.SoundFX.suspendForExternal();
      try {
        if (global.AndroidAdBridge && typeof global.AndroidAdBridge.showRewardedRevive === 'function') {
          const ok = await global.AndroidAdBridge.showRewardedRevive();
          return { rewarded: Boolean(ok), hearts: ok ? 1 : 0 };
        }
        // Web / Preview fallback hook
        await new Promise((resolve) => setTimeout(resolve, 450));
        return { rewarded: true, hearts: 1 };
      } finally {
        if (global.SoundFX) global.SoundFX.resumeFromExternal();
      }
    },

    /**
     * Hook: Show Interstitial Ad on explicit user transition (Next Level / Play Again)
     * Minimalist pacing: zero interstitials for the first 50 levels; after Level 50,
     * only every 10th level with at least a 3-minute (180s) cooldown.
     */
    async showInterstitialOnTransition(levelJustCompleted) {
      if (!levelJustCompleted || levelJustCompleted <= 50) return false;
      const everyN = 10;
      const cooldownMs = 180000;

      if (levelJustCompleted % everyN !== 0) return false;
      const now = Date.now();
      if (now - this._lastInterstitialAt < cooldownMs) return false;

      if (global.SoundFX) global.SoundFX.suspendForExternal();
      try {
        if (global.AndroidAdBridge && typeof global.AndroidAdBridge.showInterstitial === 'function') {
          const shown = Boolean(await global.AndroidAdBridge.showInterstitial());
          if (shown) this._lastInterstitialAt = Date.now();
          return shown;
        }
        return false;
      } finally {
        if (global.SoundFX) global.SoundFX.resumeFromExternal();
      }
    },

    /**
     * Hook: Open Google UMP Privacy Options Form from Settings
     */
    async showPrivacyOptionsForm() {
      if (global.AndroidAdBridge && typeof global.AndroidAdBridge.showPrivacyOptionsForm === 'function') {
        await global.AndroidAdBridge.showPrivacyOptionsForm();
        return true;
      }
      return false;
    }
  };

  global.AdMobHooks = AdMobHooks;
})(window);
