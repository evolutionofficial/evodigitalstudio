import { bi } from '../lib/i18n';

const MIDI_STAGES = [
  {
    id: 'overview',
    tab: { en: 'Piano Roll & Pan Lane', id: 'Piano Roll & Lajur Pan' },
    img: '/evostudio-assets/captures/piano-roll-properties.webp',
    alt: 'Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows',
    zoom: 'scale(1) translate(0%, 0%)',
    caption: {
      en: 'Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.',
      id: 'Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline.',
    },
    callouts: [
      { x: 48, y: 63, label: { en: 'Slide triangle & Portamento arrow markers', id: 'Penanda segitiga Slide & panah Portamento' } },
      { x: 32, y: 40.5, label: { en: 'MIDI clip Fade In / Fade Out curve', id: 'Kurva Fade In / Fade Out klip MIDI' } },
      { x: 32, y: 82.5, label: { en: 'Per-note Pan lane (switchable tabs)', id: 'Lajur Pan per nada (tab bisa diganti)' } },
    ],
  },
  {
    id: 'zoom-markers',
    tab: { en: 'Slide & Portamento Zoom', id: 'Zoom Slide & Portamento' },
    img: '/evostudio-assets/captures/piano-roll-properties.webp',
    alt: 'Zoomed real capture of Piano Roll notes showing slide triangle and portamento arrow markers',
    zoom: 'scale(2.15) translate(-4%, -22%)',
    caption: {
      en: 'Double-click any note to open Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Modified notes display crisp visual markers right on the note block.',
      id: 'Klik ganda nada untuk membuka Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Nada yang diubah menampilkan penanda visual tepat di blok nadanya.',
    },
    callouts: [
      { x: 48, y: 62, label: { en: 'Portamento arrow (smooth transition)', id: 'Panah Portamento (transisi halus)' } },
      { x: 64, y: 54, label: { en: 'Slide triangle (pitch glide)', id: 'Segitiga Slide (luncuran nada)' } },
    ],
  },
  {
    id: 'actions',
    tab: { en: 'Action Menu & Auto Slide/Porta', id: 'Menu Action & Auto Slide/Porta' },
    img: '/evostudio-assets/captures/menu-action.webp',
    alt: 'Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper',
    zoom: 'scale(1) translate(0%, 0%)',
    caption: {
      en: 'Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).',
      id: 'Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U).',
    },
    callouts: [
      { x: 24, y: 80, label: { en: 'Slide & Portamento Automatically', id: 'Slide & Portamento Automatically' } },
      { x: 74, y: 82, label: { en: 'Arpeggiator (Alt+A) & Chopper', id: 'Arpeggiator (Alt+A) & Chopper' } },
    ],
  },
  {
    id: 'drum',
    tab: { en: 'Drum Mode Editor', id: 'Editor Mode Drum' },
    img: '/evostudio-assets/captures/piano-roll-drum.webp',
    alt: 'Evo Studio Piano Roll switched to Drum Mode',
    zoom: 'scale(1) translate(0%, 0%)',
    caption: {
      en: 'Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.',
      id: 'Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama.',
    },
    callouts: [
      { x: 28, y: 52, label: { en: 'Drum mode diamond hits & lanes', id: 'Ketukan & lajur mode drum' } },
    ],
  },
];

