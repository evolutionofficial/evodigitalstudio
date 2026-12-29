import { bi } from '../lib/i18n';

export function mountCtaSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="cta" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${bi({ en: 'Get Evo Studio', id: 'Dapatkan Evo Studio' })}</span>
        <h2 id="cta-title" class="section-title">
          ${bi({
            en: 'Ready to create in Evo Studio?',
            id: 'Siap berkarya di Evo Studio?',
          })}
        </h2>
        <p class="section-lead cta-lead">
          ${bi({
            en: 'Studio production and live performance, united in one fast native DAW.',
            id: 'Produksi studio dan performa panggung, menyatu dalam satu DAW native yang responsif.',
          })}
        </p>

        <div class="cta-platforms">
          <a href="/dl/windows" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">Windows</span>
            <span class="platform-meta">${bi({ en: 'Windows 10/11 (64-bit)', id: 'Windows 10/11 (64-bit)' })}</span>
            <span class="platform-status is-ready">${bi({ en: 'Download →', id: 'Unduh →' })}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">macOS</span>
            <span class="platform-meta">${bi({ en: 'Apple Silicon (M-series)', id: 'Apple Silicon (seri M)' })}</span>
            <span class="platform-status is-ready">${bi({ en: 'Download →', id: 'Unduh →' })}</span>
          </a>
        </div>

        <div class="cta-download-row">
          <a href="/dl/windows" class="btn-primary cta-magnetic" data-magnetic data-magnetic-strength="12">
            ${bi({ en: 'Download for Windows', id: 'Unduh untuk Windows' })}
          </a>
          <a href="/dl/mac" class="btn-ghost cta-magnetic" data-magnetic data-magnetic-strength="12">
            ${bi({ en: 'Download for macOS', id: 'Unduh untuk macOS' })}
          </a>
        </div>
      </div>

      <footer class="site-footer container">
        <div class="footer-brand">
          <span class="footer-logo-ring">
            <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio" width="32" height="32" loading="lazy" />
          </span>
          <span>© 2026 Evolution Digital Studio</span>
        </div>
        <div class="footer-links">
          <a href="/">${bi({ en: 'All Evo Apps', id: 'Semua Aplikasi Evo' })}</a>
          <a href="#features">${bi({ en: 'Features', id: 'Fitur' })}</a>
          <a href="#plugins">${bi({ en: 'EvoFX Suite', id: 'Suite EvoFX' })}</a>
          <a href="#intro">${bi({ en: 'Back to top', id: 'Kembali ke atas' })}</a>
        </div>
      </footer>
    </section>
  `;
}
