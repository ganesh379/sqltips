// Telugu Episode 2: database vs DBMS vs SQL. Full-screen layout without subtitles (full.tsx).
// One picture all the way: SQL (a question) goes to the DBMS (software), which reads the database (data).
// Orange = SQL, the language. Green = the DBMS, the software. Blue = the database, the data. Red = wrong.
import React from "react";
import words from "../../../youtube/ep002/words.json";
import { Abs, Badge, CHANNEL, CamKey, CurKey, HANDLE, Ico, Icon, K, Logo, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, Y, clickSfx, clock, fly, io, lin, mix, on, p, pop, typingSfx, useT } from "./kit";
import { BOT, L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[20][W[20].length - 1].t + 2.7;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, rel: l(9) - 0.25, hist: l(10) - 0.25, term: l(11) - 0.25, clus: l(15) - 0.25, myth: l(16) - 0.25, ord: l(17) - 0.25, layer: l(18) - 0.25, recap: l(19) - 0.25, outro: l(20) - 0.25 };
/** The camera only breathes: everything is drawn at its final place on the screen. */
const calm = (a: number, ...ts: number[]): CamKey[] => [{ t: 0, x: 540, y: 800, s: 0.985, ry: 4, rx: 2 }, { t: a + 0.3, x: 540, y: 800, s: 1, ry: -1, d: 2 }, ...ts.map((t, i) => ({ t, x: 540, y: 800, s: i % 2 ? 1 : 1.008, ry: i % 2 ? -1.4 : 1.4, d: 1.6 }))];

type Tone = { c: string; bg: string; line: string };
const DATA: Tone = { c: K.page, bg: K.pageBg, line: "#b9cffa" }, SOFT: Tone = { c: K.ok, bg: K.okBg, line: "#a9dcc5" }, LANG: Tone = { c: K.wal, bg: K.walBg, line: "#f3c9a8" };
const DBMS_ICON = "cpu", SQL_ICON = "pen", DATA_ICON = "db";
/** centred box */
const Box: React.FC<{ x: number; y: number; w: number; h: number; tone?: Tone; solid?: boolean; dashed?: boolean; q?: number; size?: number; mono?: boolean; col?: boolean; gap?: number; r?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w: ww, h, tone, solid, dashed, q = 1, size = 46, mono, col, gap = 16, r = 34, style, children }) => q <= 0.001 ? null : (
  <Abs x={x} y={y} w={ww} h={h} style={{ borderRadius: r, background: tone ? (solid ? tone.c : tone.bg) : dashed ? K.soft : "#fff", border: `4px ${dashed ? "dashed" : "solid"} ${tone ? tone.c : K.line}`, color: tone ? (solid ? "#fff" : tone.c) : K.ink, display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap, fontFamily: mono ? MONO : SANS, fontSize: size, fontWeight: 740, letterSpacing: mono ? 0 : -0.8, lineHeight: 1.2, whiteSpace: "nowrap", opacity: Math.min(1, q * 2), transform: `scale(${mix(0.8, 1, q)})`, ...style }}>{children}</Abs>
);
/** a set of lower panels is on screen from a to b */
const Stage: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const t = useT(), o = 1 - lin(t, b - 0.22, 0.22);
  return t < a - 0.02 || t > b ? null : <Abs x={0} y={0} w={1} h={1} style={{ opacity: o, transform: `translateX(${(1 - o) * -60}px)` }}>{children}</Abs>;
};

// ===== 1. Hook =====
const H = { sql: w(0, "SQL"), db: w(0, "database"), ee: w(0, "ఈ"), same: w(0, "ఒకటేనా") };
const hookCam = calm(-0.3, 2.4);
const THREE: [string, string][] = [["db", "PostgreSQL"], [SQL_ICON, "SQL"], ["disk", "database"]];
const Hook: React.FC = () => {
  const t = useT(), c = (at: number) => (t > at - 0.05 ? K.ink : "#b4bac4"), m = io(t, H.ee - 0.3, 0.9), q = pop(t, H.same, 0.45);
  return (
    <World a={0} b={T.title} cam={hookCam} from="none">
      <Txt x={L} y={TOP - 6} size={172} weight={800} ls={-7} color={c(0.25)}>PostgreSQL</Txt>
      <Txt x={L} y={TOP + 190} size={142} weight={800} ls={-5} color={c(H.sql)}>SQL,</Txt>
      <Txt x={L + 330} y={TOP + 190} size={142} weight={800} ls={-5} color={c(H.db)}>database</Txt>
      <Te x={L} y={TOP + 372} size={104} weight={800}><span style={{ color: c(H.ee) }}>ఈ మూడూ </span><span style={{ color: c(H.same) }}>ఒకటేనా?</span></Te>
      {THREE.map(([ic, n], i) => { const at = [0.15, H.sql - 0.1, H.db - 0.1][i], s = mix(0.9, 1, pop(t, at, 0.5)), lit = t > at, x0 = L + i * 250, y0 = 900 + i * 205, x = mix(x0, L + 300, m * 0.34), y = mix(y0, 1130, m * 0.3);
        return s <= 0 ? null : <Box key={n} x={x} y={y} w={i === 0 ? 450 : 380} h={180} q={1} dashed={!lit} size={58} style={{ boxShadow: lit ? "0 30px 50px -24px rgba(24,32,48,.45)" : "none", borderColor: "#c3c9d2", color: lit ? K.ink : "#b4bac4", transform: `rotate(${m * [-5, 3, -3][i]}deg) scale(${s})` }}><Ico n={ic} size={74} color={lit ? K.ink : "#b4bac4"} sw={2} />{n}</Box>; })}
      {q > 0 ? <Abs x={610} y={900} w={250} h={250} style={{ borderRadius: 999, background: K.bad, color: "#fff", fontFamily: SANS, fontSize: 190, fontWeight: 820, lineHeight: "250px", textAlign: "center", transform: `scale(${q}) rotate(8deg)`, boxShadow: "0 30px 50px -20px rgba(213,40,58,.6)" }}>?</Abs> : null}
      {t > H.ee ? <Wire pts={[[60, 1490], [900, 1490]]} draw={p(t, H.ee, 0.8)} color={K.ink} w={9} /> : null}
    </World>
  );
};

// ===== 2. Title =====
const TT = { ep: w(1, "episode"), mixd: w(1, "చాలామంది"), but: w(1, "కానీ"), diff: w(1, "వేర్వేరు") };
const titleCam = calm(T.title, TT.mixd, TT.diff);
const KINDS: [string, string, string, Tone][] = [[DATA_ICON, "Database", "the data", DATA], [DBMS_ICON, "DBMS", "the software", SOFT], [SQL_ICON, "SQL", "the language", LANG]];
const Title: React.FC = () => {
  const t = useT(), roll = io(t, w(1, "రెండో") - 1.6, 0.8), shuffle = on(t, TT.mixd, TT.but + 0.1, 0.4), clear = t > TT.diff - 0.1;
  return (
    <World a={T.title} b={T.board} cam={titleCam} from="right">
      <Abs x={L} y={TOP} w={WIDE} h={BOT - TOP} style={{ background: "#fff", borderRadius: 46, boxShadow: "0 40px 70px -30px rgba(24,32,48,.3)" }} />
      <Txt x={90} y={346} size={38} weight={700} color={K.sub} ls={3}>FOUNDATIONS</Txt>
      <Abs x={84} y={394} w={230} style={{ height: 300, overflow: "hidden", fontFamily: MONO, fontWeight: 700, fontSize: 300, lineHeight: "300px" }}>{[1, 2].map((d, i) => <span key={i} style={{ position: "absolute", left: 0, top: (i - roll) * 300 }}>{d}</span>)}</Abs>
      <Txt x={310} y={580} size={76} weight={620} color={K.faint}>of 140</Txt>
      {["Database vs", "DBMS vs SQL"].map((s, i) => { const q = p(t, w(1, "DBA") - 0.9 + i * 0.28, 0.6); return <Txt key={s} x={86} y={706 + i * 134 + (1 - q) * 30} size={134} weight={800} ls={-6} o={q}>{s}</Txt>; })}
      <Wire pts={[[90, 1000], [920, 1000]]} draw={p(t, w(1, "series"), 0.7)} color={K.ink} w={9} />
      {KINDS.map(([ic, n, what, tone], i) => { const q = pop(t, w(1, "PostgreSQL") + 0.6 + i * 0.35, 0.5), a = t * 5 + i * 2.1, k = clear ? pop(t, TT.diff - 0.1 + i * 0.22, 0.45) : 0;
        return <Box key={n} x={84 + shuffle * Math.sin(a) * 30} y={1034 + i * 158 + shuffle * Math.cos(a) * 42} w={836} h={138} q={q} tone={k > 0 ? tone : undefined} size={58} style={{ justifyContent: "flex-start", padding: "0 36px", gap: 28, zIndex: i, background: k > 0 ? tone.bg : "#fff" }}><Ico n={ic} size={72} color={k > 0 ? tone.c : K.ink} sw={2.1} />{n}<span style={{ marginLeft: "auto", fontSize: 46, fontWeight: 680, color: k > 0 ? tone.c : K.faint }}>{k > 0 ? what : "?"}</span></Box>; })}
    </World>
  );
};

