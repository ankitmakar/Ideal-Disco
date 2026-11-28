// Game 01: Brain Cell Destroyer
import { el, isReducedMotionActive } from '../ui-helpers.js';

export default {
  id: 'brain-cell-destroyer',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.brainCells = 100;
    this.clicks = 0;
    this.clickTimestamps = [];
    this.startTime = 0;
    this.elapsedSec = 0;
    this.lastMilestone = 100;
    this.wobbleTimeout = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const best = this.services.storage.getRecord(this.id).fewestClicks;
    const intro = el('div', { className: 'game-intro' },
      el('div', { style: { fontSize: '3.2rem' }, 'aria-hidden': 'true' }, '🧠'),
      el('h2', {}, 'Brain Cell Destroyer'),
      el('p', { className: 'muted' }, 'Satirical comedy only! Click to drain your fictional Brain Cell Meter from 100% to 0%. Click faster than 5 CPS to trigger Overthinking Combo (-2 per click)!'),
      best ? el('p', { className: 'category-pill' }, `Personal Best: ${best} clicks`) : null,
      el('button', {
        type: 'button',
        className: 'btn btn-primary btn-lg',
        onClick: () => this.start()
      }, 'Start Draining')
    );
    this.container.replaceChildren(intro);
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.brainCells = 100;
    this.clicks = 0;
    this.clickTimestamps = [];
    this.lastMilestone = 100;
    this.startTime = performance.now();
    this.services.onStart();
    this.services.audio.click();
    this.renderPlay();
  },

  getMilestoneText(cells) {
    if (cells === 0) return '0% left. Congratulations, you have achieved pure smooth-brain enlightenment.';
    if (cells <= 10) return '10% left. Only one cell remains and it is fighting for custody.';
    if (cells <= 25) return '25% left. Elevator music is now playing on loop.';
    if (cells <= 50) return '50% left. You tried to zoom in on a printed book.';
    if (cells <= 75) return '75% left. You just forgot why you walked into a room.';
    return 'Fully functional. Let’s fix that.';
  },

  renderPlay() {
    if (!this.container) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('class', 'brain-svg');
    svg.setAttribute('aria-hidden', 'true');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '60');
    circle.setAttribute('cy', '60');
    circle.setAttribute('r', '48');
    circle.setAttribute('fill', '#FF6FAE');
    circle.setAttribute('stroke', '#8B5CF6');
    circle.setAttribute('stroke-width', '5');
    const textSvg = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    textSvg.setAttribute('x', '60');
    textSvg.setAttribute('y', '68');
    textSvg.setAttribute('text-anchor', 'middle');
    textSvg.setAttribute('font-size', '34');
    textSvg.textContent = '🧠';
    svg.append(circle, textSvg);

    const hudCells = el('span', {}, 'Brain Cells Remaining: 100%');
    const hudClicks = el('span', {}, 'Clicks Used: 0');
    const hudCps = el('span', { className: 'category-pill' }, '0 CPS');

    const progressFill = el('div', { className: 'progress-fill', style: { width: '100%' } });
    const progressBar = el('div', {
      className: 'progress-track',
      role: 'progressbar',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '100'
    }, progressFill);

    const roastBanner = el('div', { className: 'speech-bubble' }, 'Fully functional. Let’s fix that.');

    const handleClick = (e) => {
      if (this.state !== 'playing') return;
      if (e && e.repeat) return;

      const now = performance.now();
      this.clickTimestamps = this.clickTimestamps.filter((t) => now - t <= 1000);
      this.clickTimestamps.push(now);
      const cps = this.clickTimestamps.length;
      const isCombo = cps > 5;
      const delta = isCombo ? 2 : 1;

      this.clicks += 1;
      this.brainCells = Math.max(0, this.brainCells - delta);

      hudCells.textContent = `Brain Cells Remaining: ${this.brainCells}%`;
      hudClicks.textContent = `Clicks Used: ${this.clicks}`;
      hudCps.textContent = isCombo ? `${cps} CPS • OVERTHINKING x2!` : `${cps} CPS`;
      progressFill.style.width = `${this.brainCells}%`;
      progressBar.setAttribute('aria-valuenow', String(this.brainCells));

      const scale = 0.55 + (this.brainCells / 100) * 0.45;
      svg.style.transform = `scale(${scale.toFixed(2)})`;
      if (!isReducedMotionActive(this.services.storage)) {
        svg.classList.add('wobble');
        clearTimeout(this.wobbleTimeout);
        this.wobbleTimeout = setTimeout(() => svg.classList.remove('wobble'), 120);
      }

      this.services.audio.click();

      const msg = this.getMilestoneText(this.brainCells);
      roastBanner.textContent = msg;

      for (const m of [75, 50, 25, 10, 0]) {
        if (this.brainCells <= m && this.lastMilestone > m) {
          this.lastMilestone = m;
          this.services.announce(msg);
          break;
        }
      }

      if (this.brainCells <= 0) {
        this.finish();
      }
    };

    const actionBtn = el('button', {
      type: 'button',
      className: 'btn btn-primary btn-lg',
      onClick: handleClick,
      onKeydown: (e) => {
        if (e.repeat && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
        }
      }
    }, 'Destroy Brain Cell');

    const hud = el('div', { className: 'game-hud' }, hudCells, hudClicks, hudCps);
    const stage = el('div', { className: 'center-stage' },
      svg,
      progressBar,
      roastBanner,
      actionBtn
    );

    this.container.replaceChildren(hud, stage);
    actionBtn.focus();
  },

  finish() {
    this.state = 'finished';
    this.elapsedSec = Number(((performance.now() - this.startTime) / 1000).toFixed(1));
    this.services.audio.success();

    const prevBest = this.services.storage.getRecord(this.id).fewestClicks;
    if (!prevBest || this.clicks < prevBest) {
      this.services.storage.updateRecord(this.id, { fewestClicks: this.clicks });
    }

    const rank = this.clicks <= 75 ? 'Efficient Nonsense' : 'Certified Smooth Brain';
    const result = this.getResult();
    this.services.onFinish(result);

    const card = el('div', { className: 'result-card' },
      el('div', { style: { fontSize: '2.5rem' } }, '🧠✨'),
      el('div', { className: 'result-title' }, rank),
      el('p', {}, '0% left. Congratulations, you have achieved pure smooth-brain enlightenment.'),
      el('p', { className: 'mono' }, `Clicks Used: ${this.clicks} • Time: ${this.elapsedSec}s`),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        onClick: () => this.reset()
      }, 'Play Again')
    );

    this.container.replaceChildren(card);
  },

  reset() {
    clearTimeout(this.wobbleTimeout);
    this.state = 'idle';
    this.brainCells = 100;
    this.clicks = 0;
    this.clickTimestamps = [];
    this.renderIdle();
  },

  destroy() {
    clearTimeout(this.wobbleTimeout);
    this.container = null;
    this.services = null;
  },

  getResult() {
    const rank = this.clicks <= 75 ? 'Efficient Nonsense' : 'Certified Smooth Brain';
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.clicks,
      label: rank,
      shareText: `I drained my Brain Cell Meter to 0% in ${this.clicks} clicks (${this.elapsedSec}s) and earned "${rank}" on The Useless Website™!`,
      stats: { clicks: this.clicks, elapsedSec: this.elapsedSec }
    };
  }
};
