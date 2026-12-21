// Episode 49: WAL retention and replication slots. The living diagram is pg_wal as a grid of 16 MB
// segments. A slot's restart_lsn pin moves while the standby streams, then gets stuck; the checkpoint
// sweep is blocked at the pin, segments pile up and the disk gauge fills.
// Orange = WAL segments, blue = the replication slot and its standby, green = safe, red = lost/wrong.
// Every time comes from a spoken word: l(line) and w(line, "word"), see kit.tsx.
import React from "react";
import words from "../../episodes/ep049/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 178.9;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(10) - 0.25, myth: l(17) - 0.2, tip: l(19) - 0.2, recap: l(21) - 0.25, outro: l(23) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "fill") - 0.35} cmd="TABLE pg_replication_slots;"
    lines={[[{ s: "How can one", at: w(0, "How") }], [{ s: "inactive", at: w(0, "inactive"), tone: K.page }], [{ s: "replication slot", at: w(0, "replication") }], [{ s: "fill your disk?", at: w(0, "fill"), tone: K.bad }]]}
    parts={[{ icon: "db", name: "standby", tone: K.page }, { icon: "flag", name: "slot", tone: K.page }, { icon: "log", name: "WAL", tone: K.wal }, { icon: "disk", name: "pg_wal" }, { icon: "bolt", name: "full?", tone: K.bad }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={49} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["WAL Retention and", "Replication Slots"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "slot") - 0.1}
    stops={[{ icon: "flag", name: "slot", at: w(1, "slot"), tone: K.page }, { icon: "log", name: "WAL", at: w(1, "WAL"), tone: K.wal }, { icon: "disk", name: "disk", at: w(1, "go"), tone: K.bad }]} />
);

