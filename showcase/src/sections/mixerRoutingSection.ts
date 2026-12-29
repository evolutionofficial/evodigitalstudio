import { bi } from '../lib/i18n';

interface RoutingState {
  id: string;
  label: { en: string; id: string };
  img: string;
  desc: { en: string; id: string };
  badges: string[];
}

const ROUTING_STATES: RoutingState[] = [
  {
    id: 'default',
    label: { en: 'Default Console', id: 'Konsol Default' },
    img: '/evostudio-assets/captures/mixer-routing-default.webp',
    desc: {
      en: 'A clean, ergonomic channel console built for clarity under pressure — input gain, high-pass filter, 48V, expandable Inserts & Sends, dual pan, and instant routing jacks on every strip.',
      id: 'Konsol mixer yang bersih dan ergonomis untuk bekerja cepat — input gain, high-pass filter, 48V, rak Inserts & Sends fleksibel, dual pan, dan jack routing instan di setiap strip.',
    },
    badges: ['Inserts Rack', 'Sends (Pre/Post)', 'OUT / IN Jacks'],
  },
  {
    id: 'bass',
    label: { en: 'Bass Multi-Path', id: 'Bass Multi-Jalur' },
    img: '/evostudio-assets/captures/mixer-routing-bass.webp',
    desc: {
      en: 'Select the Bass channel to illuminate its full signal chain instantly — main output to Rhythm Bus (8), parallel send to FX Bus (9, -7.5 dB), and dynamic sidechain into Guitar (5, -9.5 dB).',
      id: 'Pilih channel Bass untuk melihat seluruh rantai sinyalnya seketika — output utama ke Rhythm Bus (8), send paralel ke FX Bus (9, -7.5 dB), dan jalur sidechain dinamis ke Guitar (5, -9.5 dB).',
    },
    badges: ['Bass → Rhythm Bus', 'Bass → FX Bus (-7.5 dB)', 'SC → Guitar (-9.5 dB)'],
  },
  {
    id: 'multi',
    label: { en: 'Multi-Channel Web', id: 'Multi-Channel' },
    img: '/evostudio-assets/captures/mixer-routing-multi.webp',
    desc: {
      en: 'Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.',
      id: 'Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan.',
    },
    badges: ['Multi-Select', 'Parallel Sends', 'Sidechain Web'],
  },
  {
    id: 'master',
    label: { en: 'Master / Bus In', id: 'Masuk ke Master / Bus' },
    img: '/evostudio-assets/captures/mixer-routing-master.webp',
    desc: {
      en: 'Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.',
      id: 'Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung.',
    },
    badges: ['Incoming Paths', 'Bus Summing', 'Zero-Loop Protection'],
  },
];

export function mountMixerRoutingSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="mixer-routing" class="section-block routing-section" aria-labelledby="routing-title">
      <div class="container">
        <div class="split-layout split-left">
          <div class="split-copy" data-slide="left">
            <div class="section-head">
              <span class="eyebrow">${bi({ en: 'Visual Console Routing', id: 'Routing Konsol Visual' })}</span>
              <h2 id="routing-title" class="section-title">
                <strong>Visual Routing</strong> — ${bi({ en: 'Every signal path at a glance', id: 'Setiap jalur sinyal dalam satu pandangan' })}
              </h2>
              <p class="section-lead">
                ${bi({
                  en: 'Follow complex buses, parallel FX sends, and sidechain connections effortlessly. Click any routing state below to see how Evo Studio keeps even the densest mixes crystal clear.',
                  id: 'Pantau bus kompleks, send FX paralel, hingga koneksi sidechain dengan mudah. Klik mode di bawah untuk melihat bagaimana Evo Studio membuat mix paling padat tetap jernih dan terkendali.',
                })}
              </p>
            </div>

            <div class="routing-toolbar is-vertical" role="tablist" aria-label="Mixer routing selection states">
              ${ROUTING_STATES.map(
                (st, i) => `
                <button
                  type="button"
                  role="tab"
                  class="routing-btn ${i === 1 ? 'is-active' : ''}"
                  aria-selected="${i === 1}"
                  data-route-idx="${i}"
                >
                  <span class="r-dot" aria-hidden="true"></span>
                  <span>${bi(st.label)}</span>
                </button>
              `,
              ).join('')}
            </div>

            <p class="stage-caption split-caption" id="routing-desc">${bi(ROUTING_STATES[1].desc)}</p>

            <div class="routing-note">
              <span class="legend-chip pre"><i></i>${bi({ en: 'Yellow: Pre-fader send', id: 'Kuning: Send pre-fader' })}</span>
              <span class="legend-chip post"><i></i>${bi({ en: 'Blue: Post-fader / Output cable', id: 'Biru: Kabel post-fader / Output' })}</span>
              <span class="legend-chip sc"><i></i>${bi({ en: 'Green ring: Sidechain input', id: 'Cincin hijau: Input sidechain' })}</span>
            </div>
          </div>

          <div class="split-visual" data-slide="right">
            <div class="routing-stage capture-frame tilt-3d">
              ${ROUTING_STATES.map(
                (st, i) => `
                <img
                  src="${st.img}"
                  alt="Evo Studio mixer routing capture — ${st.label.en}"
                  class="routing-img ${i === 1 ? 'is-active' : ''}"
                  data-route-img="${i}"
                  loading="lazy"
                  decoding="async"
                  onerror="this.dataset.fallback='1'; this.src='/evostudio-assets/captures/mixer-cables-base.webp';"
                />
              `,
              ).join('')}
              <div class="routing-badges" id="routing-badges"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const btns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-route-idx]'));
  const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('[data-route-img]'));
  const desc = container.querySelector<HTMLElement>('#routing-desc');
  const badges = container.querySelector<HTMLElement>('#routing-badges');

  const select = (idx: number) => {
    const st = ROUTING_STATES[idx];
    btns.forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
      b.setAttribute('aria-selected', String(i === idx));
    });
    imgs.forEach((im, i) => im.classList.toggle('is-active', i === idx));
    if (desc) desc.innerHTML = bi(st.desc);
    if (badges) {
      badges.innerHTML = st.badges.map((lbl) => `<span class="r-badge">${lbl}</span>`).join('');
    }
  };

  btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
  select(1); // Start on Bass Multi-Path showcase
}
