// Telugu Episode 12: PostgreSQL versions and release types. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: the version number split into its major box and minor box (the value follows the story:
// 18.7, 9.5.3, 16.16 on the test server, 18.6 to 18.7, 17 to 18, 14.25), a status pill, and the five supported majors
// 14 to 18 as tiles (current, from / to, read notes, supported until, end of life).
// Orange = major. Blue = minor. Green = fine, supported, do this. Red = end of life, mistakes. Ink = commands.
// psql output is real: local PostgreSQL 16.16 test server, 2026-12-26 (youtube/ep012/terminal.txt). Latest minors
// (16.16, 14.25, 18.7) checked in the PGDG apt repository the same day; final release dates from the versioning policy.
import React from "react";
import words from "../../../youtube/ep012/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, WordT, World, clickSfx, clock, p, pop, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA, Dark, INK, Later, PROC, Stage, TitlePage, Tone, WAL as MAJ, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[22][W[22].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(22) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const MIN = DATA;
const DB = "appdb=# ", GRN = "#8fe0bb", GR = "#7f8b9b";
const NOLIG: React.CSSProperties = { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };
const lineAt = (t: number) => { let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; }); return li; };
const M: React.FC<{ children: React.ReactNode; size?: number; c?: string }> = ({ children, size, c }) => <span style={{ fontFamily: MONO, fontSize: size, color: c, ...NOLIG }}>{children}</span>;
type DL = { t: number; s: string; pr?: string; c?: string };
const Term: React.FC<{ y: number; h: number; size: number; q: number; lines: DL[] }> = (b) => <Abs x={0} y={0} w={1} h={1} style={NOLIG}><Dark {...b} /></Abs>;

