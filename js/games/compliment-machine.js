(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'compliment-machine',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var selector = '🎲 Random';
      var queues = {};
      var lastShown = {};
      var currentCompliment = '';
      var currentActualCat = '';
      var count = 0;
      var started = false;

      function nextFromQueue(cat) {
        var bank = UW.data.compliments;
        if (!queues[cat] || queues[cat].length === 0) {
          var arr = bank[cat].slice();
          for (var i = arr.length - 1; i > 0; i -= 1) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = arr[i];
            arr[i] = arr[j];
            arr[j] = t;
          }
          if (arr.length > 1 && arr[arr.length - 1] === lastShown[cat]) {
            var swap = arr[0];
            arr[0] = arr[arr.length - 1];
            arr[arr.length - 1] = swap;
          }
          queues[cat] = arr;
        }
        var item = queues[cat].pop();
        lastShown[cat] = item;
        return item;
      }

      function dispense() {
        var realCats = Object.keys(UW.data.compliments);
        var chosenCat = selector === '🎲 Random'
          ? realCats[Math.floor(Math.random() * realCats.length)]
          : selector;
        currentActualCat = chosenCat;
        currentCompliment = nextFromQueue(chosenCat);
        count += 1;
        svc.audio.play('win');
        if (count >= 3) {
          state = 'finished';
          svc.complete(getResult());
        }
        svc.announce(currentCompliment);
        render();
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var options = ['🎲 Random'].concat(Object.keys(UW.data.compliments));

        var pills = el('div', { className: 'filter-chips', role: 'group', 'aria-label': 'Compliment categories' });
        for (var i = 0; i < options.length; i += 1) {
          (function (opt, idx) {
            var active = selector === opt;
            var btn = el('button', {
              type: 'button',
              className: active ? 'chip active' : 'chip',
              'aria-pressed': String(active),
              text: opt
            });
            scope.on(btn, 'click', function () {
              svc.audio.play('tap');
              selector = opt;
              render();
            });
            scope.on(btn, 'keydown', function (e) {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                var n = pills.children[(idx + 1) % options.length];
                if (n) n.focus();
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                var p = pills.children[(idx - 1 + options.length) % options.length];
                if (p) p.focus();
              }
            });
            pills.appendChild(btn);
          })(options[i], i);
        }

        var copyStatus = el('span', { className: 'muted' });
        var ticket = el('div', { className: 'vending-ticket', 'aria-live': 'polite' },
          el('span', { className: 'category-pill', text: currentActualCat || 'Ready to Dispense' }),
          el('p', { text: currentCompliment || 'Press Dispense Compliment for an ego boost!' }),
          el('p', { className: 'muted', text: 'Dispensed: ' + count + (count < 3 ? ' (3 to complete)' : ' ✓') }),
          copyStatus
        );

        var machine = el('div', { className: 'vending-box' },
          UW.emoji.span('🥰', 'smiling face with hearts', '[love]', 'game-hero-emoji'),
          ticket
        );

        var dispenseBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Dispense Compliment' });
        var copyBtn = el('button', { type: 'button', className: 'btn', disabled: !currentCompliment, text: 'Copy' });

        scope.on(dispenseBtn, 'click', function () {
          if (!started) start();
          else dispense();
        });
        scope.on(copyBtn, 'click', function () {
          if (!currentCompliment) return;
          svc.audio.play('tap');
          svc.share(currentCompliment, machine, copyStatus);
        });

        container.replaceChildren(
          el('div', { className: 'center-stage' },
            pills,
            machine,
            el('div', { className: 'hero-actions' }, dispenseBtn, copyBtn)
          )
        );
      }

      function start() {
        if (!started) {
          started = true;
          state = 'playing';
          svc.onStart();
        }
        dispense();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        currentCompliment = '';
        currentActualCat = '';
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
          gameId: 'compliment-machine',
          completed: count >= 3,
          score: count,
          label: 'Fully Hyped',
          shareText: currentCompliment ? ('🥰 The Compliment Machine says: ' + currentCompliment) : '',
          stats: { dispensed: count, category: currentActualCat },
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
