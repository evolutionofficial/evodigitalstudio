import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';

import { audioEngine } from './lib/audio';
import {
  initCustomCursor,
  initEasterEgg,
  initMagneticButtons,
  initParallax,
  initRevealObserver,
} from './lib/interactions';
import { initStageLights } from './lib/stageLights';
import { mountIntro } from './sections/intro';
import { mountHero3D } from './sections/hero3d';
import { mountLiveConsole } from './sections/liveConsole';
import { mountLyricsSection } from './sections/lyricsSection';
import { mountFeatureShowcase } from './sections/featureShowcase';
import { mountMidiSection, mountScoreSection } from './sections/midiAndScore';
import { mountCorrectorSection } from './sections/correctorSection';
import { mountStemSection } from './sections/stemSection';
import { mountMixerRoutingSection } from './sections/mixerRoutingSection';
import { mountPluginsSection } from './sections/pluginsSection';
import { mountPadPlayground } from './sections/padPlayground';
import { mountThemesSection } from './sections/themesSection';
import { mountMotionMoments } from './sections/motionMoments';
import { mountCtaSection } from './sections/ctaSection';
import { mountBottomBar } from './sections/bottomBar';

function mount(id: string, fn: (el: HTMLElement) => void) {
  const el = document.getElementById(id);
  if (el) fn(el);
}

mount('mount-intro', mountIntro);
mount('mount-hero3d', mountHero3D);
mount('mount-features', mountFeatureShowcase);
mount('mount-midi', mountMidiSection);
mount('mount-score', mountScoreSection);
mount('mount-stems', mountStemSection);
mount('mount-routing', mountMixerRoutingSection);
mount('mount-corrector', mountCorrectorSection);
mount('mount-console', mountLiveConsole);
mount('mount-lyrics', mountLyricsSection);
mount('mount-pads', mountPadPlayground);
mount('mount-moments', mountMotionMoments);
mount('mount-themes', mountThemesSection);
mount('mount-plugins', mountPluginsSection);
mount('mount-cta', mountCtaSection);
mount('mount-bottom-bar', mountBottomBar);

// Global sound toggle
const soundBtn = document.getElementById('global-sound-btn');
const soundLbl = document.getElementById('global-sound-lbl');
soundBtn?.addEventListener('click', () => {
  audioEngine.toggleSound();
});
audioEngine.onChange((st) => {
  const active = st.playing && !audioEngine.getMasterMuted();
  soundBtn?.setAttribute('aria-pressed', String(active));
  if (soundLbl) soundLbl.textContent = active ? 'Sound On' : st.loading ? 'Loading' : 'Sound Off';
});

// Active chapter scroll-spy for top navigation
const chapterIds = ['about', 'editing', 'records', 'live-performance', 'appearance', 'plugins', 'download'];
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.topbar-nav a[data-nav]'));
if (navLinks.length) {
  const setActive = (id: string) => {
    navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
  };
  const spy = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target.id) setActive(visible[0].target.id);
    },
    { rootMargin: '-28% 0px -58% 0px', threshold: [0, 0.25, 0.6] },
  );
  chapterIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });
  setActive('about');
}

// Wire global interactions & subtle stage lighting backdrop
initStageLights();
initRevealObserver();
initCustomCursor();
initMagneticButtons();
initParallax();
initEasterEgg();

// Scroll-reactive Blue Moonlite audio fade:
// Silent at top (#intro) and across other chapters; fades in smoothly only when
// #studio-hero (upper media player) or #live-console ("Blue Moonlite — Rasakan kendalinya")
// is visible, reaching full volume when it fills the screen, and fades out when scrolled away.
const calcZoneVis = (el: HTMLElement | null): number => {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const overlap = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
  const denom = Math.max(1, Math.min(r.height, vh));
  const ratio = overlap / denom;
  if (ratio <= 0.12) return 0;
  return Math.min(1, (ratio - 0.12) / (0.65 - 0.12));
};

let zoneRaf = 0;
const updateSongZone = () => {
  zoneRaf = 0;
  const heroVis = calcZoneVis(document.getElementById('studio-hero'));
  const consoleVis = calcZoneVis(document.getElementById('live-console'));
  audioEngine.setSongZoneVisibility(Math.max(heroVis, consoleVis));
};
const scheduleZoneUpdate = () => {
  if (!zoneRaf) zoneRaf = requestAnimationFrame(updateSongZone);
};
window.addEventListener('scroll', scheduleZoneUpdate, { passive: true });
window.addEventListener('resize', scheduleZoneUpdate, { passive: true });

// Arm audio unlock & apply initial scroll visibility (silent at top #intro)
audioEngine.startAutoplay();
updateSongZone();
