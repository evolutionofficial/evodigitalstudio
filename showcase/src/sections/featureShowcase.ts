import { bi, escapeHtml } from '../lib/i18n';

export type FeatureCat = 'all' | 'arrange' | 'midi' | 'vocal' | 'browser' | 'live' | 'mixer';

interface Callout {
  x: number;
  y: number;
  label: { en: string; id: string };
}

interface FeatureItem {
  id: string;
  cat: Exclude<FeatureCat, 'all'>;
  title: { en: string; id: string };
  summary: { en: string; id: string };
  detail: { en: string; id: string };
  img: string;
  fallback?: string;
  callouts: Callout[];
}

export const FEATURES: FeatureItem[] = [
  // Arrangement & Editing
  {
    id: 'drag-drop',
    cat: 'arrange',
    title: { en: 'Drag & Drop Workflow', id: 'Alur Kerja Drag & Drop' },
    summary: { en: 'Drop audio files, folders, instruments, and EvoFX/VST3 plugins straight into tracks or mixer strips.', id: 'Seret file audio, folder, instrumen, dan plugin EvoFX/VST3 langsung ke track atau strip mixer.' },
    detail: { en: 'Drop multiple audio files or an entire folder onto the timeline to create aligned tracks in one undo step. Drag effects from the Browser onto mixer strips, insert racks, or directly onto clips as Event FX.', id: 'Lepas banyak berkas audio atau satu folder ke timeline untuk membuat track sejajar dalam satu langkah Undo. Seret efek dari Browser ke strip mixer, rak insert, atau langsung ke klip sebagai Event FX.' },
    img: '/evostudio-assets/captures/browser-evo-blue.webp',
    callouts: [
      { x: 89, y: 18, label: { en: 'Instruments, Effects, Files & Pool tabs', id: 'Tab Instruments, Effects, Files & Pool' } },
      { x: 46, y: 45, label: { en: 'Drop zone on timeline clips & lanes', id: 'Area lepas di klip & lajur timeline' } },
    ],
  },
  {
    id: 'integrated-tracks',
    cat: 'arrange',
    title: { en: 'Integrated Track System', id: 'Sistem Track Terpadu' },
    summary: { en: 'Tempo, Arrangement, Marker, Chord, and Lyrics tracks locked to one timeline.', id: 'Track Tempo, Arrangement, Marker, Chord, dan Lyrics terpadu dalam satu timeline.' },
    detail: { en: 'Manage gradual tempo ramps, time signature changes, arranger song sections, flag markers, detected chords, and synced lyrics lanes together above your audio and MIDI clips.', id: 'Kelola perubahan tempo bertahap, birama, bagian lagu arranger, marker bendera, chord, dan lajur lirik tersinkron tepat di atas klip audio dan MIDI.' },
    img: '/evostudio-assets/captures/session-tempo-arranger.webp',
    callouts: [
      { x: 38, y: 19.5, label: { en: 'Tempo & Signature Track', id: 'Track Tempo & Birama' } },
      { x: 56, y: 15.5, label: { en: 'Arranger Sections & Flag Markers', id: 'Section Arranger & Marker Bendera' } },
    ],
  },
  {
    id: 'section-jumping',
    cat: 'arrange',
    title: { en: 'Section Jumping & Auto Next', id: 'Section Jumping & Auto Next' },
    summary: { en: 'Switch between Intro, Verse, Chorus, Bridge, and Outro smoothly on the beat, or chain songs by order.', id: 'Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan.' },
    detail: { en: 'Drag arranger sections to reorder entire song blocks (clips, automation, markers, and tempo move together). On stage, trigger queued section jumps or set At End to Ready, Continue, or Crossfade.', id: 'Seret bagian arranger untuk memindahkan seluruh blok lagu (klip, otomasi, marker, dan tempo ikut). Di panggung, antrekan lompatan bagian atau atur At End ke Ready, Continue, atau Crossfade.' },
    img: '/evostudio-assets/captures/show-evo-blue.webp',
    callouts: [
      { x: 25, y: 12, label: { en: 'At End: Ready / Continue / Crossfade', id: 'At End: Ready / Continue / Crossfade' } },
      { x: 52, y: 18, label: { en: 'Arranger sections with Repeat / Skip', id: 'Bagian Arranger dengan Repeat / Skip' } },
    ],
  },
  {
    id: 'audio-editing',
    cat: 'arrange',
    title: { en: 'Gain Envelope, Bend & Time Stretch', id: 'Gain Envelope, Bend & Time Stretch' },
    summary: { en: 'Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and R3/R2 time stretch.', id: 'Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch R3/R2.' },
    detail: { en: 'Sculpt dynamic clip volume directly on the waveform, snap transients non-destructively with Audio Bend, Alt-drag clip edges to time-stretch, and pick Sound, Drums, Solo, or Tape stretch engines per track.', id: 'Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi klip untuk time-stretch, serta pilih mode Sound, Drums, Solo, atau Tape.' },
    img: '/evostudio-assets/captures/session-bend.webp',
    callouts: [
      { x: 42.5, y: 4.5, label: { en: 'Audio Bend & Stretch mode selector', id: 'Pemilih mode Audio Bend & Stretch' } },
      { x: 52, y: 26, label: { en: 'Clip Gain Envelope nodes', id: 'Titik Gain Envelope klip' } },
    ],
  },
  {
    id: 'event-fx',
    cat: 'arrange',
    title: { en: 'Event FX & Audio Editor', id: 'Event FX & Audio Editor' },
    summary: { en: 'Insert dedicated effects per clip with Tail, Render, and Restore — plus docked waveform editing.', id: 'Pasang efek khusus per klip lengkap dengan Tail, Render, dan Restore — plus editor waveform.' },
    detail: { en: 'Alt+drop any effect onto a clip or press Alt+F to open Event FX. Process a single slice independently without burning extra mixer tracks or duplicating files.', id: 'Alt+lepas efek apa saja ke klip atau tekan Alt+F untuk membuka Event FX. Proses satu potongan audio secara terpisah tanpa menambah track mixer.' },
    img: '/evostudio-assets/captures/jendela-event-fx.webp',
    fallback: '/evostudio-assets/captures/session-audio-editor.webp',
    callouts: [
      { x: 50, y: 40, label: { en: 'Per-clip Event FX rack', id: 'Rak Event FX per klip' } },
    ],
  },
  {
    id: 'automation-editor',
    cat: 'arrange',
    title: { en: 'Automation Editor & Lanes', id: 'Editor & Lajur Otomasi' },
    summary: { en: 'Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.', id: 'Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin.' },
    detail: { en: 'Sample-accurate automation lanes with curved Bezier ramps, expandable sub-lanes per track, and MIDI Learn mapping so every hardware move writes clean thinned curves.', id: 'Lajur otomasi presisi sampel dengan kurva Bezier, sub-lajur per track, dan MIDI Learn sehingga tiap gerakan controller terekam rapi.' },
    img: '/evostudio-assets/captures/session-automation-lanes.webp',
    callouts: [
      { x: 42, y: 21, label: { en: 'Curved Volume automation lane', id: 'Lajur otomasi Volume melengkung' } },
      { x: 20, y: 25, label: { en: 'Read / Touch / Latch / Write mode', id: 'Mode Read / Touch / Latch / Write' } },
    ],
  },
  {
    id: 'midi-fades',
    cat: 'arrange',
    title: { en: 'MIDI Track Fade In / Fade Out', id: 'Fade In / Fade Out Klip MIDI' },
    summary: { en: 'Shape smooth velocity/gain fade-in and fade-out curves right on MIDI clip corners.', id: 'Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI.' },
    detail: { en: 'Drag the upper corner handles of any MIDI clip on the timeline and right-click to pick linear, equal-power, fast, slow, or S-curve fade shapes — applied smoothly even to held notes.', id: 'Seret sudut atas klip MIDI di timeline dan klik kanan untuk memilih kurva linear, equal-power, cepat, lambat, atau S-curve — bekerja mulus bahkan pada nada panjang.' },
    img: '/evostudio-assets/captures/piano-roll-properties.webp',
    callouts: [
      { x: 32, y: 40.5, label: { en: 'Fade In / Out curve on MIDI clip', id: 'Kurva Fade In / Out di klip MIDI' } },
    ],
  },
  // MIDI
  {
    id: 'piano-roll',
    cat: 'midi',
    title: { en: 'Piano Roll & MIDI Properties', id: 'Piano Roll & Properti MIDI' },
    summary: { en: 'Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.', id: 'Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada.' },
    detail: { en: 'See modified note properties at a glance: dots mark edited properties, triangles mark Slide notes, and arrows mark Portamento transitions, paired with tabbed per-note expression lanes.', id: 'Lihat properti nada secara instan: titik menandai properti yang diubah, segitiga untuk Slide, dan panah untuk Portamento, lengkap dengan lajur ekspresi bertab.' },
    img: '/evostudio-assets/captures/piano-roll-properties.webp',
    callouts: [
      { x: 48, y: 63, label: { en: 'Slide & Portamento note markers', id: 'Penanda nada Slide & Portamento' } },
      { x: 32, y: 82.5, label: { en: 'Per-note Pan expression lane', id: 'Lajur ekspresi Pan per nada' } },
    ],
  },
  {
    id: 'portamento-action',
    cat: 'midi',
    title: { en: 'Slide & Portamento Automation', id: 'Slide & Portamento Otomatis' },
    summary: { en: 'One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.', id: 'Slide Notes Automatically dan Portamento Automatically di menu Action & Musical Functions.' },
    detail: { en: 'Transform static melodies into gliding lead lines instantly via the Action menu or right-click Musical Functions — alongside Quantize, Humanize, Stretch, Mirror, and Fill tools.', id: 'Ubah melodi statis menjadi lead meluncur instan lewat menu Action atau klik kanan Musical Functions — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill.' },
    img: '/evostudio-assets/captures/menu-action.webp',
    callouts: [
      { x: 24, y: 80, label: { en: 'Auto Slide & Auto Portamento', id: 'Auto Slide & Auto Portamento' } },
    ],
  },
  {
    id: 'midi-arp',
    cat: 'midi',
    title: { en: 'Built-in MIDI Arpeggiator', id: 'Arpeggiator MIDI Bawaan' },
    summary: { en: 'Turn chords into rhythmic arpeggios and chopped patterns right inside the Piano Roll.', id: 'Ubah akor menjadi pola arpeggio dan ritme chopper langsung di dalam Piano Roll.' },
    detail: { en: 'Open Arpeggiator (Alt+A) or Chopper (Alt+U) to preview patterns live before committing them in a single Undo step.', id: 'Buka Arpeggiator (Alt+A) atau Chopper (Alt+U) untuk pratinjau pola langsung sebelum diterapkan dalam satu langkah Undo.' },
    img: '/evostudio-assets/captures/menu-action.webp',
    callouts: [
      { x: 74, y: 82, label: { en: 'Arpeggiator (Alt+A)', id: 'Arpeggiator (Alt+A)' } },
    ],
  },
  {
    id: 'score-view',
    cat: 'midi',
    title: { en: 'Score View Notation', id: 'Notasi Score View' },
    summary: { en: 'Full staff notation with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export.', id: 'Notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF.' },
    detail: { en: 'View and edit the exact same MIDI clips as grand-staff sheet music. Drag noteheads, insert ornaments from the symbol palette, or export printable Full Score PDFs.', id: 'Lihat dan edit klip MIDI yang sama dalam bentuk partitur. Seret not, tambahkan simbol artikulasi, atau ekspor PDF Full Score siap cetak.' },
    img: '/evostudio-assets/captures/score-grand.webp',
    fallback: '/evostudio-assets/captures/piano-roll-evo-blue.webp',
    callouts: [
      { x: 45, y: 50, label: { en: 'Live grand staff engraving', id: 'Partitur notasi real-time' } },
    ],
  },
  {
    id: 'channel-rack',
    cat: 'midi',
    title: { en: 'Channel Rack (Pattern)', id: 'Channel Rack (Pattern)' },
    summary: { en: 'Step-sequenced instrument and sample rows with swing and pattern length linked to the Piano Roll.', id: 'Baris instrumen dan sampel berbasis langkah dengan swing dan panjang pola terhubung ke Piano Roll.' },
    detail: { en: 'Sketch drum grooves and synth loops fast in the floating Channel Rack panel, then drop straight into the Piano Roll for fine per-note velocity, pitch, and pan editing.', id: 'Susun groove drum dan loop synth cepat di panel Channel Rack, lalu buka langsung di Piano Roll untuk penyuntingan velocity, pitch, dan pan halus.' },
    img: '/evostudio-assets/captures/midi-channel-rack.webp',
    fallback: '/evostudio-assets/captures/piano-roll-drum.webp',
    callouts: [
      { x: 50, y: 45, label: { en: 'Pattern step rows & swing control', id: 'Baris step pattern & kontrol swing' } },
    ],
  },
  {
    id: 'chord-audio-midi',
    cat: 'midi',
    title: { en: 'Chord Track & Audio-to-MIDI', id: 'Chord Track & Audio-to-MIDI' },
    summary: { en: 'Extract Notes and Extract Drums straight from audio clips, and follow harmonies on the Chord Track.', id: 'Ekstrak nada & drum langsung dari klip audio, serta ikuti harmoni di Chord Track.' },
    detail: { en: 'Convert vocal or bass audio into editable MIDI notes using Evo MIDI (Extract Notes), detect percussive kits (Extract Drums), and display harmonic symbols across the timeline.', id: 'Ubah audio vokal atau bass menjadi not MIDI yang bisa diedit lewat Evo MIDI (Extract Notes), deteksi drum (Extract Drums), dan tampilkan simbol akor di timeline.' },
    img: '/evostudio-assets/captures/dialog-extract-notes.webp',
    callouts: [
      { x: 50, y: 45, label: { en: 'Range & pitch extraction options', id: 'Opsi rentang nada ekstraksi' } },
    ],
  },
  // Vocal & AI
  {
    id: 'evocorrector',
    cat: 'vocal',
    title: { en: 'EvoCorrector Pitch Editor', id: 'Editor Pitch EvoCorrector' },
    summary: { en: 'Integrated vocal pitch correction docked in the lower editor (Ctrl+M).', id: 'Koreksi nada vokal terintegrasi di panel editor bawah (Ctrl+M).' },
    detail: { en: 'Inspect detected pitch blobs on a musical grid, pull off-key notes smoothly to target pitch with Shift fine-drag, and persist every edit non-destructively with Undo/Redo.', id: 'Lihat kontur pitch sebagai blok nada di grid musikal, tarik nada meleset secara presisi dengan Shift fine-drag, dan simpan tiap perubahan non-destruktif.' },
    img: '/evostudio-assets/captures/corrector-after.webp',
    fallback: '/evostudio-assets/captures/session-audio-editor.webp',
    callouts: [
      { x: 48, y: 60, label: { en: 'Editable vocal pitch blobs', id: 'Blok nada vokal yang bisa diedit' } },
    ],
  },
  {
    id: 'stem-separation',
    cat: 'vocal',
    title: { en: 'AI Stem Separation (7+1 Stems)', id: 'AI Stem Separation (7+1 Stem)' },
    summary: { en: 'Offline separation into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.', id: 'Pemisahan offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental.' },
    detail: { en: 'Runs completely offline using bundled Demucs & audio-separator models with GPU acceleration (CPU fallback). Choose separate Multitrack layers or Consolidate into one track.', id: 'Berjalan sepenuhnya offline memakai model Demucs & audio-separator bawaan dengan akselerasi GPU (cadangan CPU). Pilih Multitrack atau Consolidate jadi satu track.' },
    img: '/evostudio-assets/captures/dialog-separate-stems.webp',
    callouts: [
      { x: 50, y: 38, label: { en: '7 Stems + Instrumental picker', id: 'Pemilih 7 Stem + Instrumental' } },
      { x: 46, y: 79, label: { en: 'Consolidate option', id: 'Opsi Consolidate' } },
    ],
  },
  // Lyrics & Browser
  {
    id: 'lyrics-visualizer',
    cat: 'browser',
    title: { en: 'LRCLIB Lyrics & Stage Visualizer', id: 'Lirik LRCLIB & Visualizer Panggung' },
    summary: { en: 'Fetch synced lyrics straight from LRCLIB and display them alongside live visualizers in Performance Mode.', id: 'Cari lirik tersinkron dari LRCLIB dan tampilkan bersama visualizer live di Performance Mode.' },
    detail: { en: 'Switch between Lyrics view, Aurora Bars, Quantum Orb, Harmonic Ribbon, and spectrum visuals right inside the lower-left stage panel during live shows.', id: 'Ganti tampilan antara Lirik, Aurora Bars, Quantum Orb, Harmonic Ribbon, dan spektrum tepat di panel panggung kiri bawah saat tampil live.' },
    img: '/evostudio-assets/captures/performance-evo-blue.webp',
    callouts: [
      { x: 14, y: 74, label: { en: 'Synced Lyrics & Visualizer modes', id: 'Mode Lirik Tersinkron & Visualizer' } },
    ],
  },
  {
    id: 'evonotes-evodownload',
    cat: 'browser',
    title: { en: 'Built-in Browser, EvoNotes & EvoDownload', id: 'Browser Bawaan, EvoNotes & EvoDownload' },
    summary: { en: 'Integrated file/plugin browser, per-channel chord/lyrics notepad, and WAV audio downloader.', id: 'Browser berkas/plugin terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV.' },
    detail: { en: 'Keep formatted notes and Nashville-style chord sheets pinned per channel (auto-saved in the project), search YouTube audio inside EvoDownload to import straight as WAV tracks, and drag plugins from the Browser.', id: 'Simpan catatan berformat dan lembar chord angka per channel (otomatis tersimpan), cari audio di EvoDownload untuk diimpor langsung sebagai WAV, dan seret plugin dari Browser.' },
    img: '/evostudio-assets/captures/evonotes.webp',
    fallback: '/evostudio-assets/captures/browser-evo-blue.webp',
    callouts: [
      { x: 86, y: 20, label: { en: 'Home, Instruments, Effects, Files, EvoNotes & EvoDownload', id: 'Home, Instruments, Effects, Files, EvoNotes & EvoDownload' } },
    ],
  },
  // Live & Show
  {
    id: 'launcher',
    cat: 'live',
    title: { en: 'Clip & Scene Launcher', id: 'Launcher Klip & Scene' },
    summary: { en: 'Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.', id: 'Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene.' },
    detail: { en: 'Press Tab to toggle between the linear Timeline and the Launcher matrix. Set Trigger, Gate, Toggle, Repeat, Legato, Loop, and Follow Actions per slot.', id: 'Tekan Tab untuk beralih antara Timeline linear dan matriks Launcher. Atur Trigger, Gate, Toggle, Repeat, Legato, Loop, dan Follow Actions per slot.' },
    img: '/evostudio-assets/captures/launcher.webp',
    fallback: '/evostudio-assets/captures/show-evo-blue.webp',
    callouts: [
      { x: 50, y: 45, label: { en: 'Track × Scene clip matrix', id: 'Matriks klip Track × Scene' } },
    ],
  },
  {
    id: 'show-performance',
    cat: 'live',
    title: { en: 'Live Mode, Show Page & Setlist Browser', id: 'Live Mode, Show Page & Setlist Browser' },
    summary: { en: 'Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.', id: 'Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose.' },
    detail: { en: 'Designed for zero-panic live playback: big Tap Tempo, smooth S-curve Tempo Glide (Off to 2 Bars), per-song transpose, panic button, cue mix, MIDI/keyboard learn, and live mini-mixer.', id: 'Dirancang aman untuk panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose per lagu, tombol Panic, cue mix, MIDI/keyboard learn, dan mini-mixer live.' },
    img: '/evostudio-assets/captures/show-controls.webp',
    callouts: [
      { x: 14, y: 20, label: { en: 'Setlist Browser & Folder Import', id: 'Setlist Browser & Impor Folder' } },
      { x: 56, y: 55, label: { en: 'Live Controls & Performance deck', id: 'Kontrol Live & dek Performance' } },
    ],
  },
  {
    id: 'sfx-pad',
    cat: 'live',
    title: { en: 'Tempo-Synced SFX Pad', id: 'SFX Pad Selaras Tempo' },
    summary: { en: '4 banks × 8 pads right inside Show Page & Performance View for instant stage drops, risers, and loops.', id: '4 bank × 8 pad langsung di Show Page & Performance View untuk drop, riser, dan loop panggung.' },
    detail: { en: 'Load your own stage hits (like Ambient, Clap, Crowd, Drop, Impact, Riser, Shaker, Vocal Chop) and trigger them on the beat with dedicated per-pad insert racks and live BPM syncing.', id: 'Muat sampel panggungmu sendiri (Ambient, Clap, Crowd, Drop, Impact, Riser, Shaker, Vocal Chop) dan picu tepat di ketukan dengan rak insert per pad serta sinkronisasi BPM.' },
    img: '/evostudio-assets/captures/performance-evo-blue.webp',
    callouts: [
      { x: 50, y: 76, label: { en: '4-Bank SFX Pad (Banks A–D)', id: 'SFX Pad 4 Bank (Bank A–D)' } },
      { x: 86, y: 36, label: { en: 'Quantized Song Sections', id: 'Section Lagu Terkuantisasi' } },
    ],
  },
  // Mixer & Plugins
  {
    id: 'mixer-routing-card',
    cat: 'mixer',
    title: { en: 'Advanced Mixer Routing', id: 'Routing Mixer Lanjutan' },
    summary: { en: 'Visual patch cables, Bus/FX/Aux/VCA channels, pre/post sends, dual pan, and sidechain rings.', id: 'Kabel patch visual, channel Bus/FX/Aux/VCA, send pre/post, dual pan, dan cincin sidechain.' },
    detail: { en: 'Click any strip (or Ctrl+click multiple) to illuminate live routing cables connecting track outputs, buses, FX sends, and sidechains — with zero-loop protection and smooth ducked live rewiring.', id: 'Klik strip (atau Ctrl+klik beberapa) untuk melihat kabel routing aktif yang menghubungkan output track, bus, FX send, dan sidechain dengan proteksi anti-loop.' },
    img: '/evostudio-assets/captures/mixer-routing-bass.webp',
    fallback: '/evostudio-assets/captures/mixer-sends-evo-blue.webp',
    callouts: [
      { x: 38, y: 89, label: { en: 'Live OUT → IN routing cables (Bass multi-path)', id: 'Kabel routing OUT → IN aktif (Bass multi-jalur)' } },
    ],
  },
  {
    id: 'evofx-card',
    cat: 'mixer',
    title: { en: '22 EvoFX Built-in Plugins', id: '22 Plugin Bawaan EvoFX' },
    summary: { en: 'Complete native mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb & imaging.', id: 'Suite mixing & mastering native lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb & imaging.' },
    detail: { en: 'Every EvoFX processor runs natively in Evo Studio’s low-latency audio graph with custom metallic hardware UI, preset bank, A/B comparison, and right-click Automation / MIDI Learn.', id: 'Setiap prosesor EvoFX berjalan native di graph audio latensi rendah dengan antarmuka logam kustom, bank preset, perbandingan A/B, serta klik kanan Automation / MIDI Learn.' },
    img: '/evostudio-assets/captures/evofx-eq.webp',
    callouts: [
      { x: 50, y: 40, label: { en: 'Real-time curve & analyzer display', id: 'Kurva & analyzer real-time' } },
    ],
  },
  {
    id: 'evopad-evosample',
    cat: 'mixer',
    title: { en: 'EvoPad & EvoSample', id: 'EvoPad & EvoSample' },
    summary: { en: 'Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.', id: 'Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode.' },
    detail: { en: 'Drag audio straight from the Browser onto any EvoPad cell or across the EvoSample waveform. Shape Amp/Pitch/Filter/LFO envelopes, velocity curves, choke groups, and built-in EvoFX sends.', id: 'Seret audio langsung dari Browser ke pad EvoPad atau ke gelombang EvoSample. Bentuk envelope Amp/Pitch/Filter/LFO, kurva velocity, choke group, dan send EvoFX bawaan.' },
    img: '/evostudio-assets/captures/evopad-1.webp',
    callouts: [
      { x: 28, y: 66, label: { en: '8 Banks × 16 velocity pads', id: '8 Bank × 16 pad velocity' } },
      { x: 76, y: 40, label: { en: 'LP24 Ladder Filter & ADSR', id: 'Filter LP24 Ladder & ADSR' } },
    ],
  },
  {
    id: 'multi-export',
    cat: 'mixer',
    title: { en: 'Multi Export (Mixdown & Stems)', id: 'Multi Export (Mixdown & Stem)' },
    summary: { en: 'Simultaneous WAV, M4A, and MP3 export with loudness target, marker/loop ranges, and tail control.', id: 'Ekspor WAV, M4A, dan MP3 sekaligus dengan target loudness, rentang marker/loop, dan kontrol tail.' },
    detail: { en: 'Render offline using the exact same audio graph, routing, automation, and stretch engines as real-time playback — with TPDF dither for 16-bit, 24-bit, or 32-bit float masters.', id: 'Render offline memakai graph audio, routing, otomasi, dan mesin stretch yang sama persis dengan pemutaran langsung — dengan dither TPDF untuk 16-bit, 24-bit, atau 32-bit float.' },
    img: '/evostudio-assets/captures/dialog-export-mixdown.webp',
    callouts: [
      { x: 24, y: 42, label: { en: 'Simultaneous WAV / M4A / MP3', id: 'WAV / M4A / MP3 sekaligus' } },
      { x: 78, y: 54, label: { en: 'Loudness (-14 LUFS) & true peak', id: 'Loudness (-14 LUFS) & true peak' } },
    ],
  },
];

