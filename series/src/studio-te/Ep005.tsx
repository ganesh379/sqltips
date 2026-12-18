// Telugu Episode 5: PostgreSQL processes. Full-screen layout without subtitles (full.tsx).
// One process map stays at the top: clients, backends, postmaster with its helpers, shared memory, replication, parallel workers.
// Blue = the postmaster. Green = backend processes (one per connection). Orange = helper processes. Red = kill -9 and the crash.
import React from "react";
import words from "../../../youtube/ep005/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, mix, on, p, pop, typingSfx, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";
import { BAD, Box, Closing, DATA, Dark, Dot, GREY, INK, Later, PROC, Stage, TitlePage, WAL as HELP, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, ps: l(6) - 0.25, vary: l(10) - 0.25, psa: l(15) - 0.25, kill: l(17) - 0.25, term: l(20) - 0.25, take: l(21) - 0.25, recap: l(22) - 0.25, outro: l(23) - 0.25 };

// ===== 1. Hook =====
const H = { pg: w(0, "PostgreSQL"), why: w(0, "ఎందుకు"), pr: w(0, "processes"), cr: w(0, "create") };
const Hook: React.FC = () => {
  const t = useT(), c = (at: number) => (t > at - 0.05 ? K.ink : "#b4bac4");
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2.4)} from="none">
      <Te x={L} y={TOP - 24} size={124} weight={800} color={c(0.1)}>PostgreSQL</Te>
      <Te x={L} y={TOP + 150} size={124} weight={800} color={c(H.why)}>ఎందుకు ఇన్ని</Te>
      <Te x={L} y={TOP + 324} size={124} weight={800} color={c(H.pr)}>processes?</Te>
      {Array.from({ length: 9 }, (_, i) => { const at = H.pr + i * 0.17, h = t > at, now = h && Math.floor((t - H.pr) * 4) % 9 === i; return <Box key={i} x={L + (i % 3) * 300} y={862 + Math.floor(i / 3) * 216} w={284} h={200} col gap={6} dashed={!h} tone={h ? PROC : undefined} solid={now} q={h ? mix(0.6, 1, pop(t, at, 0.4)) : 1} size={42} mono><Ico n="cpu" size={74} color={!h ? K.faint : now ? "#fff" : K.ok} sw={2} />{h ? "postgres" : "?"}</Box>; })}
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT(), pr = w(1, "process"), mp = w(1, "map");
  const K3: [string, string, number][] = [["flag", "postmaster", pr], ["cpu", "backends", pr + 0.35], ["loop", "helpers", pr + 0.7]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), mp)} ep={5} phase="FOUNDATIONS" title={["PostgreSQL", "processes"]} size={132} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {K3.map(([ic, n, at], i) => <Later key={n} at={at} x={84 + i * 284} y={1040} w={266} h={230} col gap={10} size={42} tone={i === 0 ? DATA : i === 1 ? PROC : HELP} q={pop(t, w(1, "DBA") + i * 0.1, 0.4)}><Ico n={ic} size={96} color={i === 0 ? K.page : i === 1 ? K.ok : K.wal} sw={2} />{n}</Later>)}
      <Later at={mp} x={84} y={1290} w={832} h={170} size={58} tone={INK} solid ghost="?"><Ico n="index" size={78} color="#fff" sw={2} />the process map</Later>
    </TitlePage>
  );
};

