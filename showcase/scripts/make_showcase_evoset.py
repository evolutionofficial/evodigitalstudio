import json, pathlib

OUT = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\live\Blue Moonlite Showcase.evoset")
OUT.parent.mkdir(parents=True, exist_ok=True)

BLUE_MOON = r"D:\EvoStudio\Project Sample\Blue Moonlite.wav"
# Real sample files for audio tracks so waveforms are real & uncorrupted
SAMPLE_CLIP = r"D:\EvoStudio\Project Sample\Sample Sfx Sample Pad\Ambient.wav"
VOCAL_CLIP = r"D:\EvoStudio\Project Sample\Sample Sfx Sample Pad\Vocal Chop.wav"
CLAP_CLIP = r"D:\EvoStudio\Project Sample\Sample Sfx Sample Pad\Clap.wav"
DROP_CLIP = r"D:\EvoStudio\Project Sample\Sample Sfx Sample Pad\Drop.wav"

def clip(path, start=0, length=0):
    return {
        "path": path,
        "timelineStart": start,
        "sourceOffset": 0,
        "length": length,
        "loop": False,
        "loopLength": 0,
        "fadeInLength": 0,
        "fadeOutLength": 0,
        "fadeShape": 0,
        "fadeOutShape": -1,
        "clipGainDb": 0.0,
        "clipMute": False,
    }

def track(name, kind=0, role=0, out=-1, color=0, gain=0.0, pan=0.0, clips=None, inserts=None, cables=None):
    t = {
        "name": name,
        "kind": kind,
        "gainDb": gain,
        "pan": pan,
        "dualPan": False,
        "panR": 1.0,
        "outputTo": out,
        "linkGroup": 0,
        "cables": cables or [],
        "mute": False,
        "solo": False,
        "soloSafe": False,
        "polarityInverted": False,
        "mono": False,
        "transposeSemitones": 0.0,
        "followGlobalTranspose": True,
        "color": color,
        "clips": clips or [],
        "recordings": [],
    }
    if role != 0:
        t["role"] = role
    if inserts:
        t["inserts"] = [{"type": tp} for tp in inserts]
    return t

def cable(target, gain=-6.0, pre=False, sc=False):
    return {"target": target, "gainDb": gain, "preFader": pre, "sidechain": sc}

# Track indices:
# 0: Drums      -> out Bus (6), SC to Bass (1), FX send (7)
# 1: Bass       -> out Bus (6), Send to FX Bus (7), SC to Pad (4)  [COMPLEX BASS MULTI-CABLE]
# 2: Guitar     -> out Main (-1), Send to FX Bus (7)
# 3: Keys       -> out Main (-1), Send to FX Bus (7)
# 4: Pad        -> out Main (-1), Send to FX Bus (7)
# 5: Vocals     -> out Main (-1), Send to FX Bus (7) pre-fader, SC to Guitar (2)
# 6: Rhythm Bus (kind=1, Bus)
# 7: FX Bus     (kind=1, Bus, role=1 Fx)
tracks = [
    track(
        "Drums", kind=0, out=6, color=2, gain=-1.5, pan=0.0,
        clips=[clip(CLAP_CLIP)],
        inserts=["evofx.optowhite", "evofx.optoblack", "evofx.vca", "evofx.distortion", "evofx.filter"],
        cables=[cable(7, -10.0, False, False), cable(1, -6.0, False, True)],
    ),
    track(
        "Bass", kind=0, out=6, color=0, gain=-0.5, pan=-0.1,
        clips=[clip(DROP_CLIP)],
        inserts=["evofx.eq", "evofx.fet", "evofx.lowair", "evofx.comp"],
        cables=[cable(7, -7.5, False, False), cable(4, -9.0, False, True)],
    ),
    track(
        "Guitar", kind=0, out=-1, color=1, gain=-3.0, pan=-0.4,
        clips=[clip(BLUE_MOON)],
        inserts=["evofx.eq", "evofx.saturator", "evofx.delay"],
        cables=[cable(7, -8.0, False, False)],
    ),
    track(
        "Keys", kind=0, out=-1, color=5, gain=-4.0, pan=0.35,
        clips=[clip(SAMPLE_CLIP)],
        inserts=["evofx.eq", "evofx.modulation", "evofx.imager"],
        cables=[cable(7, -12.0, False, False)],
    ),
    track(
        "Pad", kind=0, out=-1, color=3, gain=-5.5, pan=0.25,
        clips=[clip(SAMPLE_CLIP)],
        inserts=["evofx.eq", "evofx.clarity"],
        cables=[cable(7, -9.0, False, False)],
    ),
    track(
        "Vocals", kind=0, out=-1, color=4, gain=0.0, pan=0.0,
        clips=[clip(VOCAL_CLIP)],
        inserts=["evofx.deesser", "evofx.optowhite", "evofx.reverb"],
        cables=[cable(7, -5.0, True, False), cable(2, -14.0, False, True)],
    ),
    track(
        "Rhythm Bus", kind=2, out=-1, color=6, gain=0.0, pan=0.0,
        inserts=["evofx.vca", "evofx.limiter"],
    ),
    track(
        "FX Bus", kind=2, role=1, out=-1, color=11, gain=-2.0, pan=0.0,
        inserts=["evofx.reverb", "evofx.delay"],
    ),
]

