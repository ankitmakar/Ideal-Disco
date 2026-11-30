(function () {
  'use strict';

  var UW = window.UW;
  var activeChip = 'All';
  var searchQuery = '';

  UW.views.renderHome = function (mainEl) {
    var el = UW.el;
    var games = UW.registry.GAMES;
    var chips = UW.registry.CHIPS;

    var playHeroBtn = el('a', {
      href: '#/game/breakup-simulator',
      className: 'btn btn-romance btn-lg',
      text: '💔 Play Breakup Simulator'
    });
    playHeroBtn.addEventListener('click', function () { UW.audio.play('tap'); });

    var randomBtn = el('button', {
      type: 'button',
      className: 'btn btn-primary btn-lg',
      text: '🎲 Random Game'
    });
    randomBtn.addEventListener('click', function () {
      UW.audio.play('tap');
      var pick = games[Math.floor(Math.random() * games.length)];
      window.location.hash = '#/game/' + pick.id;
    });

    var hero = el('section', { className: 'hero-spotlight', 'aria-labelledby': 'hero-heading' },
      el('div', {},
        el('div', { className: 'hero-kicker', text: 'FLAGSHIP FEATURE · 10 SCENARIOS · 7 ENDINGS' }),
        el('h1', { id: 'hero-heading', text: 'The Breakup Simulator' }),
        el('p', { className: 'hero-desc', text: 'Survive 10 dangerous relationship texts from Sam, protect your Relationship Battery (0–100%), and avoid your Biggest Mistake.' }),
        el('div', { className: 'hero-actions' }, playHeroBtn, randomBtn)
      ),
      el('div', { className: 'hero-preview', 'aria-hidden': 'true' },
        el('div', { className: 'hero-preview-bar' },
          el('span', { text: 'Sam 💬 · typing...' }),
          el('span', { className: 'mono', text: '🔋 82%' })
        ),
        el('div', { className: 'msg-bubble msg-incoming', text: '“We need to talk.”' }),
        el('div', { className: 'msg-bubble msg-outgoing', text: '[Send a GIF of a possum screaming]' }),
        el('div', { className: 'msg-bubble msg-system', text: '-18% · The possum did not de-escalate the situation.' })
      )
    );

    var chipsWrap = el('div', { className: 'filter-chips', role: 'group', 'aria-label': 'Filter games by category' });
    var grid = el('div', { className: 'games-grid', id: 'games-grid' });

    var searchInput = el('input', {
      type: 'search',
      className: 'search-input',
      maxlength: '64',
      placeholder: 'Search 27 games...',
      'aria-label': 'Search 27 mini-games',
      autocomplete: 'off',
      value: searchQuery
    });

    function renderChips() {
      chipsWrap.replaceChildren();
      for (var i = 0; i < chips.length; i += 1) {
        (function (chipName) {
          var isSelected = activeChip === chipName;
          var btn = el('button', {
            type: 'button',
            className: isSelected ? 'chip active' : 'chip',
            'aria-pressed': String(isSelected),
            text: chipName
          });
          btn.addEventListener('click', function () {
            UW.audio.play('tap');
            activeChip = chipName;
            renderChips();
            renderGrid();
          });
          chipsWrap.appendChild(btn);
        })(chips[i]);
      }
    }

    function renderGrid() {
      var q = searchQuery.trim().toLowerCase();
      var matches = [];
      for (var i = 0; i < games.length; i += 1) {
        var g = games[i];
        var chipOk = activeChip === 'All' || g.chip === activeChip;
        var qOk = !q ||
          g.title.toLowerCase().indexOf(q) !== -1 ||
          g.category.toLowerCase().indexOf(q) !== -1 ||
          g.blurb.toLowerCase().indexOf(q) !== -1;
        if (chipOk && qOk) matches.push(g);
      }

      grid.replaceChildren();
      if (matches.length === 0) {
        var clearBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Show All 27 Games' });
        clearBtn.addEventListener('click', function () {
          activeChip = 'All';
          searchQuery = '';
          searchInput.value = '';
          renderChips();
          renderGrid();
        });
        grid.appendChild(
          el('div', { className: 'panel' },
            el('p', { className: 'muted', text: 'No games found 🙈' }),
            clearBtn
          )
        );
        return;
      }

      for (var j = 0; j < matches.length; j += 1) {
        var item = matches[j];
        var recText = UW.registry.getRecordSummary(item);
        var card = el('a', {
          href: '#/game/' + item.id,
          className: item.featured ? 'game-card game-card-featured' : 'game-card',
          dataset: { accent: item.accent }
        },
          el('div', { className: 'game-card-top' },
            UW.emoji.span(item.emoji, null, '[' + item.num + ']', 'game-card-icon'),
            el('span', { className: 'game-card-num', text: 'NO. ' + item.num })
          ),
          el('h2', { className: 'game-card-title', text: item.title }),
          el('p', { className: 'game-card-desc', text: item.blurb }),
          el('div', { className: 'game-card-meta' },
            el('span', { className: 'category-pill', text: item.category }),
            el('span', { className: 'category-pill', text: '⏱ ' + item.minutes }),
            recText ? el('span', { className: 'record-pill', text: '🏆 ' + recText }) : null
          )
        );
        card.addEventListener('click', function () { UW.audio.play('tap'); });
        grid.appendChild(card);
      }
    }

    searchInput.addEventListener('input', function (e) {
      searchQuery = String(e.target.value || '').slice(0, 64);
      if (e.target.value !== searchQuery) e.target.value = searchQuery;
      renderGrid();
    });

    var toolbar = el('div', { className: 'catalog-toolbar' },
      chipsWrap,
      el('div', { className: 'search-wrap' }, searchInput)
    );

    renderChips();
    renderGrid();
    mainEl.replaceChildren(hero, toolbar, grid);
  };
})();
