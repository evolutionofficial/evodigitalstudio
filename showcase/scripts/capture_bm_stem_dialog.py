"""Capture Separate Stems dialog with ALL 7 stems checked (including Backing Vocals)."""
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


def list_windows(pid):
    hits = []
    def cb(h, _):
        if win32gui.IsWindowVisible(h):
            _, wpid = win32process.GetWindowThreadProcessId(h)
            if wpid == pid:
                t = win32gui.GetWindowText(h)
                r = win32gui.GetWindowRect(h)
                w, hh = r[2] - r[0], r[3] - r[1]
                if w >= 200 and hh >= 200:
                    hits.append((w * hh, h, t, r, w, hh))
    win32gui.EnumWindows(cb, None)
    hits.sort(reverse=True)
    return hits


def find_main(pid):
    for _, h, t, r, w, hh in list_windows(pid):
        if w >= 1000 and "Evo Studio -" in t:
            return h
    return None


def find_dialog(pid, main_hwnd):
    for _, h, t, r, w, hh in list_windows(pid):
        if h != main_hwnd and 280 <= w <= 700 and 300 <= hh <= 850:
            return h, t, w, hh
    return None, "", 0, 0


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
    return img.size


def focus(hwnd):
    try:
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        pass
    time.sleep(0.35)


def click_c(hwnd, cx, cy, wait=0.7):
    _, c0, _ = client_offset(hwnd)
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
            hwnd = find_main(proc.pid)
            if hwnd:
                break
        if not hwnd:
            print("FAIL launch")
            return
        time.sleep(2.4)
        focus(hwnd)
        click_c(hwnd, 1260, 318, wait=1.8)
        subprocess.run(
            ["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{BASE / 'BM_Stems_Full.evoset'}'"],
            check=True,
        )
        time.sleep(0.25)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.3)
        pyautogui.press("enter")
        for _ in range(30):
            time.sleep(0.5)
            h = find_main(proc.pid)
            if h and ("BM_Stems_Full" in win32gui.GetWindowText(h) or "Blue Moonlite" in win32gui.GetWindowText(h)):
                hwnd = h
                print("LOADED:", win32gui.GetWindowText(hwnd))
                break
        time.sleep(2.8)
        hwnd = find_main(proc.pid) or hwnd
        focus(hwnd)

        # Select Vocals audio clip, then open Audio menu (288, 13) -> Separate Stems... (4th item from bottom)
        click_c(hwnd, 650, 280, wait=0.5)
        click_c(hwnd, 288, 13, wait=0.6)
        for _ in range(4):
            pyautogui.press("up")
            time.sleep(0.08)
        pyautogui.press("enter")
        time.sleep(1.2)

        dh, dt, dw, dhh = find_dialog(proc.pid, hwnd)
        if not dh:
            # Maybe Separate Stems is in-window modal overlay or dialog title differs
            print("No separate HWND dialog found; windows:", [(t, w, hh) for _, _, t, _, w, hh in list_windows(proc.pid)])
            grab(hwnd, OUT / "debug-stem-dialog.png")
            return

        print(f"DIALOG FOUND: {dt!r} ({dw}x{dhh})")
        # Grab before state (to inspect Backing Vocals exact Y)
        grab(dh, OUT / "dialog-separate-stems-before.png")
        _, c0, c1 = client_offset(dh)
        cw, ch = c1[0] - c0[0], c1[1] - c0[1]
        # Backing Vocals is row 2 (~19% from top of client area in 412x582 dialog)
        click_c(dh, cw // 2, int(ch * 0.195), wait=0.5)
        grab(dh, OUT / "dialog-separate-stems.png")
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
