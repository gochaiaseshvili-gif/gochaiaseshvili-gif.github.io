/**
 * AdMob & Google UMP Consent Bridge for New Merge Critters 2048.
 *
 * Uses Official Google Test Ad Unit IDs (isTesting: true) for Closed Testing.
 * Replace with production Ad Unit IDs only at final Google Play release.
 */
(function (global) {
  'use strict';

  const TEST_AD_UNITS = {
    appId: 'ca-app-pub-3940256099942544~3347511713',
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  };

  let soundRef = null;
  let transitionCounter = 0;

  function isNativeAndroid() {
    return Boolean(global.AndroidAds || (global.Capacitor && global.Capacitor.isNativePlatform && global.Capacitor.isNativePlatform()));
  }

  function init(soundManager) {
    soundRef = soundManager || null;
    if (global.AndroidAds && typeof global.AndroidAds.initAds === 'function') {
      try {
        global.AndroidAds.initAds(JSON.stringify({ isTesting: true, units: TEST_AD_UNITS }));
      } catch (_) {
        // Ignore bridge errors
      }
    }
  }

  function suspendAudio() {
    if (soundRef && typeof soundRef.suspend === 'function') {
      soundRef.suspend();
    }
  }

  function resumeAudio() {
    if (soundRef && typeof soundRef.resume === 'function') {
      soundRef.resume();
    }
  }

  /**
   * Shows an interstitial only on explicit user transitions, and only
   * starting from Level 50+ (very minimal ads for closed testers).
   */
  function maybeShowInterstitial(levelNum, onDone) {
    if (typeof levelNum === 'function') {
      onDone = levelNum;
      levelNum = 1;
    }
    if ((Number(levelNum) || 1) < 50) {
      if (onDone) onDone();
      return;
    }

    transitionCounter += 1;
    if (transitionCounter % 3 !== 0) {
      if (onDone) onDone();
      return;
    }

    if (global.AndroidAds && typeof global.AndroidAds.showInterstitial === 'function') {
      suspendAudio();
      global.__onAdClosed = function () {
        resumeAudio();
        global.__onAdClosed = null;
        if (onDone) onDone();
      };
      try {
        global.AndroidAds.showInterstitial(TEST_AD_UNITS.interstitial);
        return;
      } catch (_) {
        resumeAudio();
      }
    }

    // Web / non-native fallback: proceed immediately without blocking gameplay
    if (onDone) onDone();
  }

  /**
   * Shows a Rewarded Ad (uses native Android bridge if present, or a clean
   * 1.2s test-ad simulation in web/closed-testing browser preview).
   */
  function showRewarded(onRewarded, onCancel) {
    suspendAudio();

    if (global.AndroidAds && typeof global.AndroidAds.showRewarded === 'function') {
      let settled = false;
      global.__onRewardedEarned = function () {
        if (settled) return;
        settled = true;
        resumeAudio();
        global.__onRewardedEarned = null;
        global.__onRewardedClosed = null;
        if (onRewarded) onRewarded();
      };
      global.__onRewardedClosed = function () {
        if (settled) return;
        settled = true;
        resumeAudio();
        global.__onRewardedEarned = null;
        global.__onRewardedClosed = null;
        if (onCancel) onCancel();
      };
      try {
        global.AndroidAds.showRewarded(TEST_AD_UNITS.rewarded);
        return;
      } catch (_) {
        global.__onRewardedEarned = null;
        global.__onRewardedClosed = null;
        resumeAudio();
      }
    }

    // Web / Browser Test Ad simulation (isTesting: true)
    setTimeout(() => {
      resumeAudio();
      if (onRewarded) onRewarded();
    }, 600);
  }

  /**
   * Opens Google UMP Privacy Options Form (GDPR / US State Regulations).
   */
  function showPrivacyOptions(onFallbackToast) {
    if (global.AndroidAds && typeof global.AndroidAds.showPrivacyOptionsForm === 'function') {
      try {
        global.AndroidAds.showPrivacyOptionsForm();
        return true;
      } catch (_) {
        // Fall through to toast
      }
    }
    if (onFallbackToast) onFallbackToast();
    return false;
  }

  global.AdsManager = {
    TEST_AD_UNITS,
    isNativeAndroid,
    init,
    maybeShowInterstitial,
    showRewarded,
    showPrivacyOptions,
  };
})(window);
