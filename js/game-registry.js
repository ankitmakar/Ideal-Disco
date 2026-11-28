// Registry of all 27 mini-games + lazy module loaders
export const FILTER_GROUPS = [
  'All',
  'Clicker & Prank',
  'Generators',
  'Quizzes & Story',
  'Arcade & Puzzle'
];

export const GAMES_REGISTRY = [
  {
    id: 'brain-cell-destroyer',
    number: '01',
    title: 'Brain Cell Destroyer',
    category: 'Clicker',
    filterGroup: 'Clicker & Prank',
    instruction: 'Click fast to drain your fictional Brain Cell Meter from 100% to 0% (over 5 CPS deals double damage!).',
    shortDesc: 'Click to drain a 100% brain-cell meter; fast clicking triggers Overthinking Combo (-2).',
    loader: () => import('./games/brain-cell-destroyer.js')
  },
  {
    id: 'useless-button',
    number: '02',
    title: 'The Useless Button',
    category: 'Button Gag',
    filterGroup: 'Clicker & Prank',
    instruction: 'Press the giant button as many times as you like to hear its escalating complaints.',
    shortDesc: 'Press an oversized button that reacts with 45+ escalating sarcastic responses.',
    loader: () => import('./games/useless-button.js')
  },
  {
    id: 'fake-update',
    number: '03',
    title: 'Fake Update',
    category: 'Progress Prank',
    filterGroup: 'Clicker & Prank',
    instruction: 'Start the retro arcade update to install 4.2 TB of pure confusion.',
    shortDesc: 'Watch an absurd arcade progress bar install vibes before admitting nothing changed.',
    loader: () => import('./games/fake-update.js')
  },
  {
    id: 'infinite-loading',
    number: '04',
    title: 'Infinite Loading',
    category: 'Loading Gag',
    filterGroup: 'Clicker & Prank',
    instruction: 'Stare at an endless 99.9% progress spinner until it gives up at 15 seconds.',
    shortDesc: 'A comedic loader stalls at 99.9% with rotating excuses; Skip/Exit always work.',
    loader: () => import('./games/infinite-loading.js')
  },
  {
    id: 'nope-button',
    number: '05',
    title: 'The Nope Button',
    category: 'Prank',
    filterGroup: 'Clicker & Prank',
    instruction: 'Try to click the NO button—it dodges 7 times before getting exhausted.',
    shortDesc: 'A NO button dodges the cursor 7 times inside a bounded box before surrendering.',
    loader: () => import('./games/nope-button.js')
  },
  {
    id: 'button-escape',
    number: '06',
    title: 'Button Escape',
    category: 'Reaction',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Catch the shrinking, teleporting target button as many times as possible in 15 seconds.',
    shortDesc: 'Catch a shrinking, teleporting target button as many times as possible in 15 seconds.',
    loader: () => import('./games/button-escape.js')
  },
  {
    id: 'overthinking-machine',
    number: '07',
    title: 'Overthinking Machine',
    category: 'Generator',
    filterGroup: 'Generators',
    instruction: 'Generate a relatable 3 AM thought and escalate it up to Level 3 catastrophe.',
    shortDesc: 'Generates 3 AM spiral thoughts with a 3-tier Make It Worse escalation button.',
    loader: () => import('./games/overthinking-machine.js')
  },
  {
    id: 'excuse-generator',
    number: '08',
    title: 'Excuse Generator',
    category: 'Generator',
    filterGroup: 'Generators',
    instruction: 'Pick a real-life predicament and generate a hyper-specific comedic excuse.',
    shortDesc: 'Pick from 6 real-life scenarios and generate absurd, hyper-specific excuses.',
    loader: () => import('./games/excuse-generator.js')
  },
  {
    id: 'compliment-machine',
    number: '09',
    title: 'Compliment Machine',
    category: 'Generator',
    filterGroup: 'Generators',
    instruction: 'Select a vibe category and dispense wholesome, over-the-top praise.',
    shortDesc: 'Delivers wholesome, dramatically exaggerated praise across 4 categories.',
    loader: () => import('./games/compliment-machine.js')
  },
  {
    id: 'fake-fortune-teller',
    number: '10',
    title: 'Fake Fortune Teller',
    category: 'Generator',
    filterGroup: 'Generators',
    instruction: 'Peer into the crystal ball for hilariously mundane near-future predictions.',
    shortDesc: 'Crystal ball predicts hyper-mundane, hilariously specific near-future events.',
    loader: () => import('./games/fake-fortune-teller.js')
  },
  {
    id: 'life-rating',
    number: '11',
    title: 'Life Rating',
    category: 'Comedy Stats',
    filterGroup: 'Quizzes & Story',
    instruction: 'Enter an optional nickname to generate satirical RPG life stats and a final verdict.',
    shortDesc: 'Generates satirical Sleep, Productivity, Snack, and NPC Energy stats + verdict.',
    loader: () => import('./games/life-rating.js')
  },
  {
    id: 'red-flag-scanner',
    number: '12',
    title: 'Red Flag Scanner',
    category: 'Comedy Quiz',
    filterGroup: 'Quizzes & Story',
    instruction: 'Check off your relatable daily quirks and scan your satirical Red Flag percentage.',
    shortDesc: 'Check off harmless daily quirks to calculate a satirical Red Flag % and diagnosis.',
    loader: () => import('./games/red-flag-scanner.js')
  },
  {
    id: 'npc-detector',
    number: '13',
    title: 'NPC Detector',
    category: 'Quiz',
    filterGroup: 'Quizzes & Story',
    instruction: 'Answer 6 quick questions to discover which RPG NPC role you actually embody.',
    shortDesc: '6-question quiz assigning 1 of 4 deterministic RPG NPC personas and catchphrases.',
    loader: () => import('./games/npc-detector.js')
  },
  {
    id: 'breakup-simulator',
    number: '14',
    title: 'The Breakup Simulator',
    category: 'Branching Story',
    filterGroup: 'Quizzes & Story',
    featured: true,
    instruction: 'Survive 10 dangerous text scenarios while protecting your Relationship Battery (0%–100%).',
    shortDesc: 'Flagship 10-scenario text adventure with 40 choices, story flags, and 6 endings.',
    loader: () => import('./games/breakup-simulator.js')
  },
  {
    id: 'ghosted-simulator',
    number: '15',
    title: 'Ghosted Simulator',
    category: 'Choice Gag',
    filterGroup: 'Quizzes & Story',
    instruction: 'Navigate 5 stages of being left on Delivered with Calm, Dramatic, Meme, or Spiral replies.',
    shortDesc: 'Navigate 5 stages of Delivered 3h ago with Calm, Dramatic, Meme, or Spiral replies.',
    loader: () => import('./games/ghosted-simulator.js')
  },
  {
    id: 'relationship-text-decoder',
    number: '16',
    title: 'Relationship Text Decoder',
    category: 'Phrase Gag',
    filterGroup: 'Quizzes & Story',
    instruction: 'Select an everyday text message to compare Overthinker Brain vs. Actual Reality.',
    shortDesc: 'Translates 15 everyday text messages into Overthinker vs. Reality meanings.',
    loader: () => import('./games/relationship-text-decoder.js')
  },
  {
    id: 'iq-test',
    number: '17',
    title: 'IQ Test (No Correct Answers)',
    category: 'Quiz',
    filterGroup: 'Quizzes & Story',
    instruction: 'Answer 5 nonsensical questions (with zero wrong answers) to receive a satirical title.',
    shortDesc: '5 absurd questions with no wrong answers awarding a satirical intelligence title.',
    loader: () => import('./games/iq-test.js')
  },
  {
    id: 'reflex-test',
    number: '18',
    title: 'Reflex Test',
    category: 'Reaction',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Wait for the panel to turn bright lime green, then click or press Space immediately.',
    shortDesc: 'Wait for green cue, react in milliseconds, catch false starts, save local best.',
    loader: () => import('./games/reflex-test.js')
  },
  {
    id: 'rps-dumb-ai',
    number: '19',
    title: 'Rock Paper Scissors vs. Dumb AI',
    category: 'Classic',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Win a first-to-3 match against a completely random AI with terrible excuses.',
    shortDesc: 'First-to-3 match against a purely random AI with trash-talk commentary.',
    loader: () => import('./games/rps-dumb-ai.js')
  },
  {
    id: 'clicker-simulator',
    number: '20',
    title: 'Clicker Simulator',
    category: 'Clicker',
    filterGroup: 'Clicker & Prank',
    instruction: 'Tap the meaningless counter to unlock all 8 satirical achievement tiers.',
    shortDesc: 'Tap to accumulate meaningless points and unlock 8 satirical achievement tiers.',
    loader: () => import('./games/clicker-simulator.js')
  },
  {
    id: 'whack-a-meme',
    number: '21',
    title: 'Whack-a-Meme',
    category: 'Reaction',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Tap friendly memes on the 3×3 grid for 30 seconds while avoiding decoy warning bombs.',
    shortDesc: '30-second 3x3 grid arcade game; whack popup memes while avoiding decoy bombs.',
    loader: () => import('./games/whack-a-meme.js')
  },
  {
    id: 'memory-match',
    number: '22',
    title: 'Memory Match',
    category: 'Puzzle',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Flip pairs of cards on the 4×4 grid to match all 8 arcade symbols in minimal moves.',
    shortDesc: '4x4 grid (8 pairs) matching arcade icons; tracks pair attempts and elapsed time.',
    loader: () => import('./games/memory-match.js')
  },
  {
    id: 'tiny-maze',
    number: '23',
    title: 'Tiny Maze',
    category: 'Puzzle',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Guide your icon (P) from Start to Exit (E) using Arrow keys, WASD, or the D-pad.',
    shortDesc: 'Navigate selectable 9x9 grid mazes from Start to Exit via keys or D-pad.',
    loader: () => import('./games/tiny-maze.js')
  },
  {
    id: 'guess-the-number',
    number: '24',
    title: 'Guess the Number',
    category: 'Guessing',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Guess the secret whole number between 1 and 100 using temperature hints.',
    shortDesc: 'Find a secret integer (1–100) using temperature + higher/lower comedy hints.',
    loader: () => import('./games/guess-the-number.js')
  },
  {
    id: 'typing-chaos',
    number: '25',
    title: 'Typing Chaos',
    category: 'Typing',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Match exact capitalization, spaces, and punctuation before the 25-second timer hits zero.',
    shortDesc: 'Type absurd tongue-twister sentences under 25 seconds; tracks real-time WPM & accuracy.',
    loader: () => import('./games/typing-chaos.js')
  },
  {
    id: 'emoji-translation',
    number: '26',
    title: 'Emoji Translation',
    category: 'Quiz',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Decode 10 emoji clues into everyday phrases; hints cost 30 points.',
    shortDesc: 'Decode 10 multi-emoji phrases with hint penalties and fuzzy synonym matching.',
    loader: () => import('./games/emoji-translation.js')
  },
  {
    id: 'escape-the-website',
    number: '27',
    title: 'Escape the Website',
    category: 'Mini Adventure',
    filterGroup: 'Arcade & Puzzle',
    instruction: 'Inspect the 4 objects in the control room to find the key, crack the code, and unlock the exit.',
    shortDesc: '4-stage point-and-click puzzle room inside the webpage to unlock the fake exit door.',
    loader: () => import('./games/escape-the-website.js')
  }
];

export function getGameById(id) {
  return GAMES_REGISTRY.find((g) => g.id === id) || null;
}
