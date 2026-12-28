// Telugu Episode 15: start, stop, restart and reload PostgreSQL with pg_ctl. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: a command bar with the command of the moment, and a server box with a status pill, the four
// actions (start, stop, restart, reload), the sessions (3 clients), the config files, and three chips (stop mode,
// shared_buffers, pending_restart) whose values follow the story.
// Green = start, running, applied. Red = stop, errors. Orange = restart, attention, pending. Blue = reload, config files.
// Ink = commands.
// All terminal text is real: local Ubuntu 24.04 test container with PostgreSQL 16.16, 2026-12-29 (youtube/ep015/terminal.txt).
// Docs claims (start runs in the background, -l or a redirect, restart = stop then start, reload = SIGHUP rereads the config
// files, three modes with fast the default, immediate = crash recovery and only in emergencies, best not to use SIGKILL,
// setting contexts postmaster and user, pending_restart, pg_file_settings error) checked in postgresql-doc-19.
import React from "react";
import words from "../../../youtube/ep015/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, WordT, World, clickSfx, clock, p, pop, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA, Dark, Dot, INK, Later, PROC, Stage, TitlePage, Tone, WAL as CH, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const GRN = "#8fe0bb", GR = "#7f8b9b", RED = "#ff8f9a", ORG = "#ffb27a", BLU = "#9cc0ff";
const NOLIG: React.CSSProperties = { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };
const lineAt = (t: number) => { let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; }); return li; };
const M: React.FC<{ children: React.ReactNode; size?: number; c?: string }> = ({ children, size, c }) => <span style={{ fontFamily: MONO, fontSize: size, color: c, ...NOLIG }}>{children}</span>;
type DL = { t: number; s: string; pr?: string; c?: string };
const Term: React.FC<{ y: number; h: number; size: number; q: number; lines: DL[] }> = (b) => <Abs x={0} y={0} w={1} h={1} style={NOLIG}><Dark {...b} /></Abs>;
const GREYL = "#c3c9d2";
const after = (t: number, i: number, s: string, n?: number) => t > w(i, s, n) - 0.1;

// ===== the server state over time =====
type St = "stopped" | "running" | "starting" | "restarting" | "waiting" | "shutting down" | "aborted" | "recovering";
const stateAt = (t: number): St => {
  const li = lineAt(t);
  if (li < 3) return "stopped";
  if (li === 3) return after(t, 3, "Start") ? "running" : "stopped";
  if (li === 4) return after(t, 4, "Restart") ? (t < w(4, "start") ? "restarting" : "running") : after(t, 4, "Stop", 0) ? "stopped" : "running";
  if (li === 6) return after(t, 6, "ready") ? "running" : after(t, 6, "Start") ? "starting" : "stopped";
  if (li === 7) return after(t, 7, "Restart") && t < w(7, "start") ? "restarting" : "running";
  if (li === 8) return t > w(8, "client") + 1.2 ? "stopped" : after(t, 8, "Smart") ? "waiting" : "running";
  if (li === 9) return after(t, 9, "shut") ? "stopped" : after(t, 9, "rollback") ? "shutting down" : "running";
  if (li === 10) return after(t, 10, "crash") ? "recovering" : after(t, 10, "abort") ? "aborted" : "running";
  if (li === 11) return t > w(11, "progress") + 0.4 ? "running" : after(t, 11, "తర్వాత") ? "recovering" : "stopped";
  if (li === 18) return after(t, 18, "Restart") && t < w(18, "Restart") + 0.9 ? "restarting" : "running";
  return "running";
};
const ST: Record<St, string> = { stopped: K.faint, running: K.ok, starting: K.wal, restarting: K.wal, waiting: K.wal, "shutting down": K.wal, aborted: K.bad, recovering: K.wal };
/** the three client sessions: on, off or rolled back */
const sessAt = (t: number): ("on" | "off" | "bad")[] => {
  const li = lineAt(t), s = stateAt(t);
  if (li === 8 && after(t, 8, "Smart")) return [0, 1, 2].map((i) => (t > w(8, "client") + i * 0.5 ? "off" : "on"));
  if (li === 9 && after(t, 9, "rollback")) return [0, 1, 2].map(() => (after(t, 9, "disconnect") ? "off" : "bad"));
  return [0, 1, 2].map(() => (s === "running" || s === "waiting" ? "on" : "off"));
};
type Act = "start" | "stop" | "restart" | "reload" | null;
const actAt = (t: number): Act => {
  const li = lineAt(t);
  if (li === 3 || li === 6 || li === 11) return after(t, li, li === 11 ? "తర్వాత" : "Start") ? "start" : li === 11 ? "stop" : null;
  if (li === 4) return after(t, 4, "Restart") ? "restart" : after(t, 4, "Stop", 0) ? "stop" : null;
  if (li === 5 || li === 15 || li === 17 || li === 19) return "reload";
  if (li === 7) return after(t, 7, "Restart") ? "restart" : "reload";
  if (li >= 8 && li <= 10) return "stop";
  if (li === 12) return "stop";
  if (li === 18) return after(t, 18, "Restart") && t < w(18, "256") ? "restart" : null;
  if (li === 21) return "reload";
  return null;
};

