import { renderContent } from './content.js';
import { syncOpenDialogs, openFromHash } from './reader.js';
import { tr, notify } from './ui.js';

const root = document.documentElement;
const byId = id => document.getElementById(id);
const nav = byId('nav');
const progress = byId('scrollProgressBar');
const workTimeline = byId('workTimeline');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const burger = byId('burger');
const menu = byId('mobileMenu');
const shortcuts = byId('shortcutsModal');
const characterShortcuts = byId('characterShortcuts');
const language = byId('langToggle');
const theme = byId('themeToggle');
const toTop = byId('toTop');
// Animated transitions are optional: skip them for reduced motion or older browsers.
const canTransition = () => 'startViewTransition' in document && !reducedMotion.matches;
const stored = key => {
  try { return localStorage.getItem('sang_portfolio_' + key); } catch { return null; }
};
function save(key, value) {
  try { localStorage.setItem('sang_portfolio_' + key, value); } catch { /* Keep the in-page state. */ }
}

const links = [...menu.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
let frame;
let activeIndex = -1;
function updateLocation() {
  frame = null;
  const bar = nav.offsetHeight;
  const distance = root.scrollHeight - window.innerHeight;
  let next;
  if (window.scrollY >= distance - 2) {
    // At the bottom more than one anchor can share the same scroll offset.
    const hashId = location.hash.startsWith('#project=') ? 'projects' : location.hash.slice(1);
    const target = byId(hashId);
    const section = target?.closest('main > section');
    next = section && target.getBoundingClientRect().top >= bar - 1
      ? sections.indexOf(section) : sections.length - 1;
  } else {
    next = Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= bar + 45));
  }
  if (!reducedMotion.matches) {
    const { top, height } = workTimeline.getBoundingClientRect();
    const fraction = (window.innerHeight * 0.7 - top) / (height || 1);
    workTimeline.style.setProperty('--tl', Math.max(0, Math.min(1, fraction)).toFixed(3));
  }
  nav.classList.toggle('scrolled', window.scrollY > 40);
  const ratio = Math.max(0, Math.min(1, window.scrollY / (distance || 1)));
  progress.style.transform = `scaleX(${ratio})`;
  toTop.style.setProperty('--progress', (ratio * 100).toFixed(1));
  toTop.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
  if (next === activeIndex) return;
  links[activeIndex]?.removeAttribute('aria-current');
  links[next].setAttribute('aria-current', 'location');
  activeIndex = next;
  root.dataset.section = sections[next].id;
  moveIndicator();
}

function moveIndicator() {
  const link = links[activeIndex];
  const width = link?.offsetWidth;
  if (!width) return;
  menu.style.setProperty('--ix', link.offsetLeft + 'px');
  menu.style.setProperty('--is', (width / 100).toFixed(4));
  menu.style.setProperty('--ibs', (Math.max(12, width - 24) / 100).toFixed(4));
  if (!menu.classList.contains('has-indicator')) {
    requestAnimationFrame(() => menu.classList.add('has-indicator'));
  }
}

function requestUpdate() {
  if (!frame) frame = requestAnimationFrame(updateLocation);
}

function toggleMenu(open, restore = false) {
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? tr('Close menu', 'Đóng menu') : tr('Open menu', 'Mở menu'));
  nav.classList.toggle('open', open);
  if (open) (menu.querySelector('[aria-current]') || links[0]).focus();
  if (restore) burger.focus({ preventScroll: true });
}

function syncTheme() {
  const light = root.dataset.theme === 'light';
  theme.title = light ? tr('Switch to dark mode', 'Dùng chế độ tối') : tr('Switch to light mode', 'Dùng chế độ sáng');
  theme.setAttribute('aria-label', theme.title);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}

// Remember the original English before the first translation.
const texts = [...document.querySelectorAll('[data-vi]')].map(el => [el, el.textContent]);
const labels = [...document.querySelectorAll('[data-vi-label]')].map(el => [el, el.getAttribute('aria-label')]);