const FILTER_CATS: { id: FeatureCat; label: { en: string; id: string } }[] = [
  { id: 'all', label: { en: 'All Features', id: 'Semua Fitur' } },
  { id: 'arrange', label: { en: 'Arrangement & Edit', id: 'Aransemen & Edit' } },
  { id: 'midi', label: { en: 'MIDI & Score', id: 'MIDI & Partitur' } },
  { id: 'vocal', label: { en: 'Vocal & AI', id: 'Vokal & AI' } },
  { id: 'browser', label: { en: 'Lyrics & Browser', id: 'Lirik & Browser' } },
  { id: 'live', label: { en: 'Live & Show', id: 'Live & Panggung' } },
  { id: 'mixer', label: { en: 'Mixer & Plugins', id: 'Mixer & Plugin' } },
];

export function mountFeatureShowcase(container: HTMLElement): void {
  container.innerHTML = `
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${bi({ en: 'Complete Feature Architecture', id: 'Arsitektur Fitur Lengkap' })}</span>
          <h2 id="features-title" class="section-title">
            ${bi({ en: 'Every Module.', id: 'Setiap Modul.' })} <strong>${bi({ en: 'Real Captures.', id: 'Tangkapan Asli.' })}</strong>
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Click any floating module card to expand its full explanation, unaltered running-app capture, and interactive callout pins pointing at the real UI controls.',
              id: 'Klik kartu modul mana saja untuk membuka penjelasan lengkap, tangkapan asli aplikasi yang berjalan, dan pin callout interaktif ke kontrol UI sesungguhnya.',
            })}
          </p>
        </div>

        <div class="feature-filters reveal" role="tablist" aria-label="Filter features by category">
          ${FILTER_CATS.map(
            (c, i) => `
            <button type="button" role="tab" class="filter-pill ${i === 0 ? 'is-active' : ''}" aria-selected="${i === 0}" data-feat-cat="${c.id}">
              ${bi(c.label)}
            </button>
          `,
          ).join('')}
        </div>

        <div class="feature-grid reveal" id="feature-grid">
          ${FEATURES.map(
            (f, i) => `
            <button type="button" class="module-card" data-feat-idx="${i}" data-cat="${f.cat}" aria-label="${escapeHtml(f.title.en)}">
              <div class="module-thumb">
                <img
                  src="${f.img}"
                  alt="${escapeHtml(f.title.en)} capture"
                  loading="lazy"
                  decoding="async"
                  ${f.fallback ? `onerror="this.src='${f.fallback}'"` : ''}
                />
                <span class="module-cat">${f.cat.toUpperCase()}</span>
              </div>
              <div class="module-body">
                <h3>${bi(f.title)}</h3>
                <p>${bi(f.summary)}</p>
                <span class="module-cta">${bi({ en: 'Inspect module →', id: 'Lihat modul →' })}</span>
              </div>
            </button>
          `,
          ).join('')}
        </div>
      </div>

      <!-- Accessible Expanded Feature Modal with Animated Callouts -->
      <dialog id="feature-dialog" class="evo-dialog feat-dialog" aria-labelledby="feat-dlg-title">
        <div class="dialog-panel">
          <div class="dialog-head">
            <div>
              <span class="eyebrow" id="feat-dlg-cat">FEATURE</span>
              <h3 id="feat-dlg-title"></h3>
            </div>
            <div class="dialog-head-actions">
              <button type="button" class="btn-ghost" id="feat-toggle-pins" aria-pressed="true">
                ${bi({ en: 'Callouts: ON', id: 'Callout: ON' })}
              </button>
              <button type="button" class="dialog-close" id="feat-dlg-close" aria-label="Close feature dialog">✕</button>
            </div>
          </div>

          <div class="feat-dlg-stage capture-frame">
            <img id="feat-dlg-img" src="" alt="" />
            <div class="callout-layer" id="feat-dlg-pins"></div>
          </div>

          <p class="dialog-desc" id="feat-dlg-desc"></p>
          <ul class="feat-callout-legend" id="feat-dlg-legend"></ul>

          <div class="dialog-nav">
            <button type="button" class="btn-ghost" id="feat-prev">← ${bi({ en: 'Previous', id: 'Sebelumnya' })}</button>
            <span id="feat-counter" class="dialog-counter">1 / ${FEATURES.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${bi({ en: 'Next', id: 'Berikutnya' })} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;

  const cards = Array.from(container.querySelectorAll<HTMLButtonElement>('.module-card'));
  const filters = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-feat-cat]'));
  const dialog = container.querySelector<HTMLDialogElement>('#feature-dialog');
  const dImg = container.querySelector<HTMLImageElement>('#feat-dlg-img');
  const dTitle = container.querySelector<HTMLElement>('#feat-dlg-title');
  const dCat = container.querySelector<HTMLElement>('#feat-dlg-cat');
  const dDesc = container.querySelector<HTMLElement>('#feat-dlg-desc');
  const dPins = container.querySelector<HTMLElement>('#feat-dlg-pins');
  const dLegend = container.querySelector<HTMLElement>('#feat-dlg-legend');
  const dCounter = container.querySelector<HTMLElement>('#feat-counter');
  const togglePinsBtn = container.querySelector<HTMLButtonElement>('#feat-toggle-pins');

  let activeIdx = 0;
  let pinsOn = true;

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.featCat || 'all';
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      cards.forEach((card) => {
        card.hidden = cat !== 'all' && card.dataset.cat !== cat;
      });
    });
  });

  const openAt = (idx: number) => {
    activeIdx = (idx + FEATURES.length) % FEATURES.length;
    const f = FEATURES[activeIdx];
    if (dImg) {
      dImg.onerror = f.fallback ? () => { dImg.src = f.fallback!; } : null;
      dImg.src = f.img;
      dImg.alt = `${f.title.en} real capture`;
    }
    if (dTitle) dTitle.innerHTML = bi(f.title);
    if (dCat) dCat.textContent = `MODULE // ${f.cat.toUpperCase()}`;
    if (dDesc) dDesc.innerHTML = bi(f.detail);
    if (dCounter) dCounter.textContent = `${activeIdx + 1} / ${FEATURES.length}`;
    if (dPins) {
      dPins.innerHTML = f.callouts
        .map(
          (c, i) => `
          <div class="co-pin" style="left:${c.x}%; top:${c.y}%; animation-delay:${i * 120}ms">
            <span class="co-num">${i + 1}</span>
            <span class="co-tag">${bi(c.label)}</span>
          </div>
        `,
        )
        .join('');
      dPins.hidden = !pinsOn;
    }
    if (dLegend) {
      dLegend.innerHTML = f.callouts
        .map((c, i) => `<li><span class="leg-num">${i + 1}</span>${bi(c.label)}</li>`)
        .join('');
    }
    if (dialog && !dialog.open) dialog.showModal();
  };

  togglePinsBtn?.addEventListener('click', () => {
    pinsOn = !pinsOn;
    togglePinsBtn.setAttribute('aria-pressed', String(pinsOn));
    togglePinsBtn.innerHTML = pinsOn
      ? bi({ en: 'Callouts: ON', id: 'Callout: ON' })
      : bi({ en: 'Callouts: OFF', id: 'Callout: OFF' });
    if (dPins) dPins.hidden = !pinsOn;
  });

  cards.forEach((c, i) => c.addEventListener('click', () => openAt(i)));
  container.querySelector('#feat-dlg-close')?.addEventListener('click', () => dialog?.close());
  container.querySelector('#feat-prev')?.addEventListener('click', () => openAt(activeIdx - 1));
  container.querySelector('#feat-next')?.addEventListener('click', () => openAt(activeIdx + 1));
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') openAt(activeIdx + 1);
    else if (e.key === 'ArrowLeft') openAt(activeIdx - 1);
  });
}
