#!/usr/bin/env python3
"""Verify the built loops: seam continuity, content spectrogram, level (D28-J)."""
import pathlib
import wave

import numpy as np
from PIL import Image, ImageDraw

OUT = pathlib.Path(__file__).parent / 'audio-out'
PROBE = pathlib.Path(__file__).parent / 'audio-probe'
PROBE.mkdir(exist_ok=True)


def read(p):
    with wave.open(str(p), 'rb') as w:
        n, rate = w.getnframes(), w.getframerate()
        a = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float32) / 32768
    return a, rate


def spec(a, n=1024, hop=512):
    w = np.hanning(n).astype(np.float32)
    frames = max(1, (len(a) - n) // hop)
    s = np.empty((frames, n // 2 + 1), dtype=np.float32)
    for i in range(frames):
        s[i] = np.abs(np.fft.rfft(a[i * hop:i * hop + n] * w))
    return s


print(f"{'key':14s} {'sec':>5s} {'rate':>6s} {'peak':>5s} {'rms':>6s} {'seam/step':>10s} {'seam rms':>9s}")
for f in sorted(OUT.glob('*.wav')):
    a, rate = read(f)
    d = np.abs(np.diff(a))
    step = abs(float(a[0] - a[-1])) / max(float(np.percentile(d, 99.9)), 1e-6)
    # splice: last 5 ms | first 5 ms vs typical 5 ms energy
    w5 = int(rate * .005)
    edge = np.sqrt(np.mean(np.r_[a[-w5:], a[:w5]] ** 2))
    typ = np.sqrt(np.mean(a ** 2))
    print(f"{f.stem:14s} {len(a)/rate:5.1f} {rate:6d} {np.abs(a).max():5.2f} {typ:6.3f} "
          f"{step:10.3f} {edge/max(typ,1e-6):9.2f}")
    s = spec(a)
    db = 20 * np.log10(s + 1e-9)
    img = Image.new('RGB', (900, 260), (8, 8, 12))
    dr = ImageDraw.Draw(img)
    cols = db.shape[1]
    for x in range(900):
        i = min(db.shape[0] - 1, int(x * db.shape[0] / 900))
        for y in range(240):
            fi = int((239 - y) * cols / 240)
            v = db[i][fi]
            g = int(np.clip((v + 90) * 2.6, 0, 255))
            dr.point((x, y), (g, min(255, g + 30), min(255, g + 60)))
    dr.text((6, 244), f"{f.stem} {len(a)/rate:.1f}s {rate}Hz", fill=(255, 255, 255))
    img.save(PROBE / f'd28j-loop-{f.stem}.png')
