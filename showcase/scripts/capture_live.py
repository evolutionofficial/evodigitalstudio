import ctypes, os, shutil, subprocess, sys, time, pathlib
import win32gui, win32con, win32process, win32ui
from PIL import Image, ImageGrab
import pyautogui

pyautogui.FAILSAFE = False

try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    try:
        ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass

EXE = r"D:\EvoStudio\Evo Studio.exe"
EVOSET = r"D:\evodigitalstudio\showcase\captures-raw\live\Blue Moonlite Showcase.evoset"
OUT = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\live")
OUT.mkdir(parents=True, exist_ok=True)

def find_pid_windows(pid=None):
    hits = []
    def enum_cb(h, _):
        if not win32gui.IsWindowVisible(h):
            return
        _, wpid = win32process.GetWindowThreadProcessId(h)
        t = win32gui.GetWindowText(h)
        cls = win32gui.GetClassName(h)
        if pid is not None:
            if wpid == pid:
                r = win32gui.GetWindowRect(h)
                hits.append((h, t, cls, r))
        elif "JUCE_" in cls and ("Evo Studio" in t or "Evo-" in t):
            r = win32gui.GetWindowRect(h)
            hits.append((h, t, cls, r))
    win32gui.EnumWindows(enum_cb, None)
    return hits

def get_evo_pids():
    res = subprocess.run(
        ["powershell", "-NoProfile", "-Command",
         "Get-Process -Name 'Evo Studio' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id"],
        text=True, capture_output=True, check=False,
    )
    return [int(x) for x in res.stdout.strip().splitlines() if x.strip().isdigit()]

def grab_hwnd(hwnd, out_path):
    r = win32gui.GetWindowRect(hwnd)
    w, h = r[2] - r[0], r[3] - r[1]
    if w <= 0 or h <= 0:
        return None
    # Try PrintWindow with PW_RENDERFULLCONTENT (2) first
    hwnd_dc = win32gui.GetWindowDC(hwnd)
    mfc_dc = win32ui.CreateDCFromHandle(hwnd_dc)
    save_dc = mfc_dc.CreateCompatibleDC()
    bmp = win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(mfc_dc, w, h)
    save_dc.SelectObject(bmp)
    ok = ctypes.windll.user32.PrintWindow(hwnd, save_dc.GetSafeHdc(), 2)
    bmpinfo = bmp.GetInfo()
    bmpstr = bmp.GetBitmapBits(True)
    img = Image.frombuffer("RGB", (bmpinfo["bmWidth"], bmpinfo["bmHeight"]), bmpstr, "raw", "BGRX", 0, 1)
    win32gui.DeleteObject(bmp.GetHandle())
    save_dc.DeleteDC()
    mfc_dc.DeleteDC()
    win32gui.ReleaseDC(hwnd, hwnd_dc)
    # Check if image is completely black (Direct2D fallback -> ImageGrab)
    extrema = img.getextrema()
    is_black = all(lo == 0 and hi == 0 for lo, hi in extrema)
    if not ok or is_black:
        win32gui.SetForegroundWindow(hwnd)
        time.sleep(0.25)
        img = ImageGrab.grab(bbox=r, all_screens=True)
        print(f"GRABBED (ImageGrab) {out_path.name} {img.size}")
    else:
        print(f"GRABBED (PrintWindow) {out_path.name} {img.size}")
    img.save(out_path)
    return r

def paste_and_enter(txt):
    subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{txt}'"], check=True)
    time.sleep(0.15)
    pyautogui.hotkey("ctrl", "v")
    time.sleep(0.2)
    pyautogui.press("enter")

def launch_or_get():
    pids = get_evo_pids()
    if pids:
        wins = find_pid_windows(pids[0])
        if wins:
            return pids[0], wins
    proc = subprocess.Popen([EXE])
    for _ in range(50):
        time.sleep(0.4)
        wins = find_pid_windows(proc.pid)
        big = [w for w in wins if (w[3][2] - w[3][0]) >= 900]
        if big:
            time.sleep(2.5)
            return proc.pid, find_pid_windows(proc.pid)
    return proc.pid, find_pid_windows(proc.pid)

def main():
    action = sys.argv[1] if len(sys.argv) > 1 else "list"
    if action == "open":
        pid, wins = launch_or_get()
        print("PID:", pid, "WINDOWS:", wins)
        main_wins = [w for w in wins if (w[3][2] - w[3][0]) >= 900]
        if not main_wins:
            print("NO MAIN WINDOW")
            return 1
        hwnd = main_wins[0][0]
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        time.sleep(0.3)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        try:
            win32gui.SetForegroundWindow(hwnd)
        except Exception:
            pass
        time.sleep(1.0)
        grab_hwnd(hwnd, OUT / "step0-start.png")
        # Press Esc in case Restore Session popup shows, then Ctrl+O
        pyautogui.press("esc")
        time.sleep(0.3)
        pyautogui.hotkey("ctrl", "o")
        time.sleep(1.5)
        paste_and_enter(EVOSET)
        time.sleep(4.0)
        # Re-query main window (title changes)
        wins = find_pid_windows(pid)
        print("AFTER OPEN WINDOWS:", wins)
        grab_hwnd(hwnd, OUT / "step1-opened.png")
        return 0
    elif action == "list":
        pids = get_evo_pids()
        print("PIDS:", pids)
        for p in pids:
            print(" ", p, find_pid_windows(p))
        return 0
    elif action == "capture-all":
        pids = get_evo_pids()
        if not pids:
            print("Evo Studio not running")
            return 1
        pid = pids[0]
        wins = find_pid_windows(pid)
        main_wins = sorted([w for w in wins if (w[3][2] - w[3][0]) >= 900], key=lambda x: -(x[3][2]-x[3][0]))
        hwnd = main_wins[0][0]
        try:
            win32gui.SetForegroundWindow(hwnd)
        except Exception:
            pass
        time.sleep(0.4)
        # Capture current frame
        grab_hwnd(hwnd, OUT / "mixer-routing-default.png")
        return 0

if __name__ == "__main__":
    sys.exit(main())
