(function () {
  'use strict';

  var UW = window.UW;

  function getVerdict(overall) {
    if (overall >= 85) return 'Suspiciously Functional Human (Are you an AI?)';
    if (overall >= 65) return 'Main Character on a Side Quest';
    if (overall >= 45) return 'Running on Caffeine & Vibes';
    if (overall >= 25) return 'Professional Procrastinator';
    return 'Certified Background NPC';
  }

  UW.registerGame({
    id: 'life-rating',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var nickname = '';
      var sheet = null;

      function analyze(rawName) {
        if (state !== 'playing') {
          start();
        }
        nickname = String(rawName || '').trim().slice(0, 24);
        var rand = function () { return Math.floor(Math.random() * 101); };
        var sleep = rand();
        var prod = rand();
        var snacks = rand();
        var npc = rand();
        var overall = Math.round((sleep + prod + (100 - snacks) + (100 - npc)) / 4);
        var verdict = getVerdict(overall);

        sheet = { sleep: sleep, prod: prod, snacks: snacks, npc: npc, overall: overall, verdict: verdict };
        state = 'finished';
        svc.audio.play('win');
        svc.complete(getResult());
        svc.announce('Life Rating: ' + overall + ' out of 100. ' + verdict);
        render();
      }

      function render() {
        if (!container) return;
        var el = UW.el;

        var input = el('input', {
          type: 'text',
          className: 'text-input',
          maxlength: '24',
          autocomplete: 'off',
          placeholder: 'Optional nickname (max 24 chars)',
          'aria-label': 'Optional nickname',
          value: nickname
        });
        UW.safety.keepInputVisible(input);

        var analyzeBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Analyze My Existence' });
        scope.on(analyzeBtn, 'click', function () {
          analyze(input.value);
        });
        scope.on(input, 'keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            analyze(input.value);
          }
        });

        var formRow = el('div', { className: 'hero-actions' }, input, analyzeBtn);
        var nodes = [formRow];

        if (sheet) {
          var heading = nickname ? (nickname + ', you are: ' + sheet.verdict) : sheet.verdict;
          var metrics = [
            ['😴 Sleep Quality', sheet.sleep],
            ['💼 Actual Productivity', sheet.prod],
            ['🍟 Snack Dependency', sheet.snacks],
            ['🤖 NPC Energy', sheet.npc]
          ];
          var barRows = metrics.map(function (m) {
            var fill = el('div', { className: 'progress-fill-scale' });
            fill.style.transform = 'scaleX(' + (m[1] / 100).toFixed(2) + ')';
            return el('div', { className: 'panel' },
              el('div', { className: 'game-hud' }, el('span', { text: m[0] }), el('span', { text: m[1] + '%' })),
              el('div', { className: 'progress-track progress-track-sm' }, fill)
            );
          });

          var res = getResult();
          var copyStatus = el('span', { className: 'muted' });
          var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
          scope.on(shareBtn, 'click', function () {
            svc.share(res.shareText, container, copyStatus);
          });

          nodes.push(
            el('div', { className: 'result-card' },
              UW.emoji.span('🧙', 'mage', '[mage]', 'result-emoji'),
              el('div', { className: 'stat-value', text: sheet.overall + ' / 100' }),
              el('div', { className: 'result-title', text: heading }),
              el('div', { className: 'choice-grid' }, barRows),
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
        nickname = '';
        sheet = null;
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        if (!sheet) {
          return { gameId: 'life-rating', completed: false, score: 0, label: 'Pending', shareText: '', stats: {}, newRecord: false };
        }
        return {
          gameId: 'life-rating',
          completed: true,
          score: sheet.overall,
          label: sheet.verdict,
          shareText: '📊 Life Rating: ' + sheet.overall + '/100 — ' + sheet.verdict + (nickname ? (' (' + nickname + ')') : ''),
          stats: { overall: sheet.overall, sleep: sheet.sleep, prod: sheet.prod, snacks: sheet.snacks, npc: sheet.npc },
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