// ===== the three boxes at the top =====
const BX = [L, L + 355, L + 710], BW = 290, BH = 524;
type St = { sql: number; dbms: number; db: number; pg?: number; flow?: number; names?: [string, string, string]; roles?: [string, string, string]; hot?: number; pulse?: number };
const Trio: React.FC<St> = ({ sql, dbms, db, pg = 0, flow = 0, names = ["SQL", "DBMS", "Database"], roles = ["language", "software", "data"], hot = -1 }) => {
  const t = useT(), on3 = [sql, dbms, db], tones = [LANG, SOFT, DATA], ic = [SQL_ICON, DBMS_ICON, DATA_ICON], u = (t * 0.42) % 1;
  return <>
    {[0, 1].map((i) => <React.Fragment key={i}>
      <Wire pts={[[BX[i] + BW + 4, TOP + 210], [BX[i + 1] - 6, TOP + 210]]} draw={Math.min(on3[i], on3[i + 1])} color={K.wal} w={9} arrow />
      <Wire pts={[[BX[i + 1] - 4, TOP + 330], [BX[i] + BW + 6, TOP + 330]]} draw={Math.min(on3[i], on3[i + 1])} color={K.page} w={9} arrow />
    </React.Fragment>)}
    {[0, 1, 2].map((i) => {
      const q = on3[i], tone = tones[i], a = q > 0.5, big = hot === i, name = i === 1 && pg > 0.5 ? "PostgreSQL" : names[i];
      return <Abs key={i} x={BX[i]} y={TOP} w={BW} h={BH} style={{ borderRadius: 42, background: a ? tone.bg : "#fff", border: `5px ${a ? "solid" : "dashed"} ${a ? tone.c : "#c3c9d2"}`, transform: `translateY(${big ? -5 : 0}px) scale(${a ? mix(0.94, 1, Math.min(1.04, q)) : 0.97})`, boxShadow: big ? `0 34px 54px -22px ${tone.c}88` : "none", overflow: "hidden" }}>
        <Abs x={0} y={22} w={BW - 10} h={176} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontFamily: SANS, color: a ? tone.c : K.faint }}>
          <Ico n={ic[i]} size={84} color={a ? tone.c : K.faint} sw={2} />
          <div style={{ fontSize: name.length > 8 ? 47 : 56, fontWeight: 790, letterSpacing: -1.4, lineHeight: 1.2, whiteSpace: "nowrap" }}>{a ? name : `word ${[3, 2, 1][i]}`}</div>
        </Abs>
        {a ? <Abs x={0} y={194} w={BW - 10} style={{ textAlign: "center", fontFamily: SANS, fontSize: 42, fontWeight: 680, color: K.ink, lineHeight: 1.2 }}>{i === 1 && pg > 0.5 ? "is a DBMS" : roles[i]}</Abs> : null}
        {!a ? <Txt x={0} y={230} w={BW - 10} size={190} weight={800} color="#e1e5eb" align="center">?</Txt> : null}
        {a && i === 0 ? <Abs x={18} y={270} w={BW - 46} h={212} style={{ borderRadius: 26, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 35, fontWeight: 640, lineHeight: "58px", padding: "18px 14px", whiteSpace: "pre" }}>{"SELECT *\nFROM\ncustomers;".slice(0, Math.max(8, Math.floor(lin(t % 5, 0.2, 1.2) * 28)))}</Abs> : null}
        {a && i === 1 ? <>{[0, 1, 2].map((k) => { const f = (t * 0.55 + k / 3) % 1; return <Abs key={k} x={22} y={274 + k * 72} w={BW - 54} h={56} style={{ borderRadius: 18, background: "#fff", border: `3px solid ${tone.line}`, overflow: "hidden" }}><Abs x={0} y={0} w={(BW - 60) * f + 5} h={50} style={{ background: tone.line }} /></Abs>; })}</> : null}
        {a && i === 2 ? <>{[0, 1, 2, 3].map((k) => { const hit = flow > 0 && Math.floor(((t * 0.42) % 1) * 4) === k; return <Abs key={k} x={22} y={272 + k * 54} w={BW - 54} h={44} style={{ borderRadius: 13, background: hit ? tone.c : "#fff", border: `3px solid ${tone.line}` }}><Abs x={14} y={12} w={40} h={14} style={{ borderRadius: 9, background: hit ? "#fff" : "#9fbdf7" }} /><Abs x={78} y={12} w={132 - k * 18} h={14} style={{ borderRadius: 9, background: hit ? "#fff" : "#c8d8fb" }} /></Abs>; })}</> : null}
      </Abs>;
    })}
    {flow > 0.01 ? [0, 1].map((i) => <React.Fragment key={i}>
      <Abs x={BX[i] + BW - 4 + ((u * 2.4) % 1) * 52} y={TOP + 194} w={32} h={32} style={{ borderRadius: 99, background: K.wal, opacity: flow }} />
      <Abs x={BX[i + 1] - 26 - ((u * 2.4 + 0.5) % 1) * 52} y={TOP + 314} w={32} h={32} style={{ borderRadius: 99, background: K.page, opacity: flow }} />
    </React.Fragment>) : null}
  </>;
};

