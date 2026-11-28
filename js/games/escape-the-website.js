// Game 27: Escape the Website
import { el } from '../ui-helpers.js';

export default {
  id: 'escape-the-website',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.hasKey = false;
    this.sawNote = false;
    this.hasBadge = false;
    this.hintsUsed = 0;
    this.startTime = 0;
    this.elapsedSec = 0;
    this.clueText = 'Inspect the room objects to unlock the Emergency Exit Door.';
    this.safeOpen = false;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3rem' }, 'aria-hidden': 'true' }, '🚪'),
        el('h2', {}, 'Escape the Website'),
        el('p', { className: 'muted' }, 'Solve a 4-stage interactive puzzle room inside the Arcade Control Room to unlock the Emergency Exit Door.'),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-lg',
          onClick: () => this.start()
        }, 'Enter Control Room')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.hasKey = false;
    this.sawNote = false;
    this.hasBadge = false;
    this.hintsUsed = 0;
    this.safeOpen = false;
    this.startTime = performance.now();
    this.clueText = 'You are locked inside the Arcade Control Room. Click objects to investigate!';
    this.services.onStart();
    this.services.audio.click();
    this.renderRoom();
  },

  getNextHint() {
    this.hintsUsed += 1;
    this.services.audio.boop();
    if (!this.hasKey) {
      this.clueText = 'Hint: Something shiny might be hiding behind the Crooked Painting on the wall.';
    } else if (!this.sawNote) {
      this.clueText = 'Hint: Check the Sticky Note on the monitor for a quick math riddle.';
    } else if (!this.hasBadge) {
      this.clueText = 'Hint: "USELESS" has 7 letters. 7 + 35 = 42. Use the Brass Key + code 42 on the Locked Safe.';
    } else {
      this.clueText = 'Hint: You already hold the Golden Exit Badge! Click the Emergency Exit Door.';
    }
    this.services.announce(this.clueText);
    this.renderRoom();
  },

  renderRoom() {
    if (!this.container) return;

    const invBar = el('div', { className: 'inventory-bar' },
      el('strong', {}, 'Inventory:'),
      el('span', { className: `inv-slot ${this.hasKey ? 'filled' : ''}` }, this.hasKey ? '🗝️ Brass Key' : 'Slot 1 (Empty)'),
      el('span', { className: `inv-slot ${this.sawNote ? 'filled' : ''}` }, this.sawNote ? '📝 Code Clue (USELESS + 35)' : 'Slot 2 (Empty)'),
      el('span', { className: `inv-slot ${this.hasBadge ? 'filled' : ''}` }, this.hasBadge ? '🏅 Golden Exit Badge' : 'Slot 3 (Empty)')
    );

    const clueBanner = el('div', { className: 'speech-bubble', style: { maxWidth: '100%' } }, this.clueText);

    const paintingBtn = el('button', {
      type: 'button',
      className: `escape-object-btn ${this.hasKey ? 'done' : ''}`,
      onClick: () => {
        if (!this.hasKey) {
          this.hasKey = true;
          this.clueText = 'Behind the Crooked Painting, you found a Brass Key!';
          this.services.audio.success();
        } else {
          this.clueText = 'The Crooked Painting is still crooked. Nothing else behind it.';
          this.services.audio.click();
        }
        this.services.announce(this.clueText);
        this.renderRoom();
      }
    },
      el('strong', {}, '🖼️ Crooked Painting'),
      el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, this.hasKey ? 'Key collected!' : 'Looks slightly tilted on the wall...')
    );

    const noteBtn = el('button', {
      type: 'button',
      className: `escape-object-btn ${this.sawNote ? 'done' : ''}`,
      onClick: () => {
        this.sawNote = true;
        this.clueText = 'Sticky Note reads: "Count the letters in USELESS, then add 35."';
        this.services.audio.click();
        this.services.announce(this.clueText);
        this.renderRoom();
      }
    },
      el('strong', {}, '📝 Sticky Note (on Monitor)'),
      el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, this.sawNote ? 'Clue: letters in USELESS + 35' : 'A yellow note stuck to the dusty monitor.')
    );

    const safeBtn = el('button', {
      type: 'button',
      className: `escape-object-btn ${this.hasBadge ? 'done' : ''}`,
      onClick: () => {
        if (this.hasBadge) {
          this.clueText = 'The safe is already open.';
          this.services.audio.click();
          this.renderRoom();
          return;
        }
        if (!this.hasKey) {
          this.clueText = 'The Locked Safe needs a Brass Key AND a 2-digit code!';
          this.services.audio.fail();
          this.renderRoom();
          return;
        }
        this.safeOpen = true;
        this.clueText = 'Brass Key inserted! Enter the 2-digit code from the Sticky Note.';
        this.services.audio.click();
        this.renderRoom();
      }
    },
      el('strong', {}, '🔐 Locked Safe'),
      el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, this.hasBadge ? 'Unlocked! Golden Exit Badge acquired.' : 'Requires Brass Key + 2-digit code.')
    );

    const doorBtn = el('button', {
      type: 'button',
      className: `escape-object-btn ${this.hasBadge ? 'done' : ''}`,
      onClick: () => {
        if (this.hasBadge) {
          this.finish();
        } else {
          this.clueText = 'Emergency Exit Door is sealed! Insert the Golden Exit Badge first.';
          this.services.audio.fail();
          this.services.announce(this.clueText);
          this.renderRoom();
        }
      }
    },
      el('strong', {}, '🚪 Emergency Exit Door'),
      el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, this.hasBadge ? 'Badge ready! Click to escape!' : 'Sealed until Golden Exit Badge is presented.')
    );

    const grid = el('div', { className: 'escape-room-grid' }, paintingBtn, noteBtn, safeBtn, doorBtn);

    let safePanel = null;
    if (this.safeOpen && !this.hasBadge) {
      const codeInput = el('input', {
        type: 'text',
        className: 'text-input',
        placeholder: 'Enter code...',
        maxLength: '6',
        'aria-label': 'Locked Safe numeric code'
      });
      safePanel = el('form', {
        className: 'panel-raised',
        style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' },
        onSubmit: (e) => {
          e.preventDefault();
          if (codeInput.value.trim() === '42') {
            this.hasBadge = true;
            this.safeOpen = false;
            this.clueText = 'Click! The Safe opened and revealed the Golden Exit Badge!';
            this.services.audio.success();
            this.services.announce(this.clueText);
          } else {
            this.clueText = 'Incorrect code! Count the letters in USELESS (7), then add 35.';
            this.services.audio.fail();
            this.services.announce(this.clueText);
          }
          this.renderRoom();
        }
      },
        el('strong', {}, '🔐 Safe Keypad:'),
        codeInput,
        el('button', { type: 'submit', className: 'btn btn-success' }, 'Unlock Safe')
      );
    }

    const bottomBar = el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } },
      el('button', { type: 'button', className: 'btn', onClick: () => this.getNextHint() }, `💡 Need a Hint? (${this.hintsUsed})`),
      el('button', { type: 'button', className: 'btn btn-ghost', onClick: () => this.reset() }, 'Reset Room')
    );

    const children = [invBar, clueBanner, grid, safePanel, bottomBar].filter(Boolean);
    this.container.replaceChildren(
      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, ...children)
    );
  },

  finish() {
    this.state = 'finished';
    this.elapsedSec = Math.max(1, Math.round((performance.now() - this.startTime) / 1000));
    this.services.audio.success();
    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`You Escaped in ${this.elapsedSec} seconds!`);

    if (!this.container) return;
    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.6rem' } }, '🚪🎉'),
        el('div', { className: 'result-title' }, 'You Escaped!'),
        el('p', {}, 'The Emergency Exit Door swung open into... the exact same Arcade.'),
        el('p', { className: 'mono' }, `Total Time: ${this.elapsedSec}s • Hints Used: ${this.hintsUsed}`),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => this.reset()
        }, 'Escape Again')
      )
    );
  },

  reset() {
    this.state = 'idle';
    this.hasKey = false;
    this.sawNote = false;
    this.hasBadge = false;
    this.hintsUsed = 0;
    this.safeOpen = false;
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
      score: this.elapsedSec,
      label: `Escaped in ${this.elapsedSec}s`,
      shareText: `I escaped the Arcade Control Room in ${this.elapsedSec}s (${this.hintsUsed} hints used) in Escape the Website on The Useless Website™!`,
      stats: { elapsedSec: this.elapsedSec, hintsUsed: this.hintsUsed }
    };
  }
};