// ===== the map (top zone, screen pixels) =====
type VS = { maj: string; min: string; chip: string; tone: Tone; hot: "maj" | "min" | "both" | "none"; minOk?: boolean; q?: boolean };
const verAt = (t: number): VS => {
  const li = lineAt(t);
  if (li <= 2) return t < w(2, "18.7") - 0.1 ? { maj: "?", min: "?", chip: "which number changes?", tone: INK, hot: "none", q: true } : { maj: "18", min: ".7", chip: "example version", tone: INK, hot: "both" };
  if (li === 3) return { maj: "18", min: ".7", chip: "major = new features", tone: MAJ, hot: "maj" };
  if (li === 4) return { maj: "18", min: ".7", chip: "minor = fixes", tone: MIN, hot: "min" };
  if (li === 5) return t < w(5, "అంతకు") - 0.1 ? { maj: "18", min: ".7", chip: "rule since PostgreSQL 10", tone: INK, hot: "both" } : { maj: "9.5", min: ".3", chip: "before PostgreSQL 10", tone: INK, hot: t > w(5, "major") - 0.1 ? "maj" : "both" };
  if (li === 6) return { maj: "16", min: ".16", chip: "this test server", tone: INK, hot: "both" };
  if (li === 7) return { maj: "16", min: ".16", chip: "PG_VERSION: major only", tone: MAJ, hot: "maj" };
  if (li === 8) return { maj: "16", min: ".16", chip: t > w(8, "current") - 0.1 ? "current minor" : "this test server", tone: t > w(8, "current") - 0.1 ? PROC : INK, hot: "min", minOk: t > w(8, "current") - 0.1 };
  if (li >= 9 && li <= 11) { const up = li > 9 || t > w(9, "binaries") - 0.1; return { maj: "18", min: up ? ".7" : ".6", chip: li === 11 ? "run the current minor" : "minor upgrade", tone: up ? PROC : MIN, hot: "min", minOk: up }; }
  if (li >= 12 && li <= 14) return { maj: "17 → 18", min: ".x", chip: "major upgrade", tone: MAJ, hot: "maj" };
  if (li === 15) return { maj: "14 → 18", min: ".x", chip: "skip majors", tone: MAJ, hot: "maj" };
  if (li === 16) return { maj: "18", min: ".7", chip: "5 years per major", tone: PROC, hot: "maj" };
  if (li === 17) return { maj: "14", min: ".25", chip: t > w(17, "final") - 0.1 ? "final release, end of life" : "PostgreSQL 14", tone: BAD, hot: "both" };
  if (li === 18) return { maj: "18", min: ".7", chip: "new majors: beta, RC first", tone: INK, hot: "maj" };
  if (li === 19) return { maj: "18", min: ".7", chip: "apply every minor", tone: PROC, hot: "min", minOk: t > w(19, "fix") - 0.1 };
  return { maj: "18", min: ".7", chip: li === 20 ? "DBA routine" : "recap", tone: INK, hot: "both" };
};
const VerCard: React.FC = () => {
  const t = useT(), v = verAt(t), hm = v.hot === "maj" || v.hot === "both", hn = v.hot === "min" || v.hot === "both";
  const big = (s: string) => (s.length > 4 ? 104 : 136);
  const box = (x: number, ww: number, s: string, lab: string, tone: Tone, hot: boolean) => (
    <Box x={x} y={316} w={ww} h={226} r={34} tone={v.q ? undefined : tone} dashed={v.q} solid={hot && !v.q} col gap={0} size={big(s)} mono
      style={{ opacity: v.q || hot ? 1 : 0.45, transform: `scale(${hot ? 1 + 0.012 * Math.sin(t * 4) : 1})` }}>
      <span style={NOLIG}>{s}</span><span style={{ fontFamily: SANS, fontSize: 38, fontWeight: 700, opacity: 0.9 }}>{lab}</span></Box>
  );
  return <>
    {box(L, 580, v.maj, "major", MAJ, hm)}
    {box(L + 600, 400, v.min, "minor", v.minOk ? PROC : MIN, hn)}
    <Abs x={L} y={556} w={1000} h={64} style={{ display: "flex", justifyContent: "center" }}><Pill s={v.chip} bg={v.tone === INK ? K.ink : v.tone.c} size={34} icon={v.tone === BAD ? "flag" : v.tone === PROC ? "check" : undefined} /></Abs>
  </>;
};
const MAJORS = [14, 15, 16, 17, 18], UNTIL = ["2026", "2027", "2028", "2029", "2030"];
const Tiles: React.FC = () => {
  const t = useT(), li = lineAt(t), sup = li >= 17 || (li === 16 && t > w(16, "5") - 0.1);
  return <>{MAJORS.map((m, i) => {
    let tone: Tone | undefined = undefined, solid = false, sub = "major", dim = false;
    if (li >= 2 && li <= 4 || li >= 9 && li <= 11 || li === 18 || li === 19) { if (m === 18) { tone = li === 4 || li >= 9 && li !== 18 ? MIN : MAJ; solid = true; } else dim = true; }
    if (li === 5) dim = true;
    if (li >= 6 && li <= 8) { if (m === 16) { tone = li === 8 && t > w(8, "current") - 0.1 ? PROC : INK; solid = true; sub = "this server"; } else dim = true; }
    if (li >= 12 && li <= 14) { if (m >= 17) { tone = MAJ; solid = true; sub = m === 17 ? "from" : "to"; } else dim = true; }
    if (li === 15) { if (m === 14 || m === 18) { tone = MAJ; solid = true; sub = m === 14 ? "from" : "to"; } else { tone = MAJ; sub = t > w(15, "Migration") - 0.1 ? "read notes" : "between"; } }
    if (sup) { tone = PROC; solid = false; dim = false; sub = `until ${UNTIL[i]}`; }
    if (li >= 17 && m === 14 && (li > 17 || t > w(17, "14") - 0.1)) { tone = BAD; solid = true; sub = "end of life"; }
    if (li === 16 && sup) { solid = false; }
    const q = pop(t, T.board + 0.2 + i * 0.08, 0.4);
    return <Box key={m} x={L + i * 203} y={636} w={188} h={194} r={28} q={q} tone={tone} solid={solid} col gap={2} size={74} mono style={{ opacity: dim ? 0.4 : 1 }}>
      <span style={NOLIG}>{m}</span><span style={{ fontFamily: SANS, fontSize: sub.length > 9 ? 27 : 31, fontWeight: 700, opacity: 0.9 }}>{sub}</span></Box>;
  })}</>;
};

