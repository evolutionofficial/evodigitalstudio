import { audioEngine, TOTAL_BEATS } from '../lib/audio';
import { bi } from '../lib/i18n';

export function mountBottomBar(container: HTMLElement): void {
  container.innerHTML = `
    <aside class="mini-bar" aria-label="Global transport bar">
      <button type="button" class="mb-play" id="mb-play" data-console-play aria-label="Play / Stop Blue Moonlite" aria-pressed="false">
        <svg class="ic-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>
        <svg class="ic-stop" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>
      </button>
      <div class="mb-track">
        <strong>Blue Moonlite</strong>
        <span id="mb-pos">1.1</span>
      </div>
      <div class="mb-progress" aria-hidden="true"><i id="mb-prog"></i></div>
      <nav class="mb-nav" aria-label="Quick section jump">
        <a href="#live-console">${bi({ en: 'Console', id: 'Konsol' })}</a>
        <a href="#features">${bi({ en: 'Features', id: 'Fitur' })}</a>
        <a href="#midi-deep">MIDI</a>
        <a href="#evocorrector">Corrector</a>
        <a href="#mixer-routing">Routing</a>
        <a href="#plugins">EvoFX</a>
        <a href="#themes">${bi({ en: 'Themes', id: 'Tema' })}</a>
      </nav>
      <span class="mb-status" id="mb-status">${bi({ en: 'Looping', id: 'Loop' })}</span>
    </aside>
  `;

  const btn = container.querySelector<HTMLButtonElement>('#mb-play');
  const pos = container.querySelector<HTMLElement>('#mb-pos');
  const prog = container.querySelector<HTMLElement>('#mb-prog');
  const status = container.querySelector<HTMLElement>('#mb-status');

  btn?.addEventListener('click', () => audioEngine.toggleSong());

  audioEngine.onChange((st) => {
    btn?.setAttribute('aria-pressed', String(st.playing));
    btn?.classList.toggle('is-playing', st.playing || st.loading);
    const bar = Math.floor(st.beat / 4) + 1;
    const tick = Math.floor(st.beat) % 4;
    if (pos) pos.textContent = `${bar}.${tick + 1}`;
    if (prog) prog.style.width = `${((st.beat % TOTAL_BEATS) / TOTAL_BEATS) * 100}%`;
    if (status) {
      status.innerHTML = st.playing
        ? bi({ en: 'Playing · Loop', id: 'Putar · Loop' })
        : st.loading
          ? bi({ en: 'Loading…', id: 'Memuat…' })
          : bi({ en: 'Paused', id: 'Berhenti' });
    }
  });
}
