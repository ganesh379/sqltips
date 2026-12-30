// Episode 58: Monitor autovacuum and vacuum progress. The living diagram follows ONE table, orders (2,000,000 rows,
// 500,000 of them updated), through BEFORE / DURING / AFTER an autovacuum run, with the four places a DBA looks:
// pg_stat_user_tables (history), pg_stat_activity (who is running), pg_stat_progress_vacuum (phase and blocks, the
// heap strip above it is the same table being scanned) and the server log (log_autovacuum_min_duration).
// Every psql value is from one real PostgreSQL 18.7 run (autovacuum slowed down on the test table with
// autovacuum_vacuum_cost_limit = 1 so the progress view could be caught). 12,739 blocks before the update, 15,924 after.
// Orange = autovacuum (worker, phases, progress), blue = the table and its blocks, red = dead tuples / warning signs,
// green = cleaned / done.
import React from "react";
import words from "../../episodes/ep058/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 177.9;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(13) - 0.25, myth: l(17) - 0.2, tip: l(18) - 0.2, recap: l(19) - 0.25, outro: l(21) - 0.2 };
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "keeping") - 0.35} cmd="SELECT * FROM pg_stat_progress_vacuum;"
    lines={[[{ s: "How do you", at: w(0, "How") }], [{ s: "know if", at: w(0, "know") }], [{ s: "autovacuum", at: w(0, "autovacuum"), tone: K.wal }], [{ s: "is keeping up?", at: w(0, "keeping") - 0.05 }]]}
    parts={[{ icon: "db", name: "counters", tone: K.page }, { icon: "broom", name: "worker", tone: K.wal }, { icon: "eye", name: "progress", tone: K.wal }, { icon: "log", name: "log" }, { icon: "check", name: "keeping up?", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={58} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["Monitor autovacuum", "and vacuum progress"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "before") - 0.1}
    stops={[{ icon: "db", name: "before", at: w(1, "before"), tone: K.page }, { icon: "broom", name: "during", at: w(1, "during"), tone: K.wal }, { icon: "log", name: "after", at: w(1, "after"), tone: K.ok }]} />
);

// ===== 3. The living diagram =====
const B = {
  ord: w(2, "orders") - 0.2, holds: w(2, "holds") - 0.1, rows: w(2, "2") - 0.1, upd: w(2, "update") - 0.1, dead: w(2, "leaves") - 0.1, dcount: w(2, "dead") - 0.1,
  before: w(3, "Before") - 0.1, st: w(3, "pg_stat_user_tables") - 0.2, ndt: w(3, "n_dead_tup") - 0.15, est: w(3, "estimated") - 0.1,
  lav: w(4, "last_autovacuum") - 0.15, cnt: w(4, "autovacuum_count") - 0.15, nob: w(4, "Nobody") - 0.1,
  during: w(5, "During") - 0.1, wk: w(5, "worker", 0) - 0.3, picks: w(5, "picks"), act: w(5, "pg_stat_activity") - 0.2, bt: w(5, "backend_type") - 0.1,
  q: w(6, "query") - 0.1, qa: w(6, "autovacuum") - 0.1, qv: w(6, "VACUUM") - 0.1, qo: w(6, "public") - 0.1,
  prog: w(7, "pg_stat_progress_vacuum") - 0.2, one: w(7, "one") - 0.1, incl: w(7, "autovacuum") - 0.1,
  phase: w(8, "phase") - 0.1, scan: w(8, "scanning") - 0.1, sc: w(8, "heap_blks_scanned") - 0.1, tot: w(8, "heap_blks_total") - 0.1,
  vi: w(9, "indexes") - 0.25, vh: w(9, "heap") - 0.25, cl: w(9, "cleanup") - 0.15, gone: w(9, "disappears") - 0.1,
  after: w(10, "After") - 0.1, set: w(10, "log_autovacuum_min_duration") - 0.2, def: w(10, "10") - 0.1, z: w(10, "0") - 0.1, logged: w(10, "logged") - 0.3,
  c0: w(11, "0") - 0.1, clav: w(11, "last_autovacuum") - 0.1, c1: w(11, "1") - 0.15,
  warn: l(12) - 0.1, wn: w(12, "n_dead_tup") - 0.15, wl: w(12, "last_autovacuum") - 0.15, wall: w(12, "all") - 0.15, busy: w(12, "busy") - 0.25,
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 300, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.5, x: 500, y: 270, s: 1.06, ry: -2, d: 2 },
  { t: B.upd - 0.3, x: 500, y: 330, s: 1.08, ry: 3, rx: 2 },
  { t: B.before - 0.4, x: 500, y: 240, s: 1.04, ry: -3 },
  { t: B.st - 0.4, x: 500, y: 1175, s: 1.07, ry: 2 },
  { t: B.lav - 0.3, x: 500, y: 1180, s: 1.08, ry: -2, rx: 2 },
  { t: B.nob - 0.3, x: 500, y: 1160, s: 1.06, ry: 3 },
  { t: B.during - 0.4, x: 500, y: 260, s: 1.06, ry: 3 },
  { t: B.act - 0.5, x: 500, y: 905, s: 1.07, ry: -2 },
  { t: B.qa - 0.4, x: 500, y: 930, s: 1.08, ry: 3, rx: 2 },
  { t: B.prog - 0.5, x: 500, y: 640, s: 1.07, ry: -3 },
  { t: B.scan - 0.5, x: 500, y: 470, s: 1.0, ry: 2, rx: 2 },
  { t: B.vi - 0.3, x: 500, y: 480, s: 1.02, ry: -3 },
  { t: B.gone - 0.3, x: 500, y: 620, s: 1.06, ry: 2 },
  { t: B.after - 0.4, x: 500, y: 1460, s: 1.07, ry: -2 },
  { t: B.def - 0.3, x: 500, y: 1465, s: 1.08, ry: 3 },
  { t: B.logged - 0.4, x: 500, y: 1470, s: 1.07, ry: -3, rx: 2 },
  { t: l(11) - 0.3, x: 500, y: 1175, s: 1.07, ry: -3 },
  { t: B.warn - 0.2, x: 500, y: 1080, s: 0.98, ry: 3 },
  { t: B.wall - 0.45, x: 500, y: 805, s: 0.62, rx: 3, ry: -2, d: 1.2 },
];
const CELL = (i: number): [number, number] => [56 + i * 55, 262];
const PH = ["scanning heap", "vacuuming indexes", "vacuuming heap", "cleanup phases"];
const PW = [190, 250, 230, 190];
const PX = (i: number) => 26 + PW.slice(0, i).reduce((a, b) => a + b + 9, 0);
const QUERY = [{ s: "autovacuum:", at: B.qa, c: K.wal }, { s: " VACUUM ANALYZE", at: B.qv, c: K.ink }, { s: " public.orders", at: B.qo, c: K.page }];
const LOGL = ['LOG:  automatic vacuum of table "appdb.public.orders"', "tuples: 500000 removed, 1999983 remain", "system usage: ... elapsed: 46.79 s"];
const Row: React.FC<{ y: number; k: string; show: number; dim?: number; kw?: number; size?: number; children: React.ReactNode }> = ({ y, k, show, dim = 0, kw = 380, size = 27, children }) =>
  show <= 0.001 ? null : (
    <Abs x={18} y={y} w={904} h={54} style={{ background: K.soft, borderRadius: 14, display: "flex", alignItems: "center", padding: "0 20px", fontFamily: MONO, fontSize: size, fontWeight: 600, whiteSpace: "pre", opacity: show * (1 - dim * 0.65), transform: `translateY(${(1 - show) * 20}px)` }}>
      <span style={{ color: K.sub, width: kw, flex: "none" }}>{k}</span>{children}
    </Abs>
  );
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const stage = t < B.during ? 0 : t < B.after ? 1 : 2;
  const mk = mix(mix(180, 500, io(t, B.during, 0.8)), 820, io(t, B.after, 0.8));
  const frac = lin(t, B.sc - 0.3, B.vi - B.sc + 0.1);
  const pi = t < B.scan ? -1 : t < B.vi ? 0 : t < B.vh ? 1 : t < B.cl ? 2 : t < B.gone ? 3 : 4;
  const done = p(t, B.gone, 0.5), cleaned = t > B.vh + 1.2;
  const wk = on(t, B.wk - 0.1, B.gone + 0.5, 0.3), wkAt = fly(t, B.wk, 0.9, [350, 40], [610, 160], 50);
  const typed = Math.max(0, Math.floor((t - B.q - 0.2) * 20));
  const what = p(t, B.warn, 0.4);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1610} />
      {/* timeline: before / during / after */}
      <Wire pts={[[180, 64], [820, 64]]} draw={p(t, B.before - 0.5, 0.6)} color={K.line} w={6} />
      {["BEFORE", "DURING", "AFTER"].map((s, i) => { const q = pop(t, B.before - 0.35 + i * 0.12, 0.45), x = 180 + i * 320, now = i === stage && t > B.before; return q > 0 ? <React.Fragment key={s}>
        <Abs x={x - 16} y={48} w={32} h={32} style={{ borderRadius: 99, background: now ? K.ink : "#fff", border: `4px solid ${now ? K.ink : K.line}`, transform: `scale(${q})` }} />
        <Txt x={x - 80} y={92} w={160} size={26} weight={720} align="center" ls={2} color={now ? K.ink : K.faint} o={q}>{s}</Txt>
      </React.Fragment> : null; })}
      {t > B.before ? <Abs x={mk - 12} y={52} w={24} h={24} style={{ borderRadius: 99, background: K.wal, transform: `scale(${pop(t, B.before, 0.4)})` }} /> : null}
      {/* the table */}
      <Node x={30} y={150} w={940} h={330} icon="db" title="orders" tone={K.page} show={p(t, B.ord, 0.5)} hot={Math.max(on(t, B.ord, B.dcount + 1), on(t, B.picks - 0.2, B.picks + 1.4))}
        sub={t > B.rows ? `2,000,000 rows · ${t > B.upd + 0.6 ? "15,924" : "12,739"} blocks` : ""} />
      {t > B.ord ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: p(t, B.ord, 0.5) }}>
        {Array.from({ length: 16 }, (_, i) => {
          const [x, y] = CELL(i), q = i < 13 ? pop(t, B.holds + i * 0.04, 0.4) : pop(t, B.upd + 0.35 + (i - 13) * 0.15, 0.4);
          if (q <= 0) return null;
          const dead = i < 4 && t > B.dead + i * 0.08, clean = i < 4 && t > B.vh + 0.2 + i * 0.25, flash = i < 4 && on(t, B.upd, B.dead, 0.15) > 0.5;
          const [bg, bd] = clean ? [K.okBg, K.ok] : dead ? [K.badBg, K.bad] : [K.pageBg, K.page];
          return <Abs key={i} x={x} y={y} w={48} h={72} style={{ borderRadius: 12, background: bg, border: `3px solid ${flash ? K.ink : bd}`, transform: `scale(${q})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {clean ? <Icon n="check" size={26} color={K.ok} sw={3} /> : dead ? <Icon n="x" size={24} color={K.bad} sw={3} /> : null}
          </Abs>;
        })}
        <Txt x={56} y={346} size={23} color={K.faint} o={p(t, B.holds + 0.6)}>each square = about 1,000 blocks</Txt>
        <Txt x={661} y={346} size={23} weight={650} color={K.page} o={p(t, B.upd + 0.6)}>new row versions</Txt>
        {on(t, B.sc - 0.3, B.vi + 0.2, 0.2) > 0 ? <Abs x={56 + frac * 876 - 5} y={252} w={10} h={92} style={{ borderRadius: 5, background: K.wal, opacity: on(t, B.sc - 0.3, B.vi + 0.2, 0.2), boxShadow: "0 0 18px rgba(232,100,12,.6)" }} /> : null}
        {/* index */}
        <Abs x={56} y={384} w={873} h={70} style={{ borderRadius: 16, border: `3px solid ${t > B.vi && t < B.vh ? K.wal : K.line}`, background: "#fff", overflow: "hidden", opacity: p(t, B.holds + 0.7) }}>
          {t > B.vi ? <Abs x={0} y={0} w={873 * lin(t, B.vi, B.vh - B.vi)} h={64} style={{ background: K.walBg, opacity: 1 - p(t, B.vh + 0.4, 0.5) }} /> : null}
          <Abs x={20} y={0} h={64} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 25, fontWeight: 620 }}><Icon n="index" size={34} />orders_pkey<span style={{ fontFamily: SANS, color: K.faint, fontSize: 23, marginLeft: 8 }}>index</span></Abs>
        </Abs>
      </Abs> : null}
      {t > B.dcount ? <Badge x={260} y={168} show={pop(t, B.dcount, 0.45)} bg={cleaned ? K.ok : K.bad} icon={cleaned ? "check" : "x"} size={24}>{cleaned ? "cleaned" : "500,000 dead tuples"}</Badge> : null}
      {wk > 0 ? <Abs x={wkAt[0]} y={wkAt[1]} w={330} h={58} style={{ borderRadius: 99, background: K.wal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 26, fontWeight: 700, opacity: wk, boxShadow: "0 20px 30px -12px rgba(232,100,12,.55)" }}><Icon n="broom" size={30} color="#fff" sw={2.2} />autovacuum worker</Abs> : null}
      {/* pg_stat_progress_vacuum */}
      <Node x={30} y={510} w={940} h={262} icon="eye" title="pg_stat_progress_vacuum" tone={K.wal} show={p(t, B.prog, 0.5)} hot={on(t, B.prog, B.gone + 0.6)}>
        {t > B.one ? <Badge x={510} y={20} show={pop(t, B.one, 0.4)} bg={t > B.incl ? K.wal : K.ink} icon={t > B.incl ? "broom" : undefined} size={23}>{t > B.incl ? "autovacuum workers too" : "1 row per vacuuming process"}</Badge> : null}
        <Abs x={0} y={0} w={1} h={1} style={{ opacity: 1 - done * 0.8 }}>
          {t > B.phase ? <Abs x={16} y={80} w={906} h={70} style={{ borderRadius: 18, border: `3px solid ${K.wal}`, opacity: on(t, B.phase, B.scan + 0.6) }} /> : null}
          {PH.map((s, i) => { const st = i < pi ? "done" : i === pi ? "now" : "later"; return <Abs key={s} x={PX(i)} y={88} w={PW[i]} h={54} style={{ borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: SANS, fontSize: 23, fontWeight: 680, whiteSpace: "nowrap", background: st === "now" ? K.wal : st === "done" ? K.okBg : K.soft, color: st === "now" ? "#fff" : st === "done" ? K.ok : K.sub }}>{s}</Abs>; })}
          <Abs x={26} y={168} w={888} h={30} style={{ borderRadius: 99, background: K.soft, border: `2px solid ${K.line}`, overflow: "hidden" }}><Abs x={0} y={0} w={884 * frac} h={26} style={{ background: K.wal }} /></Abs>
          <Abs x={26} y={210} style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, whiteSpace: "pre", color: K.sub }}>
            <span style={{ color: t > B.sc && t < B.vi + 1 ? K.wal : K.sub }}>heap_blks_scanned</span> <span style={{ color: K.ink }}>{fmt(frac * 15924)}</span> / <span style={{ color: t > B.tot ? K.page : K.sub }}>heap_blks_total</span> <span style={{ color: K.ink }}>15,924</span>
          </Abs>
        </Abs>
        {done > 0.01 ? <Abs x={250} y={120} w={440} h={64} style={{ borderRadius: 99, background: K.okBg, color: K.ok, border: `3px solid ${K.ok}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 27, fontWeight: 720, opacity: done, transform: `scale(${mix(0.7, 1, pop(t, B.gone, 0.5))})` }}><Icon n="check" size={30} color={K.ok} sw={3} />(0 rows): vacuum done</Abs> : null}
      </Node>
      {/* pg_stat_activity */}
      <Node x={30} y={800} w={940} h={212} icon="cpu" title="pg_stat_activity" tone={K.wal} show={p(t, B.act, 0.5)} hot={on(t, B.act, B.prog)}>
        <Row y={74} k="backend_type" kw={250} show={p(t, B.act + 0.4)} dim={p(t, B.gone, 0.5)}><span style={{ color: t > B.bt ? K.wal : K.ink }}>autovacuum worker</span><span style={{ marginLeft: "auto", color: K.faint, fontSize: 24 }}>pid 15197</span></Row>
        <Row y={138} k="query" kw={250} size={25} show={p(t, B.q)} dim={p(t, B.gone, 0.5)}>
          {(() => { let used = 0; return QUERY.map((x) => { const n = Math.max(0, Math.min(x.s.length, typed - used)); used += x.s.length; return <span key={x.s} style={{ color: t > x.at ? x.c : K.ink, fontWeight: t > x.at ? 720 : 600 }}>{x.s.slice(0, n)}</span>; }); })()}
        </Row>
        {[0, 1, 2].map((i) => { const q = pop(t, B.wall + i * 0.15, 0.4); return q > 0 ? <Abs key={i} x={400 + i * 178} y={14} w={166} h={54} style={{ borderRadius: 14, background: K.wal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: SANS, fontSize: 30, fontWeight: 720, transform: `scale(${q})` }}><Icon n="broom" size={30} color="#fff" sw={2.2} />busy</Abs> : null; })}
        {t > B.busy ? <Badge x={420} y={146} show={pop(t, B.busy, 0.45)} bg={K.bad} icon="clock" size={34}>other tables wait</Badge> : null}
      </Node>
      {/* pg_stat_user_tables */}
      <Node x={30} y={1040} w={940} h={284} icon="db" title="pg_stat_user_tables" tone={K.page} show={p(t, B.st, 0.5)} hot={Math.max(on(t, B.st, l(5) - 0.3), on(t, l(11) - 0.2, T.demo))}>
        {t > B.nob && t < B.c0 + 0.3 ? <Badge x={560} y={20} show={pop(t, B.nob, 0.4) * (1 - p(t, B.c0 - 0.2, 0.3))} bg={K.ink} size={24}>never cleaned yet</Badge> : null}
        {t > B.warn ? <Badge x={640} y={18} show={what} bg={K.bad} icon="bolt" size={28}>what if?</Badge> : null}
        <Row y={80} k="n_dead_tup" show={p(t, B.ndt)}>{t > B.wn ? <span style={{ color: K.bad, fontFamily: SANS, fontWeight: 720 }}>keeps growing ↑</span> : <span style={{ color: t > B.c0 ? K.ok : K.bad, fontWeight: t > B.est && t < B.est + 1.5 ? 800 : 650 }}>{t > B.c0 ? "0" : fmt(Math.min(500000, lin(t, B.ndt + 0.1, 0.9) * 500000))}</span>}</Row>
        <Row y={142} k="last_autovacuum" show={p(t, B.lav)}>{t > B.wl ? <span style={{ color: K.bad, fontFamily: SANS, fontWeight: 720 }}>gets old</span> : t > B.clav ? <span style={{ color: K.ok }}>2026-12-30 11:05:20</span> : <span style={{ color: K.faint, fontFamily: SANS, fontStyle: "italic" }}>empty</span>}</Row>
        <Row y={204} k="autovacuum_count" show={p(t, B.cnt)} dim={what}><span style={{ color: t > B.c1 ? K.ok : K.ink }}>{t > B.c1 ? "1" : "0"}</span></Row>
      </Node>
      {/* server log */}
      <Node x={30} y={1340} w={940} h={240} icon="log" title="server log" show={p(t, B.set - 0.2, 0.5)} hot={on(t, B.set, l(11) - 0.3)} tone={K.wal}>
        <Abs x={24} y={74} h={50} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 25, fontWeight: 600, whiteSpace: "pre" }}>
          log_autovacuum_min_duration =
          <span style={{ borderRadius: 12, padding: "4px 14px", background: t > B.z ? K.wal : t > B.def ? K.ink : K.soft, color: t > B.z || t > B.def ? "#fff" : K.ink, transform: `scale(${t > B.z ? mix(0.7, 1, pop(t, B.z, 0.4)) : 1})` }}>{t > B.z ? "0" : "10min"}</span>
          <span style={{ fontFamily: SANS, fontSize: 24, color: K.sub, opacity: p(t, B.def) }}>{t > B.z ? "log every run" : "default"}</span>
        </Abs>
        {LOGL.map((s, i) => <Txt key={i} x={24} y={136 + i * 32} size={22} mono weight={i ? 520 : 640} color={i === 1 ? K.ok : i ? K.sub : K.ink} o={p(t, B.logged + i * 0.15, 0.35)}>{s}</Txt>)}
      </Node>
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const D = {
  x: l(13) + 0.1, q1: w(13, "PostgreSQL") - 0.2, r1: w(13, "500,000") - 0.35,
  note: l(14) + 0.05, alt: w(14, "slowed") - 0.3, q2: w(14, "pg_stat_activity") - 0.5, r2: w(14, "worker") - 0.25,
  q3: l(15) - 0.15, r3: w(15, "scanning") - 0.1, later: w(15, "Seconds") - 0.2, r4: w(15, "vacuuming") - 0.2,
  log: w(16, "log") + 0.05, again: w(16, "after") - 0.4, r5: w(16, "0") - 0.3,
};
const DB = "appdb=# ", D2 = "appdb-# ";
const REC = (a: string, b: string) => `-[ RECORD 1 ]${a}`;
const pages: TermPage[] = [
  { from: T.demo, to: l(14) - 0.1, lines: [
    { t: D.x, pr: DB, s: "\\x on", cps: 30 }, { t: D.x + 0.4, k: "out", s: "Expanded display is on." },
    { t: D.q1, pr: DB, s: "SELECT n_dead_tup, autovacuum_count," }, { t: D.q1 + 0.9, pr: D2, s: "       last_autovacuum::timestamp(0)" },
    { t: D.q1 + 1.8, pr: D2, s: "  FROM pg_stat_user_tables" }, { t: D.q1 + 2.45, pr: D2, s: " WHERE relname = 'orders';" },
    { t: D.r1, k: "out", s: REC("----+-------", "") }, { t: D.r1 + 0.05, k: "out", s: "n_dead_tup       | 500000" }, { t: D.r1 + 0.1, k: "out", s: "autovacuum_count | 0" }, { t: D.r1 + 0.15, k: "out", s: "last_autovacuum  | " },
  ], marks: [{ t: w(13, "500,000") - 0.05, line: 7, col: 19, len: 6, color: K.bad }, { t: w(13, "autovacuum_count") - 0.1, line: 8, col: 19, len: 1 }] },
  { from: l(14) - 0.1, to: l(15) - 0.15, lines: [
    { t: D.note, k: "note", s: "-- test server: slow autovacuum down to watch" },
    { t: D.alt, pr: DB, s: "ALTER TABLE orders SET", cps: 55 }, { t: D.alt + 0.45, pr: D2, s: "  (autovacuum_enabled = on,", cps: 55 }, { t: D.alt + 1.0, pr: D2, s: "   autovacuum_vacuum_cost_limit = 1);", cps: 55 },
    { t: D.alt + 1.75, k: "out", s: "ALTER TABLE" },
    { t: D.q2, pr: DB, s: "SELECT pid, query FROM pg_stat_activity", cps: 55 }, { t: D.q2 + 0.75, pr: D2, s: " WHERE backend_type =", cps: 55 }, { t: D.q2 + 1.17, pr: D2, s: "       'autovacuum worker';", cps: 55 },
    { t: D.r2, k: "out", s: REC("-----------------------------------", "") }, { t: D.r2 + 0.05, k: "out", s: "pid   | 15197" }, { t: D.r2 + 0.1, k: "out", s: "query | autovacuum: VACUUM ANALYZE public.orders" },
  ], marks: [{ t: w(14, "slowed") - 0.1, line: 3, col: 11, len: 28, color: K.wal }, { t: w(14, "worker") + 0.05, line: 10, col: 8, len: 40, color: K.wal }] },
  { from: l(15) - 0.15, to: l(16) - 0.1, lines: [
    { t: D.q3, pr: DB, s: "SELECT phase, heap_blks_scanned,", cps: 70 }, { t: D.q3 + 0.5, pr: D2, s: "       heap_blks_total", cps: 70 }, { t: D.q3 + 0.85, pr: D2, s: "  FROM pg_stat_progress_vacuum;", cps: 70 },
    { t: D.r3, k: "out", s: REC("-----+--------------", "") }, { t: D.r3 + 0.05, k: "out", s: "phase             | scanning heap" }, { t: D.r3 + 0.1, k: "out", s: "heap_blks_scanned | 1677" }, { t: D.r3 + 0.15, k: "out", s: "heap_blks_total   | 15924" },
    { t: D.later, k: "note", s: "-- seconds later, the same query" },
    { t: D.r4, k: "out", s: REC("-----+------------------", "") }, { t: D.r4 + 0.05, k: "out", s: "phase             | vacuuming indexes" }, { t: D.r4 + 0.1, k: "out", s: "heap_blks_scanned | 15924" }, { t: D.r4 + 0.15, k: "out", s: "heap_blks_total   | 15924" },
  ], marks: [{ t: w(15, "scanning") + 0.05, line: 4, col: 20, len: 13, color: K.wal }, { t: w(15, "tenth") - 0.3, line: 5, col: 20, len: 4 }, { t: w(15, "tenth") - 0.15, line: 6, col: 20, len: 5 }, { t: w(15, "vacuuming") - 0.05, line: 9, col: 20, len: 17, color: K.wal }] },
  { from: l(16) - 0.1, to: 999, lines: [
    { t: l(16), k: "note", s: "-- postgresql-18-main.log, trimmed" },
    { t: D.log, k: "out", s: "LOG:  automatic vacuum of table" }, { t: D.log + 0.1, k: "out", s: '      "appdb.public.orders": index scans: 1' },
    { t: w(16, "half") - 0.25, k: "out", s: "tuples: 500000 removed, 1999983 remain" }, { t: w(16, "elapsed") - 0.25, k: "out", s: "system usage: ... elapsed: 46.79 s" },
    { t: D.again, k: "note", s: "-- the same pg_stat_user_tables query" },
    { t: D.r5, k: "out", s: REC("----+--------------------", "") }, { t: D.r5 + 0.05, k: "out", s: "n_dead_tup       | 0" }, { t: D.r5 + 0.1, k: "out", s: "autovacuum_count | 1" }, { t: D.r5 + 0.15, k: "out", s: "last_autovacuum  | 2026-12-30 11:05:20" },
  ], marks: [{ t: w(16, "removed") - 0.1, line: 3, col: 8, len: 14, color: K.ok }, { t: w(16, "47") - 0.1, line: 4, col: 27, len: 7, color: K.wal }, { t: w(16, "0") - 0.05, line: 7, col: 19, len: 1, color: K.ok }, { t: w(16, "1") - 0.1, line: 8, col: 19, len: 1, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.r1 - 0.2, x: 500, y: 448, s: 1.08, ry: 4 }, { t: l(14) - 0.3, x: 500, y: 450, s: 1.05, ry: -4 }, { t: D.q2 - 0.2, x: 500, y: 455, s: 1.08, ry: 4, rx: 2 },
  { t: l(15) - 0.3, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.later - 0.3, x: 500, y: 462, s: 1.08, ry: 3 }, { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 },
  { t: D.again - 0.3, x: 500, y: 462, s: 1.08, ry: -3, rx: 2 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18.7, appdb" pages={pages} />
      {t < l(14) - 0.1 ? <><Info x={30} w={456} at={w(13, "500,000") - 0.05} big="500,000" small="n_dead_tup: dead rows waiting" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={w(13, "autovacuum_count") - 0.1} big="0" small="autovacuum_count: never cleaned yet" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(14) - 0.1 && t < l(15) - 0.15 ? <><Info x={30} w={456} at={w(14, "slowed") - 0.1} big="cost_limit = 1" small="test only: slowed down to watch" tone={K.sub} bg={K.soft} /><Info x={514} w={456} at={w(14, "worker") + 0.05} big="VACUUM ANALYZE" small="the worker's query, on orders" tone={K.wal} bg={K.walBg} /></> : null}
      {t > l(15) - 0.15 && t < l(16) - 0.1 ? <><Info x={30} w={456} at={w(15, "tenth") - 0.2} big="1,677 / 15,924" small="blocks scanned: about 1/10" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(15, "vacuuming") - 0.05} big="vacuuming indexes" small="the next phase, seconds later" tone={K.wal} bg={K.walBg} /></> : null}
      {t > l(16) - 0.1 ? <><Info x={30} w={456} at={w(16, "elapsed") - 0.1} big="46.79 s" small="500000 removed, from the log" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={w(16, "0") - 0.05} big="0 dead, count 1" small="pg_stat_user_tables after" tone={K.ok} bg={K.okBg} /></> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(17, "old") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(17, "common") - 0.1} rightAt={w(17, "old") - 0.1}
    wrong={[{ s: "A finished autovacuum", at: w(17, "finished") - 0.1 }, { s: "removed every dead tuple.", at: w(17, "removed") }]}
    right={<>An <span style={{ color: K.wal }}>open transaction</span>{"\n"}can keep some.</>}
    lanes={[{ a: "nothing open", b: "VACUUM", c: "1000 removed", tone: K.ok, at: w(17, "stay") - 0.3 }, { a: "old txn open", b: "VACUUM", c: "1000 not yet removable", tone: K.bad, at: w(17, "removable") - 0.6 }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(18, "check") - 0.2, x: 500, y: 480, s: 1.08, ry: -3 }, { t: w(18, "log_autovacuum_min_duration") - 0.3, x: 500, y: 520, s: 1.07, ry: 3, rx: 2 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const q = p(t, w(18, "check") - 0.3), most = w(18, "most") - 0.15, lg = w(18, "log_autovacuum_min_duration") - 0.2, long = w(18, "long") - 0.1;
  const CODE = ["SELECT relname, n_dead_tup, last_autovacuum", "  FROM pg_stat_user_tables", " ORDER BY n_dead_tup DESC", " LIMIT 5;"];
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={48} show={pop(t, l(18))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={72} weight={770} ls={-3} o={p(t, w(18, "practice") - 0.2)}>Who is falling behind?</Txt>
        <Abs x={56} y={250} w={858} h={250} style={{ background: K.term, borderRadius: 28, padding: "26px 32px", fontFamily: MONO, fontSize: 29, lineHeight: "50px", color: "#fff", whiteSpace: "pre", opacity: q, transform: `translateY(${(1 - q) * 36}px)` }}>
          {CODE.map((s, i) => <div key={i} style={{ height: 50 }}>{i === 2 ? <span style={{ background: t > most ? K.bad : "transparent", borderRadius: 8, padding: "2px 4px" }}>{s}</span> : s}</div>)}
        </Abs>
        <Txt x={56} y={548} size={30} weight={680} o={p(t, lg)}>and in postgresql.conf:</Txt>
        <Abs x={56} y={604} w={858} h={92} style={{ borderRadius: 24, border: `3px solid ${t > lg ? K.wal : K.line}`, background: K.walBg, display: "flex", alignItems: "center", padding: "0 28px", fontFamily: MONO, fontSize: 29, fontWeight: 650, color: K.wal, whiteSpace: "pre", opacity: p(t, lg), transform: `translateY(${(1 - p(t, lg)) * 30}px)` }}>log_autovacuum_min_duration</Abs>
        {[["-1", "off"], ["0", "every run"], ["10min", "default"]].map(([a, b], i) => { const k = pop(t, lg + 0.4 + i * 0.25, 0.45); return k > 0 ? <Abs key={a} x={56 + i * 290} y={730} w={270} h={110} style={{ borderRadius: 24, background: "#fff", border: `3px solid ${K.line}`, transform: `scale(${k})`, textAlign: "center", paddingTop: 12 }}>
          <div style={{ fontFamily: MONO, fontSize: 33, fontWeight: 720 }}>{a}</div><div style={{ fontFamily: SANS, fontSize: 26, color: K.sub, fontWeight: 600 }}>{b}</div></Abs> : null; })}
        {t > long ? <Badge x={56} y={872} show={pop(t, long, 0.45)} bg={K.wal} icon="clock" size={30}>runs longer than this get logged</Badge> : null}
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(20) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Before, during, after"
    rows={[
      { at: w(19, "pg_stat_user_tables") - 0.1, icon: "db", a: "pg_stat_user_tables", b: "history: dead tuples, last run, count", tone: K.page, bg: K.pageBg },
      { at: w(20, "pg_stat_activity") - 0.1, icon: "cpu", a: "pg_stat_activity", b: "which autovacuum worker runs now", tone: K.wal, bg: K.walBg },
      { at: w(20, "pg_stat_progress_vacuum") - 0.1, icon: "eye", a: "pg_stat_progress_vacuum", b: "phase by phase, block by block", tone: K.wal, bg: K.walBg },
      { at: w(20, "log") - 0.1, icon: "log", a: "server log", b: "the lasting record", tone: K.ok, bg: K.okBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT(), g = io(t, w(21, "transaction"), 2.6);
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={59} title={[{ s: "Transaction ID", at: w(21, "transaction") }, { s: "wraparound", at: w(21, "wraparound") }]} followAt={w(21, "Follow") + 0.1} sendAt={w(21, "send")}>
      <Txt x={60} y={380} size={30} weight={680} color={K.sub} o={p(t, w(21, "transaction"))}>XID age</Txt>
      <Abs x={60} y={432} w={818} h={54} style={{ borderRadius: 99, background: K.soft, border: `3px solid ${K.line}`, overflow: "hidden", opacity: p(t, w(21, "transaction")) }}><Abs x={0} y={0} w={812 * 0.78 * g} h={48} style={{ background: `linear-gradient(90deg, ${K.wal}, ${K.bad})` }} /></Abs>
      <Txt x={660} y={510} size={28} weight={700} color={K.bad} o={p(t, w(21, "wraparound"))}>the limit</Txt>
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "before") - 0.3, scene: "title", x: 160, y: 815, d: 0.7 }, { t: w(1, "after") - 0.3, scene: "title", x: 760, y: 815, d: 0.9 },
  { t: T.board + 0.3, scene: "board", x: 300, y: 200 }, { t: B.holds, scene: "board", x: 600, y: 330, d: 0.9 }, { t: B.upd - 0.35, scene: "board", x: CELL(1)[0] + 26, y: 300, d: 0.4, click: true }, { t: B.upd + 0.7, scene: "board", x: CELL(14)[0] + 26, y: 320, d: 0.7 }, { t: B.dcount - 0.3, scene: "board", x: 470, y: 205 },
  { t: B.before - 0.45, scene: "board", x: 186, y: 70, d: 0.4, click: true }, { t: B.st, scene: "board", x: 420, y: 1080 }, { t: B.ndt - 0.3, scene: "board", x: 240, y: 1150 }, { t: B.est, scene: "board", x: 600, y: 1150 },
  { t: B.lav - 0.3, scene: "board", x: 280, y: 1212 }, { t: B.cnt - 0.3, scene: "board", x: 290, y: 1274 }, { t: B.nob - 0.2, scene: "board", x: 760, y: 1085 },
  { t: B.during - 0.45, scene: "board", x: 506, y: 70, d: 0.4, click: true }, { t: B.picks - 0.2, scene: "board", x: 800, y: 205, d: 0.9 }, { t: B.act, scene: "board", x: 330, y: 845 }, { t: B.bt - 0.3, scene: "board", x: 560, y: 905 },
  { t: B.q, scene: "board", x: 360, y: 968 }, { t: B.qv - 0.2, scene: "board", x: 560, y: 975 }, { t: B.qo - 0.2, scene: "board", x: 820, y: 975 },
  { t: B.prog - 0.3, scene: "board", x: 450, y: 555 }, { t: B.one - 0.3, scene: "board", x: 760, y: 555 }, { t: B.phase - 0.3, scene: "board", x: 180, y: 625 }, { t: B.sc - 0.2, scene: "board", x: 280, y: 735 }, { t: B.tot - 0.2, scene: "board", x: 720, y: 735 },
  { t: B.vi - 0.35, scene: "board", x: 440, y: 625 }, { t: B.vh - 0.3, scene: "board", x: 660, y: 625 }, { t: B.cl - 0.25, scene: "board", x: 860, y: 625 }, { t: B.gone - 0.2, scene: "board", x: 700, y: 660 },
  { t: B.after - 0.45, scene: "board", x: 826, y: 70, d: 0.4, click: true }, { t: B.set - 0.2, scene: "board", x: 420, y: 1440 }, { t: B.z - 0.45, scene: "board", x: 560, y: 1440, d: 0.4, click: true }, { t: B.logged, scene: "board", x: 760, y: 1500 },
  { t: l(11) + 0.1, scene: "board", x: 600, y: 1150 }, { t: B.clav - 0.3, scene: "board", x: 720, y: 1212 }, { t: B.c1 - 0.3, scene: "board", x: 560, y: 1274 },
  { t: B.wn - 0.3, scene: "board", x: 700, y: 1150 }, { t: B.wl - 0.3, scene: "board", x: 640, y: 1212 }, { t: B.wall - 0.3, scene: "board", x: 760, y: 860 },
  { t: D.q1 - 0.4, scene: "demo", x: 860, y: 560 }, { t: w(13, "500,000") - 0.5, scene: "demo", ...tp(7, 22), d: 0.6 }, { t: w(13, "autovacuum_count") - 0.4, scene: "demo", ...tp(8, 20), d: 0.5 }, { t: w(13, "0") , scene: "demo", x: 880, y: 860 },
  { t: w(14, "slowed") - 0.5, scene: "demo", ...tp(3, 30), d: 0.6 }, { t: D.q2, scene: "demo", x: 880, y: 590 }, { t: w(14, "worker") - 0.4, scene: "demo", ...tp(10, 30), d: 0.6 },
  { t: l(15) + 0.2, scene: "demo", x: 870, y: 600 }, { t: w(15, "scanning") - 0.4, scene: "demo", ...tp(4, 30), d: 0.5 }, { t: w(15, "tenth") - 0.5, scene: "demo", ...tp(5, 24), d: 0.5 }, { t: w(15, "vacuuming") - 0.5, scene: "demo", ...tp(9, 36), d: 0.6 },
  { t: w(16, "half") - 0.5, scene: "demo", ...tp(3, 22), d: 0.6 }, { t: w(16, "47") - 0.5, scene: "demo", ...tp(4, 34), d: 0.5 }, { t: w(16, "0") - 0.4, scene: "demo", ...tp(7, 20), d: 0.5 }, { t: w(16, "1") - 0.4, scene: "demo", ...tp(8, 20), d: 0.4 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(17, "old") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(17, "removable") - 0.5, scene: "myth", x: 880, y: 860 },
  { t: w(18, "check") - 0.3, scene: "tip", x: 880, y: 330 }, { t: w(18, "most") - 0.4, scene: "tip", x: 640, y: 395 }, { t: w(18, "log_autovacuum_min_duration") - 0.3, scene: "tip", x: 880, y: 650 }, { t: w(18, "long") - 0.3, scene: "tip", x: 760, y: 900 },
  { t: w(19, "pg_stat_user_tables") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(20, "pg_stat_activity") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(20, "pg_stat_progress_vacuum") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(20, "log") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(21, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(21, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "Is autovacuum keeping up?" }, { t: l(3) - 0.2, name: "Before: the counters" }, { t: l(5) - 0.2, name: "During: the worker" }, { t: l(7) - 0.2, name: "During: progress" }, { t: l(10) - 0.2, name: "After: the log" },
  { t: l(12) - 0.2, name: "Falling behind?" }, { t: T.demo, name: "Proof in psql" }, { t: l(15) - 0.1, name: "Progress in psql" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, B.st - 0.4, B.during - 0.4, B.after - 0.4, B.wall - 0.45, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "keeping") - 0.25 + i * 0.2), w(1, "before") - 0.45, w(1, "during") - 0.45, w(1, "after") - 0.45, B.dcount, B.nob, B.one, B.vi, B.vh, B.cl, B.z, B.c0, B.c1, B.wall, B.wall + 0.15, B.wall + 0.3, B.busy, w(18, "log_autovacuum_min_duration") + 0.2, w(19, "pg_stat_user_tables"), w(20, "pg_stat_activity"), w(20, "pg_stat_progress_vacuum"), w(20, "log"), w(21, "send")),
  ...at("land", B.wk + 0.9, B.upd + 0.4, B.gone, B.logged + 0.3),
  ...at("chime", B.gone + 0.1, D.r5 + 0.2),
];

export const META: Meta = { ep: 58, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep058: React.FC = () => (
  <Studio ep={58} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
