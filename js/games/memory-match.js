// Game 22: Memory Match
import { el } from '../ui-helpers.js';

const SYMBOLS = ['🧠', '🔥', '👻', '🍕', '⚡', '🐸', '🎮', '💎'];

export default {
  id: 'memory-match',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.cards = [];
    this.flippedIndices = [];
    this.matchedIndices = new Set();
    this.moves = 0;
    this.isLocked = false;
    this.elapsedSec = 0;
    this.startTime = 0;
    this.lockTimeout = null;
    this.tickId = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const rec = this.services.storage.getRecord(this.id);
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🃏'),
        el('h2', {}, 'Memory Match'),
        el('p', { className: 'muted' }, 'Match all 8 pairs on the 4×4 arcade grid in as few pair attempts (moves) and seconds as possible.'),
        rec.bestMoves ? el('p', { className: 'category-pill' }, `Personal Best: ${rec.bestMoves} moves (${rec.bestSeconds}s)`) : null,
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Deal Cards')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.clearTimers();
    this.state = 'playing';
    this.flippedIndices = [];
    this.matchedIndices = new Set();
    this.moves = 0;
    this.isLocked = false;
    this.elapsedSec = 0;
    this.startTime = performance.now();

    const deck = [...SYMBOLS, ...SYMBOLS];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    this.cards = deck;

    this.services.onStart();
    this.services.audio.click();
    this.renderGrid();

    this.tickId = setInterval(() => {
      this.elapsedSec = Math.floor((performance.now() - this.startTime) / 1000);
      if (this.timeEl) this.timeEl.textContent = `Time: ${this.elapsedSec}s`;
    }, 250);
  },

  flipCard(index) {
    if (this.state !== 'playing' || this.isLocked) return;
    if (this.flippedIndices.includes(index) || this.matchedIndices.has(index)) return;

    this.services.audio.click();
    this.flippedIndices.push(index);
    this.renderGrid();

    if (this.flippedIndices.length === 2) {
      this.moves += 1;
      const [firstIdx, secondIdx] = this.flippedIndices;
      if (this.cards[firstIdx] === this.cards[secondIdx]) {
        this.matchedIndices.add(firstIdx);
        this.matchedIndices.add(secondIdx);
        this.flippedIndices = [];
        this.services.audio.success();
        this.renderGrid();

        if (this.matchedIndices.size === 16) {
          this.finish();
        }
      } else {
        this.isLocked = true;
        this.services.audio.boop();
        this.lockTimeout = setTimeout(() => {
          this.flippedIndices = [];
          this.isLocked = false;
          this.renderGrid();
        }, 750);
      }
    }
  },

  renderGrid() {
    if (!this.container) return;
    this.timeEl = el('span', {}, `Time: ${this.elapsedSec}s`);
    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `Moves (Pair Attempts): ${this.moves}`),
      el('span', {}, `Pairs Found: ${this.matchedIndices.size / 2} / 8`),
      this.timeEl
    );

    const grid = el('div', { className: 'memory-grid' },
      ...this.cards.map((symbol, idx) => {
        const isMatched = this.matchedIndices.has(idx);
        const isFlipped = this.flippedIndices.includes(idx);
        const revealed = isMatched || isFlipped;
        return el('button', {
          type: 'button',
          className: `memory-card ${isMatched ? 'matched' : isFlipped ? 'flipped' : ''}`,
          'aria-label': revealed ? `Card ${idx + 1}: ${symbol}` : `Card ${idx + 1}: hidden`,
          disabled: isMatched,
          onClick: () => this.flipCard(idx)
        }, revealed ? symbol : '?');
      })
    );

    this.container.replaceChildren(hud, grid);
  },

  finish() {
    this.clearTimers();
    this.state = 'finished';
    this.elapsedSec = Math.max(1, Math.round((performance.now() - this.startTime) / 1000));
    this.services.audio.success();

    const rec = this.services.storage.getRecord(this.id);
    const bestMoves = !rec.bestMoves || this.moves < rec.bestMoves ? this.moves : rec.bestMoves;
    const bestSeconds = !rec.bestSeconds || this.elapsedSec < rec.bestSeconds ? this.elapsedSec : rec.bestSeconds;
    this.services.storage.updateRecord(this.id, { bestMoves, bestSeconds });

    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`All 8 pairs matched in ${this.moves} moves and ${this.elapsedSec} seconds!`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🃏✨'),
        el('div', { className: 'result-title' }, 'All 8 Pairs Matched!'),
        el('p', { className: 'mono' }, `Moves: ${this.moves} • Time: ${this.elapsedSec}s`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Play Again')
      )
    );
  },

  clearTimers() {
    clearTimeout(this.lockTimeout);
    clearInterval(this.tickId);
    this.lockTimeout = null;
    this.tickId = null;
  },

  reset() {
    this.clearTimers();
    this.state = 'idle';
    this.cards = [];
    this.flippedIndices = [];
    this.matchedIndices = new Set();
    this.moves = 0;
    this.isLocked = false;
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
      score: this.moves,
      label: `${this.moves} moves (${this.elapsedSec}s)`,
      shareText: `I cleared Memory Match in ${this.moves} pair attempts (${this.elapsedSec}s) on The Useless Website™!`,
      stats: { moves: this.moves, elapsedSec: this.elapsedSec }
    };
  }
};
