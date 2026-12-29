/**
 * Bespoke, deeply-blurred, low-opacity ambient backgrounds tailored to each Evo Studio chapter.
 * - Live / Console (#live-console, #live-performance): Soft diffused blue & white concert beams
 *   WITH glowing lamp-head orbs anchored along the top truss.
 * - MIDI & Score (#midi-deep, #score-view): Gently drifting blurred MIDI note ribbons.
 * - AI Stem Separation (#stems): Luminous AI neural constellation mesh.
 * - EvoCorrector (#evocorrector): Flowing warm-amber & sky-blue vocal pitch aura.
 * - Mixer Routing (#mixer-routing): Soft curved signal-flow glow arcs.
 * Also wires the top scroll-progress bar and cursor-reactive radial glass sheen on cards.
 */
import { audioEngine } from './audio';
import { prefersReducedMotion } from './interactions';

function makeCanvas(host: HTMLElement, cls: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.className = `amb-canvas ${cls}`;
  c.setAttribute('aria-hidden', 'true');
  host.style.position = host.style.position || 'relative';
  host.prepend(c);
  return c;
}

function attachInViewLoop(host: HTMLElement, canvas: HTMLCanvasElement, draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, e: number) => void) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 1;
  let h = 1;
  const resize = () => {
    const r = host.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    const scale = 0.5; // intentional soft low-res buffer + CSS blur = silky zero-cost glow
    canvas.width = Math.max(1, Math.floor(w * scale));
    canvas.height = Math.max(1, Math.floor(h * scale));
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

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
    { rootMargin: '120px 0px', threshold: 0 },
  );
  io.observe(host);
}

