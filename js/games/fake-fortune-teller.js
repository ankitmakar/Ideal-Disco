// Game 10: Fake Fortune Teller
import { el, isReducedMotionActive } from '../ui-helpers.js';
import { FORTUNES_LIST } from '../data/fortunes.js';

export default {
  id: 'fake-fortune-teller',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.currentFortune = '';
    this.isPeering = false;
    this.peerTimeout = null;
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
    this.predict();
  },

  predict() {
    if (this.isPeering) return;
    clearTimeout(this.peerTimeout);

    const pickFortune = () => {
      let next = FORTUNES_LIST[Math.floor(Math.random() * FORTUNES_LIST.length)];
      if (next === this.currentFortune && FORTUNES_LIST.length > 1) {
        next = FORTUNES_LIST[(FORTUNES_LIST.indexOf(next) + 1) % FORTUNES_LIST.length];
      }
      this.currentFortune = next;
      this.isPeering = false;
      this.services.audio.success();
      this.services.onFinish(this.getResult());
      this.render();
      this.services.announce(next);
    };

    if (isReducedMotionActive(this.services.storage)) {
      pickFortune();
      return;
    }

    this.isPeering = true;
    this.services.audio.boop();
    this.render();
    this.peerTimeout = setTimeout(pickFortune, 800);
  },

  render() {
    if (!this.container) return;

    const ball = el('div', {
      className: `crystal-ball ${this.isPeering ? 'pulsing' : ''}`,
      'aria-hidden': 'true'
    }, '🔮');

    const copyHost = el('div', {});
    const copyStatus = el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, '');

    const scrollCard = el('div', { className: 'panel-raised', style: { width: '100%', maxWidth: '540px', textAlign: 'center' } },
      el('p', { style: { fontSize: '1.1rem', fontWeight: '700', margin: '8px 0' } },
        this.isPeering
          ? 'Consulting the cosmic toaster...'
          : (this.currentFortune || 'Peer into the crystal ball to uncover your mundane destiny.')
      ),
      copyStatus,
      copyHost
    );

    const actions = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' } },
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        disabled: this.isPeering,
        onClick: () => {
          if (this.state !== 'playing') {
            this.start();
          } else {
            this.predict();
          }
        }
      }, this.currentFortune ? 'Predict Again' : 'Peer Into Destiny'),
      el('button', {
        type: 'button',
        className: 'btn',
        disabled: !this.currentFortune || this.isPeering,
        onClick: () => {
          this.services.audio.click();
          this.services.copyText(this.currentFortune, copyHost, copyStatus);
        }
      }, 'Copy')
    );

    const disclaimer = el('p', { className: 'muted', style: { fontSize: '0.8rem', marginBottom: 0 } },
      '100% fictional comedy — no real magic involved.'
    );

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, ball, scrollCard, actions, disclaimer)
    );
  },

  reset() {
    clearTimeout(this.peerTimeout);
    this.peerTimeout = null;
    this.isPeering = false;
    this.state = 'idle';
    this.currentFortune = '';
    this.startedNotified = false;
    this.render();
  },

  destroy() {
    clearTimeout(this.peerTimeout);
    this.peerTimeout = null;
    this.container = null;
    this.services = null;
  },

  getResult() {
    return {
      gameId: this.id,
      completed: Boolean(this.currentFortune),
      score: 1,
      label: 'Destiny Revealed',
      shareText: this.currentFortune ? `My Fake Fortune: "${this.currentFortune}" — The Useless Website™` : '',
      stats: { fortune: this.currentFortune }
    };
  }
};
