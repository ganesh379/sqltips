// Telugu Episode 4: what happens when you run SELECT. Full-screen layout without subtitles (full.tsx).
// One map stays at the top: client, backend with steps 2 to 6, shared buffers. The panels below show the step being explained.
// Green = your backend process and things that work. Blue = data pages. Orange = a page that had to be read. Red = errors.
import React from "react";
import words from "../../../youtube/ep004/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, typingSfx, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";
import { BAD, Box, Closing, DATA, Dark, Dot, GREY, INK, Later, PROC, Stage, TitlePage, WAL as READ, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[22][W[22].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, term: l(15) - 0.25, myth: l(18) - 0.25, tip: l(19) - 0.25, warn: l(20) - 0.25, recap: l(21) - 0.25, outro: l(22) - 0.25 };

// ===== 1. Hook =====
const H = { sel: w(0, "SELECT"), en: w(0, "Enter"), hit: w(0, "కొట్టారు"), pg: w(0, "PostgreSQL"), what: w(0, "జరుగుతుంది") };
const Q1 = "SELECT amount FROM orders;";
const Hook: React.FC = () => {
  const t = useT(), c = (at: number) => (t > at - 0.05 ? K.ink : "#b4bac4"), dn = on(t, H.hit - 0.1, H.hit + 0.25, 0.1), sent = t > H.hit + 0.1;
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2.4)} from="none">
      <Te x={L} y={TOP - 24} size={132} weight={800}><span style={{ color: c(0.2) }}>SELECT </span><span style={{ color: c(w(0, "రాసి")) }}>రాసి</span></Te>
      <Te x={L} y={TOP + 150} size={132} weight={800}><span style={{ color: c(H.en) }}>Enter </span><span style={{ color: c(H.hit) }}>కొట్టారు.</span></Te>
      <Te x={L} y={TOP + 336} size={88} weight={800} color={c(H.pg + 0.5)}>లోపల ఏం జరుగుతుంది?</Te>
      <Abs x={L} y={800} w={700} h={130} style={{ background: K.term, borderRadius: 36, display: "flex", alignItems: "center", padding: "0 34px", fontFamily: MONO, fontSize: 40, fontWeight: 650, color: "#fff", whiteSpace: "pre" }}>{Q1.slice(0, Math.floor(6 + Math.max(0, t) * 16))}<span style={{ width: 20, height: 46, background: "#fff", marginLeft: 4, opacity: Math.floor(t * 2.5) % 2 ? 0.2 : 1 }} /></Abs>
      <Box x={760} y={800 + dn * 10} w={280} h={130} size={58} tone={INK} solid={sent} style={{ boxShadow: dn > 0.5 ? "none" : "0 14px 0 -2px #11151c" }}>Enter ↵</Box>
      <Wire pts={[[390, 936], [390, 1012]]} draw={p(t, H.hit + 0.15, 0.4)} color={K.ink} w={12} arrow />
      <Abs x={L} y={1022} w={SAFE} h={500} style={{ borderRadius: 46, background: sent ? "#fff" : K.soft, border: `6px ${sent ? "solid" : "dashed"} ${sent ? K.ink : GREY}`, boxShadow: sent ? "0 34px 54px -28px rgba(24,32,48,.45)" : "none" }} />
      <Abs x={L + 40} y={1044} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: SANS, fontSize: 68, fontWeight: 790, letterSpacing: -2, color: c(H.pg), whiteSpace: "nowrap" }}><Ico n="db" size={80} color={c(H.pg)} sw={2} />PostgreSQL</Abs>
      {[0, 1, 2, 3, 4, 5].map((i) => { const at = H.pg + 0.2 + i * 0.32, h = t > at, now = h && Math.floor((t - H.pg) * 3) % 6 === i; return <Box key={i} x={L + 28 + (i % 3) * 283} y={1150 + Math.floor(i / 3) * 178} w={268} h={162} dashed={!h} tone={h ? PROC : undefined} solid={now} q={h ? mix(0.6, 1, pop(t, at, 0.4)) : 1} size={100}>{i + 1 + (h ? "" : "")}<span style={{ fontSize: 80, opacity: 0.6 }}>?</span></Box>; })}
    </World>
  );
};

// ===== 2. Title =====
const STEPS: [string, string][] = [["send", "connect"], ["index", "parse"], ["eye", "analyze"], ["pen", "rewrite"], ["bulb", "plan"], ["bolt", "execute"]];
const ico = (n: string) => (n === "eye" ? "db" : n);
const Title: React.FC = () => {
  const t = useT(), go = w(1, "ప్రయాణాన్ని") - 0.2;
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "SELECT"), w(1, "చూద్దాం"))} ep={4} phase="FOUNDATIONS" title={["What happens when", "you run SELECT?"]} size={104} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {STEPS.map(([ic, n], i) => { const at = go + i * 0.32, h = t > at, now = h && t < at + 0.32; return <Box key={n} x={84 + (i % 2) * 426} y={1040 + Math.floor(i / 2) * 156} w={410} h={140} q={pop(t, w(1, "DBA") + i * 0.12, 0.45)} dashed={!h} tone={h ? PROC : undefined} solid={now} size={52} style={{ justifyContent: "flex-start", padding: "0 26px", gap: 20 }}><span style={{ fontFamily: MONO }}>{i + 1}</span><Ico n={ico(ic)} size={62} color={now ? "#fff" : h ? K.ok : K.faint} sw={2.1} />{h ? n : "?"}</Box>; })}
    </TitlePage>
  );
};

// ===== the map =====
const E = {
  con: w(2, "connect", 1) - 0.1, pm: w(2, "postmaster") - 0.1, be: w(2, "backend") - 0.1, text: w(3, "plain") - 0.1,
  s2: w(4, "parser") - 0.1, o2: w(4, "parse") - 0.1, s3: w(6, "analysis") - 0.1, o3: w(6, "query") - 0.1, s4: w(8, "rewriter") - 0.1, o4: w(8, "base") - 0.1,
  s5: w(9, "planner") - 0.1, o5: w(10, "query") - 0.1, s6: w(11, "executor") - 0.1, o6: w(11, "row") - 0.1, buf: w(12, "shared") - 0.1, rows: w(14, "rows") - 0.1,
};
const e5 = w(5, "syntax") - 0.15, e7 = w(7, "error") - 0.1;
type St = { id: string; n: number; name: string; out: string; x: number; y: number; w: number; s: number; o: number };
const ST: St[] = [
  { id: "pa", n: 2, name: "parser", out: "parse tree", x: 302, y: 370, w: 210, s: E.s2, o: E.o2 }, { id: "an", n: 3, name: "analysis", out: "query tree", x: 558, y: 370, w: 210, s: E.s3, o: E.o3 }, { id: "rw", n: 4, name: "rewriter", out: "query tree", x: 814, y: 370, w: 210, s: E.s4, o: E.o4 },
  { id: "pl", n: 5, name: "planner", out: "plan", x: 709, y: 542, w: 315, s: E.s5, o: E.o5 }, { id: "ex", n: 6, name: "executor", out: "rows", x: 302, y: 542, w: 315, s: E.s6, o: E.o6 }];