// ===== the process map (top zone, screen pixels) =====
const HN = ["checkpointer", "bg writer", "walwriter", "autovacuum", "logical rep.", "archiver"];
type MapAt = { ca: number; ba: number; pm: number; cb: number; bb: number; shm: number; help: number[]; rep: number; par: number };
type Crash = { kill: number; term: number; rec: number; back: number };
const NONE = 1e9;
const Map_: React.FC<{ at: MapAt; hot?: string; crash?: Crash; ended?: number; workers?: number }> = ({ at, hot = "", crash, ended = NONE, workers = 0 }) => {
  const t = useT(), up = (x: number) => t > x, q = (x: number) => (up(x) ? mix(0.6, 1, pop(t, x, 0.45)) : 1);
  const killed = crash && t > crash.kill, gone = crash && t > crash.term, rec = crash && t > crash.rec, back = crash && t > crash.back, off = gone && !back;
  const be = (id: "ba" | "bb", y: number, who: string) => {
    const x = at[id], dead = id === "bb" ? killed : gone, end = id === "bb" && t > ended, h = hot === id;
    if (dead || end) return <Box x={270} y={y} w={260} h={150} col gap={4} size={38} tone={end ? undefined : BAD} dashed={end || (gone && id === "ba")} solid={!end && id === "bb" && !gone} q={1}>{end ? <><Ico n="check" size={54} color={K.faint} sw={2.4} />ended</> : <><Icon n="x" size={58} color={id === "bb" && !gone ? "#fff" : K.bad} sw={3.2} />{id === "bb" ? "kill -9" : "terminated"}</>}</Box>;
    return <Later at={x} x={270} y={y} w={260} h={150} col gap={2} size={40} tone={PROC} solid={h} q={q(x)} ghost="?"><Ico n="cpu" size={58} color={h ? "#fff" : K.ok} sw={2} />backend<span style={{ fontSize: 31, fontWeight: 650, opacity: 0.8 }}>{who}</span></Later>;
  };
  return <>
    <Later at={at.ca} x={L} y={TOP} w={200} h={150} col gap={2} size={40} tone={INK} q={q(at.ca)} solid={hot === "ca"}><Ico n="client" size={58} color={hot === "ca" ? "#fff" : K.ink} sw={2} />client A</Later>
    <Later at={at.cb} x={L} y={TOP + 170} w={200} h={150} col gap={2} size={40} tone={INK} q={q(at.cb)} solid={hot === "cb"}><Ico n="client" size={58} color={hot === "cb" ? "#fff" : K.ink} sw={2} />client B</Later>
    {be("ba", TOP, "for A")}{be("bb", TOP + 170, "for B")}
    <Wire pts={[[242, TOP + 75], [266, TOP + 75]]} draw={p(t, at.ba, 0.3)} color={K.ok} w={9} arrow /><Wire pts={[[242, TOP + 245], [266, TOP + 245]]} draw={p(t, at.bb, 0.3)} color={K.ok} w={9} arrow />
    <Later at={at.pm} x={560} y={TOP} w={480} h={120} size={50} tone={DATA} solid={hot === "pm" || !!(crash && t > crash.term && !back)} q={q(at.pm)} ghost="who is in charge?"><Ico n="flag" size={62} color={hot === "pm" || (crash && t > crash.term && !back) ? "#fff" : K.page} sw={2} />{rec && !back ? "recovery" : off ? "reinitializing" : "postmaster"}</Later>
    <Wire pts={[[578, TOP + 124], [578, TOP + 245], [536, TOP + 245]]} draw={p(t, at.bb - 0.3, 0.4)} color={K.page} w={8} dashed arrow />
    {HN.map((n, i) => { const x = 600 + (i % 2) * 226, y = TOP + 140 + Math.floor(i / 2) * 60, a = at.help[i], u = up(a); return off ? <Box key={n} x={x} y={y} w={212} h={50} r={16} size={31} tone={BAD} dashed>{n}</Box> : <Box key={n} x={x} y={y} w={212} h={50} r={16} size={31} dashed={!u} tone={u ? HELP : undefined} solid={hot === n} q={q(a)}>{u ? n : "?"}</Box>; })}
    <Later at={at.shm} x={270} y={TOP + 338} w={770} h={80} r={26} size={40} tone={off ? BAD : INK} q={q(at.shm)} solid={hot === "shm"} ghost="how do they talk?"><Ico n="mem" size={52} color={hot === "shm" ? "#fff" : off ? K.bad : K.ink} sw={2} />shared memory + semaphores</Later>
    <Later at={at.rep} x={L} y={TOP + 434} w={480} h={90} r={26} size={40} tone={PROC} solid={hot === "rep"} ghost="replication?"><Ico n="send" size={50} color={hot === "rep" ? "#fff" : K.ok} sw={2} />walsender<span style={{ fontSize: 31, fontWeight: 650 }}>(primary)</span></Later>
    {up(at.par) ? <Abs x={540} y={TOP + 434} w={500} h={90} style={{ borderRadius: 26, background: K.walBg, border: `4px solid ${K.wal}`, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", transform: `scale(${mix(0.8, 1, pop(t, at.par, 0.45))})` }}>
      <span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 740, color: K.wal, marginRight: 6, whiteSpace: "nowrap" }}>workers</span>
      {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ width: 30, height: 46, borderRadius: 9, background: i < workers ? K.wal : "#fff", border: `3px solid ${K.wal}` }} />)}
    </Abs> : <Box x={540} y={TOP + 434} w={500} h={90} r={26} dashed size={40}>parallel workers?</Box>}
  </>;
};
const ALL: MapAt = { ca: 0, ba: 0, pm: 0, cb: 0, bb: 0, shm: 0, help: [0, 0, 0, 0, 0, NONE], rep: NONE, par: NONE };

