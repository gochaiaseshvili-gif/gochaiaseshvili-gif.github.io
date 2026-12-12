(function (global) {
  'use strict';

  const STORAGE_KEY = 'nae_haptics_enabled';

  class HapticsManager {
    constructor() {
      this.enabled = localStorage.getItem(STORAGE_KEY) !== 'false';
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      localStorage.setItem(STORAGE_KEY, String(this.enabled));
    }

    _capHaptics() {
      return global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Haptics
        ? global.Capacitor.Plugins.Haptics
        : null;
    }

    _vibrate(pattern) {
      if (!this.enabled) return;
      try {
        if (global.navigator && typeof global.navigator.vibrate === 'function') {
          global.navigator.vibrate(pattern);
        }
      } catch (_) {}
    }

    light() {
      if (!this.enabled) return;
      const cap = this._capHaptics();
      if (cap && typeof cap.impact === 'function') {
        cap.impact({ style: 'LIGHT' }).catch(() => {});
        return;
      }
      this._vibrate(10);
    }

    error() {
      if (!this.enabled) return;
      const cap = this._capHaptics();
      if (cap && typeof cap.notification === 'function') {
        cap.notification({ type: 'ERROR' }).catch(() => {});
        return;
      }
      this._vibrate([22, 30, 32]);
    }

    success() {
      if (!this.enabled) return;
      const cap = this._capHaptics();
      if (cap && typeof cap.notification === 'function') {
        cap.notification({ type: 'SUCCESS' }).catch(() => {});
        return;
      }
      this._vibrate([12, 28, 18]);
    }
  }

  global.HapticsFX = new HapticsManager();
})(window);
