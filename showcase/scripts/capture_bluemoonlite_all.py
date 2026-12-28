"""Capture fresh 1920x1080 real Blue Moonlite 7-stem views across Evo Blue, Dark Neon, and Teal Orange."""
import ctypes, os, shutil, subprocess, sys, time, pathlib
import win32gui, win32con, win32process, win32ui
from PIL import Image
import pyautogui

pyautogui.FAILSAFE = False
try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    pass

EXE = r"D:\EvoStudio\Evo Studio.exe"
BASE = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\blue-moonlite-project")
OUT = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\bm-shots")
OUT.mkdir(parents=True, exist_ok=True)

APPDATA = pathlib.Path(os.environ["APPDATA"]) / "Evo Studio"

def find_pid_windows(pid):
    hits = []
    def enum_cb(h, _):
        if win32gui.IsWindowVisible(h):
            _, wpid = win32process.GetWindowThreadProcessId(h)
            if wpid == pid:
                hits.append((h, win32gui.GetWindowText(h), win32gui.GetClassName(h), win32gui.GetWindowRect(h)))
    win32gui.EnumWindows(enum_cb, None)
    return hits

def client_offset(hwnd):
    wr = win32gui.GetWindowRect(hwnd)
    cl = win32gui.GetClientRect(hwnd)
    c0 = win32gui.ClientToScreen(hwnd, (cl[0], cl[1]))
    c1 = win32gui.ClientToScreen(hwnd, (cl[2], cl[3]))
    return wr, c0, c1

def grab(hwnd, out_path):
    wr, c0, c1 = client_offset(hwnd)
    w, h = wr[2] - wr[0], wr[3] - wr[1]
    hwnd_dc = win32gui.GetWindowDC(hwnd)
    mfc_dc = win32ui.CreateDCFromHandle(hwnd_dc)
    save_dc = mfc_dc.CreateCompatibleDC()
    bmp = win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(mfc_dc, w, h)
    save_dc.SelectObject(bmp)
    ctypes.windll.user32.PrintWindow(hwnd, save_dc.GetSafeHdc(), 2)
    info = bmp.GetInfo()
    img = Image.frombuffer("RGB", (info["bmWidth"], info["bmHeight"]), bmp.GetBitmapBits(True), "raw", "BGRX", 0, 1)
    win32gui.DeleteObject(bmp.GetHandle()); save_dc.DeleteDC(); mfc_dc.DeleteDC(); win32gui.ReleaseDC(hwnd, hwnd_dc)
    cx0, cy0 = max(0, c0[0] - wr[0]), max(0, c0[1] - wr[1])
    cx1, cy1 = min(w, c1[0] - wr[0]), min(h, c1[1] - wr[1])
    if cx1 - cx0 > 100 and cy1 - cy0 > 60:
        img = img.crop((cx0, cy0, cx1, cy1))
    img.save(out_path)
    print(f"SAVED {out_path.name} ({img.size[0]}x{img.size[1]})")

def focus(hwnd):
    try:
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        pass
    time.sleep(0.35)

def click_c(hwnd, cx, cy, ctrl=False, wait=0.45):
    _, c0, _ = client_offset(hwnd)
    if ctrl:
        pyautogui.keyDown("ctrl")
    pyautogui.moveTo(c0[0] + cx, c0[1] + cy, duration=0.04)
    pyautogui.click(c0[0] + cx, c0[1] + cy)
    if ctrl:
        pyautogui.keyUp("ctrl")
    time.sleep(wait)

def open_evoset(hwnd, pid, evoset_path, wait_sec=5.5):
    focus(hwnd)
    pyautogui.press("esc"); time.sleep(0.2)
    pyautogui.click(1250, 340); time.sleep(1.3)
    subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{evoset_path}'"], check=True)
    time.sleep(0.15); pyautogui.hotkey("ctrl", "v"); time.sleep(0.2); pyautogui.press("enter")
    time.sleep(wait_sec)
    big = [w for w in find_pid_windows(pid) if (w[3][2] - w[3][0]) >= 1000 and "Evo Studio" in w[1]]
    if big:
        hwnd = big[0][0]
    focus(hwnd)
    return hwnd

def open_via_menu(hwnd, pid, evoset_path, wait_sec=5.0):
    focus(hwnd)
    pyautogui.hotkey("ctrl", "o"); time.sleep(1.3)
    subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{evoset_path}'"], check=True)
    time.sleep(0.15); pyautogui.hotkey("ctrl", "v"); time.sleep(0.2); pyautogui.press("enter")
    time.sleep(wait_sec)
    big = [w for w in find_pid_windows(pid) if (w[3][2] - w[3][0]) >= 1000 and "Evo Studio" in w[1]]
    if big:
        hwnd = big[0][0]
    focus(hwnd)
    return hwnd

