// Telugu Episode 3: PostgreSQL architecture, the big picture. Full-screen layout without subtitles (full.tsx).
// One map of the server stays at the top and fills up part by part; the panels below zoom into the part being explained.
// Green = processes. Blue = data pages and data files. Orange = WAL. Red = dirty, crash, wrong.
import React from "react";
import words from "../../../youtube/ep003/words.json";
import { Abs, CHANNEL, CamKey, CurKey, HANDLE, Ico, Icon, K, Logo, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, Y, clickSfx, clock, fly, io, lin, mix, on, p, pop, typingSfx, useT } from "./kit";
import { BOT, L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.9;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, term: l(17) - 0.25, vary: l(19) - 0.25, myth: l(20) - 0.25, pool: l(21) - 0.25, recap: l(22) - 0.25, outro: l(23) - 0.25 };
/** The camera only breathes: everything is drawn at its final place on the screen. */
const calm = (a: number, ...ts: number[]): CamKey[] => [{ t: 0, x: 540, y: 800, s: 0.985, ry: 4, rx: 2 }, { t: a + 0.3, x: 540, y: 800, s: 1, ry: -1, d: 2 }, ...ts.map((t, i) => ({ t, x: 540, y: 800, s: i % 2 ? 1 : 1.008, ry: i % 2 ? -1.4 : 1.4, d: 1.6 }))];

type Tone = { c: string; bg: string; line: string };
const DATA: Tone = { c: K.page, bg: K.pageBg, line: "#b9cffa" }, PROC: Tone = { c: K.ok, bg: K.okBg, line: "#a9dcc5" }, WAL: Tone = { c: K.wal, bg: K.walBg, line: "#f3c9a8" }, BAD: Tone = { c: K.bad, bg: K.badBg, line: "#f2b3ba" };
const GREY = "#c3c9d2";
/** centred box */
const Box: React.FC<{ x: number; y: number; w: number; h: number; tone?: Tone; solid?: boolean; dashed?: boolean; q?: number; size?: number; mono?: boolean; col?: boolean; gap?: number; r?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w: ww, h, tone, solid, dashed, q = 1, size = 46, mono, col, gap = 16, r = 34, style, children }) => q <= 0.001 ? null : (
  <Abs x={x} y={y} w={ww} h={h} style={{ borderRadius: r, background: tone ? (solid ? tone.c : tone.bg) : dashed ? K.soft : "#fff", border: `4px ${dashed ? "dashed" : "solid"} ${tone ? tone.c : dashed ? GREY : K.line}`, color: tone ? (solid ? "#fff" : tone.c) : dashed ? K.faint : K.ink, display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap, fontFamily: mono ? MONO : SANS, fontSize: size, fontWeight: 740, letterSpacing: mono ? 0 : -0.8, lineHeight: 1.2, whiteSpace: "nowrap", opacity: Math.min(1, q * 2), transform: `scale(${mix(0.8, 1, q)})`, ...style }}>{children}</Abs>
);
/** a box that stands there dashed and grey until its moment */
const Later: React.FC<{ at: number; ghost?: string } & React.ComponentProps<typeof Box>> = ({ at, ghost = "?", ...b }) => { const t = useT(); return t < at ? <Box {...b} tone={undefined} solid={false} dashed q={1} mono={false} style={undefined} size={Math.min(b.size ?? 46, ghost.length > 1 ? 46 : 60)}>{ghost}</Box> : <Box {...b} q={mix(0.5, 1, pop(t, at, 0.45))} />; };
/** a set of lower panels is on screen from a to b */
const Stage: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const t = useT(), o = 1 - lin(t, b - 0.22, 0.22);
  return t < a - 0.02 || t > b ? null : <Abs x={0} y={0} w={1} h={1} style={{ opacity: o, transform: `translateX(${(1 - o) * -60}px)` }}>{children}</Abs>;
};
const Dot: React.FC<{ a: [number, number]; b: [number, number]; at?: number; d?: number; loop?: number; off?: number; c: string; s?: number }> = ({ a, b, at = 0, d = 0.6, loop, off = 0, c, s = 26 }) => {
  const t = useT(); if (t < at) return null;
  const u = loop ? ((t - at) / loop + off) % 1 : lin(t, at, d); if (!loop && u >= 1) return null;
  return <Abs x={mix(a[0], b[0], u) - s / 2} y={mix(a[1], b[1], u) - s / 2} w={s} h={s} style={{ borderRadius: 99, background: c, border: "4px solid #fff", boxShadow: "0 6px 12px -4px rgba(24,32,48,.5)" }} />;
};

// ===== 1. Hook =====
const H = { q: w(0, "query"), pg: w(0, "PostgreSQL"), how: w(0, "ఎన్ని"), parts: w(0, "parts"), cross: w(0, "దాటుతుందో") };
const hookCam = calm(-0.3, 2.4);
const STOPS: [string, number, number][] = [["client", 40, 900], ["cpu", 350, 900], ["mem", 660, 900], ["bolt", 660, 1190], ["log", 350, 1190], ["disk", 40, 1190]];
const Hook: React.FC = () => {
  const t = useT(), c = (at: number) => (t > at - 0.05 ? K.ink : "#b4bac4"), go = lin(t, H.pg, 3.6) * 5, k = Math.min(4, Math.floor(go)), f = io(go - k, 0.15, 0.85);
  const pt = (i: number): [number, number] => [STOPS[i][1] + 135, STOPS[i][2] + 125], a = pt(k), b = pt(k + 1), x = mix(a[0], b[0], f), y = mix(a[1], b[1], f);
  return (
    <World a={0} b={T.title} cam={hookCam} from="none">
      <Te x={L} y={TOP - 22} size={128} weight={800}><span style={{ color: c(0.2) }}>మీ </span><span style={{ color: c(H.q) }}>query</span></Te>
      <Te x={L} y={TOP + 150} size={128} weight={800} color={c(H.pg)}>PostgreSQL లో</Te>
      <Te x={L} y={TOP + 322} size={128} weight={800}><span style={{ color: c(H.how) }}>ఎన్ని </span><span style={{ color: c(H.parts) }}>parts?</span></Te>
      {[0, 1, 2, 3, 4].map((i) => <Wire key={i} pts={[pt(i), pt(i + 1)]} draw={1} color={go >= i + 0.9 ? K.ink : "#d3d8df"} w={10} />)}
      {STOPS.map(([ic, sx, sy], i) => { const hit = go > i - 0.15; return <Box key={i} x={sx} y={sy} w={270} h={250} dashed={!hit} col gap={6} size={64} r={48} style={{ borderColor: hit ? K.ink : GREY, background: hit ? "#fff" : K.soft, boxShadow: hit ? "0 30px 50px -24px rgba(24,32,48,.45)" : "none", transform: `scale(${hit ? 1 + 0.06 * on(t, H.pg + (i / 5) * 3.6 - 0.1, H.pg + (i / 5) * 3.6 + 0.2, 0.25) : 1})` }}><Ico n={ic} size={120} color={hit ? K.ink : GREY} sw={1.9} /><span style={{ color: hit ? K.ink : GREY }}>{i + 1}</span></Box>; })}
      <Abs x={x - 100} y={y - 190} w={200} h={76} style={{ borderRadius: 99, background: K.page, color: "#fff", fontFamily: MONO, fontSize: 40, fontWeight: 720, lineHeight: "76px", textAlign: "center", boxShadow: "0 22px 36px -12px rgba(33,96,232,.7)", transform: `scale(${pop(t, 0.35, 0.45)})` }}>SELECT</Abs>
      <Wire pts={[[60, 1492], [900, 1492]]} draw={p(t, H.cross, 0.8)} color={K.ink} w={9} />
    </World>
  );
};