// ===== 3. The three words, then the library =====
const B = {
  db: w(2, "database"), org: w(2, "పద్ధతిలో"), data: w(2, "data"), ex: w(2, "ఉదాహరణకి"), cus: w(2, "customers"), orde: w(2, "orders"),
  dbms: w(3, "DBMS"), d: w(3, "database"), m: w(3, "management"), s: w(3, "system"), soft: w(3, "software"), store: w(3, "store"), req: w(3, "requests"), run: w(3, "run"),
  sql: w(4, "SQL"), not: w(4, "కాదు"), want: w(4, "కావాలో"), ask: w(4, "అడగడానికి"), lang: w(4, "language"),
  lib: w(5, "library"), books: w(5, "books"), bdb: w(5, "database"), libn: w(6, "Librarian", 0), ldb: w(6, "DBMS"), you: w(6, "మీరు"), say: w(6, "అడిగే"), lsql: w(6, "SQL"),
  pg: w(7, "PostgreSQL"), which: w(7, "ఏది"), pdb: w(7, "DBMS"), plib: w(7, "librarian"), pno: w(7, "కాదు"),
  or: w(8, "object"), ordb: w(8, "DBMS"), berk: w(8, "Berkeley"), uni: w(8, "University"), post: w(8, "POSTGRES"), came: w(8, "నుంచి"),
};
const boardCam = calm(T.board, l(3), l(4), l(5), l(6), l(7), l(8));
const CELLS: [string, string][] = [["1", "Asha"], ["2", "Ravi"], ["3", "Kiran"]], ORDS: [string, string][] = [["101", "Asha"], ["102", "Kiran"], ["103", "Ravi"]];
const SCAT: [number, number, number][] = [[60, 190, -14], [440, 330, 12], [250, 470, 8], [440, 170, 8], [80, 400, -9], [420, 520, -8]];
const DataStage: React.FC = () => {
  const t = useT(), o = io(t, B.org, 1.1), row = (kind: 0 | 1, i: number) => {
    const [a, b] = (kind ? ORDS : CELLS)[i], sc = SCAT[kind * 3 + i], tx = 26 + kind * 418, ty = 202 + i * 112, x = mix(sc[0], tx, o), y = mix(sc[1], ty, o), hl = t > (kind ? B.orde : B.cus) - 0.1;
    return <Abs key={`${kind}${i}`} x={x} y={y} w={404} h={96} style={{ borderRadius: 24, background: hl ? K.page : K.pageBg, color: hl ? "#fff" : K.page, border: `4px solid ${hl ? K.page : DATA.line}`, transform: `rotate(${sc[2] * (1 - o)}deg)`, opacity: p(t, l(2) + 0.2 + (kind * 3 + i) * 0.08, 0.3), display: "flex", alignItems: "center", gap: 26, padding: "0 26px", fontFamily: MONO, fontSize: 46, fontWeight: 700, whiteSpace: "nowrap" }}><span style={{ width: 92 }}>{a}</span>{b}</Abs>;
  };
  return <Panel y={LOW} h={BOT - LOW} q={p(t, l(2) - 0.1, 0.5)} icon="disk" title={o > 0.5 ? "an organized collection" : "just a pile of data"} size={50} tone={o > 0.5 ? K.page : K.ink} right={<Pill s="data" bg={K.page} size={38} show={pop(t, B.data - 0.1, 0.4)} />}>
    {[0, 1].map((k) => <Txt key={k} x={34 + k * 418} y={122} size={50} weight={760} ls={-1} color={t > (k ? B.orde : B.cus) - 0.1 ? K.page : K.sub} o={p(t, B.org + 0.8, 0.4)}>{k ? "orders" : "customers"}</Txt>)}
    {[0, 1, 2].map((i) => row(0, i))}{[0, 1, 2].map((i) => row(1, i))}
    <Txt x={34} y={566} size={44} weight={700} color={K.sub} o={p(t, B.org + 0.6, 0.4)}>{t > B.ex - 0.1 ? "example: your customers and orders" : "arranged, not scattered"}</Txt>
  </Panel>;
};
const SoftStage: React.FC = () => {
  const t = useT(), a = l(3), ST: [string, string, number][] = [["DB", "database", B.d], ["M", "management", B.m], ["S", "system", B.s]];
  return <>
    <Panel y={LOW} h={258} q={p(t, a, 0.5)}>
      {ST.map(([c, n, at], i) => { const h = t > at - 0.1; return <Box key={c} x={22 + i * 282} y={20} w={270} h={206} tone={h ? SOFT : undefined} dashed={!h} q={pop(t, a + 0.2 + i * 0.12, 0.45)} col gap={4} size={42}><span style={{ fontSize: 104, fontWeight: 820, lineHeight: 1.05, color: h ? K.ok : K.ink }}>{c}</span><span style={{ color: h ? K.ink : K.faint }}>{n}</span></Box>; })}
    </Panel>
    <Panel x={L} y={LOW + 280} w={434} h={402} q={p(t, a + 0.15, 0.5)} dashed={t < B.store - 0.2} icon="disk" title="stores data" size={48} tone={t > B.store - 0.2 ? K.ok : K.ink}>
      {[0, 1, 2, 3].map((i) => { const q = p(t, B.store - 0.15 + i * 0.28, 0.45); return <Abs key={i} x={26} y={102 + i * 70 - (1 - q) * 60} w={374} h={58} style={{ borderRadius: 17, background: K.pageBg, border: `4px solid ${K.page}`, opacity: q }}><Abs x={18} y={17} w={52} h={16} style={{ borderRadius: 9, background: K.page }} /><Abs x={98} y={17} w={230 - i * 30} h={16} style={{ borderRadius: 9, background: "#9fbdf7" }} /></Abs>; })}
      {t < B.store + 0.9 ? [0, 1, 2, 3].map((i) => <Abs key={`g${i}`} x={26} y={102 + i * 70} w={374} h={58} style={{ borderRadius: 17, border: `4px dashed ${K.line}` }} />) : null}
    </Panel>
    <Panel x={L + 456} y={LOW + 280} w={434} h={402} q={p(t, a + 0.3, 0.5)} dashed={t < B.req - 0.2} icon="bolt" title="runs requests" size={48} tone={t > B.req - 0.2 ? K.ok : K.ink}>
      {["read", "add", "change"].map((s, i) => { const at = B.req - 0.2 + i * 0.22, q = pop(t, at, 0.4), done = t > B.run + i * 0.25; return q <= 0 ? null : <Box key={s} x={26} y={102 + i * 94} w={374} h={80} tone={done ? SOFT : LANG} q={q} r={24} size={46} style={{ justifyContent: "space-between", padding: "0 26px" }}><span>{s}</span><Icon n={done ? "check" : "clock"} size={52} color={done ? K.ok : K.wal} sw={2.8} /></Box>; })}
      {t < B.req + 0.3 ? [0, 1, 2].map((i) => <Abs key={`g${i}`} x={26} y={102 + i * 94} w={374} h={80} style={{ borderRadius: 24, border: `4px dashed ${K.line}` }} />) : null}
    </Panel>
    {t > B.soft - 0.1 && t < B.store - 0.3 ? <Badge x={250} y={1250} show={pop(t, B.soft - 0.1, 0.4) * (1 - p(t, B.store - 0.5, 0.2))} bg={K.ok} icon="cpu" size={76}>software</Badge> : null}
  </>;
};
const LangStage: React.FC = () => {
  const t = useT(), a = l(4), no = t > B.not - 0.1, yes = t > B.lang - 0.1, ask = "SELECT * FROM customers;";
  return <>
    <Panel y={LOW} w={434} h={200} q={p(t, a, 0.5)} tone={no ? K.bad : K.ink} bg={no ? K.badBg : "#fff"}><Abs x={0} y={0} w={426} h={192} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 58, fontWeight: 760, color: no ? K.bad : K.ink, textDecoration: no ? "line-through" : "none" }}><Icon n={no ? "x" : "cpu"} size={74} color={no ? K.bad : K.ink} sw={2.8} />software</Abs></Panel>
    <Panel x={L + 456} y={LOW} w={434} h={200} q={p(t, a + 0.12, 0.5)} dashed={!yes} tone={yes ? K.wal : K.ink} bg={yes ? K.walBg : "#fff"}><Abs x={0} y={0} w={426} h={192} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 58, fontWeight: 760, color: yes ? K.wal : K.faint }}><Ico n={yes ? "check" : "pen"} size={74} color={yes ? K.wal : K.faint} sw={2.8} />language</Abs></Panel>
    <Panel y={LOW + 222} h={460} q={p(t, a + 0.25, 0.5)} icon="user" title="What do you want?" size={50}>
      {t < B.want ? <Box x={26} y={100} w={830} h={130} dashed size={54}><span style={{ color: K.faint }}>...</span></Box> : null}
      {t < B.ask ? <Box x={26} y={304} w={830} h={122} dashed size={54} r={30}><span style={{ color: K.faint }}>how do you ask?</span></Box> : null}
      <Box x={26} y={100} w={830} h={130} q={pop(t, B.want - 0.3, 0.45)} size={54} style={{ background: K.soft }}>“show me all my customers”</Box>
      <Wire pts={[[440, 238], [440, 294]]} draw={p(t, B.ask - 0.2, 0.4)} color={K.wal} w={10} arrow />
      <Abs x={26} y={304} w={830} h={122} style={{ borderRadius: 30, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 52, fontWeight: 660, lineHeight: "122px", padding: "0 34px", whiteSpace: "pre", opacity: p(t, B.ask - 0.3, 0.4) }}>{ask.slice(0, Math.max(0, Math.floor((t - B.ask) * 22)))}</Abs>
    </Panel>
  </>;
};
const Person: React.FC<{ x: number; y: number; s: number; c: string; q?: number }> = ({ x, y, s, c, q = 1 }) => q <= 0.001 ? null : <svg width={s} height={s * 1.15} viewBox="0 0 100 115" style={{ position: "absolute", left: x, top: y, transform: `scale(${mix(0.7, 1, q)})`, opacity: Math.min(1, q * 2) }}><circle cx={50} cy={27} r={24} fill={c} /><path d="M6 115c0-36 18-56 44-56s44 20 44 56z" fill={c} /></svg>;
const BK = Array.from({ length: 24 }, (_, i) => ({ w: 30 + ((i * 13) % 12), h: 104 + ((i * 29) % 34), c: ["#2160e8", "#6f9bf3", "#9fbdf7", "#3f76ec"][(i * 7) % 4] }));
const LibStage: React.FC = () => {
  const t = useT(), a = l(5), ask = p(t, B.say - 0.3, 0.4), give = t > B.lsql + 0.2;
  return <Panel y={LOW} h={BOT - LOW} q={p(t, a, 0.5)} icon="db" title="Think of a library" size={50}>
    {/* shelves */}
    <Abs x={488} y={100} w={370} h={440} style={{ borderRadius: 26, background: "#f2ece4", border: `5px solid ${t > B.books - 0.1 ? K.page : "#cbbfae"}` }} />
    {[0, 1, 2].map((r) => { let x = 506; return <React.Fragment key={r}>{BK.slice(r * 8, r * 8 + 8).map((b, i) => { const at = B.lib + 0.2 + (r * 8 + i) * 0.045, q = pop(t, at, 0.35), xx = x; x += b.w + 5; const gone = give && r === 1 && i === 2; return gone ? null : <Abs key={i} x={xx} y={236 + r * 140 - b.h} w={b.w} h={b.h} style={{ borderRadius: 6, background: t > B.books - 0.1 ? b.c : "#b4bac4", transform: `scaleY(${q})`, transformOrigin: "50% 100%" }} />; })}<Abs x={494} y={236 + r * 140} w={358} h={10} style={{ background: "#cbbfae" }} /></React.Fragment>; })}
    <Box x={488} y={560} w={370} h={94} tone={t > B.bdb - 0.1 ? DATA : undefined} solid={t > B.bdb - 0.1} q={pop(t, B.books - 0.1, 0.4)} size={44} r={28}>{t > B.bdb - 0.1 ? "books = database" : "books"}</Box>
    {ask <= 0 ? <Box x={26} y={128} w={400} h={128} dashed size={46}><span style={{ color: K.faint }}>how do you ask?</span></Box> : null}
    {([[488, 370, "what is this?", B.books], [242, 232, "who?", B.libn], [26, 200, "who?", B.you]] as [number, number, string, number][]).map(([x, ww, s, at]) => t < at ? <Box key={x} x={x} y={560} w={ww} h={94} dashed size={42} r={28}><span style={{ color: K.faint }}>{s}</span></Box> : null)}
    {/* librarian */}
    <Person x={292} y={290} s={150} c={t > B.libn - 0.1 ? K.ok : "#d5dae2"} q={pop(t, B.lib + 0.5, 0.5)} />
    <Abs x={262} y={446} w={210} h={94} style={{ borderRadius: "18px 18px 8px 8px", background: "#e4d9c9", border: "4px solid #cbbfae" }} />
    <Box x={242} y={560} w={232} h={94} tone={t > B.ldb - 0.1 ? SOFT : undefined} solid={t > B.ldb - 0.1} q={pop(t, B.libn - 0.1, 0.4)} size={t > B.ldb - 0.1 ? 48 : 44} r={28}>{t > B.ldb - 0.1 ? "= DBMS" : "librarian"}</Box>
    {/* you */}
    <Person x={40} y={362} s={156} c={t > B.you - 0.1 ? K.ink : "#d5dae2"} q={pop(t, B.lib + 0.7, 0.5)} />
    <Box x={26} y={560} w={200} h={94} q={pop(t, B.you - 0.1, 0.4)} size={44} r={28}>you</Box>
    {ask > 0 ? <><Abs x={26} y={128} w={400} h={128} style={{ borderRadius: 34, background: K.wal, color: "#fff", fontFamily: SANS, fontSize: t > B.lsql - 0.1 ? 60 : 44, fontWeight: 770, textAlign: "center", lineHeight: "128px", transform: `scale(${pop(t, B.say - 0.3, 0.4)})`, transformOrigin: "20% 100%", whiteSpace: "nowrap" }}>{t > B.lsql - 0.1 ? "= SQL" : "“this book, please”"}</Abs><svg width={60} height={50} style={{ position: "absolute", left: 92, top: 250, opacity: ask }}><path d="M0 0h54L14 44z" fill={K.wal} /></svg></> : null}
    {give ? (() => { const at = fly(t, B.lsql + 0.2, 0.9, [590, 262], [196, 420], -90); return <Abs x={at[0]} y={at[1]} w={42} h={118} style={{ borderRadius: 8, background: K.page, boxShadow: "0 14px 24px -8px rgba(24,32,48,.5)" }} />; })() : null}
  </Panel>;
};
const FitStage: React.FC = () => {
  const t = useT(), a = l(7), hit = t > B.pdb - 0.1, OPT: [string, string, Tone, boolean][] = [["Database", "books", DATA, false], ["DBMS", "librarian", SOFT, true], ["SQL", "language", LANG, false]], yAt = (i: number) => LOW + 176 + i * 172;
  const seek = t < B.which ? 0 : Math.min(1, lin(t, B.which, 0.1)), y = hit ? mix(yAt(0), yAt(1), io(t, B.pdb - 0.5, 0.5)) : mix(LOW + 176, yAt(1 + Math.sin((t - B.which) * 7)), seek);
  return <>
    <Panel y={LOW} h={154} q={p(t, a, 0.5)}><Abs x={0} y={0} w={SAFE - 8} h={146} style={{ display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 58, fontWeight: 770, letterSpacing: -1.4, whiteSpace: "nowrap" }}>Which one is PostgreSQL?</Abs></Panel>
    {OPT.map(([n, s, tone, ok], i) => { const no = !ok && t > (i === 2 ? B.pno : B.pdb + 0.3) - 0.1, good = ok && hit; return <Box key={n} x={L} y={yAt(i)} w={SAFE} h={156} q={pop(t, a + 0.2 + i * 0.12, 0.45)} tone={good ? tone : undefined} size={58} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22, opacity: no ? 0.45 : 1 }}><Ico n={[DATA_ICON, DBMS_ICON, SQL_ICON][i]} size={74} color={no ? K.faint : tone.c} sw={2.1} /><span style={{ textDecoration: no ? "line-through" : "none", color: no ? K.sub : undefined }}>{n}<span style={{ display: "block", fontSize: 40, fontWeight: 640, color: good && t > B.plib - 0.1 ? K.ok : K.sub }}>{s}</span></span></Box>; })}
    <Box x={L + 450} y={y + 24} w={416} h={108} tone={hit ? SOFT : undefined} solid={hit} q={pop(t, B.pg, 0.45)} size={56} r={99} style={{ background: hit ? K.ok : K.ink, borderColor: hit ? K.ok : K.ink, color: "#fff", boxShadow: "0 24px 40px -16px rgba(24,32,48,.5)" }}>{hit ? <Icon n="check" size={58} color="#fff" sw={3.2} /> : null}PostgreSQL</Box>
  </>;
};
const FromStage: React.FC = () => {
  const t = useT(), a = l(8), or = t > B.or - 0.1;
  return <>
    <Panel y={LOW} h={234} q={p(t, a, 0.5)} tone={or ? K.ok : K.ink} bg={or ? K.okBg : "#fff"} dashed={!or}><Txt x={34} y={20} size={42} weight={690} color={K.sub}>PostgreSQL is an</Txt><Txt x={32} y={82} size={84} weight={800} ls={-3.4} color={or ? K.ok : K.faint}>object-relational</Txt><Abs x={664} y={96}><Pill s="DBMS" bg={K.ok} size={52} show={pop(t, B.ordb - 0.1, 0.4)} /></Abs></Panel>
    <Panel y={LOW + 256} h={426} q={p(t, a + 0.15, 0.5)} icon="flag" title="Where it comes from" size={48}>
      {t < B.berk + 0.2 ? <Box x={26} y={102} w={830} h={130} dashed size={50}><span style={{ color: K.faint }}>which university?</span></Box> : null}
      <Box x={26} y={102} w={830} h={130} dashed={t < B.berk} q={pop(t, B.berk - 0.2, 0.5)} size={50} col gap={2}><span>University of California</span><span style={{ fontSize: 42, fontWeight: 650, color: K.sub }}>Berkeley</span></Box>
      {t < B.post ? <Box x={26} y={292} w={392} h={104} dashed size={50}><span style={{ color: K.faint }}>?</span></Box> : null}
      {t < B.came + 0.2 ? <Box x={464} y={292} w={392} h={104} dashed size={50}><span style={{ color: K.faint }}>?</span></Box> : null}
      <Wire pts={[[230, 236], [230, 284]]} draw={p(t, B.post - 0.4, 0.4)} color={K.ink} w={9} arrow />
      <Box x={26} y={292} w={392} h={104} q={pop(t, B.post - 0.15, 0.45)} size={54} style={{ background: K.ink, color: "#fff", borderColor: K.ink }}>POSTGRES</Box>
      <Wire pts={[[424, 344], [456, 344]]} draw={p(t, B.came - 0.15, 0.3)} color={K.ok} w={9} arrow />
      <Box x={464} y={292} w={392} h={104} tone={SOFT} solid q={pop(t, B.came, 0.45)} size={56}>PostgreSQL</Box>
    </Panel>
  </>;
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.rel + 0.5) return null;
  const lib = t > l(5) - 0.1 && t < l(7) - 0.1, pg = t > B.pdb ? 1 : 0;
  const hot = t < l(3) - 0.1 ? (t > B.db - 0.1 ? 2 : -1) : t < l(4) - 0.1 ? 1 : t < l(5) - 0.1 ? 0 : t < l(6) - 0.1 ? (t > B.books - 0.1 ? 2 : -1) : t < B.say - 0.2 ? 1 : t < l(7) - 0.1 ? 0 : 1;
  return (
    <World a={T.board} b={T.rel} cam={boardCam}>
      <Trio db={pop(t, B.db - 0.15, 0.5)} dbms={pop(t, B.dbms - 0.15, 0.5)} sql={pop(t, B.sql - 0.15, 0.5)} pg={pg} flow={p(t, B.lang, 0.5)} hot={hot}
        roles={lib ? [t > B.lsql - 0.1 ? "your question" : "language", t > B.ldb - 0.1 ? "the librarian" : "software", t > B.bdb - 0.1 ? "the books" : "data"] : ["language", "software", "data"]} />
      <Stage a={T.board} b={l(3) - 0.1}><DataStage /></Stage>
      <Stage a={l(3) - 0.1} b={l(4) - 0.1}><SoftStage /></Stage>
      <Stage a={l(4) - 0.1} b={l(5) - 0.1}><LangStage /></Stage>
      <Stage a={l(5) - 0.1} b={l(7) - 0.1}><LibStage /></Stage>
      <Stage a={l(7) - 0.1} b={l(8) - 0.1}><FitStage /></Stage>
      <Stage a={l(8) - 0.1} b={T.rel + 1}><FromStage /></Stage>
    </World>
  );
};

