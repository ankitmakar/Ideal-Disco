// Game 18: Reflex Test
import { el } from '../ui-helpers.js';

function getReflexRank(ms) {
  if (ms < 180) return 'Cyborg / Gamer Fuel';
  if (ms < 250) return 'Suspiciously Awake';
  if (ms < 350) return 'Average Human';
  if (ms < 500) return 'Running on 2 Hours of Sleep';
  return 'Did you fall asleep?';
}

export default {
  id: 'reflex-test',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle'; // idle | waiting | ready | false | finished
    this.waitTimeout = null;
    this.cueTimestamp = 0;
    this.reactionMs = 0;
    this.falseStarts = 0;
    this.keyHandler = null;
    this.renderPanel();
  },

  start() {
    if (this.state === 'waiting' || this.state === 'ready') return;
    clearTimeout(this.waitTimeout);
    this.state = 'waiting';
    this.services.onStart();
    this.services.audio.click();
    this.renderPanel();

    const delay = 1500 + Math.random() * 3000;
    this.waitTimeout = setTimeout(() => {
      this.state = 'ready';
      this.cueTimestamp = performance.now();
      this.services.audio.boop();
      this.renderPanel();
      this.services.announce('CLICK NOW!');
    }, delay);
  },

  handleTrigger() {
    if (this.state === 'idle' || this.state === 'false' || this.state === 'finished') {
      this.start();
      return;
    }

    if (this.state === 'waiting') {
      clearTimeout(this.waitTimeout);
      this.waitTimeout = null;
      this.falseStarts += 1;
      this.state = 'false';
      this.services.audio.fail();
      this.services.announce('Too Soon! False Start — Wait for Green.');
      this.renderPanel();
      return;
    }

    if (this.state === 'ready') {
      const ms = Math.round(performance.now() - this.cueTimestamp);
      if (ms < 80) {
        // Ignore hardware bounce <80ms per spec
        return;
      }
      this.reactionMs = ms;
      this.state = 'finished';
      this.services.audio.success();

      const prevBest = this.services.storage.getRecord(this.id).bestMs;
      if (!prevBest || ms < prevBest) {
        this.services.storage.updateRecord(this.id, { bestMs: ms });
      }

      const res = this.getResult();
      this.services.onFinish(res);
      this.services.announce(`Reaction time: ${ms} milliseconds. ${getReflexRank(ms)}`);
      this.renderPanel();
    }
  },

  renderPanel() {
    if (!this.container) return;
    const bestMs = this.services.storage.getRecord(this.id).bestMs;

    const hud = el('div', { className: 'game-hud' },
      el('span', {}, bestMs ? `Local Best: ${bestMs} ms` : 'Local Best: —'),
      el('span', {}, `False Starts: ${this.falseStarts}`)
    );

    let panelClass = 'reflex-panel reflex-idle';
    let icon = '⚡';
    let title = 'Click Start to Test Reflexes';
    let sub = 'Click anywhere on this panel (or press Space/Enter) to begin.';

    if (this.state === 'waiting') {
      panelClass = 'reflex-panel reflex-waiting';
      icon = '⏳';
      title = 'WAIT FOR GREEN...';
      sub = 'Do not click yet!';
    } else if (this.state === 'ready') {
      panelClass = 'reflex-panel reflex-ready';
      icon = '⚡';
      title = 'CLICK NOW!';
      sub = 'Tap or press Space/Enter!';
    } else if (this.state === 'false') {
      panelClass = 'reflex-panel reflex-false';
      icon = '🚫';
      title = 'Too Soon! False Start — Wait for Green.';
      sub = 'Click or press Space to try again.';
    } else if (this.state === 'finished') {
      panelClass = 'reflex-panel reflex-idle';
      icon = '🏁';
      title = `${this.reactionMs} ms`;
      sub = `${getReflexRank(this.reactionMs)} — Click to test again!`;
    }

    const panel = el('button', {
      type: 'button',
      className: panelClass,
      onPointerdown: (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        this.handleTrigger();
      },
      onKeydown: (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          this.handleTrigger();
        }
      }
    },
      el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, icon),
      el('div', { style: { fontSize: '1.6rem' } }, title),
      el('div', { style: { fontWeight: '500', opacity: '0.9' } }, sub)
    );

    this.container.replaceChildren(hud, panel);
    panel.focus();
  },

  reset() {
    clearTimeout(this.waitTimeout);
    this.waitTimeout = null;
    this.state = 'idle';
    this.reactionMs = 0;
    this.falseStarts = 0;
    this.renderPanel();
  },

  destroy() {
    clearTimeout(this.waitTimeout);
    this.waitTimeout = null;
    this.container = null;
    this.services = null;
  },

  getResult() {
    const rank = this.reactionMs ? getReflexRank(this.reactionMs) : 'Incomplete';
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.reactionMs,
      label: `${this.reactionMs}ms (${rank})`,
      shareText: this.state === 'finished'
        ? `I reacted in ${this.reactionMs}ms ("${rank}") in Reflex Test on The Useless Website™!`
        : '',
      stats: { reactionMs: this.reactionMs, falseStarts: this.falseStarts }
    };
  }
};