// ===== the map (top zone, screen pixels) =====
const START = "pg_ctl -D demo -l demo.log start", RESTART = "pg_ctl -D demo -l demo.log restart", RELOAD = "pg_ctl -D demo reload", STOPI = "pg_ctl -D demo stop -m immediate";
const cmdAt = (t: number): { s: string; tone: Tone; pr?: string } | null => {
  const li = lineAt(t), q = { pr: "postgres=#" };
  if (li < 2 || (li === 2 && !after(t, 2, "pg_ctl"))) return null;
  if (li === 2) return { s: after(t, 2, "D") ? "pg_ctl -D demo" : "pg_ctl", tone: INK };
  if (li === 3 || li === 6 || li === 11) return { s: START, tone: PROC };
  if (li === 4) return after(t, 4, "Restart") ? { s: RESTART, tone: CH } : { s: "pg_ctl -D demo stop", tone: BAD };
  if (li === 5) return { s: RELOAD, tone: DATA };
  if (li === 7) return after(t, 7, "Restart") ? { s: RESTART, tone: CH } : { s: RELOAD, tone: DATA };
  if (li === 8) return { s: "pg_ctl -D demo stop -m smart", tone: BAD };
  if (li === 9) return { s: "pg_ctl -D demo stop -m fast", tone: BAD };
  if (li === 10 || li === 12) return { s: STOPI, tone: BAD };
  if (li === 13 || li === 14) return { s: "SELECT name, context FROM pg_settings …", tone: INK, ...q };
  if (li === 15) return after(t, 15, "pg_reload_conf") ? { s: "SELECT pg_reload_conf();", tone: DATA, ...q } : { s: "ALTER SYSTEM SET … = '500ms';", tone: INK, ...q };
  if (li === 16) return { s: "SHOW log_min_duration_statement;", tone: PROC, ...q };
  if (li === 17) return after(t, 17, "reload") ? { s: "SELECT pg_reload_conf();", tone: DATA, ...q } : { s: "… SET shared_buffers = '256MB';", tone: INK, ...q };
  if (li === 18) return after(t, 18, "256") ? { s: "SHOW shared_buffers;", tone: PROC, ...q } : after(t, 18, "Restart") ? { s: RESTART, tone: CH } : after(t, 18, "pending_restart") ? { s: "… WHERE pending_restart;", tone: CH, ...q } : { s: "SHOW shared_buffers;", tone: INK, ...q };
  if (li === 19) return after(t, 19, "pg_reload_conf") ? { s: "SELECT pg_reload_conf();", tone: DATA, ...q } : { s: "echo 'work_mem = 64XB' >> demo/postgresql.conf", tone: BAD };
  if (li === 20) return { s: "SELECT … FROM pg_file_settings …", tone: BAD, ...q };
  return { s: RELOAD, tone: DATA };
};
const CmdBar: React.FC = () => {
  const t = useT(), c = cmdAt(t);
  if (!c) return <Box x={L} y={316} w={1000} h={92} r={26} dashed size={40}>which command?</Box>;
  const col = c.tone === INK ? "#e9edf3" : c.tone === BAD ? RED : c.tone === CH ? ORG : c.tone === DATA ? BLU : GRN;
  const n = c.s.length + (c.pr ?? "$").length + 1, size = Math.max(30, Math.min(40, Math.floor(930 / (n * 0.6))));
  return <Abs x={L} y={316} w={1000} h={92} style={{ background: K.term, borderRadius: 26, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", fontFamily: MONO, fontSize: size, fontWeight: 650, color: col, whiteSpace: "pre", ...NOLIG }}>
    <span style={{ color: GR }}>{c.pr ?? "$"}</span><span>{c.s}</span></Abs>;
};
const Two: React.FC<{ a: React.ReactNode; b: React.ReactNode; sa?: number; sb?: number; mb?: boolean }> = ({ a, b, sa = 36, sb = 31, mb }) => <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.18 }}><span style={{ fontSize: sa }}>{a}</span><span style={{ fontSize: sb, fontWeight: 650, opacity: 0.92, ...(mb ? { fontFamily: MONO, ...NOLIG } : {}) }}>{b}</span></span>;
const ACT: [Exclude<Act, null>, string, Tone, string, number][] = [["start", "power", PROC, "3", 0], ["stop", "power", BAD, "4", 0], ["restart", "loop", CH, "4", 1], ["reload", "file", DATA, "5", 0]];
const actOn = (t: number, a: Exclude<Act, null>) => a === "start" ? (lineAt(t) > 3 || after(t, 3, "Start")) : a === "stop" ? (lineAt(t) > 4 || after(t, 4, "Stop", 0)) : a === "restart" ? (lineAt(t) > 4 || after(t, 4, "Restart")) : (lineAt(t) > 5 || after(t, 5, "Reload"));
const Server: React.FC = () => {
  const t = useT(), li = lineAt(t), s = stateAt(t), a = actAt(t), ses = sessAt(t), box = li >= 2;
  const cfg = li === 19 && after(t, 19, "typo") ? { a: "postgresql.conf", b: "work_mem = 64XB", tone: BAD, solid: true, mb: true }
    : li === 20 ? { a: "config error", b: "logged, ignored", tone: BAD, solid: false }
    : (li === 5 && after(t, 5, "Config")) || (li === 15 && after(t, 15, "pg_reload_conf")) || (li === 17 && after(t, 17, "reload")) ? { a: "config files", b: "reread", tone: DATA, solid: true }
    : { a: "config files", b: "postgresql.conf", tone: DATA, solid: false, mb: true };
  const mode = lineAt(t) < 8 || (li === 8 && !after(t, 8, "3")) ? null : li === 8 ? (after(t, 8, "Smart") ? "smart" : "?") : li === 9 ? "fast" : li <= 12 ? "immediate" : "fast";
  const sb = li > 14 || (li === 14 && after(t, 14, "shared_buffers")) ? (li > 18 || (li === 18 && t > w(18, "Restart") + 0.9) ? "256MB" : "128MB") : null;
  const pend = li === 18 && after(t, 18, "pending_restart") ? (t > w(18, "Restart") + 0.9 ? "false" : "true") : li > 18 ? "false" : null;
  const chip = (i: number, lab: string, v: string | null, tone: Tone, solid: boolean) => { const on = v !== null; return <Abs key={lab} x={16 + i * 326} y={300} w={318} h={86} style={{ borderRadius: 20, background: on ? (solid ? tone.c : tone.bg) : K.soft, border: `4px ${on ? "solid" : "dashed"} ${on ? tone.c : GREYL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: on ? (solid ? "#fff" : tone.c) : K.faint, lineHeight: 1.12 }}>
    <span style={{ fontFamily: i ? MONO : SANS, fontSize: 31, fontWeight: 720, ...NOLIG }}>{lab}</span><span style={{ fontFamily: MONO, fontSize: 31, fontWeight: 700, ...NOLIG }}>{on ? v : "?"}</span></Abs>; };
  return <Abs x={L} y={426} w={1000} h={400} style={{ background: "#fff", borderRadius: 34, border: `4px ${box ? "solid" : "dashed"} ${box ? K.ink : GREYL}`, boxShadow: "0 26px 44px -28px rgba(24,32,48,.35)" }}>
    <Abs x={22} y={14} w={600} h={56} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 770, color: K.ink, whiteSpace: "nowrap" }}><Ico n="db" size={46} color={K.ink} sw={2} />PostgreSQL server <M size={31} c={K.sub}>demo</M></Abs>
    <Abs x={560} y={14} w={420} h={56} style={{ display: "flex", justifyContent: "flex-end" }}><Pill s={s} bg={ST[s]} icon={s === "running" ? "check" : s === "aborted" ? "x" : s === "stopped" ? "power" : "clock"} size={31} /></Abs>
    {ACT.map(([n, ic, tone], i) => { const on = actOn(t, n), solid = a === n; return <Abs key={n} x={16 + i * 244} y={80} w={236} h={100} style={{ borderRadius: 22, background: on ? (solid ? tone.c : tone.bg) : K.soft, border: `4px ${on ? "solid" : "dashed"} ${on ? tone.c : GREYL}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: on ? (solid ? "#fff" : tone.c) : K.faint, fontFamily: SANS, fontSize: 38, fontWeight: 760, transform: `scale(${solid ? 1 + 0.015 * Math.sin(t * 5) : 1})` }}>
      <Ico n={on ? ic : "clock"} size={44} color={on ? (solid ? "#fff" : tone.c) : K.faint} sw={2.2} />{on ? n : "?"}</Abs>; })}
    <Abs x={16} y={194} w={480} h={92} style={{ borderRadius: 22, background: li === 5 && after(t, 5, "sessions") ? K.ok : K.soft, border: `4px solid ${li === 5 && after(t, 5, "sessions") ? K.ok : K.line}`, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", fontFamily: SANS, fontSize: 36, fontWeight: 740, color: li === 5 && after(t, 5, "sessions") ? "#fff" : K.ink }}>
      sessions
      {ses.map((x, i) => <span key={i} style={{ marginLeft: i ? 0 : "auto", width: 66, height: 66, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", background: x === "on" ? K.okBg : x === "bad" ? K.badBg : "#fff", border: `4px ${x === "off" ? "dashed" : "solid"} ${x === "on" ? K.ok : x === "bad" ? K.bad : GREYL}` }}>
        {x === "bad" ? <Icon n="x" size={36} color={K.bad} sw={3} /> : <Ico n="user" size={38} color={x === "on" ? K.ok : GREYL} sw={2.2} />}</span>)}
    </Abs>
    <Abs x={512} y={194} w={472} h={92} style={{ borderRadius: 22, background: cfg.solid ? cfg.tone.c : cfg.tone.bg, border: `4px solid ${cfg.tone.c}`, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", color: cfg.solid ? "#fff" : cfg.tone.c, fontFamily: SANS, fontWeight: 740, whiteSpace: "nowrap" }}>
      <Ico n="file" size={48} color={cfg.solid ? "#fff" : cfg.tone.c} sw={2.1} /><Two a={cfg.a} b={cfg.b} sa={33} mb={cfg.mb} /></Abs>
    {chip(0, "stop mode", mode, mode === "immediate" ? BAD : mode === "smart" ? PROC : CH, li >= 8 && li <= 10)}
    {chip(1, "shared_buffers", sb, sb === "256MB" ? PROC : CH, li === 17 || li === 18)}
    {chip(2, "pending_restart", pend, pend === "true" ? CH : PROC, pend === "true")}
  </Abs>;
};
const Flow: React.FC = () => {
  const t = useT(), li = lineAt(t);
  const sig = li === 5 ? w(5, "SIGHUP") : li === 7 ? w(7, "Reload") : li === 15 ? w(15, "pg_reload_conf") : li === 17 ? w(17, "reload") : li === 19 ? w(19, "pg_reload_conf") : null;
  return <>
    {sig !== null && t > sig - 0.1 && t < sig + 2.4 ? <Dot a={[934, 556]} b={[790, 666]} at={sig - 0.1} loop={0.8} c={K.page} s={24} /> : null}
    {li === 3 && after(t, 3, "Start") ? <Dot a={[174, 556]} b={[420, 666]} at={w(3, "Start")} d={0.7} c={K.ok} s={24} /> : null}
  </>;
};
const Map_: React.FC = () => <><CmdBar /><Server /><Flow /></>;

/** the first box of each lower stage: grey question until its cue, then the answer */
const Head: React.FC<{ a: number; on: number; tone: Tone; q: React.ReactNode; children: React.ReactNode; size?: number; h?: number }> = ({ a, on, tone, q, children, size = 48, h = 150 }) => {
  const t = useT(), k = t > on;
  return <Box x={L} y={LOW} w={SAFE} h={h} q={pop(t, a, 0.45)} dashed={!k} tone={k ? tone : undefined} solid={k} size={size}>{k ? children : q}</Box>;
};
const Row: React.FC<{ y: number; h: number; at: number; tone: Tone; solid?: boolean; ghost?: string; left: React.ReactNode; size?: number }> = ({ y, h, at, tone, solid, ghost = "?", left, size = 46 }) => (
  <Later at={at} x={L} y={y} w={SAFE} h={h} r={26} tone={tone} solid={solid} size={size} ghost={ghost} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}>{left}</Later>
);
type It = [string, React.ReactNode, number, Tone, boolean?];
const Rows: React.FC<{ y0: number; items: It[]; size?: number; num?: boolean }> = ({ y0, items, size = 46, num }) => {
  const n = items.length, gap = 22, h = (1522 - y0 - gap * (n - 1)) / n;
  return <>{items.map(([ic, s, at, tone, solid], i) => <Row key={i} y={y0 + i * (h + gap)} h={h} at={at - 0.1} tone={tone} solid={solid} size={size} ghost={num ? String(i + 1) : "?"}
    left={<><Ico n={ic} size={size * 1.3} color={solid ? "#fff" : tone === INK ? K.ink : tone.c} sw={2.1} /><span>{s}</span></>} />)}</>;
};
const R2 = LOW + 172;

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), a = w(0, "Restart") - 0.1, b = w(0, "reload") - 0.1, ask = w(0, "సరిపోతుందా") - 0.1;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={112} weight={800} color={t > a ? K.wal : "#d5d9df"}>Restart చేయాలా?</Te>
      <Te x={L} y={TOP + 150} size={104} weight={800} color={t > b ? K.page : "#d5d9df"}>reload సరిపోతుందా?</Te>
      <Panel y={LOW - 40} h={722} q={p(t, 0.1, 0.5)} icon="term" title="pg_ctl -D demo …" right={<Pill s={t > ask ? "difference?" : "which one?"} bg={t > ask ? K.ink : K.faint} size={32} />}>
        {([["loop", "restart", CH, a], ["file", "reload", DATA, b]] as [string, string, Tone, number][]).map(([ic, n, tone, at], i) => <Later key={n} at={at} x={26 + i * 424} y={110} w={406} h={400} r={34} tone={tone} col gap={24} size={60} ghost={String(i + 1)}><Ico n={ic} size={130} color={tone.c} sw={2} />{n}</Later>)}
        <Later at={ask} x={26} y={534} w={830} h={150} r={30} tone={INK} solid size={50} ghost="?"><Ico n="flag" size={60} color="#fff" sw={2.2} />know the difference</Later>
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT(), f = w(1, "4");
  const C: [string, string, Tone][] = [["power", "start", PROC], ["power", "stop", BAD], ["loop", "restart", CH], ["file", "reload", DATA]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), f)} ep={15} phase="INSTALLATION & ADMINISTRATION" title={["start, stop,", "restart, reload"]} size={120} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone], i) => <Later key={n} at={f - 0.1 + i * 0.2} x={84 + i * 214} y={1050} w={200} h={400} col gap={18} size={40} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={90} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages =====