// ===== 4. Relational =====
const R = { tab: w(9, "tables"), rows: w(9, "rows"), table: w(9, "table"), row: w(9, "row"), cols: w(9, "columns"), col: w(9, "column"), dt: w(9, "data", 1), type: w(9, "type") };
const relCam = calm(T.rel, R.table, R.col);
const COLS: [string, string, number, number][] = [["id", "integer", 28, 224], ["name", "text", 264, 330], ["joined", "date", 606, 362]];
const CUST = [["1", "Asha", "2026-01-12"], ["2", "Ravi", "2026-02-03"], ["3", "Kiran", "2026-02-20"], ["4", "Divya", "2026-03-08"]];
const Rel: React.FC = () => {
  const t = useT(), ci = t > R.cols - 0.1 && t < R.col - 0.15, ti = t > R.col - 0.1, hr = t > R.row - 0.15 && t < R.col - 0.15 ? Math.min(3, Math.floor((t - R.row + 0.15) / 0.42)) : -1;
  return (
    <World a={T.rel} b={T.hist} cam={relCam} from="right">
      <Panel y={TOP} w={WIDE} h={640} icon="db" title="table: customers" size={50} tone={K.page} right={<Pill s="rows" bg={K.page} size={40} show={pop(t, R.rows - 0.1, 0.4)} />}>
        {COLS.map(([n, ty, x, ww], i) => { const q = pop(t, T.rel + 0.35 + i * 0.12, 0.4); return <Abs key={n} x={x} y={98} w={ww} h={92} style={{ borderRadius: 22, background: ci || ti ? K.ink : K.soft, color: ci || ti ? "#fff" : K.ink, fontFamily: MONO, fontSize: 46, fontWeight: 740, lineHeight: "92px", paddingLeft: 24, transform: `scale(${q})`, opacity: Math.min(1, q * 2) }}>{n}</Abs>; })}
        {CUST.map((_, k) => COLS.map(([n, , x, ww]) => <Abs key={`g${k}${n}`} x={x} y={204 + k * 104} w={ww} h={90} style={{ borderRadius: 22, border: `4px dashed ${K.line}` }} />))}
        {CUST.map((r, k) => { const q = p(t, R.rows - 0.25 + k * 0.2, 0.45); return r.map((v, i) => <Abs key={`${k}${i}`} x={COLS[i][2]} y={204 + k * 104 + (1 - q) * 18} w={COLS[i][3]} h={90} style={{ borderRadius: 22, background: hr === k ? K.page : K.pageBg, border: `4px solid ${hr === k ? K.page : DATA.line}`, color: hr === k ? "#fff" : K.ink, fontFamily: MONO, fontSize: i === 2 ? 44 : 46, fontWeight: 660, lineHeight: "82px", paddingLeft: 22, opacity: q, whiteSpace: "nowrap" }}>{v}</Abs>); })}
      </Panel>
      <Panel y={970} h={168} q={p(t, T.rel + 0.5, 0.5)} tone={hr >= 0 || ci ? K.page : K.ink} bg={hr >= 0 || ci ? K.pageBg : "#fff"}><Txt x={34} y={18} size={46} weight={770} color={t > R.row - 0.15 ? K.page : K.ink}>every row</Txt><Txt x={34} y={84} size={46} weight={640} color={t > R.cols - 0.1 ? K.ink : K.faint}>has the same named columns</Txt></Panel>
      <Panel y={1160} h={BOT - 1160} q={p(t, T.rel + 0.65, 0.5)} icon="index" title="every column has one data type" size={48} tone={ti ? K.page : K.ink} bg={ti ? K.pageBg : "#fff"} dashed={!ti}>
        {COLS.map(([n, ty], i) => { const q = pop(t, R.col + i * 0.25, 0.45), g = pop(t, R.dt + i * 0.2, 0.4); return <React.Fragment key={n}>
          {q < 1 ? <Box x={26 + i * 282} y={102} w={266} h={100} dashed size={46} r={26}><span style={{ color: K.faint }}>column</span></Box> : null}
          {g < 1 ? <Box x={26 + i * 282} y={230} w={266} h={100} dashed size={46} r={26}><span style={{ color: K.faint }}>type</span></Box> : null}
          <Box x={26 + i * 282} y={102} w={266} h={100} q={q} size={46} mono r={26} style={{ background: K.ink, color: "#fff", borderColor: K.ink }}>{n}</Box>
          <Wire pts={[[159 + i * 282, 204], [159 + i * 282, 226]]} draw={p(t, R.dt + i * 0.2 - 0.1, 0.2)} color={K.page} w={9} />
          <Box x={26 + i * 282} y={230} w={266} h={100} q={g} size={48} mono r={26} tone={DATA} solid>{ty}</Box>
        </React.Fragment>; })}
      </Panel>
    </World>
  );
};

