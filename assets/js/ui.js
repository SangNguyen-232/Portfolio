export const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const tr = (en, vi) => document.documentElement.lang === 'vi' ? vi : en;

// The templates use local project data only. Keep code fragments and math as text.
export function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// Safely format inline technical tokens wrapped in backticks after escaping HTML.
export function formatText(value) {
  return escape(value).replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function tags(stack) {
  return `<ul class="tags">${stack.map((item, i) =>
    `<li class="tag" style="--i:${i}">${escape(item)}</li>`).join('')}</ul>`;
}

export function repoLink(repo, title) {
  return `<a href="${escape(repo)}" target="_blank" rel="noopener" aria-label="GitHub · ${escape(title)}">${icon('github')} GitHub ${icon('out')}</a>`;
}

let toastTimer;
export function notify(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  clearTimeout(toastTimer);
  el.textContent = message;
  toastTimer = setTimeout(() => { el.textContent = ''; }, 3200);
}
