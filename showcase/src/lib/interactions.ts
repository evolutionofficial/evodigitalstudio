import { audioEngine } from './audio';

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isDesktopPointer(): boolean {
  return window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 900;
}

export function initRevealObserver(): void {
  const items = document.querySelectorAll<HTMLElement>('.reveal');
  if (prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
  );
  items.forEach((el) => io.observe(el));
}

export function initCustomCursor(): void {
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'evo-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);

  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;
  let raf = 0;

  const loop = () => {
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    raf = requestAnimationFrame(loop);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add('is-active');
      const target = e.target as HTMLElement | null;
      const isPad = !!target?.closest('[data-cursor="pad"]');
      const isSlider = !!target?.closest('[data-cursor="slider"], input[type="range"]');
      const isInteractive = !!target?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');
      cursor.classList.toggle('is-pad', isPad);
      cursor.classList.toggle('is-slider', isSlider && !isPad);
      cursor.classList.toggle('is-hover', isInteractive && !isPad && !isSlider);
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
  raf = requestAnimationFrame(loop);

  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
}

export function initMagneticButtons(): void {
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

  const bind = (el: HTMLElement) => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const strength = el.dataset.magneticStrength ? Number(el.dataset.magneticStrength) : 9;
      el.style.transform = `translate3d(${(dx * strength).toFixed(2)}px, ${(dy * strength).toFixed(2)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  };

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach(bind);
  const mo = new MutationObserver(() => {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach(bind);
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

export function initParallax(): void {
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

  const nodes = () => document.querySelectorAll<HTMLElement>('[data-parallax]');
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      nodes().forEach((el) => {
        const depth = Number(el.dataset.parallax || 12);
        el.style.setProperty('--px', `${(nx * depth).toFixed(2)}px`);
        el.style.setProperty('--py', `${(ny * depth).toFixed(2)}px`);
      });
    },
    { passive: true },
  );
}

export function initEasterEgg(): void {
  let clicks = 0;
  let lastClick = 0;
  let keySeq = '';

  const trigger = () => {
    audioEngine.playEasterEggChime();
    const existing = document.getElementById('evo-easter-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'evo-easter-toast';
    toast.className = 'easter-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML =
      '<span class="easter-badge">EVO // ZERO-G</span>' +
      '<span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span>' +
      '<span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>';
    document.body.appendChild(toast);

    if (!prefersReducedMotion()) {
      document.body.classList.add('evo-zero-g');
      setTimeout(() => document.body.classList.remove('evo-zero-g'), 2800);
    }
    setTimeout(() => toast.classList.add('is-leaving'), 3600);
    setTimeout(() => toast.remove(), 4200);
  };

  document.addEventListener('click', (e) => {
    const logo = (e.target as HTMLElement | null)?.closest('[data-evo-logo]');
    if (!logo) return;
    const now = Date.now();
    clicks = now - lastClick < 1500 ? clicks + 1 : 1;
    lastClick = now;
    if (clicks >= 5) {
      clicks = 0;
      trigger();
    }
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1) return;
    keySeq = (keySeq + e.key.toLowerCase()).slice(-3);
    if (keySeq === 'evo') {
      keySeq = '';
      trigger();
    }
  });
}