// ===== 2. Title =====
const TT = { pr: w(1, "processes"), me: w(1, "memory"), fi: w(1, "files") };
const titleCam = calm(T.title, TT.pr, TT.fi);
const KINDS: [string, string, string, Tone, number][] = [["cpu", "processes", "the workers", PROC, TT.pr], ["mem", "memory", "the shared desk", DATA, TT.me], ["disk", "files", "on disk", WAL, TT.fi]];
const Title: React.FC = () => {
  const t = useT(), roll = io(t, T.title + 0.6, 0.9);
  return (
    <World a={T.title} b={T.board} cam={titleCam} from="right">
      <Abs x={L} y={TOP} w={WIDE} h={BOT - TOP} style={{ background: "#fff", borderRadius: 46, boxShadow: "0 40px 70px -30px rgba(24,32,48,.3)" }} />
      <Txt x={90} y={346} size={38} weight={700} color={K.sub} ls={3}>FOUNDATIONS</Txt>
      <Abs x={84} y={394} w={230} style={{ height: 300, overflow: "hidden", fontFamily: MONO, fontWeight: 700, fontSize: 300, lineHeight: "300px" }}>{[2, 3].map((d, i) => <span key={i} style={{ position: "absolute", left: 0, top: (i - roll) * 300 }}>{d}</span>)}</Abs>
      <Txt x={310} y={580} size={76} weight={620} color={K.faint}>of 140</Txt>
      {["PostgreSQL", "architecture"].map((s, i) => { const q = p(t, w(1, "PostgreSQL") + i * 0.35, 0.6); return <Txt key={s} x={86} y={700 + i * 138 + (1 - q) * 30} size={140} weight={800} ls={-6} o={q}>{s}</Txt>; })}
      <Wire pts={[[90, 1010], [920, 1010]]} draw={p(t, w(1, "series"), 0.7)} color={K.ink} w={9} />
      {KINDS.map(([ic, n, what, tone, at], i) => { const h = t > at - 0.1, q = pop(t, w(1, "DBA") + i * 0.25, 0.5); return <Box key={n} x={84} y={1040 + i * 156} w={836} h={138} q={q} dashed={!h} tone={h ? tone : undefined} size={60} style={{ justifyContent: "flex-start", padding: "0 36px", gap: 28 }}><Ico n={ic} size={76} color={h ? tone.c : K.faint} sw={2.1} />{n}<span style={{ marginLeft: "auto", fontSize: 44, fontWeight: 670, color: h ? K.ink : K.faint }}>{h ? what : "?"}</span></Box>; })}
    </World>
  );
};

// ===== the map of the server =====
const E = {
  app: w(2, "app") - 0.1, psql: w(2, "psql") - 0.1, srv: w(3, "Server") - 0.1, pgs: w(3, "postgres") - 0.1, pm: w(4, "postmaster") - 0.1, be: w(5, "backend") - 0.1,
  shm: w(7, "shared") - 0.1, buf: w(8, "shared") - 0.1, dirty: w(9, "మారిస్తే"), wal: w(10, "WAL", 0) - 0.1, walIn: w(10, "WAL", 1), files: w(10, "data") - 0.1, done: w(10, "వెళ్తుంది"),
  bg: w(12, "Background") - 0.1, few: w(12, "కొంచెం"), ck: w(13, "Checkpointer") - 0.1, ckrun: w(13, "run"), ww: w(13, "WAL", 0) - 0.1, av: w(14, "Autovacuum") - 0.1, avw: w(14, "workers") - 0.1, bw: w(15, "Background") - 0.1,
  dir: w(16, "data"), base: w(16, "base") - 0.1, pgw: w(16, "pg_wal") - 0.1,
};
const CELL = (i: number): [number, number] => [530 + (i % 10) * 48, 482 + Math.floor(i / 10) * 64];
const DIRT = [1, 4, 8, 12, 15, 17, 19];
const cleanAt = (k: number) => (k < 3 ? E.few + k * 0.45 : E.ckrun + (k - 3) * 0.13);
const HELP: [string, number][] = [["pen", E.bg], ["flag", E.ck], ["log", E.ww], ["loop", E.av], ["bolt", E.bw]];
const Map_: React.FC<{ all?: boolean; hot?: string }> = ({ all, hot = "" }) => {
  const t = useT(), up = (at: number) => all || t > at, q = (at: number) => (all ? 1 : t > at ? mix(0.6, 1, pop(t, at, 0.45)) : 1), flowing = all || t > l(6);
  const red = (i: number) => !all && ((i === 13 && t > E.dirty && t < E.done) || (t > l(12) + 0.1 && DIRT.includes(i) && t < cleanAt(DIRT.indexOf(i))));
  const warm = up(E.buf), use = (i: number) => flowing && Math.floor(t * 2.2) % 20 === (i * 7) % 20;
  return <>
    {([["A", "your app", 306, 254, E.app], ["B", "psql", 576, 254, E.psql]] as [string, string, number, number, number][]).map(([k, s, y, h, at]) => <Box key={k} x={L} y={y} w={196} h={h} dashed={!up(at)} q={q(at)} col gap={8} size={36} style={up(at) ? { borderColor: K.ink, background: hot === "client" ? K.ink : "#fff", color: hot === "client" ? "#fff" : K.ink } : undefined}><Ico n="client" size={88} color={up(at) ? (hot === "client" ? "#fff" : K.ink) : K.faint} sw={2} />{up(at) ? "client" : "?"}<span style={{ fontFamily: k === "B" ? MONO : SANS, fontSize: 34, fontWeight: 640, color: hot === "client" ? "#fff" : K.sub }}>{up(at) ? s : ""}</span></Box>)}
    <Abs x={266} y={TOP} w={774} h={524} style={{ borderRadius: 42, border: `5px ${up(E.srv) ? "solid" : "dashed"} ${up(E.srv) ? K.ink : GREY}`, background: up(E.srv) ? "#fff" : K.soft, boxShadow: up(E.srv) ? "0 34px 54px -28px rgba(24,32,48,.45)" : "none" }} />
    <Txt x={728} y={322} w={290} size={up(E.pgs) ? 46 : 40} mono={up(E.pgs)} weight={760} align="right" color={up(E.srv) ? K.ink : K.faint}>{up(E.pgs) ? "postgres" : up(E.srv) ? "server" : "server?"}</Txt>
    <Box x={286} y={324} w={424} h={74} dashed={!up(E.pm)} tone={up(E.pm) ? PROC : undefined} solid={hot === "pm"} q={q(E.pm)} size={42} r={24}>{up(E.pm) ? <><Ico n="cpu" size={48} color={hot === "pm" ? "#fff" : K.ok} sw={2.2} />postmaster</> : "?"}</Box>
    {[0, 1].map((i) => { const at = E.be + i * 0.55, u = up(at); return <Box key={i} x={286} y={416 + i * 108} w={204} h={92} dashed={!u} tone={u ? PROC : undefined} solid={hot === "be"} q={q(at)} size={38} r={24}>{u ? `backend ${i + 1}` : "?"}</Box>; })}
    <Box x={512} y={416} w={510} h={200} dashed={!up(E.shm)} tone={up(E.shm) ? DATA : undefined} q={q(E.shm)} r={28} style={hot === "shm" ? { boxShadow: `0 0 0 8px ${K.page}55` } : undefined}>{up(E.shm) ? <Txt x={18} y={8} size={38} weight={740} color={K.page}>{warm ? "shared buffers" : "shared memory"}</Txt> : "?"}</Box>
    {up(E.shm) ? Array.from({ length: 20 }, (_, i) => { const [x, y] = CELL(i), r = red(i); return <Abs key={i} x={x} y={y} w={40} h={54} style={{ borderRadius: 9, background: r ? K.bad : warm ? (use(i) ? K.page : "#9fbdf7") : "#fff", border: `3px solid ${r ? K.bad : warm ? K.page : DATA.line}`, transform: `scale(${r ? 1.12 : 1})`, opacity: all ? 1 : p(t, E.shm + i * 0.03, 0.3) }} />; }) : null}
    {HELP.map(([ic, at], i) => { const u = up(at), h = !all && u && t < (HELP[i + 1]?.[1] ?? l(16)), on_ = h || hot === "help"; return <Box key={ic} x={286 + i * 149.5} y={632} w={138} h={84} dashed={!u} tone={u ? PROC : undefined} solid={on_} q={q(at)} r={24} size={44}>{u ? <Ico n={ic} size={56} color={on_ ? "#fff" : K.ok} sw={2.2} /> : "?"}</Box>; })}
    {([[286, E.files, "data files", "base/", DATA, E.base], [660, E.wal, "WAL files", "pg_wal/", WAL, E.pgw]] as [number, number, string, string, Tone, number][]).map(([x, at, a, b, tone, at2], i) => { const u = up(at), dir = up(at2); return <Box key={x} x={x} y={734} w={360} h={82} dashed={!u} tone={u ? tone : undefined} solid={(i === 1 && hot === "wal") || (!all && dir && t < at2 + 1.2)} q={q(at)} r={24} size={42} mono={dir && !all}><Ico n={i ? "log" : "disk"} size={50} color={u ? ((i === 1 && hot === "wal") || (!all && dir && t < at2 + 1.2) ? "#fff" : tone.c) : K.faint} sw={2.2} />{!u ? "?" : dir && !all ? b : a}</Box>; })}
    <Wire pts={[[236, 361], [284, 361]]} draw={all ? 1 : p(t, w(4, "connections"), 0.4)} color={K.ink} w={8} arrow />
    {[0, 1].map((i) => { const y = 462 + i * 108, pts: [number, number][] = i ? [[236, 610], [260, 610], [260, y], [286, y]] : [[236, y], [286, y]]; return <React.Fragment key={i}>
      <Wire pts={pts} draw={all ? 1 : p(t, E.be + 0.4 + i * 0.5, 0.4)} color={K.ok} w={8} />
      <Wire pts={[[490, y], [512, y]]} draw={all ? 1 : p(t, E.shm + 0.2, 0.3)} color={K.ok} w={8} />
      {flowing ? <Dot a={[236, i ? 610 : y]} b={[290, y]} at={0} loop={1.3} off={i * 0.4} c={K.ok} /> : null}</React.Fragment>; })}
    {!all ? <>
      <Dot a={[700, 560]} b={[840, 760]} at={w(10, "మార్పు")} d={0.9} c={K.wal} s={36} /><Dot a={[700, 560]} b={[466, 760]} at={E.files + 0.1} d={0.9} c={K.page} s={36} />
      {DIRT.map((c, k) => <Dot key={c} a={[CELL(c)[0] + 20, CELL(c)[1] + 27]} b={[466, 760]} at={cleanAt(k)} d={0.6} c={K.page} />)}
      {[0, 1, 2, 3].map((k) => <Dot key={k} a={[770, 600]} b={[840, 764]} at={w(13, "records") + k * 0.4} d={0.6} c={K.wal} />)}
    </> : null}
  </>;
};

