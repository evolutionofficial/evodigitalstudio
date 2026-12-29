/**
 * Floating zero-gravity glass studio display (no stiff boxy furniture).
 * Smooth obsidian/brushed-aluminum chamfered frame, luminous orbiting acoustic rings,
 * volumetric depth dust, and spring-damped scroll dolly into the crisp 1:1 Evo Studio UI.
 */
import { prefersReducedMotion } from '../lib/interactions';
import { bi } from '../lib/i18n';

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

        <!-- Crisp 1:1 native Arrangement view that glides forward as you scroll -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${HERO_CAPTURE}"
              alt="Evo Studio Arrangement workspace in Evo Blue"
              width="1904"
              height="1041"
              decoding="async"
            />
            <div class="hero3d-screen-badge" aria-hidden="true">
              <span class="dot"></span>
              <span>EVO STUDIO // ARRANGEMENT</span>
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
                en: 'Craft mixes with surgical speed, split full songs into 7 stems offline, tune vocals effortlessly, and command the stage — all inside one unified workstation.',
                id: 'Rancang aransemen dan mixing secepat ide mengalir — pisahkan lagu menjadi 7 stem offline, rapikan nada vokal dengan mulus, dan kendalikan panggung dari satu workstation.',
              })}
            </p>
          </div>
          <a href="#live-console" class="btn-ghost hero-jump-btn" data-magnetic>
            ${bi({ en: 'Try Interactive Console ↓', id: 'Coba Konsol Interaktif ↓' })}
          </a>
        </div>
      </div>
    </section>
  `;

  if (!use3D) return;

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
    renderer.toneMappingExposure = 1.22;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03060f, 0.055);

    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0.35, 8.6);
    camera.lookAt(0, 0.15, 0);

    // Sculptural atmospheric studio lighting
    scene.add(new THREE.HemisphereLight(0x88c8ff, 0x050914, 0.7));
    const keyLight = new THREE.DirectionalLight(0xc2e4ff, 1.5);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    const blueRim = new THREE.PointLight(0x2d7bff, 10, 18);
    blueRim.position.set(-4.8, 1.8, 2.2);
    scene.add(blueRim);
    const cyanRim = new THREE.PointLight(0x3fc8ff, 8, 18);
    cyanRim.position.set(4.8, -1.0, 2.6);
    scene.add(cyanRim);

    // Zero-gravity floating assembly
    const rig = new THREE.Group();
    scene.add(rig);

    // Sleek rounded chassis (ExtrudeGeometry w/ beveled glass edges)
    const cw = 4.9;
    const ch = 2.74;
    const cr = 0.16;
    const shape = new THREE.Shape();
    shape.moveTo(-cw / 2 + cr, -ch / 2);
    shape.lineTo(cw / 2 - cr, -ch / 2);
    shape.quadraticCurveTo(cw / 2, -ch / 2, cw / 2, -ch / 2 + cr);
    shape.lineTo(cw / 2, ch / 2 - cr);
    shape.quadraticCurveTo(cw / 2, ch / 2, cw / 2 - cr, ch / 2);
    shape.lineTo(-cw / 2 + cr, ch / 2);
    shape.quadraticCurveTo(-cw / 2, ch / 2, -cw / 2, ch / 2 - cr);
    shape.lineTo(-cw / 2, -ch / 2 + cr);
    shape.quadraticCurveTo(-cw / 2, -ch / 2, -cw / 2 + cr, -ch / 2);

    const chassisGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 5,
    });
    chassisGeo.center();
    const chassis = new THREE.Mesh(
      chassisGeo,
      new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.82, roughness: 0.22 }),
    );
    rig.add(chassis);

    // Subtle soft glowing halo rim behind display
    const haloGeo = new THREE.PlaneGeometry(5.8, 3.6);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x2d7bff,
      transparent: true,
      opacity: 0.09,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.z = -0.18;
    rig.add(halo);

    // Real Evo Studio Arrangement texture on floating glass panel
    const loader = new THREE.TextureLoader();
    const screenTex = loader.load(HERO_CAPTURE);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.66, 2.55),
      new THREE.MeshBasicMaterial({ map: screenTex }),
    );
    screenMesh.position.z = 0.09;
    rig.add(screenMesh);

    // Orbiting luminous acoustic torus rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.012, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x3fc8ff, transparent: true, opacity: 0.34 }),
    );
    ring1.rotation.set(Math.PI * 0.38, 0.22, 0.15);
    rig.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.1, 0.008, 12, 128),
      new THREE.MeshBasicMaterial({ color: 0x6aaeff, transparent: true, opacity: 0.2 }),
    );
    ring2.rotation.set(Math.PI * 0.56, -0.32, 0.4);
    rig.add(ring2);

    // Reflective holographic horizon ring beneath display
    const horizonGroup = new THREE.Group();
    horizonGroup.position.y = -2.15;
    const hzRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.018, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x2d7bff, transparent: true, opacity: 0.4 }),
    );
    hzRing.rotation.x = Math.PI / 2;
    horizonGroup.add(hzRing);
    const hzDisc = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 3.6, 96),
      new THREE.MeshBasicMaterial({ color: 0x1b52b8, transparent: true, opacity: 0.09, side: THREE.DoubleSide }),
    );
    hzDisc.rotation.x = Math.PI / 2;
    horizonGroup.add(hzDisc);
    scene.add(horizonGroup);

    // Orbiting illuminated 3D audio spectrum spheres
    const orbGroup = new THREE.Group();
    const orbGeo = new THREE.SphereGeometry(0.068, 14, 14);
    const orbNodes: InstanceType<typeof THREE.Mesh>[] = [];
    const orbCount = 16;
    for (let i = 0; i < orbCount; i++) {
      const ang = (i / orbCount) * Math.PI * 2;
      const rad = 3.5 + (i % 2) * 0.55;
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x3fc8ff : i % 3 === 1 ? 0x6aaeff : 0xb4dcff,
        transparent: true,
        opacity: 0.85,
      });
      const m = new THREE.Mesh(orbGeo, mat);
      m.position.set(Math.cos(ang) * rad, Math.sin(ang * 2) * 0.65, Math.sin(ang) * 1.45);
      orbGroup.add(m);
      orbNodes.push(m);
    }
    rig.add(orbGroup);

    // Fine floating depth dust
    const ptCount = 140;
    const ptPos = new Float32Array(ptCount * 3);
    for (let i = 0; i < ptCount; i++) {
      ptPos[i * 3] = (Math.random() - 0.5) * 18;
      ptPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      ptPos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
    }
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
    const pts = new THREE.Points(
      ptGeo,
      new THREE.PointsMaterial({ color: 0x9ed4ff, size: 0.04, transparent: true, opacity: 0.48 }),
    );
    scene.add(pts);

    let mx = 0;
    let my = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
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
      const t = now * 0.001;
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));

      const dollyT = progress < 0.65 ? progress / 0.65 : 1;
      const eased = 1 - Math.pow(1 - dollyT, 3);

      // Gentle zero-G levitation & smooth cursor tilt
      rig.position.y = Math.sin(t * 0.85) * 0.09 * (1 - eased * 0.7);
      rig.rotation.y += (mx * 0.22 * (1 - eased) - rig.rotation.y) * 0.06;
      rig.rotation.x += ((-my * 0.12 - 0.04) * (1 - eased) - rig.rotation.x) * 0.06;

      ring1.rotation.z = t * 0.12;
      ring2.rotation.z = -t * 0.08;
      horizonGroup.rotation.y = t * 0.09;
      orbGroup.rotation.y = t * 0.18;
      orbNodes.forEach((m, i) => {
        const pulse = 0.72 + 0.58 * Math.abs(Math.sin(t * 2.1 + i * 0.55));
        m.scale.setScalar(pulse);
      });
      pts.rotation.y = t * 0.015;

      camera.position.z += (8.6 - eased * 5.0 - camera.position.z) * 0.1;
      camera.position.y += (0.32 - eased * 0.22 - camera.position.y) * 0.1;
      camera.lookAt(0, 0.08, 0);
      renderer.render(scene, camera);

      // Crossfade seamlessly into crisp 1:1 native screen capture
      const popStart = 0.56;
      const popT = Math.max(0, Math.min(1, (progress - popStart) / (1 - popStart)));
      const popEase = 1 - Math.pow(1 - popT, 3);
      popout.style.opacity = popEase.toFixed(3);
      popout.style.transform = `translate3d(0, ${((1 - popEase) * 28).toFixed(1)}px, 0) scale(${(0.92 + popEase * 0.08).toFixed(3)})`;
      canvas.style.opacity = (1 - Math.max(0, (popT - 0.45) / 0.55)).toFixed(3);

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
  };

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
