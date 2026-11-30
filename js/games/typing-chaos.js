(function () {
  'use strict';

  var UW = window.UW;

  function getWpmLabel(wpm) {
    if (wpm < 20) return 'Hunt-and-Peck Hero';
    if (wpm < 40) return 'Casual Typist';
    if (wpm < 60) return 'Fast Fingers';
    return 'Keyboard Tornado';
  }

  UW.registerGame({
    id: 'typing-chaos',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var target = '';
      var typed = '';
      var durationMs = 25000;
      var remainingMs = 25000;
      var elapsedTypingMs = 0;
      var typingStarted = false;
      var lastTickMs = 0;
      var tickId = 0;
      var newRecord = false;
      var spans = [];
      var timeEl = null;
      var wpmEl = null;
      var accEl = null;

      function isTouchPrimary() {
        return Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        durationMs = isTouchPrimary() ? 35000 : 25000;
        var best = svc.storage.get('records.typing-chaos.bestWpm', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Typing (' + (durationMs / 1000) + 's)' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('⌨️', 'keyboard', '[type]', 'game-hero-emoji'),
            el('h2', { text: 'Typing Chaos' }),
            el('p', { className: 'muted', text: 'Match exact capitalization, spaces and punctuation. Timer (' + (durationMs / 1000) + 's) starts on your first keystroke!' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + ' WPM' }) : null,
            startBtn
          )
        );
      }

      function computeStats() {
        var correctChars = 0;
        var len = Math.min(typed.length, target.length);
        for (var i = 0; i < len; i += 1) {
          if (typed[i] === target[i]) correctChars += 1;
        }
        var accuracy = typed.length === 0 ? 0 : Math.round((correctChars / typed.length) * 100);
        var elapsedMinutes = Math.max(0.05, elapsedTypingMs / 60000);
        var wpm = typed.length === 0 ? 0 : Math.round((correctChars / 5) / elapsedMinutes);
        return { correctChars: correctChars, accuracy: accuracy, wpm: wpm };
      }

      function updateCharSpans() {
        var caretOff = svc.settings.reducedMotion() || svc.settings.lite();
        for (var i = 0; i < spans.length; i += 1) {
          var cls = 'char-pending';
          if (i < typed.length) {
            cls = typed[i] === target[i] ? 'char-correct' : 'char-wrong';
          } else if (i === typed.length && !caretOff) {
            cls = 'char-pending char-next';
          }
          if (spans[i].className !== cls) {
            spans[i].className = cls;
          }
        }
      }

      function startClock() {
        scope.clear(tickId);
        lastTickMs = performance.now();
        tickId = scope.interval(function () {
          if (state !== 'playing' || !typingStarted) return;
          var now = performance.now();
          var dt = Math.min(250, Math.max(0, now - lastTickMs));
          lastTickMs = now;
          elapsedTypingMs += dt;
          remainingMs = Math.max(0, remainingMs - dt);

          var st = computeStats();
          if (timeEl) timeEl.textContent = '⏱ ' + (remainingMs / 1000).toFixed(1) + 's';
          if (wpmEl) wpmEl.textContent = 'WPM: ' + st.wpm;
          if (accEl) accEl.textContent = 'Acc: ' + st.accuracy + '%';

          if (remainingMs <= 0) {
            finish(false);
          }
        }, 100);
      }

      function renderPlay() {
        if (!container) return;
        var el = UW.el;
        timeEl = el('span', { text: '⏱ ' + (durationMs / 1000).toFixed(1) + 's' });
        wpmEl = el('span', { text: 'WPM: 0' });
        accEl = el('span', { text: 'Acc: 0%' });
        var hud = el('div', { className: 'game-hud' }, timeEl, wpmEl, accEl);

        var box = el('div', { className: 'typing-display', 'aria-label': 'Target sentence' });
        spans = [];
        for (var i = 0; i < target.length; i += 1) {
          var sp = el('span', { className: 'char-pending', text: target[i] });
          spans.push(sp);
          box.appendChild(sp);
        }
        updateCharSpans();

        var input = el('textarea', {
          className: 'text-input',
          rows: '3',
          maxlength: String(target.length + 10),
          autocomplete: 'off',
          autocorrect: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
          placeholder: 'Start typing above sentence to start the clock...',
          'aria-label': 'Type the exact sentence here'
        });
        UW.safety.keepInputVisible(input);

        scope.on(input, 'paste', function (e) {
          e.preventDefault();
          svc.audio.play('error');
        });

        scope.on(input, 'input', function (e) {
          if (state !== 'playing') return;
          var val = String(e.target.value || '').slice(0, target.length + 10);
          if (e.target.value !== val) e.target.value = val;

          if (!typingStarted) {
            if (val.length > 5) {
              e.target.value = '';
              typed = '';
              svc.audio.play('error');
              return;
            }
            typingStarted = true;
            startClock();
          }
          typed = val;
          updateCharSpans();
          var st = computeStats();
          if (wpmEl) wpmEl.textContent = 'WPM: ' + st.wpm;
          if (accEl) accEl.textContent = 'Acc: ' + st.accuracy + '%';

          if (typed === target) {
            finish(true);
          }
        });

        container.replaceChildren(
          hud,
          el('p', { className: 'category-pill', text: 'Match exact capitalization, spaces, and punctuation.' }),
          box,
          input
        );
        input.focus();
      }

      function finish(matchedExact) {
        scope.clear(tickId);
        tickId = 0;
        state = 'finished';
        var st = computeStats();
        svc.audio.play(matchedExact ? 'win' : 'lose');

        var prevBest = svc.storage.get('records.typing-chaos.bestWpm', null);
        var cappedWpm = Math.min(250, st.wpm);
        newRecord = prevBest === null || cappedWpm > prevBest;
        if (newRecord && cappedWpm > 0) {
          svc.storage.set('records.typing-chaos.bestWpm', cappedWpm);
        } else {
          newRecord = false;
        }

        var res = getResult();
        svc.complete(res);
        svc.announce((matchedExact ? 'Sentence completed! ' : 'Time is up! ') + st.wpm + ' WPM, ' + st.accuracy + '% accuracy.');

        if (!container) return;
        var el = UW.el;
        var secs = Number((elapsedTypingMs / 1000).toFixed(1));
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span(matchedExact ? '🎉' : '⌨️', 'typing', '[type]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: matchedExact ? res.label : 'Time’s up' }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: st.wpm + ' WPM' }),
              el('span', { className: 'category-pill', text: st.accuracy + '% accuracy' }),
              el('span', { className: 'category-pill', text: secs + 's' })
            ),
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
        var prompts = UW.data.typing || [];
        target = prompts[Math.floor(Math.random() * prompts.length)];
        typed = '';
        durationMs = isTouchPrimary() ? 35000 : 25000;
        remainingMs = durationMs;
        elapsedTypingMs = 0;
        typingStarted = false;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        renderPlay();
      }

      function pause() {
        if (state !== 'playing') return;
        scope.clear(tickId);
        tickId = 0;
        state = 'paused';
      }

      function resume() {
        if (state !== 'paused') return;
        state = 'playing';
        if (typingStarted) startClock();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        typed = '';
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        spans = [];
        state = 'destroyed';
      }

      function getResult() {
        var st = computeStats();
        return {
          gameId: 'typing-chaos',
          completed: state === 'finished',
          score: st.wpm,
          label: getWpmLabel(st.wpm),
          shareText: '⌨️ Typing Chaos: ' + st.wpm + ' WPM at ' + st.accuracy + '% accuracy.',
          stats: { wpm: st.wpm, accuracy: st.accuracy, seconds: Number((elapsedTypingMs / 1000).toFixed(1)) },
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
        pause: pause,
        resume: resume,
        reset: reset,
        destroy: destroy,
        getResult: getResult
      };
    }
  });
})();
