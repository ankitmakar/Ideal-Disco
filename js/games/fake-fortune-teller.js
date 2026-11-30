(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'fake-fortune-teller',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var queue = [];
      var lastFortune = '';
      var currentFortune = '';
      var count = 0;
      var isPeering = false;
      var started = false;
      var peerTid = 0;

      function nextFortune() {
        if (queue.length === 0) {
          queue = (UW.data.fortunes || []).slice();
          for (var i = queue.length - 1; i > 0; i -= 1) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = queue[i];
            queue[i] = queue[j];
            queue[j] = t;
          }
          if (queue.length > 1 && queue[queue.length - 1] === lastFortune) {
            var s = queue[0];
            queue[0] = queue[queue.length - 1];
            queue[queue.length - 1] = s;
          }
        }
        var picked = queue.pop();
        lastFortune = picked;
        return picked;
      }

      function revealNow() {
        currentFortune = nextFortune();
        isPeering = false;
        count += 1;
        svc.audio.play('win');
        if (count >= 3) {
          state = 'finished';
          svc.complete(getResult());
        }
        svc.announce(currentFortune);
        render();
      }

      function peer() {
        if (isPeering) return;
        if (svc.settings.reducedMotion() || svc.settings.lite()) {
          revealNow();
          return;
        }
        isPeering = true;
        svc.audio.play('tick');
        render();
        scope.clear(peerTid);
        peerTid = scope.timeout(revealNow, 800);
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var ball = el('div', {
          className: isPeering ? 'crystal-ball-wrap shaking' : 'crystal-ball-wrap',
          'aria-hidden': 'true'
        }, UW.emoji.span('🔮', null, '[orb]'));

        var copyStatus = el('span', { className: 'muted' });
        var scroll = el('div', { className: 'panel-raised', 'aria-live': 'polite' },
          el('p', { text: isPeering ? 'Consulting the cosmic microwave...' : (currentFortune ? '📜 ' + currentFortune : 'Peer into the crystal ball to uncover your hyper-mundane future.') }),
          el('p', { className: 'muted', text: 'Fortunes revealed: ' + count + (count < 3 ? ' (3 to complete)' : ' ✓') }),
          copyStatus
        );

        var peerBtn = el('button', {
          type: 'button',
          className: 'btn btn-primary',
          disabled: isPeering,
          text: currentFortune ? 'Predict Again' : 'Peer Into Destiny'
        });
        var copyBtn = el('button', {
          type: 'button',
          className: 'btn',
          disabled: !currentFortune || isPeering,
          text: 'Copy'
        });

        scope.on(peerBtn, 'click', function () {
          if (!started) start();
          else peer();
        });
        scope.on(copyBtn, 'click', function () {
          if (!currentFortune) return;
          svc.audio.play('tap');
          svc.share(currentFortune, scroll, copyStatus);
        });

        container.replaceChildren(
          el('div', { className: 'center-stage' },
            ball,
            scroll,
            el('div', { className: 'hero-actions' }, peerBtn, copyBtn),
            el('p', { className: 'muted', text: '100% fictional comedy — no real magic involved.' })
          )
        );
      }

      function start() {
        if (!started) {
          started = true;
          state = 'playing';
          svc.onStart();
        }
        peer();
      }

      function reset() {
        scope.clearAll();
        isPeering = false;
        state = 'idle';
        currentFortune = '';
        count = 0;
        started = false;
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        return {
          gameId: 'fake-fortune-teller',
          completed: count >= 3,
          score: count,
          label: 'Seer of Mundane Things',
          shareText: currentFortune ? ('🔮 My fortune: ' + currentFortune) : '',
          stats: { fortunesRevealed: count },
          newRecord: false
        };
      }

      return {
        init: function (c, s) {
          container = c;
          svc = s;
          scope = svc.createScope();
          render();
        },
        start: start,
        reset: reset,
        destroy: destroy,
        getResult: getResult
      };
    }
  });
})();
