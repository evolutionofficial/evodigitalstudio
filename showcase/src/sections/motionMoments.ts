import { bi } from '../lib/i18n';

export function mountMotionMoments(container: HTMLElement): void {
  container.innerHTML = `
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Motion Showcase // 3 Moments', id: 'Momen Gerak // 3 Adegan' })}</span>
          <h2 id="moments-title" class="section-title">
            ${bi({ en: 'Precision in', id: 'Presisi dalam' })} <strong>${bi({ en: 'Motion', id: 'Gerak' })}</strong>
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Three curated cinematic interactions built strictly with CSS/SVG transforms over real Evo Studio captures — zero re-rendered UI.',
              id: 'Tiga interaksi sinematik pilihan yang dibuat murni dengan transformasi CSS/SVG di atas tangkapan asli Evo Studio — nol UI palsu.',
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
            <h3>01 // ${bi({ en: 'Playhead Sweep', id: 'Sapuan Playhead' })}</h3>
            <p>${bi({ en: 'Watch the timeline playhead glide smoothly across real clips as each lane illuminates in sequence.', id: 'Lihat playhead menyapu mulus melintasi klip asli sementara tiap lajur menyala berurutan.' })}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console zoom into plugin" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-comp.webp" alt="Evo-Comp full plugin reveal" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${bi({ en: 'Zoom to Plugin', id: 'Zoom ke Plugin' })}
              </button>
            </div>
            <h3>02 // ${bi({ en: 'Insert → Plugin Reveal', id: 'Insert → Panel Plugin' })}</h3>
            <p>${bi({ en: 'Click to dolly straight into the mixer insert rack and reveal the full-size Evo-Comp processor panel.', id: 'Klik untuk zoom masuk ke rak insert mixer dan menampilkan panel penuh Evo-Comp.' })}</p>
          </article>

          <!-- Moment 3: Live Stage Glitch Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View glitch transition" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${bi({ en: 'Enter Stage Mode', id: 'Masuk Mode Panggung' })}
              </button>
            </div>
            <h3>03 // ${bi({ en: 'Stage Cue Glitch', id: 'Transisi Glitch Panggung' })}</h3>
            <p>${bi({ en: 'Crisp chromatic-shift cue transition when leaping from studio arrangement into Performance View.', id: 'Transisi kilat kromatik saat berpindah dari aransemen studio ke Performance View.' })}</p>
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
      : bi({ en: 'Zoom to Plugin', id: 'Zoom ke Plugin' });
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
