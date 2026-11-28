// Game 20: Clicker Simulator
import { el } from '../ui-helpers.js';

const MILESTONES = [
  { pts: 10, title: 'Apprentice Finger' },
  { pts: 25, title: 'Casual Time-Waster' },
  { pts: 50, title: 'Mouse Warranty Tester' },
  { pts: 100, title: 'Triple-Digit Legend' },
  { pts: 200, title: 'Carpal Tunnel Contender' },
  { pts: 350, title: 'Keyboard Warrior' },
  { pts: 500, title: 'Grandmaster of Nothing' },
  { pts: 1000, title: 'Touch Grass Certified' }
];

export default {
  id: 'clicker-simulator',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.points = 0;
    this.startedNotified = false;
    this.render();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    if (!this.startedNotified) {
      this.startedNotified = true;
      this.services.onStart();
    }
  },

  getUnlockedTiers() {
    return MILESTONES.filter((m) => this.points >= m.pts);
  },

  render() {
    if (!this.container) return;
    const best = this.services.storage.getRecord(this.id).bestPoints || 0;
    const unlocked = this.getUnlockedTiers();
    const currentTier = unlocked.length > 0 ? unlocked[unlocked.length - 1].title : 'Unranked Clicker';
    const nextTier = MILESTONES.find((m) => this.points < m.pts);

    const pointsDisplay = el('div', { className: 'stat-value', style: { fontSize: '2.8rem' } }, String(this.points));
    const tierBadge = el('span', { className: 'category-pill' }, currentTier);
    const nextHint = el('p', { className: 'muted', style: { fontSize: '0.9rem' } },
      nextTier ? `Next tier at ${nextTier.pts} pts: ${nextTier.title}` : 'All 8 satirical tiers unlocked!'
    );

    const hud = el('div', { className: 'game-hud' },
      el('span', {}, `Best Points: ${best}`),
      el('span', {}, `Tiers Unlocked: ${unlocked.length} / ${MILESTONES.length}`)
    );

    const clickBtn = el('button', {
      type: 'button',
      className: 'btn btn-primary btn-lg',
      style: { minWidth: '220px', minHeight: '64px', fontSize: '1.2rem' },
      onClick: () => {
        if (this.state !== 'playing') this.start();
        this.points += 1;
        this.services.audio.click();

        const prevBest = this.services.storage.getRecord(this.id).bestPoints || 0;
        if (this.points > prevBest) {
          this.services.storage.updateRecord(this.id, { bestPoints: this.points });
        }

        const hitMilestone = MILESTONES.find((m) => m.pts === this.points);
        if (hitMilestone) {
          this.services.audio.success();
          this.services.announce(`Milestone unlocked: ${hitMilestone.title}!`);
          this.services.onFinish(this.getResult());
        }
        this.render();
      }
    }, '+1 Meaningless Point');

    const tiersGrid = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px', width: '100%', marginTop: '8px' } },
      ...MILESTONES.map((m) => {
        const has = this.points >= m.pts;
        return el('div', {
          className: 'panel-raised',
          style: {
            padding: '10px',
            borderColor: has ? 'var(--accent-success)' : 'var(--border-subtle)',
            opacity: has ? '1' : '0.5',
            fontSize: '0.85rem'
          }
        }, `${has ? '✓' : '🔒'} ${m.pts}: ${m.title}`);
      })
    );

    this.container.replaceChildren(
      hud,
      el('div', { className: 'center-stage' },
        pointsDisplay,
        tierBadge,
        nextHint,
        clickBtn,
        tiersGrid
      )
    );
    clickBtn.focus();
  },

  reset() {
    this.state = 'idle';
    this.points = 0;
    this.startedNotified = false;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const unlocked = this.getUnlockedTiers();
    const label = unlocked.length > 0 ? unlocked[unlocked.length - 1].title : 'Unranked Clicker';
    return {
      gameId: this.id,
      completed: this.points >= 10,
      score: this.points,
      label,
      shareText: `I clicked my way to ${this.points} meaningless points ("${label}") in Clicker Simulator on The Useless Website™!`,
      stats: { points: this.points, tiersUnlocked: unlocked.length }
    };
  }
};
