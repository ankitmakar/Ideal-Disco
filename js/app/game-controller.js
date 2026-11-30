(function () {
  'use strict';

  var UW = window.UW;
  var loadedScripts = {};

  function loadScript(src) {
    if (loadedScripts[src]) return loadedScripts[src];
    loadedScripts[src] = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = './' + src;
      script.async = false;
      script.onload = function () { resolve(); };
      script.onerror = function () {
        delete loadedScripts[src];
        reject(new Error('Failed to load ' + src));
      };
      document.head.appendChild(script);
    });
    return loadedScripts[src];
  }

  function loadGameScripts(meta) {
    var chain = Promise.resolve();
    var deps = meta.deps || [];
    for (var i = 0; i < deps.length; i += 1) {
      (function (depSrc) {
        chain = chain.then(function () { return loadScript(depSrc); });
      })(deps[i]);
    }
    return chain.then(function () {
      return loadScript(meta.file);
    });
  }

  function createGameController() {
    var currentMeta = null;
    var currentInstance = null;
    var currentState = 'idle'; // idle | playing | paused | finished
    var completedThisRound = false;
    var activeStartMs = null;
    var roundAccumMs = 0;
    var shareHost = null;
    var shareBtn = null;
    var shareStatus = null;
    var pauseOverlay = null;
    var mountToken = 0;

    function flushActivePlayTime() {
      if (activeStartMs !== null) {
        var delta = Math.max(0, performance.now() - activeStartMs);
        roundAccumMs = Math.min(600000, roundAccumMs + delta); // cap 10 min per round (§9.7)
        activeStartMs = null;
      }
    }

    function commitPlayTime() {
      flushActivePlayTime();
      if (roundAccumMs > 0) {
        var addSec = Math.round(roundAccumMs / 1000);
        if (addSec > 0) {
          UW.storage.update('stats.totalPlaySeconds', function (v) {
            return (v || 0) + addSec;
          });
        }
        roundAccumMs = 0;
      }
    }

    function hideShare() {
      if (shareBtn) shareBtn.hidden = true;
      if (shareStatus) shareStatus.textContent = '';
      if (shareHost) {
        var fb = shareHost.querySelector('.clipboard-fallback');
        if (fb && fb.parentNode) fb.parentNode.removeChild(fb);
      }
    }

    function showShare() {
      if (shareBtn) shareBtn.hidden = false;
    }

    function destroyCurrent() {
      mountToken += 1;
      commitPlayTime();
      UW.audio.suspend();
      if (currentInstance) {
        try {
          currentInstance.destroy();
        } catch (err) {
          console.error('destroy() error:', err);
        }
      }
      currentMeta = null;
      currentInstance = null;
      currentState = 'idle';
      completedThisRound = false;
      activeStartMs = null;
      roundAccumMs = 0;
      shareBtn = null;
      shareHost = null;
      shareStatus = null;
      pauseOverlay = null;
    }

    function handleHidden() {
      if (!currentInstance || currentState !== 'playing') return;
      flushActivePlayTime();
      if (currentMeta && currentMeta.timed && typeof currentInstance.pause === 'function') {
        try {
          currentInstance.pause();
          currentState = 'paused';
          if (pauseOverlay && currentMeta.id !== 'reflex-test') {
            pauseOverlay.hidden = false;
          }
        } catch (err) {
          console.error('pause() error:', err);
        }
      }
    }

    function resumeFromPause() {
      if (!currentInstance || currentState !== 'paused') return;
      if (pauseOverlay) pauseOverlay.hidden = true;
      currentState = 'playing';
      activeStartMs = performance.now();
      if (typeof currentInstance.resume === 'function') {
        try {
          currentInstance.resume();
        } catch (err) {
          console.error('resume() error:', err);
          UW.safety.showCrashPanel('Could not resume this game.');
        }
      }
    }

    function buildServices(meta) {
      return {
        storage: UW.storage,
        audio: UW.audio,
        settings: UW.settings,
        announce: UW.announce,
        share: function (text, host, status) {
          return UW.share.share(text, host || shareHost, status || shareStatus);
        },
        createScope: UW.createScope,
        onStart: function () {
          currentState = 'playing';
          completedThisRound = false;
          roundAccumMs = 0;
          activeStartMs = performance.now();
          if (pauseOverlay) pauseOverlay.hidden = true;
          hideShare();
          UW.storage.update('stats.gamesPlayed', function (v) { return (v || 0) + 1; });
          UW.storage.update('stats.playCountsByGame.' + meta.id, function (v) { return (v || 0) + 1; });
          UW.achievements.evaluate(null);
        },
        complete: function (result) {
          if (completedThisRound) return;
          completedThisRound = true;
          currentState = 'finished';
          commitPlayTime();
          UW.storage.update('stats.gamesCompleted', function (v) { return (v || 0) + 1; });
          UW.achievements.evaluate(result);
          if (result && result.shareText) {
            showShare();
          }
          UW.storage.flush();
        }
      };
    }

    function mountGame(gameId, mainEl) {
      destroyCurrent();
      var meta = UW.registry.getById(gameId);
      if (!meta) {
        window.location.hash = '#/';
        if (UW.toast) UW.toast('Lost in the Arcade', 'That page wandered off.', '🧭');
        return;
      }

      var token = mountToken;
      currentMeta = meta;

      var backLink = UW.el('a', { href: '#/', className: 'btn', text: '← Back to Arcade' });
      var topBar = UW.el('div', { className: 'game-shell-top' },
        backLink,
        UW.el('span', { className: 'category-pill', text: '#' + meta.num + ' · ' + meta.category + ' · ' + meta.minutes })
      );

      var headerCard = UW.el('div', { className: 'game-header-card' },
        UW.el('div', { className: 'game-header-title-row' },
          UW.el('h1', { id: 'game-title' },
            UW.emoji.span(meta.emoji, meta.title, '[' + meta.category + ']'),
            ' ',
            meta.title
          )
        ),
        UW.el('p', { className: 'muted', text: meta.instruction })
      );

      var stage = UW.el('div', { className: 'game-stage', id: 'game-stage-container' },
        UW.el('p', { className: 'muted', text: 'Loading mini-game...' })
      );

      var resumeBtn = UW.el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: '▶ Tap to Resume' });
      resumeBtn.addEventListener('click', resumeFromPause);

      pauseOverlay = UW.el('div', { className: 'pause-overlay', hidden: true },
        UW.el('h2', { text: '⏸ Paused' }),
        UW.el('p', { className: 'muted', text: 'Game paused while the tab was hidden.' }),
        resumeBtn
      );

      var stageWrap = UW.el('div', { className: 'game-stage-wrap' }, stage, pauseOverlay);

      var restartBtn = UW.el('button', { type: 'button', className: 'btn', text: '↻ Restart Round' });
      restartBtn.addEventListener('click', function () {
        UW.audio.play('tap');
        if (!currentInstance) return;
        try {
          commitPlayTime();
          currentState = 'idle';
          completedThisRound = false;
          if (pauseOverlay) pauseOverlay.hidden = true;
          hideShare();
          currentInstance.reset();
        } catch (err) {
          console.error(err);
          UW.safety.showCrashPanel('Failed to restart this game.');
        }
      });

      var soundBtn = UW.el('button', {
        type: 'button',
        className: 'btn',
        text: UW.audio.isEnabled() ? '🔊 Sound: ON' : '🔇 Sound: OFF'
      });
      soundBtn.addEventListener('click', function () {
        var next = !UW.audio.isEnabled();
        UW.audio.setEnabled(next);
        soundBtn.textContent = next ? '🔊 Sound: ON' : '🔇 Sound: OFF';
        if (next) UW.audio.play('tap');
      });

      shareStatus = UW.el('span', { className: 'muted' });
      shareBtn = UW.el('button', { type: 'button', className: 'btn btn-success', hidden: true, text: '📤 Share Result' });
      shareBtn.addEventListener('click', function () {
        if (!currentInstance) return;
        var res = null;
        try {
          res = currentInstance.getResult();
        } catch (err) {
          console.error(err);
          return;
        }
        if (!res || !res.shareText) return;
        UW.audio.play('tap');
        UW.share.share(res.shareText, shareHost, shareStatus);
      });

      shareHost = UW.el('div', { className: 'game-footer-actions' }, restartBtn, soundBtn, shareBtn, shareStatus);

      var footerBar = UW.el('div', { className: 'game-footer-bar' },
        shareHost,
        UW.el('a', { href: '#/', className: 'btn btn-ghost', text: 'Exit to Home' })
      );

      var shell = UW.el('section', { className: 'game-shell', 'aria-labelledby': 'game-title' },
        topBar, headerCard, stageWrap, footerBar
      );

      mainEl.replaceChildren(shell);

      loadGameScripts(meta).then(function () {
        if (token !== mountToken) return;
        var def = UW.games[meta.id];
        if (!def || typeof def.create !== 'function') {
          throw new Error('Missing game definition for ' + meta.id);
        }
        currentInstance = def.create();
        stage.replaceChildren();
        currentInstance.init(stage, buildServices(meta));
        if (UW.announce) UW.announce(meta.title + ' loaded. ' + meta.instruction);
      }).catch(function (err) {
        if (token !== mountToken) return;
        console.error(err);
        var retryBtn = UW.el('button', { type: 'button', className: 'btn btn-primary', text: 'Retry' });
        retryBtn.addEventListener('click', function () { mountGame(gameId, mainEl); });
        stage.replaceChildren(
          UW.el('div', { className: 'panel-raised' },
            UW.el('h2', { text: "Couldn't load this game" }),
            UW.el('p', { className: 'muted', text: 'Check that all files are present or try again.' }),
            UW.el('div', { className: 'hero-actions' }, retryBtn, UW.el('a', { href: '#/', className: 'btn', text: 'Back to Arcade' }))
          )
        );
      });
    }

    return {
      mountGame: mountGame,
      destroyCurrent: destroyCurrent,
      handleHidden: handleHidden,
      isPlaying: function () { return currentState === 'playing'; }
    };
  }

  UW.createGameController = createGameController;
})();
