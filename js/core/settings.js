(function () {
  'use strict';

  var UW = window.UW;
  var autoLiteFlag = false;

  function systemReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function reducedMotion() {
    var pref = UW.storage.get('settings.reducedMotion', 'system');
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return systemReducedMotion();
  }

  function lite() {
    var pref = UW.storage.get('settings.liteMode', 'auto');
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return autoLiteFlag;
  }

  function theme() {
    return UW.storage.get('settings.theme', 'dark') === 'light' ? 'light' : 'dark';
  }

  function apply() {
    var currentTheme = theme();
    document.documentElement.setAttribute('data-theme', currentTheme);

    var rmPref = UW.storage.get('settings.reducedMotion', 'system');
    document.body.classList.remove('reduced-motion', 'motion-force-off', 'lite-mode');
    if (rmPref === 'on') {
      document.body.classList.add('reduced-motion');
    } else if (rmPref === 'off') {
      document.body.classList.add('motion-force-off');
    }

    if (lite()) {
      document.body.classList.add('lite-mode');
    }
  }

  function setAutoLite(flag) {
    autoLiteFlag = Boolean(flag);
    apply();
  }

  UW.settings = {
    reducedMotion: reducedMotion,
    lite: lite,
    theme: theme,
    apply: apply,
    setAutoLite: setAutoLite
  };
})();
