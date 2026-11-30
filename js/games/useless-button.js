(function () {
  'use strict';

  var UW = window.UW;

  var SCRIPTED = {
    1: 'Nothing happened.',
    2: 'Still nothing.',
    3: 'Why did you do that again?',
    4: 'I literally told you I am useless.',
    5: 'There is no secret prize at click 10.',
    6: 'Okay fine, keep going, I’m getting paid by the hour.',
    7: 'Ow. Gently please.',
    8: 'Have you considered drinking water instead?',
    9: 'You’re testing my patience.',
    10: 'Spoiler: Nothing happened at click 10 either.',
    11: 'Eleven. A prime number of wasted effort.',
    12: 'Your finger deserves a vacation.',
    13: 'Unlucky number. Lucky button.',
    14: 'I can feel your curiosity from here.',
    15: 'I moved slightly to the left. Happy?',
    16: 'Plot twist: I’m still useless.',
    17: 'Your thumb is doing great work. For nothing.',
    18: 'Achievement unlocked: Nothing. Again.',
    19: 'One more and we hit twenty. No pressure.',
    20: 'Twenty clicks. Your productivity chart is weeping.',
    21: 'Legally, I have to say I am not a doorbell.',
    22: 'Is this a hobby now?',
    23: 'I’m starting to think you like me.',
    24: 'Whatever you’re looking for, it’s not here.',
    25: 'That’s the end of my script. From here I improvise.'
  };

  var MILESTONES = {
    30: 'Fine, I’m blushing now.',
    50: 'FIFTY?! Go touch some grass!',
    100: '100 clicks! Badge unlocked: Button Addict.',
    250: '250 clicks! Scientists would like a word.',
    500: '500! You have outlasted my entire personality.'
  };

  var POOL = [
    'Still here. Still useless.',
    'Bold of you to assume this does something.',
    'I’ve seen things. Mostly clicks.',
    'Your mouse called. It wants a raise.',
    'Fun fact: nothing is also a result.',
    'You’re the reason I’m famous. Sort of.',
    'Keep going, the nothing is almost ready.',
    'That click was 12% more confident.',
    'I’d offer a tour, but there’s just me.',
    'Have you tried clicking harder? It doesn’t help, but have you?',
    'Plot armor activated. Still useless.',
    'You could be stretching right now.',
    'Somewhere, a to-do list just sighed.',
    'Impressive commitment to nothing.',
    'I’m a button, not a miracle.',
    'Your streak is now officially a lifestyle.',
    'Click detected. Joy not found.',
    'Peak performance: zero output.',
    'I’d say thank you, but I’m not paid enough.',
    'This conversation is going nowhere, fast.',
    'Rumor has it there’s a snack nearby.',
    'Respect. Utterly pointless respect.',
    'Another click, another nothing.',
    'I’m not mad. I’m just a button.',
    'If clicking were a sport, you’d still get no medals.'
  ];

  UW.registerGame({
    id: 'useless-button',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var sessionClicks = 0;
      var lastPoolIndex = -1;
      var lastAnnounceMs = 0;
      var shownMilestones = {};

      function pickLine(sessionCount) {
        if (MILESTONES[sessionCount] && !shownMilestones[sessionCount]) {
          shownMilestones[sessionCount] = true;
          return MILESTONES[sessionCount];
        }
        if (SCRIPTED[sessionCount]) {
          return SCRIPTED[sessionCount];
        }
        var idx = Math.floor(Math.random() * POOL.length);
        if (idx === lastPoolIndex && POOL.length > 1) {
          idx = (idx + 1) % POOL.length;
        }
        lastPoolIndex = idx;
        return POOL[idx];
      }

      function render() {
        if (!container) return;
        var el = UW.el;
        var lifetime = svc.storage.get('records.useless-button.lifetimeClicks', 0);

        var sessionLabel = el('span', { text: 'This Session: ' + sessionClicks });
        var lifetimeLabel = el('span', { text: 'Lifetime: ' + lifetime });
        var hud = el('div', { className: 'game-hud' }, sessionLabel, lifetimeLabel);

        var bubble = el('div', {
          className: 'speech-bubble',
          'aria-live': 'polite',
          text: 'Go ahead. Press me. Nothing useful will occur.'
        });

        var btn = el('button', {
          type: 'button',
          className: 'useless-btn',
          'aria-label': 'The Useless Button'
        }, UW.emoji.span('🔴', null, '[O]'), ' PRESS ME');

        scope.on(btn, 'click', function () {
          if (state !== 'playing') {
            start();
          }
          sessionClicks += 1;
          var nextLifetime = svc.storage.get('records.useless-button.lifetimeClicks', 0) + 1;
          svc.storage.set('records.useless-button.lifetimeClicks', nextLifetime);
          svc.audio.play('tap');

          if (sessionClicks === 15) {
            btn.classList.add('shifted');
          } else {
            btn.classList.remove('shifted');
          }
          if (sessionClicks >= 30) {
            btn.classList.add('blush');
          }

          var line = pickLine(sessionClicks);
          var now = performance.now();
          if (now - lastAnnounceMs >= 1000 || sessionClicks <= 25 || MILESTONES[sessionClicks]) {
            bubble.textContent = line;
            lastAnnounceMs = now;
          } else {
            bubble.textContent = line;
          }

          sessionLabel.textContent = 'This Session: ' + sessionClicks;
          lifetimeLabel.textContent = 'Lifetime: ' + nextLifetime;

          if (nextLifetime === 100) {
            UW.achievements.unlock('button-addict');
          }
          if (sessionClicks === 25) {
            svc.complete(getResult());
          }
        });

        container.replaceChildren(hud, el('div', { className: 'center-stage' }, bubble, btn));
      }

      function start() {
        if (state === 'playing') return;
        state = 'playing';
        svc.onStart();
      }

      function reset() {
        sessionClicks = 0;
        lastPoolIndex = -1;
        shownMilestones = {};
        state = 'idle';
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var n = Math.floor(sessionClicks / 25);
        return {
          gameId: 'useless-button',
          completed: sessionClicks >= 25,
          score: sessionClicks,
          label: 'Button Poker Level ' + n,
          shareText: '🔴 I pressed the Useless Button ' + sessionClicks + ' times. Nothing happened. Every time.',
          stats: {
            sessionClicks: sessionClicks,
            lifetimeClicks: svc ? svc.storage.get('records.useless-button.lifetimeClicks', 0) : 0
          },
          newRecord: false
        };
      }

      return {
        init: function (c, s) {
          container = c;
          svc = s;
          scope = svc.createScope();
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
