"""Is the finished file right? Size, length, frame count, even frame times, loudness, full decode."""
import json, re, subprocess, sys
f, meta = sys.argv[1:3]; m = json.load(open(meta)); run = lambda c: subprocess.run(c, capture_output=True, text=True)
j = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,codec_type,width,height,r_frame_rate,duration:format=duration,size", "-of", "json", f]).stdout)
v = next(s for s in j["streams"] if s["codec_type"] == "video"); a = next(s for s in j["streams"] if s["codec_type"] == "audio")
pts = [float(x.strip(",")) for x in run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0", f]).stdout.split()]; pts.sort()
uneven = sum(not .0325 < y - x < .0342 for x, y in zip(pts, pts[1:]))
dec = run(["ffmpeg", "-v", "error", "-i", f, "-f", "null", "-"]).stderr.strip()
loud = re.findall(r"I:\s+(-?[\d.]+) LUFS", run(["ffmpeg", "-i", f, "-af", "ebur128", "-vn", "-f", "null", "-"]).stderr)[-1]
err = []
if (v["width"], v["height"], v["codec_name"], v["r_frame_rate"], a["codec_name"]) != (1080, 1920, "h264", "30/1", "aac"): err.append(f"wrong format {v} {a}")
if len(pts) != round(m["end"] * 30): err.append(f"{len(pts)} frames, expected {round(m['end'] * 30)}")
if uneven: err.append(f"{uneven} uneven frame gaps")
if abs(float(v["duration"]) - float(a["duration"])) > .12: err.append(f"picture {v['duration']} s, sound {a['duration']} s")
if dec: err.append("does not decode cleanly: " + dec[:200])
if not 85 <= m["end"] <= 188: err.append(f"length {m['end']:.0f} s is outside 85 to 188 s")
if int(j["format"]["size"]) > 95e6: err.append("file is over 95 MB (GitHub refuses 100 MB)")
for e in err: print("ERROR", e)
print(f"{f}: {float(j['format']['duration']):.1f} s, {int(j['format']['size']) / 1e6:.0f} MB, {len(pts)} frames, {loud} LUFS, {'NOT OK' if err else 'OK'}")
sys.exit(bool(err))
