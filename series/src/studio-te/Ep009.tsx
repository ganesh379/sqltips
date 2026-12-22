// Telugu Episode 9: PostgreSQL data types. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: a shelf of 13 type tiles (numbers, strings, boolean, time, uuid, jsonb, array) that fills up
// tile by tile as each type is spoken, and lights the tiles of the current step. Panels below explain the step.
// Blue = integer types and storage. Green = the right choice (numeric, exact, same performance). Red = errors, inexact,
// mistakes. Orange = string types. Ink = the other types and commands.
// All psql output is real: local PostgreSQL 16 test server, 2026-12-23 (youtube/ep009/terminal.txt).
import React from "react";
import words from "../../../youtube/ep009/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Txt, Wire, WordT, World, clickSfx, clock, io, mix, p, pop, useT } from "./kit";
import { L, LOW, Panel, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA, Dark, INK, Later, PROC, Stage, TitlePage, Tone, WAL as STR, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[22][W[22].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(22) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const DB = "appdb=# ", D2 = "appdb-# ", RED = "#ff8b96", GRN = "#8fe0bb", DIM = "#c9d1dc";

// ===== the map: a shelf of type tiles (top zone, screen pixels) =====
type TileT = { id: string; n: string; s: string; tone: Tone; x: number; y: number; w: number; at: number };
const R0 = (i: number) => L + i * 202, R1 = (i: number) => L + i * 252;
const TILES: TileT[] = [
  { id: "small", n: "smallint", s: "2 bytes", tone: DATA, x: R0(0), y: 316, w: 192, at: w(4, "smallint") - 0.1 },
  { id: "int", n: "integer", s: "4 bytes", tone: DATA, x: R0(1), y: 316, w: 192, at: w(4, "integer") - 0.1 },
  { id: "big", n: "bigint", s: "8 bytes", tone: DATA, x: R0(2), y: 316, w: 192, at: w(4, "bigint") - 0.1 },
  { id: "num", n: "numeric", s: "exact", tone: PROC, x: R0(3), y: 316, w: 192, at: w(7, "numeric") - 0.1 },
  { id: "dbl", n: "double", s: "inexact", tone: BAD, x: R0(4), y: 316, w: 192, at: w(7, "double") - 0.1 },
  { id: "text", n: "text", s: "any length", tone: STR, x: R1(0), y: 484, w: 244, at: w(9, "text") - 0.1 },
  { id: "vc", n: "varchar(n)", s: "max n chars", tone: STR, x: R1(1), y: 484, w: 244, at: w(9, "varchar") - 0.1 },
  { id: "ch", n: "char(n)", s: "padded", tone: STR, x: R1(2), y: 484, w: 244, at: w(9, "char(n)") - 0.1 },
  { id: "bool", n: "boolean", s: "1 byte", tone: INK, x: R1(3), y: 484, w: 244, at: w(11, "boolean") - 0.1 },
  { id: "ts", n: "timestamptz", s: "stored as UTC", tone: INK, x: R1(0), y: 652, w: 244, at: w(12, "timestamptz") - 0.1 },
  { id: "uuid", n: "uuid", s: "16 bytes", tone: INK, x: R1(1), y: 652, w: 244, at: w(14, "uuid") - 0.1 },
  { id: "jsonb", n: "jsonb", s: "binary JSON", tone: INK, x: R1(2), y: 652, w: 244, at: w(15, "jsonb") - 0.1 },
  { id: "arr", n: "int[ ]", s: "array", tone: INK, x: R1(3), y: 652, w: 244, at: w(17, "Arrays") - 0.1 },
];
const REC_AT = [w(21, "integer"), w(21, "numeric"), w(21, "timestamptz"), w(21, "jsonb")].map((x) => x - 0.15);
const hotAt = (t: number): string[] => {
  let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; });
  const H: Record<number, string[]> = { 4: ["small", "int", "big"], 5: ["int", "big"], 6: ["int", "big"], 7: ["num", "dbl"], 8: ["num", "dbl"], 9: ["text", "vc", "ch"], 10: ["vc"], 11: ["bool"],
    12: ["ts"], 13: ["ts"], 14: ["uuid"], 15: ["jsonb"], 16: ["jsonb"], 17: ["arr"], 18: ["arr"], 19: ["bool", "int", "big", "uuid"], 20: ["text"] };
  if (li === 21) return ["int", "num", "ts", "jsonb"].filter((_, i) => t > REC_AT[i]);
  return H[li] ?? [];
};
const Shelf: React.FC = () => {
  const t = useT(), hot = hotAt(t), all = t > st(22);
  return <>{TILES.map((x) => { const h = hot.includes(x.id) && !all, fs = Math.min(40, Math.floor((x.w - 24) / (x.n.length * 0.61)));
    return <Later key={x.id} at={x.at} x={x.x} y={x.y} w={x.w} h={156} r={26} tone={x.tone} solid={h} col gap={2} size={fs} mono ghost="?"
      style={{ transform: `scale(${h ? 1 + 0.025 * Math.sin(t * 4) : 1})`, opacity: hot.length && !h ? 0.55 : 1 }}>{x.n}<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650, opacity: 0.9 }}>{x.s}</span></Later>; })}</>;
};