// ===== 3. Board: process per user, postmaster, spawn, shared memory =====
const E = { ca: w(2, "client") - 0.1, ba: w(2, "backend") - 0.1, one: w(2, "సరిగ్గా") - 0.1, pm: w(3, "postmaster") - 0.1, cb: w(4, "connection") - 0.1, bb: w(4, "spawn") - 0.1, shm: w(5, "shared") - 0.1, sem: w(5, "semaphores") - 0.1 };
const BOARD: MapAt = { ...ALL, ca: E.ca, ba: E.ba, pm: E.pm, cb: E.cb, bb: E.bb, shm: E.shm, help: HN.map(() => NONE) };
const PerUser: React.FC = () => {
  const t = useT(), a = T.board + 0.1, per = w(2, "per") - 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < per} tone={t > per ? INK : undefined} solid={t > per} size={64}>{t > per ? <><Ico n="user" size={80} color="#fff" sw={2} />process per user</> : "which model?"}</Box>
    {[0, 1, 2].map((i) => { const ca = E.ca + i * 0.25, ba = E.ba + i * 0.25, y = LOW + 172 + i * 128; return <React.Fragment key={i}>
      <Later at={ca} x={L} y={y} w={330} h={112} tone={INK} size={46} ghost="client?"><Ico n="client" size={58} sw={2} />client {i + 1}</Later>
      <Wire pts={[[378, y + 56], [548, y + 56]]} draw={p(t, ba - 0.2, 0.4)} color={K.ok} w={11} arrow />
      <Later at={ba} x={560} y={y} w={370} h={112} tone={PROC} solid size={46} ghost="?"><Ico n="cpu" size={58} color="#fff" sw={2} />backend {i + 1}</Later>
    </React.Fragment>; })}
    <Box x={L} y={LOW + 560} w={SAFE} h={122} q={pop(t, a + 0.3, 0.45)} dashed={t < E.one} tone={t > E.one ? PROC : undefined} size={54}>{t > E.one ? "1 client = exactly 1 backend" : "how many each?"}</Box>
  </>;
};
const PmStage: React.FC = () => {
  const t = useT(), a = l(3) - 0.1, cl = w(3, "clients") - 0.1, no = w(3, "తెలియదు") - 0.1, su = w(3, "supervisor") - 0.1, wt = w(3, "ఎదురుచూస్తుంది") - 0.1;
  return <>
    <Panel y={LOW} h={300} q={p(t, a, 0.5)} icon="client" title="how many clients?" size={50} right={<Pill s="unknown" bg={K.ink} size={40} show={pop(t, no, 0.4)} />}>
      {Array.from({ length: 5 }, (_, i) => { const h = t > cl + i * 0.15; return <Box key={i} x={24 + i * 168} y={108} w={152} h={160} dashed={!h || i > 2} tone={h && i <= 2 ? INK : undefined} size={70} q={h ? mix(0.6, 1, pop(t, cl + i * 0.15, 0.4)) : 1}>{h && i <= 2 ? <Ico n="client" size={78} sw={2} /> : "?"}</Box>; })}
    </Panel>
    <Later at={su} x={L} y={LOW + 322} w={SAFE} h={190} tone={DATA} col gap={6} size={60} ghost="who waits for them?"><span style={{ display: "flex", alignItems: "center", gap: 20 }}><Ico n="clock" size={74} color={K.page} sw={2} />supervisor process</span><span style={{ fontSize: 42, fontWeight: 660, color: K.ink, opacity: p(t, wt, 0.3) }}>waits for new connections</span></Later>
    <Later at={E.pm} x={L} y={LOW + 534} w={SAFE} h={148} tone={DATA} solid size={72} ghost="its name?"><Ico n="flag" size={88} color="#fff" sw={2} />postmaster</Later>
  </>;
};
const Spawn: React.FC = () => {
  const t = useT(), a = l(4) - 0.1, li = w(4, "listen") - 0.1, rq = w(4, "request") - 0.1, nw = w(4, "కొత్త") - 0.1;
  return <>
    <Panel y={LOW} h={210} q={p(t, a, 0.5)} icon="flag" title="postmaster" size={54} tone={K.page} bg={K.pageBg} right={<Pill s="listens on a TCP port" bg={K.page} size={38} show={pop(t, li, 0.4)} />}>
      <Txt x={30} y={110} size={44} weight={700} color={K.ink} o={p(t, li + 0.4, 0.4)}>one new process per connection</Txt>
    </Panel>
    <Later at={rq} x={L} y={LOW + 232} w={420} h={200} tone={INK} col gap={6} size={46} ghost="?"><Ico n="send" size={76} sw={2} />connection request</Later>
    <Wire pts={[[470, LOW + 332], [544, LOW + 332]]} draw={p(t, nw - 0.3, 0.4)} color={K.ok} w={13} arrow />{t > rq ? <Dot a={[300, LOW + 332]} b={[540, LOW + 332]} at={rq} loop={1.1} c={K.ink} s={34} /> : null}
    <Later at={E.bb} x={556} y={LOW + 232} w={374} h={200} tone={PROC} solid col gap={6} size={50} ghost="what happens?"><Ico n="cpu" size={80} color="#fff" sw={2} />new backend</Later>
    <Box x={L} y={LOW + 454} w={SAFE} h={228} q={pop(t, a + 0.3, 0.45)} dashed={t < nw} tone={t > nw ? PROC : undefined} col gap={8} size={56}>{t > nw ? <><span>spawns a backend</span><span style={{ fontSize: 44, fontWeight: 650, color: K.ink }}>for every connection request</span></> : "for each request?"}</Box>
  </>;
};
const ShmStage: React.FC = () => {
  const t = useT(), a = l(5) - 0.1, tg = w(5, "కలిసి") - 0.1;
  return <>
    {[0, 1, 2].map((i) => { const tone = i === 1 ? DATA : PROC; return <React.Fragment key={i}>
      <Box x={L + i * 300} y={LOW} w={290} h={150} tone={tone} col gap={2} size={44} q={pop(t, a + i * 0.12, 0.4)}><Ico n={i === 1 ? "flag" : "cpu"} size={62} color={tone.c} sw={2} />{i === 1 ? "postmaster" : "backend"}</Box>
      <Wire pts={[[L + 145 + i * 300, LOW + 156], [L + 145 + i * 300, LOW + 226]]} draw={p(t, E.shm + i * 0.15, 0.4)} color={K.ink} w={11} arrow />
      {t > E.shm ? <Dot a={[L + 145 + i * 300, LOW + 160]} b={[L + 145 + i * 300, LOW + 224]} at={E.shm} loop={0.9} off={i * 0.3} c={K.ink} s={28} /> : null}
    </React.Fragment>; })}
    <Later at={E.shm} x={L} y={LOW + 234} w={SAFE} h={190} tone={INK} solid size={66} ghost="where do they meet?"><Ico n="mem" size={86} color="#fff" sw={2} />shared memory</Later>
    <Later at={E.sem} x={L} y={LOW + 444} w={SAFE} h={110} tone={INK} size={52} ghost="and?"><Ico n="lock" size={64} sw={2} />+ semaphores</Later>
    <Box x={L} y={LOW + 574} w={SAFE} h={108} q={pop(t, a + 0.3, 0.45)} dashed={t < tg} tone={t > tg ? PROC : undefined} size={52}>{t > tg ? "they work together" : "how do they work?"}</Box>
  </>;
};
const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.ps + 0.5) return null;
  const hot = t < E.ba ? "ca" : t < l(3) - 0.1 ? "" : t < l(4) - 0.1 ? (t > E.pm ? "pm" : "") : t < l(5) - 0.1 ? (t > E.bb ? "" : t > E.cb ? "cb" : "pm") : t > E.shm ? "shm" : "";
  const S: [number, number, React.ReactNode][] = [[2, 3, <PerUser />], [3, 4, <PmStage />], [4, 5, <Spawn />], [5, 6, <ShmStage />]];
  return <World a={T.board} b={T.ps} cam={calm(T.board, l(3), l(4), l(5))}><Map_ at={BOARD} hot={hot} />{S.map(([a, b, n]) => <Stage key={a} a={a === 2 ? T.board : l(a) - 0.1} b={b === 6 ? T.ps + 1 : l(b) - 0.1}>{n}</Stage>)}</World>;
};

