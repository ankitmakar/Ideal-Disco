(function () {
  'use strict';

  var UW = window.UW;

  var SYMBOLS = [
    { ch: '🎮', name: 'gamepad' },
    { ch: '👾', name: 'alien' },
    { ch: '🕹️', name: 'joystick' },
    { ch: '🚀', name: 'rocket' },
    { ch: '🍕', name: 'pizza' },
    { ch: '🎲', name: 'die' },
    { ch: '🧩', name: 'puzzle' },
    { ch: '⭐', name: 'star' }
  ];

  function getRank(moves) {
    if (moves <= 10) return 'Photographic Memory';
    if (moves <= 14) return 'Sharp Cookie';
    if (moves <= 20) return 'Goldfish Plus';
    return 'Wait, What Were We Doing?';
  }

  UW.registerGame({
    id: 'memory-match',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var cards = [];
      var flipped = [];
      var matched = {};
      var matchedCount = 0;
      var moves = 0;
      var isLocked = false;
      var elapsedMs = 0;
      var timerStarted = false;
      var lastTickMs = 0;
      var tickId = 0;
      var lockTid = 0;
      var newRecord = false;
      var timeEl = null;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var bestMoves = svc.storage.get('records.memory-match.bestMoves', null);
        var bestSec = svc.storage.get('records.memory-match.bestSeconds', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Deal 4×4 Grid' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🃏', 'joker card', '[cards]', 'game-hero-emoji'),
            el('h2', { text: 'Memory Match' }),
            el('p', { className: 'muted', text: 'Match all 8 pairs on the 4×4 grid in as few pair attempts as possible.' }),
            bestMoves !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + bestMoves + ' moves (' + bestSec + 's)' }) : null,
            startBtn
          )
        );
      }

      function startClock() {
        scope.clear(tickId);
        lastTickMs = performance.now();
        tickId = scope.interval(function () {
          if (state !== 'playing' || !timerStarted) return;
          var now = performance.now();
          elapsedMs += Math.min(1200, Math.max(0, now - lastTickMs));
          lastTickMs = now;
          if (timeEl) timeEl.textContent = '⏱ ' + Math.floor(elapsedMs / 1000) + 's';
        }, 1000);
      }

      function flipCard(idx) {
        if (state !== 'playing' || isLocked) return;
        if (matched[idx] || flipped.indexOf(idx) !== -1) return;

        if (!timerStarted) {
          timerStarted = true;
          startClock();
        }

        svc.audio.play('tap');
        flipped.push(idx);
        renderGrid(idx);

        if (flipped.length === 2) {
          moves += 1;
          var a = flipped[0];
          var b = flipped[1];
          if (cards[a].ch === cards[b].ch) {
            matched[a] = true;
            matched[b] = true;
            matchedCount += 2;
            flipped = [];
            svc.audio.play('win');
            renderGrid(b);
            if (matchedCount === 16) {
              finish();
            }
          } else {
            isLocked = true;
            svc.audio.play('lose');
            scope.clear(lockTid);
            lockTid = scope.timeout(function () {
              flipped = [];
              isLocked = false;
              renderGrid(b);
            }, 750);
          }
        }
      }

      function renderGrid(focusIdx) {
        if (!container) return;
        var el = UW.el;
        var secs = Math.floor(elapsedMs / 1000);
        timeEl = el('span', { text: '⏱ ' + secs + 's' });
        var hud = el('div', { className: 'game-hud' },
          el('span', { text: 'Moves: ' + moves }),
          el('span', { text: 'Pairs: ' + (matchedCount / 2) + '/8' }),
          timeEl
        );

        var grid = el('div', { className: 'memory-grid' });
        var btnRefs = [];
        for (var i = 0; i < cards.length; i += 1) {
          (function (idx) {
            var isMat = Boolean(matched[idx]);
            var isFlip = flipped.indexOf(idx) !== -1;
            var shown = isMat || isFlip;
            var cls = 'memory-card' + (isMat ? ' matched' : isFlip ? ' flipped' : '');
            var label = 'Card ' + (idx + 1) + ', ' + (shown ? cards[idx].name : 'face down');
            var btn = el('button', {
              type: 'button',
              className: cls,
              'aria-label': label,
              disabled: isMat,
              text: shown ? cards[idx].ch : '❓'
            });
            scope.on(btn, 'click', function () { flipCard(idx); });
            scope.on(btn, 'keydown', function (e) {
              var next = -1;
              if (e.key === 'ArrowRight') next = (idx + 1) % 16;
              else if (e.key === 'ArrowLeft') next = (idx + 15) % 16;
              else if (e.key === 'ArrowDown') next = (idx + 4) % 16;
              else if (e.key === 'ArrowUp') next = (idx + 12) % 16;
              if (next !== -1) {
                e.preventDefault();
                if (btnRefs[next]) btnRefs[next].focus();
              }
            });
            btnRefs.push(btn);
            grid.appendChild(btn);
          })(i);
        }

        container.replaceChildren(hud, el('div', { className: 'center-stage' }, grid));
        if (typeof focusIdx === 'number' && btnRefs[focusIdx] && !btnRefs[focusIdx].disabled) {
          btnRefs[focusIdx].focus();
        }
      }

      function finish() {
        scope.clear(tickId);
        scope.clear(lockTid);
        tickId = 0;
        lockTid = 0;
        state = 'finished';
        svc.audio.play('win');

        var secs = Math.max(1, Math.round(elapsedMs / 1000));
        var prevMoves = svc.storage.get('records.memory-match.bestMoves', null);
        var prevSec = svc.storage.get('records.memory-match.bestSeconds', null);
        newRecord = prevMoves === null || moves < prevMoves;
        if (newRecord) {
          svc.storage.set('records.memory-match.bestMoves', moves);
        }
        if (prevSec === null || secs < prevSec) {
          svc.storage.set('records.memory-match.bestSeconds', secs);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Matched all 8 pairs in ' + moves + ' moves and ' + secs + ' seconds.');

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🃏', 'joker card', '[cards]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Moves: ' + moves }),
              el('span', { className: 'category-pill', text: 'Time: ' + secs + 's' })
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
        var deck = SYMBOLS.concat(SYMBOLS);
        for (var i = deck.length - 1; i > 0; i -= 1) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = deck[i];
          deck[i] = deck[j];
          deck[j] = t;
        }
        cards = deck;
        flipped = [];
        matched = {};
        matchedCount = 0;
        moves = 0;
        isLocked = false;
        elapsedMs = 0;
        timerStarted = false;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        renderGrid(0);
      }

      function pause() {
        if (state !== 'playing') return;
        scope.clear(tickId);
        scope.clear(lockTid);
        tickId = 0;
        lockTid = 0;
        state = 'paused';
      }

      function resume() {
        if (state !== 'paused') return;
        state = 'playing';
        if (isLocked && flipped.length === 2) {
          flipped = [];
          isLocked = false;
          renderGrid(0);
        }
        if (timerStarted) startClock();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        cards = [];
        flipped = [];
        matched = {};
        matchedCount = 0;
        moves = 0;
        isLocked = false;
        elapsedMs = 0;
        timerStarted = false;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        timeEl = null;
        state = 'destroyed';
      }

      function getResult() {
        var secs = Math.max(1, Math.round(elapsedMs / 1000));
        return {
          gameId: 'memory-match',
          completed: state === 'finished',
          score: moves,
          label: getRank(moves),
          shareText: '🃏 I cleared Memory Match in ' + moves + ' moves and ' + secs + 's.',
          stats: { moves: moves, seconds: secs },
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
