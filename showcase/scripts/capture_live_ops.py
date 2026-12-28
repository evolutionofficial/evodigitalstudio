import ctypes, subprocess, sys, time, pathlib
import win32gui, win32con, win32process, win32ui
from PIL import Image
import pyautogui

pyautogui.FAILSAFE = False
try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    pass

EVOSET = r"D:\evodigitalstudio\showcase\captures-raw\live\Blue Moonlite Showcase.evoset"
OUT = pathlib.Path(r"D:\evodigitalstudio\showcase\captures-raw\live")

def get_evo_pids():
    res = subprocess.run(
        ["powershell", "-NoProfile", "-Command",
         "Get-Process -Name 'Evo Studio' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id"],
        text=True, capture_output=True, check=False,
    )
    return [int(x) for x in res.stdout.strip().splitlines() if x.strip().isdigit()]

def find_pid_windows(pid):
    hits = []
    def enum_cb(h, _):
        if win32gui.IsWindowVisible(h):
            _, wpid = win32process.GetWindowThreadProcessId(h)
            if wpid == pid:
                hits.append((h, win32gui.GetWindowText(h), win32gui.GetClassName(h), win32gui.GetWindowRect(h)))
    win32gui.EnumWindows(enum_cb, None)
    return hits

def crop_titlebar_save(hwnd, out_path):
    # Capture client area via PrintWindow on full hwnd then crop to client rect
    wr = win32gui.GetWindowRect(hwnd)
    cl = win32gui.GetClientRect(hwnd)
    c0 = win32gui.ClientToScreen(hwnd, (cl[0], cl[1]))
    c1 = win32gui.ClientToScreen(hwnd, (cl[2], cl[3]))
    w, h = wr[2] - wr[0], wr[3] - wr[1]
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
    # Crop OS window border/titlebar cleanly
    cx0, cy0 = max(0, c0[0] - wr[0]), max(0, c0[1] - wr[1])
    cx1, cy1 = min(w, c1[0] - wr[0]), min(h, c1[1] - wr[1])
    if cx1 - cx0 > 100 and cy1 - cy0 > 60:
        img = img.crop((cx0, cy0, cx1, cy1))
    img.save(out_path)
    print(f"SAVED {out_path.name} ({img.size[0]}x{img.size[1]})")
    return img

def focus(hwnd):
    try:
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        pass
    time.sleep(0.25)

def click(x, y, mods=None, wait=0.45):
    if mods:
        for m in mods:
            pyautogui.keyDown(m)
    pyautogui.moveTo(x, y, duration=0.05)
    pyautogui.click(x, y)
    if mods:
        for m in reversed(mods):
            pyautogui.keyUp(m)
    time.sleep(wait)

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "open-proj"
    pids = get_evo_pids()
    if not pids:
        print("Evo Studio not running")
        return 1
    pid = pids[0]
    wins = find_pid_windows(pid)
    main_w = sorted([w for w in wins if (w[3][2] - w[3][0]) >= 900], key=lambda x: -(x[3][2] - x[3][0]))[0]
    hwnd = main_w[0]
    win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
    focus(hwnd)

    if mode == "open-proj":
        # Click "Open Project" card on Home screen
        click(1250, 340, wait=1.5)
        # Paste path in Windows File Dialog
        subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{EVOSET}'"], check=True)
        time.sleep(0.2)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.2)
        pyautogui.press("enter")
        time.sleep(3.5)
        # Dismiss any dialog
        crop_titlebar_save(hwnd, OUT / "step2-showcase.png")
        print("WINDOWS:", find_pid_windows(pid))
        return 0

    elif mode == "routing":
        # Click empty mixer area or Ctrl+click nothing? Capture default first
        # From our screenshot inspection, strips start ~x=600..1150, y=500..900
        # Let's capture default, Bass, Multi, Master
        crop_titlebar_save(hwnd, OUT / "mixer-routing-default.png")
        return 0

if __name__ == "__main__":
    sys.exit(main())
