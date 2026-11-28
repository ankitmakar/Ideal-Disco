// Game 23: Tiny Maze
import { el } from '../ui-helpers.js';
import { MAZES } from '../data/mazes.js';

export default {
  id: 'tiny-maze',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.mazeKey = 'easy';
    this.player = { r: 1, c: 1 };
    this.moves = 0;
    this.elapsedSec = 0;
    this.startTime = 0;
    this.tickId = null;
    this.keyHandler = null;
    this.statusText = 'Reach the Exit (E)!';
    this.renderIdle();
  },

  findChar(grid, target) {
    for (let r = 0; r < grid.length; r += 1) {
      for (let c = 0; c < grid[r].length; c += 1) {
        if (grid[r][c] === target) return { r, c };
      }
    }
    return { r: 1, c: 1 };
  },

  renderIdle() {
    if (!this.container) return;
    const best = this.services.storage.getRecord(this.id).bestMoves;

    const select = el('select', {
      className: 'select-input',
      'aria-label': 'Select maze difficulty',
      onChange: (e) => {
        this.mazeKey = e.target.value;
      }
    },
      ...Object.entries(MAZES).map(([k, v]) => el('option', { value: k }, v.label))
    );
    select.value = this.mazeKey;

    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🧭'),
        el('h2', {}, 'Tiny Maze'),
        el('p', { className: 'muted' }, 'Navigate from Start (P) to Exit (E) using Arrow keys, WASD, or the on-screen D-pad.'),
        best ? el('p', { className: 'category-pill' }, `Personal Best: ${best} moves`) : null,
        select,
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Enter Maze')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.clearTimers();
    this.state = 'playing';
    const grid = MAZES[this.mazeKey].grid;
    this.player = this.findChar(grid, 'S');
    this.moves = 0;
    this.elapsedSec = 0;
    this.startTime = performance.now();
    this.statusText = 'Navigate to Exit (E).';

    this.services.onStart();
    this.services.audio.click();
    this.renderBoard();

    this.keyHandler = (e) => {
      if (this.state !== 'playing') return;
      const key = e.key.toLowerCase();
      if (e.key === 'ArrowUp' || key === 'w') {
        e.preventDefault();
        this.move(-1, 0);
      } else if (e.key === 'ArrowDown' || key === 's') {
        e.preventDefault();
        this.move(1, 0);
      } else if (e.key === 'ArrowLeft' || key === 'a') {
        e.preventDefault();
        this.move(0, -1);
      } else if (e.key === 'ArrowRight' || key === 'd') {
        e.preventDefault();
        this.move(0, 1);
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    this.tickId = setInterval(() => {
      this.elapsedSec = Math.floor((performance.now() - this.startTime) / 1000);
      if (this.timeEl) this.timeEl.textContent = `Time: ${this.elapsedSec}s`;
    }, 250);
  },

  move(dr, dc) {
    if (this.state !== 'playing') return;
    const grid = MAZES[this.mazeKey].grid;
    const nr = this.player.r + dr;
    const nc = this.player.c + dc;

    if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length || grid[nr][nc] === '#') {
      this.statusText = 'Wall!';
      this.services.audio.boop();
      if (this.statusEl) this.statusEl.textContent = 'Wall!';
      return;
    }

    this.player = { r: nr, c: nc };
    this.moves += 1;
    this.statusText = 'Moving...';
    this.services.audio.click();

    if (grid[nr][nc] === 'E') {
      this.finish();
    } else {
      this.renderBoard();
    }
  },

  renderBoard() {
    if (!this.container) return;
    const grid = MAZES[this.mazeKey].grid;

    this.timeEl = el('span', {}, `Time: ${this.elapsedSec}s`);
    this.statusEl = el('span', { className: 'category-pill' }, this.statusText);
    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `Maze: ${MAZES[this.mazeKey].label}`),
      el('span', {}, `Moves: ${this.moves}`),
      this.timeEl,
      this.statusEl
    );

    const board = el('div', {
      className: 'maze-grid',
      style: { gridTemplateColumns: `repeat(${grid[0].length}, 30px)` },
      role: 'grid',
      'aria-label': 'Tiny Maze Grid'
    });

    for (let r = 0; r < grid.length; r += 1) {
      for (let c = 0; c < grid[r].length; c += 1) {
        const ch = grid[r][c];
        const isPlayer = this.player.r === r && this.player.c === c;
        let cls = 'maze-cell maze-path';
        let label = '';
        if (ch === '#') {
          cls = 'maze-cell maze-wall';
          label = '#';
        } else if (isPlayer) {
          cls = 'maze-cell maze-player';
          label = 'P';
        } else if (ch === 'E') {
          cls = 'maze-cell maze-exit';
          label = 'E';
        }
        board.appendChild(el('div', { className: cls }, label));
      }
    }

    const dpad = el('div', { className: 'dpad-grid', role: 'group', 'aria-label': 'Maze Directional Controls' },
      el('div', {}),
      el('button', { type: 'button', className: 'btn', 'aria-label': 'Move Up', onClick: () => this.move(-1, 0) }, '▲'),
      el('div', {}),
      el('button', { type: 'button', className: 'btn', 'aria-label': 'Move Left', onClick: () => this.move(0, -1) }, '◀'),
      el('button', { type: 'button', className: 'btn', 'aria-label': 'Move Down', onClick: () => this.move(1, 0) }, '▼'),
      el('button', { type: 'button', className: 'btn', 'aria-label': 'Move Right', onClick: () => this.move(0, 1) }, '▶')
    );

    this.container.replaceChildren(
      hud,
      el('div', { className: 'center-stage' }, board, dpad)
    );
  },

  finish() {
    this.clearTimers();
    this.state = 'finished';
    this.elapsedSec = Math.max(1, Math.round((performance.now() - this.startTime) / 1000));
    this.services.audio.success();

    const prevBest = this.services.storage.getRecord(this.id).bestMoves;
    if (!prevBest || this.moves < prevBest) {
      this.services.storage.updateRecord(this.id, { bestMoves: this.moves });
    }

    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Maze escaped in ${this.moves} moves and ${this.elapsedSec} seconds!`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🧭🏁'),
        el('div', { className: 'result-title' }, 'Maze Escaped!'),
        el('p', { className: 'mono' }, `Maze: ${MAZES[this.mazeKey].label} • Moves: ${this.moves} • Time: ${this.elapsedSec}s`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Play Another Maze')
      )
    );
  },

  clearTimers() {
    clearInterval(this.tickId);
    this.tickId = null;
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  },

  reset() {
    this.clearTimers();
    this.state = 'idle';
    this.moves = 0;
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
      label: `${this.moves} moves (${MAZES[this.mazeKey].label})`,
      shareText: `I escaped the ${MAZES[this.mazeKey].label} Tiny Maze in ${this.moves} moves (${this.elapsedSec}s) on The Useless Website™!`,
      stats: { moves: this.moves, elapsedSec: this.elapsedSec, maze: this.mazeKey }
    };
  }
};
