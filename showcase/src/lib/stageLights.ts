/**
 * Subtle blue & white live stage-lighting backdrop canvas.
 * Slow-sweeping volumetric concert beams and soft low-opacity flashes
 * inspired by a live performance rig — always stays well under 35% opacity
 * so foreground text and screenshots remain crisp and easy to read.
 */
import { audioEngine } from './audio';
import { prefersReducedMotion } from './interactions';

interface Beam {
  originX: number; // 0..1 across viewport width
  baseAngle: number;
  sweepAmp: number;
  sweepSpeed: number;
  phase: number;
  width: number;
  hue: 'blue' | 'cyan' | 'white';
  intensity: number;
}

interface Flash {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  white: boolean;
}

const BEAMS: Beam[] = [
  { originX: 0.12, baseAngle: 0.28, sweepAmp: 0.24, sweepSpeed: 0.28, phase: 0.0, width: 0.19, hue: 'blue', intensity: 0.22 },
  { originX: 0.28, baseAngle: 0.14, sweepAmp: 0.22, sweepSpeed: 0.22, phase: 1.7, width: 0.14, hue: 'cyan', intensity: 0.14 },
  { originX: 0.50, baseAngle: 0.00, sweepAmp: 0.26, sweepSpeed: 0.19, phase: 3.1, width: 0.22, hue: 'blue', intensity: 0.18 },
  { originX: 0.72, baseAngle: -0.14, sweepAmp: 0.22, sweepSpeed: 0.24, phase: 0.9, width: 0.14, hue: 'white', intensity: 0.09 },
  { originX: 0.88, baseAngle: -0.28, sweepAmp: 0.24, sweepSpeed: 0.26, phase: 2.4, width: 0.19, hue: 'blue', intensity: 0.22 },
];

export function initStageLights(): void {
  if (prefersReducedMotion()) return;
  if (document.getElementById('stage-lights-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'stage-lights-canvas';
  canvas.className = 'stage-lights-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const freq = new Uint8Array(64);
  const flashes: Flash[] = [];
  let nextFlashAt = performance.now() + 900;
  let raf = 0;

  const draw = (now: number) => {
    if (document.hidden) {
      raf = 0;
      return;
    }

    const t = now * 0.001;
    let energy = 0;
    if (audioEngine.analyser && audioEngine.isSongPlaying) {
      audioEngine.analyser.getByteFrequencyData(freq);
      let sum = 0;
      for (let i = 0; i < 16; i++) sum += freq[i];
      energy = sum / (16 * 255); // 0..1 bass/mid energy
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle upper haze wash
    const haze = ctx.createRadialGradient(w * 0.5, -h * 0.08, 20, w * 0.5, 0, w * 0.65);
    haze.addColorStop(0, `rgba(45, 123, 255, ${(0.12 + energy * 0.08).toFixed(3)})`);
    haze.addColorStop(0.55, `rgba(22, 74, 175, ${(0.045 + energy * 0.03).toFixed(3)})`);
    haze.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);

    // Sweeping volumetric concert beams
    for (const b of BEAMS) {
      const ox = w * b.originX;
      const oy = -40;
      const angle = b.baseAngle + Math.sin(t * b.sweepSpeed + b.phase) * b.sweepAmp;
      const len = Math.max(w, h) * 1.18;
      const halfSpread = len * b.width * 0.5;
      const pulse = 0.62 + 0.38 * Math.sin(t * (0.9 + b.sweepSpeed) + b.phase * 1.7);
      const alpha = (b.intensity * pulse + energy * 0.08) * (b.hue === 'white' ? 0.72 : 1);

      const ex = ox + Math.sin(angle) * len;
      const ey = oy + Math.cos(angle) * len;
      const nx = Math.cos(angle);
      const ny = -Math.sin(angle);

      const rgb =
        b.hue === 'white'
          ? '235, 246, 255'
          : b.hue === 'cyan'
            ? '63, 200, 255'
            : '45, 123, 255';

      const grad = ctx.createLinearGradient(ox, oy, ex, ey);
      grad.addColorStop(0, `rgba(${rgb}, ${Math.min(0.28, alpha).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${rgb}, ${(Math.min(0.28, alpha) * 0.35).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.moveTo(ox - nx * 16, oy - ny * 16);
      ctx.lineTo(ox + nx * 16, oy + ny * 16);
      ctx.lineTo(ex + nx * halfSpread, ey + ny * halfSpread);
      ctx.lineTo(ex - nx * halfSpread, ey - ny * halfSpread);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Gentle blue / white stage-strobe glints (always low opacity)
    if (now >= nextFlashAt) {
      flashes.push({
        x: w * (0.08 + Math.random() * 0.84),
        y: h * (0.04 + Math.random() * 0.45),
        r: 90 + Math.random() * 190,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.55,
        white: Math.random() > 0.48,
      });
      nextFlashAt = now + (energy > 0.35 ? 360 + Math.random() * 520 : 950 + Math.random() * 1600);
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.life += 0.016;
      if (f.life >= f.maxLife) {
        flashes.splice(i, 1);
        continue;
      }
      const u = f.life / f.maxLife;
      const env = Math.sin(u * Math.PI); // smooth blink in/out
      const peak = f.white ? 0.13 : 0.17;
      const a = env * (peak + energy * 0.05);
      const rg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (0.7 + 0.4 * u));
      rg.addColorStop(0, f.white ? `rgba(255, 255, 255, ${a.toFixed(3)})` : `rgba(88, 178, 255, ${a.toFixed(3)})`);
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * (0.7 + 0.4 * u), 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
  };

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !raf) raf = requestAnimationFrame(draw);
  });

  raf = requestAnimationFrame(draw);
}
