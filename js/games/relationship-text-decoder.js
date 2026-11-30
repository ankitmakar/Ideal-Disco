(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'relationship-text-decoder',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var selectedIdx = 0;
      var decoded = false;
      var decodeCount = 0;
      var started = false;

      function safeIndex(idx) {
        var list = UW.data.decoder || [];
        if (list.length === 0) return 0;
        var n = Number(idx);
        if (!Number.isInteger(n) || n < 0 || n >= list.length) return 0;
        return n;
      }

      function decode() {
        if (!started) {
          started = true;
          state = 'playing';
          svc.onStart();
        }
        selectedIdx = safeIndex(selectedIdx);
        decoded = true;
        decodeCount += 1;
        svc.audio.play('win');
        if (decodeCount >= 3) {
          state = 'finished';
          svc.complete(getResult());
        }
        var item = UW.data.decoder[selectedIdx];
        svc.announce('Overthinker hears: ' + item.overthinker + '. Reality: ' + item.actual);
        render();
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var list = UW.data.decoder || [];
        selectedIdx = safeIndex(selectedIdx);
        var item = list[selectedIdx];

        var select = el('select', { className: 'select-input', 'aria-label': 'Select a text message to decode' },
          list.map(function (t, i) {
            return el('option', { value: String(i), text: '“' + t.text + '”' });
          })
        );
        select.value = String(selectedIdx);

        scope.on(select, 'change', function (e) {
          svc.audio.play('tap');
          selectedIdx = safeIndex(e.target.value);
          decoded = false;
          render();
        });

        var randomBtn = el('button', { type: 'button', className: 'btn', text: '🎲 Random Message' });
        var decodeBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Decode Text' });

        scope.on(randomBtn, 'click', function () {
          svc.audio.play('tap');
          var next = Math.floor(Math.random() * list.length);
          if (next === selectedIdx && list.length > 1) {
            next = (next + 1) % list.length;
          }
          selectedIdx = next;
          decoded = false;
          render();
        });

        scope.on(decodeBtn, 'click', decode);

        var bubble = el('div', { className: 'msg-bubble msg-incoming', text: 'Incoming text: “' + item.text + '”' });
        var counterLine = el('p', { className: 'muted', text: 'Messages decoded: ' + decodeCount + (decodeCount < 3 ? ' (3 to complete)' : ' ✓') });

        var nodes = [
          el('div', { className: 'hero-actions' }, select, randomBtn, decodeBtn),
          bubble,
          counterLine
        ];

        if (decoded) {
          var fill = el('div', { className: 'progress-fill-scale is-coral' });
          fill.style.transform = 'scaleX(' + (item.panic / 100).toFixed(2) + ')';
          var copyStatus = el('span', { className: 'muted' });
          var copyBtn = el('button', { type: 'button', className: 'btn', text: 'Copy Translation' });
          scope.on(copyBtn, 'click', function () {
            svc.audio.play('tap');
            var copyStr = item.text + '\nOverthinker: ' + item.overthinker + '\nReality: ' + item.actual;
            svc.share(copyStr, container, copyStatus);
          });

          nodes.push(
            el('div', { className: 'panel', 'aria-live': 'polite' },
              el('div', { className: 'game-hud' }, el('span', { text: '🚨 Panic Level' }), el('span', { text: item.panic + '%' })),
              el('div', { className: 'progress-track progress-track-sm' }, fill)
            ),
            el('div', { className: 'choice-grid' },
              el('div', { className: 'panel-raised' },
                el('span', { className: 'category-pill', text: '🤯 Overthinker Brain' }),
                el('p', { text: item.overthinker })
              ),
              el('div', { className: 'panel-raised' },
                el('span', { className: 'category-pill', text: '😌 Reality' }),
                el('p', { text: item.actual })
              )
            ),
            copyBtn,
            copyStatus
          );
        }

        container.replaceChildren(el('div', { className: 'center-stage' }, nodes));
      }

      function start() {
        decode();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        decoded = false;
        decodeCount = 0;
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
        var item = UW.data.decoder[safeIndex(selectedIdx)];
        return {
          gameId: 'relationship-text-decoder',
          completed: decodeCount >= 3,
          score: decodeCount,
          label: 'Fluent in Overthinking',
          shareText: decoded ? ('📱 “' + item.text + '” = Overthinker: ' + item.overthinker + ' | Reality: ' + item.actual) : '',
          stats: { decodedCount: decodeCount, lastPanic: item.panic },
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