// ===== lower panels =====
const CliStage: React.FC = () => {
  const t = useT(), a = T.board + 0.15, m = w(3, "machine") - 0.15, far = io(t, m, 0.6);
  return <>
    <Panel y={LOW} w={400} h={530} q={p(t, a, 0.5)} tone={t > E.app ? K.ink : K.ink} icon="client" title="client" size={56}>
      <Later at={E.app} x={24} y={120} w={344} h={170} size={58} ghost="who?">your app</Later>
      <Later at={E.psql} x={24} y={318} w={344} h={170} size={62} mono ghost="who?">psql</Later>
    </Panel>
    <Panel x={530} y={LOW} w={400} h={530} q={p(t, a + 0.15, 0.5)} dashed={t < E.srv} icon="cpu" title="server" size={56}>
      <Later at={E.pgs} x={24} y={120} w={344} h={368} size={62} mono col gap={14} style={{ background: K.ink, color: "#fff", borderColor: K.ink }} ghost="which program?"><Ico n="db" size={150} color="#fff" sw={1.7} />postgres</Later>
    </Panel>
    <Wire pts={[[446, 1040], [522, 1040]]} draw={p(t, w(2, "client/server"), 0.4)} color={K.ink} w={10} arrow /><Wire pts={[[524, 1180], [448, 1180]]} draw={p(t, w(2, "model"), 0.4)} color={K.page} w={10} arrow />
    <Box x={L} y={LOW + 552} w={SAFE} h={130} q={pop(t, a + 0.3, 0.45)} dashed={t < m} size={50} style={t > m ? { background: K.ink, borderColor: K.ink, color: "#fff" } : undefined}>{t > m ? "can be on different machines" : "same machine, or different?"}</Box>
    {t > m ? [0, 1].map((i) => <Box key={i} x={(i ? 566 : 76) + (1 - far) * (i ? -40 : 40)} y={LOW + 482} w={328} h={84} q={pop(t, m + i * 0.2, 0.4)} r={99} size={44} style={{ borderColor: K.ink }}>machine {i + 1}</Box>) : null}
  </>;
};
const PmStage: React.FC = () => {
  const t = useT(), a = l(4) - 0.1, lis = w(4, "listen") - 0.1, con = w(4, "connections") - 0.1, up = t > E.pm, r = ((t - lis) * 0.8) % 1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={!up} tone={up ? PROC : undefined} size={64}>{up ? <><Ico n="cpu" size={84} color={K.ok} sw={2.1} />postmaster<Pill s="starts first" bg={K.ok} size={40} show={pop(t, E.pm + 0.2, 0.4)} /></> : "which process starts first?"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} dashed={t < w(4, "port")} icon="flag" title={t > lis ? "listens on a port" : "a port"} size={52} tone={t > lis ? K.ok : K.ink}>
      {t > lis ? [0, 0.5].map((o) => { const u = (r + o) % 1; return <Abs key={o} x={664 - 130 - u * 60} y={262 - 130 - u * 60} w={260 + u * 120} h={260 + u * 120} style={{ borderRadius: 999, border: `7px solid ${K.ok}`, opacity: (1 - u) * 0.6 }} />; }) : null}
      <Later at={w(4, "port") - 0.1} x={554} y={152} w={220} h={220} r={999} tone={PROC} solid col gap={2} size={44} ghost="port?">port<span style={{ fontFamily: MONO, fontSize: 56 }}>5432</span></Later>
      <Txt x={540} y={424} w={250} size={36} weight={660} color={K.sub} align="center" o={p(t, lis, 0.4)}>the default port</Txt>
      {[0, 1, 2].map((i) => { const at = con + i * 0.35, h = t > at; return <React.Fragment key={i}><Box x={26} y={108 + i * 126} w={372} h={108} dashed={!h} q={h ? mix(0.6, 1, pop(t, at, 0.4)) : 1} size={46} style={h ? { borderColor: K.ink } : undefined}>{h ? <><Ico n="client" size={56} sw={2.2} />connect</> : "waiting"}</Box><Wire pts={[[404, 162 + i * 126], [534, 262]]} draw={p(t, at + 0.1, 0.35)} color={K.ink} w={8} arrow /></React.Fragment>; })}
    </Panel>
  </>;
};
const ForkStage: React.FC = () => {
  const t = useT(), a = l(5) - 0.1, cn = w(5, "connection") - 0.2, be = E.be;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < be} tone={t > be ? PROC : undefined} solid={t > be} size={54}>{t > be ? "1 connection = 1 new process" : "a new connection comes in"}</Box>
    {[0, 1, 2].map((i) => { const y = LOW + 152 + i * 180, c0 = cn + i * 0.3, b0 = be + i * 0.4, h = t > c0; return <React.Fragment key={i}>
      <Box x={L} y={y} w={372} h={168} q={1} dashed={!h} size={48} col gap={2} style={h ? { borderColor: K.ink } : undefined}>{h ? <><Ico n="client" size={70} sw={2.1} />connection {i + 1}</> : "?"}</Box>
      <Wire pts={[[418, y + 84], [550, y + 84]]} draw={p(t, w(5, "postmaster") + i * 0.2, 0.4)} color={K.ok} w={11} arrow />
      {t > b0 ? <Dot a={[418, y + 84]} b={[540, y + 84]} at={b0} loop={1.1} off={i * 0.3} c={K.ok} s={32} /> : null}
      <Later at={b0} x={558} y={y} w={372} h={168} tone={PROC} col gap={2} size={48} ghost="?"><Ico n="cpu" size={70} color={K.ok} sw={2.1} />backend {i + 1}</Later>
    </React.Fragment>; })}
  </>;
};
const S6: [string, string, string, number][] = [["index", "parse", "understand the SQL", w(6, "parse")], ["bulb", "plan", "choose how to run it", w(6, "plan")], ["bolt", "run", "do the work", w(6, "run")], ["send", "rows", "back to the client", w(6, "rows")]];
const WorkStage: React.FC = () => {
  const t = useT(), a = l(6) - 0.1, only = t > w(6, "backend", 0) - 0.1;
  return <>
    <Panel y={LOW} h={172} q={p(t, a, 0.5)} tone={only ? K.ok : K.ink}>
      <Box x={22} y={22} w={280} h={120} size={50} style={{ borderColor: K.ink }}><Ico n="client" size={60} sw={2.2} />client</Box>
      <Wire pts={[[310, 60], [530, 60]]} draw={p(t, a + 0.3, 0.4)} color={K.ink} w={9} arrow /><Wire pts={[[530, 112], [312, 112]]} draw={p(t, a + 0.5, 0.4)} color={K.ok} w={9} arrow />
      {only ? <><Dot a={[316, 60]} b={[520, 60]} at={a} loop={1.4} c={K.ink} s={30} /><Dot a={[524, 112]} b={[320, 112]} at={a} loop={1.4} off={0.5} c={K.ok} s={30} /></> : null}
      <Later at={w(6, "backend", 0) - 0.1} x={542} y={22} w={316} h={120} tone={PROC} solid size={48} ghost="who?"><Ico n="cpu" size={60} color="#fff" sw={2.2} />backend 1</Later>
    </Panel>
    {S6.map(([ic, n, s, at], i) => { const h = t > at - 0.1, now = h && t < (S6[i + 1]?.[3] ?? 999) - 0.1; return <Box key={n} x={L} y={LOW + 190 + i * 124.5} w={SAFE} h={114} q={pop(t, a + 0.2 + i * 0.1, 0.4)} dashed={!h} tone={h ? PROC : undefined} solid={now} size={54} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 24 }}><span style={{ fontFamily: MONO }}>{i + 1}</span><Ico n={ic} size={66} color={now ? "#fff" : h ? K.ok : K.faint} sw={2.2} />{n}<span style={{ marginLeft: "auto", fontSize: 42, fontWeight: 650, color: now ? "#fff" : h ? K.ink : K.faint }}>{h ? s : "..."}</span></Box>; })}
  </>;
};
const MemStage: React.FC = () => {
  const t = useT(), a = l(7) - 0.1, sh = t > E.shm, bf = t > E.buf, pg = w(8, "page") - 0.1, kb = w(8, "8") - 0.15, cache = w(8, "cache") - 0.1, z = io(t, pg, 0.7);
  return <>
    {[0, 1, 2].map((i) => <React.Fragment key={i}><Box x={L + i * 304} y={LOW} w={282} h={118} q={pop(t, a + i * 0.12, 0.45)} tone={PROC} size={42} gap={12}><Ico n="cpu" size={50} color={K.ok} sw={2.2} />backend {i + 1}</Box>
      <Wire pts={[[L + 141 + i * 304, LOW + 122], [L + 141 + i * 304, LOW + 178]]} draw={p(t, w(7, "కలిసి") + i * 0.15, 0.4)} color={K.ok} w={10} arrow />
      {sh ? <Dot a={[L + 141 + i * 304, LOW + 122]} b={[L + 141 + i * 304, LOW + 186]} at={E.shm} loop={0.9} off={i * 0.3} c={K.ok} /> : null}</React.Fragment>)}
    <Panel y={LOW + 186} h={BOT - LOW - 186} q={p(t, a + 0.2, 0.5)} dashed={!sh} tone={sh ? K.page : K.ink} bg={sh ? K.pageBg : "#fff"} icon="mem" title={sh ? "shared memory" : "one memory for all"} size={52} right={<Pill s="used by all" bg={K.page} size={38} show={pop(t, E.shm + 0.4, 0.4)} />}>
      <Abs x={22} y={102} w={838} h={362} style={{ borderRadius: 30, background: "#fff", border: `5px ${bf ? "solid" : "dashed"} ${bf ? K.page : GREY}` }} />
      <Txt x={50} y={118} size={54} weight={780} ls={-1.4} color={bf ? K.page : K.faint}>{bf ? "shared buffers" : "what is inside?"}</Txt>
      <Txt x={50} y={190} size={42} weight={660} color={K.ink} o={p(t, w(8, "data") - 0.1, 0.4)}>{t > cache ? "a cache of data pages" : "data pages"}</Txt>
      {Array.from({ length: 14 }, (_, i) => { const q = pop(t, bf ? w(8, "data") + i * 0.05 : a, 0.35), big = i === 6; return <Abs key={i} x={50 + (i % 7) * 74} y={262 + Math.floor(i / 7) * 96} w={62} h={82} style={{ borderRadius: 13, background: bf && t > w(8, "data") ? (big && t > pg ? K.page : "#9fbdf7") : "#fff", border: `4px ${bf ? "solid" : "dashed"} ${bf ? K.page : K.line}`, transform: `scale(${mix(0.7, 1, q)})` }} />; })}
      {t > pg ? <Abs x={mix(494, 590, z)} y={mix(262, 130, z)} w={mix(62, 244, z)} h={mix(82, 308, z)} style={{ borderRadius: 26, background: K.page, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 780, opacity: p(t, pg, 0.2), overflow: "hidden", whiteSpace: "nowrap" }}><span style={{ fontSize: 52 }}>1 page</span><span style={{ fontSize: t > kb ? 92 : 80, lineHeight: 1.2, transform: `scale(${t > kb ? mix(0.7, 1, pop(t, kb, 0.45)) : 1})` }}>{t > kb ? "8 kB" : "?"}</span><span style={{ fontSize: 40, fontWeight: 640, opacity: p(t, kb, 0.3) }}>usually</span></Abs> : null}
    </Panel>
  </>;
};
const DirtyStage: React.FC = () => {
  const t = useT(), a = l(9) - 0.1, ch = t > E.dirty, di = t > w(9, "dirty") - 0.1, dk = w(9, "disk") - 0.1, safe = t > w(10, "భద్రంగా") - 0.1, fin = t > E.done - 0.1, f1 = fly(t, w(10, "మార్పు"), 0.8, [520, 1010], [120, 1330], 60), f2 = fly(t, E.files + 0.1, 0.8, [520, 1010], [560, 1330], -60);
  return <>
    <Panel y={LOW} h={300} q={p(t, a, 0.5)} icon="mem" title="in memory" size={48} tone={K.page} right={<Pill s={fin ? "clean again" : "dirty page"} bg={fin ? K.page : K.bad} size={46} show={fin ? pop(t, E.done - 0.1, 0.4) : pop(t, w(9, "dirty") - 0.1, 0.45)} />}>
      <Box x={24} y={104} w={300} h={160} tone={PROC} size={48} col gap={2} q={pop(t, a + 0.15, 0.4)}><Ico n="cpu" size={70} color={K.ok} sw={2.1} />backend 1</Box>
      <Wire pts={[[332, 184], [440, 184]]} draw={p(t, w(9, "page", 0) + 0.2, 0.4)} color={K.ok} w={11} arrow />
      <Box x={452} y={104} w={406} h={160} tone={ch && !fin ? BAD : DATA} solid={di && !fin} size={44} col gap={4} q={pop(t, a + 0.3, 0.4)}>page<span style={{ fontFamily: MONO, fontSize: 56, transform: `scale(${1 + 0.18 * on(t, E.dirty, E.dirty + 0.3, 0.2)})` }}>{ch ? "qty = 20" : "qty = 10"}</span></Box>
    </Panel>
    <Panel y={LOW + 322} h={360} q={p(t, a + 0.15, 0.5)} icon="disk" title={fin ? "both are on disk now" : t > E.wal ? "WAL first, data files after" : t > dk ? "not on disk yet" : "on disk"} size={48} tone={t > E.wal || t < dk ? K.ink : K.bad}>
      {t > E.wal ? <Box x={24} y={100} w={406} h={224} tone={WAL} solid={safe} col gap={4} size={58} q={mix(0.6, 1, pop(t, E.wal, 0.45))}><span>1. WAL</span><span style={{ fontFamily: MONO, fontSize: 42, opacity: p(t, E.walIn + 0.1, 0.3) }}>qty: 10 → 20</span><span style={{ fontSize: 40, fontWeight: 680, opacity: p(t, w(10, "భద్రంగా") - 0.1, 0.3) }}>safe on disk ✓</span></Box> : <Box x={24} y={100} w={406} h={224} dashed size={58}>?</Box>}
      {t > E.files ? <Box x={452} y={100} w={406} h={224} tone={DATA} solid={fin} col gap={4} size={54} q={mix(0.6, 1, pop(t, E.files, 0.45))}><span>2. data files</span><span style={{ fontFamily: MONO, fontSize: 48 }}>{fin ? "qty = 20" : "qty = 10"}</span></Box> : <Box x={452} y={100} w={406} h={224} dashed col gap={4} size={48}><span>data files</span><span style={{ fontFamily: MONO, fontSize: 48 }}>qty = 10</span></Box>}
    </Panel>
    {t > w(10, "మార్పు") && t < w(10, "మార్పు") + 0.8 ? <Box x={f1[0]} y={f1[1]} w={330} h={84} tone={WAL} solid size={42} mono r={24}>10 → 20</Box> : null}
    {t > E.files + 0.1 && t < E.files + 0.9 ? <Box x={f2[0]} y={f2[1]} w={300} h={84} tone={DATA} solid size={42} mono r={24}>qty = 20</Box> : null}
  </>;
};
const RedoStage: React.FC = () => {
  const t = useT(), a = l(11) - 0.1, nm = w(11, "write-ahead") - 0.1, cr = w(11, "Crash") - 0.1, miss = w(11, "మిగిలిపోయిన") - 0.1, rd = w(11, "redo") - 0.35, crash = t > cr, sh = on(t, cr, cr + 0.5, 0.1) * Math.sin(t * 60) * 9;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={140} q={pop(t, a, 0.45)} tone={t > nm ? WAL : undefined} dashed={t < nm} solid={t > nm} size={60}>{t > nm ? "WAL = write-ahead log" : "WAL = ?"}</Box>
    <Panel x={L + sh} y={LOW + 162} h={216} q={p(t, a + 0.15, 0.5)} icon="log" title="WAL records" size={46} tone={K.wal} bg={K.walBg}>
      {[1, 2, 3, 4].map((n, i) => <Box key={n} x={22 + i * 212} y={94} w={200} h={96} tone={WAL} q={pop(t, a + 0.35 + i * 0.16, 0.4)} size={41} style={{ background: "#fff" }}>change {n}</Box>)}
    </Panel>
    <Panel x={L - sh} y={LOW + 400} h={282} q={p(t, a + 0.3, 0.5)} icon="disk" title={t > rd + 1 ? "data files: complete" : t > miss ? "data files: 2 are missing" : "data files"} size={46} tone={t > miss && t < rd + 1 ? K.bad : K.page} bg={t > miss && t < rd + 1 ? K.badBg : K.pageBg} right={<Pill s={t > rd + 0.1 ? "redo" : "crash"} icon={t > rd + 0.1 ? "loop" : "bolt"} bg={t > rd + 0.1 ? K.wal : K.bad} size={44} show={t > rd + 0.1 ? pop(t, rd + 0.1, 0.4) : pop(t, cr, 0.35)} />}>
      {[1, 2, 3, 4].map((n, i) => { const late = i > 1, at = rd + (i - 2) * 0.45 + 0.6, got = !late || t > at; return <Box key={n} x={22 + i * 212} y={112} w={200} h={128} tone={got ? DATA : t > miss ? BAD : undefined} dashed={!got} solid={late && got} q={late && got ? mix(0.6, 1, pop(t, at, 0.4)) : pop(t, a + 0.5 + i * 0.12, 0.4)} size={41}>{got ? `change ${n}` : t > miss ? "missing" : "not yet"}</Box>; })}
    </Panel>
    {[2, 3].map((i) => { const s0 = rd + (i - 2) * 0.45; if (t < s0 || t > s0 + 0.6) return null; const u = io(t, s0, 0.6); return <Box key={i} x={L + 26 + i * 212} y={mix(LOW + 260, LOW + 526, u)} w={200} h={96} tone={WAL} solid size={44}>change {i + 1}</Box>; })}
    {crash ? <Abs x={0} y={LOW - 600} w={1080} h={1300} style={{ background: K.bad, opacity: 0.22 * on(t, cr, cr + 0.12, 0.12) }} /> : null}
  </>;
};
const HROW: [string, string, string][] = [["pen", "background writer", "dirty pages to disk, a little at a time"], ["flag", "checkpointer", "runs checkpoints"], ["log", "WAL writer", "writes WAL records to WAL files"], ["loop", "autovacuum launcher", "starts workers: vacuum, analyze"], ["bolt", "background workers", "parallel query, logical replication"]];
const HelpStage: React.FC = () => {
  const t = useT(), a = l(12) - 0.1;
  return <>{HROW.map(([ic, n, s], i) => { const at = HELP[i][1], h = t > at, now = h && t < (HELP[i + 1]?.[1] ?? 999), u = now ? (t * 0.7) % 1 : 1; return <Box key={n} x={L} y={LOW + i * 137.5} w={SAFE} h={128} q={pop(t, a + i * 0.1, 0.4)} dashed={!h} tone={h ? PROC : undefined} solid={now} size={50} style={{ justifyContent: "flex-start", padding: "0 28px", gap: 26, overflow: "hidden" }}>
    {now ? <Abs x={0} y={114} w={882 * u} h={8} style={{ background: "#fff", opacity: 0.7 }} /> : null}
    <Ico n={h ? ic : "cpu"} size={76} color={now ? "#fff" : h ? K.ok : K.faint} sw={2.2} /><span>{h ? n : `helper ${i + 1}`}<span style={{ display: "block", fontSize: 39, fontWeight: 630, letterSpacing: -0.6, color: now ? "#fff" : h ? K.ink : K.faint }}>{h ? s : "?"}</span></span></Box>; })}</>;
};
const DirStage: React.FC = () => {
  const t = useT(), a = l(16) - 0.1, d = t > E.dir - 0.1, b = t > E.base, g = t > E.pgw, Tb = w(16, "Tables") - 0.1, Ix = w(16, "indexes") - 0.1, Wf = w(16, "WAL") - 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={140} q={pop(t, a, 0.45)} dashed={!d} size={60} style={d ? { background: K.ink, borderColor: K.ink, color: "#fff" } : undefined}><Ico n="disk" size={80} color={d ? "#fff" : K.faint} sw={2.1} />{d ? "data directory" : "where on disk?"}</Box>
    <Wire pts={[[250, LOW + 144], [250, LOW + 192]]} draw={p(t, E.dir + 0.4, 0.4)} color={K.ink} w={9} arrow /><Wire pts={[[720, LOW + 144], [720, LOW + 192]]} draw={p(t, E.dir + 0.6, 0.4)} color={K.ink} w={9} arrow />
    <Panel y={LOW + 198} w={434} h={484} q={p(t, a + 0.15, 0.5)} dashed={!b} tone={b ? K.page : K.ink} bg={b ? K.pageBg : "#fff"}>
      <Txt x={0} y={26} w={426} size={76} weight={760} mono align="center" color={b ? K.page : K.faint}>{b ? "base/" : "folder?"}</Txt>
      <Later at={Tb} x={26} y={146} w={374} h={140} tone={DATA} solid size={56} ghost="?">tables</Later><Later at={Ix} x={26} y={306} w={374} h={140} tone={DATA} solid size={56} ghost="?">indexes</Later>
    </Panel>
    <Panel x={L + 456} y={LOW + 198} w={434} h={484} q={p(t, a + 0.3, 0.5)} dashed={!g} tone={g ? K.wal : K.ink} bg={g ? K.walBg : "#fff"}>
      <Txt x={0} y={26} w={426} size={76} weight={760} mono align="center" color={g ? K.wal : K.faint}>{g ? "pg_wal/" : "folder?"}</Txt>
      {[0, 1, 2].map((i) => <Later key={i} at={Wf + i * 0.2} x={26} y={146 + i * 104} w={374} h={92} tone={WAL} solid size={48} ghost="?">WAL file</Later>)}
    </Panel>
  </>;
};
const boardCam = calm(T.board, ...Array.from({ length: 13 }, (_, i) => l(i + 4)));
const hotAt = (t: number) => (t < l(3) - 0.1 ? (t > w(2, "client") - 0.1 ? "client" : "") : t > E.pm && t < l(5) ? "pm" : t > E.be + 1 && t < l(6) + 0.2 ? "be" : t > l(6) && t < l(7) ? "be" : t > E.shm && t < l(9) ? "shm" : t > E.wal && t < E.files ? "wal" : t > l(11) && t < l(12) - 0.1 ? "wal" : "");
const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.term + 0.5) return null;
  const S: [number, number, React.FC][] = [[2, 4, CliStage], [4, 5, PmStage], [5, 6, ForkStage], [6, 7, WorkStage], [7, 9, MemStage], [9, 11, DirtyStage], [11, 12, RedoStage], [12, 16, HelpStage], [16, 17, DirStage]];
  return <World a={T.board} b={T.term} cam={boardCam}><Map_ hot={hotAt(t)} />{S.map(([a, b, C]) => <Stage key={a} a={a === 2 ? T.board : l(a) - 0.1} b={b === 17 ? T.term + 1 : l(b) - 0.1}><C /></Stage>)}</World>;
};

