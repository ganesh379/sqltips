// Episode 57: Autovacuum, how it decides to run. The living diagram follows ONE table, orders (10,000 rows), as the
// autovacuum launcher sends a worker to appdb every naptime. A dead-tuple gauge fills under a threshold line
// (50 + 0.2 x 10,000 = 2,050): at 2,000 the worker skips the table, at 2,100 it vacuums it and the count drops to 0.
// Then three worker slots with more big tables than workers, and a 100,000,000-row table whose line (20,000,050)
// sits far right until a per-table scale factor of 0.01 moves it to 1,000,050. The PostgreSQL 18 cap
// (autovacuum_vacuum_max_threshold, 100,000,000) is drawn on the same scale. Every psql value is from the real
// PostgreSQL 18.7 run. Orange = autovacuum (launcher, workers, threshold), blue = the table and its rows,
// red = dead tuples, green = vacuumed / done.
import React from "react";
import words from "../../episodes/ep057/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 178.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(13) - 0.25, myth: l(17) - 0.2, tip: l(18) - 0.2, recap: l(19) - 0.25, outro: l(21) - 0.2 };
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "DBA") - 0.1} cmd="SHOW autovacuum;"
    lines={[[{ s: "Who cleans", at: w(0, "Who") }], [{ s: "your database", at: w(0, "database"), tone: K.page }], [{ s: "when the DBA", at: w(0, "when") }], [{ s: "is asleep?", at: w(0, "asleep") - 0.1, tone: K.wal }]]}
    parts={[{ icon: "clock", name: "launcher", tone: K.wal }, { icon: "broom", name: "worker", tone: K.wal }, { icon: "x", name: "dead tuples", tone: K.bad }, { icon: "flag", name: "threshold", tone: K.wal }, { icon: "check", name: "VACUUM", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={57} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["Autovacuum: how", "it decides to run"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "table") - 0.1}
    stops={[{ icon: "db", name: "table", at: w(1, "table"), tone: K.page }, { icon: "flag", name: "decide", at: w(1, "decides"), tone: K.wal }, { icon: "broom", name: "clean", at: w(1, "clean"), tone: K.ok }]} />
);

// ===== 3. The living diagram =====
const B = {
  lau: l(2) - 0.1, nap: w(2, "autovacuum_naptime") - 0.1, min: w(2, "minute") - 0.1, spawn: w(2, "starts", 1) - 0.1, db: w(2, "database") - 0.3,
  chk: w(3, "checks") - 0.1, ord: w(3, "orders") - 0.15, num: w(3, "number") - 0.1, dead: w(3, "dead") - 0.1,
  thr: w(4, "threshold") - 0.15, f50: w(4, "50") - 0.1, f02: w(4, "0.2") - 0.1, frows: w(4, "rows") - 0.15,
  r10k: w(5, "10000") - 0.1, math: w(5, "maths") - 0.1, line: w(5, "line") - 0.1, v2050: w(5, "2050") - 0.1,
  up1: w(6, "update") - 0.15, d2000: w(6, "2000", 1) - 0.1, below: w(6, "below") - 0.1, skip: w(6, "skips") - 0.1,
  up2: w(7, "update") - 0.15, d2100: w(7, "2100") - 0.1, over: w(7, "Over") - 0.1, next: w(7, "next") - 0.2, vac: w(7, "vacuums") - 0.1, zero: w(7, "zero") - 0.15,
  howm: w(8, "many") - 0.2, maxw: w(8, "autovacuum_max_workers") - 0.1, three: w(8, "3") - 0.1,
  sev: w(9, "several") - 0.1, cross: w(9, "cross") - 0.1, all: w(9, "All") - 0.1, busy: w(9, "busy") - 0.1, wait: w(9, "wait") - 0.1,
  prob: w(10, "problem") - 0.1, big: w(10, "100") - 0.1, need: w(10, "20", 1) - 0.1, touch: w(10, "touches") - 0.1,
  v18: w(11, "18") - 0.15, cap: w(11, "caps") - 0.1, half: w(11, "half") - 0.2,
  fix: w(12, "fix") - 0.1, set: w(12, "set") - 0.1, sf: w(12, "0.01") - 0.1, pct: w(12, "1", 0) - 0.1, mil: w(12, "million") - 0.1,
};
// orders gauge: 0 .. 2,500 dead tuples over 860 px
const GX = 70, GW = 860, GY = 632;
const gx = (v: number) => GX + (GW * v) / 2500;
// big table gauge: 0 .. 120,000,000
const HY = 1122;
const hx = (v: number) => GX + (GW * v) / 120e6;
const CHIP = (i: number) => 540 + 22 + i * 136;        // table chips inside appdb
const HOME: [number, number] = [672, 214], VISIT: [number, number] = [70, 800];
const SLOTX = (i: number) => 70 + i * 290;
const BIG = ["events", "logs", "audit", "sales", "clicks"];
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 200, s: 1.04, rx: 4, ry: 6 },
  { t: T.board + 0.3, x: 262, y: 130, s: 1.5, ry: -2, d: 1.3 },
  { t: B.db - 0.6, x: 500, y: 170, s: 1.04, ry: 3 },
  { t: B.chk - 0.4, x: 755, y: 170, s: 1.32, ry: -3 },
  { t: B.ord - 0.1, x: 500, y: 560, s: 1.05, ry: 3 },
  { t: B.thr - 0.3, x: 500, y: 520, s: 1.2, ry: -2 },
  { t: B.r10k - 0.3, x: 500, y: 540, s: 1.16, ry: 2 },
  { t: B.up1 - 0.4, x: 500, y: 620, s: 1.12, ry: -3 },
  { t: B.up2 - 0.3, x: 500, y: 640, s: 1.16, ry: 3 },
  { t: B.howm - 0.4, x: 500, y: 1170, s: 1.08, ry: -2 },
  { t: B.all - 0.3, x: 500, y: 1180, s: 1.13, ry: 3 },
  { t: B.prob - 0.3, x: 500, y: 1170, s: 1.1, ry: -3 },
  { t: B.cap - 0.3, x: 540, y: 1180, s: 1.14, ry: 3 },
  { t: B.set - 0.3, x: 500, y: 1230, s: 1.12, ry: -2 },
  { t: B.mil + 0.1, x: 500, y: 690, s: 0.72, rx: 3, ry: 2, d: 1.0 },
];
const Pill: React.FC<{ at: [number, number]; o: number; busy?: boolean }> = ({ at, o, busy }) =>
  o <= 0.01 ? null : <Abs x={at[0]} y={at[1]} w={176} h={56} style={{ borderRadius: 99, background: busy ? K.ok : K.wal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 27, fontWeight: 700, opacity: o, boxShadow: "0 18px 26px -10px rgba(232,100,12,.5)" }}><Icon n="broom" size={30} color="#fff" sw={2.2} />worker</Abs>;
