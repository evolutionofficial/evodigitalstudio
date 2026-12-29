"""
Optimize fresh raw Evo Studio captures -> lossless/near-lossless WebP (ZERO retouching).
Computes SHA-256 of every raw PNG and PSNR vs decoded WebP output, logging everything
into showcase/capture-manifest.json.
"""
import datetime, hashlib, json, math, pathlib, sys
import numpy as np
from PIL import Image

RAW = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw")
OUT = pathlib.Path(r"D:\evodigitalstudio\www\evostudio-assets\captures")
MANIFEST = pathlib.Path(r"D:\evodigitalstudio\showcase\capture-manifest.json")
OUT.mkdir(parents=True, exist_ok=True)

# Map logical output name -> (relative path inside captures-raw, theme, method, view label)
SOURCES = {
    # Themes (identical colorful 7-stem Blue Moonlite scene across all 3 native themes)
    "session-evo-blue":       ("bm-shots/session-evo-blue.png", "Evo Blue", "live-window", "Session / Arrangement View (7-Stem Blue Moonlite)"),
    "session-dark-neon":      ("bm-shots/session-dark-neon.png", "Dark Neon", "live-window", "Session / Arrangement View (7-Stem Blue Moonlite)"),
    "session-teal-orange":    ("bm-shots/session-teal-orange.png", "Teal Orange", "live-window", "Session / Arrangement View (7-Stem Blue Moonlite)"),
    "mixer-evo-blue":         ("bm-shots/mixer-evo-blue.png", "Evo Blue", "live-window", "Mixer Console (7-Stem Blue Moonlite)"),
    "mixer-dark-neon":        ("bm-shots/mixer-dark-neon.png", "Dark Neon", "live-window", "Mixer Console (7-Stem Blue Moonlite)"),
    "mixer-teal-orange":      ("bm-shots/mixer-teal-orange.png", "Teal Orange", "live-window", "Mixer Console (7-Stem Blue Moonlite)"),
    "mixer-sends-evo-blue":   ("bm-shots/mixer-sends-evo-blue.png", "Evo Blue", "live-window", "Mixer Console Sends (7-Stem Blue Moonlite)"),
    "show-evo-blue":          ("bm-shots/show-evo-blue.png", "Evo Blue", "live-window", "Show Page (7-Stem Blue Moonlite)"),
    "show-dark-neon":         ("bm-shots/show-dark-neon.png", "Dark Neon", "live-window", "Show Page (7-Stem Blue Moonlite)"),
    "show-teal-orange":       ("bm-shots/show-teal-orange.png", "Teal Orange", "live-window", "Show Page (7-Stem Blue Moonlite)"),
    "show-controls":          ("bm-shots/show-controls.png", "Evo Blue", "live-window", "Show Page Controls (7-Stem Blue Moonlite)"),
    "performance-evo-blue":   ("bm-shots/performance-evo-blue.png", "Evo Blue", "live-window", "Performance View (7-Stem Blue Moonlite)"),

    # Arrangement & Editing (real 7-stem Blue Moonlite)
    "session-tempo-arranger":   ("bm-shots/session-tempo-arranger.png", "Evo Blue", "live-window", "Tempo & Arranger Track (Blue Moonlite)"),
    "session-automation":       ("bm-shots/session-automation-lanes.png", "Evo Blue", "live-window", "Automation View (Blue Moonlite)"),
    "session-automation-lanes": ("bm-shots/session-automation-lanes.png", "Evo Blue", "live-window", "Automation Lanes (Blue Moonlite)"),
    "session-bend":             ("bm-shots/session-bend.png", "Evo Blue", "live-window", "Audio Bend & Gain Envelope (Blue Moonlite)"),
    "session-tall":             ("bm-shots/session-evo-blue.png", "Evo Blue", "live-window", "Tall Track View (Blue Moonlite)"),
    "session-audio-editor":     ("bm-shots/session-audio-editor.png", "Evo Blue", "live-window", "Audio Editor (Blue Moonlite Backing Vocals)"),
    "browser-evo-blue":         ("bm-shots/browser-evo-blue.png", "Evo Blue", "live-window", "Built-in Browser (Blue Moonlite)"),

    # MIDI & Score (real Blue Moonlite Synth Lead + 7 stems)
    "piano-roll-evo-blue":      ("bm-shots/piano-roll-evo-blue.png", "Evo Blue", "live-window", "Piano Roll (Blue Moonlite)"),
    "piano-roll-properties":    ("bm-shots/piano-roll-properties.png", "Evo Blue", "live-window", "Piano Roll w/ Slide, Porta & Pan (Blue Moonlite)"),
    "piano-roll-drum":          ("bm-shots/piano-roll-drum.png", "Evo Blue", "live-window", "Drum Editor Mode (Blue Moonlite)"),
    "menu-note":                ("tour-evo-blue/dialog/41-menu-nada.png", "Evo Blue", "--shots-ui", "Note Right-Click Menu"),
    "menu-action":              ("tour-evo-blue/dialog/42-menu-action.png", "Evo Blue", "--shots-ui", "Action Menu (Slide/Porta/Arp)"),
    "score-grand":              ("bm-shots/score-grand.png", "Evo Blue", "live-window", "Score View (Blue Moonlite Synth Lead)"),
    "score-symbols":            ("selftest-score/score-simbol.png", "Evo Blue", "--ui-selftest w", "Score View Symbols"),
    "score-page":               ("selftest-score/score-halaman.png", "Evo Blue", "--ui-selftest w", "Score View Full Page"),

    # EvoCorrector (real Blue Moonlite Vocals Chorus)
    "corrector-before":         ("bm-shots/corrector-before.png", "Evo Blue", "live-window", "EvoCorrector Note Tab (Blue Moonlite Vocals)"),
    "corrector-after":          ("bm-shots/corrector-after.png", "Evo Blue", "live-window", "EvoCorrector Auto Tab (Blue Moonlite Vocals)"),

    # EvoNotes
    "evonotes":                 ("selftest-notes/chord-angka.png", "Evo Blue", "--ui-selftest o", "EvoNotes Chord Sheet"),

    # Dialogs & Windows
    "dialog-separate-stems":    ("bm-shots/dialog-separate-stems.png", "Evo Blue", "live-window", "Separate Stems Dialog (All 7 Stems Selected)"),
    "dialog-extract-notes":     ("tour-evo-blue/dialog/25-Extract-Notes.png", "Evo Blue", "--shots-ui", "Extract Notes (Audio-to-MIDI)"),
    "dialog-extract-drums":     ("tour-evo-blue/dialog/26-Extract-Drums.png", "Evo Blue", "--shots-ui", "Extract Drums (Audio-to-MIDI)"),
    "dialog-export-mixdown":    ("tour-evo-blue/dialog/01-Export-Mixdown.png", "Evo Blue", "--shots-ui", "Multi Export Mixdown Dialog"),
    "dialog-export-stems":      ("tour-evo-blue/dialog/02-Export-Stems.png", "Evo Blue", "--shots-ui", "Export Stems Dialog"),
    "jendela-event-fx":         ("tour-evo-blue/dialog/jendela-event-fx.png", "Evo Blue", "--shots-ui", "Event FX Window"),
    "jendela-channel-editor":   ("tour-evo-blue/dialog/jendela-channel-editor.png", "Evo Blue", "--shots-ui", "Channel Editor Window"),
    "jendela-cue-mix":          ("tour-evo-blue/dialog/jendela-cue-mix.png", "Evo Blue", "--shots-ui", "Cue Mix Window"),

    # EvoPad & EvoSample
    "evopad-1":                 ("tour-evo-blue/sampler/evopad-1.png", "Evo Blue", "--shots-ui", "EvoPad Main"),
    "evosample-1":              ("tour-evo-blue/sampler/evosample-1.png", "Evo Blue", "--shots-ui", "EvoSample Main"),

    # Mixer Routing Cables (real Blue Moonlite)
    "mixer-cables-base":        ("bm-shots/mixer-routing-bass.png", "Evo Blue", "live-window", "Mixer Routing Cables (Blue Moonlite Bass)"),
    "mixer-cables-master":      ("bm-shots/mixer-routing-master.png", "Evo Blue", "live-window", "Mixer Routing Cables (Blue Moonlite Master)"),

    # Live Captures (real colorful 7-stem Blue Moonlite project)
    "mixer-routing-default":    ("bm-shots/mixer-routing-default.png", "Evo Blue", "live-window", "Mixer Routing Default (Blue Moonlite)"),
    "mixer-routing-bass":       ("bm-shots/mixer-routing-bass.png", "Evo Blue", "live-window", "Mixer Routing Bass Multi-Path (Blue Moonlite)"),
    "mixer-routing-multi":      ("bm-shots/mixer-routing-multi.png", "Evo Blue", "live-window", "Mixer Routing Multi-Selected (Blue Moonlite)"),
    "mixer-routing-master":     ("bm-shots/mixer-routing-master.png", "Evo Blue", "live-window", "Mixer Routing Master (Blue Moonlite)"),
    "mixer-evofx-inserts":      ("bm-shots/mixer-evofx-inserts.png", "Evo Blue", "live-window", "Mixer w/ EvoFX Inserts (Blue Moonlite)"),
    "midi-note-properties":     ("live/midi-note-properties.png", "Evo Blue", "live-window", "Note Properties Dialog"),
    "midi-arpeggiator":         ("live/midi-arpeggiator.png", "Evo Blue", "live-window", "Built-in MIDI Arpeggiator"),
    "midi-channel-rack":        ("bm-shots/midi-channel-rack.png", "Evo Blue", "live-window", "Channel Rack (Blue Moonlite)"),
    "launcher":                 ("bm-shots/launcher.png", "Evo Blue", "live-window", "Clip & Scene Launcher (Blue Moonlite)"),
    "evodownload":              ("live/evodownload.png", "Evo Blue", "live-window", "EvoDownload Tab"),
    "stems-tracks":             ("bm-shots/stems-tracks.png", "Evo Blue", "live-window", "Separated 7-Stem Tracks (Blue Moonlite)"),
}