const hotAt = (t: number) => { let h = ""; ST.forEach((s) => { if (t > s.s) h = s.id; }); return t > E.buf && t < l(14) - 0.1 ? "sb" : t > l(14) - 0.1 ? "cl" : h; };
const Map_: React.FC<{ all?: boolean; hot?: string }> = ({ all, hot = "" }) => {
  const t = useT(), up = (at: number) => all || t > at, q = (at: number) => (all ? 1 : t > at ? mix(0.6, 1, pop(t, at, 0.45)) : 1);
  const bad = (id: string) => !all && ((id === "pa" && t > e5 && t < l(6) - 0.1) || (id === "an" && t > e7 && t < l(8) - 0.1)), be = up(E.be), cl = hot === "cl" || hot === "co", sb = up(E.buf), got = up(E.rows + 0.6);
  return <>
    <Box x={L} y={TOP} w={206} h={524} col gap={10} size={46} tone={INK} solid={cl} q={1}><Ico n="client" size={120} color={cl ? "#fff" : K.ink} sw={1.9} />client<span style={{ fontFamily: MONO, fontSize: 40, opacity: 0.7 }}>psql</span>
      <div style={{ marginTop: 34, width: 176, height: 150, borderRadius: 26, border: `4px ${got ? "solid" : "dashed"} ${got ? K.ok : GREY}`, background: got ? K.okBg : "transparent", color: got ? K.ok : GREY, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 40 }}>{got ? <><span style={{ fontSize: 34 }}>amount</span><span style={{ fontFamily: MONO }}>574.00</span></> : "rows?"}</div></Box>
    <Abs x={286} y={TOP} w={754} h={390} style={{ borderRadius: 40, border: `5px ${be ? "solid" : "dashed"} ${be ? K.ok : GREY}`, background: be ? "#fff" : K.soft, boxShadow: be ? "0 34px 54px -28px rgba(24,32,48,.45)" : "none", transform: `scale(${all || !be ? 1 : mix(0.97, 1, pop(t, E.be, 0.45))})` }} />
    <Txt x={320} y={309} size={42} weight={770} color={be ? K.ok : K.faint}>{be ? "backend process" : "who runs the query?"}</Txt>
    <Txt x={690} y={316} w={330} size={33} weight={660} align="right" color={K.sub} o={all ? 1 : p(t, E.be + 0.5, 0.4)}>just for you</Txt>
    {ST.map((s) => { const u = up(s.s), o = up(s.o), h = hot === s.id, b = bad(s.id), fg = !u ? K.faint : h || b ? "#fff" : K.ok, wide = s.w > 300; return <Box key={s.id} x={s.x} y={s.y} w={s.w} h={136} r={26} dashed={!u} tone={u ? (b ? BAD : PROC) : undefined} solid={h || b} q={q(s.s)} size={wide ? 46 : 41} col gap={2}>
      <span>{u ? s.name : "?"}</span>
      <span style={{ position: "absolute", left: -16, top: -12, width: 50, height: 50, borderRadius: 99, boxSizing: "border-box", background: u ? "#fff" : K.soft, border: `4px solid ${u ? (b ? K.bad : K.ok) : GREY}`, color: u ? (b ? K.bad : K.ok) : K.faint, fontFamily: MONO, fontSize: 32, lineHeight: "42px", textAlign: "center", letterSpacing: 0 }}>{s.n}</span>
      <span style={{ fontSize: 35, fontWeight: 660, color: fg, display: u ? undefined : "none", opacity: b || o ? 1 : 0.5 }}>{b ? "error" : o ? s.out : "..."}</span></Box>; })}
    <Wire pts={[[248, 438], [298, 438]]} draw={all ? 1 : p(t, E.be + 0.4, 0.4)} color={K.ink} w={9} arrow />
    <Wire pts={[[514, 438], [554, 438]]} draw={all ? 1 : p(t, E.s3 - 0.3, 0.4)} color={K.ok} w={9} arrow /><Wire pts={[[770, 438], [810, 438]]} draw={all ? 1 : p(t, E.s4 - 0.3, 0.4)} color={K.ok} w={9} arrow />
    <Wire pts={[[919, 508], [919, 540]]} draw={all ? 1 : p(t, E.s5 - 0.3, 0.4)} color={K.ok} w={9} arrow /><Wire pts={[[705, 610], [622, 610]]} draw={all ? 1 : p(t, E.s6 - 0.3, 0.4)} color={K.ok} w={9} arrow />
    <Box x={286} y={714} w={754} h={116} dashed={!sb} tone={sb ? DATA : undefined} solid={hot === "sb"} q={q(E.buf)} size={44} r={30}>{sb ? <>shared buffers<span style={{ display: "inline-flex", gap: 10, marginLeft: 12 }}>{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ width: 42, height: 56, borderRadius: 10, background: hot === "sb" ? (Math.floor(t * 2.4) % 6 === i ? "#fff" : "#8fb2f8") : "#9fbdf7", border: `3px solid ${hot === "sb" ? "#fff" : K.page}` }} />)}</span></> : "where is the data?"}</Box>
    <Wire pts={[[430, 682], [430, 712]]} draw={all ? 1 : p(t, E.buf, 0.4)} color={K.page} w={9} arrow />
    <Wire pts={[[298, 610], [252, 610]]} draw={all ? 1 : p(t, E.rows, 0.4)} color={K.ok} w={10} arrow />
    {!all ? <>{t > E.text && t < E.s2 ? <Dot a={[236, 438]} b={[306, 438]} at={E.text} loop={0.9} c={K.ink} s={32} /> : null}
      {t > E.buf && t < l(14) ? <Dot a={[430, 720]} b={[430, 664]} at={E.buf} loop={1} c={K.page} s={30} /> : null}
      {t > E.rows ? <Dot a={[310, 610]} b={[236, 610]} at={E.rows} loop={0.8} c={K.ok} s={32} /> : null}</> : null}
  </>;
};

