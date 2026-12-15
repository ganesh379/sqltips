# Daily procedure: make the next episode and schedule it

One episode a day, posted at 13:00 IST the next day, Instagram only. The scheduled task's own prompt gives the
permissions and the hard limits; this file gives the steps. If the two ever disagree, the prompt wins.

## 1. Find the episode, check Buffer

1. `TZ=Asia/Kolkata date '+%F %H:%M'`. Tomorrow = the next calendar day in IST. Folder name: `<YYYY-MM-DD>-1300`.
2. The episode is the FIRST unchecked line in `series-episodes.md` (ignore the dates written there). If all are checked,
   say the series is complete and stop.
3. Buffer tools: load them with ToolSearch. Organization "My Organization" `5de69d84b8131369d604c868`, Instagram channel
   daily_sql_notes `6ae1f7e12f1f5ed648fbff00`. `list_posts` for that channel, status scheduled, sending and sent, dueAt
   tomorrow 00:00 to 23:59 IST. If a post is already due at 13:00 tomorrow, go to step 8 and stop. If 10 posts are
   already scheduled (the free plan's limit), do not schedule, and say so.

## 2. Set up

```bash
cd ~/media/series && npm ci --no-audit --no-fund && pip install -q --break-system-packages sarvamai faster-whisper
sudo apt-get install -y postgresql-common && sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y && sudo apt-get install -y postgresql-18
```
If PGDG cannot be reached, use the distribution's PostgreSQL and note the version. Record `SELECT version()`.
Read `series/studio/README.md`, then `src/studio/Ep043.tsx`, `kit.tsx` and `scenes.tsx`, and the newest other
`src/studio/EpNNN.tsx` so this episode does not look like a copy of yesterday's.

## 3. Research

Read the official documentation for the topic (start at https://www.postgresql.org/docs/current/index.html). Write down
every fact you will state and its page. Run every command that will be on screen on the local PostgreSQL, exactly as it
will appear, and keep the real output. What cannot be run here (Patroni, cloud services): show only what the
documentation shows and label it "From the PostgreSQL docs".

## 4. Script (`episodes/epNNN/episode.json`)

- 16 to 25 lines, 1,400 to 2,600 spoken characters, 90 to 180 s. One idea per line. Plain, spoken English.
- Line 0: the hook, at most 12 words, from the plan's hook if that is exactly true. No greeting.
- Line 1: "This is episode N of the PostgreSQL DBA series. Today: <the journey in one sentence>."
- Then the journey on the board, the proof in psql, one failure or what-if, the common mistake, the DBA takeaway
  ("DBA takeaway: ..."), and a recap of 3 or 4 short points.
- Last line: "Next up: <next topic in plain words>. Follow so you don't miss it, and send this to a friend who's learning
  PostgreSQL." Never say "tomorrow".
- Write real names in `say` (PostgreSQL, psql, pg_stat_activity). `pipeline/pronounce.py` respells them for the voice.
  If the check names a word the voice may misread, add it to `WORDS` there.
- Plan the board BEFORE the voice: list each sentence with what moves on which word. If a sentence has nothing to show,
  rewrite the sentence.

Then `./studio/studio.sh epNNN voice`, in the same shell call as the export line of the key.

## 5. Build and check

Write `src/studio/EpNNN.tsx`. Use `stills` while designing, then `sheets`, and look at every sheet. Fix and repeat until
every frame is right and shows what the voice says at that moment. Re-read every on-screen fact against your notes.
Then `./studio/studio.sh epNNN render` (run it in the background and wait for it). It must end with OK. Make a last contact
sheet from `final.mp4` itself (one frame every 6 s) and look at it.

## 6. Caption

Line 1: the hook, under 125 characters. Then 2 to 4 short paragraphs that teach the key points and contain the phrases
people search. Then "Episode N of 140 in the PostgreSQL DBA series. Follow @daily_sql_notes for new episodes every day."
Then "Send this to a friend who's learning PostgreSQL." Last line: at most 5 hashtags (always #postgresql #dba).
ASCII only, no em dashes.

## 7. Publish

1. `cd ~/media && git pull -q --rebase origin instagram-media`; if the episode is now checked, stop. Put `final.mp4` at
   `reels/<date>-1300/reel.mp4` with `caption.txt`. Commit as ganesh379 <ganeshpudi12@gmail.com> and push to
   `instagram-media`: that folder, `series/episodes/epNNN/episode.json`, `words.json`, `series/src/studio/EpNNN.tsx`,
   `series/src/studio/current.tsx`, and any change to `pronounce.py`, `kit.tsx` or `scenes.tsx`. If you change the kit, Ep043 must still build.
2. `https://raw.githubusercontent.com/ganesh379/sqltips/instagram-media/reels/<date>-1300/reel.mp4` must return 200 with
   the full file size.
3. `list_posts` for tomorrow again; stop if 13:00 is now taken.
4. Buffer: `upload_asset` with that URL, wait until `list_assets` says ready, then `create_post` with the asset id. If
   `upload_asset` is refused for missing permission, call `create_post` with `{"video": {"url": <raw URL>, "metadata":
   {...}}}` as earlier episodes did. If that is refused too, stop and report: "Buffer needs to be reconnected in the
   connector settings". Fields: channelId above, schedulingType "automatic", mode "customScheduled", dueAt
   "<date>T13:00:00+05:30", text = caption, video metadata title "Ep NNN: <topic, under 50 characters>" and
   thumbnailOffset 1500, metadata.instagram {type "reel", shouldShareToFeed true, isAiGenerated false}.
5. Read the post back: status scheduled, service instagram, dueAt 07:30 UTC tomorrow, a video attached, and its length
   close to the file's.
6. In `series-episodes.md` mark the line `[x]` and append ` (posted <date> 13:00, Buffer <post id>)`; append
   `- <date> | 13:00 | Instagram | Series Ep NNN | <topic> | reels/<date>-1300 | <post id>` to `posted.md`; commit,
   `git pull --rebase`, push. Do this right after scheduling.

If anything fails, leave the slot empty rather than post something wrong, and explain it in the report.

## 8. Report

One `SendUserMessage`: date and time, episode, length, Buffer post id (or why there is none); a table of the last 7 days'
Instagram posts (reach, average watch time, shares, follows; Buffer's numbers can lag a day) and one sentence on what did
best; whether the voice step worked (say clearly if Sarvam credits ran out); the PostgreSQL version used; the
documentation pages as links; anything you could not verify. Then `SendUserFile` with the reel (status "proactive",
display "render") so Ganesh can watch it and delete it in Buffer if something is wrong.
