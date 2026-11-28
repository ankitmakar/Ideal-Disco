// Game 19: Rock Paper Scissors vs. Dumb AI
import { el } from '../ui-helpers.js';

const MOVES = [
  { id: 'rock', label: '🪨 Rock' },
  { id: 'paper', label: '📄 Paper' },
  { id: 'scissors', label: '✂️ Scissors' }
];

const WIN_MAP = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper'
};

const LINES = {
  aiLose: [
    'I misclicked!',
    'My random number generator had a cramp.',
    'I was letting you win for morale.'
  ],
  aiWin: [
    'Calculated 14 million futures and won all of them.',
    'Outplayed by a toaster.',
    'Bow before your silicon overlord.'
  ],
  draw: [
    'Great minds think... identically.',
    'Stop copying me!'
  ]
};

export default {
  id: 'rps-dumb-ai',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.playerWins = 0;
    this.aiWins = 0;
    this.lastSummary = 'First to 3 wins takes the trophy. Choose your weapon!';
    this.aiComment = 'AI is warming up its single brain cell...';
    this.render();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.services.onStart();
  },

  playRound(playerMove) {
    if (this.state === 'finished') return;
    if (this.state !== 'playing') this.start();

    const aiMove = MOVES[Math.floor(Math.random() * 3)].id;

    if (playerMove === aiMove) {
      this.services.audio.boop();
      this.lastSummary = `You chose ${playerMove} • AI chose ${aiMove} → Draw!`;
      this.aiComment = LINES.draw[Math.floor(Math.random() * LINES.draw.length)];
    } else if (WIN_MAP[playerMove] === aiMove) {
      this.playerWins += 1;
      this.services.audio.success();
      this.lastSummary = `You chose ${playerMove} • AI chose ${aiMove} → You win the round!`;
      this.aiComment = LINES.aiLose[Math.floor(Math.random() * LINES.aiLose.length)];
    } else {
      this.aiWins += 1;
      this.services.audio.fail();
      this.lastSummary = `You chose ${playerMove} • AI chose ${aiMove} → AI wins the round!`;
      this.aiComment = LINES.aiWin[Math.floor(Math.random() * LINES.aiWin.length)];
    }

    this.services.announce(`${this.lastSummary} ${this.aiComment}`);

    if (this.playerWins >= 3 || this.aiWins >= 3) {
      this.finish();
    } else {
      this.render();
    }
  },

  finish() {
    this.state = 'finished';
    const playerWon = this.playerWins >= 3;
    const res = this.getResult();
    this.services.onFinish(res);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.6rem' } }, playerWon ? '🏆' : '🤖'),
        el('div', { className: 'result-title' }, playerWon ? 'You Beat the Dumb AI!' : 'Outsmarted by Randomness!'),
        el('p', { className: 'mono' }, `Final Score: You ${this.playerWins} — ${this.aiWins} Dumb AI`),
        el('p', { className: 'speech-bubble' }, this.aiComment),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Rematch')
      )
    );
  },

  render() {
    if (!this.container) return;

    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `You: ${this.playerWins} / 3`),
      el('span', {}, 'Best of 5 (First to 3)'),
      el('span', {}, `Dumb AI: ${this.aiWins} / 3`)
    );

    const btns = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' } },
      ...MOVES.map((m) =>
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.playRound(m.id)
        }, m.label)
      )
    );

    const stage = el('div', { className: 'center-stage' },
      el('p', { className: 'mono', style: { textAlign: 'center' } }, this.lastSummary),
      el('div', { className: 'speech-bubble' }, `🤖 "${this.aiComment}"`),
      btns
    );

    this.container.replaceChildren(hud, stage);
  },

  reset() {
    this.state = 'idle';
    this.playerWins = 0;
    this.aiWins = 0;
    this.lastSummary = 'First to 3 wins takes the trophy. Choose your weapon!';
    this.aiComment = 'AI is warming up its single brain cell...';
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const won = this.playerWins >= 3;
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.playerWins,
      label: won ? `Won ${this.playerWins}-${this.aiWins}` : `Lost ${this.playerWins}-${this.aiWins}`,
      shareText: `Rock Paper Scissors vs. Dumb AI: I ${won ? 'beat' : 'lost to'} pure Math.random() ${this.playerWins}-${this.aiWins} on The Useless Website™!`,
      stats: { playerWins: this.playerWins, aiWins: this.aiWins }
    };
  }
};