// ===== 5. 1994 and 1996. Source: "A Brief History of PostgreSQL" in the official manual =====
const G = { y94: l(10), post: w(10, "POSTGRES"), sql: w(10, "SQL"), int: w(10, "interpreter"), add: w(10, "add"), y96: w(10, "1996"), pg: w(10, "PostgreSQL"), name: w(10, "పేరు") };
const histCam = calm(T.hist, G.sql, G.y96);
const Hist: React.FC = () => {
  const t = useT(), plug = io(t, G.add - 0.6, 0.7), two = t > G.y96 - 0.1;
  return (
    <World a={T.hist} b={T.term} cam={histCam}>
      <Panel y={TOP} w={WIDE} h={540}>
        <Wire pts={[[60, 210], [930, 210]]} draw={p(t, T.hist + 0.2, 0.5) * 0.5 + 0.5 * p(t, G.y96 - 0.4, 0.6)} color={K.ink} w={11} />
        {([["1994", 60, G.y94 - 0.1], ["1996", 560, G.y96 - 0.1]] as [string, number, number][]).map(([y, x, at]) => { const q = pop(t, at, 0.5); return <React.Fragment key={y}><Txt x={x} y={24} size={146} mono weight={790} color={q > 0 ? K.ink : "#d5dae2"}>{y}</Txt><Abs x={x + 6} y={188} w={46} h={46} style={{ borderRadius: 99, background: q > 0 ? K.ink : "#fff", border: `8px solid ${q > 0 ? K.ink : "#d5dae2"}` }} /></React.Fragment>; })}
        <Box x={40} y={274} w={440} h={222} tone={LANG} q={pop(t, G.post - 0.2, 0.45)} col size={44} gap={8}><span style={{ fontSize: 56, color: K.ink }}>POSTGRES</span><span style={{ opacity: p(t, G.sql - 0.1, 0.3) }}>+ SQL interpreter</span><span style={{ fontSize: 38, fontWeight: 640, color: K.sub, opacity: p(t, G.add, 0.3) }}>released as Postgres95</span></Box>
        <Box x={520} y={274} w={440} h={222} tone={two ? SOFT : undefined} dashed={!two} q={pop(t, T.hist + 0.4, 0.45)} col size={44} gap={8}>{two ? <><span style={{ color: K.ink }}>a new name</span><span style={{ fontSize: 72, fontWeight: 800, letterSpacing: -2.4, opacity: p(t, G.pg - 0.1, 0.3) }}>PostgreSQL</span></> : <span style={{ color: K.faint, fontSize: 70 }}>?</span>}</Box>
      </Panel>
      <Panel y={868} h={BOT - 868} q={p(t, T.hist + 0.35, 0.5)} title="Read the name" icon="pen" size={50}>
        <Box x={26} y={110} w={476} h={150} q={pop(t, G.post - 0.1, 0.45)} size={80} style={{ background: K.ink, color: "#fff", borderColor: K.ink }}>POSTGRES</Box>
        {t < G.sql + 0.2 ? <Box x={580} y={110} w={276} h={150} dashed size={80}><span style={{ color: K.faint }}>?</span></Box> : null}
        <Txt x={512} y={126} size={96} weight={780} color={plug > 0.5 ? K.ink : K.faint}>+</Txt>
        <Box x={580} y={110} w={276} h={150} tone={LANG} solid={plug > 0.5} q={pop(t, G.sql - 0.1, 0.4)} size={88}>SQL</Box>
        <Wire pts={[[440, 276], [440, 340]]} draw={p(t, G.pg - 0.2, 0.4)} color={K.ok} w={11} arrow />
        <Box x={26} y={356} w={830} h={252} tone={t > G.pg - 0.1 ? SOFT : undefined} solid={t > G.pg - 0.1} dashed={t < G.pg - 0.1} q={1} size={140} style={{ letterSpacing: -5 }}>{t > G.pg - 0.1 ? <span style={{ fontWeight: 810, transform: `scale(${pop(t, G.pg - 0.1, 0.45)})` }}>PostgreSQL</span> : <span style={{ color: K.faint }}>?</span>}</Box>
      </Panel>
    </World>
  );
};

// ===== 6. Real output from a fresh PostgreSQL 16 test server (2026-12-16) =====
const DB = "appdb=# ", D2 = "appdb-# ";
const M = { con: w(11, "appdb"), cr: w(11, "table") - 0.5, ins: w(11, "row") - 0.5, sel: w(12, "SELECT") - 0.1, ret: w(12, "return") - 0.5, cat: w(13, "databases") - 0.2, four: w(13, "నాలుగు"), show: w(13, "catalog"), ours: w(14, "appdb"), pg: w(14, "postgres"), t1: w(14, "template1"), t0: w(14, "template0"), init: w(14, "initialize") };
const pages: TermPage[] = [
  { from: T.term, to: M.cr - 0.1, lines: [{ t: l(11) - 0.05, pr: "$ ", s: "psql appdb", cps: 16 }, { t: M.con + 0.1, k: "out", s: "psql (16.15 (Ubuntu 16.15-0ubuntu0.24.04.1))" }, { t: M.con + 0.1, k: "out", s: "Type \"help\" for help." }, { t: M.con + 0.15, k: "out", s: "" }, { t: M.con + 0.2, pr: DB, s: "" }], marks: [{ t: w(11, "connect"), line: 4, col: 0, len: 7, color: K.page }] },
  { from: M.cr - 0.1, to: l(13) - 0.15, lines: [
    { t: M.cr, pr: DB, s: "CREATE TABLE books", cps: 60 }, { t: M.cr + 0.35, pr: D2, s: "  (id int, title text);", cps: 60 }, { t: M.cr + 0.8, k: "out", s: "CREATE TABLE" },
    { t: M.ins, pr: DB, s: "INSERT INTO books", cps: 70 }, { t: M.ins + 0.3, pr: D2, s: "  VALUES (1, 'SQL basics');", cps: 70 }, { t: M.ins + 0.75, k: "out", s: "INSERT 0 1" },
    { t: M.sel, pr: DB, s: "SELECT * FROM books;", cps: 18 }, { t: M.ret, k: "out", s: " id |   title" }, { t: M.ret, k: "out", s: "----+------------" }, { t: M.ret + 0.1, k: "out", s: "  1 | SQL basics" }, { t: M.ret + 0.15, k: "out", s: "(1 row)" },
  ], marks: [{ t: M.ret + 0.35, line: 9, col: 1, len: 15, color: K.page }] },
  { from: l(13) - 0.15, to: 999, lines: [
    { t: M.cat, pr: DB, s: "SELECT datname FROM pg_database;", cps: 26 }, { t: M.show, k: "out", s: "  datname" }, { t: M.show, k: "out", s: "-----------" }, { t: M.show + 0.1, k: "out", s: " postgres" }, { t: M.show + 0.2, k: "out", s: " appdb" }, { t: M.show + 0.3, k: "out", s: " template1" }, { t: M.show + 0.4, k: "out", s: " template0" }, { t: M.show + 0.5, k: "out", s: "(4 rows)" },
  ], marks: [{ t: M.four, line: 7, col: 0, len: 8, color: K.page }, { t: M.ours, line: 4, col: 1, len: 5, color: K.page }, { t: M.pg, line: 3, col: 1, len: 8, color: "#4b5666" }, { t: M.t1, line: 5, col: 1, len: 9, color: "#4b5666" }, { t: M.t0, line: 6, col: 1, len: 9, color: "#4b5666" }] },
];
const termCam = calm(T.term, l(12) - 0.2, l(13) - 0.2, l(14) - 0.2);
const DBS: [string, string, number][] = [["appdb", "ours", M.ours], ["postgres", "made at initialization", M.pg], ["template1", "made at initialization", M.t1], ["template0", "made at initialization", M.t0]];
const TermScene: React.FC = () => {
  const t = useT(), v2 = t > l(13) - 0.15;
  const FLOW: [string, string, string, Tone, number][] = [[SQL_ICON, "SQL", t > M.sel ? "SELECT asks for data" : t > M.ins ? "INSERT adds a row" : t > M.cr ? "CREATE TABLE" : "what we type in psql", LANG, T.term + 0.6], [DBMS_ICON, "PostgreSQL", t > M.ret ? "returns 1 row" : t > M.cr + 0.8 ? "runs the request" : "the DBMS", SOFT, T.term + 0.9], [DATA_ICON, "appdb", t > M.ins + 0.75 ? "books: 1 row stored" : t > M.cr + 0.8 ? "books: empty table" : "the database", DATA, M.con - 0.1]];
  const busy = t > M.ret - 0.2 ? 2 : t > M.sel ? 0 : t > M.ins + 0.7 ? 2 : t > M.ins ? 0 : t > M.cr + 0.75 ? 2 : t > M.cr ? 0 : -1;
  return (
    <World a={T.term} b={T.clus} cam={termCam}>
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={662} title="psql: appdb" pages={pages} /></Abs>
      {!v2 ? FLOW.map(([ic, n, s, tone, at], i) => <Box key={n} x={L} y={1034 + i * 165} w={SAFE} h={150} q={pop(t, at, 0.45)} tone={tone} solid={busy === i} size={56} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 24 }}><Ico n={ic} size={74} color={busy === i ? "#fff" : tone.c} sw={2.1} />{n}<span style={{ marginLeft: "auto", fontSize: 42, fontWeight: 660, color: busy === i ? "#fff" : K.ink }}>{s}</span></Box>)
        : DBS.map(([n, s, at], i) => { const q = pop(t, l(13) - 0.1 + i * 0.1, 0.45), h = t > at - 0.1, mine = i === 0, known = t > M.show + 0.1 + i * 0.1; return <Box key={n} dashed={!known} x={L + (i % 2) * 453} y={1036 + Math.floor(i / 2) * 249} w={437} h={232} q={q} tone={h && mine ? DATA : undefined} solid={h && mine} col gap={10} size={54} style={h && !mine ? { borderColor: K.ink, background: "#fff" } : undefined}><Icon n="db" size={76} color={h ? (mine ? "#fff" : K.ink) : K.faint} sw={2} /><span style={{ fontFamily: MONO, color: known ? undefined : K.faint }}>{known ? n : "?"}</span><span style={{ fontSize: 36, fontWeight: 660, color: h && mine ? "#fff" : K.sub, opacity: h && (mine || t > M.init - 0.15) ? 1 : 0 }}>{s}</span></Box>; })}
    </World>
  );
};