const ToolS: React.FC = () => <>
  <Head a={T.board + 0.1} on={w(2, "pg_ctl") - 0.1} tone={INK} q="the tool?"><Ico n="term" size={60} color="#fff" sw={2.2} />the tool: <M size={56}>pg_ctl</M></Head>
  <Rows y0={R2} items={[["flag", <><M size={56}>-D demo</M></>, w(2, "D"), DATA], ["folder", "= which data directory", w(2, "directory"), DATA, true]]} size={50} />
</>;
const StartS: React.FC = () => <>
  <Head a={st(3)} on={w(3, "Start") - 0.1} tone={PROC} q="1. start?"><Ico n="power" size={60} color="#fff" sw={2.2} />1. start</Head>
  <Rows y0={R2} items={[["bolt", "runs in the background", w(3, "background"), PROC], ["file", <><M size={46}>-l demo.log</M>: writes its log</>, w(3, "l"), DATA, true]]} />
</>;
const StopS: React.FC = () => <Rows y0={LOW} items={[["power", "2. stop: shuts the server down", w(4, "Stop", 0), BAD, true], ["loop", "3. restart = stop + start", w(4, "Restart"), CH, true]]} size={50} />;
const ReloadS: React.FC = () => <>
  <Head a={st(5)} on={w(5, "Reload") - 0.1} tone={DATA} q="4. reload?"><Ico n="file" size={60} color="#fff" sw={2.2} />4. reload = <M size={52}>SIGHUP</M></Head>
  <Rows y0={R2} items={[["file", "config files are reread", w(5, "Config"), DATA], ["user", "sessions stay connected", w(5, "sessions"), PROC, true]]} />
