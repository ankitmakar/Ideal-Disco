// Game 09: Compliment Machine
import { el } from '../ui-helpers.js';
import { COMPLIMENT_CATEGORIES } from '../data/compliments.js';

const CATEGORIES = ['Random', 'Brainpower', 'Vibes & Aura', 'Main Character Energy'];

export default {
  id: 'compliment-machine',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.selectedCat = 'Random';
    this.currentCompliment = '';
    this.dispensedCount = 0;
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
    this.dispense();
  },

  dispense() {
    const pool = COMPLIMENT_CATEGORIES[this.selectedCat] || COMPLIMENT_CATEGORIES.Random;
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === this.currentCompliment && pool.length > 1) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    this.currentCompliment = pick;
    this.dispensedCount += 1;
    this.services.audio.success();
    this.services.onFinish(this.getResult());
    this.render();
    this.services.announce(pick);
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

    const machine = el('div', { className: 'panel-raised', style: { width: '100%', maxWidth: '540px', textAlign: 'center', borderColor: 'var(--accent-success)' } },
      el('div', { style: { fontSize: '2.4rem' }, 'aria-hidden': 'true' }, '🎰✨'),
      el('span', { className: 'category-pill' }, `Vibe Vending • ${this.selectedCat}`),
      el('p', { style: { fontSize: '1.15rem', fontWeight: '700', margin: '12px 0' } },
        this.currentCompliment || 'Press "Dispense Compliment" for an immediate ego boost.'
      ),
      copyStatus,
      copyHost
    );

    const actions = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' } },
      el('button', {
        type: 'button',
        className: 'btn btn-success',
        onClick: () => {
          if (this.state !== 'playing') {
            this.start();
          } else {
            this.dispense();
          }
        }
      }, 'Dispense Compliment'),
      el('button', {
        type: 'button',
        className: 'btn',
        disabled: !this.currentCompliment,
        onClick: () => {
          this.services.audio.click();
          this.services.copyText(this.currentCompliment, copyHost, copyStatus);
        }
      }, 'Copy')
    );

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, pills, machine, actions)
    );
  },

  reset() {
    this.state = 'idle';
    this.currentCompliment = '';
    this.dispensedCount = 0;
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
      completed: Boolean(this.currentCompliment),
      score: this.dispensedCount,
      label: this.selectedCat,
      shareText: this.currentCompliment ? `Compliment Machine (${this.selectedCat}): "${this.currentCompliment}"` : '',
      stats: { dispensedCount: this.dispensedCount }
    };
  }
};
