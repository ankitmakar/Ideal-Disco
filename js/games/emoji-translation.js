// Game 26: Emoji Translation
import { el } from '../ui-helpers.js';
import { EMOJI_PUZZLES } from '../data/emoji-puzzles.js';

function normalizeAnswer(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

export default {
  id: 'emoji-translation',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.roundPuzzles = [];
    this.index = 0;
    this.score = 0;
    this.solvedCount = 0;
    this.hintShown = false;
    this.feedback = '';
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '😎'),
        el('h2', {}, 'Emoji Translation'),
        el('p', { className: 'muted' }, 'Decode 10 emoji clues per round (100 pts each). Using a hint reduces that clue’s reward by -30 pts.'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start 10-Clue Round')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    const copy = [...EMOJI_PUZZLES];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    this.roundPuzzles = copy.slice(0, 10);
    this.index = 0;
    this.score = 0;
    this.solvedCount = 0;
    this.hintShown = false;
    this.feedback = '';
    this.services.onStart();
    this.services.audio.click();
    this.renderClue();
  },

  checkGuess(raw) {
    const puzzle = this.roundPuzzles[this.index];
    const norm = normalizeAnswer(raw);
    if (!norm) {
      this.feedback = 'Type a phrase first!';
      this.renderClue();
      return;
    }

    const accepted = [puzzle.answer, ...puzzle.synonyms].map(normalizeAnswer);
    if (accepted.includes(norm)) {
      const pts = this.hintShown ? 70 : 100;
      this.score += pts;
      this.solvedCount += 1;
      this.services.audio.success();
      this.services.announce(`Correct! +${pts} points.`);
      this.advance();
    } else {
      this.services.audio.fail();
      this.feedback = 'Not quite! Try another phrasing, use a hint, or skip.';
      this.renderClue();
    }
  },

  advance() {
    this.index += 1;
    this.hintShown = false;
    this.feedback = '';
    if (this.index >= this.roundPuzzles.length) {
      this.finish();
    } else {
      this.renderClue();
    }
  },

  renderClue() {
    if (!this.container) return;
    const puzzle = this.roundPuzzles[this.index];

    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `Clue ${this.index + 1} / 10`),
      el('span', {}, `Score: ${this.score} / 1000`)
    );

    const emojiBox = el('div', { style: { fontSize: '3.4rem', letterSpacing: '8px', textAlign: 'center' } }, puzzle.emojis);

    const input = el('input', {
      type: 'text',
      className: 'text-input',
      style: { flex: '1', minWidth: '210px' },
      placeholder: 'Type the phrase...',
      'aria-label': 'Your emoji translation guess'
    });

    const form = el('form', {
      style: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: '480px' },
      onSubmit: (e) => {
        e.preventDefault();
        this.checkGuess(input.value);
      }
    },
      input,
      el('button', { type: 'submit', className: 'btn btn-primary' }, 'Submit')
    );

    const hintBtn = el('button', {
      type: 'button',
      className: 'btn',
      disabled: this.hintShown,
      onClick: () => {
        this.services.audio.click();
        this.hintShown = true;
        this.renderClue();
      }
    }, this.hintShown ? 'Hint Active (-30 pts)' : 'Use Hint (-30 pts)');

    const skipBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      onClick: () => {
        this.services.audio.boop();
        this.services.announce(`Skipped. Answer was ${puzzle.answer}.`);
        this.advance();
      }
    }, `Skip (Reveal: 0 pts)`);

    const nodes = [
      emojiBox,
      this.hintShown ? el('div', { className: 'speech-bubble' }, `Hint: ${puzzle.hint}`) : null,
      this.feedback ? el('p', { style: { color: 'var(--accent-danger)', margin: 0 } }, this.feedback) : null,
      form,
      el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' } }, hintBtn, skipBtn)
    ].filter(Boolean);

    this.container.replaceChildren(
      hud,
      el('div', { className: 'center-stage' }, ...nodes)
    );
    input.focus();
  },

  finish() {
    this.state = 'finished';
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Emoji Translation complete! Score: ${this.score} points.`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '😎🏆'),
        el('div', { className: 'result-title' }, `${this.score} / 1000 Points`),
        el('p', { className: 'mono' }, `Solved ${this.solvedCount} out of 10 emoji clues`),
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
    this.index = 0;
    this.score = 0;
    this.solvedCount = 0;
    this.hintShown = false;
    this.feedback = '';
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
      score: this.score,
      label: `${this.score} pts (${this.solvedCount}/10 solved)`,
      shareText: `I scored ${this.score}/1000 (${this.solvedCount}/10 solved) in Emoji Translation on The Useless Website™!`,
      stats: { score: this.score, solvedCount: this.solvedCount }
    };
  }
};