// ===== lower panels =====
const ConStage: React.FC = () => {
  const t = useT(), a = T.board + 0.1, only = w(2, "connection") - 0.1, st = w(2, "start") - 0.1;
  return <>
    <Box x={L} y={LOW} w={380} h={216} col gap={4} size={56} tone={INK} q={pop(t, a, 0.45)}><Ico n="client" size={100} sw={2} />client</Box>
    <Later at={E.pm} x={550} y={LOW} w={380} h={216} col gap={4} size={56} tone={PROC} solid={t < E.be} ghost="who answers?"><Ico n="cpu" size={100} color={t < E.be ? "#fff" : K.ok} sw={2} />postmaster</Later>
    <Wire pts={[[426, LOW + 108], [542, LOW + 108]]} draw={p(t, E.con, 0.4)} color={K.ink} w={12} arrow />{t > E.con ? <Dot a={[426, LOW + 108]} b={[540, LOW + 108]} at={E.con} loop={1} c={K.ink} s={32} /> : null}
    <Wire pts={[[740, LOW + 222], [740, LOW + 284]]} draw={p(t, E.be - 0.2, 0.4)} color={K.ok} w={12} arrow />
    <Txt x={420} y={LOW + 226} w={290} size={46} weight={740} align="right" color={K.ok} o={p(t, st, 0.3)}>starts</Txt>
    <Later at={E.be} x={L} y={LOW + 294} w={SAFE} h={220} tone={PROC} solid size={74} gap={26} ghost="which process does the work?"><Ico n="cpu" size={130} color="#fff" sw={1.9} />backend process</Later>
    <Box x={L} y={LOW + 534} w={SAFE} h={148} q={pop(t, a + 0.25, 0.45)} dashed={t < only} tone={t > only ? INK : undefined} size={56}>{t > only ? "1 connection = 1 backend" : "step 1: connect"}</Box>
  </>;
};
const SQL3 = ["SELECT amount", "FROM orders", "WHERE id = 42;"];
const TextStage: React.FC = () => {
  const t = useT(), a = l(3) - 0.1, q0 = w(3, "query") - 0.2, c0 = w(3, "Client") - 0.1, no = w(3, "parsing") - 0.1;
  return <>
    <Panel y={LOW} h={400} q={p(t, a, 0.5)} icon="log" title={t > E.text ? "plain text" : "your query"} size={56} right={<Pill s="sent as it is" bg={K.ink} size={40} show={pop(t, w(3, "వెళ్తుంది") - 0.1, 0.4)} />}>
      {SQL3.map((s, i) => { const n = Math.max(0, Math.floor((t - q0 - i * 0.35) * 34)); return <Abs key={s} x={34} y={108 + i * 88} style={{ fontFamily: MONO, fontSize: 70, fontWeight: 700, whiteSpace: "pre", color: K.ink }}>{s.slice(0, n)}</Abs>; })}
    </Panel>
    <Box x={L} y={LOW + 422} w={434} h={260} dashed={t < c0} tone={t > c0 ? INK : undefined} col gap={8} size={50} q={pop(t, a + 0.2, 0.45)}><span style={{ display: "flex", alignItems: "center", gap: 16 }}><Ico n="client" size={72} color={t > c0 ? K.ink : K.faint} sw={2} />client</span>{t > no ? <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 50 }}><Icon n="x" size={62} color={K.ink} sw={3.2} />no parsing</span> : <span>parsing?</span>}</Box>
    <Box x={L + 456} y={LOW + 422} w={434} h={260} tone={t > no ? PROC : undefined} dashed={t < no} solid={t > no + 0.6} col gap={8} size={50} q={pop(t, a + 0.3, 0.45)}><span style={{ display: "flex", alignItems: "center", gap: 16 }}><Ico n="cpu" size={72} color={t > no + 0.6 ? "#fff" : t > no ? K.ok : K.faint} sw={2} />backend</span>{t > no ? "parses it" : "parsing?"}</Box>
  </>;
};
const ParStage: React.FC = () => {
  const t = useT(), a = l(4) - 0.1, sy = w(4, "syntax") - 0.1, ck = w(4, "check") + 0.2, tr = E.o2, tb = w(4, "Tables") - 0.1, scan = lin(t, sy, 0.9), kids: [string, string][] = [["columns", "amount"], ["from", "orders"], ["where", "id = 42"]];
  return <>
    <Panel y={LOW} h={176} q={p(t, a, 0.5)} icon="check" title="syntax" size={50} tone={t > ck ? K.ok : K.ink} right={<Pill s="correct" bg={K.ok} size={42} show={pop(t, ck, 0.4)} />}>
      <Abs x={24} y={96} w={848 * scan} h={58} style={{ background: K.okBg, borderRadius: 12 }} /><Abs x={28} y={100} style={{ fontFamily: MONO, fontSize: 35, fontWeight: 700, whiteSpace: "pre" }}>SELECT amount FROM orders WHERE id = 42</Abs>
    </Panel>
    <Panel y={LOW + 196} h={336} q={p(t, a + 0.15, 0.5)} dashed={t < tr} icon="index" title={t > tr ? "parse tree" : "builds what?"} size={50} tone={t > tr ? K.ok : K.ink}>
      <Later at={tr} x={452} y={24} w={400} h={94} tone={PROC} solid size={54} mono>SELECT</Later>
      {kids.map(([k, v], i) => { const at = tr + 0.35 + i * 0.28, x = 24 + i * 282; return <React.Fragment key={k}><Wire pts={[[652, 120], [652, 144], [x + 132, 144], [x + 132, 176]]} draw={p(t, at - 0.15, 0.35)} color={K.ok} w={8} /><Later at={at} x={x} y={178} w={264} h={132} tone={PROC} col gap={0} size={48} mono><span style={{ fontFamily: SANS, fontSize: 36, color: K.ink }}>{k}</span>{v}</Later></React.Fragment>; })}
    </Panel>
    <Box x={L} y={LOW + 552} w={SAFE} h={130} q={pop(t, a + 0.3, 0.45)} dashed={t < tb} tone={t > tb ? INK : undefined} size={54}>{t > tb ? <><Ico n="db" size={70} sw={2} />{t > w(4, "ఇంకా") - 0.1 ? "tables: not checked yet" : "do the tables exist?"}</> : "only the text so far"}</Box>
  </>;
};
const ErrStage: React.FC<{ i: number; word: string; drop: number; dropAt: number; sql: string; sqlAt: number; err: string; errAt: number; l1: string; car: number; stop: string; stopAt: number }> = ({ i, word, drop, dropAt, sql, sqlAt, err, errAt, l1, car, stop, stopAt }) => {
  const t = useT(), a = l(i) - 0.1, n = word.length, sw = (SAFE + 12) / n, f = io(t, dropAt, 0.7), gone = t > dropAt + 0.1;
  return <>
    {[...word].map((ch, k) => { const me = k === drop; return <Box key={k} x={L + k * sw} y={LOW} w={sw - 12} h={190} q={pop(t, a + k * 0.07, 0.4)} size={120} mono tone={me && gone ? BAD : INK} dashed={me && gone} style={{ background: me && gone ? K.badBg : "#fff" }}><span style={{ transform: me ? `translateY(${f * 150}px) rotate(${f * 40}deg)` : undefined, opacity: me ? 1 - f * 0.9 : 1 }}>{ch}</span></Box>; })}
    <Dark y={LOW + 212} h={276} size={35} q={pop(t, a + 0.2, 0.45)} lines={[{ t: sqlAt, pr: "appdb=# ", s: sql }, { t: errAt, s: err, c: "#ff8b96" }, { t: errAt + 0.2, s: l1, c: "#c9d1dc" }, { t: errAt + 0.2, s: " ".repeat(car) + "^", c: "#ff8b96" }]} />
    <Box x={L} y={LOW + 510} w={SAFE} h={172} q={pop(t, a + 0.3, 0.45)} dashed={t < stopAt} tone={t > stopAt ? BAD : undefined} solid={t > stopAt} size={60}>{t > stopAt ? <><Icon n="x" size={84} color="#fff" sw={3.2} />{stop}</> : "where does it stop?"}</Box>
  </>;
};
const CAT: [string, string, string, number][] = [["disk", "tables", "pg_class", w(6, "Tables") - 0.1], ["bars", "columns", "pg_attribute", w(6, "columns") - 0.1], ["bolt", "functions", "pg_proc", w(6, "functions") - 0.1]];
const AnStage: React.FC = () => {
  const t = useT(), a = l(6) - 0.1, sys = w(6, "system") - 0.1, fi = w(6, "వెతికి") - 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={116} q={pop(t, a, 0.45)} dashed={t < sys} tone={t > sys ? INK : undefined} solid={t > sys} size={56}>{t > sys ? <><Ico n="db" size={68} color="#fff" sw={2} />system catalogs</> : "do these names exist?"}</Box>
    {CAT.map(([ic, n, c, at], i) => { const h = t > at, ok = t > fi + i * 0.2; return <Box key={n} x={L} y={LOW + 134 + i * 134} w={SAFE} h={120} q={pop(t, a + 0.1 + i * 0.1, 0.4)} dashed={!h} tone={h ? (ok ? PROC : INK) : undefined} size={56} style={{ justifyContent: "flex-start", padding: "0 30px", gap: 22 }}><Ico n={ic} size={66} color={h ? (ok ? K.ok : K.ink) : K.faint} sw={2.1} />{h ? n : "?"}<span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 46, opacity: p(t, sys + 0.2 + i * 0.15, 0.3), color: K.ink }}>{c}</span>{ok ? <Icon n="check" size={60} color={K.ok} sw={3.4} /> : null}</Box>; })}
    <Later at={E.o3} x={L} y={LOW + 536} w={SAFE} h={146} tone={PROC} solid size={68} ghost="what comes out?"><Ico n="index" size={86} color="#fff" sw={2} />query tree</Later>
  </>;
};
const RwStage: React.FC = () => {
  const t = useT(), a = l(8) - 0.1, ru = w(8, "rules") - 0.1, v = w(8, "View") - 0.1, sw = w(8, "స్థానంలో") - 0.1, b = E.o4;
  const line = (n: string, tone: typeof DATA, show: number, on_ = true) => <Abs x={26} y={98} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontSize: 48, fontWeight: 700, whiteSpace: "pre" }}><span style={{ color: on_ ? K.ink : K.faint }}>SELECT * FROM </span>{on_ ? <span style={{ background: tone.c, color: "#fff", borderRadius: 20, padding: "10px 20px", transform: `scale(${mix(0.7, 1, show)})`, opacity: Math.min(1, show * 2) }}>{n}</span> : <span style={{ border: `4px dashed ${GREY}`, color: K.faint, borderRadius: 20, padding: "6px 60px" }}>?</span>}</Abs>;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < ru} tone={t > ru ? PROC : undefined} size={56}>{t > ru ? <><Ico n="log" size={72} color={K.ok} sw={2} />applies rules</> : "what does it change?"}</Box>
    <Panel y={LOW + 150} h={216} q={p(t, a + 0.15, 0.5)} dashed={t < v} icon="client" title="you wrote" size={48} right={<Pill s="a view" bg={K.ink} size={42} show={pop(t, v, 0.4)} />}>{line("recent_orders", INK, pop(t, v, 0.4), t > v)}</Panel>
    <Wire pts={[[485, LOW + 374], [485, LOW + 430]]} draw={p(t, sw, 0.4)} color={K.ok} w={13} arrow />
    <Panel y={LOW + 440} h={242} q={p(t, a + 0.3, 0.5)} dashed={t < sw} icon="pen" title="after the rewriter" size={48} tone={t > sw ? K.ok : K.ink} right={<Pill s="base table" bg={K.page} size={42} show={pop(t, b, 0.4)} />}>{line("orders", DATA, pop(t, b, 0.4), t > b)}<Txt x={28} y={184} size={36} weight={650} color={K.sub} o={p(t, b + 0.6, 0.4)}>plus the WHERE condition of the view</Txt></Panel>
  </>;
};
const PlStage: React.FC = () => {
  const t = useT(), a = l(9) - 0.1, op = w(9, "optimizer") - 0.1, sq = w(9, "Sequential") - 0.1, ix = w(9, "index") - 0.1, co = w(10, "cost", 0) - 0.1, low = w(10, "తక్కువ") - 0.1, pick = w(10, "ఎంచుకుంటుంది") - 0.1, pl = E.o5, n = io(t, co, 1);
  const win = t > low, cell = (i: number, c: string, o = 1) => <i key={i} style={{ width: 54, height: 54, borderRadius: 11, background: c, border: `3px solid ${K.page}`, opacity: o }} />;
  const s = Math.floor((t - sq) * 9) % 18;
  const card = (x: number, name: string, sub: string, at: number, cost: number, good: boolean, body: React.ReactNode) => { const u = t > at, dim = win && !good, g = win && good; return <Panel x={x} y={LOW} w={434} h={500} q={p(t, a + (good ? 0.15 : 0), 0.5)} dashed={!u} tone={g ? K.ok : K.ink} bg={g ? K.okBg : "#fff"} title={u ? name : good ? "path 2?" : "path 1?"} size={60}>
    <Abs x={0} y={0} w={426} h={492} style={{ opacity: u ? (dim ? 0.45 : 1) : 0 }}><Txt x={28} y={92} size={39} weight={650} color={K.sub}>{sub}</Txt>{body}
      <Txt x={28} y={330} size={40} weight={700} color={t > co ? K.sub : K.faint}>estimated cost</Txt><Txt x={26} y={374} size={88} weight={760} mono color={g ? K.ok : t > co ? K.ink : K.faint}>{t > co ? (cost * n).toFixed(2) : "?"}</Txt></Abs>{!u ? <Abs x={26} y={110} w={374} h={350} style={{ border: `4px dashed ${GREY}`, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 120, fontWeight: 740, color: K.faint, background: K.soft }}>?</Abs> : null}</Panel>; };
  return <>
    {card(L, "Seq Scan", "reads every page", sq, 1887, false, <div style={{ position: "absolute", left: 28, top: 148, width: 380, display: "flex", flexWrap: "wrap", gap: 9 }}>{Array.from({ length: 18 }, (_, i) => cell(i, i <= s ? K.page : "#fff"))}</div>)}
    {card(L + 456, "Index Scan", "goes by the index", ix, 8.31, true, <><Abs x={150} y={150} w={120} h={58} style={{ borderRadius: 16, background: K.ink, color: "#fff", fontFamily: SANS, fontSize: 36, fontWeight: 720, display: "flex", alignItems: "center", justifyContent: "center" }}>index</Abs><Wire pts={[[210, 212], [210, 232], [245, 232], [245, 256]]} draw={p(t, ix + 0.4, 0.5)} color={K.ink} w={9} arrow /><div style={{ position: "absolute", left: 28, top: 262, display: "flex", gap: 9 }}>{[0, 1, 2, 3, 4, 5].map((i) => cell(i, i === 3 && t > ix + 0.8 ? K.page : "#fff"))}</div></>)}
    <Box x={L} y={LOW + 522} w={SAFE} h={160} q={pop(t, a + 0.3, 0.45)} dashed={t < op || (t > l(10) - 0.1 && t < pick)} tone={t > pick ? PROC : t > op && t < l(10) - 0.1 ? INK : undefined} solid={t > pl} size={58}>{t > pl ? <><Ico n="bulb" size={84} color="#fff" sw={2} />query plan: Index Scan</> : t > pick ? <><Icon n="check" size={80} color={K.ok} sw={3.2} />the cheapest path wins</> : t > l(10) - 0.1 ? "which path is cheapest?" : t > op ? "planner = optimizer" : "planner = ?"}</Box>
  </>;
};
const ExStage: React.FC = () => {
  const t = useT(), a = l(11) - 0.1, tr = w(11, "tree") - 0.1, nd = w(11, "node") - 0.1, ask = w(11, "అడిగినప్పుడల్లా") - 0.1, one = w(11, "ఒక్కో") - 0.1, n = t < one ? 0 : Math.min(5, 1 + Math.floor((t - one) / 0.6));
  return <>
    <Panel y={LOW} w={540} h={500} q={p(t, a, 0.5)} dashed={t < tr} icon="index" title="plan tree (example)" size={46} tone={t > tr ? K.ok : K.ink}>
      <Later at={tr} x={26} y={102} w={480} h={112} tone={PROC} solid={t > nd && t < ask} size={56} ghost="node">Limit</Later><Later at={tr + 0.3} x={26} y={362} w={480} h={112} tone={PROC} solid={t > nd} size={56} ghost="node">Index Scan</Later>
      <Wire pts={[[130, 220], [130, 354]]} draw={p(t, ask, 0.4)} color={K.ink} w={11} arrow /><Txt x={152} y={258} size={40} weight={720} o={p(t, ask, 0.3)}>next?</Txt>
      <Wire pts={[[400, 356], [400, 222]]} draw={p(t, one, 0.4)} color={K.ok} w={11} arrow /><Txt x={278} y={258} w={104} size={40} weight={720} align="right" color={K.ok} o={p(t, one, 0.3)}>1 row</Txt>
      {t > one ? <Dot a={[400, 350]} b={[400, 226]} at={one} loop={0.6} c={K.ok} s={34} /> : null}{t > ask ? <Dot a={[130, 226]} b={[130, 350]} at={ask} loop={0.6} c={K.ink} s={34} /> : null}
    </Panel>
    <Panel x={L + 562} y={LOW} w={328} h={500} q={p(t, a + 0.15, 0.5)} icon="send" title="rows" size={52}>
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} x={22} y={98 + i * 78} w={276} h={68} r={20} dashed={i >= n} tone={i < n ? PROC : undefined} solid={i === n - 1} size={42}>{i < n ? `row ${i + 1}` : ""}</Box>)}
    </Panel>
    <Box x={L} y={LOW + 522} w={SAFE} h={160} q={pop(t, a + 0.3, 0.45)} dashed={t < w(11, "run") - 0.1} tone={t > w(11, "run") - 0.1 ? PROC : undefined} solid={t > one} size={58}>{t > one ? "one row at a time, on demand" : t > w(11, "run") - 0.1 ? <><Ico n="bolt" size={80} color={K.ok} sw={2} />runs the plan</> : "what does it do?"}</Box>
  </>;
};
const BufStage: React.FC = () => {
  const t = useT(), a = l(12) - 0.1, dp = w(12, "data") - 0.1, pg = w(12, "Page") - 0.1, hit = w(12, "hit") - 0.1, miss = l(13) - 0.1, rd = w(13, "read") - 0.1, mv = w(13, "page") - 0.1, f = fly(t, mv, 1.1, [L + 22 + 2 * 143, LOW + 548], [L + 22 + 2 * 143, LOW + 212], 70), inn = t > mv + 1.05, has = [0, 1, 3, 4, 5, 6, 7, 9, 11];
  return <>
    <Panel y={LOW} h={330} q={p(t, a, 0.5)} icon="mem" title={t > E.buf ? "shared buffers" : "where to read from?"} size={52} tone={K.page} bg={K.pageBg} right={<Pill s={t > rd ? "read" : "hit"} bg={t > rd ? READ.c : K.ok} size={52} show={t > rd ? pop(t, rd, 0.4) : t > miss + 0.1 ? 0 : pop(t, hit, 0.4)} />}>
      {Array.from({ length: 12 }, (_, i) => { const me = i === 4, gap = i === 8, full = has.includes(i) || (gap && inn), h = me && t > pg && t < miss, g = gap && t > miss; return <Box key={i} x={22 + (i % 6) * 143} y={98 + Math.floor(i / 6) * 110} w={130} h={98} r={20} q={pop(t, dp + (i % 6) * 0.06, 0.35)} dashed={!full} tone={full ? (h && t > hit ? PROC : gap ? READ : DATA) : g ? READ : undefined} solid={(h && t > hit) || (gap && inn)} size={38} style={{ background: full ? (h && t > hit ? K.ok : gap ? K.wal : "#fff") : K.soft, transform: `scale(${h ? 1.1 : 1})` }}>{full ? "page" : g ? "none" : ""}</Box>; })}
    </Panel>
    <Box x={L} y={LOW + 350} w={SAFE} h={104} q={pop(t, a + 0.2, 0.45)} dashed={t < hit || (t > miss && t < rd)} tone={t > rd ? READ : t > hit && t < miss ? PROC : undefined} solid={t > rd || (t > hit && t < miss)} size={48}>{t > mv ? "read: first bring the page into cache" : t > rd ? "read: not in the cache" : t > miss ? "and if it is not there?" : t > hit ? "hit: already in the cache" : "is the page already here?"}</Box>
    <Panel y={LOW + 474} h={208} q={p(t, a + 0.15, 0.5)} icon="disk" title="data files" size={44} tone={K.ink}>{Array.from({ length: 6 }, (_, i) => <Box key={i} x={22 + i * 143} y={88} w={130} h={94} r={20} tone={i === 2 && t > rd ? READ : DATA} size={38} style={{ background: "#fff" }}>page</Box>)}</Panel>
    {t > mv && !inn ? <Box x={f[0]} y={f[1]} w={130} h={98} r={20} tone={READ} solid size={38} style={{ boxShadow: "0 24px 34px -12px rgba(24,32,48,.5)" }}>page</Box> : null}
  </>;
};
const RowStage: React.FC = () => {
  const t = useT(), a = l(14) - 0.1, b = w(14, "backend") - 0.1, r = E.rows, c = w(14, "client") - 0.1;
  return <>
    <Later at={c} x={L} y={LOW} w={340} h={220} tone={INK} solid col gap={4} size={58} ghost="to whom?"><Ico n="client" size={100} color="#fff" sw={2} />client</Later>
    <Later at={b} x={590} y={LOW} w={340} h={220} tone={PROC} solid col gap={4} size={58} ghost="who sends?"><Ico n="cpu" size={100} color="#fff" sw={2} />backend</Later>
    <Wire pts={[[582, LOW + 110], [390, LOW + 110]]} draw={p(t, r, 0.4)} color={K.ok} w={13} arrow />{t > r ? [0, 0.5].map((o) => <Dot key={o} a={[580, LOW + 110]} b={[396, LOW + 110]} at={r} loop={1} off={o} c={K.ok} s={36} />) : null}
    <Dark y={LOW + 242} h={440} size={54} q={pop(t, a + 0.1, 0.45)} lines={[{ t: a + 0.1, pr: "", s: "SELECT amount FROM orders" }, { t: a + 0.1, s: "WHERE id = 42;" }, { t: r, s: " amount", c: "#8fe0bb" }, { t: r + 0.15, s: "--------", c: "#7f8b9b" }, { t: r + 0.3, s: " 574.00", c: "#8fe0bb" }]} />
  </>;
};
const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.term + 0.5) return null;
  const S: [number, number, React.ReactNode][] = [[2, 3, <ConStage />], [3, 4, <TextStage />], [4, 5, <ParStage />],
    [5, 6, <ErrStage i={5} word="SELECT" drop={5} dropAt={w(5, "letter")} sql="SELEC 1;" sqlAt={w(5, "మర్చిపోతే") - 0.1} err={'ERROR:  syntax error at or near "SELEC"'} errAt={e5} l1="LINE 1: SELEC 1;" car={8} stop="stopped by the parser" stopAt={w(5, "ఇక్కడే") - 0.1} />], [6, 7, <AnStage />],
    [7, 8, <ErrStage i={7} word="orders" drop={3} dropAt={w(7, "తప్పుగా")} sql="SELECT * FROM ordrs;" sqlAt={w(7, "రాస్తే") - 0.1} err={'ERROR:  relation "ordrs" does not exist'} errAt={e7} l1="LINE 1: SELECT * FROM ordrs;" car={22} stop="stopped by analysis" stopAt={w(7, "Relation") - 0.1} />], [8, 9, <RwStage />], [9, 11, <PlStage />], [11, 12, <ExStage />], [12, 14, <BufStage />], [14, 15, <RowStage />]];
  return <World a={T.board} b={T.term} cam={calm(T.board, ...Array.from({ length: 12 }, (_, i) => l(i + 3)))}><Map_ hot={t < l(3) - 0.1 ? (t < E.be ? "co" : "") : t < E.s2 ? "" : hotAt(t)} />{S.map(([a, b, n]) => <Stage key={a} a={a === 2 ? T.board : l(a) - 0.1} b={b === 15 ? T.term + 1 : l(b) - 0.1}>{n}</Stage>)}</World>;
};

