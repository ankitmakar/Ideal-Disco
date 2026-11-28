// Game 13: NPC Detector
import { el } from '../ui-helpers.js';
import { NPC_PERSONAS, NPC_PRIORITY, NPC_QUESTIONS } from '../data/quizzes.js';

export default {
  id: 'npc-detector',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.qIndex = 0;
    this.scores = { glitch: 0, shop: 0, quest: 0, bard: 0 };
    this.winner = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🧙'),
        el('h2', {}, 'NPC Detector'),
        el('p', { className: 'muted' }, 'Answer 6 quick questions to discover your deterministic RPG background NPC persona.'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start Quiz')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.qIndex = 0;
    this.scores = { glitch: 0, shop: 0, quest: 0, bard: 0 };
    this.winner = null;
    this.services.onStart();
    this.services.audio.click();
    this.renderQuestion();
  },

  renderQuestion() {
    if (!this.container) return;
    const q = NPC_QUESTIONS[this.qIndex];
    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `Question ${this.qIndex + 1} / ${NPC_QUESTIONS.length}`),
      el('span', { className: 'muted' }, 'RPG Behavior Scan')
    );

    const choicesWrap = el('div', { className: 'choice-grid' },
      ...q.choices.map((c, idx) =>
        el('button', {
          type: 'button',
          className: 'btn choice-btn',
          onClick: () => {
            this.services.audio.click();
            this.scores[c.trait] += c.pts;
            this.qIndex += 1;
            if (this.qIndex >= NPC_QUESTIONS.length) {
              this.finish();
            } else {
              this.renderQuestion();
            }
          }
        }, `${String.fromCharCode(65 + idx)}) ${c.label}`)
      )
    );

    this.container.replaceChildren(
      hud,
      el('div', { className: 'panel-raised', style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
        el('h3', { style: { margin: 0 } }, q.prompt),
        choicesWrap
      )
    );
  },

  finish() {
    this.state = 'finished';
    let bestId = NPC_PRIORITY[0];
    let bestScore = -1;
    for (const trait of NPC_PRIORITY) {
      if (this.scores[trait] > bestScore) {
        bestScore = this.scores[trait];
        bestId = trait;
      }
    }
    this.winner = NPC_PERSONAS[bestId];
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`NPC Persona assigned: ${this.winner.name}`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🧙'),
        el('div', { className: 'result-title' }, this.winner.name),
        el('p', { className: 'speech-bubble' }, this.winner.catchphrase),
        el('p', { className: 'muted' }, this.winner.desc),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Retake Quiz')
      )
    );
  },

  reset() {
    this.state = 'idle';
    this.qIndex = 0;
    this.scores = { glitch: 0, shop: 0, quest: 0, bard: 0 };
    this.winner = null;
    this.renderIdle();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.winner ? this.scores[this.winner.id] : 0,
      label: this.winner ? this.winner.name : 'Pending',
      shareText: this.winner ? `I got "${this.winner.name}" in NPC Detector on The Useless Website™! Catchphrase: ${this.winner.catchphrase}` : '',
      stats: { scores: { ...this.scores }, winnerId: this.winner?.id || null }
    };
  }
};
