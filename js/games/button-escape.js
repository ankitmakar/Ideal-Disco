(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'button-escape',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var hits = 0;
      var misses = 0;
      var remainingMs = 15000;
      var rafId = 0;
      var teleportTid = 0;
      var lastHudUpdateMs = 0;
      var prevCenter = null;
      var newRecord = false;
      var timeEl = null;
      var hitsEl = null;
      var missesEl = null;
      var arenaEl = null;
      var targetBtn = null;

      function getLabel(h) {
        if (h <= 9) return 'Warming Up';
        if (h <= 19) return 'Quick Fingers';
        return 'Button Whisperer';
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.button-escape.bestHits', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start 15s Round' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🎯', 'target', '[target]', 'game-hero-emoji'),
            el('h2', { text: 'Button Escape' }),
            el('p', { className: 'muted', text: 'Catch the shrinking, teleporting CATCH ME! button as many times as you can in 15 seconds.' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + ' hits' }) : null,
            startBtn
          )
        );
      }

      function moveTarget() {
        if (!arenaEl || !targetBtn || state !== 'playing') return;
        var w = Math.max(64, 110 - Math.floor(hits / 3) * 8);
        targetBtn.style.width = w + 'px';

        var arenaW = arenaEl.clientWidth || 300;
        var arenaH = arenaEl.clientHeight || 260;
        var maxX = Math.max(6, arenaW - w - 6);
        var maxY = Math.max(6, arenaH - 44 - 6);

        var chosenX = 6;
        var chosenY = 6;
        for (var i = 0; i < 10; i += 1) {
          var cx = Math.floor(6 + Math.random() * Math.max(1, maxX - 6));
          var cy = Math.floor(6 + Math.random() * Math.max(1, maxY - 6));
          var centerX = cx + w / 2;
          var centerY = cy + 22;
          if (!prevCenter) {
            chosenX = cx;
            chosenY = cy;
            break;
          }
          var dx = centerX - prevCenter.x;
          var dy = centerY - prevCenter.y;
          if (dx * dx + dy * dy >= 6400) { // >= 80px away
            chosenX = cx;
            chosenY = cy;
            break;
          }
          chosenX = cx;
          chosenY = cy;
        }

        prevCenter = { x: chosenX + w / 2, y: chosenY + 22 };
        targetBtn.style.left = chosenX + 'px';
        targetBtn.style.top = chosenY + 'px';
      }

      function scheduleTeleport() {
        scope.clear(teleportTid);
        var delay = Math.max(1100, 2200 - hits * 75);
        teleportTid = scope.timeout(function () {
          if (state !== 'playing') return;
          moveTarget();
          scheduleTeleport();
        }, delay);
      }

      function runLoop() {
        scope.clear(rafId);
        lastHudUpdateMs = 0;
        rafId = scope.raf(function (dt, now) {
          if (state !== 'playing') return;
          remainingMs = Math.max(0, remainingMs - dt);
          if (now - lastHudUpdateMs >= 100 || remainingMs === 0) {
            lastHudUpdateMs = now;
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
        var best = svc.storage.get('records.button-escape.bestHits', 0);

        timeEl = el('span', { text: '⏱ 15.0s' });
        hitsEl = el('span', { text: '✅ Hits: 0' });
        missesEl = el('span', { text: '❌ Misses: 0' });
        var hud = el('div', { className: 'game-hud' }, timeEl, hitsEl, missesEl, el('span', { text: '🏆 Best: ' + best }));

        targetBtn = el('button', { type: 'button', className: 'escape-target', text: '🎯 CATCH ME!' });
        arenaEl = el('div', { className: 'escape-arena' }, targetBtn);

        scope.on(targetBtn, 'pointerdown', function (e) {
          if (state !== 'playing') return;
          e.stopPropagation();
          if (e.pointerType !== 'mouse') {
            e.preventDefault();
          }
          registerHit();
        });

        scope.on(targetBtn, 'click', function (e) {
          if (state !== 'playing') return;
          e.stopPropagation();
          if (e.detail === 0) {
            registerHit();
          }
        });

        scope.on(arenaEl, 'pointerdown', function (e) {
          if (state !== 'playing') return;
          if (e.target === arenaEl) {
            misses += 1;
            svc.audio.play('lose');
            if (missesEl) missesEl.textContent = '❌ Misses: ' + misses;
          }
        });

        container.replaceChildren(hud, arenaEl);
        moveTarget();
        scheduleTeleport();
        targetBtn.focus();
      }

      function registerHit() {
        if (state !== 'playing') return;
        hits += 1;
        svc.audio.play('tap');
        if (hitsEl) hitsEl.textContent = '✅ Hits: ' + hits;
        moveTarget();
        scheduleTeleport();
      }

      function finish() {
        scope.clear(rafId);
        scope.clear(teleportTid);
        rafId = 0;
        teleportTid = 0;
        state = 'finished';
        if (targetBtn) {
          targetBtn.disabled = true;
          targetBtn.tabIndex = -1;
        }
        svc.audio.play('win');

        var prevBest = svc.storage.get('records.button-escape.bestHits', null);
        newRecord = prevBest === null || hits > prevBest;
        if (newRecord) {
          svc.storage.set('records.button-escape.bestHits', hits);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Time up! ' + hits + ' hits with ' + res.stats.accuracy + '% accuracy.');

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🎯', 'target', '[target]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('div', { className: 'result-stats-grid' },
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
        hits = 0;
        misses = 0;
        remainingMs = 15000;
        prevCenter = null;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        svc.announce('15 seconds started! Catch the button!');
        renderPlay();
        runLoop();
      }

      function pause() {
        if (state !== 'playing') return;
        scope.clear(rafId);
        scope.clear(teleportTid);
        rafId = 0;
        teleportTid = 0;
        state = 'paused';
      }

      function resume() {
        if (state !== 'paused') return;
        state = 'playing';
        scheduleTeleport();
        runLoop();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        hits = 0;
        misses = 0;
        remainingMs = 15000;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        arenaEl = null;
        targetBtn = null;
        timeEl = null;
        hitsEl = null;
        missesEl = null;
        state = 'destroyed';
      }

      function getResult() {
        var total = hits + misses;
        var acc = total === 0 ? 0 : Math.round((hits / total) * 100);
        return {
          gameId: 'button-escape',
          completed: state === 'finished',
          score: hits,
          label: getLabel(hits),
          shareText: '🎯 I caught the button ' + hits + ' times in 15s (' + acc + '% accuracy) on The Useless Website.',
          stats: { hits: hits, misses: misses, accuracy: acc },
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
