/**
 * Bespoke, softly-blurred, unmistakable ambient backgrounds on EVERY active Evo Studio section:
 * - #live-console & #lyrics: Diffused blue & white concert beams + glowing top truss lamp heads.
 * - #features: Sweeping Holographic Studio Prism ribbons (electric blue / violet / cyan).
 * - #midi-deep & #score-view: Gently drifting blurred MIDI note & musical staff ribbons.
 * - #stems: Luminous AI neural constellation mesh.
 * - #mixer-routing: Soft glowing Bezier signal-flow arcs.
 * - #evocorrector: Flowing warm-amber & sky-blue vocal pitch aura.
 * - #pad-playground: Pulsing radial Rhythm / Beat Halo waves.
 * - #moments: Kinetic diagonal studio light sweeps.
 * - #themes: Dynamic Tri-Theme ambient glow (shifts between Evo Blue, Dark Neon, Teal Orange).
 * - #plugins: Warm Studio Rack spotlight with drifting analog glow orbs.
 * - #download: Deep-space blue radial horizon + floating sound dust.
 *
 * Also wires:
 * - Top scroll-progress bar
 * - Cursor-tracking radial glass sheen on modern cards
 * - 3D scroll-driven entrances ([data-slide="left" | "right" | "center"])
 * - Interactive 3D perspective hover tilt (.tilt-3d)
 */
import { audioEngine } from './audio';
import { prefersReducedMotion } from './interactions';

function makeCanvas(host: HTMLElement, cls: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.className = `amb-canvas ${cls}`;
  c.setAttribute('aria-hidden', 'true');
  if (getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
  }
  host.style.overflow = 'hidden';
  host.prepend(c);
  return c;
}

function attachInViewLoop(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, e: number) => void,
  resScale = 0.5,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 1;
  let h = 1;
  const resize = () => {
    const r = host.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = Math.max(1, Math.floor(w * resScale));
    canvas.height = Math.max(1, Math.floor(h * resScale));
    ctx.setTransform(resScale, 0, 0, resScale, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const freq = new Uint8Array(32);
  let visible = false;
  let raf = 0;

  const loop = (now: number) => {
    if (!visible || document.hidden) {
      raf = 0;
      return;
    }
    let e = 0;
    if (audioEngine.analyser && audioEngine.isSongPlaying) {
      audioEngine.analyser.getByteFrequencyData(freq);
      for (let i = 0; i < 12; i++) e += freq[i];
      e /= 12 * 255;
    }
    draw(ctx, w, h, now * 0.001, e);
    raf = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    },
    { rootMargin: '180px 0px', threshold: 0 },
  );
  io.observe(host);
}

