"""When is every caption word spoken? Writes episodes/epNNN/words.json: one list of {w, t} per line.

Line starts and ends come from the voice clips (timing.json, exact). Inside a line, Whisper's word
times are matched to the caption text character by character, so "43" or "shared_buffers" line up too.
Without Whisper (no download possible) words are spread over the line by length: still usable.
Usage: python3 studio/align.py episodes/epNNN
"""
import json, re, subprocess, sys
from difflib import SequenceMatcher
d = sys.argv[1]
ep = json.load(open(f"{d}/episode.json")); tm = json.load(open(f"{d}/timing.json"))["lines"]
caps = [l["cap"].replace("*", "") for l in ep["lines"]]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
import numpy as np
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{d}/voice.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
# Pauses of 0.1 s or more. Whisper dates a word that follows a pause to the START of the pause, so
# captions would light up early; such words are moved to the moment the voice starts again.
H = 80; db = 20 * np.log10(np.sqrt((audio[:len(audio) // H * H].reshape(-1, H) ** 2).mean(1)) + 1e-6); quiet = db < np.percentile(db, 95) - 30
pauses, i = [], 0
while i < len(quiet):
    j = i
    while j < len(quiet) and quiet[j]: j += 1
    if j - i >= 20: pauses.append((i * H / 16000, j * H / 16000))
    i = max(j, i + 1)
def snap(t, after_comma):  # after punctuation a pause is certain, so look a little further ahead for it
    return next((z for a, z in pauses if a - (0.4 if after_comma else 0.07) <= t < z and z - t < 0.8), t)
heard = []
try:
    from faster_whisper import WhisperModel
    vocab = " ".join(dict.fromkeys(w for c in caps for w in re.findall(r"[A-Za-z_]*[A-Z_][A-Za-z_]+", c)))[:600]
    segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=2).transcribe(audio, word_timestamps=True, beam_size=3, initial_prompt=vocab)
    heard = [(w.word, w.start, w.end) for s in segs for w in s.words]
    how = "whisper"
except Exception as e:
    how = f"estimated by word length (Whisper not available: {type(e).__name__})"
out, weak = [], []
for li, (cap, t) in enumerate(zip(caps, tm)):
    a, b = t["a"], t["b"]; words = cap.split()
    dc = [(wi, c) for wi, w in enumerate(words) for c in norm(w)]
    wc = []
    for w, s, e in heard:
        if a - 0.2 <= (s + e) / 2 <= b + 0.2:
            k = norm(w); wc += [(c, s + (e - s) * i / max(1, len(k))) for i, c in enumerate(k)]
    ts = [None] * len(dc)
    for x, y, n in SequenceMatcher(None, "".join(c for _, c in dc), "".join(c for c, _ in wc), autojunk=False).get_matching_blocks():
        if n >= 2:
            for i in range(n): ts[x + i] = wc[y + i][1]
    if sum(v is not None for v in ts) < 0.6 * len(ts): weak.append(li)
    known = [(-1, a)] + [(i, v) for i, v in enumerate(ts) if v is not None] + [(len(ts), b)]
    for i in range(len(ts)):
        if ts[i] is None:
            p = max(k for k in known if k[0] < i); q = min(k for k in known if k[0] > i)
            ts[i] = p[1] + (q[1] - p[1]) * (i - p[0]) / (q[0] - p[0])
    row, last = [], a - 0.03
    for wi, w in enumerate(words):
        v = next((ts[i] for i, (k, _) in enumerate(dc) if k == wi), last + 0.1)
        last = min(b, max(last + 0.03, snap(v, words[wi - 1][-1] in ".,:;?!") if wi else v)); row.append({"w": w, "t": round(a if wi == 0 else last, 2)})
    out.append(row)
json.dump(out, open(f"{d}/words.json", "w"), ensure_ascii=False)
print(f"word times: {how}. Voice ends at {tm[-1]['b']:.2f} s")
if weak and heard: print(f"WARN  lines {weak}: the voice and the caption differ a lot; read 'say' and 'cap' again")
for li, r in enumerate(out): print(f"{li:2d} " + " ".join(f"{x['w']}|{x['t']}" for x in r))
