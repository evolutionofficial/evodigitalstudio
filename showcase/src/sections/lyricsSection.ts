/**
 * Real recorded Evo Studio Performance View showcase:
 * - Tab 1: LRCLIB Synced Lyrics (`perf-lyrics.mp4`) alongside readable synced Blue Moonlite lyric cues
 * - Tab 2: Native Stage Visualizers (`perf-visualizer.mp4`: Aurora Bars, Quantum Orb, Harmonic Ribbon)
 */
import { bi } from '../lib/i18n';

const LYRIC_BLOCKS = [
  { tag: 'INTRO', color: '#2f6fd6', line: '[Intro: pads, plucks, light percussion]' },
  { tag: 'VERSE', color: '#7a4fd0', line: '[Verse: drums and bass enter, muted guitar]  (mm, mm)' },
  { tag: 'CHORUS', color: '#c3c71f', line: '[Chorus: full band, catchy synth hook, vocal chops]  (ooh, ooh-ooh) (oh-oh, ooh)' },
  { tag: 'BRIDGE', color: '#2f9a68', line: '[Bridge: breakdown, piano and airy pads]  (aah)' },
  { tag: 'CHORUS', color: '#c3c71f', line: '[Chorus: full band]  (ooh, ooh-ooh)' },
  { tag: 'OUTRO', color: '#b8479c', line: '[Outro: same chords as intro, ends on the downbeat, no fade]' },
];

export function mountLyricsSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="lyrics" class="section-block lyrics-section" aria-labelledby="lyrics-title">
      <div class="container">
        <div class="split-layout split-right">
          <div class="split-visual" data-slide="left">
            <div class="lyrics-cinema capture-frame tilt-3d">
              <video
                id="perf-video-lyrics"
                class="perf-video is-active"
                src="/evostudio-assets/video/perf-lyrics.mp4"
                autoplay
                muted
                loop
                playsinline
                preload="metadata"
                aria-label="Evo Studio Performance View playing Blue Moonlite with synced LRCLIB lyrics"
              ></video>
              <video
                id="perf-video-viz"
                class="perf-video"
                src="/evostudio-assets/video/perf-visualizer.mp4"
                autoplay
                muted
                loop
                playsinline
                preload="metadata"
                aria-label="Evo Studio Performance View cycling Aurora Bars, Quantum Orb, and Harmonic Ribbon visualizers"
              ></video>
              <button type="button" class="cinema-toggle" id="cinema-toggle" aria-pressed="true">
                ${bi({ en: 'Pause', id: 'Jeda' })}
              </button>
            </div>
          </div>

          <div class="split-copy" data-slide="right">
            <div class="section-head">
              <span class="eyebrow">${bi({ en: 'Stage Lyrics & Live Visuals', id: 'Lirik Panggung & Visual Live' })}</span>
              <h2 id="lyrics-title" class="section-title">
                <strong>Lyrics</strong> &amp; ${bi({ en: 'Stage Visualizer', id: 'Visualizer Panggung' })}
              </h2>
              <p class="section-lead">
                ${bi({
                  en: 'Built directly into Performance View: fetch time-synced lyrics from LRCLIB and energize any stage with reactive Aurora Bars, Quantum Orb, and Harmonic Ribbon visuals.',
                  id: 'Menyatu langsung di Performance View: tampilkan lirik tersinkron LRCLIB dan hidupkan suasana panggung dengan visual reaktif Aurora Bars, Quantum Orb, serta Harmonic Ribbon.',
                })}
              </p>
            </div>

            <div class="lyrics-deck is-compact">
              <div class="lyrics-topbar">
                <div class="lyrics-track-meta">
                  <span class="lyrics-pill-dot" aria-hidden="true"></span>
                  <strong>Blue Moonlite</strong>
                  <span class="lyrics-meta-sub">112 BPM · 4/4 · Am</span>
                </div>
                <div class="lyrics-modes" role="tablist" aria-label="Performance view footage">
                  <button type="button" role="tab" class="lyrics-mode-btn is-active" aria-selected="true" data-vid-tab="lyrics">
                    ${bi({ en: 'LRCLIB Synced Lyrics', id: 'Lirik Tersinkron LRCLIB' })}
                  </button>
                  <button type="button" role="tab" class="lyrics-mode-btn" aria-selected="false" data-vid-tab="viz">
                    ${bi({ en: 'Stage Visualizers', id: 'Visualizer Panggung' })}
                  </button>
                </div>
              </div>

              <div class="lyric-strip is-compact" id="lyric-strip" aria-label="Blue Moonlite lyric cues">
                ${LYRIC_BLOCKS.map(
                  (b) => `
                  <div class="lyric-card" style="--lc:${b.color}">
                    <span class="lyric-tag">${b.tag}</span>
                    <span>${b.line}</span>
                  </div>
                `,
                ).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-vid-tab]'));
  const vidLyrics = container.querySelector<HTMLVideoElement>('#perf-video-lyrics');
  const vidViz = container.querySelector<HTMLVideoElement>('#perf-video-viz');
  const toggleBtn = container.querySelector<HTMLButtonElement>('#cinema-toggle');

  let activeTab: 'lyrics' | 'viz' = 'lyrics';
  let paused = false;

  const currentVid = () => (activeTab === 'lyrics' ? vidLyrics : vidViz);

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.vidTab === 'viz' ? 'viz' : 'lyrics';
      tabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      vidLyrics?.classList.toggle('is-active', activeTab === 'lyrics');
      vidViz?.classList.toggle('is-active', activeTab === 'viz');
      if (!paused) {
        currentVid()?.play().catch(() => {});
      }
    });
  });

  toggleBtn?.addEventListener('click', () => {
    paused = !paused;
    toggleBtn.setAttribute('aria-pressed', String(!paused));
    toggleBtn.innerHTML = paused ? bi({ en: 'Play', id: 'Putar' }) : bi({ en: 'Pause', id: 'Jeda' });
    if (paused) {
      vidLyrics?.pause();
      vidViz?.pause();
    } else {
      vidLyrics?.play().catch(() => {});
      vidViz?.play().catch(() => {});
    }
  });
}
