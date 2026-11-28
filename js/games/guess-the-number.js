// Game 24: Guess the Number
import { el } from '../ui-helpers.js';

function getGuessRank(attempts) {
  if (attempts <= 4) return 'Psychic Mind-Reader';
  if (attempts <= 7) return 'Binary Search Pro';
  if (attempts <= 10) return 'Got There Eventually';
  return 'Did you guess every number in order?';
}

export default {
  id: 'guess-the-number',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.secret = 0;
    this.attempts = 0;
    this.history = [];
    this.feedback = 'Pick a whole number between 1 and 100.';
    this.start();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.secret = Math.floor(Math.random() * 100) + 1;
    this.attempts = 0;
    this.history = [];
    this.feedback = 'Pick a whole number between 1 and 100.';
    this.services.onStart();
    this.render();
  },

  submitGuess(rawValue) {
    if (this.state !== 'playing') return;
    const trimmed = String(rawValue).trim();
    if (!trimmed || !/^-?\d+$/.test(trimmed)) {
      this.feedback = 'Enter a whole number between 1 and 100';
      this.services.audio.fail();
      this.render();
      return;
    }

    const guess = Number(trimmed);
    if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
      this.feedback = 'Enter a whole number between 1 and 100';
      this.services.audio.fail();
      this.render();
      return;
    }

    this.attempts += 1;
    const diff = Math.abs(guess - this.secret);

    if (diff === 0) {
      this.history.unshift(`#${this.attempts}: ${guess} — 🎯 BINGO!`);
      this.finish();
      return;
    }

    const dir = guess < this.secret ? 'Too low!' : 'Too high!';
    let temp = 'Freezing cold!';
    if (diff <= 5) temp = 'Scorching hot!';
    else if (diff <= 15) temp = 'Warm!';
    else if (diff <= 30) temp = 'Chilly.';

    this.feedback = `${dir} ${temp}`;
    this.history.unshift(`#${this.attempts}: ${guess} — ${this.feedback}`);
    this.services.audio.boop();
    this.services.announce(this.feedback);
    this.render();
  },

  finish() {
    this.state = 'finished';
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`You guessed ${this.secret} in ${this.attempts} attempts! Rank: ${getGuessRank(this.attempts)}`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🔢🎯'),
        el('div', { className: 'result-title' }, getGuessRank(this.attempts)),
        el('p', { className: 'mono' }, `Secret Number: ${this.secret} • Attempts: ${this.attempts}`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Play Again')
      )
    );
  },

  render() {
    if (!this.container) return;
    const hud = el('div', { className: 'game-hud' },
      el('span', {}, 'Range: 1 – 100'),
      el('span', {}, `Attempts: ${this.attempts}`)
    );

    const input = el('input', {
      type: 'number',
      min: '1',
      max: '100',
      className: 'text-input',
      placeholder: '1–100',
      'aria-label': 'Enter a whole number between 1 and 100'
    });

    const form = el('form', {
      style: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' },
      onSubmit: (e) => {
        e.preventDefault();
        this.submitGuess(input.value);
      }
    },
      input,
      el('button', { type: 'submit', className: 'btn btn-primary' }, 'Guess')
    );

    const historyList = el('ul', {
      style: { listStyle: 'none', padding: 0, margin: 0, width: '100%', maxWidth: '420px', maxHeight: '170px', overflowY: 'auto' }
    }, ...this.history.map((line) => el('li', { className: 'panel-raised', style: { padding: '8px 12px', marginBottom: '6px', fontSize: '0.9rem' } }, line)));

    this.container.replaceChildren(
      hud,
      el('div', { className: 'center-stage' },
        el('div', { className: 'speech-bubble' }, this.feedback),
        form,
        historyList
      )
    );
    input.focus();
  },

  reset() {
    this.state = 'idle';
    this.start();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const rank = getGuessRank(this.attempts);
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.attempts,
      label: `${this.attempts} attempts (${rank})`,
      shareText: `I found the secret number (${this.secret}) in ${this.attempts} attempts ("${rank}") in Guess the Number on The Useless Website™!`,
      stats: { secret: this.secret, attempts: this.attempts }
    };
  }
};
