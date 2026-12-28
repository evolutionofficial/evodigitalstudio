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

def grab_client(hwnd, out_path):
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
    cx0, cy0 = max(0, c0[0] - wr[0]), max(0, c0[1] - wr[1])
    cx1, cy1 = min(w, c1[0] - wr[0]), min(h, c1[1] - wr[1])
    if cx1 - cx0 > 100 and cy1 - cy0 > 60:
        img = img.crop((cx0, cy0, cx1, cy1))
    img.save(out_path)
    print(f"SAVED {out_path.name} ({img.size[0]}x{img.size[1]})")
    return img

def grab_popup(hwnd, out_path):
    wr = win32gui.GetWindowRect(hwnd)
    w, h = wr[2] - wr[0], wr[3] - wr[1]
    if w < 100 or h < 60:
        return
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
    img.save(out_path)
    print(f"SAVED POPUP {out_path.name} ({img.size[0]}x{img.size[1]})")

def focus(hwnd):
    try:
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
        win32gui.SetWindowPos(hwnd, win32con.HWND_TOP, 0, 0, 1920, 1080, win32con.SWP_SHOWWINDOW)
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        pass
    time.sleep(0.3)

def main():
    # Back up user recent.txt / ui-theme.txt so we never mess up user config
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

        # Open Blue Moonlite Showcase.evoset via "Open Project" button at (1250, 340)
        pyautogui.click(1250, 340)
        time.sleep(1.5)
        # Paste exact path into file open dialog & press Enter
        subprocess.run(["powershell", "-NoProfile", "-Command", f"Set-Clipboard -Value '{EVOSET}'"], check=True)
        time.sleep(0.2)
        pyautogui.hotkey("ctrl", "v")
        time.sleep(0.25)
        pyautogui.press("enter")
        time.sleep(4.5)

        # Re-query main window in case handle changed
        wins = find_pid_windows(proc.pid)
        big = [w for w in wins if (w[3][2] - w[3][0]) >= 1000 and "Evo Studio" in w[1]]
        if big:
            hwnd = big[0][0]
        focus(hwnd)
        grab_client(hwnd, OUT / "step2-showcase.png")
        print("ALL WINDOWS:", wins)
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
