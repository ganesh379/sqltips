// Episode 45: Checkpoints. The board follows one checkpoint: a WAL timeline on top, the same 24 pages
// in memory and in the data files below it. Orange = WAL, blue = changed pages, dark flag = checkpoint.
// Every number, log line and LSN is real output from PostgreSQL 18.7 (checked again on 19.0).
import React from "react";
import words from "../../episodes/ep045/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 178.7;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(12) - 0.25, myth: l(17) - 0.2, cost: l(18) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, ry: 2, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "flush") - 0.3} cmd="CHECKPOINT;"
    lines={[[{ s: "Why does", at: w(0, "Why") }], [{ s: "PostgreSQL", at: w(0, "PostgreSQL") }], [{ s: "periodically flush", at: w(0, "periodically") }], [{ s: "data pages?", at: w(0, "data"), tone: K.page }]]}
    parts={[{ icon: "mem", name: "memory", tone: K.page }, { icon: "log", name: "WAL", tone: K.wal }, { icon: "flag", name: "checkpoint" }, { icon: "disk", name: "data files" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={45} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Checkpoints:", "purpose, behavior"]} titleAt={w(1, "PostgreSQL") - 0.25} lineY={592} lineAt={w(1, "one")} travelAt={w(1, "start") - 0.1}
    stops={[{ icon: "flag", name: "start", at: w(1, "start") }, { icon: "pen", name: "write", at: w(1, "start") + 0.3, tone: K.page }, { icon: "check", name: "finish", at: w(1, "finish"), tone: K.ok }]} />
);

// ===== 3. The living diagram =====
const B = {
  crash: w(4, "crashes"), lost: w(4, "lost") - 0.1, rep: w(4, "replays"), redo: w(4, "redoes"), back: l(5) - 0.25,
  more: w(5, "more") - 0.1, why: w(5, "That's"), ck: w(5, "checkpoints") - 0.35,
  note: w(6, "notes"), rp: w(6, "redo") - 0.15,
  proc: w(7, "checkpointer"), mark: w(7, "pages") - 0.1, go: w(7, "to") - 0.1,
  spread: w(8, "spread") - 0.2, ninety: w(8, "90") - 0.1,
  safe: w(9, "safely") - 0.15, rec: w(9, "checkpoint", 0) - 0.35, recLand: w(9, "goes") + 0.75, done: w(9, "complete") - 0.15,
  crash2: w(10, "crashes"), start2: w(10, "starts") - 0.3, rp2: w(10, "redo") - 0.1, not: w(10, "doesn't") - 0.1,
  tr: l(11) - 0.35, timer: w(11, "timer") - 0.2, five: w(11, "5") - 0.1, wal: w(11, "WAL") - 0.2, mws: w(11, "max_wal_size") - 0.1, gb: w(11, "1") - 0.1,
};
const CX0 = 54, CDX = 113, CW = 104, CH = 72, CDY = 84, MY = 380, DY = 895;
const cellX = (i: number) => CX0 + (i % 8) * CDX, rowY = (i: number) => Math.floor(i / 8) * CDY;
const spreadT = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
// page changes: [page, time]. The first 12 happen before the redo point, the last 3 after it.
const PRE: [number, number][] = ([
  [10, w(2, "changes")], [3, w(2, "pages") + 0.1], [20, w(2, "every")],
  ...[14, 6, 17, 0, 12, 22].map((x, i) => [x, spreadT(w(3, "Over"), w(3, "up") - 0.2, 6)[i]]), ...[8, 5, 19].map((x, i) => [x, spreadT(B.more + 0.1, w(5, "longer"), 3)[i]]),
] as [number, number][]);
const POST: [number, number][] = [[15, w(8, "writes")], [1, w(8, "90")], [23, w(8, "next")]];
const EV = [...PRE, ...POST];
const UP = 0.6; // a WAL record needs this long to fly to the timeline
const HX0 = 96, hx = (t: number) => HX0 + PRE.reduce((a, [, e]) => a + 35 * p(t, e + UP, 0.3), 0) + POST.reduce((a, [, e]) => a + 75 * p(t, e + UP, 0.5), 0) + 52 * p(t, B.recLand, 0.2);
const REDO = HX0 + 35 * PRE.length, RECX = REDO + 75 * POST.length;
// page writes by the checkpointer: two start in line 7, the rest are spread over line 8
const FL = [B.go, B.go + 0.45, ...spreadT(B.spread, w(8, "checkpoint") - 0.35, PRE.length - 2)], DN = 0.75;
const flushAt = (i: number) => { const k = PRE.findIndex(([x]) => x === i); return k < 0 ? 1e9 : FL[k]; };
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 440, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.6, x: 500, y: 460, s: 1.05, ry: -2, d: 2.2 },
  { t: l(3) - 0.2, x: 500, y: 545, s: 0.91, ry: 3 },
  { t: w(3, "Over") - 0.3, x: 500, y: 465, s: 1.06, ry: -3 },
  { t: B.rep - 0.5, x: 500, y: 455, s: 1.07, ry: 3, rx: 2 },
  { t: B.more - 0.2, x: 500, y: 460, s: 1.05, ry: -3 },
  { t: B.note - 0.8, x: 500, y: 455, s: 1.07, ry: 3 },
  { t: B.proc - 0.6, x: 500, y: 562, s: 0.88, ry: -2 },
  { t: B.spread - 0.4, x: 500, y: 545, s: 0.92, ry: 2, rx: 2 },
  { t: B.safe - 0.5, x: 500, y: 545, s: 0.92, ry: -2 },
  { t: B.rec - 0.1, x: 500, y: 460, s: 1.06, ry: 3 },
  { t: l(10) - 0.1, x: 500, y: 455, s: 1.07, ry: -3 },
  { t: B.not - 0.2, x: 500, y: 562, s: 0.88, rx: 3 },
  { t: B.tr, x: 1120 + 500, y: 470, s: 1.04, ry: 3, d: 1.2 },
  { t: B.wal - 0.3, x: 1120 + 500, y: 474, s: 1.07, ry: -3 },
];
const Flag: React.FC<{ x: number; at: number; label: string; lw: number; lx?: number; labelAt?: number; dim?: number; tone?: string }> = ({ x, at, label, lw, lx, labelAt = at, dim = 0, tone = K.ink }) => {
  const t = useT(), q = pop(t, at, 0.45);
  if (q <= 0) return null;
  return <Abs x={0} y={0} w={1} h={1} style={{ opacity: 1 - dim * 0.6 }}>
    <Abs x={x - 3} y={140} w={6} style={{ height: 88, background: tone, borderRadius: 4, transform: `scaleY(${q})`, transformOrigin: "50% 100%" }} />
    <Abs x={lx ?? x - lw / 2} y={86} w={lw} h={58} style={{ background: tone, color: "#fff", borderRadius: 18, display: "flex", gap: 10, alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 28, fontWeight: 690, whiteSpace: "nowrap", opacity: p(t, labelAt, 0.25), transform: `scale(${mix(0.6, 1, pop(t, labelAt, 0.45))})` }}><Icon n="flag" size={30} color="#fff" sw={2.2} />{label}</Abs>
  </Abs>;
};
const Span: React.FC<{ a: number; b: number; show: number; label: string; tone?: string }> = ({ a, b, show, label, tone = K.wal }) => show <= 0.01 || b - a < 20 ? null : (
  <Abs x={0} y={0} w={1} h={1} style={{ opacity: show }}>
    <Wire pts={[[a, 232], [a, 260], [b, 260], [b, 232]]} draw={1} color={tone} w={5} />
    <Badge x={(a + b) / 2 - label.length * 8.1 - 22} y={238} show={1} bg={tone} size={27}>{label}</Badge>
  </Abs>
);
const Triggers: React.FC = () => {
  const t = useT(), x0 = 80, x1 = 920, y0 = 860, yl = 560;
  // example timeline: two quiet 5 minute rounds, then a burst of writes
  const X = (m: number) => x0 + (x1 - x0) * (m / 14), q1 = lin(t, B.timer + 0.1, w(11, "default", 0) - B.timer), q2 = lin(t, B.wal, w(11, "exceed") - B.wal - 0.1), q3 = lin(t, B.gb, 0.8);
  const m = q1 * 10 + q2 * 2 + q3 * 2;
  const pts: [number, number][] = [[0, 0], [5, 0.3], [5, 0], [10, 0.34], [10, 0], [12, 0.9], [12, 0], [14, 0.9], [14, 0]];
  const cut: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) { const [a, v] = pts[i]; if (a <= m) cut.push([a, v]); else { const [a0, v0] = pts[i - 1]; cut.push([m, v0 + ((v - v0) * (m - a0)) / (a - a0)]); break; } }
  const Y = (v: number) => y0 - (y0 - yl) * v, flags = [5, 10, 12, 14].filter((f) => m >= f);
  const col = (f: number) => (f <= 10 ? K.ink : K.wal);
  return <Abs x={1120} y={0} w={1} h={1}>
    <Card x={0} y={0} w={1000} h={1010} />
    <Txt x={50} y={36} size={64} weight={770} ls={-2.6}>What starts a checkpoint?</Txt>
    <Node x={50} y={140} w={434} h={176} icon="clock" title="the timer" sub="checkpoint_timeout" show={p(t, B.timer - 0.1)} hot={t > B.timer && t < B.wal - 0.1 ? 1 : 0}><Txt x={24} y={112} size={34} weight={720} o={p(t, B.five)}>5 minutes by default</Txt></Node>
    <Node x={516} y={140} w={434} h={176} icon="log" title="the WAL" sub="max_wal_size" show={p(t, B.wal - 0.1)} hot={t > B.wal ? 1 : 0} tone={K.wal}><Txt x={24} y={112} size={34} weight={720} color={K.wal} o={p(t, B.gb)}>1 GB by default</Txt></Node>
    {/* chart */}
    <Txt x={80} y={366} size={27} weight={650} color={K.sub}>WAL volume over time (example)</Txt>
    <Wire pts={[[x0, yl - 20], [x0, y0], [x1 + 20, y0]]} draw={p(t, B.tr + 0.5, 0.8)} color={K.faint} w={4} />
    <Wire pts={[[x0, yl], [x1, yl]]} draw={p(t, B.mws - 0.4, 0.7)} color={K.bad} dashed w={5} />
    <Txt x={x0 + 18} y={yl - 46} size={29} mono weight={700} color={K.bad} o={p(t, B.mws - 0.2)}>max_wal_size</Txt>
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}>
      <path d={`M${cut.map(([a, v]) => `${X(a)} ${Y(v)}`).join("L")}L${X(Math.min(m, 14))} ${y0}L${x0} ${y0}Z`} fill={K.walBg} />
      <polyline points={cut.map(([a, v]) => `${X(a)},${Y(v)}`).join(" ")} fill="none" stroke={K.wal} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
    {[0, 5, 10].map((f) => <Txt key={f} x={X(f) - 75} y={y0 + 66} w={150} size={28} mono weight={620} color={K.sub} align="center" o={p(t, B.tr + 0.7)}>{`${f} min`}</Txt>)}
    {flags.map((f) => { const at = f <= 10 ? B.timer + 0.1 + (f / 10) * (w(11, "default", 0) - B.timer) : f === 12 ? w(11, "exceed") - 0.1 : B.gb + 0.8, q = pop(t, at, 0.4); return <React.Fragment key={f}>
      <Abs x={X(f) - 28} y={y0 + 4} w={56} h={56} style={{ borderRadius: 99, background: col(f), display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}><Icon n="flag" size={32} color="#fff" sw={2.3} /></Abs>
      <Wire pts={[[X(f), y0], [X(f), 440]]} draw={p(t, at, 0.3)} color={col(f)} dashed w={4} />
      <Txt x={X(f) - 60} y={404} w={120} size={27} weight={700} color={col(f)} align="center" o={q}>{f <= 10 ? "timer" : "WAL"}</Txt>
    </React.Fragment>; })}
  </Abs>;
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const h = hx(t), inM = p(t, T.board + 0.25, 0.6), inD = p(t, T.board + 0.5, 0.6);
  const gone1 = t > B.crash + 0.1 && t < B.back, gone2 = t > B.crash2 + 0.1;
  const backAt = (i: number) => B.redo - 0.3 + PRE.findIndex(([x]) => x === i) * 0.11, back2 = (i: number) => B.rp2 + 0.35 + POST.findIndex(([x]) => x === i) * 0.2;
  const recd = B.rp2 + 1.15, goneQ = Math.max(on(t, B.crash + 0.1, B.back, 0.25), on(t, B.crash2 + 0.1, recd, 0.25));
  const st = (i: number): "old" | "dirty" | "clean" | "lost" => {
    const e = EV.find(([x]) => x === i), f = flushAt(i), ch = !!e && t >= e[1];
    if (gone1) return ch && t > backAt(i) ? "dirty" : "lost";
    if (gone2) return POST.some(([x]) => x === i) && t > back2(i) ? "dirty" : "lost";
    if (!ch) return "old";
    return t >= f + 0.1 ? "clean" : "dirty";
  };
  const nDirty = Array.from({ length: 24 }, (_, i) => i).filter((i) => st(i) === "dirty").length;
  const landed = FL.filter((f) => t > f + DN).length;
  const ringQ = (i: number) => (PRE.some(([x]) => x === i) ? p(t, B.mark + PRE.findIndex(([x]) => x === i) * 0.06, 0.25) : 0);
  const ckQ = p(t, B.ck, 0.5), synced = t > B.safe, old = p(t, B.not, 0.5);
  const stat = t < B.note ? "starting ..." : t < B.go ? "redo point noted" : landed < PRE.length ? `wrote ${landed} of ${PRE.length} pages` : t < B.safe ? "all pages written" : t < B.recLand ? "pages are on disk" : "checkpoint complete";
  const gq = p(t, B.spread - 0.35, 0.5) * (1 - p(t, B.safe - 0.2, 0.3)), G0 = 400, G1 = 940, gfill = mix(0, 0.9, lin(t, B.spread, FL[FL.length - 1] + DN - B.spread));
  const recQ = t > B.rec, recPos = fly(t, B.rec + 0.35, B.recLand - B.rec - 0.35, [300, 684], [RECX + 4, 166], 60);
  const focus = on(t, w(3, "changed") - 0.1, w(3, "Over") - 0.1), F = 10;
  const sweep1 = io(t, B.rep, B.redo + 0.4 - B.rep), sweep2 = io(t, B.start2 + 0.2, 1.3);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1190} />
      {/* ---- the WAL timeline ---- */}
      <Abs x={40} y={24} style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: SANS, fontSize: 34, fontWeight: 700, whiteSpace: "nowrap", letterSpacing: -0.6, color: t > w(2, "WAL") - 0.1 && t < l(3) ? K.wal : K.ink }}><Icon n="log" size={38} color={K.wal} />WAL<span style={{ fontWeight: 540, fontSize: 28, color: K.sub, letterSpacing: 0 }}>a record for every change</span></Abs>
      <Abs x={40} y={160} w={920} h={62} style={{ background: K.soft, border: `3px solid ${K.line}`, borderRadius: 18 }} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}>
        {Array.from({ length: 60 }, (_, i) => { const x = 82 + i * 11.7, hh = [34, 42, 28, 38][i % 4]; if (x + 8 > h || x + 8 > RECX + 2) return null; const pre = x < REDO - 4; const s1 = t > B.rep && t < B.back && x < mix(70, h, sweep1), s2 = t > B.start2 && x >= REDO - 4 && x < mix(REDO, h, sweep2); return <rect key={i} x={x} y={191 - hh / 2} width={8} height={hh} rx={3} fill={s1 || s2 ? "#b04400" : K.wal} opacity={pre ? mix(1, 0.2, old) : 1} />; })}
      </svg>
      <Flag x={70} at={T.board + 0.7} label="last checkpoint" lw={268} lx={40} dim={Math.max(old, on(t, B.note, l(10)) * 0.6)} />
      <Flag x={REDO} at={B.note} labelAt={B.rp} label="redo point" lw={206} tone={t > B.done && t < l(10) ? K.ok : K.ink} />
      {t > B.rec ? <Txt x={RECX - 100} y={90} size={28} weight={690} o={p(t, B.rec + 0.3) * (t < B.tr ? 1 : 0)}>checkpoint record ↓</Txt> : null}
      <Span a={70} b={h} show={Math.max(on(t, B.rep - 0.1, B.back), on(t, B.more - 0.1, B.note - 0.1))} label={t > B.more + 0.5 ? "longer replay" : "replay"} />
      <Span a={REDO} b={h} show={p(t, B.start2)} label="replay only this" />
      <Span a={76} b={REDO - 12} show={p(t, B.not)} label="not needed for recovery" tone="#8b94a1" />
      {/* ---- memory ---- */}
      <Abs x={30} y={300} w={940} h={350} style={{ borderRadius: 34, background: goneQ > 0.5 ? K.badBg : K.soft, border: goneQ > 0.5 ? `4px dashed ${K.bad}` : `3px solid ${K.line}`, opacity: inM, transform: `translateY(${(1 - inM) * 60}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "16px 24px", fontFamily: SANS, fontSize: 32, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="mem" size={38} />Memory<span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 560, color: K.sub }}>shared_buffers</span>
          <span style={{ marginLeft: "auto", fontSize: 28, letterSpacing: 0, color: goneQ > 0.5 ? K.bad : K.page, opacity: p(t, w(3, "dirty", 0) - 0.1), whiteSpace: "nowrap" }}>{goneQ > 0.5 && nDirty === 0 ? "lost" : `dirty pages: ${nDirty}`}</span></div>
      </Abs>
      {Array.from({ length: 24 }, (_, i) => {
        const s = st(i), e = EV.find(([x]) => x === i), kick = e ? on(t, e[1], e[1] + 0.25, 0.15) : 0, r = ringQ(i) * (s === "dirty" ? 1 : 0);
        const ver = s === "lost" ? "" : s === "old" ? "v1" : "v2", hotF = i === F ? focus : 0;
        return <Abs key={i} x={cellX(i)} y={MY + rowY(i)} w={CW} h={CH} style={{ borderRadius: 16, background: s === "dirty" ? K.page : "#fff", border: `${r > 0.5 || hotF > 0.5 ? 6 : 3}px ${s === "lost" ? "dashed" : "solid"} ${s === "lost" ? (t > recd ? "#cfd5dd" : "#eab3ba") : r > 0.5 || hotF > 0.5 ? K.ink : s === "old" ? K.line : K.page}`, color: s === "dirty" ? "#fff" : s === "old" ? K.faint : K.page, fontFamily: MONO, fontSize: 30, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: inM * (focus > 0.1 && i !== F ? 1 - focus * 0.6 : 1), transform: `scale(${(1 + kick * 0.12 + hotF * 0.05) * p(t, T.board + 0.35 + i * 0.02, 0.4)})` }}>{ver}</Abs>;
      })}
      {on(t, w(3, "dirty", 0) - 0.1, w(3, "Over") + 0.1) > 0 ? <Badge x={cellX(F) + 112} y={MY + rowY(F) + 14} show={on(t, w(3, "dirty", 0) - 0.1, w(3, "Over") + 0.1)} bg={K.page} icon="pen" size={30}>dirty</Badge> : null}
      {/* WAL records on their way up */}
      {EV.map(([i, e], k) => { if (t < e + 0.05 || t > e + 0.05 + UP) return null; const a = fly(t, e + 0.05, UP, [cellX(i) + 30, MY + rowY(i)], [hx(e + 0.05 + UP), 172], 30); return <Abs key={k} x={a[0]} y={a[1]} w={46} h={36} style={{ borderRadius: 10, background: K.wal, boxShadow: "0 14px 20px -6px rgba(232,100,12,.5)" }} />; })}
      {/* crash */}
      {t > B.crash - 0.1 && t < B.back + 0.3 ? <Badge x={t < B.redo - 0.3 ? 300 : 640} y={t < B.redo - 0.3 ? 480 : 660} show={pop(t, B.crash, 0.4) * (1 - p(t, B.back, 0.25))} bg={K.bad} icon="bolt" size={t < B.redo - 0.3 ? 48 : 32}>{t < B.lost ? "server crash" : t < B.redo - 0.3 ? "memory is lost" : "redoing ..."}</Badge> : null}
      {t > B.crash2 - 0.1 ? <Badge x={t < B.rp2 + 0.2 ? 330 : 640} y={t < B.rp2 + 0.2 ? 480 : 668} show={pop(t, t < recd ? B.crash2 : recd, 0.4)} bg={t < recd ? K.bad : K.ok} icon={t < recd ? "bolt" : "check"} size={t < B.rp2 + 0.2 ? 48 : 30}>{t < B.rp2 + 0.2 ? "server crash" : t < recd ? "redoing ..." : "recovered"}</Badge> : null}
      <Wire pts={[[h - 20, 266], [h - 20, 312]]} draw={on(t, B.rep + 0.3, B.back) * p(t, B.rep + 0.3, 0.4)} color={K.wal} w={6} arrow />
      <Wire pts={[[REDO + 250, 266], [REDO + 250, 312]]} draw={p(t, B.rp2, 0.4)} color={K.wal} w={6} arrow />
      {/* ---- between memory and disk: the checkpointer ---- */}
      <Abs x={360} y={704} style={{ fontFamily: SANS, fontSize: 28, fontWeight: 660, color: K.sub, whiteSpace: "nowrap", opacity: inD * (1 - p(t, B.crash - 0.2, 0.3)) }}>memory ↑&nbsp;&nbsp;&nbsp;↓ disk</Abs>
      <Node x={40} y={668} w={330} h={128} icon="flag" title="checkpointer" sub={<span style={{ fontSize: 23, color: t > B.done ? K.ok : K.sub }}>{stat}</span>} show={ckQ} hot={on(t, B.ck, l(10))} tone={t > B.done ? K.ok : K.ink} dim={p(t, B.crash2, 0.4)} />
      {gq > 0.01 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: gq }}>
        <Txt x={G0} y={672} size={26} weight={670}>start</Txt><Txt x={G1 - 260} y={672} w={260} align="right" size={26} weight={670}>next checkpoint</Txt>
        <Abs x={G0} y={712} w={G1 - G0} h={34} style={{ background: "#e6e9ee", borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${gfill * 100}%`, height: "100%", background: K.page }} /></Abs>
        <Abs x={mix(G0, G1, 0.9) - 3} y={702} w={6} h={54} style={{ background: K.ink, borderRadius: 4, opacity: p(t, B.ninety, 0.3) }} />
        <Txt x={mix(G0, G1, 0.9) - 210} y={754} w={250} align="right" size={30} weight={740} o={p(t, B.ninety, 0.3)}>about 90%</Txt>
      </Abs> : null}
      {synced && t < B.crash2 ? <Badge x={420} y={700} show={pop(t, B.safe, 0.4) * (1 - p(t, B.crash2 - 0.2, 0.2))} bg={K.ok} icon="check" size={34}>{t > B.done ? "checkpoint complete" : "safely on disk"}</Badge> : null}
      {/* ---- data files ---- */}
      <Abs x={30} y={815} w={940} h={350} style={{ borderRadius: 34, background: synced ? "#f1faf5" : K.soft, border: `${synced ? 5 : 3}px solid ${synced ? K.ok : K.line}`, opacity: inD, transform: `translateY(${(1 - inD) * 60}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "16px 24px", fontFamily: SANS, fontSize: 32, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="disk" size={38} />Data files<span style={{ fontSize: 27, fontWeight: 540, color: K.sub, letterSpacing: 0 }}>on disk</span></div>
      </Abs>
      {Array.from({ length: 24 }, (_, i) => {
        const f = flushAt(i) + DN, got = t > f, hotF = i === F ? focus : 0, g = got ? pop(t, f, 0.35) : 1;
        return <Abs key={i} x={cellX(i)} y={DY + rowY(i)} w={CW} h={CH} style={{ borderRadius: 16, background: got ? K.okBg : "#fff", border: `${hotF > 0.5 ? 6 : 3}px solid ${hotF > 0.5 ? K.ink : got ? K.ok : K.line}`, color: got ? K.ok : K.faint, fontFamily: MONO, fontSize: 30, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: inD * (focus > 0.1 && i !== F ? 1 - focus * 0.6 : 1), transform: `scale(${mix(0.85, 1, g) * p(t, T.board + 0.6 + i * 0.02, 0.4)})` }}>{got ? "v2" : "v1"}</Abs>;
      })}
      {focus > 0 ? <Badge x={cellX(F) + 112} y={DY + rowY(F) + 14} show={on(t, w(3, "isn't") - 0.1, w(3, "Over") + 0.1)} bg={K.ink} size={30}>still the old version</Badge> : null}
      {/* pages on their way down */}
      {PRE.map(([i], k) => { const f = FL[k]; if (t < f || t > f + DN) return null; const a = fly(t, f, DN, [cellX(i), MY + rowY(i)], [cellX(i), DY + rowY(i)], 0); return <Abs key={k} x={a[0]} y={a[1]} w={CW} h={CH} style={{ borderRadius: 16, background: K.page, color: "#fff", fontFamily: MONO, fontSize: 30, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 34px -12px rgba(33,96,232,.55)" }}>v2</Abs>; })}
      {recQ ? <Abs x={recPos[0]} y={recPos[1]} w={50} h={50} style={{ background: t > B.recLand ? K.ink : K.wal, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", opacity: p(t, B.rec, 0.2), boxShadow: t < B.recLand ? "0 20px 26px -10px rgba(24,32,48,.5)" : "none" }}><Icon n="flag" size={32} color="#fff" sw={2.3} /></Abs> : null}
      {t > B.tr - 0.1 ? <Triggers /> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const D = {
  up: w(12, "update") - 0.15, cnt: w(12, "and") - 0.75, res: w(12, "9,000") - 0.1,
  st: w(13, "Checkpoint") - 0.1, cp: w(14, "Writing") - 0.05,
  big: w(15, "big") - 0.2, wal: w(15, "wal") - 0.15, warn: w(15, "warns") - 0.1,
  stop: w(16, "crashes") - 0.1, cd: w(16, "middle") + 0.1, run: w(16, "Redo", 0) - 0.75, redo: w(16, "previous") - 0.25,
};
const DB = "appdb=# ", D2 = "appdb-# ";
const pages: TermPage[] = [
  { from: T.demo, to: l(13) - 0.1, lines: [
    { t: D.up, pr: DB, s: "UPDATE orders SET qty = qty + 1;", cps: 34 }, { t: D.up + 1.15, k: "out", s: "UPDATE 500000" },
    { t: D.cnt + 0.2, pr: DB, s: "SELECT count(*) FROM pg_buffercache", cps: 60 }, { t: D.cnt + 0.85, pr: D2, s: " WHERE isdirty;", cps: 60 },
    { t: D.res, k: "out", s: " count" }, { t: D.res, k: "out", s: "-------" }, { t: D.res + 0.05, k: "out", s: "  9169" }, { t: D.res + 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.up + 1.3, line: 1, col: 7, len: 6 }, { t: D.res + 0.2, line: 6, col: 2, len: 4 }] },
  { from: l(13) - 0.1, to: l(15) - 0.1, lines: [
    { t: w(13, "read") - 0.1, k: "note", s: "# server log, trimmed and wrapped" },
    { t: D.st, k: "out", s: "10:53:31 LOG:  checkpoint starting: time" },
    { t: D.cp, k: "out", s: "10:58:01 LOG:  checkpoint complete:" }, { t: D.cp, k: "out", s: "  wrote 9216 buffers (56.2%), ..." }, { t: D.cp, k: "out", s: "  write=269.874 s, sync=0.001 s," }, { t: D.cp, k: "out", s: "  total=269.879 s; ..." },
  ], marks: [{ t: w(13, "time") - 0.1, line: 1, col: 36, len: 4, color: "#4a5565" }, { t: w(14, "270") - 0.1, line: 4, col: 2, len: 15, color: K.page }] },
  { from: l(15) - 0.1, to: l(16) - 0.1, lines: [
    { t: D.big, pr: DB, s: "CREATE TABLE big AS", cps: 70 }, { t: D.big + 0.35, pr: D2, s: " SELECT g AS id, repeat('x',200) AS pad", cps: 70 }, { t: D.big + 0.95, pr: D2, s: " FROM generate_series(1,6000000) g;", cps: 70 }, { t: w(15, "rows") + 0.2, k: "out", s: "SELECT 6000000" },
    { t: w(15, "This") - 0.1, k: "note", s: "# server log, trimmed and wrapped" },
    { t: D.wal, k: "out", s: "10:59:16 LOG:  checkpoint starting: wal" },
    { t: D.warn - 0.5, k: "out", s: "10:59:19 LOG:  checkpoints are occurring too" }, { t: D.warn - 0.5, k: "out", s: "  frequently (3 seconds apart)" }, { t: D.warn, k: "out", s: "10:59:19 HINT:  Consider increasing the" }, { t: D.warn, k: "out", s: "  configuration parameter \"max_wal_size\"." },
  ], marks: [{ t: D.wal + 0.1, line: 5, col: 36, len: 3, color: K.wal }, { t: w(15, "too") - 0.1, line: 6, col: 41, len: 3, color: K.bad }, { t: w(15, "too") + 0.05, line: 7, col: 2, len: 28, color: K.bad }] },
  { from: l(16) - 0.1, to: 999, lines: [
    { t: l(16) - 0.05, k: "note", s: "# test server, a timer checkpoint is running" },
    { t: D.stop - 0.15, pr: "$ ", s: "pg_ctl stop -m immediate", cps: 70 }, { t: D.stop + 0.35, k: "out", s: "waiting for server to shut down.... done" }, { t: D.stop + 0.4, k: "out", s: "server stopped" },
    { t: D.cd, pr: "$ ", s: "pg_controldata | grep 'REDO location'", cps: 90 }, { t: D.cd + 0.5, k: "out", s: "Latest checkpoint's REDO location:    0/F791838" },
    { t: D.run + 0.1, pr: "$ ", s: "pg_ctl start -l logfile", cps: 90 }, { t: D.run + 0.5, k: "out", s: "waiting for server to start.... done" }, { t: D.run + 0.6, k: "out", s: "server started" },
    { t: D.redo, k: "note", s: "# logfile, trimmed" }, { t: D.redo + 0.1, k: "out", s: "LOG:  redo starts at 0/F791838" },
  ], marks: [{ t: w(16, "previous") - 0.1, line: 5, col: 38, len: 9, color: K.ok }, { t: w(16, "previous") + 0.1, line: 10, col: 21, len: 9, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 }, { t: D.res - 0.4, x: 500, y: 455, s: 1.1, ry: 4 },
  { t: l(13) - 0.2, x: 500, y: 450, s: 1.05, ry: -4 }, { t: w(13, "time") - 0.4, x: 500, y: 455, s: 1.08, ry: 3 }, { t: w(14, "That's") - 0.4, x: 500, y: 465, s: 1.08, ry: -3, rx: 2 },
  { t: l(15) - 0.2, x: 500, y: 450, s: 1.05, ry: 4 }, { t: D.warn - 0.6, x: 500, y: 460, s: 1.08, ry: -3 }, { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 }, { t: w(16, "An") - 0.4, x: 500, y: 468, s: 1.08, ry: -3, rx: 2 },
];
const Took: React.FC = () => {
  const t = useT(), a = w(14, "270") - 0.1, q = p(t, a, 0.5), f = io(t, a + 0.1, 1.2) * 0.8996;
  if (t < a || t > l(15) - 0.05) return null;
  return <Abs x={30} y={712} w={940} h={216} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${K.page}`, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, boxShadow: "0 26px 46px -24px rgba(24,32,48,.35)" }}>
    <Txt x={30} y={22} size={34} weight={720} color={K.page}>writing: 270 s</Txt><Txt x={600} y={22} w={304} align="right" size={34} weight={680} color={K.sub}>timeout: 300 s</Txt>
    <Abs x={30} y={82} w={874} h={46} style={{ background: "#e6e9ee", borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${f * 100}%`, height: "100%", background: K.page }} /></Abs>
    <Txt x={30} y={146} size={36} weight={730} o={p(t, w(14, "ninety") - 0.1)}>90% = checkpoint_completion_target 0.9</Txt>
  </Abs>;
};
const Mid: React.FC = () => {
  const t = useT(), a = l(16), q = p(t, a, 0.5), X1 = 110, X2 = 560, X3 = 780, un = w(16, "unfinished") - 0.1;
  if (t < a) return null;
  return <Abs x={30} y={712} w={940} h={230} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${K.line}`, opacity: q, boxShadow: "0 26px 46px -24px rgba(24,32,48,.35)" }}>
    <Abs x={40} y={118} w={860} h={8} style={{ background: K.line, borderRadius: 9 }} />
    <Abs x={X1} y={118} w={(X3 - X1) * p(t, w(16, "previous") + 0.2, 0.9)} style={{ height: 8, background: K.wal }} />
    {[[X1, "finished", "0/F791838", K.ok, a + 0.1], [X2, "unfinished", "", t > un ? K.bad : K.ink, a + 0.25]].map(([x, s, m, c, at], i) => <React.Fragment key={i}>
      <Abs x={(x as number) - 32} y={90} w={64} h={64} style={{ borderRadius: 99, background: c as string, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, at as number, 0.4)})` }}><Icon n={i && t > un ? "x" : "flag"} size={36} color="#fff" sw={2.4} /></Abs>
      <Txt x={(x as number) - 100} y={34} w={200} align="center" size={30} weight={700} color={c as string}>{i && t < un ? "still writing" : s as string}</Txt>
      {m ? <Txt x={(x as number) - 90} y={166} w={200} align="center" size={27} mono weight={680} color={K.ok} o={p(t, w(16, "previous") - 0.1)}>{m as string}</Txt> : null}
    </React.Fragment>)}
    <Badge x={X3 - 30} y={94} show={pop(t, D.stop, 0.4)} bg={K.bad} icon="bolt" size={32}>crash</Badge>
    <Badge x={216} y={160} show={pop(t, w(16, "previous") + 0.1, 0.4)} bg={K.wal} size={28}>{"← redo starts here"}</Badge>
  </Abs>;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const srv = (t > l(13) - 0.1 && t < l(15) - 0.1);
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={t > l(16) - 0.1 ? "postgres@db1: ~" : srv ? "server log: PostgreSQL 18" : "psql: PostgreSQL 18"} pages={pages} />
      {t < l(13) - 0.1 ? <><Info x={30} w={456} at={w(12, "half")} big="500,000" small="rows changed in one UPDATE" tone={K.ink} bg={K.soft} /><Info x={514} w={456} at={D.res + 0.2} big="9,169" small="dirty pages in memory, 8 kB each" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(13) && t < w(14, "270") - 0.15 ? <Info x={30} w={940} at={w(13, "time") - 0.05} big="time" small="checkpoint_timeout passed: 5 minutes since the last checkpoint started" tone={K.ink} bg={K.soft} /> : null}
      <Took />
      {t > l(15) && t < l(16) - 0.1 ? <><Info x={30} w={456} at={D.wal + 0.1} big="wal" small="the WAL was about to exceed max_wal_size" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={w(15, "too") - 0.05} big="3 seconds" small="between the starts of two checkpoints" tone={K.bad} bg={K.badBg} /></> : null}
      <Mid />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(17, "The", 1) - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.cost} cam={mythCam} labelAt={w(17, "common") - 0.1} rightAt={w(17, "The", 1)}
    wrong={[{ s: "Frequent checkpoints", at: w(17, "frequent") }, { s: "keep data safer.", at: w(17, "keep") }]}
    right={<>The <span style={{ color: K.wal }}>WAL</span> already{"\n"}protects commits.</>}
    lanes={[{ a: "WAL", b: "keeps committed changes", c: "safety", tone: K.wal, at: w(17, "protects") }, { a: "CHECKPOINT", b: "less WAL to replay", c: "speed", tone: K.page, at: w(17, "commits") }]} />
);

// ===== 6. What it costs, and the DBA takeaway =====
const BX = 1120;
const costCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.cost + 0.5, x: 500, y: 485, s: 1.05, ry: 3, d: 2.5 }, { t: l(19) - 0.2, x: 500, y: 500, s: 1.06, ry: -3 }, { t: l(20) - 0.25, x: BX + 500, y: 488, s: 1.05, ry: 3, d: 1.2 }, { t: w(20, "If") - 0.3, x: BX + 500, y: 490, s: 1.07, ry: -3 }, { t: l(21) - 0.3, x: BX + 500, y: 500, s: 1.07, ry: 3 }];
const Cost: React.FC = () => {
  const t = useT();
  if (t < T.cost - 0.05 || t > T.recap + 0.5) return null;
  const first = w(18, "first") - 0.1, whole = w(18, "whole") - 0.35, bars = w(19, "twice") - 0.1, b30 = w(19, "work"), b5 = w(19, "work") + 0.2;
  const req = w(20, "requested") - 0.1, hand = w(20, "hand") - 0.2, up = w(20, "raising") - 0.1, disk = w(21, "disk") - 0.15, longer = w(21, "longer") - 0.1;
  const knob = io(t, up, 0.9);
  const hl = (s: string, at: number, c: string) => <span style={{ background: t > at ? c : "transparent", color: t > at ? "#fff" : undefined, borderRadius: 7, padding: "1px 5px", margin: "0 -5px" }}>{s}</span>;
  const pgAt = fly(t, whole, 0.8, [100, 216], [596, 216], 0), landed = t > whole + 0.8;
  return (
    <World a={T.cost} b={T.recap} cam={costCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Txt x={56} y={36} size={56} weight={770} ls={-2.2} o={p(t, w(18, "frequent") - 0.2)}>Frequent checkpoints cost more</Txt>
        {/* full page image */}
        <Abs x={56} y={136} w={828} h={300} style={{ borderRadius: 32, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, w(18, "After") - 0.2) }}>
          <Txt x={28} y={16} size={28} weight={680} color={K.sub}>page in memory</Txt><Txt x={526} y={16} size={28} weight={680} color={K.wal}>WAL</Txt>
        </Abs>
        <Abs x={100} y={216} w={230} h={180} style={{ borderRadius: 22, background: "#fff", border: `4px solid ${t > first ? K.page : K.line}`, opacity: p(t, w(18, "After") - 0.1), fontFamily: SANS, fontSize: 29, fontWeight: 680, textAlign: "center", paddingTop: 18 }}>8 kB page
          <Abs x={24} y={100} w={174} h={50} style={{ borderRadius: 12, background: K.page, color: "#fff", fontSize: 25, lineHeight: "50px", transform: `scale(${pop(t, first, 0.4)})` }}>1st change</Abs></Abs>
        <Badge x={352} y={176} show={pop(t, w(18, "each") - 0.1, 0.4)} bg={K.ink} icon="flag" size={25}>checkpoint</Badge>
        <Wire pts={[[346, 306], [570, 306]]} draw={p(t, whole - 0.2, 0.6)} color={K.wal} w={6} arrow />
        {t > whole ? <Abs x={pgAt[0]} y={216} w={230} h={180} style={{ borderRadius: 22, background: K.wal, color: "#fff", fontFamily: SANS, fontSize: 32, fontWeight: 720, lineHeight: 1.2, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", boxShadow: landed ? "none" : "0 30px 34px -12px rgba(232,100,12,.5)" }}>the whole<br />page</Abs> : null}
        {/* measured */}
        <Txt x={56} y={466} size={40} weight={740} ls={-1.2} o={p(t, l(19) - 0.1)}>Same work, measured:</Txt>
        <Txt x={56} y={518} size={27} weight={560} color={K.sub} o={p(t, w(19, "same") - 0.1)}>120,000 pgbench transactions in 10 minutes</Txt>
        {[["every 30 s", 1105, "1,105 MB", b30, K.wal, 590], ["every 5 min", 543, "543 MB", b5, K.ok, 758]].map(([n, v, s, at, c, y], i) => { const q = io(t, bars + i * 0.15, 1); return <React.Fragment key={i}>
          <Txt x={56} y={y as number} size={32} weight={690} o={p(t, at as number, 0.3)}>{`checkpoint ${n}`}</Txt>
          <Abs x={56} y={(y as number) + 46} w={828} h={84} style={{ background: K.soft, borderRadius: 20, opacity: p(t, bars - 0.2) }} />
          <Abs x={56} y={(y as number) + 46} w={Math.max(1, 828 * ((v as number) / 1105) * q)} style={{ height: 84, background: c as string, borderRadius: 20, overflow: "hidden", opacity: t > bars ? 1 : 0 }}><Txt x={26} y={16} size={40} mono weight={740} color="#fff" o={p(t, bars + 0.5)}>{s as string}</Txt></Abs>
        </React.Fragment>; })}
        <Txt x={56} y={920} size={26} color={K.sub} o={p(t, bars + 0.4)}>WAL written (pg_stat_wal). PostgreSQL 18, full_page_writes on.</Txt>
      </Card>
      <Card x={BX + 30} y={0} w={940} h={1000}>
        <Badge x={56} y={38} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={30}>DBA takeaway</Badge>
        <Txt x={56} y={108} size={62} weight={770} ls={-2.6} o={p(t, w(20, "check") - 0.1)}>Who starts your checkpoints?</Txt>
        <Abs x={56} y={208} w={828} h={268} style={{ background: K.term, borderRadius: 28, padding: "20px 28px", fontFamily: MONO, fontSize: 28, lineHeight: "44px", color: "#c9d2de", whiteSpace: "pre", opacity: p(t, w(20, "pg_stat_checkpointer") - 0.2) }}><span style={{ color: "#fff" }}>{"SELECT num_timed, num_requested\n  FROM pg_stat_checkpointer;"}</span>{"\n num_timed | "}{hl("num_requested", req, K.wal)}{"\n-----------+---------------\n         0 |             "}{hl("3", req + 0.2, K.wal)}</Abs>
        <Txt x={60} y={486} size={25} color={K.sub} o={p(t, req)}>Our server after the crash test and the big load, trimmed</Txt>
        {[["num_timed", "started by the timer", K.ink, w(20, "pg_stat_checkpointer") + 0.9], ["num_requested", "WAL volume, or by hand", K.wal, req]].map(([a, b, c, at], i) => <Node key={i} x={56 + i * 424} y={540} w={404} h={126} title={a as string} titleSize={32} sub={<span style={{ fontFamily: SANS, fontSize: 28, color: K.sub }}>{b as string}</span>} show={p(t, at as number)} hot={i && t > req && t < up ? 1 : 0} tone={c as string} />)}
        <Abs x={56} y={700} w={828} h={252} style={{ borderRadius: 32, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, hand + 0.2) }}>
          <Txt x={28} y={22} size={36} mono weight={740} color={K.wal}>max_wal_size</Txt>
          <Abs x={330} y={40} w={460} h={14} style={{ background: "#dfe3e9", borderRadius: 9 }} /><Abs x={330} y={40} w={mix(110, 330, knob)} style={{ height: 14, background: K.wal, borderRadius: 9 }} />
          <Abs x={330 + mix(110, 330, knob) - 22} y={25} w={44} h={44} style={{ borderRadius: 99, background: "#fff", border: `6px solid ${K.wal}` }} />
          {[["fewer checkpoints", "check", K.ok, up + 0.7], ["more disk space", "disk", K.ink, disk], ["longer recovery", "clock", K.ink, longer]].map(([s, ic, c, at], i) => { const q = pop(t, at as number, 0.4); return q > 0 ? <Abs key={i} x={24 + i * 262} y={108} w={250} h={116} style={{ background: "#fff", borderRadius: 22, border: `3px solid ${c}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: SANS, fontSize: 25, fontWeight: 690, color: c as string, whiteSpace: "nowrap", transform: `scale(${q})` }}><Icon n={ic as string} size={38} color={c as string} sw={2.2} />{s as string}</Abs> : null; })}
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(23) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Checkpoints, in short"
    rows={[
      { at: w(22, "writes") - 0.1, icon: "pen", a: "Writes dirty pages to disk", b: "spread over time by default", tone: K.page, bg: K.pageBg }, { at: w(22, "recovery") - 0.1, icon: "flag", a: "Sets where recovery starts", b: "at its redo point in the WAL", tone: K.ok, bg: K.okBg },
      { at: w(23, "timer") - 0.1, icon: "clock", a: "The timer or the WAL starts it", b: "checkpoint_timeout, max_wal_size", tone: K.ink, bg: K.soft }, { at: w(23, "Too") - 0.1, icon: "log", a: "Too often is expensive", b: "more page writes, more WAL", tone: K.wal, bg: K.walBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT(), two = w(24, "two") - 0.1, wr = w(24, "write");
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={46} title={[{ s: "Background writer", at: w(24, "background") }, { s: "vs checkpointer", at: w(24, "checkpointer") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      {["bg writer", "checkpointer"].map((s, i) => <Node key={s} x={60 + i * 424} y={350} w={394} h={96} icon={i ? "flag" : "pen"} title={s} titleSize={36} show={p(t, two + i * 0.2)} hot={t > two ? 1 : 0} />)}
      {[0, 1].flatMap((i) => [0, 1, 2, 3].map((j) => { const a = wr + j * 0.14 + i * 0.08, q = p(t, a, 0.2), y = mix(452, 510, io(t, a, 0.5)); return q > 0 ? <Abs key={`${i}${j}`} x={96 + i * 424 + j * 84} y={y} w={70} h={70} style={{ borderRadius: 14, background: K.page, opacity: q }} /> : null; }))}
      <Wire pts={[[60, 596], [878, 596]]} draw={p(t, two + 0.2, 0.7)} color={K.ink} w={6} />
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const b = (t: number, x: number, y: number, d = 0.7, click = false): CurKey => ({ t, scene: "board", x, y, d, click });
const d = (t: number, x: number, y: number, dd = 0.7): CurKey => ({ t, scene: "demo", x, y, d: dd });
const dt = (t: number, line: number, col: number, dd = 0.6): CurKey => ({ t, scene: "demo", ...tp(line, col), d: dd });
const c = (t: number, x: number, y: number, dd = 0.7): CurKey => ({ t, scene: "cost", x, y, d: dd });
const mid = (i: number, y: number): [number, number] => [cellX(i) + 72, y + rowY(i) + 48];
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 930, y: 1060, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one") - 0.1, scene: "title", x: 850, y: 600, d: 0.7 }, { t: w(1, "start") - 0.3, scene: "title", x: 220, y: 780, d: 0.6 }, { t: w(1, "finish") - 0.5, scene: "title", x: 800, y: 790, d: 0.6 },
  b(w(2, "changes") - 0.75, ...mid(10, MY), 0.7, true), b(w(2, "every") - 0.7, ...mid(20, MY)), b(w(2, "WAL") - 0.5, 260, 200), b(w(3, "changed") - 0.4, ...mid(10, MY), 0.6), b(w(3, "isn't") - 0.4, ...mid(10, DY), 0.6), b(w(3, "dirty", 0) - 0.4, 560, 520, 0.5), b(w(3, "Over") + 0.2, 900, 350),
  b(B.crash - 0.6, 720, 560, 0.5, true), b(B.rep, 110, 280), b(B.rep + 0.8, 420, 280, 1.1), b(B.more - 0.1, 560, 290, 1.4), b(B.ck - 0.3, 340, 770),
  b(B.note - 0.6, REDO + 14, 215, 0.6, true), b(B.proc - 0.5, 340, 760), b(B.mark - 0.1, ...mid(22, MY)), b(B.go, 900, 1130, 1), b(B.spread - 0.2, 560, 740), b(B.ninety - 0.3, 740, 748, 0.5), b(B.safe - 0.5, 720, 740), b(B.rec + 0.3, RECX + 40, 230, 0.8), b(B.done - 0.4, 800, 750, 0.6),
  b(B.crash2 - 0.5, 720, 560, 0.5, true), b(B.start2, REDO + 14, 216, 0.7), b(B.not - 0.1, 300, 290),
  b(B.timer - 0.4, 1120 + 440, 280), b(w(11, "minutes"), 1120 + 690, 900, 0.8), b(B.wal - 0.2, 1120 + 900, 270), b(B.mws - 0.2, 1120 + 800, 560), b(B.gb + 0.2, 1120 + 930, 900),
  d(D.up - 0.4, 860, 560), dt(D.res - 0.4, 6, 7), d(l(13), 860, 520), dt(w(13, "time") - 0.6, 1, 41), dt(w(14, "270") - 0.5, 4, 18), d(w(14, "ninety") - 0.4, 840, 830), d(l(15), 880, 520), dt(D.wal - 0.5, 5, 40), dt(w(15, "too") - 0.6, 7, 31), d(l(16) - 0.1, 880, 560, 0.5), dt(D.cd - 0.1, 5, 30), dt(w(16, "previous") - 0.6, 10, 31), d(w(16, "unfinished") - 0.5, 610, 850),
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(17, "The", 1) - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(17, "commits") - 0.4, scene: "myth", x: 890, y: 850 },
  c(w(18, "first") - 0.5, 340, 380), c(w(18, "whole") - 0.3, 860, 400, 0.9), c(b30Cur(), 890, 720), c(w(19, "5") - 0.5, 500, 890), c(w(20, "pg_stat_checkpointer") - 0.3, BX + 820, 330), c(w(20, "requested") - 0.5, BX + 800, 640), c(w(20, "raising") - 0.5, BX + 490, 770, 0.5), c(w(20, "raising") - 0.02, BX + 710, 770, 0.9), c(w(21, "disk") - 0.4, BX + 560, 940), c(w(21, "longer") - 0.4, BX + 830, 940),
  { t: w(22, "writes") - 0.5, scene: "recap", x: 850, y: 320 }, { t: w(22, "recovery") - 0.5, scene: "recap", x: 850, y: 500 }, { t: w(23, "timer") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(23, "Too") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
function b30Cur() { return w(19, "30") - 0.5; }
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, cost: costCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "Why flush pages?" }, { t: l(2) - 0.2, name: "Dirty pages" }, { t: l(4) - 0.2, name: "What if it crashes?" }, { t: l(6) - 0.2, name: "One checkpoint, step by step" }, { t: l(10) - 0.2, name: "Crash after a checkpoint" }, { t: l(11) - 0.2, name: "What starts it" },
  { t: T.demo, name: "Proof in the server log" }, { t: l(16) - 0.1, name: "Crash in the middle" }, { t: T.myth, name: "Common mistake" }, { t: T.cost, name: "What it costs" }, { t: l(20) - 0.2, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, B.tr, T.demo, T.myth, T.cost, l(20) - 0.2, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3].map((i) => w(0, "flush") - 0.2 + i * 0.2), ...EV.map(([, e]) => e), B.note, B.ck, B.timer, B.wal, B.safe, w(18, "first"), w(21, "disk"), w(21, "longer"), w(22, "writes"), w(22, "recovery"), w(23, "timer"), w(23, "Too"), w(24, "send")),
  ...at("land", ...FL.map((f) => f + DN), B.recLand, w(18, "whole") + 0.45, D.run + 0.6),
  ...at("chime", B.done),
];

export const META: Meta = { ep: 45, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep045: React.FC = () => (
  <Studio ep={45} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Cost /><Recap /><Outro />
  </Studio>
);
