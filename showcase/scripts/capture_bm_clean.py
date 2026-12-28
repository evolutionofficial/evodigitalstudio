"""Deterministic fresh-launch captures of colorful 7-stem Blue Moonlite across all 3 themes."""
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

def find_main(pid):
    hits = []
    def enum_cb(h, _):
        if win32gui.IsWindowVisible(h):
            _, wpid = win32process.GetWindowThreadProcessId(h)
            if wpid == pid:
                t = win32gui.GetWindowText(h)
                r = win32gui.GetWindowRect(h)
                if (r[2] - r[0]) >= 1000 and "Evo Studio -" in t:
                    hits.append((h, t, r))
    win32gui.EnumWindows(enum_cb, None)
    return hits[0][0] if hits else None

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

def click_c(hwnd, cx, cy, ctrl=False, wait=0.5):
    _, c0, _ = client_offset(hwnd)
    if ctrl:
        pyautogui.keyDown("ctrl")
    pyautogui.moveTo(c0[0] + cx, c0[1] + cy, duration=0.04)
    pyautogui.click(c0[0] + cx, c0[1] + cy)
    if ctrl:
        pyautogui.keyUp("ctrl")
    time.sleep(wait)

def run_job(theme, evoset_name, wait_sec, callback):
    subprocess.run(["powershell", "-NoProfile", "-Command", 'Stop-Process -Name "Evo Studio" -Force -ErrorAction SilentlyContinue'], check=False)
    time.sleep(0.5)
    backups = {fn: (APPDATA / fn).read_bytes() for fn in ["recent.txt", "ui-theme.txt", "layout.xml"] if (APPDATA / fn).exists()}
    (APPDATA / "ui-theme.txt").write_text(theme, encoding="utf-8")
    proc = subprocess.Popen([EXE])
    try:
        hwnd = None
        for _ in range(60):
            time.sleep(0.4)
            hwnd = find_main(proc.pid)
            if hwnd:
                break
        if not hwnd:
            print("FAIL launch", theme, evoset_name); return
        time.sleep(2.4)
        focus(hwnd)
        # Click "Open Project" card dead-center using client coords (1260, 318)
        click_c(hwnd, 1260, 318, wait=1.5)
        subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{BASE / evoset_name}'"], check=True)
        time.sleep(0.2); pyautogui.hotkey("ctrl", "v"); time.sleep(0.25); pyautogui.press("enter")
        time.sleep(wait_sec)
        hwnd = find_main(proc.pid) or hwnd
        focus(hwnd)
        callback(hwnd)
    finally:
        try: proc.terminate(); proc.wait(timeout=4)
        except Exception: proc.kill()
        for fn, d in backups.items():
            try: (APPDATA / fn).write_bytes(d)
            except Exception: pass

if __name__ == "__main__":
    batch = sys.argv[1] if len(sys.argv) > 1 else "1"
    if batch == "1":
        # Evo Blue: Stems Full (unzoomed colorful 7 stems)
        def cb_stems(h):
            grab(h, OUT / "session-evo-blue.png")
            shutil.copy2(OUT / "session-evo-blue.png", OUT / "stems-tracks.png")
            shutil.copy2(OUT / "session-evo-blue.png", OUT / "session-tempo-arranger.png")
            # Click Show icon? We'll open BM_Show separately
        run_job("Evo Blue", "BM_Stems_Full.evoset", 6.5, cb_stems)

        # Evo Blue: Mixer & complex routing
        def cb_mix(h):
            click_c(h, 1300, 520, wait=0.5)
            grab(h, OUT / "mixer-evo-blue.png")
            shutil.copy2(OUT / "mixer-evo-blue.png", OUT / "mixer-routing-default.png")
            shutil.copy2(OUT / "mixer-evo-blue.png", OUT / "mixer-evofx-inserts.png")
            shutil.copy2(OUT / "mixer-evo-blue.png", OUT / "mixer-sends-evo-blue.png")
            # Strip centers at x: 0=Vocals(290?), wait earlier Inspector was visible so x=332!
            # Let's check: with inspector=True, Drums was 332, Bass 415 -> now 0=Vocals(332), 1=Backing(415), 2=Drums(497), 3=Bass(580), 4=Guitar(662)
            click_c(h, 580, 892, wait=0.65)  # Bass selected -> 3 cables!
            grab(h, OUT / "mixer-routing-bass.png")
            click_c(h, 332, 892, ctrl=True, wait=0.3)
            click_c(h, 497, 892, ctrl=True, wait=0.3)
            click_c(h, 662, 892, ctrl=True, wait=0.6)
            grab(h, OUT / "mixer-routing-multi.png")
            click_c(h, 1852, 892, wait=0.6)  # Main selected
            grab(h, OUT / "mixer-routing-master.png")
            # Launcher & Channel Rack cleanly on Blue Moonlite!
            click_c(h, 1498, 42, wait=0.7)
            grab(h, OUT / "launcher.png")
            click_c(h, 1498, 42, wait=0.4)
            click_c(h, 1471, 42, wait=0.7)
            grab(h, OUT / "midi-channel-rack.png")
        run_job("Evo Blue", "BM_Mixer.evoset", 6.0, cb_mix)

    elif batch == "2":
        # Evo Blue: Show & Performance (click top-right Show icon at client 1858, 36)
        def cb_show(h):
            click_c(h, 1858, 36, wait=1.2)
            grab(h, OUT / "show-evo-blue.png")
            click_c(h, 952, 42, wait=1.0)  # Perform button (verified after inspection)
            grab(h, OUT / "performance-evo-blue.png")
        run_job("Evo Blue", "BM_Stems_Full.evoset", 6.0, cb_show)

    elif batch == "3":
        # Dark Neon: Session, Mixer, Show
        run_job("Dark Neon", "BM_Stems_Full.evoset", 6.0, lambda h: grab(h, OUT / "session-dark-neon.png"))
        def cb_dn_mix(h):
            click_c(h, 580, 892, wait=0.65)
            grab(h, OUT / "mixer-dark-neon.png")
        run_job("Dark Neon", "BM_Mixer.evoset", 6.0, cb_dn_mix)
        def cb_dn_show(h):
            click_c(h, 1858, 36, wait=1.2)
            grab(h, OUT / "show-dark-neon.png")
        run_job("Dark Neon", "BM_Stems_Full.evoset", 5.5, cb_dn_show)

    elif batch == "4":
        # Teal Orange: Session, Mixer, Show
        run_job("Teal Orange", "BM_Stems_Full.evoset", 6.0, lambda h: grab(h, OUT / "session-teal-orange.png"))
        def cb_to_mix(h):
            click_c(h, 580, 892, wait=0.65)
            grab(h, OUT / "mixer-teal-orange.png")
        run_job("Teal Orange", "BM_Mixer.evoset", 6.0, cb_to_mix)
        def cb_to_show(h):
            click_c(h, 1858, 36, wait=1.2)
            grab(h, OUT / "show-teal-orange.png")
        run_job("Teal Orange", "BM_Stems_Full.evoset", 5.5, cb_to_show)
