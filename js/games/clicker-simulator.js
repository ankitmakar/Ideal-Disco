(function () {
  'use strict';

  var UW = window.UW;

  var MILESTONES = [
    { pts: 10, title: 'Apprentice Finger' },
    { pts: 25, title: 'Casual Time-Waster' },
    { pts: 50, title: 'Mouse Warranty Tester' },
    { pts: 100, title: 'Triple-Digit Legend' },
    { pts: 200, title: 'Carpal Tunnel Contender' },
    { pts: 350, title: 'Keyboard Warrior' },
    { pts: 500, title: 'Grandmaster of Nothing' },
    { pts: 1000, title: 'Touch Grass Certified' }
  ];

  UW.registerGame({
    id: 'clicker-simulator',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var points = 0;
      var remainingMs = 120000;
      var lastTickMs = 0;
      var intervalId = 0;
      var tapTimes = [];
      var pool = [];
      var poolIdx = 0;
      var newRecord = false;
      var ptsEl = null;
      var timeEl = null;
      var tpsEl = null;
      var bannerEl = null;
      var stripEl = null;

      function highestTitle() {
        var out = 'No Milestone Yet';
        for (var i = 0; i < MILESTONES.length; i += 1) {
          if (points >= MILESTONES[i].pts) out = MILESTONES[i].title;
        }
        return out;
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.clicker-simulator.bestPoints', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start 120s Round' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('👆', 'pointing up', '[tap]', 'game-hero-emoji'),
            el('h2', { text: 'Clicker Simulator' }),
            el('p', { className: 'muted', text: 'Tap for 120 seconds to gather meaningless points and unlock all 8 satirical titles (capped at 25 taps/sec).' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + ' pts' }) : null,
            startBtn
          )
        );
      }

      function popPlusOne() {
        if (svc.settings.reducedMotion() || svc.settings.lite() || pool.length === 0) return;
        var item = pool[poolIdx % pool.length];
        poolIdx += 1;
        item.classList.remove('active');
        scope.timeout(function () {
          item.classList.add('active');
          scope.timeout(function () {
            item.classList.remove('active');
          }, 360);
        }, 16);
      }

      function updateStrip() {
        if (!stripEl) return;
        for (var i = 0; i < MILESTONES.length; i += 1) {
          var m = MILESTONES[i];
          var node = stripEl.children[i];
          if (node) {
            var has = points >= m.pts;
            node.textContent = (has ? '🏅 ' : '🔒 ') + m.pts + ': ' + m.title;
            node.className = has ? 'record-pill' : 'category-pill';
          }
        }
      }

      function registerTap() {
        if (state !== 'playing') return;
        var now = performance.now();
        var recent = [];
        for (var i = 0; i < tapTimes.length; i += 1) {
          if (now - tapTimes[i] <= 1000) recent.push(tapTimes[i]);
        }
        if (recent.length >= 25) return; // cap at 25 taps/sec (§10.20)
        recent.push(now);
        tapTimes = recent;

        points += 1;
        svc.audio.play('tap');
        popPlusOne();

        if (ptsEl) ptsEl.textContent = String(points);
        if (tpsEl) tpsEl.textContent = 'TPS: ' + tapTimes.length;

        for (var m = 0; m < MILESTONES.length; m += 1) {
          if (MILESTONES[m].pts === points) {
            var title = MILESTONES[m].title;
            svc.audio.play('win');
            if (bannerEl) bannerEl.textContent = '🎉 Unlocked: ' + title + '!';
            svc.announce('Milestone unlocked: ' + title);
            updateStrip();
            break;
          }
        }

        if (points >= 1000) {
          finish(true);
        }
      }

      function startLoop() {
        scope.clear(intervalId);
        lastTickMs = performance.now();
        intervalId = scope.interval(function () {
          if (state !== 'playing') return;
          var now = performance.now();
          remainingMs = Math.max(0, remainingMs - Math.min(250, Math.max(0, now - lastTickMs)));
          lastTickMs = now;
          if (timeEl) timeEl.textContent = '⏱ ' + Math.ceil(remainingMs / 1000) + 's';
          if (tpsEl) {
            var count = 0;
            for (var i = 0; i < tapTimes.length; i += 1) {
              if (now - tapTimes[i] <= 1000) count += 1;
            }
            tpsEl.textContent = 'TPS: ' + count;
          }
          if (remainingMs <= 0) {
            finish(false);
          }
        }, 100);
      }

      function renderPlay() {
        if (!container) return;
        var el = UW.el;
        timeEl = el('span', { text: '⏱ 120s' });
        tpsEl = el('span', { text: 'TPS: 0' });
        var hud = el('div', { className: 'game-hud' }, timeEl, tpsEl);

        ptsEl = el('div', { className: 'stat-value', text: '0' });
        bannerEl = el('div', { className: 'category-pill', text: 'Reach 10 pts for Apprentice Finger!' });

        var floatWrap = el('div', { className: 'float-pool', 'aria-hidden': 'true' });
        pool = [];
        for (var i = 0; i < 8; i += 1) {
          var f = el('span', { className: 'float-item', text: '+1' });
          pool.push(f);
          floatWrap.appendChild(f);
        }

        var bigBtn = el('button', { type: 'button', className: 'useless-btn', text: '👆 +1 POINT' });
        scope.on(bigBtn, 'pointerdown', function (e) {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          e.preventDefault();
          registerTap();
        });
        scope.on(bigBtn, 'keydown', function (e) {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            registerTap();
          }
        });

        var endBtn = el('button', { type: 'button', className: 'btn', text: 'End Early' });
        scope.on(endBtn, 'click', function () {
          finish(points >= 10);
        });

        stripEl = el('div', { className: 'result-stats-grid' },
          MILESTONES.map(function (m) {
            return el('span', { className: 'category-pill', text: '🔒 ' + m.pts + ': ' + m.title });
          })
        );

        container.replaceChildren(
          hud,
          el('div', { className: 'center-stage' }, ptsEl, bannerEl, floatWrap, bigBtn, endBtn, stripEl)
        );
        bigBtn.focus();
      }

      function finish(completedRound) {
        scope.clear(intervalId);
        intervalId = 0;
        state = 'finished';
        svc.audio.play(completedRound ? 'win' : 'lose');

        if (completedRound) {
          var prevBest = svc.storage.get('records.clicker-simulator.bestPoints', null);
          newRecord = prevBest === null || points > prevBest;
          if (newRecord) {
            svc.storage.set('records.clicker-simulator.bestPoints', points);
          }
        }

        var res = getResult();
        res.completed = Boolean(completedRound);
        if (completedRound) {
          svc.complete(res);
        }

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('👆', 'pointing up', '[tap]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('p', { className: 'mono', text: points + ' points in ' + res.stats.seconds + 's' }),
            el('p', { className: 'muted', text: 'Rest your hands 🙌' }),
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
        points = 0;
        remainingMs = 120000;
        tapTimes = [];
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');
        renderPlay();
        startLoop();
      }

      function pause() {
        if (state !== 'playing') return;
        scope.clear(intervalId);
        intervalId = 0;
        state = 'paused';
      }

      function resume() {
        if (state !== 'paused') return;
        state = 'playing';
        startLoop();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        points = 0;
        remainingMs = 120000;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        pool = [];
        state = 'destroyed';
      }

      function getResult() {
        var secs = Math.max(1, Math.round((120000 - remainingMs) / 1000));
        var title = highestTitle();
        return {
          gameId: 'clicker-simulator',
          completed: state === 'finished' && (remainingMs <= 0 || points >= 10),
          score: points,
          label: title,
          shareText: '👆 I clicked ' + points + ' times in ' + secs + 's — ' + title + '.',
          stats: { points: points, seconds: secs, title: title },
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