// ===== 3. Real output from a PostgreSQL 16 test server, just restarted (2026-12-18); timing parts of the output left out =====
const DB = "appdb=# ", D1 = "appdb(# ", D2 = "appdb-# ";
const M = { re: w(15, "restart") - 0.1, ex: w(15, "EXPLAIN") - 0.5, out: w(16, "Planner") - 0.1, ix: w(16, "index") - 0.1, pk: w(16, "primary") - 0.1, rd: w(16, "Shared") - 0.1, no: w(16, "pages") - 0.1, ag: w(17, "run") - 0.3, hit: w(17, "shared", 0) - 0.1, buf: w(17, "shared", 1) - 0.1 };
const pages: TermPage[] = [{ from: T.term, to: 999, lines: [
  { t: M.ex, pr: DB, s: "EXPLAIN (ANALYZE, BUFFERS,", cps: 26 }, { t: M.ex + 1, pr: D1, s: "  COSTS OFF)", cps: 26 }, { t: M.ex + 1.5, pr: D2, s: "SELECT amount FROM orders", cps: 30 }, { t: M.ex + 2.3, pr: D2, s: "WHERE id = 42;", cps: 30 },
  { t: M.out, k: "out", s: " Index Scan using orders_pkey on orders" }, { t: M.out + 0.1, k: "out", s: "   Index Cond: (id = 42)" }, { t: M.out + 0.2, k: "out", s: "   Buffers: shared read=3" },
  { t: M.ag, k: "note", s: "-- the same query, second run:" }, { t: M.ag + 0.5, k: "out", s: " Index Scan using orders_pkey on orders" }, { t: M.ag + 0.6, k: "out", s: "   Index Cond: (id = 42)" }, { t: M.ag + 0.7, k: "out", s: "   Buffers: shared hit=3" }],
  marks: [{ t: M.pk, line: 4, col: 1, len: 28, color: K.ok }, { t: M.rd, line: 6, col: 12, len: 13, color: K.wal }, { t: M.hit, line: 10, col: 12, len: 12, color: K.ok }] }];
