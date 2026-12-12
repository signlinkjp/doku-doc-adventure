#!/usr/bin/env python3
"""No.015-D28-J: turn the researched recordings into seamless mono loops and the
game's data payloads.

* `recorded28i.js` keeps the three water recordings the D28-I installer expects
  (coast-wave / stream / forest-rivulet), unchanged in level and order.
* `recorded28j.js` adds the biological / weather beds: forest birds, Okinawa
  summer cicadas and insects, wind in palm leaves, rain in woodland, underwater.

Every loop is mono 16-bit PCM WAV, crossfaded at the seam (same method as
prepare_audio.py from the D28-H handoff), and described in audio-audit-d28j.json.
"""
import hashlib
import json
import pathlib
import subprocess
import wave

import numpy as np

BASE = pathlib.Path(__file__).parent
RAW = BASE / 'audio-raw'
ZIP = BASE / 'zip' / 'research' / 'recorded-audio'
OUT = BASE / 'audio-out'
OUT.mkdir(exist_ok=True)

# key, source file, seconds, rate, target RMS (0 = keep the given level)
BEDS = [
    # provided by the user (D28-H research handoff, Wikimedia Commons public domain)
    ('coast-wave', ZIP / 'coast-wave.wav', 16, 22050, 0),
    ('stream', ZIP / 'stream.wav', 12, 22050, 0),
    ('forest-rivulet', ZIP / 'forest-rivulet.wav', 8, 22050, 0),
    # sourced for D28-J (Freesound CC0 1.0 unless noted)
    ('birds', RAW / 'jp-birds.mp3', 10, 22050, .045),
    ('cicada', RAW / 'yambal-okinawa.mp3', 10, 22050, .032),
    ('wind-leaves', RAW / 'palm-wind.mp3', 8, 16000, .040),
    ('rain', RAW / 'rain-stream.mp3', 8, 16000, .035),
    ('underwater', RAW / 'uw2.mp3', 10, 16000, .050),
]

SOURCES = {
    'coast-wave': dict(title='On a pebble beach', author='earthcalling',
                       page='https://commons.wikimedia.org/wiki/File:On_a_pebble_beach.ogg',
                       license='Public domain (Wikimedia Commons)'),
    'stream': dict(title='Shallow small river with stony riverbed', author='stephan',
                   page='https://commons.wikimedia.org/wiki/File:Shallow_small_river_with_stony_riverbed.ogg',
                   license='Public domain (Wikimedia Commons)'),
    'forest-rivulet': dict(title='Welling rivulet in the woods', author='stephan',
                           page='https://commons.wikimedia.org/wiki/File:Welling_rivulet_in_the_woods.ogg',
                           license='Public domain (Wikimedia Commons)'),
    'birds': dict(title='Japan_Kashiwa_Birds_24Bit_96KHz_MS-Stereo', author='RutgerMuller',
                  page='https://freesound.org/people/RutgerMuller/sounds/361918',
                  license='CC0 1.0'),
    'cicada': dict(title='Yambal Okinawa 230925_006_Stereo', author='Hataken',
                   page='https://freesound.org/people/Hataken/sounds/718280',
                   license='CC0 1.0'),
    'wind-leaves': dict(title='Wind through Palm Trees', author='klangfabrik',
                        page='https://freesound.org/people/klangfabrik/sounds/423800',
                        license='CC0 1.0'),
    'rain': dict(title='Light Rain on Woodland Floor and Running Stream', author='thinkingfish',
                 page='https://freesound.org/people/thinkingfish/sounds/695571',
                 license='CC0 1.0'),
    'underwater': dict(title='underwater', author='yosarrian',
                       page='https://freesound.org/people/yosarrian/sounds/179927',
                       license='CC0 1.0'),
}


