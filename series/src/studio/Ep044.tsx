// Episode 44: WAL segments, LSN and pg_wal. The board follows one LSN: along the WAL stream, into a
// 16 MB segment, and to the file name in pg_wal. Orange = WAL and its files, blue = the position (LSN).
// Every LSN, size and file name is real output from one PostgreSQL 18 test server.
import React from "react";
import words from "../../episodes/ep044/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 170.2;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(18) - 0.2, tip: l(19) - 0.2, recap: l(21) - 0.25, outro: l(23) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: 5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, ry: -2, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "called") - 0.1} cmd="SELECT pg_current_wal_lsn();"
    lines={[[{ s: "Every ", at: w(0, "Every") }, { s: "WAL", at: w(0, "WAL"), tone: K.wal }], [{ s: "record has", at: w(0, "record") }], [{ s: "an address.", at: w(0, "an") }], [{ s: "The ", at: w(0, "the") }, { s: "LSN.", at: w(0, "LSN"), tone: K.page }]]}
    parts={[{ icon: "pen", name: "record", tone: K.wal }, { icon: "flag", name: "LSN", tone: K.page }, { icon: "log", name: "segment", tone: K.wal }, { icon: "disk", name: "pg_wal" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={44} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["WAL segments,", "LSN and pg_wal"]} titleAt={w(1, "PostgreSQL") - 0.25} lineY={592} lineAt={w(1, "follow")} travelAt={w(1, "LSN")}
    stops={[{ icon: "flag", name: "LSN", at: w(1, "LSN"), tone: K.page }, { icon: "log", name: "file", at: w(1, "file"), tone: K.wal }, { icon: "disk", name: "pg_wal", at: w(1, "pg_wal"), tone: K.wal }]} />
);

// ===== 3. The living diagram =====
const B = {
  add: [w(2, "new"), w(2, "added"), w(2, "end") - 0.15], // three generic records
  lsn: w(3, "LSN") - 0.15, byte: w(3, "byte"), fwd: [w(3, "records"), w(3, "move") + 0.1],
  ins: w(4, "insert") - 0.15, rec: [w(4, "Three") - 0.1, w(4, "records") + 0.15, w(4, "go") + 0.3], plus: w(4, "168"),
  cut: w(5, "cut"), seg: w(5, "segment"), mb: w(5, "16"), dir: w(5, "They") - 0.1, live: w(5, "live"), name: w(5, "pg_wal"),
  big: l(6) - 0.05, six: w(6, "last") - 0.1, pos: w(6, "position") - 0.1,
  dig: w(7, "digits") - 0.1, five: w(7, "5") - 0.15,
  fname: w(8, "file") - 0.1, fall: w(8, "that") - 0.2, tli: w(8, "timeline") - 0.1, one: w(8, "1") - 0.1,
  full: w(9, "file", 0), next: w(9, "next") - 0.1, f6: w(9, "file", 1) - 0.1,
  old: w(10, "old") - 0.1, ck: w(10, "checkpoint") - 0.1, idle: w(10, "longer"), rm: w(10, "removed") - 0.1, rc: w(10, "recycled") - 0.1, ren: w(10, "renamed"), fut: w(10, "future") - 0.1,
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 400, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.6, x: 500, y: 415, s: 1.06, ry: -2, d: 2.2 },
  { t: B.lsn - 0.4, x: 500, y: 385, s: 1.07, ry: 3 },
  { t: B.fwd[0] - 0.3, x: 500, y: 400, s: 1.05, ry: -3, rx: 2 },
  { t: l(4) - 0.3, x: 500, y: 415, s: 1.06, ry: 2 },
  { t: B.plus - 0.9, x: 500, y: 385, s: 1.08, ry: -3 },
  { t: l(5) - 0.2, x: 500, y: 380, s: 1.06, ry: 2 },
  { t: B.dir - 0.2, x: 500, y: 590, s: 0.86, ry: -2, rx: 2 },
  { t: l(6) - 0.4, x: 500, y: 450, s: 1.04, ry: 3 },
  { t: B.six - 0.5, x: 510, y: 440, s: 1.08, ry: -3 },
  { t: l(7) - 0.2, x: 490, y: 445, s: 1.08, ry: 3 },
  { t: B.five - 0.5, x: 500, y: 590, s: 0.86, ry: -2 },
  { t: l(8) - 0.2, x: 500, y: 490, s: 1.06, ry: 2 },
  { t: B.tli - 0.4, x: 490, y: 500, s: 1.08, ry: -3 },
  { t: l(9) - 0.2, x: 510, y: 440, s: 1.07, ry: 3 },
  { t: B.f6 - 0.4, x: 500, y: 590, s: 0.86, ry: -2 },
  { t: l(10) - 0.1, x: 500, y: 890, s: 1.07, ry: 3, rx: 2 },
  { t: B.fut + 0.15, x: 500, y: 585, s: 0.86, rx: 3, d: 0.75 },
];
const A0 = 0x557ab10, A1 = 0x557ace0, A2 = 0x557b128, A3 = 0x557b168, A4 = 0x557b1a8, A5 = 0x557b1d0; // pg_waldump
const lsnText = (n: number) => `0/${Math.floor(n).toString(16).toUpperCase()}`;
const REC: { w: number; s?: string; b?: string; at: number }[] = [
  ...[120, 92, 140, 104].map((x) => ({ w: x, at: -1 })), ...[126, 98, 132].map((x, i) => ({ w: x, at: B.add[i] })), { w: 110, at: B.fwd[0] }, { w: 136, at: B.fwd[1] },
  { w: 214, s: "Heap INSERT", b: "64 bytes", at: B.rec[0] }, { w: 272, s: "Btree INSERT_LEAF", b: "64 bytes", at: B.rec[1] }, { w: 150, s: "COMMIT", b: "40 bytes", at: B.rec[2] },
];
const FLY = 0.6, TY0 = 184, TH0 = 84;
const segX = (i: number) => 36 + i * 157, SEGW = 146;
const slot = (i: number): [number, number] => [54 + (i % 2) * 456, 862 + Math.floor(i / 2) * 100];
const Name: React.FC<{ n: number; size?: number; col?: string; flip?: number }> = ({ n, size = 25, col = K.wal, flip = 1 }) => (
  <span style={{ fontFamily: MONO, fontSize: size, fontWeight: 560, color: K.sub, whiteSpace: "pre" }}>00000001000000000000000<b style={{ color: col, fontWeight: 800, display: "inline-block", transform: `scale(${mix(1.9, 1, flip)})` }}>{n}</b></span>
);
const LX = 230, LY = 366, LS = 100, LC = 60; // the big LSN
const NX = [134, 382, 630], NY = 590, NC = 27.6; // the file name in three groups
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  // --- stream of records
  const gw = REC.map((r) => r.w * (r.at < 0 ? 1 : io(t, r.at + 0.1, FLY - 0.1))), head = gw.reduce((a, q) => a + q, 0);
  const hx = mix(600, 800, io(t, l(4), 1)), scroll = head - hx, recX = (i: number) => gw.slice(0, i).reduce((a, q) => a + q, 0) - scroll;
  const landed = (i: number) => t > REC[i].at + FLY;
  const cutQ = p(t, B.cut - 0.35, 0.7), gapQ = p(t, B.cut, 0.5);
  // fast forward while the voice says "when this file is full", then back to now for the checkpoint
  const ff = io(t, B.full, B.next - B.full) , ff2 = io(t, B.next, 0.9), back = p(t, l(10) + 0.3, 0.4), q9 = 1 - back;
  const bytes = t < B.full ? A5 : mix(mix(A5, 0x6000000, ff), 0x6280000, ff2) * q9 + A5 * back;
  const cur = t >= l(5) ? bytes : landed(11) ? A5 : landed(10) ? A4 : landed(9) ? A3 : landed(8) ? A2 : landed(7) ? A1 : A0;
  const inSeg = cur / 16777216, sI = Math.floor(inSeg), pinX = mix(hx, segX(sI - 1) + SEGW * (inSeg - sI), io(t, B.cut - 0.3, 0.8));
  const pinO = p(t, B.lsn, 0.4);
  // --- folder
  const dirQ = p(t, B.dir, 0.6), renQ = (i: number) => pop(t, B.ren + i * 0.13, 0.4), sort = io(t, w(10, "become") + 0.05, 0.7), dimQ = 1 - 0.6 * Math.max(on(t, l(6) - 0.3, B.five - 0.5), on(t, l(8) - 0.2, B.f6 - 0.4)), hideQ = 1 - on(t, l(10) - 0.2, B.fut + 0.2);
  const NEW = [8, 9, 6, 7];
  const bigQ = p(t, B.big, 0.5), fiveHot = t > B.dig, sixHot = t > B.six;
  const drop = fly(t, B.fall, 0.75, [LX + 2 * LC, LY], [NX[2] + 7 * NC, NY], 60), dropQ = io(t, B.fall, 0.75);
  const sess = p(t, T.board + 0.9, 0.5) * (1 - p(t, l(3) - 0.2, 0.3)), def = p(t, B.lsn, 0.5) * (1 - p(t, l(4) - 0.2, 0.3)), ins = p(t, B.ins, 0.4) * (1 - p(t, l(5) - 0.15, 0.3));
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={mix(735, 1190, io(t, B.dir - 0.5, 0.9))} />
      {/* title of the stream */}
      <Abs x={40} y={34} style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: SANS, fontSize: 34, fontWeight: 700, whiteSpace: "nowrap", letterSpacing: -0.6 }}><Icon n="log" size={38} color={K.wal} />WAL stream</Abs>
      {/* stream, close up */}
      {cutQ < 1 ? <div style={{ position: "absolute", left: 30, top: 60, width: 940, height: 250, overflow: "hidden", opacity: 1 - cutQ, transform: `scaleX(${1 - cutQ * 0.5})` }}>
        <div style={{ position: "absolute", left: 0, top: TY0 - 60, width: 940 * p(t, w(2, "one") - 0.3, 1.1), height: TH0, background: K.soft, borderTop: `3px solid ${K.line}`, borderBottom: `3px solid ${K.line}`, boxSizing: "border-box" }} />
        {REC.map((r, i) => {
          const x = recX(i) - 30, q = r.at < 0 ? p(t, w(2, "long") - 0.3 + i * 0.1, 0.4) : 1;
          if (r.at >= 0 && !landed(i)) return null;
          const named = !!r.s, fresh = r.at >= 0 && t < r.at + FLY + 0.8;
          return <div key={i} style={{ position: "absolute", left: x + 3, top: TY0 - 60 + 10, width: r.w - 6, height: TH0 - 20, borderRadius: 13, background: named || fresh ? K.wal : K.walBg, border: `3px solid ${K.wal}`, color: "#fff", fontFamily: MONO, fontSize: 23, fontWeight: 660, letterSpacing: -0.5, lineHeight: `${TH0 - 26}px`, textAlign: "center", boxSizing: "border-box", whiteSpace: "nowrap", opacity: q }}>{r.s ?? ""}</div>;
        })}
        {Array.from({ length: 70 }, (_, i) => { const x = i * 28 - (scroll % 28); return <div key={i} style={{ position: "absolute", left: x, top: TY0 - 60 + TH0 + 8, width: 3, height: 13, background: K.page, opacity: p(t, B.byte - 0.1 + (x / 940) * 0.5, 0.3) * 0.55 * (1 - p(t, l(4) - 0.1, 0.3)) }} />; })}
      </div> : null}
      {/* records on their way to the end of the stream */}
      {REC.map((r, i) => {
        if (r.at < 0 || t < r.at - 0.05 || landed(i)) return null;
        const src: [number, number] = i < 7 ? [110 + (i - 4) * 320, 470] : i < 9 ? [hx + 150, 330] : [380, 400];
        const pos = fly(t, r.at, FLY, src, [recX(i) + 3, TY0 + 10], 0);
        return <Abs key={i} x={pos[0]} y={pos[1]} w={r.w - 6} h={TH0 - 20} style={{ borderRadius: 13, background: K.wal, color: "#fff", fontFamily: MONO, fontSize: 23, fontWeight: 660, letterSpacing: -0.5, lineHeight: `${TH0 - 20}px`, textAlign: "center", whiteSpace: "nowrap", opacity: p(t, r.at - 0.05, 0.2), boxShadow: "0 24px 30px -12px rgba(232,100,12,.5)" }}>{r.s ?? "record"}</Abs>;
      })}
      {/* line 2: sessions that write */}
      {sess > 0.01 ? [["INSERT", "session 1"], ["UPDATE", "session 2"], ["DELETE", "session 3"]].map(([a, b], i) => <React.Fragment key={i}>
        <Abs x={0} y={0} w={1} h={1} style={{ opacity: sess }}><Wire pts={[[180 + i * 320, 470], [180 + i * 320, 400], [hx + 40, 400], [hx + 40, 278]]} draw={p(t, T.board + 1.1 + i * 0.15, 0.6)} dashed w={4} /></Abs>
        <Node x={36 + i * 320} y={470} w={288} h={136} icon="client" title={b} sub={a} show={sess} hot={on(t, B.add[i] - 0.2, B.add[i] + 0.6)} tone={K.wal} />
      </React.Fragment>) : null}
      {/* line 3: what LSN means */}
      {def > 0.01 ? <Abs x={36} y={360} w={928} h={320} style={{ background: K.pageBg, borderRadius: 34, opacity: def, transform: `translateY(${(1 - def) * 40}px)` }}>
        {["Log", "Sequence", "Number"].map((s, i) => { const q = p(t, [w(3, "log"), w(3, "sequence"), w(3, "number")][i] - 0.1, 0.35), x = [40, 250, 630][i]; return <React.Fragment key={s}>
          <Txt x={x} y={34} size={66} weight={790} color={mix(0, 1, q) > 0.5 ? K.page : "#9bb7f2"}>{s}</Txt></React.Fragment>; })}
        <Abs x={40} y={144} w={848} style={{ height: 3, background: "#c5d6fb" }} />
        <Txt x={40} y={172} size={42} weight={690} o={p(t, B.byte - 0.1)}>a byte position in the stream</Txt>
        <Txt x={40} y={240} size={36} weight={600} color={K.sub} o={p(t, w(3, "only") - 0.1)}>new records only move it forward</Txt>
        <Wire pts={[[640, 264], [870, 264]]} draw={p(t, B.fwd[1], 0.6)} color={K.page} w={6} arrow />
      </Abs> : null}
      {/* line 4: one INSERT */}
      {ins > 0.01 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: ins }}>
        <Abs x={36} y={400} w={928} h={96} style={{ background: K.term, borderRadius: 26, color: "#fff", fontFamily: MONO, fontSize: 33, fontWeight: 560, lineHeight: "96px", paddingLeft: 34, whiteSpace: "pre" }}><span style={{ color: "#ff9a4d" }}>INSERT INTO</span> orders <span style={{ color: "#ff9a4d" }}>VALUES</span> (3, 'lamp');</Abs>
        {[["LSN before", lsnText(A2), B.ins + 0.2], ["LSN after", lsnText(A5), w(4, "moves") - 0.1]].map(([a, b, at], i) => <Node key={i} x={36 + i * 494} y={540} w={434} h={140} title="" show={p(t, at as number)} hot={i && t < l(5) ? 1 : 0} tone={K.page}><Txt x={28} y={18} size={28} weight={640} color={K.sub}>{a as string}</Txt><Txt x={28} y={58} size={50} mono weight={720} color={K.page}>{b as string}</Txt></Node>)}
        <Wire pts={[[474, 610], [526, 610]]} draw={p(t, w(4, "moves"), 0.4)} color={K.page} w={6} arrow />
        {[9, 10, 11].map((i) => { const x = hx - REC.slice(i).reduce((a, r) => a + r.w, 0); return <Txt key={i} x={x} y={282} w={REC[i].w} size={26} weight={680} align="center" color={K.wal} o={p(t, REC[i].at + FLY + 0.1)}>{REC[i].b}</Txt>; })}
        <Wire pts={[[hx - 633, 326], [hx - 633, 342], [hx - 3, 342], [hx - 3, 326]]} draw={p(t, w(4, "forward") - 0.1, 0.8)} color={K.page} w={4} />
        <Badge x={hx - 420} y={317} show={pop(t, B.plus - 0.05, 0.45)} bg={K.page} size={32}>+168 bytes</Badge>
      </Abs> : null}
      {/* the stream from far away, cut into segments */}
      {cutQ > 0.01 ? Array.from({ length: 6 }, (_, i) => {
        const g = gapQ, x = mix(36 + i * 154.5, segX(i), g), ww = mix(156, SEGW, g), n = i + 1, f = i < 4 ? 1 : i === 4 ? Math.max(0, Math.min(1, cur / 16777216 - 5)) : Math.max(0, cur / 16777216 - 6);
        const fut = i === 5 && f <= 0, hot = (i === 4 && t > B.five && t < l(9)) || (i === 5 && t > B.f6 && t < l(10));
        return <React.Fragment key={i}>
          <Abs x={x} y={TY0} w={ww} h={TH0} style={{ borderRadius: 14 * g, background: "#fff", border: `${hot ? 5 : 3}px ${fut ? "dashed" : "solid"} ${fut ? K.faint : K.wal}`, opacity: cutQ, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: `${f * 100}%`, height: "100%", background: K.walBg }} />
            <div style={{ position: "absolute", left: 0, top: 0, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 40, fontWeight: 760, lineHeight: `${TH0 - 8}px`, color: fut ? K.faint : K.wal, opacity: p(t, B.seg - 0.1 + i * 0.07) }}>{n}</div>
          </Abs>
          <Txt x={x} y={TY0 + TH0 + 8} w={ww} size={26} weight={640} align="center" color={K.sub} o={p(t, B.mb - 0.1 + i * 0.07)}>16 MB</Txt>
        </React.Fragment>;
      }) : null}
      {/* the pin: this is the LSN we follow */}
      {pinO > 0 ? <>
        <Abs x={pinX - 2.5} y={146} w={5} style={{ height: (t < B.cut ? 44 : 124), background: K.page, opacity: pinO }} />
        <Abs x={Math.min(pinX - 120, 728)} y={88} w={240} h={60} style={{ background: K.page, color: "#fff", borderRadius: 18, textAlign: "center", lineHeight: "60px", fontFamily: MONO, fontSize: 34, fontWeight: 720, opacity: pinO, transform: `scale(${mix(0.6, 1, pop(t, B.lsn, 0.45))})` }}>{lsnText(cur)}</Abs>
        <Txt x={Math.min(pinX - 120, 728) - 74} y={99} size={31} weight={740} color={K.page} o={pinO}>LSN</Txt>
      </> : null}
      {on(t, B.full - 0.1, l(10) + 0.2) > 0 ? <Badge x={290} y={32} show={on(t, B.full - 0.1, l(10) + 0.2)} bg={K.ink} icon="clock" size={26}>fast forward</Badge> : null}
      <Wire pts={[[segX(4) + 110, 318], [segX(4) + 110, 340], [segX(5) + 73, 340], [segX(5) + 73, 312]]} draw={p(t, B.next, 0.5) * (t < l(10) + 0.2 ? 1 : 0)} color={K.wal} w={5} arrow />
      {/* reading the LSN */}
      {bigQ > 0.01 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: bigQ * hideQ }}>
        <Abs x={LX + 3 * LC - 10} y={LY - 8} w={6 * LC + 20} h={132} style={{ borderRadius: 22, background: K.page, opacity: p(t, B.six, 0.4) }} />
        <Abs x={LX + 2 * LC - 14} y={LY - 8} w={LC + 2} h={132} style={{ borderRadius: 18, background: K.wal, opacity: p(t, B.dig, 0.4) }} />
        {"0/557B1D0".split("").map((c, i) => <Txt key={i} x={LX + i * LC - (i === 2 ? 13 : i < 2 ? 8 : 0)} y={LY} size={LS} mono weight={720} color={i > 2 && sixHot ? "#fff" : i === 2 && fiveHot ? "#fff" : i < 2 && sixHot ? K.faint : K.ink}>{c}</Txt>)}
        <Txt x={LX + 3 * LC} y={LY + 132} size={30} weight={680} color={K.page} o={p(t, B.pos)}>position inside the file</Txt>
        <Txt x={LX + 3 * LC} y={LY + 168} size={27} mono weight={620} color={K.page} o={p(t, w(6, "file") - 0.1)}>= byte 5,747,152</Txt>
        <Txt x={LX - 170} y={LY + 132} size={30} weight={680} color={K.wal} w={328} align="right" o={p(t, w(7, "which") - 0.1)}>{t > B.five ? "file 5" : "which file"}</Txt>
      </Abs> : null}
      {/* the file name */}
      {t > B.fname ? [["00000001", "timeline ID"], ["00000000", "left of the slash"], ["00000005", "file number"]].map(([s, lab], i) => {
        const q = p(t, B.fname + i * 0.1, 0.45), hot = i === 0 ? t > B.tli : i === 2 ? dropQ > 0.95 : false, c = i === 2 ? K.wal : K.ink;
        return <Abs key={i} x={NX[i] - 14} y={NY - 10} w={8 * NC + 28} h={130} style={{ opacity: q * hideQ, transform: `translateY(${(1 - q) * 30}px)` }}>
          <Abs x={0} y={0} w={8 * NC + 28} h={78} style={{ borderRadius: 18, border: `${hot ? 4 : 3}px solid ${hot ? c : K.line}`, background: hot && i === 2 ? K.walBg : "#fff" }} />
          {s.split("").map((ch, j) => <Txt key={j} x={14 + j * NC} y={10} size={46} mono weight={(j === 7 && (i === 2 || (i === 0 && t > B.one))) ? 800 : 560} color={i === 2 && j === 7 ? K.wal : i === 0 && t > B.tli ? K.ink : K.faint} o={i === 2 && j === 7 ? (dropQ > 0.97 ? 1 : 0) : 1}>{ch}</Txt>)}
          <Txt x={0} y={86} w={8 * NC + 28} size={25} weight={640} align="center" color={i === 2 ? K.wal : K.sub} o={p(t, i === 0 ? B.tli : i === 2 ? B.fall + 0.6 : B.one + 0.2)}>{lab}</Txt>
        </Abs>;
      }) : null}
      {t > B.fall && dropQ <= 0.97 ? <Abs x={drop[0]} y={drop[1]} style={{ fontFamily: MONO, fontSize: mix(100, 46, dropQ), fontWeight: 800, color: K.wal, lineHeight: 1.2 }}>5</Abs> : null}
      {/* the pg_wal directory */}
      {dirQ > 0.01 ? <Abs x={30} y={760} w={940} h={410} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${t > B.name - 0.1 && t < l(6) ? K.wal : K.line}`, opacity: dirQ * dimQ, transform: `translateY(${(1 - dirQ) * 60}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "22px 26px", fontFamily: MONO, fontSize: 36, fontWeight: 720 }}><Icon n="disk" size={42} />pg_wal<span style={{ fontFamily: SANS, fontSize: 28, fontWeight: 560, color: K.sub }}>directory on disk</span></div>
      </Abs> : null}
      {on(t, B.ck, T.demo + 1) > 0 ? <Badge x={t < B.rm ? 700 : 700} y={778} show={pop(t, B.ck, 0.45)} bg={K.ink} icon="flag" size={30}>checkpoint</Badge> : null}
      {dirQ > 0.01 ? [0, 1, 2, 3, 4].map((i) => {
        const go = B.live - 0.1 + i * 0.12, q = io(t, go, 0.75), a: [number, number] = [segX(i), TY0], s0 = slot(i);
        if (t < go) return null;
        const r = i < 4 ? renQ(i) : 0, n = i < 4 && t > B.ren + i * 0.13 ? NEW[i] : i + 1, to = slot(n - 5 < 0 ? i : n - 5), base = fly(t, go, 0.75, a, s0, 0);
        const x = mix(base[0], to[0], i === 4 || i < 4 ? sort : 0), y = mix(base[1], to[1], sort), renamed = i < 4 && t > B.ren + i * 0.13;
        const old = i < 4 && t > B.idle && !renamed, hot = i === 4 && ((t > B.five && t < l(9)) || t > B.ck), ask = i < 4 && t > B.old && t < B.idle;
        return <Abs key={i} x={x} y={y} w={mix(SEGW, 436, q)} h={84} style={{ background: "#fff", borderRadius: 20, border: `${hot ? 5 : 3}px ${renamed ? "dashed" : "solid"} ${old ? K.faint : hot || ask || renamed ? K.wal : K.line}`, opacity: old ? 0.55 : dimQ, boxShadow: hot || (renamed && sort < 1) ? "0 20px 30px -14px rgba(24,32,48,.3)" : "none", overflow: "hidden" }}>
          {q < 0.97 ? <Abs x={0} y={14} w={mix(SEGW, 436, q) - 8} style={{ textAlign: "center", fontFamily: MONO, fontSize: 40, fontWeight: 760, color: K.wal, opacity: 1 - q }}>{n}</Abs> : <Abs x={20} y={9} style={{ opacity: p(t, go + 0.65, 0.25) }}><Name n={n} flip={renamed ? r : 1} /></Abs>}
          {q < 0.97 ? null : <Txt x={20} y={46} size={23} weight={620} color={old ? K.sub : i === 4 ? K.wal : K.sub} o={p(t, go + 0.65, 0.3)}>{renamed ? "ready for future WAL" : old ? "no longer needed" : i === 4 && t > B.five ? "16 MB, in use now" : "16 MB"}</Txt>}
        </Abs>;
      }) : null}
      {/* the next file */}
      {(() => { const q = p(t, B.f6, 0.4) * (1 - p(t, B.ren, 0.3)), [x, y] = slot(5); return q > 0.01 ? <Abs x={x} y={y} w={436} h={84} style={{ borderRadius: 20, border: `3px dashed ${t < l(10) ? K.wal : K.faint}`, opacity: q, background: "#fff" }}><Abs x={20} y={9}><Name n={6} /></Abs><Txt x={20} y={46} size={23} weight={620} color={K.sub}>the next file</Txt></Abs> : null; })()}
      {/* what a checkpoint does with old files */}
      {t > B.old && t < B.fut + 0.5 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: p(t, B.old, 0.4) * (1 - p(t, B.fut - 0.1, 0.3)) }}>
        <Txt x={40} y={462} size={54} weight={760} ls={-2}>The old files?</Txt>
        {[["removed", "PostgreSQL deletes the file", "x", B.rm, K.sub], ["recycled", "same file, new name", "check", B.rc, K.wal]].map(([a, c, ic, at, tone], i) => { const q = p(t, at as number, 0.4); return q > 0 ? <Node key={i} x={40 + i * 480} y={556} w={440} h={140} icon={ic as string} title={a as string} sub={<span style={{ fontFamily: SANS, fontSize: 28 }}>{c as string}</span>} titleSize={42} show={q} hot={i === 1 || t < B.rc ? 1 : 0} tone={tone as string} /> : null; })}
      </Abs> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const D = {
  r1: w(11, "read", 0) - 0.15, ins: w(11, "insert") - 0.1, r2: w(11, "read", 1) - 0.2, sub: l(12) - 0.05, res: w(12, "168") - 0.1,
  fq: w(13, "Which") - 0.1, fr: w(13, "answers") + 0.3, dq: w(14, "use") - 0.5, dr: w(14, "We") - 0.15,
  ck: w(15, "run") - 0.2, again: w(15, "list") - 0.1, ls: w(15, "Files", 0) - 0.1,
  rm: w(16, "We") - 0.3, crash: w(16, "then"), start: l(17) - 0.35, panic: w(17, "PANIC") - 0.1,
};
const DB = "appdb=# ", D2 = "appdb-# ", HEAD = ["           name           |   size", "--------------------------+----------"];
const files = (a: number) => [0, 1, 2, 3, 4].map((i) => ` 00000001000000000000000${a + i} | 16777216`);
const pages: TermPage[] = [
  { from: T.demo, to: l(12) - 0.1, lines: [
    { t: D.r1, pr: DB, s: "SELECT pg_current_wal_lsn();", cps: 60 }, { t: D.r1 + 0.6, k: "out", s: " pg_current_wal_lsn" }, { t: D.r1 + 0.6, k: "out", s: "--------------------" }, { t: D.r1 + 0.65, k: "out", s: " 0/557B128" }, { t: D.r1 + 0.65, k: "out", s: "(1 row)" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders VALUES (3, 'lamp');", cps: 60 }, { t: D.ins + 0.75, k: "out", s: "INSERT 0 1" },
    { t: D.r2, pr: DB, s: "SELECT pg_current_wal_lsn();", cps: 80 }, { t: D.r2 + 0.45, k: "out", s: " pg_current_wal_lsn" }, { t: D.r2 + 0.45, k: "out", s: "--------------------" }, { t: D.r2 + 0.5, k: "out", s: " 0/557B1D0" }, { t: D.r2 + 0.5, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.r1 + 0.75, line: 3, col: 1, len: 9 }, { t: D.r2 + 0.6, line: 10, col: 1, len: 9 }] },
  { from: l(12) - 0.1, to: l(13) - 0.15, lines: [
    { t: D.sub, pr: DB, s: "SELECT '0/557B1D0'::pg_lsn", cps: 34 }, { t: w(12, "second") - 0.5, pr: D2, s: "     - '0/557B128'::pg_lsn AS bytes;", cps: 34 },
    { t: D.res - 0.1, k: "out", s: " bytes" }, { t: D.res - 0.1, k: "out", s: "-------" }, { t: D.res, k: "out", s: "   168" }, { t: D.res, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.res + 0.1, line: 4, col: 3, len: 3 }] },
  { from: l(13) - 0.15, to: l(14) - 0.1, lines: [
    { t: D.fq + 0.1, pr: DB, s: "SELECT * FROM pg_walfile_name_offset(" }, { t: D.fq + 1.1, pr: "appdb(# ", s: "  '0/557B1D0');" },
    { t: D.fr, k: "out", s: "        file_name         | file_offset" }, { t: D.fr, k: "out", s: "--------------------------+-------------" }, { t: D.fr + 0.1, k: "out", s: " 000000010000000000000005 |     5747152" }, { t: D.fr + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(13, "file", 1) - 0.05, line: 4, col: 1, len: 24, color: K.wal }, { t: w(13, "many") - 0.1, line: 4, col: 32, len: 7 }] },
  { from: l(14) - 0.1, to: l(15) - 0.1, lines: [
    { t: D.dq, pr: DB, s: "SELECT name, size FROM pg_ls_waldir()" }, { t: D.dq + 0.95, pr: D2, s: " ORDER BY name;" },
    ...HEAD.map((s) => ({ t: D.dr, k: "out" as const, s })), ...files(1).map((s, i) => ({ t: D.dr + 0.08 * i, k: "out" as const, s })), { t: D.dr + 0.4, k: "out", s: "(5 rows)" },
  ], marks: [{ t: w(14, "1") - 0.1, line: 4, col: 24, len: 1, color: K.wal }, { t: w(14, "5") - 0.1, line: 8, col: 24, len: 1, color: K.wal }, ...[4, 5, 6, 7, 8].map((i) => ({ t: w(14, "same") - 0.1 + (i - 4) * 0.06, line: i, col: 28, len: 8, color: "#3a434f" }))] },
  { from: l(15) - 0.1, to: l(16) - 0.1, lines: [
    { t: D.ck, pr: DB, s: "CHECKPOINT;", cps: 30 }, { t: D.ck + 0.55, k: "out", s: "CHECKPOINT" }, { t: D.again, k: "note", s: "-- same pg_ls_waldir query as before" },
    ...HEAD.map((s) => ({ t: D.ls - 0.2, k: "out" as const, s })), ...files(5).map((s, i) => ({ t: D.ls + 0.08 * i, k: "out" as const, s })), { t: D.ls + 0.4, k: "out", s: "(5 rows)" },
  ], marks: [{ t: w(15, "5") - 0.1, line: 5, col: 24, len: 1, color: K.wal }, { t: w(15, "9") - 0.1, line: 9, col: 24, len: 1, color: K.wal }] },
  { from: l(16) - 0.1, to: D.start, lines: [
    { t: l(16) + 0.1, k: "note", s: "# throwaway test server, in its data directory" }, { t: l(16) + 0.25, k: "note", s: "# never do this on a real server" },
    { t: D.rm, pr: "$ ", s: "rm pg_wal/0*", cps: 20 }, { t: D.crash - 0.1, pr: "$ ", s: "pg_ctl stop -m immediate", cps: 60 }, { t: D.crash + 0.45, k: "out", s: "waiting for server to shut down.... done" }, { t: D.crash + 0.6, k: "out", s: "server stopped" },
  ], marks: [{ t: D.rm + 0.7, line: 2, col: 2, len: 12, color: K.bad }] },
  { from: D.start, to: 999, lines: [
    { t: D.start, pr: "$ ", s: "pg_ctl start -l logfile", cps: 60 }, { t: D.start + 0.5, k: "out", s: "waiting for server to start.... stopped waiting" }, { t: D.start + 0.65, k: "out", s: "pg_ctl: could not start server" }, { t: D.start + 0.65, k: "out", s: "Examine the log output." },
    { t: D.panic - 0.2, k: "note", s: "# logfile, trimmed and wrapped" }, { t: D.panic, k: "out", s: "LOG:  invalid checkpoint record" }, { t: D.panic + 0.1, k: "out", s: "PANIC:  could not locate a valid checkpoint" }, { t: D.panic + 0.1, k: "out", s: "        record at 0/557B228" },
  ], marks: [{ t: D.start + 0.8, line: 2, col: 8, len: 22, color: K.bad }, { t: D.panic + 0.15, line: 6, col: 0, len: 43, color: K.bad }, { t: D.panic + 0.5, line: 7, col: 8, len: 19, color: K.bad }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.r2 - 0.2, x: 500, y: 455, s: 1.08, ry: -3 }, { t: l(12) - 0.2, x: 500, y: 450, s: 1.05, ry: 4 }, { t: D.res - 0.3, x: 500, y: 455, s: 1.09, ry: -2, rx: 2 }, { t: l(13) - 0.2, x: 500, y: 450, s: 1.05, ry: -4 },
  { t: D.fr - 0.2, x: 500, y: 455, s: 1.09, ry: 3 }, { t: l(14) - 0.2, x: 500, y: 450, s: 1.05, ry: 4 }, { t: D.dr - 0.2, x: 500, y: 455, s: 1.08, ry: -3 }, { t: l(15) - 0.2, x: 500, y: 450, s: 1.05, ry: -4 }, { t: w(15, "The") - 0.3, x: 500, y: 462, s: 1.08, ry: 3 },
  { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 }, { t: D.rm - 0.2, x: 500, y: 460, s: 1.08, ry: -3 }, { t: l(17) - 0.2, x: 500, y: 455, s: 1.05, ry: 3 }, { t: D.panic - 0.3, x: 500, y: 462, s: 1.09, ry: -3, rx: 2 },
];
const Renames: React.FC = () => {
  const t = useT(), a = w(15, "The") - 0.2, q0 = p(t, a, 0.5);
  if (t < a || t > l(16) - 0.05) return null;
  return <Abs x={0} y={0} w={1} h={1} style={{ opacity: q0 }}>
    {[[1, 8], [2, 9], [3, 6], [4, 7]].map(([o, n], i) => { const at = w(15, "recycled") - 0.35 + i * 0.12, q = pop(t, at, 0.4); return <Abs key={i} x={30 + i * 240} y={700 + (1 - q0) * 30} w={220} h={146} style={{ background: "#fff", borderRadius: 28, border: `3px solid ${K.wal}`, boxShadow: "0 26px 46px -26px rgba(24,32,48,.35)" }}>
      <Txt x={0} y={20} w={214} size={26} align="center" weight={640} color={K.sub}>old file</Txt>
      <Abs x={0} y={56} w={214} style={{ display: "flex", gap: 14, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 52, fontWeight: 760, lineHeight: 1.2 }}><span style={{ color: K.faint }}>{o}</span><span style={{ color: K.faint, opacity: q }}>→</span><span style={{ color: K.wal, transform: `scale(${q})` }}>{n}</span></Abs>
    </Abs>; })}
    <Txt x={30} y={872} size={29} weight={640} color={K.sub} o={p(t, w(15, "recycled"), 0.4)}>Same files, new names: ls -i shows the same inodes.</Txt>
  </Abs>;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const a = l(16) + 0.15, rm = D.rm + 0.8, stop = D.crash + 0.5, fail = D.start + 0.65;
  const wal: TileState = t < rm ? { s: "5 files", st: "ok", at: a } : { s: "deleted", st: "bad", at: rm };
  const srv: TileState = t < stop ? { s: "running", st: "ok", at: a } : t < fail ? { s: "stopped", st: "no", at: stop } : { s: "no start", st: "bad", at: fail };
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={t > l(16) - 0.1 ? "postgres@db1: data directory" : "psql: PostgreSQL 18"} pages={pages} />
      {t < l(12) - 0.1 ? <><Info x={30} w={456} at={D.r1 + 0.8} big="0/557B128" small="LSN before the insert" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={D.r2 + 0.6} big="0/557B1D0" small="LSN after the insert" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(12) && t < l(13) - 0.1 ? <><Info x={30} w={300} at={D.res + 0.2} big="64" small="Heap INSERT, the table row" tone={K.wal} bg={K.walBg} /><Info x={350} w={300} at={D.res + 0.45} big="64" small="Btree entry, primary key" tone={K.wal} bg={K.walBg} /><Info x={670} w={300} at={D.res + 0.7} big="40" small="COMMIT, padded from 34" tone={K.wal} bg={K.walBg} /></> : null}
      {t > l(13) && t < l(14) - 0.1 ? <><Info x={30} w={456} at={w(13, "file", 1)} big="...05" small="the segment file, number 5" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={w(13, "many")} big="5747152" small="bytes into it: 57B1D0 in hex" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(14) && t < l(15) - 0.1 ? <><Info x={30} w={456} at={w(14, "directory") + 0.1} big="read-only" small="it lists the files and changes nothing" tone={K.ok} bg={K.okBg} /><Info x={514} w={456} at={w(14, "same")} big="16777216" small="bytes = 16 MB, used or not" tone={K.wal} bg={K.walBg} /></> : null}
      <Renames />
      {t > l(16) ? <StateTiles from={a} question="What does the server still have?" tiles={[{ icon: "disk", name: "Data files", now: { s: "there", st: "ok", at: a } }, { icon: "log", name: "pg_wal", tone: K.wal, now: wal }, { icon: "cpu", name: "Server", now: srv }]} /> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(18, "Never") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "common") - 0.1} rightAt={w(18, "Never")}
    wrong={[{ s: "pg_wal is just a", at: w(18, "treating") }, { s: "folder of old logs.", at: w(18, "folder") }]}
    right={<>Never delete files{"\n"}there by hand.</>}
    lanes={[{ a: "rm", b: "recovery loses its WAL", c: "no start", tone: K.bad, at: w(18, "delete") + 0.3 }, { a: "PostgreSQL", b: "removes or recycles", c: "safe", tone: K.ok, at: w(18, "by") }]} />
);

// ===== 6. DBA tip =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 485, s: 1.05, ry: 3, d: 3 }, { t: l(20) - 0.2, x: 500, y: 500, s: 1.07, ry: -3 }, { t: w(20, "failed") - 0.4, x: 500, y: 505, s: 1.07, ry: 3 }];
const Out: React.FC<{ y: number; h: number; at: number; title: string; hot: boolean; children: React.ReactNode }> = ({ y, h, at, title, hot, children }) => {
  const t = useT(), q = p(t, at, 0.5);
  return q <= 0 ? null : <Abs x={56} y={y} w={828} h={h} style={{ opacity: q, transform: `translateY(${(1 - q) * 36}px)` }}>
    <Txt x={4} y={0} size={34} weight={710} color={hot ? K.wal : K.ink}>{title}</Txt>
    <Abs x={0} y={52} w={828} h={h - 52} style={{ background: K.term, borderRadius: 26, padding: "18px 28px", fontFamily: MONO, fontSize: 26, lineHeight: "40px", color: "#c9d2de", whiteSpace: "pre", border: hot ? `4px solid ${K.wal}` : `4px solid ${K.term}` }}>{children}</Abs>
  </Abs>;
};
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const hold = w(19, "holding"), s1 = l(20) - 0.1, s2 = w(20, "failed") - 0.35;
  const n = Math.floor(mix(5, 22, lin(t, w(19, "keeps") - 0.2, 1.5)));
  const hl = (s: string, at: number) => <span style={{ background: t > at ? K.wal : "transparent", color: t > at ? "#fff" : undefined, borderRadius: 7, padding: "1px 5px", margin: "0 -5px" }}>{s}</span>;
  const C: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#fff" }}>{children}</span>;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={36} show={pop(t, l(19))} bg={K.ink} icon="bulb" size={30}>DBA takeaway</Badge>
        <Txt x={56} y={106} size={72} weight={770} ls={-3} o={p(t, w(19, "pg_wal") - 0.2)}>pg_wal keeps growing?</Txt>
        {Array.from({ length: 22 }, (_, i) => i < n && t > w(19, "pg_wal") ? <Abs key={i} x={56 + (i % 11) * 76} y={214 + Math.floor(i / 11) * 62} w={66} h={50} style={{ borderRadius: 12, background: t > hold ? K.wal : K.walBg, border: `3px solid ${K.wal}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n="log" size={28} color={t > hold ? "#fff" : K.wal} /></Abs> : null)}
        {t < s1 + 0.1 ? <Txt x={56} y={420} size={56} weight={740} color={K.wal} o={p(t, w(19, "find") - 0.1) * (1 - p(t, s1 - 0.2, 0.25))}>What is holding the files?</Txt> : null}
        <Out y={364} h={292} at={s1} title="1. A slot nobody is using" hot={t < s2}><C>{"SELECT slot_name, active, pg_size_pretty(\n  pg_current_wal_lsn() - restart_lsn) AS behind\n  FROM pg_replication_slots;"}</C>{"\n  slot_name  | active | behind\n old_standby | "}{hl("f", w(20, "nobody") - 0.1)}{"      | "}{hl("1212 MB", w(20, "using") - 0.1)}</Out>
        <Out y={684} h={252} at={s2} title="2. Failed archiving" hot><C>{"SELECT failed_count, last_failed_wal\n  FROM pg_stat_archiver;"}</C>{"\n failed_count |     last_failed_wal\n           "}{hl("14", w(20, "archiving") + 0.2)}{" | 000000010000000000000005"}</Out>
        <Txt x={60} y={948} size={24} color={K.sub} o={p(t, w(20, "archiving"))}>Output from our PostgreSQL 18 test server, trimmed</Txt>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: w(22, "So") - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="From LSN to file" focusAt={w(22, "So") - 0.05} focus={[3]}
    rows={[
      { at: w(21, "LSN") - 0.1, icon: "flag", a: "LSN = byte position", b: "it points into the WAL stream", tone: K.page, bg: K.pageBg }, { at: w(21, "digits") - 0.15, icon: "log", a: "Its digits tell you the file", b: "0/557B1D0 is in file 5", tone: K.wal, bg: K.walBg },
      { at: w(22, "Segments") - 0.05, icon: "disk", a: "Segments live in pg_wal", b: "PostgreSQL removes or recycles them", tone: K.wal, bg: K.walBg }, { at: w(22, "look") - 0.25, icon: "check", a: "Look, but don't delete", b: "use pg_ls_waldir()", tone: K.ok, bg: K.okBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT(), a = w(23, "checkpoints"), d = w(23, "dirty");
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={45} title={[{ s: "Checkpoints", at: a }, { s: "and dirty pages", at: w(23, "writes") }]} followAt={w(23, "Follow") + 0.1} sendAt={w(23, "send")}>
      <Wire pts={[[64, 556], [874, 556]]} draw={p(t, a + 0.1, 1)} w={6} color={K.ink} />
      {[0, 1, 2].map((i) => { const q = pop(t, a + 0.4 + i * 0.25, 0.45), x = 190 + i * 290; return <React.Fragment key={i}>
        {q > 0 ? <Abs x={x - 34} y={522} w={68} h={68} style={{ borderRadius: 99, background: K.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}><Icon n="flag" size={38} color="#fff" sw={2.3} /></Abs> : null}
        {[0, 1, 2].map((j) => { const k = pop(t, d + i * 0.2 + j * 0.08, 0.4); return k > 0 ? <Abs key={j} x={x - 102 + j * 70} y={400} w={60} h={72} style={{ borderRadius: 12, background: K.page, transform: `translateY(${io(t, w(23, "disk") + i * 0.12, 0.5) * 20}px) scale(${k})` }} /> : null; })}
      </React.Fragment>; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const b = (t: number, x: number, y: number, d = 0.7, click = false): CurKey => ({ t, scene: "board", x, y, d, click });
const d = (t: number, x: number, y: number, dd = 0.7): CurKey => ({ t, scene: "demo", x, y, d: dd });
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 930, y: 1060, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "follow"), scene: "title", x: 850, y: 590, d: 0.7 }, { t: w(1, "file") - 0.5, scene: "title", x: 620, y: 815, d: 0.7 },
  b(T.board + 0.4, 560, 320), b(B.add[0] - 0.2, 300, 590), b(B.add[1] - 0.3, 600, 590, 0.6), b(B.add[2] - 0.2, 900, 590, 0.5), b(B.lsn - 0.3, 730, 160), b(B.byte - 0.2, 620, 310), b(B.fwd[1], 900, 640),
  b(B.ins - 0.1, 840, 470, 0.5, true), b(B.rec[0] + 0.3, 830, 290, 1), b(w(4, "moves") - 0.4, 920, 660), b(B.plus - 0.5, 620, 370), b(B.cut - 0.4, 500, 290), b(B.mb - 0.2, 740, 320), b(B.live, 560, 900, 0.9), b(B.name - 0.1, 620, 830, 0.5),
  b(B.big, 830, 500), b(B.six - 0.3, 760, 480, 0.6), b(B.pos - 0.1, 790, 560), b(B.dig - 0.3, 330, 552), b(B.five - 0.4, 430, 1140, 0.8, true), b(B.fname, 880, 690), b(B.fall, 860, 680), b(B.tli - 0.4, 330, 690), b(B.full - 0.4, 720, 260), b(B.next - 0.2, 900, 260, 0.8), b(B.f6, 900, 1140, 0.8),
  b(B.old - 0.3, 460, 940), b(B.ck - 0.3, 890, 850, 0.6, true), b(B.rm - 0.3, 430, 670), b(B.rc - 0.3, 920, 670, 0.5), b(B.ren, 480, 1010, 0.8), b(B.fut, 940, 1150),
  d(D.r1 - 0.3, 840, 560), { t: D.r1 + 0.5, scene: "demo", ...tp(3, 11), d: 0.6 }, d(D.ins - 0.1, 860, 470), { t: D.r2 + 0.2, scene: "demo", ...tp(10, 11), d: 0.6 }, d(l(12), 860, 560), { t: D.res - 0.5, scene: "demo", ...tp(4, 7), d: 0.6 }, d(D.res + 0.6, 890, 890),
  d(l(13), 860, 560), { t: w(13, "file", 1) - 0.6, scene: "demo", ...tp(4, 23), d: 0.6 }, { t: w(13, "many") - 0.5, scene: "demo", ...tp(4, 39), d: 0.5 }, d(l(14), 860, 600), { t: w(14, "1") - 0.6, scene: "demo", ...tp(4, 25), d: 0.6 }, { t: w(14, "5") - 0.5, scene: "demo", ...tp(8, 25), d: 0.5 }, { t: w(14, "same") - 0.4, scene: "demo", ...tp(6, 37), d: 0.6 },
  { t: D.ck - 0.4, scene: "demo", ...tp(0, 21), d: 0.6 }, { t: w(15, "5") - 0.5, scene: "demo", ...tp(5, 25), d: 0.5 }, { t: w(15, "9") - 0.45, scene: "demo", ...tp(9, 25), d: 0.45 }, d(w(15, "four") - 0.1, 880, 800), d(l(16), 860, 600), { t: D.rm + 0.1, scene: "demo", ...tp(2, 16), d: 0.6 }, d(w(16, "then") + 0.1, 600, 900), { t: D.start + 0.4, scene: "demo", ...tp(2, 31), d: 0.6 }, { t: D.panic, scene: "demo", ...tp(7, 29), d: 0.7 }, d(w(17, "needed") - 0.2, 620, 900),
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "Never") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(18, "there"), scene: "myth", x: 890, y: 750 },
  { t: w(19, "pg_wal") - 0.3, scene: "tip", x: 880, y: 190 }, { t: w(19, "growing") - 0.6, scene: "tip", x: 900, y: 310 }, { t: w(19, "find"), scene: "tip", x: 820, y: 470 }, { t: w(20, "nobody") - 0.4, scene: "tip", x: 420, y: 640 }, { t: w(20, "using") - 0.2, scene: "tip", x: 630, y: 640, d: 0.5 }, { t: w(20, "archiving") - 0.4, scene: "tip", x: 350, y: 910 },
  { t: w(21, "LSN") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(21, "digits") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(22, "Segments") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(22, "look") - 0.5, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 500 }, { t: w(23, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(23, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "WAL has addresses" }, { t: l(2) - 0.2, name: "The WAL stream" }, { t: l(3) - 0.2, name: "The LSN" }, { t: l(5) - 0.2, name: "16 MB segment files" }, { t: l(6) - 0.2, name: "From LSN to file name" }, { t: l(9) - 0.2, name: "Next file, old files" },
  { t: T.demo, name: "Proof in psql" }, { t: l(16) - 0.1, name: "What if they are deleted?" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, B.cut - 0.3, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3].map((i) => w(0, "called") + i * 0.2), B.lsn, B.six, B.dig, B.tli, B.ck, B.rm, B.rc, ...[0, 1, 2, 3].map((i) => B.ren + i * 0.13), ...[0, 1, 2, 3].map((i) => w(15, "recycled") - 0.35 + i * 0.12), w(21, "LSN"), w(21, "digits"), w(22, "Segments"), w(22, "look"), w(23, "send")),
  ...at("land", ...REC.filter((r) => r.at >= 0).map((r) => r.at + FLY), ...[0, 1, 2, 3, 4].map((i) => B.live + 0.6 + i * 0.12), B.fall + 0.72, D.start + 0.65),
  ...at("chime", D.res + 0.1),
];

export const META: Meta = { ep: 44, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep044: React.FC = () => (
  <Studio ep={44} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
