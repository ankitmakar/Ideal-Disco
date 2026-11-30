(function () {
  'use strict';

  var UW = window.UW;

  var STAGES = [
    { from: 0, to: 15, text: 'Downloading extra confusion (4.2 TB)...' },
    { from: 15, to: 32, text: 'Deleting your motivation to study...' },
    { from: 32, to: 50, text: 'Installing 47 toolbars you didn’t ask for...' },
    { from: 50, to: 68, text: 'Reticulating splines & aligning chakras...' },
    { from: 68, to: 84, text: 'Convincing the hamsters to run faster...' },
    { from: 84, to: 98, text: 'Almost done (lying)...' },
    { from: 98, to: 99, text: 'Finalizing nothing...' }
  ];

  UW.registerGame({
    id: 'fake-update',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var elapsedMs = 0;
      var lastTickMs = 0;
      var intervalId = 0;
      var lastAriaMs = 0;
      var skipped = false;
      var pctEl = null;
      var subEl = null;
      var fillEl = null;
      var barEl = null;

      function computeProgress(sec) {
        var idx = Math.min(6, Math.floor(sec / 2));
        var st = STAGES[idx];
        if (idx === 6) {
          return { pct: 99, text: st.text };
        }
        var local = (sec - idx * 2) / 2;
        var pct = Math.min(99, Math.floor(st.from + (st.to - st.from) * local));
        return { pct: pct, text: st.text };
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Update' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('⬇️', 'download', '[down]', 'game-hero-emoji'),
            el('h2', { text: 'Vibe Updater 1.0' }),
            el('p', { className: 'muted', text: 'A purely fictional retro-cyber update that installs vibes for 14 seconds and changes nothing.' }),
            startBtn
          )
        );
      }

      function updateUI() {
        var sec = Math.min(14, elapsedMs / 1000);
        var info = computeProgress(sec);
        if (pctEl) pctEl.textContent = info.pct + '%';
        if (fillEl) fillEl.style.transform = 'scaleX(' + (info.pct / 100).toFixed(3) + ')';
        if (subEl) subEl.textContent = info.text;

        var now = performance.now();
        if (barEl && now - lastAriaMs >= 250) {
          lastAriaMs = now;
          barEl.setAttribute('aria-valuenow', String(info.pct));
          barEl.setAttribute('aria-valuetext', info.text);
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
          if (elapsedMs >= 14000) {
            finish(false);
          }
        }, 100);
      }

      function renderPlaying() {
        if (!container) return;
        var el = UW.el;
        var staticGear = svc.settings.reducedMotion() || svc.settings.lite();

        pctEl = el('div', { className: 'stat-value', text: '0%' });
        subEl = el('p', { className: 'muted', text: STAGES[0].text });
        fillEl = el('div', { className: 'progress-fill-scale is-cyan' });
        barEl = el('div', {
          className: 'progress-track',
          role: 'progressbar',
          'aria-valuemin': '0',
          'aria-valuemax': '100',
          'aria-valuenow': '0',
          'aria-valuetext': STAGES[0].text
        }, fillEl);

        var skipBtn = el('button', { type: 'button', className: 'btn', text: 'Skip to End' });
        scope.on(skipBtn, 'click', function () {
          svc.audio.play('tap');
          finish(true);
        });

        var frame = el('div', { className: 'updater-frame' },
          el('div', { className: 'updater-titlebar' },
            el('span', {},
              UW.emoji.span('⚙️', null, '[*]', staticGear ? '' : 'gear-spin'),
              ' Vibe Updater 1.0 ⬇️'
            ),
            el('span', { className: 'category-pill', text: 'Arcade Simulation' })
          ),
          pctEl,
          barEl,
          subEl,
          el('div', { className: 'hero-actions' },
            skipBtn,
            el('a', { href: '#/', className: 'btn btn-ghost', text: 'Exit' })
          )
        );

        container.replaceChildren(frame);
      }

      function finish(wasSkipped) {
        scope.clear(intervalId);
        intervalId = 0;
        state = 'finished';
        skipped = wasSkipped;
        svc.audio.play('win');
        var res = getResult();
        svc.complete(res);
        svc.announce('Update Complete! Version 1.0.0 to Version 1.0.0. Absolutely nothing has changed.');

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🎉', 'party', '[done]', 'result-emoji'),
            el('div', { className: 'result-title', text: res.label }),
            el('p', { className: 'mono', text: 'Version 1.0.0 → Version 1.0.0' }),
            el('p', { text: 'Absolutely nothing has changed.' }),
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
        skipped = false;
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
        skipped = false;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        pctEl = null;
        subEl = null;
        fillEl = null;
        barEl = null;
        state = 'destroyed';
      }

      function getResult() {
        var secs = Number((Math.min(14000, elapsedMs) / 1000).toFixed(1));
        return {
          gameId: 'fake-update',
          completed: state === 'finished',
          score: secs,
          label: skipped ? 'Impatient Updater' : 'Nothing Updated',
          shareText: '⬇️ I watched a fake update for ' + secs + 's. Nothing changed. Version 1.0.0 → 1.0.0.',
          stats: { secondsWatched: secs, skipped: skipped },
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
