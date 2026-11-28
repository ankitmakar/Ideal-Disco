// Game 05: The Nope Button
import { el } from '../ui-helpers.js';

const PROMPTS = [
  'Will you admit you procrastinate?',
  'Do you promise to close your 47 open browser tabs?',
  'Are you going to sleep before 2 AM tonight?',
  'Will you stop clicking useless buttons?'
];

const TAUNTS = [
  'Too slow!',
  'Nice try!',
  'My cardio is unmatched!',
  'Almost!',
  'Missed me!',
  'Getting dizzy...',
  'Okay fine, I give up!'
];

export default {
  id: 'nope-button',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.dodges = 0;
    this.keyboardBypass = false;
    this.outcomeLabel = '';
    this.promptIdx = 0;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🙅'),
        el('h2', {}, 'The Nope Button'),
        el('p', { className: 'muted' }, 'Try to click the NO button. It dodges up to 7 times inside the box before getting exhausted (or outsmart it with Tab!).'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Start Prank')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.dodges = 0;
    this.keyboardBypass = false;
    this.outcomeLabel = '';
    this.promptIdx = Math.floor(Math.random() * PROMPTS.length);
    this.services.onStart();
    this.services.audio.click();
    this.renderArena();
  },

  renderArena() {
    if (!this.container) return;

    const dodgeCounter = el('span', {}, 'Dodges: 0/7');
    const tauntEl = el('span', { className: 'muted' }, 'Dare you to click NO.');
    const hud = el('div', { className: 'game-hud' }, dodgeCounter, tauntEl);

    const promptText = el('h3', { style: { textAlign: 'center', margin: '14px 12px 0' } }, PROMPTS[this.promptIdx]);

    const yesBtn = el('button', {
      type: 'button',
      className: 'btn btn-success',
      style: { position: 'absolute', left: '28px', top: '120px', minWidth: '90px' },
      onClick: () => {
        this.services.audio.click();
        this.finish('Admitted defeat and clicked YES!', false);
      }
    }, 'YES');

    const noBtn = el('button', {
      type: 'button',
      className: 'btn btn-danger',
      style: { position: 'absolute', right: '28px', top: '120px', minWidth: '90px' }
    }, 'NO');

    const arena = el('div', { className: 'nope-arena' }, promptText, yesBtn, noBtn);

    const dodgeNow = () => {
      if (this.state !== 'playing' || this.dodges >= 7) return;
      this.dodges += 1;
      this.services.audio.boop();

      const arenaW = arena.clientWidth || 400;
      const arenaH = arena.clientHeight || 260;
      const noW = noBtn.offsetWidth || 90;
      const noH = noBtn.offsetHeight || 44;

      const yesBox = {
        x: yesBtn.offsetLeft,
        y: yesBtn.offsetTop,
        w: yesBtn.offsetWidth || 90,
        h: yesBtn.offsetHeight || 44
      };

      const minY = 64;
      const maxX = Math.max(8, arenaW - noW - 8);
      const maxY = Math.max(minY, arenaH - noH - 8);

      let chosenX = maxX;
      let chosenY = minY;
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const cx = Math.floor(8 + Math.random() * (maxX - 8));
        const cy = Math.floor(minY + Math.random() * (maxY - minY));
        const overlapsYes =
          cx < yesBox.x + yesBox.w + 16 &&
          cx + noW + 16 > yesBox.x &&
          cy < yesBox.y + yesBox.h + 16 &&
          cy + noH + 16 > yesBox.y;
        if (!overlapsYes) {
          chosenX = cx;
          chosenY = cy;
          break;
        }
      }

      noBtn.style.right = 'auto';
      noBtn.style.left = `${chosenX}px`;
      noBtn.style.top = `${chosenY}px`;

      const taunt = TAUNTS[Math.min(this.dodges - 1, TAUNTS.length - 1)];
      dodgeCounter.textContent = `Dodges: ${this.dodges}/7`;
      tauntEl.textContent = taunt;

      if (this.dodges >= 7) {
        noBtn.className = 'btn';
        noBtn.textContent = 'NO (Tired)';
        this.services.announce('The NO button is exhausted and surrendered!');
      }
    };

    noBtn.addEventListener('mouseenter', dodgeNow);
    noBtn.addEventListener('touchstart', (e) => {
      if (this.dodges < 7) {
        e.preventDefault();
        dodgeNow();
      }
    }, { passive: false });
    noBtn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && this.dodges < 7) {
        dodgeNow();
      }
    });
    noBtn.addEventListener('click', (e) => {
      // Keyboard activation triggers click with e.detail === 0; never blocked!
      const isKeyboard = e.detail === 0;
      if (isKeyboard && this.dodges < 7) {
        this.services.audio.success();
        this.finish('Keyboard Ninja: You bypassed the prank!', true);
        return;
      }
      if (this.dodges >= 7) {
        this.services.audio.success();
        this.finish('Exhausted Surrender: You outlasted all 7 dodges!', false);
      }
    });

    this.container.replaceChildren(hud, arena);
  },

  finish(label, keyboardBypass) {
    this.state = 'finished';
    this.outcomeLabel = label;
    this.keyboardBypass = keyboardBypass;
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(label);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.5rem' } }, keyboardBypass ? '🥷' : '🏳️'),
        el('div', { className: 'result-title' }, label),
        el('p', { className: 'mono' }, `Total Dodges Witnessed: ${this.dodges}/7`),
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
    this.dodges = 0;
    this.keyboardBypass = false;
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
      score: this.dodges,
      label: this.outcomeLabel || 'Nope Button',
      shareText: `${this.outcomeLabel} (${this.dodges}/7 dodges) in The Nope Button on The Useless Website™!`,
      stats: { dodges: this.dodges, keyboardBypass: this.keyboardBypass }
    };
  }
};
