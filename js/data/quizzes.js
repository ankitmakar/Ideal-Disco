// Data banks for Useless Button, Red Flag Scanner, NPC Detector, Ghosted Simulator, IQ Test

export const USELESS_BUTTON_LINES = {
  scripted: {
    1: 'Nothing happened.',
    2: 'Still nothing.',
    3: 'Why did you do that again?',
    4: 'I literally told you I am useless.',
    5: 'There is no secret prize at click 10.',
    6: 'Okay fine, keep going, I’m getting paid by the hour.',
    7: 'Ow. Gently please.',
    8: 'Have you considered drinking water instead?',
    9: 'You’re testing my patience.',
    10: 'Spoiler: Nothing happened at click 10 either.',
    11: 'Your mouse or thumb deserves better than this.',
    12: 'Do you think click 13 is lucky? Let’s find out.',
    13: 'Nope. Just mild disappointment.',
    14: 'Watch out, I’m getting warmed up.',
    15: 'I moved slightly to the left. Happy?',
    16: 'Okay, I slid back. Don’t get used to it.',
    17: 'You could be learning pottery right now.',
    18: 'Beep boop. Look, I made a fake sound in text.',
    19: 'Almost at 20. Still zero practical value.',
    20: 'Twenty clicks. Your productivity chart is weeping.',
    21: 'You are weirdly committed to this.',
    22: 'I admire the stamina, question the strategy.',
    23: 'Have you tried blinking?',
    24: 'One more before random sarcasm mode activates.',
    25: 'Welcome to random sarcasm mode. Buckle up.'
  },
  milestones: {
    30: 'Fine, I’m blushing now.',
    50: 'FIFTY?! Go touch some grass!',
    100: '100 clicks! Badge unlocked: Button Addict.',
    250: '250 presses. You are now legally co-owners of nothing.',
    500: '500 CLICKS?! Are you okay, champion?'
  },
  pool: [
    'Still doing absolutely nothing.',
    'Plot twist: still useless.',
    'Your finger called; it wants a union break.',
    'Click again, maybe gravity will reverse. (It won’t.)',
    'I’m just a circle with strong opinions.',
    'Error 404: Purpose not found.',
    'Every click adds 0.00% to your GPA.',
    'At least I’m honest about doing nothing.',
    'Imagine explaining this hobby to your grandma.',
    'Congrats! You earned 0 imaginary coins.',
    'I’d applaud, but I have no hands.',
    'Keep pressing—my therapist says it builds character.',
    'Fun fact: this button weighs 0 grams.',
    'You’re clicking like there’s a boss fight.',
    'Notice how nothing exploded? You’re welcome.',
    'I’m running out of sarcastic lines. Almost.',
    'Breaking news: button pressed, universe unchanged.',
    'Do you press elevator buttons 9 times too?',
    'A tiny hamster somewhere just shrugged.',
    'If clicks were calories, you’d be an Olympian.',
    'Still zero loot boxes here.',
    'Respect the commitment to nonsense.',
    'You vs. Me: neither of us is leaving.',
    'Have a complimentary high-five: ✋. Now stop.',
    'Okay, that one actually tickled.'
  ]
};

export const RED_FLAG_HABITS = [
  { id: 'rf-1', text: 'Has 47 unread text messages', pts: 12 },
  { id: 'rf-2', text: 'Says "I’m on my way" while still in bed', pts: 15 },
  { id: 'rf-3', text: 'Has 94 open browser tabs', pts: 10 },
  { id: 'rf-4', text: 'Sets 14 alarms 2 minutes apart', pts: 10 },
  { id: 'rf-5', text: 'Watches movies with subtitles AND still asks what happened', pts: 8 },
  { id: 'rf-6', text: 'Orders iced coffee in freezing weather', pts: 7 },
  { id: 'rf-7', text: 'Starts a new show instead of finishing 6 half-watched ones', pts: 9 },
  { id: 'rf-8', text: 'Rehearses arguments in the shower', pts: 10 },
  { id: 'rf-9', text: 'Uses "lol" to soften passive-aggressive texts', pts: 11 },
  { id: 'rf-10', text: 'Never updates phone OS until forced', pts: 8 },
  { id: 'rf-11', text: 'Says "no worries!" while actively worrying', pts: 12 },
  { id: 'rf-12', text: 'Eats shredded cheese straight from the bag at midnight', pts: 10 }
];

