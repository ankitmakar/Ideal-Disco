(function () {
  'use strict';

  var UW = window.UW;

  var HABITS = [
    { id: 'h1', emoji: '📩', text: 'Has 47 unread text messages', pts: 12 },
    { id: 'h2', emoji: '🛏️', text: 'Says “I’m on my way” while still in bed', pts: 15 },
    { id: 'h3', emoji: '🗂️', text: 'Has 94 open browser tabs', pts: 10 },
    { id: 'h4', emoji: '⏰', text: 'Sets 14 alarms 2 minutes apart', pts: 10 },
    { id: 'h5', emoji: '🎬', text: 'Watches movies with subtitles AND still asks what happened', pts: 8 },
    { id: 'h6', emoji: '🥤', text: 'Orders iced coffee in freezing weather', pts: 7 },
    { id: 'h7', emoji: '📺', text: 'Starts a new show instead of finishing 6 half-watched ones', pts: 9 },
    { id: 'h8', emoji: '🚿', text: 'Rehearses arguments in the shower', pts: 10 },
    { id: 'h9', emoji: '😅', text: 'Uses “lol” to soften passive-aggressive texts', pts: 11 },
    { id: 'h10', emoji: '📱', text: 'Never updates the phone OS until forced', pts: 8 },
    { id: 'h11', emoji: '😬', text: 'Says “no worries!” while actively worrying', pts: 12 },
    { id: 'h12', emoji: '🧀', text: 'Eats shredded cheese straight from the bag at midnight', pts: 10 }
  ];

  function resolveBand(score) {
    if (score === 0) {
      return { verdict: 'Beige Flag / Literal Golden Retriever', remedy: 'None needed. Please share your secret with science.' };
    }
    if (score <= 25) {
      return { verdict: 'Mildly Chaotic (Harmless)', remedy: 'One glass of water and a gentle nap.' };
    }
    if (score <= 55) {
      return { verdict: 'Certified Menace to Group Chats', remedy: 'Mute three group chats for 24 hours.' };
    }
    if (score <= 84) {
      return { verdict: 'Walking Hazard (Approach with Snacks)', remedy: 'Close 40 browser tabs and eat a real meal.' };
    }
    return { verdict: 'The Final Boss of Chaos', remedy: 'Touch grass, hydrate, and reply to at least one message.' };
  }

  UW.registerGame({
    id: 'red-flag-scanner',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var selected = {};
      var resultObj = null;

      function scan() {
        if (state !== 'playing') {
          start();
        }
        var rawSum = 0;
        for (var i = 0; i < HABITS.length; i += 1) {
          if (selected[HABITS[i].id]) rawSum += HABITS[i].pts;
        }
        var score = Math.min(100, rawSum);
        var band = resolveBand(score);
        resultObj = { score: score, verdict: band.verdict, remedy: band.remedy };
        state = 'finished';
        svc.audio.play('win');
        svc.complete(getResult());
        svc.announce('Red Flag Scanner: ' + score + '%. ' + band.verdict);
        render();
      }

      function render() {
        if (!container) return;
        var el = UW.el;

        var cards = HABITS.map(function (h) {
          var isChecked = Boolean(selected[h.id]);
          var box = el('input', { type: 'checkbox', checked: isChecked });
          var stateText = el('span', { className: 'category-pill', text: isChecked ? 'Selected' : 'Tap to tick' });
          scope.on(box, 'change', function (e) {
            svc.audio.play('tap');
            selected[h.id] = e.target.checked;
            stateText.textContent = e.target.checked ? 'Selected' : 'Tap to tick';
          });
          return el('label', { className: 'panel-raised choice-btn' },
            box,
            ' ',
            UW.emoji.span(h.emoji, null, ''),
            ' ',
            h.text,
            ' ',
            stateText
          );
        });

        var scanBtn = el('button', { type: 'button', className: 'btn btn-romance', text: '🚩 Scan Habits' });
        var clearBtn = el('button', { type: 'button', className: 'btn', text: 'Reset' });
        scope.on(scanBtn, 'click', scan);
        scope.on(clearBtn, 'click', function () {
          svc.audio.play('tap');
          reset();
        });

        var nodes = [
          el('div', { className: 'choice-grid' }, cards),
          el('div', { className: 'hero-actions' }, scanBtn, clearBtn)
        ];

        if (resultObj) {
          var fill = el('div', { className: 'progress-fill-scale is-romance' });
          fill.style.transform = 'scaleX(' + (resultObj.score / 100).toFixed(2) + ')';
          var res = getResult();
          var copyStatus = el('span', { className: 'muted' });
          var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
          scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, copyStatus); });

          nodes.push(
            el('div', { className: 'result-card' },
              UW.emoji.span('🚩', 'red flag', '[flag]', 'result-emoji'),
              el('div', { className: 'stat-value', text: resultObj.score + '%' }),
              el('div', { className: 'progress-track progress-track-sm' }, fill),
              el('div', { className: 'result-title', text: resultObj.verdict }),
              el('p', { text: 'Prescribed Remedy: ' + resultObj.remedy }),
              copyStatus,
              el('div', { className: 'result-actions' }, shareBtn)
            )
          );
        }

        container.replaceChildren(el('div', { className: 'center-stage' }, nodes));
      }

      function start() {
        if (state === 'playing') return;
        state = 'playing';
        svc.onStart();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        selected = {};
        resultObj = null;
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        if (!resultObj) {
          return { gameId: 'red-flag-scanner', completed: false, score: 0, label: 'Pending', shareText: '', stats: {}, newRecord: false };
        }
        return {
          gameId: 'red-flag-scanner',
          completed: true,
          score: resultObj.score,
          label: resultObj.verdict,
          shareText: '🚩 My Red Flag Scanner result: ' + resultObj.score + '% — ' + resultObj.verdict,
          stats: { score: resultObj.score, remedy: resultObj.remedy },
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