</>;
const DemoS: React.FC = () => {
  const t = useT(), a = st(6), r = w(7, "Restart");
  return <>
    <Term y={LOW} h={520} size={30} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, s: "-- as postgres, test cluster", c: GR }, { t: w(6, "Start") - 0.2, pr: "$ ", s: START }, { t: w(6, "wait") - 0.2, s: "waiting for server to start.... done" }, { t: w(6, "started") - 0.1, s: "server started", c: GRN },
      { t: st(7) + 0.1, pr: "$ ", s: RELOAD }, { t: w(7, "signaled") - 0.1, s: "server signaled", c: BLU }, { t: r - 0.2, pr: "$ ", s: RESTART }, { t: w(7, "stop") - 0.3, s: "waiting for server to shut down.... done" },
      { t: w(7, "stop"), s: "server stopped", c: RED }, { t: w(7, "start") - 0.2, s: "waiting for server to start.... done" }, { t: w(7, "start") + 0.2, s: "server started", c: GRN }]} />
    {lineAt(t) === 6 ? <Row y={LOW + 542} h={140} at={w(6, "ready") - 0.1} tone={PROC} solid left={<><Ico n="clock" size={56} color="#fff" sw={2.2} />start waits until it is ready</>} />
      : <Row y={LOW + 542} h={140} at={r - 0.1} tone={CH} solid left={<><Ico n="loop" size={56} color="#fff" sw={2.2} />restart: a full stop, a full start</>} />}
  </>;
};
const MODES: [string, string, string, Tone, number, number][] = [["clock", "-m smart", "waits for every client to disconnect", PROC, 8, w(8, "Smart")], ["bolt", "-m fast  (default)", "rolls back, disconnects, shuts down", CH, 9, w(9, "Fast")], ["x", "-m immediate", "aborts: crash recovery on next start", BAD, 10, w(10, "Immediate")]];
const ModesS: React.FC = () => {
  const t = useT(), li = lineAt(t);
  return <>{MODES.map(([ic, m, s, tone, i, at], k) => { const on = t > at - 0.1, solid = on && li === i, y = LOW + k * 230;
    return <Box key={m} x={L} y={y} w={SAFE} h={212} r={30} q={pop(t, st(8) + k * 0.08, 0.4)} dashed={!on} tone={on ? tone : undefined} solid={solid} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 26 }}>
      {on ? <><Ico n={ic} size={70} color={solid ? "#fff" : tone.c} sw={2.2} /><Two a={<M>{m}</M>} b={s} sa={48} sb={36} /></> : <span style={{ fontSize: 50 }}>{k + 1}. mode?</span>}</Box>; })}</>;
};
const LogS: React.FC = () => {
  const t = useT(), a = st(11), au = w(11, "automatic");
  return <>
    <Term y={LOW} h={500} size={28} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "$ ", s: STOPI }, { t: a + 0.4, s: "waiting for server to shut down.... done" }, { t: a + 0.6, s: "server stopped", c: RED },
      { t: w(11, "తర్వాత") - 0.2, pr: "$ ", s: START }, { t: w(11, "తర్వాత") + 0.1, s: "waiting for server to start.... done" }, { t: w(11, "తర్వాత") + 0.3, s: "server started", c: GRN },
      { t: w(11, "log") - 0.2, s: "-- demo.log, trimmed and wrapped", c: GR }, { t: au - 0.2, s: "LOG:  database system was not properly", c: ORG }, { t: au - 0.1, s: "shut down; automatic recovery in progress", c: ORG },
      { t: w(11, "progress") + 0.3, s: "LOG:  database system is ready to" }, { t: w(11, "progress") + 0.4, s: "accept connections", c: GRN }]} />
    <Row y={LOW + 522} h={160} at={au - 0.1} tone={CH} solid left={<><Ico n="wrench" size={58} color="#fff" sw={2.2} />next start: crash recovery</>} />
  </>;
};
const DocsS: React.FC = () => {
  const t = useT(), e = w(12, "emergencies") - 0.1, k = w(12, "SIGKILL") - 0.1;
  return <Panel y={LOW} h={682} q={p(t, st(12), 0.45)} icon="file" title="PostgreSQL docs" size={42} right={<Pill s="emergencies only" bg={K.bad} icon="x" show={pop(t, e, 0.4)} />}>
    <Later at={e} x={26} y={106} w={830} h={260} r={30} tone={BAD} col gap={10} size={40} ghost="immediate?"><M size={48}>-m immediate</M><span>"recommended only in emergencies"</span></Later>
    <Later at={k} x={26} y={390} w={830} h={260} r={30} tone={BAD} solid col gap={10} size={40} ghost="kill?"><M size={48}>SIGKILL (kill -9)</M><span>"best not to use" on the server</span></Later>
  </Panel>;
};
const CtxS: React.FC = () => {
  const t = useT(), a = st(13), o = w(13, "pg_settings"), li = lineAt(t);
  const sb = li === 14 && after(t, 14, "shared_buffers"), wm = li === 14 && after(t, 14, "work_mem"), pm = li === 14 && after(t, 14, "postmaster");
  return <>
    <Term y={LOW} h={470} size={28} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "postgres=# ", s: "SELECT name, context FROM pg_settings" }, { t: a + 0.3, s: "-- WHERE name IN (...) ORDER BY name; trimmed", c: GR },
      { t: o - 0.2, s: " listen_addresses           | postmaster", c: pm && !sb ? RED : undefined }, { t: o - 0.1, s: " log_min_duration_statement | superuser" }, { t: o, s: " max_connections            | postmaster", c: pm && !sb ? RED : undefined },
      { t: o + 0.1, s: " shared_buffers             | postmaster", c: sb || pm ? RED : undefined }, { t: o + 0.2, s: " work_mem                   | user", c: wm ? GRN : undefined }, { t: o + 0.4, s: "(5 rows)", c: GR }]} />
    <Later at={w(14, "postmaster") - 0.1} x={L} y={LOW + 492} w={434} h={190} r={30} tone={BAD} solid col gap={6} size={36} ghost="?"><M size={44}>postmaster</M><span>restart needed</span></Later>
    <Later at={w(14, "user") - 0.1} x={L + 456} y={LOW + 492} w={434} h={190} r={30} tone={PROC} solid col gap={6} size={36} ghost="?"><M size={44}>user</M><span>reload is enough</span></Later>
  </>;
};
const LmdS: React.FC = () => {
  const t = useT(), a = st(15), r = w(15, "pg_reload_conf");
  return <>
    <Term y={LOW} h={420} size={28} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "postgres=# ", s: "ALTER SYSTEM SET" }, { t: w(15, "log_min_duration_statement") - 0.1, pr: "postgres-# ", s: "log_min_duration_statement = '500ms';" }, { t: w(15, "500") + 0.3, s: "ALTER SYSTEM" },
      { t: r - 0.1, pr: "postgres=# ", s: "SELECT pg_reload_conf();" }, { t: r + 0.5, s: " t", c: GRN }, { t: st(16) + 0.1, pr: "postgres=# ", s: "SHOW log_min_duration_statement;" }, { t: w(16, "500") - 0.1, s: " 500ms", c: GRN }, { t: w(16, "500") + 0.3, s: "-- column headers trimmed", c: GR }]} />
    <Row y={LOW + 442} h={240} at={w(16, "apply") - 0.1} tone={PROC} solid left={<><Ico n="check" size={64} color="#fff" sw={2.6} />applied, no restart</>} size={52} />
  </>;
};
const SbS: React.FC = () => {
  const t = useT(), a = st(17), b = st(18), rs = w(18, "Restart");
  return <>
    <Term y={LOW} h={540} size={27} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "postgres=# ", s: "ALTER SYSTEM SET" }, { t: w(17, "shared_buffers") - 0.1, pr: "postgres-# ", s: "shared_buffers = '256MB';" }, { t: w(17, "256") + 0.4, s: "ALTER SYSTEM" },
      { t: w(17, "reload") - 0.1, pr: "postgres=# ", s: "SELECT pg_reload_conf();" }, { t: w(17, "reload") + 0.3, s: " t" }, { t: b + 0.1, pr: "postgres=# ", s: "SHOW shared_buffers;" }, { t: w(18, "128") - 0.1, s: " 128MB", c: ORG },
      { t: w(18, "pending_restart") - 0.4, pr: "postgres=# ", s: "SELECT name FROM pg_settings" }, { t: w(18, "pending_restart") - 0.2, pr: "postgres-# ", s: "WHERE pending_restart;" }, { t: w(18, "true") - 0.1, s: " shared_buffers", c: ORG },
      { t: rs - 0.1, s: "-- after pg_ctl restart:", c: GR }, { t: rs + 0.4, pr: "postgres=# ", s: "SHOW shared_buffers;" }, { t: w(18, "256") - 0.1, s: " 256MB", c: GRN }]} />
    <Row y={LOW + 562} h={120} at={lineAt(t) === 17 ? 1e9 : w(18, "256") - 0.1} tone={PROC} solid ghost={lineAt(t) === 17 ? "applied?" : "?"} left={<><Ico n="loop" size={50} color="#fff" sw={2.2} /><span><M size={44}>256MB</M> only after a restart</span></>} size={42} />
  </>;
};
const TypoS: React.FC = () => {
  const t = useT(), a = st(19), r = w(19, "pg_reload_conf"), lg = w(20, "log"), fs = w(20, "pg_file_settings"), li = lineAt(t);
  return <>
    <Term y={LOW} h={500} size={27} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, s: "-- appended to postgresql.conf:", c: GR }, { t: w(19, "typo") - 0.1, s: "-- work_mem = 64XB", c: RED }, { t: r - 0.1, pr: "postgres=# ", s: "SELECT pg_reload_conf();" }, { t: w(19, "true") - 0.1, s: " t", c: ORG },
      { t: lg - 0.2, s: "-- demo.log:", c: GR }, { t: lg - 0.1, s: "LOG:  invalid value for parameter", c: ORG }, { t: lg, s: "\"work_mem\": \"64XB\"", c: ORG },
      { t: fs - 0.4, pr: "postgres=# ", s: "SELECT name, error" }, { t: fs - 0.2, pr: "postgres-# ", s: "FROM pg_file_settings" }, { t: fs, pr: "postgres-# ", s: "WHERE error IS NOT NULL;" }, { t: w(20, "entry") - 0.1, s: " work_mem | setting could not be applied", c: RED }]} />
    {li === 19 ? <Row y={LOW + 522} h={160} at={w(19, "true") - 0.1} tone={BAD} solid left={<><Icon n="x" size={52} color="#fff" sw={3} />reload said true. Applied? No</>} size={44} />
      : <Row y={LOW + 522} h={160} at={w(20, "entry") - 0.1} tone={PROC} solid left={<><Ico n="check" size={56} color="#fff" sw={2.6} /><span><M size={42}>pg_file_settings</M> shows it</span></>} size={44} />}
  </>;
};
const TakeS: React.FC = () => <Rows y0={LOW} num size={42} items={[["file", "reload", w(21, "reload"), DATA], ["flag", <>check <M size={42}>pending_restart</M></>, w(21, "pending_restart"), CH], ["file", "check the log", w(21, "log"), CH], ["clock", "restarts: in a maintenance window", w(21, "maintenance"), PROC, true]]} />;
const REC: [string, string, Tone, number][] = [["reload", "rereads config", DATA, w(22, "config")], ["restart", "stop + start", CH, w(22, "plus")], ["fast", "default stop mode", CH, w(22, "default")], ["immediate", "crash recovery", BAD, w(22, "crash")]];
const RecapS: React.FC = () => {
  const t = useT();
  return <>{REC.map(([c, s, tone, at], i) => { const h = t > at - 0.15; return <Box key={i} x={L} y={LOW + i * 175} w={SAFE} h={157} r={26} q={pop(t, st(22) + 0.1 + i * 0.06, 0.35)} dashed={!h} tone={h ? tone : undefined} solid={h && i === 3} size={44} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}>{h ? <M size={46}>{c}</M> : String(i + 1)}<span style={{ marginLeft: "auto" }}>{h ? s : "?"}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, number, React.ReactNode][] = [[2, 3, <ToolS />], [3, 4, <StartS />], [4, 5, <StopS />], [5, 6, <ReloadS />], [6, 8, <DemoS />], [8, 11, <ModesS />], [11, 12, <LogS />], [12, 13, <DocsS />],
    [13, 15, <CtxS />], [15, 17, <LmdS />], [17, 19, <SbS />], [19, 21, <TypoS />], [21, 22, <TakeS />], [22, 23, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i)))}><Map_ />{S.map(([i, j, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={j === 23 ? T.outro + 1 : st(j)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { db: w(23, "databases"), cr: w(23, "create"), dr: w(23, "drop"), sf: w(23, "safe"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.cr)} next={16} title={[{ s: "create and drop", at: O.cr }, { s: "databases", at: O.db }]} size={96} parts={[["db", "create", O.cr], ["trash", "drop", O.dr], ["shield", "safely", O.sf]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "సరిపోతుందా") - 0.4, 760, 1300, 0.6, true), c(T.title, 880, 1480), c(w(1, "4") - 0.4, 640, 1400, 0.6),
  c(w(2, "directory") - 0.3, 760, 1430, 0.6), c(w(3, "l") - 0.3, 760, 1430, 0.6), c(w(4, "Restart") - 0.3, 760, 1300, 0.6), c(w(5, "sessions") - 0.3, 760, 1430, 0.6),
  c(w(6, "ready") - 0.3, 760, 1450, 0.6), c(w(7, "Restart") - 0.3, 760, 1450, 0.6), c(w(8, "Smart") - 0.3, 760, 940, 0.6), c(w(9, "Fast") - 0.3, 760, 1170, 0.6),
  c(w(10, "Immediate") - 0.3, 760, 1400, 0.6), c(w(11, "automatic") - 0.3, 760, 1440, 0.6, true), c(w(12, "SIGKILL") - 0.3, 760, 1350, 0.6), c(w(13, "pg_settings") - 0.3, 760, 1200, 0.6),
  c(w(14, "work_mem") - 0.3, 760, 1420, 0.6), c(w(16, "apply") - 0.3, 760, 1440, 0.6), c(w(18, "pending_restart") - 0.3, 860, 770, 0.6), c(w(18, "256") - 0.3, 760, 1460, 0.6),
  c(w(19, "true") - 0.3, 760, 1440, 0.6, true), c(w(20, "entry") - 0.3, 760, 1440, 0.6), c(w(21, "maintenance") - 0.3, 780, 1450, 0.6),
  c(REC[0][3] - 0.2, 860, 920, 0.5), c(REC[3][3] - 0.2, 860, 1440, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "Restart or reload?" }, { t: T.board, name: "Four server actions" }, { t: st(6), name: "pg_ctl on a test cluster" }, { t: st(8), name: "Three stop modes" },
  { t: st(13), name: "When is reload enough?" }, { t: st(19), name: "A common mistake" }, { t: st(21), name: "DBA takeaway" }, { t: st(22), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 8, 11, 12, 13, 15, 17, 19, 21, 22].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", w(1, "4"), w(2, "pg_ctl"), w(2, "D"), w(2, "directory"), w(3, "Start"), w(3, "background"), w(3, "l"), w(4, "Stop", 0), w(4, "Restart"), w(5, "Reload"), w(5, "Config"), w(5, "sessions"),
    w(6, "ready"), w(7, "signaled"), w(8, "Smart"), w(9, "Fast"), w(9, "default"), w(10, "Immediate"), w(12, "emergencies"), w(13, "pg_settings"), w(14, "postmaster"), w(14, "user"),
    w(15, "pg_reload_conf"), w(16, "500"), w(17, "256"), w(17, "reload"), w(18, "128"), w(18, "256"), w(19, "pg_reload_conf"), w(20, "log"), w(20, "entry"),
    w(21, "reload"), w(21, "pending_restart"), w(21, "log"), w(21, "maintenance"), ...REC.map((r) => r[3] - 0.15), O.cr, O.dr, O.sf),
  ...at("land", w(4, "Stop", 0), w(10, "abort"), w(12, "SIGKILL"), w(18, "true"), w(19, "typo")), ...at("chime", w(6, "started"), w(11, "progress"), w(16, "apply"), w(18, "256") + 0.2, w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 15, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep015: React.FC = () => (
  <StudioFull ep={15} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
