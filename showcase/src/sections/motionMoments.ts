import { bi } from '../lib/i18n';

export function mountMotionMoments(container: HTMLElement): void {
  container.innerHTML = `
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Fluid Workflow', id: 'Alur Kerja Responsif' })}</span>
          <h2 id="moments-title" class="section-title">
            ${bi({ en: 'Built for', id: 'Dirancang untuk' })} <strong>${bi({ en: 'Momentum', id: 'Kecepatan' })}</strong>
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'From sweeping across dense multitrack arrangements to diving into an insert processor or leaping onto the live stage deck — every transition stays fast and focused.',
              id: 'Mulai dari menyusuri aransemen multitrack padat, membuka prosesor insert dalam sekejap, hingga melompat ke dek panggung live — setiap transisi tetap cepat dan fokus.',
            })}
          </p>
        </div>

        <div class="moments-grid reveal">
          <!-- Moment 1: Playhead Sweep over Arrangement -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-playhead">
              <img src="/evostudio-assets/captures/session-evo-blue.webp" alt="Evo Studio Arrangement playhead sweep demo" loading="lazy" />
              <div class="sweep-line" aria-hidden="true"></div>
              <div class="sweep-clip c1" aria-hidden="true"></div>
              <div class="sweep-clip c2" aria-hidden="true"></div>
              <div class="sweep-clip c3" aria-hidden="true"></div>
            </div>
            <h3>01 // ${bi({ en: 'Timeline Clarity', id: 'Kejelasan Timeline' })}</h3>
            <p>${bi({ en: 'Track every arrangement block effortlessly as your mix flows smoothly across intro, chorus, and drop.', id: 'Pantau setiap bagian aransemen dengan mudah saat lagu mengalir mulus dari intro hingga drop.' })}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console insert rack" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-eq.webp" alt="Evo-EQ processor panel" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${bi({ en: 'Open Plugin', id: 'Buka Plugin' })}
              </button>
            </div>
            <h3>02 // ${bi({ en: 'Instant Insert Access', id: 'Akses Insert Instan' })}</h3>
            <p>${bi({ en: 'Jump straight from any mixer insert slot into the full Evo-EQ panel without breaking creative flow.', id: 'Lompat langsung dari slot insert mixer ke panel penuh Evo-EQ tanpa memutus alur kreatif.' })}</p>
          </article>

          <!-- Moment 3: Live Stage Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${bi({ en: 'Enter Stage Mode', id: 'Masuk Mode Panggung' })}
              </button>
            </div>
            <h3>03 // ${bi({ en: 'Studio to Stage', id: 'Studio ke Panggung' })}</h3>
            <p>${bi({ en: 'One click takes your entire studio session into a bold, distraction-free Performance View.', id: 'Satu klik membawa seluruh sesi studio ke Performance View yang tegas dan siap panggung.' })}</p>
          </article>
        </div>
      </div>
    </section>
  `;

  const mz = container.querySelector<HTMLElement>('#moment-zoom');
  const mzBtn = container.querySelector<HTMLButtonElement>('#mz-trigger');
  mzBtn?.addEventListener('click', () => {
    const on = mz?.classList.toggle('is-zoomed');
    mzBtn.innerHTML = on
      ? bi({ en: 'Back to Mixer', id: 'Kembali ke Mixer' })
      : bi({ en: 'Open Plugin', id: 'Buka Plugin' });
  });

  const mg = container.querySelector<HTMLElement>('#moment-glitch');
  const mgBtn = container.querySelector<HTMLButtonElement>('#mg-trigger');
  mgBtn?.addEventListener('click', () => {
    if (!mg) return;
    mg.classList.remove('is-glitching');
    void mg.offsetWidth;
    mg.classList.add('is-glitching');
    setTimeout(() => mg.classList.remove('is-glitching'), 700);
  });
}
