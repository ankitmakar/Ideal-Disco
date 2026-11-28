// Shared UI & Clipboard Helpers (strictly XSS-safe)
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === null || val === undefined) continue;
    if (key === 'className') {
      node.className = val;
    } else if (key === 'style' && typeof val === 'object') {
      Object.assign(node.style, val);
    } else if (key.startsWith('on') && typeof val === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else if (key === 'disabled' || key === 'checked' || key === 'readOnly') {
      node[key] = Boolean(val);
    } else {
      node.setAttribute(key, String(val));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function isReducedMotionActive(storage) {
  const pref = storage.getSettings().reducedMotion;
  if (pref === 'on') return true;
  if (pref === 'off') return false;
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export async function copyWithFallback(text, hostElement, statusNode = null) {
  const existing = hostElement.querySelector('.clipboard-fallback');
  if (existing) existing.remove();

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      if (statusNode) statusNode.textContent = 'Copied to clipboard!';
      return true;
    }
    throw new Error('Clipboard API unavailable');
  } catch {
    const wrap = el('div', { className: 'clipboard-fallback' });
    const note = el('span', { className: 'muted', style: { fontSize: '0.85rem' } }, 'Press Ctrl+C / Cmd+C to copy:');
    const area = el('textarea', { readOnly: true, 'aria-label': 'Copyable text' });
    area.value = text;
    wrap.append(note, area);
    hostElement.appendChild(wrap);
    area.focus();
    area.select();
    if (statusNode) statusNode.textContent = 'Press Ctrl+C / Cmd+C to copy.';
    return false;
  }
}

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