/** Soft blurred stage beams + bright glowing lamp-head orbs anchored along the top truss. */
function mountTrussStageLighting(host: HTMLElement) {
  const lampXs = [0.10, 0.28, 0.50, 0.72, 0.90];
  const beamCanvas = makeCanvas(host, 'amb-stage-beams');
  attachInViewLoop(host, beamCanvas, (ctx, w, h, t, e) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < lampXs.length; i++) {
      const ox = w * lampXs[i];
      const oy = 0;
      const sway = Math.sin(t * (0.42 + i * 0.08) + i * 1.4) * 0.25;
      const baseAngle = (lampXs[i] - 0.5) * -0.52;
      const ang = baseAngle + sway;
      const len = h * 1.3;
      const spread = 250 + (i % 2) * 80;
      const ex = ox + Math.sin(ang) * len;
      const ey = oy + Math.cos(ang) * len;
      const nx = Math.cos(ang);
      const ny = -Math.sin(ang);

      const blink = 0.58 + 0.42 * Math.sin(t * (1.15 + i * 0.31) + i * 2.3);
      const isWhite = i === 1 || i === 3;
      const alpha = (isWhite ? 0.22 : 0.34) * blink + e * 0.14;
      const rgb = isWhite ? '235, 246, 255' : i === 2 ? '63, 200, 255' : '45, 123, 255';

      const grad = ctx.createLinearGradient(ox, oy, ex, ey);
      grad.addColorStop(0, `rgba(${rgb}, ${Math.min(0.46, alpha * 1.35).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${rgb}, ${Math.min(0.28, alpha * 0.72).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.moveTo(ox - nx * 28, oy);
      ctx.lineTo(ox + nx * 28, oy);
      ctx.lineTo(ex + nx * spread, ey + ny * spread);
      ctx.lineTo(ex - nx * spread, ey - ny * spread);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  });

  const truss = document.createElement('div');
  truss.className = 'stage-truss-lamps';
  truss.setAttribute('aria-hidden', 'true');
  lampXs.forEach((lx, i) => {
    const lamp = document.createElement('span');
    lamp.className = `truss-lamp ${i === 1 || i === 3 ? 'is-white' : 'is-blue'}`;
    lamp.style.left = `${lx * 100}%`;
    lamp.style.animationDelay = `${i * 0.55}s`;
    truss.appendChild(lamp);
  });
  host.prepend(truss);
}

/** Sweeping Holographic Studio Prism ribbons for #features. */
function mountPrismAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-prism');
  const ribbons = [
    { col: '45, 123, 255', y: 0.22, amp: 58, freq: 2.2, speed: 0.36, thick: 90 },
    { col: '132, 92, 255', y: 0.52, amp: 72, freq: 1.8, speed: -0.28, thick: 110 },
    { col: '42, 206, 255', y: 0.78, amp: 52, freq: 2.5, speed: 0.42, thick: 84 },
  ];
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < ribbons.length; i++) {
      const r = ribbons[i];
      ctx.beginPath();
      ctx.lineWidth = r.thick;
      ctx.lineCap = 'round';
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, `rgba(${r.col}, 0.06)`);
      grad.addColorStop(0.5, `rgba(${r.col}, 0.36)`);
      grad.addColorStop(1, `rgba(${r.col}, 0.06)`);
      ctx.strokeStyle = grad;
      for (let s = 0; s <= 32; s++) {
        const u = s / 32;
        const px = u * (w + 160) - 80;
        const py = h * r.y + Math.sin(u * Math.PI * r.freq + t * r.speed + i * 2.1) * r.amp;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  });
}

/** Softly blurred drifting MIDI note & musical staff ribbons (#midi-deep, #score-view). */
function mountMidiAmbience(host: HTMLElement, withStaff = false) {
  const c = makeCanvas(host, 'amb-soft');
  const bars = Array.from({ length: 24 }, (_, i) => ({
    x: (i / 24) * 1.25 - 0.12,
    y: 0.08 + ((i * 37) % 84) / 100,
    w: 84 + ((i * 29) % 150),
    h: 12 + (i % 3) * 8,
    speed: 0.02 + (i % 5) * 0.006,
    mode: i % 3,
  }));
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    if (withStaff) {
      ctx.strokeStyle = 'rgba(130, 190, 255, 0.14)';
      ctx.lineWidth = 4;
      for (let l = 0; l < 5; l++) {
        const sy = h * (0.28 + l * 0.11) + Math.sin(t * 0.4 + l * 0.4) * 14;
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.bezierCurveTo(w * 0.35, sy - 22, w * 0.65, sy + 22, w, sy);
        ctx.stroke();
      }
    }
    for (const b of bars) {
      const px = (((b.x + t * b.speed) % 1.25) - 0.12) * w;
      const py = b.y * h;
      const g = ctx.createLinearGradient(px, py, px + b.w, py);
      const rgb = b.mode === 0 ? '63, 200, 255' : b.mode === 1 ? '116, 86, 255' : '45, 123, 255';
      g.addColorStop(0, `rgba(${rgb}, 0)`);
      g.addColorStop(0.5, `rgba(${rgb}, 0.36)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(px, py, b.w, b.h, b.h / 2);
      ctx.fill();
    }
  });
}

/** Soft AI neural constellation mesh behind AI Stem Separation. */
function mountAiNeuralAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-neural');
  const nodes = Array.from({ length: 30 }, (_, i) => ({
    bx: (i * 0.371) % 1,
    by: (i * 0.619) % 1,
    sp: 0.25 + (i % 5) * 0.11,
    ph: i * 1.13,
    col: i % 3 === 0 ? '146, 98, 255' : i % 3 === 1 ? '63, 200, 255' : '64, 214, 155',
  }));
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const pts = nodes.map((n) => ({
      x: (n.bx + Math.sin(t * n.sp + n.ph) * 0.065) * w,
      y: (n.by + Math.cos(t * n.sp * 0.8 + n.ph) * 0.085) * h,
      col: n.col,
    }));
    ctx.lineWidth = 1.4;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 240) {
          ctx.strokeStyle = `rgba(110, 175, 255, ${((1 - d / 240) * 0.32).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 24);
      rg.addColorStop(0, `rgba(${p.col}, 0.65)`);
      rg.addColorStop(1, `rgba(${p.col}, 0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Soft vocal pitch-wave aura behind EvoCorrector. */
function mountVocalAura(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-soft');
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    for (let l = 0; l < 4; l++) {
      ctx.beginPath();
      ctx.strokeStyle = l % 2 === 0 ? 'rgba(255, 162, 74, 0.34)' : 'rgba(63, 200, 255, 0.36)';
      ctx.lineWidth = 28;
      ctx.lineCap = 'round';
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = u * w;
        const y = h * (0.24 + l * 0.18) + Math.sin(u * 5.2 + t * (0.72 + l * 0.18) + l * 1.4) * 50;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
}

/** Soft glowing Bezier cable arcs behind Mixer Routing. */
function mountRoutingAura(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-soft');
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const y0 = h * (0.14 + i * 0.145);
      const y1 = h * (0.86 - i * 0.125);
      const shift = Math.sin(t * 0.65 + i * 1.1) * 72;
      ctx.beginPath();
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(45, 123, 255, 0.34)' : i % 3 === 1 ? 'rgba(53, 198, 132, 0.28)' : 'rgba(233, 194, 58, 0.24)';
      ctx.lineWidth = 24;
      ctx.moveTo(-40, y0);
      ctx.bezierCurveTo(w * 0.35, y0 + shift, w * 0.65, y1 - shift, w + 40, y1);
      ctx.stroke();
    }
  });
}

