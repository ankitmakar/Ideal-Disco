// Game 15: Ghosted Simulator
import { el } from '../ui-helpers.js';
import { GHOSTED_STAGES } from '../data/quizzes.js';

function resolveGhostedTitle(drama) {
  if (drama <= 30) return 'Zen Legend';
  if (drama <= 65) return 'Mildly Spiraled';
  return 'Certified Soap Opera Star';
}

export default {
  id: 'ghosted-simulator',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.stageIdx = 0;
    this.drama = 0;
    this.history = [];
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '👻'),
        el('h2', {}, 'Ghosted Simulator'),
        el('p', { className: 'muted' }, 'Survive 5 escalating stages of "Delivered" with Calm, Dramatic, Meme, or Overthinking responses.'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Open Chat Thread')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.stageIdx = 0;
    this.drama = 0;
    this.history = [];
    this.services.onStart();
    this.services.audio.click();
    this.renderStage();
  },

  choose(choice) {
    if (this.state !== 'playing') return;
    this.drama = Math.min(100, this.drama + choice.drama);
    this.history.push(choice);
    this.services.audio.boop();
    this.services.announce(`${choice.outcome} Drama Meter: ${this.drama}%`);

    this.stageIdx += 1;
    if (this.stageIdx >= GHOSTED_STAGES.length) {
      this.finish();
    } else {
      this.renderStage();
    }
  },

  renderStage() {
    if (!this.container) return;
    const stage = GHOSTED_STAGES[this.stageIdx];

    const header = el('div', { className: 'chat-header-bar' },
      el('div', {},
        el('strong', {}, 'Alex (Online 2m ago)'),
        el('div', { className: 'muted', style: { fontSize: '0.82rem' } }, stage.timestamp)
      ),
      el('div', { style: { minWidth: '140px', textAlign: 'right' } },
        el('div', { className: 'mono', style: { fontWeight: '800', color: 'var(--accent-romance)' } }, `Drama Meter: ${this.drama}%`),
        el('div', { className: 'progress-track', style: { height: '8px', marginTop: '4px' } },
          el('div', { className: 'progress-fill', style: { width: `${this.drama}%`, background: 'var(--accent-romance)' } })
        )
      )
    );

    const logNodes = [];
    if (this.history.length > 0) {
      const last = this.history[this.history.length - 1];
      logNodes.push(el('div', { className: 'msg-bubble msg-outgoing' }, `[${last.style}] ${last.text}`));
      logNodes.push(el('div', { className: 'msg-bubble msg-system' }, last.outcome));
    }
    logNodes.push(el('div', { className: 'msg-bubble msg-incoming' }, stage.context));

    const log = el('div', { className: 'chat-log' }, ...logNodes);
    const choices = el('div', { className: 'choice-grid' },
      ...stage.choices.map((c) =>
        el('button', {
          type: 'button',
          className: 'btn choice-btn',
          onClick: () => this.choose(c)
        }, `[${c.style}] ${c.text}`)
      )
    );

    this.container.replaceChildren(
      el('div', { className: 'chat-shell' }, header, log, choices)
    );
  },

  finish() {
    this.state = 'finished';
    const title = resolveGhostedTitle(this.drama);
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Alex replied! You finished as ${title} with ${this.drama}% drama.`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '📱✨'),
        el('div', { className: 'msg-bubble msg-incoming', style: { alignSelf: 'center' } },
          'Alex: "OMG SO SORRY MY PHONE FELL BEHIND MY BED AND DIED! Yes Friday works!!"'
        ),
        el('div', { className: 'result-title' }, title),
        el('p', { className: 'mono' }, `Final Drama Meter: ${this.drama}%`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Play Again')
      )
    );
  },

  reset() {
    this.state = 'idle';
    this.stageIdx = 0;
    this.drama = 0;
    this.history = [];
    this.renderIdle();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const title = resolveGhostedTitle(this.drama);
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.drama,
      label: title,
      shareText: `I survived Ghosted Simulator as a "${title}" with ${this.drama}% Drama on The Useless Website™!`,
      stats: { drama: this.drama, title }
    };
  }
};
