(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'npc-detector',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var qIndex = 0;
      var scores = { glitch: 0, shop: 0, quest: 0, bard: 0 };
      var winner = null;
      var locked = false;
      var advTid = 0;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Quiz' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🎭', 'performing arts', '[npc]', 'game-hero-emoji'),
            el('h2', { text: 'NPC Detector' }),
            el('p', { className: 'muted', text: 'Answer 6 questions to discover your RPG background NPC role. Not a real personality test.' }),
            startBtn
          )
        );
      }

      function choose(choice) {
        if (state !== 'playing' || locked) return;
        locked = true;
        svc.audio.play('tap');
        scores[choice.trait] += choice.pts;

        scope.clear(advTid);
        advTid = scope.timeout(function () {
          locked = false;
          qIndex += 1;
          if (qIndex >= UW.data.npcQuiz.QUESTIONS.length) {
            finish();
          } else {
            renderQuestion();
          }
        }, 300);
      }

      function renderQuestion() {
        if (!container) return;
        var el = UW.el;
        var data = UW.data.npcQuiz;
        var q = data.QUESTIONS[qIndex];

        var dots = [];
        for (var d = 0; d < data.QUESTIONS.length; d += 1) {
          dots.push(el('span', { text: d <= qIndex ? '●' : '○' }));
        }

        var choiceBtns = q.choices.map(function (c, idx) {
          var letter = String.fromCharCode(65 + idx);
          var btn = el('button', { type: 'button', className: 'btn choice-btn' },
            el('span', { className: 'key-badge', text: letter }),
            el('span', { text: c.label })
          );
          scope.on(btn, 'click', function () { choose(c); });
          return btn;
        });

        svc.announce('Question ' + (qIndex + 1) + ' of ' + data.QUESTIONS.length + ': ' + q.prompt);

        container.replaceChildren(
          el('div', { className: 'game-hud' },
            el('span', { text: '🗺️ Question ' + (qIndex + 1) + ' of ' + data.QUESTIONS.length }),
            el('div', { className: 'dots-row', 'aria-hidden': 'true' }, dots)
          ),
          el('div', { className: 'panel-raised' },
            el('h3', { text: q.prompt }),
            el('div', { className: 'reply-stack' }, choiceBtns)
          )
        );
      }

      function finish() {
        state = 'finished';
        var data = UW.data.npcQuiz;
        var bestId = data.PRIORITY[0];
        var bestPts = -1;
        for (var i = 0; i < data.PRIORITY.length; i += 1) {
          var id = data.PRIORITY[i];
          if (scores[id] > bestPts) {
            bestPts = scores[id];
            bestId = id;
          }
        }
        winner = data.PERSONAS[bestId];
        svc.audio.play('win');
        var res = getResult();
        svc.complete(res);
        svc.announce('Result: ' + winner.title);

        if (!container) return;
        var el = UW.el;
        var bars = data.PRIORITY.map(function (pid) {
          var p = data.PERSONAS[pid];
          var fill = el('div', { className: 'progress-fill-scale is-cyan' });
          fill.style.transform = 'scaleX(' + (scores[pid] / 12).toFixed(2) + ')';
          return el('div', { className: 'panel' },
            el('div', { className: 'game-hud' }, el('span', { text: p.emoji + ' ' + p.title }), el('span', { text: scores[pid] + '/12' })),
            el('div', { className: 'progress-track progress-track-sm' }, fill)
          );
        });

        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span(winner.emoji, winner.title, '[' + winner.id + ']', 'result-emoji'),
            el('div', { className: 'result-title', text: winner.title }),
            el('p', { className: 'speech-bubble', text: winner.catchphrase }),
            el('p', { className: 'muted', text: winner.description }),
            el('div', { className: 'choice-grid' }, bars),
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
        qIndex = 0;
        scores = { glitch: 0, shop: 0, quest: 0, bard: 0 };
        winner = null;
        locked = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state !== 'playing' || locked) return;
          if (e.key >= '1' && e.key <= '4') {
            var q = UW.data.npcQuiz.QUESTIONS[qIndex];
            var idx = Number(e.key) - 1;
            if (q && q.choices[idx]) choose(q.choices[idx]);
          }
        });

        renderQuestion();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        qIndex = 0;
        scores = { glitch: 0, shop: 0, quest: 0, bard: 0 };
        winner = null;
        locked = false;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        return {
          gameId: 'npc-detector',
          completed: state === 'finished',
          score: winner ? scores[winner.id] : 0,
          label: winner ? winner.title : 'Pending',
          shareText: winner ? ('🎭 I’m a ' + winner.title + ' — ' + winner.catchphrase) : '',
          stats: { scores: scores, winnerId: winner ? winner.id : null },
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
        reset: reset,
        destroy: destroy,
        getResult: getResult
      };
    }
  });
})();
