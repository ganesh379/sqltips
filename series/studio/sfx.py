"""Mix very quiet interface sounds (keys, clicks, pops, whooshes) under the voice.
Usage: python3 studio/sfx.py <voice.wav> <meta.json> <out.wav>   Sounds stay 25 dB or more below full scale."""
import json, subprocess, sys
import wave
import numpy as np
SR = 48000; src, meta, out = sys.argv[1:4]; m = json.load(open(meta))
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
V = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
N = int(m["end"] * SR); V = np.pad(V, (0, max(0, N - len(V))))[:N]; S = np.zeros(N, np.float32); rng = np.random.default_rng(m["ep"])
def add(t, x, db):
    a = int(t * SR); x = x[:max(0, N - a)]
    if a >= 0 and len(x): S[a:a + len(x)] += x * 10 ** (db / 20) / max(1e-6, np.abs(x).max())
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(f * np.exp(-((np.log(q + 1) - np.log((lo * hi) ** .5)) / np.log(hi / lo) * 1.7) ** 2), n)
def tone(t, f, g, n=5200, k=46, up=2.2):
    x = np.arange(n) / SR; add(t, np.sin(2 * np.pi * (f * x + f * up * x * x)) * np.exp(-x * k) * np.minimum(1, x * 900), g)
for s in m["sfx"]:
    t, k = s["t"], s["k"]
    if k == "key": add(t, band(1300, 1800, 5200) * np.exp(-np.arange(1300) / 210), -33 + rng.uniform(-3, 2))
    elif k == "click":
        for d, g in ((0, -25), (.07, -30)): add(t + d, band(900, 900, 3200) * np.exp(-np.arange(900) / 130), g)
    elif k == "pop": tone(t, s.get("f", 540), -29)
    elif k == "land": tone(t, s.get("f", 350), -26)
    elif k == "whoosh": n = int(s.get("d", .6) * SR); add(t, band(n, 260, 1500) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2, -31)
    elif k == "chime":
        for i, f in enumerate((659, 988)): tone(t + i * .09, f, -31, 20000, 11, 0)
M = V + S; rms = lambda x: 20 * np.log10(max(1e-9, float(np.sqrt((x ** 2).mean()))))
print(f"sounds are {rms(V) - rms(S):.0f} dB below the voice; peak {np.abs(M).max():.2f}")
o = wave.open(out, "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(M, -.99, .99) * 32767).astype(np.int16).tobytes()); o.close()