/** Soft blurred stage beams + bright glowing lamp-head orbs anchored along the top truss. */
function mountTrussStageLighting(host: HTMLElement) {
  const lampXs = [0.12, 0.30, 0.50, 0.70, 0.88];

  // Blurred volumetric beams canvas
  const beamCanvas = makeCanvas(host, 'amb-stage-beams');
  attachInViewLoop(host, beamCanvas, (ctx, w, h, t, e) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < lampXs.length; i++) {
      const ox = w * lampXs[i];
      const oy = 0;
      const sway = Math.sin(t * (0.42 + i * 0.08) + i * 1.4) * 0.24;
      const baseAngle = (lampXs[i] - 0.5) * -0.55;
      const ang = baseAngle + sway;
      const len = h * 1.25;
      const spread = 240 + i % 2 * 70;
      const ex = ox + Math.sin(ang) * len;
      const ey = oy + Math.cos(ang) * len;
      const nx = Math.cos(ang);
      const ny = -Math.sin(ang);

      const blink = 0.55 + 0.45 * Math.sin(t * (1.2 + i * 0.31) + i * 2.3);
      const isWhite = i === 1 || i === 3;
      const alpha = (isWhite ? 0.14 : 0.24) * blink + e * 0.12;
      const rgb = isWhite ? '235, 246, 255' : i === 2 ? '63, 200, 255' : '45, 123, 255';

      const grad = ctx.createLinearGradient(ox, oy, ex, ey);
      grad.addColorStop(0, `rgba(${rgb}, ${Math.min(0.42, alpha * 1.45).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(${rgb}, ${Math.min(0.24, alpha * 0.72).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.moveTo(ox - nx * 24, oy);
      ctx.lineTo(ox + nx * 24, oy);
      ctx.lineTo(ex + nx * spread, ey + ny * spread);
      ctx.lineTo(ex - nx * spread, ey - ny * spread);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  });

  // Glowing lamp-base orbs along the top edge (NOT blurred out — real luminous fixture heads!)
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

/** Softly blurred drifting MIDI note ribbons. */
function mountMidiAmbience(host: HTMLElement) {
  const c = makeCanvas(host, 'amb-soft');
  const bars = Array.from({ length: 24 }, (_, i) => ({
    x: (i / 24) * 1.2 - 0.1,
    y: 0.1 + ((i * 37) % 80) / 100,
    w: 70 + ((i * 29) % 130),
    h: 10 + (i % 3) * 6,
    speed: 0.018 + (i % 5) * 0.006,
    cyan: i % 2 === 0,
  }));
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    for (const b of bars) {
      const px = ((b.x + t * b.speed) % 1.25 - 0.12) * w;
      const py = b.y * h;
      const g = ctx.createLinearGradient(px, py, px + b.w, py);
      if (b.cyan) {
        g.addColorStop(0, 'rgba(63, 200, 255, 0)');
        g.addColorStop(0.5, 'rgba(63, 200, 255, 0.24)');
        g.addColorStop(1, 'rgba(63, 200, 255, 0)');
      } else {
        g.addColorStop(0, 'rgba(116, 86, 255, 0)');
        g.addColorStop(0.5, 'rgba(116, 86, 255, 0.22)');
        g.addColorStop(1, 'rgba(116, 86, 255, 0)');
      }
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
  const nodes = Array.from({ length: 28 }, (_, i) => ({
    bx: (i * 0.371) % 1,
    by: (i * 0.619) % 1,
    sp: 0.25 + (i % 5) * 0.11,
    ph: i * 1.13,
    col: i % 3 === 0 ? '146, 98, 255' : i % 3 === 1 ? '63, 200, 255' : '64, 214, 155',
  }));
  attachInViewLoop(host, c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const pts = nodes.map((n) => ({
      x: (n.bx + Math.sin(t * n.sp + n.ph) * 0.06) * w,
      y: (n.by + Math.cos(t * n.sp * 0.8 + n.ph) * 0.08) * h,
      col: n.col,
    }));
    ctx.lineWidth = 1.2;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d = Math.hypot(dx, dy);
        if (d < 220) {
          ctx.strokeStyle = `rgba(110, 175, 255, ${((1 - d / 220) * 0.24).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 18);
      rg.addColorStop(0, `rgba(${p.col}, 0.55)`);
      rg.addColorStop(1, `rgba(${p.col}, 0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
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
      ctx.strokeStyle = l % 2 === 0 ? 'rgba(255, 162, 74, 0.22)' : 'rgba(63, 200, 255, 0.24)';
      ctx.lineWidth = 18;
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const x = u * w;
        const y = h * (0.28 + l * 0.16) + Math.sin(u * 5 + t * (0.7 + l * 0.18) + l * 1.4) * 44;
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
    for (let i = 0; i < 5; i++) {
      const y0 = h * (0.2 + i * 0.15);
      const y1 = h * (0.8 - i * 0.12);
      const shift = Math.sin(t * 0.6 + i * 1.1) * 55;
      ctx.beginPath();
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(45, 123, 255, 0.24)' : 'rgba(53, 198, 132, 0.18)';
      ctx.lineWidth = 16;
      ctx.moveTo(-40, y0);
      ctx.bezierCurveTo(w * 0.35, y0 + shift, w * 0.65, y1 - shift, w + 40, y1);
      ctx.stroke();
    }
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
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('.platform-card, .rail-card, .fx-card, .feat-spotlight, .lyric-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    },
    { passive: true },
  );

  if (prefersReducedMotion()) return;

  const livePerf = document.getElementById('live-performance');
  const consoleStage = document.getElementById('console-stage');
  const midi = document.getElementById('midi-deep');
  const stems = document.getElementById('stems');
  const corrector = document.getElementById('evocorrector');
  const routing = document.getElementById('mixer-routing');

  if (consoleStage) mountTrussStageLighting(consoleStage);
  if (livePerf) mountTrussStageLighting(livePerf);
  if (midi) mountMidiAmbience(midi);
  if (stems) mountAiNeuralAmbience(stems);
  if (corrector) mountVocalAura(corrector);
  if (routing) mountRoutingAura(routing);
}
