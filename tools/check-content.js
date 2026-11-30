'use strict';

// Automated content, safety, emoji, syntax, and size-budget checks (PRD v4.0 Section 15.4)
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var ROOT = path.resolve(__dirname, '..');

function walkFiles(dir, extList) {
  var results = [];
  if (!fs.existsSync(dir)) return results;
  var items = fs.readdirSync(dir);
  for (var i = 0; i < items.length; i += 1) {
    var full = path.join(dir, items[i]);
    var stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(walkFiles(full, extList));
    } else {
      for (var e = 0; e < extList.length; e += 1) {
        if (full.endsWith(extList[e])) {
          results.push(full);
          break;
        }
      }
    }
  }
  return results;
}

// Create minimal sandbox to load UW core + data + registry + all 27 games
var ctx = {
  window: null,
  document: {
    documentElement: { setAttribute: function () {} },
    body: { classList: { add: function () {}, remove: function () {} } },
    createElement: function () { return { setAttribute: function () {}, style: {}, appendChild: function () {} }; },
    addEventListener: function () {}
  },
  performance: { now: function () { return Date.now(); } },
  navigator: {},
  console: console,
  Math: Math,
  Number: Number,
  String: String,
  Array: Array,
  Object: Object,
  Boolean: Boolean,
  JSON: JSON,
  Promise: Promise,
  Error: Error,
  RegExp: RegExp,
  Date: Date
};
ctx.window = ctx;
vm.createContext(ctx);

