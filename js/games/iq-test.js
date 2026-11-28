// Game 17: IQ Test (No Correct Answers)
import { el } from '../ui-helpers.js';
import { IQ_QUESTIONS, resolveIqTitle } from '../data/quizzes.js';

export default {
  id: 'iq-test',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.qIndex = 0;
    this.totalScore = 0;
    this.title = '';
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🥔'),
        el('h2', {}, 'IQ Test (No Correct Answers)'),
        el('p', { className: 'muted' }, '5 deeply nonsensical questions. Satirical comedy only — definitely NOT a real intelligence test.'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Begin Nonsense Exam')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.qIndex = 0;
    this.totalScore = 0;
    this.title = '';
    this.services.onStart();
    this.services.audio.click();
    this.renderQuestion();
  },

  renderQuestion() {
    if (!this.container) return;
    const q = IQ_QUESTIONS[this.qIndex];
    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `Question ${this.qIndex + 1} / ${IQ_QUESTIONS.length}`),
      el('span', { className: 'muted' }, 'No Wrong Answers')
    );

    const choices = el('div', { className: 'choice-grid' },
      ...q.choices.map((c, idx) =>
        el('button', {
          type: 'button',
          className: 'btn choice-btn',
          onClick: () => {
            this.services.audio.click();
            this.totalScore += c.pts;
            this.qIndex += 1;
            if (this.qIndex >= IQ_QUESTIONS.length) {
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
        choices
      )
    );
  },

  finish() {
    this.state = 'finished';
    this.title = resolveIqTitle(this.totalScore);
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Fake IQ Test complete! Score: ${this.totalScore}. Title: ${this.title}`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🎓🍞'),
        el('div', { className: 'result-title' }, this.title),
        el('p', { className: 'mono' }, `Certified Nonsense Score: ${this.totalScore} pts`),
        el('p', { className: 'muted', style: { fontSize: '0.85rem' } }, 'Disclaimer: 100% satirical comedy, zero scientific validity.'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Retake Exam')
      )
    );
  },

  reset() {
    this.state = 'idle';
    this.qIndex = 0;
    this.totalScore = 0;
    this.title = '';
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
      score: this.totalScore,
      label: this.title || 'Pending',
      shareText: this.title ? `I scored ${this.totalScore} pts and earned "${this.title}" on the Fake IQ Test at The Useless Website™!` : '',
      stats: { totalScore: this.totalScore, title: this.title }
    };
  }
};
