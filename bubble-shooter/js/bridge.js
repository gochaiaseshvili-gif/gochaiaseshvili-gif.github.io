/**
 * Android Studio WebView Bridge Hooks (com.iasegstudio.bubbleshooter)
 * Safely invokes optional native methods exposed via:
 *   webView.addJavascriptInterface(AndroidBridge(this), "AndroidBridge")
 * Includes Rewarded Ad request/callback flow with local browser preview fallback.
 */
(function (global) {
  "use strict";

  const PACKAGE_ID = "com.iasegstudio.bubbleshooter";
  let pendingRewardCallback = null;
  let lastInterstitialAt = 0;

  function getAdConfig() {
    return global.BubbleAdConfig || {
      IS_TESTING: true,
      isTesting: true,
      enableAutoInterstitial: false,
      interstitialCooldownMs: 300000,
      bannerEnabled: true,
      rewardedOptInOnly: true
    };
  }

  function safeCall(methodName, arg) {
    try {
      const bridge = global.AndroidBridge;
      if (bridge && typeof bridge[methodName] === "function") {
        if (typeof arg !== "undefined") {
          bridge[methodName](arg);
        } else {
          bridge[methodName]();
        }
        return true;
      }
    } catch (_err) {
      // Ignore native bridge errors
    }
    return false;
  }

  function webVibrate(pattern) {
    try {
      if (global.navigator && typeof global.navigator.vibrate === "function") {
        global.navigator.vibrate(pattern);
      }
    } catch (_err) {
      // Ignore unsupported vibration API
    }
  }

  const NativeBridge = {
    packageId: PACKAGE_ID,

    onBubblePop() {
      if (!safeCall("onBubblePop")) {
        webVibrate(14);
      }
    },

    onCombo() {
      if (!safeCall("onCombo")) {
        webVibrate([18, 28, 22]);
      }
    },

    onStageClear() {
      try {
        const cfg = getAdConfig();
        if (!cfg.enableAutoInterstitial) return;
        const now = Date.now();
        if (now - lastInterstitialAt < cfg.interstitialCooldownMs) return;
        if (safeCall("onStageClear")) {
          lastInterstitialAt = now;
        }
      } catch (_err) {
        // Fail silently when offline or bridge unavailable
      }
    },

    onGameOver() {
      try {
        const cfg = getAdConfig();
        if (!cfg.enableAutoInterstitial) return;
        const now = Date.now();
        if (now - lastInterstitialAt < cfg.interstitialCooldownMs) return;
        if (safeCall("onGameOver")) {
          lastInterstitialAt = now;
        }
      } catch (_err) {
        // Fail silently when offline or bridge unavailable
      }
    },

    getAdConfig() {
      return getAdConfig();
    },

    /**
     * Requests a native Android AdMob Rewarded Ad (opt-in only on explicit button tap).
     * In browser preview during testing (no AndroidBridge), simulates a short ad completion;
     * never freezes gameplay if offline or native ad fails to load.
     * @param {string} rewardType - "revive" | "swaps" | "powerup" | "double_bonus"
     * @param {function(boolean)} callback - receives true if reward granted
     */
    requestRewardedAd(rewardType, callback) {
      pendingRewardCallback = typeof callback === "function" ? callback : null;
      const cfg = getAdConfig();
      const hasNative = !!(global.AndroidBridge && typeof global.AndroidBridge.showRewardedAd === "function");

      if (hasNative) {
        const invoked = safeCall("showRewardedAd", String(rewardType || "generic"));
        if (!invoked) {
          this.onRewardedAdResult(rewardType, false);
        }
        return;
      }

      if (cfg.isTesting) {
        // Local browser test simulation (0.8s)
        setTimeout(() => {
          this.onRewardedAdResult(rewardType, true);
        }, 800);
      } else {
        this.onRewardedAdResult(rewardType, false);
      }
    },

    /**
     * Called by native Android MainActivity after Rewarded Ad finishes or is dismissed.
     */
    onRewardedAdResult(_rewardType, granted) {
      const cb = pendingRewardCallback;
      pendingRewardCallback = null;
      if (cb) {
        try {
          cb(!!granted);
        } catch (_err) {}
      }
    },

    grantRewardedPowerUp(type) {
      if (global.bubbleShooterApp && typeof global.bubbleShooterApp.grantPowerUp === "function") {
        global.bubbleShooterApp.grantPowerUp(type || "bomb");
      }
    },

    /**
     * Speaks celebratory praise out loud using native Android TTS when in WebView,
     * or Web Speech API (speechSynthesis) in desktop/mobile browsers.
     * Automatically falls back to phonetic Latin if a Georgian TTS voice isn't installed.
     */
    speakPraise(text, langCode) {
      const clean = String(text || "").replace(/[^\p{L}\p{N}\s,!.'-]/gu, "").trim();
      if (!clean) return;
      const lang = String(langCode || "en");

      // Prefer native Android TextToSpeech inside WebView
      if (safeCall("speakPraise", clean + "|" + lang)) {
        return;
      }

      // Phonetic Georgian -> Latin helper when OS lacks a Georgian TTS voice pack
      const kaToLatin = (s) => {
        const map = {
          "ა":"a","ბ":"b","გ":"g","დ":"d","ე":"e","ვ":"v","ზ":"z","თ":"t","ი":"i","კ":"k","ლ":"l",
          "მ":"m","ნ":"n","ო":"o","პ":"p","ჟ":"zh","რ":"r","ს":"s","ტ":"t","უ":"u","ფ":"f","ქ":"k",
          "ღ":"gh","ყ":"q","შ":"sh","ჩ":"ch","ც":"ts","ძ":"dz","წ":"ts","ჭ":"ch","ხ":"kh","ჯ":"j","ჰ":"h"
        };
        return s.replace(/[\u10D0-\u10FA]/g, (ch) => map[ch] || ch);
      };

      // Browser Web Speech API fallback
      try {
        if (global.speechSynthesis && typeof global.SpeechSynthesisUtterance === "function") {
          global.speechSynthesis.cancel();
          const localeMap = {
            en: "en-US", ka: "ka-GE", de: "de-DE", fr: "fr-FR",
            es: "es-ES", it: "it-IT", pt: "pt-PT", nl: "nl-NL",
            pl: "pl-PL", sv: "sv-SE", tr: "tr-TR", uk: "uk-UA",
            ru: "ru-RU", ja: "ja-JP", ko: "ko-KR", ar: "ar-SA"
          };
          const targetLocale = localeMap[lang] || "en-US";
          const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
          const matchedVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase()));

          let speakText = clean;
          const utter = new global.SpeechSynthesisUtterance();
          if (matchedVoice) {
            utter.voice = matchedVoice;
            utter.lang = matchedVoice.lang;
          } else if (/[\u10D0-\u10FA]/.test(clean)) {
            // No Georgian voice installed on OS -> speak warmly in clear phonetic Latin ("Bravo, Gocha!")
            speakText = kaToLatin(clean).replace(/qochagh/i, "Bravo");
            utter.lang = "en-US";
          } else {
            utter.lang = targetLocale;
          }

          utter.text = speakText;
          utter.rate = 0.96;
          utter.pitch = 1.06;
          global.speechSynthesis.speak(utter);
        }
      } catch (_err) {
        // Ignore unsupported SpeechSynthesis
      }
    },

    setAdBannerHeight(px) {
      const val = Math.max(0, Number(px) || 0);
      document.documentElement.style.setProperty("--ad-banner-reserve", val + "px");
      global.dispatchEvent(new Event("resize"));
    },

    isPrivacyOptionsRequired() {
      try {
        const bridge = global.AndroidBridge;
        if (bridge && typeof bridge.isPrivacyOptionsRequired === "function") {
          return !!bridge.isPrivacyOptionsRequired();
        }
      } catch (_err) {
        // Ignore bridge errors
      }
      return false;
    },

    showPrivacyOptions() {
      safeCall("showPrivacyOptions");
    },

    openPrivacyPolicy() {
      const url = "https://gochaiaseshvili-gif.github.io/privacy-policy.html";
      if (!safeCall("openPrivacyPolicy")) {
        try {
          global.open(url, "_blank", "noopener,noreferrer");
        } catch (_err) {
          global.location.href = url;
        }
      }
    },

    onFullscreenAdState(active) {
      try {
        if (global.bubbleShooterApp && typeof global.bubbleShooterApp.onFullscreenAdState === "function") {
          global.bubbleShooterApp.onFullscreenAdState(!!active);
        }
      } catch (_err) {
        // Ignore
      }
    },

    onBackPressed() {
      try {
        if (global.bubbleShooterApp && typeof global.bubbleShooterApp.handleBackNavigation === "function") {
          return !!global.bubbleShooterApp.handleBackNavigation();
        }
      } catch (_err) {
        // Ignore
      }
      return false;
    },

    onLowMemory() {
      try {
        if (global.bubbleShooterApp && typeof global.bubbleShooterApp.onLowMemory === "function") {
          global.bubbleShooterApp.onLowMemory();
        }
      } catch (_err) {
        // Ignore
      }
    }
  };

  if (global.AndroidBridge) {
    try {
      document.documentElement.style.setProperty("--ad-banner-reserve", "54px");
    } catch (_err) {}
  }

  global.BubbleBridge = NativeBridge;
})(window);
