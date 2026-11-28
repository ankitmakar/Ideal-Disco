// Hash Router & Shell Views: Arcade Home, Hall of Shame, Settings, About
import { el, formatDuration } from './ui-helpers.js';
import { FILTER_GROUPS, GAMES_REGISTRY } from './game-registry.js';
import { GAME_ICONS } from '../assets/icons/icons.js';
import { ACHIEVEMENTS_CATALOG } from './achievements.js';

export class Router {
  constructor({ mainEl, controller, storage, audio, applyPreferences, announce }) {
    this.mainEl = mainEl;
    this.controller = controller;
    this.storage = storage;
    this.audio = audio;
    this.applyPreferences = applyPreferences;
    this.announce = announce;
    this.activeFilter = 'All';
    this.searchQuery = '';
    this.onHashChange = this.handleRoute.bind(this);
  }

  start() {
    window.addEventListener('hashchange', this.onHashChange);
    this.handleRoute();
  }

  stop() {
    window.removeEventListener('hashchange', this.onHashChange);
  }

  updateNavActive(routeName) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      const isMatch = link.dataset.route === routeName;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  async handleRoute() {
    const hash = window.location.hash || '#/';
    const path = hash.replace(/^#/, '');

    // CRITICAL: destroy any running game before mounting next route
    this.controller.destroyCurrent();

    if (path === '/' || path === '') {
      this.updateNavActive('home');
      this.renderHome();
      return;
    }

    if (path.startsWith('/game/')) {
      const gameId = decodeURIComponent(path.slice('/game/'.length));
      this.updateNavActive('home');
      await this.controller.mountGame(gameId, this.mainEl);
      return;
    }

    if (path === '/hall-of-shame') {
      this.updateNavActive('hall-of-shame');
      this.renderHallOfShame();
      return;
    }

    if (path === '/settings') {
      this.updateNavActive('settings');
      this.renderSettings();
      return;
    }

    if (path === '/about') {
      this.updateNavActive('about');
      this.renderAbout();
      return;
    }

    this.updateNavActive('home');
    this.renderHome();
  }

  renderHome() {
    const hero = el('section', { className: 'hero-spotlight', 'aria-labelledby': 'hero-heading' },
      el('div', {},
        el('div', { className: 'hero-badge' }, '🔥 FLAGSHIP FEATURED GAME'),
        el('h1', { id: 'hero-heading', className: 'hero-title' }, 'The Breakup Simulator'),
        el('p', { className: 'hero-desc' },
          'Survive 10 dangerous relationship text scenarios, manage your Relationship Battery (0%–100%), avoid your Biggest Mistake, and unlock 6+ chaotic endings.'
        ),
        el('div', { className: 'hero-actions' },
          el('a', {
            href: '#/game/breakup-simulator',
            className: 'btn btn-romance btn-lg',
            onClick: () => this.audio.click()
          }, '💔 Play Breakup Simulator'),
          el('button', {
            type: 'button',
            className: 'btn btn-primary btn-lg',
            onClick: () => {
              this.audio.click();
              const pick = GAMES_REGISTRY[Math.floor(Math.random() * GAMES_REGISTRY.length)];
              window.location.hash = `#/game/${pick.id}`;
            }
          }, '🎲 Random Game')
        )
      ),
      el('div', { className: 'hero-preview', 'aria-hidden': 'true' },
        el('div', { className: 'msg-bubble msg-incoming' }, '"We need to talk."'),
        el('div', { className: 'msg-bubble msg-outgoing' }, '[Sends a GIF of a possum screaming]'),
        el('div', { className: 'msg-bubble msg-system' }, 'Battery: -18% • "The possum did not de-escalate the situation."')
      )
    );

    const chipsWrap = el('div', { className: 'filter-chips', role: 'group', 'aria-label': 'Filter games by category' });
    const grid = el('div', { className: 'games-grid', id: 'games-grid' });

    const renderGrid = () => {
      const q = this.searchQuery.trim().toLowerCase();
      const filtered = GAMES_REGISTRY.filter((g) => {
        const matchesCat = this.activeFilter === 'All' || g.filterGroup === this.activeFilter;
        const matchesQuery = !q ||
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.shortDesc.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      });

      grid.innerHTML = '';
      if (filtered.length === 0) {
        grid.appendChild(
          el('div', { className: 'panel', style: { gridColumn: '1 / -1', textAlign: 'center' } },
            el('p', { className: 'muted' }, 'No games match your current search or filter.'),
            el('button', {
              type: 'button',
              className: 'btn btn-primary',
              onClick: () => {
                this.activeFilter = 'All';
                this.searchQuery = '';
                searchInput.value = '';
                updateChips();
                renderGrid();
              }
            }, 'Show All 27 Games')
          )
        );
        return;
      }

      for (const g of filtered) {
        const card = el('article', {
          className: `game-card ${g.featured ? 'game-card-featured' : ''}`
        },
          el('div', { className: 'game-card-top' },
            el('div', { className: 'game-icon-box', 'aria-hidden': 'true' }, GAME_ICONS[g.id] || '🎮'),
            el('span', { className: 'category-pill' }, `${g.number} • ${g.category}`)
          ),
          el('h2', { className: 'game-card-title' }, g.title),
          el('p', { className: 'game-card-desc' }, g.shortDesc),
          el('div', { className: 'game-card-footer' },
            el('a', {
              href: `#/game/${g.id}`,
              className: `btn ${g.featured ? 'btn-romance' : 'btn-primary'}`,
              style: { width: '100%' },
              onClick: () => this.audio.click()
            }, 'Play Now')
          )
        );
        grid.appendChild(card);
      }
    };

    const updateChips = () => {
      chipsWrap.innerHTML = '';
      for (const group of FILTER_GROUPS) {
        const chip = el('button', {
          type: 'button',
          className: `chip ${this.activeFilter === group ? 'active' : ''}`,
          'aria-pressed': String(this.activeFilter === group),
          onClick: () => {
            this.audio.click();
            this.activeFilter = group;
            updateChips();
            renderGrid();
          }
        }, group);
        chipsWrap.appendChild(chip);
      }
    };

    const searchInput = el('input', {
      type: 'search',
      className: 'search-input',
      placeholder: 'Search 27 games...',
      'aria-label': 'Search 27 mini-games',
      value: this.searchQuery,
      onInput: (e) => {
        this.searchQuery = e.target.value;
        renderGrid();
      }
    });

    const toolbar = el('div', { className: 'catalog-toolbar' },
      chipsWrap,
      el('div', { className: 'search-wrap' }, searchInput)
    );

    updateChips();
    renderGrid();

    this.mainEl.replaceChildren(hero, toolbar, grid);
  }

  renderHallOfShame() {
    const state = this.storage.getState();
    const { stats, records, achievements } = state;

    let mostPlayedName = 'None yet';
    let maxCount = 0;
    for (const [gid, count] of Object.entries(stats.playCountsByGame || {})) {
      if (count > maxCount) {
        maxCount = count;
        const found = GAMES_REGISTRY.find((g) => g.id === gid);
        mostPlayedName = found ? `${found.title} (${count})` : `${gid} (${count})`;
      }
    }

    const statsGrid = el('section', { className: 'stats-grid', 'aria-label': 'Play statistics' },
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value' }, String(stats.gamesPlayed)),
        el('div', { className: 'stat-label' }, 'Total Games Started')
      ),
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value' }, String(stats.gamesCompleted)),
        el('div', { className: 'stat-label' }, 'Games Completed')
      ),
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value' }, formatDuration(stats.totalPlaySeconds)),
        el('div', { className: 'stat-label' }, 'Pretend Time Wasted (mm:ss)')
      ),
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value', style: { fontSize: '1.15rem' } }, mostPlayedName),
        el('div', { className: 'stat-label' }, 'Most Played Game')
      )
    );

    const recordRows = [
      ['Brain Cell Destroyer', records['brain-cell-destroyer']?.fewestClicks ? `${records['brain-cell-destroyer'].fewestClicks} clicks (fewest)` : '—'],
      ['The Useless Button', records['useless-button']?.lifetimeClicks ? `${records['useless-button'].lifetimeClicks} lifetime presses` : '—'],
      ['Button Escape', records['button-escape']?.bestHits !== undefined ? `${records['button-escape'].bestHits} hits in 15s` : '—'],
      ['The Breakup Simulator', records['breakup-simulator']?.bestBattery !== undefined ? `Best Battery: ${records['breakup-simulator'].bestBattery}% (${(records['breakup-simulator'].endingsUnlocked || []).length} endings)` : '—'],
      ['Reflex Test', records['reflex-test']?.bestMs ? `${records['reflex-test'].bestMs} ms` : '—'],
      ['Clicker Simulator', records['clicker-simulator']?.bestPoints ? `${records['clicker-simulator'].bestPoints} pts` : '—'],
      ['Whack-a-Meme', records['whack-a-meme']?.bestScore !== undefined ? `${records['whack-a-meme'].bestScore} pts` : '—'],
      ['Memory Match', records['memory-match']?.bestMoves ? `${records['memory-match'].bestMoves} moves (${records['memory-match'].bestSeconds}s)` : '—'],
      ['Tiny Maze', records['tiny-maze']?.bestMoves ? `${records['tiny-maze'].bestMoves} moves` : '—'],
      ['Typing Chaos', records['typing-chaos']?.bestWpm !== undefined ? `${records['typing-chaos'].bestWpm} WPM` : '—']
    ];

    const table = el('table', { className: 'data-table' },
      el('thead', {},
        el('tr', {}, el('th', {}, 'Game'), el('th', {}, 'Personal Record'))
      ),
      el('tbody', {},
        ...recordRows.map(([name, val]) =>
          el('tr', {}, el('td', {}, name), el('td', { className: 'mono' }, val))
        )
      )
    );

    const badgesWrap = el('div', { className: 'badges-grid' },
      ...ACHIEVEMENTS_CATALOG.map((b) => {
        const unlocked = achievements.includes(b.id);
        return el('div', { className: `badge-card ${unlocked ? 'unlocked' : ''}` },
          el('span', { className: 'badge-emoji', 'aria-hidden': 'true' }, b.emoji),
          el('div', {},
            el('strong', {}, `${b.name} ${unlocked ? '✓' : '🔒'}`),
            el('p', { className: 'muted', style: { margin: '4px 0 0', fontSize: '0.84rem' } }, b.conditionText)
          )
        );
      })
    );

    this.mainEl.replaceChildren(
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' } },
        el('h1', { style: { margin: 0 } }, '🏆 Hall of Shame'),
        el('a', { href: '#/', className: 'btn' }, '← Back to Arcade')
      ),
      statsGrid,
      el('section', { className: 'panel', style: { marginBottom: '24px' } },
        el('h2', {}, 'Personal Best Records'),
        table
      ),
      el('section', { className: 'panel' },
        el('h2', {}, `Achievement Badges (${achievements.length}/${ACHIEVEMENTS_CATALOG.length})`),
        badgesWrap
      )
    );
  }

  renderSettings() {
    const settings = this.storage.getSettings();

    const themeSelect = el('select', {
      className: 'select-input',
      id: 'setting-theme',
      onChange: (e) => {
        this.storage.updateSettings({ theme: e.target.value });
        this.applyPreferences();
        this.audio.click();
        this.announce(`Theme switched to ${e.target.value}`);
      }
    },
      el('option', { value: 'dark' }, 'Arcade Dark (Default)'),
      el('option', { value: 'light' }, 'Daylight Light')
    );
    themeSelect.value = settings.theme;

    const soundToggle = el('button', {
      type: 'button',
      className: `btn ${settings.soundEnabled ? 'btn-success' : ''}`,
      'aria-pressed': String(settings.soundEnabled),
      onClick: () => {
        const next = !this.storage.getSettings().soundEnabled;
        this.storage.updateSettings({ soundEnabled: next });
        soundToggle.textContent = next ? '🔊 Sound Effects: ON' : '🔇 Sound Effects: OFF (Muted)';
        soundToggle.className = `btn ${next ? 'btn-success' : ''}`;
        soundToggle.setAttribute('aria-pressed', String(next));
        if (next) this.audio.success();
      }
    }, settings.soundEnabled ? '🔊 Sound Effects: ON' : '🔇 Sound Effects: OFF (Muted)');

    const motionSelect = el('select', {
      className: 'select-input',
      id: 'setting-motion',
      onChange: (e) => {
        this.storage.updateSettings({ reducedMotion: e.target.value });
        this.applyPreferences();
        this.audio.click();
        this.announce(`Reduced motion set to ${e.target.value}`);
      }
    },
      el('option', { value: 'system' }, 'Follow System (Default)'),
      el('option', { value: 'on' }, 'Force ON (Disable animations)'),
      el('option', { value: 'off' }, 'Force OFF')
    );
    motionSelect.value = settings.reducedMotion;

    const openResetModal = () => {
      const backdrop = el('div', { className: 'modal-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'reset-modal-title' });
      const confirmBtn = el('button', {
        type: 'button',
        className: 'btn btn-danger',
        onClick: () => {
          this.storage.resetAll();
          this.applyPreferences();
          backdrop.remove();
          this.announce('All local saved data has been reset.');
          this.renderSettings();
        }
      }, 'Yes, Reset Everything');

      const cancelBtn = el('button', {
        type: 'button',
        className: 'btn',
        onClick: () => backdrop.remove()
      }, 'Cancel');

      const box = el('div', { className: 'modal-box' },
        el('h2', { id: 'reset-modal-title' }, 'Reset All Local Data?'),
        el('p', { className: 'muted' }, 'This will permanently erase your Hall of Shame stats, personal records, achievement badges, and preferences from this browser.'),
        el('div', { className: 'modal-actions' }, cancelBtn, confirmBtn)
      );
      backdrop.appendChild(box);
      document.body.appendChild(backdrop);
      cancelBtn.focus();
    };

    this.mainEl.replaceChildren(
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' } },
        el('h1', { style: { margin: 0 } }, '⚙️ Settings'),
        el('a', { href: '#/', className: 'btn' }, '← Back to Arcade')
      ),
      el('div', { className: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '640px' } },
        el('div', {},
          el('label', { for: 'setting-theme', style: { display: 'block', fontWeight: '700', marginBottom: '6px' } }, 'Theme'),
          themeSelect
        ),
        el('div', {},
          el('div', { style: { fontWeight: '700', marginBottom: '6px' } }, 'Audio Synth Effects'),
          soundToggle
        ),
        el('div', {},
          el('label', { for: 'setting-motion', style: { display: 'block', fontWeight: '700', marginBottom: '6px' } }, 'Reduced Motion'),
          motionSelect
        ),
        el('hr', { style: { width: '100%', border: 'none', borderTop: '1px solid var(--border-subtle)' } }),
        el('div', {},
          el('div', { style: { fontWeight: '700', marginBottom: '6px', color: 'var(--accent-danger)' } }, 'Reset Saved Data'),
          el('p', { className: 'muted', style: { fontSize: '0.9rem' } }, 'Clears LocalStorage key uselessWebsite:v1 after confirmation.'),
          el('button', { type: 'button', className: 'btn btn-danger', onClick: openResetModal }, 'Reset All Local Data')
        )
      )
    );
  }

  renderAbout() {
    this.mainEl.replaceChildren(
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' } },
        el('h1', { style: { margin: 0 } }, 'ℹ️ About & Privacy'),
        el('a', { href: '#/', className: 'btn' }, '← Back to Arcade')
      ),
      el('div', { className: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '720px' } },
        el('h2', {}, 'What is The Useless Website™?'),
        el('p', {}, 'A free, zero-backend, 100% client-side comedy arcade featuring 27 independent mini-games, harmless pranks, generators, quizzes, puzzles, and The Breakup Simulator.'),
        el('h2', {}, 'Privacy & Zero-Backend Guarantee'),
        el('p', { className: 'muted' }, 'Everything runs locally in your browser with zero external APIs, zero tracking cookies, zero accounts, and zero telemetry. Preferences, scores, and achievements are stored strictly in your browser LocalStorage (key: uselessWebsite:v1). Temporary inputs like nicknames in Life Rating are never saved.'),
        el('h2', {}, 'Honest Simulation & Accessibility'),
        el('p', { className: 'muted' }, 'All fake updates, loaders, and escape puzzles stay strictly inside the game stage and never block browser navigation or mimic OS alerts. Full keyboard navigation, ARIA live announcements, and Reduced Motion preferences are supported.')
      )
    );
  }
}
