import { bi } from '../lib/i18n';

const STEMS = [
  { id: 'vocals', label: 'Vocals / Lead', color: '#ffb454' },
  { id: 'backing', label: 'Backing Vocals', color: '#ff8ac2' },
  { id: 'drums', label: 'Drums', color: '#5dff8f' },
  { id: 'bass', label: 'Bass', color: '#ff5a52' },
  { id: 'guitar', label: 'Guitar', color: '#2ea6ff' },
  { id: 'piano', label: 'Piano', color: '#7a6bff' },
  { id: 'other', label: 'Other', color: '#5fb8c0' },
  { id: 'instrumental', label: 'Instrumental', color: '#c8d2e0' },
];

export function mountStemSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="stems" class="section-block stem-section grid-bg" aria-labelledby="stem-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Vocal & AI // Source Separation', id: 'Vokal & AI // Pemisah Stem' })}</span>
          <h2 id="stem-title" class="section-title">
            <strong>7 Stems</strong> + Instrumental — ${bi({ en: 'One click offline', id: 'Satu klik offline' })}
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Separate any mixed track into Lead Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, and Instrumental. Choose Multitrack tracks or Consolidate into one bounced track directly inside Evo Studio.',
              id: 'Pisahkan lagu campuran menjadi Lead Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, dan Instrumental. Pilih mode Multitrack atau Consolidate menjadi satu track langsung di Evo Studio.',
            })}
          </p>
        </div>

        <div class="stem-layout reveal">
          <!-- Left: Real Separate Stems Dialog capture with dolly hover -->
          <div class="stem-dialog-col">
            <div class="stem-dialog-card capture-frame" data-parallax="8">
              <img
                src="/evostudio-assets/captures/dialog-separate-stems.webp"
                alt="Evo Studio Separate Stems dialog showing Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, Instrumental and Consolidate option"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <!-- Right: Interactive stem pills + separated tracks view -->
          <div class="stem-tracks-col">
            <div class="stem-pills" role="group" aria-label="Stem highlight selector">
              ${STEMS.map(
                (s, i) => `
                <button type="button" class="stem-pill ${i === 0 ? 'is-active' : ''}" data-stem-pill="${i}" style="--st-c:${s.color}">
                  <i aria-hidden="true"></i>
                  <span>${s.label}</span>
                </button>
              `,
              ).join('')}
            </div>

            <div class="stem-tracks-frame capture-frame" id="stem-tracks-frame">
              <img
                src="/evostudio-assets/captures/session-tall.webp"
                alt="Multitrack stem-ready Arrangement view in Evo Studio"
                loading="lazy"
                decoding="async"
              />
              <div class="stem-highlight-band" id="stem-band" style="--st-c:${STEMS[0].color}"></div>
              <div class="stem-mode-badges">
                <span>Multitrack</span>
                <span>Consolidate</span>
                <span>Mixdown</span>
              </div>
            </div>
            <p class="stage-caption" id="stem-note">
              ${bi({
                en: 'Runs offline on GPU (with CPU fallback) using bundled Demucs & audio-separator models — zero internet required after install. Note: post-separation stem tracks capture is logged as MISSING in README (Arrangement view shown above).',
                id: 'Berjalan offline di GPU (dengan cadangan CPU) memakai model Demucs & audio-separator bawaan — tanpa internet. Catatan: tangkapan hasil pisah stem tercantum MISSING di README (tampilan Aransemen di atas sebagai konteks).',
              })}
            </p>
          </div>
        </div>
      </div>
    </section>
  `;

  const pills = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-stem-pill]'));
  const band = container.querySelector<HTMLElement>('#stem-band');
  pills.forEach((p, idx) => {
    p.addEventListener('click', () => {
      pills.forEach((x, i) => x.classList.toggle('is-active', i === idx));
      if (band) {
        band.style.setProperty('--st-c', STEMS[idx].color);
        band.style.top = `${14 + (idx % 6) * 12}%`;
        band.classList.add('is-lit');
      }
    });
  });
}
