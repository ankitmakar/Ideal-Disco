(function () {
  'use strict';

  var UW = window.UW;

  UW.views.renderSettings = function (mainEl) {
    var el = UW.el;
    var settings = UW.storage.get('settings', {});

    var themeSelect = el('select', { className: 'select-input', id: 'setting-theme' },
      el('option', { value: 'dark', text: 'Arcade Dark (Default)' }),
      el('option', { value: 'light', text: 'Daylight Light' })
    );
    themeSelect.value = settings.theme === 'light' ? 'light' : 'dark';
    themeSelect.addEventListener('change', function (e) {
      UW.storage.set('settings.theme', e.target.value);
      UW.storage.flush();
      UW.settings.apply();
      UW.audio.play('tap');
      UW.announce('Theme set to ' + e.target.value);
    });

    var soundBtn = el('button', {
      type: 'button',
      className: settings.soundEnabled ? 'btn btn-success' : 'btn',
      'aria-pressed': String(Boolean(settings.soundEnabled)),
      text: settings.soundEnabled ? '🔊 Sound Effects: ON' : '🔇 Sound Effects: OFF (Muted)'
    });
    soundBtn.addEventListener('click', function () {
      var next = !UW.audio.isEnabled();
      UW.audio.setEnabled(next);
      soundBtn.textContent = next ? '🔊 Sound Effects: ON' : '🔇 Sound Effects: OFF (Muted)';
      soundBtn.className = next ? 'btn btn-success' : 'btn';
      soundBtn.setAttribute('aria-pressed', String(next));
      if (next) UW.audio.play('win');
    });

    var motionSelect = el('select', { className: 'select-input', id: 'setting-motion' },
      el('option', { value: 'system', text: 'Follow System (Default)' }),
      el('option', { value: 'on', text: 'Force On (Disable animations)' }),
      el('option', { value: 'off', text: 'Force Off' })
    );
    motionSelect.value = settings.reducedMotion || 'system';
    motionSelect.addEventListener('change', function (e) {
      UW.storage.set('settings.reducedMotion', e.target.value);
      UW.storage.flush();
      UW.settings.apply();
      UW.audio.play('tap');
      UW.announce('Reduced motion set to ' + e.target.value);
    });

    var liteSelect = el('select', { className: 'select-input', id: 'setting-lite' },
      el('option', { value: 'auto', text: 'Auto (Default)' }),
      el('option', { value: 'on', text: 'Force On' }),
      el('option', { value: 'off', text: 'Force Off' })
    );
    liteSelect.value = settings.liteMode || 'auto';
    liteSelect.addEventListener('change', function (e) {
      UW.storage.set('settings.liteMode', e.target.value);
      UW.storage.flush();
      UW.settings.apply();
      UW.audio.play('tap');
      UW.announce('Lite Mode set to ' + e.target.value);
    });

    var resetBtn = el('button', { type: 'button', className: 'btn btn-danger', text: 'Reset All Local Data' });
    resetBtn.addEventListener('click', function () {
      var prevFocus = document.activeElement;
      var cancelBtn = el('button', { type: 'button', className: 'btn', text: 'Cancel' });
      var confirmBtn = el('button', { type: 'button', className: 'btn btn-danger', text: 'Yes, Reset Everything' });
      var backdrop = el('div', {
        className: 'modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'reset-title'
      },
        el('div', { className: 'modal-box' },
          el('h2', { id: 'reset-title', text: 'Reset All Local Data?' }),
          el('p', { className: 'muted', text: 'This clears your Hall of Shame stats, personal bests, badges, and settings from this browser.' }),
          el('div', { className: 'modal-actions' }, cancelBtn, confirmBtn)
        )
      );

      function closeModal() {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
      }

      backdrop.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          closeModal();
        } else if (ev.key === 'Tab') {
          if (document.activeElement === cancelBtn) {
            ev.preventDefault();
            confirmBtn.focus();
          } else {
            ev.preventDefault();
            cancelBtn.focus();
          }
        }
      });

      cancelBtn.addEventListener('click', closeModal);
      confirmBtn.addEventListener('click', function () {
        UW.storage.reset();
        UW.settings.apply();
        closeModal();
        UW.announce('All saved local data has been reset.');
        UW.views.renderSettings(mainEl);
      });

      document.body.appendChild(backdrop);
      cancelBtn.focus();
    });

    mainEl.replaceChildren(
      el('div', { className: 'game-shell-top' },
        el('h1', { text: '⚙️ Settings' }),
        el('a', { href: '#/', className: 'btn', text: '← Back to Arcade' })
      ),
      el('div', { className: 'panel' },
        el('p', {},
          el('label', { for: 'setting-theme', text: 'Theme: ' }),
          themeSelect
        ),
        el('p', {},
          el('span', { text: 'Audio Synth: ' }),
          soundBtn
        ),
        el('p', {},
          el('label', { for: 'setting-motion', text: 'Reduced Motion: ' }),
          motionSelect
        ),
        el('p', {},
          el('label', { for: 'setting-lite', text: 'Lite Mode: ' }),
          liteSelect
        ),
        el('hr'),
        el('p', { className: 'muted', text: 'LocalStorage key: uselessWebsite:v1. Clearing removes all local records.' }),
        resetBtn
      )
    );
  };
})();
