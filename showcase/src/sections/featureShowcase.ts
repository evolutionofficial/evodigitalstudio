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
    summary: { en: 'Move from inspiration to sound in seconds — drag audio, folders, and plugins straight onto any track.', id: 'Ubah ide menjadi suara dalam hitungan detik — seret audio, folder, dan plugin langsung ke track mana pun.' },
    detail: { en: 'Bring entire multitrack stems onto the timeline in one drop, place instruments where you need them, or drop effects straight onto a single clip as Event FX.', id: 'Bawa seluruh stem multitrack ke timeline sekaligus, susun instrumen tanpa ribet, atau jatuhkan efek tepat ke satu klip sebagai Event FX.' },
    img: '/evostudio-assets/captures/browser-evo-blue.webp',
    callouts: [
      { x: 89, y: 18, label: { en: 'Instruments, Effects, Files & Pool tabs', id: 'Tab Instruments, Effects, Files & Pool' } },
      { x: 46, y: 45, label: { en: 'Drop zone on timeline clips & lanes', id: 'Area lepas di klip & lajur timeline' } },
    ],
  },
  {
    id: 'integrated-tracks',
    cat: 'arrange',
    title: { en: 'Chord Track, Arranger & Tempo System', id: 'Chord Track, Arranger & Sistem Tempo' },
    summary: { en: 'Chord Track harmony lanes, draggable Arranger blocks, Tempo ramps, Markers, and Signature changes locked together.', id: 'Lajur harmoni Chord Track, blok Arranger yang bisa digeser, perubahan Tempo, Marker, dan Birama menyatu di atas timeline.' },
    detail: { en: 'Keep your entire song structure clear and adaptable: view chord progressions across the Chord Track, reorder full Intro/Verse/Chorus blocks on the Arranger Track (moving audio, MIDI, markers, and automation together), and shape effortless tempo transitions.', id: 'Jaga struktur lagu tetap rapi dan fleksibel: pantau progresi akor di Chord Track, urutkan ulang blok Intro/Verse/Chorus langsung di Arranger Track (audio, MIDI, marker, dan otomasi ikut berpindah), serta bentuk transisi tempo dengan presisi.' },
    img: '/evostudio-assets/captures/session-tempo-arranger.webp',
    callouts: [
      { x: 38, y: 19.5, label: { en: 'Tempo & Signature Track', id: 'Track Tempo & Birama' } },
      { x: 56, y: 15.5, label: { en: 'Chord & Arranger Sections + Flag Markers', id: 'Section Chord & Arranger + Marker Bendera' } },
    ],
  },
  {
    id: 'section-jumping',
    cat: 'arrange',
    title: { en: 'Section Jumping & Auto Next', id: 'Section Jumping & Auto Next' },
    summary: { en: 'Jump between Intro, Verse, Chorus, Bridge, and Outro cleanly on the beat, or chain songs automatically.', id: 'Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan.' },
    detail: { en: 'Stay flexible during live worship, concerts, or rehearsals. Queue section jumps quantized to the bar and choose Ready, Continue, or Crossfade when each song finishes.', id: 'Tetap fleksibel di panggung konser, ibadah, maupun latihan. Antrekan lompatan bagian tepat di awal bar dan pilih Ready, Continue, atau Crossfade di akhir lagu.' },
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
    summary: { en: 'Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and high-fidelity time stretch.', id: 'Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch berkualitas tinggi.' },
    detail: { en: 'Sculpt dynamic clip volume directly on the waveform, tighten transients non-destructively with Audio Bend, Alt-drag edges to stretch, and match the ideal stretch mode per track.', id: 'Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi untuk time-stretch, dan pilih mode stretch paling pas untuk tiap track.' },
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
    summary: { en: 'Dedicated per-clip effects with Tail, Render, and Restore — plus a full waveform Audio Editor.', id: 'Efek khusus per klip lengkap dengan Tail, Render, dan Restore — ditambah editor waveform presisi.' },
    detail: { en: 'Process one vocal phrase, snare fill, or guitar swell independently without creating extra mixer tracks or duplicating audio files.', id: 'Proses satu frasa vokal, fill snare, atau swell gitar secara terpisah tanpa memenuhi mixer atau menggandakan file audio.' },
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
    detail: { en: 'Sculpt evolving mixes with curved Bezier ramps, expandable sub-lanes per track, and effortless MIDI Learn control.', id: 'Bangun dinamika mix yang hidup dengan kurva Bezier halus, sub-lajur terpisah per track, dan kontrol MIDI Learn yang praktis.' },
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
    summary: { en: 'Shape smooth velocity and gain fade curves right on any MIDI clip corner.', id: 'Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI.' },
    detail: { en: 'Pick linear, equal-power, fast, slow, or S-curve fades right on the timeline — applied smoothly even across long held chords and pads.', id: 'Pilih kurva linear, equal-power, cepat, lambat, atau S-curve langsung di timeline — bekerja mulus bahkan pada akor dan pad panjang.' },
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
    detail: { en: 'Spot expressive edits instantly with crisp markers — triangles for Slide glides, arrows for Portamento transitions, and tabbed expression lanes right underneath.', id: 'Kenali ekspresi tiap nada seketika: segitiga untuk luncuran Slide, panah untuk transisi Portamento, dan lajur ekspresi bertab tepat di bawahnya.' },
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
    summary: { en: 'One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.', id: 'Slide Notes Automatically dan Portamento Automatically langsung di menu Action & Musical Functions.' },
    detail: { en: 'Turn static melodies into soaring, vocal-like synth leads in one click — paired with Quantize, Humanize, Stretch, Mirror, and Fill.', id: 'Ubah melodi biasa menjadi lead ekspresif dalam satu klik — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill.' },
    img: '/evostudio-assets/captures/menu-action.webp',
    callouts: [
      { x: 24, y: 80, label: { en: 'Auto Slide & Auto Portamento', id: 'Auto Slide & Auto Portamento' } },
    ],
  },
  {
    id: 'midi-arp',
    cat: 'midi',
    title: { en: 'Built-in MIDI Arpeggiator', id: 'Arpeggiator MIDI Bawaan' },
    summary: { en: 'Turn simple chords into rhythmic arpeggios and chopped patterns inside the Piano Roll.', id: 'Ubah akor sederhana menjadi pola arpeggio dan chopper ritmis langsung di dalam Piano Roll.' },
    detail: { en: 'Preview creative variations live with Arpeggiator and Chopper before committing your favorite groove in a single step.', id: 'Pratinjau variasi ritme secara langsung lewat Arpeggiator dan Chopper sebelum menerapkannya ke aransemen.' },
    img: '/evostudio-assets/captures/menu-action.webp',
    callouts: [
      { x: 74, y: 82, label: { en: 'Arpeggiator (Alt+A)', id: 'Arpeggiator (Alt+A)' } },
    ],
  },
  {
    id: 'score-view',
    cat: 'midi',
    title: { en: 'Score View Notation', id: 'Notasi Score View' },
    summary: { en: 'Grand-staff sheet music with articulations, slurs, dynamics, pedal marks, and printable PDF export.', id: 'Partitur notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, dan ekspor PDF siap cetak.' },
    detail: { en: 'Read, refine, and print the exact same MIDI performance as crisp sheet music without exporting to external notation software.', id: 'Baca, rapikan, dan cetak permainan MIDI yang sama menjadi partitur rapi tanpa berpindah ke aplikasi lain.' },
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
    summary: { en: 'Fast step-sequenced pattern rows with Swing linked directly to the Piano Roll.', id: 'Baris step sequencer cepat dengan Swing yang terhubung langsung ke Piano Roll.' },
    detail: { en: 'Sketch tight drum grooves and synth loops effortlessly in the floating Channel Rack, then dive into the Piano Roll for expressive finishing touches.', id: 'Susun groove drum dan loop synth secepat kilat di Channel Rack, lalu lanjutkan sentuhan ekspresi di Piano Roll.' },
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
    summary: { en: 'Extract playable notes and drum patterns straight from audio, and follow harmonies on the Chord Track.', id: 'Ekstrak not dan pola drum langsung dari audio, serta ikuti harmoni di Chord Track.' },
    detail: { en: 'Turn humming, bass lines, or live drum recordings into editable MIDI parts while keeping harmonic symbols crystal clear along the timeline.', id: 'Ubah vokal, bass, atau rekaman drum menjadi part MIDI yang bisa diedit sambil menjaga simbol akor tetap jelas sepanjang lagu.' },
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
    summary: { en: 'Studio-grade vocal pitch editing built straight into your timeline.', id: 'Koreksi nada vokal kelas studio langsung di dalam timeline.' },
    detail: { en: 'Shape pitch, drift, vibrato, and formant note by note or dial in musical Auto tuning in seconds — keeping every vocal performance natural and expressive.', id: 'Bentuk pitch, drift, vibrato, dan formant nada demi nada atau gunakan mode Auto cepat dalam hitungan detik — menjaga karakter vokal tetap alami dan penuh emosi.' },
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
    summary: { en: 'Split any full mix offline into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.', id: 'Pisahkan lagu utuh secara offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental.' },
    detail: { en: 'Turn any finished song into isolated stems for live backing tracks, remixes, or focused rehearsals — GPU-accelerated offline with Multitrack or single-track Consolidate options.', id: 'Ubah lagu jadi menjadi lajur stem terpisah untuk backing track panggung, remix, maupun latihan band — cepat dan offline dengan akselerasi GPU, lengkap dengan mode Multitrack atau Consolidate.' },
    img: '/evostudio-assets/captures/dialog-separate-stems.webp',
    callouts: [
      { x: 50, y: 38, label: { en: '7 Stems + Instrumental picker', id: 'Pemilih 7 Stem + Instrumental' } },
      { x: 46, y: 79, label: { en: 'Consolidate option', id: 'Opsi Consolidate' } },
    ],
  },
  // Browser & Notes
  {
    id: 'stage-visualizer',
    cat: 'live',
    title: { en: 'Integrated Stage Visualizer', id: 'Visualizer Panggung Terpadu' },
    summary: { en: 'Dynamic Aurora Bars, Quantum Orb, Harmonic Ribbon, and Spectrum visuals built into Performance Mode.', id: 'Visualizer dinamis Aurora Bars, Quantum Orb, Harmonic Ribbon, dan Spektrum langsung di Performance Mode.' },
    detail: { en: 'Give your live show visual energy that reacts to every beat, paired right alongside our dedicated LRCLIB Lyrics view below.', id: 'Hadirkan energi visual panggung yang bereaksi di setiap ketukan, berdampingan mulus dengan tampilan lirik LRCLIB khusus.' },
    img: '/evostudio-assets/captures/performance-evo-blue.webp',
    callouts: [
      { x: 14, y: 74, label: { en: 'Live Stage Visualizer modes', id: 'Mode Visualizer Panggung Live' } },
    ],
  },
  {
    id: 'evonotes-evodownload',
    cat: 'browser',
    title: { en: 'Built-in Browser, EvoNotes & EvoDownload', id: 'Browser Bawaan, EvoNotes & EvoDownload' },
    summary: { en: 'All-in-one asset browser, per-channel chord/lyrics notes, and integrated WAV audio downloader.', id: 'Browser aset terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV terintegrasi.' },
    detail: { en: 'Keep Nashville chord charts and performance cues pinned to every song while importing reference tracks and dragging plugins without ever leaving Evo Studio.', id: 'Simpan lembar chord angka dan catatan panggung di setiap lagu sambil mengimpor audio referensi dan menyeret plugin tanpa keluar dari Evo Studio.' },
    img: '/evostudio-assets/captures/evonotes.webp',
    fallback: '/evostudio-assets/captures/browser-evo-blue.webp',
    callouts: [
      { x: 86, y: 20, label: { en: 'Instruments, Effects, Files, EvoNotes & EvoDownload', id: 'Instruments, Effects, Files, EvoNotes & EvoDownload' } },
    ],
  },
  // Live & Show
  {
    id: 'launcher',
    cat: 'live',
    title: { en: 'Clip & Scene Launcher', id: 'Launcher Klip & Scene' },
    summary: { en: 'Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.', id: 'Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene.' },
    detail: { en: 'Flip instantly between linear song arranging and spontaneous live jamming with quantized clips, loops, and automated Follow Actions.', id: 'Berpindah instan antara penyusunan lagu linear dan jamming live dengan klip terkuantisasi, loop, dan Follow Actions otomatis.' },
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
    detail: { en: 'Built for stress-free stage execution: oversized Tap Tempo, smooth S-curve Tempo Glide, instant song transpose, Panic button, cue mix, and live mini-mixer.', id: 'Dirancang tenang dan aman di atas panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose instan, tombol Panic, cue mix, dan mini-mixer live.' },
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
    summary: { en: '4 banks × 8 pads inside Show Page & Performance View for instant drops, risers, and crowd hits.', id: '4 bank × 8 pad di Show Page & Performance View untuk drop, riser, dan efek panggung instan.' },
    detail: { en: 'Keep your signature stage cues locked to the beat across every song, complete with dedicated per-pad FX slots and live BPM sync.', id: 'Jaga seluruh efek panggung andalanmu selalu tepat di ketukan di setiap lagu, lengkap dengan slot efek per pad dan sinkronisasi BPM otomatis.' },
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
    summary: { en: 'Visual patch cables, Bus/FX/Aux/VCA routing, pre/post sends, dual pan, and clear sidechain paths.', id: 'Kabel patch visual, routing Bus/FX/Aux/VCA, send pre/post, dual pan, dan jalur sidechain yang jernih.' },
    detail: { en: 'Instantly see how every track feeds buses, parallel FX chains, and dynamic sidechains — keeping even massive mixes organized and effortless to adjust.', id: 'Lihat seketika bagaimana setiap track mengalir ke bus, rantai FX paralel, dan sidechain dinamis — membuat mix besar tetap rapi dan mudah dikendalikan.' },
    img: '/evostudio-assets/captures/mixer-routing-bass.webp',
    fallback: '/evostudio-assets/captures/mixer-sends-evo-blue.webp',
    callouts: [
      { x: 38, y: 89, label: { en: 'Visual OUT → IN routing cables', id: 'Kabel routing visual OUT → IN' } },
    ],
  },
  {
    id: 'evofx-card',
    cat: 'mixer',
    title: { en: '22 EvoFX Built-in Plugins', id: '22 Plugin Bawaan EvoFX' },
    summary: { en: 'A complete mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb, and imaging.', id: 'Suite mixing & mastering lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb, dan imaging.' },
    detail: { en: 'Sculpt polished, release-ready mixes out of the box with cohesive low-latency processors, preset banks, A/B comparison, and instant automation control.', id: 'Hasilkan mix siap rilis langsung dari dalam Evo Studio dengan prosesor latensi rendah, bank preset, perbandingan A/B, dan kontrol otomasi instan.' },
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
    detail: { en: 'Build custom kits in seconds with multi-layer velocity pads, ladder filters, envelopes, choke groups, and built-in FX sends.', id: 'Bangun kit drum dan instrumen sampler kustom dalam hitungan detik lengkap dengan filter ladder, envelope, choke group, dan send FX bawaan.' },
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
    summary: { en: 'Deliver WAV, M4A, and MP3 simultaneously with loudness targeting, loop ranges, and clean reverb tails.', id: 'Ekspor WAV, M4A, dan MP3 sekaligus lengkap dengan target loudness, rentang loop, dan ekor reverb yang utuh.' },
    detail: { en: 'Render streaming-ready masters and complete stem packages in a single pass, matching your live mix with precision dithering and consistent headroom.', id: 'Render master siap rilis dan paket stem lengkap hanya dalam sekali klik, selaras persis dengan mix langsung lengkap dengan presisi dither dan headroom konsisten.' },
    img: '/evostudio-assets/captures/dialog-export-mixdown.webp',
    callouts: [
      { x: 24, y: 42, label: { en: 'Simultaneous WAV / M4A / MP3', id: 'WAV / M4A / MP3 sekaligus' } },
      { x: 78, y: 54, label: { en: 'Loudness (-14 LUFS) & true peak', id: 'Loudness (-14 LUFS) & true peak' } },
    ],
  },
];

