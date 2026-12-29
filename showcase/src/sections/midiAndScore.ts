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
    tab: { en: 'Velocity & Slide/Porta View', id: 'Tampilan Velocity & Slide/Porta' },
    img: '/evostudio-assets/captures/piano-roll-evo-blue.webp',
    alt: 'Crisp full-resolution Piano Roll showing varied velocity bars, slide triangles, and portamento arrows',
    zoom: 'scale(1) translate(0%, 0%)',
    caption: {
      en: 'Switch effortlessly between Pan, Velocity, Release, Mod X/Y, and fine Pitch lanes — every modified note stays crystal clear with visual Slide and Portamento markers.',
      id: 'Beralih mulus antara lajur Pan, Velocity, Release, Mod X/Y, dan Pitch halus — setiap nada yang diubah tampil tajam dengan penanda visual Slide dan Portamento.',
    },
    callouts: [
      { x: 48, y: 63, label: { en: 'Portamento & Slide note markers', id: 'Penanda nada Portamento & Slide' } },
      { x: 32, y: 82.5, label: { en: 'Per-note Velocity lane', id: 'Lajur Velocity per nada' } },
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
        <div class="split-layout split-left">
          <div class="split-copy" data-slide="left">
            <div class="section-head">
              <span class="eyebrow">${bi({ en: 'Expressive MIDI Editing', id: 'Editing MIDI Ekspresif' })}</span>
              <h2 id="midi-title" class="section-title">
                <strong>Piano Roll</strong>,${' '}${bi({ en: 'Portamento & Note Properties', id: 'Portamento & Properti Nada' })}
              </h2>
              <p class="section-lead">
                ${bi({
                  en: 'Turn programmed notes into living performances. Sculpt velocity, pan, release, fine pitch, slide, and portamento note by note — complete with one-click musical functions and built-in Arpeggiator.',
                  id: 'Ubah susunan not menjadi permainan yang hidup. Bentuk velocity, pan, release, pitch halus, slide, dan portamento per nada — lengkap dengan fungsi musikal satu klik dan Arpeggiator bawaan.',
                })}
              </p>
            </div>

            <div class="midi-tabs is-vertical" role="tablist" aria-label="Piano Roll views">
              ${MIDI_STAGES.map(
                (st, i) => `
                <button type="button" role="tab" class="midi-tab ${i === 0 ? 'is-active' : ''}" aria-selected="${i === 0}" data-midi-tab="${i}">
                  <span class="tab-num">0${i + 1}</span>
                  <span>${bi(st.tab)}</span>
                </button>
              `,
              ).join('')}
            </div>

            <p class="stage-caption split-caption" id="midi-caption">${bi(MIDI_STAGES[0].caption)}</p>
          </div>

          <div class="split-visual" data-slide="right">
            <div class="midi-stage capture-frame tilt-3d">
              <div class="midi-viewport" id="midi-viewport">
                <img id="midi-img" src="${MIDI_STAGES[0].img}" alt="${MIDI_STAGES[0].alt}" loading="lazy" decoding="async" />
                <div class="callout-layer" id="midi-callouts"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Note Properties, Musical Functions & Channel Rack -->
        <div class="midi-subgrid" data-slide="center" id="midi-subgrid">
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/piano-roll-properties.webp" alt="Evo Studio per-note MIDI properties and Pan lane" loading="lazy" />
            </div>
            <h3>${bi({ en: 'Note Properties Panel', id: 'Panel Note Properties' })}</h3>
            <p>${bi({
              en: 'Dial in Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration for every individual note.',
              id: 'Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration secara presisi pada setiap nada.',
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
    <section id="score-view" class="section-block score-section" aria-labelledby="score-title">
      <div class="container">
        <div class="split-layout split-right">
          <div class="split-visual" data-slide="left">
            <div class="score-stage capture-frame tilt-3d">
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

          <div class="split-copy" data-slide="right">
            <div class="section-head">
              <span class="eyebrow">${bi({ en: 'Notation // Sheet Music', id: 'Notasi // Partitur' })}</span>
              <h2 id="score-title" class="section-title">
                Piano Roll → <strong>Score View</strong>
              </h2>
              <p class="section-lead">
                ${bi({
                  en: 'Move straight from beat-grid editing to printable grand-staff notation with articulations, slurs, dynamics, and pedal marks — always synchronized with your MIDI tracks.',
                  id: 'Pindah langsung dari grid Piano Roll ke partitur siap cetak lengkap dengan artikulasi, slur, dinamika, dan pedal — selalu sinkron dengan track MIDI yang sama.',
                })}
              </p>
            </div>

            <div class="crossfade-controls">
              <button type="button" class="btn-ghost is-active" id="score-show-pr">Piano Roll</button>
              <input type="range" id="score-slider" class="evo-range" min="0" max="100" value="50" data-cursor="slider" aria-label="Crossfade between Piano Roll and Score View" />
              <button type="button" class="btn-ghost" id="score-show-sc">Score View</button>
            </div>
          </div>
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
