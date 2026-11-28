// Game 02: The Useless Button
import { el } from '../ui-helpers.js';
import { USELESS_BUTTON_LINES } from '../data/quizzes.js';

export default {
  id: 'useless-button',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.sessionClicks = 0;
    this.lastPoolIndex = -1;
    this.startedNotified = false;
    this.render();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    if (!this.startedNotified) {
      this.startedNotified = true;
      this.services.onStart();
    }
  },

  getDialogue(sessionCount, lifetimeCount) {
    if (USELESS_BUTTON_LINES.milestones[lifetimeCount]) {
      return USELESS_BUTTON_LINES.milestones[lifetimeCount];
    }
    if (USELESS_BUTTON_LINES.milestones[sessionCount]) {
      return USELESS_BUTTON_LINES.milestones[sessionCount];
    }
    if (USELESS_BUTTON_LINES.scripted[sessionCount]) {
      return USELESS_BUTTON_LINES.scripted[sessionCount];
    }
    const pool = USELESS_BUTTON_LINES.pool;
    let idx = Math.floor(Math.random() * pool.length);
    if (idx === this.lastPoolIndex && pool.length > 1) {
      idx = (idx + 1) % pool.length;
    }
    this.lastPoolIndex = idx;
    return pool[idx];
  },

  render() {
    if (!this.container) return;
    const record = this.services.storage.getRecord(this.id);
    const lifetime = record.lifetimeClicks || 0;

    const sessionLabel = el('span', {}, `Times Pressed This Session: ${this.sessionClicks}`);
    const lifetimeLabel = el('span', {}, `Lifetime Useless Presses: ${lifetime}`);
    const bubble = el('div', { className: 'speech-bubble' }, 'Go ahead. Press me. Nothing useful will occur.');

    const btn = el('button', {
      type: 'button',
      className: 'giant-arcade-btn',
      'aria-label': 'The Useless Button',
      onClick: () => {
        if (this.state !== 'playing') {
          this.start();
        }
        this.sessionClicks += 1;
        const nextLifetime = (this.services.storage.getRecord(this.id).lifetimeClicks || 0) + 1;
        this.services.storage.updateRecord(this.id, { lifetimeClicks: nextLifetime });
        this.services.audio.boop();

        if (this.sessionClicks === 15) {
          btn.style.transform = 'translateX(-20px)';
        } else {
          btn.style.transform = '';
        }
        if (this.sessionClicks >= 30) {
          btn.classList.add('blush');
        }

        const line = this.getDialogue(this.sessionClicks, nextLifetime);
        bubble.textContent = line;
        sessionLabel.textContent = `Times Pressed This Session: ${this.sessionClicks}`;
        lifetimeLabel.textContent = `Lifetime Useless Presses: ${nextLifetime}`;
        this.services.announce(line);
        this.services.achievements.evaluate(this.getResult());

        if (this.sessionClicks === 10 || this.sessionClicks === 50 || nextLifetime === 100) {
          this.services.onFinish(this.getResult());
        }
      }
    }, 'PRESS ME');

    const hud = el('div', { className: 'game-hud' }, sessionLabel, lifetimeLabel);
    const stage = el('div', { className: 'center-stage' }, bubble, btn);
    this.container.replaceChildren(hud, stage);
  },

  reset() {
    this.sessionClicks = 0;
    this.lastPoolIndex = -1;
    this.state = 'idle';
    this.startedNotified = false;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const lifetime = this.services?.storage.getRecord(this.id).lifetimeClicks || 0;
    return {
      gameId: this.id,
      completed: this.sessionClicks > 0,
      score: lifetime,
      label: `${lifetime} Lifetime Useless Presses`,
      shareText: `I pressed The Useless Button ${this.sessionClicks} times this session (${lifetime} lifetime) and achieved nothing on The Useless Website™.`,
      stats: { sessionClicks: this.sessionClicks, lifetimeClicks: lifetime }
    };
  }
};