/** the first box of each lower stage: grey question until its cue, then the answer */
const Head: React.FC<{ a: number; on: number; tone: Tone; q: React.ReactNode; children: React.ReactNode; size?: number; h?: number }> = ({ a, on, tone, q, children, size = 48, h = 150 }) => {
  const t = useT(), k = t > on;
  return <Box x={L} y={LOW} w={SAFE} h={h} q={pop(t, a, 0.45)} dashed={!k} tone={k ? tone : undefined} solid={k} size={size}>{k ? children : q}</Box>;
};
const Row: React.FC<{ y: number; h: number; at: number; tone: Tone; solid?: boolean; ghost?: string; left: React.ReactNode; right?: React.ReactNode; size?: number }> = ({ y, h, at, tone, solid, ghost = "?", left, right, size = 46 }) => (
  <Later at={at} x={L} y={y} w={SAFE} h={h} r={26} tone={tone} solid={solid} size={size} ghost={ghost} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}>{left}{right ? <span style={{ marginLeft: "auto" }}>{right}</span> : null}</Later>
);
type It = [string, React.ReactNode, number, Tone, boolean?];
/** n rows filling y0 .. BOT */
const Rows: React.FC<{ y0: number; items: It[]; size?: number; num?: boolean }> = ({ y0, items, size = 46, num }) => {
  const n = items.length, gap = 22, h = (1522 - y0 - gap * (n - 1)) / n;
  return <>{items.map(([ic, s, at, tone, solid], i) => <Row key={i} y={y0 + i * (h + gap)} h={h} at={at - 0.1} tone={tone} solid={solid} size={size} ghost={num ? String(i + 1) : "?"}
    left={<><Ico n={ic} size={size * 1.3} color={solid ? "#fff" : tone === INK ? K.ink : tone.c} sw={2.1} />{s}</>} />)}</>;
};
const R2 = LOW + 172;

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), n = w(0, "number") - 0.1, pg = w(0, "PostgreSQL") - 0.1, up = w(0, "upgrade") - 0.1, ch = w(0, "మార్చి") - 0.1;
  const flip = t > ch + 0.5;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={112} weight={800}>ఒక <span style={{ color: t > n ? K.wal : "#d5d9df" }}>number</span> మార్చి</Te>
      <Te x={L} y={TOP + 150} size={104} weight={800} color={t > pg ? K.ink : "#d5d9df"}>PostgreSQL ని</Te>
      <Te x={L} y={TOP + 300} size={100} weight={800} color={t > up ? K.ink : "#d5d9df"}>upgrade చేయగలమా?</Te>
      <Panel y={LOW + 20} h={662} q={p(t, 0.1, 0.5)}>
        <Abs x={26} y={30} w={830} h={290} style={{ borderRadius: 30, background: K.soft, border: `4px solid ${K.line}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: MONO, fontSize: 116, fontWeight: 700, ...NOLIG }}>
          <span>18.<span style={{ color: flip ? K.page : K.ink, display: "inline-block", transform: `translateY(${flip ? (1 - pop(t, ch + 0.5, 0.4)) * -40 : 0}px)` }}>{flip ? "7" : "6"}</span></span>
          <span style={{ fontFamily: SANS, fontSize: 44, fontWeight: 740, color: K.faint, marginLeft: 20 }}>minor?</span></Abs>
        <Abs x={26} y={346} w={830} h={290} style={{ borderRadius: 30, background: t > up ? K.walBg : K.soft, border: `4px ${t > up ? "solid" : "dashed"} ${t > up ? K.wal : K.line}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: MONO, fontSize: 116, fontWeight: 700, color: t > up ? K.wal : K.faint, ...NOLIG }}>
          {t > up ? <>17 → 18<span style={{ fontFamily: SANS, fontSize: 44, fontWeight: 740, marginLeft: 20 }}>major?</span></> : "?"}</Abs>
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT();
  const C: [string, string, Tone, number][] = [["flag", "major", MAJ, w(1, "major")], ["check", "minor", MIN, w(1, "minor")], ["loop", "upgrade", PROC, w(1, "upgrade")]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), w(1, "major"))} ep={12} phase="FOUNDATIONS" title={["versions", "& releases"]} size={132} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone, at], i) => <Later key={n} at={at - 0.1} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={46} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages, one per spoken line =====
