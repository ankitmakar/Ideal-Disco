// Web Audio API synth beeps (muted by default, zero external audio assets)
class AudioService {
  constructor(storageService) {
    this.storage = storageService;
    this.ctx = null;
  }

  isEnabled() {
    return Boolean(this.storage.getSettings().soundEnabled);
  }

  getContext() {
    if (!this.isEnabled()) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq = 440, duration = 0.08, type = 'sine', volume = 0.08) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio blocks
    }
  }

  click() {
    this.playTone(520, 0.05, 'triangle', 0.06);
  }

  boop() {
    this.playTone(320, 0.07, 'sine', 0.06);
  }

  success() {
    this.playTone(587, 0.09, 'triangle', 0.07);
    setTimeout(() => this.playTone(880, 0.14, 'triangle', 0.07), 85);
  }

  fail() {
    this.playTone(220, 0.12, 'sawtooth', 0.05);
    setTimeout(() => this.playTone(165, 0.16, 'sawtooth', 0.05), 110);
  }
}

export function createAudio(storageService) {
  return new AudioService(storageService);
}
