import { projects, projectNeighbors } from './data/projects.js';
import { revealProject } from './content.js';
import { icon, escape, formatText, tr, repoLink } from './ui.js';

const reader = document.getElementById('modalDialog');
const body = document.getElementById('modalBody');
const tabs = reader.querySelector('.reader-tabs');

const viewer = document.getElementById('viewer');
const viewport = document.getElementById('viewport');
const reset = document.getElementById('resetZoom');
const controls = viewer.querySelector('.zoom-controls');

let activeProject = null;
let openerId = null;
let activeTabId = 'overview';
let activeViewer = null;

function diagram(flow) {
  return `<ol class="flow">${flow.map(([key, description, guard], i) =>
    `<li${guard ? ' class="has-guard"' : ''}>
      <span class="node" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <b>${escape(key)}</b>
      <span class="flow-desc">${formatText(description)}</span>
      ${guard ? `<div class="flow-guard">
        <span class="guard-label">${icon('alert')}${tr('Guard / Fallback', 'Bảo vệ / Dự phòng')}</span>
        <span>${formatText(guard)}</span>
      </div>` : ''}
    </li>`).join('')}</ol>`;
}

function pinout(project, language) {
  if (!project.pins?.length) return '';
  const heading = project.pinsTitle?.[language] || tr('Pin assignments', 'Kết nối chân');
  return `<div class="pinout">
    <h3>${escape(heading)}</h3>
    <dl>${project.pins.map(item =>
      `<div><dt>${escape(tr(item.pin, item.pinVi ?? item.pin))}</dt><dd>${formatText(item[language])}</dd></div>`).join('')}</dl>
  </div>`;
}

function reportFigure(project, language, expanded = false) {
  const { figure } = project;
  if (!figure) return '';
  const [caption, alt] = figure[language];
  const image = `<img src="${escape(figure.src)}" width="${figure.width}" height="${figure.height}"
    alt="${escape(alt)}" loading="lazy">`;
  return `<figure class="report-figure">
    ${expanded ? image : `<button type="button" data-figure="${project.id}" aria-haspopup="dialog"
      aria-label="${tr('Enlarge diagram', 'Phóng to sơ đồ')} · ${escape(caption)}">
      ${image}${icon('expand')}
    </button>`}
    <figcaption>${escape(caption)}</figcaption>
  </figure>`;
}

function specStrip(data) {
  const items = [
    [tr('Role', 'Vai trò'), data.role],
    [tr('Scope', 'Phạm vi'), data.scope],
    [tr('Verification', 'Kiểm chứng'), data.status],
  ].filter(([, value]) => value);
  if (!items.length) return '';
  return `<dl class="spec-strip">${items.map(([label, value]) =>
    `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
}

function overview(project, language) {
  const data = project[language];
  return `
    ${specStrip(data)}
    <div class="problem">
      <div class="problem-block">
        <h3>${tr('Engineering problem', 'Bài toán kỹ thuật')}</h3>
        <p>${formatText(data.problem)}</p>
      </div>
      ${data.constraints?.length ? `<div class="problem-constraints">
        <h4>${tr('Key constraints', 'Ràng buộc chính')}</h4>
        <ul>${data.constraints.map(item => `<li>${formatText(item)}</li>`).join('')}</ul>
      </div>` : ''}
      ${data.approach ? `<div class="problem-approach">
        <h4>${tr('Core approach', 'Hướng giải quyết')}</h4>
        <p>${formatText(data.approach)}</p>
      </div>` : ''}
    </div>
    ${data.flow?.length ? `<div class="diagram-head">
      <h3>${escape(project.diagram[language])}</h3>
      <button type="button" data-diagram="${project.id}" aria-haspopup="dialog">${icon('expand')} ${tr('Expand', 'Phóng to')}</button>
    </div>${diagram(data.flow)}` : ''}`;
}

function implementation(project, language) {
  const data = project[language];
  const heading = project.teamImplementation
    ? tr('Team implementation', 'Phần triển khai của nhóm')
    : tr('My contribution', 'Phần việc của tôi');
  return `
    <h3>${heading}</h3>
    <ol class="highlights">${data.highlights.map(item =>
      Array.isArray(item)
        ? `<li><strong>${escape(item[0])}:</strong> ${formatText(item[1])}</li>`
        : `<li>${formatText(item)}</li>`).join('')}</ol>
    ${reportFigure(project, language)}
    ${pinout(project, language)}`;
}

