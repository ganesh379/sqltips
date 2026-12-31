# PostgreSQL DBA Telugu: how one episode is made

Daily YouTube Shorts for https://www.youtube.com/@PostgresqlDba-Telugu. The scheduled task's prompt has the rules and
limits; this file has the working setup, so a run only needs this file, the English script and the newest `EpNNN.tsx`.
The English Instagram series uses other files (`series/src/studio`, `studio.sh`): never change those for Telugu.

## Quick start

```bash
# small, fast clone: the full branch is many hundred MB and times out
git clone -q --depth 1 --filter=blob:none --no-checkout -b instagram-media https://github.com/ganesh379/sqltips ~/media
cd ~/media && git sparse-checkout set --no-cone '/series/' '/pipeline/' '/youtube/' '/README.md' '/.gitignore' '!/series/episodes/*/reel.mp4' '!/youtube/*/reel.mp4'
git checkout -q instagram-media          # "git add -A ." is safe in this sparse checkout; new reel.mp4 needs: git add --sparse
cd series && npm ci --no-audit --no-fund && pip install -q --break-system-packages sarvamai faster-whisper
# 1. write ../youtube/epNNN/episode.json, then (SARVAM_API_KEY exported in the same call; takes about 6 minutes, run it in the background)
./studio/studio_te.sh epNNN voice
python3 studio/listen_te.py ../youtube/epNNN          # voice check: what a listener hears, next to the script
# 2. write src/studio-te/EpNNN.tsx
./studio/studio_te.sh epNNN stills 1.5 12 30          # while designing
./studio/studio_te.sh epNNN sheets                    # 2 frames per line, build/sheet_N.jpg: look at each
./studio/studio_te.sh epNNN render                    # about 10 to 15 minutes, background; writes ../youtube/epNNN/reel.mp4
```

## Checking facts: use the official manual offline

Ganesh gets approval notifications when a run opens web pages such as postgresql.org subpages (2026-12-15). He wants runs
that need nothing from him. So do not open documentation pages on the web: read the same official manual from its package.

```bash
mkdir -p /tmp/pgdoc && cd /tmp/pgdoc && /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null 2>&1
apt-get download postgresql-doc-19 2>/dev/null; dpkg-deb -x postgresql-doc-19_*.deb x      # the newest major version
grep -il "dead row" x/usr/share/doc/postgresql-doc-19/html/*.html                          # find the page
python3 -c "import re,html,sys;print(html.unescape(re.sub(r'<[^>]+>','',open(sys.argv[1]).read())))" x/usr/share/doc/postgresql-doc-19/html/routine-vacuuming.html
```
Do not install the package: this machine leaves out /usr/share/doc. If a fact is not in the manual, leave it out of the
video; do not open a page for it unless the script cannot be right without it.

## Files

| File | What it is |
|---|---|
| `youtube/epNNN/` | `episode.json`, `timing.json`, `words.json`, `description.txt`, `reel.mp4` (committed); `voice/`, `build/` (ignored) |
| `youtube/posted.md` | one line per scheduled video |
| `series/src/studio-te/kit.tsx` | Telugu kit: re-exports the English kit and adds font, `clock`, `Te`, `Ico`, `Logo` |
| `series/src/studio-te/full.tsx` | the approved full-screen frame: `StudioFull`, `Panel`, `Pill`, zone constants |
| `series/src/studio-te/EpNNN.tsx` | the episode. `Ep001.tsx` is the worked example |
| `series/studio/studio_te.sh` | build: voice, stills, sheets, render |
| `series/studio/align_te.py` | word times (Whisper large-v3-turbo, pauses tied to punctuation, rest by length) |
| `series/studio/listen_te.py` | voice check with Sarvam speech-to-text. Whisper sometimes loops on Telugu; that is not a voice fault |
| `series/check_episode_te.py` | script and length gate |
| `pipeline/pronounce_te.py` | respells the English terms only; add fixes to `EXTRA` |

## Decisions, the same in every episode

- Voice: `tarun_te_narration`, bulbul:v4-flash, te-IN, pace 1.0. Episode 1: 2,020 characters of `say` gave 159 s, so stay
  under about 2,100 characters.
- Script: `say` has Telugu words for numbers, `cap` (only when different) the same sentence with digits. English terms in
  Latin letters, a space before ని, కి, లో, గా.
- Font: Noto Sans Telugu joins the families StudioInter and StudioMono for Telugu letters only. Use `Te` for Telugu
  headlines (line height 1.42, no letter spacing). `Txt` has tight letter spacing: English only.
