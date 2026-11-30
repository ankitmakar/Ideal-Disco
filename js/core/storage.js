(function () {
  'use strict';

  var UW = window.UW;
  var STORAGE_KEY = 'uselessWebsite:v1';

  function defaultState() {
    return {
      version: 1,
      settings: {
        theme: 'dark',
        soundEnabled: false,
        reducedMotion: 'system',
        liteMode: 'auto'
      },
      records: {},
      achievements: [],
      stats: {
        gamesPlayed: 0,
        gamesCompleted: 0,
        totalPlaySeconds: 0,
        playCountsByGame: {}
      }
    };
  }

  function isPlainObj(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function isUnsafeKey(k) {
    return k === '__proto__' || k === 'constructor' || k === 'prototype';
  }

  function clampInt(val, min, max) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return null;
    var n = Math.round(val);
    if (n < min || n > max) return null;
    return n;
  }

  function sanitizeRecords(raw) {
    var out = {};
    if (!isPlainObj(raw)) return out;

    function pick(id) {
      return isPlainObj(raw[id]) ? raw[id] : null;
    }

    var r;
    if ((r = pick('brain-cell-destroyer'))) {
      var fc = clampInt(r.fewestClicks, 50, 100);
      if (fc !== null) out['brain-cell-destroyer'] = { fewestClicks: fc };
    }
    if ((r = pick('useless-button'))) {
      var lc = clampInt(r.lifetimeClicks, 0, 10000000);
      if (lc !== null) out['useless-button'] = { lifetimeClicks: lc };
    }
    if ((r = pick('button-escape'))) {
      var bh = clampInt(r.bestHits, 0, 500);
      if (bh !== null) out['button-escape'] = { bestHits: bh };
    }
    if ((r = pick('ghosted-simulator'))) {
      var ld = clampInt(r.lowestDrama, 0, 100);
      if (ld !== null) out['ghosted-simulator'] = { lowestDrama: ld };
    }
    if ((r = pick('reflex-test'))) {
      var bm = clampInt(r.bestMs, 80, 60000);
      if (bm !== null) out['reflex-test'] = { bestMs: bm };
    }
    if ((r = pick('rps-dumb-ai'))) {
      var mw = clampInt(r.matchesWon, 0, 100000);
      if (mw !== null) out['rps-dumb-ai'] = { matchesWon: mw };
    }
    if ((r = pick('clicker-simulator'))) {
      var bp = clampInt(r.bestPoints, 0, 1000);
      if (bp !== null) out['clicker-simulator'] = { bestPoints: bp };
    }
    if ((r = pick('whack-a-meme'))) {
      var ws = clampInt(r.bestScore, 0, 5000);
      if (ws !== null) out['whack-a-meme'] = { bestScore: ws };
    }
    if ((r = pick('memory-match'))) {
      var mm = clampInt(r.bestMoves, 8, 1000);
      var ms = clampInt(r.bestSeconds, 1, 3600);
      if (mm !== null || ms !== null) {
        out['memory-match'] = {};
        if (mm !== null) out['memory-match'].bestMoves = mm;
        if (ms !== null) out['memory-match'].bestSeconds = ms;
      }
    }
    if ((r = pick('tiny-maze')) && isPlainObj(r.bestMoves)) {
      var mz = {};
      var e = clampInt(r.bestMoves.easy, 12, 1000);
      var m = clampInt(r.bestMoves.medium, 24, 1000);
      var t = clampInt(r.bestMoves.twisty, 30, 1000);
      if (e !== null) mz.easy = e;
      if (m !== null) mz.medium = m;
      if (t !== null) mz.twisty = t;
      if (Object.keys(mz).length > 0) out['tiny-maze'] = { bestMoves: mz };
    }
    if ((r = pick('guess-the-number'))) {
      var fa = clampInt(r.fewestAttempts, 1, 500);
      if (fa !== null) out['guess-the-number'] = { fewestAttempts: fa };
    }
    if ((r = pick('typing-chaos'))) {
      var bw = clampInt(r.bestWpm, 0, 250);
      if (bw !== null) out['typing-chaos'] = { bestWpm: bw };
    }
    if ((r = pick('emoji-translation'))) {
      var es = clampInt(r.bestScore, 0, 1000);
      if (es !== null) out['emoji-translation'] = { bestScore: es };
    }
    if ((r = pick('escape-the-website'))) {
      var eb = clampInt(r.bestSeconds, 1, 7200);
      if (eb !== null) out['escape-the-website'] = { bestSeconds: eb };
    }
    if ((r = pick('breakup-simulator'))) {
      var bb = clampInt(r.bestBattery, 0, 100);
      var endings = Array.isArray(r.endingsUnlocked)
        ? r.endingsUnlocked.filter(function (x) { return typeof x === 'string' && x.length <= 40; }).slice(0, 7)
        : [];
      if (bb !== null || endings.length > 0) {
        out['breakup-simulator'] = { endingsUnlocked: endings };
        if (bb !== null) out['breakup-simulator'].bestBattery = bb;
      }
    }
    return out;
  }

  var VALID_ACHIEVEMENTS = {
    'first-victim': true,
    'brain-offline': true,
    'efficient-nonsense': true,
    'button-addict': true,
    'keyboard-ninja': true,
    'heartbreak-veteran': true,
    'clown-royalty': true,
    'speed-demon': true,
    'escape-artist': true,
    'arcade-tourist': true
  };

  function sanitize(raw) {
    var def = defaultState();
    if (!isPlainObj(raw) || raw.version !== 1) return def;

    var s = isPlainObj(raw.settings) ? raw.settings : {};
    def.settings.theme = s.theme === 'light' ? 'light' : 'dark';
    def.settings.soundEnabled = Boolean(s.soundEnabled);
    def.settings.reducedMotion = (s.reducedMotion === 'on' || s.reducedMotion === 'off') ? s.reducedMotion : 'system';
    def.settings.liteMode = (s.liteMode === 'on' || s.liteMode === 'off') ? s.liteMode : 'auto';

    def.records = sanitizeRecords(raw.records);

    if (Array.isArray(raw.achievements)) {
      var seen = {};
      for (var i = 0; i < raw.achievements.length; i += 1) {
        var id = raw.achievements[i];
        if (typeof id === 'string' &&
            Object.prototype.hasOwnProperty.call(VALID_ACHIEVEMENTS, id) &&
            !Object.prototype.hasOwnProperty.call(seen, id)) {
          seen[id] = true;
          def.achievements.push(id);
        }
      }
    }
    if (isPlainObj(raw.stats)) {
      var gp = clampInt(raw.stats.gamesPlayed, 0, 100000000);
      var gc = clampInt(raw.stats.gamesCompleted, 0, 100000000);
      var ps = clampInt(raw.stats.totalPlaySeconds, 0, 100000000);
      def.stats.gamesPlayed = gp !== null ? gp : 0;
      def.stats.gamesCompleted = gc !== null ? gc : 0;
      def.stats.totalPlaySeconds = ps !== null ? ps : 0;
      if (isPlainObj(raw.stats.playCountsByGame)) {
        var pKeys = Object.keys(raw.stats.playCountsByGame);
        for (var k = 0; k < pKeys.length; k += 1) {
          var pk = pKeys[k];
          if (!isUnsafeKey(pk)) {
            var cnt = clampInt(raw.stats.playCountsByGame[pk], 0, 1000000);
            if (cnt !== null) def.stats.playCountsByGame[pk] = cnt;
          }
        }
      }
    }
    return def;
  }

  var state = defaultState();
  var available = true;
  var warnedUnavailable = false;
  var writeTimer = null;

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state = defaultState();
        return;
      }
      state = sanitize(JSON.parse(raw));
    } catch (err) {
      available = false;
      state = defaultState();
    }
  }

  function flushWrite() {
    if (writeTimer) {
      window.clearTimeout(writeTimer);
      writeTimer = null;
    }
    try {
      var json = JSON.stringify(state);
      if (json.length > 20480) return;
      window.localStorage.setItem(STORAGE_KEY, json);
      available = true;
    } catch (err) {
      available = false;
      if (!warnedUnavailable && UW.toast) {
        warnedUnavailable = true;
        UW.toast('Storage unavailable', "Records won't be saved in this browser session.", '💾');
      }
    }
  }

  function scheduleWrite() {
    if (writeTimer) return;
    writeTimer = window.setTimeout(flushWrite, 500);
  }

  function get(path, fallback) {
    if (!path) return state;
    var parts = String(path).split('.');
    var cur = state;
    for (var i = 0; i < parts.length; i += 1) {
      var seg = parts[i];
      if (isUnsafeKey(seg) || !cur || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, seg)) {
        return fallback;
      }
      cur = cur[seg];
    }
    return cur === undefined ? fallback : cur;
  }

  function set(path, value) {
    var parts = String(path).split('.');
    for (var p = 0; p < parts.length; p += 1) {
      if (isUnsafeKey(parts[p])) return value;
    }
    var cur = state;
    for (var i = 0; i < parts.length - 1; i += 1) {
      var k = parts[i];
      if (!isPlainObj(cur[k])) cur[k] = {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
    scheduleWrite();
    return value;
  }

  function update(path, fn) {
    var prev = get(path, undefined);
    var next = fn(prev);
    return set(path, next);
  }

  function reset() {
    if (writeTimer) {
      window.clearTimeout(writeTimer);
      writeTimer = null;
    }
    state = defaultState();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      available = false;
    }
    flushWrite();
  }

  load();
  window.addEventListener('pagehide', flushWrite);

  UW.storage = {
    KEY: STORAGE_KEY,
    get: get,
    set: set,
    update: update,
    reset: reset,
    flush: flushWrite,
    isAvailable: function () { return available; },
    getState: function () { return state; }
  };
})();