function renderFsmStates(states, label) {
  if (!states?.length) return '';
  const aria = label || tr('FSM state sequence', 'Chuỗi trạng thái FSM');
  return `<ol class="fsm-chain" aria-label="${escape(aria)}">${states.map(state =>
    `<li><code>${escape(state)}</code></li>`).join('')}</ol>`;
}

function verification(project, language) {
  const data = project[language];
  const hasAudit = data.verified?.length || data.limits?.length;
  return `
    <div class="outcome">
      <h3>${tr('Results & scope', 'Kết quả & phạm vi')}</h3>
      <p>${formatText(data.outcome)}</p>
      ${project.accuracy ? `<dl class="comparison">${project.accuracy.map(row =>
        `<div><dt>${escape(row[language])}</dt>
          <dd style="--value:${row.percent}%">${row.percent.toLocaleString(language)}%</dd>
        </div>`).join('')}</dl>` : ''}
    </div>
    ${hasAudit ? `<div class="audit-grid">
      ${data.verified?.length ? `<section class="audit-panel verified" aria-label="${tr('Verified scope', 'Phạm vi đã kiểm chứng')}">
        <h4>${icon('check')}${tr('Verified scope', 'Đã kiểm chứng')}</h4>
        <ul>${data.verified.map(item => `<li>${formatText(item)}</li>`).join('')}</ul>
      </section>` : ''}
      ${data.limits?.length ? `<section class="audit-panel limits" aria-label="${tr('Known limitations and next steps', 'Giới hạn đã biết và hướng cải thiện')}">
        <h4>${icon('alert')}${tr('Known limits & next steps', 'Giới hạn đã biết & hướng xử lý')}</h4>
        <ul>${data.limits.map(([title, detail, nextStep]) => `<li>
          <strong>${formatText(title)}</strong>
          <p>${formatText(detail)}</p>
          ${nextStep ? `<p class="limit-next"><span>${tr('Next:', 'Hướng xử lý:')}</span> ${formatText(nextStep)}</p>` : ''}
        </li>`).join('')}</ul>
      </section>` : ''}
    </div>` : ''}
    <div class="topics-head">
      <h3>${tr('Design & verification', 'Thiết kế & kiểm chứng')}</h3>
      <button type="button" class="topics-toggle" data-toggle-topics></button>
    </div>
    ${data.sections.map(section => `<details class="topic" open>
      <summary>
        <span class="topic-heading">
          <span>${escape(section.title)}</span>
          ${section.note ? `<small>${escape(section.note)}</small>` : ''}
        </span>
        ${icon('plus')}
      </summary>
      ${renderFsmStates(section.states, section.statesLabel)}
      ${section.paragraphs.map(text => `<p>${formatText(text)}</p>`).join('')}
    </details>`).join('')}`;
}

function modalFooter(project, language) {
  const { prev, next } = projectNeighbors(project, document.documentElement.dataset.filter);
  const stepLabel = (item, direction) =>
    `${escape(item.category[language])} · ${direction} · ${escape(item[language].title)}`;
  return `<div class="modal-footer">
    <div class="modal-nav">
      <button type="button" class="btn secondary modal-step" data-switch-project="${prev.id}" aria-label="${stepLabel(prev, tr('Previous project', 'Dự án trước'))}">
        ${icon('arrow-left')} <span>${prev === next ? tr('Previous project', 'Dự án trước') : escape(prev.category[language])}</span>
      </button>
      <button type="button" class="btn secondary modal-step" data-switch-project="${next.id}" aria-label="${stepLabel(next, tr('Next project', 'Dự án tiếp theo'))}">
        <span>${prev === next ? tr('Next project', 'Dự án tiếp theo') : escape(next.category[language])}</span> ${icon('arrow')}
      </button>
    </div>
    <div class="modal-footer-actions">
      <button type="button" class="btn secondary" data-copy-project="${project.id}">
        ${icon('link')} ${icon('check')} <span aria-live="polite" aria-atomic="true">${tr('Copy link', 'Sao chép liên kết')}</span>
      </button>
      <button type="button" class="btn secondary" data-close id="modalFooterClose">${tr('Close', 'Đóng')}</button>
    </div>
  </div>`;
}