- Yellow `#FFDE59` only for branding (header, Subscribe). Meaning colours: blue, orange, green, red as in
  `series/studio/README.md`; give each one meaning per episode and keep it.
- Last line: next topic, then subscribe. Closing card: `Outro` in Ep001.

## The design for every episode: full screen, no subtitles

Ganesh approved this on 2026-12-15 for all Telugu episodes. `src/studio-te/Ep001.tsx` is the worked example: start from it,
with `StudioFull`, `Panel` and `Pill` from `src/studio-te/full.tsx`. Never show subtitles.

Scenes are drawn in real screen pixels (camera x 540, y 800, s 1; it only breathes, see `calm` in Ep001):

| Zone | Use |
|---|---|
| y 92 to 296 | brand header, then the section name (from `chapters`) |
| y 306 to 830 | full width, x 40 to 1040: the main object of the episode, always visible, changing state |
| y 840 to 1522 | x 40 to 930 only, the like, comment and share buttons are to the right: the panels for the step being explained |
| y 1548 to 1920 | black band with the handle. YouTube writes the channel name and title here. Nothing important |

- Fill both zones all the time. Parts that come later stand there as dashed, grey boxes. No empty half cards.
- Text: titles 42 px or more, main words 44 to 56, small labels 31 or more, headlines 110 to 140.
- Because there are no subtitles, every key point must be readable on screen as it is spoken. Hook in large Telugu.
- Terminal: 940 wide, scaled to 1000. Its lower right corner may be covered, so keep output to the left.
- `Studio` in `kit.tsx` (90%, with subtitles) is the old frame. Do not use it.

## Learned

- Roll the title number early, otherwise a wrong number stands there for seconds.
- psql on a test server: `CREATE INDEX CONCURRENTLY` waits for a long query that runs at the same time.
- Plain VACUUM makes space reusable; ANALYZE refreshes planner statistics (the English Ep 1 script mixed the two).
- Ep 2: 2,102 characters gave 182 s of voice, because spelled terms (D-B-M-S, S-Q-L, Postgres-Q-L) are slow. With many of them stay under
  about 1,900 characters. Voice ends at 168 s at most, so that the whole video stays under 175 s.
- `align_te.py` can be up to 3 s wrong in lines of very short sentences ("Database అంటే data. DBMS అంటే software."). When it
  prints "weak match", compare the word times with the real pauses in voice.wav and correct words.json by hand.
- Ep002.tsx has reusable pieces: `Box` (centred box with a tone), `Stage`, dashed grey placeholders for parts that come later.
- Look at stills about 1 s after each scene starts: that is where empty panels show up.
- Ep 3: 2,080 characters gave 164 s. Ep003.tsx has a map of the whole server (`Map_`: client, postmaster, backends, shared buffers, helpers,
  files) that fills up part by part, and `Later` (a box that stands dashed and grey until its moment, then pops in). Reuse both.
- Ep 4: 2,150 characters gave 169 s. `src/studio-te/parts.tsx` now holds the shared pieces (`Box`, `Later`, `Stage`, `Dot`, `Dark`, `calm`, tones,
  `TitlePage`, `Closing`): import them instead of copying. Ep004.tsx has `ErrStage` (a word loses a letter, then the real psql error) and a map of the
  query steps (`Map_`). Give every lower panel a grey "?" version from its first second. `tsc` stops on unused imports.
- First clone in a run: use the Quick start lines above, never the plain clone in the prompt (it times out after 2 minutes).
- Ep 5: 2,094 characters gave 165 s (voice), 167.8 s video. Ep005.tsx has a process map (`Map_`: clients, backends, postmaster with
  helper chips, shared memory, walsender, parallel worker pool) with crash and "ended" states. A local PostgreSQL 16 is installed in the
  run container (`pg_ctlcluster 16 main start`): real ps / pg_stat_activity / kill -9 / pg_terminate_backend output came from it
  (youtube/ep005/terminal.txt). Debian shows `postgres: 16/main: checkpointer` (cluster_name). As a plain role, pg_stat_activity hides
  backend_type of other users' processes, so query as postgres.
- The English scripts can be slightly loose: "autovacuum launcher runs only when autovacuum is on" ignores the anti-wraparound start;
  say "depends on the setting". Check each claim before voicing.
- align_te.py put a line's second sentence 0.8 s late without a "weak match" warning (Ep 5 line 22). `ffmpeg -af silencedetect=n=-35dB:d=0.2`
  on the line shows the real pauses.