/** Pulsing radial Rhythm / Beat Halo waves for #pad-playground. */
function mountRhythmHaloAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-rhythm');
  const hubs = [
    { x: 0.2, y: 0.3, col: '45, 123, 255', ph: 0 },
    { x: 0.8, y: 0.25, col: '146, 98, 255', ph: 1.5 },
    { x: 0.5, y: 0.78, col: '63, 200, 255', ph: 3.1 },
  ];
  attachInViewLoop(host, c, (ctx, w, h, t, e) => {
    ctx.clearRect(0, 0, w, h);
    for (const hub of hubs) {
      for (let ring = 0; ring < 2; ring++) {
        const cycle = (t * 0.28 + hub.ph * 0.25 + ring * 0.5) % 1;
        const r = (90 + cycle * Math.max(w, h) * 0.42) * (1 + e * 0.2);
        const alpha = (1 - cycle) * (0.34 + e * 0.12);
        ctx.strokeStyle = `rgba(${hub.col}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 34 * (1 - cycle * 0.5);
        ctx.beginPath();
        ctx.arc(hub.x * w, hub.y * h, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  });
}

/** Diagonal kinetic studio sweeps for #moments. */
function mountKineticMomentsAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-soft');
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const progress = ((t * 0.18 + i * 0.25) % 1.4) - 0.2;
      const cx = progress * w;
      const grad = ctx.createLinearGradient(cx - 180, 0, cx + 180, h);
      const col = i % 2 === 0 ? '63, 200, 255' : '116, 86, 255';
      grad.addColorStop(0, `rgba(${col}, 0)`);
      grad.addColorStop(0.5, `rgba(${col}, 0.30)`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx - 120, -20);
      ctx.lineTo(cx + 120, -20);
      ctx.lineTo(cx - 100, h + 20);
      ctx.lineTo(cx - 340, h + 20);
      ctx.closePath();
      ctx.fill();
    }
  });
}

/** Dynamic Tri-Theme ambient glow that morphs with [data-theme-id] clicks. */
function mountThemesAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-themes');
  const palettes: Record<string, { a: [number, number, number]; b: [number, number, number] }> = {
    'evo-blue': { a: [45, 123, 255], b: [63, 200, 255] },
    'dark-neon': { a: [34, 220, 255], b: [110, 82, 255] },
    'teal-orange': { a: [255, 173, 86], b: [42, 168, 168] },
  };
  let target = palettes['evo-blue'];
  const curA = [...target.a];
  const curB = [...target.b];

  document.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-theme-id]');
    if (!btn) return;
    const id = btn.dataset.themeId || 'evo-blue';
    if (palettes[id]) target = palettes[id];
  });

  attachInViewLoop(host, c, (ctx, w, h, t) => {
    for (let k = 0; k < 3; k++) {
      curA[k] += (target.a[k] - curA[k]) * 0.045;
      curB[k] += (target.b[k] - curB[k]) * 0.045;
    }
    ctx.clearRect(0, 0, w, h);
    const x1 = w * (0.3 + Math.sin(t * 0.35) * 0.14);
    const y1 = h * (0.45 + Math.cos(t * 0.28) * 0.12);
    const g1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, Math.max(w, h) * 0.52);
    g1.addColorStop(0, `rgba(${curA.map(Math.round).join(',')}, 0.38)`);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const x2 = w * (0.72 + Math.cos(t * 0.3) * 0.12);
    const y2 = h * (0.55 + Math.sin(t * 0.38) * 0.14);
    const g2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, Math.max(w, h) * 0.48);
    g2.addColorStop(0, `rgba(${curB.map(Math.round).join(',')}, 0.34)`);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Sleek Warm Studio Rack spotlight with drifting analog glow orbs for #plugins. */
function mountPluginRackAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-plugins');
  const orbs = [
    { bx: 0.18, by: 0.28, r: 0.36, col: '255, 166, 78', sp: 0.25 },
    { bx: 0.82, by: 0.34, r: 0.40, col: '45, 123, 255', sp: -0.22 },
    { bx: 0.50, by: 0.72, r: 0.38, col: '63, 200, 255', sp: 0.19 },
  ];
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      const ox = (o.bx + Math.sin(t * o.sp + i * 2.1) * 0.12) * w;
      const oy = (o.by + Math.cos(t * o.sp * 0.8 + i * 1.4) * 0.10) * h;
      const rad = Math.max(w, h) * o.r;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad);
      g.addColorStop(0, `rgba(${o.col}, 0.32)`);
      g.addColorStop(0.55, `rgba(${o.col}, 0.12)`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Deep-space blue radial horizon + floating sound dust for #download. */
function mountDownloadSpaceAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-space');
  const dust = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 0.293) % 1,
    y: (i * 0.617) % 1,
    r: 1.5 + (i % 4) * 1.1,
    sp: 0.015 + (i % 6) * 0.008,
    ph: i * 1.7,
    col: i % 3 === 0 ? '255, 255, 255' : i % 3 === 1 ? '63, 200, 255' : '110, 170, 255',
  }));
  attachInViewLoop(
    host,
    c,
    (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      // Glowing deep-space horizon arc at lower center
      const hz = ctx.createRadialGradient(w * 0.5, h * 1.05, w * 0.05, w * 0.5, h * 1.05, w * 0.65);
      hz.addColorStop(0, 'rgba(63, 200, 255, 0.36)');
      hz.addColorStop(0.35, 'rgba(45, 123, 255, 0.22)');
      hz.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hz;
      ctx.fillRect(0, 0, w, h);

      for (const d of dust) {
        const py = ((d.y - t * d.sp) % 1 + 1) % 1;
        const px = d.x + Math.sin(t * 0.5 + d.ph) * 0.018;
        const twinkle = 0.4 + 0.6 * Math.sin(t * 1.8 + d.ph);
        ctx.fillStyle = `rgba(${d.col}, ${(twinkle * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px * w, py * h, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    0.75,
  );
}

/** Smooth 3D scroll-driven entrances + interactive cursor tilt on .tilt-3d frames. */
export function initScrollChoreography(): void {
  const slideNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-slide]'));
  if (prefersReducedMotion()) {
    slideNodes.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
  );
  slideNodes.forEach((el) => io.observe(el));

  if (!window.matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll<HTMLElement>('.tilt-3d').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.buttons !== 0) return; // never fight drag sliders
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', `${(nx * 8.5).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${(-ny * 6.5).toFixed(2)}deg`);
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
      card.classList.remove('is-tilting');
    });
  });
}

