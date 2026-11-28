// Lightweight Inline SVG Icon Map for Game Cards & Badges
export const GAME_ICONS = {
  'brain-cell-destroyer': '🧠',
  'useless-button': '🔴',
  'fake-update': '⏳',
  'infinite-loading': '🌀',
  'nope-button': '🙅',
  'button-escape': '🎯',
  'overthinking-machine': '💭',
  'excuse-generator': '📝',
  'compliment-machine': '✨',
  'fake-fortune-teller': '🔮',
  'life-rating': '📊',
  'red-flag-scanner': '🚩',
  'npc-detector': '🧙',
  'breakup-simulator': '💔',
  'ghosted-simulator': '👻',
  'relationship-text-decoder': '📱',
  'iq-test': '🥔',
  'reflex-test': '⚡',
  'rps-dumb-ai': '✊',
  'clicker-simulator': '🖱️',
  'whack-a-meme': '🔨',
  'memory-match': '🃏',
  'tiny-maze': '🧭',
  'guess-the-number': '🔢',
  'typing-chaos': '⌨️',
  'emoji-translation': '😎',
  'escape-the-website': '🚪'
};

export function createArcadeBadgeSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('d', 'M13 2L4 14h6l-1 8 9-12h-6l1-8z');
  svg.appendChild(path);
  return svg;
}