const PartsS: React.FC = () => {
  const a = T.board + 0.1, v = w(2, "18.7");
  return <>
    <Head a={a} on={w(2, "2") - 0.15} tone={INK} q="how many parts?"><M size={56}>18.7</M>= 2 parts</Head>
    <Later at={v + 0.15} x={L} y={R2} w={434} h={510} tone={MAJ} col gap={10} size={46} mono ghost="1"><span style={{ fontSize: 170, ...NOLIG }}>18</span><span style={{ fontFamily: SANS }}>first number</span></Later>
    <Later at={v + 0.5} x={L + 456} y={R2} w={434} h={510} tone={MIN} col gap={10} size={46} mono ghost="2"><span style={{ fontSize: 170, ...NOLIG }}>.7</span><span style={{ fontFamily: SANS }}>second number</span></Later>
  </>;
};
const MajorS: React.FC = () => <>
  <Head a={st(3)} on={w(3, "major") - 0.1} tone={MAJ} q="first number?"><M size={56}>18</M>= major version</Head>
  <Rows y0={R2} items={[["grow", "new features", w(3, "features"), MAJ], ["clock", "about once a year", w(3, "సుమారు"), MAJ, true]]} size={52} />
</>;
const MinorS: React.FC = () => <>
  <Head a={st(4)} on={w(4, "minor") - 0.1} tone={MIN} q="second number?"><M size={56}>.7</M>= minor release</Head>
  <Rows y0={R2} items={[["check", "bug fixes", w(4, "Bug"), MIN], ["shield", "security fixes", w(4, "security"), MIN], ["clock", "at least every 3 months", w(4, "కనీసం"), MIN, true]]} />
</>;
const OldS: React.FC = () => {
  const t = useT(), a = st(5), b = w(5, "అంతకు") - 0.1, m = w(5, "major") - 0.1;
  return <>
    <Head a={a} on={w(5, "పది") - 0.1} tone={INK} q="always like this?">rule since PostgreSQL 10</Head>
    <Panel y={R2} h={510} q={p(t, b, 0.45)} icon="clock" title="before 10" tone={K.sub} size={42}>
      <Abs x={26} y={104} w={830} h={200} style={{ borderRadius: 28, background: K.soft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 150, fontWeight: 700, ...NOLIG }}>
        <span style={{ color: t > m ? K.wal : K.ink, borderBottom: `10px solid ${t > m ? K.wal : "transparent"}` }}>9.5</span><span style={{ color: t > m ? K.page : K.ink }}>.3</span></Abs>
      <Later at={m} x={26} y={324} w={830} h={150} r={26} tone={MAJ} solid size={52}>major = <M size={60}>9.5</M></Later>
    </Panel>
  </>;
};
const ShowS: React.FC = () => {
  const t = useT(), s0 = w(6, "SHOW"), s1 = w(6, "server_version_num");
  return <>
    <Head a={st(6)} on={w(6, "చూడండి") - 0.1} tone={INK} q="what am I running?"><Ico n="send" size={56} color="#fff" sw={2} />ask the server</Head>
    {t < s0 - 0.3 ? <Box x={L} y={R2} w={SAFE} h={510} dashed size={60}>?</Box> : null}
    <Term y={R2} h={510} size={33} q={pop(t, s0 - 0.3, 0.45)} lines={[{ t: s0 - 0.1, pr: DB, s: "SHOW server_version;" }, { t: s0 + 0.5, s: " 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)", c: GRN },
      { t: s1 - 0.1, pr: DB, s: "SHOW server_version_num;" }, { t: s1 + 0.5, s: " 160016", c: GRN }, { t: s1 + 0.8, s: "-- headers trimmed", c: GR }]} />
  </>;
};
const PgVerS: React.FC = () => {
  const t = useT(), a = st(7), f = w(7, "PG_VERSION");
  return <>
    <Term y={LOW} h={330} size={34} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: "$ ", s: "cd /var/lib/postgresql/16/main" }, { t: f - 0.1, pr: "$ ", s: "cat PG_VERSION" }, { t: f + 0.6, s: "16", c: "#ffb27a" }]} />
    <Later at={w(7, "మాత్రమే") - 0.1} x={L} y={LOW + 352} w={SAFE} h={330} tone={MAJ} solid col gap={8} size={56} ghost="major? minor?"><span><M size={60}>PG_VERSION</M></span>major only: 16</Later>
  </>;
};
const BoxS: React.FC = () => <>
  <Head a={st(8)} on={w(8, "16.16") - 0.1} tone={INK} q="this test server?"><Ico n="db" size={56} color="#fff" sw={2} /><M size={60}>16.16</M></Head>
  <Rows y0={R2} items={[["clock", "16.16 came out Nov 12, 2026", w(8, "November"), MIN], ["check", "= the current 16 minor", w(8, "current"), PROC, true]]} size={48} />
