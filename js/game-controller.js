// Manages active game module lifecycle, shell UI, timers, and result hooks
import { el, copyWithFallback } from './ui-helpers.js';
import { getGameById } from './game-registry.js';

export class GameController {
  constructor({ storage, audio, achievements, announce }) {
    this.storage = storage;
    this.audio = audio;
    this.achievements = achievements;
    this.announce = announce;
    this.currentModule = null;
    this.currentMeta = null;
    this.shareWrap = null;
    this.shareBtn = null;
    this.shareStatus = null;
    this.roundStartedAt = null;
  }

  destroyCurrent() {
    if (this.currentModule) {
      try {
        this.currentModule.destroy();
      } catch (err) {
        console.error('Error destroying module:', err);
      }
    }
    this.currentModule = null;
    this.currentMeta = null;
    this.shareBtn = null;
    this.shareWrap = null;
    this.shareStatus = null;
    this.roundStartedAt = null;
  }

  async mountGame(gameId, mountPoint) {
    this.destroyCurrent();
    const meta = getGameById(gameId);
    if (!meta) {
      mountPoint.replaceChildren(
        el('div', { className: 'panel' },
          el('h1', {}, 'Game Not Found'),
          el('p', { className: 'muted' }, `No mini-game matches "${gameId}".`),
          el('a', { href: '#/', className: 'btn btn-primary' }, '← Back to Arcade')
        )
      );
      return;
    }

    this.currentMeta = meta;
    mountPoint.innerHTML = '';

    const shell = el('section', { className: 'game-shell', 'aria-labelledby': 'game-title' });

    const topBar = el('div', { className: 'game-shell-top' },
      el('a', { href: '#/', className: 'btn' }, '← Back to Arcade'),
      el('span', { className: 'category-pill' }, `#${meta.number} • ${meta.category}`)
    );

    const headerCard = el('div', { className: 'game-header-card' },
      el('div', { className: 'game-header-meta' },
        el('h1', { id: 'game-title', style: { marginBottom: '4px', fontSize: '1.5rem' } }, meta.title)
      ),
      el('p', { className: 'muted', style: { marginBottom: 0 } }, meta.instruction)
    );

    const stage = el('div', { className: 'game-stage', id: 'game-stage-container' },
      el('p', { className: 'muted' }, 'Loading game module...')
    );

    const soundBtn = el('button', {
      type: 'button',
      className: 'btn',
      onClick: () => {
        const next = !this.storage.getSettings().soundEnabled;
        this.storage.updateSettings({ soundEnabled: next });
        soundBtn.textContent = next ? '🔊 Sound: ON' : '🔇 Sound: OFF';
        if (next) this.audio.click();
      }
    }, this.storage.getSettings().soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF');

    const restartBtn = el('button', {
      type: 'button',
      className: 'btn',
      onClick: () => {
        this.audio.click();
        if (this.currentModule) {
          this.hideShareButton();
          this.currentModule.reset();
        }
      }
    }, '↻ Restart Round');

    this.shareStatus = el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, '');
    this.shareBtn = el('button', {
      type: 'button',
      className: 'btn btn-success',
      style: { display: 'none' },
      onClick: async () => {
        if (!this.currentModule) return;
        const result = this.currentModule.getResult();
        if (!result || !result.shareText) return;
        this.audio.click();
        await copyWithFallback(result.shareText, this.shareWrap, this.shareStatus);
      }
    }, '📋 Share Result');

    this.shareWrap = el('div', { className: 'game-footer-actions' },
      restartBtn,
      soundBtn,
      this.shareBtn,
      this.shareStatus
    );

    const footerBar = el('div', { className: 'game-footer-bar' },
      this.shareWrap,
      el('a', { href: '#/', className: 'btn btn-ghost' }, 'Exit to Home')
    );

    shell.append(topBar, headerCard, stage, footerBar);
    mountPoint.appendChild(shell);

    try {
      const mod = await meta.loader();
      // Guard against route change while async import resolved
      if (this.currentMeta?.id !== gameId) return;

      const gameInstance = typeof mod.default === 'function' ? mod.default() : mod.default;
      this.currentModule = gameInstance;

      const services = {
        storage: this.storage,
        audio: this.audio,
        achievements: this.achievements,
        announce: this.announce,
        onStart: () => {
          this.roundStartedAt = performance.now();
          this.storage.recordGameStart(gameId);
          this.hideShareButton();
          this.achievements.evaluate(null);
        },
        onFinish: (result) => {
          const elapsedSec = this.roundStartedAt
            ? Math.max(1, Math.round((performance.now() - this.roundStartedAt) / 1000))
            : 1;
          this.roundStartedAt = null;
          this.storage.recordGameComplete(elapsedSec);
          this.achievements.evaluate(result);
          if (result && result.shareText) {
            this.showShareButton();
          }
        },
        copyText: (text, targetContainer, statusEl) => copyWithFallback(text, targetContainer, statusEl)
      };

      stage.innerHTML = '';
      gameInstance.init(stage, services);
      this.announce(`${meta.title} loaded. ${meta.instruction}`);
    } catch (err) {
      console.error('Failed to load game:', err);
      stage.replaceChildren(
        el('div', { className: 'panel-raised' },
          el('p', {}, 'Oops! Could not load this mini-game.'),
          el('a', { href: '#/', className: 'btn btn-primary' }, 'Return to Arcade')
        )
      );
    }
  }

  showShareButton() {
    if (this.shareBtn) {
      this.shareBtn.style.display = 'inline-flex';
    }
  }

  hideShareButton() {
    if (this.shareBtn) {
      this.shareBtn.style.display = 'none';
    }
    if (this.shareStatus) {
      this.shareStatus.textContent = '';
    }
    if (this.shareWrap) {
      const fb = this.shareWrap.querySelector('.clipboard-fallback');
      if (fb) fb.remove();
    }
  }
}
