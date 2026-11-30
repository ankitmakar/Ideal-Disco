(function () {
  'use strict';

  var UW = window.UW;

  function showManualBox(text, hostEl) {
    if (!hostEl) return;
    var existing = hostEl.querySelector('.clipboard-fallback');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var area = UW.el('textarea', {
      readOnly: true,
      'aria-label': 'Copyable text',
      value: text
    });
    area.value = text;

    var wrap = UW.el('div', { className: 'clipboard-fallback' },
      UW.el('span', { className: 'muted', text: 'Press Ctrl+C / Cmd+C to copy:' }),
      area
    );
    hostEl.appendChild(wrap);
    area.focus();
    area.select();
  }

  function share(text, hostEl, statusEl) {
    if (!text) return Promise.resolve('manual');

    if (navigator.share && typeof navigator.share === 'function') {
      return navigator.share({ text: text }).then(function () {
        if (statusEl) statusEl.textContent = 'Shared!';
        return 'shared';
      }).catch(function () {
        return tryClipboard(text, hostEl, statusEl);
      });
    }
    return tryClipboard(text, hostEl, statusEl);
  }

  function tryClipboard(text, hostEl, statusEl) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () {
        if (statusEl) statusEl.textContent = 'Copied to clipboard!';
        return 'copied';
      }).catch(function () {
        showManualBox(text, hostEl);
        if (statusEl) statusEl.textContent = 'Press Ctrl+C / Cmd+C to copy.';
        return 'manual';
      });
    }
    showManualBox(text, hostEl);
    if (statusEl) statusEl.textContent = 'Press Ctrl+C / Cmd+C to copy.';
    return Promise.resolve('manual');
  }

  UW.share = {
    share: share,
    copy: tryClipboard
  };
})();
