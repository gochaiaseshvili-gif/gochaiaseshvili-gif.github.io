/**
 * Central AdMob Configuration for New Bubble Shooter (com.iasegstudio.bubbleshooter)
 * Flip IS_TESTING to false before building the Google Play Production release.
 */
(function (global) {
  "use strict";

  // Single master flag:
  // true  = Closed Testing (Google official TEST Ad Unit IDs, minimal non-intrusive ads)
  // false = Production     (Iaseg Studio PROD_AD_UNITS & normal production cooldowns)
  const IS_TESTING = true;

  // Official Google AdMob Android Test Ad Unit IDs
  const TEST_AD_UNITS = {
    appId: "ca-app-pub-3940256099942544~3347511713",
    banner: "ca-app-pub-3940256099942544/6300978111",
    interstitial: "ca-app-pub-3940256099942544/1033173712",
    rewarded: "ca-app-pub-3940256099942544/5224354917"
  };

  // Real AdMob Production Ad Unit IDs (Iaseg Studio: pub-2549275790934026)
  // Replace the slot suffixes below with your created AdMob Unit IDs before Production release.
  const PROD_AD_UNITS = {
    appId: "ca-app-pub-2549275790934026~REPLACE_WITH_APP_ID",
    banner: "ca-app-pub-2549275790934026/REPLACE_WITH_BANNER_ID",
    interstitial: "ca-app-pub-2549275790934026/REPLACE_WITH_INTERSTITIAL_ID",
    rewarded: "ca-app-pub-2549275790934026/REPLACE_WITH_REWARDED_ID"
  };

  const adConfig = {
    IS_TESTING,
    isTesting: IS_TESTING,
    TEST_AD_UNITS,
    PROD_AD_UNITS,
    adUnits: IS_TESTING ? TEST_AD_UNITS : PROD_AD_UNITS,

    // Frequency & safety rules:
    // Closed Testing keeps automatic interstitials off; Production restores 3-min cooldown.
    enableAutoInterstitial: !IS_TESTING,
    interstitialCooldownMs: IS_TESTING ? 300000 : 180000,
    bannerEnabled: true,
    rewardedOptInOnly: true
  };

  global.BubbleAdConfig = adConfig;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = adConfig;
  }
})(typeof window !== "undefined" ? window : globalThis);