</>;
const MinUpS: React.FC = () => <>
  <Head a={st(9)} on={w(9, "మార్చవు") - 0.1} tone={MIN} q="minor upgrade?">same storage format</Head>
  <Rows y0={R2} num items={[["x", "stop the server", w(9, "stop"), INK], ["copy", "replace the binaries", w(9, "binaries"), MIN, true], ["loop", "restart", w(9, "restart"), PROC, true]]} />
</>;
const NotesS: React.FC = () => <Rows y0={LOW} items={[["folder", "data directory stays the same", w(10, "Data"), PROC], ["file", "read the release notes first", w(10, "release"), INK, true], ["flag", "some fixes need extra steps", w(10, "extra"), MAJ]]} />;
const CurS: React.FC = () => {
  const c = w(11, "current") - 0.1;
  return <>
    <Later at={c} x={L} y={LOW} w={SAFE} h={400} tone={MIN} col gap={14} size={64} ghost="which minor?"><Ico n="check" size={92} color={K.page} sw={2.4} />run the current minor<span style={{ fontSize: 44, fontWeight: 650 }}>of your major version</span></Later>
    <Later at={w(11, "recommend") - 0.1} x={L} y={LOW + 422} w={SAFE} h={260} tone={PROC} solid col gap={6} size={50} ghost="who says?"><span style={{ fontSize: 40, fontWeight: 650, opacity: 0.9 }}>recommended by</span>the PostgreSQL project</Later>
  </>;
};
const MajUpS: React.FC = () => {
  const t = useT(), x = w(12, "సరిపోదు") - 0.1;
  return <>
    <Head a={st(12)} on={w(12, "మారవచ్చు") - 0.1} tone={MAJ} q="major upgrade?">storage format may change</Head>
    <Later at={w(12, "upgrade") + 0.1} x={L} y={R2} w={SAFE} h={244} tone={MAJ} size={110} mono><span style={NOLIG}>17 → 18</span></Later>
    <Later at={x} x={L} y={R2 + 266} w={SAFE} h={244} tone={BAD} solid size={52} ghost="swap binaries?"><Icon n="x" size={64} color="#fff" sw={3} /><span style={{ textDecoration: t > x ? "line-through" : "none" }}>just swap the binaries</span></Later>
  </>;
};
const WaysS: React.FC = () => <>
  <Head a={st(13)} on={w(13, "3") - 0.1} tone={INK} q="how, then?">3 ways in the docs</Head>
  <Rows y0={R2} num items={[["copy", <><M size={48}>pg_dumpall</M>+ restore</>, w(13, "pg_dumpall"), INK], ["bolt", <><M size={48}>pg_upgrade</M><span style={{ fontSize: 38, fontWeight: 650 }}>faster</span></>, w(13, "pg_upgrade"), MAJ, true], ["link", "replication", w(13, "replication"), INK]]} />
