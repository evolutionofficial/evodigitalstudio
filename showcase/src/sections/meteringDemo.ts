import { audioEngine } from '../lib/audio';
import { bi } from '../lib/i18n';

const CHANNELS = [
  { name: 'Vocals', color: '#FF4F93' },
  { name: 'Backing', color: '#D44BE0' },
  { name: 'Drums', color: '#3B8CFF' },
  { name: 'Bass', color: '#2FB57C' },
  { name: 'Guitar', color: '#FF7A2E' },
  { name: 'Piano', color: '#E6B422' },
  { name: 'Other', color: '#22C4C4' },
];

export function mountMeteringDemo(container: HTMLElement): void {
  const holds = Array(CHANNELS.length).fill(0);
  let masterHoldL = 0;
  let masterHoldR = 0;

  container.innerHTML = `
    <section id="metering" class="section-block meter-section grid-bg" aria-labelledby="meter-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Real-Time Telemetry // Zero Fake Data', id: 'Telemetri Real-Time // Tanpa Data Palsu' })}</span>
          <h2 id="meter-title" class="section-title">
            ${bi({ en: 'Live Console', id: 'Konsol' })} <strong>Metering</strong>
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Every LED meter bar and peak-hold line below reads real-time audio levels straight from Blue Moonlite’s 7 stems and stereo AnalyserNode — zero random animation.',
              id: 'Setiap bar meter LED dan garis peak-hold di bawah membaca level audio asli langsung dari 7 stem Blue Moonlite dan AnalyserNode stereo — nol animasi acak.',
            })}
          </p>
        </div>

        <div class="meter-console reveal">
          <div class="meter-head">
            <button type="button" class="btn-primary" id="meter-play">
              ${bi({ en: 'Play / Stop Blue Moonlite', id: 'Putar / Hentikan Blue Moonlite' })}
            </button>
            <div class="meter-master-gain">
              <label for="meter-master-fader">MASTER</label>
              <input type="range" id="meter-master-fader" min="0" max="125" value="88" data-cursor="slider" />
              <output id="meter-master-db">0.0 dB</output>
            </div>
          </div>

          <div class="meter-strips">
            ${CHANNELS.map(
              (c, i) => `
              <div class="mc-strip" style="--mc:${c.color}">
                <div class="mc-meter-well" aria-hidden="true">
                  <div class="mc-led-bar" id="mc-bar-${i}"></div>
                  <div class="mc-peak-hold" id="mc-hold-${i}"></div>
                </div>
                <div class="mc-readout" id="mc-db-${i}">-∞</div>
                <div class="mc-name">${c.name}</div>
                <div class="mc-btns">
                  <button type="button" data-mc-mute="${i}" aria-pressed="false">M</button>
                  <button type="button" data-mc-solo="${i}" aria-pressed="false">S</button>
                </div>
              </div>
            `,
            ).join('')}

            <div class="mc-strip is-master">
              <div class="mc-meter-stereo" aria-hidden="true">
                <div class="mc-meter-well">
                  <div class="mc-led-bar" id="mc-bar-l"></div>
                  <div class="mc-peak-hold" id="mc-hold-l"></div>
                </div>
                <div class="mc-meter-well">
                  <div class="mc-led-bar" id="mc-bar-r"></div>
                  <div class="mc-peak-hold" id="mc-hold-r"></div>
                </div>
              </div>
              <div class="mc-readout" id="mc-db-master">-∞</div>
              <div class="mc-name">MAIN L/R</div>
              <div class="mc-btns">
                <button type="button" id="mc-master-mute" aria-pressed="false">M</button>
              </div>
            </div>
          </div>
          <p class="sr-only">${bi({
            en: 'Real-time stereo and 7-stem peak meters driven directly by Blue Moonlite audio playback.',
            id: 'Meter puncak stereo dan 7-stem real-time yang digerakkan langsung oleh audio Blue Moonlite.',
          })}</p>
        </div>
      </div>
    </section>
  `;

  container.querySelector('#meter-play')?.addEventListener('click', () => audioEngine.toggleSong());
  container.querySelectorAll<HTMLButtonElement>('[data-mc-mute]').forEach((b) =>
    b.addEventListener('click', () => audioEngine.toggleMute(Number(b.dataset.mcMute))),
  );
  container.querySelectorAll<HTMLButtonElement>('[data-mc-solo]').forEach((b) =>
    b.addEventListener('click', () => audioEngine.toggleSolo(Number(b.dataset.mcSolo))),
  );
  container.querySelector('#mc-master-mute')?.addEventListener('click', () => audioEngine.toggleMasterMute());

  const masterSlider = container.querySelector<HTMLInputElement>('#meter-master-fader');
  const masterDbOut = container.querySelector<HTMLElement>('#meter-master-db');
  masterSlider?.addEventListener('input', () => {
    const v = Number(masterSlider.value) / 100;
    audioEngine.setMasterGain(v);
    if (masterDbOut) {
      masterDbOut.textContent = v <= 0.005 ? '-∞ dB' : `${(20 * Math.log10(v)).toFixed(1)} dB`;
    }
  });

  const toDb = (lin: number) => (lin < 0.002 ? '-∞' : `${(20 * Math.log10(lin)).toFixed(1)}`);

  const tick = () => {
    const st = audioEngine.snapshot();
    const stereo = audioEngine.getStereoPeaks();

    for (let i = 0; i < CHANNELS.length; i++) {
      const aud = audioEngine.isAudible(i);
      const raw = st.playing && aud ? Math.min(1, st.levels[i] || 0) : 0;
      const lvl = Math.pow(raw, 0.55); // perceptual meter curve
      holds[i] = lvl >= holds[i] ? lvl : Math.max(0, holds[i] - 0.008);
      const bar = container.querySelector<HTMLElement>(`#mc-bar-${i}`);
      const hold = container.querySelector<HTMLElement>(`#mc-hold-${i}`);
      const db = container.querySelector<HTMLElement>(`#mc-db-${i}`);
      if (bar) bar.style.transform = `scaleY(${Math.max(0.015, lvl).toFixed(3)})`;
      if (hold) hold.style.bottom = `${(holds[i] * 100).toFixed(1)}%`;
      if (db) db.textContent = st.playing && aud ? toDb(raw) : '-∞';

      const mBtn = container.querySelector<HTMLButtonElement>(`[data-mc-mute="${i}"]`);
      const sBtn = container.querySelector<HTMLButtonElement>(`[data-mc-solo="${i}"]`);
      mBtn?.setAttribute('aria-pressed', String(st.mute[i]));
      sBtn?.setAttribute('aria-pressed', String(st.solo[i]));
    }

    const lLvl = Math.pow(stereo.left, 0.55);
    const rLvl = Math.pow(stereo.right, 0.55);
    masterHoldL = lLvl >= masterHoldL ? lLvl : Math.max(0, masterHoldL - 0.008);
    masterHoldR = rLvl >= masterHoldR ? rLvl : Math.max(0, masterHoldR - 0.008);

    const bL = container.querySelector<HTMLElement>('#mc-bar-l');
    const bR = container.querySelector<HTMLElement>('#mc-bar-r');
    const hL = container.querySelector<HTMLElement>('#mc-hold-l');
    const hR = container.querySelector<HTMLElement>('#mc-hold-r');
    const dbM = container.querySelector<HTMLElement>('#mc-db-master');
    if (bL) bL.style.transform = `scaleY(${Math.max(0.015, lLvl).toFixed(3)})`;
    if (bR) bR.style.transform = `scaleY(${Math.max(0.015, rLvl).toFixed(3)})`;
    if (hL) hL.style.bottom = `${(masterHoldL * 100).toFixed(1)}%`;
    if (hR) hR.style.bottom = `${(masterHoldR * 100).toFixed(1)}%`;
    if (dbM) dbM.textContent = toDb(Math.max(stereo.left, stereo.right));
    container.querySelector('#mc-master-mute')?.setAttribute('aria-pressed', String(audioEngine.getMasterMuted()));

    requestAnimationFrame(tick);
  };
  tick();
}
