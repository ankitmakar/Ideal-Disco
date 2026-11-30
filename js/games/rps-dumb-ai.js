(function () {
  'use strict';

  var UW = window.UW;

  var MOVES = [
    { id: 'rock', emoji: '✊', label: '✊ Rock' },
    { id: 'paper', emoji: '✋', label: '✋ Paper' },
    { id: 'scissors', emoji: '✌️', label: '✌️ Scissors' }
  ];

  var BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

  var COMMENTS = {
    aiLose: ['I misclicked!', 'My random number generator had a cramp.', 'I was letting you win for morale.'],
    aiWin: ['Calculated 14 million futures and won all of them.', 'Outplayed by a toaster.', 'Bow before your silicon overlord.'],
    draw: ['Great minds think... identically.', 'Stop copying me!']
  };

  UW.registerGame({
    id: 'rps-dumb-ai',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var playerWins = 0;
      var aiWins = 0;
      var lastPlayerEmoji = '❓';
      var lastAiEmoji = '🤖';
      var bannerText = 'Pick Rock, Paper or Scissors! First to 3 wins.';
      var aiSpeech = 'Warming up my unbiased Math.random()...';
      var history = [];
      var lastComment = { aiLose: '', aiWin: '', draw: '' };
      var cooldown = false;
      var coolTid = 0;

      function pickComment(key) {
        var pool = COMMENTS[key];
        var pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick === lastComment[key] && pool.length > 1) {
          pick = pool[(pool.indexOf(pick) + 1) % pool.length];
        }
        lastComment[key] = pick;
        return pick;
      }

      function emojiFor(id) {
        for (var i = 0; i < MOVES.length; i += 1) {
          if (MOVES[i].id === id) return MOVES[i].emoji;
        }
        return '❓';
      }

      function playRound(playerId) {
        if (state === 'finished' || cooldown) return;
        if (state !== 'playing') start();

        cooldown = true;
        var aiId = ['rock', 'paper', 'scissors'][Math.floor(Math.random() * 3)];
        lastPlayerEmoji = emojiFor(playerId);
        lastAiEmoji = emojiFor(aiId);

        var outcome = '';
        if (playerId === aiId) {
          outcome = '🤝 DRAW';
          aiSpeech = pickComment('draw');
          svc.audio.play('tap');
        } else if (BEATS[playerId] === aiId) {
          playerWins += 1;
          outcome = '🎉 WIN';
          aiSpeech = pickComment('aiLose');
          svc.audio.play('win');
        } else {
          aiWins += 1;
          outcome = '💥 LOSE';
          aiSpeech = pickComment('aiWin');
          svc.audio.play('lose');
        }

        bannerText = outcome + ' · You ' + lastPlayerEmoji + ' vs AI ' + lastAiEmoji;
        history.unshift(bannerText);
        if (history.length > 10) history.pop();
        svc.announce(bannerText + '. ' + aiSpeech);

        if (playerWins >= 3 || aiWins >= 3) {
          cooldown = false;
          finish();
          return;
        }

        render();
        scope.clear(coolTid);
        coolTid = scope.timeout(function () {
          cooldown = false;
          render();
        }, 400);
      }

      function getMatchLabel() {
        if (playerWins === 3 && aiWins === 0) return 'Flawless Human';
        if (playerWins === 3) return 'Victorious Human';
        return 'Out-randomed by a Coin Flip';
      }

      function finish() {
        state = 'finished';
        var won = playerWins >= 3;
        if (won) {
          svc.storage.update('records.rps-dumb-ai.matchesWon', function (v) { return (v || 0) + 1; });
        }
        var res = getResult();
        svc.complete(res);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span(won ? '🏆' : '🤖', 'result', '[rps]', 'result-emoji'),
            el('div', { className: 'result-title', text: res.label }),
            el('p', { className: 'mono', text: 'Final Score: You ' + playerWins + ' – ' + aiWins + ' Dumb AI' }),
            el('p', { className: 'speech-bubble', text: '🤖 “' + aiSpeech + '”' }),
            el('div', { className: 'share-preview-box', text: res.shareText }),
            status,
            el('div', { className: 'result-actions' }, replayBtn, shareBtn, el('a', { href: '#/', className: 'btn', text: 'Back to Arcade' }))
          )
        );
      }

      function pips(count) {
        var s = '';
        for (var i = 0; i < 3; i += 1) s += i < count ? '●' : '○';
        return s;
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var hud = el('div', { className: 'game-hud' },
          el('span', { text: 'You: ' + pips(playerWins) + ' (' + playerWins + ')' }),
          el('span', { text: 'First to 3' }),
          el('span', { text: 'AI: ' + pips(aiWins) + ' (' + aiWins + ')' })
        );

        var faceOff = el('div', { className: 'hero-actions' },
          UW.emoji.span(lastPlayerEmoji, 'your pick', '[you]', 'result-emoji'),
          el('strong', { text: 'VS' }),
          UW.emoji.span(lastAiEmoji, 'ai pick', '[ai]', 'result-emoji')
        );

        var btns = MOVES.map(function (m) {
          var b = el('button', { type: 'button', className: 'btn btn-primary rps-btn', disabled: cooldown, text: m.label });
          scope.on(b, 'click', function () { playRound(m.id); });
          return b;
        });

        var histChips = history.map(function (line) {
          return el('span', { className: 'category-pill', text: line });
        });

        container.replaceChildren(
          hud,
          el('div', { className: 'center-stage' },
            faceOff,
            el('p', { className: 'mono', text: bannerText }),
            el('div', { className: 'speech-bubble', text: '🤖 “' + aiSpeech + '”' }),
            el('div', { className: 'hero-actions' }, btns),
            history.length ? el('div', { className: 'result-stats-grid' }, histChips) : null
          )
        );
      }

      function start() {
        if (state === 'playing') return;
        state = 'playing';
        svc.onStart();
      }

      function initKeys() {
        scope.on(window, 'keydown', function (e) {
          if (state === 'finished' || cooldown) return;
          var k = e.key.toLowerCase();
          if (k === 'r') playRound('rock');
          else if (k === 'p') playRound('paper');
          else if (k === 's') playRound('scissors');
        });
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        playerWins = 0;
        aiWins = 0;
        lastPlayerEmoji = '❓';
        lastAiEmoji = '🤖';
        bannerText = 'Pick Rock, Paper or Scissors! First to 3 wins.';
        aiSpeech = 'Warming up my unbiased Math.random()...';
        history = [];
        cooldown = false;
        initKeys();
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var won = playerWins >= 3;
        return {
          gameId: 'rps-dumb-ai',
          completed: state === 'finished',
          score: playerWins,
          label: getMatchLabel(),
          shareText: won
            ? ('✊ I beat the Dumb AI ' + playerWins + '–' + aiWins + ' in Rock Paper Scissors.')
            : ('✊ I lost to the Dumb AI ' + playerWins + '–' + aiWins + ' in Rock Paper Scissors.'),
          stats: { playerWins: playerWins, aiWins: aiWins },
          newRecord: false
        };
      }

      return {
        init: function (c, s) {
          container = c;
          svc = s;
          scope = svc.createScope();
          initKeys();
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
