(function () {
  'use strict';

  var UW = window.UW;

  UW.views.renderHall = function (mainEl) {
    var el = UW.el;
    var state = UW.storage.getState();
    var stats = state.stats;
    var unlocked = state.achievements || [];
    var games = UW.registry.GAMES;

    var mostPlayed = 'None yet';
    var topCount = 0;
    var playMap = stats.playCountsByGame || {};
    var keys = Object.keys(playMap);
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      if (playMap[k] > topCount) {
        topCount = playMap[k];
        var meta = UW.registry.getById(k);
        mostPlayed = (meta ? meta.title : k) + ' (' + topCount + ')';
      }
    }

    var statsGrid = el('section', { className: 'stats-grid', 'aria-label': 'Play statistics' },
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value', text: String(stats.gamesPlayed || 0) }),
        el('div', { className: 'stat-label', text: 'Games Played' })
      ),
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value', text: String(stats.gamesCompleted || 0) }),
        el('div', { className: 'stat-label', text: 'Games Completed' })
      ),
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value', text: UW.formatDuration(stats.totalPlaySeconds || 0) }),
        el('div', { className: 'stat-label', text: 'Pretend Time Wasted (mm:ss)' })
      ),
      el('div', { className: 'stat-card' },
        el('div', { className: 'stat-value', text: mostPlayed }),
        el('div', { className: 'stat-label', text: 'Most Played Game' })
      )
    );

    var recordRows = [];
    for (var j = 0; j < games.length; j += 1) {
      var g = games[j];
      var summary = UW.registry.getRecordSummary(g);
      if (summary) {
        recordRows.push(el('tr', {},
          el('td', { text: g.emoji + ' ' + g.title }),
          el('td', { className: 'mono', text: summary })
        ));
      }
    }

    var recordsSection = el('section', { className: 'panel' },
      el('h2', { text: 'Personal Bests' }),
      recordRows.length > 0
        ? el('table', { className: 'data-table' },
            el('thead', {}, el('tr', {}, el('th', { text: 'Game' }), el('th', { text: 'Best Record' }))),
            el('tbody', {}, recordRows)
          )
        : el('p', { className: 'muted', text: 'No records yet — play a timed or scored game to claim your spot!' })
    );

    var badges = UW.achievements.CATALOG.map(function (b) {
      var has = unlocked.indexOf(b.id) !== -1;
      return el('div', { className: has ? 'badge-card unlocked' : 'badge-card' },
        el('span', { className: 'badge-emoji', 'aria-hidden': 'true', text: has ? b.emoji : '🔒' }),
        el('div', {},
          el('strong', { text: has ? (b.name + ' ✓') : '🔒 ???' }),
          el('p', { className: 'muted', text: b.condition })
        )
      );
    });

    var badgesSection = el('section', { className: 'panel' },
      el('h2', { text: 'Achievement Badges (' + unlocked.length + '/' + UW.achievements.CATALOG.length + ')' }),
      el('div', { className: 'badges-grid' }, badges)
    );

    mainEl.replaceChildren(
      el('div', { className: 'game-shell-top' },
        el('h1', { text: '🏆 Hall of Shame' }),
        el('a', { href: '#/', className: 'btn', text: '← Back to Arcade' })
      ),
      statsGrid,
      recordsSection,
      badgesSection
    );
  };
})();