export function mountMidiSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="midi-deep" class="section-block midi-section" aria-labelledby="midi-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Deep-Dive // MIDI Expression', id: 'Mendalam // Ekspresi MIDI' })}</span>
          <h2 id="midi-title" class="section-title">
            <strong>Piano Roll</strong>, ${bi({ en: 'Portamento & Note Properties', id: 'Portamento & Properti Nada' })}
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Shape every note with per-note Pan, Velocity, Release, Mod X/Y, fine Pitch, Slide, and Portamento — with real-time visual markers, automatic slide/portamento musical functions, and built-in Arpeggiator.',
              id: 'Bentuk tiap nada dengan Pan, Velocity, Release, Mod X/Y, Pitch halus, Slide, dan Portamento — lengkap dengan penanda visual, fungsi otomatis Slide/Portamento, dan Arpeggiator bawaan.',
            })}
          </p>
        </div>

        <div class="midi-tabs reveal" role="tablist" aria-label="Piano Roll views">
          ${MIDI_STAGES.map(
            (st, i) => `
            <button type="button" role="tab" class="midi-tab ${i === 0 ? 'is-active' : ''}" aria-selected="${i === 0}" data-midi-tab="${i}">
              <span class="tab-num">0${i + 1}</span>
              ${bi(st.tab)}
            </button>
          `,
          ).join('')}
        </div>

        <div class="midi-stage capture-frame reveal">
          <div class="midi-viewport" id="midi-viewport">
            <img id="midi-img" src="${MIDI_STAGES[0].img}" alt="${MIDI_STAGES[0].alt}" loading="lazy" decoding="async" />
            <div class="callout-layer" id="midi-callouts"></div>
          </div>
        </div>
        <p class="stage-caption" id="midi-caption">${bi(MIDI_STAGES[0].caption)}</p>

        <!-- Note Properties & Arpeggiator / Channel Rack extras -->
        <div class="midi-subgrid reveal" id="midi-subgrid">
          <article class="mini-feature-card is-missing">
            <div class="mini-cap">
              <span class="missing-badge">MISSING — NOTE PROPERTIES DIALOG</span>
            </div>
            <h3>${bi({ en: 'Note Properties Panel', id: 'Panel Note Properties' })}</h3>
            <p>${bi({
              en: 'Per-note Pan, Velocity, Release, Mod X, Mod Y, Pitch (cents), Slide, Portamento, Color group, Start, and Duration (double-click any note in Piano Roll).',
              id: 'Pan, Velocity, Release, Mod X, Mod Y, Pitch (sen), Slide, Portamento, grup Color, Start, dan Duration per nada (klik ganda nada di Piano Roll).',
            })}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/menu-note.webp" alt="Right-click note menu with Musical Functions" loading="lazy" />
            </div>
            <h3>${bi({ en: 'Musical Functions Menu', id: 'Menu Musical Functions' })}</h3>
            <p>${bi({
              en: 'Right-click any selection for instant Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, and Fill.',
              id: 'Klik kanan nada untuk Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, dan Fill.',
            })}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/midi-channel-rack.webp" alt="Evo Studio Channel Rack step sequencer" loading="lazy" />
            </div>
            <h3>${bi({ en: 'Channel Rack & Arpeggiator', id: 'Channel Rack & Arpeggiator' })}</h3>
            <p>${bi({
              en: 'Pattern step rows with Swing and live Piano Roll linking, plus built-in Arpeggiator (Alt+A) and Chopper (Alt+U) inside the Action menu.',
              id: 'Baris step pattern dengan Swing terhubung ke Piano Roll, ditambah Arpeggiator (Alt+A) dan Chopper (Alt+U) di menu Action.',
            })}</p>
          </article>
        </div>
      </div>
    </section>
  `;

  const img = container.querySelector<HTMLImageElement>('#midi-img');
  const caption = container.querySelector<HTMLElement>('#midi-caption');
  const calloutLayer = container.querySelector<HTMLElement>('#midi-callouts');
  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-midi-tab]'));

  const renderCallouts = (idx: number) => {
    if (!calloutLayer) return;
    const st = MIDI_STAGES[idx];
    calloutLayer.innerHTML = st.callouts
      .map(
        (c, i) => `
        <div class="co-pin" style="left:${c.x}%; top:${c.y}%; animation-delay:${i * 120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${bi(c.label)}</span>
        </div>
      `,
      )
      .join('');
  };

  const select = (idx: number) => {
    const st = MIDI_STAGES[idx];
    tabs.forEach((t, i) => {
      t.classList.toggle('is-active', i === idx);
      t.setAttribute('aria-selected', String(i === idx));
    });
    if (img) {
      img.src = st.img;
      img.alt = st.alt;
      img.style.transform = st.zoom;
    }
    if (caption) caption.innerHTML = bi(st.caption);
    renderCallouts(idx);
  };

  tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
  renderCallouts(0);
}

export function mountScoreSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="score-view" class="section-block score-section grid-bg" aria-labelledby="score-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Notation // Crossfade', id: 'Notasi // Crossfade' })}</span>
          <h2 id="score-title" class="section-title">
            Piano Roll → <strong>Score View</strong>
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Switch seamlessly from Piano Roll editing to full engraving Score View with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export — all reading the exact same MIDI part.',
              id: 'Beralih mulus dari Piano Roll ke notasi Score View lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF — semuanya dari part MIDI yang sama.',
            })}
          </p>
        </div>

        <div class="crossfade-controls reveal">
          <button type="button" class="btn-ghost is-active" id="score-show-pr">Piano Roll</button>
          <input type="range" id="score-slider" class="evo-range" min="0" max="100" value="50" data-cursor="slider" aria-label="Crossfade between Piano Roll and Score View" />
          <button type="button" class="btn-ghost" id="score-show-sc">Score View</button>
        </div>

        <div class="score-stage capture-frame reveal">
          <img
            src="/evostudio-assets/captures/piano-roll-evo-blue.webp"
            alt="Evo Studio Piano Roll view"
            class="score-layer-base"
            loading="lazy"
            decoding="async"
          />
          <img
            id="score-overlay"
            src="/evostudio-assets/captures/score-grand.webp"
            alt="Evo Studio Score View grand staff notation"
            class="score-layer-top"
            style="opacity:0.5"
            loading="lazy"
            decoding="async"
          />
          <span class="corner-pill left">PIANO ROLL</span>
          <span class="corner-pill right">SCORE VIEW</span>
        </div>
      </div>
    </section>
  `;

  const slider = container.querySelector<HTMLInputElement>('#score-slider');
  const overlay = container.querySelector<HTMLImageElement>('#score-overlay');
  const btnPr = container.querySelector<HTMLButtonElement>('#score-show-pr');
  const btnSc = container.querySelector<HTMLButtonElement>('#score-show-sc');

  const apply = (val: number) => {
    const pct = Math.max(0, Math.min(100, val));
    if (overlay) overlay.style.opacity = (pct / 100).toFixed(3);
    if (slider) slider.value = String(pct);
    btnPr?.classList.toggle('is-active', pct < 50);
    btnSc?.classList.toggle('is-active', pct >= 50);
  };

  slider?.addEventListener('input', () => apply(Number(slider.value)));
  btnPr?.addEventListener('click', () => apply(0));
  btnSc?.addEventListener('click', () => apply(100));
}
