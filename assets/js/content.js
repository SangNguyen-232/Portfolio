import { projects } from './data/projects.js';
import { timeline } from './data/experience.js';
import { skills, skillRows } from './data/skills.js';
import { tr, icon, tags, escape, repoLink } from './ui.js';

const grid = document.getElementById('projectGrid');
const filters = document.querySelector('.filters');
const skillGrid = document.getElementById('skillGrid');
const projectIcons = { embedded: 'cpu', systems: 'layers', applications: 'code' };
let language;

function preview(project) {
  const { id, cover, domain } = project;
  const { title, facts } = project[language];
  const label = tr('Enlarge concept art', 'Phóng to minh họa');
  return `<div class="project-media">
    <div class="cover">
      ${icon(projectIcons[domain])}
      ${cover ? `<button type="button" data-image="${id}" aria-haspopup="dialog" aria-label="${label} · ${escape(title)}">
        <img src="${cover}" loading="lazy" decoding="async" width="1000" height="500" alt="">
        <span class="art-label">${tr('Concept art', 'Minh họa')}</span>
        ${icon('expand')}
      </button>` : ''}
    </div>
    ${facts ? `<dl class="facts">${facts.map(([value, name]) =>
      `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>` : ''}
  </div>`;
}

function techStack({ stack }) {
  return `<div class="tech-stack">
    <span>${tr('Tech Stack:', 'Công nghệ:')}</span>
    ${tags(stack)}
  </div>`;
}

function card(project) {
  const { id, domain, category, repo, featured } = project;
  const { title, context, role, summary, flow } = project[language];
  const detail = tr('View details', 'Xem chi tiết');
  return `<article class="project surface${featured ? ' featured' : ''}" data-cat="${domain}" aria-labelledby="project-${id}" style="--vt: project-${id}">
    ${preview(project)}
    <div class="project-info">
      <span class="category">${icon(projectIcons[domain])}${escape(category[language])}${icon('traces')}</span>
      <h3 id="project-${id}">${escape(title)}</h3>
      <div class="project-meta">
        <p class="meta">${icon('date')}${escape(context)}</p>
        ${role ? `<p class="project-role">${escape(role)}</p>` : ''}
      </div>
      <p class="project-summary">${escape(summary)}</p>
      ${techStack(project)}
      <div class="project-actions">
        <button type="button" class="action-details" data-project="${id}" aria-haspopup="dialog" aria-label="${detail} · ${escape(title)}">${detail} ${icon('arrow')}</button>
        ${flow?.length ? `<button type="button" class="action-diagram" data-diagram="${id}" aria-haspopup="dialog" aria-label="${tr('View diagram', 'Xem sơ đồ')} · ${escape(project.diagram[language])}">${icon('flow')} ${tr('Diagram', 'Sơ đồ')}</button>` : ''}
        ${repoLink(repo, title)}
      </div>
    </div>
  </article>`;
}

function skillCard(skill, index) {
  return `<article class="skill surface" data-skill="${skill.icon}" style="--i:${index}">
    <div class="skill-head">
      <span class="skill-icon">${icon(skill.icon)}</span>
      <h3>${escape(skill[language])}</h3>
      <span class="skill-count" aria-hidden="true">${String(skill.stack.length).padStart(2, '0')}</span>
    </div>
    ${tags(skill.stack)}
  </article>`;
}

// Both copies have the same width so a half-track shift loops seamlessly.
// The labels are language-independent. Keep the tracks running across translations.
document.getElementById('skillRows').innerHTML = skillRows.map((row, index) => {
  const items = row.map(label => `<li class="mq">${escape(label)}</li>`).join('');
  return `<div class="marquee${index ? ' reverse' : ''}">
    <div class="track"><ul>${items}</ul><ul aria-hidden="true">${items}</ul></div>
  </div>`;
}).join('');

function educationHeader(entry) {
  return `<div class="tl-head">
    <span class="history-icon">${icon(entry.icon)}</span>
    <span class="pill">${escape(entry[language].period)}</span>
  </div>`;
}

function renderHistory() {
  const work = timeline.workTimeline[language];
  document.getElementById('workTimeline').innerHTML = `
    <div class="tl-item">
      <span class="tl-dot" aria-hidden="true"></span>
      <article class="tl-card surface" aria-labelledby="workTimeline-title">
        <span class="history-icon">${icon(timeline.workTimeline.icon)}</span>
        <div class="tl-head">
          <div>
            <h3 class="tl-role" id="workTimeline-title">${escape(work.title)}</h3>
            <div class="tl-company">
              <span>${escape(work.place)}</span>
              <span class="tl-type"><span aria-hidden="true">•</span><span class="pill amber">${escape(work.type)}</span></span>
            </div>
          </div>
          <span class="pill">${escape(work.period)}</span>
        </div>
        <ul class="tl-points">${work.points.map(line => `<li>${escape(line)}</li>`).join('')}</ul>
        ${techStack(timeline.workTimeline)}
      </article>
    </div>`;

  const degree = timeline.educationTimeline[language];
  const { startYear, endYear, progress } = timeline.educationTimeline;
  document.getElementById('educationTimeline').innerHTML = `
    <article class="edu surface">
      ${educationHeader(timeline.educationTimeline)}
      <h4>${escape(degree.place)}</h4>
      <p class="edu-degree">${escape(degree.title)}</p>
      <p class="edu-meta">${escape(degree.location)}</p>
      <div class="edu-progress">
        <div><span>${tr('Programme timeline', 'Tiến trình khóa học')}</span><span>${progress}%</span></div>
        <i aria-hidden="true" style="--w:${progress}%"></i>
        <div><span>${startYear}</span><span>${endYear}</span></div>
      </div>
    </article>`;

  const cert = timeline.certification[language];
  document.getElementById('languageCertificate').innerHTML = `
    <article class="edu surface">
      ${educationHeader(timeline.certification)}
      <h4>${escape(cert.title)}</h4>
      <p class="edu-meta">${escape(cert.subtitle)}</p>
      <div class="cert">
        <strong>${escape(cert.name)}</strong>
        <span class="pill">${escape(cert.score)}</span>
      </div>
      <div class="langs">
        <h5>${escape(cert.proficiency)}</h5>
        ${timeline.certification.languages.map(row => {
          const [name, level] = row[language];
          return `<div class="lang-row">
            <div><span>${escape(name)}</span><span>${escape(level)}</span></div>
            <i aria-hidden="true" style="--w:${row.width}%"></i>
          </div>`;
        }).join('')}
      </div>
    </article>`;
}

function applyFilter(active = filters.querySelector('[aria-pressed="true"]')) {
  const category = active.dataset.filter;
  const filtered = category !== 'all';
  // Slide between groups, but snap to the resized label on a language change.
  filters.classList.toggle('slide-pill', active.getAttribute('aria-pressed') !== 'true');
  for (const item of filters.children) item.setAttribute('aria-pressed', item === active);
  document.documentElement.dataset.filter = category;
  grid.classList.toggle('filtered', filtered);
  let count = 0;
  for (const card of grid.children) {
    card.hidden = filtered && category !== card.dataset.cat;
    if (!card.hidden) count++;
  }
  document.getElementById('resultCount').textContent = active.textContent.trim() + ' · ' +
    tr(`${count} ${count === 1 ? 'project' : 'projects'}`, `${count} dự án`);
  moveFilterPill();
}

// A shared link can target a card hidden by the current filter.
export function revealProject(project) {
  const filter = document.documentElement.dataset.filter;
  if (filter !== 'all' && filter !== project.domain) {
    applyFilter(filters.querySelector('[data-filter="all"]'));
  }
}

let activeFilterTransition;
filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-filter]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return applyFilter(button);
  }
  grid.classList.add('vt-filter');
  const transition = document.startViewTransition(() => applyFilter(button));
  activeFilterTransition = transition;
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (activeFilterTransition === transition) grid.classList.remove('vt-filter');
  }).catch(() => {});
});

function moveFilterPill() {
  const active = filters.querySelector('[aria-pressed="true"]');
  if (!active?.offsetWidth) return;
  filters.style.setProperty('--fx', active.offsetLeft + 'px');
  filters.style.setProperty('--fy', active.offsetTop + 'px');
  filters.style.setProperty('--fsx', (active.offsetWidth / 100).toFixed(4));
  filters.style.setProperty('--fsy', (active.offsetHeight / 44).toFixed(4));
  if (!filters.classList.contains('has-pill')) requestAnimationFrame(() => filters.classList.add('has-pill'));
}
new ResizeObserver(moveFilterPill).observe(filters);

// Covers are optional. Keep the icon, category, project copy and links if one fails.
grid.addEventListener('error', event => {
  event.target.closest('[data-image]')?.remove();
}, true);

export function renderContent(lang) {
  language = lang;
  // Preserve keyboard position when L replaces the translated grid content.
  const controls = () => [...grid.querySelectorAll('a, button')];
  const index = controls().indexOf(document.activeElement);
  grid.innerHTML = projects.map(card).join('');
  skillGrid.innerHTML = skills.map(skillCard).join('');
  renderHistory();
  applyFilter();
  if (index >= 0) controls()[index]?.focus();
}