const TermScene: React.FC = () => {
  const t = useT(), z = t > M.hit ? 2 : t > M.rd ? 1 : 0;
  return (
    <World a={T.term} b={T.myth} cam={calm(T.term, M.out, M.rd, M.ag, M.hit)}>
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={662} title="psql: appdb (PostgreSQL 16), output trimmed" pages={pages} /></Abs>
      <Panel y={1030} h={322} q={p(t, T.term + 0.2, 0.5)} icon="mem" title="shared buffers" size={50} tone={K.page} bg={K.pageBg} right={<Pill s={z === 2 ? "hit = 3" : "read = 3"} bg={z === 2 ? K.ok : K.wal} size={48} show={z === 2 ? pop(t, M.hit, 0.4) : pop(t, M.rd, 0.4)} />}>
        {[0, 1, 2].map((i) => { const inn = t > M.rd + 0.3 + i * 0.3, g = t > M.hit + i * 0.2; return <Box key={i} x={22 + i * 284} y={104} w={270} h={182} dashed={!inn} tone={inn ? (g ? PROC : READ) : undefined} solid={inn} q={g ? mix(0.8, 1, pop(t, M.hit + i * 0.2, 0.4)) : inn ? mix(0.6, 1, pop(t, M.rd + 0.3 + i * 0.3, 0.4)) : 1} size={56} col gap={2}>{inn ? <>page {i + 1}<span style={{ fontSize: 42, fontWeight: 660 }}>{g ? "from cache" : "read in"}</span></> : t > M.re ? "not here" : "?"}</Box>; })}
      </Panel>
      <Box x={L} y={1372} w={SAFE} h={150} q={pop(t, T.term + 0.35, 0.45)} dashed={t < M.re} tone={z === 2 ? PROC : z === 1 ? READ : t > M.ix ? PROC : t > M.re ? INK : undefined} solid={z > 0} size={52}>{t > M.buf ? "same pages, now from shared buffers" : z === 2 ? "second run: shared hit = 3" : t > M.no ? "3 pages were not in buffers yet" : z === 1 ? "first run: shared read = 3" : t > M.ix ? "Index Scan on the primary key" : t > M.re ? <><Ico n="loop" size={72} sw={2.1} />the server just restarted</> : "let's test it"}</Box>
    </World>
  );
};