// ===== 4. Real ps output, local PostgreSQL 16 test server (2026-12-19), output trimmed =====
const PS = { cmd: w(6, "Linux") - 0.2, out: w(6, "list") + 0.1, pm: w(7, "postmaster") - 0.1, op: w(7, "options") - 0.1, bg: w(8, "background") - 0.1, two: w(8, "launchers") - 0.1, cl: w(9, "client") - 0.1, us: w(9, "User") - 0.1, db: w(9, "database") - 0.1, ho: w(9, "host") - 0.1, ac: w(9, "activity") - 0.1, idle: w(9, "idle") - 0.1 };
const HL = ["checkpointer", "background writer", "walwriter", "autovacuum launcher", "logical replication launcher"];
const psPages: TermPage[] = [{ from: T.ps, to: 999, lines: [
  { t: PS.cmd, pr: "$ ", s: "ps -u postgres -o cmd", cps: 18 }, { t: PS.out, k: "out", s: "CMD" }, { t: PS.out + 0.1, k: "out", s: ".../16/bin/postgres -D .../16/main ..." },
  ...HL.map((s, i) => ({ t: PS.out + 0.2 + i * 0.1, k: "out" as const, s: `postgres: 16/main: ${s}` })), { t: PS.out + 0.8, k: "out", s: "postgres: 16/main: app appdb [local] idle" }],
  marks: [{ t: PS.pm, line: 2, col: 0, len: 19, color: K.page }, ...HL.map((s, i) => ({ t: PS.bg + i * 0.12, line: 3 + i, col: 19, len: s.length, color: K.wal })), { t: PS.cl, line: 8, col: 19, len: 22, color: K.ok }] }];
const FIELDS: [string, string, number][] = [["user", "app", PS.us], ["database", "appdb", PS.db], ["host", "[local]", PS.ho], ["activity", "idle", PS.ac]];
const PsScene: React.FC = () => {
  const t = useT();
  const row = (y: number, at: number, ic: string, s: string, n: string, tone: typeof PROC, ghost: string) => <Later at={at} x={L} y={y} w={SAFE} h={140} tone={tone} size={54} ghost={ghost} style={{ justifyContent: "flex-start", padding: "0 30px", gap: 22 }}><Ico n={ic} size={70} color={tone.c} sw={2} />{s}<span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 56 }}>{n}</span></Later>;
  return (
    <World a={T.ps} b={T.vary} cam={calm(T.ps, PS.out, PS.bg, PS.cl)}>
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={530} title="test server (PostgreSQL 16), output trimmed" pages={psPages} /></Abs>
      <Box x={L} y={880} w={SAFE} h={120} q={pop(t, T.ps + 0.2, 0.45)} dashed={t < PS.cmd} tone={t > PS.cmd ? INK : undefined} size={50}>{t > PS.op ? "the postmaster, with its start options" : t > PS.cmd ? <><Ico n="client" size={64} sw={2} />every process of the postgres user</> : "let's look"}</Box>
      {row(1020, PS.pm, "flag", "postmaster", "1", DATA, "first line?")}
      {row(1176, PS.bg, "loop", "background processes", t > PS.two ? "5" : "", HELP, "then?")}
      {t < PS.us ? row(1332, PS.cl, "cpu", "client backend", "1", PROC, "last line?") : FIELDS.map(([k, v, at], i) => { const h = t > at, idle = i === 3 && t > PS.idle; return <Box key={k} x={L + i * 226} y={1332} w={212} h={170} col gap={4} dashed={!h} tone={h ? PROC : undefined} solid={idle} q={h ? mix(0.6, 1, pop(t, at, 0.4)) : 1} size={40} mono><span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 660, color: idle ? "#fff" : K.ink }}>{k}</span>{h ? v : "?"}</Box>; })}
    </World>
  );
};

