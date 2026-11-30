(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'excuse-generator',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var selectedCat = null;
      var queues = {};
      var lastShown = {};
      var currentExcuse = '';
      var generatedCount = 0;
      var started = false;
      var copiedFlag = false;
      var copyTid = 0;

      function nextFromQueue(cat) {
        var bank = UW.data.excuses;
        if (!queues[cat] || queues[cat].length === 0) {
          var arr = bank[cat].slice();
          for (var i = arr.length - 1; i > 0; i -= 1) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
          }
          if (arr.length > 1 && arr[arr.length - 1] === lastShown[cat]) {
            var swap = arr[0];
            arr[0] = arr[arr.length - 1];
            arr[arr.length - 1] = swap;
          }
          queues[cat] = arr;
        }
        var picked = queues[cat].pop();
        lastShown[cat] = picked;
        return picked;
      }

      function generate() {
        var cats = Object.keys(UW.data.excuses);
        if (!selectedCat) {
          selectedCat = cats[Math.floor(Math.random() * cats.length)];
        }
        currentExcuse = nextFromQueue(selectedCat);
        generatedCount += 1;
        if (generatedCount >= 3) {
          state = 'finished';
          svc.complete(getResult());
        }
        svc.announce(currentExcuse);
        render();
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var cats = Object.keys(UW.data.excuses);

        var pills = el('div', { className: 'filter-chips', role: 'group', 'aria-label': 'Excuse situations' });
        for (var i = 0; i < cats.length; i += 1) {
          (function (cat, idx) {
            var active = selectedCat === cat;
            var btn = el('button', {
              type: 'button',
              className: active ? 'chip active' : 'chip',
              'aria-pressed': String(active),
              text: cat
            });
            scope.on(btn, 'click', function () {
              svc.audio.play('tap');
              selectedCat = cat;
              render();
            });
            scope.on(btn, 'keydown', function (e) {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                var nextBtn = pills.children[(idx + 1) % cats.length];
                if (nextBtn) nextBtn.focus();
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                var prevBtn = pills.children[(idx - 1 + cats.length) % cats.length];
                if (prevBtn) prevBtn.focus();
              }
            });
            pills.appendChild(btn);
          })(cats[i], i);
        }

        var noseScale = Math.min(1.2, 1 + generatedCount * 0.04).toFixed(2);
        var avatar = UW.emoji.span('🤥', 'lying face', '[lie]', 'pinocchio-avatar');
        avatar.style.transform = 'scale(' + noseScale + ')';

        var copyStatus = el('span', { className: 'muted' });
        var card = el('div', { className: 'speech-bubble', 'aria-live': 'polite' },
          avatar,
          el('p', { className: 'muted', text: (selectedCat || 'Any situation') + ' · Generated: ' + generatedCount + (generatedCount < 3 ? ' (3 to complete)' : ' ✓') }),
          el('p', { text: currentExcuse || 'Pick a situation pill and press Generate Excuse.' }),
          copyStatus
        );

        var genBtn = el('button', {
          type: 'button',
          className: 'btn btn-primary',
          text: currentExcuse ? 'Reroll Excuse' : 'Generate Excuse'
        });
        var copyBtn = el('button', {
          type: 'button',
          className: 'btn',
          disabled: !currentExcuse,
          text: copiedFlag ? '✅ Copied' : 'Copy'
        });

        scope.on(genBtn, 'click', function () {
          svc.audio.play('tap');
          if (!started) start();
          else generate();
        });

        scope.on(copyBtn, 'click', function () {
          if (!currentExcuse) return;
          svc.audio.play('tap');
          svc.share(currentExcuse, card, copyStatus).then(function () {
            copiedFlag = true;
            copyBtn.textContent = '✅ Copied';
            scope.clear(copyTid);
            copyTid = scope.timeout(function () {
              copiedFlag = false;
              if (copyBtn) copyBtn.textContent = 'Copy';
            }, 1500);
          });
        });

        container.replaceChildren(
          el('div', { className: 'center-stage' },
            pills,
            card,
            el('div', { className: 'hero-actions' }, genBtn, copyBtn)
          )
        );
      }

      function start() {
        if (!started) {
          started = true;
          state = 'playing';
          svc.onStart();
        }
        generate();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        selectedCat = null;
        currentExcuse = '';
        generatedCount = 0;
        started = false;
        copiedFlag = false;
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
          gameId: 'excuse-generator',
          completed: generatedCount >= 3,
          score: generatedCount,
          label: 'Professional Excuse Artist',
          shareText: currentExcuse ? ('🤥 My excuse: ' + currentExcuse) : '',
          stats: { excusesGenerated: generatedCount, category: selectedCat },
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