- The plain clone also worked with `--depth 1 --filter=blob:limit=20m` and a 10-minute timeout (4.4 GB); the sparse Quick start is still faster.
- Ep 6: 2,074 characters gave 168.3 s (many spelled terms: app D-B, report D-B, init D-B, F-D-W), 170.4 s video. Stay near 2,000 when
  the script has many such names. Ep006.tsx has a hierarchy map (`Map_`: instance bar, cluster box with PGDATA and global chips,
  appdb with public and billing schemas, default databases, reportdb) with `fx` states: connected, blocked (red X), ok (green check),
  fdw, shared WAL bar, physical backup frame. `kit.tsx` now has the icons `folder` and `table`. Real psql output: youtube/ep006/terminal.txt.
- Ep 4 (post 6b2452041944729d888a2085) failed in Buffer with "daily posting limit for this channel has been reached": Ep 3 went out late
  (07:12 IST on 19 Dec) and Ep 4 was due 19:00 the same day. The task may not edit posts, so Ganesh has to re-queue it in Buffer.
- Ep 7: 2,023 characters at pace 1.0 gave 176.7 s (many spelled names: pg_wal, pg_xact, OID, PG_VERSION). Cut to 1,947 and
  `TTS_PACE=1.04 ./studio/studio_te.sh epNNN voice` gave 168.7 s; the pace is in the clip hash, so all lines re-voice. Ep007.tsx has a
  PGDATA map (`Map_`: folder bar with path or mode chip, 3 x 3 grid of entries) with `fx` states pidGone, grow, bad, mode.
  `kit.tsx` now has the icons `file`, `link`, `trash`. For OIDs 16384/16385 in a demo, recreate the cluster first
  (`pg_dropcluster 16 main --stop && pg_createcluster 16 main --start`). Real output: youtube/ep007/terminal.txt.
- Telugu wording: "ఎప్పుడూ ... కాదు" can be heard as "never". For "not always" say "ప్రతిసారీ ... కాకపోవచ్చు".
- align_te.py was up to 2 s late in lines 4, 14 and 20 of Ep 7 without a warning; check silencedetect on lines with long pauses.
- Ep 8: 1,957 characters at `TTS_PACE=1.05` gave only 148.8 s (few spelled names), 151 s video; pace 1.0 would have been fine.
  Ep008.tsx has a page map (`Map_`: table file as 6 page tiles, one page opened into header / line pointers / free space /
  tuples / special, `fx.grow` moves pointers and tuples towards each other) and `Tiles`. Real output: youtube/ep008/terminal.txt
  (orders(id int primary key, item text), 1,000 rows of 'book': 6 pages, 185 tuples in page 0, lp_off 8152, row 2 to (5,76)).
- The mono font turns `<=` into a `≤` ligature. Wrap a `Term` in an `Abs` with `fontVariantLigatures: "none"` and
  `fontFeatureSettings: '"liga" 0, "calt" 0'` (Ep008.tsx), so commands read exactly as typed.
- Ep 6 (post 6b26f454425e7504c45e5e3c) is in Buffer with status error (daily posting limit, Ep 5 went out late on 21 Dec 09:12 IST).
- Ep 9: 1,989 characters at `TTS_PACE=1.03` gave 167.4 s. Sarvam repeated "random U-U-I-D" in line 14 (14.8 s, 7.6 characters a
  second; listen_te heard it three times). After voicing, list seconds and characters a second per line: a line far under 10 may hold a
  repeat. Rewording the line ("gen_random_uuid దాన్ని random గా తయారు చేస్తుంది") fixed it, 164.0 s.
- Whisper could not be downloaded in the Ep 9 run (LocalEntryNotFoundError), so align_te.py used length estimates; line starts stay exact.
  Anchor panels to line starts and give each lower panel its grey "?" from the stage start.
- psql shows `appdb(#` as the continuation prompt while a "(" is open (and `appdb'#` inside a quote). Keep such commands on one line, or
  break only where nothing is open, so the shown prompt is the real one.
- listen_te hears "char" as "4" (Hindi చార్): not a voice fault.
- Ep009.tsx has `Shelf` (13 type tiles in 3 rows that fill in and light per step), `Head` (dashed question box that turns into the
  answer) and real psql blocks with `Dark`. Real output: youtube/ep009/terminal.txt.

- Ep 10: 2,026 characters at `TTS_PACE=1.05` gave 162.5 s (many spelled names: P-S-Q-L, D-U, D-T, conninfo). `words.json` follows `cap`,
  so cue digits as written there (`w(0, "5")`, not the Telugu number word). Whisper looped on line 12; word times were fixed from
  silencedetect pauses. When remapping two ranges of one line, remap the later range first, or a word moves twice.
