(function () {
  'use strict';

  window.UW.registerData('npcQuiz', {
    PRIORITY: ['glitch', 'shop', 'quest', 'bard'],
    PERSONAS: {
      glitch: {
        id: 'glitch',
        emoji: '🧟',
        title: 'Glitchy Background Villager',
        description: 'You live at the edge of the render distance and occasionally T-pose for no reason.',
        catchphrase: '“I used to be an adventurer… then I walked into a doorframe.”'
      },
      shop: {
        id: 'shop',
        emoji: '🧪',
        title: 'Overpriced Potion Merchant',
        description: 'Everything is a bargain. Everything is also 40% more expensive than yesterday.',
        catchphrase: '“Welcome, traveler! Everything is for sale, including this sentence.”'
      },
      quest: {
        id: 'quest',
        emoji: '🗝️',
        title: 'Cryptic Side-Quest Giver',
        description: 'You answer questions with questions and trail off meaningfully.',
        catchphrase: '“Seek the thing that is not where you left it…”'
      },
      bard: {
        id: 'bard',
        emoji: '🎻',
        title: 'Uninvited Tavern Bard',
        description: 'You turn every moment into a ballad whether anyone requested it or not.',
        catchphrase: '“Gather round! I wrote a song about this exact awkward silence!”'
      }
    },
    QUESTIONS: [
      {
        prompt: 'Someone says “Hey, how’s it going?” in the hallway. You reply:',
        choices: [
          { label: '“Good, you?” even if your life is on fire', trait: 'quest', pts: 2 },
          { label: '“Welcome, traveler, browse my wares!”', trait: 'shop', pts: 2 },
          { label: 'Walk into a doorframe and say “Nice weather”', trait: 'glitch', pts: 2 },
          { label: 'Launch into a 4-minute lore dump about your lunch', trait: 'bard', pts: 2 }
        ]
      },
      {
        prompt: 'Your phone battery hits 2%. You:',
        choices: [
          { label: 'Bargain with friends for a charger', trait: 'shop', pts: 2 },
          { label: 'Stare calmly at the screen until it dies', trait: 'quest', pts: 2 },
          { label: 'Turn brightness to 100% to live dangerously', trait: 'glitch', pts: 2 },
          { label: 'Sing a dramatic farewell ballad to the group chat', trait: 'bard', pts: 2 }
        ]
      },
      {
        prompt: 'You enter a grocery store for 1 item. You leave with:',
        choices: [
          { label: 'The exact item and a receipt folded into a triangle', trait: 'quest', pts: 2 },
          { label: '6 discounted snacks you didn’t need', trait: 'shop', pts: 2 },
          { label: 'Nothing, because you forgot why you entered', trait: 'glitch', pts: 2 },
          { label: 'A new best friend from the cereal aisle', trait: 'bard', pts: 2 }
        ]
      },
      {
        prompt: 'You realise you’re walking the wrong way. You:',
        choices: [
          { label: 'Pretend to read an urgent text and pivot 180°', trait: 'glitch', pts: 2 },
          { label: 'Announce “Plot twist!” and turn around', trait: 'bard', pts: 2 },
          { label: 'Keep walking the wrong way for 2 blocks out of pride', trait: 'quest', pts: 2 },
          { label: 'Duck into the nearest shop to browse prices', trait: 'shop', pts: 2 }
        ]
      },
      {
        prompt: 'Your signature idle animation is:',
        choices: [
          { label: 'Checking the empty fridge every 10 minutes', trait: 'glitch', pts: 2 },
          { label: 'Tapping a rhythm on every table', trait: 'bard', pts: 2 },
          { label: 'Organizing apps by color', trait: 'shop', pts: 2 },
          { label: 'Staring into the distance contemplating lore', trait: 'quest', pts: 2 }
        ]
      },
      {
        prompt: 'Someone asks you for advice. You give:',
        choices: [
          { label: 'A riddle that answers nothing', trait: 'quest', pts: 2 },
          { label: 'A 3-step cost-benefit breakdown', trait: 'shop', pts: 2 },
          { label: '“It is what it is” followed by finger guns', trait: 'glitch', pts: 2 },
          { label: 'A dramatic story about your cousin', trait: 'bard', pts: 2 }
        ]
      }
    ]
  });
})();
