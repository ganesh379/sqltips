// Telugu Episode 8: tables, rows, pages and tuples. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: the table file as a row of 8 kB pages, and below it one page opened up
// (header, line pointers, free space, tuples, special space). It fills up part by part, the pointers and the
// tuples grow towards each other, and later the map shows the TOAST case and the page count.
// Blue = page structure (pages, header, line pointers, ctid page). Orange = tuples, row data, ctid item.
// Green = free space and the right way (primary key). Ink = commands and the special space. Red = mistakes.
import React from "react";
import words from "../../../youtube/ep008/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, io, mix, p, pop, typingSfx, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";
import { BAD, Box, Closing, DATA as PG, INK, Later, PROC as OK, Stage, TitlePage, WAL as TU, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, term: l(12) - 0.25, mis: l(19) - 0.25, recap: l(22) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;

// ===== 1. Hook: one big blob splits into a stack of pages =====
const H = { tb: w(0, "table"), lump: w(0, "ముద్ద"), no: w(0, "కాదు"), pages: w(0, "pages"), stack: w(0, "stack") };
const Hook: React.FC = () => {
  const t = useT(), split = t > H.pages - 0.1, no = t > H.no - 0.05;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2.2)} from="none">
      <Te x={L} y={TOP - 30} size={112} weight={800} color={t > H.tb - 0.1 ? K.ink : "#b4bac4"}>మీ table ఒక</Te>
      <Te x={L} y={TOP + 130} size={112} weight={800} color={t > H.lump - 0.1 ? K.ink : "#b4bac4"}>పెద్ద <span style={{ color: no ? K.bad : undefined, textDecoration: no ? "line-through" : "none" }}>ముద్ద</span> కాదు.</Te>
      <Te x={L} y={TOP + 300} size={104} weight={800} color={split ? K.page : "#d5d9df"}>pages యొక్క stack</Te>
      {!split ? <Box x={L} y={862} w={SAFE} h={640} r={120} q={pop(t, 0.05, 0.4)} tone={INK} col gap={14} size={64} style={{ transform: `scale(${1 + 0.02 * Math.sin(t * 5)})` }}><Ico n="table" size={120} sw={1.8} /><span style={{ fontFamily: MONO }}>orders</span><span style={{ fontSize: 40, fontWeight: 650, color: K.sub }}>one big blob?</span></Box> : null}
      {split ? Array.from({ length: 6 }, (_, i) => <Box key={i} x={L + (i % 3) * 300} y={862 + Math.floor(i / 3) * 326} w={290} h={310} tone={PG} solid={i === 0 && t > H.stack} col gap={8} size={54} mono q={pop(t, H.pages - 0.1 + i * 0.08, 0.4)}><Ico n="file" size={84} color={i === 0 && t > H.stack ? "#fff" : K.page} sw={2} />page {i}</Box>) : null}
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT(), d = w(1, "store");
  const C: [string, string, typeof PG][] = [["table", "rows", INK], ["file", "pages", PG], ["bars", "tuples", TU]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), d)} ep={8} phase="FOUNDATIONS" title={["Tables, rows,", "pages, tuples"]} size={116} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone], i) => <Later key={n} at={d + i * 0.3} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={48} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== the map (top zone, screen pixels): the table file as pages, and one page opened up =====
type Seg = "hdr" | "lp" | "free" | "tup" | "sp";
type MapAt = { file: number; tiles: number; bar: number } & Record<Seg, number>;
type Fx = { grow?: number; hot?: number[]; any?: number; full?: number };
const TX = (i: number) => 252 + i * 128;
const SEGS: [Seg, string, string, typeof PG][] = [["hdr", "header", "24 B", PG], ["lp", "pointers", "4 B each", PG], ["free", "free", "space", OK], ["tup", "tuples", "row data", TU], ["sp", "special", "space", INK]];
const Map_: React.FC<{ at: MapAt; hot?: string; fx?: Fx }> = ({ at, hot = "", fx = {} }) => {
  const t = useT(), H_ = (id: string) => hot.split(" ").includes(id), up = (x: number) => t > x;
  const q = (x: number) => (up(x) ? mix(0.6, 1, pop(t, x, 0.45)) : 1);
  const g = fx.grow !== undefined ? io(t, fx.grow, 1.6) : 0;
  const wd: Record<Seg, number> = { hdr: 120, lp: 190 + 70 * g, free: 260 - 140 * g, tup: 300 + 70 * g, sp: 130 };
  let x0 = L; const xs: Record<string, number> = {}; SEGS.forEach(([id]) => { xs[id] = x0; x0 += wd[id]; });
  const arrows = fx.grow !== undefined && t > fx.grow;
  return <>
    <Later at={at.file} x={L} y={TOP} w={196} h={110} r={26} tone={INK} solid={H_("file")} col gap={0} size={36} mono q={q(at.file)} ghost="on disk?"><Ico n="table" size={46} color={H_("file") ? "#fff" : K.ink} sw={2.1} />orders</Later>
    {Array.from({ length: 6 }, (_, i) => { const a = at.tiles + i * 0.1, h = (fx.hot ?? []).includes(i) || (fx.full !== undefined && t > fx.full + i * 0.1);
      return <Later key={i} at={a} x={TX(i)} y={TOP} w={120} h={110} r={24} tone={PG} solid={h} col gap={0} size={46} mono q={q(a)} ghost="?">{i}<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>8 kB</span></Later>; })}
    {fx.any !== undefined && t > fx.any ? <Abs x={TX(3) + 62} y={TOP - 18} w={86} h={50} style={{ borderRadius: 99, background: K.wal, color: "#fff", fontFamily: SANS, fontSize: 31, fontWeight: 760, lineHeight: "50px", textAlign: "center", transform: `scale(${mix(0.4, 1, pop(t, fx.any, 0.45))})` }}>row</Abs> : null}
    <Txt x={L} y={436} size={34} weight={720} color={K.sub} o={p(t, at.bar, 0.3)}>inside one page</Txt>
    <Txt x={700} y={436} size={34} weight={720} color={K.sub} o={p(t, at.bar, 0.3)}>usually 8 kB</Txt>
    {SEGS.map(([id, a, b, tone]) => <Later key={id} at={at[id]} x={xs[id]} y={490} w={wd[id] - 6} h={170} r={20} tone={tone} solid={H_(id)} col gap={0} size={wd[id] < 140 ? 31 : 34} q={q(at[id])} ghost="?" style={{ lineHeight: 1.3 }}>{a}<span style={{ fontSize: 31, fontWeight: 650, opacity: 0.85 }}>{b}</span></Later>)}
    {arrows ? <>
      <Wire pts={[[xs.lp + 30, 712], [xs.free + 40, 712]]} draw={p(t, fx.grow!, 0.5)} color={K.page} w={9} arrow />
      <Txt x={xs.lp + 10} y={736} size={32} weight={720} color={K.page} o={p(t, fx.grow!, 0.4)}>from the start</Txt>
      <Wire pts={[[xs.sp - 30, 712], [xs.tup - 40, 712]]} draw={p(t, fx.grow! + 0.6, 0.5)} color={K.wal} w={9} arrow />
      <Txt x={xs.tup + 60} y={736} size={32} weight={720} color={K.wal} o={p(t, fx.grow! + 0.6, 0.4)}>from the end</Txt>
    </> : null}
  </>;
};
const DONE = 0.01;
const ALL: MapAt = { file: DONE, tiles: DONE, bar: DONE, hdr: DONE, lp: DONE, free: DONE, tup: DONE, sp: DONE };

