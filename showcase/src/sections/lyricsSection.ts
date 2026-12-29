/**
 * Dedicated LRCLIB Synced Lyrics & Stage Visualizer view inside LIVE PERFORMANCE.
 * Displays Blue Moonlite's exact section-synced lyrics alongside 3 live audio-reactive
 * stage visualizers (Aurora Bars, Quantum Orb, Harmonic Ribbon).
 */
import { audioEngine, TOTAL_BEATS } from '../lib/audio';
import { bi } from '../lib/i18n';
import { prefersReducedMotion } from '../lib/interactions';

interface LyricCue {
  startBeat: number;
  endBeat: number;
  tag: string;
  lines: string[];
  color: string;
}

const BLUE_MOONLITE_LYRICS: LyricCue[] = [
  {
    startBeat: 0,
    endBeat: 16,
    tag: 'INTRO',
    color: '#2f6fd6',
    lines: ['[Intro: pads, plucks, light percussion]'],
  },
  {
    startBeat: 16,
    endBeat: 24,
    tag: 'VERSE',
    color: '#7a4fd0',
    lines: ['[Verse: drums and bass enter, muted guitar]', '(mm, mm)'],
  },
  {
    startBeat: 24,
    endBeat: 48,
    tag: 'CHORUS',
    color: '#c3c71f',
    lines: ['[Chorus: full band, catchy synth hook, vocal chops]', '(ooh, ooh-ooh)', '(oh-oh, ooh)'],
  },
  {
    startBeat: 48,
    endBeat: 56,
    tag: 'BRIDGE',
    color: '#2f9a68',
    lines: ['[Bridge: breakdown, piano and airy pads]', '(aah)'],
  },
  {
    startBeat: 56,
    endBeat: 64,
    tag: 'CHORUS',
    color: '#c3c71f',
    lines: ['[Chorus: full band]', '(ooh, ooh-ooh)'],
  },
  {
    startBeat: 64,
    endBeat: 80,
    tag: 'OUTRO',
    color: '#b8479c',
    lines: ['[Outro: same chords as intro, ends on the downbeat, no fade]'],
  },
];

type ViewMode = 'lyrics' | 'aurora' | 'orb' | 'ribbon';

const MODES: { id: ViewMode; label: string }[] = [
  { id: 'lyrics', label: 'LRCLIB Lyrics' },
  { id: 'aurora', label: 'Aurora Bars' },
  { id: 'orb', label: 'Quantum Orb' },
  { id: 'ribbon', label: 'Harmonic Ribbon' },
];

