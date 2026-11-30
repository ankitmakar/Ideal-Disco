(function () {
  'use strict';

  var UW = window.UW;

  function getRank(ms) {
    if (ms < 180) return 'Cyborg / Gamer Fuel';
    if (ms < 250) return 'Suspiciously Awake';
    if (ms < 350) return 'Average Human';
    if (ms < 500) return 'Running on 2 Hours of Sleep';
    return 'Did you fall asleep?';
  }

  UW.registerGame({
    id: 'reflex-test',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle'; // idle | waiting | ready | false | tooFast | finished
      var waitTid = 0;
      var cueTimestamp = 0;
      var reactionMs = 0;
      var falseStarts = 0;
      var attempts = [];
      var newRecord = false;

      function startWait() {
        scope.clear(waitTid);
        state = 'waiting';
        svc.onStart();
        svc.audio.play('tap');
        render();

        var delay = 1500 + Math.random() * 3000;
        waitTid = scope.timeout(function () {
          state = 'ready';
          cueTimestamp = performance.now();
          svc.audio.play('tick');
          render();
          svc.announce('Go!', true);
        }, delay);
      }

      function handleTrigger() {
        if (state === 'idle' || state === 'false' || state === 'tooFast' || state === 'finished') {
          startWait();
          return;
        }
        if (state === 'waiting') {
          scope.clear(waitTid);
          waitTid = 0;
          falseStarts += 1;
          state = 'false';
          svc.audio.play('lose');
          svc.announce('Too Soon! False Start — Wait for Green.');
          render();
          return;
        }
        if (state === 'ready') {
          var ms = Math.round(performance.now() - cueTimestamp);
          if (ms < 80) {
            state = 'tooFast';
            svc.audio.play('error');
            svc.announce('Too fast to be human? Try again.');
            render();
            return;
          }
          reactionMs = ms;
          attempts.push(ms);
          if (attempts.length > 5) attempts.shift();
          state = 'finished';
          svc.audio.play('win');

          var prevBest = svc.storage.get('records.reflex-test.bestMs', null);
          newRecord = prevBest === null || ms < prevBest;
          if (newRecord) {
            svc.storage.set('records.reflex-test.bestMs', ms);
          }

          var res = getResult();
          svc.complete(res);
          svc.announce(ms + ' milliseconds. ' + res.label);
          render();
        }
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.reflex-test.bestMs', null);

        var avg = 0;
        if (attempts.length > 0) {
          var sum = 0;
          for (var i = 0; i < attempts.length; i += 1) sum += attempts[i];
          avg = Math.round(sum / attempts.length);
        }

        var hud = el('div', { className: 'game-hud' },
          el('span', { text: best !== null ? ('🏆 Best: ' + best + ' ms') : '🏆 Best: —' }),
          el('span', { text: 'False Starts: ' + falseStarts }),
          el('span', { text: avg ? ('Avg (last ' + attempts.length + '): ' + avg + ' ms') : 'Avg: —' })
        );

        var panelCls = 'reflex-panel reflex-idle';
        var icon = '🎮';
        var title = 'Click Start to Test Reflexes';
        var sub = 'Tap this panel (or press Space / Enter) to begin.';

        if (state === 'waiting') {
          panelCls = 'reflex-panel reflex-waiting';
          icon = '⏳';
          title = 'WAIT FOR GREEN…';
          sub = 'Do not tap yet!';
        } else if (state === 'ready') {
          panelCls = 'reflex-panel reflex-ready';
          icon = '⚡';
          title = 'CLICK NOW!';
          sub = 'Tap or press Space / Enter!';
        } else if (state === 'false') {
          panelCls = 'reflex-panel reflex-false';
          icon = '🚫';
          title = 'Too Soon! False Start — Wait for Green.';
          sub = 'Tap to try again.';
        } else if (state === 'tooFast') {
          panelCls = 'reflex-panel reflex-false';
          icon = '🤖';
          title = 'Too fast to be human? Try again.';
          sub = 'Tap to try again.';
        } else if (state === 'finished') {
          panelCls = 'reflex-panel reflex-idle';
          icon = '🏁';
          title = reactionMs + ' ms';
          sub = getRank(reactionMs) + ' — Tap to test again!';
        }

        var panel = el('button', { type: 'button', className: panelCls },
          UW.emoji.span(icon, null, '[' + state + ']', 'result-emoji'),
          el('div', { className: 'mono', text: title }),
          el('div', { text: sub })
        );

        scope.on(panel, 'pointerdown', function (e) {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          e.preventDefault();
          handleTrigger();
        });

        scope.on(panel, 'keydown', function (e) {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            handleTrigger();
          }
        });

        var nodes = [hud, panel];
        if (attempts.length > 0) {
          nodes.push(
            el('div', { className: 'result-stats-grid' },
              attempts.map(function (a, idx) {
                return el('span', { className: 'category-pill mono', text: '#' + (idx + 1) + ': ' + a + ' ms' });
              })
            )
          );
        }
        if (state === 'finished') {
          var res = getResult();
          var copyStatus = el('span', { className: 'muted' });
          var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
          scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, copyStatus); });
          nodes.push(
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            shareBtn,
            copyStatus
          );
        }

        container.replaceChildren(el('div', { className: 'center-stage' }, nodes));
        panel.focus();
      }

      function pause() {
        // §10.18: if tab becomes hidden during waiting, cancel timeout and return to IDLE
        scope.clear(waitTid);
        waitTid = 0;
        if (state === 'waiting' || state === 'ready') {
          state = 'idle';
          render();
        }
      }

      function resume() {
        // Stays idle safely until user taps again
      }

      function reset() {
        scope.clear(waitTid);
        waitTid = 0;
        state = 'idle';
        reactionMs = 0;
        falseStarts = 0;
        attempts = [];
        newRecord = false;
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var rank = reactionMs ? getRank(reactionMs) : 'Incomplete';
        return {
          gameId: 'reflex-test',
          completed: state === 'finished',
          score: reactionMs,
          label: rank,
          shareText: state === 'finished' ? ('⚡ My reaction time: ' + reactionMs + ' ms — ' + rank + '.') : '',
          stats: { reactionMs: reactionMs, falseStarts: falseStarts },
          newRecord: newRecord
        };
      }

      return {
        init: function (c, s) {
          container = c;
          svc = s;
          scope = svc.createScope();
          render();
        },
        start: startWait,
        pause: pause,
        resume: resume,
        reset: reset,
        destroy: destroy,
        getResult: getResult
      };
    }
  });
})();