function runScript(relPath) {
  var code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

runScript('js/core/namespace.js');
runScript('js/app/game-registry.js');

var dataFiles = walkFiles(path.join(ROOT, 'js', 'data'), ['.js']);
dataFiles.forEach(function (f) {
  runScript(path.relative(ROOT, f));
});

// 1. Check 27 game files & registry IDs
var gameFiles = walkFiles(path.join(ROOT, 'js', 'games'), ['.js']);
assert.strictEqual(ctx.UW.registry.GAMES.length, 27, 'Expected 27 registry entries');
assert.strictEqual(gameFiles.length, 27, 'Expected 27 game files in js/games/');

gameFiles.forEach(function (f) {
  runScript(path.relative(ROOT, f));
});

ctx.UW.registry.GAMES.forEach(function (meta) {
  var def = ctx.UW.games[meta.id];
  assert.ok(def, 'Missing registered game for ' + meta.id);
  var inst = def.create();
  ['init', 'start', 'reset', 'destroy', 'getResult'].forEach(function (m) {
    assert.strictEqual(typeof inst[m], 'function', meta.id + ' missing ' + m);
  });
  if (meta.timed) {
    assert.strictEqual(typeof inst.pause, 'function', meta.id + ' (timed) missing pause()');
    assert.strictEqual(typeof inst.resume, 'function', meta.id + ' (timed) missing resume()');
  }
});
console.log('PASS: 27/27 game files, registry IDs, and module contracts verified.');

// 2. Content counts (§15.4)
var d = ctx.UW.data;
assert.strictEqual(d.overthinking.length, 15, 'Overthinking chains must be 15');
assert.strictEqual(Object.keys(d.excuses).length, 6, 'Excuse categories must be 6');
var totalExcuses = Object.values(d.excuses).reduce(function (s, a) { return s + a.length; }, 0);
assert.strictEqual(totalExcuses, 48, 'Total excuses must be 48');
assert.strictEqual(Object.keys(d.compliments).length, 4, 'Compliment categories must be 4');
var totalComp = Object.values(d.compliments).reduce(function (s, a) { return s + a.length; }, 0);
assert.strictEqual(totalComp, 32, 'Total compliments must be 32');
assert.strictEqual(d.fortunes.length, 30, 'Fortunes must be 30');
assert.strictEqual(d.decoder.length, 15, 'Decoder phrases must be 15');
assert.strictEqual(d.emojiPuzzles.length, 12, 'Emoji puzzles must be 12');
assert.strictEqual(d.typing.length, 12, 'Typing prompts must be 12');
d.typing.forEach(function (t) {
  assert.ok(t.length <= 70, 'Typing prompt exceeds 70 chars: ' + t);
});
var breakupChoices = d.breakup.SCENARIOS.reduce(function (s, sc) { return s + sc.choices.length; }, 0);
assert.strictEqual(breakupChoices, 40, 'Breakup choices must be 40');
var ghostedChoices = d.ghosted.reduce(function (s, st) { return s + st.choices.length; }, 0);
assert.strictEqual(ghostedChoices, 20, 'Ghosted choices must be 20');
var npcChoices = d.npcQuiz.QUESTIONS.reduce(function (s, q) { return s + q.choices.length; }, 0);
assert.strictEqual(npcChoices, 24, 'NPC choices must be 24');
var iqChoices = d.iqTest.QUESTIONS.reduce(function (s, q) { return s + q.choices.length; }, 0);
assert.strictEqual(iqChoices, 20, 'IQ choices must be 20');
console.log('PASS: All content counts match PRD v4.0 Section 15.4.');

// 3. Forbidden APIs, Emoji Safety (E8), ES2020 syntax & Size Budgets
var allCodeFiles = walkFiles(ROOT, ['.js', '.css', '.html']).filter(function (f) {
  return !f.includes(path.sep + 'tools' + path.sep) && !f.includes(path.sep + '.git' + path.sep);
});

var totalBytes = 0;
var shellBytes = 0;

allCodeFiles.forEach(function (file) {
  var rel = path.relative(ROOT, file).replace(/\\/g, '/');
  var txt = fs.readFileSync(file, 'utf8');
  var size = Buffer.byteLength(txt, 'utf8');
  totalBytes += size;

  if (rel === 'index.html' || rel.startsWith('css/') || rel.startsWith('js/core/') || rel.startsWith('js/app/')) {
    shellBytes += size;
  }

  if (rel.startsWith('js/games/')) {
    assert.ok(size <= 40 * 1024, rel + ' exceeds 40 KB limit (' + size + ' bytes)');
    assert.ok(!/\b(setTimeout|setInterval|requestAnimationFrame|addEventListener)\b/.test(txt), rel + ' calls direct timer/listener instead of scope');
  }

  if (rel.endsWith('.js')) {
    assert.ok(!/\b(alert|confirm|prompt|eval)\s*\(/.test(txt), rel + ' uses forbidden dialog/eval');
    assert.ok(!/\b(document\.write|window\.open|XMLHttpRequest)\b/.test(txt), rel + ' uses forbidden API');
    assert.ok(!/\bfetch\s*\(/.test(txt), rel + ' uses fetch()');
    if (rel !== 'js/core/storage.js') {
      assert.ok(!/\blocalStorage\b/.test(txt), rel + ' accesses localStorage outside storage.js');
    }
    assert.ok(!/\.(at|replaceAll)\s*\(/.test(txt), rel + ' uses ES2021+ .at() or .replaceAll()');
    assert.ok(!/\bstructuredClone\s*\(/.test(txt), rel + ' uses ES2022 structuredClone()');
  }

  // Emoji safety scan: no ZWJ (U+200D), no skin tones (U+1F3FB-U+1F3FF), no post-11.0 (U+1FA70-U+1FAFF)
  assert.ok(!/[\u200D]/.test(txt), rel + ' contains forbidden ZWJ U+200D');
  for (var idx = 0; idx < txt.length; idx += 1) {
    var cp = txt.codePointAt(idx);
    if (cp > 0xFFFF) idx += 1;
    assert.ok(!(cp >= 0x1F3FB && cp <= 0x1F3FF), rel + ' contains skin-tone modifier');
    assert.ok(!(cp >= 0x1FA70 && cp <= 0x1FAFF), rel + ' contains post-11.0 emoji U+' + cp.toString(16));
  }
});

assert.ok(shellBytes <= 250 * 1024, 'Shell exceeds 250 KB (' + shellBytes + ' bytes)');
assert.ok(totalBytes <= 1500 * 1024, 'Total site exceeds 1.5 MB (' + totalBytes + ' bytes)');
console.log('PASS: Safety rules, ES2020 check, emoji safety, and size budgets passed (Shell: ' + Math.round(shellBytes / 1024) + ' KB, Total: ' + Math.round(totalBytes / 1024) + ' KB).');
