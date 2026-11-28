// Entry point: loads preferences, initializes services, controller, and hash router
import { storage } from './storage.js';
import { createAudio } from './audio.js';
import { createAchievementsService } from './achievements.js';
import { GameController } from './game-controller.js';
import { Router } from './router.js';

function announce(message) {
  const region = document.getElementById('aria-announcer');
  if (!region) return;
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

function applyPreferences() {
  const settings = storage.getSettings();
  document.documentElement.setAttribute('data-theme', settings.theme);

  document.body.classList.remove('reduced-motion', 'motion-force-off');
  if (settings.reducedMotion === 'on') {
    document.body.classList.add('reduced-motion');
  } else if (settings.reducedMotion === 'off') {
    document.body.classList.add('motion-force-off');
  }
}

function boot() {
  applyPreferences();

  const mainEl = document.getElementById('app-main');
  const audio = createAudio(storage);
  const achievements = createAchievementsService(storage, announce);
  const controller = new GameController({
    storage,
    audio,
    achievements,
    announce
  });

  const router = new Router({
    mainEl,
    controller,
    storage,
    audio,
    applyPreferences,
    announce
  });

  router.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
