(function () {
  'use strict';

  var UW = window.UW;

  UW.views.renderAbout = function (mainEl) {
    var el = UW.el;
    mainEl.replaceChildren(
      el('div', { className: 'game-shell-top' },
        el('h1', { text: 'ℹ️ About & Privacy' }),
        el('a', { href: '#/', className: 'btn', text: '← Back to Arcade' })
      ),
      el('div', { className: 'panel' },
        el('h2', { text: 'What is The Useless Website™?' }),
        el('p', { text: 'A zero-backend, 100% client-side comedy arcade with 27 independent mini-games, harmless pranks, generators, quizzes, puzzles, and The Breakup Simulator.' }),
        el('h2', { text: '100% Offline, Zero Data Leaves Your Device' }),
        el('p', { className: 'muted', text: 'There are no servers, accounts, analytics, ads, external fonts, or tracking cookies. Your preferences, personal bests, and badges live solely in your browser LocalStorage under uselessWebsite:v1. Temporary nicknames or typed answers are never saved.' }),
        el('h2', { text: 'How to Clear Data' }),
        el('p', { className: 'muted', text: 'Open Settings and click "Reset All Local Data", or clear site data in your browser settings.' }),
        el('h2', { text: 'Credits & License' }),
        el('p', { className: 'muted', text: 'Built with vanilla HTML5, CSS3, ES2020 JavaScript, Web Audio API synth tones, inline SVGs, and standard Unicode 11.0 emoji. Licensed under the MIT License.' })
      )
    );
  };
})();
