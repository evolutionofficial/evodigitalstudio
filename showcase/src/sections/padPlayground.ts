import { audioEngine } from '../lib/audio';
import { bi } from '../lib/i18n';
import { prefersReducedMotion } from '../lib/interactions';

interface PadDef {
  slug: string;
  name: string;
  key: string;
  color: string;
  desc: string;
}

const PAD_LIST: PadDef[] = [
  { slug: 'kick', name: 'Kick', key: 'Q', color: '#2f6fd6', desc: 'Punchy drum kick' },
  { slug: 'snare', name: 'Snare', key: 'W', color: '#22dcff', desc: 'Crisp studio snare' },
  { slug: 'clap', name: 'Clap', key: 'E', color: '#e9c23a', desc: 'Layered hand clap' },
  { slug: 'hat', name: 'Hi-Hat', key: 'R', color: '#35a374', desc: 'Metallic hi-hat' },
  { slug: 'perc', name: 'Perc', key: 'A', color: '#7a48d6', desc: 'Groove percussion hit' },
  { slug: 'perc-2', name: 'Perc 2', key: 'S', color: '#d63fc0', desc: 'Secondary percussion accent' },
  { slug: 'shaker', name: 'Shaker', key: 'D', color: '#ff7a2e', desc: 'Tight shaker hit' },
  { slug: 'crash', name: 'Crash', key: 'F', color: '#ff5c63', desc: 'Bright crash cymbal' },
];

const STEPS = 16;

// Default initial pattern (matched to user groove)
const PRESET_PULSE = new Map<number, number[]>([
  [0, [0, 3, 6, 9, 10, 14]],                                // Kick
  [1, [4, 12]],                                             // Snare
  [2, [2, 11, 13]],                                         // Clap
  [3, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]], // Hi-Hat
  [4, [0, 6, 9, 14]],                                       // Perc
  [5, [1, 4, 7, 10, 13]],                                   // Perc 2
  [6, [0, 2, 4, 6, 8, 10, 12, 14]],                         // Shaker
  [7, [0]],                                                 // Crash
]);

// Syncopated breakbeat
const PRESET_DROP = new Map<number, number[]>([
  [0, [0, 3, 6, 10]],            // Kick
  [1, [4, 12]],                  // Snare
  [2, [12, 15]],                 // Clap
  [3, [0, 2, 4, 6, 8, 10, 12, 14]], // Hi-Hat
  [4, [7, 9]],                   // Perc
  [5, [14]],                     // Perc 2
  [6, [1, 5, 9, 13]],            // Shaker
  [7, [0, 8]],                   // Crash
]);

