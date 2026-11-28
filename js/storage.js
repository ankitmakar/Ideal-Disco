// Safe LocalStorage wrapper with schema validation and in-memory fallback
export const STORAGE_KEY = 'uselessWebsite:v1';

export function createDefaultState() {
  return {
    version: 1,
    settings: {
      theme: 'dark',
      soundEnabled: false,
      reducedMotion: 'system'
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

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sanitizeState(raw) {
  const def = createDefaultState();
  if (!isPlainObject(raw) || raw.version !== 1) {
    return def;
  }

  const settings = isPlainObject(raw.settings) ? raw.settings : {};
  const theme = settings.theme === 'light' ? 'light' : 'dark';
  const soundEnabled = Boolean(settings.soundEnabled);
  const reducedMotion = ['system', 'on', 'off'].includes(settings.reducedMotion)
    ? settings.reducedMotion
    : 'system';

  const records = isPlainObject(raw.records) ? { ...raw.records } : {};
  const achievements = Array.isArray(raw.achievements)
    ? [...new Set(raw.achievements.filter((a) => typeof a === 'string'))]
    : [];

  const rawStats = isPlainObject(raw.stats) ? raw.stats : {};
  const playCountsByGame = isPlainObject(rawStats.playCountsByGame)
    ? { ...rawStats.playCountsByGame }
    : {};

  return {
    version: 1,
    settings: { theme, soundEnabled, reducedMotion },
    records,
    achievements,
    stats: {
      gamesPlayed: Number.isFinite(rawStats.gamesPlayed) ? Math.max(0, rawStats.gamesPlayed) : 0,
      gamesCompleted: Number.isFinite(rawStats.gamesCompleted) ? Math.max(0, rawStats.gamesCompleted) : 0,
      totalPlaySeconds: Number.isFinite(rawStats.totalPlaySeconds) ? Math.max(0, rawStats.totalPlaySeconds) : 0,
      playCountsByGame
    }
  };
}

class StorageService {
  constructor() {
    this.memoryState = createDefaultState();
    this.storageAvailable = true;
    this.state = this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.memoryState = createDefaultState();
        return this.memoryState;
      }
      const parsed = JSON.parse(raw);
      this.memoryState = sanitizeState(parsed);
      return this.memoryState;
    } catch {
      this.storageAvailable = false;
      this.memoryState = createDefaultState();
      return this.memoryState;
    }
  }

  save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      this.storageAvailable = true;
    } catch {
      this.storageAvailable = false;
    }
  }

  getState() {
    return this.state;
  }

  getSettings() {
    return { ...this.state.settings };
  }

  updateSettings(partial) {
    this.state.settings = sanitizeState({
      version: 1,
      settings: { ...this.state.settings, ...partial }
    }).settings;
    this.save();
    return this.getSettings();
  }

  getRecord(gameId) {
    return this.state.records[gameId] ? { ...this.state.records[gameId] } : {};
  }

  updateRecord(gameId, updater) {
    const current = this.getRecord(gameId);
    const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
    this.state.records[gameId] = next;
    this.save();
    return { ...next };
  }

  recordGameStart(gameId) {
    this.state.stats.gamesPlayed += 1;
    const prev = this.state.stats.playCountsByGame[gameId] || 0;
    this.state.stats.playCountsByGame[gameId] = prev + 1;
    this.save();
  }

  recordGameComplete(elapsedSeconds = 0) {
    this.state.stats.gamesCompleted += 1;
    if (Number.isFinite(elapsedSeconds) && elapsedSeconds > 0) {
      this.state.stats.totalPlaySeconds += Math.round(elapsedSeconds);
    }
    this.save();
  }

  addPlaySeconds(seconds) {
    if (Number.isFinite(seconds) && seconds > 0) {
      this.state.stats.totalPlaySeconds += Math.round(seconds);
      this.save();
    }
  }

  unlockAchievement(badgeId) {
    if (!this.state.achievements.includes(badgeId)) {
      this.state.achievements.push(badgeId);
      this.save();
      return true;
    }
    return false;
  }

  resetAll() {
    this.state = createDefaultState();
    this.memoryState = this.state;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // In-memory fallback already reset
    }
    this.save();
  }
}

export const storage = new StorageService();
