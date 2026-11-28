/**
 * Android Studio WebView Bridge Hooks (com.iasegstudio.bubbleshooter)
 * Safely invokes optional native methods exposed via:
 *   webView.addJavascriptInterface(AndroidBridge(this), "AndroidBridge")
 */
(function (global) {
  "use strict";

  const PACKAGE_ID = "com.iasegstudio.bubbleshooter";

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
      safeCall("onStageClear");
    },

    onGameOver() {
      safeCall("onGameOver");
    },

    /**
     * Optional helper Android can invoke after an AdMob Rewarded Ad completes
     * to grant a power-up ("rainbow" | "bomb" | "lightning" | "fireball").
     */
    grantRewardedPowerUp(type) {
      if (global.bubbleShooterApp && typeof global.bubbleShooterApp.grantPowerUp === "function") {
        global.bubbleShooterApp.grantPowerUp(type || "bomb");
      }
    },

    setAdBannerHeight(px) {
      const val = Math.max(0, Number(px) || 0);
      document.documentElement.style.setProperty("--ad-banner-reserve", val + "px");
      global.dispatchEvent(new Event("resize"));
    }
  };

  global.BubbleBridge = NativeBridge;
})(window);