// ===== 3. Board: logical vs physical, pages, the five parts of a page, the tuple header =====
const B = {
  rows: w(2, "rows") - 0.1, cols: w(2, "columns") - 0.1, logical: w(2, "logical") - 0.1,
  disk: w(3, "Disk") - 0.1, tb: w(3, "table") - 0.1, ix: w(3, "index") - 0.1, size: w(3, "size") - 0.1, pages: w(3, "pages") - 0.1, kb: w(3, "8") - 0.1,
  eq: w(4, "సమానమే") - 0.2, row: w(4, "Row") - 0.1, any: w(4, "అయినా") - 0.1,
  tuple: w(5, "tuple", 0) - 0.1, upd: w(5, "UPDATE") - 0.1, nw: w(5, "కొత్త") - 0.1, wr: w(5, "రాస్తుంది") - 0.1,
  five: w(6, "5") - 0.1, b24: w(6, "24") - 0.1, ptr: w(6, "pointers") - 0.1,
  lp: w(7, "line") - 0.1, b4: w(7, "4") - 0.1, lpt: w(7, "tuples") - 0.1, show: w(7, "చూపిస్తాయి") - 0.2,
  grow: w(8, "Pointers") - 0.1, start: w(8, "మొదటి") - 0.1, end: w(8, "చివరి") - 0.1,
  sp: w(9, "special") - 0.1, idx: w(9, "Indexes") - 0.1, empty: w(9, "ఖాళీ") - 0.2,
  hdr: w(10, "header") - 0.1, b23: w(10, "23") - 0.1, xmin: w(11, "xmin") - 0.1, xmax: w(11, "xmax") - 0.1,
};
const BOARD: MapAt = { file: B.tb, tiles: B.pages, bar: B.five, hdr: B.five, lp: B.five + 0.15, free: B.five + 0.3, tup: B.five + 0.45, sp: B.five + 0.6 };
const LogicalS: React.FC = () => {
  const t = useT(), a = T.board + 0.1, lg = t > B.logical, cl = t > B.cols;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!lg} tone={lg ? INK : undefined} solid={lg} size={48}>{lg ? <><Ico n="table" size={62} color="#fff" sw={2} />logical view: what SQL shows</> : "how SQL shows a table"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} icon="table" title="orders" size={44} right={<Pill s="rows, columns" bg={K.ink} show={pop(t, B.cols, 0.4)} />}>
      {["id", "item"].map((s, i) => <Abs key={s} x={26 + i * 426} y={104} w={410} h={80} style={{ borderRadius: 20, background: cl ? K.ink : K.soft, color: cl ? "#fff" : K.ink, fontFamily: MONO, fontSize: 40, fontWeight: 700, lineHeight: "80px", textAlign: "center" }}>{s}</Abs>)}
      {[1, 2, 3].map((n, r) => <React.Fragment key={n}>{[String(n), "book"].map((s, i) => <Abs key={s} x={26 + i * 426} y={196 + r * 96} w={410} h={84} style={{ borderRadius: 20, border: `4px solid ${t > B.rows + r * 0.12 ? K.line : "transparent"}`, background: "#fff", fontFamily: MONO, fontSize: 40, fontWeight: 650, lineHeight: "76px", textAlign: "center", opacity: p(t, B.rows + r * 0.12, 0.3) }}>{s}</Abs>)}</React.Fragment>)}
    </Panel>
  </>;
};
const DiskS: React.FC = () => {
  const t = useT(), a = st(3), on = t > B.pages, kb = t > B.kb;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!on} tone={on ? PG : undefined} solid={on} size={50}>{on ? <><Ico n="file" size={62} color="#fff" sw={2} />on disk: pages, one after another</> : "and on disk?"}</Box>
    <Later at={B.tb} x={L} y={LOW + 172} w={434} h={190} tone={PG} col gap={6} size={48} ghost="?"><Ico n="table" size={70} color={K.page} sw={2} />every table</Later>
    <Later at={B.ix} x={L + 456} y={LOW + 172} w={434} h={190} tone={PG} col gap={6} size={48} ghost="?"><Ico n="index" size={70} color={K.page} sw={2} />every index</Later>
    <Later at={B.size} x={L} y={LOW + 384} w={SAFE} h={298} tone={PG} solid={kb} col gap={4} size={kb ? 120 : 64} mono={kb} ghost="how big?">{kb ? "8 kB" : "same size"}<span style={{ fontFamily: SANS, fontSize: 40, fontWeight: 650 }}>{kb ? "each page, usually" : "every page"}</span></Later>
  </>;
};
const AnyS: React.FC = () => {
  const t = useT(), a = st(4), eq = t > B.eq, k = Math.floor(Math.max(0, t - B.row) * 2.2) % 6;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!eq} tone={eq ? PG : undefined} solid={eq} size={54}>{eq ? <><Icon n="check" size={62} color="#fff" sw={3} />all pages are equal</> : "are some pages special?"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} dashed={t < B.row} icon="file" title={t > B.row ? "a row can go into any page" : "where does a row go?"} size={42} tone={t > B.row ? K.wal : K.ink}>
      {Array.from({ length: 6 }, (_, i) => { const ok = t > B.any + i * 0.1; return <React.Fragment key={i}>
        <Box x={22 + i * 142} y={110} w={130} h={170} r={24} tone={PG} solid={t > B.row && k === i} mono size={48} col gap={0}>{i}<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>page</span></Box>
        <Box x={22 + i * 142} y={300} w={130} h={130} r={24} dashed={!ok} tone={ok ? OK : undefined} size={40} q={1}>{ok ? <Icon n="check" size={64} color={K.ok} sw={3.2} /> : "?"}</Box>
      </React.Fragment>; })}
    </Panel>
  </>;
};
const TupleS: React.FC = () => {
  const t = useT(), a = st(5), on = t > B.tuple;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!on} tone={on ? TU : undefined} solid={on} size={48}>{on ? <><Ico n="bars" size={62} color="#fff" sw={2} />row version in a page = tuple</> : "a row inside a page?"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} dashed={t < B.upd} icon="pen" title="UPDATE" size={44} tone={t > B.upd ? K.wal : K.ink}>
      <Later at={B.upd} x={22} y={110} w={380} h={200} tone={INK} col gap={6} size={42} ghost="?">old tuple<span style={{ fontFamily: MONO, fontSize: 38, color: K.sub }}>2 | book</span></Later>
      <Wire pts={[[412, 210], [470, 210]]} draw={p(t, B.nw, 0.3)} color={K.wal} w={10} arrow />
      <Later at={B.nw} x={482} y={110} w={380} h={200} tone={TU} solid col gap={6} size={42} ghost="?">new tuple<span style={{ fontFamily: MONO, fontSize: 38 }}>2 | pen</span></Later>
      <Later at={B.wr} x={22} y={330} w={840} h={150} tone={TU} size={44} ghost="every time?"><Ico n="pen" size={54} color={K.wal} sw={2} />every UPDATE writes a new tuple</Later>
    </Panel>
  </>;
};
const PartsS: React.FC = () => {
  const t = useT(), a = st(6), on = t > B.five;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!on} tone={on ? PG : undefined} solid={on} size={54}>{on ? <><Ico n="file" size={62} color="#fff" sw={2} />every page: 5 parts</> : "inside one page?"}</Box>
    <Later at={B.b24} x={L} y={LOW + 172} w={SAFE} h={290} tone={PG} solid col gap={4} size={50} ghost="part 1?"><span>1. page header</span><span style={{ fontFamily: MONO, fontSize: 110 }}>24 bytes</span></Later>
    <Later at={B.ptr} x={L} y={LOW + 484} w={434} h={198} tone={PG} col gap={4} size={46} mono ghost="?">pd_lower<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, color: K.ink }}>free space starts</span></Later>
    <Later at={B.ptr + 0.3} x={L + 456} y={LOW + 484} w={434} h={198} tone={PG} col gap={4} size={46} mono ghost="?">pd_upper<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, color: K.ink }}>free space ends</span></Later>
  </>;
};
const LpS: React.FC = () => {
  const t = useT(), a = st(7), on = t > B.b4;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.lp} tone={t > B.lp ? PG : undefined} solid={t > B.lp} size={52}>{on ? <>2. line pointers: 4 bytes each</> : t > B.lp ? "2. line pointers" : "part 2?"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} dashed={t < B.lpt} icon="link" title={t > B.lpt ? "each one points to a tuple" : "what do they do?"} size={42} tone={t > B.lpt ? K.page : K.ink}>
      {[1, 2, 3].map((n, i) => <React.Fragment key={n}>
        <Box x={22} y={104 + i * 130} w={270} h={110} r={24} tone={PG} solid mono size={42} q={pop(t, a + 0.3 + i * 0.12, 0.4)}>lp {n}</Box>
        <Wire pts={[[300, 159 + i * 130], [586, 159 + i * 130]]} draw={p(t, B.show - 0.3 + i * 0.12, 0.4)} color={K.page} w={9} arrow />
        <Later at={B.lpt + i * 0.12} x={592} y={104 + i * 130} w={270} h={110} r={24} tone={TU} mono size={40} ghost="?">tuple {n}</Later>
      </React.Fragment>)}
    </Panel>
  </>;
};
const GrowS: React.FC = () => {
  const t = useT(), a = st(8);
  return <>
    <Later at={B.start} x={L} y={LOW} w={SAFE} h={210} tone={PG} col gap={6} size={52} q={pop(t, a, 0.45)} ghost="pointers?"><span style={{ display: "flex", alignItems: "center", gap: 16 }}><Ico n="link" size={58} color={K.page} sw={2} />line pointers →</span><span style={{ fontSize: 38, fontWeight: 650, color: K.ink }}>grow from the start of free space</span></Later>
    <Later at={B.end} x={L} y={LOW + 232} w={SAFE} h={210} tone={TU} col gap={6} size={52} ghost="new tuples?"><span style={{ display: "flex", alignItems: "center", gap: 16 }}><Ico n="bars" size={58} color={K.wal} sw={2} />← new tuples</span><span style={{ fontSize: 38, fontWeight: 650, color: K.ink }}>added from the end of the page</span></Later>
    <Later at={B.end + 0.7} x={L} y={LOW + 464} w={SAFE} h={218} tone={OK} col gap={6} size={50} ghost="and in between?"><span>free space in the middle</span><span style={{ fontSize: 38, fontWeight: 650, color: K.ink }}>gets smaller from both sides</span></Later>
  </>;
};
const SpecialS: React.FC = () => {
  const t = useT(), a = st(9), on = t > B.sp;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!on} tone={on ? INK : undefined} solid={on} size={54}>{on ? "5. special space: the last part" : "the last part?"}</Box>
    <Later at={B.idx} x={L} y={LOW + 172} w={SAFE} h={240} tone={INK} col gap={8} size={56} ghost="who uses it?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Ico n="index" size={66} sw={2} />indexes</span><span style={{ fontSize: 38, fontWeight: 650, color: K.sub }}>use the special space</span></Later>
    <Later at={B.empty} x={L} y={LOW + 434} w={SAFE} h={248} tone={OK} col gap={8} size={56} ghost="and tables?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Ico n="table" size={66} color={K.ok} sw={2} />ordinary tables</span><span style={{ fontSize: 40, fontWeight: 650, color: K.ink }}>empty, 0 bytes</span></Later>
  </>;
};
const TupHdrS: React.FC = () => {
  const t = useT(), a = st(10);
  return <>
    <Panel y={LOW} h={300} q={p(t, a, 0.5)} icon="bars" title="one tuple" size={44} tone={K.wal}>
      <Later at={B.hdr} x={22} y={104} w={360} h={170} tone={PG} solid col gap={2} size={44} ghost="?">tuple header<span style={{ fontFamily: MONO, fontSize: 52, opacity: t > B.b23 ? 1 : 0.2 }}>23 bytes</span></Later>
      <Later at={B.hdr + 0.4} x={396} y={104} w={466} h={170} tone={TU} col gap={2} size={44} ghost="?">column data<span style={{ fontFamily: MONO, fontSize: 40, color: K.ink }}>2 | book</span></Later>
    </Panel>
    <Txt x={L + 10} y={LOW + 312} size={31} weight={650} color={K.sub} o={p(t, B.b23, 0.3)}>on most machines</Txt>
    <Later at={B.xmin} x={L} y={LOW + 364} w={434} h={318} tone={OK} col gap={6} size={44} ghost="inside?"><span style={{ fontFamily: MONO, fontSize: 76 }}>xmin</span>inserted by<span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>this transaction</span></Later>
    <Later at={B.xmax} x={L + 456} y={LOW + 364} w={434} h={318} tone={BAD} col gap={6} size={44} ghost="?"><span style={{ fontFamily: MONO, fontSize: 76 }}>xmax</span>deleted by<span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>this transaction</span></Later>
  </>;
};
const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.term + 0.5) return null;
  const hot = t < st(3) ? "" : t < st(6) ? (t > B.tb && t < B.pages ? "file" : "") : t < st(7) ? (t > B.b24 ? "hdr" : "") : t < st(8) ? "lp" : t < st(9) ? "lp tup" : t < st(10) ? "sp" : "tup";
  const S: [number, number, React.ReactNode][] = [[2, 3, <LogicalS />], [3, 4, <DiskS />], [4, 5, <AnyS />], [5, 6, <TupleS />], [6, 7, <PartsS />], [7, 8, <LpS />], [8, 9, <GrowS />], [9, 10, <SpecialS />], [10, 12, <TupHdrS />]];
  return <World a={T.board} b={T.term} cam={calm(T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map(l))}><Map_ at={BOARD} hot={hot} fx={{ grow: B.grow, any: t < st(5) ? B.row : undefined }} />{S.map(([a, b, n]) => <Stage key={a} a={a === 2 ? T.board : st(a)} b={b === 12 ? T.term + 1 : st(b)}>{n}</Stage>)}</World>;
};