# All 22 EvoFX plugin panels
EVOFX_17 = [
    "eq", "multiband", "imager", "delay", "reverb", "saturator", "limiter", "fet",
    "clarity", "comp", "gate", "deesser", "transient", "waveshaper", "lowair", "vinyl", "modulation"
]
for fx in EVOFX_17:
    SOURCES[f"evofx-{fx}"] = (f"tour-evo-blue/dialog/efek-evofx.{fx}.png", "Evo Blue", "--shots-ui", f"EvoFX {fx}")

EVOFX_5 = ["optowhite", "optoblack", "vca", "distortion", "filter"]
for fx in EVOFX_5:
    SOURCES[f"evofx-{fx}"] = (f"live/evofx-{fx}.png", "Evo Blue", "live-window", f"EvoFX {fx}")

def sha256(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def calc_psnr(a: Image.Image, b: Image.Image) -> float:
    arr_a = np.asarray(a.convert("RGB"), dtype=np.float64)
    arr_b = np.asarray(b.convert("RGB"), dtype=np.float64)
    mse = float(np.mean((arr_a - arr_b) ** 2))
    if mse == 0.0:
        return 999.0
    return 10.0 * math.log10((255.0 ** 2) / mse)

def main():
    today = datetime.date.today().isoformat()
    entries = []
    captured = 0
    missing = 0
    low_psnr = []

    for slug, (rel, theme, method, view) in SOURCES.items():
        src = RAW / rel
        if not src.exists():
            entries.append({
                "slug": slug,
                "file": None,
                "rawFile": rel,
                "view": view,
                "theme": theme,
                "method": method,
                "date": today,
                "status": "MISSING",
            })
            missing += 1
            continue

        dst = OUT / f"{slug}.webp"
        raw_img = Image.open(src).convert("RGB")
        # Lossless / near-lossless WebP only — zero retouching, zero resizing, zero recoloring
        raw_img.save(dst, "WEBP", quality=92, method=6)
        dec_img = Image.open(dst).convert("RGB")
        psnr = calc_psnr(raw_img, dec_img)
        if psnr < 38.0:
            # Retry lossless for razor-sharp pixel-exact UI captures
            raw_img.save(dst, "WEBP", lossless=True, method=6)
            dec_img = Image.open(dst).convert("RGB")
            psnr = calc_psnr(raw_img, dec_img)
        if psnr < 38.0:
            low_psnr.append((slug, psnr))

        entries.append({
            "slug": slug,
            "file": f"www/evostudio-assets/captures/{slug}.webp",
            "rawFile": rel,
            "view": view,
            "theme": theme,
            "width": raw_img.width,
            "height": raw_img.height,
            "rawBytes": src.stat().st_size,
            "webpBytes": dst.stat().st_size,
            "sha256Raw": sha256(src),
            "psnrVsRaw": round(psnr, 2),
            "method": method,
            "date": today,
            "status": "CAPTURED",
        })
        captured += 1

    MANIFEST.write_text(json.dumps({
        "generatedAt": today,
        "sourceExe": r"D:\EvoStudio\Evo Studio.exe",
        "capturedCount": captured,
        "missingCount": missing,
        "captures": entries,
    }, indent=2), encoding="utf-8")

    print(f"PROCESSED: {captured} CAPTURED, {missing} MISSING, {len(low_psnr)} LOW PSNR")
    if low_psnr:
        print("LOW PSNR:", low_psnr)
        sys.exit(1)

if __name__ == "__main__":
    main()
