// Game 04: Infinite Loading
import { el, isReducedMotionActive } from '../ui-helpers.js';

const CAPTIONS = [
  { at: 0, text: 'Loading the loading screen...' },
  { at: 2.5, text: 'Waiting for Wi-Fi to stop overthinking...' },
  { at: 5.0, text: '98%... okay 99%... okay 99.4%...' },
  { at: 7.5, text: 'Bribing the server with virtual cookies...' },
  { at: 10.0, text: 'Checking if you are still staring at this...' },
  { at: 12.5, text: '99.99% (the last 0.01% takes 400 years)...' }
];

export default {
  id: 'infinite-loading',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.timerId = null;
    this.wastedSec = 0;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🌀'),
        el('h2', {}, 'Infinite Loading Screen'),
        el('p', { className: 'muted' }, 'Stare into the abyss of 99.9% until it times out at 15.0 seconds (or Skip anytime).'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start Loading')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    clearInterval(this.timerId);
    this.state = 'playing';
    this.wastedSec = 0;
    this.services.onStart();
    this.services.audio.click();

    const reduced = isReducedMotionActive(this.services.storage);
    const visual = reduced
      ? el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '⌛')
      : el('div', { className: 'arcade-spinner', 'aria-hidden': 'true' });

    const timerText = el('div', { className: 'mono' }, 'Time Wasted: 0.0s');
    const caption = el('p', { className: 'speech-bubble' }, CAPTIONS[0].text);
    const fill = el('div', { className: 'progress-fill', style: { width: '0%' } });
    const bar = el('div', {
      className: 'progress-track',
      role: 'progressbar',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '0'
    }, fill);

    const actions = el('div', { style: { display: 'flex', gap: '10px' } },
      el('button', {
        type: 'button',
        className: 'btn',
        onClick: () => {
          this.services.audio.click();
          this.finish(true);
        }
      }, 'Skip'),
      el('a', { href: '#/', className: 'btn btn-ghost' }, 'Exit')
    );

    const stage = el('div', { className: 'center-stage' },
      visual,
      timerText,
      bar,
      caption,
      actions
    );
    this.container.replaceChildren(stage);

    const startMs = performance.now();
    this.timerId = setInterval(() => {
      const t = (performance.now() - startMs) / 1000;
      this.wastedSec = Number(Math.min(15.0, t).toFixed(1));
      const pct = Math.min(99.9, 100 * (1 - Math.exp(-0.35 * t)));
      fill.style.width = `${pct.toFixed(1)}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
      timerText.textContent = `Time Wasted: ${this.wastedSec.toFixed(1)}s`;

      let activeCaption = CAPTIONS[0].text;
      for (const c of CAPTIONS) {
        if (t >= c.at) activeCaption = c.text;
      }
      caption.textContent = activeCaption;

      if (t >= 15.0) {
        this.finish(false);
      }
    }, 100);
  },

  finish(skipped) {
    clearInterval(this.timerId);
    this.timerId = null;
    this.state = 'finished';
    this.services.audio.fail();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Loading timed out after ${this.wastedSec} seconds.`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, '🎭'),
        el('div', { className: 'result-title' }, skipped ? 'Escaped the Spinner!' : 'Loading timed out!'),
        el('p', {}, 'Turns out there was nothing behind the curtain.'),
        el('p', { className: 'mono' }, `Exact Seconds Wasted: ${this.wastedSec.toFixed(1)}s`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Load Nothing Again')
      )
    );
  },

  reset() {
    clearInterval(this.timerId);
    this.timerId = null;
    this.state = 'idle';
    this.wastedSec = 0;
    this.renderIdle();
  },

  destroy() {
    clearInterval(this.timerId);
    this.timerId = null;
    this.container = null;
    this.services = null;
  },

  getResult() {
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.wastedSec,
      label: `${this.wastedSec.toFixed(1)}s Wasted`,
      shareText: `I stared at Infinite Loading for ${this.wastedSec.toFixed(1)}s before discovering there was nothing behind the curtain on The Useless Website™.`,
      stats: { wastedSec: this.wastedSec }
    };
  }
};
