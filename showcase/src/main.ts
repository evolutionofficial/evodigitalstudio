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
import { mountIntro } from './sections/intro';
import { mountHero3D } from './sections/hero3d';
import { mountLiveConsole } from './sections/liveConsole';
import { mountFeatureShowcase } from './sections/featureShowcase';
import { mountMidiSection, mountScoreSection } from './sections/midiAndScore';
import { mountCorrectorSection } from './sections/correctorSection';
import { mountStemSection } from './sections/stemSection';
import { mountMixerRoutingSection } from './sections/mixerRoutingSection';
import { mountPluginsSection } from './sections/pluginsSection';
import { mountPadPlayground } from './sections/padPlayground';
import { mountMeteringDemo } from './sections/meteringDemo';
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
mount('mount-console', mountLiveConsole);
mount('mount-features', mountFeatureShowcase);
mount('mount-midi', mountMidiSection);
mount('mount-score', mountScoreSection);
mount('mount-corrector', mountCorrectorSection);
mount('mount-stems', mountStemSection);
mount('mount-routing', mountMixerRoutingSection);
mount('mount-plugins', mountPluginsSection);
mount('mount-pads', mountPadPlayground);
mount('mount-metering', mountMeteringDemo);
mount('mount-themes', mountThemesSection);
mount('mount-moments', mountMotionMoments);
mount('mount-cta', mountCtaSection);
mount('mount-bottom-bar', mountBottomBar);

// Global sound toggle synced with AudioWorklet state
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

// Wire global interactions
initRevealObserver();
initCustomCursor();
initMagneticButtons();
initParallax();
initEasterEgg();

// Attempt automatic looping playback of Blue Moonlite (gracefully starts on first gesture if browser blocks autoplay)
audioEngine.startAutoplay();
