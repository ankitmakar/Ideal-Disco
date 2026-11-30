(function () {
  'use strict';

  var SCENARIOS = [
    {
      id: 'talk_01',
      incoming: 'We need to talk.',
      choices: [
        { key: 'A', text: 'About what?? Tell me right now.', change: -12, flag: 'panic', feedback: 'Instant cortisol spike. You already deleted your browser history.' },
        { key: 'B', text: 'Okay, I’m listening. Everything good?', change: 3, flag: 'calm', feedback: 'Shockingly mature. Are you sure you’re playing the right game?' },
        { key: 'C', text: 'Am I cooked? Be honest.', change: -5, flag: 'self_roast', feedback: 'Pre-emptive self-roast respected, though unhelpful.' },
        { key: 'D', text: '[Send a GIF of a possum screaming]', change: -18, flag: 'meme', feedback: 'The possum did not de-escalate the situation.' }
      ]
    },
    {
      id: 'food_02',
      incoming: 'I don’t care where we eat, you pick.',
      choices: [
        { key: 'A', text: 'Let’s get tacos!', change: -8, flag: 'decisive', feedback: '“No, not tacos.” Classic trap.' },
        { key: 'B', text: 'Guess where I’m taking you! (pick their first guess)', change: 5, flag: 'genius', feedback: '300 IQ psychological maneuver. Battery restored!' },
        { key: 'C', text: 'I don’t care either, you pick.', change: -15, flag: 'loop', feedback: 'You created an infinite loop. Both of you starved.' },
        { key: 'D', text: 'Ice cubes and tap water.', change: -20, flag: 'meme', feedback: 'Technically a menu, emotionally a disaster.' }
      ]
    },
    {
      id: 'seen_03',
      incoming: 'Why did you leave me on read for 3 hours?',
      choices: [
        { key: 'A', text: 'My phone was on silent while I studied/worked, sorry!', change: 2, flag: 'calm', feedback: 'Reasonable explanation accepted with mild suspicion.' },
        { key: 'B', text: 'I replied in my head!', change: -10, flag: 'spacey', feedback: 'Telepathy is still in beta testing.' },
        { key: 'C', text: 'I was asleep. (You posted a story 20 minutes ago)', change: -22, flag: 'caught', feedback: 'Caught in 4K Ultra HD.' },
        { key: 'D', text: '[Leave THIS message on read too]', change: -25, flag: 'ghost_self', feedback: 'Bold strategy. Terrible outcome.' }
      ]
    },
    {
      id: 'hair_04',
      incoming: 'Do you notice anything different about me today?',
      choices: [
        { key: 'A', text: 'New haircut/outfit! Looks awesome!', change: 4, flag: 'observant', feedback: 'Lucky guess or genuine observation — either way, you survived.' },
        { key: 'B', text: 'Did you get taller?', change: -12, flag: 'clueless', feedback: 'Wrong direction entirely.' },
        { key: 'C', text: 'Uhh... new eyebrows?', change: -16, flag: 'panic', feedback: 'Never guess eyebrows.' },
        { key: 'D', text: 'Yes, your aura is 14% more radiant.', change: -4, flag: 'smooth_ish', feedback: 'Smooth enough to avoid immediate danger.' }
      ]
    },
    {
      id: 'ex_05',
      incoming: 'Why did you like a photo from 2019 at 2:30 AM?',
      choices: [
        { key: 'A', text: 'My thumb slipped while scrolling, I swear!', change: -10, flag: 'panic', feedback: 'The oldest excuse in the internet handbook.' },
        { key: 'B', text: 'I was doing deep historical research.', change: -14, flag: 'honest_weird', feedback: 'Honest, yet deeply unsettling.' },
        { key: 'C', text: 'It was an inspiring caption.', change: -8, flag: 'weak', feedback: 'Nobody reads 2019 captions at 2:30 AM.' },
        { key: 'D', text: '[Send a meme of a detective with a magnifying glass]', change: -18, flag: 'meme', feedback: 'Making jokes during an interrogation is a bold choice.' }
      ]
    },
    {
      id: 'fine_06',
      incoming: 'No, seriously, go hang out with your friends. I’m totally fine.',
      choices: [
        { key: 'A', text: 'Are you sure? We can hang out tomorrow instead!', change: 3, flag: 'caring', feedback: 'You read between the lines and chose peace.' },
        { key: 'B', text: 'Awesome, see ya tomorrow!', change: -18, flag: 'oblivious', feedback: 'You walked straight into the trap at full speed.' },
        { key: 'C', text: 'Okay cool, thanks for understanding! 👍', change: -22, flag: 'thumbs_up', feedback: 'The thumbs-up emoji dealt critical emotional damage.' },
        { key: 'D', text: 'Define ‘fine’ on a scale of 1 to thunderstorm.', change: -6, flag: 'self_roast', feedback: 'At least you knew you were in trouble.' }
      ]
    },
    {
      id: 'dream_07',
      incoming: 'I had a dream you were mean to me. Apologize.',
      choices: [
        { key: 'A', text: 'I’m so sorry, Dream-Me is a menace. Want snacks?', change: 5, flag: 'genius', feedback: 'You apologized to a fictional dream character and won.' },
        { key: 'B', text: 'That wasn’t even real!', change: -15, flag: 'logic_fail', feedback: 'Using logic against dream lore is strictly illegal.' },
        { key: 'C', text: 'Good, Dream-You deserved it.', change: -25, flag: 'villain', feedback: 'Unprovoked villain arc unlocked.' },
        { key: 'D', text: 'In my dream you owed me $50.', change: -8, flag: 'meme', feedback: 'Counter-suing in dream court.' }
      ]
    },
    {
      id: 'late_08',
      incoming: 'Where are you? We were supposed to meet 15 mins ago.',
      choices: [
        { key: 'A', text: 'Traffic/bus is delayed, 7 mins away — first drink is on me!', change: 2, flag: 'accountable', feedback: 'Accountability + free beverage = damage control.' },
        { key: 'B', text: 'Leaving in 5 mins! (still in pajamas)', change: -16, flag: 'liar', feedback: 'The GPS location share disagrees.' },
        { key: 'C', text: 'Time is a social construct.', change: -20, flag: 'philosopher', feedback: 'Philosophy did not get you there faster.' },
        { key: 'D', text: '[Turn phone on Airplane Mode]', change: -25, flag: 'ghost_self', feedback: 'Vanishing into thin air is not a transit plan.' }
      ]
    },
    {
      id: 'gift_09',
      incoming: 'Happy Anniversary! Hope you didn’t forget!',
      choices: [
        { key: 'A', text: 'Of course not! Dinner tonight is all set!', change: 5, flag: 'prepared', feedback: 'Calendar reminders saved your entire life.' },
        { key: 'B', text: 'Happy... Tuesday?', change: -24, flag: 'forgot', feedback: 'The silence after that text could power a wind farm.' },
        { key: 'C', text: 'Your gift is still shipping from overseas!', change: -12, flag: 'stall', feedback: 'Ordered 30 seconds ago with express shipping.' },
        { key: 'D', text: 'Wait — our anniversary is NEXT month!', change: 4, flag: 'uno_reverse', feedback: 'Uno Reverse Card! You actually checked the calendar.' }
      ]
    },
    {
      id: 'final_10',
      incoming: 'So... what are we?',
      choices: [
        { key: 'A', text: 'Two people who actually communicate pretty well. Let’s make it official.', change: 6, flag: 'sincere', feedback: 'Sincere, direct, and surprisingly wholesome.' },
        { key: 'B', text: 'Besties with mutual snack privileges?', change: -14, flag: 'friendzone', feedback: 'You friendzoned yourself at the finish line.' },
        { key: 'C', text: 'Carbon-based lifeforms floating on a space rock.', change: -18, flag: 'philosopher', feedback: 'Technically true, romantically catastrophic.' },
        { key: 'D', text: '[Send a “Connection Lost” error meme]', change: -22, flag: 'meme', feedback: 'You literally disconnected from the relationship.' }
      ]
    }
  ];

  function resolveEnding(battery, flags) {
    var memeCount = 0;
    var ghostCount = 0;
    for (var i = 0; i < flags.length; i += 1) {
      if (flags[i] === 'meme') memeCount += 1;
      if (flags[i] === 'ghost_self') ghostCount += 1;
    }

    if (memeCount >= 3) {
      return {
        id: 'meme_lord',
        emoji: '😎',
        title: 'Meme Lord Single',
        roast: 'You answered serious relationship questions exclusively with reaction memes. They blocked you in 4K. Legendary, yet single.'
      };
    }
    if (ghostCount >= 2) {
      return {
        id: 'mutually_vanished',
        emoji: '👻',
        title: 'Mutually Vanished',
        roast: 'You vanished so thoroughly that the relationship filed a missing-person report on both of you.'
      };
    }
    if (battery >= 80) {
      return {
        id: 'soulmate',
        emoji: '💞',
        title: 'Soulmate-ish',
        roast: 'Against all odds, you communicated like an emotionally mature adult. Suspiciously impressive.'
      };
    }
    if (battery >= 55) {
      return {
        id: 'barely',
        emoji: '🤕',
        title: 'Barely Survived',
        roast: 'The relationship is still breathing, though it has requested two weeks of paid sick leave.'
      };
    }
    if (battery >= 30) {
      return {
        id: 'complicated',
        emoji: '🌀',
        title: 'It’s Complicated',
        roast: 'Your relationship status is permanently stuck on “Buffering at 480p...”.'
      };
    }
    if (battery >= 10) {
      return {
        id: 'ghosted',
        emoji: '👻',
        title: 'Ghosted',
        roast: 'Their last-seen timestamp is now an archaeological artifact.'
      };
    }
    return {
      id: 'clown',
      emoji: '🤡',
      title: 'Clown of the Year',
      roast: 'Red nose equipped. Honk honk. At least you made the group chat laugh.'
    };
  }

  window.UW.registerData('breakup', {
    SCENARIOS: SCENARIOS,
    resolveEnding: resolveEnding
  });
})();
