// Game 06: Button Escape
import { el } from '../ui-helpers.js';

export default {
  id: 'button-escape',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.hits = 0;
    this.misses = 0;
    this.countdownId = null;
    this.teleportId = null;
    this.keyHandler = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const best = this.services.storage.getRecord(this.id).bestHits || 0;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🎯'),
        el('h2', {}, 'Button Escape'),
        el('p', { className: 'muted' }, 'Catch the shrinking, teleporting target button as many times as possible in 15.0 seconds. Keyboard users: press Space/Enter during the green LOCKED pulse!'),
        el('p', { className: 'category-pill' }, `Personal Best: ${best} hits`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start 15s Round')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.clearTimers();
    this.state = 'playing';
    this.hits = 0;
    this.misses = 0;
    this.services.onStart();
    this.services.audio.click();

    const best = this.services.storage.getRecord(this.id).bestHits || 0;
    const timeEl = el('span', {}, 'Time Left: 15.0s');
    const hitsEl = el('span', {}, 'Hits: 0');
    const missesEl = el('span', {}, 'Misses: 0');
    const bestEl = el('span', {}, `Best: ${best}`);
    const hud = el('div', { className: 'game-hud' }, timeEl, hitsEl, missesEl, bestEl);

    const target = el('button', {
      type: 'button',
      className: 'escape-target',
      style: { width: '110px', left: '20px', top: '20px' }
    }, 'CATCH ME!');

    const arena = el('div', { className: 'escape-arena' }, target);

    const moveTarget = () => {
      if (this.state !== 'playing') return;
      const w = Math.max(64, 110 - Math.floor(this.hits / 3) * 8);
      target.style.width = `${w}px`;
      const maxX = Math.max(8, (arena.clientWidth || 320) - w - 8);
      const maxY = Math.max(8, (arena.clientHeight || 320) - 44 - 8);
      const x = Math.floor(8 + Math.random() * (maxX - 8));
      const y = Math.floor(8 + Math.random() * (maxY - 8));
      target.style.left = `${x}px`;
      target.style.top = `${y}px`;
    };

    const scheduleAutoMove = () => {
      clearTimeout(this.teleportId);
      const autoMoveMs = Math.max(1100, 2200 - this.hits * 75);
      this.teleportId = setTimeout(() => {
        moveTarget();
        scheduleAutoMove();
      }, autoMoveMs);
    };

    const registerHit = (e) => {
      if (e) e.stopPropagation();
      if (this.state !== 'playing') return;
      this.hits += 1;
      this.services.audio.click();
      hitsEl.textContent = `Hits: ${this.hits}`;
      moveTarget();
      scheduleAutoMove();
    };

    target.addEventListener('click', registerHit);
    arena.addEventListener('click', (e) => {
      if (e.target === arena && this.state === 'playing') {
        this.misses += 1;
        this.services.audio.boop();
        missesEl.textContent = `Misses: ${this.misses}`;
      }
    });

    this.container.replaceChildren(hud, arena);
    moveTarget();
    scheduleAutoMove();
    target.focus();

    const startMs = performance.now();
    this.countdownId = setInterval(() => {
      const remaining = Math.max(0, 15 - (performance.now() - startMs) / 1000);
      timeEl.textContent = `Time Left: ${remaining.toFixed(1)}s`;
      if (remaining <= 0) {
        this.finish();
      }
    }, 50);
  },

  finish() {
    this.clearTimers();
    this.state = 'finished';
    this.services.audio.success();

    const prevBest = this.services.storage.getRecord(this.id).bestHits || 0;
    if (this.hits > prevBest) {
      this.services.storage.updateRecord(this.id, { bestHits: this.hits });
    }

    const total = this.hits + this.misses;
    const accuracy = total === 0 ? 0 : Math.round((this.hits / total) * 100);
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Time is up! ${this.hits} hits with ${accuracy}% accuracy.`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🎯'),
        el('div', { className: 'result-title' }, `${this.hits} Hits in 15 Seconds!`),
        el('p', { className: 'mono' }, `Misses: ${this.misses} • Accuracy: ${accuracy}%`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Play Again')
      )
    );
  },

  clearTimers() {
    clearInterval(this.countdownId);
    clearTimeout(this.teleportId);
    this.countdownId = null;
    this.teleportId = null;
  },

  reset() {
    this.clearTimers();
    this.state = 'idle';
    this.hits = 0;
    this.misses = 0;
    this.renderIdle();
  },

  destroy() {
    this.clearTimers();
    this.container = null;
    this.services = null;
  },

  getResult() {
    const total = this.hits + this.misses;
    const accuracy = total === 0 ? 0 : Math.round((this.hits / total) * 100);
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.hits,
      label: `${this.hits} Hits (${accuracy}% accuracy)`,
      shareText: `I caught the escaping button ${this.hits} times (${accuracy}% accuracy) in Button Escape on The Useless Website™!`,
      stats: { hits: this.hits, misses: this.misses, accuracy }
    };
  }
};