export function resolveRedFlagVerdict(score) {
  if (score === 0) {
    return {
      title: '0% — Beige Flag / Literal Golden Retriever',
      remedy: 'No remedy needed. Maybe drink an extra glass of water just for fun.'
    };
  }
  if (score <= 25) {
    return {
      title: 'Mildly Chaotic (Harmless)',
      remedy: 'Close 5 browser tabs and call someone back today.'
    };
  }
  if (score <= 55) {
    return {
      title: 'Certified Menace to Group Chats',
      remedy: 'Put your shoes on BEFORE texting "I’m on my way."'
    };
  }
  if (score <= 84) {
    return {
      title: 'Walking Hazard (Approach with Snacks)',
      remedy: 'Delete 8 of your 14 alarms and reply to at least 3 unread texts.'
    };
  }
  return {
    title: '100% — The Final Boss of Chaos',
    remedy: 'Step away from the shredded cheese bag and update your phone OS immediately.'
  };
}

export const NPC_PERSONAS = {
  glitch: {
    id: 'glitch',
    name: 'Glitchy Background Villager',
    catchphrase: '"Nice weather! [walks smoothly into a wall for 8 seconds]"',
    desc: 'You radiate chaotic idle animations, forget why you entered rooms, and treat minor glitches as core personality traits.'
  },
  shop: {
    id: 'shop',
    name: 'Overpriced Potion Merchant',
    catchphrase: '"Browse my wares! (And 6 discounted snacks you didn’t need.)"',
    desc: 'You negotiate everything, optimize apps by color, and somehow always know the exact cost-benefit ratio of snacks.'
  },
  quest: {
    id: 'quest',
    name: 'Cryptic Side-Quest Giver',
    catchphrase: '"Seek the ancient receipt folded into a triangle..."',
    desc: 'You stare calmly into the middle distance, answer simple questions with riddles, and commit to bits out of pure pride.'
  },
  bard: {
    id: 'bard',
    name: 'Uninvited Tavern Bard',
    catchphrase: '"Anyway, here is a 4-minute lore ballad about my lunch!"',
    desc: 'You tap rhythms on every table, befriend strangers in cereal aisles, and turn minor events into dramatic epics.'
  }
};

export const NPC_PRIORITY = ['glitch', 'shop', 'quest', 'bard'];

