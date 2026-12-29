const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const forcedColors = matchMedia('(forced-colors: active)');
const dark = [[70, 237, 196], [255, 196, 120], [204, 246, 242], [92, 212, 255], [177, 163, 255]];
const light = [[0, 107, 87], [153, 77, 8], [28, 78, 118], [11, 95, 142], [86, 63, 163]];
const FONT = getComputedStyle(document.documentElement).getPropertyValue('--mono').trim();

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(3)})`;

// Each graph has 3D nodes n and edges e connecting pairs of node indices.
const cube = () => {
  const s = 0.62;
  const n = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) n.push([x * s, y * s, z * s]);
  n.push([0, 0, 0]);
  const e = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let i = 0; i < 8; i += 2) e.push([i, 8]);
  return { n, e };
};

const stack = (k = 3) => {
  const n = [], e = [];
  for (let l = 0; l < k; l++) {
    const y = (l - (k - 1) / 2) * 0.55, b = n.length;
    n.push([-0.7, y, -0.5], [0.7, y, -0.5], [0.7, y, 0.5], [-0.7, y, 0.5]);
    e.push([b, b + 1], [b + 1, b + 2], [b + 2, b + 3], [b + 3, b]);
    if (l) for (let i = 0; i < 4; i++) e.push([b - 4 + i, b + i]);
  }
  return { n, e };
};

const ring = (m, hub = true) => {
  const n = [], e = [];
  for (let i = 0; i < m; i++) {
    const a = (i / m) * Math.PI * 2;
    n.push([Math.cos(a) * 0.8, Math.sin(a) * 0.8, i % 2 ? 0.35 : -0.35]);
  }
  for (let i = 0; i < m; i++) e.push([i, (i + 1) % m]);
  if (hub) {
    n.push([0, 0, 0]);
    e.push([0, m], [Math.floor(m / 2), m]);
  }
  return { n, e };
};

const tree = () => ({
  n: [[0, -0.8, 0], [-0.55, -0.1, 0.2], [0.55, -0.1, 0.2], [-0.8, 0.6, 0.45], [-0.3, 0.6, 0.45], [0.3, 0.6, 0.45], [0.8, 0.6, 0.45]],
  e: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]
});

const wave = () => {
  const n = [], e = [];
  for (let i = 0; i < 14; i++) n.push([-0.9 + i * (1.8 / 13), Math.floor(i / 2) % 2 ? -0.35 : -0.05, -0.3]);
  for (let i = 0; i < 13; i++) e.push([i, i + 1]);
  const b = n.length;
  for (let i = 0; i < 10; i++) n.push([-0.9 + i * (1.8 / 9), Math.floor(i / 3) % 2 ? 0.7 : 0.4, 0.35]);
  for (let i = 0; i < 9; i++) e.push([b + i, b + i + 1]);
  return { n, e };
};

const mesh = () => ({
  n: [[0, -0.7, 0], [-0.7, 0.4, 0.3], [0.7, 0.4, 0.3], [0, 0.1, -0.5]],
  e: [[0, 1], [0, 2], [1, 2], [3, 0], [3, 1], [3, 2]]
});

const pyramid = () => {
  const n = [[0, -0.8, 0]];
  for (const y of [-0.1, 0.6]) {
    const s = 0.35 + (y + 0.8) * 0.5;
    n.push([-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]);
  }
  const e = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1], [1, 5], [2, 6], [3, 7], [4, 8], [5, 6], [6, 7], [7, 8], [8, 5]];
  return { n, e };
};

// Map each graph and its cycling status labels to a section and side rail.
const BIND = [
  { sel: '#hero', side: 0, tag: 'CPU Pipeline LX7', build: cube, ops: ['IF', 'ID', 'EX', 'MEM', 'WB'] },
  { sel: '#hero', side: 1, tag: 'Register File', build: stack, ops: ['R0', 'R1', 'R2', 'R3', 'PC', 'SP'] },
  { sel: '#about', side: 0, tag: 'Dual-Core SoC', build: mesh, ops: ['Core0', 'Core1', 'AXI', 'Core0'] },
  { sel: '#about', side: 1, tag: 'Clock / PLL', build: wave, ops: ['XTAL 40MHz', 'PLL x6', 'SYS 240MHz'] },
  { sel: '.project[aria-labelledby="project-embedded"]', side: 0, tag: 'FreeRTOS Scheduler', build: () => ring(7), ops: ['READY', 'RUNNING', 'BLOCKED', 'Mutex take', 'Mutex give'] },
  { sel: '.project[aria-labelledby="project-embedded"]', side: 1, tag: 'INT8 forecast', build: () => stack(4), ops: ['8 inputs', 'Dense 64', 'Dense 32', '3 scores'] },
  { sel: '.project[aria-labelledby="project-nir-glucose"]', side: 0, tag: 'NIR LED cycle', build: () => ring(4, false), ops: ['Both HIGH', 'GPIO18 LOW', 'Both HIGH', 'GPIO21 LOW'] },
  { sel: '.project[aria-labelledby="project-nir-glucose"]', side: 1, tag: 'Optical signal', build: wave, ops: ['OPT101', 'ADS1115 AIN0', 'I2C read', 'USB CDC JSON'] },
  // INIT and DISPLAY_ON run once after reset, outside the LCD refresh loop.
  { sel: '.project[aria-labelledby="project-fpga"]', side: 0, tag: 'LCD refresh loop', build: () => ring(7, false), ops: ['CLEAR_ON', 'SET_CURSOR1', 'WRITE_LINE1', 'SET_CURSOR2', 'WRITE_LINE2', 'IDLE', 'CHECK_UPDATE'] },
  { sel: '.project[aria-labelledby="project-os-sim"]', side: 1, tag: 'MLQ · Paging OS', build: () => stack(4), ops: ['MLQ 0..139', 'Timer tick', 'VMA0 sbrk', '256B page', 'FIFO swap'] },
  { sel: '.project[aria-labelledby="project-network-app"]', side: 0, tag: 'HTTP Proxy · TCP', build: () => ring(4), ops: ['Proxy :8080', 'Node :9001', 'TCP peer', 'Node :9002', 'HTTP sync'] },
  { sel: '.project[aria-labelledby="project-async-sim"]', side: 1, tag: 'DES Queue Network', build: () => ring(5, false), ops: ['SourceLP', 'Dispatcher', 'WorkerLP', 'IoLP', 'SinkLP'] },
  { sel: '.project[aria-labelledby="project-cryptochat"]', side: 0, tag: 'E2EE · X.509 PKI', build: () => ring(6), ops: ['Ed25519 CA', 'OCSP Nonce', 'X25519', 'HKDF-SHA256', 'AES-GCM'] },
  { sel: '.project[aria-labelledby="project-web"]', side: 1, tag: 'Payment & Finance', build: stack, ops: ['Pending_Payment', 'settleSessions', 'Paid', 'PDF receipt'] },
  { sel: '#education', side: 0, tag: 'AVL Tree', build: tree, ops: ['insert', 'rotate', 'balance'] },
  { sel: '#education', side: 1, tag: 'Dijkstra Graph', build: pyramid, ops: ['relax', 'relax', 'path'] },
  { sel: '#skills', side: 0, tag: 'Memory Hierarchy', build: pyramid, ops: ['Regs', 'L1', 'SRAM', 'Flash'] },
  { sel: '#skills', side: 1, tag: 'SPI / I2C Bus', build: wave, ops: ['SCK', 'MOSI', '/CS'] },
  { sel: '#experience', side: 0, tag: 'Sensor ADC', build: cube, ops: ['sample', 'hold', 'convert'] },
  { sel: '#experience', side: 1, tag: 'UART DMA Ring', build: () => ring(8), ops: ['wr', 'rd'] },
  { sel: '#contact', side: 0, tag: 'NVIC Vectors', build: () => stack(4), ops: ['Reset', 'SysTick', 'UART0', 'GPIO'] },
  { sel: '#contact', side: 1, tag: 'Serial Transceiver', build: wave, ops: ['TX', 'RX', '115200 8N1'] }
];

function initNeuralNetwork(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const root = document.documentElement;
  const hero = document.querySelector('.hero-wrap');
  const cardSelector = 'main .surface:not(.edu), .education-shell';
  const textSelector = '#term, .hero-details, .profile-copy, .section-head, .section .wrap > h2, .tl-card, .education-shell, #contact .wrap, footer';
  const mods = BIND.map(({ build, ...binding }, idx) => {
    const g = build();
    // Projection of the bounding sphere at camera distance 3.6, valid for every rotation.
    const radius = Math.max(...g.n.map(point => Math.hypot(...point)));
    const extent = radius / Math.sqrt(1 - (radius / 3.6) ** 2);
    return { ...binding, idx, g, extent };
  });
  const chains = [[], []];
  const cam = { mx: 0, my: 0, tmx: 0, tmy: 0 };
  const limited = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  let C = dark;
  let W = 0, H = 0, minL = 0, maxR = 0;
  let sideL, sideR, compact, frameInterval;
  let time = 1.8, last = 0, rafId = null, paused = true;
  let layoutDirty = true, resizePending = true, scrollPending = false;
  let scrollY = window.scrollY;
  let cards = [], quiet = [], hoveredCardEl = null, dmaPulse = 0, pulseTone = 1;

  // Drifting particles and signals run behind the two side rails.
  const mouseP = { x: 0, y: 0, on: false };
  const cloud = [], cEdges = [], cPulses = [];
  let linkCounts;
  const LINK = 150, MLINK = 230;
  const MAX_NEIGHBORS = 6;

  const mkNode = () => {
    const r = Math.random();
    return {
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.34, vy: (Math.random() - 0.5) * 0.34,
      r: 1.15 + Math.random() * 1.75,
      c: r < 0.44 ? 0 : r < 0.72 ? 3 : r < 0.88 ? 1 : 4,
      ph: Math.random() * Math.PI * 2
    };
  };

  const initCloud = (economy) => {
    const target = clamp(Math.round((W * H) / (economy ? 22000 : 13500)), 17, economy ? 42 : 104);
    while (cloud.length < target) cloud.push(mkNode());
    cloud.length = target;
    linkCounts = new Uint8Array(target);
    cEdges.length = 0;
    cPulses.length = 0;
  };

  const updateCloud = (dt) => {
    if (dt <= 0) return;
    const k = dt * 60; // Normalize to 60 fps.
    const damp = Math.pow(0.995, k);
    for (const p of cloud) {
      if (mouseP.on) {
        const dx = mouseP.x - p.x, dy = mouseP.y - p.y, d = Math.hypot(dx, dy);
        if (d < MLINK && d > 2) {
          const f = (1 - d / MLINK) * 0.02 * k;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }
      p.vx *= damp; p.vy *= damp;
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > 0.95) { p.vx *= 0.95 / sp; p.vy *= 0.95 / sp; }
      if (sp < 0.07) { p.vx += (Math.random() - 0.5) * 0.04; p.vy += (Math.random() - 0.5) * 0.04; }
      p.x += p.vx * k; p.y += p.vy * k;
      if (p.x < -30) p.x = W + 30; else if (p.x > W + 30) p.x = -30;
      if (p.y < -30) p.y = H + 30; else if (p.y > H + 30) p.y = -30;
    }

    // Project filters trigger an extra burst of signals.
    const rate = (mouseP.on ? 0.14 : 0.07) + dmaPulse * 0.22;
    if (cEdges.length && Math.random() < rate * k && cPulses.length < 14 + Math.round(dmaPulse * 6)) {
      const [a, b] = cEdges[Math.floor(Math.random() * cEdges.length)];
      cPulses.push({ a, b, t: 0, s: 0.011 + Math.random() * 0.018, c: dmaPulse > 0.15 ? pulseTone : (Math.random() < 0.55 ? 3 : 1) });
    }
    for (let i = cPulses.length - 1; i >= 0; i--) {
      cPulses[i].t += cPulses[i].s * k;
      if (cPulses[i].t >= 1) cPulses.splice(i, 1);
    }
  };

  const strength = (x, y) => {
    let value = 1;
    for (const box of quiet) {
      const distance = Math.max(box.l - x, x - box.r, box.t - y, y - box.b);
      if (distance <= 0) return 0.13;
      if (distance < 36) value = Math.min(value, 0.13 + distance * 0.024);
    }
    return value;
  };

  const drawCloud = () => {
    cEdges.length = 0;
    linkCounts.fill(0);
    const pointerStrength = mouseP.on ? strength(mouseP.x, mouseP.y + scrollY) : 0;
    for (const p of cloud) p.alpha = strength(p.x, p.y + scrollY);
    ctx.lineWidth = 1;
    for (let i = 0; i < cloud.length; i++) {
      const a = cloud[i];
      for (let j = i + 1; j < cloud.length; j++) {
        if (linkCounts[i] >= MAX_NEIGHBORS) break;
        if (linkCounts[j] >= MAX_NEIGHBORS) continue;
        const b = cloud[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > LINK * LINK) continue;
        const al = (1 - Math.sqrt(d2) / LINK) * 0.3;
        ctx.strokeStyle = rgba(C[a.c === b.c ? a.c : 3], al * Math.min(a.alpha, b.alpha));
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        linkCounts[i]++;
        linkCounts[j]++;
        cEdges.push([a, b]);
      }
      if (mouseP.on) {
        const d = Math.hypot(a.x - mouseP.x, a.y - mouseP.y);
        if (d < MLINK) {
          ctx.strokeStyle = rgba(C[a.c === 3 || a.c === 4 ? 3 : 0], (1 - d / MLINK) * 0.44 * Math.min(a.alpha, pointerStrength));
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouseP.x, mouseP.y); ctx.stroke();
        }
      }
    }
    for (const p of cloud) {
      const tw = p.alpha * (0.58 + 0.42 * Math.sin(time / 0.78 + p.ph));
      glow(p.x, p.y, p.r * 3.8, C[p.c], 0.42 * tw);
      ctx.fillStyle = rgba(C[p.c], 0.95 * tw);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const q of cPulses) {
      const x = lerp(q.a.x, q.b.x, q.t), y = lerp(q.a.y, q.b.y, q.t), fade = Math.sin(q.t * Math.PI) * strength(x, y + scrollY);
      glow(x, y, 8, C[q.c], 0.72 * fade);
      ctx.fillStyle = rgba(C[2], 0.96 * fade);
      ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
    }
  };

  let curSize = 0;
  const setFont = (px) => {
    if (px === curSize) return;
    curSize = px;
    ctx.font = `600 ${px}px ${FONT}`;
  };

  const strokePath = (pts) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let p = 1; p < pts.length; p++) ctx.lineTo(pts[p][0], pts[p][1]);
    ctx.stroke();
  };

  // Point at fraction u (0..1) along the polyline
  const along = (pts, u) => {
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(d);
      total += d;
    }
    let d = (((u % 1) + 1) % 1) * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i]) {
        const k = segs[i] > 0 ? d / segs[i] : 0;
        return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
      }
      d -= segs[i];
    }
    return pts[pts.length - 1];
  };

  const glowSprites = new Map();
  const getGlowSprite = (col) => {
    const key = col.join(',');
    let sprite = glowSprites.get(key);
    if (sprite) return sprite;
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const gctx = sprite.getContext('2d');
    const g = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${key},1)`);
    g.addColorStop(0.35, `rgba(${key},0.42)`);
    g.addColorStop(1, `rgba(${key},0)`);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 64, 64);
    glowSprites.set(key, sprite);
    return sprite;
  };
  const glow = (x, y, r, col, a) => {
    const alpha = clamp(a, 0, 1);
    if (alpha <= 0.004 || r <= 0) return;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * alpha;
    ctx.drawImage(getGlowSprite(col), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = prev;
  };

  // Cache page coordinates. Transforms from the card reveal/tilt must not move the rails.
  const pageTop = el => {
    let y = 0;
    for (; el; el = el.offsetParent) y += el.offsetTop;
    return y;
  };

  const refreshLayout = () => {
    layoutDirty = false;
    scrollY = window.scrollY;
    const bounds = hero.getBoundingClientRect();
    minL = bounds.left;
    maxR = bounds.right;
    compact = Math.min(minL, W - maxR) < 38;
    const rail = (edge, sign, g) => ({
      bx: edge + sign * (compact ? 7 : g * 0.8),
      ix: edge + sign * (compact ? 40 : g * 0.4),
      g
    });
    sideL = rail(0, 1, minL);
    sideR = rail(W, -1, W - maxR);

    // Reattach to the current project cards after language changes and filtering.
    for (const chain of chains) chain.length = 0;
    for (const m of mods) {
      // Keep the hero graphics below the contact bar, even when its rows wrap.
      const isHero = m.sel === '#hero';
      const el = isHero ? hero : document.querySelector(m.sel);
      if (!el?.offsetHeight) continue;
      const chain = chains[m.side];
      const gap = m.side ? sideR.g : sideL.g;
      if (compact) {
        const section = isHero ? el : el.closest('section');
        if (m.sel === '#about') continue;
        // Use the space before the heading when a rotating object won't fit in the gutter.
        const pad = isHero ? 17 : 24;
        m.size = Math.min(13, (pad - 3) / m.extent);
        m.pageY = pageTop(section) + pad;
        if (chain.some(other => other.pageY === m.pageY)) continue;
      } else {
        const dotMargin = Math.min(6, gap * 0.1);
        m.size = Math.min(gap * 0.28, 44, (gap * 0.4 - dotMargin) / m.extent);
        m.pageY = pageTop(el) + el.offsetHeight * (isHero ? .3 : .42);
      }
      chain.push(m);
    }
    chains.forEach(chain => chain.sort((a, b) => a.pageY - b.pageY));

    cards = [];
    if (!compact) {
      for (const el of document.querySelectorAll(cardSelector)) {
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        const t = pageTop(el);
        cards.push({ el, t, b: t + el.offsetHeight, l: r.left, r: r.right });
      }
    }
    quiet = [...document.querySelectorAll(textSelector)].map(el => {
      const r = el.getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY };
    });
  };

  /* ---------- Two continuous bus rails ---------- */
  const drawRails = () => {
    for (const [s, right] of [[sideL, false], [sideR, true]]) {

      ctx.strokeStyle = rgba(C[0], 0.15 + dmaPulse * 0.25);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      if (compact) {
        ctx.moveTo(s.bx, 0); ctx.lineTo(s.bx, H);
      } else {
        ctx.moveTo(s.bx - 3, 0); ctx.lineTo(s.bx - 3, H);
        ctx.moveTo(s.bx + 3, 0); ctx.lineTo(s.bx + 3, H);
      }
      ctx.stroke();

      if (!motionQuery.matches) {
        for (let k = 0; k < (compact ? 2 : 3); k++) {
          const py = ((time * 98 + k * (H / 2.6) + (right ? 170 : 0)) % (H + 60)) - 30;
          const g = ctx.createLinearGradient(s.bx, py - 36, s.bx, py);
          g.addColorStop(0, rgba(C[0], 0));
          g.addColorStop(1, rgba(right ? C[0] : C[1], 0.6 + dmaPulse * 0.3));
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(s.bx, py - 36); ctx.lineTo(s.bx, py);
          ctx.stroke();
          ctx.fillStyle = rgba(C[2], 0.85);
          ctx.beginPath();
          ctx.arc(s.bx, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

    }
  };

  /* ---------- Chain connections between modules on the same side ---------- */
  const drawChain = (sy) => {
    if (compact) return;
    for (const sideIdx of [0, 1]) {
      const s = sideIdx ? sideR : sideL;

      const list = chains[sideIdx];
      const off = (sideIdx ? -1 : 1) * Math.min(14, s.g * 0.1);
      const col = sideIdx ? C[0] : C[1];

      for (let i = 0; i < list.length - 1; i++) {
        const y1 = list[i].pageY - sy, y2 = list[i + 1].pageY - sy;
        if (y2 < -40 || y1 > H + 40) continue;
        const mid = (y1 + y2) / 2;
        const focus = 1 - clamp(Math.abs(mid - H * 0.5) / (H * 0.7), 0, 1);
        const near = list[i].active || list[i + 1].active;
        const a = 0.1 + 0.4 * focus + (near ? 0.2 : 0) + dmaPulse * 0.15;

        const pts = [[s.bx, y1 + 6], [s.bx + off, y1 + 20], [s.bx + off, y2 - 20], [s.bx, y2 - 6]];
        ctx.strokeStyle = rgba(col, a);
        ctx.lineWidth = 1.1 + focus * 0.7;
        strokePath(pts);

        if (motionQuery.matches) continue;
        const [px, py] = along(pts, time * 0.16 + i * 0.21);
        glow(px, py, 9, C[2], 0.85 * (0.4 + focus));
      }
    }
  };

  /* ---------- Draw a 3D object ---------- */
  const drawModule = (m, sy) => {
    const s = m.side ? sideR : sideL;

    const y0 = m.pageY - sy;
    const size = m.size;
    if (y0 < -size * 3 || y0 > H + size * 3) return;

    const focus = 1 - clamp(Math.abs(y0 - H * 0.5) / (H * 0.6), 0, 1);
    const act = m.active;
    const a = clamp(0.36 + 0.36 * focus + (act ? 0.2 : 0), 0, 0.8); // Cap brightness to avoid overpowering the content
    const col = act ? C[1] : C[0];

    // 3D rotation: automatic spin + page scrolling + pointer movement
    const ry = time * 0.35 * (m.side ? -1 : 1) + (motionQuery.matches ? 0 : sy * 0.0012) + cam.mx * 0.5 + m.idx;
    const rx = -0.35 + cam.my * 0.3 + Math.sin(time * 0.4 + m.idx) * 0.1;
    const ca = Math.cos(ry), sa = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);

    const drift = compact || motionQuery.matches ? 0 : Math.sin(time * 0.72 + m.idx) * 3;
    const P = m.g.n.map(([lx, ly, lz]) => {
      const x = lx * ca + lz * sa;
      let z = -lx * sa + lz * ca;
      const y = ly * cx - z * sx;
      z = ly * sx + z * cx;
      const k = 3.6 / (3.6 + z);
      return [s.ix + x * size * k, y0 + drift + y * size * k, k, clamp(0.65 - z * 0.35, 0.3, 1)];
    });

    // Branch connecting the module → bus
    const toward = Math.sign(s.bx - s.ix);
    ctx.strokeStyle = rgba(C[0], a * 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(s.ix + toward * size * 0.95, y0 + drift);
    ctx.lineTo(s.bx, y0);
    ctx.stroke();
    ctx.fillStyle = rgba(C[1], a * 0.9);
    ctx.beginPath();
    ctx.arc(s.bx, y0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    glow(s.ix, y0, size * 1.7, col, 0.07 * (0.4 + focus));

    // Signal propagation along edges: the "hot" node advances in sync with time
    const N = P.length;
    const hot = Math.floor(time * (act ? 2.6 : 1.3)) % N;
    const prev = (hot + N - 1) % N;

    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(col, a * 0.5);
    ctx.beginPath();
    const hotEdges = [];
    for (const [i, j] of m.g.e) {
      if (i === hot || j === hot || i === prev || j === prev) { hotEdges.push([i, j]); continue; }
      ctx.moveTo(P[i][0], P[i][1]);
      ctx.lineTo(P[j][0], P[j][1]);
    }
    ctx.stroke();

    ctx.lineWidth = size < 20 ? 1.1 : 1.7;
    ctx.strokeStyle = rgba(C[1], a * 1.25);
    ctx.beginPath();
    for (const [i, j] of hotEdges) {
      ctx.moveTo(P[i][0], P[i][1]);
      ctx.lineTo(P[j][0], P[j][1]);
    }
    ctx.stroke();

    for (let i = 0; i < N; i++) {
      const isHot = i === hot;
      ctx.fillStyle = rgba(isHot ? C[2] : col, a * (isHot ? 1.5 : P[i][3]));
      ctx.beginPath();
      ctx.arc(P[i][0], P[i][1], Math.max(0.8, (isHot ? 3.4 : 2) * P[i][2] * Math.min(size / 26, 1)), 0, Math.PI * 2);
      ctx.fill();
    }
    glow(P[hot][0], P[hot][1], 8, C[1], 0.5 * a);

    // Label + current status (synchronized with the hot node)
    if (s.g >= 110) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      setFont(10);
      ctx.fillStyle = rgba(C[0], a * 0.9);
      const maxTextW = s.g * 0.8 - 16;
      const labelY = y0 + Math.min(s.g * 0.28, 44) * 1.55;
      ctx.fillText(m.tag, s.ix, labelY, maxTextW);
      if (act || focus > 0.55) {
        setFont(9);
        ctx.fillStyle = rgba(C[1], a);
        ctx.fillText(`\u203A ${m.ops[hot % m.ops.length]}`, s.ix, labelY + 13, maxTextW);
      }
    }
  };

  /* ---------- Content card ↔ bus: highlight the main content ---------- */
  const drawCoupling = () => {
    for (const c of cards) {
      if (c.b < scrollY - 40 || c.t > scrollY + H + 40) continue;

      const cy = (c.t + c.b) / 2 - scrollY;
      const hov = c.el === hoveredCardEl;
      const focus = 1 - clamp(Math.abs(cy - H * 0.5) / (H * 0.55), 0, 1);
      if (focus < 0.12 && !hov) continue;
      const al = hov ? 1 : 0.18 + 0.5 * focus;
      const col = hov ? C[1] : C[0];

      for (const dir of [-1, 1]) {
        const edge = dir < 0 ? c.l : c.r;
        if (dir < 0 ? edge > minL + 16 : edge < maxR - 16) continue;
        const s = dir < 0 ? sideL : sideR;

        const dx = Math.abs(edge - s.bx);
        if (dx < 14) continue;
        const sg = edge > s.bx ? 1 : -1;
        const pts = [[s.bx, cy - 14], [s.bx + sg * dx * 0.4, cy - 14], [s.bx + sg * dx * 0.66, cy], [edge, cy]];

        ctx.strokeStyle = rgba(col, al);
        ctx.lineWidth = hov ? 2 : 1.1;
        strokePath(pts);

        ctx.fillStyle = rgba(col, al);
        ctx.beginPath();
        ctx.arc(edge, cy, hov ? 4 : 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (!motionQuery.matches && (hov || focus > 0.35)) {
          const [px, py] = along(pts, time * (hov ? 1.8 : 0.65) + c.t * 0.002);
          ctx.fillStyle = rgba(C[2], 0.95);
          ctx.beginPath();
          ctx.arc(px, py, hov ? 3 : 2, 0, Math.PI * 2);
          ctx.fill();
          if (hov) glow(edge, cy, 22, C[1], 0.55);
        }
      }
    }
  };

  /* ---------- Render ---------- */
  const render = () => {
    if (layoutDirty) refreshLayout();
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = C === light ? 0.48 : 0.8;
    drawCloud();
    ctx.globalAlpha = C === light ? 0.75 : 1;

    // The module nearest the screen center on each side is ACTIVE
    for (const chain of chains) {
      let best = null, bd = H * 0.45;
      for (const m of chain) {
        const d = Math.abs(m.pageY - scrollY - H * 0.5);
        m.active = false;
        if (d < bd) { bd = d; best = m; }
      }
      if (best) best.active = true;
    }

    drawRails();
    drawChain(scrollY);
    drawCoupling();
    for (const chain of chains) for (const m of chain) drawModule(m, scrollY);
  };

  /* ---------- Update ---------- */
  const update = (dt) => {
    const follow = 1 - Math.pow(0.94, dt * 60);
    cam.mx = lerp(cam.mx, cam.tmx, follow);
    cam.my = lerp(cam.my, cam.tmy, follow);
    updateCloud(dt);
    dmaPulse = dmaPulse > 0.01 ? dmaPulse * Math.pow(0.92, dt * 60) : 0;
  };

  // Resize the backing store only on viewport changes. Keep particle positions proportional.
  const resize = () => {
    resizePending = false;
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    for (const p of cloud) {
      p.x *= w / W;
      p.y *= h / H;
    }
    W = w;
    H = h;
    const economy = limited || !finePointer.matches || W < 760;
    frameInterval = 1000 / (economy ? 30 : 60) - 1;
    const pixelBudget = economy ? 1_100_000 : 2_000_000;
    const dpr = Math.min(devicePixelRatio || 1, economy ? 1.25 : 1.5, Math.sqrt(pixelBudget / (W * H)));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    curSize = 0;
    layoutDirty = true;
    initCloud(economy);
  };

  // Only one outstanding callback. In reduced motion a layout/scroll change draws once.
  function schedule() {
    if (!paused && rafId === null) rafId = requestAnimationFrame(frame);
  }
  function frame(now) {
    rafId = null;
    if (resizePending) resize();
    if (!motionQuery.matches) {
      schedule();
      // Compact modules sit in section padding. Keep them aligned during a swipe.
      if (last && now - last < frameInterval && !layoutDirty && !(compact && scrollPending)) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      time += dt;
      update(dt);
    }
    scrollPending = false;
    render();
  }

  const invalidateLayout = () => {
    layoutDirty = true;
    schedule();
  };
  const resetPointer = () => {
    cam.tmx = cam.tmy = 0;
    mouseP.on = false;
    hoveredCardEl = null;
  };
  const sync = () => {
    C = root.dataset.theme === 'light' ? light : dark;
    paused = document.hidden || forcedColors.matches || root.classList.contains('no-led')
      || !!document.querySelector('dialog[open]');
    root.classList.toggle('led-paused', paused);
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
    last = 0;
    resetPointer();
    if (motionQuery.matches) {
      cam.mx = cam.my = dmaPulse = 0;
      cPulses.length = 0;
    }
    invalidateLayout();
  };

  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  // Redraw the canvas labels once the local font loads, even in reduced motion.
  document.fonts.addEventListener('loadingdone', () => {
    curSize = 0;
    invalidateLayout();
  }, options);
  const onResize = () => {
    resizePending = true;
    schedule();
  };
  window.addEventListener('resize', onResize, options);
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    scrollPending = true;
    if (motionQuery.matches) schedule();
  }, options);
  window.addEventListener('pointermove', e => {
    if (paused || motionQuery.matches || !finePointer.matches || e.pointerType === 'touch' || !W) return;
    cam.tmx = (e.clientX / W) * 2 - 1;
    cam.tmy = (e.clientY / H) * 2 - 1;
    mouseP.x = e.clientX;
    mouseP.y = e.clientY;
    mouseP.on = true;
    hoveredCardEl = e.target.closest(cardSelector);
  }, options);
  document.addEventListener('mouseleave', resetPointer, options);
  const filterTones = { embedded: 0, systems: 4, applications: 1, all: 3 };
  document.querySelector('.filters').addEventListener('click', e => {
    const btn = e.target.closest('button[data-filter]');
    if (!paused && !motionQuery.matches && btn) {
      pulseTone = filterTones[btn.dataset.filter] ?? 3;
      dmaPulse = 1;
    }
  }, options);

  const layout = new ResizeObserver(invalidateLayout);
  document.querySelectorAll('#nav, main > section, main .wrap').forEach(el => layout.observe(el));
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('led-visible', entry.isIntersecting);
  });
  const observeSurfaces = () => {
    visibility.disconnect();
    hoveredCardEl = null;
    for (const el of document.querySelectorAll('.nav-inner, .section, .quick-contact, .profile-note, .project, .skill, .tl-card, .edu')) {
      if (!el.matches('.section') && !el.querySelector(':scope > .led-track')) {
        const track = document.createElement('span');
        track.className = 'led-track';
        track.setAttribute('aria-hidden', 'true');
        el.append(track);
      }
      visibility.observe(el);
    }
    invalidateLayout();
  };
  observeSurfaces();
  // A language change replaces both grids. Do not retain or observe detached cards.
  const content = new MutationObserver(observeSurfaces);
  content.observe(document.getElementById('projectGrid'), { childList: true });
  content.observe(document.getElementById('skillGrid'), { childList: true });
  const filters = new MutationObserver(invalidateLayout);
  filters.observe(document.getElementById('projectGrid'), { subtree: true, attributeFilter: ['hidden'] });
  const state = new MutationObserver(sync);
  state.observe(root, { attributeFilter: ['data-theme', 'class', 'lang'] });
  document.querySelectorAll('dialog').forEach(el => state.observe(el, { attributeFilter: ['open'] }));
  document.addEventListener('visibilitychange', sync, options);
  window.addEventListener('pageshow', sync, options);
  finePointer.addEventListener('change', onResize, options);
  motionQuery.addEventListener('change', sync, options);
  forcedColors.addEventListener('change', sync, options);
  window.addEventListener('pagehide', e => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
    paused = true;
    if (e.persisted) return;
    events.abort();
    for (const observer of [layout, visibility, content, filters, state]) observer.disconnect();
  }, options);
  sync();
}

if ('IntersectionObserver' in window) initNeuralNetwork(document.getElementById('net'));
