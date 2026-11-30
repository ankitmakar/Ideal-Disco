(function () {
  'use strict';

  var UW = window.UW;

  var CATALOG = [
    { id: 'first-victim', name: 'First Victim', emoji: '🎟️', condition: 'Complete any 1 game.', toast: 'Welcome to the time-wasting department.' },
    { id: 'brain-offline', name: 'Brain Offline', emoji: '🧠', condition: 'Drain Brain Cell Destroyer to 0%.', toast: 'We cannot account for the remaining brain cells.' },
    { id: 'efficient-nonsense', name: 'Efficient Nonsense', emoji: '⚡', condition: 'Finish Brain Cell Destroyer in <= 75 clicks.', toast: 'Overthinking speedrun champion.' },
    { id: 'button-addict', name: 'Button Addict', emoji: '🔴', condition: 'Reach 100 lifetime clicks on The Useless Button.', toast: 'You knew it was useless. You continued.' },
    { id: 'keyboard-ninja', name: 'Keyboard Ninja', emoji: '👤', condition: 'Press NO via keyboard on The Nope Button.', toast: 'Outsmarted the prank with pure Tab power.' },
    { id: 'heartbreak-veteran', name: 'Heartbreak Veteran', emoji: '💔', condition: 'Complete The Breakup Simulator once.', toast: 'Emotional damage has been archived.' },
    { id: 'clown-royalty', name: 'Clown Royalty', emoji: '🤡', condition: 'Unlock Clown of the Year (0-9%) in Breakup Simulator.', toast: 'Honk honk. Hall of Shame legend.' },
    { id: 'speed-demon', name: 'Speed Demon', emoji: '🏎️', condition: 'Record a valid reaction under 250 ms in Reflex Test.', toast: 'Your fingers have suspiciously fast Wi-Fi.' },
    { id: 'escape-artist', name: 'Escape Artist', emoji: '🚪', condition: 'Complete Escape the Website.', toast: 'You escaped. The website is disappointed.' },
    { id: 'arcade-tourist', name: 'Arcade Tourist', emoji: '🗺️', condition: 'Start at least 10 different games.', toast: 'You visited every department of nonsense.' }
  ];

  function dismissToast(node) {
    if (!node) return;
    if (node._dismissTid) {
      window.clearTimeout(node._dismissTid);
      node._dismissTid = 0;
    }
    if (node.parentNode) node.parentNode.removeChild(node);
  }

  function toast(title, bodyText, iconEmoji) {
    var container = document.getElementById('toast-container');
    if (!container) return;

    while (container.children.length >= 3) {
      dismissToast(container.firstChild);
    }

    var closeBtn = UW.el('button', {
      type: 'button',
      className: 'toast-close',
      'aria-label': 'Dismiss notification',
      text: '×'
    });

    var node = UW.el('div', { className: 'toast', role: 'status' },
      UW.el('span', { className: 'badge-emoji', 'aria-hidden': 'true', text: iconEmoji || '✨' }),
      UW.el('div', {},
        UW.el('strong', { text: title }),
        UW.el('p', { className: 'muted', text: bodyText })
      ),
      closeBtn
    );

    closeBtn.addEventListener('click', function () {
      dismissToast(node);
    });

    container.appendChild(node);

    node._dismissTid = window.setTimeout(function () {
      dismissToast(node);
    }, 4000);
  }

  UW.toast = toast;

  function unlock(badgeId) {
    var list = UW.storage.get('achievements', []);
    if (list.indexOf(badgeId) !== -1) return false;

    var found = null;
    for (var i = 0; i < CATALOG.length; i += 1) {
      if (CATALOG[i].id === badgeId) {
        found = CATALOG[i];
        break;
      }
    }
    if (!found) return false;

    UW.storage.update('achievements', function (prev) {
      var next = Array.isArray(prev) ? prev.slice() : [];
      if (next.indexOf(badgeId) === -1) next.push(badgeId);
      return next;
    });

    UW.audio.play('unlock');
    toast('Badge: ' + found.name, found.toast, found.emoji);
    if (UW.announce) UW.announce('Badge unlocked: ' + found.name + '. ' + found.toast);
    return true;
  }

  function evaluate(result) {
    var completedCount = UW.storage.get('stats.gamesCompleted', 0);
    if (completedCount >= 1 || (result && result.completed)) {
      unlock('first-victim');
    }

    var playCounts = UW.storage.get('stats.playCountsByGame', {});
    if (Object.keys(playCounts).length >= 10) {
      unlock('arcade-tourist');
    }

    var ubLifetime = UW.storage.get('records.useless-button.lifetimeClicks', 0);
    if (ubLifetime >= 100) {
      unlock('button-addict');
    }

    var bestMs = UW.storage.get('records.reflex-test.bestMs', null);
    if (typeof bestMs === 'number' && bestMs >= 80 && bestMs < 250) {
      unlock('speed-demon');
    }

    if (!result || !result.completed) return;

    if (result.gameId === 'brain-cell-destroyer') {
      unlock('brain-offline');
      if (result.stats && result.stats.clicks <= 75) {
        unlock('efficient-nonsense');
      }
    }
    if (result.gameId === 'nope-button' && result.stats && result.stats.keyboardBypass) {
      unlock('keyboard-ninja');
    }
    if (result.gameId === 'breakup-simulator') {
      unlock('heartbreak-veteran');
      if (result.stats && result.stats.endingId === 'clown') {
        unlock('clown-royalty');
      }
    }
    if (result.gameId === 'reflex-test' && result.score < 250) {
      unlock('speed-demon');
    }
    if (result.gameId === 'escape-the-website') {
      unlock('escape-artist');
    }
  }

  UW.achievements = {
    CATALOG: CATALOG,
    unlock: unlock,
    evaluate: evaluate
  };
})();
