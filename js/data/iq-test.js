(function () {
  'use strict';

  window.UW.registerData('iqTest', {
    QUESTIONS: [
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
        prompt: 'Which number comes next: 2, 4, 8, Potato?',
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
          { label: 'Zero, it’s rolled-up plastic', pts: 35 },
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
        prompt: 'Solve for X: X = ☕ + 💤',
        choices: [
          { label: 'Monday Morning', pts: 35 },
          { label: '42', pts: 25 },
          { label: 'Error 404', pts: 30 },
          { label: 'A nap', pts: 40 }
        ]
      }
    ],
    resolveTitle: function (total) {
      if (total <= 120) return { title: 'Certified Baked Potato', emoji: '🥔' };
      if (total <= 145) return { title: 'Honorary Wi-Fi Router', emoji: '📡' };
      if (total <= 170) return { title: '4D Chess Grandmaster (Playing Checkers)', emoji: '♟️' };
      return { title: 'Galaxy-Brain Toaster', emoji: '🍞' };
    }
  });
})();