const Ring: React.FC<{ x: number; y: number; q: number; hot: boolean }> = ({ x, y, q, hot }) => {
  const r = 40, c = 2 * Math.PI * r;
  return <svg style={{ position: "absolute", left: x, top: y, width: 100, height: 100, overflow: "visible" }}>
    <circle cx={50} cy={50} r={r} fill="none" stroke={K.line} strokeWidth={8} />
    <circle cx={50} cy={50} r={r} fill="none" stroke={K.wal} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${c * q} ${c}`} transform="rotate(-90 50 50)" opacity={hot ? 1 : 0.55} />
  </svg>;
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  // the naptime ring sweeps once when it is named, and again before each visit of the worker
  const ring = t < B.below - 1.4 ? lin(t, B.nap, B.min + 0.7 - B.nap) : t < B.over ? lin(t, B.below - 1.4, 1.3) : lin(t, B.over, B.next - B.over);
  const ringHot = on(t, B.nap, B.min + 1) > 0.5 || on(t, B.below - 1.4, B.skip) > 0.5 || on(t, B.over, B.next + 0.3) > 0.5;
  // dead tuples on orders
  const v = (2000 * io(t, B.up1 + 0.45, B.d2000 - B.up1 - 0.45) + 100 * io(t, B.up2 + 0.45, B.d2100 - B.up2 - 0.45)) * (1 - io(t, B.vac + 0.3, B.zero - B.vac - 0.2));
  const vacd = t > B.zero, over = t > B.d2100 && !vacd;
  // the worker's trip
  let wk: [number, number] = fly(t, B.spawn, 0.8, [250, 150], [536, 214], 40);
  if (t > B.chk) wk = fly(t, B.chk, 0.35, [536, 214], [672, 214]);
  if (t > B.chk + 0.45) wk = fly(t, B.chk + 0.45, 0.35, [672, 214], [808, 214]);
  if (t > B.ord) wk = fly(t, B.ord + 0.1, 0.85, [808, 214], VISIT, 60);
  if (t > B.skip + 0.9) wk = fly(t, B.skip + 0.9, 0.8, VISIT, HOME, -60);
  if (t > B.next - 0.7) wk = fly(t, B.next - 0.7, 0.7, HOME, VISIT, 60);
  const wkO = p(t, B.spawn, 0.3) * (1 - p(t, B.howm - 0.5, 0.4));
  const scanI = t < B.chk ? -1 : t < B.chk + 0.45 ? 0 : t < B.chk + 0.9 ? 1 : 2;
  const card = p(t, B.ord - 0.3, 0.6);
  // section C
  const secC = p(t, B.howm - 0.3, 0.6), wO = 1 - p(t, B.prob - 0.4, 0.4), gO = p(t, B.prob - 0.2, 0.5);
  const thrBig = mix(20000050, 1000050, io(t, B.pct, 0.9)), vBig = 14e6 * io(t, B.prob + 0.6, B.touch - B.prob);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1520} />
      {/* launcher and the database */}
      <Node x={30} y={30} w={450} h={170} icon="clock" title="launcher" sub="autovacuum" show={p(t, B.lau, 0.5)} hot={Math.max(on(t, B.lau, B.chk - 0.2), on(t, B.below - 1.4, B.skip), on(t, B.over, B.next + 0.2))} tone={K.wal}>
        <Ring x={330} y={36} q={ring} hot={ringHot} />
        <Txt x={348} y={70} size={25} mono weight={700} color={K.wal} o={p(t, B.min, 0.4)}>1 min</Txt>
      </Node>
      <Txt x={56} y={134} size={25} color={K.sub} o={p(t, B.nap, 0.4) * (1 - p(t, B.min, 0.3))}>every naptime</Txt>
      <Wire pts={[[480, 115], [540, 115]]} draw={p(t, B.spawn - 0.3, 0.4)} color={K.wal} w={5} flow={on(t, B.spawn, B.chk)} />
      <Node x={540} y={30} w={430} h={170} icon="db" title="appdb" sub="database" show={p(t, B.db, 0.5)} hot={on(t, B.db, B.ord)} tone={K.wal}>
        {["users", "items", "orders"].map((n, i) => { const me = i === 2 && t > B.ord, sc = scanI === i; return <Abs key={n} x={22 + i * 136} y={104} w={124} h={46} style={{ borderRadius: 12, background: me ? K.page : sc ? K.walBg : K.soft, border: `3px solid ${me ? K.page : sc ? K.wal : K.line}`, color: me ? "#fff" : K.ink, fontFamily: MONO, fontSize: 24, fontWeight: 650, textAlign: "center", lineHeight: "40px", opacity: p(t, B.db + 0.2 + i * 0.12, 0.4) }}>{n}</Abs>; })}
      </Node>
      {/* the orders table */}
      <Abs x={30} y={280} w={940} h={620} style={{ borderRadius: 34, background: "#fff", border: `3px solid ${t > B.ord && t < B.howm ? K.page : K.line}`, opacity: card * (1 - 0.5 * p(t, B.howm - 0.3, 0.5) * (1 - p(t, B.mil, 0.4))), transform: `translateY(${(1 - card) * 50}px)` }}>
        <Abs x={40} y={22} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 720, letterSpacing: -0.8 }}><Icon n="db" size={42} color={K.page} />orders</Abs>
        <Txt x={640} y={28} size={32} mono weight={700} color={K.page} o={p(t, B.r10k, 0.4)}>10,000 rows</Txt>
        {/* the threshold formula */}
        <Abs x={40} y={92} w={860} h={170} style={{ borderRadius: 24, background: K.soft, opacity: p(t, B.thr - 0.2, 0.4) }} />
        <Abs x={70} y={112} style={{ fontFamily: MONO, fontSize: 36, fontWeight: 650, whiteSpace: "pre" }}>
          <span style={{ color: K.wal, opacity: p(t, B.thr, 0.3) }}>threshold = </span><span style={{ opacity: p(t, B.f50, 0.3) }}>50</span><span style={{ opacity: p(t, B.f02, 0.3) }}> + 0.2 × </span><span style={{ color: K.page, opacity: p(t, B.frows, 0.3) }}>rows</span>
        </Abs>
        <Abs x={70} y={182} style={{ fontFamily: MONO, fontSize: 36, fontWeight: 650, whiteSpace: "pre" }}>
          <span style={{ color: K.sub, opacity: p(t, B.r10k - 0.1, 0.3) }}>{"          = 50 + 0.2 × "}</span><span style={{ color: K.page, opacity: p(t, B.r10k, 0.3) }}>10,000</span><span style={{ color: K.sub, opacity: p(t, B.math, 0.3) }}> = </span><span style={{ color: K.wal, fontWeight: 800, opacity: p(t, B.v2050, 0.3) }}>2,050</span>
        </Abs>
      </Abs>
      {/* the result line and the gauge (world coordinates) */}
      {(() => {
        const o = p(t, B.dead, 0.4) * card * (1 - 0.5 * p(t, B.howm - 0.3, 0.5) * (1 - p(t, B.mil, 0.4)));
        if (o <= 0.01) return null;
        const lineO = p(t, B.line, 0.4), lx = gx(2050);
        return <Abs x={0} y={0} w={1} h={1} style={{ opacity: o }}>
          <Txt x={GX} y={572} size={30} weight={680} color={K.sub}>dead tuples</Txt>
          <Txt x={286} y={560} size={48} mono weight={780} color={vacd ? K.ok : K.bad}>{fmt(v)}</Txt>
          <Abs x={GX} y={GY} w={GW} h={76} style={{ borderRadius: 18, background: K.soft, border: `3px solid ${K.line}` }} />
          <Abs x={GX} y={GY} w={Math.max(0, gx(v) - GX)} h={76} style={{ borderRadius: 18, background: K.bad, opacity: v > 1 ? 1 : 0 }} />
          {lineO > 0.01 ? <>
            <Abs x={lx - 4} y={GY - 20} w={8} h={116} style={{ borderRadius: 4, background: K.wal, opacity: lineO, boxShadow: over ? "0 0 26px rgba(232,100,12,.9)" : "none" }} />
            <Txt x={lx - 150} y={GY + 100} size={27} mono weight={720} color={K.wal} o={p(t, B.v2050, 0.4)}>threshold 2,050</Txt>
          </> : null}
          <Txt x={GX} y={GY + 100} size={25} mono color={K.faint}>0</Txt>
        </Abs>;
      })()}
      {/* UPDATE packets */}
      {[[B.up1, B.below, "UPDATE 2,000 rows"], [B.up2, B.over, "UPDATE 100 rows"]].map(([a, b, s], i) => { const q = on(t, a as number, b as number, 0.25); return q > 0.01 ? <Abs key={i} x={560} y={560} h={54} style={{ background: K.ink, color: "#fff", borderRadius: 14, padding: "0 20px", lineHeight: "54px", fontFamily: MONO, fontSize: 26, fontWeight: 660, whiteSpace: "nowrap", opacity: q, transform: `translateY(${(1 - pop(t, a as number, 0.4)) * -30}px)` }}>{s}</Abs> : null; })}
      {/* the worker's verdict */}
      {(() => {
        const o = 1 - p(t, B.howm - 0.5, 0.4);
        const items: [number, number, string, string, string, string][] = [
          [B.below, B.skip, K.soft, K.sub, "", "2,000 < 2,050: below the line"], [B.skip, B.skip + 0.9, K.soft, K.sub, "x", "skip this table"],
          [B.over, B.vac, K.walBg, K.wal, "flag", "2,100 > 2,050: over the line"], [B.vac, B.zero + 0.1, K.ok, "#fff", "broom", "VACUUM orders"], [B.zero + 0.1, B.howm, K.okBg, K.ok, "check", "done: 0 dead tuples"],
        ];
        return items.map(([a, b, bg, c, ic, s], i) => { const q = on(t, a, b, 0.15) * o; return q > 0.01 ? <Badge key={i} x={270} y={804} show={q * pop(t, a, 0.35)} bg={bg} color={c} icon={ic || undefined} size={29}>{s}</Badge> : null; });
      })()}
      <Pill at={wk} o={wkO} busy={t > B.vac && t < B.howm} />
      {/* section C: workers, then the big table */}
      {secC > 0.01 ? <Abs x={30} y={940} w={940} h={560} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}`, opacity: secC }} /> : null}
      {secC > 0.01 && wO > 0.01 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: secC * wO }}>
        <Abs x={70} y={966} style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, whiteSpace: "pre" }}>autovacuum_max_workers = <span style={{ color: K.wal, display: "inline-block", transform: `scale(${pop(t, B.three, 0.45)})` }}>3</span></Abs>
        {[0, 1, 2].map((i) => { const q = pop(t, B.maxw + i * 0.15, 0.45), busy = t > B.busy + i * 0.1; return <Abs key={i} x={SLOTX(i)} y={1032} w={260} h={170} style={{ borderRadius: 26, background: "#fff", border: `3px ${busy ? "solid" : "dashed"} ${busy ? K.wal : K.faint}`, transform: `scale(${q})`, opacity: Math.min(1, q * 2) }}>
          <Abs x={20} y={16} style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: SANS, fontSize: 27, fontWeight: 680, whiteSpace: "nowrap" }}><Icon n="broom" size={30} color={K.wal} />worker {i + 1}</Abs>
        </Abs>; })}
        {[0, 1, 2].map((i) => t > B.busy + i * 0.1 ? <Badge key={i} x={SLOTX(i) + 150} y={1010} show={pop(t, B.busy + i * 0.1, 0.4)} bg={K.wal} icon="clock" size={23}>busy</Badge> : null)}
        {BIG.map((n, i) => {
          const q = pop(t, B.sev + i * 0.12, 0.4), start: [number, number] = [70 + i * 172, 1262];
          const at = i < 3 ? fly(t, B.all + i * 0.15, 0.7, start, [SLOTX(i) + 52, 1112], 40) : start;
          const hot = t > B.cross;
          return q > 0.01 ? <Abs key={n} x={at[0]} y={at[1]} w={156} h={60} style={{ borderRadius: 16, background: "#fff", border: `3px solid ${hot ? K.wal : K.page}`, color: K.page, fontFamily: MONO, fontSize: 25, fontWeight: 680, textAlign: "center", lineHeight: "54px", transform: `scale(${q})` }}>{n}</Abs> : null;
        })}
        {t > B.cross && t < B.all + 0.3 ? <Txt x={70} y={1346} size={27} weight={650} color={K.wal} o={on(t, B.cross, B.all + 0.3, 0.2)}>all over their threshold</Txt> : null}
        {t > B.wait ? <Badge x={586} y={1350} show={pop(t, B.wait, 0.4)} bg={K.bad} icon="clock" size={26}>waiting for a free worker</Badge> : null}
      </Abs> : null}
      {gO > 0.01 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: gO }}>
        <Abs x={70} y={964} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontSize: 34, fontWeight: 720 }}><Icon n="db" size={38} color={K.page} />events</Abs>
        <Txt x={560} y={968} size={30} mono weight={700} color={K.page} o={p(t, B.big, 0.4)}>100,000,000 rows</Txt>
        <Txt x={GX} y={HY - 46} size={26} weight={650} color={K.sub} o={p(t, B.prob + 0.4, 0.4)}>dead tuples</Txt>
        <Abs x={GX} y={HY} w={GW} h={76} style={{ borderRadius: 18, background: "#fff", border: `3px solid ${K.line}` }} />
        <Abs x={GX} y={HY} w={hx(vBig) - GX} h={76} style={{ borderRadius: 18, background: K.bad, opacity: vBig > 1 ? 1 : 0 }} />
        {/* threshold marker: 20,000,050, later 1,000,050 */}
        <Abs x={hx(thrBig) - 4} y={HY - 20} w={8} h={116} style={{ borderRadius: 4, background: K.wal, opacity: p(t, B.need, 0.4) }} />
        <Txt x={Math.max(GX, hx(thrBig) - 30)} y={HY + 98} size={27} mono weight={720} color={K.wal} o={p(t, B.need, 0.4)}>{`threshold ${fmt(thrBig)}`}</Txt>
        {/* the PostgreSQL 18 cap */}
        <Abs x={hx(100e6) - 3} y={HY - 20} w={6} h={116} style={{ borderRadius: 3, background: K.ink, opacity: p(t, B.cap, 0.4) }} />
        <Txt x={hx(100e6) - 236} y={HY - 50} size={26} mono weight={700} o={p(t, B.cap, 0.4)}>cap: 100,000,000</Txt>
        {t > B.v18 ? <Badge x={560} y={1018} show={pop(t, B.v18, 0.4) * (1 - p(t, B.set - 0.3, 0.3))} bg={K.ink} size={24}>PostgreSQL 18</Badge> : null}
        <Txt x={GX} y={1272} size={28} weight={640} color={K.sub} o={p(t, B.half, 0.4)}>The cap only matters above about 500,000,000 rows.</Txt>
        <Abs x={GX} y={1340} h={70} style={{ borderRadius: 18, background: K.term, color: "#fff", padding: "0 24px", lineHeight: "70px", fontFamily: MONO, fontSize: 28, fontWeight: 620, whiteSpace: "pre", opacity: p(t, B.set, 0.4), transform: `translateY(${(1 - p(t, B.set, 0.4)) * 30}px)` }}>autovacuum_vacuum_scale_factor = <span style={{ background: t > B.sf ? K.wal : "transparent", borderRadius: 8, padding: "2px 6px" }}>0.01</span></Abs>
        {t > B.pct ? <Badge x={GX} y={1428} show={pop(t, B.pct, 0.4)} bg={K.ok} icon="check" size={26}>1% of the rows: about 1,000,000</Badge> : null}
      </Abs> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ";
