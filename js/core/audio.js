(function () {
  'use strict';

  var UW = window.UW;
  var ctx = null;
  var master = null;
  var liveOscillators = 0;

  function isEnabled() {
    return Boolean(UW.storage.get('settings.soundEnabled', false));
  }

  function setEnabled(bool) {
    UW.storage.set('settings.soundEnabled', Boolean(bool));
    UW.storage.flush();
    if (!bool) suspend();
  }

  function ensureContext() {
    if (!isEnabled()) return null;
    try {
      if (!ctx) {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = 0.15; // <= 0.2 per S9
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    } catch (err) {
      return null;
    }
  }

  function tone(freq, ms, type, delaySec) {
    var c = ensureContext();
    if (!c || !master || liveOscillators >= 8) return;
    try {
      var dur = Math.min(0.25, Math.max(0.015, ms / 1000));
      var startAt = c.currentTime + (delaySec || 0);
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      g.gain.setValueAtTime(0.8, startAt);
      g.gain.exponentialRampToValueAtTime(0.001, startAt + dur);
      osc.connect(g);
      g.connect(master);
      liveOscillators += 1;
      osc.onended = function () {
        liveOscillators = Math.max(0, liveOscillators - 1);
      };
      osc.start(startAt);
      osc.stop(startAt + dur);
    } catch (err) {
      // ignore audio errors
    }
  }

  function play(cue) {
    if (!isEnabled()) return;
    if (cue === 'tap') {
      tone(800, 40, 'square', 0);
    } else if (cue === 'win') {
      tone(523, 80, 'triangle', 0);
      tone(659, 80, 'triangle', 0.085);
      tone(784, 90, 'triangle', 0.17);
    } else if (cue === 'lose') {
      tone(200, 200, 'triangle', 0);
    } else if (cue === 'tick') {
      tone(1000, 20, 'square', 0);
    } else if (cue === 'error') {
      tone(150, 120, 'sawtooth', 0);
    } else if (cue === 'unlock') {
      var c = ensureContext();
      if (!c || !master || liveOscillators >= 8) return;
      try {
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, c.currentTime);
        osc.frequency.linearRampToValueAtTime(1320, c.currentTime + 0.15);
        g.gain.setValueAtTime(0.7, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);
        osc.connect(g);
        g.connect(master);
        liveOscillators += 1;
        osc.onended = function () {
          liveOscillators = Math.max(0, liveOscillators - 1);
        };
        osc.start();
        osc.stop(c.currentTime + 0.15);
      } catch (err) {
        // ignore
      }
    }
  }

  function suspend() {
    if (ctx && ctx.state === 'running') {
      ctx.suspend().catch(function () {});
    }
  }

  UW.audio = {
    play: play,
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    suspend: suspend
  };
})();
