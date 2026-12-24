// Telugu Episode 11: PostgreSQL configuration files. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: a location bar (data directory by default, /etc on the Ubuntu package), the three hand-edited
// files (postgresql.conf, pg_hba.conf, pg_ident.conf), postgresql.auto.conf once ALTER SYSTEM writes it, and a server box
// whose state follows the story (reloaded, restart needed, pg_hba.conf not reloaded, old rules stay).
// Orange = settings (postgresql.conf, auto.conf). Green = access (pg_hba.conf), it worked. Blue = where things live, user maps.
// Red = errors, restart needed, do not do this. Ink = commands.
// All psql output and log lines are real: local PostgreSQL 16.16 test server, 2026-12-24 (youtube/ep011/terminal.txt).
import React from "react";
import words from "../../../youtube/ep011/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Wire, WordT, World, clickSfx, clock, mix, p, pop, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA, Dark, INK, Later, PROC, Stage, TitlePage, Tone, WAL as SET, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const DB = "appdb=# ", D2 = "appdb-# ", RED = "#ff8b96", GRN = "#8fe0bb", DIM = "#c9d1dc", GR = "#7f8b9b", ORG = "#ffb27a";
const NOLIG: React.CSSProperties = { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };
const lineAt = (t: number) => { let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; }); return li; };
const M: React.FC<{ children: React.ReactNode; size?: number; c?: string }> = ({ children, size, c }) => <span style={{ fontFamily: MONO, fontSize: size, color: c, ...NOLIG }}>{children}</span>;
type DL = { t: number; s: string; pr?: string; c?: string };
const Term: React.FC<{ y: number; h: number; size: number; q: number; lines: DL[] }> = (b) => <Abs x={0} y={0} w={1} h={1} style={NOLIG}><Dark {...b} /></Abs>;

// ===== the map (top zone, screen pixels) =====
type FileT = { id: string; n: string; s: string; icon: string; tone: Tone; at: number };
const FILES: FileT[] = [
  { id: "conf", n: "postgresql.conf", s: "settings", icon: "gauge", tone: SET, at: w(3, "postgresql.conf") - 0.1 },
  { id: "hba", n: "pg_hba.conf", s: "who connects", icon: "lock", tone: PROC, at: w(4, "pg_hba.conf") - 0.1 },
  { id: "ident", n: "pg_ident.conf", s: "user maps", icon: "user", tone: DATA, at: w(5, "pg_ident.conf") - 0.1 },
];
const FX = [L, L + 337, L + 674], FW = 326;
const REC = [w(22, "postgresql.conf"), w(22, "pg_hba.conf"), w(22, "pg_ident.conf"), w(22, "settings", 1), w(22, "pg_hba")].map((x) => x - 0.15);
const HOT: Record<number, string[]> = { 3: ["conf"], 4: ["hba"], 5: ["ident"], 8: ["conf"], 9: ["conf"], 10: ["conf"], 11: ["auto"], 12: ["conf"], 13: ["auto"], 14: ["conf", "auto"], 15: ["conf", "auto"], 16: ["hba"], 17: ["hba"], 18: ["hba"], 19: ["hba"], 20: ["hba"] };
const hotAt = (t: number): string[] => {
  const li = lineAt(t);
  if (li === 2) return t > w(2, "data") - 0.1 ? ["conf", "hba", "ident"] : [];
  if (li === 22) return ["conf", "hba", "ident"].filter((_, i) => t > REC[i]);
  return HOT[li] ?? [];
};

