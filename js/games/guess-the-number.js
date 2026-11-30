(function () {
  'use strict';

  var UW = window.UW;

  function getRank(attempts) {
    if (attempts <= 4) return 'Psychic Mind-Reader';
    if (attempts <= 7) return 'Binary Search Pro';
    if (attempts <= 10) return 'Got There Eventually';
    return 'Did you guess every number in order?';
  }

  UW.registerGame({
    id: 'guess-the-number',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var secret = 0;
      var attempts = 0;
      var history = [];
      var feedback = 'Pick a whole number between 1 and 100.';
      var tempEmoji = '🌡️';
      var tempFill = 0;
      var newRecord = false;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.guess-the-number.fewestAttempts', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Guessing' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🔢', 'numbers', '[123]', 'game-hero-emoji'),
            el('h2', { text: 'Guess the Number' }),
            el('p', { className: 'muted', text: 'A secret whole number between 1 and 100 is chosen. Use temperature hints to find it!' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Fewest Attempts: ' + best }) : null,
            startBtn
          )
        );
      }

      function submitGuess(raw) {
        if (state !== 'playing') return;
        var trimmed = String(raw || '').trim();
        if (!trimmed || trimmed.length > 4 || !/^-?\d+$/.test(trimmed)) {
          feedback = 'Enter a whole number between 1 and 100';
          svc.audio.play('error');
          renderPlay();
          return;
        }
        var guess = Number(trimmed);
        if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
          feedback = 'Enter a whole number between 1 and 100';
          svc.audio.play('error');
          renderPlay();
          return;
        }

        attempts += 1;
        var diff = Math.abs(guess - secret);
        if (diff === 0) {
          history.unshift('🎯 ' + guess);
          if (history.length > 50) history.pop();
          finish();
          return;
        }

        var dir = guess < secret ? 'Too low!' : 'Too high!';
        var arrow = guess < secret ? '↑' : '↓';
        var prox = 'Freezing cold!';
        tempEmoji = '🥶';
        tempFill = 15;
        if (diff <= 5) {
          prox = 'Scorching hot!';
          tempEmoji = '🔥';
          tempFill = 95;
        } else if (diff <= 15) {
          prox = 'Warm!';
          tempEmoji = '🙂';
          tempFill = 65;
        } else if (diff <= 30) {
          prox = 'Chilly.';
          tempEmoji = '❄️';
          tempFill = 35;
        }

        feedback = dir + ' ' + prox;
        history.unshift(arrow + ' ' + guess);
        if (history.length > 50) history.pop();
        svc.audio.play('tap');
        svc.announce(feedback);
        renderPlay();
      }

      function renderPlay() {
        if (!container) return;
        var el = UW.el;
        var hud = el('div', { className: 'game-hud' },
          el('span', { text: 'Range: 1 – 100' }),
          el('span', { text: 'Attempts: ' + attempts })
        );

        var fill = el('div', { className: 'progress-fill-scale' + (tempFill >= 90 ? ' is-coral' : tempFill >= 60 ? ' is-amber' : ' is-cyan') });
        fill.style.transform = 'scaleX(' + (tempFill / 100).toFixed(2) + ')';

        var input = el('input', {
          type: 'text',
          inputmode: 'numeric',
          maxlength: '4',
          enterkeyhint: 'go',
          autocomplete: 'off',
          className: 'text-input',
          placeholder: '1–100',
          'aria-label': 'Enter a whole number between 1 and 100'
        });
        UW.safety.keepInputVisible(input);

        var guessBtn = el('button', { type: 'submit', className: 'btn btn-primary', text: 'Guess' });
        var form = el('form', { className: 'hero-actions' }, input, guessBtn);
        scope.on(form, 'submit', function (e) {
          e.preventDefault();
          submitGuess(input.value);
        });

        var chips = history.map(function (h) {
          return el('span', { className: 'category-pill mono', text: h });
        });

        container.replaceChildren(
          hud,
          el('div', { className: 'center-stage' },
            UW.emoji.span(tempEmoji, 'temperature', '[temp]', 'result-emoji'),
            el('div', { className: 'progress-track progress-track-sm' }, fill),
            el('div', { className: 'speech-bubble', text: feedback }),
            form,
            chips.length ? el('div', { className: 'result-stats-grid' }, chips) : null
          )
        );
        input.focus({ preventScroll: true });
      }

      function finish() {
        state = 'finished';
        svc.audio.play('win');

        var prevBest = svc.storage.get('records.guess-the-number.fewestAttempts', null);
        newRecord = prevBest === null || attempts < prevBest;
        if (newRecord) {
          svc.storage.set('records.guess-the-number.fewestAttempts', attempts);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Correct! Secret was ' + secret + '. ' + attempts + ' attempts. ' + res.label);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🔥', 'fire', '[win]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Secret: ' + secret }),
              el('span', { className: 'category-pill', text: 'Attempts: ' + attempts })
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
        secret = Math.floor(Math.random() * 100) + 1;
        attempts = 0;
        history = [];
        feedback = 'Pick a whole number between 1 and 100.';
        tempEmoji = '🌡️';
        tempFill = 0;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        renderPlay();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var rank = getRank(attempts);
        return {
          gameId: 'guess-the-number',
          completed: state === 'finished',
          score: attempts,
          label: rank,
          shareText: '🔢 I found the secret number in ' + attempts + ' guesses — ' + rank + '.',
          stats: { attempts: attempts, secret: secret },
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