// ===== 4. Real output from a fresh PostgreSQL 16 test server (2026-12-17) =====
const DB = "appdb=# ", D2 = "appdb-# ";
const M = { sel: w(17, "psql") - 0.2, from: w(17, "pg_stat_activity") - 0.2, bt: w(17, "backend_type") - 0.1, out: w(18, "16") - 0.1, six: w(18, "rows") - 0.1, us: w(18, "client") - 0.1, our: w(18, "మన") - 0.1 };
const OUT = [" autovacuum launcher", " logical replication launcher", " client backend", " background writer", " checkpointer", " walwriter"];
const pages: TermPage[] = [{ from: T.term, to: 999, lines: [{ t: M.sel, pr: DB, s: "SELECT backend_type", cps: 18 }, { t: M.from, pr: D2, s: "  FROM pg_stat_activity;", cps: 18 },
  { t: M.out, k: "out", s: "         backend_type" }, { t: M.out, k: "out", s: "------------------------------" }, ...OUT.map((s, i) => ({ t: M.out + 0.08 + i * 0.08, k: "out" as const, s })), { t: M.out + 0.6, k: "out", s: "(6 rows)" }],
  marks: [{ t: M.from + 1.5, line: 1, col: 15, len: 16, color: "#4b5666" }, { t: M.bt, line: 0, col: 15, len: 12, color: K.ok }, { t: M.six, line: 10, col: 0, len: 8, color: K.ok }, { t: M.us, line: 6, col: 1, len: 14, color: K.ok }] }];
