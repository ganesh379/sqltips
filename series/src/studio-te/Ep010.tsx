// Telugu Episode 10: psql, the command-line tool. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: the path you -> psql -> server, a shelf of the 5 commands (\conninfo \l \du \d \x) that fills
// up as each one is spoken, and a dark command bar that types the command of the moment and shows the real prompt
// (appdb=#, appdb-# while psql waits for more, appdb=> for a normal user). Panels below show the real psql output.
// Blue = connection (socket, port, user). Green = it worked, normal user, SQL sent. Orange = meta-commands.
// Red = superuser power, errors, the missing semicolon. Ink = the commands themselves.
// All psql output is real: local PostgreSQL 16.16 test server, 2026-12-24 (youtube/ep010/terminal.txt).
import React from "react";
import words from "../../../youtube/ep010/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Txt, Wire, WordT, World, clickSfx, clock, mix, p, pop, useT } from "./kit";
import { L, LOW, Panel, SAFE, StudioFull, TOP } from "./full";
import { BAD, Box, Closing, DATA, Dark, Dot, INK, Later, PROC, Stage, TitlePage, Tone, WAL as META_, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[22][W[22].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, outro: l(22) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const DB = "appdb=# ", D2 = "appdb-# ", SH = "$ ", RED = "#ff8b96", GRN = "#8fe0bb", DIM = "#c9d1dc", GR = "#7f8b9b", ORG = "#ffb27a";
const NOLIG: React.CSSProperties = { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };
const lineAt = (t: number) => { let li = 0; W.forEach((_, i) => { if (t >= st(i)) li = i; }); return li; };

// ===== the map (top zone, screen pixels) =====
type TileT = { id: string; n: string; s: string; x: number; w: number; at: number };
const TW = [240, 180, 180, 180, 180], TX = TW.map((_, i) => L + TW.slice(0, i).reduce((a, b) => a + b + 10, 0));
const TILES: TileT[] = [
  { id: "ci", n: "\\conninfo", s: "where am I?", x: TX[0], w: TW[0], at: w(7, "conninfo") - 0.1 },
  { id: "l", n: "\\l", s: "databases", x: TX[1], w: TW[1], at: w(8, "L") - 0.1 },
  { id: "du", n: "\\du", s: "roles", x: TX[2], w: TW[2], at: w(9, "du") - 0.1 },
  { id: "d", n: "\\d", s: "describe", x: TX[3], w: TW[3], at: w(10, "D") - 0.1 },
  { id: "x", n: "\\x", s: "expanded", x: TX[4], w: TW[4], at: w(12, "X") - 0.1 },
];
const REC_AT = [w(21, "conninfo"), w(21, "L"), w(21, "du"), w(21, "D"), w(21, "X"), w(21, "Q")].map((x) => x - 0.15);
const HOT: Record<number, string[]> = { 7: ["ci"], 8: ["l"], 9: ["du"], 10: ["d"], 11: ["d"], 12: ["x"] };
const hotAt = (t: number): string[] => { const li = lineAt(t); if (li === 21) return TILES.map((x) => x.id).filter((_, i) => t > REC_AT[i]); return t < T.board ? [] : HOT[li] ?? []; };

/** command of the moment in the bar: prompt, text, prompt colour */
const CMD: Record<number, [string, string, string?]> = {
  2: [DB, "SELECT count(*) FROM orders;"], 3: [DB, "\\dt"], 4: [SH, "psql -U postgres -d appdb"], 5: [SH, "psql -U postgres -d appdb"], 6: [SH, "psql"],
  7: [DB, "\\conninfo"], 8: [DB, "\\l"], 9: [DB, "\\du"], 10: [DB, "\\dt"], 11: [DB, "\\d orders"], 12: [DB, "\\x"], 13: [DB, "\\?"], 14: [DB, "\\h DROP DATABASE"],
  15: [DB, "\\timing"], 16: [SH, "psql -U postgres -d appdb -E"], 17: [DB, "SELECT count(*) FROM orders"], 18: [D2, ";", RED], 19: [DB, ""], 20: [DB, "", RED], 21: [DB, "\\q"],
};
const Bar: React.FC = () => {
  const t = useT(), li = lineAt(t);
  let [pr, s, pc] = CMD[li] ?? [DB, ""];
  if (li === 17 && t > w(17, "prompt") - 0.15) { pr = D2; s = ""; pc = RED; }
  const n = Math.round(s.length * Math.min(1, Math.max(0, (t - st(li) - 0.15) / 0.6))), shown = s.slice(0, n), all = (pr + s).length;
  const size = Math.min(54, Math.floor(930 / (Math.max(all, 14) * 0.6))), blink = Math.floor(t * 2.2) % 2 === 0;
  const hash = li >= 19 && li <= 20, sup = li === 19 ? t > w(19, "Hash") - 0.1 : li === 20;
  return <Abs x={L} y={652} w={1000} h={168} style={{ background: K.term, borderRadius: 30, boxShadow: hash ? `0 0 0 6px ${K.bad}` : "0 22px 40px -24px rgba(11,12,15,.6)" }}>
    <Abs x={30} y={0} w={940} h={168} style={{ display: "flex", alignItems: "center", fontFamily: MONO, fontSize: size, fontWeight: 650, color: "#e9edf3", whiteSpace: "pre", ...NOLIG }}>
      <span style={{ color: pc ?? (pr === SH ? "#9fb4d6" : GR) }}>{hash ? <>appdb=<span style={{ color: sup ? RED : GR, fontSize: size * 1.25 }}>#</span> </> : pr}</span>{shown}
      <span style={{ display: "inline-block", width: size * 0.55, height: size * 1.05, marginLeft: 4, background: blink ? "#e9edf3" : "transparent" }} />
    </Abs>
    {hash && sup ? <Abs x={640} y={44} w={330} h={80} style={{ borderRadius: 99, background: K.bad, color: "#fff", fontFamily: SANS, fontSize: 40, fontWeight: 760, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${mix(0.6, 1, pop(t, li === 19 ? w(19, "Hash") : st(20), 0.4))})` }}># = superuser</Abs> : null}
  </Abs>;
};

const Flow: React.FC = () => {
  const t = useT(), li = lineAt(t), on = t > T.board;
  const glowP = li === 3 || li === 16, sentS = (li === 2 && t > w(2, "server") - 0.2) || (li === 18 && t > w(18, "run") - 0.2);
  const sub = t > w(5, "port") - 0.1 ? "socket · 5432" : t > w(4, "appdb") - 0.1 ? "appdb" : "PostgreSQL";
  return <>
    <Box x={L} y={316} w={250} h={150} r={28} tone={on ? INK : undefined} dashed={!on} col gap={2} size={44}><Ico n="user" size={58} color={on ? K.ink : K.faint} sw={2} />you</Box>
    <Wire pts={[[L + 258, 391], [L + 302, 391]]} draw={on ? 1 : 0} color={K.ink} w={9} arrow />
    <Abs x={350} y={316} w={330} h={150} style={{ borderRadius: 28, background: glowP ? K.wal : K.term, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 64, fontWeight: 700, lineHeight: 1.05, opacity: on ? 1 : 0.35, boxShadow: glowP ? `0 0 0 8px ${K.walBg}` : "none" }}>psql<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, color: glowP ? "#fff" : "#b9c2cf" }}>{li === 3 ? "handles \\ itself" : "terminal"}</span></Abs>
    <Wire pts={[[688, 391], [732, 391]]} draw={on ? 1 : 0} color={sentS ? K.ok : K.ink} w={9} arrow />
    <Box x={740} y={316} w={300} h={150} r={28} tone={on ? (sentS ? PROC : DATA) : undefined} dashed={!on} col gap={2} size={44}><span><Ico n="db" size={46} color={on ? (sentS ? K.ok : K.page) : K.faint} sw={2} /> server</span><span style={{ fontFamily: MONO, fontSize: 31, fontWeight: 650 }}>{sub}</span></Box>
    {li === 2 ? <Dot a={[690, 391]} b={[740, 391]} at={w(2, "server") - 0.3} d={0.5} c={K.ok} /> : null}
    {li === 18 ? <Dot a={[690, 391]} b={[740, 391]} at={w(18, "run") - 0.3} d={0.5} c={K.ok} /> : null}
  </>;
};
const Shelf: React.FC = () => {
  const t = useT(), hot = hotAt(t), all = t > st(22);
  return <>{TILES.map((x, i) => { const h = hot.includes(x.id) && !all, fs = Math.min(42, Math.floor((x.w - 24) / (x.n.length * 0.61)));
    return <Later key={x.id} at={x.at} x={x.x} y={484} w={x.w} h={152} r={26} tone={INK} solid={h} col gap={2} size={fs} mono ghost={String(i + 1)}
      style={{ transform: `scale(${h ? 1 + 0.025 * Math.sin(t * 4) : 1})`, opacity: hot.length && !h ? 0.55 : 1 }}><span style={NOLIG}>{x.n}</span><span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650, opacity: 0.9 }}>{x.s}</span></Later>; })}</>;
};

/** the first box of each lower stage: grey question until its cue, then the answer */
const Head: React.FC<{ a: number; on: number; tone: Tone; q: React.ReactNode; children: React.ReactNode; size?: number; h?: number }> = ({ a, on, tone, q, children, size = 50, h = 150 }) => {
  const t = useT(), k = t > on;
  return <Box x={L} y={LOW} w={SAFE} h={h} q={pop(t, a, 0.45)} dashed={!k} tone={k ? tone : undefined} solid={k} size={size}>{k ? children : q}</Box>;
};
const M: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size }) => <span style={{ fontFamily: MONO, fontSize: size, ...NOLIG }}>{children}</span>;
type DL = { t: number; s: string; pr?: string; c?: string };
const Term: React.FC<{ y: number; h: number; size: number; q: number; lines: DL[] }> = (b) => <Abs x={0} y={0} w={1} h={1} style={NOLIG}><Dark {...b} /></Abs>;

// ===== 1. Hook =====
const Hook: React.FC = () => {
  const t = useT(), five = w(0, "5") - 0.1, know = w(0, "తెలియాల్సిన") - 0.1;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2)} from="none">
      <Te x={L} y={TOP - 20} size={112} weight={800}>ప్రతి <span style={{ color: K.bad }}>DBA</span> కి</Te>
      <Te x={L} y={TOP + 150} size={104} weight={800} color={t > know ? K.ink : "#b4bac4"}>తెలియాల్సిన</Te>
      <Te x={L} y={TOP + 300} size={100} weight={800} color={t > five ? K.ink : "#d5d9df"}><span style={{ color: t > five ? K.wal : "#d5d9df" }}>5</span> psql commands</Te>
      <Panel y={LOW + 20} h={662} q={p(t, 0.1, 0.5)}>
        {TILES.map((x, i) => { const at = five + 0.25 + i * 0.3, k = t > at; return <React.Fragment key={x.id}>
          <Abs x={26} y={24 + i * 124} w={96} h={104} style={{ borderRadius: 24, background: k ? K.ink : K.soft, color: k ? "#fff" : K.faint, fontFamily: MONO, fontSize: 52, fontWeight: 700, lineHeight: "104px", textAlign: "center", transform: `scale(${k ? mix(0.7, 1, pop(t, at, 0.4)) : 1})` }}>{i + 1}</Abs>
          <Abs x={142} y={24 + i * 124} w={720} h={104} style={{ borderRadius: 24, background: k ? "#fff" : K.soft, border: `4px ${k ? "solid" : "dashed"} ${k ? K.ink : K.line}`, color: k ? K.ink : K.faint, fontFamily: MONO, fontSize: 56, fontWeight: 700, lineHeight: "96px", paddingLeft: 30, ...NOLIG }}>{k ? x.n : "?"}</Abs>
        </React.Fragment>; })}
      </Panel>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT();
  const C: [string, string, Tone, number][] = [["link", "connect", DATA, w(1, "connect")], ["table", "explore", PROC, w(1, "explore")], ["bulb", "get help", META_, w(1, "help")]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), w(1, "connect"))} ep={10} phase="FOUNDATIONS" title={["psql", "command-line"]} size={124} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone, at], i) => <Later key={n} at={at - 0.1} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={46} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== 3. Lower stages, one per spoken line =====
const WhatS: React.FC = () => {
  const t = useT(), a = T.board + 0.1, o = w(2, "server") + 0.3;
  return <>
    <Head a={a} on={w(2, "interactive") - 0.2} tone={INK} q="what is psql?"><Ico n="client" size={62} color="#fff" sw={2} />psql = interactive terminal</Head>
    <Term y={LOW + 172} h={510} size={34} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.5, pr: DB, s: "SELECT count(*) FROM orders;" }, { t: o, s: " count", c: DIM }, { t: o, s: "-------", c: GR }, { t: o, s: "     2", c: GRN }, { t: o, s: "(1 row)", c: DIM }]} />
  </>;
};
const MetaS: React.FC = () => {
  const t = useT(), a = st(3);
  return <>
    <Head a={a} on={w(3, "meta-command") - 0.2} tone={META_} q="starts with a backslash?" size={48}><M size={58}>\</M>= meta-command</Head>
    <Panel y={LOW + 172} w={434} h={510} q={p(t, a + 0.3, 0.45)} icon="send" title="SQL" size={44} tone={K.ok}>
      <Box x={24} y={110} w={378} h={150} r={24} tone={PROC} mono size={40}>SELECT ... ;</Box>
      <Txt x={30} y={300} size={38} weight={700} color={K.sub}>sent to</Txt><Txt x={30} y={350} size={38} weight={700} color={K.sub}>the server</Txt>
    </Panel>
    <Panel x={L + 456} y={LOW + 172} w={434} h={510} q={p(t, a + 0.45, 0.45)} icon="pen" title="\ commands" size={44} tone={K.wal}>
      <Box x={24} y={110} w={378} h={150} r={24} tone={META_} mono size={46}><span style={NOLIG}>\l  \du  \x</span></Box>
      <Box x={24} y={290} w={378} h={180} r={24} tone={META_} solid={t > w(3, "handle") - 0.1} dashed={t < w(3, "handle") - 0.1} col gap={0} size={40}>{t > w(3, "handle") - 0.1 ? <>processed by<span>psql itself</span></> : "?"}</Box>
    </Panel>
  </>;
};
const ConnS: React.FC = () => {
  const t = useT(), a = st(4), o = w(4, "appdb") + 0.3;
  return <>
    <Term y={LOW} h={300} size={30} q={pop(t, a, 0.45)} lines={[{ t: w(4, "psql") - 0.1, pr: SH, s: "psql -U postgres -d appdb" }, { t: o, s: "psql (16.16 (Ubuntu 16.16-0ubuntu0.24.04.1))", c: DIM }, { t: o, s: 'Type "help" for help.', c: DIM }, { t: o + 0.3, pr: DB, s: "" }]} />
    <Later at={w(4, "U") - 0.1} x={L} y={LOW + 322} w={434} h={360} tone={DATA} col gap={8} size={44} ghost="?"><M size={84}>-U</M>user<M size={46}>postgres</M></Later>
    <Later at={w(4, "D") - 0.1} x={L + 456} y={LOW + 322} w={434} h={360} tone={DATA} col gap={8} size={44} ghost="?"><M size={84}>-d</M>database<M size={46}>appdb</M></Later>
  </>;
};
const HostS: React.FC = () => {
  const t = useT(), a = st(5);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} tone={INK} size={46}>no <M>-h</M> host given?</Box>
    <Later at={w(5, "Unix-domain") - 0.1} x={L} y={LOW + 152} w={SAFE} h={250} tone={DATA} solid col gap={6} size={52} ghost="then?"><span><Ico n="link" size={58} color="#fff" sw={2.2} /> local Unix-domain socket</span><M size={40}>/var/run/postgresql</M></Later>
    <Later at={w(5, "port") - 0.1} x={L} y={LOW + 424} w={SAFE} h={258} tone={DATA} col gap={4} size={46} ghost="port?">server port, by default<M size={96}>5432</M></Later>
  </>;
};
const UserS: React.FC = () => {
  const t = useT(), a = st(6), e = w(6, "అదే") - 0.2;
  return <>
    <Head a={a} on={w(6, "operating") - 0.2} tone={DATA} q={<>no <M>-U</M> user?</>} size={46}><Ico n="user" size={58} color="#fff" sw={2} />user = your OS user name</Head>
    <Later at={w(6, "Database") - 0.1} x={L} y={LOW + 172} w={SAFE} h={150} tone={DATA} size={46} ghost="database?">database = the same name</Later>
    <Term y={LOW + 344} h={338} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: SH, s: "whoami" }, { t: a + 0.8, s: "app_user", c: DIM }, { t: w(6, "Database") - 0.2, pr: SH, s: "psql" }, { t: e, s: 'FATAL:  database "app_user"', c: RED }, { t: e, s: "        does not exist", c: RED }, { t: e + 0.3, s: "-- error line trimmed to fit", c: GR }]} />
  </>;
};
const ConninfoS: React.FC = () => {
  const t = useT(), a = st(7), o = w(7, "conninfo") + 0.3;
  const hi = (s: string, at: number) => ({ t: o, s, c: t > at - 0.1 ? GRN : DIM });
  return <>
    <Head a={a} on={w(7, "conninfo") - 0.1} tone={INK} q="1. ?" size={52}><M>\conninfo</M>where am I?</Head>
    <Term y={LOW + 172} h={330} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\conninfo" }, hi('You are connected to database "appdb"', w(7, "database")), hi('as user "postgres" via socket in', w(7, "user")),
      hi('"/var/run/postgresql" at port "5432".', w(7, "port")), { t: o + 0.3, s: "-- one line, wrapped to fit", c: GR }]} />
    <Later at={w(7, "Risky") - 0.1} x={L} y={LOW + 524} w={SAFE} h={158} tone={BAD} solid size={48} ghost="when?"><Ico n="flag" size={56} color="#fff" sw={2.2} />check it before risky work</Later>
  </>;
};
const ListS: React.FC = () => {
  const t = useT(), a = st(8), o = w(8, "L") + 0.3;
  return <>
    <Head a={a} on={w(8, "L") - 0.1} tone={INK} q="2. ?" size={52} h={130}><M>\l</M>lists databases</Head>
    <Term y={LOW + 150} h={392} size={28} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\l" }, { t: o, s: "   Name    |  Owner   | Encoding", c: t > w(8, "owner") - 0.1 ? GRN : DIM }, { t: o, s: "-----------+----------+----------", c: GR },
      { t: o, s: " appdb     | app_user | UTF8" }, { t: o, s: " postgres  | postgres | UTF8" }, { t: o, s: " template0 | postgres | UTF8" }, { t: o, s: " template1 | postgres | UTF8" }, { t: o, s: "(4 rows)", c: DIM }, { t: o + 0.3, s: "-- 6 more columns trimmed", c: GR }]} />
    <Later at={w(8, "plus") - 0.1} x={L} y={LOW + 562} w={SAFE} h={120} tone={META_} size={44} ghost="sizes?"><M size={50}>\l+</M>adds Size: appdb <M size={44}>7615 kB</M></Later>
  </>;
};
const RolesS: React.FC = () => {
  const t = useT(), a = st(9), o = w(9, "du") + 0.3;
  return <>
    <Head a={a} on={w(9, "du") - 0.1} tone={INK} q="3. ?" size={52}><M>\du</M>lists roles</Head>
    <Term y={LOW + 172} h={310} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\du" }, { t: o, s: " Role name | Attributes", c: DIM }, { t: o, s: "-----------+-----------", c: GR },
      { t: o, s: " app_user  |" }, { t: o, s: " postgres  | Superuser, Create role, ...", c: t > w(9, "superuser") - 0.1 ? RED : undefined }, { t: o + 0.3, s: "-- attributes line trimmed", c: GR }]} />
    <Later at={w(9, "superuser") - 0.1} x={L} y={LOW + 504} w={434} h={178} tone={BAD} solid col gap={4} size={40} ghost="?"><M size={46}>postgres</M>Superuser</Later>
    <Later at={w(9, "attributes") - 0.1} x={L + 456} y={LOW + 504} w={434} h={178} tone={INK} col gap={4} size={40} ghost="?"><M size={46}>app_user</M>no attributes</Later>
  </>;
};
const DtS: React.FC = () => {
  const t = useT(), a = st(10), o = w(10, "dt") + 0.3;
  return <>
    <Later at={w(10, "D") - 0.1} x={L} y={LOW} w={434} h={200} tone={INK} col gap={4} size={42} ghost="4. ?" q={pop(t, a, 0.45)}><M size={70}>\d</M>describes</Later>
    <Later at={w(10, "dt") - 0.1} x={L + 456} y={LOW} w={434} h={200} tone={INK} col gap={4} size={42} ghost="?"><M size={70}>\dt</M>lists tables</Later>
    {t < w(10, "dt") - 0.3 ? <Box x={L} y={LOW + 222} w={SAFE} h={460} dashed size={60}>?</Box> : null}
    <Term y={LOW + 222} h={460} size={32} q={pop(t, w(10, "dt") - 0.3, 0.45)} lines={[{ t: w(10, "dt") - 0.2, pr: DB, s: "\\dt" }, { t: o, s: "         List of relations", c: DIM }, { t: o, s: " Schema |  Name  | Type  |  Owner", c: DIM }, { t: o, s: "--------+--------+-------+----------", c: GR },
      { t: o, s: " public | orders | table | app_user", c: GRN }, { t: o, s: "(1 row)", c: DIM }]} />
  </>;
};
const DescS: React.FC = () => {
  const t = useT(), a = st(11), o = a + 0.9;
  const C: [string, number][] = [["columns", w(11, "columns")], ["types", w(11, "types")], ["nullability", w(11, "nullability")], ["primary key index", w(11, "primary")]];
  return <>
    <Term y={LOW} h={470} size={30} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "\\d orders" }, { t: o, s: '         Table "public.orders"', c: DIM }, { t: o, s: "  Column  |     Type      | Nullable", c: DIM }, { t: o, s: "----------+---------------+----------", c: GR },
      { t: o, s: " id       | bigint        | not null" }, { t: o, s: " customer | text          | not null" }, { t: o, s: " amount   | numeric(10,2) |" }, { t: o, s: "Indexes:", c: DIM },
      { t: o, s: '    "orders_pkey" PRIMARY KEY, btree (id)', c: t > w(11, "primary") - 0.1 ? GRN : undefined }, { t: o + 0.3, s: "-- Collation, Default trimmed", c: GR }]} />
    {C.map(([n, at], i) => <Later key={n} at={at - 0.1} x={L + (i % 2) * 456} y={LOW + 492 + Math.floor(i / 2) * 100} w={434} h={90} r={22} tone={PROC} solid size={i === 3 ? 34 : 40} ghost="?">{n}</Later>)}
  </>;
};
const ExpS: React.FC = () => {
  const t = useT(), a = st(12), o = w(12, "on") + 0.1, r = w(12, "column") - 0.1;
  return <>
    <Head a={a} on={w(12, "expanded") - 0.1} tone={INK} q="5. ?" size={50}><M>\x</M>expanded display</Head>
    <Term y={LOW + 172} h={510} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\x" }, { t: o, s: "Expanded display is on.", c: GRN }, { t: r - 0.5, pr: DB, s: "SELECT * FROM orders WHERE id = 1;" },
      { t: r, s: "-[ RECORD 1 ]------", c: GR }, { t: r + 0.2, s: "id       | 1" }, { t: r + 0.4, s: "customer | cust_001" }, { t: r + 0.6, s: "amount   | 499.00" }, { t: w(12, "Wide") - 0.1, s: "-- one column per line", c: GR }]} />
  </>;
};
const HelpS: React.FC = () => {
  const t = useT(), a = st(13), o = w(13, "question") + 0.3;
  return <>
    <Head a={a} on={w(13, "question") - 0.1} tone={META_} q="forgot a command?" size={50}><M>\?</M>lists every meta-command</Head>
    <Term y={LOW + 172} h={510} size={30} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\?" }, { t: o, s: "General", c: DIM }, { t: o, s: "  \\bind [PARAM]...       set query parameters" }, { t: o, s: "  \\q                     quit psql" }, { t: o + 0.3, s: "-- 145 lines in all, trimmed", c: GR }]} />
  </>;
};
const SyntaxS: React.FC = () => {
  const t = useT(), a = st(14), o = w(14, "DATABASE") + 0.3;
  return <>
    <Term y={LOW} h={520} size={30} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, pr: DB, s: "\\h DROP DATABASE" }, { t: o, s: "Command:     DROP DATABASE", c: DIM }, { t: o, s: "Description: remove a database", c: DIM }, { t: o, s: "Syntax:", c: DIM },
      { t: o, s: "DROP DATABASE [ IF EXISTS ] name", c: t > w(14, "syntax") - 0.1 ? GRN : undefined }, { t: o, s: "  [ [ WITH ] ( option [, ...] ) ]", c: t > w(14, "syntax") - 0.1 ? GRN : undefined },
      { t: o, s: "URL: https://www.postgresql.org/docs/16/", c: t > w(14, "link") - 0.1 ? ORG : DIM }, { t: o, s: "     sql-dropdatabase.html", c: t > w(14, "link") - 0.1 ? ORG : DIM }, { t: o + 0.3, s: "-- trimmed and wrapped to fit", c: GR }]} />
    <Later at={w(14, "syntax") - 0.1} x={L} y={LOW + 542} w={434} h={140} tone={PROC} solid size={46} ghost="?">SQL syntax</Later>
    <Later at={w(14, "link") - 0.1} x={L + 456} y={LOW + 542} w={434} h={140} tone={META_} solid size={46} ghost="?"><Ico n="link" size={52} color="#fff" sw={2.2} />docs link</Later>
  </>;
};
const TimingS: React.FC = () => {
  const t = useT(), a = st(15), o = w(15, "statement") - 0.2, ms = w(15, "milliseconds") - 0.2;
  return <>
    <Head a={a} on={w(15, "timing") - 0.1} tone={INK} q="bonus" size={52}><M>\timing</M>time in ms</Head>
    <Term y={LOW + 172} h={510} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "\\timing" }, { t: a + 0.9, s: "Timing is on.", c: GRN }, { t: o - 0.4, pr: DB, s: "SELECT count(*) FROM orders;" },
      { t: o, s: " count", c: DIM }, { t: o, s: "-------", c: GR }, { t: o, s: "     2" }, { t: o, s: "(1 row)", c: DIM }, { t: o, s: "" }, { t: o, s: "Time: 0.668 ms", c: t > ms ? GRN : DIM }]} />
  </>;
};
const EchoS: React.FC = () => {
  const t = useT(), a = st(16), q = w(16, "query") - 0.3;
  return <>
    <Head a={a} on={w(16, "E") - 0.1} tone={META_} q={<M>-E ?</M>} size={50}><M>-E</M>shows the hidden query</Head>
    <Term y={LOW + 172} h={510} size={29} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: SH, s: "psql -U postgres -d appdb -E" }, { t: w(16, "command") - 0.4, pr: DB, s: "\\dt" }, { t: q, s: "********* QUERY **********", c: ORG },
      { t: q + 0.2, s: 'SELECT n.nspname as "Schema",', c: ORG }, { t: q + 0.4, s: '  c.relname as "Name",', c: ORG }, { t: q + 0.6, s: "-- 11 more lines trimmed", c: GR }, { t: q + 0.6, s: "**************************", c: ORG }, { t: q + 1, s: "-- then the usual \\dt output", c: GR }]} />
  </>;
};
const SemiS: React.FC = () => {
  const t = useT(), a = st(17), pr = w(17, "prompt") - 0.15;
  return <>
    <Head a={a} on={w(17, "semicolon") - 0.1} tone={BAD} q="a common mistake" size={50}><Icon n="x" size={58} color="#fff" sw={3.2} />no semicolon</Head>
    <Term y={LOW + 172} h={300} size={33} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "SELECT count(*) FROM orders" }, { t: pr, s: "appdb-#", c: RED }, { t: w(17, "run") - 0.1, s: "-- nothing runs", c: GR }]} />
    <Later at={w(17, "hash") - 0.1} x={L} y={LOW + 494} w={SAFE} h={188} tone={BAD} solid col gap={2} size={44} ghost="prompt?">prompt changes to<M size={70}>appdb-#</M></Later>
  </>;
};
const SendS: React.FC = () => {
  const t = useT(), a = st(18), s = w(18, "Semicolon", 0) - 0.1, o = w(18, "run") + 0.1;
  return <>
    <Head a={a} on={w(18, "input") - 0.1} tone={INK} q="what is psql doing?" size={48}><Ico n="clock" size={58} color="#fff" sw={2} />psql waits for more input</Head>
    <Term y={LOW + 172} h={330} size={32} q={pop(t, a + 0.3, 0.45)} lines={[{ t: a + 0.4, pr: DB, s: "SELECT count(*) FROM orders" }, { t: s, pr: D2, s: ";" }, { t: o, s: " count", c: DIM }, { t: o, s: "-------", c: GR }, { t: o, s: "     2", c: GRN }, { t: o, s: "(1 row)", c: DIM }]} />
    <Later at={w(18, "Meta-commands") - 0.1} x={L} y={LOW + 524} w={SAFE} h={158} tone={META_} solid size={46} ghost="and \ commands?"><M size={52}>\dt</M>meta-commands: no ; needed</Later>
  </>;
};
const PromptS: React.FC = () => {
  const a = st(19), h = w(19, "Hash") - 0.1, g = w(19, "Greater-than") - 0.1;
  return <>
    <Head a={a} on={w(19, "prompt") - 0.1} tone={INK} q="DBA takeaway" size={52}><Ico n="eyeoff" size={58} color="#fff" sw={2} />read your prompt</Head>
    <Later at={h} x={L} y={LOW + 172} w={434} h={510} tone={BAD} col gap={18} size={44} ghost="#"><M size={74}>appdb=#</M><Icon n="flag" size={90} color={K.bad} sw={2.6} />superuser</Later>
    <Later at={g} x={L + 456} y={LOW + 172} w={434} h={510} tone={PROC} col gap={18} size={44} ghost=">"><M size={74}>appdb=&gt;</M><Ico n="user" size={90} color={K.ok} sw={2.2} />normal user</Later>
  </>;
};
const PowerS: React.FC = () => {
  const t = useT(), a = st(20);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={300} q={pop(t, a, 0.45)} tone={BAD} solid col gap={4} size={46}><M size={110}>appdb=#</M>on a hash prompt</Box>
    <Later at={w(20, "నెమ్మదిగా") - 0.1} x={L} y={LOW + 322} w={SAFE} h={170} tone={INK} size={56} ghost="so?"><Ico n="gauge" size={66} color={K.ink} sw={2} />slow down</Later>
    <Later at={w(20, "full") - 0.1} x={L} y={LOW + 512} w={SAFE} h={170} tone={BAD} size={46} ghost="why?"><Ico n="bolt" size={60} color={K.bad} sw={2} />every command: full power</Later>
  </>;
};
const RecapS: React.FC = () => {
  const t = useT();
  const R: [string, string][] = [["\\conninfo", "where am I?"], ["\\l", "databases"], ["\\du", "roles"], ["\\d", "describe"], ["\\x", "expanded"], ["\\q", "quit psql"]];
  return <>{R.map(([c, s], i) => { const h = t > REC_AT[i]; return <Box key={c} x={L} y={LOW + 4 + i * 114} w={SAFE} h={102} r={26} q={pop(t, st(21) + 0.1 + i * 0.06, 0.35)} dashed={!h} tone={h ? (i === 5 ? META_ : INK) : undefined} size={44} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><M size={46}>{h ? c : String(i + 1)}</M><span style={{ marginLeft: "auto" }}>{h ? s : "?"}</span></Box>; })}</>;
};

const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.outro + 0.5) return null;
  const S: [number, React.ReactNode][] = [[2, <WhatS />], [3, <MetaS />], [4, <ConnS />], [5, <HostS />], [6, <UserS />], [7, <ConninfoS />], [8, <ListS />], [9, <RolesS />], [10, <DtS />], [11, <DescS />],
    [12, <ExpS />], [13, <HelpS />], [14, <SyntaxS />], [15, <TimingS />], [16, <EchoS />], [17, <SemiS />], [18, <SendS />], [19, <PromptS />], [20, <PowerS />], [21, <RecapS />]];
  return <World a={T.board} b={T.outro} cam={calm(T.board, ...S.slice(1).map(([i]) => l(i as number)))}><Flow /><Shelf /><Bar />{S.map(([i, n]) => <Stage key={i} a={i === 2 ? T.board : st(i)} b={i === 21 ? T.outro + 1 : st(i + 1)}>{n}</Stage>)}</World>;
};

// ===== 4. Closing card =====
const O = { cf: w(22, "configuration"), fi: w(22, "files"), ab: w(22, "గురించి"), sub: w(22, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.cf)} next={11} title={[{ s: "configuration", at: O.cf }, { s: "files", at: O.fi }]} size={92} parts={[["gauge", "settings", O.fi], ["lock", "access", O.fi + 0.35], ["user", "user map", O.ab]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1100 }, c(w(0, "5") - 0.4, 820, 1000, 0.6, true), c(T.title, 880, 1480), c(w(1, "explore") - 0.4, 640, 1400, 0.6),
  c(w(2, "server") - 0.3, 880, 400, 0.6), c(w(3, "handle") - 0.3, 760, 1320, 0.6), c(w(4, "appdb") - 0.3, 760, 1200, 0.6), c(w(5, "port") - 0.3, 600, 1450, 0.6),
  c(w(6, "Database") - 0.3, 760, 1090, 0.6), c(w(7, "Risky") - 0.3, 820, 1440, 0.6), c(w(8, "plus") - 0.3, 760, 1460, 0.6), c(w(9, "superuser") - 0.3, 300, 1400, 0.6),
  c(w(10, "dt") - 0.3, 760, 900, 0.6), c(w(11, "primary") - 0.3, 760, 1450, 0.6), c(w(12, "column") - 0.3, 700, 1330, 0.6), c(w(13, "question") - 0.3, 760, 900, 0.6),
  c(w(14, "link") - 0.3, 760, 1440, 0.6), c(w(15, "milliseconds") - 0.3, 600, 1430, 0.6), c(w(16, "query") - 0.3, 700, 1200, 0.6), c(w(17, "hash") - 0.3, 760, 1440, 0.6),
  c(w(18, "Meta-commands") - 0.3, 820, 1440, 0.6), c(w(19, "Greater-than") - 0.3, 700, 1300, 0.6), c(w(20, "full") - 0.3, 820, 1420, 0.6),
  c(REC_AT[0] - 0.2, 860, 890, 0.5), c(REC_AT[5] - 0.2, 860, 1460, 0.6), c(T.outro + 0.4, 960, 930), c(w(22, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "5 psql commands" }, { t: T.board, name: "What psql is" }, { t: st(4), name: "Connecting" }, { t: st(7), name: "1. \\conninfo" }, { t: st(8), name: "2. \\l" },
  { t: st(9), name: "3. \\du" }, { t: st(10), name: "4. \\d and \\dt" }, { t: st(12), name: "5. \\x" }, { t: st(13), name: "Built-in help" }, { t: st(15), name: "\\timing and -E" },
  { t: st(17), name: "The missing semicolon" }, { t: st(19), name: "DBA takeaway" }, { t: st(21), name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(st), T.outro), ...clickSfx(cur),
  ...at("pop", ...TILES.map((x) => x.at), w(1, "connect"), w(1, "explore"), w(1, "help"), w(3, "handle"), w(4, "U"), w(4, "D"), w(5, "Unix-domain"), w(5, "port"), w(6, "Database"), w(7, "Risky"), w(8, "plus"),
    w(9, "superuser"), w(9, "attributes"), w(10, "dt"), w(11, "columns"), w(11, "types"), w(11, "nullability"), w(11, "primary"), w(12, "on"), w(14, "syntax"), w(14, "link"), w(15, "milliseconds"), w(16, "query"),
    w(18, "run"), w(18, "Meta-commands"), w(19, "Greater-than"), w(20, "నెమ్మదిగా"), ...REC_AT, O.fi, O.ab),
  ...at("land", w(17, "hash"), w(19, "Hash"), w(20, "full")), ...at("chime", w(7, "Risky"), w(13, "question"), w(22, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 10, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep010: React.FC = () => (
  <StudioFull ep={10} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Outro />
  </StudioFull>
);