// ===== 5. It depends on settings and role =====
const V = { st: w(10, "Settings") - 0.1, ro: w(10, "role") - 0.1, av: w(11, "autovacuum", 1) - 0.1, def: w(11, "Default") - 0.1, ar: w(12, "Archiver") - 0.1, on: w(12, "archive_mode", 1) - 0.1, rs: w(12, "restart") - 0.1, see: w(12, "కనిపించింది") - 0.1, sr: w(13, "Streaming") - 0.1, pr: w(13, "primary") - 0.1, ws: w(13, "walsender") - 0.1, sb: w(13, "standby") - 0.1, wr: w(13, "walreceiver") - 0.1, pq: w(14, "Parallel", 0) - 0.1, pw: w(14, "workers") - 0.1, mx: w(14, "max_worker_processes") - 0.1, d8: w(14, "8") - 0.1 };
const VARY: MapAt = { ...ALL, help: [0, 0, 0, 0, 0, V.see], rep: V.ws, par: V.pq };
const workersAt = (t: number) => (t < V.pw ? 0 : [2, 3, 1, 4, 2, 0, 3][Math.floor((t - V.pw) / 0.7) % 7]);
const Vary1: React.FC = () => {
  const t = useT(), a = T.vary + 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={170} q={pop(t, a, 0.45)} tone={BAD} col gap={2} size={56}><span>not the same on every server</span><span style={{ fontSize: 42, fontWeight: 650, color: K.ink }}>the list changes</span></Box>
    <Panel y={LOW + 192} w={434} h={490} q={p(t, a + 0.15, 0.5)} dashed={t < V.st} icon="pen" title="settings" size={52} tone={t > V.st ? K.wal : K.ink}>
      {["autovacuum", "archive_mode", "max_worker_proc."].map((s, i) => <Later key={s} at={V.st + 0.2 + i * 0.25} x={22} y={104 + i * 122} w={382} h={104} tone={HELP} size={36} mono>{s}</Later>)}
    </Panel>
    <Panel x={L + 456} y={LOW + 192} w={434} h={490} q={p(t, a + 0.3, 0.5)} dashed={t < V.ro} icon="db" title="server role" size={52} tone={t > V.ro ? K.ok : K.ink}>
      {["primary", "standby"].map((s, i) => <Later key={s} at={V.ro + 0.2 + i * 0.3} x={22} y={104 + i * 180} w={382} h={160} tone={PROC} size={54}>{s}</Later>)}
    </Panel>
  </>;
};
const Vary2: React.FC = () => {
  const t = useT(), a = l(11) - 0.1;
  return <>
    <Panel y={LOW} h={250} q={p(t, a, 0.5)} icon="loop" title="autovacuum launcher" size={56} tone={K.wal} bg={K.walBg}><Txt x={30} y={116} size={46} weight={700} o={p(t, V.av, 0.4)}>depends on one setting:</Txt></Panel>
    <Later at={V.av} x={L} y={LOW + 272} w={SAFE} h={200} tone={INK} solid size={72} mono ghost="which setting?">autovacuum = on</Later>
    <Later at={V.def} x={L} y={LOW + 494} w={SAFE} h={188} tone={PROC} size={64} ghost="the default?"><Icon n="check" size={80} color={K.ok} sw={3.2} />on by default</Later>
  </>;
};
const Vary3: React.FC = () => {
  const t = useT(), a = l(12) - 0.1;
  return <>
    <Later at={V.ar} x={L} y={LOW} w={SAFE} h={140} tone={HELP} solid size={64} ghost="the archiver?"><Ico n="disk" size={80} color="#fff" sw={2} />archiver</Later>
    <Later at={V.on} x={L} y={LOW + 160} w={420} h={150} tone={INK} size={42} mono col gap={0} ghost="1?"><span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 660 }}>step 1</span>archive_mode = on</Later>
    <Wire pts={[[466, LOW + 235], [500, LOW + 235]]} draw={p(t, V.rs - 0.2, 0.3)} color={K.ink} w={11} arrow />
    <Later at={V.rs} x={510} y={LOW + 160} w={420} h={150} tone={INK} size={50} col gap={0} ghost="2?"><span style={{ fontSize: 32, fontWeight: 660 }}>step 2</span>restart</Later>
    <Dark y={LOW + 332} h={180} size={34} q={pop(t, a + 0.2, 0.45)} lines={[{ t: a + 0.2, pr: "$ ", s: "ps -u postgres -o cmd | grep -i archiv" }, { t: V.see, s: "postgres: 16/main: archiver", c: "#ffb37a" }]} />
    <Box x={L} y={LOW + 534} w={SAFE} h={148} q={pop(t, a + 0.3, 0.45)} dashed={t < V.see} tone={t > V.see ? HELP : undefined} size={54}>{t > V.see ? <><Icon n="check" size={70} color={K.wal} sw={3.2} />on my test server: it appeared</> : "does it appear?"}</Box>
  </>;
};
const Vary4: React.FC = () => {
  const t = useT(), a = l(13) - 0.1, flow = t > V.wr;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < V.sr} tone={t > V.sr ? INK : undefined} size={56}>{t > V.sr ? <><Ico n="copy" size={70} sw={2} />streaming replication</> : "with replication?"}</Box>
    <Panel y={LOW + 150} w={420} h={532} q={p(t, a + 0.15, 0.5)} dashed={t < V.pr} icon="db" title="primary" size={54} tone={t > V.pr ? K.ink : K.ink}>
      <Later at={V.ws} x={22} y={300} w={368} h={190} tone={PROC} solid col gap={4} size={48}><Ico n="send" size={70} color="#fff" sw={2} />walsender</Later>
    </Panel>
    <Panel x={L + 470} y={LOW + 150} w={420} h={532} q={p(t, a + 0.3, 0.5)} dashed={t < V.sb} icon="db" title="standby" size={54}>
      <Later at={V.wr} x={22} y={300} w={368} h={190} tone={PROC} solid col gap={4} size={48}><Ico n="send" size={70} color="#fff" sw={2} />walreceiver</Later>
    </Panel>
    <Wire pts={[[434, LOW + 545], [506, LOW + 545]]} draw={p(t, V.wr, 0.4)} color={K.ok} w={12} arrow />
    {flow ? [0, 0.5].map((o) => <Dot key={o} a={[436, LOW + 545]} b={[504, LOW + 545]} at={V.wr} loop={0.9} off={o} c={K.ok} s={28} />) : null}
    <Txt x={L + 28} y={LOW + 250} w={364} size={36} weight={650} color={K.sub} o={p(t, V.ws, 0.3)}>sends WAL</Txt><Txt x={L + 498} y={LOW + 250} w={364} size={36} weight={650} color={K.sub} o={p(t, V.wr, 0.3)}>receives WAL</Txt>
  </>;
};
const Vary5: React.FC = () => {
  const t = useT(), a = l(14) - 0.1, n = workersAt(t);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < V.pq} tone={t > V.pq ? INK : undefined} size={56}>{t > V.pq ? <><Ico n="bolt" size={70} sw={2} />parallel query</> : "a parallel query?"}</Box>
    <Panel y={LOW + 150} h={300} q={p(t, a + 0.15, 0.5)} dashed={t < V.pw} icon="cpu" title={t > V.pw ? "parallel workers" : "who helps?"} size={52} tone={t > V.pw ? K.wal : K.ink} right={<Pill s="come and go" bg={K.wal} size={38} show={pop(t, V.pw + 0.5, 0.4)} />}>
      {Array.from({ length: 8 }, (_, i) => { const u = t > V.pw && i < n; return <Box key={i} x={22 + i * 104} y={110} w={92} h={150} r={20} dashed={!u} tone={u ? HELP : undefined} solid={u} size={40}>{u ? <Ico n="cpu" size={54} color="#fff" sw={2} /> : ""}</Box>; })}
    </Panel>
    <Later at={V.mx} x={L} y={LOW + 472} w={SAFE} h={210} tone={INK} col gap={8} size={48} mono ghost="the pool size?"><span>max_worker_processes</span><span style={{ fontFamily: SANS, fontSize: 46, opacity: p(t, V.d8, 0.3) }}>default: <b style={{ fontFamily: MONO }}>8</b></span></Later>
  </>;
};
const Vary: React.FC = () => {
  const t = useT(); if (t < T.vary - 0.05 || t > T.psa + 0.5) return null;
  const hot = t > V.pq ? "" : t > V.sr ? (t > V.ws ? "rep" : "") : t > V.ar ? (t > V.see ? "archiver" : "") : t > V.av - 0.5 && t < l(12) - 0.1 ? "autovacuum" : "";
  const S: [number, number, React.ReactNode][] = [[10, 11, <Vary1 />], [11, 12, <Vary2 />], [12, 13, <Vary3 />], [13, 14, <Vary4 />], [14, 15, <Vary5 />]];
  return <World a={T.vary} b={T.psa} cam={calm(T.vary, l(11), l(12), l(13), l(14))}><Map_ at={VARY} hot={hot} workers={workersAt(t)} />{S.map(([a, b, n]) => <Stage key={a} a={a === 10 ? T.vary : l(a) - 0.1} b={b === 15 ? T.psa + 1 : l(b) - 0.1}>{n}</Stage>)}</World>;
};

