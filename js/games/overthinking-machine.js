// Game 07: Overthinking Machine
import { el } from '../ui-helpers.js';
import { OVERTHINKING_CHAINS } from '../data/overthinking.js';

const LEVEL_LABELS = [
  'Level 1: Mild Concern',
  'Level 2: 3 AM Spiral',
  'Level 3: Full Cinematic Catastrophe'
];

export default {
  id: 'overthinking-machine',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.recentIds = [];
    this.currentChain = null;
    this.tierIndex = 0;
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
    this.pickNewThought();
  },

  pickNewThought() {
    const available = OVERTHINKING_CHAINS.filter((c) => !this.recentIds.includes(c.id));
    const pool = available.length > 0 ? available : OVERTHINKING_CHAINS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    this.recentIds.push(chosen.id);
    if (this.recentIds.length > 5) this.recentIds.shift();
    this.currentChain = chosen;
    this.tierIndex = 0;
    this.services.onFinish(this.getResult());
    this.render();
  },

  render() {
    if (!this.container) return;

    const badge = el('span', { className: 'category-pill' },
      this.currentChain ? LEVEL_LABELS[this.tierIndex] : 'Ready to Overthink'
    );

    const thoughtText = el('p', {
      style: { fontSize: '1.15rem', fontWeight: '700', margin: '12px 0' }
    }, this.currentChain
      ? this.currentChain.tiers[this.tierIndex]
      : 'Click "Generate New Thought" to start a 3 AM spiral.');

    const copyAreaHost = el('div', {});
    const copyStatus = el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, '');

    const card = el('div', { className: 'panel-raised', style: { width: '100%', maxWidth: '580px', textAlign: 'center' } },
      badge,
      thoughtText,
      copyStatus,
      copyAreaHost
    );

    const generateBtn = el('button', {
      type: 'button',
      className: 'btn btn-primary',
      onClick: () => {
        this.services.audio.click();
        if (this.state !== 'playing') {
          this.start();
        } else {
          this.pickNewThought();
        }
        this.services.announce(this.currentChain.tiers[0]);
      }
    }, 'Generate New Thought');

    const worseBtn = el('button', {
      type: 'button',
      className: 'btn btn-romance',
      disabled: !this.currentChain || this.tierIndex >= 2,
      onClick: () => {
        if (!this.currentChain || this.tierIndex >= 2) return;
        this.tierIndex += 1;
        this.services.audio.boop();
        this.services.onFinish(this.getResult());
        this.render();
        this.services.announce(`${LEVEL_LABELS[this.tierIndex]}: ${this.currentChain.tiers[this.tierIndex]}`);
      }
    }, 'Make It Worse 🔥');

    const copyBtn = el('button', {
      type: 'button',
      className: 'btn',
      disabled: !this.currentChain,
      onClick: () => {
        if (!this.currentChain) return;
        this.services.audio.click();
        const full = `${LEVEL_LABELS[this.tierIndex]}: ${this.currentChain.tiers[this.tierIndex]}`;
        this.services.copyText(full, copyAreaHost, copyStatus);
      }
    }, 'Copy Thought');

    const controls = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' } },
      generateBtn,
      worseBtn,
      copyBtn
    );

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, card, controls)
    );
  },

  reset() {
    this.state = 'idle';
    this.currentChain = null;
    this.tierIndex = 0;
    this.startedNotified = false;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const text = this.currentChain ? this.currentChain.tiers[this.tierIndex] : '';
    return {
      gameId: this.id,
      completed: Boolean(this.currentChain),
      score: this.tierIndex + 1,
      label: LEVEL_LABELS[this.tierIndex],
      shareText: text ? `3 AM Overthinking Machine (${LEVEL_LABELS[this.tierIndex]}): "${text}"` : '',
      stats: { tier: this.tierIndex + 1 }
    };
  }
};