// ===== 3. The living diagram =====
const TW = 116, TH = 80, GX = 14, GY = 16, TX0 = 52, TY0 = 360, N = 28;
const tileXY = (i: number): [number, number] => [TX0 + (i % 7) * (TW + GX), TY0 + Math.floor(i / 7) * (TH + GY)];
const hex = (i: number) => (i + 1).toString(16).toUpperCase().padStart(2, "0");
const B = {
  seg: w(2, "segment") - 0.1, ck1: w(2, "checkpoint") - 0.1, old: w(2, "older"), rem1: w(2, "removed"),
  sb: w(3, "standby", 0) - 0.2, slot: w(3, "slot") - 0.15, rcv: w(3, "received"),
  pin: w(4, "restart_lsn") - 0.1, oldest: w(4, "oldest"),
  stream: w(5, "streams") - 0.2, move: w(5, "moves"), go: w(5, "go"),
  disc: w(6, "disconnects") - 0.1, inact: w(6, "inactive") - 0.1, stop: w(6, "stops"),
  nw: w(7, "New"), ck2: w(7, "checkpoint") - 0.1, clean: w(7, "clean"), but: w(7, "but"), stay: w(7, "must"),
  grow: w(8, "pg_wal"), set: w(8, "max_slot_wal_keep_size") - 0.1, m1: w(8, "-1") - 0.1, nolim: w(8, "no"),
  fill: w(9, "fills") - 0.2, panic: w(9, "panic") - 0.1, down: w(9, "shut"),
};
const born = (i: number) => (i < 4 ? B.seg + i * 0.22 : i === 4 ? w(3, "them") : i === 5 ? B.stream + 0.3 : i < 16 ? B.nw + (i - 6) * 0.17 : B.grow + (i - 16) * 0.22);
const gone = (i: number) => (i < 2 ? B.rem1 : i < 4 ? B.go : 1e9);
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 480, s: 0.98, rx: 4, ry: 6 },
  { t: B.seg - 0.6, x: 500, y: 520, s: 1.12, ry: -2 },
  { t: B.ck1 - 0.3, x: 640, y: 420, s: 1.2, ry: 3 },
  { t: B.rem1 - 0.5, x: 400, y: 450, s: 1.25, ry: -3 },
  { t: B.sb - 0.4, x: 500, y: 300, s: 1.1, ry: 2, rx: 2 },
  { t: B.pin - 0.5, x: 330, y: 400, s: 1.35, ry: -3 },
  { t: B.stream - 0.4, x: 500, y: 260, s: 1.05, ry: 3 },
  { t: l(6) - 0.2, x: 500, y: 230, s: 1.1, ry: -3 },
  { t: l(7) - 0.3, x: 500, y: 520, s: 1.08, ry: 2 },
  { t: B.but - 0.3, x: 500, y: 470, s: 1.08, ry: -2 },
  { t: B.grow - 0.3, x: 500, y: 700, s: 1.06, ry: 3 },
  { t: B.set - 0.5, x: 500, y: 880, s: 1.15, ry: -3, rx: 2 },
  { t: l(9) - 0.3, x: 500, y: 505, s: 0.98, rx: 3, ry: 2, d: 1.1 },
];
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const streaming = on(t, B.stream, B.disc, 0.25), off = t > B.disc;
  const pinI = t < B.move ? 2 : 4, pinQ = io(t, B.move, 0.6);
  const px = mix(tileXY(2)[0], tileXY(4)[0], t < B.move ? 0 : pinQ), pinShow = pop(t, B.pin, 0.45), stuck = t > B.stop;
  const live = Array.from({ length: N }, (_, i) => i).filter((i) => t > born(i) + 0.1 && t < gone(i) + 0.3).length;
  const filling = io(t, B.fill, 1.1), frac = mix(live / N, 1, filling);
  const ckHot = Math.max(on(t, B.ck1, B.rem1 + 0.6), on(t, B.ck2, B.stay + 0.6));
  // checkpoint sweep: a bar that clears old segments, then stops at the pin
  const sw1 = on(t, B.old - 0.2, B.rem1 + 0.5, 0.2), sw1x = mix(36, tileXY(2)[0] - 8, io(t, B.old - 0.2, 0.9));
  const sw2 = on(t, B.clean - 0.2, B.stay + 1.2, 0.2), sw2x = mix(36, tileXY(4)[0] - 8, io(t, B.clean - 0.2, 0.55)), blocked = t > B.but - 0.05;
  const down = t > B.down;
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1060} />
      {/* primary, standby, slot */}
      <Node x={36} y={40} w={440} h={130} icon="db" title="primary db1" sub={<span style={{ color: down ? K.bad : K.sub }}>{down ? "shut down" : "writing WAL"}</span>} show={p(t, T.board + 0.3, 0.5)} hot={Math.max(on(t, T.board + 0.4, B.seg + 0.6), on(t, B.panic, 1e9))} tone={down ? K.bad : K.ink} />
      <Wire pts={[[476, 105], [560, 105]]} draw={p(t, B.sb, 0.5)} w={5} color={off ? K.bad : t > B.stream ? K.page : "#c3c9d2"} dashed={off} flow={streaming} arrow={!off} />
      {off ? <Abs x={496} y={64} w={44} h={44} style={{ borderRadius: 22, background: K.bad, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, B.disc, 0.4)})` }}><Icon n="x" size={30} color="#fff" sw={3} /></Abs> : null}
      <Node x={560} y={40} w={404} h={130} icon="db" title="standby db2" sub={<span style={{ color: off ? K.bad : t > B.stream ? K.page : K.sub }}>{off ? "disconnected" : t > B.stream ? "streaming" : "replica"}</span>} show={p(t, B.sb, 0.5)} hot={on(t, B.sb, B.rcv + 0.6)} tone={K.page} dim={p(t, B.disc + 0.3, 0.5) * 0.8} />
      {(() => { const q = pop(t, B.slot, 0.5); return q > 0 ? <Abs x={36} y={196} h={62} style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 22px", borderRadius: 18, background: K.pageBg, border: `3px solid ${K.page}`, fontFamily: MONO, fontSize: 27, fontWeight: 680, color: K.page, whiteSpace: "nowrap", transform: `scale(${mix(0.6, 1, q)})`, transformOrigin: "0 50%", opacity: Math.min(1, q * 2) }}>
        <Icon n="flag" size={30} color={K.page} sw={2.2} />slot standby1
        {t > B.stream ? <span style={{ marginLeft: 6, borderRadius: 10, padding: "2px 12px", fontFamily: SANS, fontSize: 24, color: "#fff", background: t > B.inact ? K.bad : K.ok }}>{t > B.inact ? "inactive" : "active"}</span> : null}
      </Abs> : null; })()}
      {t > B.slot + 0.3 && t < B.pin ? <Txt x={440} y={212} size={25} weight={620} color={K.page} o={p(t, w(3, "remembers") - 0.1)}>remembers what db2 still needs</Txt> : null}
      {/* pg_wal */}
      <Abs x={30} y={280} w={940} h={480} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, B.seg - 0.5, 0.5) }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "14px 24px", fontFamily: SANS, fontSize: 31, fontWeight: 690 }}><Icon n="log" size={36} color={K.wal} />pg_wal<span style={{ fontFamily: MONO, fontSize: 23, color: K.sub, fontWeight: 560 }}>16 MB per segment</span></div>
      </Abs>
      <Abs x={772} y={290} h={54} style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 16px", borderRadius: 16, background: ckHot > 0.5 ? K.ink : "#fff", color: ckHot > 0.5 ? "#fff" : K.ink, border: `3px solid ${K.ink}`, fontFamily: SANS, fontSize: 25, fontWeight: 680, whiteSpace: "nowrap", opacity: p(t, B.ck1 - 0.3, 0.4), transform: `scale(${1 + 0.06 * ckHot})` }}><Icon n="flag" size={28} color={ckHot > 0.5 ? "#fff" : K.ink} />checkpoint</Abs>
      {Array.from({ length: N }, (_, i) => {
        const [x, y] = tileXY(i), q = pop(t, born(i), 0.4), g = p(t, gone(i), 0.45), old = i < 2 && t > B.old && t < B.rem1;
        const kept = t > B.stay && i >= 4, slot = <Abs key={`s${i}`} x={x} y={y} w={TW} h={TH} style={{ borderRadius: 16, border: `3px dashed ${K.line}`, opacity: p(t, B.seg - 0.3, 0.5) * (i < 6 || t > B.nw - 0.5 ? 1 : 0.5) }} />;
        if (q <= 0) return slot;
        return <React.Fragment key={i}>{slot}
          <Abs x={x} y={y} w={TW} h={TH} style={{ borderRadius: 16, background: old ? "#eceef2" : K.walBg, border: `${kept ? 5 : 3}px solid ${old ? K.faint : K.wal}`, color: old ? K.faint : K.wal, fontFamily: MONO, fontSize: 27, fontWeight: 680, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mix(0.5, 1, q) * (1 - g * 0.3)})`, opacity: Math.min(1, q * 2) * (1 - g) }}>…{hex(i)}</Abs>
        </React.Fragment>;
      })}
      {on(t, B.old, B.rem1 + 1.6) > 0 ? <Badge x={60} y={474} show={on(t, B.old, B.rem1 + 1.6)} bg={K.ink}>{t < B.rem1 - 0.1 ? "not needed" : "removed or recycled"}</Badge> : null}
      {/* checkpoint sweeps */}
      {sw1 > 0 ? <Abs x={sw1x} y={346} w={8} h={392} style={{ borderRadius: 4, background: K.ink, opacity: sw1 }} /> : null}
      {sw2 > 0 ? <Abs x={sw2x} y={346} w={8} h={392} style={{ borderRadius: 4, background: blocked ? K.bad : K.ink, opacity: sw2 }} /> : null}
      {blocked && sw2 > 0 ? <Badge x={tileXY(4)[0] - 40} y={744} show={pop(t, B.but, 0.4) * sw2} bg={K.bad} icon="x">blocked</Badge> : null}
      {/* restart_lsn pin */}
      {pinShow > 0 ? <>
        <Abs x={px - 10} y={350} w={7} h={100} style={{ borderRadius: 4, background: stuck ? K.bad : K.page, opacity: pinShow }} />
        <Abs x={px - 12} y={308} h={40} style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 14px", borderRadius: 12, background: stuck ? K.bad : K.page, color: "#fff", fontFamily: MONO, fontSize: 24, fontWeight: 700, whiteSpace: "nowrap", transform: `scale(${mix(0.6, 1, pinShow)})`, transformOrigin: "0 100%" }}>restart_lsn</Abs>
        {on(t, B.oldest - 0.1, B.stream) > 0 ? <Abs x={tileXY(pinI)[0] - 6} y={tileXY(pinI)[1] - 6} w={TW + 12} h={TH + 12} style={{ borderRadius: 20, border: `4px solid ${K.page}`, opacity: on(t, B.oldest - 0.1, B.stream) }} /> : null}
      </> : null}
      {t > B.stay - 0.1 ? <Badge x={690} y={744} show={pop(t, B.stay - 0.1, 0.45)} bg={K.wal} icon="flag" size={24}>kept for standby1</Badge> : null}
      {/* disk gauge */}
      {(() => { const q = p(t, B.grow - 0.4, 0.5); const red = t > B.fill; return q > 0 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: q }}>
        <Abs x={52} y={790} h={50} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontSize: 31, fontWeight: 690, whiteSpace: "nowrap" }}><Icon n="disk" size={36} color={red ? K.bad : K.ink} />disk holding pg_wal</Abs>
        <Txt x={660} y={794} w={288} size={34} mono weight={720} align="right" color={red ? K.bad : K.wal}>{red && filling > 0.95 ? "full" : `${live * 16} MB`}</Txt>
        <Abs x={52} y={856} w={896} h={64} style={{ borderRadius: 20, background: "#fff", border: `3px solid ${red ? K.bad : K.line}`, overflow: "hidden" }}>
          <div style={{ width: `${frac * 100}%`, height: "100%", background: red ? K.bad : K.wal, opacity: 0.85 }} />
        </Abs>
      </Abs> : null; })()}
      {(() => { const q = p(t, B.set - 0.2, 0.5); return q > 0 ? <Abs x={52} y={948} w={896} h={76} style={{ borderRadius: 22, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 30, fontWeight: 600, display: "flex", alignItems: "center", padding: "0 30px", whiteSpace: "pre", opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
        max_slot_wal_keep_size = <span style={{ background: t > B.m1 ? K.wal : "transparent", borderRadius: 8, padding: "0 8px" }}>-1</span>
      </Abs> : null; })()}
      {t > B.nolim - 0.1 ? <Badge x={730} y={962} show={pop(t, B.nolim - 0.1, 0.45)} bg={K.bad} size={28}>no limit</Badge> : null}
      {t > B.panic ? <Badge x={370} y={864} show={pop(t, B.panic, 0.45)} bg="#fff" color={K.bad} icon="bolt" size={38}>PANIC</Badge> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH2 = 662;
const DB = "appdb=# ", D2 = "appdb-# ", D3 = "appdb(# ";
const D = {
  mk: w(10, "create") - 0.1, mkOut: w(10, "No") - 0.1,
  st: l(11) - 0.55, stOut: w(11, "Active") + 0.45,
  show: l(12) - 0.05, ins: w(12, "insert") - 0.1, ck: w(12, "checkpoint") - 0.15,
  dir: l(13) - 0.1, ret: w(13, "The") - 0.1,
  alt: w(14, "set") - 0.1, rl: w(14, "reload") - 0.3, un: w(14, "The") - 0.35,
  ck2: w(15, "checkpoint") - 0.3, dir2: w(15, "pg_wal") - 0.2, fin: l(16) + 0.4,
};
const pages: TermPage[] = [
  { from: T.demo, to: D.st - 0.05, lines: [
    { t: D.mk, pr: DB, s: "SELECT" }, { t: D.mk + 0.3, pr: D2, s: "  pg_create_physical_replication_slot(", cps: 60 }, { t: D.mk + 1.05, pr: D3, s: "    'standby1', true);", cps: 40 },
    { t: D.mkOut, k: "out", s: " pg_create_physical_replication_slot" }, { t: D.mkOut, k: "out", s: "-------------------------------------" }, { t: D.mkOut + 0.1, k: "out", s: " (standby1,0/1BC57C8)" }, { t: D.mkOut + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(10, "reserves") - 0.1, line: 2, col: 24, len: 4, color: K.page }, { t: w(10, "now") - 0.05, line: 5, col: 11, len: 9, color: K.page }] },
  { from: D.st - 0.05, to: D.show - 0.1, lines: [
    { t: D.st, pr: DB, s: "SELECT active, restart_lsn, wal_status", cps: 80 }, { t: D.st + 0.55, pr: D2, s: "  FROM pg_replication_slots;", cps: 80 },
    { t: D.stOut, k: "out", s: " active | restart_lsn | wal_status" }, { t: D.stOut, k: "out", s: "--------+-------------+------------" }, { t: D.stOut + 0.08, k: "out", s: " f      | 0/1BC57C8   | reserved" }, { t: D.stOut + 0.08, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(11, "false") - 0.1, line: 4, col: 1, len: 1, color: K.bad }, { t: w(11, "reserved") - 0.1, line: 4, col: 24, len: 8, color: K.ok }] },
  { from: D.show - 0.1, to: D.dir - 0.05, lines: [
    { t: D.show, pr: DB, s: "SHOW max_wal_size;", cps: 50 }, { t: w(12, "256") - 0.1, k: "out", s: " max_wal_size" }, { t: w(12, "256") - 0.1, k: "out", s: "--------------" }, { t: w(12, "256") - 0.05, k: "out", s: " 256MB" }, { t: w(12, "256") - 0.05, k: "out", s: "(1 row)" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders", cps: 60 }, { t: D.ins + 0.35, pr: D2, s: "  SELECT g, repeat('x', 500)", cps: 70 }, { t: D.ins + 0.8, pr: D2, s: "  FROM generate_series(1, 1000000) g;", cps: 70 },
    { t: D.ck - 0.25, k: "out", s: "INSERT 0 1000000" }, { t: D.ck, pr: DB, s: "CHECKPOINT;", cps: 40 }, { t: D.ck + 0.45, k: "out", s: "CHECKPOINT" },
  ], marks: [{ t: w(12, "256"), line: 3, col: 1, len: 5, color: K.wal }] },
  { from: D.dir - 0.05, to: D.ret - 0.05, lines: [
    { t: D.dir, pr: DB, s: "SELECT count(*) AS files,", cps: 90 }, { t: D.dir + 0.35, pr: D2, s: "  pg_size_pretty(sum(size)) AS size", cps: 90 }, { t: D.dir + 0.8, pr: D2, s: "  FROM pg_ls_waldir();", cps: 90 },
    { t: w(13, "560") - 0.1, k: "out", s: " files |  size" }, { t: w(13, "560") - 0.1, k: "out", s: "-------+--------" }, { t: w(13, "560") - 0.05, k: "out", s: "    35 | 560 MB" }, { t: w(13, "560") - 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(13, "560"), line: 5, col: 9, len: 6, color: K.bad }] },
  { from: D.ret - 0.05, to: l(14) - 0.1, lines: [
    { t: D.ret, pr: DB, s: "SELECT wal_status, pg_size_pretty(", cps: 90 }, { t: D.ret + 0.4, pr: D3, s: "  pg_wal_lsn_diff(pg_current_wal_lsn(),", cps: 95 }, { t: D.ret + 0.85, pr: D3, s: "    restart_lsn)) AS retained", cps: 95 }, { t: D.ret + 1.2, pr: D2, s: "  FROM pg_replication_slots;", cps: 95 },
    { t: w(13, "543") - 0.05, k: "out", s: " wal_status | retained" }, { t: w(13, "543") - 0.05, k: "out", s: "------------+----------" }, { t: w(13, "543"), k: "out", s: " extended   | 543 MB" }, { t: w(13, "543"), k: "out", s: "(1 row)" },
  ], marks: [{ t: w(13, "543") + 0.1, line: 6, col: 14, len: 6, color: K.bad }, { t: w(13, "extended") - 0.1, line: 6, col: 1, len: 8, color: K.wal }] },
  { from: l(14) - 0.1, to: D.un - 0.05, lines: [
    { t: D.alt, pr: DB, s: "ALTER SYSTEM SET max_slot_wal_keep_size", cps: 55 }, { t: w(14, "64") - 0.45, pr: D2, s: "  = '64MB';", cps: 30 }, { t: w(14, "64") + 0.25, k: "out", s: "ALTER SYSTEM" },
    { t: D.rl, pr: DB, s: "SELECT pg_reload_conf();", cps: 70 }, { t: D.rl + 0.5, k: "out", s: " pg_reload_conf" }, { t: D.rl + 0.5, k: "out", s: "----------------" }, { t: D.rl + 0.55, k: "out", s: " t" }, { t: D.rl + 0.55, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "64") + 0.05, line: 1, col: 13, len: 6, color: K.ok }] },
  { from: D.un - 0.05, to: l(15) - 0.1, lines: [
    { t: D.un, pr: DB, s: "SELECT wal_status, safe_wal_size", cps: 95 }, { t: D.un + 0.36, pr: D2, s: "  FROM pg_replication_slots;", cps: 100 },
    { t: w(14, "unreserved") - 0.02, k: "out", s: " wal_status | safe_wal_size" }, { t: w(14, "unreserved") - 0.02, k: "out", s: "------------+---------------" }, { t: w(14, "unreserved"), k: "out", s: " unreserved |    -498285328" }, { t: w(14, "unreserved"), k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "unreserved") + 0.1, line: 4, col: 1, len: 10, color: K.bad }, { t: w(14, "negative") - 0.1, line: 4, col: 17, len: 10, color: K.bad }] },
  { from: l(15) - 0.1, to: D.dir2 - 0.05, lines: [
    { t: D.ck2, pr: DB, s: "CHECKPOINT;", cps: 40 }, { t: D.ck2 + 0.45, k: "out", s: "CHECKPOINT" },
    { t: D.ck2 + 0.65, pr: DB, s: "SELECT wal_status, invalidation_reason", cps: 95 }, { t: D.ck2 + 1.1, pr: D2, s: "  FROM pg_replication_slots;", cps: 100 },
    { t: w(15, "invalidated") - 0.05, k: "out", s: " wal_status | invalidation_reason" }, { t: w(15, "invalidated") - 0.05, k: "out", s: "------------+---------------------" }, { t: w(15, "invalidated"), k: "out", s: " lost       | wal_removed" }, { t: w(15, "invalidated"), k: "out", s: "(1 row)" },
  ], marks: [{ t: w(15, "lost") - 0.1, line: 6, col: 1, len: 4, color: K.bad }, { t: w(15, "wal_removed") - 0.1, line: 6, col: 14, len: 11, color: K.wal }] },
  { from: D.dir2 - 0.05, to: D.fin - 0.05, lines: [
    { t: D.dir2, pr: DB, s: "SELECT count(*) AS files,", cps: 95 }, { t: D.dir2 + 0.32, pr: D2, s: "  pg_size_pretty(sum(size)) AS size", cps: 95 }, { t: D.dir2 + 0.74, pr: D2, s: "  FROM pg_ls_waldir();", cps: 95 },
    { t: w(15, "256") - 0.1, k: "out", s: " files |  size" }, { t: w(15, "256") - 0.1, k: "out", s: "-------+--------" }, { t: w(15, "256") - 0.05, k: "out", s: "    16 | 256 MB" }, { t: w(15, "256") - 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(15, "256"), line: 5, col: 9, len: 6, color: K.ok }] },
  { from: D.fin - 0.05, to: 999, lines: [
    { t: D.fin, pr: DB, s: "SELECT active, restart_lsn, wal_status", cps: 95 }, { t: D.fin + 0.42, pr: D2, s: "  FROM pg_replication_slots;", cps: 100 },
    { t: w(16, "lost") - 0.1, k: "out", s: " active | restart_lsn | wal_status" }, { t: w(16, "lost") - 0.1, k: "out", s: "--------+-------------+------------" }, { t: w(16, "lost") - 0.05, k: "out", s: " f      |             | lost" }, { t: w(16, "lost") - 0.05, k: "out", s: "(1 row)" },
    { t: w(16, "get") - 0.1, k: "note", s: "-- standby db2 now needs that WAL" }, { t: w(16, "archive") - 0.2, k: "note", s: "-- from an archive, or a rebuild" },
  ], marks: [{ t: w(16, "lost") + 0.1, line: 4, col: 10, len: 9, color: K.bad }, { t: w(16, "lost") + 0.2, line: 4, col: 24, len: 4, color: K.bad }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: l(11) - 0.3, x: 500, y: 448, s: 1.1, ry: 4 }, { t: l(12) - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: l(13) - 0.2, x: 500, y: 450, s: 1.1, ry: 4 },
  { t: w(13, "The") - 0.3, x: 500, y: 460, s: 1.06, ry: -3, rx: 2 }, { t: l(14) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 },
  { t: w(14, "The") - 0.4, x: 500, y: 462, s: 1.09, ry: -3 }, { t: l(15) - 0.2, x: 500, y: 455, s: 1.05, ry: -5, rx: 2 }, { t: w(15, "pg_wal") - 0.3, x: 500, y: 465, s: 1.08, ry: 3 },
  { t: l(16) - 0.1, x: 500, y: 455, s: 1.05, ry: -4 }, { t: w(16, "Its") - 0.3, x: 500, y: 465, s: 1.08, ry: 3 },
];
const Where: React.FC = () => {
  const a = T.demo + 0.4, idle = (at: number): TileState => ({ s: "", st: "idle", at });
  const t = useT();
  const ws: TileState = t < w(11, "reserved") - 0.1 ? idle(a) : t < w(13, "extended") - 0.1 ? { s: "reserved", st: "ok", at: w(11, "reserved") - 0.1 } : t < w(14, "unreserved") ? { s: "extended", st: "bad", at: w(13, "extended") - 0.1 } : t < w(15, "lost") - 0.1 ? { s: "unreserved", st: "bad", at: w(14, "unreserved") } : { s: "lost", st: "bad", at: w(15, "lost") - 0.1 };
  const pw: TileState = t < w(13, "560") ? idle(a) : t < w(15, "256") ? { s: "560 MB", st: "bad", at: w(13, "560") } : { s: "256 MB", st: "ok", at: w(15, "256") };
  const rl: TileState = t < D.mkOut + 0.2 ? idle(a) : t < w(16, "lost") + 0.1 ? { s: "0/1BC57C8", st: "ok", at: D.mkOut + 0.2 } : { s: "NULL", st: "bad", at: w(16, "lost") + 0.1 };
  return <StateTiles from={a} question="Slot standby1, right now"
    tiles={[{ icon: "flag", name: "wal_status", tone: K.page, now: ws }, { icon: "log", name: "pg_wal", tone: K.wal, now: pw }, { icon: "flag", name: "restart_lsn", tone: K.page, now: rl }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH2} title={t > l(12) - 0.2 && t < D.ins + 2.5 ? "psql: test server, max_wal_size 256MB" : "psql: PostgreSQL 18"} pages={pages} />
      <Where />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(18, "Find") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(17, "Common") - 0.1} rightAt={w(18, "Find") - 0.05}
    wrong={[{ s: "Standby retired.", at: w(17, "retiring") }, { s: "Its slot? Forgotten.", at: w(17, "forgetting") }]}
    right={<>Find it. <span style={{ color: K.page }}>Drop it.</span></>}
    lanes={[{ a: "find", b: "pg_replication_slots", c: "active = f", tone: K.page, at: w(18, "pg_replication_slots") }, { a: "drop", b: "pg_drop_replication_slot", c: "WAL goes", tone: K.ok, at: w(18, "drop") }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(19, "retained") - 0.3, x: 500, y: 470, s: 1.08, ry: -3 }, { t: l(20) - 0.2, x: 500, y: 500, s: 1.0, ry: 3, d: 1.2 }, { t: w(20, "idle_replication_slot_timeout") - 0.3, x: 500, y: 498, s: 1.0, ry: -3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const qA = w(19, "inactive") - 0.1, qR = w(19, "retained") - 0.1, qD = w(19, "distance") - 0.1;
  const hl = (on: boolean, c: string) => ({ background: on ? c : "transparent", borderRadius: 8, padding: "1px 4px" });
  const rows = [
    { n: "max_slot_wal_keep_size", d: "-1", v: "your cap", at: w(20, "cap") - 0.1, at0: l(20) + 0.1, tone: K.ok },
    { n: "idle_replication_slot_timeout", d: "0", v: "off", at: w(20, "off") - 0.1, at0: w(20, "idle_replication_slot_timeout") - 0.1, tone: K.sub },
  ];
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1080}>
        <Badge x={56} y={48} show={pop(t, l(19))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={130} size={76} weight={770} ls={-3.2} o={p(t, w(19, "alert") - 0.25)}>Alert on every slot</Txt>
        <Badge x={56} y={236} show={pop(t, qA, 0.45)} bg={K.bad} icon="x" size={30}>active = f</Badge>
        <Badge x={330} y={236} show={pop(t, qR, 0.45)} bg={K.wal} icon="log" size={30}>retained WAL</Badge>
        <Abs x={56} y={322} w={858} h={250} style={{ background: K.term, borderRadius: 28, padding: "24px 30px", fontFamily: MONO, fontSize: 29, lineHeight: "50px", color: "#fff", whiteSpace: "pre", opacity: p(t, qA - 0.2), transform: `translateY(${(1 - p(t, qA - 0.2)) * 36}px)` }}>
          {"SELECT slot_name, "}<span style={hl(t > qA, K.bad)}>active</span>{",\n  pg_size_pretty("}<span style={hl(t > qD, K.wal)}>pg_wal_lsn_diff(</span>{"\n"}<span style={hl(t > qD, K.wal)}>{"    pg_current_wal_lsn(), restart_lsn"}</span>{"))\n  FROM pg_replication_slots;"}
        </Abs>
        <Txt x={56} y={600} size={27} color={K.sub} o={p(t, qD + 0.3)}>retained WAL = current LSN minus restart_lsn</Txt>
        {rows.map((r, i) => { const q = p(t, r.at0, 0.5), y = 680 + i * 180, done = t > r.at; return <Abs key={i} x={56} y={y + (1 - q) * 30} w={858} h={152} style={{ borderRadius: 28, background: "#fff", border: `3px solid ${done ? r.tone : K.line}`, opacity: q, padding: "20px 28px" }}>
          <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 680, whiteSpace: "nowrap" }}>{r.n}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, fontFamily: SANS, fontSize: 29, fontWeight: 620, color: K.sub, whiteSpace: "nowrap" }}>default <span style={{ fontFamily: MONO, color: K.ink, background: K.soft, borderRadius: 10, padding: "2px 12px" }}>{r.d}</span>{i === 0 ? <><span style={{ color: K.faint }}>→</span><span style={{ color: done ? K.ok : K.faint, fontWeight: 700 }}>{r.v}</span></> : <span style={{ color: done ? K.ink : K.faint, fontWeight: 700 }}>= off</span>}</div>
        </Abs>; })}
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(22) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="One slot can hold all your WAL" focusAt={w(22, "cap") - 0.05} focus={[2, 3]}
    rows={[
      { at: w(21, "keeps") - 0.1, icon: "flag", a: "A slot keeps WAL", b: "from its restart_lsn onward", tone: K.page, bg: K.pageBg },
      { at: w(21, "inactive") - 0.1, icon: "log", a: "Inactive slot: pg_wal grows", b: "restart_lsn stops moving", tone: K.wal, bg: K.walBg },
      { at: w(22, "cap") - 0.05, icon: "disk", a: "A cap saves the disk", b: "but the slot is lost", tone: K.ok, bg: K.okBg },
      { at: w(22, "drop") - 0.1, icon: "x", a: "Drop unused slots", b: "pg_drop_replication_slot", tone: K.bad, bg: K.badBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={50} title={[{ s: "Synchronous vs", at: w(23, "synchronous") }, { s: "asynchronous commit", at: w(23, "asynchronous") }]} followAt={w(23, "Follow") + 0.1} sendAt={w(23, "send")}>
      {["synchronous_commit = on", "synchronous_commit = off"].map((s, i) => { const q = pop(t, w(23, i ? "asynchronous" : "synchronous") + 0.2, 0.5); return <Abs key={s} x={60 + i * 40} y={380 + i * 100} w={560} h={70} style={{ borderRadius: 18, background: i ? K.walBg : K.okBg, color: i ? K.wal : K.ok, border: `3px solid ${i ? K.wal : K.ok}`, fontFamily: MONO, fontSize: 29, fontWeight: 660, lineHeight: "63px", textAlign: "center", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -60}px)` }}>{s}</Abs>; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const tc = (i: number, dx = 58, dy = 48) => ({ x: tileXY(i)[0] + dx, y: tileXY(i)[1] + dy });
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 700, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "slot") - 0.3, scene: "title", x: 200, y: 800, d: 0.8 }, { t: w(1, "WAL") - 0.2, scene: "title", x: 500, y: 800, d: 0.8 },
  { t: T.board + 0.3, scene: "board", x: 300, y: 420 }, { t: B.seg - 0.1, scene: "board", ...tc(3), d: 0.9 }, { t: B.ck1 - 0.5, scene: "board", x: 830, y: 330, d: 0.6, click: true }, { t: B.old - 0.2, scene: "board", ...tc(1), d: 0.7 },
  { t: B.sb - 0.3, scene: "board", x: 780, y: 120 }, { t: B.slot - 0.4, scene: "board", x: 230, y: 240 }, { t: B.pin - 0.5, scene: "board", ...tc(2, 40, 0), d: 0.6 },
  { t: B.stream - 0.3, scene: "board", x: 520, y: 130 }, { t: B.move - 0.1, scene: "board", ...tc(4, 40, 0), d: 0.7 }, { t: B.disc - 0.5, scene: "board", x: 760, y: 120, d: 0.6, click: true }, { t: B.inact - 0.4, scene: "board", x: 400, y: 240 }, { t: B.stop - 0.2, scene: "board", ...tc(4, 30, -10) },
  { t: B.nw, scene: "board", ...tc(12), d: 1.2 }, { t: B.ck2 - 0.5, scene: "board", x: 830, y: 330, d: 0.6 }, { t: B.but - 0.3, scene: "board", ...tc(4, -8, 60), d: 0.6 },
  { t: B.grow, scene: "board", x: 880, y: 830, d: 1 }, { t: B.set - 0.3, scene: "board", x: 300, y: 1000 }, { t: B.m1 - 0.4, scene: "board", x: 540, y: 1000, d: 0.5 }, { t: B.fill - 0.2, scene: "board", x: 900, y: 900, d: 0.8 }, { t: B.down - 0.3, scene: "board", x: 300, y: 130 },
  { t: D.mk - 0.3, scene: "demo", x: 860, y: 560 }, { t: w(10, "reserves") - 0.5, scene: "demo", ...tp(2, 27), d: 0.6 }, { t: w(10, "now") - 0.4, scene: "demo", ...tp(5, 18), d: 0.5 },
  { t: w(11, "false") - 0.5, scene: "demo", ...tp(4, 2), d: 0.5 }, { t: w(11, "reserved") - 0.5, scene: "demo", ...tp(4, 30), d: 0.6 },
  { t: w(12, "256") - 0.5, scene: "demo", ...tp(3, 5), d: 0.5 }, { t: D.ins - 0.2, scene: "demo", x: 860, y: 600 },
  { t: w(13, "560") - 0.5, scene: "demo", ...tp(5, 14), d: 0.5 }, { t: w(13, "543") - 0.3, scene: "demo", ...tp(6, 19), d: 0.5 }, { t: w(13, "extended") - 0.5, scene: "demo", x: 180, y: 860, d: 0.6 },
  { t: w(14, "64") - 0.4, scene: "demo", ...tp(1, 18), d: 0.5 }, { t: D.rl - 0.1, scene: "demo", x: 860, y: 560 }, { t: w(14, "unreserved") - 0.3, scene: "demo", ...tp(4, 10), d: 0.5 }, { t: w(14, "negative") - 0.5, scene: "demo", ...tp(4, 26), d: 0.5 },
  { t: D.ck2 - 0.3, scene: "demo", x: 860, y: 560 }, { t: w(15, "lost") - 0.5, scene: "demo", ...tp(6, 4), d: 0.5 }, { t: w(15, "wal_removed") - 0.4, scene: "demo", ...tp(6, 24), d: 0.5 }, { t: w(15, "256") - 0.4, scene: "demo", ...tp(5, 14), d: 0.5 },
  { t: w(16, "lost") - 0.3, scene: "demo", ...tp(4, 18), d: 0.5 }, { t: w(16, "Its"), scene: "demo", x: 800, y: 880, d: 0.8 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "Find") - 0.3, scene: "myth", x: 830, y: 560 }, { t: w(18, "drop") - 0.3, scene: "myth", x: 890, y: 850 },
  { t: w(19, "alert") - 0.3, scene: "tip", x: 880, y: 200 }, { t: w(19, "inactive") - 0.4, scene: "tip", x: 420, y: 370 }, { t: w(19, "distance") - 0.4, scene: "tip", x: 700, y: 470 },
  { t: l(20) - 0.1, scene: "tip", x: 860, y: 740 }, { t: w(20, "idle_replication_slot_timeout") - 0.3, scene: "tip", x: 860, y: 920 },
  { t: w(21, "keeps") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(21, "inactive") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(22, "cap") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(22, "drop") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 700, y: 480 }, { t: w(23, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(23, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One slot" }, { t: l(2) - 0.2, name: "Checkpoints clean up" }, { t: l(3) - 0.2, name: "The replication slot" }, { t: l(6) - 0.2, name: "Standby gone" }, { t: l(8) - 0.2, name: "pg_wal grows" },
  { t: T.demo, name: "Proof in psql" }, { t: l(14) - 0.1, name: "Safety valve" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "fill") - 0.25 + i * 0.2), w(1, "slot") - 0.45, w(1, "WAL") - 0.45, w(1, "go") - 0.45, ...[0, 1, 2, 3].map((i) => born(i)), B.slot, B.pin, B.inact, B.stay, B.nolim, w(19, "inactive"), w(19, "retained"), w(21, "keeps"), w(21, "inactive"), w(22, "cap"), w(22, "drop"), w(23, "send")),
  ...at("land", B.rem1 + 0.3, B.go + 0.3, B.move + 0.6, B.but, B.panic, w(15, "lost")),
  ...at("chime", w(15, "256") + 0.1),
];

export const META: Meta = { ep: 49, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep049: React.FC = () => (
  <Studio ep={49} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
