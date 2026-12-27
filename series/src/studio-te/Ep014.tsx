// Telugu Episode 14: initialize a PostgreSQL cluster with initdb. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: a command bar with the command of the moment, and the cluster box that initdb fills part by
// part: data directory, shared catalogs, the three databases, and four choice chips (locale, encoding, checksums, WAL
// segment size), plus an auth pill (trust, then scram-sha-256).
// Blue = files and catalogs that initdb writes. Orange = choices you make at initdb. Green = on, done, recommended.
// Red = template0 (never modify) and mistakes. Ink = commands.
// All terminal text is real: local Ubuntu 24.04 test container with PostgreSQL 16.16, 2026-12-28 (youtube/ep014/terminal.txt).
// Docs claims (template sort order, template0 never changed, template1 objects copied, WAL segment size only at initdb with
// default 16 MB, checksums on by default from 18, pg_checksums only on a cleanly shut-down cluster, initdb refuses root,
// -A scram-sha-256 with -W, prefer the package's script) checked in the manuals from postgresql-doc-17, -18 and -19.
import React from "react";
import words from "../../../youtube/ep014/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Wire, WordT, World, clickSfx, clock, p, pop, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA, Dark, Dot, INK, Later, PROC, Stage, TitlePage, Tone, WAL as CH, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const GRN = "#8fe0bb", GR = "#7f8b9b", RED = "#ff8f9a", ORG = "#ffb27a";
const NOLIG: React.CSSProperties = { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };
const lineAt = (t: number) => { let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; }); return li; };
const M: React.FC<{ children: React.ReactNode; size?: number; c?: string }> = ({ children, size, c }) => <span style={{ fontFamily: MONO, fontSize: size, color: c, ...NOLIG }}>{children}</span>;
type DL = { t: number; s: string; pr?: string; c?: string };
const Term: React.FC<{ y: number; h: number; size: number; q: number; lines: DL[] }> = (b) => <Abs x={0} y={0} w={1} h={1} style={NOLIG}><Dark {...b} /></Abs>;
const GREYL = "#c3c9d2";

