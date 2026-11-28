// Game 03: Fake Update
import { el } from '../ui-helpers.js';

const STAGES = [
  { maxPct: 15, text: 'Downloading extra confusion (4.2 TB)...' },
  { maxPct: 32, text: 'Deleting your motivation to study...' },
  { maxPct: 50, text: 'Installing 47 toolbars you didn’t ask for...' },
  { maxPct: 68, text: 'Reticulating splines & aligning chakras...' },
  { maxPct: 84, text: 'Convincing the hamsters to run faster...' },
  { maxPct: 98, text: 'Almost done (lying)...' },
  { maxPct: 99, text: 'Finalizing nothing...' }
];

export default {
  id: 'fake-update',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.progress = 0;
    this.skipped = false;
    this.timerId = null;
    this.pauseTimeout = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const frame = el('div', { className: 'game-intro' },
      el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '⏳'),
      el('h2', {}, 'ArcadeOS Update v1.0.0'),
      el('p', { className: 'muted' }, 'A critical, totally fictional cyber-arcade update is ready to install vibes onto nothing.'),
      el('button', {
        type: 'button',
        className: 'btn btn-primary btn-lg',
        onClick: () => this.start()
      }, 'Start Update')
    );
    this.container.replaceChildren(frame);
  },

  start() {
    if (this.state === 'playing') return;
    this.clearTimers();
    this.state = 'playing';
    this.progress = 0;
    this.skipped = false;
    this.services.onStart();
    this.services.audio.click();
    this.renderPlaying();

    const startTime = performance.now();
    const durationMs = 12500; // 0->99% over 12.5s, then 1.5s pause at 99% = 14s total

    this.timerId = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(99, Math.floor((elapsed / durationMs) * 99));
      this.progress = pct;
      this.updateProgressUI(pct);

      if (pct >= 99) {
        clearInterval(this.timerId);
        this.timerId = null;
        this.pauseTimeout = setTimeout(() => {
          this.finish(false);
        }, 1500);
      }
    }, 100);
  },

  getSubtitle(pct) {
    for (const s of STAGES) {
      if (pct <= s.maxPct) return s.text;
    }
    return 'Finalizing nothing...';
  },

  renderPlaying() {
    if (!this.container) return;
    this.pctLabel = el('div', { className: 'stat-value' }, '0%');
    this.subLabel = el('p', { className: 'muted' }, STAGES[0].text);
    this.fillEl = el('div', { className: 'progress-fill', style: { width: '0%' } });
    this.barEl = el('div', {
      className: 'progress-track',
      role: 'progressbar',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '0'
    }, this.fillEl);

    const frame = el('div', { className: 'panel-raised', style: { display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '560px', margin: 'auto', width: '100%' } },
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
        el('strong', {}, '⚡ Retro-Cyber Arcade Updater'),
        el('span', { className: 'category-pill' }, 'Fictional Simulation')
      ),
      this.pctLabel,
      this.barEl,
      this.subLabel,
      el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } },
        el('button', {
          type: 'button',
          className: 'btn',
          onClick: () => {
            this.services.audio.click();
            this.finish(true);
          }
        }, 'Skip to End'),
        el('a', { href: '#/', className: 'btn btn-ghost' }, 'Exit')
      )
    );

    this.container.replaceChildren(frame);
  },

  updateProgressUI(pct) {
    if (!this.pctLabel) return;
    this.pctLabel.textContent = `${pct}%`;
    this.fillEl.style.width = `${pct}%`;
    this.barEl.setAttribute('aria-valuenow', String(pct));
    this.subLabel.textContent = this.getSubtitle(pct);
  },

  finish(wasSkipped) {
    this.clearTimers();
    this.state = 'finished';
    this.skipped = wasSkipped;
    this.progress = 100;
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce('Update Complete! Version 1.0.0 to Version 1.0.0. Absolutely nothing has changed.');

    if (!this.container) return;
    const card = el('div', { className: 'result-card' },
      el('div', { style: { fontSize: '2.5rem' } }, '🎉'),
      el('div', { className: 'result-title' }, 'Update Complete!'),
      el('p', { className: 'mono' }, 'Version 1.0.0 → Version 1.0.0'),
      el('p', {}, 'Absolutely nothing has changed.'),
      wasSkipped ? el('span', { className: 'category-pill' }, 'Skipped straight to disappointment') : null,
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        onClick: () => this.reset()
      }, 'Update Nothing Again')
    );
    this.container.replaceChildren(card);
  },

  clearTimers() {
    clearInterval(this.timerId);
    clearTimeout(this.pauseTimeout);
    this.timerId = null;
    this.pauseTimeout = null;
  },

  reset() {
    this.clearTimers();
    this.state = 'idle';
    this.progress = 0;
    this.skipped = false;
    this.renderIdle();
  },

  destroy() {
    this.clearTimers();
    this.container = null;
    this.services = null;
  },

  getResult() {
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: 100,
      label: this.skipped ? 'Skipped Fake Update' : 'Watched Full Fake Update',
      shareText: 'I just installed Version 1.0.0 → Version 1.0.0 on The Useless Website™. Absolutely nothing changed.',
      stats: { skipped: this.skipped }
    };
  }
};
