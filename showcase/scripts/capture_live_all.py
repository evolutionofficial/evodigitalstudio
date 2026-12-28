import ctypes, os, subprocess, sys, time, pathlib
import win32gui, win32con, win32process, win32ui
from PIL import Image
import pyautogui

pyautogui.FAILSAFE = False
try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    pass

EXE = r"D:\EvoStudio\Evo Studio.exe"
EVOSET = r"D:\evodigitalstudio\showcase\captures-raw\live\Blue Moonlite Showcase.evoset"
OUT = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\live")
OUT.mkdir(parents=True, exist_ok=True)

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

def grab_hwnd(hwnd, out_path, crop_client=True):
    wr, c0, c1 = client_offset(hwnd)
    w, h = wr[2] - wr[0], wr[3] - wr[1]
    if w < 80 or h < 60:
        return None
    hwnd_dc = win32gui.GetWindowDC(hwnd)
    mfc_dc = win32ui.CreateDCFromHandle(hwnd_dc)
    save_dc = mfc_dc.CreateCompatibleDC()
    bmp = win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(mfc_dc, w, h)
    save_dc.SelectObject(bmp)
    ctypes.windll.user32.PrintWindow(hwnd, save_dc.GetSafeHdc(), 2)
    info = bmp.GetInfo()
    bits = bmp.GetBitmapBits(True)
    img = Image.frombuffer("RGB", (info["bmWidth"], info["bmHeight"]), bits, "raw", "BGRX", 0, 1)
    win32gui.DeleteObject(bmp.GetHandle())
    save_dc.DeleteDC()
    mfc_dc.DeleteDC()
    win32gui.ReleaseDC(hwnd, hwnd_dc)
    if crop_client:
        cx0, cy0 = max(0, c0[0] - wr[0]), max(0, c0[1] - wr[1])
        cx1, cy1 = min(w, c1[0] - wr[0]), min(h, c1[1] - wr[1])
        if cx1 - cx0 > 100 and cy1 - cy0 > 60:
            img = img.crop((cx0, cy0, cx1, cy1))
    img.save(out_path)
    print(f"SAVED {out_path.name} ({img.size[0]}x{img.size[1]})")
    return img

def focus(hwnd):
    try:
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        pass
    time.sleep(0.3)

def click_client(hwnd, cx, cy, ctrl=False, wait=0.45):
    _, c0, _ = client_offset(hwnd)
    sx, sy = c0[0] + cx, c0[1] + cy
    if ctrl:
        pyautogui.keyDown("ctrl")
    pyautogui.moveTo(sx, sy, duration=0.04)
    pyautogui.click(sx, sy)
    if ctrl:
        pyautogui.keyUp("ctrl")
    time.sleep(wait)

