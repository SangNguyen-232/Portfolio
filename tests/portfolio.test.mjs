import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { projects, projectNeighbors } from '../assets/js/data/projects.js';
import { skills, skillRows } from '../assets/js/data/skills.js';
import { escape } from '../assets/js/ui.js';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const html = read('index.html');
const readme = read('README.md');
const fallback = html.match(/id="projectGrid"[\s\S]*?<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? '';

const groups = {
  embedded: ['embedded', 'nir-glucose', 'fpga'],
  systems: ['os-sim', 'network-app', 'async-sim'],
  applications: ['cryptochat', 'web'],
};
const allIds = Object.values(groups).flat();

test('Each project belongs to the right filter and keeps its shareable ID and position', () => {
  const buttons = [...html.matchAll(/<button [^>]*data-filter="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(buttons, ['all', ...Object.keys(groups)]);
  assert.deepEqual(projects.map(p => p.id), allIds);
  assert.deepEqual(projects.filter(p => p.featured).map(p => p.id), ['embedded', 'nir-glucose']);
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
  for (const { id, domain } of projects) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(groups[domain]?.includes(id), id);
  }
});

test('Previous and next wrap within the selected group or all projects', () => {
  for (const [filter, ids] of Object.entries({ all: allIds, ...groups })) {
    ids.forEach((id, i) => {
      const { prev, next } = projectNeighbors(projects.find(p => p.id === id), filter);
      assert.equal(prev.id, ids.at(i - 1), `${filter} · before ${id}`);
      assert.equal(next.id, ids[i + 1] ?? ids[0], `${filter} · after ${id}`);
    });
  }
});

test('The README and the no-JavaScript fallback match the cards', () => {
  const repos = projects.map(p => p.repo);
  assert.deepEqual([...fallback.matchAll(/<a href="([^"]+)"/g)].map(m => m[1]), repos);
  assert.deepEqual([...readme.matchAll(/^\| \[[^\]]+\]\(([^)]+)\) \|/gm)].map(m => m[1]), repos);
  for (const { repo, en: { title, summary } } of projects) {
    assert.ok(readme.includes(`[${title}](${repo}) | ${summary} |`), `README · ${title}`);
    assert.ok(fallback.includes(`<a href="${repo}">${escape(title)}</a> · ${escape(summary)}</p>`), title);
  }
});

test('The no-JavaScript skills list includes every card and scrolling skill once', () => {
  const content = html.match(/id="skillRows"[\s\S]*?<noscript>\s*<p>([\s\S]*?)<\/p>/)?.[1];
  assert.ok(content, 'Missing skills fallback');
  const labels = content.trim().split(/\s*·\s*/);
  const expected = [...skills.flatMap(skill => skill.stack), ...skillRows.flat()];
  assert.equal(new Set(labels).size, labels.length, 'Duplicate fallback skill');
  assert.deepEqual(new Set(labels), new Set(expected.map(escape)));
});

test('Network-App lists the same HTTP routes once in each language', () => {
  const network = projects.find(project => project.id === 'network-app');
  const routes = lang => network.pins.flatMap(row => row[lang].match(/\/[a-z-]+/g) ?? []);
  const en = routes('en');
  const vi = routes('vi');
  assert.equal(en.length, 15);
  assert.equal(new Set(en).size, en.length);
  assert.deepEqual(vi.sort(), en.sort());
});

test('The CV features both ESP32-S3 projects followed by the FPGA prototype', () => {
  const source = read('assets/docs/CV.tex');
  const repos = [...source.matchAll(/\\href\{(https:\/\/github\.com\/[^}]+)\}\{GitHub Repo\}/g)].map(m => m[1]);
  assert.deepEqual(repos, projects.filter(p => p.domain === 'embedded').map(p => p.repo));
  assert.doesNotMatch(source, /ParkWise/i);
  const nir = projects.find(p => p.id === 'nir-glucose');
  assert.equal(nir.en.context, 'Nov 2026 – Present · Team of 2');
  assert.equal(nir.vi.context, '11/2026 – Hiện tại · Nhóm 2 người');
  assert.match(source, /NIR Signal Acquisition for Glucose Research.*Team of 2.*Nov 2026 -- Present/);
});

test('CV contacts and browser copy buttons agree with the public links', () => {
  const source = read('assets/docs/CV.tex').replace(/^%.*$/gm, '');
  const links = [...source.matchAll(/\\href\{([^}]+)\}/g)].map(match => match[1]);
  assert.ok(links.some(url => url.startsWith('mailto:')));
  const published = html.match(/property="og:url" content="([^"]+)"/)?.[1];
  assert.ok(published && links.includes(published), 'Public URL mismatch');
  assert.ok(links.every(url => url === published || html.includes(`href="${url}"`)), 'CV destination missing from the page');
  const normalize = value => value.replace(/\D/g, '').replace(/^84/, '0');
  const phones = [...html.matchAll(/href="tel:([^"]+)"/g)].map(match => normalize(match[1]));
  const phone = source.match(/\\cvicon\{\\faPhone\}\\\s+([\d +]+)/)?.[1];
  assert.ok(phone && phones.length && phones.every(number => number === normalize(phone)), 'Phone mismatch');
  const copies = [...html.matchAll(/data-copy="([^"]+)"/g)].map(match => match[1]);
  assert.ok(copies.some(value => links.includes('mailto:' + value)), 'Email copy mismatch');
  assert.ok(copies.some(value => normalize(value) === phones[0]), 'Phone copy mismatch');
  assert.equal((html.match(/href="assets\/docs\/CV\.pdf"/g) ?? []).length, 2);
});

