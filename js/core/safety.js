(function () {
  'use strict';

  var UW = window.UW;
  var activeController = null;
  var errorShown = false;
  var playAccumMs = 0;
  var nudgeShown = false;

  function showCrashPanel(message) {
    if (errorShown) return;
    errorShown = true;
    try {
      if (activeController) activeController.destroyCurrent();
    } catch (e) {
      // ignore
    }
    var mainEl = document.getElementById('app-main');
    if (!mainEl) return;

    var retryBtn = UW.el('button', { type: 'button', className: 'btn btn-primary', text: 'Try Again' });
    retryBtn.addEventListener('click', function () {
      errorShown = false;
      if (UW.router) UW.router.handleRoute();
    });

    var homeLink = UW.el('a', { href: '#/', className: 'btn', text: 'Back to Arcade' });
    homeLink.addEventListener('click', function () {
      errorShown = false;
    });

    mainEl.replaceChildren(
      UW.el('div', { className: 'panel' },
        UW.el('h2', { text: 'This game tripped over a cable 🔌' }),
        UW.el('p', { className: 'muted', text: message || 'Something unexpected happened, but the rest of the arcade is fine.' }),
        UW.el('div', { className: 'hero-actions' }, retryBtn, homeLink)
      )
    );
  }

  function detectLiteHardware() {
    try {
      if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true;
      if (navigator.connection && navigator.connection.saveData) return true;
    } catch (e) {
      // ignore
    }
    return false;
  }

  function monitorLongTasks() {
    if (!window.PerformanceObserver) return;
    try {
      var stamps = [];
      var observer = new PerformanceObserver(function (list) {
        var entries = list.getEntries();
        var now = performance.now();
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].duration > 200) {
            stamps.push(now);
          }
        }
        stamps = stamps.filter(function (t) { return now - t <= 5000; });
        if (stamps.length > 3 && !UW.settings.lite() && UW.storage.get('settings.liteMode', 'auto') === 'auto') {
          UW.settings.setAutoLite(true);
          if (UW.toast) UW.toast('Lite Mode Enabled', 'Simplified animations for smoother play.', '⚡');
        }
      });
      observer.observe({ entryTypes: ['longtask'] });
    } catch (e) {
      // ignore if unsupported
    }
  }

  function init(controller) {
    activeController = controller;

    if (detectLiteHardware()) {
      UW.settings.setAutoLite(true);
    }
    monitorLongTasks();

    window.addEventListener('error', function (evt) {
      if (window.location.origin && window.location.origin !== 'null' &&
          evt.filename && evt.filename.indexOf(window.location.origin) !== 0) {
        return;
      }
      console.error(evt.error || evt.message);
      showCrashPanel('An unexpected error occurred.');
    });

    window.addEventListener('unhandledrejection', function (evt) {
      console.error(evt.reason);
      showCrashPanel('A background task encountered an error.');
    });

    document.addEventListener('visibilitychange', function () {
      if (!activeController) return;
      if (document.hidden) {
        UW.audio.suspend();
        activeController.handleHidden();
      }
    });

    // Wellness nudge after 20 minutes of continuous play (S18)
    window.setInterval(function () {
      if (!document.hidden && activeController && activeController.isPlaying()) {
        playAccumMs += 15000;
        if (playAccumMs >= 20 * 60 * 1000 && !nudgeShown) {
          nudgeShown = true;
          if (UW.toast) UW.toast('Wellness Check', 'Time for a stretch 🧘', '🧘');
        }
      }
    }, 15000);
  }

  function keepInputVisible(inputEl) {
    if (!inputEl) return;
    inputEl.addEventListener('focus', function () {
      window.setTimeout(function () {
        if (typeof inputEl.scrollIntoView === 'function') {
          inputEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }, 150);
    });
  }

  UW.safety = {
    init: init,
    showCrashPanel: showCrashPanel,
    keepInputVisible: keepInputVisible,
    clearCrashFlag: function () { errorShown = false; }
  };
})();
