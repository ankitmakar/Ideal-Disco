(function () {
  'use strict';

  var UW = window.UW;
  var MEMES = ['🐶', '😹', '📈', '🥔', '🤖'];

  function getLabel(score) {
    if (score <= 60) return 'Meme Rookie';
    if (score <= 120) return 'Meme Handler';
    return 'Meme Lord';
  }

  UW.registerGame({
    id: 'whack-a-meme',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var score = 0;
      var hits = 0;
      var misses = 0;
      var remainingMs = 30000;
      var activeCell = -1;
      var lastCell = -1;
      var activeType = null;
      var activeIcon = '';
      var rafId = 0;
      var spawnTid = 0;
      var expireTid = 0;
      var lastHudMs = 0;
      var lastAnnounceMs = 0;
      var newRecord = false;
      var cells = [];
      var timeEl = null;
      var scoreEl = null;
      var missEl = null;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.whack-a-meme.bestScore', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start 30s Round' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🔨', 'hammer', '[whack]', 'game-hero-emoji'),
            el('h2', { text: 'Whack-a-Meme' }),
            el('p', { className: 'muted', text: 'Tap popping memes (+10), avoid ⚠️ spam decoys (−5). Keys 1–9 work too!' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best }) : null,
            startBtn
          )
        );
      }

      function clearHole() {
        if (activeCell >= 0 && cells[activeCell]) {
          cells[activeCell].className = 'whack-hole';
          cells[activeCell].textContent = String(activeCell + 1);
        }
        activeCell = -1;
        activeType = null;
      }

      function spawnNext() {
        if (state !== 'playing') return;
        scope.clear(expireTid);
        clearHole();

        var candidates = [];
        for (var i = 0; i < 9; i += 1) {
          if (i !== lastCell) candidates.push(i);
        }
        var idx = candidates[Math.floor(Math.random() * candidates.length)];
        lastCell = idx;

        var isDecoy = Math.random() < 0.2;
        activeCell = idx;
        activeType = isDecoy ? 'decoy' : 'meme';
        activeIcon = isDecoy ? '⚠️' : MEMES[Math.floor(Math.random() * MEMES.length)];

        var cell = cells[idx];
        if (cell) {
          cell.className = 'whack-hole ' + (isDecoy ? 'has-decoy' : 'has-meme');
          cell.replaceChildren(
            UW.emoji.span(activeIcon, isDecoy ? 'spam decoy' : 'meme', isDecoy ? '[AD]' : '[MEME]'),
            UW.el('span', { className: 'muted', text: isDecoy ? 'AD!' : 'MEME' })
          );
        }

        var now = performance.now();
        if (now - lastAnnounceMs >= 1000) {
          lastAnnounceMs = now;
          svc.announce((isDecoy ? 'Spam decoy' : 'Meme') + ' in cell ' + (idx + 1));
        }

        var baseVis = Math.max(650, 1100 - score * 10);
        var visibleMs = (svc.settings.reducedMotion() || svc.settings.lite())
          ? Math.max(1000, baseVis)
          : baseVis;

        expireTid = scope.timeout(function () {
          if (state !== 'playing') return;
          if (activeType === 'meme') {
            misses += 1;
            if (missEl) missEl.textContent = '❌ Misses: ' + misses;
          }
          clearHole();
          spawnTid = scope.timeout(spawnNext, 300);
        }, visibleMs);
      }

      function whack(idx) {
        if (state !== 'playing') return;
        if (idx === activeCell) {
          scope.clear(expireTid);
          var cell = cells[idx];
          if (activeType === 'meme') {
            hits += 1;
            score += 10;
            svc.audio.play('win');
            clearHole();
            if (cell) cell.textContent = '✨';
          } else {
            misses += 1;
            score = Math.max(0, score - 5);
            svc.audio.play('lose');
            clearHole();
            if (cell) cell.textContent = '💥';
          }
          if (scoreEl) scoreEl.textContent = '⭐ Score: ' + score;
          if (missEl) missEl.textContent = '❌ Misses: ' + misses;
          scope.clear(spawnTid);
          spawnTid = scope.timeout(spawnNext, 300);
        } else {
          misses += 1;
          svc.audio.play('tap');
          if (missEl) missEl.textContent = '❌ Misses: ' + misses;
        }
      }

      function startClock() {
        scope.clear(rafId);
        lastHudMs = 0;
        rafId = scope.raf(function (dt, now) {
          if (state !== 'playing') return;
          remainingMs = Math.max(0, remainingMs - dt);
          if (now - lastHudMs >= 100 || remainingMs === 0) {
            lastHudMs = now;
            if (timeEl) timeEl.textContent = '⏱ ' + (remainingMs / 1000).toFixed(1) + 's';
          }
          if (remainingMs <= 0) {
            finish();
          }
        });
      }

      function renderPlay() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.whack-a-meme.bestScore', 0);

        timeEl = el('span', { text: '⏱ 30.0s' });
        scoreEl = el('span', { text: '⭐ Score: 0' });
        missEl = el('span', { text: '❌ Misses: 0' });
        var hud = el('div', { className: 'game-hud' }, timeEl, scoreEl, missEl, el('span', { text: '🏆 ' + best }));

        cells = [];
        for (var i = 0; i < 9; i += 1) {
          (function (idx) {
            var btn = el('button', {
              type: 'button',
              className: 'whack-hole',
              'aria-label': 'Cell ' + (idx + 1),
              text: String(idx + 1)
            });
            scope.on(btn, 'pointerdown', function (e) {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              e.preventDefault();
              whack(idx);
            });
            scope.on(btn, 'click', function (e) {
              if (e.detail === 0) whack(idx);
            });
            cells.push(btn);
          })(i);
        }

        container.replaceChildren(hud, el('div', { className: 'whack-grid' }, cells));
      }

      function finish() {
        scope.clear(rafId);
        scope.clear(spawnTid);
        scope.clear(expireTid);
        rafId = 0;
        spawnTid = 0;
        expireTid = 0;
        clearHole();
        state = 'finished';
        svc.audio.play('win');

        var prevBest = svc.storage.get('records.whack-a-meme.bestScore', null);
        newRecord = prevBest === null || score > prevBest;
        if (newRecord) {
          svc.storage.set('records.whack-a-meme.bestScore', score);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Time up! Score: ' + score);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🔨', 'hammer', '[whack]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Score: ' + score }),
              el('span', { className: 'category-pill', text: 'Hits: ' + hits }),
              el('span', { className: 'category-pill', text: 'Misses: ' + misses }),
              el('span', { className: 'category-pill', text: 'Accuracy: ' + res.stats.accuracy + '%' })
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
        score = 0;
        hits = 0;
        misses = 0;
        remainingMs = 30000;
        activeCell = -1;
        lastCell = -1;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state !== 'playing') return;
          if (e.key >= '1' && e.key <= '9') {
            whack(Number(e.key) - 1);
          }
        });

        renderPlay();
        startClock();
        spawnNext();
      }

      function pause() {
        if (state !== 'playing') return;
        scope.clear(rafId);
        scope.clear(spawnTid);
        scope.clear(expireTid);
        rafId = 0;
        spawnTid = 0;
        expireTid = 0;
        state = 'paused';
      }

      function resume() {
        if (state !== 'paused') return;
        state = 'playing';
        startClock();
        spawnNext();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        score = 0;
        hits = 0;
        misses = 0;
        remainingMs = 30000;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        cells = [];
        state = 'destroyed';
      }

      function getResult() {
        var total = hits + misses;
        var acc = total === 0 ? 0 : Math.round((hits / total) * 100);
        return {
          gameId: 'whack-a-meme',
          completed: state === 'finished',
          score: score,
          label: getLabel(score),
          shareText: '🔨 I scored ' + score + ' in Whack-a-Meme (' + acc + '% accuracy).',
          stats: { score: score, hits: hits, misses: misses, accuracy: acc },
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