function syncTopicToggle() {
  const button = body.querySelector('[data-toggle-topics]');
  if (!button) return;
  const topics = [...body.querySelectorAll('details.topic')];
  const allOpen = topics.length > 0 && topics.every(el => el.open);
  button.setAttribute('aria-expanded', String(allOpen));
  button.textContent = allOpen ? tr('Collapse all', 'Thu gọn tất cả') : tr('Expand all', 'Mở tất cả');
}

function updateProjectHash(projectId, tabId, opening = false) {
  const hash = '#project=' + projectId + (tabId && tabId !== 'overview' ? '/' + tabId : '');
  // One history entry per reader visit. Tab and project changes stay in that entry.
  if (opening) history.pushState({ readerOpener: projectId }, '', hash);
  else if (location.hash !== hash) history.replaceState(history.state, '', hash);
}

function moveTabIndicator() {
  const active = tabs.querySelector('[aria-selected="true"]');
  if (!active?.offsetWidth) return;
  tabs.style.setProperty('--tx', active.offsetLeft + 'px');
  tabs.style.setProperty('--ts', (active.offsetWidth / 100).toFixed(4));
  if (!tabs.classList.contains('has-indicator')) {
    requestAnimationFrame(() => tabs.classList.add('has-indicator'));
  }
}
new ResizeObserver(moveTabIndicator).observe(tabs);

function selectTab(tab, { focus = true, syncHash = true } = {}) {
  for (const item of tabs.children) {
    const selected = item === tab;
    item.tabIndex = selected ? 0 : -1;
    item.setAttribute('aria-selected', selected);
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  activeTabId = tab.id.replace('tab-', '');
  if (reader.open) {
    moveTabIndicator();
    body.scrollTop = 0;
    if (focus) tab.focus({ preventScroll: true });
    if (syncHash && activeProject) updateProjectHash(activeProject.id, activeTabId);
  }
}

tabs.addEventListener('click', event => {
  const tab = event.target.closest('[role="tab"]');
  if (tab) selectTab(tab);
});
tabs.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const { target } = event;
  const next = {
    ArrowLeft: target.previousElementSibling || tabs.lastElementChild,
    ArrowRight: target.nextElementSibling || tabs.firstElementChild,
    Home: tabs.firstElementChild,
    End: tabs.lastElementChild,
  }[event.key];
  if (!next) return;
  event.preventDefault();
  selectTab(next);
});

function renderModal(project, tabId = 'overview', { openTopics } = {}) {
  const language = document.documentElement.lang;
  activeProject = project;
  reader.dataset.cat = project.domain;
  const { title, context } = project[language];
  document.getElementById('modalTitle').textContent = title;
  const views = [
    ['overview', tr('Overview', 'Tổng quan'), overview],
    ['implementation', tr('Implementation', 'Triển khai'), implementation],
    ['verification', tr('Verification', 'Kiểm chứng'), verification],
  ];
  tabs.classList.remove('has-indicator');
  tabs.innerHTML = views.map(([id, label]) =>
    `<button type="button" id="tab-${id}" role="tab" aria-controls="panel-${id}">${label}</button>`).join('');
  const meta = `<div class="reader-meta">
    <span class="meta">${icon('date')}${escape(context)}</span>
    ${repoLink(project.repo, title)}
  </div>`;
  body.innerHTML = meta + views.map(([id, , render]) =>
    `<div id="panel-${id}" role="tabpanel" aria-labelledby="tab-${id}" tabindex="0">
      ${render(project, language)}
    </div>`).join('') + modalFooter(project, language);

  if (openTopics) {
    const topics = body.querySelectorAll('details.topic');
    topics.forEach((el, i) => { el.open = openTopics.includes(i); });
  }
  syncTopicToggle();

  const targetTab = tabs.querySelector(`#tab-${tabId}`) || tabs.firstElementChild;
  selectTab(targetTab, { focus: false, syncHash: false });
}