// ===== 4. It runs as written? =====
const N = { as: w(18, "రాసినట్టే") - 0.1, no: w(18, "కాదు") - 0.1, how: w(18, "ఎలా") - 0.1, pl: w(18, "planner") - 0.1, dec: w(18, "నిర్ణయిస్తుంది") - 0.1 };
const HOWS: [string, string, string][] = [["disk", "which scan", "seq scan or index scan"], ["copy", "which join", "nested loop, hash, merge"], ["bars", "which order", "which table comes first"]];
const Myth: React.FC = () => {
  const t = useT(), no = t > N.no, sh = on(t, N.no, N.no + 0.4, 0.1) * Math.sin(t * 55) * 10;
  return (
    <World a={T.myth} b={T.tip} cam={calm(T.myth, N.no, N.pl)}>
      <Panel x={L + sh} y={TOP} w={WIDE} h={524} tone={no ? K.bad : K.ink} bg={no ? K.badBg : "#fff"}>
        <Abs x={34} y={40} w={924} h={150} style={{ background: K.term, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 54, fontWeight: 700, color: "#fff", whiteSpace: "pre" }}>SELECT ... FROM ...</Abs>
        <Wire pts={[[496, 196], [496, 246]]} draw={p(t, N.as, 0.4)} color={no ? K.bad : K.ink} w={13} arrow />
        <Later at={N.as} x={34} y={256} w={924} h={120} size={64} tone={no ? BAD : INK} ghost="how does it run?">runs exactly as written</Later>
        <Abs x={0} y={392} w={992} h={110} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 64, fontWeight: 780, color: no ? K.bad : K.sub }}>{no ? <><Icon n="x" size={84} color={K.bad} sw={3.2} />a common mistake</> : "true or false?"}</Abs>
      </Panel>
      <Box x={L} y={LOW + 8} w={SAFE} h={150} q={pop(t, T.myth + 0.3, 0.45)} dashed={t < N.how} tone={t > N.how ? PROC : undefined} solid={t > N.pl} size={60}>{t > N.how ? <><Ico n="bulb" size={84} color={t > N.pl ? "#fff" : K.ok} sw={2} />{t > N.pl ? "the planner decides how" : "how to run it?"}</> : "what really happens?"}</Box>
      {HOWS.map(([ic, a, b], i) => { const at = N.how + 0.3 + i * 0.45, h = t > at, g = t > N.dec + i * 0.2; return <Box key={a} x={L} y={LOW + 178 + i * 170} w={SAFE} h={154} q={pop(t, T.myth + 0.4 + i * 0.1, 0.4)} dashed={!h} tone={h ? (g ? PROC : INK) : undefined} size={60} style={{ justifyContent: "flex-start", padding: "0 32px", gap: 28 }}><Ico n={ic} size={90} color={h ? (g ? K.ok : K.ink) : K.faint} sw={2} /><span>{h ? a : "?"}<span style={{ display: "block", fontSize: 42, fontWeight: 640, color: h ? K.ink : K.faint }}>{h ? b : ""}</span></span>{g ? <span style={{ marginLeft: "auto", display: "inline-flex" }}><Icon n="check" size={80} color={K.ok} sw={3.2} /></span> : null}</Box>; })}
    </World>
  );
};

