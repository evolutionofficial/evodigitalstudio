import { bi } from '../lib/i18n';

export interface EvoFxItem {
  id: string;
  name: string;
  cat: 'eq' | 'dynamics' | 'color' | 'space';
  desc: { en: string; id: string };
}

export const EVOFX_PLUGINS: EvoFxItem[] = [
  { id: 'eq', name: 'Evo-EQ', cat: 'eq', desc: { en: '5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.', id: 'EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time.' } },
  { id: 'filter', name: 'Evo-Filter', cat: 'eq', desc: { en: 'Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.', id: 'Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus.' } },
  { id: 'clarity', name: 'Evo-Clarity', cat: 'eq', desc: { en: 'Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.', id: 'Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master.' } },
  { id: 'lowair', name: 'Evo-LowAir', cat: 'eq', desc: { en: 'Sub-harmonic and low-end weight generator for tight kick and bass foundation.', id: 'Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass.' } },
  { id: 'comp', name: 'Evo-Comp', cat: 'dynamics', desc: { en: 'Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.', id: 'Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release.' } },
  { id: 'fet', name: 'Evo-FET', cat: 'dynamics', desc: { en: 'Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.', id: 'Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass.' } },
  { id: 'optowhite', name: 'Evo-White', cat: 'dynamics', desc: { en: 'Classic optical leveling amplifier with smooth, program-dependent vocal compression.', id: 'Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal.' } },
  { id: 'optoblack', name: 'Evo-Black', cat: 'dynamics', desc: { en: 'Faster optical compressor character delivering thicker tone and controlled peaks.', id: 'Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak.' } },
  { id: 'vca', name: 'Evo-VCA', cat: 'dynamics', desc: { en: 'Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.', id: 'Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo.' } },
  { id: 'gate', name: 'Evo-Gate', cat: 'dynamics', desc: { en: 'Precision noise gate & expander to tighten bleed and sculpt percussive tails.', id: 'Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi.' } },
  { id: 'deesser', name: 'Evo-DeEsser', cat: 'dynamics', desc: { en: 'Targeted sibilance controller that tames harsh vocal ess-sounds naturally.', id: 'Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami.' } },
  { id: 'multiband', name: 'Evo-Dynamic', cat: 'dynamics', desc: { en: 'Multiband dynamics processor for surgical frequency-specific compression and expansion.', id: 'Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi.' } },
  { id: 'limiter', name: 'Evo-Limiter', cat: 'dynamics', desc: { en: 'Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.', id: 'Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih.' } },
  { id: 'transient', name: 'Evo-Transient', cat: 'dynamics', desc: { en: 'Independent attack and sustain shaper for drums, guitars, and rhythmic loops.', id: 'Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis.' } },
  { id: 'saturator', name: 'Evo-Saturn', cat: 'color', desc: { en: 'Harmonic tape and tube saturation with blend control for warmth and density.', id: 'Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan.' } },
  { id: 'distortion', name: 'Evo-Distort', cat: 'color', desc: { en: 'Multi-character drive & distortion engine ranging from subtle grit to full crunch.', id: 'Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh.' } },
  { id: 'waveshaper', name: 'Evo-Shaper', cat: 'color', desc: { en: 'Custom curve waveshaper for creative harmonic sculpting and soft clipping.', id: 'Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping.' } },
  { id: 'vinyl', name: 'Evo-Vinyl', cat: 'color', desc: { en: 'Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.', id: 'Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat.' } },
  { id: 'delay', name: 'Evo-Delay', cat: 'space', desc: { en: 'Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.', id: 'Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi.' } },
  { id: 'reverb', name: 'Evo-Reverb', cat: 'space', desc: { en: 'Lush algorithmic room, plate, and hall reverb with clean decay shaping.', id: 'Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih.' } },
  { id: 'modulation', name: 'Evo-Mod', cat: 'space', desc: { en: 'Stereo chorus, flanger, and phaser modulation suite for movement and depth.', id: 'Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara.' } },
  { id: 'imager', name: 'Evo-Image', cat: 'space', desc: { en: 'Stereo width and imaging processor with mono-compatibility and stereoize controls.', id: 'Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize.' } },
];

const CAT_LABELS: Record<EvoFxItem['cat'], { en: string; id: string }> = {
  eq: { en: 'EQ & Tone', id: 'EQ & Warna Nada' },
  dynamics: { en: 'Dynamics', id: 'Dinamika' },
  color: { en: 'Saturation', id: 'Saturasi & Karakter' },
  space: { en: 'Space & Mod', id: 'Ruang & Modulasi' },
};