export const NPC_QUESTIONS = [
  {
    prompt: "Someone says 'Hey, how’s it going?' in the hallway. You reply:",
    choices: [
      { label: "'Good, you?' even if your life is on fire", trait: 'quest', pts: 2 },
      { label: "'Welcome, traveler, browse my wares!'", trait: 'shop', pts: 2 },
      { label: "Walk directly into a doorframe and say 'Nice weather'", trait: 'glitch', pts: 2 },
      { label: 'Launch into a 4-minute lore dump about your lunch', trait: 'bard', pts: 2 }
    ]
  },
  {
    prompt: 'Your phone battery hits 2%. What do you do?',
    choices: [
      { label: 'Immediately bargain with friends for a charger', trait: 'shop', pts: 2 },
      { label: 'Stare at the screen calmly until it dies', trait: 'quest', pts: 2 },
      { label: 'Turn brightness to 100% to live dangerously', trait: 'glitch', pts: 2 },
      { label: 'Sing a dramatic farewell ballad to your group chat', trait: 'bard', pts: 2 }
    ]
  },
  {
    prompt: 'You enter a grocery store for 1 item. You leave with:',
    choices: [
      { label: 'The exact 1 item and a receipt folded into a triangle', trait: 'quest', pts: 2 },
      { label: "6 snacks on discount you didn't need", trait: 'shop', pts: 2 },
      { label: 'Nothing, because you forgot why you entered', trait: 'glitch', pts: 2 },
      { label: 'A new best friend you met in the cereal aisle', trait: 'bard', pts: 2 }
    ]
  },
  {
    prompt: 'How do you walk when you realize you’re going the wrong way?',
    choices: [
      { label: 'Pull out phone, pretend to read an urgent text, 180-degree pivot', trait: 'glitch', pts: 2 },
      { label: "Announce 'Plot twist!' out loud and turn around", trait: 'bard', pts: 2 },
      { label: 'Keep walking the wrong way for 2 blocks out of pride', trait: 'quest', pts: 2 },
      { label: 'Duck into the nearest shop to browse prices', trait: 'shop', pts: 2 }
    ]
  },
  {
    prompt: 'What is your signature idle animation?',
    choices: [
      { label: 'Checking the empty fridge every 10 minutes', trait: 'glitch', pts: 2 },
      { label: 'Tapping a rhythm on every table surface', trait: 'bard', pts: 2 },
      { label: 'Organizing apps by color', trait: 'shop', pts: 2 },
      { label: 'Staring into the middle distance contemplating lore', trait: 'quest', pts: 2 }
    ]
  },
  {
    prompt: 'Someone asks for advice. You give:',
    choices: [
      { label: 'A riddle that answers nothing', trait: 'quest', pts: 2 },
      { label: 'A 3-step cost-benefit breakdown', trait: 'shop', pts: 2 },
      { label: "'It is what it is' followed by finger guns", trait: 'glitch', pts: 2 },
      { label: 'A dramatic story about your cousin', trait: 'bard', pts: 2 }
    ]
  }
];

export const GHOSTED_STAGES = [
  {
    timestamp: 'Delivered 14 minutes ago',
    context: 'You sent: "Hey! Free to hang out Friday?"',
    choices: [
      { style: 'Calm', text: 'Put phone face-down and make tea.', drama: 5, outcome: 'Healthy behavior detected. Alarming.' },
      { style: 'Dramatic', text: 'Send "?" followed by "Did I offend you??"', drama: 25, outcome: 'Alex hasn’t even unlocked their phone yet.' },
      { style: 'Meme', text: 'Send a picture of a skeleton waiting on a bench.', drama: 10, outcome: 'Classic deflection. +10 comedy points.' },
      { style: 'Overthinking', text: 'Re-read your message 19 times to check if "Friday?" sounded aggressive.', drama: 20, outcome: 'You concluded the question mark was too hostile.' }
    ]
  },
  {
    timestamp: 'Read 1 hour ago',
    context: 'No reply yet...',
    choices: [
      { style: 'Calm', text: 'Assume they are driving, working, or napping.', drama: 5, outcome: 'Your blood pressure remains remarkably stable.' },
      { style: 'Dramatic', text: 'Post a cryptic song lyric on your story.', drama: 25, outcome: 'Subtlety has left the building.' },
      { style: 'Meme', text: 'Send "Blink twice if you were kidnapped by homework."', drama: 10, outcome: 'Low-pressure humor keeps the door open.' },
      { style: 'Overthinking', text: 'Check their Spotify activity to see if they’re listening to sad music.', drama: 20, outcome: 'Detective mode engaged. They are listening to lo-fi beats.' }
    ]
  },
  {
    timestamp: 'Typing... (for 4 seconds, then stopped)',
    context: 'The three dots vanished into the void.',
    choices: [
      { style: 'Calm', text: 'Smile and wait patiently.', drama: 5, outcome: 'Zen master energy.' },
      { style: 'Dramatic', text: 'Immediately type "I SAW THOSE THREE DOTS."', drama: 30, outcome: 'You scared the typing bubble back into hiding.' },
      { style: 'Meme', text: 'Send a GIF of popcorn being eaten.', drama: 10, outcome: 'Acknowledged the dots with grace.' },
      { style: 'Overthinking', text: 'Assume they typed a 5-paragraph rejection and deleted it.', drama: 25, outcome: 'In reality, their cat stepped on the keyboard.' }
    ]
  },
  {
    timestamp: 'Delivered 4 hours ago',
    context: 'Afternoon has turned into evening.',
    choices: [
      { style: 'Calm', text: 'Go play video games or watch a movie.', drama: 5, outcome: 'You remembered you have hobbies.' },
      { style: 'Dramatic', text: 'Draft a formal resignation letter from the friendship.', drama: 25, outcome: 'HR has rejected your resignation.' },
      { style: 'Meme', text: 'Send a raccoon eating trash with "Me waiting for plans".', drama: 10, outcome: 'Peak internet communication.' },
      { style: 'Overthinking', text: 'Convince yourself you accidentally insulted their favorite food last month.', drama: 20, outcome: 'Nobody remembers what you said about garlic bread.' }
    ]
  },
  {
    timestamp: 'Delivered 5 hours ago — Final Countdown',
    context: 'One last decision before the truth arrives...',
    choices: [
      { style: 'Calm', text: 'Stretch, drink water, and enjoy your evening.', drama: 5, outcome: 'Unbothered. Moisturized. Thriving.' },
      { style: 'Dramatic', text: 'Queue up a sad violin playlist and stare out a rainy window.', drama: 20, outcome: 'Cinema-grade melodrama achieved.' },
      { style: 'Meme', text: 'Send "Sending search party with snacks."', drama: 10, outcome: 'Snack diplomacy never fails.' },
      { style: 'Overthinking', text: 'Calculate whether "Friday" could be interpreted as a threat.', drama: 20, outcome: 'Your brain invented 6 new forms of punctuation anxiety.' }
    ]
  }
];

