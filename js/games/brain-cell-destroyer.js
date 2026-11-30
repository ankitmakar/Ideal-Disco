(function () {
  'use strict';

  var UW = window.UW;

  UW.registerGame({
    id: 'brain-cell-destroyer',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var brainCells = 100;
      var clicks = 0;
      var clickTimes = [];
      var startTime = null;
      var elapsedSec = 0;
      var peakCps = 0;
      var lastAcceptedTs = 0;
      var lastThreshold = 100;
      var newRecord = false;
      var wobbleTid = 0;
      var particles = [];
      var particleIdx = 0;

      function getMilestoneMsg(cells) {
        if (cells === 0) return '0% left. Congratulations, you have achieved pure smooth-brain enlightenment.';
        if (cells <= 10) return '10% left. Only one cell remains and it is fighting for custody.';
        if (cells <= 25) return '25% left. Elevator music is now playing on loop.';
        if (cells <= 50) return '50% left. You tried to zoom in on a printed book.';
        if (cells <= 75) return '75% left. You just forgot why you walked into a room.';
        return 'Fully functional. Let’s fix that.';
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.brain-cell-destroyer.fewestClicks', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Draining' });
        scope.on(startBtn, 'click', function () {
          start();
        });

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🧠', 'brain', '[brain]', 'game-hero-emoji'),
            el('h2', { text: 'Brain Cell Destroyer' }),
            el('p', { className: 'muted', text: 'Pure comedy: drain your fictional Brain Cell Meter from 100% to 0%. Click faster than 5 CPS for COMBO ×2!' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + ' clicks' }) : null,
            startBtn
          )
        );
      }

      function spawnBurst() {
        if (svc.settings.reducedMotion() || svc.settings.lite() || particles.length === 0) return;
        var p = particles[particleIdx % particles.length];
        particleIdx += 1;
        var angle = (Math.random() * Math.PI * 2);
        var dist = 28 + Math.random() * 28;
        p.style.transition = 'none';
        p.style.opacity = '1';
        p.style.transform = 'translate(0px, 0px)';
        scope.timeout(function () {
          p.style.transition = 'transform 0.38s ease-out, opacity 0.38s ease-out';
          p.style.transform = 'translate(' + Math.round(Math.cos(angle) * dist) + 'px, ' + Math.round(Math.sin(angle) * dist) + 'px)';
          p.style.opacity = '0';
        }, 16);
      }

      function renderPlay() {
        if (!container) return;
        var el = UW.el;
        var cellsEl = el('span', { text: 'Brain Cells: 100%' });
        var clicksEl = el('span', { text: 'Clicks: 0' });
        var cpsBadge = el('span', { className: 'category-pill', text: '0 CPS' });
        var hud = el('div', { className: 'game-hud' }, cellsEl, clicksEl, cpsBadge);

        var brainEmoji = UW.emoji.span('🧠', 'brain', '[brain]');
        var brainWrap = el('div', { className: 'brain-emoji-wrap' }, brainEmoji);
        var burstLayer = el('div', { className: 'burst-layer', 'aria-hidden': 'true' });
        particles = [];
        for (var i = 0; i < 6; i += 1) {
          var dot = el('span', { className: 'burst-dot', text: '💥' });
          particles.push(dot);
          burstLayer.appendChild(dot);
        }
        var ring = el('div', { className: 'brain-ring' }, brainWrap, burstLayer);

        var fill = el('div', { className: 'progress-fill-scale' });
        fill.style.transform = 'scaleX(1)';
        var bar = el('div', {
          className: 'progress-track',
          role: 'progressbar',
          'aria-valuemin': '0',
          'aria-valuemax': '100',
          'aria-valuenow': '100'
        }, fill);

        var roast = el('div', { className: 'speech-bubble', text: 'Fully functional. Let’s fix that.' });
        var hitBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Destroy Brain Cell' });

        scope.on(hitBtn, 'keydown', function (e) {
          if (e.repeat && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
          }
        });

        scope.on(hitBtn, 'click', function (e) {
          if (state !== 'playing') return;
          if (e && e.repeat) return;

          var now = performance.now();
          if (now - lastAcceptedTs < 33.3) return; // S6: ignore >30 events/sec
          lastAcceptedTs = now;
          if (startTime === null) startTime = now;

          var filtered = [];
          for (var k = 0; k < clickTimes.length; k += 1) {
            if (now - clickTimes[k] <= 1000) filtered.push(clickTimes[k]);
          }
          filtered.push(now);
          if (filtered.length > 20) filtered = filtered.slice(filtered.length - 20);
          clickTimes = filtered;

          var cps = clickTimes.length;
          if (cps > peakCps) peakCps = cps;
          var combo = cps > 5;
          var delta = combo ? 2 : 1;

          clicks += 1;
          brainCells = Math.max(0, brainCells - delta);
          svc.audio.play('tap');

          cellsEl.textContent = 'Brain Cells: ' + brainCells + '%';
          clicksEl.textContent = 'Clicks: ' + clicks;
          cpsBadge.textContent = combo ? (cps + ' CPS · 🔥 COMBO ×2') : (cps + ' CPS');

          fill.style.transform = 'scaleX(' + (brainCells / 100).toFixed(3) + ')';
          fill.className = 'progress-fill-scale' + (brainCells <= 25 ? ' is-coral' : brainCells <= 50 ? ' is-amber' : '');
          bar.setAttribute('aria-valuenow', String(brainCells));

          var scaleVal = (0.45 + (brainCells / 100) * 0.55).toFixed(2);
          brainWrap.style.transform = 'scale(' + scaleVal + ')';
          if (!svc.settings.reducedMotion() && !svc.settings.lite()) {
            brainWrap.classList.add('wobble');
            scope.clear(wobbleTid);
            wobbleTid = scope.timeout(function () {
              brainWrap.classList.remove('wobble');
            }, 130);
          }
          spawnBurst();

          var msg = getMilestoneMsg(brainCells);
          roast.textContent = msg;

          var thresholds = [0, 10, 25, 50, 75];
          for (var t = 0; t < thresholds.length; t += 1) {
            var th = thresholds[t];
            if (brainCells <= th && lastThreshold > th) {
              lastThreshold = th;
              svc.announce(msg);
              break;
            }
          }

          if (brainCells === 0) {
            brainEmoji.textContent = '🥴';
            finish();
          }
        });

        container.replaceChildren(
          hud,
          el('div', { className: 'center-stage' }, ring, bar, roast, hitBtn)
        );
        hitBtn.focus();
      }

      function finish() {
        state = 'finished';
        elapsedSec = startTime !== null ? Number(((performance.now() - startTime) / 1000).toFixed(1)) : 0;
        svc.audio.play('win');

        var prevBest = svc.storage.get('records.brain-cell-destroyer.fewestClicks', null);
        newRecord = prevBest === null || clicks < prevBest;
        if (newRecord) {
          svc.storage.set('records.brain-cell-destroyer.fewestClicks', clicks);
        }

        var res = getResult();
        svc.complete(res);

        if (!container) return;
        var el = UW.el;
        var preview = el('div', { className: 'share-preview-box', text: res.shareText });
        var status = el('span', { className: 'muted' });
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var shareWrap = el('div', { className: 'result-actions' }, replayBtn, shareBtn, el('a', { href: '#/', className: 'btn', text: 'Back to Arcade' }));

        scope.on(replayBtn, 'click', function () { reset(); });
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🥴', 'dizzy face', '[dizzy]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('p', { text: '0% left. Congratulations, you have achieved pure smooth-brain enlightenment.' }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Clicks: ' + clicks }),
              el('span', { className: 'category-pill', text: 'Time: ' + elapsedSec + 's' }),
              el('span', { className: 'category-pill', text: 'Peak CPS: ' + peakCps })
            ),
            preview,
            status,
            shareWrap
          )
        );
      }

      function start() {
        if (state === 'playing') return;
        scope.clearAll();
        state = 'playing';
        brainCells = 100;
        clicks = 0;
        clickTimes = [];
        startTime = null;
        elapsedSec = 0;
        peakCps = 0;
        lastAcceptedTs = 0;
        lastThreshold = 100;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        renderPlay();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        brainCells = 100;
        clicks = 0;
        clickTimes = [];
        startTime = null;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        particles = [];
        state = 'destroyed';
      }

      function getResult() {
        var rank = clicks <= 75 ? 'Efficient Nonsense' : 'Certified Smooth Brain';
        return {
          gameId: 'brain-cell-destroyer',
          completed: state === 'finished',
          score: clicks,
          label: rank,
          shareText: '🧠 I destroyed my brain in ' + clicks + ' clicks (' + elapsedSec + 's) on The Useless Website — rank: ' + rank + '.',
          stats: { clicks: clicks, seconds: elapsedSec, peakCps: peakCps },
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
