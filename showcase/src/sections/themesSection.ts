import { bi } from '../lib/i18n';

const THEMES = [
  { id: 'evo-blue', label: 'Evo Blue', swatch: '#2d7bff', bg: '#10151e', desc: { en: 'Signature electric blue studio look — balanced contrast for long mixing sessions.', id: 'Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang.' } },
  { id: 'dark-neon', label: 'Dark Neon', swatch: '#22dcff', bg: '#010304', desc: { en: 'Deep OLED black with cyan/neon glow accents engineered for dim live stages.', id: 'Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap.' } },
  { id: 'teal-orange', label: 'Teal Orange', swatch: '#ffad56', bg: '#242424', desc: { en: 'Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.', id: 'Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning.' } },
] as const;

const VIEWS = [
  { id: 'session', label: { en: 'Session View', id: 'Session View' } },
  { id: 'mixer', label: { en: 'Mixer Console', id: 'Konsol Mixer' } },
  { id: 'show', label: { en: 'Show Page', id: 'Show Page' } },
] as const;

export function mountThemesSection(container: HTMLElement): void {
  let themeId: string = 'evo-blue';
  let viewId: string = 'session';

  container.innerHTML = `
    <section id="themes" class="section-block themes-section" aria-labelledby="themes-title">
      <div class="container">
        <div class="split-layout split-left">
          <div class="split-copy" data-slide="left">
            <div class="section-head">
              <span class="eyebrow">${bi({ en: 'Adaptive Workspaces', id: 'Tampilan Adaptif' })}</span>
              <h2 id="themes-title" class="section-title">
                ${bi({ en: 'Three Themes.', id: 'Tiga Tema.' })} <strong>${bi({ en: 'Instant Switch.', id: 'Ganti Instan.' })}</strong>
              </h2>
              <p class="section-lead">
                ${bi({
                  en: 'Match your environment without restarting. Go crisp and balanced with Evo Blue for mixing, ultra-dark OLED with Dark Neon for dim stages, or classic neutral warmth with Teal Orange.',
                  id: 'Sesuaikan suasana kerja tanpa perlu restart. Pilih Evo Blue yang seimbang untuk sesi mixing panjang, Dark Neon hitam pekat untuk panggung gelap, atau Teal Orange yang nyaman di mata.',
                })}
              </p>
            </div>

            <div class="theme-controls is-vertical">
              <div class="theme-toggles" role="tablist" aria-label="Interface theme">
                ${THEMES.map(
                  (t, i) => `
                  <button
                    type="button"
                    role="tab"
                    class="theme-btn ${i === 0 ? 'is-active' : ''}"
                    aria-selected="${i === 0}"
                    data-theme-id="${t.id}"
                    style="--tc:${t.swatch}; --tb:${t.bg}"
                  >
                    <span class="t-swatch" aria-hidden="true"></span>
                    <span>${t.label}</span>
                  </button>
                `,
                ).join('')}
              </div>

              <div class="view-toggles" role="group" aria-label="Screen view">
                ${VIEWS.map(
                  (v, i) => `
                  <button type="button" class="view-btn ${i === 0 ? 'is-active' : ''}" data-view-id="${v.id}">
                    ${bi(v.label)}
                  </button>
                `,
                ).join('')}
              </div>
            </div>

            <p class="stage-caption split-caption" id="theme-desc">${bi(THEMES[0].desc)}</p>
          </div>

          <div class="split-visual" data-slide="right">
            <div class="theme-stage capture-frame tilt-3d" id="theme-stage">
              <img
                id="theme-img-a"
                src="/evostudio-assets/captures/session-evo-blue.webp"
                alt="Evo Studio Session View in Evo Blue theme"
                class="theme-img is-visible"
                loading="lazy"
                decoding="async"
              />
              <img
                id="theme-img-b"
                src="/evostudio-assets/captures/session-dark-neon.webp"
                alt=""
                class="theme-img"
                loading="lazy"
                decoding="async"
              />
              <span class="theme-badge" id="theme-badge">EVO BLUE // SESSION</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const imgA = container.querySelector<HTMLImageElement>('#theme-img-a');
  const imgB = container.querySelector<HTMLImageElement>('#theme-img-b');
  const badge = container.querySelector<HTMLElement>('#theme-badge');
  const desc = container.querySelector<HTMLElement>('#theme-desc');
  const stage = container.querySelector<HTMLElement>('#theme-stage');
  let frontIsA = true;

  const swap = () => {
    const t = THEMES.find((x) => x.id === themeId) || THEMES[0];
    const src = `/evostudio-assets/captures/${viewId}-${themeId}.webp`;
    const incoming = frontIsA ? imgB : imgA;
    const outgoing = frontIsA ? imgA : imgB;
    if (!incoming || !outgoing) return;
    incoming.src = src;
    incoming.alt = `Evo Studio ${viewId} in ${t.label} theme`;
    incoming.classList.add('is-morphing');
    incoming.onload = () => {
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      setTimeout(() => incoming.classList.remove('is-morphing'), 550);
    };
    if (incoming.complete) {
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      setTimeout(() => incoming.classList.remove('is-morphing'), 550);
    }
    frontIsA = !frontIsA;
    if (badge) badge.textContent = `${t.label.toUpperCase()} // ${viewId.toUpperCase()}`;
    if (desc) desc.innerHTML = bi(t.desc);
    if (stage) stage.style.borderColor = `${t.swatch}77`;
  };

  container.querySelectorAll<HTMLButtonElement>('[data-theme-id]').forEach((b) => {
    b.addEventListener('click', () => {
      themeId = b.dataset.themeId || 'evo-blue';
      container.querySelectorAll('[data-theme-id]').forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      swap();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-view-id]').forEach((b) => {
    b.addEventListener('click', () => {
      viewId = b.dataset.viewId || 'session';
      container.querySelectorAll('[data-view-id]').forEach((x) => x.classList.toggle('is-active', x === b));
      swap();
    });
  });
}
