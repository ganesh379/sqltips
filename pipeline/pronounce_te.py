"""Telugu voice text: Telugu script stays as it is, the English terms between it are respelled by pronounce.py.
Usage: from pronounce_te import speakable_te      Test: python3 pronounce_te.py "psql లో WAL చూడండి"
"""
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from pronounce import speakable

TE = r"ఀ-౿‌‍"
# Respellings that the Telugu voice needs on top of pronounce.py (picked by listening back with speech-to-text).
EXTRA = {"pg_tblspc": "P-G table-space"}

def speakable_te(text: str) -> str:
    out = []
    for part in re.split(rf"([{TE}]+)", text):
        if re.search(r"[A-Za-z]", part):
            a = re.match(r"\s*", part).group(0); b = re.search(r"\s*$", part).group(0)
            part = part.strip()
            for k, v in EXTRA.items():
                part = re.sub(rf"(?<![\w-]){re.escape(k)}(?![\w-])", v, part)
            part = a + speakable(part) + b
        out.append(part)
    return re.sub(r"\s{2,}", " ", "".join(out)).strip()

if __name__ == "__main__":
    for x in sys.argv[1:] or [sys.stdin.read()]: print(speakable_te(x))
