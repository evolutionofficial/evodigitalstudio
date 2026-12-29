import { prefersReducedMotion } from '../lib/interactions';
import { bi } from '../lib/i18n';

export function mountIntro(container: HTMLElement): void {
  container.innerHTML = `
    <section id="intro" class="intro-stage" aria-label="Evo Studio Intro">
      <canvas id="intro-waves" class="intro-canvas" aria-hidden="true"></canvas>
      <div class="intro-orbit" aria-hidden="true"></div>
      <div class="intro-center">
        <div class="intro-logo-wrap" data-evo-logo data-parallax="18" title="Evo Studio">
          <img
            src="/evostudio-assets/brand/app-icon.png"
            alt="Evo Studio official logo"
            class="intro-logo-img"
            width="160"
            height="160"
          />
          <div class="intro-logo-glow" aria-hidden="true"></div>
        </div>
        <h1 class="intro-wordmark">
          <span class="wm-evo">Evo</span><span class="wm-studio">Studio</span>
        </h1>
        <p class="intro-sub">
          ${bi({
            en: 'Write. Mix. Perform. One unstoppable workstation by Evolution Digital Studio.',
            id: 'Cipta. Mixing. Panggung. Satu workstation menyeluruh dari Evolution Digital Studio.',
          })}
        </p>
        <div class="intro-actions">
          <a href="#studio-hero" class="btn-primary" data-magnetic>
            ${bi({ en: 'Enter Studio', id: 'Masuk ke Studio' })}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </a>
          <a href="#features" class="btn-ghost" data-magnetic data-magnetic-strength="5">
            ${bi({ en: 'Skip to Features', id: 'Langsung ke Fitur' })}
          </a>
        </div>
        <div class="cta-platforms is-intro">
          <div class="dl-holo-wrap is-win">
            <a href="/dl/windows" class="platform-card is-live" data-dl-os="windows" data-magnetic data-magnetic-strength="8" aria-label="Download Evo Studio for Windows">
              <span class="platform-os">
                <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8.4v8.4H3V3zm9.6 0H21v8.4h-8.4V3zM3 12.6h8.4V21H3v-8.4zm9.6 0H21V21h-8.4v-8.4z"/></svg>
                <span>Windows</span>
              </span>
              <span class="platform-meta">${bi({ en: 'Windows 10/11 (64-bit)', id: 'Windows 10/11 (64-bit)' })}</span>
              <span class="platform-status is-ready">${bi({ en: 'Download →', id: 'Unduh →' })}</span>
            </a>
            <div class="dl-hologram is-left" aria-hidden="true">
              <div class="holo-head">
                <span class="holo-dot"></span>
                <span>MIN. REQUIREMENTS // WINDOWS</span>
              </div>
              <dl class="holo-grid">
                <dt>OS</dt><dd>Windows 10 (version 1809) or Windows 11, 64-bit</dd>
                <dt>CPU</dt><dd>Intel Core Gen 4 or AMD Ryzen, with AVX2</dd>
                <dt>RAM</dt><dd>8 GB</dd>
                <dt>SSD</dt><dd>20 GB free space</dd>
                <dt>GPU</dt><dd>NVIDIA GeForce GTX 10 series</dd>
                <dt>VRAM</dt><dd>4 GB</dd>
              </dl>
            </div>
          </div>

          <div class="dl-holo-wrap is-mac">
            <a href="/dl/mac" class="platform-card is-live" data-dl-os="mac" data-magnetic data-magnetic-strength="8" aria-label="Download Evo Studio for macOS">
              <span class="platform-os">
                <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                <span>macOS</span>
              </span>
              <span class="platform-meta">${bi({ en: 'Apple Silicon (M-series)', id: 'Apple Silicon (seri M)' })}</span>
              <span class="platform-status is-ready">${bi({ en: 'Download →', id: 'Unduh →' })}</span>
            </a>
            <div class="dl-hologram is-right" aria-hidden="true">
              <div class="holo-head">
                <span class="holo-dot"></span>
                <span>MIN. REQUIREMENTS // macOS</span>
              </div>
              <dl class="holo-grid">
                <dt>OS</dt><dd>macOS 11 Big Sur<br>(macOS 26 for stem separation)</dd>
                <dt>CPU</dt><dd>Apple Silicon, M1 (Intel Macs are not supported)</dd>
                <dt>RAM</dt><dd>8 GB</dd>
                <dt>SSD</dt><dd>15 GB free space</dd>
                <dt>GPU</dt><dd>Built into the Apple chip</dd>
                <dt>VRAM</dt><dd>Shared with RAM</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
      <div class="intro-scroll-hint" aria-hidden="true">
        <span class="intro-line"></span>
        <span>SCROLL</span>
      </div>
    </section>
  `;

  const canvas = container.querySelector<HTMLCanvasElement>('#intro-waves');
  const stage = container.querySelector<HTMLElement>('#intro');
  if (!canvas || !stage) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const reduced = prefersReducedMotion();
  const logoWrap = container.querySelector<HTMLElement>('.intro-logo-wrap');

  const drawFrame = (t: number, assemble: number) => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const cx = w / 2;
    const cy = h * 0.43;

    ctx.clearRect(0, 0, w, h);

    // Subtle deep radial core behind logo
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(w, h) * 0.46);
    rg.addColorStop(0, `rgba(45, 123, 255, ${(0.22 * assemble).toFixed(3)})`);
    rg.addColorStop(0.5, `rgba(20, 146, 200, ${(0.06 * assemble).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    // Sound-wave ribbon lines converging into the logo plane
    const strands = 9;
    const samples = 140;
    for (let s = 0; s < strands; s++) {
      const k = (s - (strands - 1) / 2) / ((strands - 1) / 2);
      const spread = (1 - assemble * 0.72) * (h * 0.24) + 18;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * w;
        const distCenter = Math.abs(u - 0.5) * 2;
        const envelope = Math.sin(u * Math.PI);
        const wave =
          Math.sin(u * 14 + t * (1.5 + s * 0.14) + k * 2.1) * (16 + Math.abs(k) * 14) +
          Math.cos(u * 27 - t * 1.1 + s) * 6;
        // Converge tightly around the logo center once assembled
        const pinch = 1 - Math.exp(-Math.pow(distCenter * 3.1, 2));
        const y = cy + (k * spread * (0.28 + 0.72 * pinch)) + wave * envelope * (0.35 + 0.65 * (1 - assemble * 0.45));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const hue = 205 + k * 24;
      const alpha = (0.14 + (1 - Math.abs(k)) * 0.34) * (0.35 + 0.65 * assemble);
      ctx.strokeStyle = `hsla(${hue}, 95%, 64%, ${alpha.toFixed(3)})`;
      ctx.lineWidth = s === Math.floor(strands / 2) ? 2.1 : 1.1;
      ctx.stroke();
    }

    // Converging circular acoustic rings around the logo
    const ringCount = 3;
    for (let r = 0; r < ringCount; r++) {
      const baseR = 92 + r * 26 + Math.sin(t * 1.2 + r * 1.4) * 5;
      const radius = baseR + (1 - assemble) * 190;
      ctx.beginPath();
      const start = t * (0.35 - r * 0.1) + r * 1.9;
      ctx.arc(cx, cy, Math.max(10, radius), start, start + Math.PI * (1.15 - r * 0.14));
      ctx.strokeStyle = `rgba(106, 174, 255, ${((0.36 - r * 0.09) * assemble).toFixed(3)})`;
      ctx.lineWidth = r === 0 ? 1.8 : 1.1;
      ctx.stroke();
    }
  };

  if (reduced) {
    drawFrame(0.8, 1);
    logoWrap?.classList.add('is-assembled');
    return;
  }

  let raf = 0;
  let visible = true;
  const start = performance.now();

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    },
    { threshold: 0.01 },
  );
  io.observe(stage);

  const tick = (now: number) => {
    if (!visible) {
      raf = 0;
      return;
    }
    const elapsed = (now - start) / 1000;
    // Ease-out assembly over 1.65s
    const raw = Math.min(1, elapsed / 1.65);
    const assemble = 1 - Math.pow(1 - raw, 3);
    drawFrame(elapsed, assemble);
    if (assemble > 0.55) {
      logoWrap?.classList.add('is-assembled');
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