- Real interactive psql output (prompts included): `(sleep 1; while IFS= read -r l; do printf '%s\n' "$l"; sleep 0.4; done < in.txt) |
  su postgres -c "PAGER=cat script -q -c 'psql -P pager=off -U postgres -d appdb' /dev/null"`, then strip escapes. Without pager=off the
  pager eats the input. For a normal-user prompt (`appdb=>`) with peer auth: `useradd -M app_user`, then `su app_user -s /bin/bash -c ...`.
- Ep010.tsx has `Flow` (you, psql, server with state text), a command `Shelf`, `Bar` (dark command bar that types the command of each
  line and shows the real prompt: appdb=#, appdb-#, "# = superuser" badge) and `Term` (Dark without mono ligatures). Real output:
  youtube/ep010/terminal.txt. An empty Dark block waiting for its cue looks broken: show a dashed grey "?" box until then.
- Buffer refuses a YouTube description that contains < or > (400 "cannot contain < or > characters"): write "greater-than sign".
- Ep 11: 2,047 characters (2,142 after respelling) at `TTS_PACE=1.07` gave 166.0 s, 168.0 s video. Compare the respelled length
  (`speakable_te`) with earlier episodes, not the raw one: about 12.8 respelled characters a second at pace 1.05 to 1.07.
  The plain clone in the prompt timed out again; `--depth 1 --filter=blob:limit=5m` with a 10-minute timeout took 4.5 minutes.
  `git add` stops on an ignored file (script.json) and commits nothing: add only timing.json, words.json, terminal.txt.
- Ep011.tsx has a config map (`LocBar`: data directory or /etc path with a chip; `Files`: 3 file tiles with an error state;
  auto.conf tile plus a server box whose state follows the story: reload, restart needed, not reloaded, old rules stay),
  `Row` (one-line Later with text left and right) and a pg_hba first-match scan (`MatchS`). Real output: youtube/ep011/terminal.txt.
- Ubuntu postgresql.conf: line 130 `shared_buffers = 128MB  # min 128kB`, line 818 `include_dir = 'conf.d'`. pg_reload_conf()
  returns t even when pg_hba.conf has an error; only the log says "was not reloaded". Restore pg_hba.conf after such a demo.
- Ep 8 (post 6b2996dabbee64b4564c0763) is in Buffer with status error (daily posting limit); Ganesh has to re-queue it.
- Ep 12: 2,146 characters (2,168 respelled) at `TTS_PACE=1.08` gave 157.5 s, 159.7 s video. The plain clone in the prompt worked
  this time with a 9-minute timeout. Ep012.tsx has a version card (`VerCard`: major box and minor box whose value follows the story,
  status pill) and `Tiles` (majors 14 to 18: current, from / to, read notes, until year, end of life), plus `Rows` (n rows that fill
  the lower zone). Real output: youtube/ep012/terminal.txt.
- Check time-bound claims in the English script against the PGDG repository (`apt-cache madison postgresql-NN` after
  apt.postgresql.org.sh): on 2026-12-26 it had 16.16, 14.25, 18.7 and 19.0, so "PostgreSQL 19 is at release candidate stage" was
  dropped, and the local test server already runs 16.16 (the English said 16.15, one minor behind).
- `studio_te.sh` rewrites src/studio-te/current.tsx: commit it, or `git pull --rebase` refuses. Do not pull while a render runs.
- Ep 13: 2,161 characters (2,215 respelled) at `TTS_PACE=1.08` gave 166.5 s, 168.7 s video: right at the limit, so stay near 2,150
  respelled with many spelled names (P-G-D-G, P-G L-S clusters). The plain clone with `--depth 1` and a 400 s timeout worked.
  Ep013.tsx has an install map (`Source` x 2: Ubuntu archive and PGDG, `AptBar`: the command of the moment, `Server`: cluster,
  port, version chips and a status lamp: not installed, installed, down, online, accepting, refused) and `C3` (three chips that
  fill the lower zone). `kit.tsx` now has the icons `pkg`, `cloud`, `term`, `power`, `wrench`. Real output: youtube/ep013/terminal.txt
  (the test container has cluster 16/main down at start; `sudo service postgresql start`; postgres run as root prints
  `"root" execution of the PostgreSQL server is not permitted.`; `apt-cache policy postgresql` showed 16+257build1.1 before PGDG).
- Running apt.postgresql.org.sh (for the offline manual) changes which `postgresql` package apt offers: capture Ubuntu-archive
  output before it.
- Server chips in a 1000 px wide box: mono values of 5 or more characters need 44 px and a chip of 150 px or more.
- Ep 14: 2,162 characters (2,210 respelled) at `TTS_PACE=1.08` gave 166.3 s, 168.4 s video. The plain clone in the prompt timed out
  again, and `--depth 1 --filter=blob:limit=5m` hung on "fetching older history"; `git clone --filter=blob:none --single-branch
  --branch instagram-media` (no depth) took under 2 minutes (5.9 GB checkout). Ep014.tsx has a cluster map (`CmdBar`: command of the
  moment; `Cluster`: data directory and shared catalog tiles, three database tiles, four choice chips locale / encoding / checksums /
  WAL segment, auth pill trust then scram-sha-256) and `Tile`, `Two` (two-line tile text). Real output: youtube/ep014/terminal.txt
  (demo cluster: `initdb -D /var/lib/postgresql/demo -E UTF8 --locale=C.UTF-8 -k` as postgres, started with
  `pg_ctl -D demo -o '-p 5444 -k /tmp' start`; `pg_checksums --enable` on it prints `pg_checksums: error: cluster must be shut down`;
  Ubuntu 16/main has `Data page checksum version: 0`). For "since PostgreSQL N" claims compare `app-*.html` in postgresql-doc-(N-1)
  and -N (apt-get download works for older majors too).
- In `Rows`/`Row`, wrap mixed mono and text in one `<span>`, or the flex gap puts a space before a colon ("template0 : never").
- A command bar with a `postgres=#` prompt and a 32-character query needs 31 px; the font size now counts the prompt too.
- Ep 15: 2,183 characters (2,206 respelled) at `TTS_PACE=1.08` gave 159.1 s, 161.3 s video. The plain clone in the prompt timed out at
  2 minutes, then worked with a 10-minute timeout. align_te.py wrote no words.json inside `studio_te.sh voice` (stderr is hidden
  there); running `python3 studio/align_te.py ../youtube/epNNN` by itself worked: check that words.json exists after voicing.
  Ep015.tsx has a server map (`CmdBar`; `Server`: status pill that follows the story (stopped, running, restarting, waiting,
  shutting down, aborted, recovering), four action tiles start / stop / restart / reload, a sessions tile with 3 client dots
  (on, rolled back, gone), a config-files tile (reread, typo), chips stop mode / shared_buffers / pending_restart) and `ModesS`
  (three stop-mode rows). Real output: youtube/ep015/terminal.txt (demo cluster with port 5444 and socket /tmp in its
  postgresql.conf, so `pg_ctl -D demo -l demo.log start` runs exactly as shown).
- Ep 15 could not be scheduled on 2026-12-29: create_post for 2026-12-30 19:00 IST was refused twice with "Limit reached: You have
  already scheduled the maximum number of posts YouTube allows in a day (0)", although that day had no post. At that time Ep 8
  (6b2996dabbee64b4564c0763) was re-queued for 2026-12-29 06:21 IST, the same day as Ep 14 at 19:00.
- 2026-12-31 run: retried Ep 15 once for 2026-12-31 19:00 IST, reusing ready asset 6b341ccbe91b07b2f62de35b (same reel.mp4).
  create_post was refused again with the same Free plan message, nothing was created. No new episode made. Same rule
  for the next run: retry Ep 15 once, make nothing new until automatic YouTube publishing works.
- 2027-01-01 run: retried Ep 15 once for 2027-01-01 19:00 IST with the same ready asset 6b341ccbe91b07b2f62de35b and title
  "pg_ctl: PostgreSQL Start, Stop, Restart, Reload ఎలా చేయాలి | PostgreSQL DBA Telugu". Refused again (HTTP 400, same Free plan
  message), nothing created. No new episode made. Same rule for the next run.
- 2026-12-30 run: Ep 15 still unscheduled. upload_asset from the raw URL worked (asset 6b341ccbe91b07b2f62de35b, ready), but
  create_post (automatic, customScheduled 2026-12-30 19:00 IST) was refused: "Automatic publishing to YouTube is not available on
  the Free plan right now. Use notification scheduling (Notify Me) instead, or upgrade your plan." This is the real cause of the
  "maximum number of posts YouTube allows in a day (0)" error and of the Ep 8 and Ep 14 "daily posting limit" errors. Do not
  switch to notification scheduling without Ganesh: it needs him to publish by hand. Until automatic YouTube publishing works
  again, the next run should retry Ep 15 once and not make new episodes.
