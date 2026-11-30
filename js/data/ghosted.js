(function () {
  'use strict';

  window.UW.registerData('ghosted', [
    {
      timestamp: 'Delivered 14 minutes ago',
      context: 'You sent: “Hey! Free to hang out Friday?”',
      choices: [
        { style: 'Calm', drama: 5, text: 'Put phone face-down and make tea.', outcome: 'Healthy behavior detected. Alarming.' },
        { style: 'Dramatic', drama: 25, text: 'Send “?” followed by “Did I offend you??”', outcome: 'Alex hasn’t even unlocked their phone yet.' },
        { style: 'Meme', drama: 10, text: 'Send a picture of a skeleton waiting on a bench.', outcome: 'Classic deflection. +10 comedy points.' },
        { style: 'Overthinking', drama: 20, text: 'Re-read your message 19 times to check if “Friday?” sounded aggressive.', outcome: 'You concluded the question mark was too hostile.' }
      ]
    },
    {
      timestamp: 'Read 1 hour ago',
      context: 'No reply yet...',
      choices: [
        { style: 'Calm', drama: 5, text: 'Assume they are driving, working, or napping.', outcome: 'Your blood pressure remains remarkably stable.' },
        { style: 'Dramatic', drama: 25, text: 'Post a cryptic song lyric on your story.', outcome: 'Subtlety has left the building.' },
        { style: 'Meme', drama: 10, text: 'Send “Blink twice if you were kidnapped by homework.”', outcome: 'Low-pressure humor keeps the door open.' },
        { style: 'Overthinking', drama: 20, text: 'Check their music activity to see if they’re listening to sad songs.', outcome: 'Detective mode engaged. They are listening to lo-fi beats.' }
      ]
    },
    {
      timestamp: 'Typing… (for 4 seconds, then stopped)',
      context: 'The three dots appeared and vanished.',
      isTypingStage: true,
      choices: [
        { style: 'Calm', drama: 5, text: 'Smile and wait patiently.', outcome: 'Zen master energy.' },
        { style: 'Dramatic', drama: 30, text: 'Immediately type “I SAW THOSE THREE DOTS.”', outcome: 'You scared the typing bubble back into hiding.' },
        { style: 'Meme', drama: 10, text: 'Send a GIF of popcorn being eaten.', outcome: 'Acknowledged the dots with grace.' },
        { style: 'Overthinking', drama: 25, text: 'Assume they typed a 5-paragraph rejection and deleted it.', outcome: 'In reality, their cat stepped on the keyboard.' }
      ]
    },
    {
      timestamp: 'Delivered 4 hours ago',
      context: 'Still quiet on the line.',
      choices: [
        { style: 'Calm', drama: 5, text: 'Go play video games or watch a movie.', outcome: 'You remembered you have hobbies.' },
        { style: 'Dramatic', drama: 25, text: 'Draft a formal resignation letter from the friendship.', outcome: 'HR has rejected your resignation.' },
        { style: 'Meme', drama: 10, text: 'Send a raccoon eating trash with “Me waiting for plans”.', outcome: 'Peak internet communication.' },
        { style: 'Overthinking', drama: 20, text: 'Convince yourself you accidentally insulted their favorite food last month.', outcome: 'Nobody remembers what you said about garlic bread.' }
      ]
    },
    {
      timestamp: 'Delivered 1 day ago (it is now Thursday)',
      context: 'The final hour of suspense...',
      choices: [
        { style: 'Calm', drama: 5, text: 'Send “No rush — just checking in!”', outcome: 'Diplomatic. Terrifyingly mature.' },
        { style: 'Dramatic', drama: 30, text: 'Post “Loyalty is a myth.” on your story.', outcome: 'A mutual follower asks, “you ok?”' },
        { style: 'Meme', drama: 10, text: 'Send a picture of a tumbleweed rolling through an empty chat.', outcome: 'Tumbleweed in HD.' },
        { style: 'Overthinking', drama: 25, text: 'Write a 4-paragraph message, delete it, rewrite it, delete it again.', outcome: 'The drafts folder has seen things.' }
      ]
    }
  ]);
})();
