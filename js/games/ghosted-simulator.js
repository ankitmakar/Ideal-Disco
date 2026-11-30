(function () {
  'use strict';

  var UW = window.UW;

  function resolveTitle(drama) {
    if (drama <= 30) return 'Zen Legend';
    if (drama <= 65) return 'Mildly Spiraled';
    return 'Certified Soap Opera Star';
  }

  UW.registerGame({
    id: 'ghosted-simulator',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var stageIdx = 0;
      var drama = 0;
      var awaitingNext = false;
      var lastChoice = null;
      var newRecord = false;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.ghosted-simulator.lowestDrama', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Open Chat Thread' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('👻', 'ghost', '[ghost]', 'game-hero-emoji'),
            el('h2', { text: 'Ghosted Simulator' }),
            el('p', { className: 'muted', text: 'Survive 5 stages of being left on “Delivered” by Alex. Keep your Drama Meter low!' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Lowest Drama: ' + best + '%' }) : null,
            startBtn
          )
        );
      }

      function choose(choice) {
        if (state !== 'playing' || awaitingNext) return;
        drama = Math.min(100, drama + choice.drama);
        lastChoice = choice;
        awaitingNext = true;
        svc.audio.play(choice.drama <= 10 ? 'tap' : 'lose');
        svc.announce(choice.outcome + ' Drama Meter: ' + drama + '%.');
        renderStage();
      }

      function advance() {
        if (!awaitingNext || state !== 'playing') return;
        awaitingNext = false;
        lastChoice = null;
        stageIdx += 1;
        if (stageIdx >= UW.data.ghosted.length) {
          finish();
        } else {
          renderStage();
        }
      }

      function renderStage() {
        if (!container) return;
        var el = UW.el;
        var st = UW.data.ghosted[stageIdx];
        var face = drama <= 30 ? '🙂' : drama <= 65 ? '😬' : '🤯';
        var fillClass = 'progress-fill-scale' + (drama > 65 ? ' is-coral' : drama > 30 ? ' is-amber' : '');
        var fill = el('div', { className: fillClass });
        fill.style.transform = 'scaleX(' + (drama / 100).toFixed(2) + ')';

        var header = el('div', { className: 'chat-header-bar' },
          el('div', {},
            el('strong', { text: 'Alex 💚 Online 2m ago' }),
            el('div', { className: 'muted', text: st.timestamp })
          ),
          el('div', {},
            el('div', { className: 'mono', text: face + ' Drama: ' + drama + '%' }),
            el('div', { className: 'progress-track progress-track-sm' }, fill)
          )
        );

        var logNodes = [
          el('div', { className: 'msg-bubble msg-incoming', text: st.context })
        ];
        if (st.isTypingStage && !awaitingNext) {
          logNodes.push(el('div', { className: 'msg-bubble msg-incoming', text: '…' }));
        }
        if (awaitingNext && lastChoice) {
          logNodes.push(el('div', { className: 'msg-bubble msg-outgoing-blue', text: '[' + lastChoice.style + '] ' + lastChoice.text }));
          logNodes.push(el('div', { className: 'msg-bubble msg-system', text: lastChoice.outcome }));
        }

        var log = el('div', { className: 'chat-log' }, logNodes);
        var controls = null;

        if (awaitingNext) {
          var nextBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: stageIdx === 4 ? 'Read Final Reply →' : 'Next Stage →' });
          scope.on(nextBtn, 'click', advance);
          controls = nextBtn;
        } else {
          var stack = el('div', { className: 'reply-stack' });
          for (var i = 0; i < st.choices.length; i += 1) {
            (function (c, idx) {
              var btn = el('button', { type: 'button', className: 'btn reply-card-btn' },
                el('span', { className: 'key-badge', text: String(idx + 1) }),
                el('span', { text: '[' + c.style + '] ' + c.text })
              );
              scope.on(btn, 'click', function () { choose(c); });
              stack.appendChild(btn);
            })(st.choices[i], i);
          }
          controls = stack;
        }

        container.replaceChildren(
          el('div', { className: 'phone-mockup' }, header, log, controls)
        );
      }

      function finish() {
        state = 'finished';
        var title = resolveTitle(drama);
        svc.audio.play(drama <= 65 ? 'win' : 'lose');

        var prevBest = svc.storage.get('records.ghosted-simulator.lowestDrama', null);
        newRecord = prevBest === null || drama < prevBest;
        if (newRecord) {
          svc.storage.set('records.ghosted-simulator.lowestDrama', drama);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Alex replied! You finished as ' + title + ' with ' + drama + '% drama.');

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('👻', 'ghost', '[ghost]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'msg-bubble msg-incoming', text: 'Alex: “OMG SO SORRY MY PHONE FELL BEHIND MY BED AND DIED! Yes Friday works!!” ✓✓' }),
            el('div', { className: 'result-title', text: title }),
            el('p', { className: 'mono', text: 'Final Drama Meter: ' + drama + '%' }),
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
        stageIdx = 0;
        drama = 0;
        awaitingNext = false;
        lastChoice = null;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state !== 'playing') return;
          if (awaitingNext && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            advance();
            return;
          }
          if (!awaitingNext && e.key >= '1' && e.key <= '4') {
            var st = UW.data.ghosted[stageIdx];
            var idx = Number(e.key) - 1;
            if (st && st.choices[idx]) choose(st.choices[idx]);
          }
        });

        renderStage();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        stageIdx = 0;
        drama = 0;
        awaitingNext = false;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var title = resolveTitle(drama);
        return {
          gameId: 'ghosted-simulator',
          completed: state === 'finished',
          score: drama,
          label: title,
          shareText: '👻 Ghosted Simulator: Drama ' + drama + '% — ' + title + '. Alex’s phone was behind the bed.',
          stats: { drama: drama, title: title },
          newRecord: newRecord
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