// ===== 5. Slow query: measure =====
const G = { slow: w(19, "slow") - 0.1, no: w(19, "ఊహించకండి") - 0.1, ex: w(19, "EXPLAIN") - 0.1, plan: w(19, "plan") - 0.1, hit: w(19, "hit") - 0.1, read: w(19, "read") - 0.1 };
const Tip: React.FC = () => {
  const t = useT(), no = t > G.no, e = t > G.ex;
  return (
    <World a={T.tip} b={T.warn} cam={calm(T.tip, G.ex, G.hit)} from="right">
      <Panel y={TOP} w={WIDE} h={524}>
        <Box x={28} y={28} w={452} h={190} size={57} tone={t > G.slow ? BAD : undefined} dashed={t < G.slow} q={pop(t, T.tip + 0.15, 0.4)}><Ico n="clock" size={100} color={t > G.slow ? K.bad : K.faint} sw={2} />{t > G.slow ? "slow query" : "query"}</Box>
        <Box x={510} y={28} w={452} h={190} size={62} tone={no ? INK : undefined} dashed={!no} q={pop(t, T.tip + 0.3, 0.4)} style={{ fontSize: 57 }}>{no ? <><Icon n="x" size={84} color={K.bad} sw={3.2} />don't guess</> : "guess?"}</Box>
        <Abs x={28} y={246} w={934} h={242} style={{ background: e ? K.term : K.soft, border: `4px ${e ? "solid" : "dashed"} ${e ? K.term : GREY}`, borderRadius: 34, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: e ? MONO : SANS, fontWeight: 700, color: e ? "#fff" : K.faint, whiteSpace: "pre", transform: `scale(${e ? mix(0.9, 1, pop(t, G.ex, 0.45)) : 1})` }}><span style={{ fontSize: 58 }}>{e ? "EXPLAIN (ANALYZE, BUFFERS)" : "measure with what?"}</span>{e ? <span style={{ fontSize: 50, color: "#9aa6b5" }}>SELECT ...;</span> : null}</Abs>
      </Panel>
      <Panel y={LOW + 8} h={318} q={p(t, T.tip + 0.3, 0.5)} dashed={t < G.plan} icon="bulb" title={t > G.plan ? "1. the plan" : "look at what?"} size={60} tone={t > G.plan ? K.ok : K.ink}>
        {["Seq Scan?", "Index Scan?"].map((s, i) => <Later key={s} at={G.plan + 0.15 + i * 0.25} x={26 + i * 426} y={116} w={410} h={168} tone={PROC} size={58}>{s}</Later>)}
      </Panel>
      <Panel y={LOW + 348} h={334} q={p(t, T.tip + 0.45, 0.5)} dashed={t < G.hit} icon="mem" title={t > G.hit ? "2. the buffers" : "look at what?"} size={60} tone={t > G.hit ? K.page : K.ink}>
        <Later at={G.hit} x={26} y={116} w={410} h={184} tone={PROC} solid col gap={0} size={72}>hit<span style={{ fontSize: 42, fontWeight: 660 }}>from the cache</span></Later><Later at={G.read} x={452} y={116} w={410} h={184} tone={READ} solid col gap={0} size={72}>read<span style={{ fontSize: 42, fontWeight: 660 }}>not in the cache</span></Later>
      </Panel>
    </World>
  );
};

// ===== 6. ANALYZE really runs the statement =====
const V = { an: w(20, "ANALYZE") - 0.1, real: w(20, "నిజంగానే") - 0.1, up: w(20, "UPDATE") - 0.1, de: w(20, "DELETE") - 0.1, be: w(20, "BEGIN") - 0.1, ro: w(20, "ROLLBACK") - 0.1, mid: w(20, "మధ్యలో") - 0.1 };
const Warn: React.FC = () => {
  const t = useT(), r = t > V.real, row = (y: number, at: number, s: string, tone: typeof PROC, note: string, ghost: string) => <Later at={at} x={L} y={y} w={SAFE} h={150} tone={tone} solid={tone === INK} size={60} mono ghost={ghost} style={{ justifyContent: "space-between", padding: "0 34px" }}><span>{s}</span><span style={{ fontFamily: SANS, fontSize: 42, fontWeight: 660 }}>{note}</span></Later>;
  return (
    <World a={T.warn} b={T.recap} cam={calm(T.warn, V.real, V.be)}>
      <Panel y={TOP} w={WIDE} h={524} tone={r ? K.bad : K.ink} bg={r ? K.badBg : "#fff"}>
        <Abs x={30} y={34} w={932} h={136} style={{ background: t > V.an ? K.term : K.soft, border: `4px ${t > V.an ? "solid" : "dashed"} ${t > V.an ? K.term : GREY}`, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 64, fontWeight: 720, color: t > V.an ? "#fff" : K.faint }}>{t > V.an ? "EXPLAIN (ANALYZE)" : "careful!"}</Abs>
        <Abs x={0} y={186} w={992} h={120} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontFamily: SANS, fontSize: 70, fontWeight: 790, letterSpacing: -2, color: r ? K.bad : K.faint }}><Ico n="bolt" size={94} color={r ? K.bad : K.faint} sw={2.2} />{r ? "it really runs!" : "does it really run?"}</Abs>
        {([["UPDATE", V.up], ["DELETE", V.de]] as [string, number][]).map(([s, at], i) => <Later key={s} at={at} x={30 + i * 476} y={322} w={456} h={166} tone={BAD} solid col gap={0} size={66} mono ghost="which are risky?">{s}<span style={{ fontFamily: SANS, fontSize: 42, fontWeight: 660 }}>changes real data</span></Later>)}
      </Panel>
      {row(LOW + 8, V.be, "BEGIN;", INK, "open a transaction", "what goes before it?")}
      <Wire pts={[[485, LOW + 162], [485, LOW + 188]]} draw={p(t, V.be + 0.3, 0.3)} color={K.ink} w={11} />
      <Later at={V.real + 0.45} x={L} y={LOW + 194} w={SAFE} h={290} tone={BAD} mono col gap={10} size={50} ghost="which statement?"><span>EXPLAIN (ANALYZE, BUFFERS)</span><span>DELETE FROM orders</span><span>WHERE id = 42;</span></Later>
      <Wire pts={[[485, LOW + 488], [485, LOW + 514]]} draw={p(t, V.ro - 0.1, 0.3)} color={K.ink} w={11} />
      {row(LOW + 520, V.ro, "ROLLBACK;", PROC, "undo the change", "and after it?")}
    </World>
  );
};