// ===== 6. pg_stat_activity, real output from the same test server =====
const DB = "appdb=# ", D2 = "appdb-# ";
const Q = { sel: w(15, "pg_stat_activity") - 0.4, out: l(16) - 0.1, rows: w(16, "rows") - 0.1, cl: w(16, "client") - 0.1, pm: w(16, "Postmaster") - 0.1 };
const OUT = [" 855 | logical replication launcher", " 854 | autovacuum launcher", " 892 | client backend", " 851 | background writer", " 850 | checkpointer", " 853 | walwriter"];
const psaPages: TermPage[] = [{ from: T.psa, to: 999, lines: [
  { t: Q.sel, pr: DB, s: "SELECT pid, backend_type", cps: 20 }, { t: Q.sel + 1.4, pr: D2, s: "  FROM pg_stat_activity;", cps: 20 },
  { t: Q.out, k: "out", s: " pid |         backend_type" }, { t: Q.out + 0.1, k: "out", s: "-----+------------------------------" },
  ...OUT.map((s, i) => ({ t: Q.out + 0.2 + i * 0.1, k: "out" as const, s })), { t: Q.out + 0.9, k: "out", s: "(6 rows)" }],
  marks: [{ t: Q.rows, line: 10, col: 0, len: 8, color: K.page }, { t: Q.cl, line: 6, col: 7, len: 14, color: K.ok }] }];
const PsaScene: React.FC = () => {
  const t = useT();
  return (
    <World a={T.psa} b={T.kill} cam={calm(T.psa, Q.out, Q.cl)} from="right">
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={640} title="psql: appdb (PostgreSQL 16)" pages={psaPages} /></Abs>
      <Later at={Q.rows} x={L} y={1030} w={434} h={200} tone={DATA} solid col gap={0} size={84} ghost="how many?">6<span style={{ fontSize: 42, fontWeight: 660 }}>rows</span></Later>
      <Later at={Q.cl} x={L + 456} y={1030} w={434} h={200} tone={PROC} solid col gap={0} size={84} ghost="clients?">1<span style={{ fontSize: 42, fontWeight: 660 }}>client backend</span></Later>
      <Box x={L} y={1252} w={SAFE} h={250} q={pop(t, T.psa + 0.3, 0.45)} dashed={t < Q.pm} tone={t > Q.pm ? INK : undefined} col gap={8} size={60}>{t > Q.pm ? <><span style={{ display: "flex", alignItems: "center", gap: 20 }}><Icon n="eyeoff" size={80} sw={2.4} />postmaster</span><span style={{ fontSize: 46, fontWeight: 660 }}>not in this list</span></> : "and the postmaster?"}</Box>
    </World>
  );
};