function details(project, tabId = 'overview', { syncHash = true } = {}) {
  const wasOpen = reader.open;
  renderModal(project, tabId);
  if (syncHash) updateProjectHash(project.id, activeTabId, !wasOpen);
  if (!wasOpen || !syncHash) {
    // Forward may restore a visit after the user selected a different group.
    const opener = history.state?.readerOpener;
    openerId = opener && document.querySelector(`#projectGrid .project:not([hidden]) [data-project="${CSS.escape(opener)}"]`)
      ? opener : project.id;
  }
  if (!wasOpen) reader.showModal();
  moveTabIndicator();
  // Some engines retain the last scroll offset until the dialog is visible again.
  body.scrollTop = 0;
}

let scale = 100;
function setZoom(value) {
  // Keep the current point of interest in view when inspecting a large image.
  const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
  const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
  scale = Math.max(100, Math.min(250, value));
  viewport.style.setProperty('--scale', scale / 100);
  reset.textContent = scale + '%';
  reset.setAttribute('aria-label', reset.textContent + ' · ' + tr('Fit to screen', 'Vừa màn hình'));
  for (const button of controls.querySelectorAll('[data-step]')) {
    const atLimit = scale === (button.dataset.step === '1' ? 250 : 100);
    if (atLimit && button === document.activeElement) reset.focus({ preventScroll: true });
    button.disabled = atLimit;
  }
  if (scale === 100) viewport.scrollTo(0, 0);
  else viewport.scrollTo(centerX * viewport.scrollWidth - viewport.clientWidth / 2,
    centerY * viewport.scrollHeight - viewport.clientHeight / 2);
}

function inspect(project, mode) {
  const language = document.documentElement.lang;
  const { diagram: flow, figure } = mode;
  activeViewer = { project, mode: { diagram: flow, figure } };
  viewer.dataset.cat = project.domain;
  const title = document.getElementById('viewerTitle');
  controls.hidden = false;
  viewport.classList.toggle('media-view', !flow);
  if (flow) {
    title.textContent = project.diagram[language];
    const figureMarkup = project.figure?.inDiagram ? reportFigure(project, language, true) : '';
    viewport.innerHTML = figureMarkup + diagram(project[language].flow) + pinout(project, language);
  } else {
    const [caption, alt] = figure ? project.figure[language] :
      [tr('Concept illustration', 'Hình minh họa'), project[language].illustration];
    title.textContent = caption;
    const image = new Image();
    image.alt = alt;
    image.addEventListener('load', () => {
      image.style.setProperty('--ratio', image.naturalWidth / image.naturalHeight);
    }, { once: true });
    image.addEventListener('error', () => {
      if (!viewport.contains(image)) return;
      if (controls.contains(document.activeElement)) viewport.focus();
      controls.hidden = true;
      image.replaceWith(unavailable());
    }, { once: true });
    if (figure) image.className = 'original';
    viewport.replaceChildren(image);
    image.src = figure ? project.figure.src : project.cover;
  }
  if (!viewer.open) viewer.showModal();
  setZoom(100);
}

function unavailable() {
  const message = document.createElement('p');
  message.setAttribute('role', 'status');
  message.textContent = tr('Image unavailable', 'Không thể tải hình ảnh');
  return message;
}

// Re-render open dialogs in place when the visitor switches between EN and VI.
export function syncOpenDialogs() {
  if (reader.open && activeProject) {
    const scroll = body.scrollTop;
    const openTopics = [...body.querySelectorAll('details.topic')]
      .map((el, i) => (el.open ? i : -1))
      .filter(i => i >= 0);
    renderModal(activeProject, activeTabId, { openTopics });
    requestAnimationFrame(() => {
      moveTabIndicator();
      body.scrollTop = scroll;
    });
  }
  if (viewer.open && activeViewer) {
    const prevScale = scale;
    inspect(activeViewer.project, activeViewer.mode);
    setZoom(prevScale);
  }
}

