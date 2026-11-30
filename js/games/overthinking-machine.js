(function () {
  'use strict';

  var UW = window.UW;

  var LEVEL_BADGES = [
    '😟 Level 1 · Mild Concern',
    '😰 Level 2 · 3 AM Spiral',
    '😱 Level 3 · Full Cinematic Catastrophe'
  ];

  UW.registerGame({
    id: 'overthinking-machine',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';
      var recentIds = [];
      var currentChain = null;
      var tierIndex = 0;
      var thoughtsGenerated = 0;
      var maxLevelReached = 1;
      var started = false;

      function pickNewChain() {
        var chains = UW.data.overthinking || [];
        var avail = [];
        for (var i = 0; i < chains.length; i += 1) {
          if (recentIds.indexOf(chains[i].id) === -1) avail.push(chains[i]);
        }
        var pool = avail.length > 0 ? avail : chains;
        var pick = pool[Math.floor(Math.random() * pool.length)];
        recentIds.push(pick.id);
        if (recentIds.length > 5) recentIds.shift();

        currentChain = pick;
        tierIndex = 0;
        thoughtsGenerated += 1;
        if (thoughtsGenerated >= 3) {
          state = 'finished';
          svc.complete(getResult());
        }
        svc.announce(pick.tiers[0]);
        render();
      }

      function render() {
        if (!container) return;
        var el = UW.el;

        var visibleTiers = [];
        if (currentChain) {
          for (var i = 0; i <= tierIndex; i += 1) {
            visibleTiers.push(
              el('div', { className: 'panel', text: LEVEL_BADGES[i] + ': ' + currentChain.tiers[i] })
            );
          }
        } else {
          visibleTiers.push(el('p', { className: 'muted', text: 'Press "Generate New Thought" to start a 3 AM spiral.' }));
        }

        var copyStatus = el('span', { className: 'muted' });
        var card = el('div', { className: 'panel-raised', 'aria-live': 'polite' },
          UW.emoji.span('🌀', 'spiral', '[spiral]'),
          ' ',
          UW.emoji.span('💭', 'thought', '[thought]'),
          el('p', { className: 'muted', text: 'Thoughts generated: ' + thoughtsGenerated + (thoughtsGenerated < 3 ? ' (3 to complete)' : ' ✓') }),
          visibleTiers,
          copyStatus
        );

        var genBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Generate New Thought' });
        var worseBtn = el('button', {
          type: 'button',
          className: 'btn btn-romance',
          disabled: !currentChain || tierIndex >= 2,
          text: 'Make It Worse 🔥'
        });
        var copyBtn = el('button', {
          type: 'button',
          className: 'btn',
          disabled: !currentChain,
          text: 'Copy Thought'
        });

        scope.on(genBtn, 'click', function () {
          svc.audio.play('tap');
          if (!started) start();
          else pickNewChain();
        });

        scope.on(worseBtn, 'click', function () {
          if (!currentChain || tierIndex >= 2) return;
          tierIndex += 1;
          if (tierIndex + 1 > maxLevelReached) maxLevelReached = tierIndex + 1;
          svc.audio.play('lose');
          svc.announce(LEVEL_BADGES[tierIndex] + ': ' + currentChain.tiers[tierIndex]);
          if (thoughtsGenerated >= 3) svc.complete(getResult());
          render();
        });

        scope.on(copyBtn, 'click', function () {
          if (!currentChain) return;
          svc.audio.play('tap');
          var lines = [];
          for (var k = 0; k <= tierIndex; k += 1) {
            lines.push(LEVEL_BADGES[k] + ': ' + currentChain.tiers[k]);
          }
          svc.share(lines.join('\n'), card, copyStatus);
        });

        container.replaceChildren(
          el('div', { className: 'center-stage' },
            card,
            el('div', { className: 'hero-actions' }, genBtn, worseBtn, copyBtn)
          )
        );
      }

      function start() {
        if (!started) {
          started = true;
          state = 'playing';
          svc.onStart();
        }
        pickNewChain();
      }

      function reset() {
        scope.clearAll();
        state = 'idle';
        currentChain = null;
        tierIndex = 0;
        thoughtsGenerated = 0;
        maxLevelReached = 1;
        started = false;
        render();
      }

      function destroy() {
        if (scope) scope.dispose();
        container = null;
        svc = null;
        state = 'destroyed';
      }

      function getResult() {
        var tier3 = currentChain ? currentChain.tiers[2] : '';
        return {
          gameId: 'overthinking-machine',
          completed: thoughtsGenerated >= 3,
          score: thoughtsGenerated,
          label: 'Certified Overthinker (Level ' + maxLevelReached + ')',
          shareText: tier3 ? ('🌀 Tier 3 thought unlocked: ' + tier3) : '',
          stats: { thoughtsGenerated: thoughtsGenerated, maxLevelReached: maxLevelReached },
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