const termCam = calm(T.term, M.from, M.out, M.us);
const SIX: [string, string, string][] = [["loop", "autovacuum", "launcher"], ["copy", "logical replication", "launcher"], ["client", "client", "backend"], ["pen", "background", "writer"], ["flag", "checkpointer", ""], ["log", "walwriter", ""]];
const TermScene: React.FC = () => {
  const t = useT();
  return (
    <World a={T.term} b={T.vary} cam={termCam}>
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={662} title="psql: appdb (PostgreSQL 16)" pages={pages} /></Abs>
      <Stage a={T.term} b={M.out + 0.1}>
        <Later at={M.from} x={L} y={1036} w={SAFE} h={234} tone={PROC} col gap={8} size={62} mono ghost="which view?">pg_stat_activity<span style={{ fontFamily: SANS, fontSize: 48, fontWeight: 660, color: K.ink }}>one row per server process</span></Later>
        <Later at={M.bt} x={L} y={1288} w={SAFE} h={234} tone={PROC} solid col gap={8} size={62} mono ghost="which column?">backend_type<span style={{ fontFamily: SANS, fontSize: 48, fontWeight: 660 }}>what kind of process it is</span></Later>
      </Stage>
      {t > M.out + 0.1 ? SIX.map(([ic, a, b], i) => { const q = pop(t, M.out + 0.15 + i * 0.12, 0.4), me = i === 2 && t > M.us, dim = t > M.us && i !== 2; return <Box key={a} x={L + (i % 2) * 453} y={1036 + Math.floor(i / 2) * 164} w={437} h={150} q={q} tone={PROC} solid={me} size={b ? 42 : 46} style={{ justifyContent: "flex-start", padding: "0 20px", gap: 18, opacity: Math.min(1, q * 2) * (dim ? 0.55 : 1) }}><Ico n={ic} size={66} color={me ? "#fff" : K.ok} sw={2.1} /><span style={{ lineHeight: 1.15, fontSize: i === 1 ? 37 : undefined }}>{a}{b ? <span style={{ display: "block" }}>{b}</span> : null}{me && t > M.our ? null : null}</span>{me ? <span style={{ marginLeft: "auto" }}><Pill s="us" bg="#fff" color={K.ok} size={42} show={pop(t, M.our, 0.4)} /></span> : null}</Box>; }) : null}
    </World>
  );
};