view_state = {
    "page": 1,
    "song": 0,
    "playhead": 0.0,
    "session": {
        "inspector": True,
        "editor": False,
        "console": True,
        "browser": False,
        "trackW": 240,
        "browserW": 360,
        "bottomH": 790,
        "editorHost": {"floating": False, "x": 0, "y": 0, "w": 0, "h": 0},
        "consoleHost": {"floating": False, "x": 0, "y": 0, "w": 0, "h": 0},
        "mixer": {"panel": 0, "ins": False, "outs": True, "width": 1, "hideFx": False, "scroll": 0},
        "browserTab": 0,
        "pattern": False,
        "launcher": False,
        "midiTab": False,
        "correctorTab": False,
        "arrange": {
            "heights": [], "trackH": 56, "marker": True, "signature": True, "tempo": False,
            "arranger": True, "chords": False, "lyrics": False, "automation": False,
            "snap": True, "snapMode": 1, "bars": True, "follow": True, "tool": 0,
        },
    },
    "show": {
        "inspector": True, "console": False, "browser": False, "controls": False,
        "rows": {"signature": False, "chords": True, "tempo": False, "arranger": True, "lyrics": True},
        "consoleH": 400,
        "mixer": {"panel": 0, "ins": False, "outs": True, "width": 1, "hideFx": False, "scroll": 0},
        "browserTab": 0,
    },
}

project = {
    "version": 5,
    "name": "Blue Moonlite Showcase",
    "crossfade": 3.0,
    "atEnd": 3,
    "sectionSync": 0,
    "tempoGlide": 3,
    "sortKey": 0,
    "sortDescending": False,
    "view": json.dumps(view_state),
    "songs": [
        {
            "title": "Blue Moonlite",
            "sampleRate": 44100.0,
            "loopEnabled": False,
            "loopStart": 0,
            "loopEnd": 0,
            "bpm": 112.0,
            "targetBpm": 0.0,
            "stretchMode": 0,
            "color": 0,
            "playbackMode": 0,
            "enabled": True,
            "needsSetup": False,
            "globalTranspose": 0,
            "folders": True,
            "timeSigNum": 4,
            "timeSigDen": 4,
            "key": "Am",
            "markers": [
                {"name": "Intro", "position": 0},
                {"name": "Verse", "position": 44100 * 8},
                {"name": "Chorus", "position": 44100 * 16},
                {"name": "Bridge", "position": 44100 * 28},
                {"name": "Outro", "position": 44100 * 36},
            ],
            "sections": [
                {"name": "Intro", "start": 0, "end": 44100 * 8, "mode": 0, "count": 1},
                {"name": "Verse", "start": 44100 * 8, "end": 44100 * 16, "mode": 0, "count": 1},
                {"name": "Chorus", "start": 44100 * 16, "end": 44100 * 28, "mode": 2, "count": 2},
                {"name": "Bridge", "start": 44100 * 28, "end": 44100 * 36, "mode": 0, "count": 1},
                {"name": "Outro", "start": 44100 * 36, "end": 44100 * 44, "mode": 0, "count": 1},
            ],
            "automation": [],
            "tracks": tracks,
        }
    ],
}

OUT.write_text(json.dumps(project, indent=2), encoding="utf-8")
print("Wrote:", OUT)