// ===== 7. kill -9 and the safe way: real log from the test server =====
const X = { mis: w(17, "mistake") - 0.1, kill: w(17, "kill") - 0.1, log: w(18, "log") - 0.1, term: w(18, "terminate") - 0.1, re: w(19, "reinitialize") - 0.1, rec: w(19, "recovery") - 0.1, why: w(19, "చనిపోయిన") - 0.1, cor: w(19, "corrupt") - 0.1 };
const Z = { fn: w(20, "pg_terminate_backend") - 0.2, one: w(20, "ఒక్క") - 0.1, ok: w(20, "ఆగింది") - 0.1 };
const CRASH: Crash = { kill: w(18, "kill") - 0.1, term: X.term, rec: X.rec, back: l(20) - 0.4 };
const KillStage: React.FC = () => {
  const t = useT(), a = l(17) - 0.1, LG = "#ffb0b8";
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < X.kill} tone={t > X.mis ? BAD : undefined} solid={t > X.kill} size={56}>{t > X.kill ? <><Icon n="x" size={74} color="#fff" sw={3.2} />kill -9 on one backend</> : t > X.mis ? "a common mistake" : "a stuck session?"}</Box>
    <Dark y={LOW + 150} h={414} size={28} q={pop(t, a + 0.2, 0.45)} lines={[{ t: X.kill + 0.3, pr: "# ", s: "kill -9 974" },
      { t: X.log, s: "LOG:  server process (PID 974)", c: LG }, { t: X.log + 0.1, s: "      was terminated by signal 9: Killed", c: LG },
      { t: X.term, s: "LOG:  terminating any other active", c: LG }, { t: X.term + 0.1, s: "      server processes", c: LG },
      { t: X.re, s: "LOG:  all server processes terminated;", c: "#c9d1dc" }, { t: X.re + 0.1, s: "      reinitializing", c: "#c9d1dc" },
      { t: X.rec, s: "LOG:  database system was not properly", c: "#c9d1dc" }, { t: X.rec + 0.1, s: "      shut down; automatic recovery in progress", c: "#c9d1dc" }]} />
    <Box x={L} y={LOW + 584} w={SAFE} h={98} q={pop(t, a + 0.3, 0.45)} dashed={t < X.term} tone={t > X.cor ? INK : t > X.term ? BAD : undefined} solid={t > X.term && t < X.cor} size={44}>{t > X.cor ? "shared memory possibly corrupted" : t > X.rec ? "then crash recovery" : t > X.term ? "every other session ended too" : "what happens to the others?"}</Box>
  </>;
};
const SafeStage: React.FC = () => {
  const t = useT(), a = l(20) - 0.1;
  return <>
    <Dark y={LOW} h={400} size={30} q={pop(t, a, 0.45)} lines={[{ t: Z.fn, pr: DB, s: "SELECT pg_terminate_backend(1028);" }, { t: Z.fn + 0.6, s: " pg_terminate_backend" }, { t: Z.fn + 0.65, s: "----------------------", c: "#7f8b9b" }, { t: Z.fn + 0.7, s: " t", c: "#8fe0bb" }, { t: Z.fn + 0.75, s: "(1 row)" },
      { t: Z.one - 0.2, s: "-- the ended session sees:", c: "#7f8b9b" }, { t: Z.one, s: "FATAL:  terminating connection due", c: "#ffb37a" }, { t: Z.one + 0.1, s: "  to administrator command", c: "#ffb37a" }]} />
    <Later at={Z.one} x={L} y={LOW + 420} w={SAFE} h={120} tone={INK} size={52} ghost="what ends?"><Ico n="check" size={64} sw={2.4} />only that one session ended</Later>
    <Later at={Z.ok} x={L} y={LOW + 560} w={SAFE} h={122} tone={PROC} solid size={52} ghost="the others?"><Icon n="check" size={70} color="#fff" sw={3.2} />other sessions keep running</Later>
  </>;
};
const Crash_: React.FC = () => {
  const t = useT(); if (t < T.kill - 0.05 || t > T.take + 0.5) return null;
  const safe = t > l(20) - 0.4, hot = safe ? (t > Z.fn && Math.floor(t * 2) % 2 === 0 ? "ba" : "") : t < CRASH.kill ? "bb" : "";
  return <World a={T.kill} b={T.take} cam={calm(T.kill, l(18), X.term, l(19), X.rec, l(20))}>
    {safe ? <Map_ at={ALL} ended={Z.fn + 0.6} hot={hot} /> : <Map_ at={ALL} crash={CRASH} hot={hot} />}
    <Stage a={T.kill} b={l(20) - 0.1}><KillStage /></Stage><Stage a={l(20) - 0.1} b={T.take + 1}><SafeStage /></Stage>
  </World>;
};

// ===== 8. DBA takeaway =====
const Y5 = { con: w(21, "connection") - 0.1, pr: w(21, "process") - 0.1, par: w(21, "Parallel") - 0.1, ab: w(21, "దాదాపు") - 0.1, cost: w(21, "ఖర్చు") - 0.1 };
const Take: React.FC = () => {
  const t = useT();
  return (
    <World a={T.take} b={T.recap} cam={calm(T.take, Y5.par, Y5.cost)} from="right">
      <Panel y={TOP} w={WIDE} h={524}>
        <Txt x={40} y={34} size={44} weight={720} color={K.sub}>DBA takeaway</Txt>
        <Later at={Y5.con} x={34} y={110} w={924} h={170} tone={PROC} solid size={70}>1 connection = 1 process</Later>
        <Later at={Y5.par} x={34} y={306} w={924} h={180} tone={HELP} col gap={2} size={58}><span>1 parallel worker</span><span style={{ fontSize: 46, fontWeight: 660, color: K.ink, opacity: p(t, Y5.ab, 0.3) }}>≈ the cost of another session</span></Later>
      </Panel>
      <Panel y={LOW + 8} h={674} q={p(t, T.take + 0.3, 0.5)} icon="cpu" title="processes on the server" size={50} right={<Pill s={`${t > Y5.par + 0.6 ? 5 : t > Y5.con ? 3 : 0} processes`} bg={K.ink} size={38} show={pop(t, Y5.con, 0.4)} />}>
        {Array.from({ length: 6 }, (_, i) => { const par = i >= 3, at = par ? Y5.par + (i - 3) * 0.3 : Y5.con + i * 0.25, h = t > at && i < 5; return <Box key={i} x={22 + (i % 3) * 282} y={110 + Math.floor(i / 3) * 270} w={266} h={250} col gap={6} dashed={!h} tone={h ? (par ? HELP : PROC) : undefined} solid={h && t > Y5.cost} q={h ? mix(0.6, 1, pop(t, at, 0.4)) : 1} size={40}>{h ? <><Ico n="cpu" size={80} color={t > Y5.cost ? "#fff" : par ? K.wal : K.ok} sw={2} />{par ? "worker" : `session ${i + 1}`}</> : "?"}</Box>; })}
      </Panel>
    </World>
  );
};