// ===== 7. Recap =====
const REC: [string, string, string, number, string][] = [["send", "connect", "your own backend", w(21, "Connect"), "co"], ["index", "parse", "check the syntax", w(21, "parse"), "pa"], ["db", "analyze", "look up the names", w(21, "analyze"), "an"], ["pen", "rewrite", "rules and views", w(21, "rewrite"), "rw"], ["bulb", "plan", "the cheapest path", w(21, "plan"), "pl"], ["bolt", "execute", "pages, then rows", w(21, "execute"), "ex"], ["client", "rows", "back to the client", w(21, "rows"), "cl"]];
const Recap: React.FC = () => {
  const t = useT(); let hot = ""; REC.forEach((r) => { if (t > r[3] - 0.1) hot = r[4]; });
  return (
    <World a={T.recap} b={T.outro} cam={calm(T.recap, REC[2][3], REC[5][3])}>
      <Map_ all hot={hot} />
      {REC.map(([ic, a, b, at, id], i) => { const h = t > at - 0.1, now = hot === id; return <Box key={a} x={L} y={LOW + 8 + i * 97} w={SAFE} h={90} r={28} q={pop(t, T.recap + 0.1 + i * 0.07, 0.35)} dashed={!h} tone={h ? PROC : undefined} solid={now} size={50} style={{ justifyContent: "flex-start", padding: "0 28px", gap: 22 }}><span style={{ fontFamily: MONO, width: 34 }}>{i < 6 ? i + 1 : "✓"}</span><Ico n={ic} size={56} color={now ? "#fff" : h ? K.ok : K.faint} sw={2.1} />{h ? a : "?"}<span style={{ marginLeft: "auto", fontSize: 42, fontWeight: 650, color: now ? "#fff" : K.ink }}>{h ? b : ""}</span></Box>; })}
    </World>
  );
};

// ===== 8. Closing card =====
const O = { pr: w(22, "processes") - 0.2, pg: w(22, "PostgreSQL") - 0.1, a: w(22, "Postmaster"), b: w(22, "backends"), c: w(22, "workers"), sub: w(22, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.a)} next={5} title={[{ s: "PostgreSQL", at: O.pg }, { s: "processes", at: O.pr }]} parts={[["flag", "postmaster", O.a], ["cpu", "backends", O.b], ["loop", "workers", O.c]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 980 }, c(H.hit - 0.7, 980, 890, 0.6, true), c(T.title, 900, 1480), c(w(1, "చూద్దాం") - 0.3, 900, 1440), c(E.con - 0.4, 400, 1030, 0.6), c(E.pm - 0.5, 900, 1030, 0.6), c(E.be - 0.5, 900, 1330, 0.6), c(w(3, "query"), 880, 1190), c(w(3, "Client") - 0.4, 440, 1490, 0.6), c(w(3, "parsing"), 900, 1490),
  c(E.s2 - 0.5, 500, 490, 0.6), c(w(4, "syntax"), 900, 990), c(E.o2, 900, 1350), c(w(4, "Tables") - 0.3, 900, 1500, 0.6), c(w(5, "letter") - 0.4, 900, 1010, 0.6), c(e5, 880, 1300), c(E.s3 - 0.4, 750, 490, 0.6), c(CAT[0][3] + 0.3, 910, 1070, 0.5), c(CAT[2][3], 910, 1340, 0.5), c(E.o3, 890, 1500), c(w(7, "తప్పుగా") - 0.4, 620, 1010, 0.6), c(e7 + 0.2, 880, 1300),
  c(E.s4 - 0.4, 1010, 490, 0.6), c(w(8, "View"), 890, 1180), c(E.o4, 890, 1490), c(E.s5 - 0.4, 1010, 660, 0.6), c(w(9, "Sequential") - 0.2, 450, 1310), c(w(9, "index"), 900, 1310), c(w(10, "తక్కువ") - 0.2, 900, 1250), c(E.o5 - 0.4, 900, 1500, 0.6), c(E.s6 - 0.4, 600, 660, 0.6), c(w(11, "node") - 0.2, 550, 1320), c(w(11, "పైకి"), 910, 1320),
  c(E.buf - 0.3, 1020, 810, 0.6), c(w(12, "hit") - 0.6, 760, 1010, 0.6), c(w(13, "read"), 900, 1270), c(w(13, "page"), 470, 1500), c(E.rows, 480, 1010), c(w(14, "client"), 360, 1040, 0.6),
  c(M.re, 900, 1500), c(M.ex, 900, 900), c(M.rd - 0.2, 910, 1330), c(M.ag, 900, 960), c(M.buf, 900, 1500), c(N.no - 0.5, 980, 790, 0.5, true), c(N.pl - 0.3, 900, 980), c(N.dec + 0.3, 900, 1500), c(G.no - 0.4, 980, 520, 0.6), c(G.plan, 910, 1150), c(G.read - 0.4, 910, 1500, 0.6),
  c(V.real - 0.4, 980, 610, 0.6), c(V.be - 0.3, 910, 990, 0.6), c(V.ro + 0.1, 910, 1505, 0.7), c(REC[0][3] - 0.2, 910, 930, 0.5), c(REC[3][3] - 0.2, 910, 1220, 0.6), c(REC[6][3] - 0.2, 910, 1510, 0.6), c(T.outro + 0.4, 960, 930), c(w(22, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "After you press Enter" }, { t: T.board, name: "Step 1: connect" }, { t: l(4) - 0.2, name: "Step 2: the parser" }, { t: l(6) - 0.2, name: "Step 3: analysis" }, { t: l(8) - 0.2, name: "Step 4: the rewriter" }, { t: l(9) - 0.2, name: "Step 5: the planner" }, { t: l(11) - 0.2, name: "Step 6: the executor" }, { t: l(12) - 0.2, name: "Hit or read?" },
  { t: l(14) - 0.2, name: "Rows go back" }, { t: T.term, name: "See it live" }, { t: T.myth, name: "Does it run as written?" }, { t: T.tip, name: "Slow query? Measure" }, { t: T.warn, name: "ANALYZE really runs it" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 11, 12, 14].map((i) => l(i) - 0.1), T.term, T.myth, T.tip, T.warn, T.recap, T.outro), ...typingSfx(pages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", H.pg + 0.2, H.pg + 0.84, H.pg + 1.48, E.con, E.pm, E.text, E.s2, E.o2, E.o2 + 0.6, ...CAT.map((x) => x[3]), E.s4, w(8, "View"), w(9, "Sequential"), w(9, "index"), w(10, "cost", 0), E.s6, w(11, "ఒక్కో"), w(11, "ఒక్కో") + 0.6, E.buf, w(13, "page") + 1, M.out, M.rd + 0.3, M.rd + 0.6, M.rd + 0.9, N.how + 0.3, N.how + 0.75, N.how + 1.2, G.ex, G.plan, G.hit, G.read, V.up, V.de, V.be, V.ro, ...REC.map((r) => r[3]), O.a, O.b, O.c),
  ...at("land", E.be, w(5, "letter") + 0.5, e5, w(7, "తప్పుగా") + 0.5, e7, w(13, "read"), N.no, V.real), ...at("chime", E.o3, E.o5, w(12, "hit"), E.rows + 0.6, M.hit, REC[6][3] + 0.4, w(22, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 4, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep004: React.FC = () => (
  <StudioFull ep={4} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><TermScene /><Myth /><Tip /><Warn /><Recap /><Outro />
  </StudioFull>
);
