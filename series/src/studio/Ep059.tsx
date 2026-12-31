// Episode 59: Transaction ID wraparound. The living diagram follows ONE row, the lamp row written by XID 765,
// around the wraparound clock: the 32-bit XID counter, the circle (2 billion behind, 2 billion ahead), what happens
// if the row falls more than 2 billion behind, freezing, and then the table's age(relfrozenxid) as a countdown
// toward the 3-million-XID stop, with autovacuum forced at autovacuum_freeze_max_age and an old open transaction
// that blocks freezing. Every psql value is from one real PostgreSQL 18.7 test server where an open transaction
// was left idle while about 2.15 billion XIDs were used up.
// Orange = XIDs (the counter, "now", age), blue = the row and the table, green = frozen / safe,
// red = invisible, warnings and the stop.
import React from "react";
import words from "../../episodes/ep059/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[22][W[22].length - 1].t + 1.4;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(12) - 0.25, myth: l(18) - 0.2, tip: l(19) - 0.2, recap: l(20) - 0.25, outro: l(22) - 0.2 };
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const TWO32 = 4294967296;

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "every") - 0.3} cmd="SELECT pg_current_xact_id();"
    lines={[[{ s: "The PostgreSQL", at: w(0, "The") }], [{ s: "outage risk", at: w(0, "outage"), tone: K.bad }], [{ s: "every DBA", at: w(0, "every") }], [{ s: "must monitor.", at: w(0, "must") }]]}
    parts={[{ icon: "clock", name: "XIDs", tone: K.wal }, { icon: "map", name: "circle" }, { icon: "snow", name: "freeze", tone: K.ok }, { icon: "eye", name: "age", tone: K.wal }, { icon: "lock", name: "stop", tone: K.bad }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={59} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["Transaction ID", "wraparound"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "transaction") - 0.1}
    stops={[{ icon: "db", name: "one row", at: w(1, "row's"), tone: K.page }, { icon: "clock", name: "its XID", at: w(1, "transaction"), tone: K.wal }, { icon: "map", name: "the clock", at: w(1, "clock") }]} />
);

