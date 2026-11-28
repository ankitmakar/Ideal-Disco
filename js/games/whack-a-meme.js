// Game 21: Whack-a-Meme
import { el, isReducedMotionActive } from '../ui-helpers.js';

const MEME_ICONS = ['🐶', '📈', '😹', '🐸'];

export default {
  id: 'whack-a-meme',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.score = 0;
    this.hits = 0;
    this.misses = 0;
    this.activeCell = -1;
    this.activeType = null; // 'meme' | 'decoy'
    this.activeIcon = '';
    this.tickId = null;
    this.spawnTimeout = null;
    this.expireTimeout = null;
    this.keyHandler = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const best = this.services.storage.getRecord(this.id).bestScore || 0;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🔨'),
        el('h2', {}, 'Whack-a-Meme'),
        el('p', { className: 'muted' }, '30-second 3×3 grid arcade! Tap popping memes (+10 pts), avoid decoy Warning Pop-Up Ads (-5 pts), and use keys 1–9 or tap directly!'),
        el('p', { className: 'category-pill' }, `Personal Best: ${best} pts`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start 30s Round')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.clearTimers();
    this.state = 'playing';
    this.score = 0;
    this.hits = 0;
    this.misses = 0;
    this.activeCell = -1;
    this.activeType = null;
    this.services.onStart();
    this.services.audio.click();

    this.timeEl = el('span', {}, 'Time: 30.0s');
    this.scoreEl = el('span', {}, 'Score: 0');
    this.missEl = el('span', {}, 'Misses: 0');
    const hud = el('div', { className: 'game-hud' }, this.timeEl, this.scoreEl, this.missEl);

    this.cells = Array.from({ length: 9 }, (_, i) => {
      const btn = el('button', {
        type: 'button',
        className: 'whack-hole',
        'aria-label': `Cell ${i + 1}`,
        onClick: () => this.whackCell(i)
      }, el('span', { className: 'muted', style: { fontSize: '0.75rem' } }, String(i + 1)));
      return btn;
    });

    const grid = el('div', { className: 'whack-grid' }, ...this.cells);
    this.container.replaceChildren(hud, grid);

    this.keyHandler = (e) => {
      if (this.state !== 'playing') return;
      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        this.whackCell(idx);
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    const startMs = performance.now();
    this.tickId = setInterval(() => {
      const rem = Math.max(0, 30 - (performance.now() - startMs) / 1000);
      if (this.timeEl) this.timeEl.textContent = `Time: ${rem.toFixed(1)}s`;
      if (rem <= 0) {
        this.finish();
      }
    }, 100);

    this.spawnNext();
  },

  clearActiveCell() {
    if (this.activeCell >= 0 && this.cells?.[this.activeCell]) {
      const cell = this.cells[this.activeCell];
      cell.className = 'whack-hole';
      cell.replaceChildren(el('span', { className: 'muted', style: { fontSize: '0.75rem' } }, String(this.activeCell + 1)));
    }
    this.activeCell = -1;
    this.activeType = null;
  },

  spawnNext() {
    if (this.state !== 'playing') return;
    clearTimeout(this.expireTimeout);
    clearTimeout(this.spawnTimeout);
    this.clearActiveCell();

    const idx = Math.floor(Math.random() * 9);
    const isDecoy = Math.random() < 0.2;
    this.activeCell = idx;
    this.activeType = isDecoy ? 'decoy' : 'meme';
    this.activeIcon = isDecoy ? '⚠️' : MEME_ICONS[Math.floor(Math.random() * MEME_ICONS.length)];

    const cell = this.cells[idx];
    cell.className = `whack-hole ${isDecoy ? 'has-decoy' : 'has-meme'}`;
    cell.replaceChildren(
      el('span', {}, this.activeIcon),
      el('span', { style: { fontSize: '0.7rem', fontWeight: '700' } }, isDecoy ? 'AD!' : 'MEME')
    );

    const reduced = isReducedMotionActive(this.services.storage);
    const minMs = reduced ? 1000 : 650;
    const visibleMs = Math.max(minMs, 1150 - this.score * 12);

    this.expireTimeout = setTimeout(() => {
      if (this.state !== 'playing') return;
      if (this.activeType === 'meme') {
        this.misses += 1;
        if (this.missEl) this.missEl.textContent = `Misses: ${this.misses}`;
      }
      this.clearActiveCell();
      this.spawnTimeout = setTimeout(() => this.spawnNext(), 220);
    }, visibleMs);
  },

  whackCell(idx) {
    if (this.state !== 'playing') return;

    if (idx === this.activeCell) {
      clearTimeout(this.expireTimeout);
      if (this.activeType === 'meme') {
        this.hits += 1;
        this.score += 10;
        this.services.audio.success();
      } else {
        this.misses += 1;
        this.score = Math.max(0, this.score - 5);
        this.services.audio.fail();
      }
      this.clearActiveCell();
      this.scoreEl.textContent = `Score: ${this.score}`;
      this.missEl.textContent = `Misses: ${this.misses}`;
      this.spawnTimeout = setTimeout(() => this.spawnNext(), 160);
    } else {
      // Empty tap counts as miss per spec
      this.misses += 1;
      this.services.audio.boop();
      this.missEl.textContent = `Misses: ${this.misses}`;
    }
  },

  finish() {
    this.clearTimers();
    this.state = 'finished';
    this.services.audio.success();

    const prevBest = this.services.storage.getRecord(this.id).bestScore || 0;
    if (this.score > prevBest) {
      this.services.storage.updateRecord(this.id, { bestScore: this.score });
    }

    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Whack-a-Meme complete! Final score: ${this.score} points.`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🔨'),
        el('div', { className: 'result-title' }, `${this.score} Points!`),
        el('p', { className: 'mono' }, `Meme Hits: ${this.hits} • Misses: ${this.misses}`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Play Again')
      )
    );
  },

  clearTimers() {
    clearInterval(this.tickId);
    clearTimeout(this.spawnTimeout);
    clearTimeout(this.expireTimeout);
    this.tickId = null;
    this.spawnTimeout = null;
    this.expireTimeout = null;
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  },

  reset() {
    this.clearTimers();
    this.state = 'idle';
    this.score = 0;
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
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.score,
      label: `${this.score} pts (${this.hits} hits)`,
      shareText: `I scored ${this.score} pts (${this.hits} meme hits, ${this.misses} misses) in Whack-a-Meme on The Useless Website™!`,
      stats: { score: this.score, hits: this.hits, misses: this.misses }
    };
  }
};