export const IQ_QUESTIONS = [
  {
    prompt: 'If a train leaves Chicago at 60 mph and another leaves New York at 70 mph, what color is your toothbrush?',
    choices: [
      { label: 'Blue', pts: 20 },
      { label: 'Thursday', pts: 35 },
      { label: 'Yes', pts: 30 },
      { label: 'I use a tiny broom', pts: 40 }
    ]
  },
  {
    prompt: 'Which number comes next in the sequence: 2, 4, 8, Potato?',
    choices: [
      { label: '16', pts: 15 },
      { label: 'Gravy', pts: 35 },
      { label: 'Triangle', pts: 30 },
      { label: 'Purple', pts: 25 }
    ]
  },
  {
    prompt: 'How many holes does a straw have?',
    choices: [
      { label: 'One very long hole', pts: 25 },
      { label: 'Two holes', pts: 25 },
      { label: 'Zero, it’s just rolled-up plastic', pts: 35 },
      { label: 'Ask the straw', pts: 40 }
    ]
  },
  {
    prompt: 'If you drop soap on the floor, is the floor clean or is the soap dirty?',
    choices: [
      { label: 'Floor is clean', pts: 20 },
      { label: 'Soap is dirty', pts: 20 },
      { label: 'Both are confused', pts: 35 },
      { label: 'Buy a new house', pts: 40 }
    ]
  },
  {
    prompt: 'Solve for X: X = ☕ + 💤.',
    choices: [
      { label: 'Monday Morning', pts: 35 },
      { label: '42', pts: 25 },
      { label: 'Error 404', pts: 30 },
      { label: 'A nap', pts: 40 }
    ]
  }
];

export function resolveIqTitle(score) {
  if (score <= 120) return 'Certified Baked Potato';
  if (score <= 145) return 'Honorary Wi-Fi Router';
  if (score <= 170) return '4D Chess Grandmaster (Playing Checkers)';
  return 'Galaxy-Brain Toaster';
}
