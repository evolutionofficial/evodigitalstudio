import { prefersReducedMotion } from '../lib/interactions';
import { bi } from '../lib/i18n';
import { audioEngine } from '../lib/audio';

const HERO_CAPTURE = '/evostudio-assets/captures/session-evo-blue.webp';

export function mountHero3D(container: HTMLElement): void {
  const isMobile = window.innerWidth < 900;
  const reduced = prefersReducedMotion();
  const use3D = !isMobile && !reduced;

  container.innerHTML = `
    <section id="studio-hero" class="hero3d-section ${use3D ? 'is-3d' : 'is-static'}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${use3D ? '<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>' : ''}

        <!-- Real unaltered Arrangement capture that pops out as the camera dollies in -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${HERO_CAPTURE}"
              alt="Evo Studio Arrangement view — fresh unaltered capture in Evo Blue theme"
              width="1920"
              height="1080"
              decoding="async"
            />
            <div class="hero3d-screen-badge" aria-hidden="true">
              <span class="dot"></span>
              <span>LIVE CAPTURE // 1920×1080 // EVO BLUE</span>
            </div>
          </div>
        </div>

        <div class="hero3d-hud container">
          <div class="hero3d-copy">
            <span class="eyebrow">${bi({ en: 'Built for Studio & Stage', id: 'Dibangun untuk Studio & Panggung' })}</span>
            <h2 id="hero3d-title" class="hero3d-title">
              ${bi({
                en: 'One engine. From first note to live spotlight.',
                id: 'Satu mesin. Dari nada pertama sampai sorot panggung.',
              })}
            </h2>
            <p class="hero3d-desc">
              ${bi({
                en: 'Native JUCE/C++ audio engine with real-time time-stretch, 22 EvoFX processors, AI stem separation, EvoCorrector pitch editing, and a stage-ready Performance View.',
                id: 'Mesin audio JUCE/C++ native dengan time-stretch real-time, 22 prosesor EvoFX, pemisah stem AI, koreksi nada EvoCorrector, dan Performance View siap panggung.',
              })}
            </p>
          </div>
          <div class="hero3d-player" role="region" aria-label="Blue Moonlite Demo Player">
            <button type="button" class="hero-play-btn" id="hero-play-btn" data-magnetic aria-pressed="false">
              <span class="hero-play-icon" aria-hidden="true">
                <svg class="ic-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                <svg class="ic-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
              </span>
              <span class="hero-play-text">
                <strong>Blue Moonlite</strong>
                <small>${bi({ en: 'Official demo track (tap to play)', id: 'Lagu demo resmi (klik untuk putar)' })}</small>
              </span>
            </button>
            <canvas id="hero-mini-wave" class="hero-mini-wave" width="180" height="40" aria-hidden="true"></canvas>
          </div>
        </div>
      </div>
    </section>
  `;

  // Wire Blue Moonlite play control + real analyser waveform
  const playBtn = container.querySelector<HTMLButtonElement>('#hero-play-btn');
  const waveCanvas = container.querySelector<HTMLCanvasElement>('#hero-mini-wave');
  const waveCtx = waveCanvas?.getContext('2d');

  const syncPlayUI = () => {
    const playing = audioEngine.isSongPlaying && audioEngine.isSoundEnabled;
    playBtn?.setAttribute('aria-pressed', String(playing));
    playBtn?.classList.toggle('is-playing', playing);
  };
  audioEngine.onChange(syncPlayUI);
  playBtn?.addEventListener('click', () => {
    audioEngine.toggleSong();
  });

  if (waveCtx && waveCanvas) {
    const freqData = new Uint8Array(64);
    const drawWave = () => {
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      waveCtx.clearRect(0, 0, w, h);
      const analyser = audioEngine.analyser;
      const playing = audioEngine.isSongPlaying && audioEngine.isSoundEnabled;
      const bars = 28;
      const bw = 4;
      const gap = (w - bars * bw) / (bars - 1);

      if (analyser && playing) {
        analyser.getByteFrequencyData(freqData);
      }

      for (let i = 0; i < bars; i++) {
        const val = analyser && playing ? freqData[i % freqData.length] / 255 : 0.08 + (i % 3 === 0 ? 0.06 : 0.02);
        const bh = Math.max(4, val * h * 0.92);
        const x = i * (bw + gap);
        const y = (h - bh) / 2;
        waveCtx.fillStyle = playing ? `rgba(63, 200, 255, ${(0.45 + val * 0.55).toFixed(2)})` : 'rgba(106, 174, 255, 0.28)';
        waveCtx.beginPath();
        waveCtx.roundRect(x, y, bw, bh, 2);
        waveCtx.fill();
      }
      if (!reduced) requestAnimationFrame(drawWave);
    };
    drawWave();
  }

  if (!use3D) return;

  // Lazy-load Three.js ONLY on desktop with motion enabled
  const section = container.querySelector<HTMLElement>('#studio-hero');
  const canvas = container.querySelector<HTMLCanvasElement>('#hero3d-canvas');
  const popout = container.querySelector<HTMLElement>('#hero3d-popout');
  if (!section || !canvas || !popout) return;

  const initLazy = async () => {
    const THREE = await import('three');

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03060d, 0.06);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 2.2, 8.2);
    camera.lookAt(0, 1.35, 0);

    // Lighting — atmospheric studio room
    const hemi = new THREE.HemisphereLight(0x6aaeff, 0x05080f, 0.55);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0x88ccff, 1.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const rimLeft = new THREE.PointLight(0x2d7bff, 6, 14);
    rimLeft.position.set(-4.5, 2.5, 1.2);
    scene.add(rimLeft);
    const rimRight = new THREE.PointLight(0x22dcff, 4.5, 14);
    rimRight.position.set(4.5, 2.2, 1.5);
    scene.add(rimRight);

    // Studio floor grid
    const grid = new THREE.GridHelper(32, 32, 0x1e4d9a, 0x0e192d);
    grid.position.y = 0;
    scene.add(grid);

    // Desk
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x0b1019, roughness: 0.35, metalness: 0.4 });
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.18, 3.2), deskMat);
    deskTop.position.set(0, 0.9, 0);
    scene.add(deskTop);

    // Subtle LED front edge strip under desk
    const stripMat = new THREE.MeshBasicMaterial({ color: 0x2d7bff });
    const deskLed = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.025, 0.04), stripMat);
    deskLed.position.set(0, 0.84, 1.61);
    scene.add(deskLed);

    // Studio desk legs
    const legGeo = new THREE.BoxGeometry(0.16, 0.9, 2.6);
    [-3.8, 3.8].forEach((lx) => {
      const leg = new THREE.Mesh(legGeo, deskMat);
      leg.position.set(lx, 0.45, 0);
      scene.add(leg);
    });

    // Nearfield studio monitor speakers (left & right)
    const spkMat = new THREE.MeshStandardMaterial({ color: 0x141b28, roughness: 0.5, metalness: 0.25 });
    const coneMat = new THREE.MeshStandardMaterial({ color: 0x2d7bff, roughness: 0.3, metalness: 0.6, emissive: 0x0b2c66, emissiveIntensity: 0.5 });
    [-3.25, 3.25].forEach((sx, idx) => {
      const group = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.72), spkMat);
      const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.08, 24), coneMat);
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(0, -0.14, 0.36);
      const tweeter = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), new THREE.MeshBasicMaterial({ color: 0x3fc8ff }));
      tweeter.position.set(0, 0.26, 0.35);
      group.add(box, woofer, tweeter);
      group.position.set(sx, 1.52, -0.18);
      group.rotation.y = idx === 0 ? 0.32 : -0.32;
      scene.add(group);
    });

    // Centerpiece widescreen monitor bezel + stand
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, 0.16), new THREE.MeshStandardMaterial({ color: 0x1b2434, metalness: 0.7, roughness: 0.3 }));
    stand.position.set(0, 1.32, -0.42);
    scene.add(stand);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.75), new THREE.MeshStandardMaterial({ color: 0x1b2434, metalness: 0.7, roughness: 0.3 }));
    base.position.set(0, 1.01, -0.3);
    scene.add(base);

    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(4.65, 2.68, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x090d14, metalness: 0.65, roughness: 0.25 }),
    );
    bezel.position.set(0, 2.38, -0.2);
    scene.add(bezel);

    // Load real unaltered Arrangement screenshot as the monitor texture
    const loader = new THREE.TextureLoader();
    const screenTex = loader.load(HERO_CAPTURE);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.48, 2.52), screenMat);
    screenMesh.position.set(0, 2.38, -0.135);
    scene.add(screenMesh);

    // Subtle floating audio dust particles
    const ptCount = 120;
    const ptPos = new Float32Array(ptCount * 3);
    for (let i = 0; i < ptCount; i++) {
      ptPos[i * 3] = (Math.random() - 0.5) * 16;
      ptPos[i * 3 + 1] = 0.6 + Math.random() * 6;
      ptPos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
    const pts = new THREE.Points(
      ptGeo,
      new THREE.PointsMaterial({ color: 0x6aaeff, size: 0.045, transparent: true, opacity: 0.55 }),
    );
    scene.add(pts);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true },
    );

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let inView = true;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !raf) raf = requestAnimationFrame(render);
      },
      { threshold: 0 },
    );
    io.observe(section);

    const render = (now: number) => {
      if (!inView) {
        raf = 0;
        return;
      }
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));

      // Camera dollies straight into the monitor screen
      const dollyEase = progress < 0.65 ? progress / 0.65 : 1;
      const eased = 1 - Math.pow(1 - dollyEase, 3);
      const targetZ = 8.4 - eased * 5.65;
      const targetY = 2.0 + eased * 0.38;
      camera.position.x += (mouseX * (1 - eased) * 0.7 - camera.position.x) * 0.08;
      camera.position.y += (targetY - mouseY * (1 - eased) * 0.25 - camera.position.y) * 0.08;
      camera.position.z += (targetZ - camera.position.z) * 0.1;
      camera.lookAt(0, 2.22 + eased * 0.16, -0.15);

      pts.rotation.y = now * 0.00004;
      renderer.render(scene, camera);

      // Crossfade monitor into floating 3D pop-out of real Arrangement capture
      const popStart = 0.56;
      const popT = Math.max(0, Math.min(1, (progress - popStart) / (1 - popStart)));
      const popEase = 1 - Math.pow(1 - popT, 3);
      popout.style.opacity = popEase.toFixed(3);
      const scale = 0.76 + popEase * 0.24;
      const rotX = (1 - popEase) * 14;
      const ty = (1 - popEase) * 32;
      popout.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) perspective(1400px) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      canvas.style.opacity = (1 - Math.max(0, (popT - 0.55) / 0.45)).toFixed(3);

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
  };

  // Defer WebGL initialization slightly until hero nears viewport
  const boot = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        boot.disconnect();
        initLazy().catch(() => {
          section.classList.remove('is-3d');
          section.classList.add('is-static');
        });
      }
    },
    { rootMargin: '400px 0px' },
  );
  boot.observe(section);
}
