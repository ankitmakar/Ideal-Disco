(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'iq-test',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var qIndex = 0;
      var total = 0;
      var titleInfo = null;
      var locked = false;
      var advTid = 0;

      function disclaimerNode() {
        return UW.el('p', { className: 'category-pill', text: '🧪 This is NOT a real intelligence test.' });
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Nonsense Test' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🥔', 'potato', '[potato]', 'game-hero-emoji'),
            el('h2', { text: 'IQ Test (No Correct Answers)' }),
            disclaimerNode(),
            el('p', { className: 'muted', text: '5 absurd questions where every answer gives comedy points and a fake title.' }),
            startBtn
          )
        );
      }

      function choose(c) {
        if (state !== 'playing' || locked) return;
        locked = true;
        svc.audio.play('tap');
        total += c.pts;
        scope.clear(advTid);
        advTid = scope.timeout(function () {
          locked = false;
          qIndex += 1;
          if (qIndex >= UW.data.iqTest.QUESTIONS.length) {
            finish();
          } else {
            renderQuestion();
          }
        }, 220);
      }

      function renderQuestion() {
        if (!container) return;
        var el = UW.el;
        var qs = UW.data.iqTest.QUESTIONS;
        var q = qs[qIndex];

        var btns = q.choices.map(function (c, i) {
          var letter = String.fromCharCode(65 + i);
          var btn = el('button', { type: 'button', className: 'btn choice-btn' },
            el('span', { className: 'key-badge', text: letter }),
            el('span', { text: c.label })
          );
          scope.on(btn, 'click', function () { choose(c); });
          return btn;
        });

        svc.announce('Question ' + (qIndex + 1) + ' of ' + qs.length + ': ' + q.prompt);

        container.replaceChildren(
          el('div', { className: 'game-hud' },
            el('span', { text: '🧪 Q' + (qIndex + 1) + '/' + qs.length }),
            disclaimerNode()
          ),
          el('div', { className: 'panel-raised' },
            el('h3', { text: q.prompt }),
            el('div', { className: 'reply-stack' }, btns)
          )
        );
      }

      function finish() {
        state = 'finished';
        titleInfo = UW.data.iqTest.resolveTitle(total);
        svc.audio.play('win');
        var res = getResult();
        svc.complete(res);
        svc.announce('Fake IQ: ' + total + '. Title: ' + titleInfo.title);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span(titleInfo.emoji, titleInfo.title, '[award]', 'result-emoji'),
            disclaimerNode(),
            el('div', { className: 'stat-value', text: 'IQ: ' + total }),
            el('div', { className: 'result-title', text: titleInfo.title }),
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
        total = 0;
        titleInfo = null;
        locked = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state !== 'playing' || locked) return;
          if (e.key >= '1' && e.key <= '4') {
            var q = UW.data.iqTest.QUESTIONS[qIndex];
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
        total = 0;
        titleInfo = null;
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
        var title = titleInfo ? titleInfo.title : 'Pending';
        return {
          gameId: 'iq-test',
          completed: state === 'finished',
          score: total,
          label: title,
          shareText: titleInfo ? ('🥔 My totally fake IQ is ' + total + ': ' + title + '.') : '',
          stats: { total: total, title: title },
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