// ===== 7. Database cluster =====
const C = { run: w(15, "running"), pg: w(15, "PostgreSQL"), srv: w(15, "server"), man: w(15, "manage"), dbs: w(15, "databases"), clu: w(15, "cluster"), tog: w(15, "అన్నింటినీ") };
const clusCam = calm(T.clus, C.man, C.clu);
const Cluster: React.FC = () => {
  const t = useT(), c = p(t, C.tog - 0.1, 0.9), cl = t > C.clu - 0.65, N = 60;
  return (
    <World a={T.clus} b={T.myth} cam={clusCam}>
      <Abs x={L} y={TOP} w={WIDE} h={396} style={{ borderRadius: 44, background: K.okBg, border: `5px solid ${K.ok}` }}>
        <Abs x={30} y={30} w={930} h={150} style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: SANS, color: K.ok, fontSize: 76, fontWeight: 800, letterSpacing: -2.4, whiteSpace: "nowrap" }}><Ico n={DBMS_ICON} size={120} color={K.ok} sw={1.9} /><span>PostgreSQL<span style={{ display: "block", fontSize: 46, fontWeight: 670, color: K.ink, letterSpacing: -0.6 }}>one running server</span></span><span style={{ marginLeft: "auto" }}><Pill s="running" icon="check" bg={K.ok} size={44} show={pop(t, C.run - 0.1, 0.4)} /></span></Abs>
        <svg width={930} height={150} style={{ position: "absolute", left: 30, top: 212 }}><rect width={930} height={150} rx={30} fill="#fff" /><polyline fill="none" stroke={K.ok} strokeWidth={8} strokeLinejoin="round" points={Array.from({ length: N + 1 }, (_, i) => { const u = ((i / N) * 3 + t * 0.7) % 1, v = u > 0.4 && u < 0.46 ? -46 : u >= 0.46 && u < 0.53 ? 40 : 0; return `${20 + (i / N) * 890},${78 + v}`; }).join(" ")} /></svg>
      </Abs>
      <Wire pts={[[485, TOP + 396], [485, 800]]} draw={p(t, C.man - 0.2, 0.4)} color={K.ok} w={12} flow={p(t, C.man, 0.4)} />
      <Box x={530} y={718} w={440} h={78} tone={SOFT} q={pop(t, C.man, 0.4)} size={42} r={99}>manages all of them</Box>
      <Abs x={L} y={806} w={SAFE} h={BOT - 806} style={{ borderRadius: 48, background: cl ? K.ink : c > 0.1 ? "#e9ecf1" : "transparent", border: `7px ${cl ? "solid" : "dashed"} ${c > 0.1 ? K.ink : "#c3c9d2"}` }}>
        <Abs x={0} y={14} w={SAFE - 14} h={110} style={{ textAlign: "center", fontFamily: SANS, fontSize: 80, fontWeight: 800, letterSpacing: -2.6, lineHeight: "110px", color: cl ? "#fff" : K.faint, whiteSpace: "nowrap" }}>{cl ? "database cluster" : "all together = ?"}</Abs>
        {DBS.map(([n], i) => { const q = pop(t, T.clus + 0.5 + i * 0.15, 0.45), hot = t > C.dbs - 0.1 + i * 0.16; return <Box key={n} x={26 + (i % 2) * 418} y={140 + Math.floor(i / 2) * 278} w={404} h={262} q={q} tone={DATA} solid={hot && !cl} col gap={12} size={58} mono style={cl ? { background: "#fff" } : undefined}><Icon n="db" size={116} color={hot && !cl ? "#fff" : K.page} sw={1.9} />{n}</Box>; })}
      </Abs>
    </World>
  );
};

// ===== 8. Knowing SQL is not knowing PostgreSQL. VACUUM, COPY, CREATE INDEX: "Compatibility" in the manual =====
const Q = { sql: l(16), pg: w(16, "PostgreSQL", 0), no: w(16, "కాదు"), s2: w(16, "SQL", 1), lang: w(16, "language"), p2: w(16, "PostgreSQL", 1), sys: w(16, "system"), std: w(16, "standard"), not: w(16, "లేని"), feat: w(16, "features") };
const mythCam = calm(T.myth, Q.s2, Q.std - 0.4);
const Myth: React.FC = () => {
  const t = useT(), no = t > Q.no - 0.15, lg = t > Q.lang - 0.1, sy = t > Q.sys - 0.1, st = t > Q.std - 0.35, sq = t > Q.s2 - 0.1;
  return (
    <World a={T.myth} b={T.ord} cam={mythCam} from="right">
      <Panel y={TOP} w={WIDE} h={524}>
        <Box x={24} y={26} w={392} h={320} tone={lg ? LANG : undefined} q={pop(t, T.myth + 0.2, 0.45)} col size={70} gap={14}><Ico n={SQL_ICON} size={116} color={lg ? K.wal : K.ink} sw={1.9} />SQL<span style={{ fontSize: 46, color: lg ? K.ink : K.faint }}>{lg ? "a language" : "I know it"}</span></Box>
        <Box x={576} y={26} w={392} h={320} tone={sy ? SOFT : undefined} q={pop(t, Q.pg - 0.2, 0.45)} col size={58} gap={14}><Ico n={DBMS_ICON} size={116} color={sy ? K.ok : K.ink} sw={1.9} />PostgreSQL<span style={{ fontSize: 46, color: sy ? K.ink : K.faint }}>{sy ? "a system" : "so I know it"}</span></Box>
        <Abs x={426} y={114} w={140} h={140} style={{ borderRadius: 99, background: no ? K.bad : K.ink, color: "#fff", fontFamily: SANS, fontSize: 110, fontWeight: 800, textAlign: "center", lineHeight: "132px", transform: `scale(${no ? mix(0.6, 1, pop(t, Q.no - 0.15, 0.4)) : pop(t, Q.pg, 0.4)})` }}>{no ? "≠" : "="}</Abs>
        <Abs x={24} y={370} w={944} h={122} style={{ borderRadius: 30, background: no ? K.badBg : K.soft, color: no ? K.bad : K.faint, fontFamily: SANS, fontSize: 56, fontWeight: 770, letterSpacing: -1.4, textAlign: "center", lineHeight: "122px", whiteSpace: "nowrap" }}>{no ? "SQL is not the same as PostgreSQL" : "SQL = PostgreSQL ?"}</Abs>
      </Panel>
      <Panel y={852} h={BOT - 852} q={p(t, T.myth + 0.4, 0.5)} tone={st ? K.ok : K.ink} bg={st ? K.okBg : "#fff"} dashed={!st} icon={DBMS_ICON} title="Inside PostgreSQL" size={50}>
        <Box x={26} y={102} w={400} h={526} tone={sq ? LANG : undefined} dashed={!sq} q={1} col size={52} gap={22} style={{ background: "#fff" }}><span style={{ color: sq ? K.wal : K.faint }}>{st ? "SQL standard" : "SQL"}</span>{["SELECT", "INSERT", "UPDATE", "DELETE"].map((s, i) => <span key={s} style={{ fontFamily: MONO, fontSize: 48, fontWeight: 660, color: "#fff", background: t > Q.s2 + i * 0.15 ? K.wal : "#c3c9d2", borderRadius: 20, padding: "8px 0", width: 320, textAlign: "center", transform: `scale(${pop(t, T.myth + 0.7 + i * 0.12, 0.4)})` }}>{s}</span>)}</Box>
        <Box x={448} y={102} w={408} h={526} tone={t > Q.not - 0.1 ? SOFT : undefined} dashed={t < Q.not - 0.1} q={1} col size={46} gap={26} style={{ background: "#fff" }}><span style={{ color: t > Q.not - 0.1 ? K.ok : K.faint, textAlign: "center" }}>{st ? <>not in the<br />SQL standard</> : <>PostgreSQL<br />also has ...</>}</span>{["VACUUM", "COPY", "CREATE INDEX"].map((s, i) => <span key={s} style={{ fontFamily: MONO, fontSize: 46, fontWeight: 660, color: "#fff", background: t > Q.not + i * 0.22 ? K.ok : "#c3c9d2", borderRadius: 20, padding: "12px 0", width: 356, textAlign: "center", transform: `scale(${pop(t, T.myth + 1 + i * 0.12, 0.4)})` }}>{t > Q.not + i * 0.22 ? s : "?"}</span>)}</Box>
      </Panel>
    </World>
  );
};

