// Telugu Episode 13: install PostgreSQL on Linux, packages and service. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: the two package sources (Ubuntu archive, PGDG repository), an apt bar that shows the command of
// the moment, and the test server with its cluster chip, port, version and a status lamp (not installed, installed, down,
// online, accepting, refused as root).
// Orange = Ubuntu's own archive and its version 16. Blue = PGDG and postgresql-18. Green = running, recommended, do this.
// Red = down, mistakes. Ink = commands.
// All terminal text is real: local Ubuntu 24.04.5 test container with PostgreSQL 16.16, 2026-12-27 (youtube/ep013/terminal.txt).
// Docs claims (binary packages recommended, source for developers, run as the PostgreSQL user, package tooling is much
// less work, pg_isready exit code 0) checked in the PostgreSQL 19 manual from postgresql-doc-19.
import React from "react";
import words from "../../../youtube/ep013/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Wire, WordT, World, clickSfx, clock, mix, p, pop, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA as PG, Dark, Dot, INK, Later, PROC, Stage, TitlePage, Tone, WAL as UBU, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const GRN = "#8fe0bb", GR = "#7f8b9b", RED = "#ff8f9a";
const NOLIG: React.CSSProperties = { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };
const lineAt = (t: number) => { let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; }); return li; };
const M: React.FC<{ children: React.ReactNode; size?: number; c?: string }> = ({ children, size, c }) => <span style={{ fontFamily: MONO, fontSize: size, color: c, ...NOLIG }}>{children}</span>;
type DL = { t: number; s: string; pr?: string; c?: string };
const Term: React.FC<{ y: number; h: number; size: number; q: number; lines: DL[] }> = (b) => <Abs x={0} y={0} w={1} h={1} style={NOLIG}><Dark {...b} /></Abs>;