const LocBar: React.FC = () => {
  const t = useT(), li = lineAt(t), hot = li === 6 || li === 7, etc = li >= 7 && (li > 7 || t > w(7, "/etc") - 0.1);
  const label = etc ? "/etc/postgresql/16/main" : li === 6 ? (t > w(6, "SHOW", 0) - 0.1 ? "SHOW config_file;" : "where are the files?") : "data directory";
  const chip = etc ? "Ubuntu" : li === 6 ? "ask the server" : "default home";
  return <Abs x={L} y={316} w={1000} h={118} style={{ background: K.term, borderRadius: 30, boxShadow: hot ? `0 0 0 6px ${K.pageBg}, 0 0 0 10px ${K.page}` : "0 22px 40px -24px rgba(11,12,15,.6)" }}>
    <Abs x={30} y={0} w={940} h={118} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: etc || li === 6 ? MONO : SANS, fontSize: etc ? 42 : 46, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", ...NOLIG }}>
      <Ico n="folder" size={58} color="#9fb4d6" sw={2} />{label}
      <span style={{ marginLeft: "auto" }}><Pill s={chip} bg={K.page} size={30} /></span>
    </Abs>
  </Abs>;
};
const Files: React.FC = () => {
  const t = useT(), hot = hotAt(t), li = lineAt(t), bad = (li === 19 && t > w(19, "error") - 0.1) || (li === 20 && t < w(20, "పాత") - 0.1);
  return <>{FILES.map((f, i) => { const h = hot.includes(f.id), err = f.id === "hba" && bad;
    return <Later key={f.id} at={f.at} x={FX[i]} y={450} w={FW} h={200} r={28} tone={err ? BAD : f.tone} solid={h} col gap={6} size={32} mono ghost={String(i + 1)}
      style={{ transform: `scale(${h ? 1 + 0.02 * Math.sin(t * 4) : 1})`, opacity: hot.length && !h ? 0.5 : 1 }}>
      <Ico n={err ? "flag" : f.icon} size={54} color={h ? "#fff" : err ? K.bad : f.tone.c} sw={2.1} /><span style={NOLIG}>{f.n}</span><span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, opacity: 0.9 }}>{err ? "has an error" : f.s}</span></Later>; })}</>;
};
const AutoAndServer: React.FC = () => {
  const t = useT(), li = lineAt(t), h = hotAt(t).includes("auto");
  let tone: Tone = INK, s = "running", ic = "db";
  if (li === 12 && t > w(12, "reload", 0) - 0.1) { tone = PROC; s = "reload applies it"; ic = "loop"; }
  if (li >= 13 && li <= 15 && (li > 13 || t > w(13, "restart") - 0.1)) { tone = BAD; s = "restart needed"; ic = "flag"; }
  if (li === 19) { tone = INK; s = "not reloaded yet"; ic = "clock"; }
  if (li === 20 && t > w(20, "reloaded") - 0.1) { tone = BAD; s = "pg_hba.conf not reloaded"; ic = "flag"; }
  if (li === 20 && t > w(20, "పాత") - 0.1) { tone = PROC; s = "old rules stay"; ic = "check"; }
  return <>
    <Later at={w(11, "ALTER") - 0.1} x={L} y={666} w={480} h={154} r={28} tone={SET} solid={h} col gap={2} size={30} mono ghost="4th file?"
      style={{ opacity: hotAt(t).length && !h ? 0.5 : 1 }}><span style={NOLIG}>postgresql.auto.conf</span><span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>written by ALTER SYSTEM</span></Later>
    <Box x={L + 500} y={666} w={500} h={154} r={28} tone={tone} solid={tone !== INK} col gap={2} size={30} style={{ fontSize: s.length > 18 ? 36 : 42 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 32, fontWeight: 650, opacity: 0.85 }}><Ico n="db" size={36} color={tone !== INK ? "#fff" : K.page} sw={2} />server</span>
      <span style={{ display: "flex", alignItems: "center", gap: 12 }}>{ic !== "db" ? <Ico n={ic} size={40} color={tone !== INK ? "#fff" : K.ink} sw={2.4} /> : null}{s}</span></Box>
  </>;
};