const FILTER_CATS: { id: FeatureCat; label: { en: string; id: string } }[] = [
  { id: 'all', label: { en: 'All Modules', id: 'Semua Modul' } },
  { id: 'arrange', label: { en: 'Arrangement & Edit', id: 'Aransemen & Edit' } },
  { id: 'midi', label: { en: 'MIDI & Score', id: 'MIDI & Partitur' } },
  { id: 'vocal', label: { en: 'Vocal & AI', id: 'Vokal & AI' } },
  { id: 'browser', label: { en: 'Browser & Notes', id: 'Browser & Catatan' } },
  { id: 'live', label: { en: 'Live & Visuals', id: 'Live & Visual' } },
  { id: 'mixer', label: { en: 'Mixer & Plugins', id: 'Mixer & Plugin' } },
];

export function mountFeatureShowcase(container: HTMLElement): void {
  const catCount = (id: FeatureCat) =>
    id === 'all' ? FEATURES.length : FEATURES.filter((f) => f.cat === id).length;

  container.innerHTML = `
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head is-centered" data-slide="center">
          <span class="eyebrow">${bi({ en: 'Complete Studio Architecture', id: 'Arsitektur Studio Lengkap' })}</span>
          <h2 id="features-title" class="section-title">
            ${bi({ en: 'Every Tool.', id: 'Semua Alat.' })} <strong>${bi({ en: 'One Unified Studio.', id: 'Satu Studio Utuh.' })}</strong>
          </h2>
          <p class="section-lead">
            ${bi({
              en: 'Slide left or right through the 3D studio deck — from arranging ideas and sculpting vocals to commanding live stages, every module moves together seamlessly.',
              id: 'Geser kiri atau kanan dek 3D di bawah ini — dari merangkai ide dan menyempurnakan vokal hingga mengendalikan panggung live, setiap modul bergerak selaras.',
            })}
          </p>
        </div>

        <div class="feature-filters is-centered" role="tablist" aria-label="Filter features by category">
          ${FILTER_CATS.map(
            (c, i) => `
            <button type="button" role="tab" class="filter-pill ${i === 0 ? 'is-active' : ''}" aria-selected="${i === 0}" data-feat-cat="${c.id}">
              ${bi(c.label)} <span class="pill-count">(${catCount(c.id)})</span>
            </button>
          `,
          ).join('')}
        </div>

        <!-- True 3D Perspective Coverflow Stage -->
        <div class="cf-stage-wrap" data-slide="center">
          <button type="button" class="cf-nav prev" id="cf-prev" aria-label="Previous module">‹</button>
          <div class="cf-viewport" id="cf-viewport" tabindex="0" aria-roledescription="carousel" aria-label="Evo Studio modules 3D coverflow">
            <div class="cf-track" id="cf-track"></div>
          </div>
          <button type="button" class="cf-nav next" id="cf-next" aria-label="Next module">›</button>
        </div>

        <!-- Active Module Info Bar underneath Coverflow -->
        <div class="cf-info-bar feat-spotlight" id="feat-spotlight" data-slide="center">
          <div class="cf-info-main">
            <div class="feat-spot-meta">
              <span class="eyebrow" id="feat-spot-cat">ARRANGE</span>
              <span class="feat-spot-count" id="feat-spot-count">01 / ${String(FEATURES.length).padStart(2, '0')}</span>
            </div>
            <h3 id="feat-spot-title">${bi(FEATURES[0].title)}</h3>
            <p id="feat-spot-desc">${bi(FEATURES[0].detail)}</p>
            <ul class="feat-callout-legend" id="feat-spot-legend"></ul>
          </div>
          <div class="cf-info-actions">
            <button type="button" class="btn-ghost" id="feat-spot-pins-btn" aria-pressed="false">${bi({ en: 'Callouts', id: 'Pin Info' })}</button>
            <button type="button" class="btn-primary" id="feat-spot-expand">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>${bi({ en: 'Fullscreen', id: 'Layar Penuh' })}</span>
            </button>
          </div>
        </div>
        <p class="cf-hint">${bi({ en: 'Drag or swipe left/right · Click side panels · Use arrow keys', id: 'Seret atau geser kiri/kanan · Klik panel samping · Gunakan tombol panah' })}</p>
      </div>

      <!-- Accessible Fullscreen Lightbox Modal -->
      <dialog id="feature-dialog" class="evo-dialog feat-dialog" aria-labelledby="feat-dlg-title">
        <div class="dialog-panel">
          <div class="dialog-head">
            <div>
              <span class="eyebrow" id="feat-dlg-cat">MODULE</span>
              <h3 id="feat-dlg-title"></h3>
            </div>
            <div class="dialog-head-actions">
              <button type="button" class="btn-ghost" id="feat-toggle-pins" aria-pressed="false">
                ${bi({ en: 'Callouts: OFF', id: 'Callout: OFF' })}
              </button>
              <button type="button" class="dialog-close" id="feat-dlg-close" aria-label="Close">✕</button>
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

  const cfTrack = container.querySelector<HTMLElement>('#cf-track');
  const cfViewport = container.querySelector<HTMLElement>('#cf-viewport');
  const filters = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-feat-cat]'));

  const sCat = container.querySelector<HTMLElement>('#feat-spot-cat');
  const sCount = container.querySelector<HTMLElement>('#feat-spot-count');
  const sTitle = container.querySelector<HTMLElement>('#feat-spot-title');
  const sDesc = container.querySelector<HTMLElement>('#feat-spot-desc');
  const sLegend = container.querySelector<HTMLElement>('#feat-spot-legend');

  const dialog = container.querySelector<HTMLDialogElement>('#feature-dialog');
  const dImg = container.querySelector<HTMLImageElement>('#feat-dlg-img');
  const dTitle = container.querySelector<HTMLElement>('#feat-dlg-title');
  const dCat = container.querySelector<HTMLElement>('#feat-dlg-cat');
  const dDesc = container.querySelector<HTMLElement>('#feat-dlg-desc');
  const dPins = container.querySelector<HTMLElement>('#feat-dlg-pins');
  const dLegend = container.querySelector<HTMLElement>('#feat-dlg-legend');
  const dCounter = container.querySelector<HTMLElement>('#feat-counter');
  const togglePinsBtn = container.querySelector<HTMLButtonElement>('#feat-toggle-pins');
  const spotPinsBtn = container.querySelector<HTMLButtonElement>('#feat-spot-pins-btn');

  let activeCat: FeatureCat = 'all';
  let visibleList: FeatureItem[] = FEATURES.slice();
  let activePos = 0;
  let pinsOn = false;
  let cardEls: HTMLElement[] = [];

  const renderPins = (el: HTMLElement | null, callouts: Callout[]) => {
    if (!el) return;
    el.innerHTML = callouts
      .map(
        (c, i) => `
        <div class="co-pin" style="left:${c.x}%; top:${c.y}%; animation-delay:${i * 100}ms">
          <span class="co-num">${i + 1}</span>
          <span class="co-tag">${bi(c.label)}</span>
        </div>
      `,
      )
      .join('');
    el.hidden = !pinsOn;
  };

  const applyPositions = (dragDeltaPx = 0) => {
    const n = cardEls.length;
    if (!n) return;
    const vw = cfViewport?.clientWidth || 1000;
    const stepX = vw < 680 ? 52 : 56; // % of card width
    cardEls.forEach((el, i) => {
      let off = i - activePos;
      if (n > 2) {
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
      }
      const abs = Math.abs(off);
      const isCenter = off === 0;
      const pinsLayer = el.querySelector<HTMLElement>('.callout-layer');
      if (pinsLayer) pinsLayer.hidden = !(isCenter && pinsOn);

      if (abs > 2) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        el.style.zIndex = '0';
        el.style.transform = `translate3d(${off > 0 ? 110 : -110}%, -50%, -320px) rotateY(${off > 0 ? -42 : 42}deg) scale(0.58)`;
        el.classList.remove('is-active');
        return;
      }
      const dragShift = dragDeltaPx * 0.22;
      const tx = off * stepX + dragShift * 0.14;
      const tz = isCenter ? 0 : abs === 1 ? -130 : -250;
      const ry = Math.max(-42, Math.min(42, -off * 25 + dragDeltaPx * 0.04));
      const sc = isCenter ? 1 : abs === 1 ? 0.82 : 0.66;
      const op = isCenter ? 1 : abs === 1 ? 0.66 : 0.34;
      el.style.opacity = String(op);
      el.style.pointerEvents = 'auto';
      el.style.zIndex = String(10 - abs);
      el.style.transform = `translate3d(calc(-50% + ${tx}%), -50%, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      el.classList.toggle('is-active', isCenter);
      el.setAttribute('aria-hidden', String(abs > 2));
    });
  };

  const updateInfo = () => {
    const f = visibleList[activePos];
    if (!f) return;
    if (sCat) sCat.textContent = f.cat.toUpperCase();
    if (sCount) sCount.textContent = `${String(activePos + 1).padStart(2, '0')} / ${String(visibleList.length).padStart(2, '0')}`;
    if (sTitle) sTitle.innerHTML = bi(f.title);
    if (sDesc) sDesc.innerHTML = bi(f.detail);
    if (sLegend) {
      sLegend.innerHTML = f.callouts
        .map((c, i) => `<li><span class="leg-num">${i + 1}</span>${bi(c.label)}</li>`)
        .join('');
    }
  };

  const goTo = (nextPos: number) => {
    if (!visibleList.length) return;
    activePos = (nextPos + visibleList.length) % visibleList.length;
    applyPositions(0);
    updateInfo();
  };

  const rebuildDeck = () => {
    if (!cfTrack) return;
    visibleList = activeCat === 'all' ? FEATURES.slice() : FEATURES.filter((f) => f.cat === activeCat);
    activePos = 0;
    cfTrack.innerHTML = visibleList
      .map(
        (f, i) => `
        <article class="cf-card" data-cf-idx="${i}" role="group" aria-label="${escapeHtml(f.title.en)}">
          <div class="cf-card-media capture-frame">
            <img
              src="${f.img}"
              alt="${escapeHtml(f.title.en)}"
              loading="lazy"
              decoding="async"
              draggable="false"
              ${f.fallback ? `onerror="this.src='${f.fallback}'"` : ''}
            />
            <span class="module-cat">${f.cat.toUpperCase()}</span>
            <div class="callout-layer" ${!pinsOn ? 'hidden' : ''}>
              ${f.callouts
                .map(
                  (c, ci) => `
                  <div class="co-pin" style="left:${c.x}%; top:${c.y}%">
                    <span class="co-num">${ci + 1}</span>
                    <span class="co-tag">${bi(c.label)}</span>
                  </div>
                `,
                )
                .join('')}
            </div>
          </div>
          <div class="cf-card-caption">
            <strong>${bi(f.title)}</strong>
          </div>
        </article>
      `,
      )
      .join('');
    cardEls = Array.from(cfTrack.querySelectorAll<HTMLElement>('.cf-card'));
    cardEls.forEach((el, idx) => {
      el.addEventListener('click', () => {
        if (wasDragged) return;
        if (idx === activePos) {
          openModal();
        } else {
          goTo(idx);
        }
      });
    });
    applyPositions(0);
    updateInfo();
  };

  const syncModal = () => {
    const f = visibleList[activePos];
    if (!f) return;
    if (dImg) {
      dImg.onerror = f.fallback ? () => { dImg.src = f.fallback!; } : null;
      dImg.src = f.img;
      dImg.alt = f.title.en;
    }
    if (dTitle) dTitle.innerHTML = bi(f.title);
    if (dCat) dCat.textContent = `MODULE // ${f.cat.toUpperCase()}`;
    if (dDesc) dDesc.innerHTML = bi(f.detail);
    if (dCounter) dCounter.textContent = `${activePos + 1} / ${visibleList.length}`;
    renderPins(dPins, f.callouts);
    if (dLegend) {
      dLegend.innerHTML = f.callouts
        .map((c, i) => `<li><span class="leg-num">${i + 1}</span>${bi(c.label)}</li>`)
        .join('');
    }
  };

  const openModal = () => {
    syncModal();
    if (dialog && !dialog.open) dialog.showModal();
  };

  // Drag / Swipe pointer support
  let dragging = false;
  let wasDragged = false;
  let startX = 0;
  let deltaX = 0;

  cfViewport?.addEventListener('pointerdown', (e) => {
    dragging = true;
    wasDragged = false;
    startX = e.clientX;
    deltaX = 0;
    cfTrack?.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    deltaX = e.clientX - startX;
    if (Math.abs(deltaX) > 10) wasDragged = true;
    applyPositions(deltaX);
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    cfTrack?.classList.remove('is-dragging');
    if (deltaX < -55) goTo(activePos + 1);
    else if (deltaX > 55) goTo(activePos - 1);
    else applyPositions(0);
    setTimeout(() => { wasDragged = false; }, 60);
  });

  cfViewport?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(activePos + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(activePos - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(); }
  });

  window.addEventListener('resize', () => applyPositions(0), { passive: true });

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = (btn.dataset.featCat as FeatureCat) || 'all';
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      rebuildDeck();
    });
  });

  container.querySelector('#cf-prev')?.addEventListener('click', () => goTo(activePos - 1));
  container.querySelector('#cf-next')?.addEventListener('click', () => goTo(activePos + 1));
  container.querySelector('#feat-spot-expand')?.addEventListener('click', openModal);

  const syncPinsUI = () => {
    togglePinsBtn?.setAttribute('aria-pressed', String(pinsOn));
    if (togglePinsBtn) {
      togglePinsBtn.innerHTML = pinsOn
        ? bi({ en: 'Callouts: ON', id: 'Callout: ON' })
        : bi({ en: 'Callouts: OFF', id: 'Callout: OFF' });
    }
    spotPinsBtn?.setAttribute('aria-pressed', String(pinsOn));
    if (spotPinsBtn) spotPinsBtn.classList.toggle('is-active', pinsOn);
    if (dPins) dPins.hidden = !pinsOn;
    applyPositions(0);
  };
  togglePinsBtn?.addEventListener('click', () => { pinsOn = !pinsOn; syncPinsUI(); });
  spotPinsBtn?.addEventListener('click', () => { pinsOn = !pinsOn; syncPinsUI(); });

  container.querySelector('#feat-dlg-close')?.addEventListener('click', () => dialog?.close());
  container.querySelector('#feat-prev')?.addEventListener('click', () => { goTo(activePos - 1); syncModal(); });
  container.querySelector('#feat-next')?.addEventListener('click', () => { goTo(activePos + 1); syncModal(); });
  dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { goTo(activePos + 1); syncModal(); }
    else if (e.key === 'ArrowLeft') { goTo(activePos - 1); syncModal(); }
  });

  rebuildDeck();
  syncPinsUI();
}
