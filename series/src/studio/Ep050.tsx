// Episode 50: synchronous vs asynchronous commit. The living diagram is two timelines, one above the other:
// synchronous_commit = on and = off. Each has three tracks (client, WAL buffers, pg_wal on disk) and we follow one
// commit record along both. On: the client waits until the flush. Off: OK first, the WAL writer flushes later,
// and a crash in that gap loses the commit (but corrupts nothing). Then psql proof, synchronous standbys.
// Orange = the WAL commit record, blue = the client session and its wait, green = durable/OK, red = lost/wrong.
// Every time comes from a spoken word: l(line) and w(line, "word"), see kit.tsx.
import React from "react";
import words from "../../episodes/ep050/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 176.9;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(10) - 0.25, sb: l(17) - 0.25, myth: l(19) - 0.2, tip: l(21) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "before") - 0.35} cmd="SHOW synchronous_commit;"
    lines={[[{ s: "Can PostgreSQL", at: w(0, "Can") }], [{ s: "acknowledge", at: w(0, "acknowledge"), tone: K.ok }], [{ s: "a commit before", at: w(0, "a") }], [{ s: "it reaches disk?", at: w(0, "it") }]]}
    parts={[{ icon: "client", name: "client", tone: K.page }, { icon: "log", name: "COMMIT", tone: K.wal }, { icon: "mem", name: "memory" }, { icon: "disk", name: "disk" }, { icon: "check", name: "OK", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={50} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Synchronous vs", "Asynchronous Commit"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "COMMIT") - 0.1}
    stops={[{ icon: "log", name: "COMMIT", at: w(1, "COMMIT"), tone: K.wal }, { icon: "clock", name: "on", at: w(1, "two"), tone: K.ok }, { icon: "bolt", name: "off", at: w(1, "timelines"), tone: K.wal }]} />
);

// ===== 3. The living diagram: two timelines =====
const TOP = [40, 620], LH0 = 540;
const rowY = (lane: number, r: number) => TOP[lane] + 140 + r * 110;
const X0 = 410, XF = 650, XOK = 545, XW = 870, XC = 700;
const B = {
  // lane on
  cmd: w(2, "COMMIT", 0) - 0.15, rec: w(2, "writes"), mem: w(2, "WAL") - 0.1,
  dflt: w(3, "default") - 0.1, bk: w(3, "backend") - 0.1, fl: w(3, "flushes") - 0.1, disk: w(3, "disk"), wait: w(3, "waits") - 0.1,
  after: w(4, "after") - 0.1, ok: w(4, "OK") - 0.1, dur: w(4, "durable") - 0.1,
  // lane off
  off: w(5, "off") - 0.2, cmd2: w(5, "Same") - 0.2, rec2: w(5, "record") - 0.1, ok2: w(5, "OK") - 0.1, once: w(5, "once") - 0.1,
  fl2: w(6, "flush") - 0.1, later: w(6, "later"), ww: w(6, "WAL") - 0.1, wwd: w(6, "wal_writer_delay") - 0.1, ms: w(6, "200") - 0.1,
  gap: w(7, "gap") - 0.15, crash: w(7, "crashes") - 0.1, rep: w(7, "reported") - 0.1, never: w(7, "never") - 0.1, lost: w(7, "lost") - 0.1,
  worst: w(8, "worst") - 0.1, x3: w(8, "3") - 0.1,
  fine: w(9, "Nothing") - 0.1, abort: w(9, "aborted") - 0.1, fs: w(9, "fsync") - 0.1, corrupt: w(9, "corrupt") - 0.1,
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 300, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.5, x: 500, y: 320, s: 1.06, ry: -2, d: 1.6 },
  { t: B.fl - 0.5, x: 470, y: 360, s: 1.22, ry: 3 },
  { t: l(4) - 0.2, x: 520, y: 300, s: 1.24, ry: -3 },
  { t: l(5) - 0.35, x: 500, y: 890, s: 1.06, ry: 2, d: 1.2 },
  { t: B.fl2 - 0.4, x: 560, y: 900, s: 1.16, ry: -3 },
  { t: B.wwd - 0.3, x: 600, y: 960, s: 1.2, ry: 3 },
  { t: B.crash - 0.5, x: 540, y: 880, s: 1.1, ry: -2 },
  { t: l(8) - 0.3, x: 500, y: 640, s: 0.8, rx: 3, ry: 2, d: 1.2 },
  { t: l(9) - 0.3, x: 500, y: 1290, s: 1.06, ry: -3 },
];
const Chip: React.FC<{ x: number; y: number; solid?: boolean; o?: number; scale?: number; ghost?: boolean; label?: string }> = ({ x, y, solid, o = 1, scale = 1, ghost, label = "commit record" }) => (
  <Abs x={x - 90} y={y - 28} w={180} h={56} style={{ borderRadius: 15, background: ghost ? "transparent" : solid ? K.wal : K.walBg, color: ghost ? K.faint : solid ? "#fff" : K.wal, border: `3px ${ghost ? "dashed" : "solid"} ${ghost ? K.faint : K.wal}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 22, fontWeight: 680, whiteSpace: "nowrap", opacity: o, transform: `scale(${scale})` }}>{label}</Abs>
);
const Pill: React.FC<{ x: number; y: number; show: number; bg: string; color?: string; icon?: string; children: React.ReactNode; w?: number }> = ({ x, y, show, bg, color = "#fff", icon, children, w: ww }) =>
  show <= 0.001 ? null : (
    <Abs x={x} y={y - 27} w={ww} h={54} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "0 16px", borderRadius: 14, background: bg, color, fontFamily: MONO, fontSize: 25, fontWeight: 700, whiteSpace: "nowrap", opacity: Math.min(1, show * 2), transform: `scale(${mix(0.6, 1, show)})` }}>
      {icon ? <Icon n={icon} size={27} color={color} sw={2.6} /> : null}{children}
    </Abs>
  );
const Lane: React.FC<{ i: number; show: number; hotRow: number[]; dim?: number; children?: React.ReactNode }> = ({ i, show, hotRow, dim = 0, children }) => {
  const t = useT();
  if (show <= 0.001) return null;
  const top = TOP[i], val = i === 0 ? "on" : "off";
  return (
    <Abs x={0} y={0} w={1} h={1} style={{ opacity: Math.min(1, show * 1.4) * (1 - dim * 0.55), transform: `translateY(${(1 - show) * 50}px)` }}>
      <Abs x={30} y={top} w={940} h={LH0} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}` }} />
      <Abs x={56} y={top + 26} h={60} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 31, fontWeight: 700, whiteSpace: "nowrap" }}>
        synchronous_commit = <span style={{ borderRadius: 12, padding: "4px 16px", background: i === 0 ? K.okBg : K.walBg, color: i === 0 ? K.ok : K.wal }}>{val}</span>
        <span style={{ fontFamily: SANS, fontSize: 25, fontWeight: 600, color: K.sub }}>{i === 0 ? "the default" : ""}</span>
      </Abs>
      {[["client", "client", K.page], ["mem", "WAL buffers", K.wal], ["disk", "pg_wal", K.ink]].map(([ic, n, tone], r) => (
        <React.Fragment key={r}>
          <Wire pts={[[300, rowY(i, r)], [950, rowY(i, r)]]} draw={p(t, (i === 0 ? T.board + 0.3 : l(5) - 0.4) + r * 0.12, 0.7)} color="#d3d8df" w={3} />
          <Node x={48} y={rowY(i, r) - 40} w={240} h={80} icon={ic as string} title={n as string} titleSize={24} show={1} hot={hotRow[r]} tone={tone as string} />
        </React.Fragment>
      ))}
      <Wire pts={[[300, top + 450], [950, top + 450]]} draw={p(t, (i === 0 ? T.board + 0.5 : l(5) - 0.2), 0.8)} color={K.faint} w={3} arrow />
      <Txt x={880} y={top + 458} size={23} color={K.faint} weight={600} o={p(t, (i === 0 ? T.board + 1 : l(5)), 0.5)}>time</Txt>
      {children}
    </Abs>
  );
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  // ---- lane on
  const m0 = fly(t, B.rec, 0.75, [X0, rowY(0, 0)], [X0, rowY(0, 1)]);
  const d0 = fly(t, B.fl, Math.max(0.8, B.disk - B.fl + 0.25), [X0, rowY(0, 1)], [XF, rowY(0, 2)], 30);
  const flushed0 = B.disk + 0.15;
  const waitW = mix(0, XF - X0 - 75, io(t, B.bk, Math.max(0.6, B.wait + 0.3 - B.bk)));
  const ok0 = pop(t, B.ok, 0.45);
  // ---- lane off
  const laneOff = p(t, l(5) - 0.5, 0.7);
  const m1 = fly(t, B.rec2, 0.7, [X0, rowY(1, 0)], [X0, rowY(1, 1)]);
  const d1 = fly(t, B.fl2, Math.max(0.8, B.later - B.fl2 + 0.3), [X0, rowY(1, 1)], [XW, rowY(1, 2)], 30);
  const crashed = t > B.crash + 0.15, cq = pop(t, B.crash, 0.4);
  const gapQ = p(t, B.gap, 0.5), x3 = t > B.x3;
  const hot0 = [Math.max(on(t, B.cmd - 0.1, B.rec + 0.6), on(t, B.wait, B.dur + 0.5)), on(t, B.mem, B.fl + 0.6), on(t, B.fl + 0.4, B.dur + 0.6)];
  const hot1 = [Math.max(on(t, B.cmd2 - 0.1, B.rec2 + 0.5), on(t, B.ok2, B.once + 0.7), on(t, B.rep, l(8))), Math.max(on(t, B.rec2, B.fl2 + 0.4), on(t, B.crash, B.rep)), Math.max(on(t, B.fl2 + 0.4, B.wwd), on(t, B.never, B.lost + 0.4))];
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1430} />
      {/* ===== lane: on ===== */}
      <Lane i={0} show={p(t, T.board + 0.2, 0.6)} hotRow={hot0} dim={on(t, l(5) - 0.3, l(8) - 0.2, 0.4) * 0.6}>
        <Pill x={X0 - 70} y={rowY(0, 0)} show={pop(t, B.cmd, 0.4) * (1 - p(t, B.rec + 0.5, 0.3) * 0.4)} bg={K.page} w={140}>COMMIT</Pill>
        {t > B.rec - 0.05 ? <Chip x={m0[0]} y={m0[1]} scale={pop(t, B.rec - 0.05, 0.4)} o={t > B.fl ? 0.5 : 1} /> : null}
        {t > B.fl ? <Chip x={d0[0]} y={d0[1]} solid={t > flushed0} label={t > flushed0 ? "flushed" : "commit record"} /> : null}
        {/* the client waits */}
        {t > B.bk ? <Abs x={X0 + 75} y={rowY(0, 0) - 15} w={waitW} h={30} style={{ borderRadius: 9, background: K.pageBg, border: `3px solid ${K.page}` }} /> : null}
        {t > B.wait ? <Txt x={X0 + 40} y={rowY(0, 0) - 62} size={25} weight={680} color={K.page} o={p(t, B.wait, 0.4)}>client waits ...</Txt> : null}
        <Wire pts={[[XF, rowY(0, 0) - 40], [XF, rowY(0, 2) + 40]]} draw={p(t, B.after, 0.6)} color={K.ok} w={4} dashed />
        <Pill x={XF + 24} y={rowY(0, 0)} show={ok0} bg={K.ok} icon="check" w={120}>OK</Pill>
        {t > B.dur ? <Badge x={XF + 130} y={rowY(0, 2) - 24} show={pop(t, B.dur, 0.4)} bg={K.ok} icon="check" size={26}>durable</Badge> : null}
        {t > B.disk + 0.1 && t < B.after + 0.2 ? <Badge x={XF + 130} y={rowY(0, 2) - 24} show={on(t, B.disk + 0.1, B.after + 0.2)} bg={K.ink} size={24}>fsync</Badge> : null}
      </Lane>
      {/* ===== lane: off ===== */}
      <Lane i={1} show={laneOff} hotRow={hot1}>
        <Pill x={X0 - 70} y={rowY(1, 0)} show={pop(t, B.cmd2, 0.4) * (1 - p(t, B.rec2 + 0.5, 0.3) * 0.4)} bg={K.page} w={140}>COMMIT</Pill>
        {t > B.rec2 - 0.05 ? <Chip x={m1[0]} y={m1[1]} scale={pop(t, B.rec2 - 0.05, 0.4)} o={crashed ? 0 : t > B.fl2 ? 0.5 : 1} /> : null}
        {crashed ? <Pill x={X0 - 100} y={rowY(1, 1)} show={pop(t, B.crash + 0.15, 0.4)} bg={K.badBg} color={K.bad} icon="x" w={200}>wiped</Pill> : null}
        <Pill x={XOK - 50} y={rowY(1, 0)} show={pop(t, B.ok2, 0.45)} bg={t > B.rep ? "#fff" : K.ok} color={t > B.rep ? K.bad : "#fff"} icon={t > B.rep ? "x" : "check"} w={120}>OK</Pill>
        {t > B.once ? <Badge x={XOK + 90} y={rowY(1, 0) - 24} show={pop(t, B.once, 0.4) * (1 - p(t, B.gap, 0.3))} bg={K.okBg} color={K.ok} size={24}>no wait</Badge> : null}
        {/* the risk window */}
        {gapQ > 0 ? <Abs x={XOK + 78} y={TOP[1] + 92} w={XW - XOK - 170} h={340} style={{ borderRadius: 22, background: "rgba(213,40,58,.08)", border: `3px dashed ${K.bad}`, opacity: gapQ }} /> : null}
        {gapQ > 0 && !crashed ? <Badge x={XOK + 92} y={TOP[1] + 100} show={gapQ} bg={K.bad} size={24}>the gap</Badge> : null}
        {/* the WAL writer flush, later */}
        {t > B.ww ? <Pill x={XW - 115} y={rowY(1, 1)} show={pop(t, B.ww, 0.45)} bg={crashed ? "#eceef2" : K.ink} color={crashed ? K.faint : "#fff"} icon="pen" w={230}>WAL writer</Pill> : null}
        {t > B.fl2 ? <Chip x={d1[0]} y={d1[1]} solid={!crashed && t > B.later + 0.3} ghost={crashed} label={crashed ? "never flushed" : t > B.later + 0.3 ? "flushed" : "commit record"} o={crashed ? 0.9 : 1} /> : null}
        {/* time scale under the gap */}
        {t > B.wwd ? (() => { const q = p(t, B.wwd, 0.5), y = TOP[1] + 480; return <>
          <Wire pts={[[XOK, y], [XW, y]]} draw={q} color={x3 ? K.bad : K.ink} w={4} />
          <Wire pts={[[XOK, y - 14], [XOK, y + 14]]} draw={q} color={x3 ? K.bad : K.ink} w={4} />
          <Wire pts={[[XW, y - 14], [XW, y + 14]]} draw={q} color={x3 ? K.bad : K.ink} w={4} />
          <Abs x={XOK - 70} y={y + 14} h={40} style={{ background: K.soft, padding: "0 14px", display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 23, fontWeight: 680, color: x3 ? K.bad : K.ink, whiteSpace: "nowrap", opacity: q }}>
            {t > B.worst ? <>worst case: <span style={{ background: x3 ? K.badBg : "transparent", borderRadius: 8, padding: "0 6px" }}>3 x</span> wal_writer_delay</> : <>wal_writer_delay = <span style={{ marginLeft: 8, opacity: p(t, B.ms, 0.3) }}>200ms</span></>}
          </Abs>
        </>; })() : null}
        {/* the crash */}
        {cq > 0 ? <>
          <Abs x={XC - 4} y={TOP[1] + 80} w={8} h={380 * io(t, B.crash, 0.35)} style={{ borderRadius: 4, background: K.bad }} />
          <Badge x={XC - 80} y={TOP[1] + 30} show={cq} bg={K.bad} icon="bolt" size={30}>crash</Badge>
        </> : null}
        {t > B.rep ? <Txt x={XOK - 50} y={rowY(1, 0) + 34} size={23} weight={650} color={K.bad} o={p(t, B.rep, 0.4)}>reported</Txt> : null}
        {t > B.never ? <Badge x={XW - 140} y={rowY(1, 2) + 34} show={pop(t, B.never, 0.4)} bg={K.badBg} color={K.bad} size={24}>not on disk</Badge> : null}
        {t > B.lost ? <Badge x={690} y={rowY(1, 0) - 30} show={pop(t, B.lost, 0.4)} bg={K.bad} icon="x" size={30}>commit lost</Badge> : null}
      </Lane>
      {/* ===== after recovery ===== */}
      {(() => { const q = p(t, B.fine - 0.1, 0.6), q2 = p(t, B.fs - 0.1, 0.6); return <>
        {q > 0 ? <Abs x={30} y={1196 + (1 - q) * 40} w={455} h={210} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${K.ok}`, opacity: q, padding: "20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontSize: 30, fontWeight: 700, color: K.ok }}><Icon n="check" size={32} color={K.ok} sw={2.8} />no corruption</div>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: K.sub, marginTop: 12, lineHeight: 1.25 }}>after recovery, the lost commit</div>
          <div style={{ marginTop: 12, display: "inline-block", fontFamily: MONO, fontSize: 26, fontWeight: 700, color: K.ok, background: K.okBg, borderRadius: 12, padding: "6px 14px", opacity: p(t, B.abort, 0.4) }}>= aborted cleanly</div>
        </Abs> : null}
        {q2 > 0 ? <Abs x={515} y={1196 + (1 - q2) * 40} w={455} h={210} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${K.bad}`, opacity: q2, padding: "20px 24px" }}>
          <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 700, color: K.bad }}>fsync = off</div>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: K.sub, marginTop: 12 }}>a different setting:</div>
          <div style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 8, fontFamily: SANS, fontSize: 27, fontWeight: 700, color: "#fff", background: K.bad, borderRadius: 12, padding: "6px 14px", opacity: p(t, B.corrupt, 0.4) }}><Icon n="x" size={28} color="#fff" sw={3} />can corrupt data</div>
        </Abs> : null}
      </>; })()}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ";
