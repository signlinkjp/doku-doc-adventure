#!/usr/bin/env python3
"""Analyse candidate recordings and draw spectrogram thumbnails (D28-J)."""
import pathlib
import subprocess

import numpy as np
from PIL import Image, ImageDraw

RAW = pathlib.Path(__file__).parent / 'audio-raw'
OUT = pathlib.Path(__file__).parent / 'audio-probe'
OUT.mkdir(exist_ok=True)
RATE = 22050


def pcm(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ar', str(RATE), '-ac', '1',
                          '-f', 'f32le', 'pipe:1'], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype='<f4')


def spec(a, n=512, hop=256):
    w = np.hanning(n).astype(np.float32)
    frames = max(1, (len(a) - n) // hop)
    s = np.empty((frames, n // 2 + 1), dtype=np.float32)
    for i in range(frames):
        s[i] = np.abs(np.fft.rfft(a[i * hop:i * hop + n] * w))
    return s


rows = []
for f in sorted(RAW.glob('*.mp3')):
    if f.name in ('cic1.mp3', 'cic2.mp3'):
        continue
    a = pcm(f)
    rms = float(np.sqrt(np.mean(a ** 2)) + 1e-12)
    peak = float(np.max(np.abs(a)))
    s = spec(a)
    db = 20 * np.log10(s + 1e-9)
    freqs = np.fft.rfftfreq(512, 1 / RATE)
    energy = (s ** 2).sum(0)
    centroid = float((energy * freqs).sum() / max(energy.sum(), 1e-12))
    hi = float(energy[freqs > 4000].sum() / max(energy.sum(), 1e-12))
    mid = float(energy[(freqs > 800) & (freqs < 4000)].sum() / max(energy.sum(), 1e-12))
    low = float(energy[freqs < 300].sum() / max(energy.sum(), 1e-12))
    # silence / activity over 1 s windows
    w = RATE
    frames = len(a) // w
    act = [float(np.sqrt(np.mean(a[i * w:(i + 1) * w] ** 2))) for i in range(frames)]
    act = np.array(act) + 1e-12
    quiet = float((20 * np.log10(act) < -50).mean()) if len(act) else 0
    rows.append((f.name, len(a) / RATE, rms, peak, centroid, hi, mid, low, quiet))
    # thumbnail: log spectrogram, 900x260
    img = Image.new('RGB', (900, 260), (8, 8, 12))
    d = ImageDraw.Draw(img)
    lim = min(s.shape[0], 1400)
    step = max(1, s.shape[0] // lim)
    for x in range(900):
        i = min(s.shape[0] - 1, int(x * s.shape[0] / 900))
        col = db[i][:240]
        for y in range(240):
            v = col[int((239 - y) * 1.0)]
            g = int(np.clip((v + 90) * 2.6, 0, 255))
            d.point((x, y), (g, min(255, g + 30), min(255, g + 60)))
    d.text((6, 244), f"{f.name}  {len(a)/RATE:.1f}s", fill=(255, 255, 255))
    img.save(OUT / (f.stem + '.png'))

print(f"{'file':20s} {'sec':>6s} {'rms':>7s} {'peak':>6s} {'cent':>6s} {'>4k':>6s} {'mid':>6s} {'low':>6s} {'quiet':>6s}")
for r in rows:
    print(f"{r[0]:20s} {r[1]:6.1f} {r[2]:7.4f} {r[3]:6.3f} {r[4]:6.0f} {r[5]:6.3f} {r[6]:6.3f} {r[7]:6.3f} {r[8]:6.2f}")