// The temporary overlay preserves the heading's size and accessible name.
function revealSectionTitle(title) {
  const label = title.firstElementChild;
  if (reducedMotion.matches || label.getClientRects().length > 1) return;
  const text = label.textContent;
  const symbols = '0123456789ABCDEF';
  const overlay = document.createElement('span');
  overlay.setAttribute('aria-hidden', 'true');
  title.append(overlay);
  const start = performance.now();
  function step(now) {
    const progress = (now - start) / 14;
    if (reducedMotion.matches || label.textContent !== text || progress >= text.length + 6) {
      overlay.remove();
      return;
    }
    overlay.textContent = [...text].map((char, i) => {
      if (i > progress) return '';
      if (char === ' ' || i + 6 < progress) return char;
      return symbols[Math.floor(Math.random() * symbols.length)];
    }).join('');
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('revealed');
    if (entry.target.matches('.trace-head')) revealSectionTitle(entry.target.querySelector('.trace-title'));
    reveal.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -4%' }) : null;

const tilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
function trackSurface(surface) {
  let pending;
  function clear() {
    cancelAnimationFrame(pending);
    for (const key of ['--rx', '--ry', '--x', '--y']) surface.style.removeProperty(key);
  }
  surface.addEventListener('pointermove', event => {
    if (!tilt.matches || event.pointerType !== 'mouse') return;
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const box = surface.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      // Limit displacement of the outer edges on wide cards.
      surface.style.setProperty('--rx', (0.5 - y) * Math.min(5, 1700 / box.height) + 'deg');
      surface.style.setProperty('--ry', (x - 0.5) * Math.min(5, 1700 / box.width) + 'deg');
      surface.style.setProperty('--x', x * 100 + '%');
      surface.style.setProperty('--y', y * 100 + '%');
    });
  });
  surface.addEventListener('pointerleave', clear);
  surface.addEventListener('pointercancel', clear);
}

// Static surfaces persist across translations, so bind their pointer listeners only once.
for (const card of document.querySelectorAll('#hero .surface, .cv-card')) trackSurface(card);

const heroSection = byId('hero');
let heroFrame;
function clearHeroSpot() {
  cancelAnimationFrame(heroFrame);
  heroSection.classList.remove('hero-lit');
}
heroSection.addEventListener('pointermove', event => {
  if (!tilt.matches || event.pointerType !== 'mouse' || root.classList.contains('no-led')) return;
  cancelAnimationFrame(heroFrame);
  heroFrame = requestAnimationFrame(() => {
    const box = heroSection.getBoundingClientRect();
    heroSection.style.setProperty('--hx', (event.clientX - box.left).toFixed(1) + 'px');
    heroSection.style.setProperty('--hy', (event.clientY - box.top).toFixed(1) + 'px');
    heroSection.classList.add('hero-lit');
  });
}, { passive: true });
heroSection.addEventListener('pointerleave', clearHeroSpot);
heroSection.addEventListener('pointercancel', clearHeroSpot);

function prepareCards() {
  reveal?.disconnect();
  for (const card of document.querySelectorAll(':is(.surface, .trace-head, .marquee, .section h2):not(.revealed)')) {
    if (reveal) reveal.observe(card);
    else card.classList.add('revealed');
  }
  for (const card of document.querySelectorAll('.grid .surface, .tl-card, .edu')) trackSurface(card);
}

function translate(lang) {
  root.lang = lang;
  for (const [el, original] of texts) el.textContent = tr(original, el.dataset.vi);
  for (const [el, original] of labels) el.setAttribute('aria-label', tr(original, el.dataset.viLabel));
  language.title = tr('EN / VI · Switch to Vietnamese', 'EN / VI · Chuyển sang tiếng Anh');
  language.setAttribute('aria-label', language.title);
  document.title = byId('name').firstElementChild.textContent + ' — ' + document.querySelector('.role').textContent;
  for (const el of document.querySelectorAll('[data-copy]')) el.title = el.getAttribute('aria-label');
  toggleMenu(false);
  syncTheme();
  renderContent(lang);
  syncOpenDialogs();
  prepareCards();
  requestUpdate();
  moveIndicator();
}

const modalLanguage = byId('modalLangToggle');
if (modalLanguage) modalLanguage.addEventListener('click', () => language.click());

language.addEventListener('click', () => {
  const next = tr('vi', 'en');
  const swap = () => { translate(next); save('lang', root.lang); };
  if (canTransition()) {
    const t = document.startViewTransition(swap);
    t.ready.catch(() => {});
    t.finished.catch(() => {});
  } else swap();
});