// ===== 4. On a real server: local PostgreSQL 16 test server (2026-12-22, youtube/ep008/terminal.txt) =====
const DB = "appdb=# ", D2 = "appdb-# ";
const Q = {
  sz: w(12, "8192") - 0.1, ctid: w(13, "ctid") - 0.1, phys: w(13, "physical") - 0.1, pg: w(13, "page", 0) - 0.1, it: w(13, "item", 0) - 0.1, r1: w(13, "Row", 1) - 0.1,
  k: w(14, "1000") - 0.1, rs: w(14, "pg_relation_size") - 0.2, six: w(14, "6") - 0.1,
  r1000: w(15, "వెయ్యి") - 0.1, p5: w(15, "ఐదు", 0) - 0.1, i75: w(15, "డెబ్భై") - 0.1,
  pi: w(16, "pageinspect") - 0.2, t1: w(16, "8152") - 0.1, end: w(16, "చివర్లో") - 0.1, next: w(16, "తర్వాతి") - 0.1, back: w(16, "నిండుతుంది") - 0.3,
  cnt: w(17, "185") - 0.1, upd: w(18, "update") - 0.3, from: w(18, "2", 1) - 0.4, to: w(18, "76") - 0.2, chg: w(18, "మారింది") - 0.1,
};
const termPages: TermPage[] = [
  { from: T.term, to: st(13), lines: [{ t: T.term + 0.5, pr: DB, s: "SHOW block_size;", cps: 20 }, { t: Q.sz - 0.5, k: "out", s: " block_size" }, { t: Q.sz - 0.45, k: "out", s: "------------" }, { t: Q.sz - 0.4, k: "out", s: " 8192" }, { t: Q.sz - 0.35, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.sz, line: 3, col: 1, len: 4, color: K.page }] },
  { from: st(13), to: st(14), lines: [{ t: st(13) + 0.1, pr: DB, s: "SELECT ctid, id FROM orders", cps: 30 }, { t: st(13) + 1.1, pr: D2, s: "  WHERE id <= 3;", cps: 26 },
    { t: Q.pg - 0.5, k: "out", s: " ctid  | id" }, { t: Q.pg - 0.45, k: "out", s: "-------+----" }, { t: Q.pg - 0.4, k: "out", s: " (0,1) |  1" }, { t: Q.pg - 0.35, k: "out", s: " (0,2) |  2" }, { t: Q.pg - 0.3, k: "out", s: " (0,3) |  3" }, { t: Q.pg - 0.25, k: "out", s: "(3 rows)" }],
    marks: [{ t: Q.r1, line: 4, col: 1, len: 5, color: K.page }] },
  { from: st(14), to: st(15) - 0.3, lines: [{ t: st(14) + 0.1, pr: DB, s: "SELECT pg_relation_size(", cps: 30 }, { t: st(14) + 1.0, pr: D2, s: "  'orders') / 8192 AS pages;", cps: 34 },
    { t: Q.six - 0.5, k: "out", s: " pages" }, { t: Q.six - 0.45, k: "out", s: "-------" }, { t: Q.six - 0.4, k: "out", s: "     6" }, { t: Q.six - 0.35, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.six, line: 4, col: 5, len: 1, color: K.page }] },
  { from: st(15) - 0.3, to: st(16), lines: [{ t: st(15) - 0.2, pr: DB, s: "SELECT ctid, id FROM orders", cps: 40 }, { t: st(15) + 0.5, pr: D2, s: "  WHERE id = 1000;", cps: 36 },
    { t: Q.p5 - 0.3, k: "out", s: "  ctid  |  id" }, { t: Q.p5 - 0.25, k: "out", s: "--------+------" }, { t: Q.p5 - 0.2, k: "out", s: " (5,75) | 1000" }, { t: Q.p5 - 0.15, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.i75, line: 4, col: 1, len: 6, color: K.wal }] },
  { from: st(16), to: st(17) - 0.3, lines: [{ t: st(16) + 0.1, pr: DB, s: "SELECT lp, lp_off, lp_len", cps: 30 }, { t: st(16) + 1.0, pr: D2, s: "  FROM heap_page_items(", cps: 30 }, { t: st(16) + 1.8, pr: D2, s: "  get_raw_page('orders', 0))", cps: 34 }, { t: st(16) + 2.7, pr: D2, s: "  WHERE lp <= 3;", cps: 30 },
    { t: Q.t1 - 0.5, k: "out", s: " lp | lp_off | lp_len" }, { t: Q.t1 - 0.45, k: "out", s: "----+--------+--------" }, { t: Q.t1 - 0.4, k: "out", s: "  1 |   8152 |     33" }, { t: Q.next, k: "out", s: "  2 |   8112 |     33" }, { t: Q.next + 0.3, k: "out", s: "  3 |   8072 |     33" }],
    marks: [{ t: Q.t1, line: 6, col: 8, len: 4, color: K.wal }, { t: Q.next + 0.6, line: 7, col: 8, len: 4, color: K.wal }, { t: Q.next + 0.9, line: 8, col: 8, len: 4, color: K.wal }] },
  { from: st(17) - 0.3, to: st(18) - 0.2, lines: [{ t: st(17) - 0.25, pr: DB, s: "SELECT count(*) FROM heap_page_items(", cps: 60 }, { t: st(17) + 0.4, pr: D2, s: "  get_raw_page('orders', 0));", cps: 60 },
    { t: Q.cnt - 0.35, k: "out", s: " count" }, { t: Q.cnt - 0.3, k: "out", s: "-------" }, { t: Q.cnt - 0.25, k: "out", s: "   185" }, { t: Q.cnt - 0.2, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.cnt, line: 4, col: 3, len: 3, color: K.wal }] },
  { from: st(18) - 0.2, to: 999, lines: [{ t: st(18) - 0.15, pr: DB, s: "UPDATE orders SET item = 'pen'", cps: 40 }, { t: st(18) + 0.65, pr: D2, s: "  WHERE id = 2;", cps: 36 }, { t: Q.upd + 0.5, k: "out", s: "UPDATE 1" },
    { t: Q.upd + 0.7, pr: DB, s: "SELECT ctid, id FROM orders", cps: 40 }, { t: Q.upd + 1.5, pr: D2, s: "  WHERE id = 2;", cps: 36 },
    { t: Q.from - 0.2, k: "out", s: "  ctid  | id" }, { t: Q.from - 0.15, k: "out", s: "--------+----" }, { t: Q.from - 0.1, k: "out", s: " (5,76) |  2" }],
    marks: [{ t: Q.to, line: 7, col: 1, len: 6, color: K.wal }] },
];
const Tiles: React.FC<{ y: number; at: number; hot?: number; h?: number }> = ({ y, at, hot, h = 200 }) => {
  const t = useT();
  return <>{Array.from({ length: 6 }, (_, i) => <Box key={i} x={L + i * 150} y={y} w={140} h={h} r={26} tone={PG} solid={hot === i} col gap={2} mono size={52} q={pop(t, at + i * 0.15, 0.4)}>{i}<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>page</span></Box>)}</>;
};
const SizeS: React.FC = () => {
  const t = useT(), a = T.term;
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a + 0.2, 0.45)} dashed={t < a + 0.8} tone={t > a + 0.8 ? INK : undefined} solid={t > a + 0.8} size={50}>{t > a + 0.8 ? <><span style={{ fontFamily: MONO }}>block_size</span>= the page size</> : "how big is one page?"}</Box>
    <Later at={Q.sz} x={L} y={1042} w={SAFE} h={280} tone={PG} solid mono col gap={0} size={130} ghost="?">8192<span style={{ fontFamily: SANS, fontSize: 40, fontWeight: 650 }}>bytes in one page</span></Later>
    <Later at={Q.sz + 0.5} x={L} y={1344} w={SAFE} h={158} tone={PG} mono size={60} ghost="in kB?">8 × 1024 = 8 kB</Later>
  </>;
};
const CtidS: React.FC = () => {
  const t = useT(), a = st(13), on = t > Q.phys;
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={!on} tone={on ? INK : undefined} solid={on} size={50}>{on ? <><span style={{ fontFamily: MONO }}>ctid</span>= physical address</> : <span style={{ fontFamily: MONO }}>ctid?</span>}</Box>
    <Later at={Q.pg} x={L} y={1042} w={434} h={250} tone={PG} col gap={6} size={54} ghost="1"><Ico n="file" size={74} color={K.page} sw={2} />page<span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>which page</span></Later>
    <Later at={Q.it} x={L + 456} y={1042} w={434} h={250} tone={TU} col gap={6} size={54} ghost="2"><Ico n="bars" size={74} color={K.wal} sw={2} />item<span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>which slot in it</span></Later>
    <Later at={Q.r1} x={L} y={1314} w={SAFE} h={188} tone={INK} solid size={60} ghost="row 1?">row 1 =<span style={{ fontFamily: MONO, fontSize: 76 }}>(0,1)</span></Later>
  </>;
};
const PagesS: React.FC = () => {
  const t = useT(), a = st(14);
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < Q.k} tone={t > Q.k ? TU : undefined} solid={t > Q.k} size={54}>{t > Q.k ? <><Ico n="bars" size={62} color="#fff" sw={2} />1,000 small rows</> : "load some rows"}</Box>
    <Tiles y={1042} at={Q.rs} />
    <Later at={Q.six} x={L} y={1264} w={SAFE} h={238} tone={PG} solid col gap={4} size={64} mono ghost="how many pages?">size / 8192 = 6<span style={{ fontFamily: SANS, fontSize: 40, fontWeight: 650 }}>6 pages for 1,000 rows</span></Later>
  </>;
};
const LastS: React.FC = () => {
  const t = useT(), a = st(15) - 0.3;
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} tone={INK} size={52}>where is row 1000?</Box>
    <Tiles y={1042} at={a} hot={t > Q.p5 ? 5 : undefined} />
    <Later at={Q.i75} x={L} y={1264} w={SAFE} h={238} tone={TU} solid col gap={4} size={46} ghost="?"><span style={{ fontFamily: MONO, fontSize: 90 }}>(5,75)</span>page 5, item 75</Later>
  </>;
};
const OffS: React.FC = () => {
  const t = useT(), a = st(16), bw = 150;
  const TP: [string, string, number][] = [["1", "8152", Q.t1], ["2", "8112", Q.next], ["3", "8072", Q.next + 0.3]];
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < Q.pi + 0.6} tone={t > Q.pi + 0.6 ? INK : undefined} solid={t > Q.pi + 0.6} size={50}>{t > Q.pi + 0.6 ? <><span style={{ fontFamily: MONO }}>pageinspect</span>: inside page 0</> : "look inside a page"}</Box>
    <Panel y={1042} h={460} q={p(t, a + 0.15, 0.5)} icon="file" title="page 0, byte by byte" size={42} tone={K.page}>
      <Abs x={22} y={120} w={840} h={170} style={{ borderRadius: 20, border: `4px solid ${K.line}`, background: K.okBg }} />
      <Box x={22} y={120} w={110} h={170} r={20} tone={PG} solid size={31} col gap={0}>header<span>+ lp</span></Box>
      {TP.map(([n, off, at], i) => <Later key={n} at={at} x={862 - (i + 1) * bw} y={120} w={bw - 6} h={170} r={20} tone={TU} solid col gap={2} size={40} mono ghost="?">{n}<span style={{ fontSize: 31 }}>{off}</span></Later>)}
      <Txt x={26} y={306} size={34} weight={700} mono color={K.sub}>0</Txt>
      <Txt x={770} y={306} size={34} weight={700} mono color={K.sub}>8192</Txt>
      <Wire pts={[[400, 400], [200, 400]]} draw={p(t, Q.back, 0.5)} color={K.wal} w={10} arrow />
      <Txt x={420} y={374} size={38} weight={720} color={K.wal} o={p(t, Q.back, 0.4)}>filled backwards</Txt>
      <Txt x={560} y={306} size={34} weight={700} color={K.wal} o={p(t, Q.end, 0.3)}>the end →</Txt>
    </Panel>
  </>;
};
const CountS: React.FC = () => {
  const t = useT(), a = st(17) - 0.3;
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} tone={INK} size={52}>how many tuples in page 0?</Box>
    <Later at={Q.cnt} x={L} y={1042} w={SAFE} h={460} tone={TU} solid col gap={0} size={46} ghost="?"><span style={{ fontFamily: MONO, fontSize: 220, lineHeight: 1.1 }}>185</span>tuples in page 0</Later>
  </>;
};
const MoveS: React.FC = () => {
  const t = useT(), a = st(18) - 0.2;
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < Q.upd} tone={t > Q.upd ? TU : undefined} solid={t > Q.upd} size={52}>{t > Q.upd ? <><Ico n="pen" size={60} color="#fff" sw={2} />UPDATE row 2</> : "change one row"}</Box>
    <Later at={Q.from} x={L} y={1042} w={380} h={300} tone={INK} col gap={6} size={40} ghost="before?">before<span style={{ fontFamily: MONO, fontSize: 80 }}>(0,2)</span></Later>
    <Wire pts={[[434, 1192], [536, 1192]]} draw={p(t, Q.to - 0.3, 0.4)} color={K.wal} w={11} arrow />
    <Later at={Q.to} x={550} y={1042} w={380} h={300} tone={TU} solid col gap={6} size={40} ghost="after?">after<span style={{ fontFamily: MONO, fontSize: 80 }}>(5,76)</span></Later>
    <Later at={Q.chg} x={L} y={1364} w={SAFE} h={138} tone={TU} size={46} ghost="?">new tuple, new address</Later>
  </>;
};
const TermScene: React.FC = () => {
  const S: [number, number, React.ReactNode][] = [[12, 13, <SizeS />], [13, 14, <CtidS />], [14, 15, <PagesS />], [15, 16, <LastS />], [16, 17, <OffS />], [17, 18, <CountS />], [18, 19, <MoveS />]];
  return (
    <World a={T.term} b={T.mis} cam={calm(T.term, ...[13, 14, 15, 16, 17, 18].map(l))} from="right">
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0", fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' }}><Term x={0} y={0} w={940} h={524} title="psql: appdb (PostgreSQL 16 test server)" pages={termPages} /></Abs>
      {S.map(([a, b, n]) => <Stage key={a} a={a === 12 ? T.term : a === 15 || a === 17 ? st(a) - 0.3 : st(a)} b={b === 19 ? T.mis + 1 : b === 15 || b === 17 ? st(b) - 0.3 : st(b)}>{n}</Stage>)}
    </World>
  );
};