// ===== the map (top zone, screen pixels) =====
const FULL = "initdb -D …/demo -E UTF8 --locale=C.UTF-8 -k";
const cmdAt = (t: number): { s: string; tone: Tone; pr?: string } | null => {
  const li = lineAt(t);
  if (li < 3 || (li === 3 && t < w(3, "initdb") - 0.1)) return null;
  if (li <= 7) return { s: "initdb", tone: INK };
  if (li === 8) return t < w(8, "Dash") - 0.1 ? { s: "initdb", tone: INK } : { s: "initdb -D /var/lib/postgresql/demo", tone: INK };
  if (li === 9) return t < w(9, "encoding") - 0.1 ? { s: "initdb -D /var/lib/postgresql/demo", tone: INK } : { s: FULL, tone: CH };
  if (li === 10) return { s: FULL, tone: PROC };
  if (li === 11) return { s: t < w(11, "700") - 0.1 ? "ls demo" : "stat -c \"%a %U\" demo", tone: INK };
  if (li === 12) return { s: t < w(12, "pg_database") - 0.1 ? "SHOW data_checksums;" : "SELECT datname FROM pg_database;", tone: INK, pr: "postgres=#" };
  if (li === 13) return { s: "initdb … --locale=C.UTF-8", tone: CH };
  if (li === 14) return { s: "initdb … --wal-segsize=16", tone: CH };
  if (li === 15) return { s: "initdb … -k", tone: CH };
  if (li === 16) return { s: "pg_checksums -D demo --enable", tone: CH };
  if (li === 17) return { s: "initdb -D /tmp/x", tone: BAD, pr: "#" };
  if (li === 18) return t < w(18, "scram") - 0.1 ? { s: "initdb …", tone: BAD } : { s: "initdb … -A scram-sha-256 -W", tone: PROC };
  if (li === 19) return { s: "pg_createcluster … 16 main", tone: CH };
  return { s: FULL, tone: PROC };
};
const CmdBar: React.FC = () => {
  const t = useT(), c = cmdAt(t);
  if (!c) return <Box x={L} y={316} w={1000} h={92} r={26} dashed size={40}>how is it created?</Box>;
  const col = c.tone === INK ? "#e9edf3" : c.tone === BAD ? RED : c.tone === CH ? ORG : GRN;
  return <Abs x={L} y={316} w={1000} h={92} style={{ background: K.term, borderRadius: 26, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", fontFamily: MONO, fontSize: c.s.length + (c.pr ?? "$").length > 40 ? 31 : c.s.length > 34 ? 33 : 40, fontWeight: 650, color: col, whiteSpace: "pre", ...NOLIG }}>
    <span style={{ color: GR }}>{c.pr ?? "$"}</span><span>{c.s}</span></Abs>;
};
/** a tile inside the cluster box (coordinates inside the box) */
const Tile: React.FC<{ x: number; y: number; w: number; h: number; on: boolean; tone: Tone; solid?: boolean; icon: string; ghost: string; dim?: boolean; children: React.ReactNode }> = ({ x, y, w: ww, h, on, tone, solid, icon, ghost, dim, children }) => {
  const t = useT();
  const fg = on ? (solid ? "#fff" : tone.c) : K.faint;
  return <Abs x={x} y={y} w={ww} h={h} style={{ borderRadius: 22, background: on ? (solid ? tone.c : tone.bg) : K.soft, border: `4px ${on ? "solid" : "dashed"} ${on ? tone.c : GREYL}`, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", color: fg, fontFamily: SANS, fontWeight: 740, whiteSpace: "nowrap", opacity: dim ? 0.45 : 1, transform: `scale(${solid ? 1 + 0.012 * Math.sin(t * 5) : 1})` }}>
    <Ico n={on ? icon : "clock"} size={52} color={fg} sw={2.1} />{on ? children : <span style={{ fontSize: 34 }}>{ghost}</span>}</Abs>;
};
const Two: React.FC<{ a: React.ReactNode; b: React.ReactNode; sa?: number; sb?: number; mb?: boolean }> = ({ a, b, sa = 36, sb = 31, mb }) => <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.18 }}><span style={{ fontSize: sa }}>{a}</span><span style={{ fontSize: sb, fontWeight: 650, opacity: 0.92, ...(mb ? { fontFamily: MONO, ...NOLIG } : {}) }}>{b}</span></span>;
const Cluster: React.FC = () => {
  const t = useT(), li = lineAt(t), at = (i: number, s: string, n?: number) => t > w(i, s, n) - 0.1;
  const box = at(2, "cluster"), dim = li === 17;
  const dir = at(3, "directory"), cat = at(4, "shared");
  const dsub = at(11, "700") ? "mode 700 · postgres" : at(8, "directory") ? "/var/lib/postgresql/demo" : at(3, "subdirectories") ? "+ subdirectories" : "folder";
  const pg = at(5, "postgres"), t1 = at(5, "template1"), t0 = at(5, "template0");
  const loc = at(9, "locale", 1), enc = at(9, "encoding"), ck = at(9, "checksums"), wal = at(14, "16");
  const auth = li >= 18 && li <= 22 && li !== 19 && li !== 20 ? (t > w(18, "scram") - 0.1 || li > 18 ? { s: "scram-sha-256", c: K.ok } : t > w(18, "trust") - 0.1 ? { s: "auth: trust", c: K.bad } : null) : li === 19 || li === 20 ? { s: "scram-sha-256", c: K.ok } : null;
  const db = (x: number, on: boolean, name: string, tone: Tone, solid: boolean, icon: string) => <Tile x={x} y={194} w={312} h={92} on={on} tone={tone} solid={solid} icon={icon} ghost="database?"><M size={38}>{name}</M></Tile>;
  const chip = (i: number, on: boolean, lab: string, v: string, tone: Tone, solid: boolean) => <Abs key={lab} x={16 + i * 242} y={300} w={234} h={86} style={{ borderRadius: 20, background: on ? (solid ? tone.c : tone.bg) : K.soft, border: `4px ${on ? "solid" : "dashed"} ${on ? tone.c : GREYL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: on ? (solid ? "#fff" : tone.c) : K.faint, lineHeight: 1.12 }}>
    <span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 720 }}>{lab}</span><span style={{ fontFamily: MONO, fontSize: 31, fontWeight: 700, ...NOLIG }}>{on ? v : "?"}</span></Abs>;
  return <Abs x={L} y={426} w={1000} h={400} style={{ background: "#fff", borderRadius: 34, border: `4px ${box ? "solid" : "dashed"} ${box ? K.ink : GREYL}`, opacity: dim ? 0.55 : 1, boxShadow: "0 26px 44px -28px rgba(24,32,48,.35)" }}>
    <Abs x={22} y={14} w={600} h={56} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 770, color: box ? K.ink : K.faint, whiteSpace: "nowrap" }}><Ico n="db" size={46} color={box ? K.ink : K.faint} sw={2} />{box ? "database cluster" : "cluster?"}</Abs>
    {auth ? <Abs x={600} y={14} w={380} h={56} style={{ display: "flex", justifyContent: "flex-end" }}><Pill s={auth.s} bg={auth.c} icon={auth.c === K.ok ? "check" : "x"} size={31} show={pop(t, li === 18 ? w(18, auth.c === K.ok ? "scram" : "trust") - 0.1 : 0, 0.4)} /></Abs> : null}
    <Tile x={16} y={80} w={560} h={100} on={dir} tone={DATA} solid={li === 3 || li === 11} icon="folder" ghost="data directory?"><Two a="data directory" b={dsub} mb={dsub.startsWith("/")} /></Tile>
    <Tile x={592} y={80} w={392} h={100} on={cat} tone={DATA} solid={li === 4} icon="table" ghost="catalogs?"><Two a="shared catalogs" b="whole cluster" /></Tile>
    {db(16, pg, "postgres", PROC, li === 6 && t > w(6, "default") - 0.1, "db")}
    {db(340, t1, "template1", INK, li === 7 && t > w(7, "template1") - 0.1, "copy")}
    {db(664, t0, "template0", BAD, li === 7 && t < w(7, "template1") - 0.1, t0 && li >= 7 ? "lock" : "db")}
    {chip(0, loc, "locale", "C.UTF-8", CH, li === 13)}
    {chip(1, enc, "encoding", "UTF8", CH, false)}
    {chip(2, ck, "checksums", "on", li >= 10 && li <= 12 ? PROC : CH, li === 12 || li === 15 || li === 16)}
    {chip(3, wal, "WAL segment", "16MB", CH, li === 14)}
  </Abs>;
};
const Flow: React.FC = () => {
  const t = useT(), li = lineAt(t);
  return <>
    <Wire pts={[[540, 408], [540, 426]]} draw={1} color={li >= 3 ? K.ink : "#d5d9df"} w={5} />
    {li === 3 && t > w(3, "directory") - 0.1 ? <Dot a={[540, 410]} b={[340, 560]} at={w(3, "directory")} loop={1.1} c={K.page} s={22} /> : null}
    {li === 4 && t > w(4, "shared") - 0.1 ? <Dot a={[540, 410]} b={[830, 560]} at={w(4, "shared")} loop={1.1} c={K.page} s={22} /> : null}
    {li === 5 ? [["postgres", 210], ["template1", 534], ["template0", 858]].map(([s, x]) => t > w(5, s as string) - 0.1 ? <Dot key={s} a={[540, 410]} b={[x as number, 668]} at={w(5, s as string)} d={0.6} c={K.ink} s={22} /> : null) : null}
  </>;
};
const Map_: React.FC = () => <><Flow /><CmdBar /><Cluster /></>;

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
const Wait: React.FC<{ y: number; h: number; until: number }> = ({ y, h, until }) => { const t = useT(); return t < until ? <Box x={L} y={y} w={SAFE} h={h} dashed size={60}>?</Box> : null; };

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), a = w(0, "అసలు") - 0.1, c = w(0, "create") - 0.1, ask = w(0, "తెలుసా") - 0.1;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={132} weight={800}><M>initdb</M></Te>
      <Te x={L} y={TOP + 160} size={104} weight={800} color={t > a ? K.ink : "#d5d9df"}>అసలు ఏం</Te>
      <Te x={L} y={TOP + 310} size={104} weight={800} color={t > c ? K.wal : "#d5d9df"}>create చేస్తుంది?</Te>
      <Panel y={LOW + 20} h={662} q={p(t, 0.1, 0.5)} icon="term" title="initdb -D …" right={<Pill s={t > ask ? "let's see" : "creates?"} bg={t > ask ? K.wal : K.faint} size={32} />}>
        {["folder", "table", "db"].map((ic, i) => { const k = t > ask + i * 0.25; return <Abs key={ic} x={26} y={110 + i * 180} w={830} h={160} style={{ borderRadius: 28, background: k ? K.walBg : K.soft, border: `4px dashed ${k ? K.wal : K.line}`, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontFamily: SANS, fontSize: 60, fontWeight: 760, color: k ? K.wal : K.faint }}>
          <Ico n={ic} size={70} color={k ? K.wal : K.faint} sw={2.1} />{i + 1}<span style={{ marginLeft: "auto" }}>?</span></Abs>; })}
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT();
  const C: [string, string, Tone, number][] = [["term", "initdb", INK, w(1, "initdb")], ["db", "builds", DATA, w(1, "build")], ["check", "choose", CH, w(1, "ఎంచుకోవాలో")]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), w(1, "initdb"))} ep={14} phase="INSTALLATION & ADMINISTRATION" title={["initialize a", "cluster"]} size={132} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone, at], i) => <Later key={n} at={at - 0.1} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={46} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages, one per spoken line =====
const ClusterS: React.FC = () => <>
  <Head a={T.board + 0.1} on={w(2, "cluster") - 0.1} tone={DATA} q="store anything: first?"><Ico n="db" size={60} color="#fff" sw={2.2} />a database cluster</Head>
  <Rows y0={R2} items={[["power", "managed by one running server", w(2, "server"), PROC], ["db", "a set of databases", w(2, "databases"), DATA, true]]} />
</>;
const CreateS: React.FC = () => <>
  <Head a={st(3)} on={w(3, "initdb") - 0.1} tone={INK} q="who creates it?"><Ico n="term" size={60} color="#fff" sw={2.2} /><M size={52}>initdb</M> creates it</Head>
  <Rows y0={R2} items={[["folder", "1. the data directory", w(3, "directory"), DATA], ["folder", "+ its subdirectories", w(3, "subdirectories"), DATA, true]]} />
</>;
const CatS: React.FC = () => <>
  <Head a={st(4)} on={w(4, "shared") - 0.1} tone={DATA} q="then?"><Ico n="table" size={60} color="#fff" sw={2.2} />2. shared catalog tables</Head>
  <Rows y0={R2} items={[["x", "not one database's", w(4, "database"), INK], ["check", "they belong to the whole cluster", w(4, "cluster"), PROC, true]]} />
</>;
const D3: [string, string, string, Tone, boolean][] = [["postgres", "database", "db", PROC, false], ["template1", "template", "copy", INK, false], ["template0", "template", "db", BAD, false]];
const DbsS: React.FC = () => <>
  <Head a={st(5)} on={w(5, "3") - 0.1} tone={INK} q="3. databases?">3. three databases</Head>
  {D3.map(([n, s, ic, tone], i) => <Later key={n} at={w(5, n) - 0.1} x={L + i * 302} y={R2} w={286} h={510} r={30} tone={tone} col gap={14} size={44} mono ghost="?"><Ico n={ic} size={96} color={tone.c} sw={2} /><span style={NOLIG}>{n}</span><span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 700 }}>{s}</span></Later>)}
</>;
const TplS: React.FC = () => {
  const t = useT(), cp = w(6, "copy");
  return <>
    <Head a={st(6)} on={w(6, "default") - 0.1} tone={PROC} q="postgres is?"><M size={52}>postgres</M> = default database</Head>
    <Panel y={R2} h={510} q={p(t, w(6, "Templates") - 0.3, 0.45)} icon="copy" title="templates are copied" size={42}>
      <Later at={w(6, "Templates") - 0.1} x={30} y={110} w={330} h={170} tone={INK} size={42} mono ghost="?"><span style={NOLIG}>template1</span></Later>
      <Wire pts={[[360, 195], [500, 195]]} draw={p(t, cp - 0.2, 0.5)} color={K.page} w={7} arrow />
      {t > cp ? <Dot a={[362, 195]} b={[498, 195]} at={cp} loop={0.9} c={K.page} s={22} /> : null}
      <Later at={cp - 0.1} x={500} y={110} w={330} h={170} tone={DATA} solid col gap={6} size={42} ghost="?"><Ico n="db" size={56} color="#fff" sw={2} />new database</Later>
      <Later at={w(6, "CREATE") - 0.1} x={30} y={310} w={800} h={150} tone={INK} size={44} mono ghost="how?"><span style={NOLIG}>CREATE DATABASE …;</span></Later>
    </Panel>
  </>;
};
const T0S: React.FC = () => <Rows y0={LOW} items={[["lock", <><M size={46}>template0</M>: never modify</>, w(7, "మార్చకండి"), BAD, true], ["copy", <><M size={46}>template1</M>: your objects</>, w(7, "objects"), INK], ["db", "are copied into new databases", w(7, "కొత్త"), DATA, true]]} />;
const RunS: React.FC = () => {
  const t = useT(), d = w(8, "Dash");
  return <>
    <Head a={st(8)} on={w(8, "postgres") - 0.1} tone={INK} q="run it as?"><Ico n="user" size={60} color="#fff" sw={2.2} />as the postgres user</Head>
    <Wait y={R2} h={300} until={w(8, "run") - 0.3} />
    <Term y={R2} h={300} size={30} q={pop(t, w(8, "run") - 0.3, 0.45)} lines={[{ t: w(8, "run") - 0.3, s: "-- as postgres, bin dir on PATH", c: GR }, { t: d - 0.2, pr: "$ ", s: "initdb -D /var/lib/postgresql/demo \\" }]} />
    <Row y={R2 + 322} h={188} at={w(8, "directory") - 0.1} tone={DATA} solid left={<span><M size={56}>-D</M> = the data directory</span>} />
  </>;
};
const OptS: React.FC = () => {
  const t = useT(), e = w(9, "encoding");
  return <>
    <Term y={LOW} h={240} size={30} q={pop(t, st(9), 0.45)} lines={[{ t: st(9) + 0.1, pr: "$ ", s: "initdb -D /var/lib/postgresql/demo \\" }, { t: e - 0.3, pr: "> ", s: "-E UTF8 --locale=C.UTF-8 -k", c: ORG }]} />
    <Rows y0={LOW + 262} items={[["flag", <><M size={44}>-E UTF8</M> encoding</>, e, CH], ["flag", <><M size={44}>--locale</M> locale</>, w(9, "locale", 1), CH], ["check", <><M size={44}>-k</M> data checksums on</>, w(9, "checksums"), PROC, true]]} size={44} />
  </>;
};
const OutS: React.FC = () => {
  const t = useT(), a = st(10), lc = w(10, "locale"), ck = w(10, "checksums");
  return <>
    <Term y={LOW} h={470} size={28} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, s: "The database cluster will be initialized" }, { t: lc - 0.2, s: "with locale \"C.UTF-8\".", c: GRN }, { t: ck - 0.2, s: "Data page checksums are enabled.", c: GRN },
      { t: ck + 0.4, s: "creating subdirectories ... ok" }, { t: ck + 0.6, s: "running bootstrap script ... ok" }, { t: ck + 0.8, s: "Success. You can now start the database" }, { t: w(10, "Output") - 0.2, s: "-- output trimmed and wrapped", c: GR }]} />
    <Later at={w(10, "enabled") - 0.1} x={L} y={LOW + 492} w={SAFE} h={190} r={30} tone={PROC} solid size={50} ghost="confirmed?"><Ico n="check" size={64} color="#fff" sw={2.6} />locale + checksums confirmed</Later>
  </>;
};
const C3: React.FC<{ y: number; items: [string, string, number, Tone, boolean?][] }> = ({ y, items }) => <>{items.map(([a, b, at, tone, solid], i) => <Later key={a} at={at - 0.1} x={L + i * 302} y={y} w={286} h={1522 - y} r={30} tone={tone} solid={solid} col gap={8} size={a.length > 6 ? 46 : 56} mono ghost="?"><span style={NOLIG}>{a}</span><span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 700 }}>{b}</span></Later>)}</>;
const LsS: React.FC = () => {
  const t = useT(), a = st(11), m = w(11, "700");
  return <>
    <Term y={LOW} h={420} size={29} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "$ ", s: "ls demo" }, { t: a + 0.4, s: "-- 22 entries, a few of them:", c: GR }, { t: w(11, "base") - 0.2, s: "PG_VERSION  base  global  pg_wal" }, { t: w(11, "config") - 0.2, s: "postgresql.conf  pg_hba.conf" },
      { t: m - 0.8, pr: "$ ", s: "stat -c \"%a %U\" demo" }, { t: m - 0.2, s: "700 postgres", c: GRN }]} />
    <C3 y={LOW + 442} items={[["base", "databases", w(11, "base"), DATA], ["global", "cluster-wide", w(11, "global"), DATA], ["pg_wal", "WAL files", w(11, "pg_wal"), DATA]]} />
  </>;
};
const PsqlS: React.FC = () => {
  const t = useT(), a = st(12), o = w(12, "on"), d = w(12, "pg_database");
  return <>
    <Term y={LOW} h={520} size={28} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "postgres=# ", s: "SHOW data_checksums;" }, { t: o - 0.3, s: " data_checksums" }, { t: o - 0.3, s: "----------------" }, { t: o - 0.1, s: " on", c: GRN },
      { t: d - 0.3, pr: "postgres=# ", s: "SELECT datname FROM pg_database;" }, { t: d + 0.2, s: "  datname" }, { t: d + 0.2, s: "-----------" }, { t: d + 0.4, s: " postgres" }, { t: d + 0.5, s: " template1" }, { t: d + 0.6, s: " template0" }, { t: d + 0.7, s: "(3 rows)" }]} />
    <Later at={w(12, "3") - 0.1} x={L} y={LOW + 542} w={SAFE} h={140} r={26} tone={PROC} solid size={48} ghost="?"><Ico n="check" size={60} color="#fff" sw={2.6} />checksums on · 3 databases</Later>
  </>;
};
const SortS: React.FC = () => {
  const t = useT(), dr = w(13, "drop") - 0.1;
  return <>
    <Head a={st(13)} on={w(13, "sort") - 0.1} tone={CH} q="why choose carefully?">template sort order</Head>
    <Panel y={R2} h={510} q={p(t, w(13, "sort") - 0.1, 0.45)} icon="file" title="PostgreSQL docs" size={42} right={<Pill s="choose once" bg={K.wal} icon="lock" show={pop(t, w(13, "మార్చలేం") - 0.1, 0.4)} />}>
      <Abs x={30} y={110} w={820} style={{ fontFamily: SANS, fontSize: 44, fontWeight: 600, lineHeight: 1.4, color: K.ink }}>"the order used in the template databases that initdb creates <span style={{ color: t > dr ? K.wal : K.ink, fontWeight: 780 }}>cannot be changed without dropping and recreating them</span>."</Abs>
    </Panel>
  </>;
};
const WalS: React.FC = () => <>
  <Head a={st(14)} on={w(14, "WAL") - 0.1} tone={DATA} q="what else?"><Ico n="file" size={60} color="#fff" sw={2.2} />WAL segment size</Head>
  <Rows y0={R2} items={[["lock", <><M size={40}>--wal-segsize</M>: only at initdb</>, w(14, "మాత్రమే"), CH], ["file", "default: 16 MB", w(14, "16"), DATA, true]]} size={44} />
</>;
const CkS: React.FC = () => {
  const t = useT(), u = w(15, "Ubuntu");
  return <>
    <Later at={w(15, "18") - 0.1} x={L} y={LOW} w={SAFE} h={220} r={30} tone={PROC} solid col gap={4} size={52} ghost="checksums by default?"><span>PostgreSQL 18 and later</span><span style={{ fontSize: 40, fontWeight: 650 }}>initdb turns them on by default</span></Later>
    <Wait y={LOW + 242} h={230} until={u - 0.3} />
    <Term y={LOW + 242} h={230} size={28} q={pop(t, u - 0.3, 0.45)} lines={[{ t: u - 0.3, pr: "$ ", s: "pg_controldata \\" }, { t: u - 0.2, pr: "> ", s: "/var/lib/postgresql/16/main | grep checksum" }, { t: u + 0.4, s: "Data page checksum version:           0", c: RED }]} />
    <Later at={w(15, "off") - 0.1} x={L} y={LOW + 494} w={SAFE} h={188} r={30} tone={BAD} solid size={50} ghost="our Ubuntu 16 cluster?"><Icon n="x" size={56} color="#fff" sw={3} />Ubuntu 16/main: off</Later>
  </>;
};
const PgckS: React.FC = () => {
  const t = useT(), a = w(16, "pg_checksums");
  return <>
    <Head a={st(16)} on={a - 0.1} tone={CH} q="change it later?"><Ico n="wrench" size={60} color="#fff" sw={2.2} /><M size={50}>pg_checksums</M></Head>
    <Wait y={R2} h={300} until={a + 0.2} />
    <Term y={R2} h={300} size={29} q={pop(t, a + 0.2, 0.45)} lines={[{ t: a + 0.2, s: "-- while the cluster is running", c: GR }, { t: a + 0.3, pr: "$ ", s: "pg_checksums -D demo --enable" }, { t: w(16, "shut") - 0.4, s: "pg_checksums: error: cluster must", c: RED }, { t: w(16, "shut") - 0.35, s: "be shut down", c: RED }, { t: w(16, "shut"), s: "-- message wrapped", c: GR }]} />
    <Row y={R2 + 322} h={188} at={w(16, "cluster") - 0.1} tone={PROC} solid left={<><Ico n="power" size={60} color="#fff" sw={2.1} />only on a shut-down cluster</>} />
  </>;
};
const RootS: React.FC = () => {
  const t = useT(), c = w(17, "cannot");
  return <>
    <Head a={st(17)} on={w(17, "తప్పు") - 0.1} tone={BAD} q="common mistake?"><Icon n="x" size={56} color="#fff" sw={3} />running initdb as root</Head>
    <Wait y={R2} h={330} until={w(17, "initdb") - 0.2} />
    <Term y={R2} h={330} size={29} q={pop(t, w(17, "initdb") - 0.2, 0.45)} lines={[{ t: w(17, "initdb") - 0.2, s: "-- as root", c: GR }, { t: w(17, "initdb"), pr: "# ", s: "initdb -D /tmp/x" }, { t: c - 0.1, s: "initdb: error: cannot be run as root", c: RED }, { t: c + 0.6, s: "-- hint line trimmed", c: GR }]} />
    <Row y={R2 + 352} h={158} at={w(17, "ఆగిపోతుంది") - 0.1} tone={PROC} solid left={<><Ico n="user" size={60} color="#fff" sw={2.1} />run it as the postgres user</>} />
  </>;
};
const TrustS: React.FC = () => {
  const t = useT(), tr = w(18, "trust");
  return <>
    <Wait y={LOW} h={300} until={tr - 0.3} />
    <Term y={LOW} h={300} size={30} q={pop(t, tr - 0.3, 0.45)} lines={[{ t: tr - 0.3, s: "-- from our first run:", c: GR }, { t: w(18, "warning") - 0.3, s: "initdb: warning: enabling \"trust\"", c: ORG }, { t: w(18, "warning") - 0.2, s: "authentication for local connections", c: ORG }, { t: w(18, "warning") + 0.4, s: "-- message wrapped", c: GR }]} />
    <Rows y0={LOW + 322} items={[["shield", <><M size={44}>-A scram-sha-256</M></>, w(18, "scram"), PROC, true], ["lock", <>plus a password: <M size={44}>-W</M></>, w(18, "password"), PROC]]} size={44} />
  </>;
};
const PkgS: React.FC = () => <>
  <Head a={st(19)} on={w(19, "Ubuntu") - 0.1} tone={CH} q="on Ubuntu?"><Ico n="pkg" size={60} color="#fff" sw={2.2} />the Ubuntu package</Head>
  <Rows y0={R2} items={[["term", <>already ran <M size={42}>pg_createcluster</M></>, w(19, "pg_createcluster"), CH], ["x", <>plain <M size={42}>initdb</M>? not first choice</>, w(19, "initdb"), INK], ["check", "docs: use the package's script", w(19, "script"), PROC, true]]} size={42} />
</>;
const TakeS: React.FC = () => <Rows y0={LOW} num items={[["flag", "locale", w(20, "locale"), CH], ["flag", "encoding", w(20, "encoding"), CH], ["shield", "checksums", w(20, "checksums"), CH], ["file", "fixed in your server build standard", w(20, "standard"), PROC, true]]} />;
const REC: [string, string, Tone, number][] = [["built", "data directory", DATA, w(21, "directory")], ["built", "shared catalogs", DATA, w(21, "shared")], ["built", "3 databases", DATA, w(21, "3")],
  ["choose", "locale, encoding, checksums", CH, w(22, "checksums")], ["never", "run as root", BAD, w(22, "Root")], ["replace", "trust", PROC, w(22, "trust")]];
const RecapS: React.FC = () => {
  const t = useT();
  return <>{REC.map(([c, s, tone, at], i) => { const h = t > at - 0.15; return <Box key={i} x={L} y={LOW + i * 116} w={SAFE} h={102} r={24} q={pop(t, st(21) + 0.1 + i * 0.06, 0.35)} dashed={!h} tone={h ? tone : undefined} size={40} style={{ justifyContent: "flex-start", padding: "0 32px", gap: 22 }}>{h ? c : String(i + 1)}<span style={{ marginLeft: "auto" }}>{h ? s : "?"}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, React.ReactNode][] = [[2, <ClusterS />], [3, <CreateS />], [4, <CatS />], [5, <DbsS />], [6, <TplS />], [7, <T0S />], [8, <RunS />], [9, <OptS />], [10, <OutS />], [11, <LsS />],
    [12, <PsqlS />], [13, <SortS />], [14, <WalS />], [15, <CkS />], [16, <PgckS />], [17, <RootS />], [18, <TrustS />], [19, <PkgS />], [20, <TakeS />], [21, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i as number)))}><Map_ />{S.map(([i, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={i === 21 ? T.outro + 1 : st(i + 1)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { st: w(23, "start"), rs: w(23, "restart"), rl: w(23, "reload"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.st)} next={15} title={[{ s: "start, stop,", at: O.st }, { s: "restart, reload", at: O.rs }]} size={96} parts={[["power", "start", O.st], ["loop", "restart", O.rs], ["file", "reload", O.rl]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "తెలుసా") - 0.4, 760, 1200, 0.6, true), c(T.title, 880, 1480), c(w(1, "build") - 0.4, 640, 1400, 0.6),
  c(w(2, "databases") - 0.3, 760, 1430, 0.6), c(w(3, "subdirectories") - 0.3, 760, 1430, 0.6), c(w(4, "cluster") - 0.3, 760, 1430, 0.6), c(w(5, "template0") - 0.3, 780, 1300, 0.6),
  c(w(6, "copy") - 0.3, 700, 1150, 0.6), c(w(7, "కొత్త") - 0.3, 760, 1440, 0.6), c(w(8, "directory") - 0.3, 760, 1440, 0.6), c(w(9, "checksums") - 0.3, 760, 1450, 0.6),
  c(w(10, "enabled") - 0.3, 760, 1430, 0.6), c(w(11, "pg_wal") - 0.3, 800, 1400, 0.6, true), c(w(12, "3") - 0.3, 760, 1450, 0.6), c(w(13, "drop") - 0.3, 760, 1250, 0.6),
  c(w(14, "16") - 0.3, 760, 1440, 0.6), c(w(15, "off") - 0.3, 760, 1440, 0.6), c(w(16, "cluster") - 0.3, 760, 1440, 0.6), c(w(17, "cannot") - 0.3, 760, 1300, 0.6),
  c(w(18, "scram") - 0.3, 760, 1250, 0.6), c(w(19, "script") - 0.3, 760, 1460, 0.6), c(w(20, "standard") - 0.3, 780, 1470, 0.6),
  c(REC[0][3] - 0.2, 860, 890, 0.5), c(REC[5][3] - 0.2, 860, 1470, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "What does initdb create?" }, { t: T.board, name: "What initdb creates" }, { t: st(8), name: "Run initdb" }, { t: st(11), name: "Look inside" },
  { t: st(13), name: "Decide before initdb" }, { t: st(17), name: "Two common mistakes" }, { t: st(19), name: "The Ubuntu package" }, { t: st(20), name: "DBA takeaway" },
  { t: st(21), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", w(1, "initdb"), w(1, "build"), w(1, "ఎంచుకోవాలో"), w(2, "cluster"), w(2, "databases"), w(3, "directory"), w(3, "subdirectories"), w(4, "shared"), w(4, "cluster"), w(5, "postgres"), w(5, "template1"), w(5, "template0"),
    w(6, "default"), w(6, "copy"), w(7, "objects"), w(8, "directory"), w(9, "encoding"), w(9, "locale", 1), w(9, "checksums"), w(11, "base"), w(11, "global"), w(11, "pg_wal"), w(11, "700"),
    w(12, "on"), w(12, "3"), w(13, "sort"), w(14, "WAL"), w(14, "16"), w(15, "18"), w(16, "pg_checksums"), w(16, "cluster"), w(18, "scram"), w(18, "password"), w(19, "pg_createcluster"), w(19, "script"),
    w(20, "locale"), w(20, "encoding"), w(20, "checksums"), w(20, "standard"), ...REC.map((r) => r[3] - 0.15), O.rs, O.rl),
  ...at("land", w(7, "మార్చకండి"), w(15, "off"), w(17, "cannot"), w(18, "warning")), ...at("chime", w(10, "enabled"), w(12, "3"), w(16, "shut"), w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 14, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep014: React.FC = () => (
  <StudioFull ep={14} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