const D = {
  cat: l(10) - 0.05, pb: w(10, "pgbench") - 0.1, lat: w(10, "on", 1) + 0.25,
  q: w(11, "pg_stat_io") - 0.25, qo: w(11, "1,000") - 0.15,
  pb2: l(12) - 0.1, qo2: w(12, "no") - 0.25,
  ks: w(13, "pause") - 0.15, set: w(14, "synchronous_commit") - 0.2, ins: w(14, "insert", 0) - 0.2, stop: w(14, "immediate") - 0.45,
  start: l(15) - 0.1, sel: w(15, "desk") - 0.6,
  on: l(16) - 0.05,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(12) - 0.1, lines: [
    { t: D.cat, pr: "$ ", s: "cat ins.sql", cps: 40 }, { t: D.cat + 0.45, k: "out", s: "INSERT INTO events (note) VALUES ('click');" },
    { t: D.pb, pr: "$ ", s: "PGOPTIONS='-c synchronous_commit=on' \\", cps: 45 }, { t: D.pb + 1.0, pr: "> ", s: "  pgbench -n -t 1000 -f ins.sql appdb", cps: 45 },
    { t: D.lat, k: "out", s: "latency average = 0.097 ms" },
    { t: D.q, pr: DB, s: "SELECT backend_type, fsyncs", cps: 60 }, { t: D.q + 0.5, pr: D2, s: "  FROM pg_stat_io", cps: 60 }, { t: D.q + 0.85, pr: D2, s: " WHERE object = 'wal' AND fsyncs > 0;", cps: 60 },
    { t: D.qo - 0.1, k: "out", s: "  backend_type  | fsyncs" }, { t: D.qo - 0.1, k: "out", s: "----------------+--------" }, { t: D.qo, k: "out", s: " client backend |   1000" }, { t: D.qo, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(10, "on", 1) - 0.1, line: 2, col: 35, len: 2, color: K.ok }, { t: w(11, "1,000") + 0.05, line: 10, col: 20, len: 4, color: K.wal }, { t: w(11, "client") - 0.1, line: 10, col: 1, len: 14, color: K.page }] },
  { from: l(12) - 0.1, to: l(13) - 0.1, lines: [
    { t: D.pb2, pr: "$ ", s: "PGOPTIONS='-c synchronous_commit=off' \\", cps: 80 }, { t: D.pb2 + 0.55, pr: "> ", s: "  pgbench -n -t 1000 -f ins.sql appdb", cps: 80 },
    { t: D.pb2 + 1.1, k: "out", s: "latency average = 0.047 ms" },
    { t: D.pb2 + 1.3, k: "note", s: "-- same pg_stat_io query as before" },
    { t: D.qo2 - 0.1, k: "out", s: " backend_type | fsyncs" }, { t: D.qo2 - 0.1, k: "out", s: "--------------+--------" }, { t: D.qo2, k: "out", s: " walwriter    |      2" }, { t: D.qo2, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.pb2 + 0.4, line: 0, col: 35, len: 3, color: K.wal }, { t: w(12, "WAL") - 0.1, line: 6, col: 1, len: 21, color: K.wal }, { t: w(12, "latency") - 0.1, line: 2, col: 18, len: 5, color: K.ok }] },
  { from: l(13) - 0.1, to: l(15) - 0.1, lines: [
    { t: l(13) + 0.3, k: "note", s: "# test server only: pause the WAL writer" },
    { t: D.ks, pr: "$ ", s: "kill -STOP 6324", cps: 40 },
    { t: D.set, pr: DB, s: "SET synchronous_commit = off;", cps: 50 }, { t: D.set + 0.75, k: "out", s: "SET" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders VALUES (3, 'desk');", cps: 70 }, { t: w(14, "INSERT", 1) - 0.1, k: "out", s: "INSERT 0 1" },
    { t: D.stop, pr: "$ ", s: "pg_ctl stop -m immediate", cps: 50 }, { t: D.stop + 0.8, k: "out", s: "waiting for server to shut down......... done" }, { t: D.stop + 1.1, k: "out", s: "server stopped" },
  ], marks: [{ t: D.ks + 0.4, line: 1, col: 7, len: 5, color: K.wal }, { t: D.set + 0.6, line: 2, col: 33, len: 3, color: K.wal }, { t: w(14, "INSERT", 1) + 0.05, line: 5, col: 0, len: 10, color: K.ok }, { t: w(14, "crash") - 0.1, line: 6, col: 17, len: 9, color: K.bad }] },
  { from: l(15) - 0.1, to: l(16) - 0.1, lines: [
    { t: D.start, pr: "$ ", s: "pg_ctl start -l logfile", cps: 60 }, { t: D.start + 0.5, k: "out", s: "waiting for server to start.... done" }, { t: D.start + 0.65, k: "out", s: "server started" },
    { t: D.sel, pr: DB, s: "SELECT * FROM orders WHERE id = 3;", cps: 70 },
    { t: w(15, "gone") - 0.25, k: "out", s: " id | item" }, { t: w(15, "gone") - 0.25, k: "out", s: "----+------" }, { t: w(15, "gone") - 0.15, k: "out", s: "(0 rows)" },
  ], marks: [{ t: w(15, "gone") - 0.05, line: 6, col: 0, len: 8, color: K.bad }] },
  { from: l(16) - 0.1, to: 999, lines: [
    { t: D.on, k: "note", s: "-- same test, WAL writer paused again" },
    { t: D.on + 0.2, pr: DB, s: "SET synchronous_commit = on;", cps: 90 }, { t: D.on + 0.6, k: "out", s: "SET" },
    { t: D.on + 0.75, pr: DB, s: "INSERT INTO orders VALUES (4, 'chair');", cps: 100 }, { t: D.on + 1.25, k: "out", s: "INSERT 0 1" },
    { t: D.on + 1.4, pr: "$ ", s: "pg_ctl stop -m immediate", cps: 100 }, { t: D.on + 1.75, pr: "$ ", s: "pg_ctl start -l logfile", cps: 100 },
    { t: w(16, "itself") - 0.3, pr: DB, s: "SELECT * FROM orders WHERE id = 4;", cps: 100 },
    { t: w(16, "chair") - 0.3, k: "out", s: " id | item" }, { t: w(16, "chair") - 0.3, k: "out", s: "----+-------" }, { t: w(16, "chair") - 0.2, k: "out", s: "  4 | chair" }, { t: w(16, "chair") - 0.2, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.on + 0.5, line: 1, col: 33, len: 2, color: K.ok }, { t: w(16, "survives") - 0.1, line: 10, col: 1, len: 10, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 470, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 470, s: 1.06, ry: 2, d: 2 },
  { t: l(11) - 0.3, x: 500, y: 462, s: 1.08, ry: 4 }, { t: l(12) - 0.2, x: 500, y: 470, s: 1.05, ry: -4 }, { t: w(12, "latency") - 0.3, x: 500, y: 480, s: 1.08, ry: 3 },
  { t: l(13) - 0.2, x: 500, y: 470, s: 1.05, ry: 5 }, { t: w(14, "INSERT", 1) - 0.3, x: 500, y: 478, s: 1.08, ry: -3 },
  { t: l(15) - 0.2, x: 500, y: 470, s: 1.05, ry: -5, rx: 2 }, { t: l(16) - 0.2, x: 500, y: 478, s: 1.08, ry: 3 },
];
const Compare: React.FC = () => {
  const t = useT();
  if (t > l(13) - 0.1) return null;
  const a = w(11, "client") - 0.2, b = w(12, "no") - 0.2;
  const rows = [
    { m: "on", tone: K.ok, bg: K.okBg, at: a, who: "client backend", n: "1000", lat: "0.097 ms" },
    { m: "off", tone: K.wal, bg: K.walBg, at: b, who: "walwriter", n: "2", lat: "0.047 ms" },
  ];
  const o = 1 - p(t, l(13) - 0.35, 0.25);
  return <Abs x={0} y={0} w={1} h={1} style={{ opacity: o }}>
    <Txt x={40} y={692} size={33} weight={700} o={p(t, a - 0.2, 0.5)}>Who flushed the WAL?</Txt>
    {rows.map((r, i) => { const q = pop(t, r.at, 0.5); return q <= 0 ? null : <Abs key={i} x={30} y={752 + i * 112} w={940} h={96} style={{ background: "#fff", borderRadius: 26, border: `3px solid ${r.tone}`, display: "flex", alignItems: "center", gap: 20, padding: "0 24px", fontFamily: SANS, fontSize: 30, fontWeight: 650, whiteSpace: "nowrap", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 24}px)` }}>
      <span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 720, color: r.tone, background: r.bg, borderRadius: 12, padding: "6px 14px", width: 90, textAlign: "center" }}>{r.m}</span>
      <span style={{ fontFamily: MONO, fontSize: 28 }}>{r.n}</span><span style={{ color: K.sub }}>fsyncs by</span><span style={{ fontFamily: MONO, fontSize: 27 }}>{r.who}</span>
      <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 27, color: K.sub, opacity: p(t, w(12, "latency") - 0.1, 0.4) }}>{r.lat}</span>
    </Abs>; })}
  </Abs>;
};
const Where: React.FC = () => {
  const t = useT(), a = l(13) + 0.4;
  if (t < a - 0.1) return null;
  const chairMode = t > l(16) - 0.1, item = chairMode ? "chair" : "desk";
  const idle = (at: number): TileState => ({ s: "", st: "idle", at });
  const insOk = chairMode ? D.on + 1.25 : w(14, "INSERT", 1);
  const stop = chairMode ? D.on + 1.5 : D.stop + 1.0, start = chairMode ? D.on + 1.9 : D.start + 0.65;
  const cli: TileState = t < insOk ? idle(a) : chairMode ? { s: t < w(16, "chair") - 0.2 ? "INSERT 0 1" : "1 row", st: "ok", at: t < w(16, "chair") - 0.2 ? insOk : w(16, "chair") - 0.2 } : t < w(15, "gone") - 0.15 ? { s: "INSERT 0 1", st: "ok", at: insOk } : { s: "0 rows", st: "bad", at: w(15, "gone") - 0.15 };
  const mem: TileState = t < insOk ? idle(a) : t < stop ? { s: item, st: "ok", at: insOk } : t < start ? { s: "wiped", st: "bad", at: stop } : idle(start);
  const disk: TileState = t < insOk ? idle(a) : chairMode ? { s: "chair", st: "ok", at: insOk + 0.1 } : t < w(15, "gone") - 0.15 ? { s: "not yet", st: "no", at: insOk } : { s: "never", st: "bad", at: w(15, "gone") - 0.15 };
  return <StateTiles from={a} question={`Where is the ${item}?`}
    tiles={[{ icon: "client", name: "client told", tone: K.page, now: cli }, { icon: "mem", name: "WAL buffers", tone: K.wal, now: mem }, { icon: "disk", name: "pg_wal", now: disk }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.sb + 0.5) return null;
  const title = t < l(13) - 0.1 ? "psql: PostgreSQL 18, I/O stats reset per run" : "test server db1, PostgreSQL 18";
  return (
    <World a={T.demo} b={T.sb} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={title} pages={pages} />
      <Compare />
      <Where />
    </World>
  );
};

// ===== 5. Synchronous standbys =====
const sbCam: CamKey[] = [{ t: 0, x: 500, y: 460, s: 1.02, ry: 8, rx: 3 }, { t: T.sb + 0.5, x: 500, y: 450, s: 1.06, ry: -2, d: 2 }, { t: l(18) - 0.3, x: 500, y: 520, s: 1.06, ry: 3, d: 1.2 }, { t: w(18, "remote_apply") - 0.4, x: 500, y: 560, s: 1.05, ry: -3 }];
const STEPS = [
  { k: "remote_write", d: "written to its file system", at: w(18, "remote_write") - 0.1 },
  { k: "on", d: "flushed to its disk", at: w(18, "on") - 0.1 },
  { k: "remote_apply", d: "replayed, visible to queries", at: w(18, "remote_apply") - 0.1 },
];
const Standby: React.FC = () => {
  const t = useT();
  if (t < T.sb - 0.05 || t > T.myth + 0.5) return null;
  const sbOn = w(17, "synchronous_standby_names") - 0.2, waits = w(17, "waits") - 0.1;
  let cur = -1; STEPS.forEach((s, i) => { if (t > s.at) cur = i; });
  const rec = fly(t, waits, 0.9, [400, 150], [600, 150]);
  return (
    <World a={T.sb} b={T.myth} cam={sbCam}>
      <Card x={0} y={0} w={1000} h={1060} />
      <Node x={40} y={60} w={380} h={150} icon="db" title="primary db1" sub={<span style={{ color: t > waits ? K.page : K.sub }}>{t > waits ? "COMMIT waits ..." : "streams WAL"}</span>} show={p(t, T.sb + 0.3, 0.5)} hot={on(t, waits, 1e9)} tone={K.page} />
      <Wire pts={[[420, 135], [580, 135]]} draw={p(t, w(17, "standbys") - 0.2, 0.5)} w={5} color={K.wal} arrow flow={t > waits ? 1 : 0} />
      <Node x={580} y={60} w={380} h={150} icon="db" title="standby db2" sub="synchronous" show={p(t, w(17, "standbys") - 0.2, 0.5)} hot={cur >= 0 ? 1 : 0} tone={K.wal} />
      {t > waits && t < waits + 1 ? <Abs x={rec[0]} y={rec[1] - 22} w={60} h={44} style={{ borderRadius: 12, background: K.wal, opacity: on(t, waits, waits + 0.95, 0.15) }} /> : null}
      {(() => { const q = p(t, sbOn, 0.5); return q > 0 ? <Abs x={40} y={250} w={920} h={80} style={{ borderRadius: 22, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 30, fontWeight: 600, display: "flex", alignItems: "center", padding: "0 30px", whiteSpace: "pre", opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>synchronous_standby_names = 'db2'</Abs> : null; })()}
      <Txt x={44} y={372} size={33} weight={700} o={p(t, waits, 0.5)}>synchronous_commit decides what</Txt>
      <Txt x={44} y={416} size={33} weight={700} o={p(t, waits + 0.2, 0.5)}>the commit waits for on db2:</Txt>
      {STEPS.map((s, i) => { const q = pop(t, s.at - 0.15, 0.45), hot = cur === i; return q <= 0 ? null : <Abs key={s.k} x={40} y={490 + i * 160} w={920} h={136} style={{ background: "#fff", borderRadius: 28, border: `${hot ? 5 : 3}px solid ${hot ? K.wal : K.line}`, display: "flex", alignItems: "center", gap: 22, padding: "0 24px", opacity: Math.min(1, q * 2) * (cur > i ? 0.55 : 1), transform: `translateY(${(1 - q) * 30}px)`, boxShadow: hot ? "0 26px 40px -22px rgba(24,32,48,.4)" : "none", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: MONO, fontSize: 29, fontWeight: 720, color: "#fff", background: K.wal, borderRadius: 14, padding: "12px 0", width: 250, textAlign: "center" }}>{s.k}</span>
        <span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>{s.d}</span>
        {hot ? <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 25, fontWeight: 700, color: K.ok, background: K.okBg, borderRadius: 12, padding: "6px 12px" }}><Icon n="check" size={26} color={K.ok} sw={3} />OK</span> : null}
      </Abs>; })}
    </World>
  );
};

// ===== 6. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(20, "Keep") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(19, "Common") - 0.1} rightAt={w(20, "Keep") - 0.05}
    wrong={[{ s: "Turn it off server-wide", at: w(19, "switching") }, { s: "to win a benchmark.", at: w(19, "win") }]}
    right={<>Keep the default.{"\n"}<span style={{ color: K.wal }}>Off</span> only where loss is OK.</>}
    lanes={[{ a: "default: on", b: "every commit", c: "flushed before OK", tone: K.ok, at: w(20, "default") + 0.1 }, { a: "SET LOCAL off", b: "one transaction", c: "may be lost", tone: K.wal, at: w(20, "SET") - 0.1 }]} />
);

// ===== 7. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(21, "Decide") - 0.3, x: 500, y: 500, s: 1.06, ry: -3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const dec = w(21, "Decide") - 0.1, nev = w(21, "never") - 0.1;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={48} show={pop(t, l(21))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={74} weight={770} ls={-3} o={p(t, w(21, "durability") - 0.25)}>Durability, not speed</Txt>
        <Abs x={56} y={262} w={828} h={110} style={{ borderRadius: 26, background: K.soft, border: `3px solid ${K.line}`, display: "flex", alignItems: "center", gap: 18, padding: "0 28px", fontFamily: SANS, fontSize: 36, fontWeight: 700, opacity: p(t, dec, 0.5), transform: `translateY(${(1 - p(t, dec, 0.5)) * 30}px)`, whiteSpace: "nowrap" }}><Icon n="bolt" size={40} color={K.bad} />Can this data be lost in a crash?</Abs>
        {[{ a: "No", b: "keep synchronous_commit = on", tone: K.ok, bg: K.okBg, at: w(21, "lost") }, { a: "Yes", b: "SET LOCAL ... TO OFF", tone: K.wal, bg: K.walBg, at: w(21, "lost") + 0.4 }].map((r, i) => { const q = pop(t, r.at, 0.45); return q <= 0 ? null : <Abs key={i} x={56} y={404 + i * 132} w={828} h={110} style={{ borderRadius: 26, background: "#fff", border: `3px solid ${r.tone}`, display: "flex", alignItems: "center", gap: 22, padding: "0 24px", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 24}px)`, whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 760, color: r.tone, background: r.bg, borderRadius: 14, padding: "8px 0", width: 110, textAlign: "center" }}>{r.a}</span>
          <span style={{ fontFamily: MONO, fontSize: 30, fontWeight: 650 }}>{r.b}</span>
        </Abs>; })}
        {(() => { const q = pop(t, nev, 0.45); return q <= 0 ? null : <Abs x={56} y={706} w={828} h={210} style={{ borderRadius: 28, background: K.badBg, border: `3px solid ${K.bad}`, padding: "26px 30px", opacity: Math.min(1, q * 2), transform: `scale(${mix(0.9, 1, q)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 40, fontWeight: 740, color: K.bad }}><Icon n="x" size={44} color={K.bad} sw={3} />fsync = off</div>
          <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, color: K.ink, marginTop: 18 }}>never for speed: it can corrupt data</div>
        </Abs>; })()}
      </Card>
    </World>
  );
};

// ===== 8. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(23) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="One setting, two timelines" focusAt={w(23, "crash") - 0.05} focus={[2, 3]}
    rows={[
      { at: w(22, "On") - 0.1, icon: "clock", a: "On: client waits", b: "for the WAL flush, then OK", tone: K.ok, bg: K.okBg },
      { at: w(22, "Off") - 0.1, icon: "bolt", a: "Off: OK first", b: "the WAL writer flushes a moment later", tone: K.wal, bg: K.walBg },
      { at: w(23, "crash") - 0.1, icon: "x", a: "A crash can lose them", b: "but never corrupts data", tone: K.bad, bg: K.badBg },
      { at: w(23, "standbys") - 0.1, icon: "db", a: "With sync standbys", b: "it sets what the commit waits for", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 9. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  const big = pop(t, w(24, "TOAST") + 0.2, 0.5), split = io(t, w(24, "large"), 0.8);
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={51} title={[{ s: "TOAST: storing", at: w(24, "TOAST") }, { s: "large values", at: w(24, "large") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      {big > 0 ? <>
        <Abs x={60} y={380} w={300} h={70} style={{ borderRadius: 18, background: K.pageBg, border: `3px solid ${K.page}`, color: K.page, fontFamily: MONO, fontSize: 27, fontWeight: 680, lineHeight: "63px", textAlign: "center", opacity: Math.min(1, big * 2) }}>row</Abs>
        {[0, 1, 2, 3].map((i) => <Abs key={i} x={mix(380, 420 + i * 120, split)} y={mix(380, 490, split)} w={104} h={70} style={{ borderRadius: 16, background: K.soft, border: `3px solid ${K.ink}`, fontFamily: MONO, fontSize: 24, fontWeight: 650, lineHeight: "63px", textAlign: "center", opacity: Math.min(1, big * 2) }}>{split > 0.5 ? `chunk` : ""}</Abs>)}
      </> : null}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "COMMIT") - 0.3, scene: "title", x: 200, y: 800, d: 0.8 }, { t: w(1, "two") - 0.2, scene: "title", x: 500, y: 800, d: 0.7 },
  { t: T.board + 0.3, scene: "board", x: 420, y: 200 }, { t: B.cmd - 0.3, scene: "board", x: X0 + 40, y: rowY(0, 0) + 20, d: 0.6 }, { t: B.rec, scene: "board", x: X0 + 80, y: rowY(0, 1) + 20, d: 0.8 },
  { t: B.fl - 0.2, scene: "board", x: XF + 80, y: rowY(0, 2) + 20, d: 1.2 }, { t: B.wait - 0.4, scene: "board", x: X0 + 200, y: rowY(0, 0) + 20, d: 0.6 }, { t: B.ok - 0.4, scene: "board", x: XF + 100, y: rowY(0, 0) + 20, d: 0.6, click: true }, { t: B.dur - 0.3, scene: "board", x: XF + 240, y: rowY(0, 2) + 10 },
  { t: B.off - 0.4, scene: "board", x: 420, y: TOP[1] + 60 }, { t: B.rec2 - 0.3, scene: "board", x: X0 + 80, y: rowY(1, 1) + 20 }, { t: B.ok2 - 0.4, scene: "board", x: XOK + 30, y: rowY(1, 0) + 20, d: 0.6 },
  { t: B.fl2, scene: "board", x: XW + 80, y: rowY(1, 2) + 20, d: 1.2 }, { t: B.ms - 0.4, scene: "board", x: 720, y: TOP[1] + 520, d: 0.6 },
  { t: B.gap - 0.3, scene: "board", x: 690, y: TOP[1] + 200, d: 0.6 }, { t: B.crash - 0.4, scene: "board", x: XC + 20, y: TOP[1] + 300, d: 0.5, click: true }, { t: B.rep - 0.3, scene: "board", x: XOK + 40, y: rowY(1, 0) + 40 }, { t: B.never - 0.3, scene: "board", x: XW, y: rowY(1, 2) + 60 }, { t: B.lost - 0.2, scene: "board", x: 870, y: rowY(1, 0) },
  { t: B.worst - 0.3, scene: "board", x: 700, y: TOP[1] + 520 }, { t: B.fine, scene: "board", x: 400, y: 1300, d: 0.9 }, { t: B.fs - 0.2, scene: "board", x: 870, y: 1260 }, { t: B.corrupt - 0.3, scene: "board", x: 880, y: 1370 },
  { t: D.cat - 0.2, scene: "demo", x: 860, y: 560 }, { t: w(10, "on", 1) - 0.4, scene: "demo", ...tp(2, 37), d: 0.5 }, { t: w(11, "1,000") - 0.3, scene: "demo", ...tp(10, 23), d: 0.5 }, { t: w(11, "client") - 0.1, scene: "demo", x: 520, y: 810 },
  { t: w(12, "no") - 0.3, scene: "demo", x: 520, y: 920, d: 0.6 }, { t: w(12, "latency") - 0.3, scene: "demo", x: 900, y: 920, d: 0.5 },
  { t: D.ks - 0.3, scene: "demo", ...tp(1, 16), d: 0.5 }, { t: w(14, "INSERT", 1) - 0.4, scene: "demo", ...tp(5, 10), d: 0.5 }, { t: D.stop - 0.1, scene: "demo", ...tp(6, 26), d: 0.6, click: true }, { t: D.stop + 1.3, scene: "demo", x: 500, y: 870 },
  { t: w(15, "gone") - 0.4, scene: "demo", ...tp(6, 8), d: 0.5 }, { t: l(16) + 0.4, scene: "demo", x: 860, y: 560 }, { t: w(16, "chair") - 0.4, scene: "demo", ...tp(10, 11), d: 0.5 },
  { t: T.sb + 0.3, scene: "sb", x: 300, y: 180 }, { t: w(17, "synchronous_standby_names") - 0.3, scene: "sb", x: 800, y: 300 }, { t: w(17, "waits") - 0.3, scene: "sb", x: 300, y: 190 },
  ...STEPS.map((s) => ({ t: s.at - 0.35, scene: "sb", x: 860, y: 560 + STEPS.indexOf(s) * 160, d: 0.5 })),
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(20, "Keep") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(20, "SET") - 0.3, scene: "myth", x: 890, y: 850 },
  { t: w(21, "durability") - 0.3, scene: "tip", x: 880, y: 200 }, { t: w(21, "Decide") - 0.3, scene: "tip", x: 820, y: 330 }, { t: w(21, "lost") - 0.1, scene: "tip", x: 820, y: 600 }, { t: w(21, "never") - 0.3, scene: "tip", x: 840, y: 830 },
  { t: w(22, "On") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(22, "Off") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(23, "crash") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(23, "standbys") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 700, y: 480 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, sb: sbCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One COMMIT" }, { t: l(3) - 0.2, name: "On: wait for the flush" }, { t: l(5) - 0.2, name: "Off: OK first" }, { t: l(7) - 0.2, name: "Crash in the gap" },
  { t: T.demo, name: "Proof in psql" }, { t: l(13) - 0.1, name: "Crash test" }, { t: T.sb, name: "Synchronous standbys" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, l(5) - 0.4, T.demo, T.sb, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "before") - 0.25 + i * 0.2), w(1, "COMMIT") - 0.45, w(1, "two") - 0.45, w(1, "timelines") - 0.45, B.cmd, B.rec + 0.1, B.cmd2, B.rec2, B.ok2, B.ww, B.never, w(11, "client") - 0.2, w(12, "no") - 0.2, ...STEPS.map((s) => s.at - 0.15), w(21, "lost"), w(21, "lost") + 0.4, w(22, "On"), w(22, "Off"), w(23, "crash"), w(23, "standbys"), w(24, "send")),
  ...at("land", B.disk + 0.15, B.later + 0.3, B.crash, B.lost, w(15, "gone") - 0.15, w(21, "never")),
  ...at("chime", B.ok, w(16, "chair") - 0.2),
];

export const META: Meta = { ep: 50, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep050: React.FC = () => (
  <Studio ep={50} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Standby /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