// ===== the map (top zone, screen pixels) =====
const Source: React.FC<{ x: number; on: number; hot: boolean; tone: Tone; icon: string; name: string; sub: string; ghost: string }> = ({ x, on, hot, tone, icon, name, sub, ghost }) => {
  const t = useT(), k = t > on;
  return k ? <Box x={x} y={316} w={490} h={150} r={30} tone={tone} solid={hot} q={mix(0.5, 1, pop(t, on, 0.45))} size={44} gap={18} style={{ opacity: hot ? 1 : 0.55, justifyContent: "flex-start", padding: "0 26px" }}>
    <Ico n={icon} size={74} color={hot ? "#fff" : tone.c} sw={2} /><span style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>{name}<span style={{ fontSize: 31, fontWeight: 650, opacity: 0.9 }}>{sub}</span></span></Box>
    : <Box x={x} y={316} w={490} h={150} r={30} dashed size={40}>{ghost}</Box>;
};
const cmdAt = (t: number): { s: string; tone: Tone } | null => {
  const li = lineAt(t);
  if (li < 5 || (li === 5 && t < w(5, "sudo") - 0.1)) return null;
  if (li <= 7 || li === 11 || li === 17) return { s: "sudo apt install postgresql", tone: UBU };
  if (li === 8) return t < w(8, "Official") - 0.1 ? { s: "sudo apt install postgresql", tone: UBU } : { s: "sudo apt install postgresql-??", tone: PG };
  if (li === 9) return t < w(9, "postgresql-18") - 0.1 ? { s: "sudo …/pgdg/apt.postgresql.org.sh", tone: PG } : { s: "sudo apt install postgresql-18", tone: PG };
  if (li === 10 || li === 20 || li === 21) return { s: "sudo apt install postgresql-18", tone: PG };
  if (li === 12) return { s: "pg_lsclusters", tone: INK };
  if (li === 13 || li === 19) return { s: "sudo service postgresql start", tone: li === 19 ? PROC : INK };
  if (li === 14) return { s: "pg_isready", tone: INK };
  if (li === 15 || li === 16) return { s: "sudo -u postgres psql", tone: INK };
  if (li === 18) return { s: "postgres -D …   (as root)", tone: BAD };
  return { s: t < w(22, "pg_isready") - 0.1 ? "pg_lsclusters" : t < w(22, "SELECT") - 0.1 ? "pg_isready" : "SELECT version();", tone: INK };
};
const AptBar: React.FC = () => {
  const t = useT(), c = cmdAt(t);
  if (!c) return <Box x={L} y={490} w={1000} h={92} r={26} dashed size={40}>package manager?</Box>;
  const col = c.tone === INK ? "#e9edf3" : c.tone === BAD ? RED : c.tone === PG ? "#9cbcff" : c.tone === PROC ? GRN : "#ffb27a";
  return <Abs x={L} y={490} w={1000} h={92} style={{ background: K.term, borderRadius: 26, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", fontFamily: MONO, fontSize: 40, fontWeight: 650, color: col, whiteSpace: "pre", ...NOLIG }}>
    <span style={{ color: GR }}>$</span><span>{c.s}</span></Abs>;
};
type SS = { s: string; tone: Tone | null; solid?: boolean; icon?: string };
const statusAt = (t: number): SS => {
  const li = lineAt(t);
  if (li < 5 || (li === 5 && t < w(5, "postgresql") - 0.1)) return { s: "not installed", tone: null };
  if (li <= 11) return { s: "installed", tone: INK, icon: "pkg" };
  if (li === 12) return t < w(12, "down") - 0.1 ? { s: "status?", tone: INK } : { s: "down", tone: BAD, solid: true, icon: "power" };
  if (li === 13) return t < w(13, "online") - 0.1 ? { s: "starting", tone: INK, icon: "power" } : { s: "online", tone: PROC, solid: true, icon: "check" };
  if (li === 14) return t < w(14, "0") - 0.1 ? { s: "online", tone: PROC, icon: "check" } : { s: "accepting", tone: PROC, solid: true, icon: "check" };
  if (li === 18 && t > w(18, "start") - 0.1) return { s: "refused", tone: BAD, solid: true, icon: "x" };
  return { s: "online", tone: PROC, solid: true, icon: "check" };
};
const Server: React.FC = () => {
  const t = useT(), li = lineAt(t), s = statusAt(t), dim = li >= 8 && li <= 10;
  const inst = s.tone !== null, cl = t > w(11, "cluster") - 0.1, port = t > w(12, "5432") - 0.1;
  const ver = t > w(16, "16.16") - 0.1 ? "16.16" : t > w(7, "పదహారు") - 0.1 ? "16" : "?";
  const chip = (x: number, ww: number, lab: string, v: string, show: boolean, tone: Tone) => <Abs x={x} y={34} w={ww} h={154} style={{ borderRadius: 26, background: show ? tone.bg : K.soft, border: `4px ${show ? "solid" : "dashed"} ${show ? tone.c : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: show ? tone.c : K.faint }}>
    <span style={{ fontFamily: MONO, fontSize: v.length > 4 ? 44 : 60, fontWeight: 700, ...NOLIG }}>{show ? v : "?"}</span><span style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700 }}>{lab}</span></Abs>;
  const sc = s.tone ? (s.solid ? "#fff" : s.tone.c) : K.faint;
  return <Abs x={L} y={604} w={1000} h={222} style={{ background: "#fff", borderRadius: 36, border: `4px ${inst ? "solid" : "dashed"} ${inst ? K.ink : GREYL}`, opacity: dim ? 0.5 : 1, boxShadow: "0 26px 44px -28px rgba(24,32,48,.35)" }}>
    <Abs x={24} y={34} w={100} h={154} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><Ico n="db" size={92} color={inst ? K.ink : K.faint} sw={1.9} /></Abs>
    <Abs x={118} y={44} w={200} style={{ fontFamily: SANS, fontSize: 38, fontWeight: 760, color: K.ink, lineHeight: 1.2 }}>test server<div style={{ fontSize: 30, fontWeight: 650, color: K.sub }}>Ubuntu 24.04</div></Abs>
    {chip(316, 206, "cluster", "16/main", cl, PROC)}
    {chip(534, 140, "port", "5432", port, INK)}
    {chip(686, 150, "version", ver, ver !== "?", UBU)}
    <Abs x={848} y={34} w={134} h={154} style={{ borderRadius: 26, background: s.tone ? (s.solid ? s.tone.c : s.tone.bg) : K.soft, border: `4px ${s.tone ? "solid" : "dashed"} ${s.tone ? s.tone.c : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, color: sc, fontFamily: SANS, fontSize: s.s.length > 7 ? 24 : 28, fontWeight: 760, textAlign: "center", lineHeight: 1.1, whiteSpace: "normal", padding: "0 6px", transform: `scale(${s.solid ? 1 + 0.015 * Math.sin(t * 5) : 1})` }}>
      {s.icon ? <Ico n={s.icon} size={54} color={sc} sw={2.4} /> : <span style={{ fontSize: 50 }}>?</span>}{s.s}</Abs>
  </Abs>;
};
const GREYL = "#c3c9d2";
const Flow: React.FC = () => {
  const t = useT(), li = lineAt(t), u = li >= 4 && li <= 7 || li === 11 || li === 17, g = li >= 9 && li <= 10 || li === 20 || li === 21;
  const ins5 = li >= 5;
  return <>
    <Wire pts={[[285, 466], [285, 478], [540, 478], [540, 490]]} draw={1} color={u ? K.wal : "#d5d9df"} w={5} />
    <Wire pts={[[795, 466], [795, 478], [540, 478]]} draw={1} color={g ? K.page : "#d5d9df"} w={5} />
    <Wire pts={[[540, 582], [540, 604]]} draw={1} color={ins5 ? K.ink : "#d5d9df"} w={5} />
    {li === 5 || li === 11 ? <Dot a={[285, 470]} b={[540, 600]} at={st(li)} loop={1.1} c={K.wal} s={22} /> : null}
    {li === 9 && t > w(9, "postgresql-18") - 0.1 ? <Dot a={[795, 470]} b={[540, 600]} at={w(9, "postgresql-18")} loop={1.1} c={K.page} s={22} /> : null}
  </>;
};
const Map_: React.FC = () => {
  const t = useT(), li = lineAt(t);
  return <>
    <Source x={L} on={st(4)} hot={li >= 4 && li <= 7 || li === 11 || li === 17} tone={UBU} icon="cloud" name="Ubuntu archive" sub={t > w(7, "పదహారు") - 0.1 ? "24.04 ships 16" : "postgresql"} ghost="source 1?" />
    <Source x={L + 510} on={w(8, "Official") - 0.1} hot={li >= 8 && li <= 10 || li === 20 || li === 21} tone={PG} icon="cloud" name="PGDG repository" sub={t > w(9, "postgresql-18") - 0.1 ? "postgresql-18" : "official Apt repo"} ghost="source 2?" />
    <Flow /><AptBar /><Server />
  </>;
};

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
    left={<><Ico n={ic} size={size * 1.3} color={solid ? "#fff" : tone === INK ? K.ink : tone.c} sw={2.1} />{s}</>} />)}</>;
};
const R2 = LOW + 172;
const Wait: React.FC<{ y: number; h: number; until: number }> = ({ y, h, until }) => { const t = useT(); return t < until ? <Box x={L} y={y} w={SAFE} h={h} dashed size={60}>?</Box> : null; };

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), ins = w(0, "install") - 0.1, nj = w(0, "నిజంగా") - 0.1, ask = w(0, "తెలుస్తుంది") - 0.1;
  const R: [string, string][] = [["eye", "pg_lsclusters"], ["send", "pg_isready"], ["db", "SELECT version()"]];
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={112} weight={800}>PostgreSQL</Te>
      <Te x={L} y={TOP + 150} size={104} weight={800} color={t > ins ? K.ink : "#d5d9df"}>install చేశారు.</Te>
      <Te x={L} y={TOP + 300} size={96} weight={800} color={t > nj ? K.ok : "#d5d9df"}>నిజంగా run అవుతోందా?</Te>
      <Panel y={LOW + 20} h={662} q={p(t, 0.1, 0.5)} icon="db" title="test server" right={<Pill s={t > ask ? "prove it" : "running?"} bg={t > ask ? K.ok : K.faint} size={32} />}>
        {R.map(([ic, s], i) => { const k = t > ask + i * 0.25; return <Abs key={s} x={26} y={110 + i * 180} w={830} h={160} style={{ borderRadius: 28, background: k ? K.okBg : K.soft, border: `4px ${k ? "solid" : "dashed"} ${k ? K.ok : K.line}`, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontFamily: MONO, fontSize: 50, fontWeight: 700, color: k ? K.ok : K.faint, ...NOLIG }}>
          <Ico n={ic} size={64} color={k ? K.ok : K.faint} sw={2.1} />{s}<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 60 }}>?</span></Abs>; })}
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT();
  const C: [string, string, Tone, number][] = [["cloud", "Ubuntu", UBU, w(1, "Ubuntu")], ["pkg", "install", PG, w(1, "install")], ["check", "prove", PROC, w(1, "prove")]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), w(1, "Ubuntu"))} ep={13} phase="INSTALLATION & ADMINISTRATION" title={["install on", "Linux"]} size={132} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone, at], i) => <Later key={n} at={at - 0.1} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={46} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages, one per spoken line =====
