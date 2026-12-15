# "Studio" look: how to make an episode

Ganesh chose this look on 2026-12-15 for every episode from 44 on (he approved Episode 43, `src/studio/Ep043.tsx`,
published as `reels/2026-12-16-1300/reel.mp4`). It replaces the JSON scenes in `src/Scenes.tsx`.
The idea came from a video by another creator. Follow the general style only: never copy that creator's
name, logo, script or layouts. The branding is always @daily_sql_notes.

## What makes the style work

1. **Follow one thing on one journey.** Pick the object the viewer follows (a row, a WAL record, a connection,
   a query) and take it through the system. The middle of the episode (40 to 60 s) is ONE living diagram, the
   "board": boxes appear when they are first mentioned, stay, and change state. Do not cut to a new slide per sentence.
2. **Every sentence does something on screen, on its own word.** "goes into that page" = the tuple flies into the
   page on "goes". Something new or moving every 2 to 4 seconds. Never show an answer before it is spoken.
3. **Show state, not labels.** dirty / clean, waiting / committed, not yet / written, wiped / rebuilt.
4. **Ask "what if it crashes here?"** or the topic's equivalent (what if the disk is full, two sessions collide).
5. **Then prove it** in a terminal with real output you produced, with cards under the terminal that say what the
   highlighted value means.
6. **Common mistake, DBA takeaway, recap, next episode.** Short.
7. **Colours mean something and never change inside an episode.** WAL is orange (`K.wal`), table and index pages are
   blue (`K.page`), safe/done is green (`K.ok`), lost/wrong is red (`K.bad`), everything else is ink and grey. For a
   topic without WAL or pages, give orange and blue one clear meaning each and keep it.
8. **Design the board for the topic.** Reuse the ideas of Episode 43, not its picture: a checkpoint episode wants a
   timeline, a locks episode wants two sessions and one row, replication wants two servers.

## Files

| File | What it is |
|---|---|
| `src/studio/kit.tsx` | time, camera, cursor, cards, wires, badges, terminal, captions, header (`Studio` wraps an episode) |
| `src/studio/scenes.tsx` | ready scenes: `HookScene`, `TitleScene`, `Info`, `StateTiles`, `MythScene`, `RecapScene`, `OutroScene` |
| `src/studio/EpNNN.tsx` | the episode: exports `EpNNN` and `META`. Start from the structure of `Ep043.tsx` |
| `episodes/epNNN/episode.json` | `{"ep","total":140,"title","phase","style":"studio","lines":[{"say","cap"}]}` |
| `episodes/epNNN/words.json` | made by the voice step: when every caption word is spoken. Commit it |
| `studio/studio.sh` | the build: `voice`, `stills`, `sheets`, `render` |

`say` is what the voice reads (numbers as words). `cap` is the SAME full sentence as shown on screen, with digits and
real names ("This is episode 43 ..."). Captions show all of it, phrase by phrase, so no short versions.

## Timing

`const { l, w } = clock(words)`. `l(5)` is the start of line 5, `w(5, "puts")` the moment "puts" is spoken in line 5.
Use these for everything, with small offsets: a thing should arrive 0 to 0.2 s before its word. Never type absolute
seconds. If a word is spoken twice in a line the build stops and asks which one: `w(19, "The", 1)` is the second.
Put the diagram's moments in one object (see `B` and `D` in Ep043) so they are easy to check.

## Space

The canvas is 1080 x 1920. Header down to y 290, captions at y 1418 to 1538, below that Instagram's own buttons.
A scene has its own world, about 1000 wide. Camera key `{ t, x, y, s, ry, rx, d }` puts world point (x, y) at screen
(540, 800) with zoom s: `screenY = (worldY - y) * s + 800`, `screenX = (worldX - x) * s + 540`.
- What matters now must land between screen y 300 and 1410, x 20 to 1060. For a full-width card use s up to 1.08.
- Keep the top of a card at screen y 300 or lower: `(0 - y) * s + 800 >= 300`. Otherwise the header covers it.
- World text at least 23 px (terminal 30, node title 33, headlines 70 to 100). Check it at the camera's zoom.
- `ry` -5 to 5 and `rx` 0 to 4 give depth; change them at each camera move. Move the camera every 3 to 7 s, to the part
  being talked about, and pull back once at the end of the board so the whole picture is seen.
- Dim or hide parts that are not in use when the caption covers them (`dim` on `Node`).
- `Term`: 48 characters per line including the prompt, 12 lines per page at h 662. Split long commands.
- Cursor: goes to each thing about 0.3 s before it is spoken; `click: true` only for real actions. Give positions in
  world coordinates with `scene`, so it stays on target while the camera moves.

## Build

```bash
cd series && npm ci --no-audit --no-fund
./studio/studio.sh ep044 voice            # needs SARVAM_API_KEY; prints the time of every word
# write src/studio/Ep044.tsx
./studio/studio.sh ep044 stills 1.5 12 30 # while designing
./studio/studio.sh ep044 sheets           # 2 frames per line: look at EVERY sheet with the Read tool
./studio/studio.sh ep044 render           # about 8 to 10 minutes, writes episodes/ep044/final.mp4
```

The voice clips are cached, so only changed lines cost credits. The build stops on: a word cue that is not spoken or is
ambiguous, terminal lines that do not fit, an answer shown before its mistake, sounds outside the video, a wrong file.
Fix every `LINT` line too (text wider than its box).

## Look for these on the sheets (all of them really happened)

- The state on screen contradicts the commands: memory still said "wiped" after the server had restarted and answered
  a query. Walk through the story once and check every state at every moment.
- Something lands 5 to 10 px off its slot or overlaps its neighbour. Look at one full-size still of the main diagram.
- The header covers the top of a card, or a dark card runs under the header.
- A large empty card while the voice talks. Add the thing being talked about (Episode 43 got parse, plan, run).
- The final numbers on screen differ from your real output, or a row of made-up output.
- Frames 0.1 s after a scene change: nothing half-visible from the old scene in an odd place.
