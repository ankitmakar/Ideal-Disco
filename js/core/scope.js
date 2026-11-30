(function () {
  'use strict';

  var UW = window.UW;

  function createScope() {
    var disposed = false;
    var listeners = [];
    var timers = {};
    var nextId = 1;

    function checkActive() {
      return !disposed;
    }

    function on(target, type, fn, opts) {
      if (!checkActive() || !target || typeof target.addEventListener !== 'function') return function () {};
      target.addEventListener(type, fn, opts);
      var entry = { target: target, type: type, fn: fn, opts: opts };
      listeners.push(entry);
      return function () {
        if (target && typeof target.removeEventListener === 'function') {
          target.removeEventListener(type, fn, opts);
        }
      };
    }

    function timeout(fn, ms) {
      if (!checkActive()) return 0;
      var id = nextId++;
      var nativeId = window.setTimeout(function () {
        delete timers[id];
        if (!disposed) fn();
      }, ms);
      timers[id] = { kind: 'timeout', nativeId: nativeId };
      return id;
    }

    function interval(fn, ms) {
      if (!checkActive()) return 0;
      var id = nextId++;
      var nativeId = window.setInterval(function () {
        if (!disposed) fn();
      }, ms);
      timers[id] = { kind: 'interval', nativeId: nativeId };
      return id;
    }

    function raf(fn) {
      if (!checkActive()) return 0;
      var id = nextId++;
      var lastTs = performance.now();
      var entry = { kind: 'raf', nativeId: 0, active: true };
      timers[id] = entry;

      function tick(now) {
        if (disposed || !entry.active) return;
        var dt = Math.min(100, Math.max(0, now - lastTs));
        lastTs = now;
        fn(dt, now);
        if (!disposed && entry.active) {
          entry.nativeId = window.requestAnimationFrame(tick);
        }
      }

      entry.nativeId = window.requestAnimationFrame(tick);
      return id;
    }

    function clear(id) {
      var entry = timers[id];
      if (!entry) return;
      delete timers[id];
      if (entry.kind === 'timeout') {
        window.clearTimeout(entry.nativeId);
      } else if (entry.kind === 'interval') {
        window.clearInterval(entry.nativeId);
      } else if (entry.kind === 'raf') {
        entry.active = false;
        window.cancelAnimationFrame(entry.nativeId);
      }
    }

    function clearAll() {
      var keys = Object.keys(timers);
      for (var i = 0; i < keys.length; i += 1) {
        clear(Number(keys[i]));
      }
      for (var j = 0; j < listeners.length; j += 1) {
        var l = listeners[j];
        if (l.target && typeof l.target.removeEventListener === 'function') {
          l.target.removeEventListener(l.type, l.fn, l.opts);
        }
      }
      listeners = [];
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      clearAll();
    }

    return {
      on: on,
      timeout: timeout,
      interval: interval,
      raf: raf,
      clear: clear,
      clearAll: clearAll,
      dispose: dispose,
      isDisposed: function () { return disposed; }
    };
  }

  UW.createScope = createScope;
})();