export function mountPadPlayground(container: HTMLElement): void {
  const pattern: boolean[][] = PAD_LIST.map(() => Array(STEPS).fill(false));
  PRESET_PULSE.forEach((steps, row) => steps.forEach((s) => (pattern[row][s] = true)));

  const padParams = PAD_LIST.map(() => ({ pitch: 1, filter: 16000 }));

  container.innerHTML = `
    <section id="pad-playground" class="section-block pg-section" aria-labelledby="pg-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Interactive Lab // 16-Step Sequencer', id: 'Lab Interaktif // Sequencer 16-Step' })}</span>
          <h2 id="pg-title" class="section-title">
            <strong>Pad</strong> Playground
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Play the custom 8-pad Drum & Percussion kit (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) with keys Q W E R / A S D F. Drag vertically on a pad to shift pitch, horizontally to sweep the low-pass filter, build a 16-step beat, or hit Explode.',
              id: 'Mainkan 8 sampel Drum & Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) dengan tombol Q W E R / A S D F. Seret vertikal di pad untuk ubah pitch, horizontal untuk filter low-pass, susun pola 16-step, atau tekan Explode.',
            })}
          </p>
        </div>

        <div class="pg-shell reveal">
          <div class="pg-topbar">
            <div class="pg-transport">
              <button type="button" class="btn-primary pg-play-btn" id="pg-play">
                ${bi({ en: 'Play Pattern', id: 'Putar Pola' })}
              </button>
              <label class="pg-bpm-label">
                <span>BPM</span>
                <input type="range" id="pg-bpm" min="70" max="160" value="112" data-cursor="slider" />
                <output id="pg-bpm-out">112</output>
              </label>
            </div>
            <div class="pg-presets">
              <button type="button" class="btn-ghost" data-pg-preset="pulse">Evo Pulse</button>
              <button type="button" class="btn-ghost" data-pg-preset="drop">Stage Drop</button>
              <button type="button" class="btn-ghost" data-pg-preset="clear">${bi({ en: 'Clear', id: 'Bersihkan' })}</button>
              <button type="button" class="btn-ghost pg-explode-btn" id="pg-explode" data-magnetic>
                ${bi({ en: 'Explode 3D', id: 'Explode 3D' })}
              </button>
            </div>
          </div>

          <!-- Live Waveform & FFT Spectrum -->
          <div class="pg-scopes">
            <div class="pg-scope-card">
              <span class="scope-lbl">WAVEFORM</span>
              <canvas id="pg-wave" width="560" height="90" aria-hidden="true"></canvas>
            </div>
            <div class="pg-scope-card">
              <span class="scope-lbl">FFT SPECTRUM</span>
              <canvas id="pg-fft" width="560" height="90" aria-hidden="true"></canvas>
            </div>
          </div>

          <!-- 8 Draggable Pads (with 3D Explode transform) -->
          <div class="pg-pads-wrap">
            <div class="pg-pads" id="pg-pads" role="group" aria-label="8 draggable Drum and Percussion pads">
              ${PAD_LIST.map(
                (p, i) => `
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${i}"
                  data-cursor="pad"
                  style="--pc:${p.color}"
                  aria-label="${p.name} pad (key ${p.key}). ${p.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${p.key}</span>
                  <strong>${p.name}</strong>
                  <small class="pg-readout" id="pg-read-${i}">1.00× · 16kHz</small>
                </button>
              `,
              ).join('')}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${PAD_LIST.map(
                (p, r) => `
                <div class="pg-seq-row" style="--pc:${p.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${r}">${p.name}</button>
                  <div class="pg-steps">
                    ${Array.from({ length: STEPS }, (_, s) => {
                      const on = pattern[r][s];
                      const barBeat = s % 4 === 0 ? 'is-beat' : '';
                      return `<button type="button" class="pg-step ${barBeat} ${on ? 'is-on' : ''}" data-row="${r}" data-step="${s}" aria-pressed="${on}" aria-label="${p.name} step ${s + 1}"></button>`;
                    }).join('')}
                  </div>
                </div>
              `,
              ).join('')}
            </div>
          </div>
          <p class="sr-only">${bi({
            en: 'Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.',
            id: 'Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah.',
          })}</p>
        </div>
      </div>
    </section>
  `;

  const padsWrap = container.querySelector<HTMLElement>('#pg-pads');
  const padEls = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-pg-pad]'));
  const playBtn = container.querySelector<HTMLButtonElement>('#pg-play');
  const bpmInput = container.querySelector<HTMLInputElement>('#pg-bpm');
  const bpmOut = container.querySelector<HTMLElement>('#pg-bpm-out');
  const explodeBtn = container.querySelector<HTMLButtonElement>('#pg-explode');
  const stepBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('.pg-step'));
  const waveCanvas = container.querySelector<HTMLCanvasElement>('#pg-wave');
  const fftCanvas = container.querySelector<HTMLCanvasElement>('#pg-fft');

  const trigger = (idx: number) => {
    const p = PAD_LIST[idx];
    const params = padParams[idx];
    audioEngine.triggerSample(`/evostudio-assets/audio/playground/${p.slug}`, params.pitch, params.filter, 0.85);
    const el = padEls[idx];
    if (el) {
      el.classList.add('is-hit');
      setTimeout(() => el.classList.remove('is-hit'), 160);
    }
  };

  // Drag on pad to change real pitch (Y) & low-pass filter (X)
  padEls.forEach((el, idx) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let basePitch = 1;
    let baseFilter = 16000;

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      basePitch = padParams[idx].pitch;
      baseFilter = padParams[idx].filter;
      el.setPointerCapture(e.pointerId);
      trigger(idx);
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      const dx = e.clientX - startX;
      if (Math.abs(dy) < 4 && Math.abs(dx) < 4) return;
      const nextPitch = Math.max(0.5, Math.min(2.0, basePitch + dy / 140));
      const nextFilter = Math.max(300, Math.min(20000, baseFilter + dx * 120));
      padParams[idx] = { pitch: nextPitch, filter: nextFilter };
      const ro = container.querySelector<HTMLElement>(`#pg-read-${idx}`);
      if (ro) {
        const khz = nextFilter >= 1000 ? `${(nextFilter / 1000).toFixed(1)}kHz` : `${Math.round(nextFilter)}Hz`;
        ro.textContent = `${nextPitch.toFixed(2)}× · ${khz}`;
      }
    });

    el.addEventListener('pointerup', () => {
      dragging = false;
    });
  });

  // Keyboard mapping: Q W E R A S D F
  const keyMap: Record<string, number> = { q: 0, w: 1, e: 2, r: 3, a: 4, s: 5, d: 6, f: 7 };
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const idx = keyMap[e.key.toLowerCase()];
    if (idx != null) {
      trigger(idx);
    }
  });

  // Sequencer step toggles
  const syncGrid = () => {
    stepBtns.forEach((b) => {
      const r = Number(b.dataset.row);
      const s = Number(b.dataset.step);
      const on = pattern[r][s];
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };
  stepBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const r = Number(b.dataset.row);
      const s = Number(b.dataset.step);
      pattern[r][s] = !pattern[r][s];
      syncGrid();
      if (pattern[r][s]) trigger(r);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pg-audition]').forEach((b) =>
    b.addEventListener('click', () => trigger(Number(b.dataset.pgAudition))),
  );

  // Presets
  container.querySelectorAll<HTMLButtonElement>('[data-pg-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const mode = b.dataset.pgPreset;
      pattern.forEach((row) => row.fill(false));
      if (mode === 'pulse') PRESET_PULSE.forEach((steps, r) => steps.forEach((s) => (pattern[r][s] = true)));
      else if (mode === 'drop') PRESET_DROP.forEach((steps, r) => steps.forEach((s) => (pattern[r][s] = true)));
      syncGrid();
    });
  });

  // 16-step playback timer
  let seqTimer = 0;
  let curStep = -1;
  let bpm = 112;
  let running = false;

  const stopSeq = () => {
    running = false;
    window.clearInterval(seqTimer);
    curStep = -1;
    stepBtns.forEach((b) => b.classList.remove('is-now'));
    if (playBtn) playBtn.innerHTML = bi({ en: 'Play Pattern', id: 'Putar Pola' });
  };

  const startSeq = () => {
    running = true;
    const msPer16th = (60 / bpm / 4) * 1000;
    window.clearInterval(seqTimer);
    const tick = () => {
      curStep = (curStep + 1) % STEPS;
      stepBtns.forEach((b) => b.classList.toggle('is-now', Number(b.dataset.step) === curStep));
      PAD_LIST.forEach((_, r) => {
        if (pattern[r][curStep]) trigger(r);
      });
    };
    tick();
    seqTimer = window.setInterval(tick, msPer16th);
    if (playBtn) playBtn.innerHTML = bi({ en: 'Stop Pattern', id: 'Hentikan Pola' });
  };

  playBtn?.addEventListener('click', () => (running ? stopSeq() : startSeq()));
  bpmInput?.addEventListener('input', () => {
    bpm = Number(bpmInput.value);
    if (bpmOut) bpmOut.textContent = String(bpm);
    if (running) startSeq();
  });

  // Explode 3D scatter & reassemble
  let exploded = false;
  explodeBtn?.addEventListener('click', () => {
    exploded = !exploded;
    padsWrap?.classList.toggle('is-exploded', exploded);
    if (explodeBtn) {
      explodeBtn.innerHTML = exploded
        ? bi({ en: 'Reassemble', id: 'Satukan Kembali' })
        : bi({ en: 'Explode 3D', id: 'Explode 3D' });
    }
    if (!prefersReducedMotion()) {
      padEls.forEach((el, i) => {
        if (!exploded) {
          el.style.transform = '';
        } else {
          const tx = ((i % 4) - 1.5) * 34;
          const ty = (Math.floor(i / 4) - 0.5) * 44;
          const tz = 60 + (i % 3) * 45;
          const rx = (Math.floor(i / 4) - 0.5) * -28;
          const ry = ((i % 4) - 1.5) * 18;
          el.style.transform = `perspective(900px) translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        }
      });
    }
  });

  // Real-time Waveform & FFT Spectrum Canvas (100% from Web Audio AnalyserNode)
  const wCtx = waveCanvas?.getContext('2d');
  const fCtx = fftCanvas?.getContext('2d');
  const td = new Uint8Array(512);
  const fd = new Uint8Array(256);

  const drawScopes = () => {
    const an = audioEngine.analyser;
    if (wCtx && waveCanvas) {
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      wCtx.clearRect(0, 0, w, h);
      wCtx.strokeStyle = '#3fc8ff';
      wCtx.lineWidth = 2;
      wCtx.beginPath();
      if (an) {
        an.getByteTimeDomainData(td);
        for (let i = 0; i < td.length; i++) {
          const x = (i / (td.length - 1)) * w;
          const y = (td[i] / 255) * h;
          if (i === 0) wCtx.moveTo(x, y);
          else wCtx.lineTo(x, y);
        }
      } else {
        wCtx.moveTo(0, h / 2);
        wCtx.lineTo(w, h / 2);
      }
      wCtx.stroke();
    }
    if (fCtx && fftCanvas) {
      const w = fftCanvas.width;
      const h = fftCanvas.height;
      fCtx.clearRect(0, 0, w, h);
      const bars = 48;
      const bw = w / bars - 2;
      if (an) an.getByteFrequencyData(fd);
      for (let i = 0; i < bars; i++) {
        const v = an ? fd[i * 2] / 255 : 0.03;
        const bh = Math.max(3, v * h);
        const grad = fCtx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, '#1d5fd6');
        grad.addColorStop(0.65, '#3fc8ff');
        grad.addColorStop(1, '#74e6ff');
        fCtx.fillStyle = grad;
        fCtx.fillRect(i * (bw + 2), h - bh, bw, bh);
      }
    }
    if (!prefersReducedMotion()) requestAnimationFrame(drawScopes);
  };
  drawScopes();
}