// ===== 3. The living diagram =====
const B = {
  cnt: w(2, "Every") - 0.2, xid: w(2, "XID") - 0.15, one: w(2, "one") - 0.1, bits: w(2, "32") - 0.15, vals: w(2, "4") - 0.1,
  row: w(3, "lamp") - 0.2, wr: w(3, "written") - 0.1, x765: w(3, "765") - 0.15, xmin: w(3, "xmin") - 0.15,
  circ: w(4, "circle") - 0.3, any: w(4, "any") - 0.1, past: w(4, "past") - 0.15, fut: w(4, "future") - 0.15,
  move: w(5, "move") - 0.1, beh5: w(5, "behind"),
  falls: w(6, "falls") - 0.1, more: w(6, "more"), invis: w(6, "invisible") - 0.15, loss: w(6, "catastrophic") - 0.1,
  fix: w(7, "fix") - 0.1, vac: w(7, "VACUUM") - 0.2, frz: w(7, "frozen", 0) - 0.1, always: w(7, "always") - 0.1,
  rfx: w(8, "relfrozenxid") - 0.2, unf: w(8, "unfrozen") - 0.1, age: w(8, "age") - 0.15, beh8: w(8, "behind") - 0.1,
  max: w(9, "autovacuum_freeze_max_age") - 0.2, m200: w(9, "200") - 0.1, wk: w(9, "must") - 0.25, wvac: w(9, "vacuum") - 0.05, off: w(9, "off") - 0.25,
  open: w(10, "oldest") - 0.2, ot: w(10, "transaction") - 0.1, climb: w(10, "climbing") - 0.4,
  warn: w(11, "warns") - 0.15, under: w(11, "Under") - 0.1, ref: w(11, "refuses") - 0.1, ro: w(11, "read-only") - 0.15,
};
// the clock: angle 0 is at the top, clockwise. Our row (XID 765) sits at the top.
const RC = { x: 500, y: 810, r: 236 };
const pt = (a: number, r = RC.r): [number, number] => [RC.x + r * Math.sin((a * Math.PI) / 180), RC.y - r * Math.cos((a * Math.PI) / 180)];
const arc = (a0: number, a1: number, r = RC.r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
const nowAngle = (t: number) => {
  let a = 4;
  a = mix(a, 112, io(t, B.move, B.beh5 + 0.3 - B.move));
  a = mix(a, 204, io(t, B.falls, B.more + 1.3 - B.falls));
  a = mix(a, 112, io(t, B.fix, 0.8));
  a = mix(a, 300, io(t, B.always, 1.6));
  return a;
};
// gauge: the table's age as a countdown. 0..1.9 billion to scale, then the warnings and stop zones drawn wider.
const GX0 = 64, GX1 = 936, G19 = 1.9e9, GWZ = 820, GSZ = 880, LIMIT = 2147483647;
const gx = (age: number) => age <= G19 ? GX0 + (age / G19) * (GWZ - GX0) : age <= LIMIT - 3e6 ? GWZ + ((age - G19) / (LIMIT - 3e6 - G19)) * (GSZ - GWZ) : GSZ + ((age - (LIMIT - 3e6)) / 3e6) * (GX1 - GSZ);
const ageAt = (t: number) => {
  let a = 0;
  a = mix(a, 150e6, lin(t, B.age, B.beh8 + 0.6 - B.age));
  a = mix(a, 200e6, lin(t, B.max, B.m200 - B.max));
  a = mix(a, 22e6, io(t, B.wvac, 0.7));
  a = mix(a, 200e6, lin(t, B.wvac + 0.9, B.ot - B.wvac - 0.9));
  a = mix(a, 1.88e9, io(t, B.ot + 0.6, B.climb + 0.8 - B.ot - 0.6));
  a = mix(a, LIMIT - 3e6, io(t, B.warn, B.under + 0.2 - B.warn));
  a = mix(a, LIMIT - 2.2e6, io(t, B.ref, 0.6));
  return a;
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 300, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.5, x: 500, y: 330, s: 1.07, ry: -2, d: 2 },
  { t: B.bits - 0.5, x: 500, y: 280, s: 1.12, ry: 3, rx: 2 },
  { t: B.row - 0.4, x: 500, y: 420, s: 1.04, ry: -3 },
  { t: B.circ - 0.6, x: 500, y: 700, s: 0.96, ry: 2 },
  { t: B.past - 0.4, x: 500, y: 800, s: 1.04, ry: -3, rx: 2 },
  { t: B.move - 0.3, x: 500, y: 640, s: 0.92, ry: 3 },
  { t: B.invis - 0.6, x: 500, y: 610, s: 0.95, ry: -2 },
  { t: B.fix - 0.3, x: 500, y: 630, s: 0.93, ry: 3 },
  { t: B.always - 0.3, x: 500, y: 640, s: 0.94, ry: -3, rx: 2 },
  { t: B.rfx - 0.4, x: 500, y: 980, s: 0.92, ry: 2 },
  { t: B.age + 0.3, x: 500, y: 1330, s: 1.04, ry: -2 },
  { t: B.wk - 0.4, x: 500, y: 1360, s: 1.06, ry: 3, rx: 2 },
  { t: B.open - 0.4, x: 500, y: 1360, s: 1.04, ry: -3 },
  { t: B.warn - 0.4, x: 540, y: 1340, s: 1.08, ry: 3 },
  { t: B.under - 0.3, x: 500, y: 1380, s: 0.98, ry: -2 },
  { t: B.ro - 0.35, x: 500, y: 840, s: 0.58, rx: 3, ry: 2, d: 1.0 },
];
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const ringOn = p(t, B.circ, 0.7), a = nowAngle(t), rowA = 0;
  const behind = a - rowA, future = behind > 180 && t < B.fix + 0.4;
  const frozen = t > B.frz + 0.2, frozenQ = pop(t, B.frz + 0.2, 0.5);
  const xidNow = t < B.circ ? Math.min(765, 760 + Math.floor(lin(t, B.cnt, B.wr - B.cnt) * 5)) : 765 + Math.round((a / 360) * TWO32);
  const bits = Math.max(0, Math.round(xidNow)) % TWO32;
  const rowCol = future ? K.bad : frozen ? K.ok : K.page;
  const age = ageAt(t), left = Math.max(0, LIMIT - age);
  const gOn = p(t, B.rfx, 0.6);
  const wk1 = on(t, B.wk - 0.1, B.wvac + 1.0, 0.25), wk2 = on(t, B.ot + 0.6, B.climb, 0.25);
  const zone = age > LIMIT - 3e6 ? "stop" : age > G19 ? "warn" : "ok";
  const blocked = t > B.open;
  const rewind = on(t, B.fix - 0.05, B.fix + 0.85, 0.15);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1680} />
      {/* the XID counter */}
      <Node x={30} y={30} w={940} h={312} icon="clock" title="XID counter" tone={K.wal} show={p(t, B.cnt, 0.5)} hot={Math.max(on(t, B.cnt, B.row), on(t, B.move, B.beh5 + 0.5), on(t, B.wr, B.wr + 1.2))}
        sub={t > B.one ? <span style={{ color: K.wal, opacity: p(t, B.one) }}>one counter for the whole cluster</span> : ""}>
        <Abs x={56} y={118} style={{ fontFamily: MONO, fontSize: 80, fontWeight: 680, letterSpacing: -3, color: K.ink, whiteSpace: "pre", opacity: p(t, B.xid - 0.1) }}>
          <span style={{ color: K.faint, fontSize: 40, letterSpacing: 0 }}>next XID </span>{fmt(xidNow)}
        </Abs>
        {Array.from({ length: 32 }, (_, i) => { const q = pop(t, B.bits + i * 0.025, 0.35), on1 = (Math.floor(bits / 2 ** (31 - i)) % 2) === 1; return q > 0 ? <Abs key={i} x={52 + i * 27.5} y={222} w={23} h={34} style={{ borderRadius: 6, background: on1 ? K.wal : "#fff", border: `2px solid ${on1 ? K.wal : K.line}`, transform: `scale(${q})` }} /> : null; })}
        <Txt x={56} y={266} size={25} weight={620} color={K.sub} o={p(t, B.bits + 0.6)}>{"32 bits"}</Txt>
        <Txt x={200} y={266} size={25} weight={700} color={K.wal} o={p(t, B.vals)}>{"= 4,294,967,296 values"}</Txt>
      </Node>
      {/* our row */}
      {(() => { const q = p(t, B.row, 0.5); return q > 0.01 ? <Abs x={30} y={372 + (1 - q) * 30} w={940} h={96} style={{ opacity: q, borderRadius: 24, background: rowCol === K.page ? K.pageBg : rowCol === K.ok ? K.okBg : K.badBg, border: `3px solid ${rowCol}`, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", fontFamily: MONO, fontSize: 30, fontWeight: 650, whiteSpace: "pre" }}>
        <Icon n={frozen ? "snow" : future ? "eyeoff" : "db"} size={40} color={rowCol} sw={2.2} />
        <span style={{ color: K.sub }}>orders</span><span>id 2</span><span style={{ color: rowCol }}>lamp</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: t > B.xmin ? K.wal : K.sub, fontWeight: t > B.xmin ? 760 : 600 }}>xmin</span>
          <span style={{ background: t > B.x765 ? K.wal : "#fff", color: t > B.x765 ? "#fff" : K.faint, borderRadius: 12, padding: "4px 14px", transform: `scale(${t > B.x765 ? mix(0.7, 1, pop(t, B.x765, 0.4)) : 1})` }}>{t > B.wr ? "765" : "?"}</span>
          {frozen ? <span style={{ background: K.ok, color: "#fff", borderRadius: 12, padding: "4px 14px", fontFamily: SANS, fontSize: 26, fontWeight: 720, transform: `scale(${frozenQ})` }}>frozen</span> : null}
        </span>
      </Abs> : null; })()}
      {/* XID flies from the counter into the row */}
      {(() => { const q = on(t, B.wr - 0.1, B.x765 + 0.25, 0.15), at = fly(t, B.wr, 0.6, [430, 130], [808, 392], 40); return q > 0 ? <Abs x={at[0]} y={at[1]} h={52} style={{ background: K.wal, color: "#fff", borderRadius: 13, padding: "0 16px", lineHeight: "52px", fontFamily: MONO, fontSize: 30, fontWeight: 700, opacity: q }}>765</Abs> : null; })()}
      {/* the circle */}
      {ringOn > 0.01 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: ringOn }}>
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}>
          <circle cx={RC.x} cy={RC.y} r={RC.r} fill="none" stroke={K.line} strokeWidth={10} strokeDasharray={`${2 * Math.PI * RC.r * ringOn} 9999`} transform={`rotate(-90 ${RC.x} ${RC.y})`} />
          {t > B.past ? <path d={arc(a - 180 * p(t, B.past, 0.7), a)} fill="none" stroke="#9aa3af" strokeWidth={22} strokeLinecap="round" /> : null}
          {t > B.fut ? <path d={arc(a, a + 180 * p(t, B.fut, 0.7))} fill="none" stroke="#c9ced6" strokeWidth={22} strokeLinecap="round" strokeDasharray="2 30" /> : null}
          {t > B.move && t < B.fix && !future ? <path d={arc(rowA, a, RC.r - 44)} fill="none" stroke={K.wal} strokeWidth={8} strokeLinecap="round" opacity={p(t, B.move, 0.4)} /> : null}
          {t > B.unf && t < B.age + 2 ? <path d={arc(232, a, RC.r - 44)} fill="none" stroke={K.wal} strokeWidth={8} strokeLinecap="round" opacity={p(t, B.age - 0.2, 0.4)} /> : null}
        </svg>
        {/* labels on the halves */}
        {t > B.past ? (() => { const [x, y] = pt(a - 90, RC.r + 92); return <Txt x={x - 120} y={y - 30} w={240} size={27} weight={700} align="center" color={K.sub} o={p(t, B.past + 0.3)}>{"2 billion\nin the past"}</Txt>; })() : null}
        {t > B.fut ? (() => { const [x, y] = pt(a + 90, RC.r + 92); return <Txt x={x - 120} y={y - 30} w={240} size={27} weight={700} align="center" color={K.faint} o={p(t, B.fut + 0.3)}>{"2 billion\nin the future"}</Txt>; })() : null}
        {/* our row on the circle */}
        {(() => { const [x, y] = pt(rowA), c = future ? K.bad : frozen ? K.ok : K.page; return <>
          <Abs x={x - 26} y={y - 26} w={52} h={52} style={{ borderRadius: 99, background: c, border: "5px solid #fff", boxShadow: "0 8px 18px rgba(24,32,48,.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>{frozen ? <Icon n="snow" size={30} color="#fff" sw={2.4} /> : null}</Abs>
          {(() => { const s = future ? "lamp: invisible" : frozen ? "lamp: always in the past" : "lamp, xmin 765", wd = s.length * 13.2 + (future || frozen ? 92 : 60); return <Badge x={x - 40 - wd} y={y - 66} show={p(t, B.circ + 0.4)} bg={c} icon={future ? "eyeoff" : frozen ? "snow" : undefined} size={25}>{s}</Badge>; })()}
        </>; })()}
        {/* now */}
        {(() => { const [x, y] = pt(a), [lx, ly] = pt(a, RC.r - 96); return <>
          <Abs x={x - 22} y={y - 22} w={44} h={44} style={{ borderRadius: 99, background: K.wal, border: "5px solid #fff", boxShadow: "0 8px 18px rgba(232,100,12,.45)" }} />
          <Abs x={lx - 50} y={ly - 22} w={100} style={{ textAlign: "center", fontFamily: SANS, fontSize: 29, fontWeight: 760, color: K.wal }}>now</Abs>
        </>; })()}
        {/* centre text */}
        <Abs x={RC.x - 170} y={RC.y - 64} w={340} style={{ textAlign: "center", fontFamily: SANS, fontWeight: 720, fontSize: 30, lineHeight: 1.25, color: K.sub, whiteSpace: "pre" }}>
          {t < B.any ? "XIDs compared\non a circle" : t < B.move ? "from any XID:\nhalf behind, half ahead" : t < B.fix ? (future ? "" : "the row falls\nbehind") : t < B.unf ? "" : ""}
        </Abs>
        {future ? <Badge x={RC.x - 190} y={RC.y - 30} show={pop(t, B.loss, 0.45)} bg={K.bad} icon="bolt" size={31}>catastrophic data loss</Badge> : null}
        {rewind > 0 ? <Badge x={RC.x - 150} y={RC.y - 30} show={rewind} bg={K.ink} icon="clock" size={31}>rewind: freeze first</Badge> : null}
        {t > B.vac && t < B.frz + 0.4 ? (() => { const at = fly(t, B.vac, 0.7, [RC.x - 110, RC.y - 20], [pt(rowA)[0] - 130, pt(rowA)[1] + 40], 30); return <Abs x={at[0]} y={at[1]} h={58} style={{ borderRadius: 99, background: K.ok, color: "#fff", display: "flex", alignItems: "center", gap: 10, padding: "0 22px", fontFamily: SANS, fontSize: 27, fontWeight: 720, opacity: on(t, B.vac, B.frz + 0.3, 0.2) }}><Icon n="broom" size={30} color="#fff" sw={2.2} />VACUUM</Abs>; })() : null}
        {frozen && t > B.always + 1.6 && t < B.unf ? <Badge x={RC.x - 140} y={RC.y - 30} show={pop(t, B.always + 1.6, 0.4)} bg={K.okBg} color={K.ok} icon="check" size={31}>still visible</Badge> : null}
        {/* relfrozenxid marker */}
        {t > B.unf ? (() => { const [x, y] = pt(232), q = pop(t, B.unf, 0.45); return <>
          <Abs x={x - 18} y={y - 18} w={36} h={36} style={{ borderRadius: 8, background: K.page, border: "4px solid #fff", transform: `scale(${q}) rotate(45deg)` }} />
          <Badge x={x + 30} y={y - 22} show={q} bg={K.page} size={25}>oldest unfrozen XID</Badge>
          {t > B.age ? <Badge x={RC.x - 60} y={RC.y - 28} show={pop(t, B.age, 0.4)} bg={K.wal} size={31}>age</Badge> : null}
        </>; })() : null}
      </Abs> : null}
      {/* the table's age: a countdown */}
      <Node x={30} y={1120} w={940} h={430} icon="db" title="orders" tone={K.page} show={gOn} hot={on(t, B.rfx, B.age + 0.6)}
        sub={<span>relfrozenxid <span style={{ color: K.wal }}>→ age(relfrozenxid)</span></span>}>
        <Abs x={34} y={128} w={872} h={60} style={{ borderRadius: 99, background: K.soft, border: `3px solid ${K.line}`, overflow: "hidden", opacity: p(t, B.age - 0.1) }}>
          <Abs x={GWZ - GX0 + 2} y={0} w={GSZ - GWZ} h={54} style={{ background: K.badBg }} />
          <Abs x={GSZ - GX0 + 2} y={0} w={GX1 - GSZ - 10} h={54} style={{ background: "#f6c7cd" }} />
          <Abs x={0} y={0} w={Math.max(0, gx(age) - GX0)} h={54} style={{ background: zone === "ok" ? K.wal : K.bad, borderRadius: 99 }} />
        </Abs>
        {/* markers */}
        {(() => { const x = gx(200e6) - 30, q = p(t, B.max); return <>
          <Abs x={x + 30 - 2} y={116} w={5} h={84} style={{ background: K.ink, opacity: q }} />
          <Txt x={x - 6} y={208} size={23} mono weight={680} o={q}>{"autovacuum_freeze_max_age"}</Txt>
          <Txt x={x - 6} y={238} size={23} weight={620} color={K.sub} o={p(t, B.m200)}>{"200 million (default)"}</Txt>
        </>; })()}
        <Txt x={790} y={208} w={140} size={23} weight={700} align="right" color={K.bad} o={p(t, B.warn - 0.3)}>{"warnings"}</Txt>
        <Txt x={790} y={238} w={140} size={23} weight={760} align="right" color={K.bad} o={p(t, B.under - 0.2)}>{"last 3 M:\nno new XIDs"}</Txt>
        <Txt x={GX1 - 300} y={86} w={300} size={21} align="right" color={K.faint} o={p(t, B.warn - 0.3)}>{"end zones not to scale"}</Txt>
        {/* countdown */}
        <Abs x={34} y={300} style={{ fontFamily: MONO, fontSize: 25, fontWeight: 620, color: K.sub, opacity: p(t, B.age + 0.3), whiteSpace: "pre" }}>{"XIDs left before wraparound"}</Abs>
        <Abs x={34} y={334} style={{ fontFamily: MONO, fontSize: 58, fontWeight: 720, letterSpacing: -2, color: zone === "ok" ? K.ink : K.bad, opacity: p(t, B.age + 0.3), whiteSpace: "pre" }}>{fmt(left)}</Abs>
        {/* who is involved */}
        {wk1 + wk2 > 0.01 ? <Abs x={540} y={292} w={366} h={58} style={{ borderRadius: 99, background: K.wal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 26, fontWeight: 720, opacity: Math.max(wk1, wk2) }}><Icon n="broom" size={30} color="#fff" sw={2.2} />{t > B.ot ? "worker: can't freeze" : "autovacuum worker"}</Abs> : null}
        {t > B.off && t < B.open ? <Badge x={500} y={364} show={pop(t, B.off, 0.4) * (1 - p(t, B.open - 0.3, 0.3))} bg={K.ink} icon="check" size={23}>even with autovacuum = off</Badge> : null}
        {blocked ? <Abs x={540} y={362} w={366} h={58} style={{ borderRadius: 99, background: K.pageBg, color: K.page, border: `3px solid ${K.page}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 25, fontWeight: 720, opacity: p(t, B.open), transform: `scale(${mix(0.7, 1, pop(t, B.open, 0.4))})` }}><Icon n="clock" size={28} color={K.page} sw={2.2} />oldest open transaction</Abs> : null}
        {t > B.ref ? <Abs x={0} y={0} w={1} h={1}>
          <Badge x={540} y={292} show={pop(t, B.ref, 0.4)} bg={K.bad} icon="lock" size={27}>new XIDs refused</Badge>
        </Abs> : null}
      </Node>
      {t > B.ro ? <>
        <Badge x={70} y={1582} show={pop(t, B.ro, 0.4)} bg={K.okBg} color={K.ok} icon="check" size={42}>SELECT: works</Badge>
        <Badge x={510} y={1582} show={pop(t, B.ro + 0.25, 0.4)} bg={K.badBg} color={K.bad} icon="x" size={42}>INSERT: refused</Badge>
      </> : null}
    </World>
  );
};

// ===== 4. Live demo (real output, PostgreSQL 18.7 test server) =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ";
const D = {
  a: l(12) + 0.1, upd: w(12, "updated") - 0.3,
  b: l(13) + 0.15, ins: w(13, "Now") - 0.4, warn: w(13, "warns") - 0.1,
  c: l(14) + 0.15, ins2: l(14) + 0.2, err: w(14, "fail") - 0.1,
  d: l(15) + 0.15, q: l(15) + 0.2, r: w(15, "Every") - 0.3,
  e: l(16) + 0.15, q2: l(16) + 0.2, r2: w(16, "idle") - 0.3,
  f: l(17) + 0.15, term: l(17) + 0.2, vac: w(17, "VACUUM") - 0.3, g: w(17, "Autovacuum") - 0.25, age: w(17, "rest") - 0.4, ins3: w(17, "inserts") - 0.5,
};
const pages: TermPage[] = [
  { from: T.demo, to: D.b, lines: [
    { t: D.a, k: "note", s: "-- session 1, left open" },
    { t: D.a + 0.4, pr: DB, s: "BEGIN;", cps: 30 }, { t: D.a + 0.75, k: "out", s: "BEGIN" },
    { t: D.upd, pr: "appdb=*# ", s: "UPDATE orders SET item = 'lamp'" }, { t: D.upd + 0.8, pr: "appdb-*# ", s: " WHERE id = 1;" }, { t: D.upd + 1.2, k: "out", s: "UPDATE 1" },
    { t: w(12, "never") - 0.1, pr: "appdb=*# ", s: "" },
  ], marks: [{ t: w(12, "never"), line: 6, col: 0, len: 8, color: K.page }] },
  { from: D.b, to: D.c, lines: [
    { t: D.b + 0.05, k: "note", s: "-- session 2, about 2.1 billion XIDs later" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders", cps: 60 }, { t: D.ins + 0.35, pr: D2, s: "  VALUES (100002, 'mug');", cps: 60 },
    { t: D.warn, k: "out", s: "WARNING:  database \"postgres\" must be vacuumed" }, { t: D.warn, k: "out", s: "within 39982572 transactions" },
    { t: D.warn + 0.1, k: "out", s: "HINT:  To avoid transaction ID assignment" }, { t: D.warn + 0.1, k: "out", s: "failures, execute a database-wide VACUUM in" }, { t: D.warn + 0.1, k: "out", s: "that database." },
    { t: D.warn + 0.15, k: "out", s: "You might also need to commit or roll back old" }, { t: D.warn + 0.15, k: "out", s: "prepared transactions, or drop stale" }, { t: D.warn + 0.15, k: "out", s: "replication slots." },
    { t: D.warn + 0.25, k: "out", s: "INSERT 0 1" },
  ], marks: [{ t: D.warn + 0.3, line: 3, col: 0, len: 8, color: K.bad }, { t: w(13, "vacuumed") - 0.2, line: 4, col: 7, len: 8, color: K.bad }] },
  { from: D.c, to: D.d, lines: [
    { t: D.ins2, pr: DB, s: "INSERT INTO orders", cps: 60 }, { t: D.ins2 + 0.35, pr: D2, s: "  VALUES (100003, 'pen');", cps: 60 },
    { t: D.err, k: "out", s: "ERROR:  database is not accepting commands" }, { t: D.err, k: "out", s: "that assign new transaction IDs to avoid" }, { t: D.err, k: "out", s: "wraparound data loss in database \"postgres\"" },
    { t: D.err + 0.1, k: "out", s: "HINT:  Execute a database-wide VACUUM in that" }, { t: D.err + 0.1, k: "out", s: "database." },
    { t: D.err + 0.15, k: "out", s: "You might also need to commit or roll back old" }, { t: D.err + 0.15, k: "out", s: "prepared transactions, or drop stale" }, { t: D.err + 0.15, k: "out", s: "replication slots." },
  ], marks: [{ t: D.err + 0.2, line: 2, col: 0, len: 6, color: K.bad }, { t: w(14, "accepting") - 0.1, line: 2, col: 20, len: 22, color: K.bad }] },
  { from: D.d, to: D.e, lines: [
    { t: D.q, pr: DB, s: "SELECT datname, age(datfrozenxid)" }, { t: D.q + 0.8, pr: D2, s: "  FROM pg_database;" },
    { t: D.r, k: "out", s: "  datname  |    age" }, { t: D.r, k: "out", s: "-----------+------------" },
    { t: D.r + 0.1, k: "out", s: " postgres  | 2144483647" }, { t: D.r + 0.15, k: "out", s: " appdb     | 2144483647" }, { t: D.r + 0.2, k: "out", s: " template1 | 2144483647" }, { t: D.r + 0.25, k: "out", s: " template0 | 2144483647" }, { t: D.r + 0.25, k: "out", s: "(4 rows)" },
  ], marks: [{ t: w(15, "billion") - 0.4, line: 4, col: 13, len: 10, color: K.bad }, { t: w(15, "billion") - 0.3, line: 5, col: 13, len: 10, color: K.bad }, { t: w(15, "billion") - 0.2, line: 6, col: 13, len: 10, color: K.bad }, { t: w(15, "billion") - 0.1, line: 7, col: 13, len: 10, color: K.bad }] },
  { from: D.e, to: D.f, lines: [
    { t: D.q2, pr: DB, s: "SELECT pid, state, age(backend_xid)" }, { t: D.q2 + 0.8, pr: D2, s: "  FROM pg_stat_activity" }, { t: D.q2 + 1.3, pr: D2, s: " WHERE backend_xid IS NOT NULL;" },
    { t: D.r2, k: "out", s: "  pid  |        state        |    age" }, { t: D.r2, k: "out", s: "-------+---------------------+------------" }, { t: D.r2 + 0.1, k: "out", s: " 30623 | idle in transaction | 2144483647" }, { t: D.r2 + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(16, "idle"), line: 5, col: 9, len: 19, color: K.page }, { t: w(16, "oldest"), line: 5, col: 31, len: 10, color: K.bad }] },
  { from: D.f, to: D.g, lines: [
    { t: D.term, pr: DB, s: "SELECT pg_terminate_backend(30623);", cps: 60 }, { t: D.term + 0.75, k: "out", s: " pg_terminate_backend" }, { t: D.term + 0.75, k: "out", s: "----------------------" }, { t: D.term + 0.8, k: "out", s: " t" }, { t: D.term + 0.8, k: "out", s: "(1 row)" },
    { t: D.vac, pr: DB, s: "VACUUM;", cps: 30 }, { t: D.vac + 0.4, k: "note", s: "-- failsafe WARNINGs trimmed" }, { t: D.vac + 0.6, k: "out", s: "VACUUM" },
  ], marks: [{ t: D.term + 0.9, line: 3, col: 1, len: 1, color: K.ok }] },
  { from: D.g, to: 999, lines: [
    { t: D.g, pr: DB, s: "SELECT datname, age(datfrozenxid)" }, { t: D.g + 0.6, pr: D2, s: "  FROM pg_database;" },
    { t: D.age, k: "out", s: "  datname  |    age" }, { t: D.age, k: "out", s: "-----------+-----------" },
    { t: D.age + 0.05, k: "out", s: " postgres  | 107271046" }, { t: D.age + 0.1, k: "out", s: " appdb     |  37082573" }, { t: D.age + 0.15, k: "out", s: " template1 |         0" }, { t: D.age + 0.2, k: "out", s: " template0 |         0" }, { t: D.age + 0.2, k: "out", s: "(4 rows)" },
    { t: D.ins3, pr: DB, s: "INSERT INTO orders", cps: 70 }, { t: D.ins3 + 0.3, pr: D2, s: "  VALUES (100003, 'pen');", cps: 70 }, { t: D.ins3 + 0.75, k: "out", s: "INSERT 0 1" },
  ], marks: [{ t: D.age + 0.3, line: 5, col: 13, len: 9, color: K.ok }, { t: w(17, "again") - 0.1, line: 11, col: 0, len: 10, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: l(13) - 0.2, x: 500, y: 452, s: 1.05, ry: -4 }, { t: D.warn - 0.3, x: 500, y: 445, s: 1.09, ry: 3 },
  { t: l(14) - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.err - 0.3, x: 500, y: 445, s: 1.09, ry: 3, rx: 2 },
  { t: l(15) - 0.2, x: 500, y: 455, s: 1.05, ry: 4 }, { t: D.r - 0.2, x: 500, y: 462, s: 1.08, ry: -3 },
  { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: -5, rx: 2 }, { t: D.r2 - 0.2, x: 500, y: 462, s: 1.08, ry: 3 },
  { t: l(17) - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.g - 0.2, x: 500, y: 465, s: 1.08, ry: 3 },
];
// gauge under the terminal: the cluster's oldest age
const MiniGauge: React.FC = () => {
  const t = useT(), q = p(t, D.b, 0.5);
  if (q <= 0.01) return null;
  const age = t < D.warn ? mix(LIMIT - 300e6, LIMIT - 39982572 - 1, io(t, D.b, D.warn - D.b)) : t < D.err ? LIMIT - 39982572 : t < D.age ? LIMIT - 3e6 : mix(LIMIT - 3e6, 107271046, io(t, D.age, 0.9));
  const x = (a: number) => a <= G19 ? (a / G19) * 700 : a <= LIMIT - 3e6 ? 700 + ((a - G19) / (LIMIT - 3e6 - G19)) * 90 : 790 + ((a - (LIMIT - 3e6)) / 3e6) * 90;
  const stop = age >= LIMIT - 3e6, wrn = age >= LIMIT - 40e6;
  return <Abs x={30} y={706} w={940} h={230} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${stop ? K.bad : wrn ? K.bad : K.ok}`, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, boxShadow: "0 26px 46px -24px rgba(24,32,48,.35)" }}>
    <Txt x={30} y={22} size={30} weight={700}>{t < D.age ? "Oldest age(datfrozenxid)" : "Oldest age, after autovacuum"}</Txt>
    <Badge x={560} y={18} show={1} bg={stop ? K.bad : wrn ? K.badBg : K.okBg} color={stop ? "#fff" : wrn ? K.bad : K.ok} icon={stop ? "lock" : wrn ? "bolt" : "check"} size={26}>{stop ? "writes refused" : wrn ? "warnings" : "writes work"}</Badge>
    <Abs x={30} y={96} w={880} h={50} style={{ borderRadius: 99, background: K.soft, border: `3px solid ${K.line}`, overflow: "hidden" }}>
      <Abs x={700} y={0} w={90} h={44} style={{ background: K.badBg }} /><Abs x={790} y={0} w={90} h={44} style={{ background: "#f6c7cd" }} />
      <Abs x={0} y={0} w={x(age)} h={44} style={{ background: wrn ? K.bad : K.ok, borderRadius: 99 }} />
    </Abs>
    <Txt x={30} y={164} size={25} mono weight={650} color={K.sub}>{`age ${fmt(age)}`}</Txt>
    <Txt x={600} y={164} w={310} size={22} align="right" color={K.faint}>{"end zones not to scale"}</Txt>
  </Abs>;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      {t < D.b ? <><Info x={30} w={456} at={w(12, "updated") + 0.4} big="BEGIN" small="a transaction is opened" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(12, "never")} big="no COMMIT" small="idle in transaction" tone={K.bad} bg={K.badBg} /></> : <MiniGauge />}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(18, "Use") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "common") - 0.1} rightAt={w(18, "Use")}
    wrong={[{ s: "Fix wraparound with", at: w(18, "reaching") - 0.1 }, { s: "VACUUM FULL.", at: w(18, "VACUUM", 0) }]}
    right={<>A plain <span style={{ color: K.ok }}>VACUUM</span>{"\n"}fixes it.</>}
    lanes={[{ a: "VACUUM FULL", b: "needs a new XID", c: "fails too", tone: K.bad, at: w(18, "needs") }, { a: "VACUUM", b: "freezes old rows", c: "age drops", tone: K.ok, at: w(18, "plain") + 0.1 }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(19, "sessions") - 0.4, x: 500, y: 500, s: 1.07, ry: -3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const q1 = p(t, w(19, "datfrozenxid") - 0.3), q2 = p(t, w(19, "sessions") - 0.3);
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={48} show={pop(t, l(19))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={132} size={78} weight={770} ls={-3.2} o={p(t, w(19, "alert") - 0.25)}>Alert early on two things</Txt>
        <Txt x={56} y={232} size={29} weight={600} color={K.sub} o={p(t, w(19, "common") - 0.1)}>a common practice</Txt>
        <Abs x={56} y={296} w={858} h={290} style={{ borderRadius: 30, border: `3px solid ${K.wal}`, background: K.walBg, opacity: q1, transform: `translateY(${(1 - q1) * 30}px)` }}>
          <Txt x={28} y={24} size={34} weight={720} color={K.wal}>1. The age of every database</Txt>
          <Abs x={28} y={88} w={800} h={170} style={{ background: K.term, borderRadius: 22, padding: "22px 28px", fontFamily: MONO, fontSize: 29, lineHeight: "44px", color: "#fff", whiteSpace: "pre" }}>{"SELECT datname, age(datfrozenxid)\n  FROM pg_database\n ORDER BY 2 DESC;"}</Abs>
        </Abs>
        <Abs x={56} y={620} w={858} h={310} style={{ borderRadius: 30, border: `3px solid ${K.page}`, background: K.pageBg, opacity: q2, transform: `translateY(${(1 - q2) * 30}px)` }}>
          <Txt x={28} y={24} size={34} weight={720} color={K.page}>2. Sessions idle in transaction</Txt>
          <Abs x={28} y={88} w={800} h={192} style={{ background: K.term, borderRadius: 22, padding: "20px 28px", fontFamily: MONO, fontSize: 27, lineHeight: "40px", color: "#fff", whiteSpace: "pre" }}>{"SELECT pid, xact_start, age(backend_xid)\n  FROM pg_stat_activity\n WHERE state = 'idle in transaction'\n ORDER BY xact_start;"}</Abs>
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: w(21, "Watch") - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Wraparound in 4 points" focusAt={w(21, "Watch") - 0.05} focus={[3]}
    rows={[
      { at: w(20, "XIDs") - 0.1, icon: "map", a: "XIDs live on a circle", b: "2 billion behind, 2 billion ahead", tone: K.wal, bg: K.walBg },
      { at: w(20, "VACUUM") - 0.1, icon: "snow", a: "VACUUM freezes old rows", b: "frozen rows stay in the past", tone: K.ok, bg: K.okBg },
      { at: w(21, "old") - 0.1, icon: "clock", a: "Open transactions block it", b: "the age keeps climbing", tone: K.page, bg: K.pageBg },
      { at: w(21, "Watch") - 0.1, icon: "lock", a: "Watch age(datfrozenxid)", b: "near the end, writes stop", tone: K.bad, bg: K.badBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={60} title={[{ s: "Freezing and", at: w(22, "freezing") }, { s: "VACUUM FREEZE", at: w(22, "VACUUM") }]} followAt={w(22, "Follow") + 0.1} sendAt={w(22, "send")}>
      {["id 1  desk", "id 2  lamp", "id 3  chair"].map((s, i) => { const q = pop(t, w(22, "freezing") + i * 0.3, 0.5), f = pop(t, w(22, "horizon") + i * 0.25, 0.45); return <Abs key={s} x={60 + i * 26} y={346 + i * 82} w={560} h={66} style={{ borderRadius: 18, background: f > 0.5 ? K.okBg : K.pageBg, color: f > 0.5 ? K.ok : K.page, border: `3px solid ${f > 0.5 ? K.ok : K.page}`, display: "flex", alignItems: "center", gap: 16, padding: "0 22px", fontFamily: MONO, fontSize: 28, fontWeight: 660, whiteSpace: "pre", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -60}px)` }}>{s}<span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontSize: 25, opacity: f }}><Icon n="snow" size={30} color={K.ok} sw={2.2} />frozen</span></Abs>; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "transaction"), scene: "title", x: 560, y: 815, d: 1 },
  { t: T.board + 0.3, scene: "board", x: 820, y: 110 }, { t: B.xid - 0.2, scene: "board", x: 760, y: 200 }, { t: B.bits - 0.3, scene: "board", x: 500, y: 272, d: 0.9 }, { t: B.vals - 0.3, scene: "board", x: 560, y: 320 },
  { t: B.row - 0.2, scene: "board", x: 420, y: 440 }, { t: B.wr - 0.1, scene: "board", x: 830, y: 440, d: 0.8 }, { t: B.xmin - 0.3, scene: "board", x: 760, y: 440 },
  { t: B.circ - 0.3, scene: "board", x: 760, y: 640 }, { t: B.past - 0.3, scene: "board", x: 270, y: 880 }, { t: B.fut - 0.3, scene: "board", x: 760, y: 880 },
  { t: B.move - 0.2, scene: "board", x: 780, y: 760, d: 1.5 }, { t: B.falls, scene: "board", x: 560, y: 1080, d: 1.6 }, { t: B.invis - 0.4, scene: "board", x: 610, y: 560 },
  { t: B.fix - 0.2, scene: "board", x: 620, y: 860 }, { t: B.frz - 0.3, scene: "board", x: 540, y: 600, click: true, d: 0.5 }, { t: B.always, scene: "board", x: 340, y: 1010, d: 1.6 },
  { t: B.unf - 0.3, scene: "board", x: 300, y: 940 }, { t: B.age - 0.3, scene: "board", x: 560, y: 820 }, { t: B.age + 0.6, scene: "board", x: 300, y: 1290, d: 0.9 },
  { t: B.max - 0.3, scene: "board", x: 220, y: 1330 }, { t: B.wk - 0.3, scene: "board", x: 760, y: 1440 }, { t: B.off - 0.3, scene: "board", x: 760, y: 1510 },
  { t: B.open - 0.4, scene: "board", x: 780, y: 1515 }, { t: B.climb - 0.4, scene: "board", x: 700, y: 1290, d: 1 }, { t: B.warn - 0.2, scene: "board", x: 850, y: 1350 }, { t: B.under - 0.2, scene: "board", x: 910, y: 1380 },
  { t: B.ro - 0.3, scene: "board", x: 360, y: 1630 }, { t: B.ro + 1.3, scene: "board", x: 900, y: 1660 },
  { t: D.a, scene: "demo", x: 860, y: 560 }, { t: w(12, "never") - 0.3, scene: "demo", ...tp(6, 10) }, { t: D.warn - 0.3, scene: "demo", ...tp(2, 9), d: 0.6 }, { t: D.err - 0.3, scene: "demo", ...tp(1, 7), d: 0.6 },
  { t: D.r - 0.3, scene: "demo", ...tp(5, 23), d: 0.6 }, { t: D.r2 - 0.1, scene: "demo", ...tp(5, 28), d: 0.6 }, { t: w(16, "oldest") - 0.4, scene: "demo", ...tp(5, 41), d: 0.5 },
  { t: D.term - 0.2, scene: "demo", ...tp(0, 36), click: true, d: 0.5 }, { t: D.vac, scene: "demo", ...tp(5, 15), d: 0.5 }, { t: D.age - 0.3, scene: "demo", ...tp(5, 23), d: 0.6 }, { t: D.ins3 + 0.7, scene: "demo", ...tp(11, 11), d: 0.6 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "Use") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(18, "plain"), scene: "myth", x: 890, y: 850 },
  { t: w(19, "alert") - 0.3, scene: "tip", x: 880, y: 230 }, { t: w(19, "datfrozenxid") - 0.4, scene: "tip", x: 820, y: 480 }, { t: w(19, "sessions") - 0.4, scene: "tip", x: 820, y: 820 },
  { t: w(20, "XIDs") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(20, "VACUUM") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(21, "old") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(21, "Watch") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(22, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(22, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "Transaction IDs" }, { t: l(4) - 0.2, name: "The circle" }, { t: l(6) - 0.2, name: "What if?" }, { t: l(7) - 0.2, name: "Freezing" }, { t: l(8) - 0.2, name: "The age countdown" },
  { t: T.demo, name: "Proof in psql" }, { t: l(15) - 0.1, name: "Find the cause" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, B.fix, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "every") - 0.2 + i * 0.2), w(1, "row's") - 0.3, w(1, "clock") - 0.3, B.x765, B.unf, B.wk, B.open, B.ro, w(19, "datfrozenxid") - 0.3, w(19, "sessions") - 0.3, w(20, "XIDs"), w(20, "VACUUM"), w(21, "old"), w(21, "Watch"), w(22, "send")),
  ...at("land", B.wr + 0.6, B.frz + 0.2, B.wvac + 0.6, D.warn, D.err, B.ref),
  ...at("chime", B.always + 1.6, D.ins3 + 0.75),
];

export const META: Meta = { ep: 59, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep059: React.FC = () => (
  <Studio ep={59} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
