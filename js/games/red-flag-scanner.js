// Game 12: Red Flag Scanner
import { el } from '../ui-helpers.js';
import { RED_FLAG_HABITS, resolveRedFlagVerdict } from '../data/quizzes.js';

export default {
  id: 'red-flag-scanner',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.selectedIds = new Set();
    this.scanResult = null;
    this.render();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.services.onStart();
  },

  scan() {
    this.start();
    const rawSum = RED_FLAG_HABITS
      .filter((h) => this.selectedIds.has(h.id))
      .reduce((sum, h) => sum + h.pts, 0);
    const score = Math.min(100, rawSum);
    const verdict = resolveRedFlagVerdict(score);

    this.scanResult = { score, ...verdict };
    this.state = 'finished';
    this.services.audio.success();
    this.services.onFinish(this.getResult());
    this.services.announce(`Red Flag Scan: ${score}%. ${verdict.title}`);
    this.render();
  },

  render() {
    if (!this.container) return;

    const list = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px', width: '100%' } },
      ...RED_FLAG_HABITS.map((h) => {
        const checked = this.selectedIds.has(h.id);
        const checkbox = el('input', {
          type: 'checkbox',
          checked,
          onChange: (e) => {
            this.services.audio.click();
            if (e.target.checked) {
              this.selectedIds.add(h.id);
            } else {
              this.selectedIds.delete(h.id);
            }
          }
        });
        return el('label', {
          className: 'panel-raised',
          style: { display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', minHeight: '44px' }
        }, checkbox, el('span', {}, h.text));
      })
    );

    const actions = el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' } },
      el('button', {
        type: 'button',
        className: 'btn btn-romance',
        onClick: () => {
          this.state = 'idle';
          this.scan();
        }
      }, '🚩 Scan Habits'),
      el('button', {
        type: 'button',
        className: 'btn',
        onClick: () => {
          this.services.audio.click();
          this.reset();
        }
      }, 'Clear All')
    );

    const nodes = [list, actions];

    if (this.scanResult) {
      const card = el('div', { className: 'result-card', style: { width: '100%' } },
        el('div', { className: 'stat-value', style: { color: 'var(--accent-romance)' } }, `${this.scanResult.score}%`),
        el('div', { className: 'progress-track', style: { maxWidth: '380px' } },
          el('div', { className: 'progress-fill', style: { width: `${this.scanResult.score}%`, background: 'var(--accent-romance)' } })
        ),
        el('div', { className: 'result-title' }, this.scanResult.title),
        el('p', {}, `Prescribed Remedy: ${this.scanResult.remedy}`)
      );
      nodes.push(card);
    }

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, ...nodes)
    );
  },

  reset() {
    this.state = 'idle';
    this.selectedIds.clear();
    this.scanResult = null;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    if (!this.scanResult) {
      return { gameId: this.id, completed: false, score: 0, label: 'Not Scanned', shareText: '', stats: {} };
    }
    return {
      gameId: this.id,
      completed: true,
      score: this.scanResult.score,
      label: this.scanResult.title,
      shareText: `My Red Flag Scanner result: ${this.scanResult.score}% — "${this.scanResult.title}" on The Useless Website™!`,
      stats: { ...this.scanResult, checkedCount: this.selectedIds.size }
    };
  }
};