</>;
const CheckS: React.FC = () => {
  const t = useT();
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, st(14), 0.45)} tone={INK} solid mono size={56}><span style={NOLIG}>pg_upgrade --check</span></Box>
    <Row y={R2} h={150} at={w(14, "clusters") - 0.1} tone={INK} left={<><Ico n="eye" size={60} color={K.ink} sw={2.1} />checks both clusters</>} />
    <Row y={R2 + 172} h={150} at={w(14, "మార్చకుండా") - 0.1} tone={PROC} solid left={<><Ico n="shield" size={60} color="#fff" sw={2.1} />changes no data</>} />
    <Later at={w(14, "check", 1) - 0.1} x={L} y={R2 + 344} w={SAFE} h={166} r={26} tone={INK} col gap={4} size={32} ghost="?" style={{ alignItems: "flex-start", padding: "0 34px" }}>
      <span style={{ fontFamily: SANS, fontWeight: 650, color: K.sub }}>pg_upgrade --help says:</span><M size={33}>check clusters only, don't change any data</M></Later>
  </>;
};
const SkipS: React.FC = () => {
  const t = useT(), m = w(15, "Migration") - 0.1, ev = w(15, "ప్రతి") - 0.1;
  return <>
    <Head a={st(15)} on={w(15, "దాటొచ్చు") - 0.1} tone={PROC} q="skip majors?"><Ico n="check" size={56} color="#fff" sw={2.6} />skipping is allowed</Head>
    <Panel y={R2} h={510} q={p(t, w(15, "కానీ") - 0.2, 0.45)} icon="file" title="read every Migration section" tone={K.wal} size={40}>
      {[15, 16, 17, 18].map((v, i) => { const k = t > ev + i * 0.3; return <Abs key={v} x={26 + i * 210} y={110} w={192} h={210} style={{ borderRadius: 26, background: k ? K.walBg : K.soft, border: `4px ${k ? "solid" : "dashed"} ${k ? K.wal : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: MONO, fontSize: 76, fontWeight: 700, color: k ? K.wal : K.faint, ...NOLIG }}>
        {v}{k ? <Icon n="check" size={44} color={K.ok} sw={3} /> : <span style={{ fontSize: 44 }}>?</span>}</Abs>; })}
      <Abs x={26} y={346} w={830} h={120} style={{ borderRadius: 24, background: t > m ? K.wal : K.soft, color: t > m ? "#fff" : K.faint, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 42, fontWeight: 740 }}>{t > m ? "release notes: Migration to Version N" : "?"}</Abs>
    </Panel>
  </>;
};
const LifeS: React.FC = () => <>
  <Head a={st(16)} on={w(16, "support") - 0.1} tone={INK} q="how long is a major supported?">the support rule</Head>
  <Rows y0={R2} items={[["clock", "5 years per major", w(16, "5"), PROC, true], ["flag", "one final minor release", w(16, "final"), MAJ], ["x", "then end of life", w(16, "end"), BAD, true]]} />
</>;
const P14S: React.FC = () => <>
  <Head a={st(17)} on={w(17, "14") - 0.1} tone={BAD} q="an example?">PostgreSQL 14</Head>
  <Rows y0={R2} items={[["flag", <>final release: <M size={52}>14.25</M></>, w(17, "final"), MAJ], ["clock", "Nov 12, 2026", w(17, "2026"), INK], ["x", "end of life", w(17, "వచ్చింది"), BAD, true]]} />
</>;
const BetaS: React.FC = () => <>
  <Head a={st(18)} on={w(18, "రాకముందు") - 0.1} tone={INK} q="before a new major?">preview builds</Head>
  <Rows y0={R2} items={[["eye", "beta", w(18, "beta"), INK], ["bulb", "release candidate (RC)", w(18, "release"), INK], ["check", "for testing", w(18, "testing"), PROC, true]]} />
</>;
const MythS: React.FC = () => <>
  <Head a={st(19)} on={w(19, "optional") - 0.1} tone={BAD} q="common mistake?"><Icon n="x" size={56} color="#fff" sw={3} />"minor updates are optional"</Head>
  <Rows y0={R2} items={[["shield", "they fix security issues", w(19, "security"), MIN], ["db", "and data corruption problems", w(19, "corruption"), MIN], ["check", "apply every minor", w(19, "fix"), PROC, true]]} />
</>;
const RoutineS: React.FC = () => <Rows y0={LOW} num items={[["eye", "track versions and end of life", w(20, "track"), INK], ["loop", "apply minors regularly", w(20, "apply"), MIN, true], ["copy", "test majors on a copy first", w(20, "test"), PROC, true]]} />;
const REC: [string, string, Tone, number][] = [["1st number", "major", MAJ, w(21, "మొదటిది")], ["2nd number", "minor", MIN, w(21, "రెండోది")], ["minor", "swap binaries", MIN, w(21, "binaries")], ["major", "pg_upgrade or dump", MAJ, w(21, "pg_upgrade")], ["support", "5 years", PROC, w(21, "5")]];
const RecapS: React.FC = () => {
  const t = useT();
  return <>{REC.map(([c, s, tone, at], i) => { const h = t > at - 0.15; return <Box key={c} x={L} y={LOW + 4 + i * 136} w={SAFE} h={124} r={26} q={pop(t, st(21) + 0.1 + i * 0.06, 0.35)} dashed={!h} tone={h ? tone : undefined} size={42} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}>{h ? c : String(i + 1)}<span style={{ marginLeft: "auto", ...(s.startsWith("pg_") ? { fontFamily: MONO, ...NOLIG } : {}) }}>{h ? s : "?"}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, React.ReactNode][] = [[2, <PartsS />], [3, <MajorS />], [4, <MinorS />], [5, <OldS />], [6, <ShowS />], [7, <PgVerS />], [8, <BoxS />], [9, <MinUpS />], [10, <NotesS />], [11, <CurS />],
    [12, <MajUpS />], [13, <WaysS />], [14, <CheckS />], [15, <SkipS />], [16, <LifeS />], [17, <P14S />], [18, <BetaS />], [19, <MythS />], [20, <RoutineS />], [21, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i as number)))}><VerCard /><Tiles />{S.map(([i, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={i === 21 ? T.outro + 1 : st(i + 1)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { li: w(22, "Linux"), pk: w(22, "packages"), ins: w(22, "install"), sub: w(22, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.li)} next={13} title={[{ s: "install on", at: O.li }, { s: "Linux", at: O.pk }]} size={100} parts={[["cpu", "Linux", O.li], ["file", "packages", O.pk], ["check", "install", O.ins]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "upgrade") - 0.4, 760, 1300, 0.6, true), c(T.title, 880, 1480), c(w(1, "minor") - 0.4, 640, 1400, 0.6),
  c(w(2, "2") - 0.3, 760, 1300, 0.6), c(w(3, "సుమారు") - 0.3, 760, 1400, 0.6), c(w(4, "కనీసం") - 0.3, 760, 1440, 0.6), c(w(5, "major") - 0.3, 700, 1300, 0.6),
  c(w(6, "server_version_num") - 0.3, 760, 1200, 0.6), c(w(7, "మాత్రమే") - 0.3, 760, 1400, 0.6), c(w(8, "current") - 0.3, 780, 1400, 0.6), c(w(9, "restart") - 0.3, 760, 1440, 0.6),
  c(w(10, "extra") - 0.3, 760, 1420, 0.6), c(w(11, "recommend") - 0.3, 760, 1400, 0.6), c(w(12, "సరిపోదు") - 0.3, 760, 1400, 0.6), c(w(13, "replication") - 0.3, 760, 1440, 0.6),
  c(w(14, "మార్చకుండా") - 0.3, 780, 1220, 0.6), c(w(15, "Migration") - 0.3, 700, 1380, 0.6), c(w(16, "end") - 0.3, 760, 1440, 0.6), c(w(17, "వచ్చింది") - 0.3, 760, 1440, 0.6),
  c(w(18, "testing") - 0.3, 760, 1440, 0.6), c(w(19, "fix") - 0.3, 760, 1440, 0.6), c(w(20, "test") - 0.3, 780, 1420, 0.6),
  c(REC[0][3] - 0.2, 860, 900, 0.5), c(REC[4][3] - 0.2, 860, 1460, 0.6), c(T.outro + 0.4, 960, 930), c(w(22, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "One number?" }, { t: T.board, name: "Reading a version" }, { t: st(5), name: "Before PostgreSQL 10" }, { t: st(6), name: "What am I running?" }, { t: st(9), name: "Minor upgrade" },
  { t: st(12), name: "Major upgrade" }, { t: st(16), name: "5 years of support" }, { t: st(18), name: "Beta and RC" }, { t: st(19), name: "Common mistake" },
  { t: st(20), name: "DBA takeaway" }, { t: st(21), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", w(1, "major"), w(1, "minor"), w(1, "upgrade"), w(2, "18.7"), w(3, "features"), w(3, "సుమారు"), w(4, "Bug"), w(4, "security"), w(4, "కనీసం"), w(5, "అంతకు"), w(5, "major"),
    w(6, "SHOW"), w(6, "server_version_num"), w(7, "PG_VERSION"), w(7, "మాత్రమే"), w(8, "November"), w(9, "stop"), w(9, "binaries"), w(10, "Data"), w(10, "release"), w(10, "extra"), w(11, "current"),
    w(12, "upgrade"), w(13, "pg_dumpall"), w(13, "pg_upgrade"), w(13, "replication"), w(14, "clusters"), w(14, "check", 1), w(15, "Migration"), w(16, "5"), w(16, "final"), w(17, "final"), w(17, "2026"),
    w(18, "beta"), w(18, "release"), w(19, "security"), w(19, "corruption"), w(20, "track"), w(20, "apply"), ...REC.map((r) => r[3] - 0.15), O.pk, O.ins),
  ...at("land", w(12, "సరిపోదు"), w(16, "end"), w(17, "వచ్చింది"), w(19, "optional")), ...at("chime", w(8, "current"), w(9, "restart"), w(14, "మార్చకుండా"), w(20, "test"), w(22, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 12, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep012: React.FC = () => (
  <StudioFull ep={12} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
