(function () {
  'use strict';

  var UW = window.UW;

  var CHIPS = [
    'All',
    'Clicker & Prank',
    'Generators',
    'Quizzes & Story',
    'Arcade & Puzzle'
  ];

  var GAMES = [
    {
      id: 'brain-cell-destroyer', num: '01', emoji: '🧠', title: 'Brain Cell Destroyer',
      accent: '#FB7185', chip: 'Clicker & Prank', category: 'Clicker', minutes: '1–2 min',
      blurb: 'Click to drain a 100% brain meter; fast clicks give a ×2 combo.',
      instruction: 'Press Start (or tap the big button) to drain your fictional Brain Cell Meter from 100% to 0%.',
      file: 'js/games/brain-cell-destroyer.js', deps: [], timed: false
    },
    {
      id: 'useless-button', num: '02', emoji: '🔴', title: 'The Useless Button',
      accent: '#FF6FAE', chip: 'Clicker & Prank', category: 'Button Gag', minutes: '30 s – ∞',
      blurb: 'Press a giant useless button; it complains with 50+ escalating lines.',
      instruction: 'Press the giant button to hear its escalating, completely pointless complaints.',
      file: 'js/games/useless-button.js', deps: [], timed: false
    },
    {
      id: 'fake-update', num: '03', emoji: '⬇️', title: 'Fake Update',
      accent: '#22D3EE', chip: 'Clicker & Prank', category: 'Progress Prank', minutes: '15 s',
      blurb: '14-second fake update bar that ends with “nothing changed”.',
      instruction: 'Press Start Update to install 4.2 TB of pure confusion (or Skip to End anytime).',
      file: 'js/games/fake-update.js', deps: [], timed: true
    },
    {
      id: 'infinite-loading', num: '04', emoji: '⏳', title: 'Infinite Loading',
      accent: '#FBBF24', chip: 'Clicker & Prank', category: 'Loading Gag', minutes: '15 s',
      blurb: 'Spinner crawls to 99.9% and times out at 15 s.',
      instruction: 'Press Start and stare at 99.9% until it times out at 15 seconds (or Skip).',
      file: 'js/games/infinite-loading.js', deps: [], timed: true
    },
    {
      id: 'nope-button', num: '05', emoji: '🙅', title: 'The Nope Button',
      accent: '#FB923C', chip: 'Clicker & Prank', category: 'Prank', minutes: '30 s',
      blurb: 'NO button dodges 7 times, then surrenders.',
      instruction: 'Try to press NO — it dodges 7 times before getting exhausted (or use Tab).',
      file: 'js/games/nope-button.js', deps: [], timed: false
    },
    {
      id: 'button-escape', num: '06', emoji: '🎯', title: 'Button Escape',
      accent: '#B9F66A', chip: 'Clicker & Prank', category: 'Reaction', minutes: '15 s',
      blurb: 'Catch a shrinking, teleporting button for 15 s.',
      instruction: 'Press Start and catch the glowing CATCH ME! button as many times as you can in 15 seconds.',
      file: 'js/games/button-escape.js', deps: [], timed: true
    },
    {
      id: 'overthinking-machine', num: '07', emoji: '🌀', title: 'Overthinking Machine',
      accent: '#8B5CF6', chip: 'Generators', category: 'Generator', minutes: '1 min',
      blurb: '3 AM thoughts with a 3-tier “Make It Worse” button.',
      instruction: 'Press Generate New Thought, then escalate it up to Level 3 catastrophe.',
      file: 'js/games/overthinking-machine.js', deps: ['js/data/overthinking.js'], timed: false
    },
    {
      id: 'excuse-generator', num: '08', emoji: '🤥', title: 'Excuse Generator',
      accent: '#60A5FA', chip: 'Generators', category: 'Generator', minutes: '1 min',
      blurb: '6 situations × 8 absurd excuses.',
      instruction: 'Pick a situation pill and generate a hyper-specific comedic excuse.',
      file: 'js/games/excuse-generator.js', deps: ['js/data/excuses.js'], timed: false
    },
    {
      id: 'compliment-machine', num: '09', emoji: '🥰', title: 'Compliment Machine',
      accent: '#FF6FAE', chip: 'Generators', category: 'Generator', minutes: '1 min',
      blurb: 'Vending machine dispensing 32 wholesome compliments.',
      instruction: 'Choose Random or a category and dispense wholesome, over-the-top praise.',
      file: 'js/games/compliment-machine.js', deps: ['js/data/compliments.js'], timed: false
    },
    {
      id: 'fake-fortune-teller', num: '10', emoji: '🔮', title: 'Fake Fortune Teller',
      accent: '#8B5CF6', chip: 'Generators', category: 'Generator', minutes: '1 min',
      blurb: 'Crystal ball with 30 hyper-mundane predictions.',
      instruction: 'Press Peer Into Destiny for a hilariously trivial near-future prediction.',
      file: 'js/games/fake-fortune-teller.js', deps: ['js/data/fortunes.js'], timed: false
    },
    {
      id: 'life-rating', num: '11', emoji: '📊', title: 'Life Rating',
      accent: '#B9F66A', chip: 'Generators', category: 'Comedy Stats', minutes: '30 s',
      blurb: 'Random RPG stats and a 5-tier life verdict.',
      instruction: 'Optionally type a nickname and press Analyze My Existence for satirical RPG stats.',
      file: 'js/games/life-rating.js', deps: [], timed: false
    },
    {
      id: 'red-flag-scanner', num: '12', emoji: '🚩', title: 'Red Flag Scanner',
      accent: '#FB7185', chip: 'Quizzes & Story', category: 'Comedy Quiz', minutes: '1 min',
      blurb: 'Tick 12 quirky habits for a Red Flag % and remedy.',
      instruction: 'Tick any of the 12 relatable habits that apply to you, then press Scan Habits.',
      file: 'js/games/red-flag-scanner.js', deps: [], timed: false
    },
    {
      id: 'npc-detector', num: '13', emoji: '🎭', title: 'NPC Detector',
      accent: '#22D3EE', chip: 'Quizzes & Story', category: 'Quiz', minutes: '1–2 min',
      blurb: '6-question quiz → 1 of 4 NPC personas.',
      instruction: 'Answer 6 quick questions to discover which RPG background NPC persona you embody.',
      file: 'js/games/npc-detector.js', deps: ['js/data/npc-quiz.js'], timed: false
    },
    {
      id: 'breakup-simulator', num: '14', emoji: '💔', title: 'The Breakup Simulator',
      accent: '#FF6FAE', chip: 'Quizzes & Story', category: 'Branching Story', minutes: '3–5 min',
      featured: true,
      blurb: '10-scenario text-chat story, 40 choices, 7 endings.',
      instruction: 'Reply to 10 texts from Sam while protecting your Relationship Battery (0–100%).',
      file: 'js/games/breakup-simulator.js', deps: ['js/data/breakup-scenarios.js'], timed: false
    },
    {
      id: 'ghosted-simulator', num: '15', emoji: '👻', title: 'Ghosted Simulator',
      accent: '#8B5CF6', chip: 'Quizzes & Story', category: 'Choice Gag', minutes: '2 min',
      blurb: '5 stages of being left on “Delivered”; Drama Meter.',
      instruction: 'Survive 5 stages of being left on Delivered and watch your Drama Meter.',
      file: 'js/games/ghosted-simulator.js', deps: ['js/data/ghosted.js'], timed: false
    },
    {
      id: 'relationship-text-decoder', num: '16', emoji: '📱', title: 'Relationship Text Decoder',
      accent: '#60A5FA', chip: 'Generators', category: 'Phrase Gag', minutes: '1 min',
      blurb: '15 texts decoded: Overthinker vs Reality.',
      instruction: 'Choose an everyday text message and decode Overthinker Brain vs. Reality.',
      file: 'js/games/relationship-text-decoder.js', deps: ['js/data/decoder.js'], timed: false
    },
    {
      id: 'iq-test', num: '17', emoji: '🥔', title: 'IQ Test (No Correct Answers)',
      accent: '#FBBF24', chip: 'Quizzes & Story', category: 'Quiz', minutes: '1 min',
      blurb: '5 nonsense questions, no wrong answers, fake title.',
      instruction: 'Answer 5 absurd questions (no wrong answers) to earn a satirical fake title.',
      file: 'js/games/iq-test.js', deps: ['js/data/iq-test.js'], timed: false
    },
    {
      id: 'reflex-test', num: '18', emoji: '⚡', title: 'Reflex Test',
      accent: '#B9F66A', chip: 'Arcade & Puzzle', category: 'Reaction', minutes: '30 s',
      blurb: 'Wait for green, tap, get your milliseconds.',
      instruction: 'Press Start, wait for the amber panel to switch to lime green, then tap fast!',
      file: 'js/games/reflex-test.js', deps: [], timed: true
    },
    {
      id: 'rps-dumb-ai', num: '19', emoji: '✊', title: 'Rock Paper Scissors vs. Dumb AI',
      accent: '#FB923C', chip: 'Arcade & Puzzle', category: 'Classic', minutes: '1–2 min',
      blurb: 'First to 3 vs a purely random AI with trash talk.',
      instruction: 'Win a first-to-3 match against an unbiased random AI with terrible excuses.',
      file: 'js/games/rps-dumb-ai.js', deps: [], timed: false
    },
    {
      id: 'clicker-simulator', num: '20', emoji: '👆', title: 'Clicker Simulator',
      accent: '#22D3EE', chip: 'Clicker & Prank', category: 'Clicker', minutes: '2 min',
      blurb: '120 s of tapping; 8 satirical milestones.',
      instruction: 'Press Start and tap for 120 seconds to unlock all 8 satirical milestones.',
      file: 'js/games/clicker-simulator.js', deps: [], timed: true
    },
    {
      id: 'whack-a-meme', num: '21', emoji: '🔨', title: 'Whack-a-Meme',
      accent: '#FB7185', chip: 'Arcade & Puzzle', category: 'Reaction', minutes: '30 s',
      blurb: '30 s on a 3×3 grid: whack memes, dodge decoys.',
      instruction: 'Press Start and whack friendly memes (+10) for 30 seconds while avoiding ⚠️ decoys (−5).',
      file: 'js/games/whack-a-meme.js', deps: [], timed: true
    },
    {
      id: 'memory-match', num: '22', emoji: '🃏', title: 'Memory Match',
      accent: '#8B5CF6', chip: 'Arcade & Puzzle', category: 'Puzzle', minutes: '1–2 min',
      blurb: '4×4 memory pairs; fewest attempts wins.',
      instruction: 'Flip pairs of cards on the 4×4 grid to match all 8 emoji symbols in minimal moves.',
      file: 'js/games/memory-match.js', deps: [], timed: true
    },
    {
      id: 'tiny-maze', num: '23', emoji: '🧭', title: 'Tiny Maze',
      accent: '#B9F66A', chip: 'Arcade & Puzzle', category: 'Puzzle', minutes: '1 min',
      blurb: 'Three solvable 9×9 mazes; keys, swipe or D-pad.',
      instruction: 'Choose a maze and guide P from Start (S) to Exit (E) via keys, swipe or D-pad.',
      file: 'js/games/tiny-maze.js', deps: ['js/data/mazes.js'], timed: true
    },
    {
      id: 'guess-the-number', num: '24', emoji: '🔢', title: 'Guess the Number',
      accent: '#FBBF24', chip: 'Arcade & Puzzle', category: 'Guessing', minutes: '1 min',
      blurb: 'Guess 1–100 with higher/lower + temperature hints.',
      instruction: 'Press Start and guess the secret whole number from 1 to 100 using temperature hints.',
      file: 'js/games/guess-the-number.js', deps: [], timed: false
    },
    {
      id: 'typing-chaos', num: '25', emoji: '⌨️', title: 'Typing Chaos',
      accent: '#60A5FA', chip: 'Arcade & Puzzle', category: 'Typing', minutes: '30 s',
      blurb: 'Type a chaotic sentence in 25 s (35 s on phones).',
      instruction: 'Press Start and match exact capitalization, spaces, and punctuation before time runs out.',
      file: 'js/games/typing-chaos.js', deps: ['js/data/typing.js'], timed: true
    },
    {
      id: 'emoji-translation', num: '26', emoji: '🔤', title: 'Emoji Translation',
      accent: '#FF6FAE', chip: 'Quizzes & Story', category: 'Quiz', minutes: '2–3 min',
      blurb: 'Decode 10 emoji clues with hint penalties.',
      instruction: 'Decode 10 emoji clues into phrases or idioms; hints cost 30 points.',
      file: 'js/games/emoji-translation.js', deps: ['js/data/emoji-puzzles.js'], timed: false
    },
    {
      id: 'escape-the-website', num: '27', emoji: '🚪', title: 'Escape the Website',
      accent: '#8B5CF6', chip: 'Arcade & Puzzle', category: 'Mini Adventure', minutes: '2–4 min',
      blurb: '4-stage point-and-click room escape.',
      instruction: 'Inspect objects in the Arcade Control Room to find the key, crack the code, and exit.',
      file: 'js/games/escape-the-website.js', deps: [], timed: true
    }
  ];

  function getById(id) {
    for (var i = 0; i < GAMES.length; i += 1) {
      if (GAMES[i].id === id) return GAMES[i];
    }
    return null;
  }

  function getRecordSummary(meta) {
    var rec = UW.storage.get('records.' + meta.id, null);
    if (!rec) return null;
    if (meta.id === 'brain-cell-destroyer' && typeof rec.fewestClicks === 'number') return 'Best: ' + rec.fewestClicks + ' clicks';
    if (meta.id === 'useless-button' && typeof rec.lifetimeClicks === 'number') return 'Total: ' + rec.lifetimeClicks;
    if (meta.id === 'button-escape' && typeof rec.bestHits === 'number') return 'Best: ' + rec.bestHits + ' hits';
    if (meta.id === 'breakup-simulator' && typeof rec.bestBattery === 'number') return 'Best: ' + rec.bestBattery + '%';
    if (meta.id === 'ghosted-simulator' && typeof rec.lowestDrama === 'number') return 'Best: ' + rec.lowestDrama + '% drama';
    if (meta.id === 'reflex-test' && typeof rec.bestMs === 'number') return 'Best: ' + rec.bestMs + ' ms';
    if (meta.id === 'rps-dumb-ai' && typeof rec.matchesWon === 'number') return 'Wins: ' + rec.matchesWon;
    if (meta.id === 'clicker-simulator' && typeof rec.bestPoints === 'number') return 'Best: ' + rec.bestPoints + ' pts';
    if (meta.id === 'whack-a-meme' && typeof rec.bestScore === 'number') return 'Best: ' + rec.bestScore;
    if (meta.id === 'memory-match' && typeof rec.bestMoves === 'number') return 'Best: ' + rec.bestMoves + ' moves';
    if (meta.id === 'tiny-maze' && rec.bestMoves && typeof rec.bestMoves.easy === 'number') return 'Easy: ' + rec.bestMoves.easy + ' moves';
    if (meta.id === 'guess-the-number' && typeof rec.fewestAttempts === 'number') return 'Best: ' + rec.fewestAttempts + ' tries';
    if (meta.id === 'typing-chaos' && typeof rec.bestWpm === 'number') return 'Best: ' + rec.bestWpm + ' WPM';
    if (meta.id === 'emoji-translation' && typeof rec.bestScore === 'number') return 'Best: ' + rec.bestScore;
    if (meta.id === 'escape-the-website' && typeof rec.bestSeconds === 'number') return 'Best: ' + rec.bestSeconds + ' s';
    return null;
  }

  UW.registry = {
    CHIPS: CHIPS,
    GAMES: GAMES,
    getById: getById,
    getRecordSummary: getRecordSummary
  };
})();