// ===== 9. Recap =====
const REC: [string, string, string, number, string, typeof PROC][] = [["flag", "1 postmaster", "the supervisor", w(22, "postmaster"), "pm", DATA], ["cpu", "1 backend", "per connection", w(22, "backend"), "bb", PROC], ["loop", "helpers", "depend on settings", w(22, "helpers"), "autovacuum", HELP], ["check", "pg_terminate_backend", "not kill -9", w(22, "pg_terminate_backend"), "", PROC]];
const Recap: React.FC = () => {
  const t = useT(); let hot = ""; REC.forEach((r) => { if (t > r[3] - 0.1) hot = r[4]; });
  return (
    <World a={T.recap} b={T.outro} cam={calm(T.recap, REC[1][3], REC[3][3])}>
      <Map_ at={ALL} hot={hot} />
      {REC.map(([ic, a, b, at, , tone], i) => { const h = t > at - 0.1, last = i === 3; return <Box key={a} x={L} y={LOW + 8 + i * 170} w={SAFE} h={156} r={30} q={pop(t, T.recap + 0.1 + i * 0.08, 0.35)} dashed={!h} tone={h ? tone : undefined} solid={h && last} size={last ? 44 : 54} mono={last} col gap={0} style={{ alignItems: "flex-start", padding: "0 34px" }}><span style={{ display: "flex", alignItems: "center", gap: 20 }}><Ico n={ic} size={60} color={!h ? K.faint : last ? "#fff" : tone.c} sw={2.1} />{h ? a : "?"}</span><span style={{ fontFamily: SANS, fontSize: 40, fontWeight: 650, color: last && h ? "#fff" : K.ink, paddingLeft: 80 }}>{h ? b : ""}</span></Box>; })}
    </World>
  );
};

// ===== 10. Closing card =====
const O = { cl: w(23, "cluster"), db: w(23, "database"), sc: w(23, "schema"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.db)} next={6} title={[{ s: "Cluster, instance,", at: O.cl }, { s: "database, schema", at: O.db }]} size={84} parts={[["disk", "cluster", O.cl], ["db", "database", O.db], ["index", "schema", O.sc]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1000 }, c(H.pr, 860, 1100, 0.8), c(T.title, 880, 1480), c(w(1, "map") - 0.4, 880, 1400, 0.6),
  c(E.ca - 0.3, 330, 1050, 0.6), c(E.ba - 0.2, 880, 1060, 0.6), c(E.one - 0.3, 880, 1480, 0.6), c(w(3, "clients") - 0.3, 860, 1000, 0.6), c(w(3, "supervisor") - 0.3, 880, 1250, 0.6), c(E.pm - 0.4, 860, 1450, 0.6),
  c(w(4, "listen") - 0.3, 880, 900, 0.6), c(E.cb - 0.3, 420, 1150, 0.6), c(E.bb - 0.3, 860, 1180, 0.6), c(E.shm - 0.4, 860, 1180, 0.6), c(w(5, "కలిసి") - 0.2, 880, 1460, 0.6),
  c(PS.cmd - 0.4, 820, 420, 0.6), c(PS.pm - 0.3, 760, 440, 0.6), c(PS.bg - 0.3, 900, 590, 0.6), c(PS.cl - 0.3, 900, 760, 0.6), c(PS.idle - 0.3, 860, 1440, 0.6),
  c(V.st - 0.3, 400, 1150, 0.6), c(V.ro - 0.3, 850, 1150, 0.6), c(V.av - 0.3, 880, 1220, 0.6), c(V.on - 0.3, 420, 1080, 0.6), c(V.see - 0.3, 880, 1460, 0.6), c(V.ws - 0.3, 400, 1320, 0.6), c(V.wr - 0.3, 860, 1320, 0.6), c(V.pw, 880, 1100, 0.6), c(V.mx - 0.2, 860, 1420, 0.6),
  c(Q.sel - 0.4, 840, 430, 0.6), c(Q.rows - 0.3, 420, 1130, 0.6), c(Q.cl - 0.3, 880, 1130, 0.6), c(Q.pm - 0.3, 860, 1400, 0.6),
  c(X.kill - 0.4, 860, 900, 0.6, true), c(X.term - 0.3, 470, 380, 0.6), c(X.rec - 0.3, 880, 360, 0.6), c(Z.fn - 0.4, 880, 900, 0.6, true), c(Z.ok - 0.3, 860, 1460, 0.6),
  c(Y5.con - 0.3, 880, 500, 0.6), c(Y5.par - 0.3, 880, 700, 0.6), c(Y5.cost, 860, 1300, 0.6),
  c(REC[0][3] - 0.2, 880, 930, 0.5), c(REC[3][3] - 0.2, 880, 1440, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "Why so many processes?" }, { t: T.board, name: "Process per user" }, { t: l(3) - 0.2, name: "The postmaster" }, { t: l(5) - 0.2, name: "Shared memory" }, { t: T.ps, name: "See them live" },
  { t: T.vary, name: "It depends on settings" }, { t: T.psa, name: "Check your server" }, { t: T.kill, name: "Mistake: kill -9" }, { t: T.term, name: "The safe way" }, { t: T.take, name: "DBA takeaway" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 11, 12, 13, 14].map((i) => l(i) - 0.1), T.ps, T.vary, T.psa, T.kill, T.term, T.take, T.recap, T.outro), ...typingSfx(psPages).filter((_, i) => i % 2 === 0), ...typingSfx(psaPages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", H.pr, H.pr + 0.51, H.pr + 1.02, E.ca, E.ba, E.pm, E.cb, E.bb, E.shm, E.sem, PS.pm, PS.bg, PS.cl, ...FIELDS.map((f) => f[2]), V.st, V.ro, V.av, V.on, V.rs, V.ws, V.wr, V.pw, V.mx, Q.rows, Q.cl, Z.one, Y5.con, Y5.par, ...REC.map((r) => r[3]), O.cl, O.db, O.sc),
  ...at("land", CRASH.kill, X.term, Q.pm), ...at("chime", w(2, "సరిగ్గా"), V.see, X.rec + 0.8, Z.ok, w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 5, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep005: React.FC = () => (
  <StudioFull ep={5} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><PsScene /><Vary /><PsaScene /><Crash_ /><Take /><Recap /><Outro />
  </StudioFull>
);
