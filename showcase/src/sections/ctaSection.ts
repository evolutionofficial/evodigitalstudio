import { bi } from '../lib/i18n';

export function mountCtaSection(container: HTMLElement): void {
  container.innerHTML = `
    <section id="download" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${bi({ en: 'Download Evo Studio', id: 'Unduh Evo Studio' })}</span>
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
          <a href="/dl/windows" class="platform-card is-live" data-dl-os="windows" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">
              <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8.4v8.4H3V3zm9.6 0H21v8.4h-8.4V3zM3 12.6h8.4V21H3v-8.4zm9.6 0H21V21h-8.4v-8.4z"/></svg>
              <span>Windows</span>
            </span>
            <span class="platform-meta">${bi({ en: 'Windows 10/11 (64-bit)', id: 'Windows 10/11 (64-bit)' })}</span>
            <span class="platform-status is-ready">${bi({ en: 'Download →', id: 'Unduh →' })}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-dl-os="mac" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">
              <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
              <span>macOS</span>
            </span>
            <span class="platform-meta">${bi({ en: 'Apple Silicon (M-series)', id: 'Apple Silicon (seri M)' })}</span>
            <span class="platform-status is-ready">${bi({ en: 'Download →', id: 'Unduh →' })}</span>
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
          <a href="#editing">${bi({ en: 'Editing', id: 'Editing' })}</a>
          <a href="#live-performance">${bi({ en: 'Live Performance', id: 'Live Performance' })}</a>
          <a href="#plugins">${bi({ en: 'Plugins', id: 'Plugins' })}</a>
          <a href="#about">${bi({ en: 'Back to top', id: 'Kembali ke atas' })}</a>
        </div>
      </footer>
    </section>
  `;

  if (!document.getElementById('dl-agreement-dialog')) {
    const dialog = document.createElement('dialog');
    dialog.id = 'dl-agreement-dialog';
    dialog.className = 'evo-dialog dl-agree-dialog';
    dialog.setAttribute('aria-labelledby', 'dl-agree-title');
    dialog.innerHTML = `
      <div class="dialog-panel dl-agree-panel">
        <div class="dialog-head">
          <div>
            <span class="eyebrow dl-agree-eyebrow">PERINGATAN // PERSETUJUAN</span>
            <h3 id="dl-agree-title">Evo Studio — <span id="dl-agree-os">Windows</span></h3>
          </div>
          <button type="button" class="dialog-close" id="dl-agree-close" aria-label="Tutup">✕</button>
        </div>
        <div class="dl-agree-box">
          <p>PERINGATAN: Perangkat lunak ini bersifat privat dan hanya diperuntukkan bagi penggunaan pribadi. Dilarang memperjualbelikan, menyebarluaskan, atau membagikannya kepada pihak lain tanpa izin pengembang.</p>
        </div>
        <div class="dl-agree-actions">
          <button type="button" class="btn-ghost" id="dl-agree-no">Tidak</button>
          <button type="button" class="btn-primary" id="dl-agree-yes">Setuju &amp; Download</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    const osLabel = dialog.querySelector<HTMLElement>('#dl-agree-os');
    let pendingHref = '';

    const closeModal = () => {
      pendingHref = '';
      if (dialog.open) dialog.close();
    };

    dialog.querySelector('#dl-agree-close')?.addEventListener('click', closeModal);
    dialog.querySelector('#dl-agree-no')?.addEventListener('click', closeModal);
    dialog.querySelector('#dl-agree-yes')?.addEventListener('click', () => {
      const target = pendingHref;
      closeModal();
      if (target) {
        window.location.assign(target);
      }
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeModal();
    });

    document.addEventListener('click', (e) => {
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-dl-os]');
      if (!link) return;
      e.preventDefault();
      pendingHref = link.getAttribute('href') || '';
      if (osLabel) {
        osLabel.textContent = link.dataset.dlOs === 'mac' ? 'macOS' : 'Windows';
      }
      if (!dialog.open) dialog.showModal();
    });
  }
}
