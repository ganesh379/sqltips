#!/usr/bin/env bash
# Telugu variant of studio.sh (YouTube channel PostgreSQL DBA Telugu). Run from series/.
#   ./studio/studio_te.sh ep001 voice             script check, Sarvam voice, word times (needs SARVAM_API_KEY)
#   ./studio/studio_te.sh ep001 stills 1.5 12 30  chosen frames + contact sheet, text-fit check
#   ./studio/studio_te.sh ep001 sheets            2 frames per spoken line as contact sheets (12 per sheet)
#   ./studio/studio_te.sh ep001 render            sounds, full render, loudness, file checks -> youtube/ep001/reel.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
EP="$1"; MODE="$2"; shift 2
D="../youtube/$EP"; B="$D/build"; C="Ep${EP#ep}"; mkdir -p "$B" public
SPEAKER="${TE_SPEAKER:-tarun_te_narration}"
if [ "$MODE" = voice ]; then
  python3 check_episode_te.py "$D" --script
  python3 - "$D" <<'PY'
import json, sys
sys.path.insert(0, "../pipeline")
from pronounce_te import speakable_te
d = sys.argv[1]; L = json.load(open(f"{d}/episode.json"))["lines"]
json.dump([{"say": speakable_te(l["say"]), "cap": l.get("cap", l["say"])} for l in L], open(f"{d}/script.json", "w"), ensure_ascii=False, indent=1)
PY
  python3 -c "import sarvamai, faster_whisper" 2>/dev/null || pip install -q --break-system-packages sarvamai faster-whisper || true
  TTS_PACE="${TTS_PACE:-1.0}" python3 ../pipeline/make_voice.py "$D" te-IN "$SPEAKER" > "$B/voice.log" || { tail -5 "$B/voice.log"; exit 1; }
  head -1 "$B/voice.log"; python3 check_episode_te.py "$D"
  HF_HUB_DISABLE_PROGRESS_BARS=1 python3 studio/align_te.py "$D" 2>/dev/null
  exit 0
fi
[ -f "src/studio-te/$C.tsx" ] || { echo "ERROR src/studio-te/$C.tsx does not exist yet"; exit 1; }
printf '// Written by studio/studio_te.sh: the Telugu episode being built.\nexport { %s as Episode, META } from "./%s";\n' "$C" "$C" > src/studio-te/current.tsx
npx tsc --noEmit
sed 's#src/studio/current.tsx#src/studio-te/current.tsx#' studio/meta.mjs > studio/.meta_te.mjs; sed 's#src/index.ts#src/index-te.ts#' studio/stills.mjs > studio/.stills_te.mjs
trap 'rm -f studio/.meta_te.mjs studio/.stills_te.mjs' EXIT
node studio/.meta_te.mjs "$B"
sheet() { rm -f "$B"/sheet_*.jpg; local f=("$1"/*.jpg) i=0 n=1; while [ $i -lt ${#f[@]} ]; do montage -label '%t' "${f[@]:$i:12}" -resize 430x -tile 6x -geometry +6+6 "$B/sheet_$n.jpg"; echo "$B/sheet_$n.jpg"; i=$((i+12)); n=$((n+1)); done; }
case "$MODE" in
  stills) rm -rf "$B/stills"; node studio/.stills_te.mjs "$B/stills" "$@" 2>&1 | grep -v -i -E "memory|docker|rspack"; sheet "$B/stills" ;;
  sheets)
    T=$(python3 - "$D" <<'PY'
import json, sys
W = json.load(open(f"{sys.argv[1]}/words.json")); o = [0.05]
for i, l in enumerate(W):
    a, z = l[0]["t"], (W[i + 1][0]["t"] if i + 1 < len(W) else l[-1]["t"] + 1.2)
    o += [a + (z - a) * 0.45, z - 0.15]
print(*[round(x, 2) for x in o])
PY
)
    rm -rf "$B/stills"; node studio/.stills_te.mjs "$B/stills" $T 2>&1 | grep -v -i -E "memory|docker|rspack"; sheet "$B/stills" ;;
  render)
    python3 studio/sfx.py "$D/voice.wav" "$B/meta.json" "$B/mix.wav"
    npx remotion render src/index-te.ts Studio "$B/video.tmp.mp4" --concurrency="${CONCURRENCY:-2}" --log=error --muted
    ffmpeg -v error -y -i "$B/video.tmp.mp4" -i "$B/mix.wav" -map 0:v -map 1:a -c:v copy -af aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$D/reel.mp4"
    python3 studio/verify.py "$D/reel.mp4" "$B/meta.json"
    python3 -c "import json,sys; e=json.load(open('$B/meta.json'))['end']; sys.exit('ERROR longer than 178 s') if e>=178 else print('length is right for a Short')" ;;
  *) echo "unknown step $MODE"; exit 1 ;;
esac