/** the first box of each lower stage: grey question until its cue, then the answer */
const Head: React.FC<{ a: number; on: number; tone: Tone; q: React.ReactNode; children: React.ReactNode; size?: number; h?: number }> = ({ a, on, tone, q, children, size = 50, h = 150 }) => {
  const t = useT(), k = t > on;
  return <Box x={L} y={LOW} w={SAFE} h={h} q={pop(t, a, 0.45)} dashed={!k} tone={k ? tone : undefined} solid={k} size={size}>{k ? children : q}</Box>;
};
const Sub: React.FC<{ children: React.ReactNode; c?: string; size?: number }> = ({ children, c = K.ink, size = 36 }) => <span style={{ fontFamily: SANS, fontSize: size, fontWeight: 650, color: c }}>{children}</span>;

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), pain = w(0, "తలనొప్పి") - 0.15, pick = w(0, "ఎంచుకుంటే") - 0.1;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={116} weight={800} color={K.bad}>తప్పు <span style={{ color: K.ink }}>data type</span></Te>
      <Te x={L} y={TOP + 150} size={104} weight={800} color={t > pick ? K.ink : "#b4bac4"}>ఎంచుకుంటే,</Te>
      <Te x={L} y={TOP + 300} size={96} weight={800} color={t > pain ? K.bad : "#d5d9df"}>తర్వాత పెద్ద తలనొప్పి.</Te>
      <Panel y={LOW + 20} h={662} q={p(t, 0.1, 0.5)} icon="table" title="orders" size={46}>
        {[["price", "text"], ["created", "text"]].map(([c, ty], i) => { const bad = t > pain + i * 0.25; return <React.Fragment key={c}>
          <Abs x={26} y={110 + i * 190} w={400} h={160} style={{ borderRadius: 24, background: K.soft, fontFamily: MONO, fontSize: 52, fontWeight: 700, lineHeight: "160px", textAlign: "center" }}>{c}</Abs>
          <Box x={446} y={110 + i * 190} w={300} h={160} r={24} tone={bad ? BAD : INK} solid={bad} mono size={56}>{ty}</Box>
          {bad ? <Abs x={766} y={140 + i * 190} w={100} h={100} style={{ borderRadius: 99, background: K.bad, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mix(0.4, 1, pop(t, pain + i * 0.25, 0.45))})` }}><Icon n="x" size={66} color="#fff" sw={3.4} /></Abs> : null}
        </React.Fragment>; })}
        <Later at={pain + 0.5} x={26} y={490} w={836} h={130} r={24} tone={BAD} mono size={44} ghost="?">'10' sorts before '9'</Later>
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT(), d = w(1, "data") - 0.1;
  const C: [string, string, Tone][] = [["bars", "numbers", DATA], ["pen", "strings", STR], ["clock", "time", INK]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), d)} ep={9} phase="FOUNDATIONS" title={["PostgreSQL", "data types"]} size={124} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone], i) => <Later key={n} at={d + i * 0.3} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={46} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages, one per spoken line =====
const DecideS: React.FC = () => {
  const a = T.board + 0.1;
  const R: [string, string, string, Tone, number][] = [["check", "allowed values", "bad input is an error", PROC, w(2, "values")], ["disk", "storage size", "bytes per value", DATA, w(2, "storage")], ["bolt", "operations", "math, dates, sorting", STR, w(2, "operations")]];
  return <>
    <Head a={a} on={w(2, "విషయాలు") - 0.2} tone={INK} q="what does a type decide?"><Ico n="table" size={62} color="#fff" sw={2} />a column type decides 3 things</Head>
    {R.map(([ic, n, s, tone, at], i) => <Later key={n} at={at - 0.1} x={L} y={LOW + 172 + i * 172} w={SAFE} h={i === 2 ? 166 : 156} tone={tone} size={50} ghost={String(i + 1)} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 24 }}><Ico n={ic} size={66} color={tone.c} sw={2} />{n}<span style={{ marginLeft: "auto", fontSize: 34, fontWeight: 650, color: K.ink }}>{s}</span></Later>)}
  </>;
};
const ChangeS: React.FC = () => {
  const t = useT(), a = st(3);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={INK} mono size={44}>ALTER COLUMN ... TYPE</Box>
    <Later at={w(3, "table") - 0.1} x={L} y={LOW + 172} w={434} h={200} tone={DATA} col gap={6} size={48} ghost="?"><Ico n="table" size={72} color={K.page} sw={2} />table</Later>
    <Later at={w(3, "indexes") - 0.1} x={L + 456} y={LOW + 172} w={434} h={200} tone={DATA} col gap={6} size={48} ghost="?"><Ico n="index" size={72} color={K.page} sw={2} />indexes</Later>
    <Later at={w(3, "rewrite") - 0.1} x={L} y={LOW + 394} w={SAFE} h={130} tone={BAD} solid size={50} ghost="then?"><Ico n="loop" size={58} color="#fff" sw={2.2} />usually rewritten, all of it</Later>
    <Later at={w(3, "అందుకే") - 0.1} x={L} y={LOW + 546} w={SAFE} h={136} tone={PROC} solid size={50} ghost="so?"><Icon n="check" size={60} color="#fff" sw={3.2} />choose well at the start</Later>
  </>;
};
const IntS: React.FC = () => {
  const t = useT(), a = st(4);
  const R: [string, number, number][] = [["smallint", 2, w(4, "smallint")], ["integer", 4, w(4, "integer")], ["bigint", 8, w(4, "bigint")]];
  return <>
    <Head a={a} on={w(4, "integers") - 0.1} tone={DATA} q="whole numbers?"><Ico n="bars" size={62} color="#fff" sw={2} />integers: bytes per value</Head>
    {R.map(([n, b, at], i) => { const g = io(t, at, 0.7); return <React.Fragment key={n}>
      <Later at={at - 0.1} x={L} y={LOW + 172 + i * 172} w={250} h={156} tone={DATA} mono size={40} ghost="?">{n}</Later>
      <Abs x={L + 270} y={LOW + 172 + i * 172} w={620} h={156} style={{ borderRadius: 26, border: `4px dashed ${K.line}`, background: K.soft }} />
      {g > 0 ? <Abs x={L + 270} y={LOW + 172 + i * 172} w={Math.max(70, 620 * (b / 8) * g)} h={156} style={{ borderRadius: 26, background: K.page, color: "#fff", fontFamily: MONO, fontSize: 52, fontWeight: 700, lineHeight: "156px", textAlign: "center", whiteSpace: "nowrap" }}>{g > 0.6 ? `${b} B` : ""}</Abs> : null}
    </React.Fragment>; })}
  </>;
};
const ChoiceS: React.FC = () => {
  const a = st(5);
  return <>
    <Head a={a} on={w(5, "Docs") - 0.1} tone={INK} q="which one to use?"><Ico n="log" size={60} color="#fff" sw={2} />from the PostgreSQL docs</Head>
    <Later at={w(5, "choice") - 0.2} x={L} y={LOW + 172} w={SAFE} h={240} tone={PROC} solid col gap={4} size={50} ghost="?"><span style={{ fontFamily: MONO, fontSize: 80 }}>integer</span>the common choice</Later>
    <Later at={w(5, "bigint") - 0.3} x={L} y={LOW + 434} w={SAFE} h={248} tone={DATA} col gap={4} size={48} ghost="not enough range?">range not enough?<span style={{ fontFamily: MONO, fontSize: 76 }}>→ bigint</span></Later>
  </>;
};
const RangeS: React.FC = () => {
  const t = useT(), a = st(6), e = w(6, "out") - 0.1, b = w(6, "bigint") - 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={200} q={pop(t, a, 0.45)} tone={DATA} col gap={0} size={40}>integer max<span style={{ fontFamily: MONO, fontSize: 70 }}>2,147,483,647</span></Box>
    <Dark y={LOW + 222} h={460} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "SELECT 2147483647::int + 1;" }, { t: e, s: "ERROR:  integer out of range", c: RED },
      { t: b - 0.2, pr: DB, s: "SELECT 2147483647::bigint + 1;" }, { t: b, s: "  ?column?", c: GRN }, { t: b, s: "------------", c: "#7f8b9b" }, { t: b, s: " 2147483648", c: GRN }, { t: b, s: "(1 row)", c: DIM }]} />
  </>;
};
const ExactS: React.FC = () => {
  const a = st(7);
  return <>
    <Head a={a} on={w(7, "డబ్బు") - 0.1} tone={PROC} q="storing money?"><Icon n="check" size={60} color="#fff" sw={3.2} />money: use numeric</Head>
    <Later at={w(7, "numeric") - 0.1} x={L} y={LOW + 172} w={434} h={510} tone={PROC} col gap={14} size={44} ghost="?"><span style={{ fontFamily: MONO, fontSize: 64 }}>numeric</span><Icon n="check" size={110} color={K.ok} sw={3} />exact</Later>
    <Later at={w(7, "real") - 0.1} x={L + 456} y={LOW + 172} w={434} h={510} tone={BAD} col gap={10} size={44} ghost="?"><span style={{ fontFamily: MONO, fontSize: 52 }}>real</span><span style={{ fontFamily: MONO, fontSize: 44 }}>double</span><span style={{ fontFamily: MONO, fontSize: 44 }}>precision</span><Icon n="x" size={90} color={K.bad} sw={3} />inexact</Later>
  </>;
};
const FloatS: React.FC = () => {
  const t = useT(), a = st(8), f = l(8) + 2.2, n = w(8, "numeric") - 0.2;
  return <>
    <Head a={a} on={l(8) + 0.4} tone={INK} q="0.1 + 0.2 = ?" size={56}><span style={{ fontFamily: MONO }}>0.1 + 0.2 = ?</span></Head>
    <Dark y={LOW + 172} h={510} size={32} q={pop(t, a + 0.2, 0.45)} lines={[{ t: a + 0.3, pr: DB, s: "SELECT 0.1::float8 + 0.2::float8;" }, { t: f, s: "      ?column?", c: DIM }, { t: f, s: "---------------------", c: "#7f8b9b" }, { t: f, s: " 0.30000000000000004", c: RED },
      { t: n - 0.3, pr: DB, s: "SELECT 0.1::numeric + 0.2::numeric;" }, { t: n, s: " ?column?", c: DIM }, { t: n, s: "----------", c: "#7f8b9b" }, { t: n, s: "      0.3", c: GRN }]} />
  </>;
};
const StrS: React.FC = () => {
  const t = useT(), a = st(9), pad = w(9, "pad") - 0.1, ch = w(9, "char(n)") - 0.1;
  return <>
    <Later at={w(9, "text") - 0.1} x={L} y={LOW} w={380} h={170} tone={STR} mono size={60} ghost="?" q={pop(t, a, 0.45)}>text</Later>
    <Txt x={L + 412} y={LOW + 40} size={80} weight={800} color={K.ok} o={p(t, w(9, "performance") - 0.1, 0.3)}>=</Txt>
    <Later at={w(9, "varchar") - 0.1} x={L + 510} y={LOW} w={380} h={170} tone={STR} mono size={60} ghost="?">varchar</Later>
    <Later at={w(9, "performance") - 0.1} x={L} y={LOW + 190} w={SAFE} h={120} tone={PROC} solid size={48} ghost="faster?"><Icon n="check" size={56} color="#fff" sw={3.2} />same performance</Later>
    <Panel y={LOW + 332} h={350} q={p(t, ch, 0.45)} dashed={t < ch} icon="pen" title="char(5) with 'ab'" size={42} tone={t > ch ? K.wal : K.faint}>
      {"ab   ".split("").map((c, i) => { const sp = c === " ", on = !sp || t > pad + i * 0.08; return <Abs key={i} x={26 + i * 168} y={100} w={152} h={130} style={{ borderRadius: 20, background: sp ? (on ? K.walBg : K.soft) : K.wal, border: `4px ${sp ? "dashed" : "solid"} ${sp ? (on ? K.wal : K.line) : K.wal}`, color: "#fff", fontFamily: MONO, fontSize: 64, fontWeight: 700, lineHeight: "122px", textAlign: "center" }}>{sp ? "" : c}</Abs>; })}
      <Txt x={30} y={256} size={38} weight={700} color={K.wal} o={p(t, pad, 0.3)}>padded with spaces</Txt>
      <Txt x={500} y={256} size={38} weight={760} color={K.bad} o={p(t, w(9, "slow") - 0.6, 0.3)}>usually slowest</Txt>
    </Panel>
  </>;
};
const LenS: React.FC = () => {
  const t = useT(), a = st(10), e = w(10, "value") - 0.1, c = w(10, "check") - 0.1;
  return <>
    <Head a={a} on={c} tone={STR} q={<span style={{ fontFamily: MONO }}>varchar(n)?</span>}><span style={{ fontFamily: MONO }}>varchar(5)</span>: length check</Head>
    <Dark y={LOW + 172} h={510} size={29} q={pop(t, a + 0.2, 0.45)} lines={[{ t: a + 0.3, pr: DB, s: "CREATE TABLE users (name varchar(5));" }, { t: a + 1, s: "CREATE TABLE", c: DIM },
      { t: w(10, "ఎక్కువ") - 0.1, pr: DB, s: "INSERT INTO users VALUES ('too long');" }, { t: e, s: "ERROR:  value too long for type", c: RED }, { t: e, s: "character varying(5)", c: RED }]} />
  </>;
};
const BoolS: React.FC = () => {
  const a = st(11);
  const C: [string, string, Tone, number][] = [["true", "check", PROC, w(11, "true")], ["false", "x", BAD, w(11, "false")], ["null", "", INK, w(11, "null")]];
  return <>
    <Head a={a} on={w(11, "byte") - 0.2} tone={INK} q={<span style={{ fontFamily: MONO }}>boolean?</span>} size={54}><span style={{ fontFamily: MONO }}>boolean</span>= 1 byte</Head>
    {C.map(([n, ic, tone, at], i) => <Later key={n} at={at - 0.1} x={L + i * 302} y={LOW + 172} w={286} h={300} tone={tone} col gap={12} mono size={56} ghost="?">{ic ? <Icon n={ic} size={90} color={tone.c} sw={3} /> : <span style={{ fontSize: 90, lineHeight: 1 }}>?</span>}{n}</Later>)}
    <Later at={w(11, "తెలియనిది") - 0.1} x={L} y={LOW + 494} w={SAFE} h={188} tone={INK} solid size={54} ghost="null means?"><span style={{ fontFamily: MONO }}>null</span>= unknown</Later>
  </>;
};
const TzS: React.FC = () => {
  const t = useT(), a = st(12), u = w(12, "UTC") - 0.1, s = w(12, "session") - 0.1;
  return <>
    <Later at={w(12, "timestamptz") - 0.1} x={L} y={LOW} w={SAFE} h={170} tone={INK} col gap={2} size={40} ghost="?" q={pop(t, a, 0.45)}>input<span style={{ fontFamily: MONO, fontSize: 52 }}>any time zone</span></Later>
    <Wire pts={[[L + 445, LOW + 178], [L + 445, LOW + 250]]} draw={p(t, u - 0.3, 0.3)} color={K.page} w={10} arrow />
    <Later at={u} x={L} y={LOW + 256} w={SAFE} h={170} tone={DATA} solid size={56} ghost="stored as?"><Ico n="db" size={66} color="#fff" sw={2} />stored as UTC</Later>
    <Wire pts={[[L + 445, LOW + 434], [L + 445, LOW + 506]]} draw={p(t, s - 0.3, 0.3)} color={K.ok} w={10} arrow />
    <Later at={s} x={L} y={LOW + 512} w={SAFE} h={170} tone={PROC} col gap={2} size={46} ghost="shown as?">shown in your session's<span style={{ fontFamily: MONO, fontSize: 50 }}>time zone</span></Later>
  </>;
};
const IstS: React.FC = () => {
  const t = useT(), a = st(13), r = w(13, "Kolkata") - 0.2, m = w(13, "మధ్యాహ్నం") - 0.1;
  return <>
    <Dark y={LOW} h={360} size={29} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "SET timezone = 'Asia/Kolkata';" }, { t: a + 0.6, s: "SET", c: DIM }, { t: a + 0.9, pr: DB, s: "SELECT '2026-12-24 07:30+00'" }, { t: a + 1.4, pr: D2, s: "  ::timestamptz;" },
      { t: r, s: "        timestamptz", c: DIM }, { t: r, s: "---------------------------", c: "#7f8b9b" }, { t: r, s: " 2026-12-24 13:00:00+05:30", c: GRN }]} />
    <Later at={w(13, "730") - 0.1} x={L} y={LOW + 382} w={400} h={300} tone={INK} col gap={6} size={40} ghost="?"><span style={{ fontFamily: MONO, fontSize: 84 }}>07:30</span>UTC</Later>
    <Wire pts={[[L + 410, LOW + 532], [L + 480, LOW + 532]]} draw={p(t, m - 0.3, 0.3)} color={K.ok} w={11} arrow />
    <Later at={m} x={L + 490} y={LOW + 382} w={400} h={300} tone={PROC} solid col gap={6} size={40} ghost="?"><span style={{ fontFamily: MONO, fontSize: 84 }}>13:00</span>+05:30</Later>
  </>;
};
const UuidS: React.FC = () => {
  const a = st(14);
  return <>
    <Head a={a} on={w(14, "bytes") - 0.2} tone={INK} q={<span style={{ fontFamily: MONO }}>uuid?</span>} size={54}><span style={{ fontFamily: MONO }}>uuid</span>= 16 bytes</Head>
    <Later at={w(14, "gen_random_uuid") - 0.1} x={L} y={LOW + 172} w={SAFE} h={240} tone={INK} col gap={6} size={60} mono ghost="?">gen_random_uuid()<Sub>random (version 4)</Sub></Later>
    <Later at={w(14, "uuidv7") - 0.3} x={L} y={LOW + 434} w={SAFE} h={248} tone={DATA} col gap={6} size={60} mono ghost="PostgreSQL 18?">uuidv7()<Sub>PostgreSQL 18: time-ordered</Sub></Later>
  </>;
};
const JsonS: React.FC = () => {
  const t = useT(), a = st(15), b = w(15, "binary") - 0.1, f = w(15, "fast") - 0.4;
  return <>
    <Head a={a} on={w(15, "docs") - 0.1} tone={PROC} q="JSON: which type?" size={48}><Ico n="log" size={58} color="#fff" sw={2} />docs: most apps should prefer jsonb</Head>
    <Panel y={LOW + 172} w={434} h={510} q={p(t, a + 0.3, 0.45)} title="json" size={44}>
      <Txt x={28} y={120} size={38} weight={700} color={K.sub}>exact copy</Txt><Txt x={28} y={170} size={38} weight={700} color={K.sub}>of the text</Txt>
      <Txt x={28} y={270} size={38} weight={700} color={K.sub}>parsed again</Txt><Txt x={28} y={320} size={38} weight={700} color={K.sub}>on every use</Txt>
    </Panel>
    <Panel x={L + 456} y={LOW + 172} w={434} h={510} q={p(t, a + 0.45, 0.45)} title="jsonb" size={44} tone={K.ok}>
      <Box x={24} y={110} w={378} h={150} r={24} tone={PROC} solid={t > b} dashed={t < b} size={44}>{t > b ? "binary" : "?"}</Box>
      <Box x={24} y={290} w={378} h={180} r={24} tone={PROC} solid={t > f} dashed={t < f} col gap={0} size={44}>{t > f ? <><Ico n="bolt" size={56} color="#fff" sw={2} />much faster</> : "?"}</Box>
    </Panel>
  </>;
};
const DupS: React.FC = () => {
  const t = useT(), a = st(16), k = w(16, "key") - 0.2, z = w(16, "చివరి") - 0.1;
  return <>
    <Head a={a} on={w(16, "GIN") - 0.1} tone={INK} q="jsonb indexes?" size={52}><Ico n="index" size={60} color="#fff" sw={2} />jsonb can use GIN indexes</Head>
    <Dark y={LOW + 172} h={300} size={29} q={pop(t, a + 0.2, 0.45)} lines={[{ t: k - 0.2, pr: DB, s: `SELECT '{"b": 1, "a": 2, "a": 3}'` }, { t: k + 0.4, pr: D2, s: "  ::jsonb;" },
      { t: z - 0.2, s: "      jsonb", c: DIM }, { t: z - 0.2, s: "------------------", c: "#7f8b9b" }, { t: z - 0.2, s: ` {"a": 3, "b": 1}`, c: GRN }]} />
    <Later at={z} x={L} y={LOW + 494} w={SAFE} h={188} tone={STR} solid size={50} ghost="duplicate key?">duplicate key: last value wins</Later>
  </>;
};
const ArrS: React.FC = () => {
  const t = useT(), a = st(17), n = w(17, "numbering") - 0.1;
  return <>
    <Head a={a} on={w(17, "column") - 0.1} tone={INK} q="a list in one column?" size={50}><span style={{ fontFamily: MONO }}>ARRAY[10, 20, 30]</span></Head>
    {[10, 20, 30].map((v, i) => <React.Fragment key={v}>
      <Box x={L + i * 302} y={LOW + 172} w={286} h={150} r={26} tone={INK} mono size={64} q={pop(t, a + 0.3 + i * 0.12, 0.4)}>{v}</Box>
      <Later at={n + i * 0.2} x={L + i * 302} y={LOW + 336} w={286} h={86} r={22} tone={INK} solid mono size={44} ghost="?">[{i + 1}]</Later>
    </React.Fragment>)}
    <Dark y={LOW + 444} h={238} size={29} q={pop(t, a + 0.4, 0.45)} lines={[{ t: n, pr: DB, s: "SELECT (ARRAY[10, 20, 30])[1];" }, { t: n + 0.8, s: " array", c: DIM }, { t: n + 0.8, s: "-------", c: "#7f8b9b" }, { t: n + 0.8, s: "    10", c: GRN }]} />
  </>;
};
const SetS: React.FC = () => {
  const a = st(18), s = w(18, "search") - 0.1, tb = w(18, "table") - 0.1;
  return <>
    <Head a={a} on={w(18, "sets") - 0.1} tone={BAD} q="docs: a warning" size={52}><Ico n="flag" size={58} color="#fff" sw={2} />docs: arrays are not sets</Head>
    <Later at={s} x={L} y={LOW + 172} w={434} h={510} tone={BAD} col gap={12} size={44} ghost="?"><Ico n="eyeoff" size={90} color={K.bad} sw={2} />searching<span>inside arrays</span></Later>
    <Later at={tb} x={L + 456} y={LOW + 172} w={434} h={510} tone={PROC} col gap={12} size={44} ghost="?"><Ico n="table" size={90} color={K.ok} sw={2} />separate table<Sub>often scales better</Sub></Later>
  </>;
};
const TyplenS: React.FC = () => {
  const t = useT(), a = st(19), o = w(19, "typlen") + 0.4;
  const hi = (s: string, at: number) => ({ t: o + 0.2, s, c: t > at - 0.1 ? GRN : DIM });
  return <>
    <Head a={a} on={w(19, "typlen") - 0.2} tone={INK} q="DBA takeaway" size={52}><span style={{ fontFamily: MONO }}>pg_type.typlen</span>= bytes</Head>
    <Dark y={LOW + 172} h={510} size={29} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "SELECT typname, typlen" }, { t: a + 0.6, pr: D2, s: "  FROM pg_type WHERE typname IN" }, { t: a + 0.8, pr: D2, s: "  ('bool','int4','int8','uuid')" }, { t: a + 1, pr: D2, s: "  ORDER BY typlen;" },
      { t: o, s: " typname | typlen", c: DIM }, { t: o, s: "---------+--------", c: "#7f8b9b" }, hi(" bool    |      1", w(19, "boolean")), hi(" int4    |      4", w(19, "integer")), hi(" int8    |      8", w(19, "bigint")), hi(" uuid    |     16", w(19, "uuid"))]} />
  </>;
};
const TextS: React.FC = () => {
  const a = st(20);
  const R: [string, string, number][] = [["validation", "'2026-02-31' is accepted", w(20, "Validation")], ["correct sorting", "'10' sorts before '9'", w(20, "sorting")], ["date math", "text + 7: no such operator", w(20, "math")]];
  return <>
    <Head a={a} on={w(20, "తప్పు") - 0.1} tone={BAD} q="a common mistake" size={46}><Icon n="x" size={58} color="#fff" sw={3.2} />dates and numbers as text</Head>
    {R.map(([n, s, at], i) => <Later key={n} at={at - 0.1} x={L} y={LOW + 172 + i * 172} w={SAFE} h={i === 2 ? 166 : 156} tone={BAD} col gap={2} size={46} ghost="?" style={{ alignItems: "flex-start", padding: "0 34px" }}><span><Icon n="x" size={40} color={K.bad} sw={3.4} /> lost: {n}</span><span style={{ fontFamily: MONO, fontSize: 33, color: K.ink }}>{s}</span></Later>)}
  </>;
};
const RecapS: React.FC = () => {
  const t = useT();
  const R: [string, string, string, Tone][] = [["bars", "counts", "integer", DATA], ["check", "money", "numeric", PROC], ["clock", "time", "timestamptz", INK], ["log", "JSON", "jsonb", INK]];
  return <>{R.map(([ic, a, b, tone], i) => { const h = t > REC_AT[i]; return <Box key={a} x={L} y={LOW + 8 + i * 170} w={SAFE} h={156} r={30} q={pop(t, st(21) + 0.1 + i * 0.08, 0.35)} dashed={!h} tone={h ? tone : undefined} size={50} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><Ico n={ic} size={62} color={!h ? K.faint : tone.c} sw={2.1} /><span>{h ? a : "?"}</span><span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 48, color: K.ink }}>{h ? b : ""}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, React.ReactNode][] = [[2, <DecideS />], [3, <ChangeS />], [4, <IntS />], [5, <ChoiceS />], [6, <RangeS />], [7, <ExactS />], [8, <FloatS />], [9, <StrS />], [10, <LenS />], [11, <BoolS />], [12, <TzS />],
    [13, <IstS />], [14, <UuidS />], [15, <JsonS />], [16, <DupS />], [17, <ArrS />], [18, <SetS />], [19, <TyplenS />], [20, <TextS />], [21, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i as number)))}><Shelf />{S.map(([i, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={i === 21 ? T.outro + 1 : st(i + 1)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { ps: w(22, "psql"), cl: w(22, "command-line"), ab: w(22, "గురించి"), sub: w(22, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.cl)} next={10} title={[{ s: "psql", at: O.ps }, { s: "command-line tool", at: O.cl }]} size={92} parts={[["client", "connect", O.cl], ["db", "explore", O.cl + 0.35], ["bulb", "get help", O.ab]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "తలనొప్పి") - 0.4, 820, 1060, 0.6, true), c(T.title, 880, 1480), c(w(1, "data") - 0.4, 880, 1400, 0.6),
  c(w(2, "values") - 0.3, 860, 1090, 0.6), c(w(3, "rewrite") - 0.3, 860, 1300, 0.6), c(w(4, "bigint") - 0.3, 700, 400, 0.6), c(w(5, "choice") - 0.3, 860, 1150, 0.6),
  c(w(6, "out") - 0.3, 700, 1150, 0.6), c(w(7, "real") - 0.3, 900, 400, 0.6), c(w(8, "numeric") - 0.3, 600, 1400, 0.6), c(w(9, "pad") - 0.3, 760, 1300, 0.6),
  c(w(10, "value") - 0.3, 700, 1300, 0.6), c(w(11, "null") - 0.3, 830, 1150, 0.6), c(w(12, "UTC") - 0.3, 860, 1180, 0.6), c(w(13, "మధ్యాహ్నం") - 0.3, 760, 1380, 0.6),
  c(w(14, "uuidv7") - 0.3, 860, 1400, 0.6), c(w(15, "binary") - 0.3, 800, 1080, 0.6), c(w(16, "చివరి") - 0.3, 860, 1440, 0.6), c(w(17, "numbering") - 0.3, 760, 1220, 0.6),
  c(w(18, "table") - 0.3, 800, 1300, 0.6), c(w(19, "uuid") - 0.3, 600, 1430, 0.6), c(w(20, "sorting") - 0.3, 860, 1250, 0.6),
  c(REC_AT[0] - 0.2, 880, 930, 0.5), c(REC_AT[3] - 0.2, 880, 1440, 0.6), c(T.outro + 0.4, 960, 930), c(w(22, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "Wrong type, big trouble" }, { t: T.board, name: "What a type decides" }, { t: st(4), name: "Integers" }, { t: st(7), name: "numeric vs float" },
  { t: st(9), name: "Text types" }, { t: st(11), name: "boolean" }, { t: st(12), name: "timestamptz" }, { t: st(14), name: "uuid" }, { t: st(15), name: "json vs jsonb" },
  { t: st(17), name: "Arrays" }, { t: st(19), name: "DBA takeaway" }, { t: st(20), name: "Common mistake" }, { t: st(21), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", ...TILES.map((x) => x.at), w(2, "values"), w(2, "storage"), w(2, "operations"), w(3, "table"), w(3, "indexes"), w(5, "choice"), w(6, "out"), w(6, "bigint"), w(8, "numeric"), w(9, "performance"),
    w(10, "value"), w(11, "true"), w(11, "false"), w(11, "null"), w(12, "session"), w(13, "మధ్యాహ్నం"), w(14, "gen_random_uuid"), w(14, "uuidv7"), w(15, "binary"), w(16, "చివరి"), w(18, "table"), w(20, "sorting"), w(20, "math"), ...REC_AT, O.cl, O.ab),
  ...at("land", w(0, "తలనొప్పి"), w(3, "rewrite"), w(18, "sets")), ...at("chime", w(7, "డబ్బు"), w(15, "docs"), w(22, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 9, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep009: React.FC = () => (
  <StudioFull ep={9} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
