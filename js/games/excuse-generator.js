// Game 08: Excuse Generator
import { el } from '../ui-helpers.js';
import { EXCUSE_CATEGORIES } from '../data/excuses.js';

const CATEGORIES = Object.keys(EXCUSE_CATEGORIES);

export default {
  id: 'excuse-generator',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.selectedCat = CATEGORIES[0];
    this.queues = {};
    this.currentExcuse = '';
    this.startedNotified = false;
    this.render();
  },

  nextFromQueue(cat) {
    if (!this.queues[cat] || this.queues[cat].length === 0) {
      const copy = [...EXCUSE_CATEGORIES[cat]];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      this.queues[cat] = copy;
    }
    return this.queues[cat].pop();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    if (!this.startedNotified) {
      this.startedNotified = true;
      this.services.onStart();
    }
    this.generate();
  },

  generate() {
    this.currentExcuse = this.nextFromQueue(this.selectedCat);
    this.services.onFinish(this.getResult());
    this.render();
    this.services.announce(this.currentExcuse);
  },

  render() {
    if (!this.container) return;

    const pills = el('div', { className: 'filter-chips', style: { justifyContent: 'center' } },
      ...CATEGORIES.map((cat) => el('button', {
        type: 'button',
        className: `chip ${this.selectedCat === cat ? 'active' : ''}`,
        'aria-pressed': String(this.selectedCat === cat),
        onClick: () => {
          this.services.audio.click();
          this.selectedCat = cat;
          this.render();
        }
      }, cat))
    );

    const copyHost = el('div', {});
    const copyStatus = el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, '');

    const card = el('div', { className: 'panel-raised', style: { width: '100%', maxWidth: '580px', textAlign: 'center' } },
      el('span', { className: 'category-pill' }, this.selectedCat),
      el('p', { style: { fontSize: '1.15rem', fontWeight: '700', margin: '12px 0' } },
        this.currentExcuse || 'Select a scenario above and generate a hyper-specific excuse.'
      ),
      copyStatus,
      copyHost
    );

    const actions = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' } },
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        onClick: () => {
          this.services.audio.click();
          if (this.state !== 'playing') {
            this.start();
          } else {
            this.generate();
          }
        }
      }, this.currentExcuse ? 'Reroll Excuse' : 'Generate Excuse'),
      el('button', {
        type: 'button',
        className: 'btn',
        disabled: !this.currentExcuse,
        onClick: () => {
          this.services.audio.click();
          this.services.copyText(this.currentExcuse, copyHost, copyStatus);
        }
      }, 'Copy Excuse')
    );

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, pills, card, actions)
    );
  },

  reset() {
    this.state = 'idle';
    this.currentExcuse = '';
    this.startedNotified = false;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    return {
      gameId: this.id,
      completed: Boolean(this.currentExcuse),
      score: 1,
      label: this.selectedCat,
      shareText: this.currentExcuse ? `Excuse for "${this.selectedCat}": "${this.currentExcuse}" — The Useless Website™` : '',
      stats: { category: this.selectedCat }
    };
  }
};