const CATS = [
  { id: 'all', label: { en: `All ${EVOFX_PLUGINS.length} Plugins`, id: `Semua ${EVOFX_PLUGINS.length} Plugin` } },
  { id: 'eq', label: { en: `EQ & Tone (${EVOFX_PLUGINS.filter((p) => p.cat === 'eq').length})`, id: `EQ & Warna Nada (${EVOFX_PLUGINS.filter((p) => p.cat === 'eq').length})` } },
  { id: 'dynamics', label: { en: `Dynamics (${EVOFX_PLUGINS.filter((p) => p.cat === 'dynamics').length})`, id: `Dinamika (${EVOFX_PLUGINS.filter((p) => p.cat === 'dynamics').length})` } },
  { id: 'color', label: { en: `Saturation & Color (${EVOFX_PLUGINS.filter((p) => p.cat === 'color').length})`, id: `Saturasi & Karakter (${EVOFX_PLUGINS.filter((p) => p.cat === 'color').length})` } },
  { id: 'space', label: { en: `Space & Mod (${EVOFX_PLUGINS.filter((p) => p.cat === 'space').length})`, id: `Ruang & Modulasi (${EVOFX_PLUGINS.filter((p) => p.cat === 'space').length})` } },
] as const;

export function mountPluginsSection(container: HTMLElement): void {
  const defaultSlideMode = window.innerWidth >= 720;

  container.innerHTML = `
    <section id="plugins" class="section-block plugins-section" aria-labelledby="plugins-title">
      <div class="container">
        <div class="section-head is-centered" data-slide="center">
          <span class="eyebrow">${bi({ en: 'Built-in DSP Suite // 22 Processors', id: 'Suite DSP Bawaan // 22 Prosesor' })}</span>
          <h2 id="plugins-title" class="section-title">
            <strong>EvoFX</strong> ${bi({ en: 'Plugin Suite', id: 'Plugin Suite' })}
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Everything you need from surgical EQ and analog-modeled compression to harmonic saturation and lush space — 22 cohesive, low-latency processors. Slide in 3D or browse the full rack grid.',
              id: 'Semua yang kamu butuhkan dari EQ presisi dan kompresor bergaya analog hingga saturasi hangat dan ruang reverb yang luas — 22 prosesor latensi rendah. Geser dalam 3D atau buka tampilan grid.',
            })}
          </p>
        </div>

        <div class="fx-toolbar" data-slide="center">
          <div class="fx-filters" role="tablist" aria-label="Filter EvoFX plugins">
            ${CATS.map(
              (c, i) => `
              <button type="button" role="tab" class="filter-pill ${i === 0 ? 'is-active' : ''}" aria-selected="${i === 0}" data-fx-cat="${c.id}">
                ${bi(c.label)}
              </button>
            `,
            ).join('')}
          </div>
          <div class="fx-view-switch" role="group" aria-label="Plugin view mode">
            <button type="button" class="view-mode-btn ${defaultSlideMode ? 'is-active' : ''}" data-fx-view="slide">3D Slide</button>
            <button type="button" class="view-mode-btn ${!defaultSlideMode ? 'is-active' : ''}" data-fx-view="grid">Grid</button>
          </div>
        </div>

        <!-- 3D Perspective Coverflow Slider for 22 EvoFX Hardware Panels -->
        <div class="fx-coverflow-wrap" id="fx-cf-wrap" ${!defaultSlideMode ? 'hidden' : ''} data-slide="center">
          <div class="cf-stage-wrap is-plugins">
            <button type="button" class="cf-nav prev" id="fx-cf-prev" aria-label="Previous plugin">‹</button>
            <div class="cf-viewport is-plugins" id="fx-cf-viewport" tabindex="0" aria-roledescription="carousel" aria-label="EvoFX plugins 3D coverflow">
              <div class="cf-track" id="fx-cf-track"></div>
            </div>
            <button type="button" class="cf-nav next" id="fx-cf-next" aria-label="Next plugin">›</button>
          </div>
          <div class="cf-info-bar is-compact" id="fx-cf-info">
            <div class="cf-info-main">
              <div class="feat-spot-meta">
                <span class="eyebrow" id="fx-cf-cat">EQ &amp; Tone</span>
                <span class="feat-spot-count" id="fx-cf-count">01 / ${EVOFX_PLUGINS.length}</span>
              </div>
              <h3 id="fx-cf-name">${EVOFX_PLUGINS[0].name}</h3>
              <p id="fx-cf-desc">${bi(EVOFX_PLUGINS[0].desc)}</p>
            </div>
            <div class="cf-info-actions">
              <button type="button" class="btn-primary" id="fx-cf-inspect">${bi({ en: 'Inspect Full Panel', id: 'Lihat Panel Penuh' })}</button>
            </div>
          </div>
        </div>

        <div class="fx-grid" id="fx-grid" ${defaultSlideMode ? 'hidden' : ''}>
          ${EVOFX_PLUGINS.map(
            (p) => `
            <button type="button" class="fx-card" data-fx-id="${p.id}" data-cat="${p.cat}" aria-label="Inspect ${p.name}">
              <div class="fx-thumb">
                <img
                  src="/evostudio-assets/captures/evofx-${p.id}.webp"
                  alt="${p.name} native plugin panel capture"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-missing')"
                />
                <span class="missing-badge">MISSING</span>
              </div>
              <div class="fx-meta">
                <strong>${p.name}</strong>
                <span>${bi(CAT_LABELS[p.cat])}</span>
              </div>
            </button>
          `,
          ).join('')}
        </div>

        <!-- Secondary Hardware & Export Row -->
        <div class="extras-grid" data-slide="center">
          <article class="extra-card capture-frame tilt-3d">
            <img src="/evostudio-assets/captures/mixer-evofx-inserts.webp" alt="Mixer with EvoFX plugins inserted" loading="lazy" onerror="this.src='/evostudio-assets/captures/mixer-sends-evo-blue.webp'" />
            <div class="extra-copy">
              <span class="extra-tag">MIXER INSERTS</span>
              <h3>${bi({ en: 'EvoFX Live in the Console', id: 'EvoFX Langsung di Konsol' })}</h3>
              <p>${bi({ en: 'Drag any EvoFX or VST3 plugin straight into mixer insert slots or Event FX racks.', id: 'Seret plugin EvoFX atau VST3 langsung ke slot insert mixer atau rak Event FX.' })}</p>
            </div>
          </article>
          <article class="extra-card capture-frame tilt-3d">
            <img src="/evostudio-assets/captures/evopad-1.webp" alt="EvoPad Drum and Sample Pad Instrument" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">INSTRUMENT</span>
              <h3>EvoPad &amp; EvoSample</h3>
              <p>${bi({ en: '16-pad multi-layer sampler with filter, ADSR, pitch & FX, plus full chromatic EvoSample keyboard mapping.', id: 'Sampler multi-layer 16 pad dengan filter, ADSR, pitch & FX, serta pemetaan tuts kromatik EvoSample.' })}</p>
            </div>
          </article>
          <article class="extra-card capture-frame tilt-3d">
            <img src="/evostudio-assets/captures/dialog-export-mixdown.webp" alt="Export Mixdown dialog with multi-format WAV, M4A, MP3" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">MULTI EXPORT</span>
              <h3>${bi({ en: 'Multi Mixdown & Stem Render', id: 'Multi Mixdown & Render Stem' })}</h3>
              <p>${bi({ en: 'Export WAV, M4A, and MP3 simultaneously with marker/loop ranges, loudness normalization (-14 LUFS), and tail.', id: 'Ekspor WAV, M4A, dan MP3 sekaligus dengan rentang marker/loop, normalisasi loudness (-14 LUFS), dan tail.' })}</p>
            </div>
          </article>
        </div>
      </div>

      <!-- Full-size EvoFX Lightbox Dialog -->
      <dialog id="fx-dialog" class="evo-dialog" aria-labelledby="fx-dialog-title">
        <div class="dialog-panel">
          <div class="dialog-head">
            <div>
              <span class="eyebrow" id="fx-dialog-cat">EVOFX</span>
              <h3 id="fx-dialog-title">Evo-EQ</h3>
            </div>
            <button type="button" class="dialog-close" id="fx-dialog-close" aria-label="Close plugin view">✕</button>
          </div>
          <div class="dialog-img-wrap">
            <img id="fx-dialog-img" src="" alt="" />
          </div>
          <p class="dialog-desc" id="fx-dialog-desc"></p>
          <div class="dialog-nav">
            <button type="button" class="btn-ghost" id="fx-prev">← ${bi({ en: 'Previous', id: 'Sebelumnya' })}</button>
            <span id="fx-counter" class="dialog-counter">1 / 22</span>
            <button type="button" class="btn-ghost" id="fx-next">${bi({ en: 'Next', id: 'Berikutnya' })} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;

  const cards = Array.from(container.querySelectorAll<HTMLButtonElement>('.fx-card'));
  const filters = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-fx-cat]'));
  const viewBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-fx-view]'));
  const cfWrap = container.querySelector<HTMLElement>('#fx-cf-wrap');
  const fxGrid = container.querySelector<HTMLElement>('#fx-grid');
  const cfTrack = container.querySelector<HTMLElement>('#fx-cf-track');
  const cfViewport = container.querySelector<HTMLElement>('#fx-cf-viewport');
  const cfCat = container.querySelector<HTMLElement>('#fx-cf-cat');
  const cfCount = container.querySelector<HTMLElement>('#fx-cf-count');
  const cfName = container.querySelector<HTMLElement>('#fx-cf-name');
  const cfDesc = container.querySelector<HTMLElement>('#fx-cf-desc');

  const dialog = container.querySelector<HTMLDialogElement>('#fx-dialog');
  const dImg = container.querySelector<HTMLImageElement>('#fx-dialog-img');
  const dTitle = container.querySelector<HTMLElement>('#fx-dialog-title');
  const dCat = container.querySelector<HTMLElement>('#fx-dialog-cat');
  const dDesc = container.querySelector<HTMLElement>('#fx-dialog-desc');
  const dCounter = container.querySelector<HTMLElement>('#fx-counter');

  let activeCat: string = 'all';
  let activeList: EvoFxItem[] = EVOFX_PLUGINS.slice();
  let activeIdx = 0;
  let cfCards: HTMLElement[] = [];

  const getFiltered = (cat: string) =>
    cat === 'all' ? EVOFX_PLUGINS.slice() : EVOFX_PLUGINS.filter((p) => p.cat === cat);

  const applyCfPositions = (dragDelta = 0) => {
    const n = cfCards.length;
    if (!n) return;
    const vw = cfViewport?.clientWidth || 1000;
    const stepX = vw < 680 ? 54 : 62;
    cfCards.forEach((el, i) => {
      let off = i - activeIdx;
      if (n > 2) {
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
      }
      const abs = Math.abs(off);
      const isCenter = off === 0;
      if (abs > 2) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        el.style.zIndex = '0';
        el.style.transform = `translate3d(${off > 0 ? 120 : -120}%, -50%, -320px) rotateY(${off > 0 ? -42 : 42}deg) scale(0.55)`;
        el.classList.remove('is-active');
        return;
      }
      const tx = off * stepX + dragDelta * 0.032;
      const tz = isCenter ? 0 : abs === 1 ? -140 : -260;
      const ry = Math.max(-42, Math.min(42, -off * 28 + dragDelta * 0.04));
      const sc = isCenter ? 1 : abs === 1 ? 0.8 : 0.64;
      const op = isCenter ? 1 : abs === 1 ? 0.66 : 0.34;
      el.style.opacity = String(op);
      el.style.pointerEvents = 'auto';
      el.style.zIndex = String(10 - abs);
      el.style.transform = `translate3d(calc(-50% + ${tx}%), -50%, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      el.classList.toggle('is-active', isCenter);
    });
  };

  const updateCfInfo = () => {
    const p = activeList[activeIdx];
    if (!p) return;
    if (cfCat) cfCat.innerHTML = bi(CAT_LABELS[p.cat]);
    if (cfCount) cfCount.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(activeList.length).padStart(2, '0')}`;
    if (cfName) cfName.textContent = p.name;
    if (cfDesc) cfDesc.innerHTML = bi(p.desc);
  };

  const goCf = (next: number) => {
    if (!activeList.length) return;
    activeIdx = (next + activeList.length) % activeList.length;
    applyCfPositions(0);
    updateCfInfo();
  };

  const openAt = (idx: number) => {
    if (!activeList.length) return;
    activeIdx = (idx + activeList.length) % activeList.length;
    const p = activeList[activeIdx];
    if (dImg) {
      dImg.src = `/evostudio-assets/captures/evofx-${p.id}.webp`;
      dImg.alt = `${p.name} native plugin panel capture`;
    }
    if (dTitle) dTitle.textContent = p.name;
    if (dCat) dCat.innerHTML = `EVOFX // ${bi(CAT_LABELS[p.cat])}`;
    if (dDesc) dDesc.innerHTML = bi(p.desc);
    if (dCounter) dCounter.textContent = `${activeIdx + 1} / ${activeList.length}`;
    if (dialog && !dialog.open) dialog.showModal();
    applyCfPositions(0);
    updateCfInfo();
  };

  let dragging = false;
  let wasDragged = false;
  let startX = 0;
  let deltaX = 0;

  const rebuildCf = () => {
    if (!cfTrack) return;
    activeIdx = 0;
    cfTrack.innerHTML = activeList
      .map(
        (p, i) => `
        <article class="fx-cf-card" data-fxcf-idx="${i}" role="group" aria-label="${p.name}">
          <div class="fx-cf-media capture-frame">
            <img
              src="/evostudio-assets/captures/evofx-${p.id}.webp"
              alt="${p.name} native plugin panel capture"
              loading="lazy"
              decoding="async"
              draggable="false"
            />
          </div>
          <div class="fx-cf-pill"><strong>${p.name}</strong><span>${bi(CAT_LABELS[p.cat])}</span></div>
        </article>
      `,
      )
      .join('');
    cfCards = Array.from(cfTrack.querySelectorAll<HTMLElement>('.fx-cf-card'));
    cfCards.forEach((el, idx) => {
      el.addEventListener('click', () => {
        if (wasDragged) return;
        if (idx === activeIdx) openAt(idx);
        else goCf(idx);
      });
    });
    applyCfPositions(0);
    updateCfInfo();
  };

  cfViewport?.addEventListener('pointerdown', (e) => {
    dragging = true;
    wasDragged = false;
    startX = e.clientX;
    deltaX = 0;
    cfTrack?.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    deltaX = e.clientX - startX;
    if (Math.abs(deltaX) > 10) wasDragged = true;
    applyCfPositions(deltaX);
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    cfTrack?.classList.remove('is-dragging');
    if (deltaX < -50) goCf(activeIdx + 1);
    else if (deltaX > 50) goCf(activeIdx - 1);
    else applyCfPositions(0);
    setTimeout(() => { wasDragged = false; }, 60);
  });
  cfViewport?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goCf(activeIdx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goCf(activeIdx - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(activeIdx); }
  });
  window.addEventListener('resize', () => applyCfPositions(0), { passive: true });

  viewBtns.forEach((vb) => {
    vb.addEventListener('click', () => {
      const mode = vb.dataset.fxView;
      viewBtns.forEach((b) => b.classList.toggle('is-active', b === vb));
      if (cfWrap) cfWrap.hidden = mode !== 'slide';
      if (fxGrid) fxGrid.hidden = mode !== 'grid';
      if (mode === 'slide') applyCfPositions(0);
    });
  });

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.fxCat || 'all';
      activeList = getFiltered(activeCat);
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      cards.forEach((card) => {
        card.hidden = activeCat !== 'all' && card.dataset.cat !== activeCat;
      });
      rebuildCf();
    });
  });

  container.querySelector('#fx-cf-prev')?.addEventListener('click', () => goCf(activeIdx - 1));
  container.querySelector('#fx-cf-next')?.addEventListener('click', () => goCf(activeIdx + 1));
  container.querySelector('#fx-cf-inspect')?.addEventListener('click', () => openAt(activeIdx));

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      activeList = getFiltered(activeCat);
      const id = card.dataset.fxId;
      const idx = activeList.findIndex((p) => p.id === id);
      openAt(idx >= 0 ? idx : 0);
    });
  });
  container.querySelector('#fx-dialog-close')?.addEventListener('click', () => dialog?.close());
  container.querySelector('#fx-prev')?.addEventListener('click', () => openAt(activeIdx - 1));
  container.querySelector('#fx-next')?.addEventListener('click', () => openAt(activeIdx + 1));
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') openAt(activeIdx + 1);
    else if (e.key === 'ArrowLeft') openAt(activeIdx - 1);
  });

  rebuildCf();
}