test('Scope canvas binds every project card ID', () => {
  const scope = read('assets/js/scope.js');
  for (const { id } of projects) {
    assert.ok(scope.includes(`project-${id}`), `Missing scope.js binding for ${id}`);
  }
});

test('Published docs exclude LaTeX build intermediates and project board names stay consistent', () => {
  const docFiles = readdirSync(new URL('assets/docs/', root));
  const forbidden = /\.(aux|fls|fdb_latexmk|log|out|synctex\.gz|xdv)$/i;
  assert.deepEqual(docFiles.filter(name => forbidden.test(name)), []);
  assert.doesNotMatch(read('assets/js/data/projects.js'), /\bYolo Uno\b/);
  const nir = projects.find(project => project.id === 'nir-glucose');
  for (const lang of ['en', 'vi']) {
    const chains = nir[lang].sections.map(section => section.states).filter(Boolean);
    assert.deepEqual(chains, [
      ['Idle', 'Running', 'Stopped', 'Fault'],
      ['Disconnected', 'Connected', 'Grace'],
    ]);
  }
});

test('The guide links the technical figures and expanded flows include their diagrams', () => {
  const guide = read('GUIDE.md');
  for (const id of ['nir-glucose', 'os-sim', 'network-app', 'async-sim']) {
    const { figure } = projects.find(project => project.id === id);
    assert.ok(guide.includes(`](${figure.src})`), `Missing guide link for ${id}`);
    if (id !== 'async-sim') assert.equal(figure.inDiagram, true, id);
  }
});

test('Project image filenames and SVG dimensions match the site', () => {
  const images = readdirSync(new URL('assets/images/', root)).map(name => 'assets/images/' + name);
  for (const { cover, figure } of projects) {
    for (const path of [cover, figure?.src].filter(Boolean)) {
      assert.ok(images.includes(path), path);
      assert.ok(statSync(new URL(path, root)).size > 0, path);
    }
    if (figure?.src.endsWith('.svg')) {
      const svg = read(figure.src).match(/<svg\b[^>]*>/)?.[0];
      assert.ok(svg, figure.src);
      for (const key of ['width', 'height']) {
        const value = svg.match(new RegExp(`\\s${key}\\s*=\\s*["'](\\d+)(?:px)?["']`))?.[1];
        assert.equal(Number(value), figure[key], `${figure.src} · ${key}`);
      }
    }
  }
});

function textList(items, field, min = 1, max = Infinity) {
  assert.ok(Array.isArray(items) && items.length >= min && items.length <= max, field);
  items.forEach((text, i) => assert.match(text, /\S/, `${field}[${i}]`));
}

for (const project of projects) {
  test(`${project.id} has matching English and Vietnamese content`, () => {
    assert.equal(new Set(project.stack).size, project.stack.length);
    for (const lang of ['en', 'vi']) {
      const data = project[lang];
      for (const key of ['title', 'context', 'role', 'scope', 'status', 'summary', 'problem', 'approach', 'outcome']) {
        assert.ok(data[key]?.trim(), `${lang}.${key}`);
      }
      const sentences = new Intl.Segmenter(lang, { granularity: 'sentence' });
      assert.equal([...sentences.segment(data.summary)].length, 5, `${lang}.summary`);
      assert.equal(data.facts.length, 3);
      assert.ok(project.category[lang]?.trim(), `${lang}.category`);
      assert.ok(project.diagram[lang]?.trim(), `${lang}.diagram`);
      if (project.cover) assert.ok(data.illustration?.trim());
      if (project.figure) textList(project.figure[lang], `${lang}.figure`, 2, 2);
      if (project.pinsTitle) assert.ok(project.pinsTitle[lang]?.trim(), `${lang}.pinsTitle`);
      for (const row of project.pins ?? []) {
        const label = lang === 'vi' ? row.pinVi ?? row.pin : row.pin;
        textList([label, row[lang]], `${lang}.pins · ${row.pin}`);
      }
      textList(data.constraints, `${lang}.constraints`);
      textList(data.verified, `${lang}.verified`);
      data.facts.forEach((pair, i) => textList(pair, `${lang}.facts[${i}]`, 2, 2));
      data.flow.forEach((step, i) => textList(step, `${lang}.flow[${i}]`, 2, 3));
      data.limits.forEach((limit, i) => textList(limit, `${lang}.limits[${i}]`, 3, 3));
      data.highlights.forEach((item, i) => {
        if (typeof item === 'string') assert.match(item, /\S/, `${lang}.highlights[${i}]`);
        else textList(item, `${lang}.highlights[${i}]`, 2, 2);
      });
      data.sections.forEach((section, i) => {
        const field = `${lang}.sections[${i}]`;
        assert.match(section.title, /\S/, field);
        if (section.note !== undefined) assert.match(section.note, /\S/, `${field}.note`);
        textList(section.paragraphs, `${field}.paragraphs`);
        if (section.states) {
          textList(section.states, `${field}.states`);
          assert.match(section.statesLabel, /\S/, `${field}.statesLabel`);
        }
      });
    }
    for (const key of ['constraints', 'flow', 'highlights', 'sections', 'verified', 'limits']) {
      assert.ok(project.en[key].length > 0, key);
      assert.equal(project.en[key].length, project.vi[key].length, key);
    }
  });
}
