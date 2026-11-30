(function () {
  'use strict';

  var UW = window.UW;

  var QUESTIONS = [
    'Will you admit you procrastinate?',
    'Do you drink enough water?',
    'Did you read the terms and conditions?',
    'Have you ever pretended to be on your way?',
    'Do you actually like Mondays?',
    'Is your browser tab count under 10?'
  ];

  var TAUNTS = [
    'Too slow!',
    'Nice try!',
    'My cardio is unmatched!',
    'Almost!',
    'Missed me!',
    'Getting dizzy...',
    'Okay fine, I give up!'
  ];

  UW.registerGame({
    id: 'nope-button',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var dodges = 0;
      var qIndex = 0;
      var outcomeLabel = '';
      var outcomeDesc = '';
      var keyboardBypass = false;

      function renderIdle() {
        if (!container) return;
        var el = UW.el;
        var startBtn = el('button', { type: 'button', className: 'btn btn-primary btn-lg', text: 'Start Prank' });
        scope.on(startBtn, 'click', start);

        container.replaceChildren(
          el('div', { className: 'game-intro' },
            UW.emoji.span('🙅', 'no gesture', '[no]', 'game-hero-emoji'),
            el('h2', { text: 'The Nope Button' }),
            el('p', { className: 'muted', text: 'Try to press NO. It dodges 7 times inside the box before surrendering (keyboard users can Tab + Enter!).' }),
            startBtn
          )
        );
      }

      function renderArena() {
        if (!container) return;
        var el = UW.el;
        var pipsEl = el('span', { className: 'nope-pips', text: 'Dodges: 0/7' });
        var tauntEl = el('span', { className: 'muted', text: 'Try pressing NO.' });
        var hud = el('div', { className: 'game-hud' }, pipsEl, tauntEl);

        var qEl = el('h3', { className: 'nope-question', text: '🙅 ' + QUESTIONS[qIndex] });

        var yesBtn = el('button', { type: 'button', className: 'btn btn-success nope-btn-pos', text: 'YES' });
        var noBtn = el('button', { type: 'button', className: 'btn btn-romance nope-btn-pos nope-btn-no', text: 'NO' });

        var arena = el('div', { className: 'nope-arena' }, qEl, yesBtn, noBtn);
        container.replaceChildren(hud, arena);

        function placeInitial() {
          var w = arena.clientWidth || 320;
          if (w < 340) {
            yesBtn.style.left = '24px';
            yesBtn.style.top = '96px';
            noBtn.style.left = '24px';
            noBtn.style.top = '164px';
          } else {
            yesBtn.style.left = '32px';
            yesBtn.style.top = '120px';
            noBtn.style.left = (w - 130) + 'px';
            noBtn.style.top = '120px';
          }
        }
        placeInitial();

        function dodge(pointerX, pointerY) {
          if (state !== 'playing' || dodges >= 7) return;
          dodges += 1;
          svc.audio.play('tap');

          var arenaW = arena.clientWidth || 320;
          var arenaH = arena.clientHeight || 260;
          var btnW = noBtn.offsetWidth || 88;
          var btnH = noBtn.offsetHeight || 44;
          var qRect = { x: 0, y: 0, w: arenaW, h: Math.max(66, (qEl.offsetTop + qEl.offsetHeight + 8) || 66) };
          var yRect = {
            x: yesBtn.offsetLeft,
            y: yesBtn.offsetTop,
            w: yesBtn.offsetWidth || 88,
            h: yesBtn.offsetHeight || 44
          };

          var maxX = Math.max(8, arenaW - btnW - 8);
          var minY = qRect.h + 8;
          var maxY = Math.max(minY, arenaH - btnH - 8);

          var chosenX = null;
          var chosenY = null;
          for (var attempt = 0; attempt < 20; attempt += 1) {
            var cx = Math.floor(8 + Math.random() * Math.max(1, maxX - 8));
            var cy = Math.floor(minY + Math.random() * Math.max(1, maxY - minY));
            var hitsYes =
              cx < yRect.x + yRect.w + 16 &&
              cx + btnW + 16 > yRect.x &&
              cy < yRect.y + yRect.h + 16 &&
              cy + btnH + 16 > yRect.y;
            if (!hitsYes) {
              chosenX = cx;
              chosenY = cy;
              break;
            }
          }

          if (chosenX === null) {
            // Fallback: corner farthest from pointer (§10.05)
            var corners = [
              { x: 8, y: minY },
              { x: maxX, y: minY },
              { x: 8, y: maxY },
              { x: maxX, y: maxY }
            ];
            var bestDist = -1;
            for (var c = 0; c < corners.length; c += 1) {
              var dx = corners[c].x - (pointerX || 0);
              var dy = corners[c].y - (pointerY || 0);
              var d2 = dx * dx + dy * dy;
              if (d2 > bestDist) {
                bestDist = d2;
                chosenX = corners[c].x;
                chosenY = corners[c].y;
              }
            }
          }

          noBtn.style.left = chosenX + 'px';
          noBtn.style.top = chosenY + 'px';

          var pips = '';
          for (var p = 0; p < 7; p += 1) {
            pips += p < dodges ? '✔' : '○';
          }
          pipsEl.textContent = 'Dodges: ' + dodges + '/7 ' + pips;
          tauntEl.textContent = TAUNTS[Math.min(dodges - 1, TAUNTS.length - 1)];
          svc.announce('Dodge ' + dodges + ' of 7');

          if (dodges >= 7) {
            noBtn.className = 'btn nope-btn-pos nope-btn-no';
            noBtn.textContent = 'NO 😴';
          }
        }

        scope.on(yesBtn, 'click', function () {
          svc.audio.play('win');
          finish('Honest Hero', 'Honest Hero: the NO button is jealous.', false);
        });

        scope.on(noBtn, 'pointerenter', function (e) {
          if (e.pointerType === 'mouse' && dodges < 7) {
            var rect = arena.getBoundingClientRect();
            dodge(e.clientX - rect.left, e.clientY - rect.top);
          }
        });

        scope.on(noBtn, 'pointerdown', function (e) {
          if (dodges < 7) {
            e.preventDefault(); // strictly on NO button only
            if (e.pointerType !== 'mouse') {
              var rect = arena.getBoundingClientRect();
              dodge(e.clientX - rect.left, e.clientY - rect.top);
            }
          }
        });

        scope.on(noBtn, 'click', function (e) {
          if (e.detail === 0 && dodges < 7) {
            svc.audio.play('win');
            finish('Keyboard Ninja', 'Keyboard Ninja: You bypassed the prank!', true);
            return;
          }
          if (dodges >= 7) {
            svc.audio.play('win');
            finish('Persistence Pays', 'Persistence Pays: NO surrendered after 7 dodges.', false);
          }
        });
      }

      function finish(label, desc, kbBypass) {
        state = 'finished';
        outcomeLabel = label;
        outcomeDesc = desc;
        keyboardBypass = kbBypass;
        var res = getResult();
        svc.complete(res);
        svc.announce(desc);

        if (!container) return;
        var el = UW.el;
        var replayBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Replay' });
        var shareBtn = el('button', { type: 'button', className: 'btn btn-success', text: 'Share' });
        var status = el('span', { className: 'muted' });
        scope.on(replayBtn, 'click', reset);
        scope.on(shareBtn, 'click', function () { svc.share(res.shareText, container, status); });

        container.replaceChildren(
          el('div', { className: 'result-card' },
            UW.emoji.span(kbBypass ? '👤' : '🏳️', 'outcome', '[flag]', 'result-emoji'),
            el('div', { className: 'result-title', text: label }),
            el('p', { text: desc }),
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
        dodges = 0;
        keyboardBypass = false;
        outcomeLabel = '';
        outcomeDesc = '';
        qIndex = (qIndex + 1) % QUESTIONS.length;
        svc.onStart();
        svc.audio.play('tap');
        renderArena();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        dodges = 0;
        renderIdle();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        return {
          gameId: 'nope-button',
          completed: state === 'finished',
          score: dodges,
          label: outcomeLabel || 'Nope Button',
          shareText: '🙅 The NO button dodged me ' + dodges + ' times. Outcome: ' + outcomeLabel + '.',
          stats: { dodges: dodges, keyboardBypass: keyboardBypass, desc: outcomeDesc },
          newRecord: false
        };
      }

      return {
        init: function (c, s) {
          container = c;
          svc = s;
          scope = svc.createScope();
          qIndex = Math.floor(Math.random() * QUESTIONS.length);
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