// ===== 5. The list is not fixed =====
const N = { v: w(19, "Version") - 0.1, s: w(19, "settings") - 0.1, li: w(19, "list") - 0.1, ch: w(19, "మారుతుంది") - 0.1, p18: w(19, "18") - 0.6, io: w(19, "I/O") - 0.1, def: w(19, "default") - 0.1 };
const varyCam = calm(T.vary, N.li, N.p18, N.def);
const Vary: React.FC = () => {
  const t = useT(), c = t > N.ch, n = c ? 4 + Math.round(1.5 + 1.5 * Math.sin((t - N.ch) * 2.6)) : 6;
  return (
    <World a={T.vary} b={T.myth} cam={varyCam} from="right">
      <Panel y={TOP} w={WIDE} h={524}>
        <Later at={N.v} x={24} y={24} w={460} h={170} size={64} ghost="?" style={{ borderColor: K.ink }}><Ico n="copy" size={80} sw={2.1} />version</Later>
        <Later at={N.s} x={508} y={24} w={460} h={170} size={64} ghost="?" style={{ borderColor: K.ink }}><Ico n="gauge" size={80} sw={2.1} />settings</Later>
        <Wire pts={[[254, 200], [254, 256]]} draw={p(t, N.li - 0.3, 0.35)} color={K.ink} w={10} arrow /><Wire pts={[[738, 200], [738, 256]]} draw={p(t, N.li - 0.2, 0.35)} color={K.ink} w={10} arrow />
        <Box x={24} y={264} w={944} h={228} tone={c ? PROC : undefined} style={{ background: c ? K.okBg : "#fff" }} />
        <Txt x={54} y={276} size={50} weight={760} color={c ? K.ok : K.ink}>{c ? "the list of processes changes" : "the list of processes"}</Txt>
        {Array.from({ length: 7 }, (_, i) => <Box key={i} x={54 + i * 128} y={364} w={112} h={104} tone={i < n ? PROC : undefined} dashed={i >= n} r={26} style={{ background: i < n ? "#fff" : K.soft }}><Ico n="cpu" size={66} color={i < n ? K.ok : GREY} sw={2.1} /></Box>)}
      </Panel>
      <Panel y={LOW + 8} h={BOT - LOW - 8} q={p(t, T.vary + 0.3, 0.5)} dashed={t < N.p18} icon="db" title={t > N.p18 ? "PostgreSQL 18" : "an example"} size={62} tone={t > N.p18 ? K.ok : K.ink} right={<Pill s="by default" bg={K.ok} size={44} show={pop(t, N.def, 0.4)} />}>
        {[0, 1, 2].map((i) => <Later key={i} at={N.io + i * 0.22} x={24 + i * 282} y={124} w={268} h={300} tone={PROC} solid col gap={12} size={50} ghost="?"><Ico n="disk" size={120} color="#fff" sw={1.9} /><span>I/O</span><span>worker</span></Later>)}
        <Later at={N.def} x={24} y={448} w={832} h={196} tone={PROC} mono col gap={8} size={50} ghost="which settings?"><span>io_method = worker</span><span>io_workers = 3</span></Later>
      </Panel>
    </World>
  );
};