// ===== 5. Mistake, TOAST, DBA takeaway =====
const M = { bad: w(19, "తప్పు") - 0.1, upd: w(19, "UPDATE") - 0.1, vf: w(19, "VACUUM") - 0.1, chg: w(19, "మారుతుంది") - 0.1, pk: w(19, "Primary") - 0.1,
  span: w(20, "ఉండలేదు") - 0.1, toast: w(20, "TOAST") - 0.1, comp: w(20, "compress") - 0.1, out: w(20, "వేరే") - 0.1,
  full: w(21, "పూర్తి") - 0.1, size: w(21, "Size") - 0.1, cnt: w(21, "లెక్క") - 0.2 };
const CtidBadS: React.FC = () => {
  const t = useT(), a = st(19), on = t > M.bad;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!on} tone={on ? BAD : undefined} solid={on} size={50}>{on ? <><Icon n="x" size={62} color="#fff" sw={3.2} />mistake: ctid as a row ID</> : "a common mistake"}</Box>
    <Later at={M.upd} x={L} y={LOW + 172} w={434} h={180} tone={BAD} mono size={52} ghost="?">UPDATE</Later>
    <Later at={M.vf} x={L + 456} y={LOW + 172} w={434} h={180} tone={BAD} mono size={52} ghost="?">VACUUM FULL</Later>
    <Later at={M.chg} x={L} y={LOW + 374} w={SAFE} h={120} tone={BAD} size={50} ghost="then?">→ the ctid changes</Later>
    <Later at={M.pk} x={L} y={LOW + 516} w={SAFE} h={166} tone={OK} solid size={56} ghost="so?"><Icon n="check" size={66} color="#fff" sw={3.2} />use a primary key</Later>
  </>;
};
const ToastS: React.FC = () => {
  const t = useT(), a = st(20), on = t > M.span;
  return <>
    <Panel y={LOW} h={300} q={p(t, a, 0.5)} icon="file" title={on ? "a tuple can't span pages" : "a very wide row?"} size={42} tone={on ? K.bad : K.ink}>
      {[0, 1].map((i) => <Box key={i} x={22 + i * 430} y={104} w={410} h={170} r={24} tone={PG} size={40} mono style={{ alignItems: "flex-start", paddingTop: 14 }}>page {i + 1}</Box>)}
      <Abs x={250} y={192} w={380} h={70} style={{ borderRadius: 18, background: K.wal, opacity: p(t, a + 0.4, 0.4), color: "#fff", fontFamily: SANS, fontSize: 34, fontWeight: 740, lineHeight: "70px", textAlign: "center" }}>one wide tuple</Abs>
      {on ? <Abs x={406} y={106} w={72} h={72} style={{ borderRadius: 99, background: K.bad, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mix(0.4, 1, pop(t, M.span, 0.45))})` }}><Icon n="x" size={56} color="#fff" sw={3.4} /></Abs> : null}
    </Panel>
    <Later at={M.toast} x={L} y={LOW + 322} w={SAFE} h={150} tone={TU} solid size={52} ghost="row over about 2 kB?">row over ~2 kB →<span style={{ fontFamily: MONO }}>TOAST</span></Later>
    <Later at={M.comp} x={L} y={LOW + 494} w={434} h={188} tone={TU} col gap={4} size={48} ghost="1">compress<span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>the big values</span></Later>
    <Later at={M.out} x={L + 456} y={LOW + 494} w={434} h={188} tone={TU} col gap={4} size={48} ghost="2">out of line<span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>stored elsewhere</span></Later>
  </>;
};
const TakeS: React.FC = () => {
  const t = useT(), a = st(21), on = t > M.full;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!on} tone={on ? PG : undefined} solid={on} size={50}>{on ? <><Ico n="grow" size={62} color="#fff" sw={2.2} />tables grow in whole pages</> : "DBA takeaway"}</Box>
    <Later at={M.size} x={L} y={LOW + 172} w={SAFE} h={250} tone={INK} col gap={6} size={46} mono ghost="how many pages?">pg_relation_size<span>/ block_size</span></Later>
    <Later at={M.cnt} x={L} y={LOW + 444} w={SAFE} h={238} tone={PG} solid col gap={4} size={70} mono ghost="= ?">49152 / 8192 = 6<span style={{ fontFamily: SANS, fontSize: 38, fontWeight: 650 }}>pages in our orders table</span></Later>
  </>;
};
const Mistake: React.FC = () => {
  const t = useT(); if (t < T.mis - 0.05 || t > T.recap + 0.5) return null;
  const hot = t > st(21) ? "" : t > st(20) ? "tup" : "";
  const S: [number, number, React.ReactNode][] = [[19, 20, <CtidBadS />], [20, 21, <ToastS />], [21, 22, <TakeS />]];
  return <World a={T.mis} b={T.recap} cam={calm(T.mis, l(20), l(21))} from="right"><Map_ at={ALL} hot={hot} fx={{ grow: 0, hot: t < st(20) && t > M.upd ? [0, 5] : undefined, full: t > st(21) ? M.full : undefined }} />{S.map(([a, b, n]) => <Stage key={a} a={a === 19 ? T.mis : st(a)} b={b === 22 ? T.recap + 1 : st(b)}>{n}</Stage>)}</World>;
};

// ===== 6. Recap =====
const REC: [string, string, string, number, string, typeof PG][] = [["file", "pages", "8 kB each", w(22, "8"), "", PG], ["link", "line pointers", "point to tuples", w(22, "line"), "lp", PG], ["bars", "tuples", "from the end", w(22, "tuples"), "tup", TU], ["lock", "ctid changes", "use a PK", w(22, "ctid"), "", BAD]];
const Recap: React.FC = () => {
  const t = useT(); let hot = ""; REC.forEach((r) => { if (t > r[3] - 0.1) hot = r[4]; });
  return (
    <World a={T.recap} b={T.outro} cam={calm(T.recap, REC[1][3], REC[3][3])}>
      <Map_ at={ALL} hot={hot} fx={{ grow: 0, full: REC[0][3] - 0.1 }} />
      {REC.map(([ic, a, b, at, , tone], i) => { const h = t > at - 0.1; return <Box key={a} x={L} y={LOW + 8 + i * 170} w={SAFE} h={156} r={30} q={pop(t, T.recap + 0.1 + i * 0.08, 0.35)} dashed={!h} tone={h ? tone : undefined} solid={h && i === 3} size={50} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><Ico n={ic} size={62} color={!h ? K.faint : i === 3 ? "#fff" : tone.c} sw={2.1} /><span>{h ? a : "?"}</span><span style={{ marginLeft: "auto", fontSize: 40, fontWeight: 680, color: i === 3 ? "#fff" : K.ink }}>{h ? b : ""}</span></Box>; })}
    </World>
  );
};

// ===== 7. Closing card =====
const O = { pg: w(23, "PostgreSQL"), dt: w(23, "data"), ty: w(23, "types"), ab: w(23, "గురించి"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.dt)} next={9} title={[{ s: "PostgreSQL", at: O.pg }, { s: "data types", at: O.dt }]} size={100} parts={[["bars", "integers", O.ty], ["gauge", "numeric", O.ty + 0.35], ["pen", "text", O.ab]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1000 }, c(H.pages - 0.4, 820, 1150, 0.7, true), c(T.title, 880, 1480), c(w(1, "store") - 0.4, 880, 1400, 0.6),
  c(B.cols - 0.3, 860, 1050, 0.6), c(B.pages - 0.3, 700, 380, 0.6), c(B.kb - 0.3, 860, 1380, 0.6), c(B.row - 0.3, 600, 1100, 0.6), c(B.nw - 0.3, 760, 1150, 0.6),
  c(B.five - 0.3, 500, 560, 0.6), c(B.b24 - 0.3, 860, 1150, 0.6), c(B.lpt - 0.3, 760, 1200, 0.6), c(B.grow - 0.3, 400, 600, 0.6), c(B.end - 0.3, 860, 1200, 0.6),
  c(B.sp - 0.3, 980, 580, 0.6), c(B.empty - 0.3, 860, 1400, 0.6), c(B.b23 - 0.3, 300, 1050, 0.6), c(B.xmax - 0.3, 760, 1350, 0.6),
  c(T.term + 0.3, 820, 420, 0.6), c(Q.sz - 0.3, 860, 1180, 0.6), c(Q.r1 - 0.3, 860, 1400, 0.6), c(Q.six - 0.3, 860, 1380, 0.6), c(Q.i75 - 0.3, 860, 1380, 0.6),
  c(Q.t1 - 0.3, 520, 1430, 0.6), c(Q.cnt - 0.3, 860, 1300, 0.6), c(Q.to - 0.3, 760, 1200, 0.6),
  c(M.chg - 0.3, 860, 1300, 0.6), c(M.pk - 0.4, 860, 1440, 0.6, true), c(M.toast - 0.3, 860, 1240, 0.6), c(M.cnt - 0.3, 860, 1400, 0.6),
  c(REC[0][3] - 0.2, 880, 930, 0.5), c(REC[3][3] - 0.2, 880, 1440, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "A table is a stack of pages" }, { t: T.board, name: "Logical and physical" }, { t: st(6) - 0.1, name: "Inside one page" }, { t: st(10) - 0.1, name: "The tuple header" },
  { t: T.term, name: "On a real server" }, { t: st(16) - 0.1, name: "pageinspect" }, { t: st(18) - 0.3, name: "UPDATE moves the row" },
  { t: T.mis, name: "Mistake: ctid as a row ID" }, { t: st(20) - 0.1, name: "TOAST" }, { t: st(21) - 0.1, name: "DBA takeaway" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 13, 14, 16, 18, 20, 21].map(st), T.term, T.mis, T.recap, T.outro), ...typingSfx(termPages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", B.cols, B.tb, B.ix, B.kb, B.eq, B.tuple, B.nw, B.b24, B.ptr, B.b4, B.lpt, B.start, B.end, B.idx, B.empty, B.b23, B.xmin, B.xmax, Q.sz, Q.pg, Q.it, Q.r1, Q.six, Q.i75, Q.t1, Q.cnt, Q.from, Q.to, M.upd, M.vf, M.toast, M.comp, M.out, M.size, M.cnt, ...REC.map((r) => r[3]), O.dt, O.ty, O.ab),
  ...at("land", H.pages, B.five, Q.back, M.chg, M.span), ...at("chime", B.logical, B.any, M.pk, w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 8, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep008: React.FC = () => (
  <StudioFull ep={8} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><TermScene /><Mistake /><Recap /><Outro />
  </StudioFull>
);
