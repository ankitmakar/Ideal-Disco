(function () {
  'use strict';

  var UW = window.UW;
  var supported = true;

  function detectSupport() {
    try {
      var canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      var ctx = canvas.getContext('2d');
      if (!ctx) return true;
      ctx.textBaseline = 'top';
      ctx.font = '14px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText('🧠', 0, 0);
      var data = ctx.getImageData(0, 0, 16, 16).data;
      var nonZero = 0;
      var hasColor = false;
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 0) {
          nonZero += 1;
          if (Math.abs(data[i] - data[i + 1]) > 8 || Math.abs(data[i + 1] - data[i + 2]) > 8) {
            hasColor = true;
          }
        }
      }
      return nonZero > 4 && hasColor;
    } catch (err) {
      return true;
    }
  }

  function init() {
    supported = detectSupport();
    if (!supported) {
      document.body.classList.add('no-emoji');
    }
  }

  function span(char, label, fallback, className) {
    var attrs = {
      className: className ? ('emoji ' + className) : 'emoji',
      'data-fallback': fallback || ''
    };
    if (label) {
      attrs.role = 'img';
      attrs['aria-label'] = label;
    } else {
      attrs['aria-hidden'] = 'true';
    }
    return UW.el('span', attrs, char);
  }

  UW.emoji = {
    init: init,
    isSupported: function () { return supported; },
    span: span
  };
})();
