import { bi } from '../lib/i18n';

export function mountCtaSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="cta" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${bi({ en: 'Release Distribution', id: 'Distribusi Rilis' })}</span>
        <h2 id="cta-title" class="section-title">
          ${bi({
            en: 'Ready to enter Evo Studio?',
            id: 'Siap masuk ke Evo Studio?',
          })}
        </h2>
        <p class="section-lead cta-lead">
          ${bi({
            en: 'Download Evo Studio v.1 directly for Windows 10/11 (64-bit) or macOS Apple Silicon (M-series) — streamed straight from our server with zero intermediate scan pages.',
            id: 'Unduh langsung Evo Studio v.1 untuk Windows 10/11 (64-bit) atau macOS Apple Silicon (seri M) — dialirkan langsung dari server kami tanpa halaman perantara.',
          })}
        </p>

        <div class="cta-platforms">
          <a href="/dl/windows" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">Windows</span>
            <span class="platform-meta">${bi({ en: 'Windows 10/11 (64-bit) · .zip', id: 'Windows 10/11 (64-bit) · .zip' })}</span>
            <span class="platform-status is-ready">${bi({ en: 'Direct Download →', id: 'Unduh Langsung →' })}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">macOS</span>
            <span class="platform-meta">${bi({ en: 'Apple Silicon (M-series) · .dmg', id: 'Apple Silicon (seri M) · .dmg' })}</span>
            <span class="platform-status is-ready">${bi({ en: 'Direct Download →', id: 'Unduh Langsung →' })}</span>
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
        <p class="cta-note" id="cta-note" role="status" aria-live="polite">
          ${bi({
            en: 'Downloads stream directly via /dl/windows and /dl/mac.',
            id: 'Unduhan dialirkan langsung melalui /dl/windows dan /dl/mac.',
          })}
        </p>
      </div>

      <footer class="site-footer container">
        <div class="footer-brand">
          <img src="/logo-disc.webp" alt="Evolution Digital Studio" width="32" height="32" loading="lazy" />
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
