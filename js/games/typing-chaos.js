// Game 25: Typing Chaos
import { el } from '../ui-helpers.js';
import { TYPING_PROMPTS } from '../data/typing.js';

export default {
  id: 'typing-chaos',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.targetPrompt = '';
    this.typedText = '';
    this.startTime = 0;
    this.elapsedMs = 0;
    this.tickId = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const bestWpm = this.services.storage.getRecord(this.id).bestWpm || 0;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '⌨️'),
        el('h2', {}, 'Typing Chaos'),
        el('p', { className: 'muted' }, 'Match exact capitalization, spaces, and punctuation before the 25-second timer runs out!'),
        el('p', { className: 'category-pill' }, `Personal Best: ${bestWpm} WPM`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start Typing')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.clearTimers();
    this.state = 'playing';
    this.targetPrompt = TYPING_PROMPTS[Math.floor(Math.random() * TYPING_PROMPTS.length)];
    this.typedText = '';
    this.startTime = performance.now();
    this.elapsedMs = 0;
    this.services.onStart();
    this.services.audio.click();

    this.timeEl = el('span', {}, 'Time Left: 25.0s');
    this.wpmEl = el('span', {}, 'WPM: 0');
    this.accEl = el('span', {}, 'Accuracy: 100%');
    const hud = el('div', { className: 'game-hud' }, this.timeEl, this.wpmEl, this.accEl);

    const ruleBanner = el('div', { className: 'category-pill', style: { alignSelf: 'flex-start' } },
      'Match exact capitalization, spaces, and punctuation.'
    );

    this.diffBox = el('div', { className: 'typing-display' });
    this.updateDiff();

    const input = el('textarea', {
      className: 'text-input',
      rows: '3',
      style: { width: '100%' },
      placeholder: 'Start typing the chaotic sentence above...',
      'aria-label': 'Type the target sentence here',
      onInput: (e) => {
        if (this.state !== 'playing') return;
        this.typedText = e.target.value;
        this.elapsedMs = performance.now() - this.startTime;
        this.updateDiff();
        const stats = this.computeMetrics();
        this.wpmEl.textContent = `WPM: ${stats.wpm}`;
        this.accEl.textContent = `Accuracy: ${stats.accuracy}%`;

        if (this.typedText === this.targetPrompt) {
          this.finish(true);
        }
      }
    });

    this.container.replaceChildren(
      hud,
      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
        ruleBanner,
        this.diffBox,
        input
      )
    );
    input.focus();

    this.tickId = setInterval(() => {
      this.elapsedMs = performance.now() - this.startTime;
      const rem = Math.max(0, 25 - this.elapsedMs / 1000);
      if (this.timeEl) this.timeEl.textContent = `Time Left: ${rem.toFixed(1)}s`;
      if (rem <= 0) {
        this.finish(false);
      }
    }, 100);
  },

  updateDiff() {
    if (!this.diffBox) return;
    this.diffBox.innerHTML = '';
    for (let i = 0; i < this.targetPrompt.length; i += 1) {
      const targetChar = this.targetPrompt[i];
      let cls = 'char-pending';
      if (i < this.typedText.length) {
        cls = this.typedText[i] === targetChar ? 'char-correct' : 'char-wrong';
      }
      this.diffBox.appendChild(el('span', { className: cls }, targetChar));
    }
  },

  computeMetrics() {
    let correctChars = 0;
    const len = Math.min(this.typedText.length, this.targetPrompt.length);
    for (let i = 0; i < len; i += 1) {
      if (this.typedText[i] === this.targetPrompt[i]) {
        correctChars += 1;
      }
    }
    const accuracy = this.typedText.length === 0 ? 0 : Math.round((correctChars / this.typedText.length) * 100);
    const elapsedMinutes = Math.max(0.05, this.elapsedMs / 60000);
    const wpm = Math.round((correctChars / 5) / elapsedMinutes);
    return { correctChars, accuracy, wpm };
  },

  finish(completedPrompt) {
    this.clearTimers();
    this.state = 'finished';
    this.elapsedMs = Math.min(25000, performance.now() - this.startTime);
    const { accuracy, wpm } = this.computeMetrics();

    if (completedPrompt) {
      this.services.audio.success();
    } else {
      this.services.audio.fail();
    }

    const prevBest = this.services.storage.getRecord(this.id).bestWpm || 0;
    if (wpm > prevBest) {
      this.services.storage.updateRecord(this.id, { bestWpm: wpm });
    }

    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Typing Chaos finished! ${wpm} WPM, ${accuracy}% accuracy.`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, completedPrompt ? '⌨️🔥' : '⏰'),
        el('div', { className: 'result-title' }, completedPrompt ? 'Prompt Conquered!' : 'Time’s Up!'),
        el('p', { className: 'mono' }, `Speed: ${wpm} WPM • Accuracy: ${accuracy}%`),
        el('p', { className: 'muted' }, `"${this.targetPrompt}"`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Try Another Sentence')
      )
    );
  },

  clearTimers() {
    clearInterval(this.tickId);
    this.tickId = null;
  },

  reset() {
    this.clearTimers();
    this.state = 'idle';
    this.typedText = '';
    this.renderIdle();
  },

  destroy() {
    this.clearTimers();
    this.container = null;
    this.services = null;
  },

  getResult() {
    const { accuracy, wpm } = this.computeMetrics();
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: wpm,
      label: `${wpm} WPM (${accuracy}%)`,
      shareText: `I typed at ${wpm} WPM with ${accuracy}% accuracy in Typing Chaos on The Useless Website™!`,
      stats: { wpm, accuracy }
    };
  }
};
