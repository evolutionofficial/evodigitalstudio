import { audioEngine, SECTION_NAMES, TOTAL_BEATS } from '../lib/audio';
import { bi } from '../lib/i18n';

const STEMS = [
  { name: { en: 'Vocals', id: 'Vokal' }, color: '#FF4F93' },
  { name: { en: 'Backing', id: 'Backing' }, color: '#D44BE0' },
  { name: { en: 'Drums', id: 'Drum' }, color: '#3B8CFF' },
  { name: { en: 'Bass', id: 'Bass' }, color: '#2FB57C' },
  { name: { en: 'Guitar', id: 'Gitar' }, color: '#FF7A2E' },
  { name: { en: 'Piano', id: 'Piano' }, color: '#E6B422' },
  { name: { en: 'Other', id: 'Lainnya' }, color: '#22C4C4' },
];

const SEC_COLORS = ['#2F6FD6', '#7A4FD0', '#C3C71F', '#2F9A68', '#B8479C'];

const PADS = [
  { key: '1', label: 'Ambient', loop: false },
  { key: '2', label: 'Riser', loop: false },
  { key: '3', label: 'Crowd', loop: false },
  { key: '4', label: 'Impact', loop: false },
  { key: '5', label: 'Shaker', loop: true },
  { key: '6', label: 'Vocal Chop', loop: false },
  { key: '7', label: 'Clap', loop: false },
  { key: '8', label: 'Drop', loop: false },
];

// Blue Moonlite real waveform contour summary for interactive timeline scrub
const WAVE_PEAKS = [
  14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,
  16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,
  25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,
  32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,
  58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39,
];

