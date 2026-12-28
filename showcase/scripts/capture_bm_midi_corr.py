"""Targeted capture of Blue Moonlite Piano Roll Pan/Properties, Drum Mode, and EvoCorrector."""
import ctypes, os, pathlib, subprocess, time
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
    hdc = win32gui.GetWindowDC(hwnd)
    mfc = win32ui.CreateDCFromHandle(hdc)
    sdc = mfc.CreateCompatibleDC()
    bmp = win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(mfc, w, h)
    sdc.SelectObject(bmp)
    ctypes.windll.user32.PrintWindow(hwnd, sdc.GetSafeHdc(), 2)
    info = bmp.GetInfo()
    img = Image.frombuffer("RGB", (info["bmWidth"], info["bmHeight"]), bmp.GetBitmapBits(True), "raw", "BGRX", 0, 1)
    win32gui.DeleteObject(bmp.GetHandle())
    sdc.DeleteDC()
    mfc.DeleteDC()
    win32gui.ReleaseDC(hwnd, hdc)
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


def click_c(hwnd, cx, cy, double=False, wait=0.7):
    _, c0, _ = client_offset(hwnd)
    pyautogui.moveTo(c0[0] + cx, c0[1] + cy, duration=0.04)
    if double:
        pyautogui.doubleClick(c0[0] + cx, c0[1] + cy)
    else:
        pyautogui.click(c0[0] + cx, c0[1] + cy)
    time.sleep(wait)


def run_job(evoset_name, callback):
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
    stem = pathlib.Path(evoset_name).stem
    try:
        hwnd = None
        for _ in range(60):
            time.sleep(0.4)
            hwnd = find_main(proc.pid)
            if hwnd:
                break
        time.sleep(2.4)
        focus(hwnd)
        click_c(hwnd, 1260, 318, wait=1.8)
        subprocess.run(
            ["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{BASE / evoset_name}'"],
            check=True,
        )
        time.sleep(0.25)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.3)
        pyautogui.press("enter")
        for _ in range(30):
            time.sleep(0.5)
            h = find_main(proc.pid)
            if h:
                hwnd = h
                t = win32gui.GetWindowText(hwnd)
                if stem in t or "Blue Moonlite" in t:
                    print("LOADED:", t)
                    break
        time.sleep(3.2)
        hwnd = find_main(proc.pid) or hwnd
        focus(hwnd)
        callback(hwnd)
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


def main():
    # A) Genuine Drum Mode capture (middle icon at 516, 491)
    def cb_midi(h):
        click_c(h, 540, 445, double=True, wait=1.0)
        click_c(h, 516, 515, wait=1.0)
        grab(h, OUT / "piano-roll-drum.png")
    run_job("BM_Midi.evoset", cb_midi)


if __name__ == "__main__":
    main()
