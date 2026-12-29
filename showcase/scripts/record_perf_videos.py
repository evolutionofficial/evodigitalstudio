"""Record real Evo Studio Performance View videos for Lyrics & Visualizers (zero mockups)."""
import ctypes, os, pathlib, subprocess, time
import win32gui, win32con, win32process
import pyautogui

pyautogui.FAILSAFE = False
try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    pass

EXE = r"D:\EvoStudio\Evo Studio.exe"
FFMPEG = r"C:\Users\evolu\GeneratorAI\ffmpeg.exe"
BASE = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\blue-moonlite-project")
OUT_VID = pathlib.Path(r"D:\evodigitalstudio\www\evostudio-assets\video")
OUT_CHK = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\bm-shots")
OUT_VID.mkdir(parents=True, exist_ok=True)
APPDATA = pathlib.Path(os.environ["APPDATA"]) / "Evo Studio"


def list_big(pid, require_dash=True):
    hits = []
    def cb(h, _):
        if win32gui.IsWindowVisible(h):
            _, wpid = win32process.GetWindowThreadProcessId(h)
            if wpid == pid:
                t = win32gui.GetWindowText(h)
                r = win32gui.GetWindowRect(h)
                w, hh = r[2] - r[0], r[3] - r[1]
                if w >= 900 and hh >= 500 and (not require_dash or "Evo Studio -" in t):
                    hits.append((w * hh, h, t, r))
    win32gui.EnumWindows(cb, None)
    hits.sort(reverse=True)
    return hits


def client_origin(hwnd):
    cl = win32gui.GetClientRect(hwnd)
    return win32gui.ClientToScreen(hwnd, (cl[0], cl[1]))


def click_c(hwnd, cx, cy, wait=0.7):
    c0 = client_origin(hwnd)
    pyautogui.moveTo(c0[0] + cx, c0[1] + cy, duration=0.05)
    pyautogui.click(c0[0] + cx, c0[1] + cy)
    time.sleep(wait)


def record_screen(out_mp4: pathlib.Path, dur_sec: int, rect):
    x, y, r, b = rect
    w, h = r - x, b - y
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "warning",
        "-f", "gdigrab", "-framerate", "30",
        "-offset_x", str(x), "-offset_y", str(y),
        "-video_size", f"{w}x{h}",
        "-t", str(dur_sec),
        "-i", "desktop",
        "-vf", "scale=1280:720:flags=lanczos",
        "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-crf", "22", "-preset", "medium",
        "-movflags", "+faststart", "-an",
        str(out_mp4),
    ]
    return subprocess.Popen(cmd)


def main():
    subprocess.run(
        ["powershell", "-NoProfile", "-Command", 'Stop-Process -Name "Evo Studio" -Force -ErrorAction SilentlyContinue'],
        check=False,
    )
    time.sleep(0.5)
    backups = {
        fn: (APPDATA / fn).read_bytes()
        for fn in ["recent.txt", "ui-theme.txt", "layout.xml"]
        if (APPDATA / fn).exists()
    }
    (APPDATA / "ui-theme.txt").write_text("Evo Blue", encoding="utf-8")
    proc = subprocess.Popen([EXE])
    try:
        hwnd = None
        for _ in range(60):
            time.sleep(0.4)
            hits = list_big(proc.pid, True)
            if hits:
                hwnd = hits[0][1]
                break
        if not hwnd:
            print("FAIL launch")
            return
        time.sleep(2.4)
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        try:
            win32gui.SetForegroundWindow(hwnd)
        except Exception:
            pass
        time.sleep(0.4)

        click_c(hwnd, 1260, 318, wait=1.8)
        subprocess.run(
            ["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{BASE / 'BM_Perform_Lyrics.evoset'}'"],
            check=True,
        )
        time.sleep(0.25)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.3)
        pyautogui.press("enter")
        for _ in range(30):
            time.sleep(0.5)
            hits = list_big(proc.pid, True)
            if hits and ("BM_Perform_Lyrics" in hits[0][2] or "Blue Moonlite" in hits[0][2]):
                hwnd = hits[0][1]
                print("LOADED:", hits[0][2])
                break
        time.sleep(3.0)
        try:
            win32gui.SetForegroundWindow(hwnd)
        except Exception:
            pass

        # Enter Show Page -> Perform
        click_c(hwnd, 1858, 36, wait=1.4)
        click_c(hwnd, 952, 42, wait=1.8)

        # Find fullscreen Performance window
        phwnd = hwnd
        prect = (0, 0, 2560, 1440)
        for _ in range(20):
            hits = list_big(proc.pid, False)
            other = [h for h in hits if h[1] != hwnd]
            if other:
                phwnd = other[0][1]
                prect = other[0][3]
                print("PERF WINDOW:", other[0][2], prect)
                break
            time.sleep(0.25)

        try:
            win32gui.SetForegroundWindow(phwnd)
        except Exception:
            pass
        time.sleep(0.5)

        pw, ph = prect[2] - prect[0], prect[3] - prect[1]
        # Scale icon centers proportionally to actual perf window size
        sx, sy = pw / 2560.0, ph / 1440.0
        def ic(x, y): return (int(x * sx), int(y * sy))

        # 1) Record perf-lyrics.mp4 (14s) with Blue Moonlite playing & REAL Lyrics icon (276, 987) active
        click_c(phwnd, *ic(276, 987), wait=0.5)  # Lyrics icon (first icon!)
        pyautogui.press("space")
        time.sleep(0.4)
        rec1 = record_screen(OUT_VID / "perf-lyrics.mp4", 14, prect)
        time.sleep(4.0)
        # Jump to Chorus section in right sidebar (~x=2200, y=430) so real synced lyrics scroll vividly
        click_c(phwnd, *ic(2200, 430), wait=0.5)
        rec1.wait(timeout=30)
        print("RECORDED perf-lyrics.mp4", (OUT_VID / "perf-lyrics.mp4").stat().st_size, "bytes")

        # Extract verification frame
        subprocess.run([
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
            "-ss", "6", "-i", str(OUT_VID / "perf-lyrics.mp4"),
            "-vframes", "1", str(OUT_CHK / "perf-lyrics-frame.png"),
        ], check=True)
        print("EXTRACTED perf-lyrics-frame.png")
    finally:
        try:
            proc.terminate()
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        for fn, d in backups.items():
            try:
                (APPDATA / fn).write_bytes(d)
            except Exception:
                pass


if __name__ == "__main__":
    main()
