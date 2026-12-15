"""When is every caption word spoken (Telugu + English)? Writes <folder>/words.json and <folder>/build/heard.txt.

Line starts and ends come from timing.json (exact). Inside a line, the word times of a multilingual Whisper
are matched to the caption. Whisper writes English terms in Telugu letters ("database" = "డేటాబేస్"), so both sides
are first turned into a rough sound skeleton (consonants only). Words it cannot match are spread by length between
the matched ones; pauses in the clip are tied to the punctuation. Without Whisper everything is spread that way.
heard.txt = what Whisper heard next to the script: read it, it is the voice check.
Usage: python3 studio/align_te.py ../youtube/epNNN      WHISPER_TE=medium for another model
"""
import hashlib, json, os, re, subprocess, sys
from difflib import SequenceMatcher
import numpy as np
d = sys.argv[1]; os.makedirs(f"{d}/build", exist_ok=True)
L = json.load(open(f"{d}/episode.json"))["lines"]; tm = json.load(open(f"{d}/timing.json"))["lines"]
caps = [l.get("cap", l["say"]) for l in L]
C = dict(zip("కఖగఘఙచఛజఝఞటఠడఢణతథదధనపఫబభమయరఱలళవశషసహ", "kkkknsssjnttttnttttnpppp" + "myrrllvssshh"))
C.update({"జ": "s", "ఝ": "s", "హ": "", "ఫ": "p", "భ": "p", "బ": "p", "మ": "m", "య": "", "ర": "r", "ఱ": "r", "ల": "l", "ళ": "l", "వ": "v", "శ": "s", "ష": "s", "స": "s", "ం": "n", "ఙ": "n", "ఞ": "n"})
SPELL = dict(a="", b="p", c="s", d="t", e="", f="p", g="s", h="s", i="", j="s", k="k", l="l", m="m", n="n", o="", p="p", q="k", r="r", s="s", t="t", u="", v="v", w="tpl", x="ks", y="v", z="s")
E1 = dict(b="p", d="t", g="k", j="s", q="k", z="s", f="p", c="k", w="v", x="ks", h="", y="")
def skel(w):
    w = w.strip()
    if re.search("[ఀ-౿]", w): s = "".join(C.get(c, "") for c in w)
    else:
        w0 = re.sub(r"[^A-Za-z]", "", w)
        if w0 == "PostgreSQL": return "pstkrskl"
        if w0.isupper() and len(w0) <= 5 and w0 not in ("WAL", "VACUUM", "ACID"): return "".join(SPELL[c] for c in w0.lower())
        w1 = re.sub("tion|sion", "sn", w0.lower()); w1 = re.sub("c(?=[eiy])", "s", w1).replace("ck", "k").replace("ch", "s").replace("ph", "p").replace("th", "t").replace("sh", "s")
        s = "".join(E1.get(c, c) for c in w1 if c not in "aeiou")
    return re.sub(r"(.)\1+", r"\1", s)
def weight(w):  # about how long a word takes to say
    if re.search("[ఀ-౿]", w): return 0.6 + len(re.findall("[అ-హ]", w)) - 0.6 * w.count("్")
    w0 = re.sub(r"[^A-Za-z0-9]", "", w)
    if w0 == "PostgreSQL": return 5
    if w0.isupper() and len(w0) <= 5 and w0 not in ("WAL", "VACUUM"): return 0.4 + 1.3 * len(w0)
    return 0.6 + max(1, len(re.findall("[aeiouy]+|\\d", w0.lower()))) * 1.15
pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{d}/voice.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
H = 80; db = 20 * np.log10(np.sqrt((audio[:len(audio) // H * H].reshape(-1, H) ** 2).mean(1)) + 1e-6); quiet = db < np.percentile(db, 95) - 30
pauses, i = [], 0
while i < len(quiet):
    j = i
    while j < len(quiet) and quiet[j]: j += 1
    if j - i >= 24: pauses.append((i * H / 16000, j * H / 16000))
    i = max(j, i + 1)
model = None
try:
    from faster_whisper import WhisperModel
    name = os.environ.get("WHISPER_TE", "large-v3-turbo"); model = WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 2); how = f"whisper {name}"
except Exception as e: how = f"estimated by word length (Whisper not available: {type(e).__name__})"
cf = f"{d}/build/whisper.json"; cache = json.load(open(cf)) if os.path.exists(cf) else {}  # unchanged clips are not heard twice
out, log, weak = [], [], []
for li, (cap, t) in enumerate(zip(caps, tm)):
    a, b = t["a"], t["b"]; words = cap.split(); n = len(words); known = {0: a}
    ps = [(x, y) for x, y in pauses if x > a + 0.15 and y < b - 0.12]
    # 1. pauses <-> punctuation: cost = distance between the pause and where the length estimate puts the break
    wt = [weight(w) for w in words]; tot = sum(wt); speech = (b - a) - sum(y - x for x, y in ps)
    stops = [k + 1 for k, w in enumerate(words[:-1]) if w[-1] in ".?!,:"]
    if stops and ps:
        cum = np.cumsum([0] + wt) / tot
        sp = []; gone = 0
        for x, y in ps: sp.append((x - a - gone) / speech); gone += y - x
        m, q = len(stops), len(ps); INF = 1e9; big = 0.09
        D = np.full((m + 1, q + 1), INF); D[0, :] = 0; D[:, 0] = np.arange(m + 1) * big; bt = {}
        for u in range(1, m + 1):
            strong = words[stops[u - 1] - 1][-1] in ".?!"
            for v in range(1, q + 1):
                opt = [(D[u - 1, v - 1] + abs(cum[stops[u - 1]] - sp[v - 1]) - 0.1 * min(0.5, ps[v - 1][1] - ps[v - 1][0]), "m"), (D[u, v - 1], "p"), (D[u - 1, v] + big * (1.5 if strong else 0.6), "s")]
                D[u, v], bt[u, v] = min(opt)
        u, v = m, q
        while u and v:
            k = bt[u, v]
            if k == "m": known[stops[u - 1]] = ps[v - 1][1]; u -= 1; v -= 1
            elif k == "p": v -= 1
            else: u -= 1
    heard = ""
    # 2. Whisper words, clip by clip
    if model:
        clip = audio[int(max(0, a - 0.05) * 16000):int((b + 0.15) * 16000)]
        key = hashlib.sha1(name.encode() + clip.tobytes()).hexdigest()[:12]
        if key not in cache:
            segs, _ = model.transcribe(clip, language="te", word_timestamps=True, beam_size=4, condition_on_previous_text=False, temperature=0)
            cache[key] = [(w.word, float(w.start), float(w.end)) for s in segs for w in s.words]; json.dump(cache, open(cf, "w"), ensure_ascii=False)
        hw = [(w, s + a - 0.05, e + a - 0.05) for w, s, e in cache[key]]; heard = "".join(w for w, _, _ in hw).strip()
        dc = [(k, c) for k, w in enumerate(words) for c in skel(w)]
        wc = [(c, s + (e - s) * i / max(1, len(sk)), i) for w, s, e in hw for sk in [skel(w)] for i, c in enumerate(sk)]
        sm = SequenceMatcher(None, "".join(c for _, c in dc), "".join(c[0] for c in wc), autojunk=False); ok = 0
        pos = {}
        for x, y, z in sm.get_matching_blocks():
            if z >= 2:
                ok += z
                for i in range(z): pos[x + i] = wc[y + i][1]
        first = {}
        for i, (k, _) in enumerate(dc): first.setdefault(k, i)
        for k, i in first.items():
            if k and k not in known and i in pos: known[k] = pos[i]
        if ok < 0.55 * len(dc): weak.append(li)
        log.append(f"{li:2d} match {ok / max(1, len(dc)):.0%}\n   script {cap}\n   heard  {heard}")
    # 3. keep times in order, fill the rest by length (pauses from the punctuation win over Whisper)
    ks = [0]
    for k in sorted(known):
        if k and known[k] > known[ks[-1]] + 0.05 * (k - ks[-1]) and known[k] < b - 0.05 * (n - k): ks.append(k)
    ks.append(n); known[n] = b; ts = [0.0] * n
    for p, q in zip(ks, ks[1:]):
        s = sum(wt[p:q]); acc = 0
        for k in range(p, q): ts[k] = known[p] + (known[q] - known[p]) * acc / s; acc += wt[k]
    out.append([{"w": w, "t": round(x, 2)} for w, x in zip(words, ts)])
json.dump(out, open(f"{d}/words.json", "w"), ensure_ascii=False)
open(f"{d}/build/heard.txt", "w").write("\n".join(log))
print(f"word times: {how}. Voice ends at {tm[-1]['b']:.2f} s" + (f"\nWARN  lines {weak}: weak match, read build/heard.txt" if weak else ""))
for li, r in enumerate(out): print(f"{li:2d} " + " ".join(f"{x['w']}|{x['t']}" for x in r))
