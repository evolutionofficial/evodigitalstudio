import { bi } from '../lib/i18n';

export function mountCorrectorSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Vocal & AI // Pitch Correction', id: 'Vokal & AI // Koreksi Nada' })}</span>
          <h2 id="corr-title" class="section-title">
            <strong>EvoCorrector</strong> — ${bi({ en: 'Integrated vocal tuning', id: 'Koreksi vokal terintegrasi' })}
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Open any vocal clip right in the docked lower editor (Ctrl+M). EvoCorrector detects pitch contours as editable blobs on a musical note grid — drag to snap pitches, tighten drift, and keep original audio intact with full Undo.',
              id: 'Buka klip vokal langsung di editor bawah (Ctrl+M). EvoCorrector mendeteksi kontur nada sebagai blok not di grid nada — geser untuk merapikan pitch, kendalikan drift, dan audio asli tetap aman dengan Undo penuh.',
            })}
          </p>
        </div>

        <div class="ba-wrapper reveal" id="corr-ba">
          <div class="ba-frame capture-frame" data-cursor="slider">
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
            <span class="corner-pill left">${bi({ en: 'BEFORE // ORIGINAL', id: 'SEBELUM // ASLI' })}</span>
            <span class="corner-pill right">${bi({ en: 'AFTER // CORRECTED', id: 'SESUDAH // DIKOREKSI' })}</span>
          </div>

          <div class="ba-legend">
            <div class="ba-point">
              <strong>01</strong>
              <span>${bi({ en: 'Non-destructive detection directly from the audio clip (Ctrl+M).', id: 'Deteksi non-destruktif langsung dari klip audio (Ctrl+M).' })}</span>
            </div>
            <div class="ba-point">
              <strong>02</strong>
              <span>${bi({ en: 'Drag pitch blobs across semitones with Shift fine-drag precision.', id: 'Seret blok nada antar-semiton dengan presisi Shift fine-drag.' })}</span>
            </div>
            <div class="ba-point">
              <strong>03</strong>
              <span>${bi({ en: 'Full Undo/Redo and project save persistence.', id: 'Undo/Redo penuh dan tersimpan otomatis di proyek.' })}</span>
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
