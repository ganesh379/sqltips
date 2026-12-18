// Episode 46: Background writer vs checkpointer. The board follows dirty pages in shared buffers and
// asks who writes each one to disk: the checkpointer (for recovery), the background writer (so queries
// find clean buffers) or the query's own backend (when nobody did it in time).
// Colours: blue = dirty page, green = clean / on disk, ink = checkpointer, orange = background writer,
// red = a query that has to write and wait. Every number below is real output from PostgreSQL 18.7.
import React from "react";
import words from "../../episodes/ep046/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 179.8;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(12) - 0.25, myth: l(18) - 0.2, tip: l(20) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };
const BG = K.wal, BGBG = K.walBg; // orange = the background writer in this episode

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, ry: 2, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "two", 1) - 0.4} cmd="SELECT * FROM pg_stat_io;"
    lines={[[{ s: "Two background", at: w(0, "Two", 0) }], [{ s: "processes,", at: w(0, "processes") }], [{ s: "two different", at: w(0, "two", 1) }], [{ s: "jobs.", at: w(0, "jobs"), tone: BG }]]}
    parts={[{ icon: "mem", name: "buffers", tone: K.page }, { icon: "flag", name: "checkpointer" }, { icon: "pen", name: "bg writer", tone: BG }, { icon: "disk", name: "data files" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={46} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Background writer", "vs checkpointer"]} titleAt={w(1, "PostgreSQL") - 0.25} lineY={592} lineAt={w(1, "one")} travelAt={w(1, "who") - 0.1}
    stops={[{ icon: "pen", name: "dirty page", at: w(1, "dirty"), tone: K.page }, { icon: "cpu", name: "who?", at: w(1, "who") }, { icon: "disk", name: "disk", at: w(1, "writes"), tone: K.ok }]} />
);

// ===== 3. The living diagram =====
const B = {
  sb: w(2, "shared") - 0.2, chg: w(2, "change"), dirty: w(2, "dirty") - 0.1, until: w(2, "until"), files: w(2, "data") - 0.2,
  ck: w(3, "checkpointer") - 0.25, each: w(3, "each") - 0.1, cw: w(3, "writes") - 0.05, sync: w(3, "syncs") - 0.1,
  crash: w(4, "crash") - 0.1, redo: w(4, "redo") - 0.1,
  need: w(5, "needs") - 0.1, mem: w(5, "memory") - 0.1, every: w(5, "every") - 0.1, use: w(5, "use") - 0.1,
  pick: w(6, "picks") - 0.15, dty: w(6, "dirty") - 0.1, first: w(6, "written") - 0.1,
  nobody: w(7, "nobody") - 0.1, proc: w(7, "process") - 0.1, bw: w(7, "writes") - 0.05, wait: w(7, "waits") - 0.1,
  bg: w(8, "background") - 0.25, prev: w(8, "prevent") - 0.1, rounds: w(8, "rounds") - 0.1, sleep: w(8, "sleeping") - 0.1,
  r1: w(9, "writes") - 0.1, mark: w(9, "marks") - 0.1, ready: w(9, "ready") - 0.1,
  most: w(10, "most") - 0.1, based: w(10, "based") - 0.1,
  s1: w(11, "checkpointer") - 0.1, s2: w(11, "background") - 0.1, dont: w(11, "don't") - 0.3,
};
// shared buffers: 3 rows x 8 cells
const GX = 58, GDX = 112, GW = 100, GH = 82, GY = 300, GDY = 96;
const cx = (i: number) => GX + (i % 8) * GDX, cy = (i: number) => GY + Math.floor(i / 8) * GDY;
const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
const OUR = 10; // the page we follow
const D1 = [3, 10, 17, 6, 20, 13, 1, 22, 8, 15]; // dirtied in line 2
const D1T = spread(B.chg, w(2, "dirty") + 0.15, D1.length);
const CKT = spread(B.cw, w(3, "then") - 0.6, D1.length); // checkpointer writes them, line 3
const D2 = [13, 4, 20, 1, 9, 22, 18, 11, OUR]; // dirtied again before line 5
const D2T = spread(l(5) - 0.9, B.mem, D2.length);
const VIC = 13; // the buffer PostgreSQL picks to reuse in line 6
const BGW = [20, 1, 22]; // written by the background writer in line 9
const BGT = spread(B.r1, B.mark - 0.2, BGW.length);
const DN = 0.7; // flight time memory -> disk
const DISKY = 880;
const newIn = B.wait + 0.15; // the needed page arrives in the reused buffer
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 330, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.6, x: 500, y: 380, s: 1.06, ry: -2, d: 2 },
  { t: B.files - 0.4, x: 500, y: 560, s: 0.9, ry: 2 },
  { t: B.ck - 0.5, x: 500, y: 590, s: 0.88, ry: -3 },
  { t: B.crash - 0.3, x: 500, y: 600, s: 0.9, ry: 3, rx: 2 },
  { t: B.need - 0.5, x: 500, y: 590, s: 0.89, ry: -3 },
  { t: B.pick - 0.4, x: 500, y: 560, s: 0.92, ry: 3 },
  { t: B.proc - 0.6, x: 500, y: 570, s: 0.89, ry: -2 },
  { t: B.bg - 0.6, x: 520, y: 360, s: 1.04, ry: 3 },
  { t: B.r1 - 0.5, x: 500, y: 590, s: 0.88, ry: -3, rx: 2 },
  { t: B.most - 0.4, x: 500, y: 330, s: 1.05, ry: 3 },
  { t: B.s1 - 0.5, x: 500, y: 590, s: 0.88, ry: -2, rx: 3 },
];
type St = "clean" | "dirty";
const stateAt = (i: number, t: number): St => {
  let s: St = "clean";
  const ev: [number, St][] = [];
  D1.forEach((x, k) => { if (x === i) ev.push([D1T[k], "dirty"], [CKT[k], "clean"]); });
  D2.forEach((x, k) => { if (x === i) ev.push([D2T[k], "dirty"]); });
  if (i === VIC) ev.push([B.bw, "clean"]);
  BGW.forEach((x, k) => { if (x === i) ev.push([BGT[k], "clean"]); });
  ev.sort((a, b) => a[0] - b[0]).forEach(([at, v]) => { if (t >= at) s = v; });
  return s;
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const inM = p(t, T.board + 0.2, 0.6), inD = p(t, B.files - 0.2, 0.6);
  const nDirty = Array.from({ length: 24 }, (_, i) => i).filter((i) => stateAt(i, t) === "dirty").length;
  const ckQ = p(t, B.ck, 0.5), bgQ = p(t, B.bg, 0.5);
  const ckN = CKT.filter((x) => t > x + DN).length, qN = t > B.bw + DN ? 1 : 0, bgN = BGT.filter((x) => t > x + DN).length;
  const waiting = t > B.proc && t < B.wait + 1.0, waited = t >= B.wait + 1.0 && t < B.bg;
  const fullQ = on(t, B.every, B.bg - 0.3);
  const fast = B.dont; // line 11: a page goes straight into a clean buffer
  const tick = (x: number) => (x - B.sleep) % 1.1; // drawn round rhythm (not to scale)
  const sync = on(t, B.sync, B.crash - 0.2);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1180} />
      {/* ---- actors on top: the query and the background writer ---- */}
      <Node x={40} y={40} w={440} h={150} icon="client" title="your query" sub="client backend" show={p(t, T.board + 0.3)} hot={waiting ? 1 : on(t, B.need, B.pick)} tone={waiting ? K.bad : K.ink}>
        <Txt x={24} y={104} size={27} weight={700} color={waiting ? K.bad : waited ? K.sub : K.page} o={p(t, B.chg - 0.2)}>{waiting ? (t < B.bw ? "has to write first ..." : "waiting ...") : waited ? "waited for a write" : t > B.need && t < B.bg ? "needs a page from disk" : t > fast ? "got a clean buffer" : "changes pages"}</Txt>
      </Node>
      <Node x={520} y={40} w={440} h={150} icon="pen" title="background writer" sub="bgwriter" show={bgQ} hot={on(t, B.bg, B.s1 + 2)} tone={BG}>
        {t > B.sleep ? <Abs x={350} y={60} w={68} h={68} style={{ borderRadius: 99, border: `6px solid ${tick(t) < 0.35 ? BG : "#e6e9ee"}`, opacity: p(t, B.sleep, 0.3), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 19, fontWeight: 700, color: tick(t) < 0.35 ? BG : K.sub }}>{tick(t) < 0.35 ? "write" : "zzz"}</Abs> : null}
        <Txt x={24} y={104} size={27} weight={700} color={BG} o={p(t, B.sleep)}>{t > B.most ? "max 100 per round" : "sleeps 200 ms"}</Txt>
      </Node>
      {t > B.based ? <Txt x={544} y={200} size={26} weight={650} color={K.sub} o={p(t, B.based, 0.4) * (1 - p(t, B.s1 - 0.3, 0.3))}>how many? recent need x 2.0</Txt> : null}
      {/* ---- shared buffers ---- */}
      <Abs x={30} y={232} w={940} h={330} style={{ borderRadius: 34, background: K.soft, border: `${fullQ > 0.5 ? 5 : 3}px solid ${fullQ > 0.5 ? K.ink : K.line}`, opacity: inM, transform: `translateY(${(1 - inM) * 50}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "12px 24px", fontFamily: SANS, fontSize: 30, fontWeight: 690, letterSpacing: -0.6, whiteSpace: "nowrap" }}><Icon n="mem" size={36} />Memory<span style={{ fontFamily: MONO, fontSize: 25, fontWeight: 560, color: K.sub }}>shared_buffers</span>
          <span style={{ marginLeft: "auto", fontSize: 27, letterSpacing: 0, color: fullQ > 0.5 ? K.ink : K.page, opacity: p(t, B.dirty) }}>{fullQ > 0.5 ? "free buffers: 0" : `dirty: ${nDirty}`}</span></div>
      </Abs>
      {Array.from({ length: 24 }, (_, i) => {
        const s = stateAt(i, t), our = i === OUR && t > B.dirty && t < l(5), vic = i === VIC && t > B.pick && t < B.bg;
        const ring = (our ? 1 : 0) || (vic ? 1 : 0), chip = BGW.includes(i) && t > B.ready && t < B.s1 + 1.5;
        const got = i === VIC && t > newIn + 0.6 && t < B.bg + 3, gotFast = i === 20 && t > fast + 0.6;
        const bgDone = BGW.includes(i) && t > BGT[BGW.indexOf(i)] && t < B.s1 + 1.5;
        return <Abs key={i} x={cx(i)} y={cy(i)} w={GW} h={GH} style={{ borderRadius: 16, background: s === "dirty" ? K.page : "#fff", border: `${ring || chip ? 6 : 3}px solid ${ring ? (vic && t > B.proc ? K.bad : K.ink) : chip ? K.ok : s === "dirty" ? K.page : fullQ > 0.5 ? "#9aa3af" : K.line}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: inM * (t > B.pick && t < B.bg && !vic ? 0.55 : 1), transform: `scale(${p(t, T.board + 0.3 + i * 0.02, 0.4)})` }}>
          {s === "dirty" ? <Icon n="pen" size={34} color="#fff" sw={2.2} /> : bgDone ? <Icon n="check" size={38} color={K.ok} sw={3} /> : got || gotFast ? <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 700, color: K.ink }}>new</span> : null}
        </Abs>;
      })}
      {t > B.dirty && t < l(3) ? <Badge x={cx(OUR) + 10} y={cy(OUR) - 54} show={pop(t, B.dirty, 0.4)} bg={K.page} icon="pen" size={27}>dirty: changed, not on disk</Badge> : null}
      {t > B.pick && t < B.bw ? <Badge x={cx(VIC) - 130} y={cy(VIC) + 92} show={pop(t, B.pick, 0.4)} bg={t > B.dty ? K.page : K.ink} size={27}>{t > B.first ? "dirty: write it out first" : t > B.dty ? "it's dirty" : "reuse this buffer"}</Badge> : null}
      {chipLabel(t)}
      {/* ---- middle band: the checkpointer ---- */}
      <Node x={40} y={600} w={440} h={150} icon="flag" title="checkpointer" sub="at each checkpoint" show={ckQ} hot={on(t, B.ck, B.crash + 3) || on(t, B.s1, B.s2)} tone={K.ink} dim={on(t, B.need, B.s1 - 0.2) * 0.8}>
        <Txt x={24} y={104} size={27} weight={700} color={t > B.sync && t < B.need ? K.ok : K.sub} o={p(t, B.each)}>{t > B.crash && t < B.need ? "job: crash recovery" : t > B.sync ? "writes all dirty pages, syncs" : "writes every dirty page"}</Txt>
      </Node>
      {t > B.redo && t < B.need ? <Badge x={520} y={660} show={pop(t, B.redo, 0.4) * (1 - p(t, B.need - 0.3, 0.3))} bg={K.ink} icon="flag" size={28}>recovery starts at its redo point</Badge> : null}
      {t > B.s1 ? <Badge x={60} y={764} show={pop(t, B.s1, 0.4)} bg={K.ink} size={28}>writes for recovery</Badge> : null}
      {t > B.s2 ? <Badge x={544} y={198} show={pop(t, B.s2, 0.4)} bg={BG} size={27}>so queries don't write</Badge> : null}
      {/* ---- data files ---- */}
      <Abs x={30} y={810} w={940} h={340} style={{ borderRadius: 34, background: sync > 0.5 ? "#f1faf5" : K.soft, border: `${sync > 0.5 ? 5 : 3}px solid ${sync > 0.5 ? K.ok : K.line}`, opacity: inD, transform: `translateY(${(1 - inD) * 50}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "14px 24px", fontFamily: SANS, fontSize: 30, fontWeight: 690, letterSpacing: -0.6, whiteSpace: "nowrap" }}><Icon n="disk" size={36} />Data files<span style={{ fontSize: 26, fontWeight: 540, color: K.sub, letterSpacing: 0 }}>on disk</span>
          {sync > 0.02 ? <span style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center", color: K.ok, fontSize: 27, opacity: sync }}><Icon n="check" size={30} color={K.ok} sw={3} />files synced</span> : null}</div>
        <Txt x={28} y={80} size={26} weight={650} color={K.sub} o={p(t, B.cw + 0.5)}>pages written, by who:</Txt>
        {[["checkpointer", ckN, K.ink, B.cw + 0.5], ["your query (client backend)", qN, K.bad, B.bw + DN], ["background writer", bgN, BG, BGT[0] + DN]].map(([n, v, c, at], i) => { const q = p(t, at as number, 0.4); return q <= 0 ? null : <Abs key={i} x={28} y={126 + i * 62} w={880} h={52} style={{ opacity: q, display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontSize: 28, fontWeight: 680, whiteSpace: "nowrap" }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: c as string, flex: "none" }} /><span style={{ width: 420 }}>{n as string}</span>
          {Array.from({ length: v as number }, (_, k) => <span key={k} style={{ width: 26, height: 34, borderRadius: 6, background: c as string, flex: "none" }} />)}
          <span style={{ fontFamily: MONO, color: c as string }}>{v as number}</span></Abs>; })}
      </Abs>
      {t > B.until && t < l(3) ? <Badge x={cx(OUR) - 40} y={DISKY + 220} show={pop(t, B.files, 0.4)} bg={K.ink} size={27}>still the old version here</Badge> : null}
      {/* the page the query needs, waiting at the disk */}
      {t > B.need && t < newIn + 0.7 ? (() => { const a: [number, number] = t < newIn ? [840, 1060] : fly(t, newIn, 0.6, [840, 1060], [cx(VIC), cy(VIC)], 40); return <Abs x={a[0]} y={a[1]} w={GW} h={GH} style={{ borderRadius: 16, background: "#fff", border: `4px dashed ${K.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 24, fontWeight: 700, opacity: p(t, B.need, 0.3) * inD }}>new</Abs>; })() : null}
      {t > B.need && t < B.every ? <Txt x={480} y={1082} w={340} align="right" size={26} weight={680} o={p(t, B.need)}>{t > B.mem ? "not in memory yet →" : "the page it needs →"}</Txt> : null}
      {t > fast - 0.1 && t < fast + 0.7 ? (() => { const a = fly(t, fast, 0.6, [840, 1060], [cx(20), cy(20)], 40); return <Abs x={a[0]} y={a[1]} w={GW} h={GH} style={{ borderRadius: 16, background: "#fff", border: `4px solid ${K.ok}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 24, fontWeight: 700 }}>new</Abs>; })() : null}
      {/* flights to disk */}
      {D1.map((i, k) => { const f = CKT[k]; if (t < f || t > f + DN) return null; const a = fly(t, f, DN, [cx(i), cy(i)], [cx(i), DISKY + 40], 0); return <Fly key={`c${k}`} x={a[0]} y={a[1]} c={K.page} />; })}
      {t > B.bw && t < B.bw + DN ? (() => { const a = fly(t, B.bw, DN, [cx(VIC), cy(VIC)], [cx(VIC), DISKY + 40], 0); return <Fly x={a[0]} y={a[1]} c={K.page} edge={K.bad} />; })() : null}
      {BGW.map((i, k) => { const f = BGT[k]; if (t < f || t > f + DN) return null; const a = fly(t, f, DN, [cx(i), cy(i)], [cx(i), DISKY + 40], 0); return <Fly key={`b${k}`} x={a[0]} y={a[1]} c={K.page} edge={BG} />; })}
      {t > B.proc && t < B.wait + 1 ? <Badge x={520} y={90} show={pop(t, B.proc, 0.4) * (1 - p(t, B.wait + 0.8, 0.2))} bg={K.bad} icon="clock" size={28}>{t > B.wait ? "the query waits" : "the query writes it itself"}</Badge> : null}
      {t > B.nobody && t < B.proc ? <Txt x={500} y={204} size={27} weight={680} color={K.sub} o={p(t, B.nobody)}>nobody wrote it in advance ...</Txt> : null}
    </World>
  );
};
const Fly: React.FC<{ x: number; y: number; c: string; edge?: string }> = ({ x, y, c, edge }) => <Abs x={x} y={y} w={GW} h={GH} style={{ borderRadius: 16, background: c, border: edge ? `5px solid ${edge}` : undefined, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 34px -12px rgba(33,96,232,.55)" }}><Icon n="pen" size={34} color="#fff" sw={2.2} /></Abs>;
function chipLabel(t: number) {
  if (t < B.ready || t > B.most) return null;
  return <Badge x={cx(1) - 20} y={cy(1) - 52} show={pop(t, B.ready, 0.4) * (1 - p(t, B.most - 0.2, 0.2))} bg={K.ok} icon="check" size={27}>clean, ready to reuse</Badge>;
}

// ===== 4. Proof =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2P = "appdb-# ";
const Q = (t: number, cps = 70): { t: number; pr: string; s: string; cps: number }[] => [
  { t, pr: DB, s: "SELECT backend_type, writes", cps }, { t: t + 0.4, pr: D2P, s: "  FROM pg_stat_io", cps }, { t: t + 0.7, pr: D2P, s: " WHERE object = 'relation'", cps },
  { t: t + 1.1, pr: D2P, s: "   AND context = 'normal' AND writes > 0", cps }, { t: t + 1.7, pr: D2P, s: " ORDER BY writes DESC;", cps },
];
const D = {
  q1: w(12, "prove") - 0.1, r1: w(12, "both") - 0.2,
  setup: w(13, "ran") - 0.1, q2: w(13, "default") - 0.3, r2: w(14, "checkpointer") - 0.2, none: w(14, "Nobody") - 0.1,
  q3: l(15) - 0.05, r3: w(15, "client") - 0.2,
  q4: l(16) + 0.05, r4: w(16, "37000") - 0.25, lim: w(16, "limit") - 0.1,
  off: w(17, "bgwriter_lru_maxpages") - 0.3, r5: w(17, "client") - 0.3, more: w(17, "more") - 0.1,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(13) - 0.1, lines: [
    { t: D.q1, pr: DB, s: "SELECT pid, backend_type", cps: 60 }, { t: D.q1 + 0.45, pr: D2P, s: "  FROM pg_stat_activity", cps: 60 }, { t: D.q1 + 0.85, pr: D2P, s: " WHERE backend_type IN", cps: 60 }, { t: D.q1 + 1.25, pr: D2P, s: "  ('background writer', 'checkpointer');", cps: 60 },
    { t: D.r1, k: "out", s: " pid  |   backend_type" }, { t: D.r1, k: "out", s: "------+-------------------" }, { t: D.r1 + 0.1, k: "out", s: " 2774 | checkpointer" }, { t: D.r1 + 0.2, k: "out", s: " 2775 | background writer" }, { t: D.r1 + 0.2, k: "out", s: "(2 rows)" },
  ], marks: [{ t: D.r1 + 0.3, line: 6, col: 8, len: 12, color: "#4a5565" }, { t: D.r1 + 0.5, line: 7, col: 8, len: 17, color: BG }] },
  { from: l(13) - 0.1, to: l(15) - 0.1, lines: [
    { t: D.setup, k: "note", s: "# after pgbench on smalldb (105 MB):" },
    ...Q(D.q2),
    { t: D.r2, k: "out", s: " backend_type | writes" }, { t: D.r2, k: "out", s: "--------------+--------" }, { t: D.r2 + 0.05, k: "out", s: " checkpointer |  16295" }, { t: D.r2 + 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "16000") - 0.1, line: 8, col: 16, len: 6, color: "#4a5565" }] },
  { from: l(15) - 0.1, to: l(16) - 0.05, lines: [
    ...Q(D.q3, 110),
    { t: D.r3, k: "out", s: "   backend_type    | writes" }, { t: D.r3, k: "out", s: "-------------------+--------" }, { t: D.r3 + 0.05, k: "out", s: " client backend    | 348111" }, { t: D.r3 + 0.1, k: "out", s: " background writer |  37207" }, { t: D.r3 + 0.15, k: "out", s: " checkpointer      |   1525" }, { t: D.r3 + 0.2, k: "out", s: " autovacuum worker |    264" }, { t: D.r3 + 0.2, k: "out", s: "(4 rows)" },
  ], marks: [{ t: w(15, "themselves") - 0.2, line: 7, col: 1, len: 26, color: K.bad }] },
  { from: l(16) - 0.05, to: l(17) - 0.1, lines: [
    { t: D.q4, pr: DB, s: "SELECT buffers_clean, maxwritten_clean", cps: 80 }, { t: D.q4 + 0.55, pr: D2P, s: "  FROM pg_stat_bgwriter;", cps: 80 },
    { t: D.r4, k: "out", s: " buffers_clean | maxwritten_clean" }, { t: D.r4, k: "out", s: "---------------+------------------" }, { t: D.r4 + 0.05, k: "out", s: "         37207 |              372" }, { t: D.r4 + 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.r4 + 0.3, line: 4, col: 9, len: 5, color: BG }, { t: D.lim, line: 4, col: 30, len: 3, color: K.bad }] },
  { from: l(17) - 0.1, to: 999, lines: [
    { t: D.off, pr: DB, s: "ALTER SYSTEM", cps: 70 }, { t: D.off + 0.3, pr: D2P, s: "  SET bgwriter_lru_maxpages = 0;", cps: 70 }, { t: D.off + 0.9, k: "out", s: "ALTER SYSTEM" },
    { t: D.off + 1.0, pr: DB, s: "SELECT pg_reload_conf();", cps: 80 }, { t: D.off + 1.4, k: "out", s: " pg_reload_conf" }, { t: D.off + 1.4, k: "out", s: "----------------" }, { t: D.off + 1.45, k: "out", s: " t" }, { t: D.off + 1.45, k: "out", s: "(1 row)" },
    { t: D.r5 - 0.4, k: "note", s: "# same pgbench run, same query, first row:" },
    { t: D.r5, k: "out", s: "   backend_type    | writes" }, { t: D.r5, k: "out", s: "-------------------+--------" }, { t: D.r5 + 0.05, k: "out", s: " client backend    | 354761" },
  ], marks: [{ t: D.off + 0.6, line: 1, col: 14, len: 21, color: BG }, { t: D.more, line: 11, col: 1, len: 26, color: K.bad }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 }, { t: D.r1 - 0.3, x: 500, y: 455, s: 1.09, ry: 4 },
  { t: l(13) - 0.2, x: 500, y: 460, s: 1.05, ry: -4 }, { t: D.r2 - 0.4, x: 500, y: 470, s: 1.07, ry: 3 }, { t: l(15) - 0.2, x: 500, y: 465, s: 1.05, ry: -3, rx: 2 },
  { t: l(16) - 0.2, x: 500, y: 460, s: 1.07, ry: 4 }, { t: l(17) - 0.2, x: 500, y: 465, s: 1.05, ry: -4 }, { t: D.r5 - 0.3, x: 500, y: 470, s: 1.07, ry: 3, rx: 2 },
];
// who wrote the pages: one chart for all three runs, same scale
const RUNS = [
  { name: "105 MB database (fits)", at: D.r2, v: [16295, 0, 0] },
  { name: "635 MB database", at: D.r3, v: [1525, 37207, 348111] },
  { name: "635 MB, background writer off", at: D.r5, v: [953, 0, 354761] },
];
const Who: React.FC = () => {
  const t = useT();
  if (t < l(13)) return null;
  let ri = 0; RUNS.forEach((r, i) => { if (t > r.at - 0.1) ri = i; });
  const r = RUNS[ri], prev = RUNS[Math.max(0, ri - 1)], q = ri === 0 && t < r.at ? 0 : io(t, r.at, 0.9), MAX = 360000;
  const show = p(t, l(13), 0.5);
  const rows: [string, string][] = [["checkpointer", K.ink], ["background writer", BG], ["client backend", K.bad]];
  return <Abs x={30} y={700} w={940} h={300} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${K.line}`, opacity: show, transform: `translateY(${(1 - show) * 30}px)`, boxShadow: "0 26px 46px -24px rgba(24,32,48,.35)" }}>
    <Txt x={30} y={18} size={30} weight={720}>Pages written</Txt>
    <Txt x={260} y={22} w={650} align="right" size={26} weight={620} color={K.sub}>{t < D.r2 - 0.1 ? "8 clients, 400,000 transactions, 128 MB" : r.name}</Txt>
    {rows.map(([n, c], i) => { const v = ri === 0 ? r.v[i] * q : mix(prev.v[i], r.v[i], q); return <React.Fragment key={n}>
      <Txt x={30} y={78 + i * 72} size={27} weight={680} color={c}>{n}</Txt>
      <Abs x={300} y={74 + i * 72} w={420} h={46} style={{ background: K.soft, borderRadius: 12 }} />
      <Abs x={300} y={74 + i * 72} w={Math.max(v > 0 ? 6 : 0, 420 * (v / MAX))} h={46} style={{ background: c, borderRadius: 12 }} />
      <Txt x={730} y={78 + i * 72} w={180} align="right" size={30} mono weight={720} color={c} o={t > r.at ? 1 : 0}>{Math.round(t < r.at ? 0 : r.v[i]).toLocaleString("en-US")}</Txt>
    </React.Fragment>; })}
  </Abs>;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      {t < l(13) - 0.1 ? <><Info x={30} w={456} at={D.r1 + 0.1} big="checkpointer" small="its own process" tone={K.ink} bg={K.soft} /><Info x={514} w={456} at={D.r1 + 0.35} big="background writer" small="a separate process" tone={BG} bg={BGBG} /></> : null}
      <Who />
      {t > D.setup && t < D.r2 ? <Txt x={40} y={1018} size={25} weight={600} color={K.sub} o={p(t, D.setup + 0.3)}>Test server: checkpoint_timeout = 30s (test only)</Txt> : null}
      {t > D.none && t < l(15) - 0.1 ? <Badge x={40} y={1016} show={pop(t, D.none, 0.4)} bg={K.ink} size={28}>nobody else wrote a page</Badge> : null}
      {t > D.lim && t < l(17) - 0.1 ? <Badge x={40} y={1016} show={pop(t, D.lim, 0.4)} bg={BG} size={28}>maxwritten_clean 372: rounds stopped at the limit</Badge> : null}
      {t > D.more ? <Badge x={40} y={1016} show={pop(t, D.more, 0.4)} bg={K.bad} size={28}>client backends: 348,111 → 354,761</Badge> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: l(19) - 0.3, x: 500, y: 500, s: 1.06, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "Common") - 0.1} rightAt={w(18, "changed") - 0.1}
    wrong={[{ s: "The background writer", at: w(18, "background") }, { s: "runs checkpoints.", at: w(18, "runs") }]}
    right={<>Separate since{"\n"}PostgreSQL 9.2</>}
    lanes={[{ a: "9.2", b: "the checkpointer", c: "its own process", tone: K.ink, at: w(18, "own") - 0.1 }, { a: "17", b: "backend writes", c: "pg_stat_io", tone: BG, at: w(19, "pg_stat_io") - 0.2 }]} />
);

// ===== 6. DBA takeaway and the trade-off =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 485, s: 1.05, ry: 3, d: 2.5 }, { t: w(20, "consider") - 0.3, x: 500, y: 520, s: 1.05, ry: -3 }, { t: l(21) - 0.2, x: 500, y: 490, s: 0.94, ry: 3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const c1 = w(20, "pg_stat_io") - 0.2, c2 = w(20, "maxwritten_clean") - 0.2, k1 = w(20, "more") - 0.1, k2 = w(20, "busier") - 0.1;
  const tr = l(21), add = w(21, "adds") - 0.1, sev = w(21, "several") - 0.2, btw = w(21, "between") - 0.2;
  const X0 = 110, X1 = 700, wr = [0.25, 0.5, 0.75];
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1130}>
        <Badge x={56} y={40} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={30}>DBA takeaway</Badge>
        <Txt x={56} y={110} size={54} weight={770} ls={-2.2} o={p(t, w(20, "client") - 0.2)}>Do queries write pages?</Txt>
        {[["pg_stat_io", "client backend writes (normal)", "348,111", K.bad, c1], ["pg_stat_bgwriter", "maxwritten_clean growing", "372", BG, c2]].map(([a, b, v, c, at], i) => { const q = p(t, at as number, 0.45); return <Abs key={i} x={56} y={210 + i * 132} w={828} h={112} style={{ borderRadius: 26, border: `3px solid ${c}`, background: "#fff", opacity: q, transform: `translateY(${(1 - q) * 24}px)`, padding: "14px 24px" }}>
          <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 720, color: c as string }}>{a as string}</div>
          <div style={{ fontFamily: SANS, fontSize: 27, fontWeight: 600, color: K.sub, marginTop: 6, whiteSpace: "nowrap" }}>{b as string}<span style={{ color: c as string, fontFamily: MONO, fontWeight: 720 }}>{`   our test: ${v}`}</span></div>
        </Abs>; })}
        <Txt x={56} y={484} size={30} weight={700} o={p(t, w(20, "consider") - 0.1)}>Then consider:</Txt>
        {[["mem", "more shared_buffers", "less data has to be evicted", K.page, k1], ["pen", "busier background writer", "bgwriter_lru_* settings", BG, k2]].map(([ic, a, b, c, at], i) => { const q = pop(t, at as number, 0.45); return q <= 0 ? null : <Abs key={i} x={56 + i * 424} y={530} w={404} h={150} style={{ borderRadius: 24, background: "#fff", border: `3px solid ${c}`, padding: "16px 20px", transform: `scale(${mix(0.8, 1, q)})`, opacity: Math.min(1, q * 2) }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: SANS, fontSize: 26, fontWeight: 720, whiteSpace: "nowrap" }}><Icon n={ic as string} size={34} color={c as string} />{a as string}</div>
          <div style={{ fontFamily: MONO, fontSize: 21, color: K.sub, marginTop: 14, whiteSpace: "nowrap" }}>{b as string}</div>
        </Abs>; })}
        {/* the trade-off */}
        <Abs x={56} y={716} w={828} h={380} style={{ borderRadius: 30, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, tr - 0.1) }}>
          <Txt x={28} y={20} size={34} weight={740}>The trade-off: more I/O</Txt>
          <Txt x={28} y={70} size={26} weight={600} color={K.sub} o={p(t, sev)}>one page, changed again and again</Txt>
          <Wire pts={[[X0 - 40, 230], [X1 + 40, 230]]} draw={p(t, tr, 0.6)} color={K.faint} w={4} />
          {[X0, X1].map((x, i) => <React.Fragment key={i}><Abs x={x - 26} y={204} w={52} h={52} style={{ borderRadius: 99, background: K.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, btw + i * 0.15, 0.4)})` }}><Icon n="flag" size={30} color="#fff" sw={2.3} /></Abs><Txt x={x - 90} y={262} w={180} align="center" size={23} weight={650} o={p(t, btw + i * 0.15)}>checkpoint</Txt></React.Fragment>)}
          {wr.map((f, i) => { const at = add + i * 0.3, q = pop(t, at, 0.4), x = mix(X0, X1, f); return q <= 0 ? null : <React.Fragment key={i}>
            <Abs x={x - 34} y={126} w={68} h={60} style={{ borderRadius: 12, background: K.page, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}><Icon n="pen" size={30} color="#fff" sw={2.2} /></Abs>
            <Wire pts={[[x, 190], [x, 222]]} draw={p(t, at + 0.15, 0.3)} color={BG} w={6} arrow />
          </React.Fragment>; })}
          <Badge x={250} y={310} show={pop(t, sev + 0.3, 0.4)} bg={BG} size={27}>written 3 times in one interval</Badge>
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(23) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Two writers, two jobs"
    rows={[
      { at: w(22, "checkpointer") - 0.1, icon: "flag", a: "Checkpointer", b: "writes all dirty pages, for recovery", tone: K.ink, bg: K.soft },
      { at: w(22, "background") - 0.1, icon: "pen", a: "Background writer", b: "keeps clean buffers ready", tone: BG, bg: BGBG },
      { at: w(23, "pg_stat_io") - 0.1, icon: "log", a: "pg_stat_io", b: "shows who really did the writing", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT(), torn = w(24, "torn") - 0.1, q = io(t, torn, 0.6);
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={47} title={[{ s: "Full page writes", at: w(24, "full") }, { s: "and torn pages", at: w(24, "torn") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      <Abs x={60} y={350} w={818} h={240} style={{ opacity: p(t, w(24, "page", 0) - 0.2) }}>
        <Abs x={0} y={30} w={360} h={90} style={{ borderRadius: 18, background: K.pageBg, border: `3px solid ${K.page}`, fontFamily: SANS, fontSize: 30, fontWeight: 700, color: K.page, display: "flex", alignItems: "center", justifyContent: "center" }}>8 kB page</Abs>
        <Abs x={440} y={30 - q * 14} w={180} h={90} style={{ borderRadius: "18px 0 0 18px", background: K.page, transform: `rotate(${-q * 4}deg)` }} />
        <Abs x={624 + q * 16} y={30 + q * 18} w={180} h={90} style={{ borderRadius: "0 18px 18px 0", background: "#fff", border: `3px dashed ${K.bad}`, transform: `rotate(${q * 5}deg)` }} />
        <Txt x={440} y={150} size={28} weight={700} color={K.bad} o={q}>half new, half old?</Txt>
      </Abs>
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const b = (t: number, x: number, y: number, d = 0.7, click = false): CurKey => ({ t, scene: "board", x, y, d, click });
const d = (t: number, x: number, y: number, dd = 0.7): CurKey => ({ t, scene: "demo", x, y, d: dd });
const dt = (t: number, line: number, col: number, dd = 0.6): CurKey => ({ t, scene: "demo", ...tp(line, col), d: dd });
const k = (t: number, x: number, y: number, dd = 0.7): CurKey => ({ t, scene: "tip", x, y, d: dd });
const mid = (i: number): [number, number] => [cx(i) + 66, cy(i) + 52];
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 930, y: 1060, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "dirty") - 0.5, scene: "title", x: 220, y: 780, d: 0.6 }, { t: w(1, "who") - 0.4, scene: "title", x: 520, y: 780, d: 0.5 }, { t: w(1, "writes") - 0.2, scene: "title", x: 820, y: 790, d: 0.5 },
  b(B.chg - 0.5, 300, 160, 0.6), b(B.dirty - 0.4, ...mid(OUR), 0.6), b(B.files - 0.3, ...[cx(OUR) + 80, DISKY + 240] as [number, number], 0.7),
  b(B.ck - 0.4, 330, 690, 0.6), b(B.cw + 0.3, 700, 980, 1.0), b(B.sync - 0.3, 880, 840, 0.6), b(B.redo - 0.4, 700, 700, 0.6),
  b(B.need - 0.4, 330, 150, 0.6), b(B.mem - 0.2, 930, 1120, 0.6), b(B.every - 0.2, 880, 270, 0.6), b(B.pick - 0.5, ...mid(VIC), 0.6, true), b(B.first - 0.4, ...[cx(VIC) + 60, cy(VIC) + 130] as [number, number], 0.5),
  b(B.proc - 0.4, 330, 160, 0.6), b(B.bw + 0.2, ...[cx(VIC) + 60, DISKY + 90] as [number, number], 0.8), b(B.wait - 0.3, 400, 240, 0.6),
  b(B.bg - 0.4, 800, 110, 0.6), b(B.sleep - 0.3, 900, 80, 0.6), b(B.r1, ...mid(20), 0.5), b(B.r1 + 0.6, ...mid(22), 0.5), b(B.ready - 0.3, ...mid(1), 0.5), b(B.most - 0.4, 860, 160, 0.6), b(B.based - 0.3, 900, 220, 0.6),
  b(B.s1 - 0.4, 330, 790, 0.6), b(B.s2 - 0.3, 880, 230, 0.6), b(B.dont - 0.2, ...mid(20), 0.8),
  d(D.q1 - 0.3, 880, 560), dt(D.r1 + 0.1, 7, 26), d(D.setup, 880, 300), dt(w(14, "16000") - 0.5, 8, 23), d(D.none - 0.3, 600, 900), dt(D.r3 + 0.3, 7, 28), d(w(15, "themselves") - 0.3, 760, 950),
  dt(D.r4 - 0.2, 4, 15), dt(D.lim - 0.4, 4, 34), dt(D.off + 0.3, 1, 32), dt(D.more - 0.4, 11, 28), d(D.more + 0.3, 860, 970),
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "changed") - 0.4, scene: "myth", x: 830, y: 560 }, { t: w(18, "own") - 0.4, scene: "myth", x: 890, y: 730 }, { t: w(19, "pg_stat_io") - 0.4, scene: "myth", x: 890, y: 860 },
  k(w(20, "pg_stat_io") - 0.4, 860, 260), k(w(20, "maxwritten_clean") - 0.4, 860, 390), k(w(20, "more") - 0.4, 400, 620), k(w(20, "busier") - 0.4, 820, 620), k(w(21, "adds") - 0.3, 560, 860), k(w(21, "between") - 0.4, 870, 950),
  { t: w(22, "checkpointer") - 0.5, scene: "recap", x: 850, y: 320 }, { t: w(22, "background") - 0.5, scene: "recap", x: 850, y: 500 }, { t: w(23, "pg_stat_io") - 0.4, scene: "recap", x: 860, y: 680 },
  { t: T.outro + 0.5, scene: "outro", x: 760, y: 500 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "Two writers" }, { t: l(2) - 0.2, name: "Dirty pages" }, { t: l(3) - 0.2, name: "Writer 1: the checkpointer" }, { t: l(5) - 0.2, name: "A query needs a buffer" },
  { t: l(8) - 0.2, name: "Writer 2: the background writer" }, { t: T.demo, name: "Proof in pg_stat_io" }, { t: l(17) - 0.2, name: "What if it is off?" },
  { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (kk: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k: kk }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3].map((i) => w(0, "two", 1) - 0.3 + i * 0.2), ...D1T, B.ck, B.bg, B.dty, B.ready, w(22, "checkpointer"), w(22, "background"), w(23, "pg_stat_io"), w(24, "send")),
  ...at("land", ...CKT.map((f) => f + DN), B.bw + DN, ...BGT.map((f) => f + DN), newIn + 0.6),
  ...at("chime", B.sync),
];

export const META: Meta = { ep: 46, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep046: React.FC = () => (
  <Studio ep={46} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