const Q = (t0: number, cps = 110): { t: number; pr: string; s: string; cps: number }[] => [
  { t: t0, pr: DB, s: "SELECT n_dead_tup, autovacuum_count,", cps }, { t: t0 + 0.35, pr: D2, s: "  last_autovacuum::time(0) AS last_run", cps },
  { t: t0 + 0.8, pr: D2, s: "  FROM pg_stat_user_tables", cps }, { t: t0 + 1.05, pr: D2, s: " WHERE relname = 'orders';", cps },
];
const HEAD = [" n_dead_tup | autovacuum_count | last_run", "------------+------------------+----------"];
const D = {
  q: w(13, "First") - 0.3, r: w(13, "pg_class") - 0.2,
  u1: l(14) - 0.1, q1: w(14, "One") + 0.15, r1: w(14, "2000", 1) - 0.35,
  u2: l(15) - 0.1, r2: w(15, "0") - 0.35,
  al: l(16) - 0.05, ro: w(16, "reloptions") - 0.6, rr: w(16, "shows") - 0.05,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(14) - 0.15, lines: [
    { t: l(13) + 0.1, k: "note", s: "-- test server, PostgreSQL 18, defaults" },
    { t: D.q, pr: DB, s: "SELECT reltuples,", cps: 60 }, { t: D.q + 0.4, pr: D2, s: "  50 + 0.2 * reltuples AS threshold", cps: 70 },
    { t: D.q + 1.0, pr: D2, s: "  FROM pg_class", cps: 70 }, { t: D.q + 1.3, pr: D2, s: " WHERE relname = 'orders';", cps: 70 },
    { t: D.r, k: "out", s: " reltuples | threshold" }, { t: D.r, k: "out", s: "-----------+-----------" }, { t: D.r + 0.1, k: "out", s: "     10000 |      2050" }, { t: D.r + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.r + 0.3, line: 7, col: 5, len: 5, color: K.page }, { t: w(13, "2050") - 0.1, line: 7, col: 18, len: 4, color: K.wal }] },
  { from: l(14) - 0.15, to: l(15) - 0.15, lines: [
    { t: D.u1, pr: DB, s: "UPDATE orders SET status = 'paid'", cps: 90 }, { t: D.u1 + 0.4, pr: D2, s: "  WHERE id <= 2000;", cps: 90 }, { t: D.u1 + 0.75, k: "out", s: "UPDATE 2000" },
    { t: w(14, "One") - 0.1, k: "note", s: "-- one minute later" },
    ...Q(D.q1),
    { t: D.r1, k: "out", s: HEAD[0] }, { t: D.r1, k: "out", s: HEAD[1] }, { t: D.r1 + 0.1, k: "out", s: "       2000 |                1 | 11:03:24" }, { t: D.r1 + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "2000", 1) - 0.05, line: 10, col: 7, len: 4, color: K.bad }, { t: w(14, "still") - 0.1, line: 10, col: 29, len: 1, color: "#3a4a63" }] },
  { from: l(15) - 0.15, to: l(16) - 0.15, lines: [
    { t: D.u2, pr: DB, s: "UPDATE orders SET status = 'paid'", cps: 90 }, { t: D.u2 + 0.4, pr: D2, s: "  WHERE id BETWEEN 2001 AND 2100;", cps: 90 }, { t: D.u2 + 0.85, k: "out", s: "UPDATE 100" },
    { t: w(15, "Within") - 0.1, k: "note", s: "-- under a minute later, the same query" },
    { t: D.r2, k: "out", s: HEAD[0] }, { t: D.r2, k: "out", s: HEAD[1] }, { t: D.r2 + 0.1, k: "out", s: "          0 |                2 | 11:06:24" }, { t: D.r2 + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(15, "0") - 0.05, line: 6, col: 10, len: 1, color: K.ok }, { t: w(15, "2") - 0.1, line: 6, col: 29, len: 1, color: K.ok }, { t: w(15, "new") - 0.1, line: 6, col: 33, len: 8, color: K.ok }] },
  { from: l(16) - 0.15, to: 999, lines: [
    { t: D.al, pr: DB, s: "ALTER TABLE orders SET", cps: 80 }, { t: D.al + 0.35, pr: D2, s: "  (autovacuum_vacuum_scale_factor", cps: 90 }, { t: D.al + 0.8, pr: D2, s: "   = 0.01);", cps: 60 }, { t: D.al + 1.15, k: "out", s: "ALTER TABLE" },
    { t: D.ro, pr: DB, s: "SELECT reloptions FROM pg_class", cps: 95 }, { t: D.ro + 0.38, pr: D2, s: " WHERE relname = 'orders';", cps: 95 },
    { t: D.rr, k: "out", s: "              reloptions" }, { t: D.rr, k: "out", s: "---------------------------------------" }, { t: D.rr + 0.1, k: "out", s: " {autovacuum_vacuum_scale_factor=0.01}" }, { t: D.rr + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(16, "scale") - 0.1, line: 8, col: 1, len: 37, color: K.page }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 470, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 470, s: 1.06, ry: 2, d: 2 },
  { t: D.r - 0.2, x: 500, y: 470, s: 1.09, ry: 4 }, { t: l(14) - 0.3, x: 500, y: 470, s: 1.05, ry: -4 }, { t: D.r1, x: 500, y: 470, s: 1.09, ry: 3 },
  { t: l(15) - 0.3, x: 500, y: 470, s: 1.05, ry: -4 }, { t: D.r2 - 0.2, x: 500, y: 480, s: 1.08, ry: 3, rx: 2 }, { t: l(16) - 0.3, x: 500, y: 470, s: 1.05, ry: 5 },
  { t: D.rr, x: 500, y: 480, s: 1.08, ry: -3 },
];
const Where: React.FC = () => {
  const t = useT(), a = l(14) - 0.2;
  if (t < a) return null;
  const dead: TileState = t < D.r1 + 0.1 ? { s: "", st: "idle", at: a } : t < D.r2 + 0.1 ? { s: "2,000", st: "bad", at: D.r1 + 0.1 } : { s: "0", st: "ok", at: D.r2 + 0.1 };
  const runs: TileState = t < D.r1 + 0.1 ? { s: "", st: "idle", at: a } : t < D.r2 + 0.1 ? { s: "1", st: "no", at: D.r1 + 0.15 } : { s: "2", st: "ok", at: D.r2 + 0.15 };
  const sf: TileState = t < w(16, "0.01") - 0.15 ? { s: "0.2", st: "no", at: a + 0.3 } : { s: "0.01", st: "ok", at: w(16, "0.01") - 0.15 };
  return <StateTiles from={a} question="What autovacuum sees in orders"
    tiles={[{ icon: "x", name: "Dead tuples", tone: K.bad, now: dead }, { icon: "broom", name: "Autovacuums", tone: K.wal, now: runs }, { icon: "flag", name: "Scale factor", tone: K.wal, now: sf }]}
    flows={[{ on: on(t, D.r2 + 0.2, l(16) - 0.3), draw: p(t, D.r2 + 0.2, 0.6), from: 0, to: 1, tone: K.ok, label: "over 2,050" }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      {t < l(14) - 0.2 ? <><Info x={30} w={456} at={D.r + 0.3} big="10000" small="reltuples: rows, as pg_class counts them" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(13, "2050") - 0.1} big="2050" small="50 + 0.2 × 10,000 dead tuples" tone={K.wal} bg={K.walBg} /></> : null}
      <Where />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(17, "naptime") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(17, "common") - 0.1} rightAt={w(17, "naptime")}
    wrong={[{ s: "Autovacuum vacuums every", at: w(17, "vacuums") - 0.3 }, { s: "table every minute.", at: w(17, "table", 0) - 0.2 }]}
    right={<>Naptime is how often{"\n"}<span style={{ color: K.ink }}>it checks.</span></>}
    lanes={[{ a: "naptime", b: "check each table", c: "every 1 min", tone: K.wal, at: w(17, "checks") - 0.1 }, { a: "threshold", b: "crossed?", c: "then VACUUM", tone: K.ok, at: w(17, "crosses") - 0.1 }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 470, s: 1.05, ry: 3, d: 3 }, { t: w(18, "lower") - 0.3, x: 500, y: 500, s: 1.08, ry: -3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const big = w(18, "large") - 0.2, cp = w(18, "common") - 0.1, lo = w(18, "lower") - 0.1, pt = w(18, "per") - 0.1, wh = w(18, "whole") - 0.1;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={940}>
        <Badge x={56} y={48} show={pop(t, l(18))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={76} weight={770} ls={-3} o={p(t, big)}>Large, busy table?</Txt>
        <Badge x={56} y={250} show={pop(t, cp, 0.4)} bg={K.soft} color={K.sub} size={27}>a common practice</Badge>
        <Abs x={56} y={330} w={830} h={250} style={{ borderRadius: 30, border: `4px solid ${K.ok}`, background: K.okBg, opacity: p(t, lo), transform: `translateY(${(1 - p(t, lo)) * 30}px)`, padding: "24px 30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 740, color: K.ok }}><Icon n="check" size={42} color={K.ok} sw={2.8} />Lower it per table</div>
          <div style={{ marginTop: 20, background: K.term, borderRadius: 20, padding: "14px 24px", fontFamily: MONO, fontSize: 27, lineHeight: "44px", color: "#fff", whiteSpace: "pre", opacity: p(t, pt) }}>{"ALTER TABLE events SET\n  (autovacuum_vacuum_scale_factor = 0.01);"}</div>
        </Abs>
        <Abs x={56} y={620} w={830} h={200} style={{ borderRadius: 30, border: `3px solid ${K.line}`, background: "#fff", opacity: p(t, wh) * 0.9, transform: `translateY(${(1 - p(t, wh)) * 30}px)`, padding: "24px 30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 36, fontWeight: 720, color: K.sub }}><Icon n="x" size={40} color={K.bad} sw={2.8} />Not for the whole server</div>
          <div style={{ marginTop: 16, fontFamily: SANS, fontSize: 29, fontWeight: 560, color: K.sub, lineHeight: 1.3 }}>A global change hits every table, small ones too.</div>
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(20) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="How autovacuum decides" focusAt={w(20, "lower") - 0.1} focus={[3]}
    rows={[
      { at: w(19, "naptime") - 0.1, icon: "clock", a: "Every naptime: a check", b: "1 minute by default", tone: K.wal, bg: K.walBg },
      { at: w(19, "vacuums") - 0.1, icon: "broom", a: "Over the line: VACUUM", b: "dead tuples > 50 + 0.2 × rows", tone: K.ok, bg: K.okBg },
      { at: w(20, "3") - 0.1, icon: "cpu", a: "3 workers at a time", b: "autovacuum_max_workers", tone: K.wal, bg: K.walBg },
      { at: w(20, "lower") - 0.1, icon: "db", a: "Big table: lower it", b: "scale factor, set per table", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  const a = w(21, "monitor"), fill = io(t, a + 0.3, 2.2);
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={58} title={[{ s: "Monitor autovacuum", at: a }, { s: "and vacuum progress", at: w(21, "progress") }]} followAt={w(21, "Follow") + 0.1} sendAt={w(21, "send")}>
      <Txt x={60} y={366} size={28} mono weight={650} color={K.sub} o={p(t, a)}>pg_stat_progress_vacuum</Txt>
      <Abs x={60} y={420} w={700} h={56} style={{ borderRadius: 14, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, a) }} />
      <Abs x={60} y={420} w={700 * 0.72 * fill} h={56} style={{ borderRadius: 14, background: K.okBg, border: fill > 0.01 ? `3px solid ${K.ok}` : "none" }} />
      <Txt x={60} y={500} size={26} weight={650} color={K.ok} o={p(t, a + 0.8)}>scanning heap</Txt>
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "table") - 0.3, scene: "title", x: 220, y: 815, d: 0.8 }, { t: w(1, "clean") - 0.3, scene: "title", x: 790, y: 815, d: 1 },
  { t: T.board + 0.3, scene: "board", x: 300, y: 160 }, { t: B.nap - 0.3, scene: "board", x: 410, y: 140, d: 0.7 }, { t: B.spawn - 0.4, scene: "board", x: 280, y: 190, d: 0.5, click: true }, { t: B.db - 0.2, scene: "board", x: 900, y: 100 },
  { t: B.chk - 0.2, scene: "board", x: CHIP(0) + 90, y: 160, d: 0.4 }, { t: B.chk + 0.4, scene: "board", x: CHIP(1) + 90, y: 160, d: 0.4 }, { t: B.chk + 0.85, scene: "board", x: CHIP(2) + 90, y: 160, d: 0.4 },
  { t: B.dead - 0.3, scene: "board", x: 230, y: 600 }, { t: B.thr - 0.4, scene: "board", x: 330, y: 420 }, { t: B.frows - 0.3, scene: "board", x: 760, y: 420 }, { t: B.r10k - 0.3, scene: "board", x: 870, y: 330 },
  { t: B.v2050 - 0.4, scene: "board", x: gx(2050) + 20, y: GY + 120 }, { t: B.up1 - 0.3, scene: "board", x: 800, y: 600 }, { t: B.d2000 - 0.4, scene: "board", x: gx(2000) - 20, y: GY + 50, d: 0.6 },
  { t: B.skip - 0.3, scene: "board", x: 560, y: 850 }, { t: B.up2 - 0.3, scene: "board", x: 780, y: 600 }, { t: B.d2100 - 0.3, scene: "board", x: gx(2100) - 10, y: GY + 50, d: 0.6 }, { t: B.vac - 0.4, scene: "board", x: 500, y: 840, d: 0.6, click: true },
  { t: B.zero, scene: "board", x: 420, y: 600 }, { t: B.maxw - 0.3, scene: "board", x: 800, y: 990 }, { t: B.all - 0.2, scene: "board", x: SLOTX(1) + 200, y: 1160, d: 0.8 }, { t: B.wait - 0.3, scene: "board", x: 880, y: 1380 },
  { t: B.big - 0.3, scene: "board", x: 880, y: 990 }, { t: B.need - 0.3, scene: "board", x: hx(20000050) + 30, y: HY + 120 }, { t: B.cap - 0.3, scene: "board", x: hx(100e6) + 10, y: HY + 40, d: 0.7 },
  { t: B.set - 0.3, scene: "board", x: 640, y: 1380 }, { t: B.pct - 0.3, scene: "board", x: hx(1000050) + 40, y: HY + 120, d: 0.8 }, { t: B.mil + 0.2, scene: "board", x: 930, y: 1460 },
  { t: D.q - 0.4, scene: "demo", x: 860, y: 560 }, { t: D.r, scene: "demo", ...tp(7, 8), d: 0.6 }, { t: w(13, "2050") - 0.4, scene: "demo", ...tp(7, 21) },
  { t: D.u1, scene: "demo", ...tp(1, 26) }, { t: w(14, "2000", 1) - 0.45, scene: "demo", ...tp(10, 10), d: 0.6 }, { t: w(14, "still") - 0.4, scene: "demo", ...tp(10, 30) },
  { t: D.u2, scene: "demo", ...tp(1, 40) }, { t: w(15, "0") - 0.45, scene: "demo", ...tp(6, 11), d: 0.6 }, { t: w(15, "2") - 0.4, scene: "demo", ...tp(6, 30) }, { t: w(15, "new") - 0.4, scene: "demo", ...tp(6, 41) },
  { t: D.al, scene: "demo", ...tp(2, 20) }, { t: w(16, "scale") - 0.4, scene: "demo", ...tp(8, 38), d: 0.7 }, { t: w(16, "0.01") - 0.3, scene: "demo", x: 820, y: 880 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(17, "naptime") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(17, "crosses") - 0.4, scene: "myth", x: 890, y: 880 },
  { t: w(18, "large") - 0.3, scene: "tip", x: 860, y: 220 }, { t: w(18, "lower") - 0.3, scene: "tip", x: 850, y: 420 }, { t: w(18, "whole") - 0.3, scene: "tip", x: 850, y: 700 },
  { t: w(19, "naptime") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(19, "vacuums") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(20, "3") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(20, "lower") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(21, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(21, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "Who cleans up?" }, { t: l(2) - 0.2, name: "Launcher and worker" }, { t: l(4) - 0.2, name: "The threshold" }, { t: l(6) - 0.2, name: "Crossing the line" }, { t: l(8) - 0.2, name: "Worker limit" },
  { t: l(10) - 0.2, name: "Big tables" }, { t: T.demo, name: "Proof in psql" }, { t: l(16) - 0.15, name: "Per-table setting" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, B.howm - 0.4, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "DBA") + i * 0.2), w(1, "table") - 0.3, w(1, "clean") - 0.3, B.v2050, B.below, B.over, B.three, ...[0, 1, 2, 3, 4].map((i) => B.sev + i * 0.12), B.wait, B.cap, B.pct, w(19, "naptime"), w(19, "vacuums"), w(20, "3"), w(20, "lower"), w(21, "send")),
  ...at("land", B.ord + 0.95, B.d2000, B.d2100, B.all + 0.7, B.pct + 0.9, D.r + 0.1, D.r1 + 0.1, D.r2 + 0.1, D.rr + 0.1),
  ...at("chime", B.zero + 0.1),
];

export const META: Meta = { ep: 57, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep057: React.FC = () => (
  <Studio ep={57} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