// Translation rebuilds the cards. Find the current button after history restores the page.
function focusOpener() {
  if (!openerId) return;
  const button = document.querySelector(`#projectGrid [data-project="${CSS.escape(openerId)}"]`);
  openerId = null;
  button?.focus({ preventScroll: true });
  button?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

// Handle direct links as well as Back and Forward, including a nested viewer.
export function syncReaderWithHash() {
  const match = location.hash.match(/^#project=([a-z0-9-]+)(?:\/(overview|implementation|verification))?$/i);
  const record = match && projects.find(item => item.id === match[1].toLowerCase());
  if (viewer.open) viewer.close();
  if (!record) {
    if (reader.open) reader.close();
    focusOpener();
    return;
  }
  revealProject(record);
  if (!reader.open && !history.state?.readerOpener) {
    document.getElementById('projects').scrollIntoView({ behavior: 'instant' });
  }
  details(record, match[2]?.toLowerCase() || 'overview', { syncHash: false });
}

reader.addEventListener('close', () => {
  if (reader.open) return;
  activeProject = null;
  if (!openerId) return;
  if (history.state?.readerOpener) {
    history.back();
  } else {
    // A direct link has no in-page history entry to return to.
    history.replaceState(null, '', '#projects');
    focusOpener();
  }
});

viewer.addEventListener('close', () => {
  activeViewer = null;
});

// Keep the flow and route table usable if the optional diagram image fails.
viewport.addEventListener('error', event => {
  if (event.target.closest('.report-figure')) event.target.replaceWith(unavailable());
}, true);

// Preserve the caption and return focus to the panel if the image fails.
body.addEventListener('error', event => {
  const button = event.target.closest('[data-figure]');
  if (!button) return;
  if (button === document.activeElement) button.closest('[role="tabpanel"]').focus({ preventScroll: true });
  button.replaceWith(unavailable());
}, true);

body.addEventListener('toggle', event => {
  if (event.target.matches('details.topic')) syncTopicToggle();
}, true);

body.addEventListener('click', async event => {
  const toggleBtn = event.target.closest('[data-toggle-topics]');
  if (toggleBtn) {
    const topics = [...body.querySelectorAll('details.topic')];
    const shouldOpen = !topics.every(el => el.open);
    for (const el of topics) el.open = shouldOpen;
    syncTopicToggle();
    return;
  }

  const switchBtn = event.target.closest('[data-switch-project]');
  if (switchBtn) {
    const target = projects.find(item => item.id === switchBtn.dataset.switchProject);
    if (target) {
      details(target, 'overview');
      tabs.firstElementChild?.focus({ preventScroll: true });
    }
    return;
  }

  const copyBtn = event.target.closest('[data-copy-project]');
  if (copyBtn) {
    const url = new URL('#project=' + copyBtn.dataset.copyProject, location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      clearTimeout(copyBtn.copiedTimer);
      copyBtn.classList.add('copied');
      const label = copyBtn.querySelector('span');
      label.textContent = tr('Link copied', 'Đã sao chép');
      copyBtn.copiedTimer = setTimeout(() => {
        copyBtn.classList.remove('copied');
        label.textContent = tr('Copy link', 'Sao chép liên kết');
      }, 1800);
    } catch {
      window.prompt(tr('Automatic copy unavailable. Copy the selected link.', 'Không thể tự động sao chép. Hãy sao chép liên kết đã chọn.'), url);
    }
  }
});

controls.addEventListener('click', event => {
  if (event.target === reset) setZoom(100);
  if (event.target.dataset.step) setZoom(scale + Number(event.target.dataset.step) * 25);
});

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-project], [data-image], [data-diagram], [data-figure]');
  if (!trigger) return;
  const { project, image, diagram: flow, figure } = trigger.dataset;
  const record = projects.find(item => item.id === (project || image || flow || figure));
  if (!record || (flow && !record[document.documentElement.lang].flow?.length) ||
      (image && !record.cover) || (figure && !record.figure)) return;
  // WebKit may leave the previous section focused after a pointer click.
  // Give showModal() an explicit return target, including for nested diagrams.
  trigger.focus({ preventScroll: true });
  if (project) details(record);
  else inspect(record, trigger.dataset);
});
