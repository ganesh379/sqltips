// Episode 56: VACUUM vs VACUUM FULL. The living diagram is two lanes over the same bloated table (orders,
// every even row deleted): on the left plain VACUUM frees the dead slots inside the same file, reads and writes keep
// flowing, the file keeps its size. On the right VACUUM FULL copies only the live rows into a new file with new
// indexes, switches to it, deletes the old file (space back to the OS), holds ACCESS EXCLUSIVE so sessions wait,
// needs old + new on disk for a while, and in the what-if a report's open transaction makes it wait with queries
// queued behind it. Every value comes from the real PostgreSQL 18.7 test run. Then psql proof.
// Blue = table pages and rows, orange = locks, red = dead / blocked, green = free / done / new.
// Every time comes from a spoken word: l(line) and w(line, "word").
import React from "react";
import words from "../../episodes/ep056/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 173.4;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(16) - 0.2, tip: l(17) - 0.2, recap: l(19) - 0.25, outro: l(21) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "stronger") - 0.3} cmd="VACUUM FULL orders;"
    lines={[[{ s: "VACUUM FULL", at: w(0, "VACUUM", 0), tone: K.wal }], [{ s: "is not just", at: w(0, "is") }], [{ s: "a stronger", at: w(0, "stronger") - 0.1 }], [{ s: "VACUUM.", at: w(0, "VACUUM", 1) - 0.1 }]]}
    parts={[{ icon: "file", name: "new file", tone: K.page }, { icon: "index", name: "new index", tone: K.page }, { icon: "lock", name: "lock", tone: K.wal }, { icon: "disk", name: "extra disk" }, { icon: "clock", name: "waiting", tone: K.bad }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={56} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["VACUUM vs", "VACUUM FULL"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "both")} travelAt={w(1, "file") - 0.1}
    stops={[{ icon: "file", name: "file", at: w(1, "file"), tone: K.page }, { icon: "lock", name: "lock", at: w(1, "lock"), tone: K.wal }, { icon: "client", name: "sessions", at: w(1, "sessions") }]} />
);

// ===== 3. The living diagram: two lanes, one bloated table =====
const LX = [24, 512], LW = 464;            // lane x, lane width
const FY = 272, FH = 344;                  // file box
const PY = (i: number) => 66 + i * 68;      // page row inside a file box
const SX = (j: number) => 74 + j * 66;      // slot inside a page row
const SIZEY = 640, PANY = 776, PANH = 236;  // size bar, panel under it
const B = {
  pill: w(2, "orders") - 0.3, rows: w(2, "100000") - 0.1, del: w(2, "delete") - 0.2, even: w(2, "even"), dead: w(2, "dead") - 0.1,
  plain: w(3, "Plain") - 0.2, inside: w(3, "inside") - 0.1, rem: w(3, "removes") - 0.1, free: w(3, "free") - 0.1,
  app: w(4, "application") - 0.2, rw: w(4, "reading") - 0.1, lockL: w(4, "SHARE") - 0.15, nob: w(4, "block") - 0.1,
  keeps: w(5, "keeps") - 0.1, size: w(5, "size") - 0.1, reuse: w(5, "reuse") - 0.4,
  full: w(6, "VACUUM") - 0.2, writes: w(6, "writes") - 0.1, copy: w(6, "copy") - 0.1, live: w(6, "live") - 0.1, idx: w(6, "builds") - 0.1,
  sw: w(7, "switches") - 0.1, delOld: w(7, "deletes") - 0.1, os: w(7, "operating") - 0.2,
  price: w(8, "price") - 0.2, lockR: w(8, "ACCESS") - 0.15, nobody: w(8, "Nobody") - 0.1, until: w(8, "until"),
  both: w(9, "both") - 0.1, need: w(9, "need") - 0.1, tsize: w(9, "size") - 0.1,
  what: w(10, "What") - 0.1, report: w(10, "report") - 0.1, open: w(10, "open") - 0.1, waits: w(10, "waits") - 0.1, queries: w(10, "queries") - 0.1, behind: w(10, "behind") - 0.1,
};
const COPY_AT = (k: number) => B.copy + 0.05 + k * 0.17;   // live row k (0..9) flies into the new file
const MOVED = B.delOld + 1.05;                              // new file sits where the old one was
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 420, s: 1.02, rx: 4, ry: 6 },
  { t: T.board + 0.3, x: 500, y: 400, s: 1.04, ry: -2, d: 1.3 },
  { t: B.del - 0.2, x: 500, y: 440, s: 1.06, ry: 3 },
  { t: B.plain - 0.1, x: 256, y: 440, s: 1.4, ry: -3 },
  { t: B.app - 0.3, x: 256, y: 560, s: 1.2, ry: 3 },
  { t: B.keeps - 0.4, x: 256, y: 520, s: 1.4, ry: -2 },
  { t: B.full - 0.3, x: 744, y: 560, s: 1.2, ry: 3 },
  { t: B.idx - 0.4, x: 744, y: 760, s: 1.3, ry: -2 },
  { t: B.sw - 0.3, x: 744, y: 600, s: 1.15, ry: 3 },
  { t: B.price - 0.3, x: 744, y: 560, s: 1.2, ry: -3 },
  { t: B.both - 0.4, x: 744, y: 760, s: 1.45, ry: 3 },
  { t: B.what - 0.3, x: 744, y: 780, s: 1.45, ry: -3 },
  { t: B.behind + 0.6, x: 500, y: 560, s: 0.92, rx: 3, ry: 2, d: 1.1 },
];
type SlotSt = "live" | "dead" | "free" | "new" | "gone";
const SLOT_C: Record<SlotSt, [string, string, string]> = { live: [K.pageBg, K.page, "solid"], dead: [K.badBg, K.bad, "solid"], free: ["transparent", K.ok, "dashed"], new: [K.ok, K.ok, "solid"], gone: ["transparent", K.line, "dashed"] };
const Slot: React.FC<{ x: number; y: number; st: SlotSt; q?: number; o?: number }> = ({ x, y, st, q = 1, o = 1 }) => {
  const [bg, bd, ds] = SLOT_C[st];
  return <Abs x={x} y={y} w={56} h={46} style={{ borderRadius: 11, background: bg, border: `3px ${ds} ${bd}`, opacity: o, transform: `scale(${q})` }} />;
};
const Chip: React.FC<{ x: number; y: number; s: string; tone: string; bg?: string; show: number; w?: number }> = ({ x, y, s, tone, bg = "#fff", show, w: ww = 132 }) =>
  show <= 0.001 ? null : <Abs x={x} y={y} w={ww} h={52} style={{ borderRadius: 14, background: bg, border: `3px solid ${tone}`, color: tone === K.line ? K.sub : tone, fontFamily: MONO, fontSize: 24, fontWeight: 680, textAlign: "center", lineHeight: "46px", opacity: Math.min(1, show * 2), transform: `scale(${mix(0.6, 1, show)})` }}>{s}</Abs>;