/** the first box of each lower stage: grey question until its cue, then the answer */
const Head: React.FC<{ a: number; on: number; tone: Tone; q: React.ReactNode; children: React.ReactNode; size?: number; h?: number }> = ({ a, on, tone, q, children, size = 48, h = 150 }) => {
  const t = useT(), k = t > on;
  return <Box x={L} y={LOW} w={SAFE} h={h} q={pop(t, a, 0.45)} dashed={!k} tone={k ? tone : undefined} solid={k} size={size}>{k ? children : q}</Box>;
};
const Row: React.FC<{ y: number; h: number; at: number; tone: Tone; solid?: boolean; ghost?: string; left: React.ReactNode; right?: React.ReactNode; size?: number; q?: number }> = ({ y, h, at, tone, solid, ghost = "?", left, right, size = 42, q }) => (
  <Later at={at} x={L} y={y} w={SAFE} h={h} r={26} tone={tone} solid={solid} size={size} ghost={ghost} q={q} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}>{left}{right ? <span style={{ marginLeft: "auto" }}>{right}</span> : null}</Later>
);

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), three = w(0, "3") - 0.1, know = w(0, "తెలియాల్సిన") - 0.1, cf = w(0, "config") - 0.1;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={112} weight={800}>ప్రతి <span style={{ color: K.page }}>DBA</span> కి</Te>
      <Te x={L} y={TOP + 150} size={104} weight={800} color={t > know ? K.ink : "#b4bac4"}>తెలియాల్సిన</Te>
      <Te x={L} y={TOP + 300} size={100} weight={800} color={t > cf ? K.ink : "#d5d9df"}><span style={{ color: t > three ? K.wal : "#d5d9df" }}>3</span> config files</Te>
      <Panel y={LOW + 20} h={662} q={p(t, 0.1, 0.5)}>
        {FILES.map((f, i) => { const at = three + 0.3 + i * 0.45, k = t > at; return <React.Fragment key={f.id}>
          <Abs x={26} y={30 + i * 206} w={110} h={180} style={{ borderRadius: 26, background: k ? f.tone.c : K.soft, color: k ? "#fff" : K.faint, fontFamily: MONO, fontSize: 60, fontWeight: 700, lineHeight: "180px", textAlign: "center", transform: `scale(${k ? mix(0.7, 1, pop(t, at, 0.4)) : 1})` }}>{i + 1}</Abs>
          <Abs x={156} y={30 + i * 206} w={706} h={180} style={{ borderRadius: 26, background: k ? f.tone.bg : K.soft, border: `4px ${k ? "solid" : "dashed"} ${k ? f.tone.c : K.line}`, color: k ? f.tone.c : K.faint, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 34, fontFamily: MONO, fontSize: 56, fontWeight: 700, lineHeight: 1.25, ...NOLIG }}>
            {k ? <>{f.n}<span style={{ fontFamily: SANS, fontSize: 36, fontWeight: 650, color: K.sub }}>{f.s}</span></> : "?"}</Abs>
        </React.Fragment>; })}
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT();
  const C: [string, string, Tone, number][] = [["file", "3 files", SET, w(1, "config")], ["shield", "safe", PROC, w(1, "safe")], ["eye", "check", DATA, w(1, "check")]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), w(1, "safe"))} ep={11} phase="FOUNDATIONS" title={["config", "files"]} size={132} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone, at], i) => <Later key={n} at={at - 0.1} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={46} tone={tone} q={pop(t, w(1, "episode.") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages, one per spoken line =====
const ThreeS: React.FC = () => {
  const t = useT(), a = T.board + 0.1, d = w(2, "data") - 0.1;
  return <>
    <Head a={a} on={w(2, "3.") - 0.2} tone={INK} q="how many files?"><Ico n="pen" size={58} color="#fff" sw={2.2} />3 hand-edited files</Head>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.3, 0.45)} icon="folder" title="data directory" tone={K.page} right={<Pill s="default" bg={K.page} show={pop(t, w(2, "Default") - 0.1, 0.4)} />}>
      {FILES.map((f, i) => { const at = d + i * 0.2; return <Later key={f.id} at={at} x={30} y={104 + i * 130} w={826} h={112} r={24} tone={f.tone} size={44} mono ghost="?">{f.n}</Later>; })}
    </Panel>
  </>;
};
const ConfS: React.FC = () => {
  const a = st(3);
  const R: [string, string, number][] = [["mem", "memory", w(3, "memory,")], ["log", "logging", w(3, "logging,")], ["link", "connections", w(3, "connections")]];
  return <>
    <Head a={a} on={w(3, "postgresql.conf") - 0.1} tone={SET} q="1. ?"><M size={50}>postgresql.conf</M>= settings</Head>
    {R.map(([ic, n, at], i) => <Row key={n} y={LOW + 172 + i * 174} h={162} at={at - 0.1} tone={SET} left={<><Ico n={ic} size={66} color={K.wal} sw={2} />{n}</>} size={50} />)}
  </>;
};
const HbaS: React.FC = () => {
  const t = useT(), a = st(4), hb = w(4, "host-based") - 0.1;
  const Lt: [string, string][] = [["H", "host"], ["B", "based"], ["A", "authentication"]];
  return <>
    <Head a={a} on={w(4, "pg_hba.conf,") - 0.1} tone={PROC} q="2. ?"><M size={50}>pg_hba.conf</M>= who may connect</Head>
    {Lt.map(([c, n], i) => <Later key={c} at={w(4, "H-B-A") - 0.1 + i * 0.15} x={L + i * 304} y={LOW + 172} w={282} h={300} tone={PROC} solid={t > hb + i * 0.25} col gap={10} size={i === 2 ? 30 : 40} ghost="?"><M size={130}>{c}</M>{t > hb + i * 0.25 ? n : " "}</Later>)}
    <Later at={w(4, "authentication.") - 0.1} x={L} y={LOW + 494} w={SAFE} h={188} tone={PROC} size={48} ghost="H B A = ?"><Ico n="lock" size={60} color={K.ok} sw={2.2} />host-based authentication</Later>
  </>;
};
const IdentS: React.FC = () => {
  const t = useT(), a = st(5), m = w(5, "map") - 0.1;
  return <>
    <Head a={a} on={w(5, "pg_ident.conf,") - 0.1} tone={DATA} q="3. ?"><M size={50}>pg_ident.conf</M>= user name map</Head>
    <Later at={w(5, "OS") - 0.1} x={L} y={LOW + 172} w={360} h={300} tone={DATA} col gap={10} size={44} ghost="?"><Ico n="client" size={90} color={K.page} sw={2} />OS user</Later>
    <Wire pts={[[L + 380, LOW + 322], [L + 510, LOW + 322]]} draw={p(t, m, 0.5)} color={K.page} w={10} arrow />
    <Abs x={L + 380} y={LOW + 236} w={130} style={{ textAlign: "center", fontFamily: MONO, fontSize: 34, fontWeight: 700, color: K.page, opacity: p(t, m, 0.4) }}>map</Abs>
    <Later at={w(5, "database") - 0.1} x={L + 530} y={LOW + 172} w={360} h={300} tone={DATA} col gap={10} size={44} ghost="?"><Ico n="db" size={90} color={K.page} sw={2} />database user</Later>
    <Later at={w(5, "peer") - 0.1} x={L} y={LOW + 494} w={SAFE} h={188} tone={DATA} solid size={46} ghost="used by?">for methods like<M size={58}>peer</M></Later>
  </>;
};
const AskS: React.FC = () => {
  const t = useT(), a = st(6), s0 = w(6, "SHOW", 0), s1 = w(6, "SHOW", 1);
  return <>
    <Head a={a} on={w(6, "Server") - 0.1} tone={INK} q={<><Icon n="x" size={52} color={K.bad} sw={3} />do not guess</>}><Ico n="send" size={56} color="#fff" sw={2} />ask the server</Head>
    {t < s0 - 0.3 ? <Box x={L} y={LOW + 172} w={SAFE} h={510} dashed size={60}>?</Box> : null}
    <Term y={LOW + 172} h={510} size={33} q={pop(t, s0 - 0.3, 0.45)} lines={[{ t: s0 - 0.1, pr: DB, s: "SHOW config_file;" }, { t: s0 + 0.4, s: "/etc/postgresql/16/main/postgresql.conf", c: GRN },
      { t: s1 - 0.1, pr: DB, s: "SHOW hba_file;" }, { t: s1 + 0.4, s: "/etc/postgresql/16/main/pg_hba.conf", c: GRN }, { t: s1 + 0.7, s: "-- headers trimmed", c: GR }]} />
  </>;
};
const LayoutS: React.FC = () => {
  const t = useT(), a = st(7);
  return <>
    <Term y={LOW} h={300} size={34} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "SHOW data_directory;" }, { t: a + 0.7, s: "/var/lib/postgresql/16/main", c: "#a9c4ff" }, { t: w(7, "Output") - 0.1, s: "-- header trimmed", c: GR }]} />
    <Later at={w(7, "data") - 0.1} x={L} y={LOW + 322} w={434} h={360} tone={DATA} col gap={10} size={40} ghost="data?"><Ico n="db" size={70} color={K.page} sw={2} />data<M size={33}>/var/lib/</M><M size={33}>postgresql/16/main</M></Later>
    <Later at={w(7, "/etc") - 0.1} x={L + 456} y={LOW + 322} w={434} h={360} tone={SET} solid col gap={10} size={40} ghost="config?"><Ico n="file" size={70} color="#fff" sw={2} />config files<M size={33}>/etc/</M><M size={33}>postgresql/16/main</M></Later>
  </>;
};
const FormatS: React.FC = () => {
  const t = useT(), a = st(8);
  const C: [string, string, number, Tone][] = [["name", "name", w(8, "name"), INK], ["=", "equals", w(8, "equals"), INK], ["value", "value", w(8, "value."), SET], ["# comment", "comment", w(8, "Hash"), INK]];
  return <>
    <Panel y={LOW} h={420} q={p(t, a, 0.45)} icon="file" title="postgresql.conf, line 130" tone={K.wal} size={40}>
      <Abs x={30} y={112} w={830} h={110} style={{ borderRadius: 22, background: K.term, display: "flex", alignItems: "center", padding: "0 24px", fontFamily: MONO, fontSize: 38, fontWeight: 650, color: "#e9edf3", whiteSpace: "pre", ...NOLIG }}>
        <span style={{ color: t > w(8, "name") - 0.1 ? "#fff" : DIM }}>shared_buffers</span><span style={{ color: t > w(8, "equals") - 0.1 ? GRN : DIM }}> = </span><span style={{ color: t > w(8, "value.") - 0.1 ? ORG : DIM }}>128MB</span><span style={{ color: t > w(8, "Hash") - 0.1 ? "#9aa4b2" : "#4b5360" }}>  # min 128kB</span>
      </Abs>
      {C.map(([s, k, at, tone], i) => <Later key={k} at={at - 0.1} x={30 + i * 210} y={250} w={196} h={130} r={22} tone={tone} solid={tone === SET} col gap={0} size={32} mono ghost="?">{s}</Later>)}
    </Panel>
    <Later at={w(8, "setting,") - 0.1} x={L} y={LOW + 442} w={SAFE} h={240} tone={SET} col gap={6} size={52} ghost="format?">one setting per line<span style={{ fontSize: 40, fontWeight: 650 }}><M size={44}>#</M> starts a comment</span></Later>
  </>;
};
const LastS: React.FC = () => {
  const t = useT(), a = st(9), win = w(9, "చివరిదే") - 0.1, k = t > win;
  return <>
    <Panel y={LOW} h={470} q={p(t, a, 0.45)} icon="file" title="same setting twice" tone={K.wal} size={42} right={<Pill s="example" bg={K.sub} size={28} />}>
      <Abs x={30} y={116} w={830} h={130} style={{ borderRadius: 24, background: k ? K.soft : K.walBg, border: `4px solid ${k ? K.line : K.wal}`, display: "flex", alignItems: "center", padding: "0 30px", fontFamily: MONO, fontSize: 46, fontWeight: 700, color: k ? K.faint : K.wal, textDecoration: k ? "line-through" : "none", opacity: p(t, w(9, "setting") - 0.2, 0.3) }}>work_mem = 4MB<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 32, textDecoration: "none" }}>{k ? "ignored" : "first"}</span></Abs>
      <Abs x={30} y={276} w={830} h={130} style={{ borderRadius: 24, background: k ? K.wal : K.walBg, border: `4px solid ${K.wal}`, display: "flex", alignItems: "center", padding: "0 30px", fontFamily: MONO, fontSize: 46, fontWeight: 700, color: k ? "#fff" : K.wal, opacity: p(t, w(9, "రెండుసార్లు") - 0.1, 0.3), transform: `scale(${k ? mix(0.94, 1, pop(t, win, 0.4)) : 1})` }}>work_mem = 64MB<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 32 }}>{k ? "counts" : "later"}</span></Abs>
    </Panel>
    <Later at={win} x={L} y={LOW + 492} w={SAFE} h={190} tone={SET} solid size={54} ghost="which one?"><Ico n="check" size={64} color="#fff" sw={2.6} />the last one counts</Later>
  </>;
};
const IncS: React.FC = () => {
  const t = useT(), a = st(10), c = w(10, ".conf") - 0.1, o = w(10, "order") - 0.1;
  const F: [string, boolean, string][] = [["01-memory.conf", true, "1"], ["02-logging.conf", true, "2"], ["notes.txt", false, ""]];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} tone={INK} solid mono size={46}>include_dir = 'conf.d'</Box>
    <Panel y={LOW + 152} h={530} q={p(t, w(10, "folder") - 0.2, 0.45)} icon="folder" title="conf.d" tone={K.wal} size={44} right={<Pill s="example files" bg={K.sub} size={28} />}>
      {F.map(([n, ok, num], i) => { const k = t > c; return <React.Fragment key={n}>
        <Abs x={30} y={108 + i * 134} w={120} h={116} style={{ borderRadius: 24, background: ok && t > o + i * 0.3 ? K.wal : K.soft, color: "#fff", fontFamily: MONO, fontSize: 60, fontWeight: 700, lineHeight: "116px", textAlign: "center", transform: `scale(${ok && t > o + i * 0.3 ? mix(0.7, 1, pop(t, o + i * 0.3, 0.4)) : 1})` }}>{ok && t > o + i * 0.3 ? num : ""}</Abs>
        <Abs x={170} y={108 + i * 134} w={690} h={116} style={{ borderRadius: 24, background: k ? (ok ? K.walBg : K.soft) : "#fff", border: `4px solid ${k ? (ok ? K.wal : K.line) : K.line}`, display: "flex", alignItems: "center", padding: "0 28px", fontFamily: MONO, fontSize: 42, fontWeight: 700, color: k ? (ok ? K.wal : K.faint) : K.ink, textDecoration: k && !ok ? "line-through" : "none", ...NOLIG }}>{n}<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 32, textDecoration: "none" }}>{k ? (ok ? "read" : "skipped") : ""}</span></Abs>
      </React.Fragment>; })}
    </Panel>
  </>;
};
const AutoS: React.FC = () => {
  const t = useT(), a = st(11), ov = w(11, "override") - 0.1;
  return <>
    <Term y={LOW} h={200} size={27} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "ALTER SYSTEM SET shared_buffers = '256MB';" }, { t: a + 0.8, s: "ALTER SYSTEM", c: GRN }]} />
    <Later at={w(11, "postgresql.auto.conf") - 0.1} x={L} y={LOW + 222} w={380} h={250} tone={SET} solid col gap={8} size={34} ghost="writes to?"><M size={34}>postgresql</M><M size={34}>.auto.conf</M></Later>
    <Wire pts={[[L + 392, LOW + 347], [L + 500, LOW + 347]]} draw={p(t, ov, 0.5)} color={K.wal} w={10} arrow />
    <Abs x={L + 380} y={LOW + 262} w={130} style={{ textAlign: "center", fontFamily: SANS, fontSize: 30, fontWeight: 740, color: K.wal, opacity: p(t, ov, 0.4) }}>overrides</Abs>
    <Later at={w(11, "postgresql.conf") - 0.1} x={L + 510} y={LOW + 222} w={380} h={250} tone={SET} col gap={8} size={34} ghost="?"><M size={34}>postgresql</M><M size={34}>.conf</M></Later>
    <Later at={w(11, "చేతితో") - 0.1} x={L} y={LOW + 494} w={SAFE} h={188} tone={BAD} solid size={46} ghost="edit it?"><Icon n="x" size={58} color="#fff" sw={3} />do not edit auto.conf by hand</Later>
  </>;
};
const ReloadS: React.FC = () => {
  const t = useT(), a = st(12), s = w(12, "SELECT") - 0.1, o = s + 0.45;
  return <>
    <Head a={a} on={w(12, "reload", 0) - 0.1} tone={PROC} q="apply a change?"><Ico n="loop" size={58} color="#fff" sw={2.2} />most changes: reload</Head>
    <Later at={w(12, "pg_ctl") - 0.1} x={L} y={LOW + 172} w={SAFE} h={150} tone={INK} mono size={52} ghost="how?">pg_ctl reload</Later>
    {t < w(12, "లేదా") - 0.2 ? <Box x={L} y={LOW + 344} w={SAFE} h={338} dashed size={50}>or in SQL?</Box> : null}
    <Term y={LOW + 344} h={338} size={34} q={pop(t, w(12, "లేదా") - 0.2, 0.45)} lines={[{ t: s, pr: DB, s: "SELECT pg_reload_conf();" }, { t: o, s: " pg_reload_conf", c: DIM }, { t: o, s: "----------------", c: GR }, { t: o, s: " t", c: GRN }, { t: o, s: "(1 row)", c: DIM }]} />
  </>;
};
const RestartS: React.FC = () => {
  const t = useT(), a = st(13), pr = w(13, "pending_restart") - 0.1, o = w(13, "pg_settings") + 0.2;
  return <>
    <Head a={a} on={w(13, "restart") - 0.1} tone={BAD} q={<M>shared_buffers ?</M>}><M size={46}>shared_buffers</M>needs a restart</Head>
    <Term y={LOW + 172} h={510} size={31} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "SELECT setting, unit, pending_restart" }, { t: a + 0.6, pr: D2, s: "FROM pg_settings" }, { t: a + 0.8, pr: D2, s: "WHERE name = 'shared_buffers';" },
      { t: o, s: " setting | unit | pending_restart", c: t > pr ? RED : DIM }, { t: o, s: "---------+------+-----------------", c: GR }, { t: o, s: " 16384   | 8kB  | t", c: t > pr ? RED : undefined }, { t: o, s: "(1 row)", c: DIM },
      { t: w(13, "true") - 0.1, s: "-- 16384 x 8kB = 128MB until restart", c: GR }]} />
  </>;
};
const FS_LINES = (a: number, o: number, t: number): DL[] => [{ t: a, pr: DB, s: "SELECT setting, applied, error" }, { t: a + 0.15, pr: D2, s: "FROM pg_file_settings" }, { t: a + 0.3, pr: D2, s: "WHERE name = 'shared_buffers';" },
  { t: o, s: "setting|applied|error", c: DIM }, { t: o, s: "128MB|f|", c: t > w(15, "false,") - 0.1 && t < st(16) ? ORG : undefined }, { t: o, s: "256MB|f|setting could not be applied", c: t > w(15, "రెండో") - 0.1 && t < st(16) ? RED : undefined }, { t: o, s: "(2 rows)", c: DIM }];
