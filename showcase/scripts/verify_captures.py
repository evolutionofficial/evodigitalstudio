"""Verify every published WebP capture matches its raw PNG unaltered (dimensions + PSNR >= 38 dB + <25 MiB)."""
import json, math, pathlib, sys
import numpy as np
from PIL import Image

ROOT = pathlib.Path(r"D:\evodigitalstudio")
RAW = ROOT / "showcase" / "captures-raw"
MANIFEST = ROOT / "showcase" / "capture-manifest.json"
MAX_BYTES = 25 * 1024 * 1024

def main():
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    ok = 0
    bad = []
    missing = []
    for c in data["captures"]:
        if c["status"] != "CAPTURED":
            missing.append(c["slug"])
            continue
        raw_p = RAW / c["rawFile"]
        webp_p = ROOT / c["file"]
        if not raw_p.exists() or not webp_p.exists():
            bad.append((c["slug"], "file missing on disk"))
            continue
        if webp_p.stat().st_size > MAX_BYTES:
            bad.append((c["slug"], f"exceeds 25 MiB ({webp_p.stat().st_size})"))
            continue
        a = Image.open(raw_p).convert("RGB")
        b = Image.open(webp_p).convert("RGB")
        if a.size != b.size:
            bad.append((c["slug"], f"size mismatch {a.size} vs {b.size}"))
            continue
        mse = float(np.mean((np.asarray(a, dtype=np.float64) - np.asarray(b, dtype=np.float64)) ** 2))
        psnr = 999.0 if mse == 0 else 10.0 * math.log10((255.0 ** 2) / mse)
        if psnr < 38.0:
            bad.append((c["slug"], f"low PSNR {psnr:.2f} dB"))
            continue
        ok += 1
    print(f"VERIFY: {ok} PASSED, {len(missing)} MISSING, {len(bad)} FAILED")
    if missing:
        print("MISSING:", ", ".join(missing))
    if bad:
        print("FAILED:", bad)
        sys.exit(1)

if __name__ == "__main__":
    main()
