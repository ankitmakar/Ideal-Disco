// 10 Hall of Shame Achievements + Toast Notifications
export const ACHIEVEMENTS_CATALOG = [
  {
    id: 'first-victim',
    name: 'First Victim',
    emoji: '🎟️',
    conditionText: 'Complete any 1 game',
    toast: 'Welcome to the time-wasting department.'
  },
  {
    id: 'brain-offline',
    name: 'Brain Offline',
    emoji: '🧠',
    conditionText: 'Drain Brain Cell Destroyer to 0%',
    toast: 'We cannot account for the remaining brain cells.'
  },
  {
    id: 'efficient-nonsense',
    name: 'Efficient Nonsense',
    emoji: '⚡',
    conditionText: 'Finish Brain Cell Destroyer in ≤75 clicks',
    toast: 'Overthinking speedrun champion.'
  },
  {
    id: 'button-addict',
    name: 'Button Addict',
    emoji: '🔴',
    conditionText: 'Reach 100 lifetime clicks on The Useless Button',
    toast: 'You knew it was useless. You continued.'
  },
  {
    id: 'keyboard-ninja',
    name: 'Keyboard Ninja',
    emoji: '🥷',
    conditionText: 'Select NO via keyboard on The Nope Button',
    toast: 'Outsmarted the prank with pure Tab power.'
  },
  {
    id: 'heartbreak-veteran',
    name: 'Heartbreak Veteran',
    emoji: '💔',
    conditionText: 'Complete The Breakup Simulator once',
    toast: 'Emotional damage has been archived.'
  },
  {
    id: 'clown-royalty',
    name: 'Clown Royalty',
    emoji: '🤡',
    conditionText: "Unlock 'Clown of the Year' (0–9%) in Breakup Simulator",
    toast: 'Honk honk. Hall of Shame legend.'
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    emoji: '🏎️',
    conditionText: 'Score under 250ms in Reflex Test',
    toast: 'Your fingers have suspiciously fast Wi-Fi.'
  },
  {
    id: 'escape-artist',
    name: 'Escape Artist',
    emoji: '🚪',
    conditionText: 'Complete Escape the Website',
    toast: 'You escaped. The website is disappointed.'
  },
  {
    id: 'arcade-tourist',
    name: 'Arcade Tourist',
    emoji: '🗺️',
    conditionText: 'Play at least 10 different games',
    toast: 'You visited every department of nonsense.'
  }
];

export function createAchievementsService(storageService, announce) {
  function showToast(badge) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');

    const icon = document.createElement('span');
    icon.className = 'badge-emoji';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = badge.emoji;

    const body = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `Badge Unlocked: ${badge.name}`;
    const msg = document.createElement('p');
    msg.className = 'muted';
    msg.style.margin = '2px 0 0';
    msg.style.fontSize = '0.85rem';
    msg.textContent = badge.toast;

    body.append(title, msg);
    toast.append(icon, body);
    container.appendChild(toast);

    announce(`Achievement unlocked: ${badge.name}. ${badge.toast}`);
    setTimeout(() => {
      toast.remove();
    }, 4500);
  }

  function unlock(badgeId) {
    const badge = ACHIEVEMENTS_CATALOG.find((b) => b.id === badgeId);
    if (!badge) return false;
    const newlyUnlocked = storageService.unlockAchievement(badgeId);
    if (newlyUnlocked) {
      showToast(badge);
    }
    return newlyUnlocked;
  }

  function evaluate(result = null) {
    const state = storageService.getState();
    if (state.stats.gamesCompleted >= 1 || (result && result.completed)) {
      unlock('first-victim');
    }

    const uniqueGamesPlayed = Object.keys(state.stats.playCountsByGame || {}).length;
    if (uniqueGamesPlayed >= 10) {
      unlock('arcade-tourist');
    }

    const records = state.records || {};
    if (records['useless-button']?.lifetimeClicks >= 100) {
      unlock('button-addict');
    }
    if (records['reflex-test']?.bestMs && records['reflex-test'].bestMs < 250) {
      unlock('speed-demon');
    }

    if (!result || !result.completed) return;

    if (result.gameId === 'brain-cell-destroyer') {
      unlock('brain-offline');
      if (result.stats?.clicks <= 75) {
        unlock('efficient-nonsense');
      }
    }
    if (result.gameId === 'nope-button' && result.stats?.keyboardBypass) {
      unlock('keyboard-ninja');
    }
    if (result.gameId === 'breakup-simulator') {
      unlock('heartbreak-veteran');
      if (result.label === 'Clown of the Year') {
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

  return {
    unlock,
    evaluate,
    catalog: ACHIEVEMENTS_CATALOG
  };
}