// ===== 9. No guaranteed order: real output =====
const O = { rows: w(17, "rows"), g: w(17, "guarantee"), no: w(17, "లేదు"), by: w(17, "ORDER", 2), b2: w(17, "BY") };
const ordPages: TermPage[] = [
  { from: T.ord, to: w(17, "ORDER", 1) - 0.1, lines: [
    { t: T.ord + 0.1, k: "note", s: "-- the table has 3 rows now" }, { t: T.ord + 0.25, pr: DB, s: "UPDATE books SET title = 'SQL guide'", cps: 90 }, { t: T.ord + 0.6, pr: D2, s: " WHERE id = 1;", cps: 90 }, { t: T.ord + 0.85, k: "out", s: "UPDATE 1" },
    { t: T.ord + 1.0, pr: DB, s: "SELECT id, title FROM books;", cps: 60 }, { t: O.rows, k: "out", s: " id |   title" }, { t: O.rows, k: "out", s: "----+-----------" }, { t: O.rows + 0.1, k: "out", s: "  2 | Indexes" }, { t: O.rows + 0.1, k: "out", s: "  3 | Backups" }, { t: O.rows + 0.1, k: "out", s: "  1 | SQL guide" }, { t: O.rows + 0.1, k: "out", s: "(3 rows)" },
  ], marks: [{ t: O.g - 0.2, line: 7, col: 1, len: 2, color: K.bad }, { t: O.g - 0.1, line: 8, col: 1, len: 2, color: K.bad }, { t: O.g, line: 9, col: 1, len: 2, color: K.bad }] },
  { from: w(17, "ORDER", 1) - 0.1, to: 999, lines: [
    { t: w(17, "ORDER", 1), pr: DB, s: "SELECT id, title FROM books", cps: 60 }, { t: O.by - 0.5, pr: D2, s: " ORDER BY id;", cps: 30 }, { t: O.b2, k: "out", s: " id |   title" }, { t: O.b2, k: "out", s: "----+-----------" }, { t: O.b2 + 0.05, k: "out", s: "  1 | SQL guide" }, { t: O.b2 + 0.05, k: "out", s: "  2 | Indexes" }, { t: O.b2 + 0.05, k: "out", s: "  3 | Backups" }, { t: O.b2 + 0.05, k: "out", s: "(3 rows)" },
  ], marks: [{ t: O.by, line: 1, col: 9, len: 8, color: K.wal }, { t: O.b2 + 0.15, line: 4, col: 1, len: 2, color: K.page }, { t: O.b2 + 0.2, line: 5, col: 1, len: 2, color: K.page }, { t: O.b2 + 0.25, line: 6, col: 1, len: 2, color: K.page }] },
];
const ordCam = calm(T.ord, w(17, "ORDER", 1) - 0.2);
const ORDROW: [string, string, number, number][] = [["1", "SQL guide", 2, 0], ["2", "Indexes", 0, 1], ["3", "Backups", 1, 2]];
const Order: React.FC = () => {
  const t = useT(), s = io(t, O.b2 - 0.35, 0.8), fixed = t > O.by - 0.1;
  return (
    <World a={T.ord} b={T.layer} cam={ordCam}>
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={628} title="psql: appdb" pages={ordPages} /></Abs>
      <Panel y={996} h={BOT - 996} q={p(t, T.ord + 0.3, 0.5)} size={50} title={fixed ? "ORDER BY id" : "without ORDER BY"} icon={fixed ? "bars" : "x"} tone={fixed ? K.wal : t > O.g - 0.1 ? K.bad : K.ink} bg={fixed ? K.walBg : "#fff"} right={fixed ? <Pill s="sorted" icon="check" bg={K.wal} size={38} show={pop(t, O.b2 + 0.2, 0.4)} /> : <Pill s="no guarantee" bg={K.bad} size={38} show={pop(t, O.no - 0.2, 0.4)} />}>
        {ORDROW.map(([id, n, from, to], i) => { const q = p(t, O.rows - 0.6 + from * 0.15, 0.4), y = 106 + mix(from, to, s) * 136, sw = Math.sin(Math.PI * s) * (i === 0 ? 60 : -20); return <Box key={id} x={26 + sw} y={y} w={790} h={120} q={q} tone={DATA} size={54} mono style={{ justifyContent: "flex-start", padding: "0 30px", gap: 34, zIndex: 3 - i, color: K.ink }}><span style={{ width: 84, height: 84, borderRadius: 24, background: s > 0.9 ? K.page : t > O.g - 0.1 && !fixed ? K.bad : K.page, color: "#fff", textAlign: "center", lineHeight: "84px" }}>{id}</span>{n}</Box>; })}
      </Panel>
    </World>
  );
};

// ===== 10. Which layer? =====
const Z = { hab: w(18, "అలవాటు"), prob: w(18, "Problem"), lay: w(18, "layer"), look: w(18, "చూడండి"), data: w(18, "Data"), srv: w(18, "server"), sql: w(18, "SQL") };
const LAY: [string, string, string, Tone, number][] = [[SQL_ICON, "SQL", "the statements being sent", LANG, Z.sql], [DBMS_ICON, "Server", "connections, resources, settings", SOFT, Z.srv], [DATA_ICON, "Data", "what is stored in the tables", DATA, Z.data]];
const layCam = calm(T.layer, Z.prob, Z.data);
const Layer: React.FC = () => {
  const t = useT(), bad = t > Z.prob - 0.1, cy = [0, 1, 2].map((i) => 724 + i * 270), now = t > Z.sql - 0.15 ? 0 : t > Z.srv - 0.15 ? 1 : t > Z.data - 0.15 ? 2 : -1;
  return (
    <World a={T.layer} b={T.recap} cam={layCam}>
      <Panel y={TOP} w={WIDE} h={384} tone={bad ? K.bad : K.ink} bg={bad ? K.badBg : "#fff"}>
        <Abs x={30} y={30} w={932} h={170} style={{ display: "flex", alignItems: "center", gap: 28, fontFamily: SANS, fontSize: 104, fontWeight: 810, letterSpacing: -4, color: bad ? K.bad : K.ink, whiteSpace: "nowrap" }}><Ico n={bad ? "bolt" : "user"} size={136} color={bad ? K.bad : K.ink} sw={1.9} />{bad ? "Problem!" : "DBA habit"}</Abs>
        <Abs x={30} y={216} w={932} h={130} style={{ borderRadius: 34, background: t > Z.lay - 0.1 ? K.ink : K.soft, color: t > Z.lay - 0.1 ? "#fff" : K.faint, fontFamily: SANS, fontSize: 68, fontWeight: 780, letterSpacing: -1.8, textAlign: "center", lineHeight: "130px", whiteSpace: "nowrap" }}>{t > Z.lay - 0.1 ? "First ask: which layer?" : "First ask ..."}</Abs>
      </Panel>
      {LAY.map(([ic, n, s, tone, at], i) => { const q = pop(t, T.layer + 0.4 + i * 0.16, 0.45), h = t > at - 0.15, act = now === i; return <React.Fragment key={n}>
        <Box x={L} y={cy[i]} w={SAFE} h={252} q={q} tone={h ? tone : undefined} solid={act} size={84} style={{ justifyContent: "flex-start", padding: "0 38px", gap: 32, boxShadow: act ? "0 34px 54px -24px rgba(24,32,48,.5)" : "none" }}><Ico n={ic} size={128} color={act ? "#fff" : h ? tone.c : K.ink} sw={1.9} /><span>{n}?<span style={{ display: "block", fontSize: 44, fontWeight: 640, letterSpacing: -0.4, color: act ? "#fff" : K.sub }}>{s}</span></span></Box>
      </React.Fragment>; })}
    </World>
  );
};

// ===== 11. Recap =====
const V = { d: l(19), d2: w(19, "data"), m: w(19, "DBMS", 0), m2: w(19, "software"), s: w(19, "SQL", 0), s2: w(19, "language"), p: w(19, "PostgreSQL"), ps: w(19, "SQL", 1), pd: w(19, "DBMS", 1) };
const recCam = calm(T.recap, V.s, V.p);
const REC: [string, string, string, Tone, number, number][] = [[DATA_ICON, "Database", "data", DATA, V.d, V.d2], [DBMS_ICON, "DBMS", "software", SOFT, V.m, V.m2], [SQL_ICON, "SQL", "language", LANG, V.s, V.s2]];
const Recap: React.FC = () => {
  const t = useT(), hot = t > V.p ? 1 : t > V.s - 0.1 ? 0 : t > V.m - 0.1 ? 1 : 2, big = t > V.p - 0.1;
  return (
    <World a={T.recap} b={T.outro} cam={recCam}>
      <Trio sql={pop(t, T.recap + 0.16, 0.3)} dbms={pop(t, T.recap + 0.08, 0.3)} db={pop(t, T.recap, 0.3)} flow={1} pg={big ? 1 : 0} hot={hot} />
      {REC.map(([ic, a, b, tone, at, at2], i) => { const h = t > at - 0.1, k = t > at2 - 0.1; return <Box key={a} x={L} y={LOW + 8 + i * 142} w={SAFE} h={128} q={pop(t, T.recap + 0.1 + i * 0.1, 0.35)} tone={h ? tone : undefined} size={60} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 24 }}><Ico n={ic} size={74} color={h ? tone.c : K.faint} sw={2.1} /><span style={{ width: 320 }}>{a}</span><span style={{ color: K.sub }}>=</span><span style={{ marginLeft: 16, color: k ? K.ink : K.faint }}>{k ? b : "?"}</span></Box>; })}
      <Box x={L} y={LOW + 440} w={SAFE} h={BOT - LOW - 440} tone={big ? SOFT : undefined} solid={big} dashed={!big} q={pop(t, T.recap + 0.45, 0.35)} col gap={4} size={96} style={{ letterSpacing: -3.4 }}>PostgreSQL<span style={{ fontSize: 60, fontWeight: 700, letterSpacing: -1, opacity: p(t, V.ps - 0.1, 0.3) }}>a DBMS that speaks SQL</span></Box>
    </World>
  );
};