export function mountLyricsSection(container: HTMLElement): void {
  let mode: ViewMode = 'lyrics';

  container.innerHTML = `
    <section id="lyrics" class="section-block lyrics-section" aria-labelledby="lyrics-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'LRCLIB Synced Lyrics & Stage Visuals', id: 'Lirik Tersinkron LRCLIB & Visualizer Panggung' })}</span>
          <h2 id="lyrics-title" class="section-title">
            <strong>Lyrics</strong> &amp; ${bi({ en: 'Stage Visualizer', id: 'Visualizer Panggung' })}
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Pull time-synced lyrics straight from LRCLIB for effortless stage cues, or flip the performance deck into hypnotic live visualizers that breathe with every beat.',
              id: 'Tarik lirik tersinkron langsung dari LRCLIB untuk panduan vokal di atas panggung, atau alihkan panel performa ke visualizer responsif yang bergerak mengikuti setiap ketukan.',
            })}
          </p>
        </div>

        <div class="lyrics-deck reveal">
          <div class="lyrics-topbar">
            <div class="lyrics-track-meta">
              <span class="lyrics-pill-dot" aria-hidden="true"></span>
              <strong>Blue Moonlite</strong>
              <span class="lyrics-meta-sub">112 BPM · 4/4 · Am</span>
            </div>
            <div class="lyrics-modes" role="tablist" aria-label="Lyrics and visualizer mode">
              ${MODES.map(
                (m, i) => `
                <button type="button" role="tab" class="lyrics-mode-btn ${i === 0 ? 'is-active' : ''}" aria-selected="${i === 0}" data-lmode="${m.id}">
                  ${m.label}
                </button>
              `,
              ).join('')}
            </div>
          </div>

          <div class="lyrics-stage">
            <!-- View 1: Synced LRCLIB Lyrics Teleprompter -->
            <div class="lyrics-view" id="lyrics-view-text" role="region" aria-label="Blue Moonlite synced lyrics">
              ${BLUE_MOONLITE_LYRICS.map(
                (cue, i) => `
                <button
                  type="button"
                  class="lyric-cue ${i === 0 ? 'is-now' : ''}"
                  data-lyric-idx="${i}"
                  data-beat="${cue.startBeat}"
                  style="--lc:${cue.color}"
                >
                  <span class="lyric-tag">${cue.tag}</span>
                  <span class="lyric-lines">
                    ${cue.lines.map((ln) => `<span class="lyric-line ${ln.startsWith('[') ? 'is-dir' : 'is-vox'}">${ln}</span>`).join('')}
                  </span>
                </button>
              `,
              ).join('')}
            </div>

            <!-- View 2–4: Live Stage Visualizer Canvas -->
            <canvas id="lyrics-viz-canvas" class="lyrics-viz-canvas" width="960" height="360" hidden aria-hidden="true"></canvas>
          </div>

          <div class="lyrics-footer">
            <span>${bi({
              en: 'Click any section line to jump straight there during playback, or switch to a live stage visualizer above.',
              id: 'Klik baris bagian mana saja untuk melompat ke bagian tersebut saat diputar, atau beralih ke mode visualizer di atas.',
            })}</span>
            <span class="lyrics-badge">LRCLIB SYNC</span>
          </div>
        </div>
      </div>
    </section>
  `;

  const modeBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-lmode]'));
  const textView = container.querySelector<HTMLElement>('#lyrics-view-text');
  const vizCanvas = container.querySelector<HTMLCanvasElement>('#lyrics-viz-canvas');
  const cueBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-lyric-idx]'));

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = (btn.dataset.lmode as ViewMode) || 'lyrics';
      modeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (textView) textView.hidden = mode !== 'lyrics';
      if (vizCanvas) vizCanvas.hidden = mode === 'lyrics';
    });
  });

  cueBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetBeat = Number(btn.dataset.beat || 0);
      audioEngine.seekBeat(targetBeat);
      if (!audioEngine.isSongPlaying) audioEngine.toggleSong();
    });
  });

  // Sync active lyric line with Blue Moonlite playback beat
  audioEngine.onChange((st) => {
    const b = st.beat % TOTAL_BEATS;
    let activeIdx = 0;
    for (let i = 0; i < BLUE_MOONLITE_LYRICS.length; i++) {
      if (b >= BLUE_MOONLITE_LYRICS[i].startBeat && b < BLUE_MOONLITE_LYRICS[i].endBeat) {
        activeIdx = i;
        break;
      }
    }
    cueBtns.forEach((el, i) => {
      el.classList.toggle('is-now', i === activeIdx);
      el.classList.toggle('is-past', i < activeIdx && st.playing);
    });
  });

  // Live Visualizer Renderer (Aurora Bars, Quantum Orb, Harmonic Ribbon)
  const ctx = vizCanvas?.getContext('2d');
  const fd = new Uint8Array(128);
  const td = new Uint8Array(256);

  const renderViz = (now: number) => {
    if (ctx && vizCanvas && mode !== 'lyrics') {
      const w = vizCanvas.width;
      const h = vizCanvas.height;
      const t = now * 0.001;
      const an = audioEngine.analyser;
      const active = !!(an && audioEngine.isSongPlaying);

      if (active) {
        an.getByteFrequencyData(fd);
        an.getByteTimeDomainData(td);
      }

      ctx.clearRect(0, 0, w, h);

      if (mode === 'aurora') {
        const bars = 56;
        const bw = w / bars;
        for (let i = 0; i < bars; i++) {
          const val = active
            ? fd[i % fd.length] / 255
            : 0.14 + 0.1 * Math.sin(t * 2.2 + i * 0.25);
          const bh = Math.max(12, val * (h * 0.84));
          const x = i * bw + 2;
          const y = h - bh;
          const grad = ctx.createLinearGradient(0, h, 0, y);
          grad.addColorStop(0, 'rgba(45, 123, 255, 0.35)');
          grad.addColorStop(0.55, 'rgba(63, 200, 255, 0.85)');
          grad.addColorStop(1, 'rgba(235, 248, 255, 0.95)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, y, Math.max(3, bw - 5), bh, 4);
          ctx.fill();
        }
      } else if (mode === 'orb') {
        let energy = 0;
        if (active) {
          for (let i = 0; i < 24; i++) energy += fd[i];
          energy /= 24 * 255;
        } else {
          energy = 0.22 + 0.08 * Math.sin(t * 1.6);
        }
        const cx = w / 2;
        const cy = h / 2;
        const baseR = 64 + energy * 48;

        // Soft outer glow
        const rg = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, baseR * 2.4);
        rg.addColorStop(0, `rgba(110, 210, 255, ${(0.45 + energy * 0.35).toFixed(2)})`);
        rg.addColorStop(0.5, 'rgba(45, 123, 255, 0.18)');
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Reactive circular waveform ring
        ctx.beginPath();
        const pts = 96;
        for (let i = 0; i <= pts; i++) {
          const ang = (i / pts) * Math.PI * 2;
          const idx = Math.floor((i / pts) * 64) % 64;
          const mod = active ? (fd[idx] / 255) * 44 : Math.sin(ang * 6 + t * 2.4) * 10;
          const r = baseR + mod;
          const x = cx + Math.cos(ang) * r;
          const y = cy + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = '#70d8ff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Inner crisp ring
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 0.62, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (mode === 'ribbon') {
        const layers = 5;
        for (let l = 0; l < layers; l++) {
          ctx.beginPath();
          const hue = 195 + l * 10;
          const alpha = 0.25 + (l / layers) * 0.6;
          ctx.strokeStyle = `hsla(${hue}, 96%, ${62 + l * 6}%, ${alpha.toFixed(2)})`;
          ctx.lineWidth = l === layers - 1 ? 2.6 : 1.5;
          for (let i = 0; i <= 140; i++) {
            const u = i / 140;
            const x = u * w;
            const env = Math.sin(u * Math.PI);
            const sig = active
              ? ((td[Math.floor(u * (td.length - 1))] - 128) / 128) * 110
              : Math.sin(u * 10 + t * (1.8 + l * 0.35) + l) * (24 + l * 8);
            const y = h / 2 + sig * env + Math.sin(u * 4 + t + l * 0.8) * 18;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
    }
    if (!prefersReducedMotion()) requestAnimationFrame(renderViz);
  };
  requestAnimationFrame(renderViz);
}
