"""Script and voice gate for one Telugu episode (YouTube). Same spirit as check_episode.py.
Usage: python3 check_episode_te.py ../youtube/epNNN     Exit code 1 = must be fixed."""
import json, re, sys
from difflib import SequenceMatcher
from pathlib import Path
d = Path(sys.argv[1]); e = json.loads((d / "episode.json").read_text()); L = e["lines"]
err, warn = [], []
TE = r"[ఀ-౿]"
full = lambda l: l.get("cap", l["say"])
if not 14 <= len(L) <= 24: err.append(f"{len(L)} lines; use 14 to 24")
if len(L[0]["say"].split()) > 12: err.append("line 0 (hook) is longer than 12 words")
for i, l in enumerate(L):
    for k in (l["say"], full(l)):
        if re.search("[–—]", k): err.append(f"line {i}: dash; rewrite without it")
        if re.search(r"instagram|tomorrow|రేపు|daily_sql|\bfollow\b", k, re.I): err.append(f"line {i}: forbidden word (Instagram, tomorrow, Follow)")
        if re.search(rf"{TE}[A-Za-z]|[A-Za-z]{TE}", k): err.append(f"line {i}: put a space between Telugu and English letters")
        if "◌" in k or re.search(r"(^|\s)[ా-్]", k): err.append(f"line {i}: a Telugu vowel sign without its letter")
    if not re.search(TE, l["say"]): warn.append(f"line {i}: no Telugu at all")
    if re.search(r"\d", l["say"]): warn.append(f"line {i}: digits in 'say'; write numbers as Telugu words there, digits in 'cap'")
    n = lambda s: re.sub(r"[\W\d_]", "", s.lower())
    if SequenceMatcher(None, n(l["say"]), n(full(l)), autojunk=False).ratio() < 0.75: err.append(f"line {i}: 'cap' must be the full spoken sentence")
last = L[-1]["say"].lower()
if "subscribe" not in last: err.append("last line must ask to subscribe")
all_ = " ".join(l["say"] for l in L); te = len(re.findall(TE, all_)); en = len(re.findall("[A-Za-z]", all_))
if te < en * 0.7: warn.append(f"too much English: {te} Telugu letters, {en} Latin letters")
tm = d / "timing.json"
if tm.exists() and "--script" not in sys.argv:
    t = json.loads(tm.read_text()); v = t["lines"][-1]["b"]
    if len(t["lines"]) == len(L):
        if not 80 <= v <= 170: err.append(f"voice is {v:.0f} s; use 80 to 170 s")
        for i, (l, x) in enumerate(zip(L, t["lines"])):
            r = len(l["say"]) / (x["b"] - x["a"])
            if not 7 <= r <= 24: warn.append(f"line {i}: {r:.0f} characters a second; listen to this clip again")
for x in err: print("ERROR", x)
for x in warn: print("WARN ", x)
print(f"check_episode_te ep{e['ep']:03d}: {len(err)} errors, {len(warn)} warnings"); sys.exit(bool(err))
