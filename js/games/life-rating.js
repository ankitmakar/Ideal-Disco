// Game 11: Life Rating
import { el } from '../ui-helpers.js';

function getVerdict(overall) {
  if (overall >= 85) return 'Suspiciously Functional Human (Are you an AI?)';
  if (overall >= 65) return 'Main Character on a Side Quest';
  if (overall >= 45) return 'Running on Caffeine & Vibes';
  if (overall >= 25) return 'Professional Procrastinator';
  return 'Certified Background NPC';
}

export default {
  id: 'life-rating',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.nickname = '';
    this.sheet = null;
    this.render();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.services.onStart();
  },

  analyze(nicknameInput) {
    this.start();
    this.nickname = nicknameInput.trim().slice(0, 24);
    const rand = () => Math.floor(Math.random() * 101);
    const sleep = rand();
    const prod = rand();
    const snacks = rand();
    const npc = rand();
    const overall = Math.round((sleep + prod + (100 - snacks) + (100 - npc)) / 4);
    const verdict = getVerdict(overall);

    this.sheet = { sleep, prod, snacks, npc, overall, verdict };
    this.state = 'finished';
    this.services.audio.success();
    this.services.onFinish(this.getResult());
    this.services.announce(`Life Rating: ${overall}%. Verdict: ${verdict}`);
    this.render();
  },

  render() {
    if (!this.container) return;

    const nameInput = el('input', {
      type: 'text',
      className: 'text-input',
      maxLength: '24',
      placeholder: 'Optional nickname (never saved)',
      'aria-label': 'Optional nickname',
      value: this.nickname
    });

    const analyzeBtn = el('button', {
      type: 'button',
      className: 'btn btn-primary',
      onClick: () => {
        this.state = 'idle';
        this.analyze(nameInput.value);
      }
    }, 'Analyze My Existence');

    const formRow = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' } },
      nameInput,
      analyzeBtn
    );

    const nodes = [formRow];

    if (this.sheet) {
      const displayWho = this.nickname ? `${this.nickname}'s RPG Stat Sheet` : 'Your RPG Stat Sheet';
      const bars = [
        ['Sleep Quality', this.sheet.sleep],
        ['Actual Productivity', this.sheet.prod],
        ['Snack Dependency', this.sheet.snacks],
        ['NPC Energy', this.sheet.npc]
      ].map(([label, val]) =>
        el('div', { style: { width: '100%' } },
          el('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.9rem' } },
            el('span', {}, label),
            el('span', { className: 'mono' }, `${val}%`)
          ),
          el('div', { className: 'progress-track', style: { height: '12px' } },
            el('div', { className: 'progress-fill', style: { width: `${val}%` } })
          )
        )
      );

      const card = el('div', { className: 'result-card', style: { width: '100%', maxWidth: '520px' } },
        el('h3', { style: { margin: 0 } }, displayWho),
        el('div', { className: 'result-title' }, `${this.sheet.overall}% — ${this.sheet.verdict}`),
        ...bars
      );
      nodes.push(card);
    }

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, ...nodes)
    );
  },

  reset() {
    this.state = 'idle';
    this.nickname = '';
    this.sheet = null;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    if (!this.sheet) {
      return { gameId: this.id, completed: false, score: 0, label: 'Not Analyzed', shareText: '', stats: {} };
    }
    const prefix = this.nickname ? `${this.nickname} scored` : 'I scored';
    return {
      gameId: this.id,
      completed: true,
      score: this.sheet.overall,
      label: this.sheet.verdict,
      shareText: `${prefix} ${this.sheet.overall}% ("${this.sheet.verdict}") in Life Rating on The Useless Website™!`,
      stats: { ...this.sheet }
    };
  }
};
