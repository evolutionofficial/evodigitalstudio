/**
 * Shared Web Audio Engine for Evo Studio Showcase.
 * - Uses the authentic `/moon/player.js` AudioWorklet (`moon-player`) for Blue Moonlite:
 *   7 beat-aligned stems (112 BPM, 20 bars / 80 beats), 5 song sections, real-time tempo &
 *   transpose, and 8 beat-synced SFX pads (Ambient, Riser, Crowd, Impact, Shaker loop, Vocal Chop, Clap, Drop).
 * - Attempts automatic playback & continuous looping on load; if blocked by browser autoplay
 *   policy, seamlessly starts on the very first user gesture anywhere on the page and loops
 *   until the user explicitly clicks Stop/Pause.
 * - Suspends/resumes cleanly on tab visibility change (only resuming if not manually stopped).
 * - Also exposes an independent Web Audio sample trigger + FFT AnalyserNode for the Pad Playground
 *   (drag-to-pitch/filter & 16-step sequencer) and the real Mixer Metering Demo.
 */

export const STEM_COUNT = 7;
export const SECTION_STARTS = [0, 16, 24, 48, 56] as const;
export const SECTION_NAMES = ['Intro', 'Verse', 'Chorus', 'Bridge', 'Outro'] as const;
export const BASE_BPM = 112;
export const TOTAL_BEATS = 80;

export interface WorkletState {
  playing: boolean;
  loading: boolean;
  stopped: boolean;
  autoplayBlocked: boolean;
  beat: number;
  bpm: number;
  key: number;
  section: number;
  queued: number | null;
  levels: number[]; // 7 real stem RMS/peak levels from AudioWorklet
  pads: number[];   // bitmask: 1=active, 2=armed
  mute: boolean[];
  solo: boolean[];
  error: string | null;
}

type Listener = (st: WorkletState) => void;

class EvoAudioEngine {
  private ctx: AudioContext | null = null;
  private worklet: AudioWorkletNode | null = null;
  private songZoneGain: GainNode | null = null;
  private zoneLevel = 0; // 0 everywhere except #live-console; fades 0..1 smoothly
  private hasAutoStarted = false;
  private masterGain: GainNode | null = null;
  private masterAnalyser: AnalyserNode | null = null;
  private analyserL: AnalyserNode | null = null;
  private analyserR: AnalyserNode | null = null;
  private pendingSong: Promise<void> | null = null;
  private loadedPads = new Map<number, Promise<void>>();
  private standaloneBuffers = new Map<string, AudioBuffer>();
  private loadingStandalone = new Map<string, Promise<AudioBuffer | null>>();
  private version = 0;
  private soundEnabled = true; // Attempts autoplay on load until user pauses/mutes
  private wasPlayingBeforeHide = false;
  private listeners = new Set<Listener>();
  private gestureAttached = false;

  private state: WorkletState = {
    playing: false,
    loading: false,
    stopped: false,
    autoplayBlocked: false,
    beat: 0,
    bpm: BASE_BPM,
    key: 0,
    section: 0,
    queued: null,
    levels: Array(STEM_COUNT).fill(0),
    pads: Array(8).fill(0),
    mute: Array(STEM_COUNT).fill(false),
    solo: Array(STEM_COUNT).fill(false),
    error: null,
  };

  private masterLevel = 0.88;
  private masterMuted = false;

