(function () {
  'use strict';

  var UW = window.UW;

  UW.announce = function (text, assertive) {
    var id = assertive ? 'aria-assertive' : 'aria-announcer';
    var region = document.getElementById(id);
    if (!region) return;
    region.textContent = '';
    window.setTimeout(function () {
      region.textContent = String(text || '');
    }, 16);
  };

  function boot() {
    UW.emoji.init();
    UW.settings.apply();

    var mainEl = document.getElementById('app-main');
    var controller = UW.createGameController();
    UW.safety.init(controller);

    var router = UW.createRouter(mainEl, controller);
    UW.router = router;
    router.start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
