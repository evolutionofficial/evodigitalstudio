"""Build authentic, rich 7-stem Blue Moonlite.evoset project for real Evo Studio captures."""
import json, pathlib

BASE = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\blue-moonlite-project")
STEMS = BASE / "Stems"
OUT = BASE / "Blue Moonlite.evoset"
BASE.mkdir(parents=True, exist_ok=True)

SR = 44100
# 20 bars at 112 BPM (4/4) = 80 beats = 42.857s -> 1,890,000 samples
BAR_SMP = int(round(SR * 4 * 60 / 112.0))  # 94,500 samples per bar

def clip(path, start=0, length=0, gain=0.0, envelope=None):
    c = {
        "path": str(path),
        "timelineStart": start,
        "sourceOffset": 0,
        "length": length,
        "loop": False,
        "loopLength": 0,
        "fadeInLength": 0,
        "fadeOutLength": 0,
        "fadeShape": 0,
        "fadeOutShape": -1,
        "clipGainDb": gain,
        "clipMute": False,
    }
    if envelope:
        c["envelope"] = [{"t": int(t), "v": float(v)} for t, v in envelope]
    return c

def track(name, kind=0, role=0, out=-1, color=0, gain=0.0, pan=0.0, clips=None, inserts=None, cables=None, folder=-1):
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
    if folder >= 0:
        t["folder"] = folder
    if inserts:
        t["inserts"] = [{"type": tp} for tp in inserts]
    return t

def cable(target, gain=-6.0, pre=False, sc=False):
    return {"target": target, "gainDb": gain, "preFader": pre, "sidechain": sc}

# Check automation schema from selftest-corrector or shots-base later; standard Evo AutoLane:
def auto_lane(kind, track_idx, points, sub=0, mode=1):
    param_id = (kind << 24) | (track_idx << 8) | sub
    return {
        "param": param_id,
        "mode": mode,
        "points": [{"t": int(t), "v": float(v)} for t, v in points],
    }

# Real Blue Moonlite 7-stem tracks + MIDI Synth Lead + Rhythm Bus + FX Bus
# 0: Vocals (color 7 red/coral -> amber)
# 1: Backing Vocals (color 3 magenta/pink)
# 2: Drums (color 2 green) -> out Rhythm Bus (8), SC -> Bass (3), Send -> FX Bus (9)
# 3: Bass (color 0 blue) -> out Rhythm Bus (8), Send -> FX Bus (9), SC -> Guitar (4)  [COMPLEX BASS ROUTING!]
# 4: Guitar (color 1 orange) -> out Main (-1), Send -> FX Bus (9) + Gain Envelope!
# 5: Piano (color 5 purple) -> out Main (-1), Send -> FX Bus (9)
# 6: Other (color 11 teal) -> out Main (-1), Send -> FX Bus (9)
# 7: Synth Lead (MIDI Instrument track, color 4 lime/yellow) -> rich MIDI clip!
# 8: Rhythm Bus (TrackKind::Bus = 2)
# 9: FX Bus (TrackKind::Bus = 2, role=1 Fx)
tracks = [
    track(
        "Vocals", kind=0, out=-1, color=0xffd0762f, gain=0.0, pan=0.0,
        clips=[clip(STEMS / "Blue Moonlite - Vocals.wav")],
        inserts=["evofx.deesser", "evofx.optowhite", "evofx.reverb"],
        cables=[cable(9, -6.0, True, False), cable(4, -13.0, False, True)],
    ),
    track(
        "Backing Vocals", kind=0, out=-1, color=0xffb43f9c, gain=-3.0, pan=0.0,
        clips=[clip(STEMS / "Blue Moonlite - Backing Vocals.wav")],
        inserts=["evofx.eq", "evofx.comp", "evofx.imager"],
        cables=[cable(9, -8.5, False, False)],
    ),
    track(
        "Drums", kind=0, out=8, color=0xff35a374, gain=-1.0, pan=0.0,
        clips=[clip(STEMS / "Blue Moonlite - Drums.wav")],
        inserts=["evofx.vca", "evofx.transient"],
        cables=[cable(9, -11.0, False, False), cable(3, -6.5, False, True)],
    ),
    track(
        "Bass", kind=0, out=8, color=0xff2f6fd6, gain=-0.5, pan=-0.05,
        clips=[clip(STEMS / "Blue Moonlite - Bass.wav")],
        inserts=["evofx.eq", "evofx.fet", "evofx.lowair", "evofx.comp"],
        cables=[cable(9, -7.5, False, False), cable(4, -9.5, False, True)],
    ),
    track(
        "Guitar", kind=0, out=-1, color=0xffa9b21f, gain=-2.0, pan=-0.35,
        clips=[clip(STEMS / "Blue Moonlite - Guitar.wav")],
        inserts=["evofx.eq", "evofx.saturator", "evofx.delay"],
        cables=[cable(9, -8.0, False, False)],
    ),
    track(
        "Piano", kind=0, out=-1, color=0xff7a48d6, gain=-2.5, pan=0.3,
        clips=[clip(STEMS / "Blue Moonlite - Piano.wav")],
        inserts=["evofx.eq", "evofx.clarity", "evofx.modulation"],
        cables=[cable(9, -10.5, False, False)],
    ),
    track(
        "Other", kind=0, out=-1, color=0xff2a93c4, gain=-3.5, pan=0.2,
        clips=[clip(STEMS / "Blue Moonlite - Other.wav")],
        inserts=["evofx.eq", "evofx.filter"],
        cables=[cable(9, -9.0, False, False)],
    ),
    track(
        "Rhythm Bus", kind=2, out=-1, color=0xff2b2d31, gain=0.0, pan=0.0,
        inserts=["evofx.vca", "evofx.limiter"],
    ),
    track(
        "FX Bus", kind=2, role=1, out=-1, color=0xff2b2d31, gain=-2.0, pan=0.0,
        inserts=["evofx.reverb", "evofx.delay"],
    ),
]