const PkgS: React.FC = () => {
  const t = useT(), r = w(2, "recommended") - 0.1;
  return <>
    <Head a={T.board + 0.1} on={w(2, "binary") - 0.1} tone={PROC} q="how to install?"><Ico n="pkg" size={60} color="#fff" sw={2.2} />binary packages</Head>
    <Panel y={R2} h={510} q={p(t, w(2, "docs") - 0.1, 0.45)} icon="file" title="PostgreSQL docs" size={42} right={<Pill s="recommended" bg={K.ok} icon="check" show={pop(t, r, 0.4)} />}>
      <Abs x={30} y={110} w={820} style={{ fontFamily: SANS, fontSize: 44, fontWeight: 600, lineHeight: 1.4, color: K.ink }}>"When available, this is the <span style={{ color: t > r ? K.ok : K.ink, fontWeight: 780 }}>recommended way</span> to install PostgreSQL for <span style={{ fontWeight: 780 }}>users of the system</span>."</Abs>
    </Panel>
  </>;
};
const SrcS: React.FC = () => <>
  <Head a={st(3)} on={w(3, "build") - 0.1} tone={INK} q="build from source?"><Ico n="wrench" size={60} color="#fff" sw={2.2} />build from source</Head>
  <Rows y0={R2} items={[["db", "PostgreSQL developers", w(3, "PostgreSQL"), INK], ["bolt", "extension developers", w(3, "extensions"), INK], ["pkg", "everyone else: packages", w(3, "మాత్రమే"), PROC, true]]} />