const FileSetS: React.FC = () => {
  const t = useT(), a = st(14), o = w(14, "entry,") - 0.1;
  return <>
    <Head a={a} on={w(14, "pg_file_settings,") - 0.1} tone={INK} q="safe check?"><Ico n="eye" size={58} color="#fff" sw={2} /><M size={50}>pg_file_settings</M></Head>
    <Term y={LOW + 172} h={330} size={30} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\a" }, { t: a + 0.6, s: "Output format is unaligned.", c: DIM }, ...FS_LINES(a + 0.9, o, t).slice(0, 4)]} />
    <Later at={w(14, "apply") - 0.1} x={L} y={LOW + 524} w={SAFE} h={158} tone={DATA} size={44} ghost="shows?">every entry: applied or not?</Later>
  </>;
};
const RowsS: React.FC = () => {
  const t = useT(), a = st(15);
  return <>
    <Term y={LOW} h={370} size={30} q={pop(t, a, 0.45)} lines={FS_LINES(a - 1, a - 1, t)} />
    <Row y={LOW + 390} h={136} at={w(15, "override") - 0.1} tone={SET} left={<><M size={42}>128MB f</M></>} right="overridden later" size={40} />
    <Row y={LOW + 546} h={136} at={w(15, "రెండో") - 0.1} tone={BAD} solid left={<><M size={42}>256MB f</M></>} right="needs a restart" size={40} />
  </>;
};
const RuleS: React.FC = () => {
  const R: [string, string, number][] = [["type", "host", w(16, "type,")], ["database", "all", w(16, "database,")], ["user", "all", w(16, "user,")], ["address", "127.0.0.1/32", w(16, "address,")], ["method", "scram-sha-256", w(16, "method")]];
  return <>{R.map(([k, v, at], i) => <Row key={k} y={LOW + i * 136} h={124} at={at - 0.1} tone={PROC} solid={i === 4} ghost={String(i + 1)} left={k} right={<M size={46}>{v}</M>} size={44} />)}</>;
};
const MatchS: React.FC = () => {
  const t = useT(), a = st(17), r0 = w(17, "Rules", 0) + 0.4, m = w(17, "match") - 0.1, f = w(17, "fail") - 0.1, tr = w(17, "try") - 0.1;
  const R: [string, number][] = [["118 local  all postgres peer", r0], ["123 local  all all      peer", r0 + 0.5], ["125 host   all all      127.0.0.1/32 scram", m], ["127 host   all all      ::1/128      scram", tr]];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={110} q={pop(t, a, 0.45)} tone={DATA} mono size={34}>login: host, app_user, 127.0.0.1</Box>
    {R.map(([s, at], i) => { const k = t > at, st_ = i < 2 ? "skip" : i === 2 ? "match" : "not tried";
      const bg = !k ? "#fff" : i === 2 ? K.ok : i === 3 ? K.soft : K.soft, col = !k ? K.ink : i === 2 ? "#fff" : K.faint;
      return <Abs key={s} x={L} y={LOW + 130 + i * 112} w={SAFE} h={100} style={{ borderRadius: 22, background: bg, border: `4px solid ${k && i === 2 ? K.ok : K.line}`, display: "flex", alignItems: "center", padding: "0 22px", fontFamily: MONO, fontSize: 27, fontWeight: 700, color: col, whiteSpace: "pre", opacity: p(t, a + 0.2 + i * 0.12, 0.3), ...NOLIG }}>
        {s}<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 28, fontWeight: 740 }}>{k ? st_ : ""}</span></Abs>; })}
    <Later at={f} x={L} y={LOW + 590} w={SAFE} h={92} r={22} tone={BAD} solid size={38} ghost="login fails?"><Icon n="x" size={44} color="#fff" sw={3} />login fails: denied, no next rule</Later>
  </>;
};
const ParsedS: React.FC = () => {
  const t = useT(), a = st(18), o = w(18, "parse") - 0.1;
  return <>
    <Term y={LOW} h={682} size={31} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "SELECT line_number, type, auth_method" }, { t: a + 0.3, pr: D2, s: "FROM pg_hba_file_rules;" },
      { t: o, s: " line_number | type  |  auth_method", c: DIM }, { t: o, s: "-------------+-------+---------------", c: GR }, { t: o + 0.1, s: "         118 | local | peer", c: GRN }, { t: o + 0.2, s: "         123 | local | peer", c: GRN },
      { t: o + 0.3, s: "         125 | host  | scram-sha-256", c: GRN }, { t: o + 0.4, s: "         127 | host  | scram-sha-256", c: GRN }, { t: o + 0.6, s: "-- 3 replication rules trimmed", c: GR }, { t: o + 0.6, s: "(7 rows)", c: DIM }]} />
  </>;
};
const TypoS: React.FC = () => {
  const t = useT(), a = st(19), s = w(19, "S") - 0.1, e = w(19, "error") - 0.1;
  return <>
    <Abs x={L} y={LOW} w={SAFE} h={170} style={{ borderRadius: 30, background: "#fff", border: `4px solid ${t > s ? K.bad : K.line}`, opacity: p(t, a, 0.4), display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 30px", gap: 4 }}>
      <span style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, color: K.sub }}>new last line, spaces trimmed</span>
      <span style={{ fontFamily: MONO, fontSize: 36, fontWeight: 700, color: K.ink, whiteSpace: "pre", ...NOLIG }}>host appdb app_user 127.0.0.1/32 trus<span style={{ color: t > s ? K.bad : K.ink, background: t > s ? K.badBg : "none", borderRadius: 8 }}>s</span>t</span>
    </Abs>
    <Term y={LOW + 192} h={490} size={31} q={pop(t, w(19, "Reload") - 0.4, 0.45)} lines={[{ t: w(19, "Reload") - 0.3, pr: DB, s: "SELECT error" }, { t: w(19, "Reload") - 0.1, pr: D2, s: "FROM pg_hba_file_rules" }, { t: w(19, "Reload") + 0.1, pr: D2, s: "WHERE error IS NOT NULL;" },
      { t: e, s: "                 error", c: DIM }, { t: e, s: "----------------------------------------", c: GR }, { t: e, s: ' invalid authentication method "trusst"', c: RED }, { t: e, s: "(1 row)", c: DIM }]} />
    {t < w(19, "Reload") - 0.4 ? <Box x={L} y={LOW + 192} w={SAFE} h={490} dashed size={50}>check before reload?</Box> : null}
  </>;
};
const LogS: React.FC = () => {
  const t = useT(), a = st(20), lg = w(20, "log") - 0.1, nr = w(20, "reloaded") - 0.1;
  return <>
    <Term y={LOW} h={400} size={30} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "SELECT pg_reload_conf();" }, { t: a + 0.5, s: " t", c: DIM }, { t: a + 0.5, s: "-- t, but read the server log:", c: GR },
      { t: lg, s: "LOG:  invalid authentication method", c: DIM }, { t: lg, s: '      "trusst"', c: DIM }, { t: nr, s: "LOG:  .../pg_hba.conf was not reloaded", c: RED }, { t: nr + 0.2, s: "-- paths and times trimmed", c: GR }]} />
    <Later at={w(20, "పాత") - 0.1} x={L} y={LOW + 422} w={SAFE} h={260} tone={PROC} solid col gap={8} size={56} ghost="and the old rules?"><Icon n="check" size={70} color="#fff" sw={3} />old rules stay</Later>
  </>;
};
const RoutineS: React.FC = () => {
  const R: [string, string, number, React.ReactNode?][] = [["copy", "back up the file", w(21, "backup,")], ["pen", "edit", w(21, "edit,")], ["eye", "check the views", w(21, "views"), <M size={28}>pg_file_settings, pg_hba_file_rules</M>], ["loop", "then reload", w(21, "reload.")]];
  return <>{R.map(([ic, n, at, sub], i) => <Later key={n} at={at - 0.1} x={L} y={LOW + i * 174} w={SAFE} h={160} r={28} tone={i === 3 ? PROC : INK} solid={i === 3} col={!!sub} gap={4} size={46} ghost={String(i + 1)}
    style={{ alignItems: sub ? "flex-start" : "center", justifyContent: sub ? "center" : "flex-start", padding: "0 34px" }}>{sub ? <><span style={{ display: "flex", alignItems: "center", gap: 20 }}><Ico n={ic} size={56} color={K.ink} sw={2} />{n}</span>{sub}</> : <><Ico n={ic} size={56} color={i === 3 ? "#fff" : K.ink} sw={2} />{n}</>}</Later>)}</>;
};
const RecapS: React.FC = () => {
  const t = useT();
  const R: [string, string, Tone][] = [["postgresql.conf", "settings", SET], ["pg_hba.conf", "access", PROC], ["pg_ident.conf", "name maps", DATA], ["settings", "last entry wins", SET], ["pg_hba", "first match wins", PROC]];
  return <>{R.map(([c, s, tone], i) => { const h = t > REC[i]; return <Box key={c} x={L} y={LOW + 4 + i * 136} w={SAFE} h={124} r={26} q={pop(t, st(22) + 0.1 + i * 0.06, 0.35)} dashed={!h} tone={h ? tone : undefined} size={42} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><M size={42}>{h ? c : String(i + 1)}</M><span style={{ marginLeft: "auto" }}>{h ? s : "?"}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, React.ReactNode][] = [[2, <ThreeS />], [3, <ConfS />], [4, <HbaS />], [5, <IdentS />], [6, <AskS />], [7, <LayoutS />], [8, <FormatS />], [9, <LastS />], [10, <IncS />], [11, <AutoS />],
    [12, <ReloadS />], [13, <RestartS />], [14, <FileSetS />], [15, <RowsS />], [16, <RuleS />], [17, <MatchS />], [18, <ParsedS />], [19, <TypoS />], [20, <LogS />], [21, <RoutineS />], [22, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i as number)))}><LocBar /><Files /><AutoAndServer />{S.map(([i, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={i === 22 ? T.outro + 1 : st(i + 1)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { v: w(23, "versions,"), r: w(23, "release"), ab: w(23, "గురించి"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.v)} next={12} title={[{ s: "versions", at: O.v }, { s: "and releases", at: O.r }]} size={92} parts={[["flag", "major", O.r], ["check", "minor", O.r + 0.35], ["loop", "upgrade", O.ab]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "config") - 0.4, 820, 1000, 0.6, true), c(T.title, 880, 1480), c(w(1, "safe") - 0.4, 640, 1400, 0.6),
  c(w(2, "data") - 0.3, 760, 1200, 0.6), c(w(3, "connections") - 0.3, 760, 1440, 0.6), c(w(4, "authentication.") - 0.3, 760, 1440, 0.6), c(w(5, "peer") - 0.3, 760, 1440, 0.6),
  c(w(6, "SHOW", 1) - 0.3, 800, 400, 0.6), c(w(7, "/etc") - 0.3, 700, 1350, 0.6), c(w(8, "value.") - 0.3, 520, 1140, 0.6), c(w(9, "చివరిదే") - 0.3, 760, 1440, 0.6),
  c(w(10, "order") - 0.3, 260, 1140, 0.6), c(w(11, "override") - 0.3, 600, 1180, 0.6), c(w(12, "pg_ctl") - 0.3, 760, 1090, 0.6), c(w(13, "pending_restart") - 0.3, 700, 1250, 0.6),
  c(w(14, "apply") - 0.3, 760, 1440, 0.6), c(w(15, "రెండో") - 0.3, 780, 1460, 0.6), c(w(16, "method") - 0.3, 780, 1430, 0.6), c(w(17, "match") - 0.3, 820, 1240, 0.6),
  c(w(18, "parse") - 0.3, 760, 1200, 0.6), c(w(19, "S") - 0.3, 700, 960, 0.6), c(w(20, "పాత") - 0.3, 780, 1420, 0.6), c(w(21, "reload.") - 0.3, 780, 1440, 0.6),
  c(REC[0] - 0.2, 860, 900, 0.5), c(REC[4] - 0.2, 860, 1460, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "3 config files" }, { t: T.board, name: "The three files" }, { t: st(6), name: "Where are they?" }, { t: st(8), name: "postgresql.conf format" }, { t: st(10), name: "include_dir" },
  { t: st(11), name: "ALTER SYSTEM" }, { t: st(12), name: "Reload or restart" }, { t: st(14), name: "pg_file_settings" }, { t: st(16), name: "pg_hba.conf rules" },
  { t: st(18), name: "Catch the typo first" }, { t: st(21), name: "DBA takeaway" }, { t: st(22), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", ...FILES.map((x) => x.at), w(1, "config"), w(1, "safe"), w(1, "check"), w(2, "data"), w(3, "memory,"), w(3, "logging,"), w(3, "connections"), w(4, "H-B-A"), w(4, "authentication."),
    w(5, "database"), w(5, "peer"), w(6, "SHOW", 0), w(6, "SHOW", 1), w(7, "data"), w(7, "/etc"), w(8, "name"), w(8, "equals"), w(8, "value."), w(8, "Hash"), w(10, ".conf"), w(10, "order"),
    w(11, "ALTER"), w(11, "override"), w(12, "pg_ctl"), w(12, "SELECT"), w(14, "apply"), w(15, "override"), w(16, "type,"), w(16, "database,"), w(16, "user,"), w(16, "address,"), w(16, "method"),
    w(17, "match"), w(18, "parse"), w(19, "error"), w(21, "backup,"), w(21, "edit,"), w(21, "views"), w(21, "reload."), ...REC, O.r, O.ab),
  ...at("land", w(9, "చివరిదే"), w(13, "restart"), w(15, "రెండో"), w(17, "fail"), w(19, "S"), w(20, "reloaded")), ...at("chime", w(11, "చేతితో"), w(20, "పాత"), w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 11, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep011: React.FC = () => (
  <StudioFull ep={11} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