# Note: track 7 is now Rhythm Bus, track 8 is FX Bus — fix target indices!
for t in tracks:
    if t["outputTo"] == 8:
        t["outputTo"] = 7
    for c in t["cables"]:
        if c["target"] == 9:
            c["target"] = 8

def make_view(page=1, console=False, bottom_h=430, track_h=78, tempo=False, arranger=True, automation=False, browser=False, controls=False, inspector=False):
    return json.dumps({
        "page": page,
        "song": 0,
        "playhead": 0.0,
        "session": {
            "inspector": inspector,
            "editor": False,
            "console": console,
            "browser": browser,
            "trackW": 240,
            "browserW": 360,
            "bottomH": bottom_h,
            "editorHost": {"floating": False, "x": 0, "y": 0, "w": 0, "h": 0},
            "consoleHost": {"floating": False, "x": 0, "y": 0, "w": 0, "h": 0},
            "mixer": {"panel": 0, "ins": False, "outs": True, "width": 1, "hideFx": False, "scroll": 0},
            "browserTab": 0,
            "pattern": False,
            "launcher": False,
            "midiTab": False,
            "correctorTab": False,
            "arrange": {
                "heights": [], "trackH": track_h, "marker": True, "signature": True, "tempo": tempo,
                "arranger": arranger, "chords": False, "lyrics": False, "automation": automation,
                "snap": True, "snapMode": 1, "bars": True, "follow": True, "tool": 0,
            },
        },
        "show": {
            "inspector": True, "console": False, "browser": False, "controls": controls,
            "rows": {"signature": False, "chords": True, "tempo": False, "arranger": True, "lyrics": True},
            "consoleH": 400,
            "mixer": {"panel": 0, "ins": False, "outs": True, "width": 1, "hideFx": False, "scroll": 0},
            "browserTab": 0,
        },
    })

def build_project(out_path: pathlib.Path, **view_kw):
    project = {
        "version": 5,
        "name": "Blue Moonlite",
        "crossfade": 3.0,
        "atEnd": 3,
        "sectionSync": 0,
        "tempoGlide": 3,
        "sortKey": 0,
        "sortDescending": False,
        "view": make_view(**view_kw),
        "songs": [
            {
                "title": "Blue Moonlite",
                "sampleRate": float(SR),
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
                    {"name": "Verse", "position": BAR_SMP * 4},
                    {"name": "Chorus", "position": BAR_SMP * 6},
                    {"name": "Bridge", "position": BAR_SMP * 12},
                    {"name": "Outro", "position": BAR_SMP * 14},
                ],
                "sections": [
                    {"name": "Intro", "start": 0, "end": BAR_SMP * 4, "mode": 0, "count": 1},
                    {"name": "Verse", "start": BAR_SMP * 4, "end": BAR_SMP * 6, "mode": 0, "count": 1},
                    {"name": "Chorus", "start": BAR_SMP * 6, "end": BAR_SMP * 12, "mode": 2, "count": 2},
                    {"name": "Bridge", "start": BAR_SMP * 12, "end": BAR_SMP * 14, "mode": 0, "count": 1},
                    {"name": "Outro", "start": BAR_SMP * 14, "end": BAR_SMP * 20, "mode": 0, "count": 1},
                ],
                "automation": [
                    # Curved Volume Automation on Vocals (AutoKind::Gain = 1)
                    auto_lane(1, 0, [
                        (0, -14.0),
                        (BAR_SMP * 2, -2.0),
                        (BAR_SMP * 6, 0.0),
                        (BAR_SMP * 12, -4.5),
                        (BAR_SMP * 16, 0.5),
                        (BAR_SMP * 19, -12.0),
                    ]),
                    # Volume Automation on Guitar
                    auto_lane(1, 4, [
                        (0, -8.0),
                        (BAR_SMP * 4, -2.5),
                        (BAR_SMP * 8, 0.0),
                        (BAR_SMP * 14, -6.0),
                    ]),
                ],
                "tracks": tracks,
            }
        ],
    }
    out_path.write_text(json.dumps(project, indent=2), encoding="utf-8")
    print("WROTE", out_path.name)

# Variant A: Clean full 7-stem Arrangement view (NO console, all 7 varied dynamic waveforms clearly framed!)
build_project(BASE / "BM_Stems_Full.evoset", page=1, console=False, track_h=92, tempo=True, arranger=True, automation=False, inspector=True)
# Variant B: Session + Console (all 7 stems + Rhythm Bus + FX Bus + EvoFX inserts + Routing!)
build_project(BASE / "BM_Mixer.evoset", page=1, console=True, bottom_h=560, track_h=60, tempo=False, arranger=True, automation=False, inspector=True)
# Variant C: Show Page (with Blue Moonlite!)
build_project(BASE / "BM_Show.evoset", page=2, console=False, controls=False, inspector=True)
# Variant D: Automation Lanes View
build_project(BASE / "BM_Auto.evoset", page=1, console=False, track_h=88, tempo=True, arranger=True, automation=True, inspector=True)
