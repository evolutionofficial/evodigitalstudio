import { bi } from '../lib/i18n';

const STEMS = [
  { id: 'vocals', label: 'Vocals / Lead', color: '#d0762f', top: 22.86, height: 8.84 },
  { id: 'backing', label: 'Backing Vocals', color: '#b43f9c', top: 31.70, height: 8.84 },
  { id: 'drums', label: 'Drums', color: '#35a374', top: 40.54, height: 8.84 },
  { id: 'bass', label: 'Bass', color: '#2f6fd6', top: 49.38, height: 8.84 },
  { id: 'guitar', label: 'Guitar', color: '#a9b21f', top: 58.21, height: 8.84 },
  { id: 'piano', label: 'Piano', color: '#7a48d6', top: 67.05, height: 8.84 },
  { id: 'other', label: 'Other', color: '#2a93c4', top: 75.89, height: 8.84 },
  { id: 'instrumental', label: 'Instrumental (3–7)', color: '#3fc8ff', top: 40.54, height: 44.19 },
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
                src="/evostudio-assets/captures/stems-tracks.webp"
                alt="Real 7-stem Blue Moonlite multitrack project inside Evo Studio showing Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, and Other"
                loading="lazy"
                decoding="async"
              />
              <div
                class="stem-highlight-band is-lit"
                id="stem-band"
                style="--st-c:${STEMS[0].color}; top:${STEMS[0].top}%; height:${STEMS[0].height}%;"
              ></div>
              <div class="stem-mode-badges">
                <span>Multitrack</span>
                <span>Consolidate</span>
                <span>Mixdown</span>
              </div>
            </div>
            <p class="stage-caption" id="stem-note">
              ${bi({
                en: 'Real 7-stem separation of Blue Moonlite (112 BPM, 4/4) loaded directly in Evo Studio. Runs offline on GPU (with CPU fallback) using bundled Demucs & audio-separator models — zero internet required after install.',
                id: 'Pemisahan 7 stem asli lagu Blue Moonlite (112 BPM, 4/4) yang dimuat langsung di Evo Studio. Berjalan offline di GPU (dengan cadangan CPU) memakai model Demucs & audio-separator bawaan — tanpa internet.',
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
      const s = STEMS[idx];
      pills.forEach((x, i) => x.classList.toggle('is-active', i === idx));
      if (band) {
        band.style.setProperty('--st-c', s.color);
        band.style.top = `${s.top}%`;
        band.style.height = `${s.height}%`;
        band.classList.add('is-lit');
      }
    });
  });
}
