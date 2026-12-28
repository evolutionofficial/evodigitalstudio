"""Capture real Blue Moonlite Show Controls and Performance View from running Evo Studio."""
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
OUT.mkdir(parents=True, exist_ok=True)
APPDATA = pathlib.Path(os.environ["APPDATA"]) / "Evo Studio"


def list_big_windows(pid, require_dash=True):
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


def find_big(pid, require_dash=True):
    hits = list_big_windows(pid, require_dash)
    return hits[0][1] if hits else None


def grab(hwnd, path):
    wr = win32gui.GetWindowRect(hwnd)
    cl = win32gui.GetClientRect(hwnd)
    c0 = win32gui.ClientToScreen(hwnd, (cl[0], cl[1]))
    c1 = win32gui.ClientToScreen(hwnd, (cl[2], cl[3]))
    w, h = wr[2] - wr[0], wr[3] - wr[1]
    hdc = win32gui.GetWindowDC(hwnd)
    mfc = win32ui.CreateDCFromHandle(hdc)
    sdc = mfc.CreateCompatibleDC()
    bmp = win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(mfc, w, h)
    sdc.SelectObject(bmp)
    ctypes.windll.user32.PrintWindow(hwnd, sdc.GetSafeHdc(), 2)
    info = bmp.GetInfo()
    img = Image.frombuffer(
        "RGB",
        (info["bmWidth"], info["bmHeight"]),
        bmp.GetBitmapBits(True),
        "raw",
        "BGRX",
        0,
        1,
    )
    win32gui.DeleteObject(bmp.GetHandle())
    sdc.DeleteDC()
    mfc.DeleteDC()
    win32gui.ReleaseDC(hwnd, hdc)
    cx0, cy0 = max(0, c0[0] - wr[0]), max(0, c0[1] - wr[1])
    cx1, cy1 = min(w, c1[0] - wr[0]), min(h, c1[1] - wr[1])
    if cx1 - cx0 > 100 and cy1 - cy0 > 60:
        img = img.crop((cx0, cy0, cx1, cy1))
    img.save(path)
    print(f"SAVED {path.name} ({img.size[0]}x{img.size[1]}) title={win32gui.GetWindowText(hwnd)!r}")


def focus(hwnd):
    try:
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        pass
    time.sleep(0.35)


def click_c(hwnd, cx, cy, wait=0.9):
    cl = win32gui.GetClientRect(hwnd)
    c0 = win32gui.ClientToScreen(hwnd, (cl[0], cl[1]))
    pyautogui.moveTo(c0[0] + cx, c0[1] + cy, duration=0.04)
    pyautogui.click(c0[0] + cx, c0[1] + cy)
    time.sleep(wait)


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
            hwnd = find_big(proc.pid, True)
            if hwnd:
                break
        if not hwnd:
            print("FAIL: main window not found")
            return
        time.sleep(2.4)
        focus(hwnd)
        # Click "Open Project" card on Home screen (matches capture_bm_clean.py)
        click_c(hwnd, 1260, 318, wait=1.8)
        evoset_path = str(BASE / "BM_Stems_Full.evoset")
        subprocess.run(
            ["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{evoset_path}'"],
            check=True,
        )
        time.sleep(0.3)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.4)
        pyautogui.press("enter")
        # Wait until BM_Stems_Full is actually loaded (window title changes)
        loaded = False
        for _ in range(30):
            time.sleep(0.5)
            h = find_big(proc.pid, True)
            if h:
                hwnd = h
                t = win32gui.GetWindowText(hwnd)
                if "BM_Stems_Full" in t or "Blue Moonlite" in t:
                    loaded = True
                    print("LOADED:", t)
                    break
        if not loaded:
            print("WARN: title after open:", win32gui.GetWindowText(hwnd))
            # Check if file dialog is still open and send enter
            grab(hwnd, OUT / "debug-before-show.png")
            return
        time.sleep(2.5)
        focus(hwnd)

        # Enter Show Page via top-right Show icon
        click_c(hwnd, 1858, 36, wait=1.5)
        # Switch to Controls tab (next to Overview at top right of Show Page)
        click_c(hwnd, 1664, 42, wait=1.2)
        grab(hwnd, OUT / "show-controls.png")

        # Click Perform button (top center of Show Page)
        click_c(hwnd, 952, 42, wait=1.8)
        phwnd = None
        for _ in range(20):
            hits = list_big_windows(proc.pid, False)
            other = [h for h in hits if h[1] != hwnd]
            if other:
                phwnd = other[0][1]
                print("Perf candidates (new):", [(h[1], h[2], h[3]) for h in other])
                break
            if hits:
                phwnd = hits[0][1]
            time.sleep(0.25)
        if phwnd:
            # Ensure valid handle & focus
            if win32gui.IsWindow(phwnd):
                grab(phwnd, OUT / "performance-evo-blue.png")
            else:
                print("WARN: handle became invalid, rescanning...")
                hits = list_big_windows(proc.pid, False)
                print("Rescan:", [(h[1], h[2], h[3]) for h in hits])
                if hits:
                    grab(hits[0][1], OUT / "performance-evo-blue.png")
        else:
            print("NO PERF WINDOW FOUND")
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
