(function () {
  'use strict';

  var UW = window.UW;

  function getRank(moves, par) {
    if (moves === par) return 'Perfect Pathfinder';
    if (moves <= par * 1.5) return 'Smooth Navigator';
    return 'Wall Hugger';
  }

  UW.registerGame({
    id: 'tiny-maze',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var mazeKey = 'easy';
      var player = { r: 1, c: 1 };
      var moves = 0;
      var elapsedMs = 0;
      var timerStarted = false;
      var lastTickMs = 0;
      var tickId = 0;
      var bumpTid = 0;
      var lastAnnounceMs = 0;
      var newRecord = false;
      var cellNodes = [];
      var boardEl = null;
      var movesEl = null;
      var timeEl = null;
      var statusEl = null;
      var swipeStart = null;

      function findStart(grid) {
        for (var r = 0; r < grid.length; r += 1) {
          for (var c = 0; c < grid[r].length; c += 1) {
            if (grid[r][c] === 'S') return { r: r, c: c };
          }
        }
        return { r: 1, c: 1 };
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var mazes = UW.data.mazes;
        var best = svc.storage.get('records.tiny-maze.bestMoves.' + mazeKey, null);

        var pills = ['easy', 'medium', 'twisty'].map(function (k) {
          var m = mazes[k];
          var active = mazeKey === k;
          var btn = el('button', {
            type: 'button',
            className: active ? 'chip active' : 'chip',
            'aria-pressed': String(active),
            text: m.label + ' (par ' + m.par + ')'
          });
          scope.on(btn, 'click', function () {
            svc.audio.play('tap');
            mazeKey = k;
            renderIdle();
          });
          return btn;
        });

        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Maze' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🧭', 'compass', '[maze]', 'game-hero-emoji'),
            el('h2', { text: 'Tiny Maze' }),
            el('p', { className: 'muted', text: 'Pick a 9×9 maze and guide P from Start (S) to Exit (E) with keys, swipe, or D-pad.' }),
            el('div', { className: 'filter-chips' }, pills),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 ' + mazes[mazeKey].label + ' Best: ' + best + ' moves' }) : null,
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

      function paintCell(r, c) {
        var grid = UW.data.mazes[mazeKey].grid;
        var node = cellNodes[r * 9 + c];
        if (!node) return;
        var ch = grid[r][c];
        var isP = player.r === r && player.c === c;
        if (ch === '#') {
          node.className = 'maze-cell maze-wall';
          node.textContent = '#';
        } else if (isP) {
          node.className = 'maze-cell maze-player';
          node.textContent = 'P';
        } else if (ch === 'E') {
          node.className = 'maze-cell maze-exit';
          node.textContent = '🚩';
        } else if (ch === 'S') {
          node.className = 'maze-cell maze-path';
          node.textContent = 'S';
        } else {
          node.className = 'maze-cell maze-path';
          node.textContent = '';
        }
      }

      function move(dr, dc) {
        if (state !== 'playing') return;
        var grid = UW.data.mazes[mazeKey].grid;
        var nr = player.r + dr;
        var nc = player.c + dc;

        if (nr < 0 || nr >= 9 || nc < 0 || nc >= 9 || grid[nr][nc] === '#') {
          svc.audio.play('error');
          if (statusEl) statusEl.textContent = 'Wall!';
          if (boardEl && !svc.settings.reducedMotion() && !svc.settings.lite()) {
            boardEl.classList.remove('bump');
            scope.clear(bumpTid);
            bumpTid = scope.timeout(function () {
              if (!boardEl) return;
              boardEl.classList.add('bump');
              bumpTid = scope.timeout(function () {
                if (boardEl) boardEl.classList.remove('bump');
              }, 160);
            }, 16);
          }
          return;
        }

        if (!timerStarted) {
          timerStarted = true;
          startClock();
        }

        var oldR = player.r;
        var oldC = player.c;
        player = { r: nr, c: nc };
        moves += 1;
        svc.audio.play('tap');

        paintCell(oldR, oldC);
        paintCell(nr, nc);
        if (movesEl) movesEl.textContent = 'Moves: ' + moves;
        if (statusEl) statusEl.textContent = 'Row ' + (nr + 1) + ', Col ' + (nc + 1);

        var now = performance.now();
        if (now - lastAnnounceMs >= 500) {
          lastAnnounceMs = now;
          svc.announce('Moved to row ' + (nr + 1) + ', column ' + (nc + 1));
        }

        if (grid[nr][nc] === 'E') {
          finish();
        }
      }

      function renderBoard() {
        if (!container) return;
        var el = UW.el;
        var m = UW.data.mazes[mazeKey];

        movesEl = el('span', { text: 'Moves: 0' });
        timeEl = el('span', { text: '⏱ 0s' });
        statusEl = el('span', { className: 'category-pill', text: m.label + ' · Par ' + m.par });
        var hud = el('div', { className: 'game-hud' }, movesEl, timeEl, statusEl);

        boardEl = el('div', { className: 'maze-board', role: 'grid', 'aria-label': 'Tiny Maze 9 by 9 grid', tabindex: '0' });
        cellNodes = [];
        for (var r = 0; r < 9; r += 1) {
          for (var c = 0; c < 9; c += 1) {
            var cell = el('div', { className: 'maze-cell' });
            cellNodes.push(cell);
            boardEl.appendChild(cell);
            paintCell(r, c);
          }
        }

        scope.on(boardEl, 'pointerdown', function (e) {
          swipeStart = { x: e.clientX, y: e.clientY };
        });
        scope.on(boardEl, 'pointerup', function (e) {
          if (!swipeStart) return;
          var dx = e.clientX - swipeStart.x;
          var dy = e.clientY - swipeStart.y;
          swipeStart = null;
          if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
          if (Math.abs(dx) >= Math.abs(dy)) {
            move(0, dx > 0 ? 1 : -1);
          } else {
            move(dy > 0 ? 1 : -1, 0);
          }
        });

        var upBtn = el('button', { type: 'button', className: 'btn dpad-btn', 'aria-label': 'Move Up', text: '▲' });
        var leftBtn = el('button', { type: 'button', className: 'btn dpad-btn', 'aria-label': 'Move Left', text: '◀' });
        var downBtn = el('button', { type: 'button', className: 'btn dpad-btn', 'aria-label': 'Move Down', text: '▼' });
        var rightBtn = el('button', { type: 'button', className: 'btn dpad-btn', 'aria-label': 'Move Right', text: '▶' });

        scope.on(upBtn, 'click', function () { move(-1, 0); });
        scope.on(leftBtn, 'click', function () { move(0, -1); });
        scope.on(downBtn, 'click', function () { move(1, 0); });
        scope.on(rightBtn, 'click', function () { move(0, 1); });

        var dpad = el('div', { className: 'dpad-grid', role: 'group', 'aria-label': 'Directional controls' },
          el('div', {}), upBtn, el('div', {}),
          leftBtn, downBtn, rightBtn
        );

        container.replaceChildren(hud, el('div', { className: 'center-stage' }, boardEl, dpad));
        boardEl.focus();
      }

      function finish() {
        scope.clear(tickId);
        tickId = 0;
        state = 'finished';
        svc.audio.play('win');

        var m = UW.data.mazes[mazeKey];
        var secs = Math.max(1, Math.round(elapsedMs / 1000));
        var prevBest = svc.storage.get('records.tiny-maze.bestMoves.' + mazeKey, null);
        newRecord = prevBest === null || moves < prevBest;
        if (newRecord) {
          svc.storage.set('records.tiny-maze.bestMoves.' + mazeKey, moves);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('Maze escaped in ' + moves + ' moves! ' + res.label);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🧭', 'compass', '[maze]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Maze: ' + m.label }),
              el('span', { className: 'category-pill', text: 'Moves: ' + moves + ' (par ' + m.par + ')' }),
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
        player = findStart(UW.data.mazes[mazeKey].grid);
        moves = 0;
        elapsedMs = 0;
        timerStarted = false;
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state !== 'playing') return;
          var k = e.key.toLowerCase();
          if (e.key === 'ArrowUp' || k === 'w') { e.preventDefault(); move(-1, 0); }
          else if (e.key === 'ArrowDown' || k === 's') { e.preventDefault(); move(1, 0); }
          else if (e.key === 'ArrowLeft' || k === 'a') { e.preventDefault(); move(0, -1); }
          else if (e.key === 'ArrowRight' || k === 'd') { e.preventDefault(); move(0, 1); }
        });

        renderBoard();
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
        if (timerStarted) startClock();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        moves = 0;
        elapsedMs = 0;
        timerStarted = false;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        cellNodes = [];
        boardEl = null;
        state = 'destroyed';
      }

      function getResult() {
        var m = UW.data.mazes[mazeKey];
        var secs = Math.max(1, Math.round(elapsedMs / 1000));
        return {
          gameId: 'tiny-maze',
          completed: state === 'finished',
          score: moves,
          label: getRank(moves, m.par),
          shareText: '🧭 I escaped the ' + m.label + ' maze in ' + moves + ' moves (par ' + m.par + ').',
          stats: { maze: mazeKey, moves: moves, par: m.par, seconds: secs },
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
