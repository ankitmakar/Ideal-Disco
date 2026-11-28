// Game 16: Relationship Text Decoder
import { el } from '../ui-helpers.js';
import { DECODED_TEXTS } from '../data/decoder.js';

export default {
  id: 'relationship-text-decoder',
  init(container, services) {
    this.container = container;
    this.services = services;
    this.state = 'idle';
    this.selectedIdx = 0;
    this.decoded = false;
    this.startedNotified = false;
    this.render();
  },

  start() {
    if (this.state === 'playing') return;
    this.state = 'playing';
    if (!this.startedNotified) {
      this.startedNotified = true;
      this.services.onStart();
    }
  },

  decode() {
    this.start();
    this.decoded = true;
    this.services.audio.success();
    this.services.onFinish(this.getResult());
    const item = DECODED_TEXTS[this.selectedIdx];
    this.services.announce(`Overthinker hears: ${item.overthinker}. Reality: ${item.actual}`);
    this.render();
  },

  render() {
    if (!this.container) return;
    const item = DECODED_TEXTS[this.selectedIdx];

    const select = el('select', {
      className: 'select-input',
      'aria-label': 'Choose an incoming text message',
      onChange: (e) => {
        this.services.audio.click();
        this.selectedIdx = Number(e.target.value);
        this.decoded = false;
        this.render();
      }
    }, ...DECODED_TEXTS.map((t, i) => el('option', { value: String(i) }, `"${t.text}"`)));
    select.value = String(this.selectedIdx);

    const topRow = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', width: '100%' } },
      select,
      el('button', {
        type: 'button',
        className: 'btn',
        onClick: () => {
          this.services.audio.click();
          let next = Math.floor(Math.random() * DECODED_TEXTS.length);
          if (next === this.selectedIdx) next = (next + 1) % DECODED_TEXTS.length;
          this.selectedIdx = next;
          this.decoded = false;
          this.render();
        }
      }, '🎲 Random Message'),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        onClick: () => this.decode()
      }, 'Decode Text')
    );

    const smsBubble = el('div', {
      className: 'msg-bubble msg-incoming',
      style: { alignSelf: 'center', fontSize: '1.2rem', fontWeight: '700' }
    }, `Incoming SMS: "${item.text}"`);

    const nodes = [topRow, smsBubble];

    if (this.decoded) {
      const copyHost = el('div', {});
      const copyStatus = el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, '');

      const grid = el('div', { className: 'choice-grid', style: { width: '100%' } },
        el('div', { className: 'panel-raised', style: { borderColor: 'var(--accent-romance)' } },
          el('span', { className: 'category-pill' }, `Overthinker Brain • Panic ${item.panicLevel}%`),
          el('p', { style: { marginTop: '10px', fontWeight: '700' } }, item.overthinker)
        ),
        el('div', { className: 'panel-raised', style: { borderColor: 'var(--accent-success)' } },
          el('span', { className: 'category-pill' }, 'Actual Reality'),
          el('p', { style: { marginTop: '10px', fontWeight: '700' } }, item.actual)
        )
      );

      const copyBtn = el('button', {
        type: 'button',
        className: 'btn',
        onClick: () => {
          this.services.audio.click();
          const summary = `Text: "${item.text}" | Overthinker: ${item.overthinker} | Reality: ${item.actual}`;
          this.services.copyText(summary, copyHost, copyStatus);
        }
      }, 'Copy Translation');

      nodes.push(grid, copyBtn, copyStatus, copyHost);
    }

    this.container.replaceChildren(
      el('div', { className: 'center-stage' }, ...nodes)
    );
  },

  reset() {
    this.state = 'idle';
    this.decoded = false;
    this.startedNotified = false;
    this.render();
  },

  destroy() {
    this.container = null;
    this.services = null;
  },

  getResult() {
    const item = DECODED_TEXTS[this.selectedIdx];
    return {
      gameId: this.id,
      completed: this.decoded,
      score: item.panicLevel,
      label: `Panic Level ${item.panicLevel}%`,
      shareText: this.decoded
        ? `Text Decoder for "${item.text}" — Overthinker: "${item.overthinker}" vs Reality: "${item.actual}"`
        : '',
      stats: { text: item.text, panicLevel: item.panicLevel }
    };
  }
};
