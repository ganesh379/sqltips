#!/usr/bin/env bash
# Build one episode in the "Studio" look. Run from series/.
#   ./studio/studio.sh ep044 voice              script checks, Sarvam voice, word times (needs SARVAM_API_KEY)
#   ./studio/studio.sh ep044 stills 1.5 12 30   chosen frames + contact sheet, text-fit check
#   ./studio/studio.sh ep044 sheets             2 frames per spoken line as contact sheets (12 per sheet)
#   ./studio/studio.sh ep044 render             sounds, full render, loudness, file checks -> final.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
EP="$1"; MODE="$2"; shift 2
D="episodes/$EP"; B="$D/build"; C="Ep${EP#ep}"; mkdir -p "$B" public
if [ "$MODE" = voice ]; then
  python3 check_episode.py "$D" --studio
  python3 - "$D" <<'PY'
import json, sys
d = sys.argv[1]; json.dump(json.load(open(f"{d}/episode.json"))["lines"], open(f"{d}/script.json", "w"), ensure_ascii=False, indent=1)
PY
  python3 ../pipeline/make_voice.py "$D" en-IN kalpit_en_edtech > "$B/voice.log" || { tail -5 "$B/voice.log"; exit 1; }
  head -1 "$B/voice.log"; python3 check_episode.py "$D" --studio
  python3 -c "import faster_whisper" 2>/dev/null || pip install -q --break-system-packages faster-whisper || true
  HF_HUB_DISABLE_PROGRESS_BARS=1 python3 studio/align.py "$D" 2>/dev/null
  exit 0
fi
[ -f "src/studio/$C.tsx" ] || { echo "ERROR src/studio/$C.tsx does not exist yet"; exit 1; }
printf '// Written by studio/studio.sh: the episode being built.\nexport { %s as Episode, META } from "./%s";\n' "$C" "$C" > src/studio/current.tsx
npx tsc --noEmit
node studio/meta.mjs "$B"
sheet() { rm -f "$B"/sheet_*.jpg; local f=("$1"/*.jpg) i=0 n=1; while [ $i -lt ${#f[@]} ]; do montage -label '%t' "${f[@]:$i:12}" -resize 430x -tile 6x -geometry +6+6 "$B/sheet_$n.jpg"; echo "$B/sheet_$n.jpg"; i=$((i+12)); n=$((n+1)); done; }
case "$MODE" in
  stills) rm -rf "$B/stills"; node studio/stills.mjs "$B/stills" "$@" 2>&1 | grep -v -i -E "memory|docker|rspack"; sheet "$B/stills" ;;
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
    rm -rf "$B/stills"; node studio/stills.mjs "$B/stills" $T 2>&1 | grep -v -i -E "memory|docker|rspack"; sheet "$B/stills" ;;
  render)
    python3 studio/sfx.py "$D/voice.wav" "$B/meta.json" "$B/mix.wav"
    npx remotion render src/index.ts Studio "$B/video.tmp.mp4" --concurrency="${CONCURRENCY:-2}" --log=error --muted
    ffmpeg -v error -y -i "$B/video.tmp.mp4" -i "$B/mix.wav" -map 0:v -map 1:a -c:v copy -af aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$D/final.mp4"
    python3 studio/verify.py "$D/final.mp4" "$B/meta.json" ;;
  *) echo "unknown step $MODE"; exit 1 ;;
esac