// ===== 6. One server is not one process =====
const Q = { one: w(20, "server") - 0.1, proc: w(20, "process", 0) - 0.1, no: w(20, "అనుకోకండి") - 0.1, con: w(20, "connection") - 0.1, own: w(20, "backend") - 0.2 };
const mythCam = calm(T.myth, Q.no, Q.own);
const Myth: React.FC = () => {
  const t = useT(), no = t > Q.no, sh = on(t, Q.no, Q.no + 0.4, 0.1) * Math.sin(t * 55) * 10;
  return (
    <World a={T.myth} b={T.pool} cam={mythCam}>
      <Panel x={L + sh} y={TOP} w={WIDE} h={524} tone={no ? K.bad : K.ink} bg={no ? K.badBg : "#fff"}>
        <Later at={Q.one} x={30} y={40} w={420} h={320} col size={62} ghost="?" style={{ borderColor: no ? K.bad : K.ink, color: no ? K.bad : K.ink }}><Ico n="db" size={150} color={no ? K.bad : K.ink} sw={1.8} />1 server</Later>
        <Txt x={450} y={128} w={92} size={120} weight={760} align="center" color={no ? K.bad : K.ink}>=</Txt>
        <Later at={Q.proc} x={542} y={40} w={420} h={320} col size={62} ghost="?" style={{ borderColor: no ? K.bad : K.ink, color: no ? K.bad : K.ink }}><Ico n="cpu" size={150} color={no ? K.bad : K.ink} sw={1.8} />1 process</Later>
        <Abs x={0} y={382} w={992} h={110} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 64, fontWeight: 780, color: no ? K.bad : K.sub }}>{no ? <><Icon n="x" size={84} color={K.bad} sw={3.2} />a common mistake</> : "true or false?"}</Abs>
        {no ? <Wire pts={[[40, 370], [952, 30]]} draw={p(t, Q.no, 0.35)} color={K.bad} w={14} /> : null}
      </Panel>
      <Panel y={LOW + 8} h={BOT - LOW - 8} q={p(t, T.myth + 0.3, 0.5)} dashed={t < Q.con} icon="check" title={t > Q.own ? "each connection has its own" : "what really happens?"} size={50} tone={t > Q.own ? K.ok : K.ink}>
        {[0, 1, 2, 3].map((i) => { const y = 112 + i * 136; return <React.Fragment key={i}><Later at={Q.con + i * 0.15} x={24} y={y} w={380} h={122} size={48} ghost="?" style={{ borderColor: K.ink }}>connection {i + 1}</Later><Wire pts={[[410, y + 61], [472, y + 61]]} draw={p(t, Q.own - 0.2 + i * 0.15, 0.3)} color={K.ok} w={10} arrow /><Later at={Q.own + i * 0.2} x={482} y={y} w={374} h={122} tone={PROC} solid size={48} ghost="?"><Ico n="cpu" size={60} color="#fff" sw={2.2} />backend {i + 1}</Later></React.Fragment>; })}
      </Panel>
    </World>
  );
};

// ===== 7. Why a connection pooler =====
const O = { con: w(21, "connection", 0) - 0.1, full: w(21, "పూర్తి") - 0.1, so: w(21, "అందుకే") - 0.1, pgb: w(21, "PgBouncer") - 0.1, pool: w(21, "connection", 1) - 0.1 };
const poolCam = calm(T.pool, O.so, O.pool);
const Pooler: React.FC = () => {
  const t = useT(), P = t > O.pgb;
  return (
    <World a={T.pool} b={T.recap} cam={poolCam} from="right">
      <Panel y={TOP} w={WIDE} h={524} title={t > O.full ? "6 connections = 6 processes" : "every connection"} size={54} icon="client" tone={t > O.full ? K.bad : K.ink}>
        {Array.from({ length: 6 }, (_, i) => { const x = 24 + i * 160; return <React.Fragment key={i}><Box x={x} y={104} w={144} h={140} q={pop(t, T.pool + 0.4 + i * 0.1, 0.4)} style={{ borderColor: K.ink }}><Ico n="client" size={88} sw={2} /></Box><Wire pts={[[x + 72, 248], [x + 72, 296]]} draw={p(t, O.con + i * 0.08, 0.35)} color={K.ok} w={10} arrow /><Later at={O.full - 0.2 + i * 0.1} x={x} y={304} w={144} h={184} tone={PROC} solid col gap={2} size={34}><Ico n="cpu" size={88} color="#fff" sw={2} />process</Later></React.Fragment>; })}
      </Panel>
      <Panel y={LOW + 8} h={BOT - LOW - 8} q={p(t, T.pool + 0.3, 0.5)} dashed={t < O.so} title={t > O.pool ? "a few backends, reused" : "a common practice"} icon="loop" size={54} tone={P ? K.ok : K.ink}>
        {Array.from({ length: 6 }, (_, i) => { const x = 24 + i * 141, b = i % 2 ? 640 : 230; return <React.Fragment key={i}><Box x={x} y={104} w={127} h={118} q={pop(t, T.pool + 0.6 + i * 0.08, 0.4)} dashed={t < O.so} style={t > O.so ? { borderColor: K.ink } : undefined}><Ico n="client" size={76} color={t > O.so ? K.ink : K.faint} sw={2} /></Box><Wire pts={[[x + 63, 226], [x + 63, 268]]} draw={p(t, O.pgb + i * 0.06, 0.3)} color={K.ink} w={9} />{P ? <Dot a={[x + 63, 226]} b={[x + 63, 276]} at={O.pgb} loop={1.2} off={i / 6} c={K.ink} /> : null}{t > O.pool ? <Dot a={[b, 440]} b={[b, 496]} at={O.pool} loop={0.8} off={i / 6} c={K.ok} /> : null}</React.Fragment>; })}
        <Later at={O.pgb} x={24} y={272} w={832} h={164} col gap={2} size={66} ghost="what sits in between?" style={{ background: K.ink, borderColor: K.ink, color: "#fff" }}>PgBouncer<span style={{ fontSize: 44, fontWeight: 660, opacity: p(t, O.pool, 0.3) }}>connection pooler</span></Later>
        {[0, 1].map((i) => <React.Fragment key={i}><Wire pts={[[i ? 640 : 230, 440], [i ? 640 : 230, 490]]} draw={p(t, O.pool - 0.1, 0.3)} color={K.ok} w={10} arrow /><Later at={O.pool + i * 0.2} x={24 + i * 424} y={498} w={408} h={144} tone={PROC} solid size={52}><Ico n="cpu" size={74} color="#fff" sw={2.1} />backend {i + 1}</Later></React.Fragment>)}
      </Panel>
    </World>
  );
};

// ===== 8. Recap =====
const V = { pm: w(22, "Postmaster") - 0.1, be: w(22, "connection") - 0.1, sb: w(22, "shared") - 0.1, wal: w(22, "ముందు") - 0.1, he: w(22, "వెనుక") - 0.1 };
const REC: [string, string, string, Tone, number, string][] = [["cpu", "postmaster", "starts first", PROC, V.pm, "pm"], ["client", "1 backend", "per connection", PROC, V.be, "be"], ["mem", "shared buffers", "cache of pages", DATA, V.sb, "shm"], ["log", "WAL", "written first", WAL, V.wal, "wal"], ["loop", "helpers", "in the background", PROC, V.he, "help"]];
const recCam = calm(T.recap, V.be, V.wal);
const Recap: React.FC = () => {
  const t = useT(); let hot = ""; REC.forEach((r) => { if (t > r[4]) hot = r[5]; });
  return (
    <World a={T.recap} b={T.outro} cam={recCam}>
      <Map_ all hot={hot} />
      {REC.map(([ic, a, b, tone, at, id], i) => { const h = t > at, now = hot === id; return <Box key={a} x={L} y={LOW + 8 + i * 136} w={SAFE} h={126} q={pop(t, T.recap + 0.15 + i * 0.1, 0.35)} dashed={!h} tone={h ? tone : undefined} solid={now} size={56} style={{ justifyContent: "flex-start", padding: "0 32px", gap: 24 }}><Ico n={ic} size={72} color={now ? "#fff" : h ? tone.c : K.faint} sw={2.1} />{a}<span style={{ marginLeft: "auto", fontSize: 44, fontWeight: 660, color: now ? "#fff" : h ? K.ink : K.faint }}>{h ? b : "?"}</span></Box>; })}
    </World>
  );
};

