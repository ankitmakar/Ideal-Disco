(function () {
  'use strict';

  var UW = window.UW;

  function normalize(s) {
    return String(s || '')
      .slice(0, 64)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ');
  }

  function getTitle(score) {
    if (score >= 900) return 'Emoji Whisperer';
    if (score >= 700) return 'Fluent in Nonsense';
    if (score >= 400) return 'Tourist with a Phrasebook';
    return 'Lost in Translation';
  }

  UW.registerGame({
    id: 'emoji-translation',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var puzzles = [];
      var index = 0;
      var score = 0;
      var solved = 0;
      var wrongCount = 0;
      var hintUsed = false;
      var feedback = '';
      var newRecord = false;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.emoji-translation.bestScore', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start 10-Puzzle Round' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🔤', 'letters', '[emoji]', 'game-hero-emoji'),
            el('h2', { text: 'Emoji Translation' }),
            el('p', { className: 'muted', text: 'Decode 10 emoji clues (100 pts each). Hints cost 30 points; 3 wrong guesses skips the clue.' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + '/1000' }) : null,
            startBtn
          )
        );
      }

      function nextPuzzle() {
        index += 1;
        wrongCount = 0;
        hintUsed = false;
        feedback = '';
        if (index >= puzzles.length) {
          finish();
        } else {
          renderClue();
        }
      }

      function checkGuess(raw) {
        if (state !== 'playing') return;
        var guess = normalize(raw);
        if (!guess) {
          feedback = 'Type a phrase first!';
          renderClue();
          return;
        }
        var p = puzzles[index];
        var accepted = [p.answer].concat(p.synonyms || []).map(normalize);
        if (accepted.indexOf(guess) !== -1) {
          var pts = hintUsed ? 70 : 100;
          score += pts;
          solved += 1;
          svc.audio.play('win');
          svc.announce('Correct! +' + pts + ' points.');
          nextPuzzle();
        } else {
          wrongCount += 1;
          svc.audio.play('lose');
          if (wrongCount >= 3) {
            svc.announce('3 wrong guesses. Answer was ' + p.answer);
            nextPuzzle();
          } else {
            feedback = '🤔 Not quite! (' + (3 - wrongCount) + ' tries left)';
            renderClue();
          }
        }
      }

      function renderClue() {
        if (!container) return;
        var el = UW.el;
        var p = puzzles[index];

        var dots = [];
        for (var d = 0; d < 10; d += 1) {
          dots.push(el('span', { text: d <= index ? '●' : '○' }));
        }

        var hud = el('div', { className: 'game-hud' },
          el('span', { text: 'Clue ' + (index + 1) + ' / 10' }),
          el('div', { className: 'dots-row', 'aria-hidden': 'true' }, dots),
          el('span', { text: '⭐ ' + score + ' / 1000' })
        );

        var clueCard = el('div', { className: 'panel-raised' },
          UW.emoji.span(p.emojis, p.label, '[' + p.label + ']', 'emoji-clue-big')
        );

        var input = el('input', {
          type: 'text',
          className: 'text-input',
          maxlength: '64',
          autocapitalize: 'off',
          autocorrect: 'off',
          autocomplete: 'off',
          enterkeyhint: 'go',
          placeholder: 'Type your answer...',
          'aria-label': 'Type the phrase for ' + p.label
        });
        UW.safety.keepInputVisible(input);

        var checkBtn = el('button', { type: 'submit', className: 'btn btn-primary', text: 'Check' });
        var form = el('form', { className: 'hero-actions' }, input, checkBtn);
        scope.on(form, 'submit', function (e) {
          e.preventDefault();
          checkGuess(input.value);
        });

        var hintBtn = el('button', {
          type: 'button',
          className: 'btn',
          disabled: hintUsed,
          text: hintUsed ? '💡 Hint Used (−30 pts)' : '💡 Use Hint (−30 pts)'
        });
        scope.on(hintBtn, 'click', function () {
          svc.audio.play('tap');
          hintUsed = true;
          renderClue();
        });

        var skipBtn = el('button', { type: 'button', className: 'btn btn-ghost', text: 'Skip (0 pts)' });
        scope.on(skipBtn, 'click', function () {
          svc.audio.play('tap');
          svc.announce('Skipped. Answer was ' + p.answer);
          nextPuzzle();
        });

        container.replaceChildren(
          hud,
          el('div', { className: 'center-stage' },
            clueCard,
            hintUsed ? el('div', { className: 'speech-bubble', text: '💡 ' + p.hint }) : null,
            feedback ? el('p', { className: 'category-pill', text: feedback }) : null,
            form,
            el('div', { className: 'hero-actions' }, hintBtn, skipBtn)
          )
        );
        input.focus({ preventScroll: true });
      }

      function finish() {
        state = 'finished';
        svc.audio.play('win');

        var prevBest = svc.storage.get('records.emoji-translation.bestScore', null);
        newRecord = prevBest === null || score > prevBest;
        if (newRecord) {
          svc.storage.set('records.emoji-translation.bestScore', score);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Round complete! ' + score + ' out of 1000. ' + res.label);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🔤', 'letters', '[emoji]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Score: ' + score + ' / 1000' }),
              el('span', { className: 'category-pill', text: 'Solved: ' + solved + ' / 10' })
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
        var copy = (UW.data.emojiPuzzles || []).slice();
        for (var i = copy.length - 1; i > 0; i -= 1) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = copy[i];
          copy[i] = copy[j];
          copy[j] = t;
        }
        puzzles = copy.slice(0, 10);
        index = 0;
        score = 0;
        solved = 0;
        wrongCount = 0;
        hintUsed = false;
        feedback = '';
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        renderClue();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        score = 0;
        solved = 0;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var title = getTitle(score);
        return {
          gameId: 'emoji-translation',
          completed: state === 'finished',
          score: score,
          label: title,
          shareText: '🔤 Emoji Translation: ' + score + '/1000 — ' + title + '.',
          stats: { score: score, solved: solved },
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
