(function () {
  'use strict';

  var UW = window.UW;

  function createRouter(mainEl, controller) {
    var menuBtn = document.getElementById('nav-menu-btn');
    var navEl = document.getElementById('site-nav');

    if (menuBtn && navEl) {
      menuBtn.addEventListener('click', function () {
        var open = navEl.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      navEl.addEventListener('click', function () {
        navEl.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    }

    function setActiveNav(routeName) {
      var links = document.querySelectorAll('.nav-link');
      for (var i = 0; i < links.length; i += 1) {
        var isMatch = links[i].dataset.route === routeName;
        links[i].classList.toggle('active', isMatch);
        if (isMatch) {
          links[i].setAttribute('aria-current', 'page');
        } else {
          links[i].removeAttribute('aria-current');
        }
      }
    }

    function handleRoute() {
      UW.safety.clearCrashFlag();
      controller.destroyCurrent();

      var hash = window.location.hash || '#/';
      var path = hash.replace(/^#/, '');

      if (path === '/' || path === '') {
        setActiveNav('home');
        UW.views.renderHome(mainEl);
        return;
      }

      if (path.indexOf('/game/') === 0) {
        var gameId = '';
        try {
          gameId = decodeURIComponent(path.slice('/game/'.length));
        } catch (err) {
          window.location.hash = '#/';
          if (UW.toast) UW.toast('Lost in the Arcade', 'That page wandered off.', '🧭');
          return;
        }
        setActiveNav('home');
        controller.mountGame(gameId, mainEl);
        return;
      }

      if (path === '/hall-of-shame') {
        setActiveNav('hall-of-shame');
        UW.views.renderHall(mainEl);
        return;
      }

      if (path === '/settings') {
        setActiveNav('settings');
        UW.views.renderSettings(mainEl);
        return;
      }

      if (path === '/about') {
        setActiveNav('about');
        UW.views.renderAbout(mainEl);
        return;
      }

      // Unknown hash -> redirect to #/ with toast (§8.1)
      window.location.hash = '#/';
      if (UW.toast) UW.toast('Lost in the Arcade', 'That page wandered off.', '🧭');
    }

    function start() {
      window.addEventListener('hashchange', handleRoute);
      handleRoute();
    }

    return {
      start: start,
      handleRoute: handleRoute
    };
  }

  UW.createRouter = createRouter;
})();