// The new theme grows as a circle from the toggle.
let activeThemeTransition;
theme.addEventListener('click', () => {
  const swap = () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    syncTheme();
    save('theme', root.dataset.theme);
  };
  if (!canTransition()) return swap();
  const { left, top, width, height } = theme.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('theme-transition');
  const transition = document.startViewTransition(swap);
  activeThemeTransition = transition;
  transition.ready.then(() => {
    const toLight = root.dataset.theme === 'light';
    const reveal = { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] };
    if (toLight) reveal.opacity = [0, 1];
    root.animate(reveal, {
      duration: 560,
      easing: toLight ? 'ease' : 'cubic-bezier(.2, .8, .2, 1)',
      pseudoElement: '::view-transition-new(root)',
    });
  }).catch(() => {});
  transition.finished.finally(() => {
    if (activeThemeTransition === transition) root.classList.remove('theme-transition');
  }).catch(() => {});
});

burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  toggleMenu(false);
  const target = document.querySelector(link.hash);
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !burger.contains(event.target) && nav.classList.contains('open')) {
    toggleMenu(false);
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
});
let compact = burger.offsetWidth > 0;
new ResizeObserver(() => {
  const height = nav.offsetHeight + 'px';
  if (root.style.getPropertyValue('--header-height') !== height) root.style.setProperty('--header-height', height);
  moveIndicator();
  const next = burger.offsetWidth > 0;
  if (compact === next) return;
  compact = next;
  toggleMenu(false, compact && menu.contains(document.activeElement));
}).observe(nav);
window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
reducedMotion.addEventListener('change', requestUpdate);
window.addEventListener('hashchange', () => {
  openFromHash();
  requestUpdate();
});
new ResizeObserver(requestUpdate).observe(document.body);

// Native dialogs keep the background inert and return focus to the opener on close.
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-close]')) return dialog.close();
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}

characterShortcuts.checked = stored('shortcuts') !== 'off';
characterShortcuts.addEventListener('change', () => save('shortcuts', characterShortcuts.checked ? 'on' : 'off'));
byId('shortcutsHelperBtn').addEventListener('click', event => {
  event.currentTarget.focus({ preventScroll: true });
  shortcuts.showModal();
});
const backgroundEffects = byId('backgroundEffects');
backgroundEffects.checked = !root.classList.contains('no-led');
backgroundEffects.addEventListener('change', () => {
  root.classList.toggle('no-led', !backgroundEffects.checked);
  save('led', backgroundEffects.checked ? 'on' : 'off');
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) return toggleMenu(false, true);
  if (!characterShortcuts.checked || event.ctrlKey || event.altKey || event.metaKey || event.repeat || event.isComposing) return;
  if (event.key === '?' && shortcuts.open) return shortcuts.close();
  if (document.querySelector('dialog[open]') || event.target.isContentEditable ||
      event.target.matches('input, textarea, select')) return;
  const key = event.key.toLowerCase();
  if (!['l', 't', 'p', 'b', '?'].includes(key)) return;
  event.preventDefault();
  if (nav.classList.contains('open')) toggleMenu(false, true);
  if (key === 'l') language.click();
  if (key === '?') shortcuts.showModal();
  if (key === 'b') backgroundEffects.click();
  if (key === 't' || key === 'p') {
    const target = byId(key === 't' ? 'term' : 'projects');
    target.focus({ preventScroll: true });
    (key === 't' ? heroSection : target).scrollIntoView();
  }
});

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      clearTimeout(button.copiedTimer);
      button.classList.add('copied');
      button.copiedTimer = setTimeout(() => button.classList.remove('copied'), 1800);
      notify(value.includes('@') ? tr('Email copied', 'Đã sao chép email') :
        tr('Phone number copied', 'Đã sao chép số điện thoại'));
    } catch {
      window.prompt(tr('Automatic copy unavailable. Copy the selected text.', 'Không thể tự động sao chép. Hãy sao chép nội dung đã chọn.'), value);
    }
  });
}

translate(stored('lang') === 'vi' ? 'vi' : 'en');
openFromHash();
document.fonts?.ready.then(moveIndicator);