// ===== 9. Closing card =====
const outCam = calm(T.outro, w(23, "లోపల"));
const Outro: React.FC = () => {
  const t = useT(), se = w(23, "SELECT"), ins = w(23, "లోపల"), NX: [string, string, number][] = [["index", "parse", ins], ["bulb", "plan", ins + 0.5], ["bolt", "run", ins + 1]], sub = w(23, "Subscribe") + 0.1, done = t > sub + 0.45;
  return (
    <World a={T.outro} b={END + 5} cam={outCam}>
      <Panel y={TOP} w={WIDE} h={694}>
        <Txt x={40} y={30} size={44} weight={720} color={K.sub}>Episode 4</Txt>
        <Txt x={36} y={92} size={100} weight={800} ls={-4} o={0.3 + 0.7 * p(t, se - 0.6)}>What happens when</Txt>
        <Txt x={36} y={204} size={100} weight={800} ls={-4} o={0.3 + 0.7 * p(t, se - 0.15)}>you run SELECT?</Txt>
        {NX.map(([ic, n, at], i) => { const q = pop(t, at - 0.1, 0.5), h = t > at - 0.1; return <Abs key={n} x={30 + i * 318} y={366} w={300} h={290} style={{ borderRadius: 40, background: h ? K.soft : "#fff", border: `5px ${h ? "solid" : "dashed"} ${h ? K.ink : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 56, fontWeight: 770, letterSpacing: -1.2, color: h ? K.ink : K.faint, transform: `scale(${h ? mix(0.88, 1, q) : 1})` }}><Icon n={ic} size={112} color={h ? K.ink : K.faint} sw={1.9} />{n}</Abs>; })}
      </Panel>
      <Abs x={L} y={1022} w={SAFE} h={BOT - 1022} style={{ background: Y.black, borderRadius: 46 }}>
        <Abs x={36} y={38} w={184} h={184} style={{ background: "#fff", borderRadius: 50, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={150} /></Abs>
        <Txt x={250} y={62} size={55} weight={780} ls={-1.6} color="#fff">{CHANNEL}</Txt>
        <Txt x={252} y={142} size={40} weight={600} color="#b9bec8">{HANDLE}</Txt>
        <Abs x={36} y={270} w={SAFE - 72} h={184} style={{ borderRadius: 60, background: done ? "#fff" : Y.yellow, color: Y.black, fontFamily: SANS, fontSize: 76, fontWeight: 800, lineHeight: 1.42, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, transform: `scale(${1 - 0.05 * on(t, sub + 0.3, sub + 0.48, 0.1)})`, whiteSpace: "nowrap" }}>{done ? <Icon n="check" size={76} color={K.ok} sw={3.2} /> : null}Subscribe చేయండి</Abs>
      </Abs>
    </World>
  );
};

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 880, y: 1470 }, c(T.title, 880, 1480), c(TT.pr - 0.5, 900, 1150, 0.6), c(TT.me - 0.5, 900, 1300, 0.6), c(TT.fi - 0.4, 900, 1470, 0.5),
  c(E.app - 0.5, 420, 1120, 0.6), c(E.psql - 0.5, 420, 1320, 0.6), c(E.pgs - 0.5, 900, 1300, 0.6), c(w(3, "machine") - 0.4, 900, 1500, 0.6), c(E.pm - 0.5, 690, 390, 0.6), c(w(4, "port"), 900, 1400), c(w(4, "connections") - 0.2, 420, 1470),
  c(E.be - 0.5, 480, 500, 0.6), c(E.be + 1, 900, 1500), c(w(6, "parse") - 0.5, 900, 1100, 0.5), c(w(6, "rows") - 0.4, 900, 1500, 0.7), c(E.shm - 0.4, 1000, 600), c(E.buf + 0.3, 540, 1260), c(w(8, "8") - 0.6, 900, 1450),
  c(E.dirty - 0.6, 890, 1090, 0.6, true), c(E.wal - 0.4, 440, 1480), c(E.files - 0.3, 890, 1490), c(w(11, "Crash") - 0.5, 900, 1270, 0.5), c(w(11, "redo") - 0.5, 910, 1500, 0.5),
  c(E.bg - 0.4, 910, 950, 0.5), c(E.ck - 0.4, 910, 1080, 0.5), c(E.ww - 0.4, 910, 1220, 0.5), c(E.av - 0.4, 910, 1360, 0.5), c(E.bw - 0.4, 910, 1500, 0.5), c(E.dir - 0.4, 890, 960), c(E.base - 0.4, 440, 1060, 0.6), c(E.pgw - 0.4, 900, 1060, 0.6),
  c(M.sel, 900, 960), c(M.from + 1, 900, 1240), c(M.bt - 0.4, 900, 1500, 0.6), c(M.us - 0.5, 450, 1330, 0.6), c(N.v - 0.1, 500, 480, 0.5), c(N.s - 0.3, 1000, 480, 0.5), c(N.io - 0.4, 900, 1240), c(N.def + 0.2, 880, 1500),
  c(Q.one, 470, 640), c(Q.no - 0.6, 980, 780, 0.5, true), c(Q.own, 900, 1500), c(O.full - 0.3, 1000, 800), c(O.pgb - 0.5, 880, 1260, 0.6), c(O.pool + 0.2, 890, 1500),
  c(V.pm - 0.4, 910, 950, 0.5), c(V.be - 0.4, 910, 1090, 0.5), c(V.sb - 0.4, 910, 1220, 0.5), c(V.wal - 0.4, 910, 1360, 0.4), c(V.he - 0.3, 910, 1500, 0.4), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "The path of a query" }, { t: T.board, name: "Client and server" }, { t: l(4) - 0.2, name: "The postmaster" }, { t: l(5) - 0.2, name: "One backend per connection" }, { t: l(7) - 0.2, name: "Shared memory" }, { t: l(9) - 0.2, name: "Dirty pages and WAL" },
  { t: l(12) - 0.2, name: "The background helpers" }, { t: l(16) - 0.2, name: "Files on disk" }, { t: T.term, name: "See the processes live" }, { t: T.vary, name: "The list is not fixed" }, { t: T.myth, name: "One server, one process?" }, { t: T.pool, name: "Why use a pooler" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, l(4) - 0.1, l(5) - 0.1, l(6) - 0.1, l(7) - 0.1, l(9) - 0.1, l(11) - 0.1, l(12) - 0.1, l(16) - 0.1, T.term, T.vary, T.myth, T.pool, T.recap, T.outro), ...typingSfx(pages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", H.pg, H.pg + 0.72, H.pg + 1.44, H.pg + 2.16, H.pg + 2.88, TT.pr, TT.me, TT.fi, E.app, E.psql, E.pgs, E.be, E.be + 0.4, E.be + 0.8, ...S6.map((s) => s[3]), E.shm, E.buf, w(8, "page"), E.dirty, E.walIn, E.files + 0.8, E.bg, E.few, E.few + 0.45, E.few + 0.9, E.ck, E.ww, E.av, E.bw, E.base, E.pgw, M.out, M.us, N.v, N.s, N.io, N.io + 0.22, N.io + 0.44, Q.own, Q.own + 0.2, Q.own + 0.4, Q.own + 0.6, O.pgb, O.pool, ...REC.map((r) => r[4]), w(23, "లోపల")),
  ...at("land", E.pm, w(3, "machine"), w(9, "dirty"), w(11, "Crash"), Q.no, O.full), ...at("chime", E.done, w(11, "redo") + 0.7, V.he + 0.5, w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 3, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep003: React.FC = () => (
  <StudioFull ep={3} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><TermScene /><Vary /><Myth /><Pooler /><Recap /><Outro />
  </StudioFull>
);