  constructor() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.state.playing && !this.state.stopped) {
          this.wasPlayingBeforeHide = true;
        }
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.wasPlayingBeforeHide && !this.state.stopped && this.soundEnabled) {
        this.wasPlayingBeforeHide = false;
        this.ctx?.resume().catch(() => {});
      }
    });
  }

  onChange(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => this.listeners.delete(fn);
  }

  snapshot(): WorkletState {
    return {
      ...this.state,
      levels: this.state.levels.slice(),
      pads: this.state.pads.slice(),
      mute: this.state.mute.slice(),
      solo: this.state.solo.slice(),
    };
  }

  private emit() {
    const snap = this.snapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  get isSoundEnabled() {
    return this.soundEnabled && !this.masterMuted;
  }

  get isSongPlaying() {
    return this.state.playing;
  }

  get analyser() {
    return this.masterAnalyser;
  }

  get context() {
    return this.ctx;
  }

  getMasterGain() {
    return this.masterLevel;
  }

  getMasterMuted() {
    return this.masterMuted;
  }

  isAudible(i: number): boolean {
    const anySolo = this.state.solo.some(Boolean);
    return !this.state.mute[i] && (!anySolo || this.state.solo[i]);
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC({ sampleRate: 44100 });
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.soundEnabled && !this.masterMuted ? this.masterLevel : 0;

      this.songZoneGain = this.ctx.createGain();
      this.songZoneGain.gain.value = this.zoneLevel;
      this.songZoneGain.connect(this.masterGain);

      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -2;
      limiter.knee.value = 0;
      limiter.ratio.value = 16;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;

      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 1024;
      this.masterAnalyser.smoothingTimeConstant = 0.78;

      const splitter = this.ctx.createChannelSplitter(2);
      this.analyserL = this.ctx.createAnalyser();
      this.analyserR = this.ctx.createAnalyser();
      this.analyserL.fftSize = 512;
      this.analyserR.fftSize = 512;

      this.masterGain.connect(limiter);
      limiter.connect(this.masterAnalyser);
      this.masterAnalyser.connect(splitter);
      splitter.connect(this.analyserL, 0);
      splitter.connect(this.analyserR, 1);
      this.masterAnalyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private applyMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.soundEnabled && !this.masterMuted ? this.masterLevel : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
  }

  private applyMix() {
    const mix = Array.from({ length: STEM_COUNT }, (_, i) => (this.isAudible(i) ? 1 : 0));
    this.worklet?.port.postMessage({ mix, bpm: this.state.bpm, key: this.state.key });
  }

  private async decodeMoon(index: number): Promise<[Float32Array, Float32Array]> {
    const ctx = this.ensureContext();
    const res = await fetch(`/moon/${index}.mp3?grid=2`);
    if (!res.ok) throw new Error(`Audio ${res.status}`);
    const buf = await ctx.decodeAudioData(await res.arrayBuffer());
    const left = buf.getChannelData(0);
    const right = buf.numberOfChannels > 1 ? buf.getChannelData(1) : left.slice();
    return [left, right];
  }

  private preloadPad(i: number): Promise<void> {
    if (!this.worklet) return Promise.resolve();
    if (!this.loadedPads.has(i)) {
      const p = this.decodeMoon(i + 7)
        .then((sample) => {
          this.worklet?.port.postMessage(
            { index: i, sample },
            sample.map((x) => x.buffer),
          );
        })
        .catch((err) => {
          this.loadedPads.delete(i);
          throw err;
        });
      this.loadedPads.set(i, p);
    }
    return this.loadedPads.get(i)!;
  }

  private async loadWorkletSong(): Promise<void> {
    const ctx = this.ensureContext();
    const [, tracks] = await Promise.all([
      ctx.audioWorklet.addModule('/moon/player.js?v=2'),
      Promise.all(Array.from({ length: STEM_COUNT }, (_, i) => this.decodeMoon(i))),
    ]);
    const node = new AudioWorkletNode(ctx, 'moon-player', { outputChannelCount: [2] });
    node.port.onmessage = ({ data }) => {
      if (this.state.playing) {
        this.state.beat = data.beat ?? 0;
        let secIdx = 0;
        for (let i = SECTION_STARTS.length - 1; i >= 0; i--) {
          if (this.state.beat >= SECTION_STARTS[i]) {
            secIdx = i;
            break;
          }
        }
        this.state.section = secIdx;
        this.state.queued = data.jump == null ? null : SECTION_STARTS.indexOf(data.jump);
        if (data.levels && typeof data.levels.length === 'number') {
          this.state.levels = Array.from(data.levels as ArrayLike<number>).slice(0, STEM_COUNT);
        }
      }
      if (Array.isArray(data.pads)) {
        this.state.pads = data.pads.slice(0, 8);
      }
      this.emit();
    };
    node.connect(this.songZoneGain!);
    this.worklet = node;
    node.port.postMessage({ tracks }, tracks.flat().map((x) => x.buffer));
    // Preload all 8 beat-synced SFX pads silently in background
    for (let i = 0; i < 8; i++) this.preloadPad(i).catch(() => {});
  }

  async play(fromBeat = 0, isAuto = false): Promise<void> {
    const token = ++this.version;
    this.state.stopped = false;
    this.state.error = null;
    this.soundEnabled = true;
    this.masterMuted = false;

    try {
      const ctx = this.ensureContext();
      this.applyMasterGain();
      const resumeP = ctx.resume().catch(() => {});

      if (isAuto && ctx.state === 'suspended') {
        // Browser autoplay gate: wait briefly to see if resume succeeds without gesture
        await Promise.race([resumeP, new Promise((r) => setTimeout(r, 120))]);
        if (ctx.state === 'suspended') {
          this.state.autoplayBlocked = true;
          this.state.loading = false;
          this.emit();
          this.attachFirstGestureAutoplay();
          return;
        }
      } else {
        await resumeP;
      }

      if (token !== this.version) return;
      this.state.autoplayBlocked = false;
      this.state.loading = true;
      this.emit();

      await (this.pendingSong ??= this.loadWorkletSong());
      if (token !== this.version) return;

      this.applyMix();
      this.worklet?.port.postMessage({ start: fromBeat });
      this.state.playing = true;
      this.state.loading = false;
      this.emit();
    } catch (err) {
      if (token !== this.version) return;
      this.pendingSong = null;
      this.state.loading = false;
      this.state.playing = false;
      this.state.error = err instanceof Error ? err.message : 'Audio failed to load';
      this.emit();
    }
  }

  stop(): void {
    this.version++;
    this.state.stopped = true;
    this.state.loading = false;
    this.state.playing = false;
    this.state.autoplayBlocked = false;
    this.state.beat = 0;
    this.state.section = 0;
    this.state.queued = null;
    this.state.levels = Array(STEM_COUNT).fill(0);
    this.state.pads = Array(8).fill(0);
    this.wasPlayingBeforeHide = false;
    this.worklet?.port.postMessage({ stop: true });
    this.emit();
  }

  toggleSong(): void {
    if (this.state.playing || this.state.loading) {
      this.stop();
    } else {
      if (this.ctx && this.songZoneGain) {
        this.songZoneGain.gain.setTargetAtTime(Math.max(this.zoneLevel, 1), this.ctx.currentTime, 0.08);
      } else {
        this.zoneLevel = Math.max(this.zoneLevel, 1);
      }
      this.play(this.state.beat > 0 ? this.state.beat : 0, false);
    }
  }

  toggleSound(): boolean {
    if (this.state.playing) {
      this.stop();
      return false;
    }
    this.play(0, false);
    return true;
  }

  seekBeat(beat: number): void {
    const clamped = Math.max(0, Math.min(TOTAL_BEATS - 0.1, beat));
    if (this.state.playing && this.worklet) {
      this.worklet.port.postMessage({ start: clamped });
    } else {
      this.play(clamped, false);
    }
  }

  cueSection(index: number): void {
    const target = SECTION_STARTS[index];
    if (target == null) return;
    if (this.state.playing && this.worklet) {
      this.worklet.port.postMessage({ jump: target });
    } else {
      this.play(target, false);
    }
  }

  setBpm(next: number): void {
    this.state.bpm = Math.max(80, Math.min(148, Math.round(next)));
    this.applyMix();
    this.emit();
  }

  setKey(next: number): void {
    this.state.key = Math.max(-7, Math.min(7, Math.round(next)));
    this.applyMix();
    this.emit();
  }

  toggleMute(i: number): void {
    if (i < 0 || i >= STEM_COUNT) return;
    this.state.mute[i] = !this.state.mute[i];
    this.applyMix();
    this.emit();
  }

  toggleSolo(i: number): void {
    if (i < 0 || i >= STEM_COUNT) return;
    this.state.solo[i] = !this.state.solo[i];
    this.applyMix();
    this.emit();
  }

  resetMix(): void {
    this.state.bpm = BASE_BPM;
    this.state.key = 0;
    this.state.mute.fill(false);
    this.state.solo.fill(false);
    this.applyMix();
    this.emit();
  }

  async triggerLivePad(n: number): Promise<void> {
    if (n < 0 || n >= 8) return;
    const token = this.version;
    try {
      const ctx = this.ensureContext();
      this.applyMasterGain();
      await ctx.resume();
      if (!this.state.playing && !this.state.stopped && !this.state.loading) {
        await this.play(0, false);
      } else if (!this.pendingSong) {
        await (this.pendingSong = this.loadWorkletSong());
      }
      await this.preloadPad(n);
      if (token === this.version || this.state.playing) {
        this.worklet?.port.postMessage({ pad: n });
      }
    } catch {
      this.state.error = 'Pad failed to load';
      this.emit();
    }
  }

  setMasterGain(v: number): void {
    this.masterLevel = Math.max(0, Math.min(1.25, v));
    this.applyMasterGain();
    this.emit();
  }

  toggleMasterMute(): void {
    this.masterMuted = !this.masterMuted;
    this.applyMasterGain();
    this.emit();
  }

  /** Real stereo peaks from AnalyserNode for the Metering Demo */
  getStereoPeaks(): { left: number; right: number } {
    const read = (an: AnalyserNode | null) => {
      if (!an) return 0;
      const arr = new Float32Array(an.fftSize);
      an.getFloatTimeDomainData(arr);
      let pk = 0;
      for (let i = 0; i < arr.length; i++) {
        const a = Math.abs(arr[i]);
        if (a > pk) pk = a;
      }
      return Math.min(1, pk);
    };
    return { left: read(this.analyserL), right: read(this.analyserR) };
  }

  /** Independent Web Audio sample loader for Pad Playground (supports pitch & lowpass drag) */
  async loadSample(urlBase: string): Promise<AudioBuffer | null> {
    if (this.standaloneBuffers.has(urlBase)) return this.standaloneBuffers.get(urlBase)!;
    if (this.loadingStandalone.has(urlBase)) return this.loadingStandalone.get(urlBase)!;

    const p = (async () => {
      try {
        const ctx = this.ensureContext();
        const probe = document.createElement('audio');
        const ext = probe.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3';
        let res = await fetch(`${urlBase}${ext}`);
        if (!res.ok) res = await fetch(`${urlBase}.mp3`);
        if (!res.ok) return null;
        const buf = await ctx.decodeAudioData(await res.arrayBuffer());
        this.standaloneBuffers.set(urlBase, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.loadingStandalone.delete(urlBase);
      }
    })();
    this.loadingStandalone.set(urlBase, p);
    return p;
  }

  async triggerSample(urlBase: string, playbackRate = 1, filterHz = 18000, gain = 0.85): Promise<void> {
    this.soundEnabled = true;
    const ctx = this.ensureContext();
    this.applyMasterGain();
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    const buf = await this.loadSample(urlBase);
    if (!buf || !this.masterGain) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = Math.max(0.5, Math.min(2.0, playbackRate));

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.max(220, Math.min(20000, filterHz));
    filter.Q.value = 1.25;

    const g = ctx.createGain();
    g.gain.value = gain;

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start();
  }

  playEasterEggChime(): void {
    if (!this.soundEnabled || this.masterMuted) return;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, now + i * 0.06);
      g.gain.setValueAtTime(0.0001, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.11, now + i * 0.06 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 1.0);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 1.05);
    });
  }

  private attachFirstGestureAutoplay(): void {
    if (this.gestureAttached) return;
    this.gestureAttached = true;

    const handler = (e: Event) => {
      if (this.state.stopped || this.state.playing || this.state.loading) {
        cleanup();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope')) {
        cleanup();
        return;
      }
      if (e instanceof KeyboardEvent && (e.ctrlKey || e.metaKey || e.altKey || /^[1-8]$/.test(e.key))) {
        return;
      }
      // Always unlock AudioContext cleanly on first gesture
      const ctx = this.ensureContext();
      ctx.resume().catch(() => {});
      if (this.zoneLevel > 0.08) {
        cleanup();
        const startBeat = this.hasAutoStarted ? this.state.beat : 0;
        this.hasAutoStarted = true;
        this.play(startBeat, false);
      }
    };

    const cleanup = () => {
      document.removeEventListener('pointerdown', handler, true);
      document.removeEventListener('keydown', handler, true);
      this.gestureAttached = false;
    };

    document.addEventListener('pointerdown', handler, true);
    document.addEventListener('keydown', handler, true);
  }

  /** Smoothly fade Blue Moonlite in/out strictly inside #live-console. Starts from beat 0 on first entry. */
  setSongZoneVisibility(level: number): void {
    const target = Math.max(0, Math.min(1, level));
    this.zoneLevel = target;
    if (this.ctx && this.songZoneGain) {
      this.songZoneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.16);
    }
    if (target > 0.08 && !this.state.playing && !this.state.stopped && !this.state.loading && this.soundEnabled) {
      const startBeat = this.hasAutoStarted ? this.state.beat : 0;
      this.hasAutoStarted = true;
      this.play(startBeat, true);
    }
  }

  /** Arm first-gesture audio unlock without playing loud music at the top #intro screen. */
  startAutoplay(): void {
    this.attachFirstGestureAutoplay();
  }
}

export const audioEngine = new EvoAudioEngine();
