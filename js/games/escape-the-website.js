(function () {
  'use strict';

  var UW = window.UW;

  var HINTS = {
    1: [
      'Something on the wall looks off.',
      'The painting is crooked. Tap it.',
      'Tap the Crooked Painting to take the Brass Key.'
    ],
    2: [
      'The sticky note is a riddle.',
      'USELESS has 7 letters. Add 35.',
      'The answer is 42. The calculator can help.'
    ],
    3: [
      'The safe needs a key and a code.',
      'The key is in your inventory; the code came from the note.',
      'Open the safe and enter 42.'
    ],
    4: [
      'The door wants something golden.',
      'Take the badge out of the safe first.',
      'Tap the Exit Door while holding the Golden Exit Badge.'
    ]
  };

  function getRank(hintsUsed) {
    if (hintsUsed === 0) return 'Master Escapist';
    if (hintsUsed <= 3) return 'Clever Escapist';
    return 'Escaped with Help';
  }

  UW.registerGame({
    id: 'escape-the-website',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var hasKey = false;
      var sawNote = false;
      var hasBadge = false;
      var openPanel = null; // null | 'calc' | 'safe'
      var calcExpr = '';
      var safeCode = '';
      var clueText = 'Inspect objects in the Arcade Control Room to escape.';
      var hintsUsed = 0;
      var stageHintLevel = { 1: 0, 2: 0, 3: 0, 4: 0 };
      var elapsedMs = 0;
      var timerStarted = false;
      var lastTickMs = 0;
      var tickId = 0;
      var newRecord = false;
      var timeEl = null;

      function currentStage() {
        if (!hasKey) return 1;
        if (!sawNote) return 2;
        if (!hasBadge) return 3;
        return 4;
      }

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var best = svc.storage.get('records.escape-the-website.bestSeconds', null);
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Enter Control Room' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🚪', 'door', '[exit]', 'game-hero-emoji'),
            el('h2', { text: 'Escape the Website' }),
            el('p', { className: 'muted', text: 'Solve the 4-stage control room puzzle inside the page to unlock the Emergency Exit Door.' }),
            best !== null ? el('span', { className: 'record-pill', text: '🏆 Best: ' + best + 's' }) : null,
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

      function beginTimingIfNeeded() {
        if (!timerStarted) {
          timerStarted = true;
          startClock();
        }
      }

      function showHint() {
        beginTimingIfNeeded();
        var st = currentStage();
        var lvl = Math.min(2, stageHintLevel[st]);
        stageHintLevel[st] += 1;
        hintsUsed += 1;
        clueText = '💡 Hint: ' + HINTS[st][lvl];
        svc.audio.play('tap');
        svc.announce(clueText);
        renderRoom();
      }

      function evalSimpleCalc(expr) {
        var clean = String(expr || '').replace(/[^0-9+]/g, '');
        if (!clean) return '';
        var parts = clean.split('+');
        var sum = 0;
        for (var i = 0; i < parts.length; i += 1) {
          if (parts[i]) sum += Number(parts[i]);
        }
        return String(sum);
      }

      function renderRoom() {
        if (!container) return;
        var el = UW.el;
        timeEl = el('span', { text: '⏱ ' + Math.floor(elapsedMs / 1000) + 's' });
        var hud = el('div', { className: 'game-hud' },
          el('span', { text: 'Arcade Control Room' }),
          timeEl,
          el('span', { text: 'Hints: ' + hintsUsed })
        );

        var inv = el('div', { className: 'inventory-bar' },
          el('strong', { text: 'Inventory:' }),
          el('span', { className: hasKey ? 'inv-slot filled' : 'inv-slot', text: hasKey ? '🗝️ Brass Key' : 'Slot 1 (Empty)' }),
          el('span', { className: hasBadge ? 'inv-slot filled' : 'inv-slot', text: hasBadge ? '🏅 Golden Exit Badge' : 'Slot 2 (Empty)' }),
          el('span', { className: 'inv-slot', text: 'Slot 3 (Reserved)' })
        );

        var clueBox = el('div', { className: 'speech-bubble', 'aria-live': 'polite', text: clueText });

        var paintingBtn = el('button', {
          type: 'button',
          className: hasKey ? 'escape-object-btn done' : 'escape-object-btn',
          'aria-label': 'Crooked Painting'
        },
          el('strong', { text: '🖼️ Crooked Painting' }),
          el('span', { className: 'muted', text: hasKey ? 'Brass Key taken!' : 'Hanging slightly crooked...' })
        );
        scope.on(paintingBtn, 'click', function () {
          beginTimingIfNeeded();
          if (!hasKey) {
            hasKey = true;
            clueText = 'Found a 🗝️ Brass Key behind the Crooked Painting!';
            svc.audio.play('win');
          } else {
            clueText = 'Just a crooked painting on the wall.';
            svc.audio.play('tap');
          }
          svc.announce(clueText);
          renderRoom();
        });

        var noteBtn = el('button', {
          type: 'button',
          className: sawNote ? 'escape-object-btn done' : 'escape-object-btn',
          'aria-label': 'Sticky Note on monitor'
        },
          el('strong', { text: '🗒️ Sticky Note (on 🖥️)' }),
          el('span', { className: 'muted', text: sawNote ? 'USELESS + 35' : 'A note stuck on the monitor.' })
        );
        scope.on(noteBtn, 'click', function () {
          beginTimingIfNeeded();
          sawNote = true;
          clueText = 'Sticky Note: “Count the letters in USELESS, then add 35.”';
          svc.audio.play('tap');
          svc.announce(clueText);
          renderRoom();
        });

        var calcBtn = el('button', {
          type: 'button',
          className: 'escape-object-btn',
          'aria-label': 'Dusty Calculator'
        },
          el('strong', { text: '🧮 Dusty Calculator' }),
          el('span', { className: 'muted', text: 'Tap to open keypad.' })
        );
        scope.on(calcBtn, 'click', function () {
          beginTimingIfNeeded();
          openPanel = openPanel === 'calc' ? null : 'calc';
          svc.audio.play('tap');
          renderRoom();
        });

        var safeBtn = el('button', {
          type: 'button',
          className: hasBadge ? 'escape-object-btn done' : 'escape-object-btn',
          'aria-label': 'Locked Safe'
        },
          el('strong', { text: '🔐 Locked Safe' }),
          el('span', { className: 'muted', text: hasBadge ? 'Opened! Golden Exit Badge collected.' : 'Needs key + code.' })
        );
        scope.on(safeBtn, 'click', function () {
          beginTimingIfNeeded();
          if (hasBadge) {
            clueText = 'The safe is already unlocked.';
            svc.audio.play('tap');
            renderRoom();
            return;
          }
          if (!hasKey) {
            clueText = 'You need a key.';
            svc.audio.play('error');
            svc.announce(clueText);
            renderRoom();
            return;
          }
          openPanel = 'safe';
          clueText = 'Brass Key inserted! Enter the 2–3 digit code.';
          svc.audio.play('tap');
          renderRoom();
        });

        var doorBtn = el('button', {
          type: 'button',
          className: hasBadge ? 'escape-object-btn done' : 'escape-object-btn',
          'aria-label': 'Emergency Exit Door'
        },
          el('strong', { text: '🚪 Emergency Exit Door' }),
          el('span', { className: 'muted', text: hasBadge ? 'Badge ready! Tap to escape!' : 'Locked. Golden badge slot glows.' })
        );
        scope.on(doorBtn, 'click', function () {
          beginTimingIfNeeded();
          if (hasBadge) {
            finish();
          } else {
            clueText = 'It’s locked. A golden badge slot glows.';
            svc.audio.play('error');
            svc.announce(clueText);
            renderRoom();
          }
        });

        var subPanel = null;
        if (openPanel === 'calc') {
          var disp = el('div', { className: 'panel mono', text: calcExpr || '0' });
          var calcKeys = ['7', '8', '9', '+', '4', '5', '6', 'C', '1', '2', '3', '=', '0'];
          var keyBtns = calcKeys.map(function (k) {
            var b = el('button', { type: 'button', className: 'btn', text: k });
            scope.on(b, 'click', function () {
              svc.audio.play('tap');
              if (k === 'C') calcExpr = '';
              else if (k === '=') calcExpr = evalSimpleCalc(calcExpr);
              else if (calcExpr.length < 10) calcExpr += k;
              disp.textContent = calcExpr || '0';
            });
            return b;
          });
          var closeCalc = el('button', { type: 'button', className: 'btn btn-ghost', text: 'Close' });
          scope.on(closeCalc, 'click', function () { openPanel = null; renderRoom(); });
          subPanel = el('div', { className: 'panel-raised', role: 'dialog', 'aria-label': 'Dusty Calculator' },
            disp,
            el('div', { className: 'calc-grid' }, keyBtns),
            closeCalc
          );
        } else if (openPanel === 'safe' && !hasBadge) {
          var codeInput = el('input', {
            type: 'text',
            inputmode: 'numeric',
            maxlength: '3',
            autocomplete: 'off',
            className: 'text-input',
            placeholder: 'Code',
            'aria-label': 'Safe code',
            value: safeCode
          });
          scope.on(codeInput, 'input', function (e) {
            safeCode = String(e.target.value || '').slice(0, 3);
            if (e.target.value !== safeCode) e.target.value = safeCode;
          });
          UW.safety.keepInputVisible(codeInput);
          var unlockBtn = el('button', { type: 'submit', className: 'btn btn-success', text: 'Unlock Safe' });
          var closeSafe = el('button', { type: 'button', className: 'btn btn-ghost', text: 'Close' });
          scope.on(closeSafe, 'click', function () { openPanel = null; renderRoom(); });
          var safeForm = el('form', { className: 'hero-actions' }, codeInput, unlockBtn, closeSafe);
          scope.on(safeForm, 'submit', function (e) {
            e.preventDefault();
            safeCode = String(codeInput.value || '').trim().slice(0, 3);
            if (safeCode === '42') {
              hasBadge = true;
              openPanel = null;
              clueText = 'Safe opened! You got the 🏅 Golden Exit Badge!';
              svc.audio.play('win');
            } else {
              clueText = 'Wrong code. The safe sighs.';
              svc.audio.play('error');
            }
            svc.announce(clueText);
            renderRoom();
          });
          subPanel = el('div', { className: 'panel-raised', role: 'dialog', 'aria-label': 'Locked Safe Keypad' }, safeForm);
        }

        var hintBtn = el('button', { type: 'button', className: 'btn', text: 'Need a Hint?' });
        var resetRoomBtn = el('button', { type: 'button', className: 'btn btn-ghost', text: 'Reset Room' });
        scope.on(hintBtn, 'click', showHint);
        scope.on(resetRoomBtn, 'click', function () {
          svc.audio.play('tap');
          resetRoomState();
          renderRoom();
        });

        container.replaceChildren(
          hud,
          inv,
          clueBox,
          el('div', { className: 'escape-room-grid' }, paintingBtn, noteBtn, calcBtn, safeBtn, doorBtn),
          subPanel,
          el('div', { className: 'hero-actions' }, hintBtn, resetRoomBtn)
        );
        if (openPanel === 'safe' && !hasBadge) {
          var focusInput = container.querySelector('input[aria-label="Safe code"]');
          if (focusInput) focusInput.focus({ preventScroll: true });
        }
      }

      function resetRoomState() {
        scope.clear(tickId);
        tickId = 0;
        hasKey = false;
        sawNote = false;
        hasBadge = false;
        openPanel = null;
        calcExpr = '';
        safeCode = '';
        clueText = 'Inspect objects in the Arcade Control Room to escape.';
        hintsUsed = 0;
        stageHintLevel = { 1: 0, 2: 0, 3: 0, 4: 0 };
        elapsedMs = 0;
        timerStarted = false;
      }

      function finish() {
        scope.clear(tickId);
        tickId = 0;
        state = 'finished';
        svc.audio.play('win');

        var secs = Math.max(1, Math.round(elapsedMs / 1000));
        var prevBest = svc.storage.get('records.escape-the-website.bestSeconds', null);
        newRecord = prevBest === null || secs < prevBest;
        if (newRecord) {
          svc.storage.set('records.escape-the-website.bestSeconds', secs);
        }

        var res = getResult();
        svc.complete(res);
        svc.announce('You escaped in ' + secs + ' seconds! ' + res.label);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span('🎉', 'party', '[escaped]', 'result-emoji'),
            newRecord ? el('span', { className: 'record-pill', text: '🏆 New record!' }) : null,
            el('div', { className: 'result-title', text: res.label }),
            el('p', { text: 'You unlocked the Emergency Exit Door — and stepped right back into the arcade.' }),
            el('div', { className: 'result-stats-grid' },
              el('span', { className: 'category-pill', text: 'Time: ' + secs + 's' }),
              el('span', { className: 'category-pill', text: 'Hints Used: ' + hintsUsed })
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
        resetRoomState();
        newRecord = false;
        svc.onStart();
        svc.audio.play('tap');

        scope.on(window, 'keydown', function (e) {
          if (state === 'playing' && e.key === 'Escape' && openPanel !== null) {
            openPanel = null;
            renderRoom();
          }
        });

        renderRoom();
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
        resetRoomState();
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
        var rank = getRank(hintsUsed);
        return {
          gameId: 'escape-the-website',
          completed: state === 'finished',
          score: secs,
          label: rank,
          shareText: '🚪 I escaped The Useless Website in ' + secs + 's with ' + hintsUsed + ' hints.',
          stats: { seconds: secs, hintsUsed: hintsUsed },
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
