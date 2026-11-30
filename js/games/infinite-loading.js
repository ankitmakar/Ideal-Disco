(function () {
  'use strict';

  var UW = window.UW;

  var CAPTIONS = [
    { at: 0, text: 'Loading the loading screen...' },
    { at: 2.5, text: 'Waiting for Wi-Fi to stop overthinking...' },
    { at: 5.0, text: '98%... okay 99%... okay 99.4%...' },
    { at: 7.5, text: 'Bribing the server with virtual cookies...' },
    { at: 10.0, text: 'Checking if you are still staring at this...' },
    { at: 12.5, text: '99.9%... (the last 0.1% takes 400 years)...' }
  ];

  UW.registerGame({
    id: 'infinite-loading',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var elapsedMs = 0;
      var lastTickMs = 0;
      var intervalId = 0;
      var lastCaptionText = '';
      var timerEl = null;
      var captionEl = null;
      var fillEl = null;

      function captionFor(tSec) {
        var out = CAPTIONS[0].text;
        for (var i = 0; i < CAPTIONS.length; i += 1) {
          if (tSec >= CAPTIONS[i].at) out = CAPTIONS[i].text;
        }
        return out;
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Loading' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('⏳', 'hourglass', '[loading]', 'game-hero-emoji'),
            el('h2', { text: 'Infinite Loading' }),
            el('p', { className: 'muted', text: 'Watch a spinner crawl toward 99.9% until it gives up at 15 seconds (or Skip anytime).' }),
            startBtn
          )
        );
      }

      function updateUI() {
        var t = Math.min(15, elapsedMs / 1000);
        var p = Math.min(99.9, 99.9 * (1 - Math.exp(-0.8 * t)));
        if (timerEl) timerEl.textContent = 'Time Wasted: ' + t.toFixed(1) + 's';
        if (fillEl) fillEl.style.transform = 'scaleX(' + (p / 100).toFixed(3) + ')';
        var cap = captionFor(t);
        if (captionEl && cap !== lastCaptionText) {
          lastCaptionText = cap;
          captionEl.textContent = cap;
          svc.announce(cap);
        }
      }

      function startLoop() {
        scope.clear(intervalId);
        lastTickMs = performance.now();
        intervalId = scope.interval(function () {
          if (state !== 'playing') return;
          var now = performance.now();
          elapsedMs += Math.min(250, Math.max(0, now - lastTickMs));
          lastTickMs = now;
          updateUI();
          if (elapsedMs >= 15000) {
            finish();
          }
        }, 100);
      }

      function renderPlaying() {
        if (!container) return;
        var el = UW.el;
        var staticMode = svc.settings.reducedMotion() || svc.settings.lite();
        var visual = staticMode
          ? UW.emoji.span('⏳', 'hourglass', '[loading]', 'game-hero-emoji')
          : el('div', { className: 'arcade-spinner', 'aria-hidden': 'true' }, UW.emoji.span('⏳', null, ''));

        timerEl = el('div', { className: 'mono', text: 'Time Wasted: 0.0s' });
        captionEl = el('div', { className: 'speech-bubble', text: CAPTIONS[0].text });
        lastCaptionText = CAPTIONS[0].text;
        fillEl = el('div', { className: 'progress-fill-scale is-amber' });

        var skipBtn = el('button', { type: 'button', className: 'btn', text: 'Skip' });
        scope.on(skipBtn, 'click', function () {
          svc.audio.play('tap');
          finish();
        });

        container.replaceChildren(
          el('div', { className: 'center-stage' },
            visual,
            timerEl,
            el('div', { className: 'progress-track' }, fillEl),
            captionEl,
            el('div', { className: 'hero-actions' }, skipBtn, el('a', { href: '#/', className: 'btn btn-ghost', text: 'Exit' }))
          )
        );
      }

      function finish() {
        scope.clear(intervalId);
        intervalId = 0;
        state = 'finished';
        svc.audio.play('lose');
        var res = getResult();
        svc.complete(res);
        svc.announce('Loading timed out! Turns out there was nothing behind the curtain.');

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🎩', 'top hat', '[hat]', 'result-emoji'),
            el('div', { className: 'result-title', text: 'Loading timed out!' }),
            el('p', { text: 'Turns out there was nothing behind the curtain.' }),
            el('p', { className: 'mono', text: 'Time Wasted: ' + res.score + 's' }),
            el('div', { className: 'share-preview-box', text: res.shareText }),
            status,
            el('div', { className: 'result-actions' }, replayBtn, shareBtn, el('a', { href: '#/', className: 'btn', text: 'Back to Arcade' }))
          )
        );
      }

      function start() {
        if (state === 'playing') return;
        scope.clearAll();
        state = 'playing';
        elapsedMs = 0;
        svc.onStart();
        svc.audio.play('tap');
        renderPlaying();
        startLoop();
      }

      function pause() {
        if (state !== 'playing') return;
        scope.clear(intervalId);
        intervalId = 0;
        state = 'paused';
      }

      function resume() {
        if (state !== 'paused') return;
        state = 'playing';
        startLoop();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        elapsedMs = 0;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        timerEl = null;
        captionEl = null;
        fillEl = null;
        state = 'destroyed';
      }

      function getResult() {
        var secs = Number((Math.min(15000, elapsedMs) / 1000).toFixed(1));
        return {
          gameId: 'infinite-loading',
          completed: state === 'finished',
          score: secs,
          label: 'Patience Level: ' + secs + 's',
          shareText: '⏳ I wasted ' + secs + 's watching a loading bar that never loaded.',
          stats: { secondsWasted: secs },
          newRecord: false
        };
      }

      return {
        init: function (c, s) {
          container = c;
          svc = s;
          scope = svc.createScope();
          renderIdle();
        },
        start: start,
        pause: pause,
        resume: resume,
        reset: reset,
        destroy: destroy,
        getResult: getResult
      };
    }
  });
})();
