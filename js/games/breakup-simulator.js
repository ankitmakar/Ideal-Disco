// Game 14: The Breakup Simulator (Featured Flagship Game)
import { el } from '../ui-helpers.js';
import { BREAKUP_SCENARIOS, resolveBreakupEnding } from '../data/breakup-scenarios.js';

export default {
  id: 'breakup-simulator',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.battery = 100;
    this.scenarioIndex = 0;
    this.flags = [];
    this.history = [];
    this.biggestMistake = null;
    this.ending = null;
    this.renderIdle();
  },

  renderIdle() {
    if (!this.container) return;
    const rec = this.services.storage.getRecord(this.id);
    const unlockedCount = (rec.endingsUnlocked || []).length;

    this.container.replaceChildren(
      el('div', { className: 'game-intro' },
        el('div', { style: { fontSize: '3.2rem' }, 'aria-hidden': 'true' }, '💔'),
        el('h2', {}, 'The Breakup Simulator'),
        el('p', { className: 'muted' }, 'Survive 10 chaotic relationship text scenarios. Keep your Relationship Battery alive, watch your story flags, and dodge your Biggest Mistake!'),
        rec.bestBattery !== undefined
          ? el('p', { className: 'category-pill' }, `Best Battery: ${rec.bestBattery}% • Endings Unlocked: ${unlockedCount}/7`)
          : null,
        el('button', {
          type: 'button',
          className: 'btn btn-romance btn-lg',
          onClick: () => this.start()
        }, 'Start Texting')
      )
    );
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    this.battery = 100;
    this.scenarioIndex = 0;
    this.flags = [];
    this.history = [];
    this.biggestMistake = null;
    this.ending = null;
    this.services.onStart();
    this.services.audio.click();
    this.renderScenario();
  },

  pickChoice(choice) {
    if (this.state !== 'playing') return;
    const scenario = BREAKUP_SCENARIOS[this.scenarioIndex];

    this.battery = Math.max(0, Math.min(100, this.battery + choice.change));
    this.flags.push(choice.flag);
    this.history.push({
      incoming: scenario.incoming,
      choiceText: choice.text,
      change: choice.change,
      feedback: choice.feedback
    });

    if (choice.change < 0) {
      if (!this.biggestMistake || choice.change < this.biggestMistake.change) {
        this.biggestMistake = {
          scenarioId: scenario.id,
          choiceText: choice.text,
          change: choice.change,
          feedback: choice.feedback
        };
      }
    }

    if (choice.change >= 0) {
      this.services.audio.success();
    } else {
      this.services.audio.boop();
    }

    this.services.announce(`Battery ${this.battery}%. ${choice.feedback}`);
    this.scenarioIndex += 1;

    if (this.scenarioIndex >= BREAKUP_SCENARIOS.length) {
      this.finish();
    } else {
      this.renderScenario();
    }
  },

  renderScenario() {
    if (!this.container) return;
    const scenario = BREAKUP_SCENARIOS[this.scenarioIndex];

    const batteryColor = this.battery >= 60
      ? 'var(--accent-success)'
      : this.battery >= 30
        ? 'var(--accent-warn)'
        : 'var(--accent-danger)';

    const headerBar = el('div', { className: 'chat-header-bar' },
      el('div', {},
        el('strong', {}, 'Partner 💕'),
        el('div', { className: 'muted', style: { fontSize: '0.82rem' } }, `Scenario ${this.scenarioIndex + 1} of ${BREAKUP_SCENARIOS.length}`)
      ),
      el('div', { style: { textAlign: 'right', minWidth: '140px' } },
        el('div', { className: 'mono', style: { fontWeight: '800', color: batteryColor } }, `Battery: ${this.battery}%`),
        el('div', { className: 'progress-track', style: { height: '8px', marginTop: '4px' } },
          el('div', { className: 'progress-fill', style: { width: `${this.battery}%`, background: batteryColor } })
        )
      )
    );

    const logNodes = [];
    for (const item of this.history.slice(-2)) {
      logNodes.push(el('div', { className: 'msg-bubble msg-incoming' }, item.incoming));
      logNodes.push(el('div', { className: 'msg-bubble msg-outgoing' }, item.choiceText));
      const deltaStr = item.change >= 0 ? `+${item.change}%` : `${item.change}%`;
      logNodes.push(el('div', { className: 'msg-bubble msg-system' }, `${deltaStr} • ${item.feedback}`));
    }
    logNodes.push(el('div', { className: 'msg-bubble msg-incoming', style: { borderColor: 'var(--accent-romance)', fontWeight: '700' } }, scenario.incoming));

    const log = el('div', { className: 'chat-log' }, ...logNodes);
    const choices = el('div', { className: 'choice-grid' },
      ...scenario.choices.map((c) =>
        el('button', {
          type: 'button',
          className: 'btn choice-btn',
          onClick: () => this.pickChoice(c)
        }, `${c.key}) ${c.text}`)
      )
    );

    const shell = el('div', { className: 'chat-shell' }, headerBar, log, choices);
    this.container.replaceChildren(shell);
    log.scrollTop = log.scrollHeight;
  },

  finish() {
    this.state = 'finished';
    this.ending = resolveBreakupEnding(this.battery, this.flags);

    if (this.battery >= 55 && this.ending.title !== 'Meme Lord Single' && this.ending.title !== 'Mutually Vanished') {
      this.services.audio.success();
    } else {
      this.services.audio.fail();
    }

    const rec = this.services.storage.getRecord(this.id);
    const bestBattery = rec.bestBattery !== undefined ? Math.max(rec.bestBattery, this.battery) : this.battery;
    const endingsUnlocked = Array.isArray(rec.endingsUnlocked) ? [...rec.endingsUnlocked] : [];
    if (!endingsUnlocked.includes(this.ending.title)) {
      endingsUnlocked.push(this.ending.title);
    }
    this.services.storage.updateRecord(this.id, { bestBattery, endingsUnlocked });

    const res = this.getResult();
    this.services.onFinish(res);
    this.services.announce(`Ending unlocked: ${this.ending.title}. Final Battery: ${this.battery}%.`);

    if (!this.container) return;

    const mistakeText = this.biggestMistake
      ? `"${this.biggestMistake.choiceText}" (${this.biggestMistake.change}%) — ${this.biggestMistake.feedback}`
      : 'None — suspiciously smooth!';

    this.container.replaceChildren(
      el('div', { className: 'result-card' },
        el('div', { style: { fontSize: '2.6rem' } }, '💔📱'),
        el('span', { className: 'category-pill' }, `Final Relationship Battery: ${this.battery}%`),
        el('div', { className: 'result-title' }, this.ending.title),
        el('p', {}, this.ending.roast),
        el('div', { className: 'panel', style: { width: '100%', textAlign: 'left' } },
          el('strong', { style: { color: 'var(--accent-romance)' } }, 'Biggest Mistake: '),
          el('span', {}, mistakeText)
        ),
        el('button', {
          type: 'button',
          className: 'btn btn-romance',
          onClick: () => this.reset()
        }, 'Play Again')
      )
    );
  },

  reset() {
    this.state = 'idle';
    this.battery = 100;
    this.scenarioIndex = 0;
    this.flags = [];
    this.history = [];
    this.biggestMistake = null;
    this.ending = null;
    this.renderIdle();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const title = this.ending ? this.ending.title : 'Incomplete';
    return {
      gameId: this.id,
      completed: this.state === 'finished',
      score: this.battery,
      label: title,
      shareText: this.ending
        ? `The Breakup Simulator Result: "${title}" (${this.battery}% Battery)! Biggest Mistake: ${this.biggestMistake ? this.biggestMistake.choiceText : 'None'} — The Useless Website™`
        : '',
      stats: {
        battery: this.battery,
        flags: [...this.flags],
        biggestMistake: this.biggestMistake
      }
    };
  }
};