</>;
const ArchS: React.FC = () => <>
  <Head a={st(4)} on={w(4, "default") - 0.1} tone={UBU} q="where do packages come from?"><Ico n="check" size={60} color="#fff" sw={2.6} />in Ubuntu by default</Head>
  <Rows y0={R2} items={[["cloud", "Ubuntu's own package archive", w(4, "archive"), UBU], ["pkg", <>package: <M size={50}>postgresql</M></>, w(4, "archive") + 0.6, UBU, true]]} size={48} />
</>;
const CmdS: React.FC = () => {
  const t = useT(), s = w(5, "sudo");
  return <>
    <Head a={st(5)} on={w(5, "command") - 0.1} tone={INK} q="how many commands?">one command</Head>
    <Wait y={R2} h={300} until={s - 0.3} />
    <Term y={R2} h={300} size={42} q={pop(t, s - 0.3, 0.45)} lines={[{ t: s - 0.3, pr: "$ ", s: "sudo apt install postgresql" }, { t: s + 1.2, s: "-- depends on postgresql-16", c: GR }]} />
    <Row y={R2 + 322} h={188} at={w(5, "postgresql") + 0.3} tone={PROC} left={<><Ico n="db" size={60} color={K.ok} sw={2.1} />server + client packages</>} />
  </>;
};
const SnapS: React.FC = () => {
  const t = useT(), k = w(6, "కాలం") - 0.6;
  return <>
    <Head a={st(6)} on={w(6, "major") - 0.1} tone={UBU} q="which version?">one major per Ubuntu release</Head>
    <Panel y={R2} h={510} q={p(t, w(6, "తీసుకుని") - 0.3, 0.45)} icon="clock" title="the whole life of that release" tone={K.wal} size={40}>
      <Wire pts={[[40, 420], [820, 420]]} draw={p(t, w(6, "ఉన్నంత") - 0.2, 1.2)} color={K.wal} w={8} arrow />
      {[0, 1, 2, 3].map((i) => { const q = pop(t, k + i * 0.3, 0.4), h = t > k + i * 0.3; return <Abs key={i} x={30 + i * 210} y={120} w={190} h={250} style={{ borderRadius: 26, background: h ? K.walBg : K.soft, border: `4px ${h ? "solid" : "dashed"} ${h ? K.wal : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: h ? K.wal : K.faint, fontFamily: SANS, fontSize: 36, fontWeight: 740, transform: `scale(${h ? mix(0.85, 1, q) : 1})` }}>
        <Ico n={h ? "lock" : "clock"} size={80} color={h ? K.wal : K.faint} sw={2} />{h ? "same major" : "?"}</Abs>; })}
    </Panel>
  </>;
};
const U24S: React.FC = () => {
  const t = useT(), a = st(7);
  return <>
    <Term y={LOW} h={330} size={32} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, s: "-- before adding PGDG", c: GR }, { t: a + 0.2, pr: "$ ", s: "apt-cache policy postgresql" }, { t: a + 0.7, s: "  Installed: (none)" }, { t: w(7, "పదహారు") - 0.3, s: "  Candidate: 16+257build1.1", c: "#ffb27a" }, { t: w(7, "పదహారు"), s: "-- trimmed", c: GR }]} />
    <Later at={w(7, "పదహారు") - 0.1} x={L} y={LOW + 352} w={SAFE} h={330} tone={UBU} solid col gap={8} size={56} ghost="Ubuntu 24.04 gives?"><span style={{ fontSize: 42, fontWeight: 650 }}>Ubuntu 24.04</span>PostgreSQL 16</Later>
  </>;
};
const PgdgS: React.FC = () => <>
  <Head a={st(8)} on={w(8, "18") - 0.1} tone={PG} q="another major?">want 18 instead?</Head>
  <Rows y0={R2} items={[["cloud", "official PostgreSQL Apt repository", w(8, "Official"), PG], ["flag", "its name: PGDG", w(8, "PGDG"), PG, true]]} size={46} />
</>;
const SetupS: React.FC = () => {
  const t = useT(), a = st(9), c = w(9, "commands"), n = w(9, "postgresql-18");
  return <>
    <Term y={LOW} h={520} size={30} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, s: "-- setup, from the download page", c: GR }, { t: c - 0.3, pr: "$ ", s: "sudo apt install -y postgresql-common" }, { t: c, pr: "$ ", s: "sudo /usr/share/postgresql-common/\\" }, { t: c + 0.1, pr: "> ", s: "pgdg/apt.postgresql.org.sh" },
      { t: n - 0.5, s: "-- then install the version you want", c: GR }, { t: n - 0.1, pr: "$ ", s: "sudo apt install postgresql-18", c: "#9cbcff" }]} />
    <Later at={w(9, "package") - 0.1} x={L} y={LOW + 542} w={SAFE} h={140} r={26} tone={PG} solid size={48} ghost="?"><M size={50}>postgresql-18</M>= major 18</Later>
  </>;
};
const PatchS: React.FC = () => <Rows y0={LOW} items={[["loop", "fits your normal patching", w(10, "patching"), PG], ["grow", "updates for all supported versions", w(10, "updates"), PROC, true]]} size={46} />;
const ClusterS: React.FC = () => <>
  <Head a={st(11)} on={w(11, "cluster") - 0.1} tone={PROC} q="after the install?"><Ico n="check" size={60} color="#fff" sw={2.6} />a ready-made cluster</Head>
  <Rows y0={R2} items={[["db", <>cluster <M size={52}>16/main</M></>, w(11, "main"), PROC], ["folder", <M size={40}>/var/lib/postgresql/16/main</M>, w(11, "main") + 0.5, INK]]} size={46} />
</>;
const C3: React.FC<{ y: number; items: [string, string, number, Tone, boolean?][] }> = ({ y, items }) => <>{items.map(([a, b, at, tone, solid], i) => <Later key={a} at={at - 0.1} x={L + i * 302} y={y} w={286} h={1522 - y} r={30} tone={tone} solid={solid} col gap={8} size={a.length > 6 ? 54 : 64} mono ghost="?"><span style={NOLIG}>{a}</span><span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 700 }}>{b}</span></Later>)}</>;
const LsS: React.FC = () => {
  const t = useT(), a = st(12);
  return <>
    <Term y={LOW} h={380} size={33} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "$ ", s: "pg_lsclusters" }, { t: a + 0.6, s: "Ver Cluster Port Status Owner" }, { t: a + 0.8, s: "16  main    5432 down   postgres" }, { t: a + 1.2, s: "-- data and log columns trimmed", c: GR }]} />
    <C3 y={LOW + 402} items={[["16", "version", w(12, "16"), UBU], ["5432", "port", w(12, "5432"), INK], ["down", "status", w(12, "down"), BAD, true]]} />
  </>;
};
const StartS: React.FC = () => {
  const t = useT(), s = w(13, "sudo"), o = w(13, "online");
  return <>
    <Wait y={LOW} h={470} until={s - 0.3} />
    <Term y={LOW} h={470} size={30} q={pop(t, s - 0.3, 0.45)} lines={[{ t: s - 0.3, pr: "$ ", s: "sudo service postgresql start" }, { t: s + 0.9, s: " * Starting PostgreSQL 16 database server" }, { t: s + 1.3, s: "   ...done." },
      { t: o - 0.9, pr: "$ ", s: "pg_lsclusters" }, { t: o - 0.4, s: "Ver Cluster Port Status Owner" }, { t: o - 0.2, s: "16  main    5432 online postgres", c: GRN }]} />
    <Later at={o - 0.1} x={L} y={LOW + 492} w={SAFE} h={190} r={30} tone={PROC} solid size={60} ghost="status?"><Ico n="check" size={72} color="#fff" sw={2.6} />status: online</Later>
  </>;
};
const ReadyS: React.FC = () => {
  const t = useT(), a = st(14), z = w(14, "0");
  return <>
    <Term y={LOW} h={400} size={29} q={pop(t, a, 0.45)} lines={[{ t: a + 0.2, pr: "$ ", s: "pg_isready" }, { t: a + 1.0, s: "/var/run/postgresql:5432 - accepting connections", c: GRN }, { t: z - 0.8, pr: "$ ", s: "echo $?" }, { t: z - 0.2, s: "0", c: GRN }]} />
    <Later at={z - 0.1} x={L} y={LOW + 422} w={SAFE} h={260} r={30} tone={PROC} solid col gap={4} size={56} ghost="exit code?"><span><M size={64}>0</M> = accepting</span><span style={{ fontSize: 38, fontWeight: 650 }}>exit code 0 means yes</span></Later>
  </>;
};
const PsqlS: React.FC = () => {
  const t = useT(), s = w(15, "connect"), v = w(15, "SELECT");
  return <>
    <Head a={st(15)} on={w(15, "postgres") - 0.1} tone={INK} q="connect as whom?"><Ico n="user" size={60} color="#fff" sw={2.2} />as the Linux user postgres</Head>
    <Wait y={R2} h={300} until={s - 0.3} />
    <Term y={R2} h={300} size={38} q={pop(t, s - 0.3, 0.45)} lines={[{ t: s - 0.3, pr: "$ ", s: "sudo -u postgres psql" }, { t: v - 0.1, pr: "postgres=# ", s: "SELECT version();" }]} />
    <Row y={R2 + 322} h={188} at={v + 0.2} tone={INK} left={<><Ico n="send" size={60} color={K.ink} sw={2.1} />ask the server its version</>} />
  </>;
};
const VerS: React.FC = () => {
  const t = useT(), a = st(16);
  return <>
    <Term y={LOW} h={330} size={27} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "postgres=# ", s: "SELECT version();" }, { t: a + 0.5, s: " PostgreSQL 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)", c: GRN }, { t: a + 0.7, s: "-- rest of the line trimmed", c: GR }, { t: a + 0.8, s: "(1 row)" }]} />
    <Later at={w(16, "16.16") - 0.1} x={L} y={LOW + 352} w={SAFE} h={330} tone={PROC} col gap={6} size={52} ghost="which version?"><span style={{ fontFamily: MONO, fontSize: 120, fontWeight: 700, ...NOLIG }}>16.16</span>Ubuntu build</Later>
  </>;
};
const MythS: React.FC = () => <>
  <Head a={st(17)} on={w(17, "తప్పు") - 0.1} tone={BAD} q="common mistake?"><Icon n="x" size={56} color="#fff" sw={3} />"apt gives the newest major"</Head>
  <Rows y0={R2} items={[["cloud", "it gives your distribution's version", w(17, "distribution"), UBU], ["flag", "Ubuntu 24.04: PostgreSQL 16", w(17, "distribution") + 0.8, UBU, true]]} size={46} />
</>;
const RootS: React.FC = () => {
  const t = useT(), a = st(18), r = w(18, "start");
  return <>
    <Head a={a} on={w(18, "root", 0) - 0.1} tone={BAD} q="another mistake?"><Icon n="x" size={56} color="#fff" sw={3} />running the server as root</Head>
    <Wait y={R2} h={330} until={r - 0.6} />
    <Term y={R2} h={330} size={29} q={pop(t, r - 0.6, 0.45)} lines={[{ t: r - 0.65, s: "-- as root", c: GR }, { t: r - 0.5, pr: "# ", s: "/usr/lib/postgresql/16/bin/postgres \\" }, { t: r - 0.4, pr: "> ", s: "-D /var/lib/postgresql/16/main" },
      { t: r, s: "\"root\" execution of the PostgreSQL", c: RED }, { t: r + 0.05, s: "server is not permitted.", c: RED }, { t: r + 0.3, s: "-- message trimmed and wrapped", c: GR }]} />
    <Row y={R2 + 352} h={158} at={w(18, "account") - 0.1} tone={PROC} solid left={<><Ico n="user" size={60} color="#fff" sw={2.1} />run as the PostgreSQL user</>} />
  </>;
};
const ToolS: React.FC = () => <>
  <Head a={st(19)} on={w(19, "tooling") - 0.1} tone={PROC} q="how to start it?">the package's own tooling</Head>
  <Rows y0={R2} items={[["term", <M size={44}>sudo service postgresql start</M>, w(19, "tooling") + 0.4, INK], ["clock", "much less work (the docs)", w(19, "తక్కువ"), PROC, true]]} />
</>;
const TakeS: React.FC = () => {
  const t = useT(), n = w(20, "postgresql-18");
  return <>
    <Wait y={LOW} h={240} until={n - 0.3} />
    <Term y={LOW} h={240} size={42} q={pop(t, n - 0.3, 0.45)} lines={[{ t: n - 0.3, pr: "$ ", s: "sudo apt install postgresql-18", c: "#9cbcff" }]} />
    <Rows y0={LOW + 262} items={[["flag", "name the major version", w(20, "పేరు"), PG], ["check", "every server: the planned version", w(20, "plan"), PROC, true]]} />
  </>;
};
const REC: [string, string, Tone, number][] = [["install", "packages", PROC, w(21, "packages")], ["check", "the major version", UBU, w(21, "check")], ["others", "PGDG", PG, w(21, "PGDG")],
  ["verify 1", "pg_lsclusters", INK, w(22, "pg_lsclusters")], ["verify 2", "pg_isready", INK, w(22, "pg_isready")], ["verify 3", "SELECT version()", INK, w(22, "SELECT")]];
const RecapS: React.FC = () => {
  const t = useT();
  return <>{REC.map(([c, s, tone, at], i) => { const h = t > at - 0.15; return <Box key={c} x={L} y={LOW + i * 116} w={SAFE} h={102} r={24} q={pop(t, st(21) + 0.1 + i * 0.06, 0.35)} dashed={!h} tone={h ? tone : undefined} size={40} style={{ justifyContent: "flex-start", padding: "0 32px", gap: 22 }}>{h ? c : String(i + 1)}<span style={{ marginLeft: "auto", ...(i >= 3 ? { fontFamily: MONO, ...NOLIG } : {}) }}>{h ? s : "?"}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, React.ReactNode][] = [[2, <PkgS />], [3, <SrcS />], [4, <ArchS />], [5, <CmdS />], [6, <SnapS />], [7, <U24S />], [8, <PgdgS />], [9, <SetupS />], [10, <PatchS />], [11, <ClusterS />],
    [12, <LsS />], [13, <StartS />], [14, <ReadyS />], [15, <PsqlS />], [16, <VerS />], [17, <MythS />], [18, <RootS />], [19, <ToolS />], [20, <TakeS />], [21, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i as number)))}><Map_ />{S.map(([i, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={i === 21 ? T.outro + 1 : st(i + 1)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { db: w(23, "initdb"), cl: w(23, "cluster"), cr: w(23, "create"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.db)} next={14} title={[{ s: "initdb and", at: O.db }, { s: "the cluster", at: O.cl }]} size={100} parts={[["term", "initdb", O.db], ["db", "cluster", O.cl], ["folder", "creates", O.cr]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "తెలుస్తుంది") - 0.4, 760, 1200, 0.6, true), c(T.title, 880, 1480), c(w(1, "install") - 0.4, 640, 1400, 0.6),
  c(w(2, "recommended") - 0.3, 780, 1100, 0.6), c(w(3, "మాత్రమే") - 0.3, 760, 1440, 0.6), c(w(4, "archive") - 0.3, 760, 1200, 0.6), c(w(5, "postgresql") - 0.3, 760, 1300, 0.6),
  c(w(6, "కాలం") - 0.3, 760, 1300, 0.6), c(w(7, "పదహారు") - 0.3, 760, 1400, 0.6), c(w(8, "PGDG") - 0.3, 760, 1440, 0.6), c(w(9, "package") - 0.3, 760, 1450, 0.6),
  c(w(10, "updates") - 0.3, 760, 1380, 0.6), c(w(11, "main") - 0.3, 760, 1200, 0.6), c(w(12, "down") - 0.3, 800, 1400, 0.6, true), c(w(13, "online") - 0.3, 760, 1440, 0.6),
  c(w(14, "0") - 0.3, 760, 1400, 0.6), c(w(15, "SELECT") - 0.3, 760, 1300, 0.6), c(w(16, "16.16") - 0.3, 760, 1400, 0.6), c(w(17, "distribution") - 0.3, 760, 1200, 0.6),
  c(w(18, "start") - 0.3, 760, 1250, 0.6), c(w(19, "తక్కువ") - 0.3, 760, 1440, 0.6), c(w(20, "plan") - 0.3, 780, 1430, 0.6),
  c(REC[0][3] - 0.2, 860, 890, 0.5), c(REC[5][3] - 0.2, 860, 1470, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "Is it really running?" }, { t: T.board, name: "Packages or source" }, { t: st(4), name: "Ubuntu's own archive" }, { t: st(8), name: "The PGDG repository" },
  { t: st(11), name: "Our test server" }, { t: st(14), name: "Prove it runs" }, { t: st(17), name: "Common mistakes" }, { t: st(20), name: "DBA takeaway" },
  { t: st(21), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", w(1, "Ubuntu"), w(1, "install"), w(1, "prove"), w(2, "binary"), w(2, "recommended"), w(3, "PostgreSQL"), w(3, "extensions"), w(4, "default"), w(4, "archive"), w(5, "sudo"),
    w(6, "major"), w(7, "పదహారు"), w(8, "Official"), w(8, "PGDG"), w(9, "commands"), w(9, "postgresql-18"), w(10, "patching"), w(10, "updates"), w(11, "cluster"), w(11, "main"),
    w(12, "16"), w(12, "5432"), w(13, "sudo"), w(14, "0"), w(15, "SELECT"), w(16, "16.16"), w(17, "distribution"), w(18, "account"), w(19, "tooling"), w(20, "postgresql-18"), w(20, "plan"),
    ...REC.map((r) => r[3] - 0.15), O.cl, O.cr),
  ...at("land", w(12, "down"), w(17, "తప్పు"), w(18, "start")), ...at("chime", w(13, "online"), w(14, "0"), w(16, "16.16"), w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 13, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep013: React.FC = () => (
  <StudioFull ep={13} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