const FileBox: React.FC<{ x: number; y: number; h?: number; title: string; num: string; o: number; tone?: string; dash?: boolean; extra?: React.ReactNode; children?: React.ReactNode }> = ({ x, y, h = FH, title, num, o, tone = K.line, dash, extra, children }) =>
  o <= 0.001 ? null : <Abs x={x} y={y} w={LW} h={h} style={{ borderRadius: 28, background: K.soft, border: `3px ${dash ? "dashed" : "solid"} ${tone}`, opacity: o }}>
    <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "14px 22px", fontFamily: SANS, fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}><Icon n="file" size={32} color={K.page} />{title}<span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 24, color: K.sub }}>{num}</span></div>
    {extra}{children}
  </Abs>;
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const pill = p(t, B.pill, 0.6) * (1 - on(t, B.plain - 0.2, B.behind + 0.6, 0.4)), files = p(t, B.pill + 0.4, 0.6), lanes = p(t, B.plain - 0.3, 0.6), laneR = p(t, B.full - 0.3, 0.6);
  const dimL = p(t, B.full - 0.2, 0.5) * (1 - p(t, B.behind + 0.6, 0.5)), dimR = on(t, B.plain - 0.3, B.full - 0.3, 0.4);
  const killAt = (k: number) => B.even + 0.05 + k * 0.045;          // dead rows turn red one by one
  const freeAt = (k: number) => B.free + k * 0.03;
  const scanY = mix(FY + PY(0) - 8, FY + PY(3) + 56, io(t, B.rem, 1.1)), scanO = on(t, B.rem - 0.1, B.rem + 1.2, 0.2);
  // right lane: the old file fades on "deletes", the new file slides up into its place
  const oldO = 1 - p(t, B.delOld, 0.5), slide = io(t, B.delOld + 0.25, 0.8);
  const newO = p(t, B.writes, 0.5), newY = mix(PANY, FY, slide);
  const sizeR = mix(4328, 2168, io(t, B.os, 0.9));
  // the panel under the right size bar: sessions blocked (8), disk (9), what-if (10)
  const blocked = on(t, B.nobody - 0.3, B.both - 0.3, 0.3), disk = on(t, B.both - 0.2, B.what, 0.3), wif = p(t, B.what, 0.4);
  const statusR = t < B.writes ? "rewrite the table" : t < B.idx ? "copying live rows" : t < B.sw ? "building new index" : t < B.delOld + 0.2 ? "switching files" : t < B.what ? "done" : t < B.waits ? "starting ..." : "waiting for lock";
  const statusL = t < B.rem ? "scan the file" : t < B.free + 0.4 ? "removing dead tuples" : "done";
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1150} />
      {/* the table */}
      <Abs x={230} y={22} w={540} h={84} style={{ borderRadius: 24, background: "#fff", border: `3px solid ${t > B.rows && t < B.plain ? K.page : K.line}`, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", fontFamily: SANS, fontSize: 32, fontWeight: 700, opacity: pill, transform: `translateY(${(1 - pill) * 30}px)` }}>
        <Icon n="db" size={38} color={K.page} />orders<span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 27, color: K.page, opacity: p(t, B.rows, 0.4) }}>100,000 rows</span>
      </Abs>
      {/* DELETE packets to both files */}
      {[0, 1].map((r) => { const q = on(t, B.del - 0.1, B.even + 0.4, 0.2), at = fly(t, B.del + 0.1, 0.7, [r ? 560 : 300, 112], [LX[r] + 160, FY + 30], r ? -40 : 40); return q > 0 ? <Abs key={r} x={at[0]} y={at[1]} h={50} style={{ background: K.bad, color: "#fff", borderRadius: 14, padding: "0 18px", lineHeight: "50px", fontFamily: MONO, fontSize: 25, fontWeight: 660, opacity: q }}>DELETE</Abs> : null; })}
      {/* lane headers */}
      <Node x={LX[0]} y={130} w={LW} h={116} icon="broom" title="VACUUM" sub={<span style={{ color: t > B.lockL ? K.wal : K.sub }}>{t > B.lockL ? "SHARE UPDATE EXCLUSIVE" : statusL}</span>} show={lanes} hot={on(t, B.plain, B.full - 0.3)} tone={K.ok} dim={dimL} />
      <Node x={LX[1]} y={130} w={LW} h={116} icon="broom" title="VACUUM FULL" sub={<span style={{ color: t > B.lockR && t < B.both ? K.wal : t > B.waits ? K.bad : K.sub }}>{t > B.lockR && t < B.both ? "ACCESS EXCLUSIVE" : statusR}</span>} show={laneR} hot={on(t, B.full, B.behind + 0.6)} tone={t > B.waits ? K.bad : K.wal} dim={dimR} />
      {/* lock badges */}
      {t > B.lockL ? <Badge x={LX[0] + 300} y={146} show={pop(t, B.lockL, 0.4) * (1 - dimL * 0.6)} bg={K.wal} icon="lock" size={24}>lock</Badge> : null}
      {t > B.lockR ? <Badge x={LX[1] + 330} y={146} show={pop(t, B.lockR, 0.4) * on(t, B.lockR, B.what - 0.2)} bg={K.wal} icon="lock" size={24}>lock</Badge> : null}
      {t > B.waits ? <Badge x={LX[1] + 320} y={146} show={pop(t, B.waits, 0.4)} bg={K.bad} icon="clock" size={24}>waits</Badge> : null}
      {/* files */}
      {[0, 1].map((r) => {
        const x = LX[r], dim = r ? dimR : dimL;
        const box = <FileBox key={r} x={x} y={FY} title={r ? "orders file" : "orders file"} num="16385" o={files * (r ? oldO : 1) * (1 - dim * 0.55)} tone={r && t > B.delOld - 0.1 ? K.bad : K.line} />;
        const slots = [0, 1, 2, 3].map((i) => <React.Fragment key={i}>
          <Txt x={x + 20} y={FY + PY(i) + 10} size={23} mono color={K.sub} o={files * (r ? oldO : 1) * (1 - dim * 0.55)}>{`p${i}`}</Txt>
          {[0, 1, 2, 3, 4].map((j) => {
            const k = i * 5 + j, even = k % 2 === 1;
            let st: SlotSt = "live";
            if (even && t > killAt(k)) st = "dead";
            if (!r && even && t > freeAt(k)) st = "free";
            if (!r && k === 1 && t > B.reuse + 0.75) st = "new";
            const q = even && t > killAt(k) ? pop(t, killAt(k), 0.35) : 1;
            return <Slot key={j} x={x + SX(j)} y={FY + PY(i) + 6} st={st} q={mix(0.8, 1, q)} o={files * (r ? oldO : 1) * (1 - dim * 0.55)} />;
          })}
        </React.Fragment>);
        return <React.Fragment key={r}>{box}{slots}</React.Fragment>;
      })}
      {t > B.dead && t < B.plain ? <Badge x={392} y={150} show={on(t, B.dead, B.plain - 0.3, 0.3) * pop(t, B.dead, 0.4)} bg={K.bad} icon="x">dead tuples</Badge> : null}
      {/* plain VACUUM scan line */}
      {scanO > 0.01 ? <Abs x={LX[0] + 12} y={scanY} w={LW - 24} h={6} style={{ background: K.ok, borderRadius: 4, opacity: scanO, boxShadow: "0 0 18px rgba(13,138,85,.6)" }} /> : null}
      {t > B.free && t < B.full ? <Badge x={LX[0] + 180} y={FY + 14} show={pop(t, B.free, 0.4) * (1 - p(t, B.full - 0.4, 0.3))} bg={K.ok} icon="check" size={23}>free for new rows</Badge> : null}
      {/* reuse: a new row drops into the first free slot */}
      {(() => { const q = on(t, B.reuse - 0.2, B.reuse + 0.9, 0.15), at = fly(t, B.reuse, 0.75, [LX[0] + 160, PANY + 30], [LX[0] + SX(1), FY + PY(0) + 6], 30); return q > 0 ? <Abs x={at[0]} y={at[1]} w={56} h={46} style={{ borderRadius: 11, background: K.ok, opacity: q, boxShadow: "0 18px 24px -8px rgba(13,138,85,.5)" }} /> : null; })()}
      {/* size bars */}
      {[0, 1].map((r) => {
        const x = LX[r], dim = r ? dimR : dimL, kb = r ? sizeR : 4328, hot = r ? on(t, B.os, B.price) : on(t, B.keeps, B.full - 0.3);
        return <Abs key={r} x={x} y={SIZEY} w={LW} h={112} style={{ borderRadius: 26, background: "#fff", border: `3px solid ${hot > 0.5 ? (r ? K.ok : K.page) : K.line}`, opacity: files * (1 - dim * 0.55) }}>
          <Txt x={22} y={14} size={25} weight={650} color={K.sub}>file size</Txt>
          <Txt x={260} y={10} size={30} mono weight={720} color={r && t > B.os ? K.ok : K.page}>{`${Math.round(kb)} kB`}</Txt>
          <Abs x={22} y={64} w={420} h={28} style={{ borderRadius: 9, background: K.soft }} />
          <Abs x={22} y={64} w={420 * kb / 4328} h={28} style={{ borderRadius: 9, background: r && t > B.os ? K.ok : K.page }} />
        </Abs>;
      })}
      {t > B.size && t < B.full ? <Badge x={LX[0] + 300} y={SIZEY - 26} show={pop(t, B.size, 0.4) * (1 - p(t, B.full - 0.4, 0.3))} bg={K.page} size={24}>same size</Badge> : null}
      {/* space returned to the OS */}
      {(() => { const q = on(t, B.os, B.os + 2.2, 0.3), at = fly(t, B.os + 0.2, 1.1, [LX[1] + 300, SIZEY + 64], [LX[1] + 330, SIZEY - 40], 0); return q > 0.01 ? <Badge x={at[0] - 120} y={at[1]} show={q} bg={K.ok} icon="send" size={24}>back to the OS</Badge> : null; })()}
      {/* left panel: the application keeps reading and writing */}
      {(() => { const q = p(t, B.app, 0.5) * (1 - dimL * 0.55); return q > 0.01 ? <Abs x={LX[0]} y={PANY} w={LW} h={PANH} style={{ borderRadius: 28, background: "#fff", border: `3px solid ${t > B.nob ? K.ok : K.line}`, opacity: q }}>
        <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "14px 22px", fontFamily: SANS, fontSize: 28, fontWeight: 700 }}><Icon n="client" size={32} />application</div>
        {["SELECT", "INSERT", "UPDATE"].map((s, i) => <Chip key={s} x={22 + i * 144} y={76} s={s} tone={K.ink} show={pop(t, B.rw - 0.2 + i * 0.15, 0.4)} />)}
        {t > B.nob ? <Abs x={22} y={152} style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: SANS, fontSize: 27, fontWeight: 680, color: K.ok, opacity: p(t, B.nob, 0.4) }}><Icon n="check" size={30} color={K.ok} sw={2.6} />not blocked</Abs> : null}
      </Abs> : null; })()}
      {[0, 1, 2].map((i) => <Wire key={i} pts={[[LX[0] + 88 + i * 144, PANY + 76], [LX[0] + 88 + i * 144, SIZEY + 112]]} draw={p(t, B.rw, 0.5) * (1 - dimL)} color={K.ok} w={4} flow={on(t, B.rw + 0.3, B.full - 0.3)} />)}
      {/* right panel, phase A: the new file (copy, index) before it moves up */}
      <FileBox x={LX[1]} y={newY} h={FH} title="new file" num={t > B.writes + 0.3 ? "16393" : ""} o={newO * (t < B.sw ? 1 : 1)} tone={t > B.sw ? K.ok : K.page}
        extra={t > B.idx ? <Abs x={22} y={FH - 66} w={420} h={50} style={{ borderRadius: 13, background: K.okBg, border: `3px solid ${K.ok}`, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", fontFamily: MONO, fontSize: 24, fontWeight: 650, color: K.ok, opacity: pop(t, B.idx, 0.4) }}><Icon n="index" size={28} color={K.ok} />orders_pkey: rebuilt</Abs> : null}>
        {[0, 1].map((i) => <React.Fragment key={i}>
          <Txt x={20} y={PY(i) + 10} size={23} mono color={K.sub}>{`p${i}`}</Txt>
          {[0, 1, 2, 3, 4].map((j) => <Slot key={j} x={SX(j)} y={PY(i) + 6} st={t > COPY_AT(i * 5 + j) + 0.55 ? "live" : "gone"} />)}
        </React.Fragment>)}
        {[2, 3].map((i) => <Txt key={i} x={20} y={PY(i) + 10} size={23} color={K.faint} o={p(t, B.live, 0.4)}>{i === 2 ? "no dead space" : ""}</Txt>)}
      </FileBox>
      {/* live rows flying from the old file to the new one */}
      {Array.from({ length: 10 }, (_, k) => {
        const src = k * 2, i = Math.floor(src / 5), j = src % 5, a = COPY_AT(k);
        if (t < a || t > a + 0.6) return null;
        const at = fly(t, a, 0.55, [LX[1] + SX(j), FY + PY(i) + 6], [LX[1] + SX(k % 5), PANY + PY(Math.floor(k / 5)) + 6], 50);
        return <Abs key={k} x={at[0]} y={at[1]} w={56} h={46} style={{ borderRadius: 11, background: K.page, boxShadow: "0 16px 22px -8px rgba(33,96,232,.5)" }} />;
      })}
      {t > B.sw && t < B.price ? <Badge x={LX[1] + 190} y={FY + 14} show={pop(t, B.sw, 0.4) * (1 - p(t, B.price - 0.3, 0.3))} bg={K.ok} icon="check" size={23}>now in use</Badge> : null}
      {t > B.delOld && t < MOVED ? <Badge x={LX[1] + 150} y={FY + 150} show={pop(t, B.delOld, 0.4) * (1 - p(t, MOVED - 0.3, 0.3))} bg={K.bad} icon="x">old file deleted</Badge> : null}
      {/* right panel, phase B: sessions blocked */}
      {blocked > 0.01 ? <Abs x={LX[1]} y={PANY} w={LW} h={PANH} style={{ borderRadius: 28, background: "#fff", border: `3px solid ${K.bad}`, opacity: blocked }}>
        <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "14px 22px", fontFamily: SANS, fontSize: 28, fontWeight: 700 }}><Icon n="client" size={32} />application</div>
        {["SELECT", "INSERT", "UPDATE"].map((s, i) => <Chip key={s} x={22 + i * 144} y={76} s={s} tone={K.bad} bg={K.badBg} show={pop(t, B.nobody + i * 0.15, 0.4)} />)}
        {t > B.until - 0.2 ? <Abs x={22} y={152} style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: SANS, fontSize: 27, fontWeight: 680, color: K.bad, opacity: p(t, B.until - 0.2, 0.4) }}><Icon n="clock" size={30} color={K.bad} sw={2.4} />blocked until it finishes</Abs> : null}
      </Abs> : null}
      {/* right panel, phase C: disk space during the rewrite */}
      {disk > 0.01 ? <Abs x={LX[1]} y={PANY} w={LW} h={PANH} style={{ borderRadius: 28, background: "#fff", border: `3px solid ${K.line}`, opacity: disk }}>
        <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "14px 22px", fontFamily: SANS, fontSize: 28, fontWeight: 700 }}><Icon n="disk" size={32} />disk, during the rewrite</div>
        <Abs x={22} y={78} w={420} h={50} style={{ borderRadius: 12, background: K.soft }} />
        <Abs x={22} y={78} w={280} h={50} style={{ borderRadius: 12, background: K.pageBg, border: `3px solid ${K.page}`, fontFamily: MONO, fontSize: 23, fontWeight: 650, color: K.page, textAlign: "center", lineHeight: "44px" }}>old copy</Abs>
        <Abs x={306} y={78} w={136 * io(t, B.both + 0.2, 0.9)} h={50} style={{ borderRadius: 12, background: K.okBg, border: `3px solid ${K.ok}`, fontFamily: MONO, fontSize: 23, fontWeight: 650, color: K.ok, textAlign: "center", lineHeight: "44px", overflow: "hidden", whiteSpace: "nowrap" }}>new</Abs>
        {t > B.need ? <Abs x={22} y={150} style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: SANS, fontSize: 27, fontWeight: 680, color: K.wal, opacity: p(t, B.need, 0.4) }}><Icon n="bolt" size={30} color={K.wal} sw={2.2} />need free space about the table size</Abs> : null}
      </Abs> : null}
      {/* right panel, phase D: the what-if */}
      {wif > 0.01 ? <Abs x={LX[1]} y={PANY} w={LW} h={PANH} style={{ borderRadius: 28, background: "#fff", border: `3px solid ${t > B.waits ? K.bad : K.line}`, opacity: wif }}>
        <Chip x={22} y={22} w={190} s="report" tone={K.page} bg={K.pageBg} show={pop(t, B.report, 0.4)} />
        <Txt x={22} y={84} size={23} color={K.page} weight={650} o={p(t, B.open, 0.4)}>transaction open</Txt>
        <Wire pts={[[218, 48], [250, 48]]} draw={p(t, B.waits - 0.2, 0.3)} color={K.bad} w={4} />
        <Chip x={242} y={22} w={200} s="VACUUM FULL" tone={K.bad} bg={K.badBg} show={pop(t, B.waits - 0.2, 0.4)} />
        <Txt x={252} y={84} size={23} color={K.bad} weight={650} o={p(t, B.waits, 0.4)}>waits for its lock</Txt>
        {["SELECT", "SELECT", "INSERT"].map((s, i) => <Chip key={i} x={22 + i * 144} y={154} s={s} tone={K.bad} show={pop(t, B.queries + i * 0.25, 0.4)} />)}
      </Abs> : null}
      {t > B.behind ? <Badge x={LX[1] + 150} y={PANY + PANH + 16} show={pop(t, B.behind, 0.4)} bg={K.bad} icon="clock" size={25}>queued behind it</Badge> : null}
      {t > B.what && t < B.behind + 3 ? <Badge x={LX[1] - 10} y={PANY - 52} show={pop(t, B.what, 0.4)} bg={K.ink} icon="bolt" size={25}>what if a report is open?</Badge> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ", D3 = "appdb(# ";
const D = {
  mk: l(11) + 0.1, ins: w(11, "Autovacuum") + 0.1, del: w(11, "delete") - 0.2,
  v: l(12) - 0.1, q1: w(12, "VACUUM") + 0.15, r1: w(12, "same", 0) - 0.3,
  vf: l(13) - 0.1, r2: w(13, "new") - 0.3,
  rep: l(14) - 0.1, tim: w(14, "Plain") - 0.6, vac: w(14, "VACUUM") - 0.15,
  lk: l(15) - 0.6, lr: w(15, "AccessExclusiveLock") - 0.35,
};
const SZ = (t0: number, cps = 75): { t: number; pr: string; s: string; cps: number }[] => [
  { t: t0, pr: DB, s: "SELECT pg_relation_filenode('orders')", cps }, { t: t0 + 0.5, pr: D2, s: "         AS file,", cps },
  { t: t0 + 0.75, pr: D2, s: "       pg_size_pretty(pg_relation_size(", cps }, { t: t0 + 1.3, pr: D3, s: "         'orders')) AS size;", cps },
];
const pages: TermPage[] = [
  { from: T.demo, to: l(12) - 0.15, lines: [
    { t: D.mk - 0.2, k: "note", s: "-- test server, PostgreSQL 18" },
    { t: D.mk, pr: DB, s: "CREATE TABLE orders (id int PRIMARY KEY,", cps: 70 }, { t: D.mk + 0.6, pr: D2, s: "  item text)", cps: 70 }, { t: D.mk + 0.8, pr: D2, s: "  WITH (autovacuum_enabled = off);", cps: 70 }, { t: D.mk + 1.35, k: "out", s: "CREATE TABLE" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders", cps: 75 }, { t: D.ins + 0.3, pr: D2, s: "  SELECT g, 'item ' || g", cps: 75 }, { t: D.ins + 0.7, pr: D2, s: "  FROM generate_series(1, 100000) g;", cps: 75 }, { t: D.ins + 1.25, k: "out", s: "INSERT 0 100000" },
    { t: D.del, pr: DB, s: "DELETE FROM orders WHERE id % 2 = 0;", cps: 70 }, { t: D.del + 0.65, k: "out", s: "DELETE 50000" },
  ], marks: [{ t: w(11, "off") - 0.1, line: 3, col: 8, len: 24, color: "#3a4a63" }, { t: D.del + 0.6, line: 9, col: 8, len: 36, color: K.bad }] },
  { from: l(12) - 0.15, to: l(13) - 0.15, lines: [
    { t: D.v - 0.1, k: "note", s: "-- before: file 16385, 4328 kB" },
    { t: D.v, pr: DB, s: "VACUUM orders;", cps: 40 }, { t: D.v + 0.45, k: "out", s: "VACUUM" },
    ...SZ(D.q1),
    { t: D.r1, k: "out", s: " file  |  size" }, { t: D.r1, k: "out", s: "-------+---------" }, { t: D.r1 + 0.1, k: "out", s: " 16385 | 4328 kB" }, { t: D.r1 + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(12, "file") - 0.1, line: 9, col: 0, len: 6, color: K.page }, { t: w(12, "size") - 0.1, line: 9, col: 8, len: 8, color: K.page }] },
  { from: l(13) - 0.15, to: l(14) - 0.15, lines: [
    { t: D.vf, pr: DB, s: "VACUUM FULL orders;", cps: 40 }, { t: D.vf + 0.6, k: "out", s: "VACUUM" },
    { t: D.vf + 0.75, k: "note", s: "-- the same query as before" },
    { t: D.r2, k: "out", s: " file  |  size" }, { t: D.r2, k: "out", s: "-------+---------" }, { t: D.r2 + 0.1, k: "out", s: " 16393 | 2168 kB" }, { t: D.r2 + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(13, "file") - 0.1, line: 5, col: 0, len: 6, color: K.ok }, { t: w(13, "half") - 0.1, line: 5, col: 8, len: 8, color: K.ok }] },
  { from: l(14) - 0.15, to: D.lk - 0.05, lines: [
    { t: D.rep, k: "note", s: "-- session report:" },
    { t: D.rep + 0.2, k: "note", s: "--   BEGIN; SELECT max(id) FROM orders;" },
    { t: w(14, "idle") - 0.1, k: "note", s: "--   (idle in transaction)" },
    { t: D.tim, pr: DB, s: "\\timing on", cps: 40 }, { t: D.tim + 0.3, k: "out", s: "Timing is on." },
    { t: D.vac, pr: DB, s: "VACUUM orders;", cps: 40 }, { t: D.vac + 0.45, k: "out", s: "VACUUM" }, { t: D.vac + 0.5, k: "out", s: "Time: 2.130 ms" },
  ], marks: [{ t: w(14, "finishes") - 0.1, line: 7, col: 6, len: 8, color: K.ok }] },
  { from: D.lk - 0.05, to: 999, lines: [
    { t: D.lk, pr: DB, s: "SELECT application_name AS who,", cps: 95 }, { t: D.lk + 0.35, pr: D2, s: "       mode, granted", cps: 95 },
    { t: D.lk + 0.55, pr: D2, s: "  FROM pg_locks", cps: 95 }, { t: D.lk + 0.75, pr: D2, s: "  JOIN pg_stat_activity USING (pid)", cps: 95 },
    { t: D.lk + 1.15, pr: D2, s: " WHERE relation = 'orders'::regclass;", cps: 95 },
    { t: D.lr, k: "out", s: "  who   |        mode         | granted" }, { t: D.lr, k: "out", s: "--------+---------------------+---------" },
    { t: D.lr + 0.05, k: "out", s: " report | AccessShareLock     | t" }, { t: D.lr + 0.1, k: "out", s: " dba    | AccessExclusiveLock | f" }, { t: D.lr + 0.15, k: "out", s: " app    | AccessShareLock     | f" }, { t: D.lr + 0.15, k: "out", s: "(3 rows)" },
  ], marks: [{ t: w(15, "AccessExclusiveLock") - 0.05, line: 8, col: 10, len: 19, color: K.wal }, { t: w(15, "false") - 0.1, line: 8, col: 32, len: 1, color: K.bad }, { t: w(15, "SELECT") - 0.1, line: 9, col: 0, len: 33, color: "#5a2a33" }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 470, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 470, s: 1.06, ry: 2, d: 2 },
  { t: D.del - 0.3, x: 500, y: 462, s: 1.09, ry: 4 }, { t: l(12) - 0.3, x: 500, y: 470, s: 1.05, ry: -4 }, { t: D.r1, x: 500, y: 470, s: 1.09, ry: 3 },
  { t: l(13) - 0.3, x: 500, y: 470, s: 1.05, ry: -4 }, { t: D.r2 - 0.2, x: 500, y: 480, s: 1.08, ry: 3, rx: 2 }, { t: l(14) - 0.3, x: 500, y: 470, s: 1.05, ry: 5 },
  { t: D.vac, x: 500, y: 480, s: 1.08, ry: -3 }, { t: D.lk - 0.2, x: 500, y: 470, s: 1.05, ry: -5, rx: 2 }, { t: D.lr, x: 500, y: 480, s: 1.08, ry: 3 },
];
const Where: React.FC = () => {
  const t = useT(), a = T.demo + 0.6;
  if (t < l(14) - 0.2) {
    const file: TileState = t < D.r1 + 0.1 ? { s: "", st: "idle", at: a } : t < D.r2 + 0.1 ? { s: "16385", st: "no", at: D.r1 + 0.1 } : { s: "16393", st: "ok", at: D.r2 + 0.1 };
    const size: TileState = t < D.r1 + 0.1 ? { s: "", st: "idle", at: a } : t < D.r2 + 0.1 ? { s: "4328 kB", st: "no", at: D.r1 + 0.15 } : { s: "2168 kB", st: "ok", at: D.r2 + 0.15 };
    const dead: TileState = t < D.del + 0.65 ? { s: "", st: "idle", at: a } : t < D.v + 0.45 ? { s: "50000", st: "bad", at: D.del + 0.65 } : { s: "0", st: "ok", at: D.v + 0.45 };
    return <StateTiles from={a} question="What happened to the table?"
      tiles={[{ icon: "x", name: "Dead rows", tone: K.bad, now: dead }, { icon: "file", name: "File number", tone: K.page, now: file }, { icon: "disk", name: "File size", tone: K.page, now: size }]}
      flows={[{ on: on(t, D.vf + 0.1, D.r2 + 1.6), draw: p(t, D.vf + 0.1, 0.6), from: 1, to: 2, tone: K.ok, label: "VACUUM FULL" }]} />;
  }
  const b = l(14) - 0.2;
  const rep: TileState = t < D.rep + 0.3 ? { s: "", st: "idle", at: b } : { s: "open", st: "no", at: D.rep + 0.3 };
  const dba: TileState = t < D.vac + 0.45 ? { s: "", st: "idle", at: b } : t < l(15) ? { s: "VACUUM done", st: "ok", at: D.vac + 0.45 } : { s: "waiting", st: "bad", at: w(15, "waits", 0) };
  const app: TileState = t < w(15, "SELECT") ? { s: "", st: "idle", at: b } : { s: "waiting", st: "bad", at: w(15, "SELECT") };
  return <StateTiles from={b} question="Who is waiting?"
    tiles={[{ icon: "client", name: "report", tone: K.page, now: rep }, { icon: "broom", name: "dba", tone: K.wal, now: dba }, { icon: "client", name: "app", tone: K.bad, now: app }]}
    flows={[{ on: on(t, w(15, "queued") - 0.2, T.myth), draw: p(t, w(15, "queued") - 0.2, 0.6), from: 2, to: 1, tone: K.bad, label: "queued behind" }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      <Where />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(16, "Autovacuum") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(16, "common") - 0.1} rightAt={w(16, "Autovacuum")}
    wrong={[{ s: "VACUUM FULL on a", at: w(16, "running") - 0.2 }, { s: "schedule, as routine.", at: w(16, "schedule") - 0.2 }]}
    right={<>Regular VACUUM keeps{"\n"}<span style={{ color: K.ink }}>disk use steady.</span></>}
    lanes={[{ a: "autovacuum", b: "plain VACUUM", c: "never FULL", tone: K.ok, at: w(16, "never") - 0.1 }, { a: "VACUUM", b: "space reused", c: "steady disk use", tone: K.page, at: w(16, "steady") - 0.3 }]} />
);

// ===== 6. DBA takeaway =====
const BX = 1120;
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(17, "locked") - 0.3, x: 500, y: 520, s: 1.08, ry: -3 }, { t: l(18) - 0.2, x: BX + 500, y: 490, s: 1.05, ry: 3, d: 1.2 }, { t: w(18, "PostgreSQL") - 0.3, x: BX + 500, y: 545, s: 1.07, ry: -4 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const checks: [string, string, number][] = [["file", "Most of the table is dead space", w(17, "most") - 0.1], ["lock", "It can be locked for a while", w(17, "locked") - 0.2], ["disk", "Free disk about the table size", w(17, "Check") - 0.1]];
  const lt = w(18, "lock_timeout") - 0.2, gu = w(18, "gives") - 0.1, r19 = w(18, "19") - 0.2, rc = w(18, "CONCURRENTLY") - 0.2;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={900}>
        <Badge x={56} y={48} show={pop(t, l(17))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={70} weight={770} ls={-3} o={p(t, w(17, "use") - 0.2)}>VACUUM FULL only if:</Txt>
        {checks.map(([ic, s, at], i) => { const q = p(t, at, 0.5); return <Abs key={i} x={56} y={262 + i * 168} w={830} h={140} style={{ borderRadius: 30, border: `3px solid ${q > 0.5 ? K.ok : K.line}`, background: "#fff", opacity: q, transform: `translateY(${(1 - q) * 30}px)`, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", fontFamily: SANS, fontSize: 40, fontWeight: 700, letterSpacing: -1.2, whiteSpace: "nowrap" }}>
          <span style={{ width: 84, height: 84, borderRadius: 22, background: i === 1 ? K.walBg : K.okBg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Icon n={ic} size={48} color={i === 1 ? K.wal : K.ok} sw={2.2} /></span>{s}
        </Abs>; })}
        <Txt x={60} y={790} size={28} color={K.sub} w={820} lh={1.3} o={p(t, w(17, "first") - 0.1)}>The old and new copies exist until it completes.</Txt>
      </Card>
      <Card x={BX + 30} y={0} w={940} h={1000}>
        <Txt x={56} y={50} size={60} weight={770} ls={-2.5} o={p(t, l(18) + 0.2)}>Set lock_timeout first</Txt>
        <Abs x={56} y={150} w={830} h={250} style={{ background: K.term, borderRadius: 28, padding: "24px 30px", fontFamily: MONO, fontSize: 27, lineHeight: "50px", color: "#c9d2de", whiteSpace: "pre", opacity: p(t, lt), transform: `translateY(${(1 - p(t, lt)) * 36}px)` }}>
          <span style={{ color: "#7f8b9b" }}>appdb=# </span><span style={{ color: "#fff" }}>SET lock_timeout = '2s';</span>{"\nSET\n"}<span style={{ color: "#7f8b9b" }}>appdb=# </span><span style={{ color: "#fff" }}>VACUUM FULL orders;</span>{"\n"}<span style={{ background: t > gu ? K.wal : "transparent", color: "#fff", borderRadius: 8, padding: "2px 6px" }}>ERROR:  canceling statement due to lock timeout</span>
        </Abs>
        <Txt x={60} y={420} size={27} color={K.sub} w={820} lh={1.3} o={p(t, gu)}>Our test: a report held its transaction open, and after 2 s VACUUM FULL gave up with this error.</Txt>
        <Abs x={56} y={560} w={830} h={390} style={{ borderRadius: 32, background: K.pageBg, border: `3px solid ${K.page}`, opacity: p(t, r19), transform: `translateY(${(1 - p(t, r19)) * 30}px)`, padding: "28px 32px" }}>
          <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, color: K.page }}>PostgreSQL 19</div>
          <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 760, letterSpacing: -1.5, marginTop: 8, opacity: p(t, w(18, "replaces") - 0.1) }}>REPACK replaces VACUUM FULL</div>
          <div style={{ marginTop: 22, background: K.term, borderRadius: 20, padding: "14px 24px", fontFamily: MONO, fontSize: 28, color: "#fff", opacity: p(t, rc) }}><span style={{ color: "#7f8b9b" }}>appdb=# </span>REPACK (CONCURRENTLY) orders;</div>
          <div style={{ fontFamily: SANS, fontSize: 27, fontWeight: 600, color: K.sub, marginTop: 18, lineHeight: 1.3, opacity: p(t, w(18, "reads") - 0.1) }}>Takes ACCESS EXCLUSIVE only to swap the files. Has limits: see the REPACK docs.</div>
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(20) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Plain vs FULL" focusAt={w(20, "locks") - 0.1} focus={[2, 3]}
    rows={[
      { at: w(19, "frees") - 0.1, icon: "broom", a: "VACUUM: space reused", b: "inside the same file", tone: K.ok, bg: K.okBg },
      { at: w(19, "reads") - 0.1, icon: "check", a: "Reads and writes go on", b: "SHARE UPDATE EXCLUSIVE lock", tone: K.ok, bg: K.okBg },
      { at: w(20, "rewrites") - 0.1, icon: "file", a: "FULL: new, smaller file", b: "space goes back to the OS", tone: K.page, bg: K.pageBg },
      { at: w(20, "locks") - 0.1, icon: "lock", a: "Everyone waits", b: "ACCESS EXCLUSIVE + extra disk", tone: K.wal, bg: K.walBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  const a = w(21, "autovacuum"), fill = io(t, a + 0.2, 1.6);
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={57} title={[{ s: "How autovacuum", at: a }, { s: "decides to run", at: w(21, "decides") }]} followAt={w(21, "Follow") + 0.1} sendAt={w(21, "send")}>
      <Txt x={60} y={366} size={27} weight={650} color={K.sub} o={p(t, a)}>dead tuples</Txt>
      <Abs x={60} y={414} w={600} h={56} style={{ borderRadius: 14, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, a) }} />
      <Abs x={60} y={414} w={600 * 0.85 * fill} h={56} style={{ borderRadius: 14, background: K.badBg, border: fill > 0.01 ? `3px solid ${K.bad}` : "none" }} />
      <Abs x={60 + 600 * 0.7} y={398} w={4} h={88} style={{ background: K.ink, opacity: p(t, w(21, "decides")) }} />
      <Txt x={60 + 600 * 0.7 - 50} y={500} size={25} weight={650} o={p(t, w(21, "decides"))}>when?</Txt>
      {fill > 0.83 ? <Abs x={700} y={404} w={80} h={76} style={{ borderRadius: 20, background: K.okBg, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, a + 1.6, 0.4)})` }}><Icon n="broom" size={48} color={K.ok} /></Abs> : null}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "both"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "file") - 0.3, scene: "title", x: 220, y: 815, d: 0.8 }, { t: w(1, "sessions") - 0.3, scene: "title", x: 790, y: 815, d: 1 },
  { t: T.board + 0.3, scene: "board", x: 700, y: 70 }, { t: B.del - 0.2, scene: "board", x: 500, y: 330, d: 0.7 }, { t: B.dead - 0.3, scene: "board", x: LX[0] + SX(1) + 40, y: FY + PY(1) + 40 },
  { t: B.plain - 0.1, scene: "board", x: LX[0] + 250, y: 200, d: 0.6, click: true }, { t: B.rem, scene: "board", x: LX[0] + 420, y: FY + PY(3) + 40, d: 1.1 }, { t: B.free - 0.2, scene: "board", x: LX[0] + SX(3) + 30, y: FY + PY(0) + 40 },
  { t: B.rw - 0.3, scene: "board", x: LX[0] + 230, y: PANY + 110 }, { t: B.lockL - 0.3, scene: "board", x: LX[0] + 330, y: 170 }, { t: B.size - 0.3, scene: "board", x: LX[0] + 400, y: SIZEY + 40 },
  { t: B.reuse - 0.1, scene: "board", x: LX[0] + SX(1) + 40, y: FY + PY(0) + 40, d: 0.8 },
  { t: B.full - 0.1, scene: "board", x: LX[1] + 300, y: 200, d: 0.6, click: true }, { t: B.copy - 0.2, scene: "board", x: LX[1] + 380, y: PANY + 150, d: 1.4 }, { t: B.idx - 0.3, scene: "board", x: LX[1] + 400, y: PANY + FH - 40 },
  { t: B.delOld - 0.3, scene: "board", x: LX[1] + 400, y: FY + 200 }, { t: B.os - 0.2, scene: "board", x: LX[1] + 420, y: SIZEY + 80 },
  { t: B.lockR - 0.3, scene: "board", x: LX[1] + 340, y: 170 }, { t: B.nobody - 0.2, scene: "board", x: LX[1] + 380, y: PANY + 110 }, { t: B.need - 0.3, scene: "board", x: LX[1] + 400, y: PANY + 110 },
  { t: B.report - 0.3, scene: "board", x: LX[1] + 180, y: PANY + 50 }, { t: B.waits - 0.3, scene: "board", x: LX[1] + 420, y: PANY + 50 }, { t: B.queries - 0.2, scene: "board", x: LX[1] + 400, y: PANY + 180, d: 0.7 }, { t: B.behind + 0.6, scene: "board", x: 930, y: 1000 },
  { t: D.mk - 0.4, scene: "demo", x: 860, y: 560 }, { t: w(11, "off") - 0.3, scene: "demo", ...tp(3, 32) }, { t: D.del, scene: "demo", ...tp(9, 44) },
  { t: w(12, "file") - 0.4, scene: "demo", ...tp(9, 3), d: 0.6 }, { t: w(12, "size") - 0.4, scene: "demo", ...tp(9, 15) },
  { t: w(13, "file") - 0.4, scene: "demo", ...tp(5, 3), d: 0.6 }, { t: w(13, "half") - 0.4, scene: "demo", ...tp(5, 15) },
  { t: w(14, "report") - 0.3, scene: "demo", ...tp(1, 30) }, { t: w(14, "finishes") - 0.5, scene: "demo", ...tp(7, 14), d: 0.6 },
  { t: w(15, "AccessExclusiveLock") - 0.4, scene: "demo", ...tp(8, 28), d: 0.6 }, { t: w(15, "false") - 0.4, scene: "demo", ...tp(8, 34) }, { t: w(15, "SELECT") - 0.3, scene: "demo", x: 840, y: 880, d: 0.7 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(16, "Autovacuum") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(16, "steady") - 0.4, scene: "myth", x: 890, y: 880 },
  { t: w(17, "most") - 0.3, scene: "tip", x: 850, y: 330 }, { t: w(17, "locked") - 0.3, scene: "tip", x: 850, y: 500 }, { t: w(17, "Check") - 0.3, scene: "tip", x: 850, y: 670 },
  { t: l(18) + 0.2, scene: "tip", x: BX + 600, y: 270, d: 1 }, { t: w(18, "gives") - 0.3, scene: "tip", x: BX + 760, y: 360 }, { t: w(18, "CONCURRENTLY") - 0.4, scene: "tip", x: BX + 760, y: 760 },
  { t: w(19, "frees") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(19, "reads") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(20, "rewrites") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(20, "locks") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(21, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(21, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One bloated table" }, { t: l(3) - 0.2, name: "Plain VACUUM" }, { t: l(6) - 0.2, name: "VACUUM FULL" }, { t: l(8) - 0.2, name: "The price" }, { t: l(10) - 0.2, name: "What if?" },
  { t: T.demo, name: "Proof in psql" }, { t: l(14) - 0.15, name: "Lock test" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, l(18) - 0.2, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "stronger") - 0.2 + i * 0.2), w(1, "file") - 0.3, w(1, "sessions") - 0.3, B.dead, B.free, B.lockL, B.nob, B.idx, B.lockR, B.nobody, B.waits, B.queries, w(19, "frees"), w(19, "reads"), w(20, "rewrites"), w(20, "locks"), w(21, "send")),
  ...at("land", B.del + 0.8, B.reuse + 0.75, MOVED - 0.2, D.r1 + 0.1, D.r2 + 0.1, D.lr + 0.15),
  ...at("chime", B.os + 0.4, D.vac + 0.5),
];

export const META: Meta = { ep: 56, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep056: React.FC = () => (
  <Studio ep={56} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