def run_theme(theme_name, slug):
    backups = {fn: (APPDATA / fn).read_bytes() for fn in ["recent.txt", "ui-theme.txt", "layout.xml"] if (APPDATA / fn).exists()}
    (APPDATA / "ui-theme.txt").write_text(theme_name, encoding="utf-8")
    proc = subprocess.Popen([EXE])
    try:
        hwnd = None
        for _ in range(60):
            time.sleep(0.4)
            big = [w for w in find_pid_windows(proc.pid) if (w[3][2] - w[3][0]) >= 1000 and "Evo Studio -" in w[1]]
            if big:
                hwnd = big[0][0]
                break
        if not hwnd:
            print(f"FAIL launching {theme_name}")
            return
        time.sleep(2.2)

        # 1. Clean 7-stem full Arrangement view (Wait extra so ALL 7 waveform peaks render!)
        hwnd = open_evoset(hwnd, proc.pid, str(BASE / "BM_Stems_Full.evoset"), wait_sec=6.5)
        grab(hwnd, OUT / f"session-{slug}.png")

        if slug == "evo-blue":
            shutil.copy2(OUT / f"session-{slug}.png", OUT / "stems-tracks.png")
            shutil.copy2(OUT / f"session-{slug}.png", OUT / "session-tempo-arranger.png")

            # Click Vocals track header (~x=330, y=220) and Ctrl+M for EvoCorrector on real Blue Moonlite Vocals!
            # Also capture Show & Performance first while clean
            # Switch to Mixer view (BM_Mixer.evoset)
            hwnd = open_via_menu(hwnd, proc.pid, str(BASE / "BM_Mixer.evoset"), wait_sec=5.5)
            click_c(hwnd, 1300, 520, wait=0.5)
            grab(hwnd, OUT / "mixer-evo-blue.png")
            shutil.copy2(OUT / "mixer-evo-blue.png", OUT / "mixer-routing-default.png")
            shutil.copy2(OUT / "mixer-evo-blue.png", OUT / "mixer-evofx-inserts.png")
            shutil.copy2(OUT / "mixer-evo-blue.png", OUT / "mixer-sends-evo-blue.png")

            # Strips in 1904x1041: 0=Vocals(~332), 1=Backing(~415), 2=Drums(~497), 3=Bass(~580), 4=Guitar(~662), 5=Piano(~745), 6=Other(~827), 7=Rhythm Bus(~910), 8=FX Bus(~992), Main(~1852)
            click_c(hwnd, 580, 892, wait=0.65)  # Bass selected -> complex 3-cable routing!
            grab(hwnd, OUT / "mixer-routing-bass.png")

            # Multi-select: Vocals(332), Drums(497), Bass(already on), Guitar(662)
            click_c(hwnd, 332, 892, ctrl=True, wait=0.35)
            click_c(hwnd, 497, 892, ctrl=True, wait=0.35)
            click_c(hwnd, 662, 892, ctrl=True, wait=0.6)
            grab(hwnd, OUT / "mixer-routing-multi.png")

            # Main selected
            click_c(hwnd, 1852, 892, wait=0.65)
            grab(hwnd, OUT / "mixer-routing-master.png")

            # Launcher & Channel Rack on real Blue Moonlite!
            click_c(hwnd, 1498, 42, wait=0.7)
            grab(hwnd, OUT / "launcher.png")
            click_c(hwnd, 1498, 42, wait=0.4)
            click_c(hwnd, 1471, 42, wait=0.7)
            grab(hwnd, OUT / "midi-channel-rack.png")

            # Automation Lanes view
            hwnd = open_via_menu(hwnd, proc.pid, str(BASE / "BM_Auto.evoset"), wait_sec=5.5)
            grab(hwnd, OUT / "session-automation-lanes.png")

            # Show Page (top-right Show icon ~x=1852, y=42)
            hwnd = open_via_menu(hwnd, proc.pid, str(BASE / "BM_Show.evoset"), wait_sec=5.5)
            grab(hwnd, OUT / "show-evo-blue.png")
            # Performance View (click Perform button at top center ~x=952, y=42)
            click_c(hwnd, 952, 42, wait=0.8)
            grab(hwnd, OUT / "performance-evo-blue.png")

        else:
            # Dark Neon & Teal Orange: Mixer & Show
            hwnd = open_via_menu(hwnd, proc.pid, str(BASE / "BM_Mixer.evoset"), wait_sec=5.5)
            click_c(hwnd, 580, 892, wait=0.55)  # Bass selected so cables shine in all 3 themes!
            grab(hwnd, OUT / f"mixer-{slug}.png")

            hwnd = open_via_menu(hwnd, proc.pid, str(BASE / "BM_Show.evoset"), wait_sec=5.0)
            grab(hwnd, OUT / f"show-{slug}.png")

    finally:
        try:
            proc.terminate()
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        for fn, data in backups.items():
            try:
                (APPDATA / fn).write_bytes(data)
            except Exception:
                pass

if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "evo-blue"
    mapping = {"evo-blue": "Evo Blue", "dark-neon": "Dark Neon", "teal-orange": "Teal Orange"}
    run_theme(mapping[which], which)