export function initSectionAmbiences(): void {
  // Luminous top scroll-progress bar
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const onScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4)})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Interactive cursor-tracking spotlight sheen on modern cards
  document.addEventListener(
    'pointermove',
    (e) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '.platform-card, .rail-card, .fx-card, .cf-card, .fx-cf-card, .feat-spotlight, .lyric-card, .split-panel-card',
      );
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    },
    { passive: true },
  );

  // Wire 3D entrances & tilt (respects reduced motion)
  initScrollChoreography();

  if (prefersReducedMotion()) return;

  // Mount bespoke animated blurred background on EVERY active section
  const liveConsole = document.getElementById('live-console');
  const features = document.getElementById('features');
  const midi = document.getElementById('midi-deep');
  const score = document.getElementById('score-view');
  const stems = document.getElementById('stems');
  const routing = document.getElementById('mixer-routing');
  const corrector = document.getElementById('evocorrector');
  const lyrics = document.getElementById('lyrics');
  const pads = document.getElementById('pad-playground');
  const moments = document.getElementById('moments');
  const themes = document.getElementById('themes');
  const plugins = document.getElementById('plugins');
  const download = document.getElementById('download');

  if (liveConsole) mountTrussStageLighting(liveConsole);
  if (features) mountPrismAmbience(features);
  if (midi) mountMidiAmbience(midi, false);
  if (score) mountMidiAmbience(score, true);
  if (stems) mountAiNeuralAmbience(stems);
  if (routing) mountRoutingAura(routing);
  if (corrector) mountVocalAura(corrector);
  if (lyrics) mountTrussStageLighting(lyrics);
  if (pads) mountRhythmHaloAmbience(pads);
  if (moments) mountKineticMomentsAmbience(moments);
  if (themes) mountThemesAmbience(themes);
  if (plugins) mountPluginRackAmbience(plugins);
  if (download) mountDownloadSpaceAmbience(download);
}