def decode(path, rate):
    """Decode any input to mono float32 at `rate`, trimming encoder delay silence."""
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ar', str(rate), '-ac', '1',
                          '-f', 'f32le', 'pipe:1'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype='<f4').copy()
    # MP3 padding: drop leading/trailing near-silence so the seam is audio, not padding.
    thr = 10 ** (-60 / 20)
    nz = np.nonzero(np.abs(a) > thr)[0]
    if len(nz):
        a = a[max(0, nz[0] - rate // 50):min(len(a), nz[-1] + rate // 50)]
    return a


def pick_start(a, n, k, rate):
    """Choose the steadiest `n+k` window (median RMS) so the loop has no one-off gust."""
    win = n + k
    if len(a) <= win:
        return 0
    hop = rate // 4
    starts = np.arange(0, len(a) - win, hop)
    rms = np.array([np.sqrt(np.mean(a[s:s + win] ** 2)) for s in starts])
    med = np.median(rms)
    score = np.abs(rms - med) / max(med, 1e-9)
    # prefer the louder half of the steady windows for birds/insects: content, not silence
    score = score - .15 * (rms / max(rms.max(), 1e-9))
    return int(starts[np.argmin(score)])


def make_loop(a, n, k):
    s = a[:n + k].copy()
    f = np.linspace(0, 1, k, dtype=np.float32)
    loop = np.r_[s[k:n], s[n:n + k] * (1 - f) + s[:k] * f].astype('<f4')
    assert len(loop) == n
    return loop


rows = []
for key, path, seconds, rate, target in BEDS:
    k = int(rate * .4)
    n = int(rate * seconds)
    a = decode(path, rate)
    if target:
        start = pick_start(a, n, k, rate)
        a = a[start:start + n + k]
        loop = make_loop(a, n, k)
    elif len(a) >= n + k:
        a = a[(len(a) - n - k) // 2:][:n + k]
        loop = make_loop(a, n, k)
    else:
        # The D28-H handoff already crossfaded these to exactly `seconds`.
        loop = a[:n].astype('<f4')
        assert len(loop) == n, (key, len(loop), n)
    peak = float(np.max(np.abs(loop)))
    if target:
        rms = float(np.sqrt(np.mean(loop ** 2)))
        loop *= min(target / max(rms, 1e-9), .9 / max(peak, 1e-9))
    else:
        loop *= min(1, .7 / max(peak, 1e-8))
    assert np.isfinite(loop).all() and float(np.max(np.abs(loop))) <= .95
    dest = OUT / f'{key}.wav'
    with wave.open(str(dest), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(np.round(loop * 32767).astype('<i2').tobytes())
    with wave.open(str(dest), 'rb') as w:
        assert w.getnframes() == n and w.getnframes() == n and w.getframerate() == rate
    src = SOURCES[key]
    rows.append({
        'key': key, 'file': dest.name, 'seconds': seconds, 'rate': rate,
        'bytes': dest.stat().st_size,
        'sha256': hashlib.sha256(dest.read_bytes()).hexdigest(),
        'source_file': path.name,
        'source_sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
        'title': src['title'], 'author': src['author'], 'license': src['license'],
        'source_page': src['page'],
        'peak': round(float(np.max(np.abs(loop))), 4),
        'rms': round(float(np.sqrt(np.mean(loop ** 2))), 4),
        'seam_difference': round(float(abs(loop[0] - loop[-1])), 6),
    })
    print(f"{key:14s} {seconds:2d}s {rate:5d}Hz {dest.stat().st_size/1024:7.1f}KB "
          f"peak {rows[-1]['peak']:.2f} rms {rows[-1]['rms']:.3f} seam {rows[-1]['seam_difference']:.4f}")

# ---- payloads -------------------------------------------------------------
def payload(keys, name, comment):
    import base64
    parts = []
    for key in keys:
        raw = (OUT / f'{key}.wav').read_bytes()
        parts.append(f'"{key}":"{base64.b64encode(raw).decode()}"')
    body = ','.join(parts)
    return (f'/* {comment}\n   Generated by work/doku-doc-adventure/d28j/build_audio.py; '
            f'rights in audio-audit-d28j.json. Lazy: only loaded once ambience is enabled. */\n'
            f'window.{name}={{{body}}};\n')


BASE.mkdir(exist_ok=True)
(BASE / 'audio-audit-d28j.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
for name, keys, comment in [
    ('DokuRecordedI', ['coast-wave', 'stream', 'forest-rivulet'],
     'No.015-D28-I/J local water recordings (public domain): one mono loop per water body.'),
    ('DokuRecordedJ', ['birds', 'cicada', 'wind-leaves', 'rain', 'underwater'],
     'No.015-D28-J recorded nature beds (CC0 / public domain): birds, Okinawa cicadas and '
     'insects, wind in palm leaves, rain in woodland, underwater.'),
]:
    text = payload(keys, name, comment)
    (BASE / f'{name}.js').write_text(text)
    print(name, 'payload KB', round(len(text) / 1024, 1))