def main():
    appdata = pathlib.Path(os.environ["APPDATA"]) / "Evo Studio"
    backups = {}
    for fn in ["recent.txt", "ui-theme.txt", "layout.xml"]:
        p = appdata / fn
        if p.exists():
            backups[fn] = p.read_bytes()

    proc = subprocess.Popen([EXE])
    try:
        hwnd = None
        for _ in range(60):
            time.sleep(0.4)
            wins = find_pid_windows(proc.pid)
            big = [w for w in wins if (w[3][2] - w[3][0]) >= 1000 and "Evo Studio -" in w[1]]
            if big:
                hwnd = big[0][0]
                break
        if not hwnd:
            print("FAIL: main window never appeared")
            return 1
        time.sleep(2.0)
        focus(hwnd)

        # Open Blue Moonlite Showcase.evoset
        pyautogui.click(1250, 340)
        time.sleep(1.5)
        subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{EVOSET}'"], check=True)
        time.sleep(0.2)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.25)
        pyautogui.press("enter")
        time.sleep(4.2)

        wins = find_pid_windows(proc.pid)
        big = [w for w in wins if (w[3][2] - w[3][0]) >= 1000 and "Evo Studio" in w[1]]
        if big:
            hwnd = big[0][0]
        focus(hwnd)

        # 1. Mixer routing states (bottomH=790 so all inserts & sends are super clear!)
        # Deselect by clicking empty dark area on mixer background (x=1300, y=520)
        click_client(hwnd, 1300, 520, wait=0.5)
        grab_hwnd(hwnd, OUT / "mixer-routing-default.png")
        grab_hwnd(hwnd, OUT / "mixer-evofx-inserts.png")

        # Measure strip name Y dynamically (near bottom of client, right above transport bar)
        # In 1904x1041 client: strips are at x ~ 332(Drums), 415(Bass), 497(Guitar), 580(Keys), 662(Pad), 745(Vocals), 827(Rhythm Bus), 910(FX Bus), 1852(Main)
        # Name pills are at y ~ 892
        click_client(hwnd, 415, 892, wait=0.6)  # Bass selected (multi-cable routing!)
        grab_hwnd(hwnd, OUT / "mixer-routing-bass.png")

        # Multi-select: Ctrl+click Drums (332), Guitar (497), Vocals (745)
        click_client(hwnd, 332, 892, ctrl=True, wait=0.35)
        click_client(hwnd, 497, 892, ctrl=True, wait=0.35)
        click_client(hwnd, 745, 892, ctrl=True, wait=0.55)
        grab_hwnd(hwnd, OUT / "mixer-routing-multi.png")

        # Master / Main selected
        click_client(hwnd, 1852, 892, wait=0.6)
        grab_hwnd(hwnd, OUT / "mixer-routing-master.png")

        # 2. Capture 5 missing EvoFX plugin panels right inside live Evo Studio!
        # Find exact Track 0 Inserts list position by saving a quick ref check:
        # In 1904x1041 with bottomH=790, console top is ~y=200, header ~y=230, Inserts header ~y=295, slots ~20px each
        # We'll detect slot clicks visually using known coordinates relative to console top.
        # First let's click Launcher & Channel Rack after!
        def capture_fx_popup(slug, sx_client, sy_client):
            before = {w[0] for w in find_pid_windows(proc.pid)}
            click_client(hwnd, sx_client, sy_client, wait=0.85)
            after_wins = find_pid_windows(proc.pid)
            new_wins = [w for w in after_wins if w[0] not in before and (w[3][2] - w[3][0]) >= 220]
            if new_wins:
                pw = sorted(new_wins, key=lambda x: -(x[3][2] - x[3][0]))[0]
                grab_hwnd(pw[0], OUT / f"evofx-{slug}.png", crop_client=False)
                # Close popup via WM_CLOSE
                win32gui.PostMessage(pw[0], win32con.WM_CLOSE, 0, 0)
                time.sleep(0.35)
                return True
            else:
                print(f"MISS POPUP for {slug} at ({sx_client},{sy_client}); wins={len(after_wins)}")
                return False

        # Scan Y on Track 0 (Drums, x=332) insert rack — in bottomH=790 console top moves up to ~y=198
        # Let's check exact row positions from mixer-routing-default.png right after!
        # First test 1st slot:
        for slug, sy in [("optowhite", 336), ("optoblack", 358), ("vca", 380), ("distortion", 402), ("filter", 424)]:
            capture_fx_popup(slug, 332, sy)

        # 3. Launcher (top toolbar Launcher icon is at x=1471, y=42)
        focus(hwnd)
        click_client(hwnd, 1471, 42, wait=0.8)
        grab_hwnd(hwnd, OUT / "launcher.png")
        click_client(hwnd, 1471, 42, wait=0.5)

        # 4. Channel Rack (Pattern icon at x=1498, y=42 — let's click Pattern!)
        click_client(hwnd, 1498, 42, wait=0.8)
        grab_hwnd(hwnd, OUT / "midi-channel-rack.png")

        return 0
    finally:
        try:
            proc.terminate()
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        for fn, data in backups.items():
            try:
                (appdata / fn).write_bytes(data)
            except Exception:
                pass

if __name__ == "__main__":
    sys.exit(main())