// ===== 12. Closing card =====
const outCam = calm(T.outro, w(20, "Miss"));
const Outro: React.FC = () => {
  const t = useT(), ar = w(20, "architecture"), N: [string, string, number][] = [["client", "clients", ar - 0.5], ["cpu", "processes", ar], ["disk", "data files", ar + 0.5]], sub = w(20, "subscribe") + 0.1, done = t > sub + 0.05;
  return (
    <World a={T.outro} b={END + 5} cam={outCam}>
      <Panel y={TOP} w={WIDE} h={694}>
        <Txt x={40} y={30} size={44} weight={720} color={K.sub}>Episode 3</Txt>
        <Txt x={36} y={86} size={112} weight={800} ls={-4.8} o={0.3 + 0.7 * p(t, w(20, "PostgreSQL") - 0.15)}>PostgreSQL</Txt>
        <Txt x={36} y={204} size={112} weight={800} ls={-4.8} o={0.3 + 0.7 * p(t, ar - 0.15)}>architecture</Txt>
        {N.map(([ic, n, at], i) => { const q = pop(t, at - 0.1, 0.5), h = t > at - 0.1; return <Abs key={n} x={30 + i * 318} y={366} w={300} h={290} style={{ borderRadius: 40, background: h ? K.soft : "#fff", border: `5px ${h ? "solid" : "dashed"} ${h ? K.ink : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 52, fontWeight: 770, letterSpacing: -1.2, color: h ? K.ink : K.faint, transform: `scale(${h ? mix(0.88, 1, q) : 1})` }}><Icon n={ic} size={112} color={h ? K.ink : K.faint} sw={1.9} />{n}</Abs>; })}
      </Panel>
      <Abs x={L} y={1022} w={SAFE} h={BOT - 1022} style={{ background: Y.black, borderRadius: 46 }}>
        <Abs x={36} y={38} w={184} h={184} style={{ background: "#fff", borderRadius: 50, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={150} /></Abs>
        <Txt x={250} y={62} size={55} weight={780} ls={-1.6} color="#fff">{CHANNEL}</Txt>
        <Txt x={252} y={142} size={40} weight={600} color="#b9bec8">{HANDLE}</Txt>
        <Abs x={36} y={270} w={SAFE - 72} h={184} style={{ borderRadius: 60, background: done ? "#fff" : Y.yellow, color: Y.black, fontFamily: SANS, fontSize: 76, fontWeight: 800, lineHeight: 1.42, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, transform: `scale(${1 - 0.05 * on(t, sub - 0.1, sub + 0.08, 0.1)})`, whiteSpace: "nowrap" }}>{done ? <Icon n="check" size={76} color={K.ok} sw={3.2} /> : null}Subscribe చేయండి</Abs>
      </Abs>
    </World>
  );
};

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d?: number, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 880, y: 1440 }, c(0.3, 400, 1080, 1), c(H.sql - 0.3, 660, 1290, 0.7), c(H.db - 0.2, 900, 1440, 0.7), c(H.same - 0.4, 790, 1180, 0.8),
  c(T.title, 860, 1400), c(TT.mixd, 820, 1200), c(TT.diff - 0.3, 880, 1450),
  c(B.db - 0.4, 960, 700), c(B.org - 0.3, 860, 1180), c(B.cus - 0.5, 420, 1400, 0.6), c(B.orde - 0.5, 860, 1400, 0.6), c(B.dbms - 0.5, 620, 780), c(B.d - 0.4, 270, 1060, 0.6), c(B.m - 0.3, 560, 1060, 0.5), c(B.s - 0.3, 850, 1060, 0.5), c(B.store - 0.4, 430, 1480), c(B.run - 0.4, 880, 1480, 0.6),
  c(B.sql - 0.4, 280, 790), c(B.not - 0.5, 430, 1010, 0.6), c(B.want - 0.4, 870, 1260, 0.6), c(B.ask, 890, 1480), c(B.lang - 0.1, 880, 1010, 0.7),
  c(B.books - 0.5, 880, 1180), c(B.ldb - 0.5, 470, 1270), c(B.say - 0.4, 420, 1090, 0.6), c(B.lsql + 0.2, 250, 1400),
  c(B.which, 890, 1250), c(B.pdb - 0.5, 900, 1310, 0.5, true), c(B.pno - 0.5, 880, 1480, 0.6), c(B.or - 0.3, 860, 1060), c(B.berk - 0.2, 880, 1300), c(B.came - 0.3, 880, 1500),
  c(R.tab - 0.4, 980, 420), c(R.rows, 980, 840), c(R.row, 560, 900, 1), c(R.cols, 880, 1120), c(R.type - 0.4, 890, 1490),
  c(G.post - 0.2, 480, 780), c(G.add - 0.3, 860, 1120), c(G.y96 - 0.2, 980, 560), c(G.pg, 870, 1480),
  c(M.con, 900, 1480), c(M.cr + 0.2, 700, 470), c(M.ins, 800, 620), c(M.sel, 900, 760), c(M.ret, 880, 900), c(M.cat + 0.3, 980, 480), c(M.ours - 0.4, 450, 1240, 0.7), c(M.pg - 0.3, 890, 1240, 0.5), c(M.t1 - 0.4, 450, 1490, 0.6), c(M.t0 - 0.3, 890, 1490, 0.5),
  c(C.run - 0.2, 980, 620), c(C.man - 0.3, 560, 850), c(C.dbs, 880, 1170), c(C.clu - 0.8, 890, 900, 0.6, true),
  c(Q.pg, 980, 660), c(Q.no - 0.5, 560, 600, 0.6, true), c(Q.lang - 0.3, 450, 640), c(Q.sys - 0.5, 990, 640), c(Q.std - 0.4, 450, 1480), c(Q.feat - 0.3, 880, 1490),
  c(O.rows - 0.2, 600, 800), c(O.no - 0.4, 890, 1100), c(O.by - 0.4, 640, 480, 0.6), c(O.b2 + 0.2, 880, 1490),
  c(Z.prob - 0.4, 820, 480), c(Z.data - 0.5, 870, 1450, 0.6), c(Z.srv - 0.4, 870, 1190, 0.5), c(Z.sql - 0.4, 870, 920, 0.5),
  c(V.d2 - 0.4, 880, 950, 0.6), c(V.m2 - 0.4, 880, 1090, 0.6), c(V.s2 - 0.4, 880, 1230, 0.6), c(V.p, 880, 1490),
  c(T.outro + 0.5, 300, 930), c(w(20, "architecture"), 900, 930), c(w(20, "subscribe") - 0.75, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "Are they the same?" }, { t: l(2) - 0.2, name: "1. Database" }, { t: l(3) - 0.2, name: "2. DBMS" }, { t: l(4) - 0.2, name: "3. SQL" }, { t: l(5) - 0.2, name: "The library example" }, { t: l(7) - 0.2, name: "Where is PostgreSQL?" },
  { t: T.rel, name: "What does relational mean?" }, { t: T.hist, name: "How it got its name" }, { t: T.term, name: "All three in action" }, { t: T.clus, name: "Database cluster" }, { t: T.myth, name: "SQL is not PostgreSQL" }, { t: T.ord, name: "Rows have no fixed order" }, { t: T.layer, name: "DBA habit" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.rel, T.hist, T.term, T.clus, T.myth, T.ord, T.layer, T.recap, T.outro), ...typingSfx([...pages, ...ordPages]).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", 0.15, H.sql - 0.2, H.db - 0.2, TT.diff, TT.diff + 0.22, TT.diff + 0.44, B.db, B.cus, B.orde, B.dbms, B.d, B.m, B.s, B.soft, B.run, B.run + 0.25, B.run + 0.5, B.sql, B.lang, B.books, B.bdb, B.ldb, B.lsql, B.pg, B.or, B.ordb, B.berk, B.post, B.came, R.rows, R.type, G.y94, G.sql, G.y96, M.ours, M.pg, M.t1, M.t0, C.run, C.man, Q.lang, Q.sys, Q.feat, Q.feat + 0.22, Q.feat + 0.44, O.b2 + 0.2, Z.data, Z.srv, Z.sql, V.d2, V.m2, V.s2, w(20, "architecture")),
  ...at("land", H.same, B.org + 1, B.not, G.add, Q.no, Z.prob, O.no - 0.2), ...at("chime", B.pdb, G.pg, C.clu - 0.6, V.pd, w(20, "subscribe") + 0.2),
];

export const META: Meta = { ep: 2, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep002: React.FC = () => (
  <StudioFull ep={2} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Rel /><Hist /><TermScene /><Cluster /><Myth /><Order /><Layer /><Recap /><Outro />
  </StudioFull>
);
