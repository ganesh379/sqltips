"""Voice check: Sarvam speech-to-text writes down every clip, next to the script. Read it and fix wrong or missing words.
(Whisper is only used for timing: it sometimes loops on Telugu.)  Usage: python3 studio/listen_te.py ../youtube/epNNN [line ...]"""
import glob, json, os, sys
from sarvamai import SarvamAI
d = sys.argv[1]; L = json.load(open(f"{d}/episode.json"))["lines"]; pick = [int(x) for x in sys.argv[2:]] or range(len(L))
c = SarvamAI(api_subscription_key=os.environ["SARVAM_API_KEY"])
for i in pick:
    f = glob.glob(f"{d}/voice/{i:02d}-*.wav")[0]
    r = c.speech_to_text.transcribe(file=open(f, "rb"), model="saaras:v3", mode="codemix", language_code="te-IN")
    print(f"{i:2d} script {L[i]['say']}\n   heard  {r.transcript}")
