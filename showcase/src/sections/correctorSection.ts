import { bi } from '../lib/i18n';

export function mountCorrectorSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="split-layout split-right">
          <div class="split-visual" id="corr-ba" data-slide="left">
            <div class="ba-frame capture-frame tilt-3d" data-cursor="slider">
              <!-- After (full background) -->
              <img
                src="/evostudio-assets/captures/corrector-after.webp"
                alt="EvoCorrector after vocal pitch correction"
                class="ba-img"
                loading="lazy"
                decoding="async"
              />
              <!-- Before (clipped top layer) -->
              <div class="ba-before" id="corr-before" style="clip-path: inset(0 50% 0 0)">
                <img
                  src="/evostudio-assets/captures/corrector-before.webp"
                  alt="EvoCorrector before vocal pitch correction"
                  class="ba-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <!-- Handle -->
              <div class="ba-handle" id="corr-handle" style="left: 50%">
                <button
                  type="button"
                  class="ba-knob"
                  id="corr-knob"
                  role="slider"
                  aria-label="Compare EvoCorrector before and after"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="50"
                >
                  <span aria-hidden="true">⇄</span>
                </button>
              </div>
              <span class="corner-pill left">${bi({ en: 'NOTE MODE', id: 'MODE NOTE' })}</span>
              <span class="corner-pill right">${bi({ en: 'AUTO MODE', id: 'MODE AUTO' })}</span>
            </div>
          </div>

          <div class="split-copy" data-slide="right">
            <div class="section-head">
              <span class="eyebrow">${bi({ en: 'Vocal Tuning // Studio Precision', id: 'Koreksi Vokal // Presisi Studio' })}</span>
              <h2 id="corr-title" class="section-title">
                <strong>EvoCorrector</strong> — ${bi({ en: 'Every note, effortlessly in tune', id: 'Setiap nada, tepat pada tempatnya' })}
              </h2>
              <p class="section-lead">
                ${bi({
                  en: 'Shape pitch, vibrato, drift, and timing with natural warmth right inside your timeline. Keep the emotion of every vocal take while polishing every phrase to release-ready perfection.',
                  id: 'Bentuk pitch, vibrato, drift, dan timing dengan karakter suara yang tetap alami langsung di dalam timeline. Pertahankan emosi setiap take vokal sambil menyempurnakan tiap frasa hingga siap rilis.',
                })}
              </p>
            </div>

            <div class="ba-legend is-stacked">
              <div class="ba-point split-panel-card">
                <strong>01</strong>
                <span>${bi({ en: 'Instant pitch detection built right into your editing workflow.', id: 'Deteksi kontur vokal instan langsung di alur kerja editing.' })}</span>
              </div>
              <div class="ba-point split-panel-card">
                <strong>02</strong>
                <span>${bi({ en: 'Sculpt pitch, formant, sibilance, and drift note by note.', id: 'Atur pitch, formant, sibilansi, dan drift secara halus per nada.' })}</span>
              </div>
              <div class="ba-point split-panel-card">
                <strong>03</strong>
                <span>${bi({ en: 'Automatic tuning tools when you need fast, musical results.', id: 'Mode Auto cepat dan musikal saat kamu mengejar hasil instan.' })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const frame = container.querySelector<HTMLElement>('.ba-frame');
  const beforeLayer = container.querySelector<HTMLElement>('#corr-before');
  const handle = container.querySelector<HTMLElement>('#corr-handle');
  const knob = container.querySelector<HTMLButtonElement>('#corr-knob');
  if (!frame || !beforeLayer || !handle || !knob) return;

  let pct = 50;
  const setPct = (next: number) => {
    pct = Math.max(0, Math.min(100, next));
    beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = `${pct}%`;
    knob.setAttribute('aria-valuenow', String(Math.round(pct)));
  };

  let dragging = false;
  const updateFromClientX = (clientX: number) => {
    const rect = frame.getBoundingClientRect();
    setPct(((clientX - rect.left) / rect.width) * 100);
  };

  frame.addEventListener('pointerdown', (e) => {
    dragging = true;
    frame.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });
  frame.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });
  frame.addEventListener('pointerup', () => {
    dragging = false;
  });

  knob.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPct(pct - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPct(pct + 5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPct(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPct(100);
    }
  });
}