export function mountLiveConsole(container: HTMLElement): void {
  container.innerHTML = `
    <section id="live-console" class="section-block lc-section grid-bg" aria-labelledby="lc-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Interactive Sample Console', id: 'Konsol Sampel Interaktif' })}</span>
          <h2 id="lc-title" class="section-title">
            <strong>Blue Moonlite</strong> — ${bi({ en: 'Live in your browser', id: 'Hidup langsung di browser' })}
          </h2>
          <p class="section-lead">
            ${bi({
              en: '7 real stems, bar-synced section jumping, live tempo & transpose, and the 8 SFX pads from the Show Page & Performance View — powered by an AudioWorklet engine. Loops continuously until you press Stop.',
              id: '7 stem asli, lompat section selaras bar, tempo & transpose real-time, serta 8 SFX pad dari Show Page & Performance View — ditenagai mesin AudioWorklet. Berputar terus sampai kamu tekan Stop.',
            })}
          </p>
        </div>

        <div class="lc-desk reveal" role="region" aria-label="Blue Moonlite Interactive Console">
          <!-- Transport & Scope -->
          <div class="lc-lcd">
            <button type="button" class="lc-play-btn" id="lc-play" data-console-play data-magnetic aria-label="Play / Stop Blue Moonlite" aria-pressed="false">
              <svg class="ic-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>
              <svg class="ic-stop" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>
            </button>
            <div class="lc-scope-wrap">
              <canvas id="lc-scope" class="lc-scope" width="840" height="72" role="slider" tabindex="0" aria-label="Blue Moonlite playback position"></canvas>
              <div class="lc-sync-bar">
                <div class="lc-pulse" id="lc-pulse" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <span id="lc-grid-label" class="lc-grid-label">${bi({ en: 'Next bar', id: 'Awal bar berikutnya' })}</span>
                <span class="lc-meta">4/4 · 7 STEMS · <span id="lc-bpm-head">112</span> BPM · LOOP ON</span>
              </div>
            </div>
            <div class="lc-pos" id="lc-pos" aria-live="off">1.1</div>
          </div>

          <!-- 5 Song Sections (quantized bar jump) -->
          <div class="lc-secs" role="group" aria-label="Song Sections">
            ${SECTION_NAMES.map(
              (name, i) => `
              <button type="button" class="lc-sec-btn" data-sec="${i}" style="--sc:${SEC_COLORS[i]}">
                <span>${name}</span>
              </button>
            `,
            ).join('')}
          </div>

          <!-- Main Body: 7 Stems Mixer + Controls & 8 SFX Pads -->
          <div class="lc-grid">
            <div class="lc-mixer" role="group" aria-label="7-Stem Live Mixer">
              ${STEMS.map(
                (s, i) => `
                <div class="lc-strip" data-stem="${i}" style="--sc:${s.color}">
                  <span class="lc-strip-name">${bi(s.name)}</span>
                  <div class="lc-meter" aria-hidden="true"><i id="lc-m-${i}"></i></div>
                  <div class="lc-ms">
                    <button type="button" class="lc-m" data-mute="${i}" aria-pressed="false" aria-label="Mute ${s.name.en}">M</button>
                    <button type="button" class="lc-s" data-solo="${i}" aria-pressed="false" aria-label="Solo ${s.name.en}">S</button>
                  </div>
                </div>
              `,
              ).join('')}
            </div>

            <div class="lc-side">
              <div class="lc-nums">
                <div class="lc-num">
                  <span class="lc-num-label">TEMPO</span>
                  <div class="lc-stepper">
                    <button type="button" data-bpm="-4" aria-label="Tempo -4">−</button>
                    <output id="lc-bpm">112</output>
                    <button type="button" data-bpm="4" aria-label="Tempo +4">+</button>
                  </div>
                </div>
                <div class="lc-num">
                  <span class="lc-num-label">TRANSPOSE</span>
                  <div class="lc-stepper">
                    <button type="button" data-key="-1" aria-label="Transpose -1">−</button>
                    <output id="lc-key">0</output>
                    <button type="button" data-key="1" aria-label="Transpose +1">+</button>
                  </div>
                </div>
              </div>

              <div class="lc-pads-box" role="group" aria-label="Live SFX Pads (Keys 1 to 8)">
                <div class="lc-pads-head">
                  <strong>SFX Pad</strong>
                  <span>SYNC · 1 BEAT · KEYS 1–8</span>
                </div>
                <div class="lc-pads">
                  ${PADS.map(
                    (p, i) => `
                    <button type="button" class="lc-pad" data-live-pad="${i}" data-cursor="pad" aria-pressed="false">
                      <kbd>${p.key}</kbd>
                      <span>${p.label}</span>
                      ${p.loop ? '<small>↻ LOOP</small>' : ''}
                    </button>
                  `,
                  ).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="lc-footer">
            <span id="lc-status" class="lc-status" role="status" aria-live="polite">
              ${bi({ en: 'Ready — press Play or tap anywhere to start looping Blue Moonlite', id: 'Siap — tekan Play atau klik di mana saja untuk memutar Blue Moonlite' })}
            </span>
            <button type="button" class="lc-reset" id="lc-reset">
              ${bi({ en: 'Reset mix', id: 'Reset mix' })}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;

  const playBtn = container.querySelector<HTMLButtonElement>('#lc-play');
  const scope = container.querySelector<HTMLCanvasElement>('#lc-scope');
  const posEl = container.querySelector<HTMLElement>('#lc-pos');
  const bpmEl = container.querySelector<HTMLElement>('#lc-bpm');
  const bpmHeadEl = container.querySelector<HTMLElement>('#lc-bpm-head');
  const keyEl = container.querySelector<HTMLElement>('#lc-key');
  const pulseEl = container.querySelector<HTMLElement>('#lc-pulse');
  const gridLabelEl = container.querySelector<HTMLElement>('#lc-grid-label');
  const statusEl = container.querySelector<HTMLElement>('#lc-status');
  const secBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-sec]'));
  const padBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-live-pad]'));
  const strips = Array.from(container.querySelectorAll<HTMLElement>('.lc-strip'));
  const meterBars = STEMS.map((_, i) => container.querySelector<HTMLElement>(`#lc-m-${i}`));

  playBtn?.addEventListener('click', () => audioEngine.toggleSong());
  secBtns.forEach((b, i) => b.addEventListener('click', () => audioEngine.cueSection(i)));
  padBtns.forEach((b) =>
    b.addEventListener('click', () => audioEngine.triggerLivePad(Number(b.dataset.livePad))),
  );
  container.querySelectorAll<HTMLButtonElement>('[data-bpm]').forEach((b) =>
    b.addEventListener('click', () => {
      const st = audioEngine.snapshot();
      audioEngine.setBpm(st.bpm + Number(b.dataset.bpm));
    }),
  );
  container.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((b) =>
    b.addEventListener('click', () => {
      const st = audioEngine.snapshot();
      audioEngine.setKey(st.key + Number(b.dataset.key));
    }),
  );
  container.querySelectorAll<HTMLButtonElement>('[data-mute]').forEach((b) =>
    b.addEventListener('click', () => audioEngine.toggleMute(Number(b.dataset.mute))),
  );
  container.querySelectorAll<HTMLButtonElement>('[data-solo]').forEach((b) =>
    b.addEventListener('click', () => audioEngine.toggleSolo(Number(b.dataset.solo))),
  );
  container.querySelector<HTMLButtonElement>('#lc-reset')?.addEventListener('click', () =>
    audioEngine.resetMix(),
  );

  // Scope click & keyboard scrub
  scope?.addEventListener('click', (e) => {
    const rect = scope.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audioEngine.seekBeat(ratio * TOTAL_BEATS);
  });
  scope?.addEventListener('keydown', (e) => {
    const st = audioEngine.snapshot();
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      audioEngine.seekBeat(st.beat + 4);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      audioEngine.seekBeat(st.beat - 4);
    }
  });

  // Keyboard shortcuts 1–8 for SFX pads (when not typing in an input)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (/^[1-8]$/.test(e.key)) {
      audioEngine.triggerLivePad(Number(e.key) - 1);
    }
  });

  // Draw waveform scope driven by real playhead
  const scopeCtx = scope?.getContext('2d');
  const drawScope = (beat: number, playing: boolean) => {
    if (!scope || !scopeCtx) return;
    const w = scope.width;
    const h = scope.height;
    scopeCtx.clearRect(0, 0, w, h);

    const n = WAVE_PEAKS.length;
    const gap = w / n;
    const progress = playing ? (beat % TOTAL_BEATS) / TOTAL_BEATS : 0;

    // Section backdrop stripes
    const starts = [0, 16, 24, 48, 56, 80];
    for (let i = 0; i < 5; i++) {
      const x0 = (starts[i] / TOTAL_BEATS) * w;
      const x1 = (starts[i + 1] / TOTAL_BEATS) * w;
      scopeCtx.fillStyle = `${SEC_COLORS[i]}16`;
      scopeCtx.fillRect(x0, 0, x1 - x0, h);
    }

    for (let i = 0; i < n; i++) {
      const u = i / n;
      const val = WAVE_PEAKS[i] / 76;
      const bh = Math.max(4, val * (h - 14));
      const x = i * gap;
      const y = (h - bh) / 2;
      scopeCtx.fillStyle = u <= progress ? '#3fc8ff' : 'rgba(163, 176, 198, 0.36)';
      scopeCtx.fillRect(x, y, Math.max(2, gap * 0.68), bh);
    }

    // Playhead
    const px = progress * w;
    scopeCtx.fillStyle = '#fff';
    scopeCtx.fillRect(Math.max(0, px - 1.5), 0, 3, h);
  };

  let lastState = audioEngine.snapshot();
  audioEngine.onChange((st) => {
    lastState = st;
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(st.playing));
      playBtn.classList.toggle('is-playing', st.playing || st.loading);
    }
    if (bpmEl) bpmEl.textContent = String(st.bpm);
    if (bpmHeadEl) bpmHeadEl.textContent = String(st.bpm);
    if (keyEl) keyEl.textContent = `${st.key > 0 ? '+' : ''}${st.key}`;

    const bar = Math.floor(st.beat / 4) + 1;
    const tick = Math.floor(st.beat) % 4;
    if (posEl) posEl.textContent = `${bar}.${tick + 1}`;

    if (pulseEl) {
      const dots = pulseEl.querySelectorAll('i');
      dots.forEach((d, idx) => d.classList.toggle('on', st.playing && idx === tick));
    }

    if (gridLabelEl) {
      if (st.queued != null) {
        gridLabelEl.textContent = `${SECTION_NAMES[st.queued]} · ${4 - tick}`;
        gridLabelEl.classList.add('waiting');
      } else {
        gridLabelEl.innerHTML = bi({ en: 'Next bar', id: 'Awal bar berikutnya' });
        gridLabelEl.classList.remove('waiting');
      }
    }

    secBtns.forEach((b, i) => {
      b.classList.toggle('is-now', st.playing && st.section === i);
      b.classList.toggle('is-next', st.queued === i);
    });

    strips.forEach((el, i) => {
      const aud = audioEngine.isAudible(i);
      el.classList.toggle('is-off', !aud);
      el.querySelector('[data-mute]')?.setAttribute('aria-pressed', String(st.mute[i]));
      el.querySelector('[data-solo]')?.setAttribute('aria-pressed', String(st.solo[i]));
      const barEl = meterBars[i];
      if (barEl) {
        const lvl = st.playing && aud ? Math.min(1, Math.sqrt((st.levels[i] || 0) * 1.65)) : 0.025;
        barEl.style.transform = `scaleY(${lvl.toFixed(3)})`;
      }
    });

    padBtns.forEach((b, i) => {
      const mask = st.pads[i] || 0;
      const hit = !!(mask & 1);
      const armed = !!(mask & 2);
      b.classList.toggle('is-hit', hit);
      b.classList.toggle('is-armed', armed);
      b.setAttribute('aria-pressed', String(hit));
    });

    if (statusEl) {
      if (st.error) {
        statusEl.textContent = st.error;
      } else if (st.loading) {
        statusEl.innerHTML = bi({ en: 'Loading 7 stems & AudioWorklet…', id: 'Memuat 7 stem & AudioWorklet…' });
      } else if (st.playing) {
        statusEl.innerHTML = bi({
          en: 'Playing & looping continuously — press Stop anytime to pause',
          id: 'Sedang diputar & looping terus — tekan Stop kapan saja untuk berhenti',
        });
      } else if (st.autoplayBlocked) {
        statusEl.innerHTML = bi({
          en: 'Browser paused autoplay — click anywhere or press Play to start Blue Moonlite',
          id: 'Browser menahan autoplay — klik di mana saja atau tekan Play untuk memutar Blue Moonlite',
        });
      } else {
        statusEl.innerHTML = bi({ en: 'Stopped — press Play to resume Blue Moonlite', id: 'Berhenti — tekan Play untuk melanjutkan Blue Moonlite' });
      }
    }
  });

  // Smooth animation loop for scope
  const render = () => {
    drawScope(lastState.beat, lastState.playing);
    requestAnimationFrame(render);
  };
  render();
}
