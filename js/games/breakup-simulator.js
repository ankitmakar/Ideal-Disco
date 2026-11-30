(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'breakup-simulator',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var battery = 100;
      var scenarioIndex = 0;
      var flags = [];
      var history = [];
      var biggestMistake = null;
      var ending = null;
      var awaitingNext = false;
      var lastStep = null;
      var newRecord = false;
      var deltaTid = 0;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.breakup-simulator.bestBattery', null);
        var unlocked = svc.storage.get('records.breakup-simulator.endingsUnlocked', []);
        var startBtn = el('button', { type: 'button', className: 'btn btn-romance btn-lg', text: 'Start Texting Sam 💬' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('💔', 'broken heart', '[heart]', 'game-hero-emoji'),
            el('h2', { text: 'The Breakup Simulator' }),
            el('p', { className: 'muted', text: 'Satire about texting habits, not real relationship advice. Survive 10 messages from Sam while protecting your Relationship Battery!' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + '% · Endings: ' + unlocked.length + '/7' }) : null,
            startBtn
          )
        );
      }

      function pickChoice(choice) {
        if (state !== 'playing' || awaitingNext) return;
        var sc = UW.data.breakup.SCENARIOS[scenarioIndex];
        battery = Math.max(0, Math.min(100, battery + choice.change));
        flags.push(choice.flag);

        var entry = {
          scenarioId: sc.id,
          incoming: sc.incoming,
          choiceText: choice.text,
          change: choice.change,
          feedback: choice.feedback
        };
        history.push(entry);

        if (choice.change < 0) {
          if (!biggestMistake || choice.change < biggestMistake.change) {
            biggestMistake = {
              scenarioId: sc.id,
              choiceText: choice.text,
              change: choice.change,
              feedback: choice.feedback
            };
          }
        }

        svc.audio.play(choice.change >= 0 ? 'win' : 'lose');
        svc.announce('Battery ' + battery + '%. ' + choice.feedback);
        lastStep = entry;
        awaitingNext = true;
        renderChat();
      }

      function advanceNext() {
        if (!awaitingNext || state !== 'playing') return;
        awaitingNext = false;
        lastStep = null;
        scenarioIndex += 1;
        if (scenarioIndex >= UW.data.breakup.SCENARIOS.length) {
          finish();
        } else {
          renderChat();
        }
      }

      function renderChat() {
        if (!container) return;
        var el = UW.el;
        var sc = UW.data.breakup.SCENARIOS[scenarioIndex];
        var barClass = 'progress-fill-scale' + (battery < 30 ? ' is-coral' : battery < 55 ? ' is-amber' : '');
        var fill = el('div', { className: barClass });
        fill.style.transform = 'scaleX(' + (battery / 100).toFixed(2) + ')';

        var deltaBadge = null;
        if (awaitingNext && lastStep) {
          var sign = lastStep.change >= 0 ? '+' : '';
          deltaBadge = el('span', { className: 'category-pill mono', text: sign + lastStep.change + '%' });
          if (!svc.settings.reducedMotion() && !svc.settings.lite()) {
            scope.clear(deltaTid);
            deltaTid = scope.timeout(function () {
              if (deltaBadge) deltaBadge.hidden = true;
            }, 800);
          }
        }

        var header = el('div', { className: 'chat-header-bar' },
          el('div', {},
            el('strong', { text: 'Sam 💬 · typing…' }),
            el('div', { className: 'muted', text: 'Message ' + (scenarioIndex + 1) + ' of 10' })
          ),
          el('div', {},
            el('div', { className: 'mono', text: '🔋 ' + battery + '%' }, ' ', deltaBadge),
            el('div', { className: 'progress-track progress-track-sm' }, fill)
          )
        );

        var logNodes = [];
        var startHist = Math.max(0, history.length - 2);
        for (var i = startHist; i < history.length; i += 1) {
          var h = history[i];
          logNodes.push(el('div', { className: 'msg-bubble msg-incoming', text: h.incoming }));
          logNodes.push(el('div', { className: 'msg-bubble msg-outgoing', text: h.choiceText }));
          logNodes.push(el('div', { className: 'msg-bubble msg-system', text: (h.change >= 0 ? '+' : '') + h.change + '% · ' + h.feedback }));
        }
        if (!awaitingNext) {
          logNodes.push(el('div', { className: 'msg-bubble msg-incoming', text: sc.incoming }));
        }

        var log = el('div', { className: 'chat-log' }, logNodes);
        var controlsNode = null;

        if (awaitingNext) {
          var nextBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: scenarioIndex === 9 ? 'See Final Ending →' : 'Next Message →' });
          scope.on(nextBtn, 'click', advanceNext);
          controlsNode = nextBtn;
        } else {
          var stack = el('div', { className: 'reply-stack' });
          for (var c = 0; c < sc.choices.length; c += 1) {
            (function (choice) {
              var btn = el('button', { type: 'button', className: 'btn reply-card-btn' },
                el('span', { className: 'key-badge', text: choice.key }),
                el('span', { text: choice.text })
              );
              scope.on(btn, 'click', function () { pickChoice(choice); });
              stack.appendChild(btn);
            })(sc.choices[c]);
          }
          controlsNode = stack;
        }

        container.replaceChildren(el('div', { className: 'chat-shell' }, header, log, controlsNode));
        log.scrollTop = log.scrollHeight;
      }

      function finish() {
        state = 'finished';
        ending = UW.data.breakup.resolveEnding(battery, flags);
        svc.audio.play((ending.id === 'soulmate' || ending.id === 'barely') ? 'win' : 'lose');

        var prevBest = svc.storage.get('records.breakup-simulator.bestBattery', null);
        newRecord = prevBest === null || battery > prevBest;
        if (newRecord) {
          svc.storage.set('records.breakup-simulator.bestBattery', battery);
        }

        UW.storage.update('records.breakup-simulator.endingsUnlocked', function (arr) {
          var next = Array.isArray(arr) ? arr.slice() : [];
          if (next.indexOf(ending.title) === -1) next.push(ending.title);
          return next;
        });

        var res = getResult();
        svc.complete(res);
        svc.announce('Ending: ' + ending.title + '. Battery: ' + battery + '%.');

        if (!container) return;
        var el = UW.el;
        var mistakeStr = biggestMistake
          ? ('“' + biggestMistake.choiceText + '” (' + biggestMistake.change + '%) — ' + biggestMistake.feedback)
          : 'None — suspiciously smooth!';

        var flagCounts = {};
        for (var i = 0; i < flags.length; i += 1) {
          flagCounts[flags[i]] = (flagCounts[flags[i]] || 0) + 1;
        }
        var flagChips = Object.keys(flagCounts).map(function (fk) {
          return el('span', { className: 'category-pill', text: fk + (flagCounts[fk] > 1 ? (' ×' + flagCounts[fk]) : '') });
        });

        var replayBtn = el('button', { type: 'button', className: 'btn btn-romance', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span(ending.emoji, ending.title, '[' + ending.id + ']', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('span', { className: 'category-pill', text: '🔋 Final Battery: ' + battery + '%' }),
            el('div', { className: 'result-title', text: ending.title }),
            el('p', { text: ending.roast }),
            el('div', { className: 'panel' },
              el('strong', { text: '🤦 Biggest Mistake: ' }),
              el('span', { text: mistakeStr })
            ),
            el('div', { className: 'result-stats-grid' }, flagChips),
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
        battery = 100;
        scenarioIndex = 0;
        flags = [];
        history = [];
        biggestMistake = null;
        ending = null;
        awaitingNext = false;
        lastStep = null;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state !== 'playing') return;
          if (awaitingNext && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            advanceNext();
            return;
          }
          if (!awaitingNext && e.key >= '1' && e.key <= '4') {
            var sc = UW.data.breakup.SCENARIOS[scenarioIndex];
            var idx = Number(e.key) - 1;
            if (sc && sc.choices[idx]) pickChoice(sc.choices[idx]);
          }
        });

        renderChat();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        battery = 100;
        scenarioIndex = 0;
        flags = [];
        history = [];
        biggestMistake = null;
        ending = null;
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
        var title = ending ? ending.title : 'Pending';
        var mistakeChoice = biggestMistake ? biggestMistake.choiceText : 'None';
        return {
          gameId: 'breakup-simulator',
          completed: state === 'finished',
          score: battery,
          label: title,
          shareText: ending
            ? ('💔 The Breakup Simulator — Ending: ' + title + ' | Battery: ' + battery + '% | Biggest mistake: “' + mistakeChoice + '”')
            : '',
          stats: {
            battery: battery,
            endingId: ending ? ending.id : null,
            flags: flags.slice(),
            biggestMistake: biggestMistake
          },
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
