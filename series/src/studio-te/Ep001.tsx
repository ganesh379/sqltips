// Telugu Episode 1: what a PostgreSQL DBA actually does. Full-screen layout without subtitles (full.tsx).
// The production database stays at the top; the job being talked about fills the space under it.
// Blue = the live database, orange = a copy of it, green = fine, red = a problem.
import React from "react";
import words from "../../../youtube/ep001/words.json";
import { Abs, Badge, CHANNEL, CamKey, CurKey, HANDLE, Ico, Icon, K, Logo, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, Y, clickSfx, clock, fly, io, lin, mix, on, p, pop, typingSfx, useT } from "./kit";
import { BOT, L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[18][W[18].length - 1].t + 2.7;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, care: l(9) - 0.25, up: l(10) - 0.25, check: l(12) - 0.25, tip: l(17) - 0.25, outro: l(18) - 0.25 };
/** The camera only breathes: everything is drawn at its final place on the screen. */
const calm = (a: number, ...ts: number[]): CamKey[] => [{ t: 0, x: 540, y: 800, s: 0.985, ry: 4, rx: 2 }, { t: a + 0.3, x: 540, y: 800, s: 1, ry: -1, d: 2 }, ...ts.map((t, i) => ({ t, x: 540, y: 800, s: i % 2 ? 1 : 1.008, ry: i % 2 ? -1.4 : 1.4, d: 1.6 }))];
const YesNo: React.FC<{ ok: boolean; show: number; size?: number }> = ({ ok, show, size = 56 }) => (
  <span style={{ width: size, height: size, borderRadius: 99, background: ok ? K.ok : K.bad, display: "inline-flex", alignItems: "center", justifyContent: "center", transform: `scale(${show})` }}><Icon n={ok ? "check" : "x"} size={size * 0.64} color="#fff" sw={3.4} /></span>
);

// ===== 1. Hook =====
const hookCam = calm(-0.3, 2.2);
const PARTS: [string, string][] = [["check", "uptime"], ["shield", "security"], ["gauge", "speed"], ["copy", "backup"], ["grow", "growth"], ["flag", "upgrades"]];
const Hook: React.FC = () => {
  const t = useT(), c = (at: number, tone: string = K.ink) => (t > at - 0.05 ? tone : "#b4bac4"), cmd = "whoami: PostgreSQL DBA";
  return (
    <World a={0} b={T.title} cam={hookCam} from="none">
      <Txt x={L} y={TOP + 2} size={133} weight={800} ls={-4} color={c(w(0, "PostgreSQL"), K.page)}>PostgreSQL DBA</Txt>
      <Te x={L} y={TOP + 170} size={139} weight={800}><span style={{ color: c(w(0, "రోజూ")) }}>రోజూ</span> <span style={{ color: c(w(0, "అసలు")) }}>అసలు</span></Te>
      <Te x={L} y={TOP + 366} size={139} weight={800}><span style={{ color: c(w(0, "ఏం")) }}>ఏం పని</span> <span style={{ color: c(w(0, "చేస్తారు")) }}>చేస్తారు?</span></Te>
      <Abs x={L} y={920} w={SAFE} h={130} style={{ background: K.term, borderRadius: 44, display: "flex", alignItems: "center", padding: "0 44px", fontFamily: MONO, fontSize: 50, fontWeight: 560, color: "#fff", whiteSpace: "pre" }}>
        <span style={{ color: "#7f8b9b" }}>$ </span>{cmd.slice(0, Math.max(0, Math.floor((t - 0.2) * 14)))}<span style={{ width: 24, height: 54, background: "#fff", marginLeft: 4, opacity: Math.floor(t * 2.5) % 2 ? 0.2 : 1 }} />
      </Abs>
      {PARTS.map(([icon, name], i) => { const q = pop(t, w(0, "అసలు") - 1 + i * 0.3, 0.5); return q <= 0 ? null : <Abs key={name} x={L + (i % 3) * 302} y={1078 + Math.floor(i / 3) * 226} w={286} h={210} style={{ background: "#fff", border: `4px solid ${K.line}`, borderRadius: 38, opacity: Math.min(1, q * 2), transform: `scale(${mix(0.7, 1, q)})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: SANS, fontSize: 46, fontWeight: 720, letterSpacing: -0.8 }}><Ico n={icon} size={82} color={K.page} sw={2} />{name}</Abs>; })}
    </World>
  );
};

// ===== 2. Title =====
const titleCam = calm(T.title, w(1, "Basics") - 0.3);
const Title: React.FC = () => {
  const t = useT(), roll = io(t, w(1, "140") - 0.3, 0.9);
  const ST: [string, string, number, number][] = [["bulb", "basics", w(1, "PostgreSQL") + 0.4, w(1, "Basics")], ["db", "PostgreSQL internals", w(1, "DBA") + 0.2, w(1, "నుంచి")], ["flag", "production", w(1, "లో"), w(1, "production")]];
  return (
    <World a={T.title} b={T.board} cam={titleCam} from="right">
      <Abs x={L} y={TOP} w={WIDE} h={BOT - TOP} style={{ background: "#fff", borderRadius: 46, boxShadow: "0 40px 70px -30px rgba(24,32,48,.3)" }} />
      <Txt x={90} y={346} size={38} weight={700} color={K.sub} ls={3}>FOUNDATIONS</Txt>
      <Abs x={84} y={394} w={230} style={{ height: 300, overflow: "hidden", fontFamily: MONO, fontWeight: 700, fontSize: 300, lineHeight: "300px" }}>{[9, 0, 1].map((d, i) => <span key={i} style={{ position: "absolute", left: 0, top: (i - 2 * roll) * 300 }}>{d}</span>)}</Abs>
      <Txt x={310} y={580} size={76} weight={620} color={K.faint}>of 140</Txt>
      {["What a DBA", "actually does"].map((s, i) => { const q = p(t, w(1, "episodes") - 0.1 + i * 0.28, 0.6); return <Txt key={s} x={86} y={706 + i * 134 + (1 - q) * 30} size={136} weight={800} ls={-6} o={q}>{s}</Txt>; })}
      <Wire pts={[[90, 1000], [920, 1000]]} draw={p(t, w(1, "series"), 0.7)} color={K.page} w={9} />
      {ST.map(([icon, name, at, hot], i) => { const q = pop(t, at, 0.5), h = t > hot - 0.05; return q <= 0 ? null : <Abs key={name} x={84} y={1034 + i * 158} w={836} h={138} style={{ borderRadius: 34, background: h ? K.page : K.soft, border: `4px solid ${h ? K.page : K.line}`, color: h ? "#fff" : K.ink, display: "flex", alignItems: "center", gap: 28, padding: "0 36px", fontFamily: SANS, fontSize: 56, fontWeight: 740, letterSpacing: -1.2, transform: `scale(${mix(0.8, 1, q)})`, opacity: Math.min(1, q * 2) }}><Ico n={icon} size={70} color={h ? "#fff" : K.page} sw={2.1} />{name}</Abs>; })}
    </World>
  );
};

// ===== 3. The database and the six jobs =====
const PY = 478, PH = 336;
const B = {
  app: w(3, "Application"), up: w(3, "up", 0), mon: w(3, "monitor"), rep: w(3, "replication"), fail: w(3, "failure"), plan: w(3, "ముందే"), back: l(4) - 0.35,
  who: w(4, "connect"), read: w(4, "చదవొచ్చు"), write: w(4, "మార్చొచ్చు"), ctl: w(4, "control"),
  slow: w(5, "Slow"), plans: w(5, "plans"), idx: w(5, "indexes"), set: w(5, "settings"), tune: w(5, "tune"),
  sch: w(6, "Schedule"), bk: w(6, "backup"), cp: w(6, "copies"), safe: w(6, "safe"),
  rec: w(7, "recovery"), only: w(7, "సరిపోదు"), res: w(7, "restore", 0), val: w(7, "విలువ"), prac: w(7, "practice"),
  cap: w(8, "capacity"), disk: w(8, "Disk"), con: w(8, "connections"), gro: w(8, "data"), early: w(8, "ముందే"), else_: w(8, "లేదంటే"), out: w(8, "outage"),
};

const boardCam = calm(T.board, l(3), l(4), l(5), l(6), l(7), l(8));
/** heartbeat trace */
const Beat: React.FC<{ x: number; y: number; w: number; h: number; flat: boolean; o: number; n?: number }> = ({ x, y, w: ww, h, flat, o, n = 2.2 }) => {
  const t = useT(), N = 110, pts = Array.from({ length: N + 1 }, (_, i) => { const u = ((i / N) * n + t * 0.8) % 1, v = flat ? 0 : u > 0.42 && u < 0.47 ? -0.42 : u >= 0.47 && u < 0.52 ? 0.36 : u >= 0.52 && u < 0.56 ? -0.15 : 0; return `${(i / N) * ww},${h / 2 + v * h}`; });
  return o <= 0 ? null : <svg width={ww} height={h} style={{ position: "absolute", left: x, top: y, opacity: o }}><polyline points={pts.join(" ")} fill="none" stroke={flat ? K.bad : K.ok} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" /></svg>;
};
const Tok: React.FC<{ x: number; y: number; w: number; h: number; tone: string; bg: string; s: string; icon?: string; o?: number; solid?: boolean; size?: number }> = ({ x, y, w: ww, h, tone, bg, s, icon, o = 1, solid, size = 42 }) => (
  <Abs x={x} y={y} w={ww} h={h} style={{ background: solid ? tone : bg, color: solid ? "#fff" : tone, border: `4px solid ${tone}`, borderRadius: 26, display: "flex", gap: 12, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 720, fontSize: size, whiteSpace: "nowrap", opacity: o }}>{icon ? <Ico n={icon} size={size * 1.1} color={solid ? "#fff" : tone} sw={2.6} /> : null}{s}</Abs>
);
/** a lower panel set is on screen from a to b */
const Stage: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const t = useT(), o = 1 - lin(t, b - 0.22, 0.22);
  return t < a - 0.02 || t > b ? null : <Abs x={0} y={0} w={1} h={1} style={{ opacity: o, transform: `translateX(${(1 - o) * -60}px)` }}>{children}</Abs>;
};
const WISH: [string, string, number][] = [["check", "available", w(2, "available")], ["shield", "secure", w(2, "secure")], ["gauge", "fast", w(2, "fast")], ["loop", "recoverable", w(2, "recover")], ["grow", "ready for more data", w(2, "Data")]];
const Wishes: React.FC = () => {
  const t = useT();
  return <>{WISH.map(([ic, s, at], i) => { const q = pop(t, T.board + 0.5 + i * 0.1, 0.4), h = t > at - 0.1, k = pop(t, at - 0.1, 0.4); return <Abs key={s} x={L} y={LOW + i * 138} w={SAFE} h={124} style={{ borderRadius: 34, background: h ? K.pageBg : "#fff", border: `4px solid ${h ? K.page : K.line}`, display: "flex", alignItems: "center", gap: 28, padding: "0 36px", fontFamily: SANS, fontSize: 56, fontWeight: 740, letterSpacing: -1.2, color: h ? K.ink : K.faint, opacity: Math.min(1, q * 2), transform: `scale(${mix(0.85, 1, q)})` }}><Ico n={ic} size={68} color={h ? K.page : K.faint} sw={2.2} />{h ? s : "?"}<span style={{ marginLeft: "auto", display: "inline-flex" }}>{h ? <span style={{ transform: `scale(${k})`, display: "inline-flex" }}><Icon n="check" size={60} color={K.page} sw={3} /></span> : null}</span></Abs>; })}</>;
};
const H3 = 212, R3 = (i: number) => LOW + i * 235;
const Avail: React.FC = () => {
  const t = useT(), a = l(3), m = t > B.mon - 0.1, r = t > B.rep - 0.1, f = t > B.plan - 0.1, pk = (t * 0.9) % 1;
  const box = (x: number, s: string, tone: string, bg: string, ok?: boolean) => <Abs x={x} y={52} w={150} h={104} style={{ borderRadius: 24, border: `4px solid ${tone}`, background: bg, color: tone, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 34, fontWeight: 740 }}>{ok === undefined ? s : <Icon n={ok ? "check" : "x"} size={66} color={tone} sw={3} />}</Abs>;
  const lab = (n: number, s1: string, s2: string, h: boolean) => <><Abs x={30} y={52} w={104} h={104} style={{ borderRadius: 30, background: h ? K.ink : K.soft, color: h ? "#fff" : K.faint, textAlign: "center", fontFamily: SANS, fontSize: 56, fontWeight: 780, lineHeight: "104px" }}>{n}</Abs><Txt x={160} y={s2 ? 46 : 74} size={44} weight={740} ls={-1} color={h ? K.ink : K.faint}>{s1}{s2 ? `\n${s2}` : ""}</Txt></>;
  return <>
    <Panel y={R3(0)} h={H3} q={p(t, a, 0.5)} dashed={!m}>{lab(1, "monitor", "", m)}<Beat x={420} y={30} w={430} h={144} flat={t > B.fail && t < B.back} o={p(t, B.mon - 0.1, 0.4)} /></Panel>
    <Panel y={R3(1)} h={H3} q={p(t, a + 0.15, 0.5)} dashed={!r}>{lab(2, "replication", "", r)}{r ? <><Abs x={0} y={0} w={1} h={1} style={{ opacity: p(t, B.rep, 0.4) }}>{box(440, "live", K.page, K.pageBg)}{box(694, "copy", K.wal, K.walBg)}<Abs x={596} y={100} w={92} h={8} style={{ background: K.wal, borderRadius: 9 }} /><Abs x={596 + pk * 70} y={90} w={28} h={28} style={{ background: K.wal, borderRadius: 99 }} /></Abs></> : null}</Panel>
    <Panel y={R3(2)} h={H3} q={p(t, a + 0.3, 0.5)} dashed={!f}>{lab(3, "failover", "plan", f)}{f ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: p(t, B.plan - 0.1, 0.4) }}>{box(440, "", K.bad, K.badBg, false)}{box(694, "", K.ok, K.okBg, true)}<Wire pts={[[604, 104], [682, 104]]} draw={p(t, B.plan + 0.1, 0.5)} color={K.ok} w={9} arrow /></Abs> : null}</Panel>
  </>;
};
const Secure: React.FC = () => {
  const t = useT(), a = l(4), who = B.who;
  return <>
    <Panel y={LOW} h={272} q={p(t, a, 0.5)} icon="lock" title="Who can connect?">
      {([["app_user", true], ["stranger", false]] as [string, boolean][]).map(([n, ok], i) => { const s = t > who + i * 0.35; return <Abs key={n} x={26 + i * 418} y={102} w={404} h={132} style={{ borderRadius: 28, background: s ? (ok ? K.okBg : K.badBg) : K.soft, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", fontFamily: MONO, fontSize: 44, fontWeight: 680, color: K.ink }}>{n}<YesNo ok={ok} show={pop(t, who + i * 0.35, 0.4)} size={66} /></Abs>; })}
    </Panel>
    <Panel y={LOW + 294} h={388} q={p(t, a + 0.15, 0.5)} icon="user" title="What can each role do?">
      {["role", "read", "write"].map((s, i) => <Txt key={s} x={[40, 440, 660][i]} y={98} size={36} weight={700} color={K.sub}>{s}</Txt>)}
      {([["app", true, true], ["report", true, false]] as [string, boolean, boolean][]).map(([n, r, wr], i) => <React.Fragment key={n}>
        <Abs x={26} y={156 + i * 106} w={830} h={92} style={{ borderRadius: 24, background: K.soft, opacity: p(t, w(4, "role") - 0.2 + i * 0.15) }}><Txt x={16} y={16} size={46} mono weight={700}>{n}</Txt><Abs x={420} y={14}><YesNo ok={r} show={pop(t, B.read + i * 0.25, 0.4)} size={64} /></Abs><Abs x={650} y={14}><YesNo ok={wr} show={pop(t, B.write + i * 0.25, 0.4)} size={64} /></Abs></Abs>
      </React.Fragment>)}
    </Panel>
  </>;
};
const Perf: React.FC = () => {
  const t = useT(), a = l(5), bar = mix(mix(0.08, 1, io(t, B.slow - 0.2, 1.4)), 0.16, io(t, B.idx + 0.5, 1.2)), fast = t > B.idx + 1.1, isIdx = t > B.idx + 0.35, scan = Math.floor((t - B.plans) * 11) % 28;
  return <>
    <Panel y={LOW} h={202} q={p(t, a, 0.5)} icon="clock" title="Query time" right={t > B.slow ? <Pill s={fast ? "fast" : "slow query"} bg={fast ? K.ok : K.bad} show={1} size={36} /> : null}>
      <Abs x={28} y={104} w={826} h={62} style={{ borderRadius: 99, background: K.soft }} /><Abs x={28} y={104} w={826 * bar} h={62} style={{ borderRadius: 99, background: fast ? K.ok : K.bad }} />
    </Panel>
    <Panel y={LOW + 224} h={286} q={p(t, a + 0.15, 0.5)} icon="index" title="Query plan" right={t > B.plans - 0.1 ? <Pill s={isIdx ? "Index Scan" : "Seq Scan"} bg={isIdx ? K.okBg : K.badBg} color={isIdx ? K.ok : K.bad} size={36} /> : null}>
      {Array.from({ length: 28 }, (_, i) => { const hit = i === 18, s = isIdx ? hit : t > B.plans && i <= scan; return <Abs key={i} x={28 + (i % 14) * 59.4} y={108 + Math.floor(i / 14) * 76} w={52} h={62} style={{ borderRadius: 15, background: s ? (isIdx ? K.ok : "#f2a5ad") : K.soft, border: `3px solid ${s ? (isIdx ? K.ok : K.bad) : K.line}` }} />; })}
    </Panel>
    <Panel y={LOW + 532} w={434} h={150} q={p(t, a + 0.3, 0.5)} tone={t > B.idx - 0.1 ? K.ok : K.ink} bg={t > B.idx - 0.1 ? K.okBg : "#fff"}><Abs x={0} y={0} w={426} h={142} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: SANS, fontSize: 50, fontWeight: 740, color: t > B.idx - 0.1 ? K.ok : K.faint }}><Icon n="index" size={66} color={t > B.idx - 0.1 ? K.ok : K.faint} sw={2.3} />indexes</Abs></Panel>
    <Panel x={L + 456} y={LOW + 532} w={434} h={150} q={p(t, a + 0.4, 0.5)}><Txt x={36} y={16} size={44} weight={740} color={t > B.set - 0.1 ? K.ink : K.faint}>settings</Txt><Abs x={36} y={98} w={354} h={10} style={{ borderRadius: 9, background: K.line }} /><Abs x={mix(60, 290, io(t, B.set + 0.1, 0.9))} y={80} w={46} h={46} style={{ borderRadius: 99, background: t > B.set - 0.1 ? K.ink : K.faint }} /></Panel>
  </>;
};
const SL = (r: number, i: number): [number, number] => [L + 30 + i * 280, LOW + r * 235 + 94];
const DAYS = ["Mon", "Tue", "Wed"];
const Backup: React.FC = () => {
  const t = useT(), a = l(6), safe = t > B.safe + 0.6, restored = t > B.res + 1.15, rq = p(t, B.rec - 0.1, 0.5), val = t > B.val - 0.1;
  const slots = (q: number) => [0, 1, 2].map((i) => <Abs key={i} x={26 + i * 280} y={90} w={264} h={96} style={{ borderRadius: 26, border: `4px dashed ${K.line}`, opacity: q }} />);
  return <>
    <Panel y={R3(0)} h={H3} q={p(t, a, 0.5)} icon="copy" title="Backups" tone={K.wal} right={t > B.only - 0.15 ? <Pill s={val ? "proven" : "not enough"} icon={val ? "check" : "x"} bg={val ? K.ok : K.bad} show={pop(t, val ? B.val - 0.1 : B.only - 0.1, 0.4)} /> : t > B.sch - 0.1 ? <Pill s="on a schedule" icon="clock" bg={K.ink} show={pop(t, B.sch - 0.1, 0.4)} /> : null}>{slots(1)}</Panel>
    <Panel y={R3(1)} h={H3} q={p(t, a + 0.15, 0.5)} icon="lock" title="Another safe place" tone={safe ? K.ok : K.ink} bg={safe ? K.okBg : "#fff"}>{slots(safe ? 0 : 1)}</Panel>
    <Panel y={R3(2)} h={H3} q={p(t, a + 0.3, 0.5)} icon="db" title="Test server" dashed={!restored} tone={restored ? K.ok : rq > 0.5 ? K.ink : K.faint} bg={restored ? K.okBg : "#fff"} right={val ? <Pill s="restored" icon="check" bg={K.ok} show={pop(t, B.val - 0.1, 0.4)} /> : null}>
      {!restored ? <Txt x={34} y={108} size={44} mono color={K.faint} weight={620} o={rq * (1 - p(t, B.res + 0.7, 0.2))}>empty</Txt> : null}
      {[0, 1, 2].map((i) => { const q = pop(t, B.prac + i * 0.36, 0.4); return q > 0 ? <Abs key={i} x={320 + i * 184} y={90} w={168} h={96} style={{ borderRadius: 26, background: "#fff", border: `4px solid ${K.ok}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}><Icon n="check" size={62} color={K.ok} sw={3.2} /></Abs> : null; })}
    </Panel>
    {DAYS.map((s, i) => { const at0 = B.bk - 0.15 + i * 0.42; if (t < at0) return null; const at = fly(t, at0, 0.8, [200, 640], SL(0, i), 0); return <Tok key={s} x={at[0]} y={at[1]} w={264} h={96} tone={K.wal} bg={K.walBg} s={s} icon="copy" o={p(t, at0, 0.2)} />; })}
    {DAYS.map((s, i) => { const at0 = B.safe - 0.55 + i * 0.16; if (t < at0) return null; const at = fly(t, at0, 0.75, SL(0, i), SL(1, i), 0); return <Tok key={s} x={at[0]} y={at[1]} w={264} h={96} tone={K.wal} bg={K.walBg} s={s} icon="copy" />; })}
    {t > B.res - 0.1 ? (() => { const at = fly(t, B.res, 1.1, SL(1, 2), SL(2, 0), 0); return <Tok x={at[0]} y={at[1]} w={264} h={96} tone={restored ? K.ok : K.wal} bg="#fff" solid={restored} icon={restored ? "check" : "loop"} s={restored ? "works" : "Wed"} />; })() : null}
  </>;
};
const Capacity: React.FC = () => {
  const t = useT(), a = l(8);
  return <>{([["disk", "disk space", B.disk, 0.7], ["client", "connections", B.con, 0.56], ["grow", "data growth", B.gro, 0.62]] as [string, string, number, number][]).map(([ic, n, at, full], i) => {
    const lv = i === 0 && t > B.else_ ? mix(full, 1, io(t, B.else_ + 0.1, 1)) : full * io(t, at, 1), bad = lv > 0.97, h = t > at - 0.1, HH = 516;
    return <Panel key={n} x={L + i * 302} y={LOW} w={286} h={682} q={p(t, a + i * 0.12, 0.5)} tone={bad ? K.bad : K.ink} bg={bad ? K.badBg : "#fff"}>
      <Abs x={0} y={22} w={278} h={110} style={{ textAlign: "center", fontFamily: SANS, fontSize: 40, fontWeight: 740, letterSpacing: -1, color: bad ? K.bad : h ? K.ink : K.faint }}><Ico n={ic} size={54} color={bad ? K.bad : h ? K.page : K.faint} sw={2.2} /><div style={{ lineHeight: 1.1 }}>{n}</div></Abs>
      <Abs x={22} y={142} w={234} h={HH} style={{ borderRadius: 28, background: K.soft, overflow: "hidden" }}><Abs x={0} y={HH * (1 - lv)} w={234} h={HH * lv + 2} style={{ background: bad ? K.bad : K.page }} />{bad ? <Txt x={0} y={210} w={234} size={78} weight={800} color="#fff" align="center">FULL</Txt> : null}</Abs>
    </Panel>; })}
    <Wire pts={[[L + 10, 1096], [L + SAFE - 10, 1096]]} draw={p(t, B.early - 0.1, 0.6)} color={K.ink} dashed w={8} />
    {t > B.early - 0.05 && t < B.else_ + 0.5 ? <Badge x={298} y={1026} show={pop(t, B.early, 0.4)} bg={K.ink} icon="flag" size={46}>act here</Badge> : null}
  </>;
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.care + 0.5) return null;
  const down1 = t > B.fail && t < B.back, down2 = t > B.out, down = down1 || down2, take = on(t, B.plan + 0.1, B.back, 0.35), rep = io(t, B.rep - 0.35, 0.7);
  const PW = mix(WIDE, 610, rep), wire = down ? K.bad : t > B.up - 0.1 ? K.ok : "#c3c9d2", head = p(t, T.board + 0.3, 0.6);
  const doing = t < l(3) ? "on duty" : t < B.mon - 0.1 ? "availability" : t < B.rep - 0.1 ? "monitoring" : t < B.fail ? "replication" : t < B.back ? "failover" : t < l(5) - 0.1 ? "access" : t < l(6) - 0.1 ? "tuning" : t < l(7) - 0.1 ? "backups" : t < l(8) - 0.1 ? "restore test" : "capacity";
  const person = (x: number, icon: string, s: string, sub: string, dark: boolean, tone: string) => <Abs x={x} y={TOP} w={484} h={128} style={{ background: dark ? K.ink : "#fff", border: `4px solid ${dark ? K.ink : tone}`, borderRadius: 34, opacity: head, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", fontFamily: SANS, whiteSpace: "nowrap" }}><Ico n={icon} size={72} color={dark ? "#fff" : tone === K.line ? K.ink : tone} sw={2} /><span><div style={{ fontSize: 43, fontWeight: 760, letterSpacing: -0.9, color: dark ? "#fff" : K.ink, lineHeight: 1.15 }}>{s}</div><div style={{ fontFamily: MONO, fontSize: 31, fontWeight: 620, color: dark ? "#cfd6e0" : tone === K.line ? K.sub : tone }}>{sub}</div></span></Abs>;
  const row = (x: number, wd: number, i: number, edge: string, fill: string, o = 1) => <Abs key={i} x={x} y={116 + i * 64} w={wd} h={50} style={{ borderRadius: 15, background: "#fff", border: `3px solid ${edge}`, opacity: o }}><Abs x={16} y={15} w={50 + ((i * 37) % 30)} h={15} style={{ borderRadius: 9, background: fill }} /><Abs x={150} y={15} w={Math.max(0, Math.min(230 - i * 40, wd - 190))} h={15} style={{ borderRadius: 9, background: fill, opacity: 0.55 }} /></Abs>;
  return (
    <World a={T.board} b={T.care} cam={boardCam}>
      <Wire pts={[[200, TOP + 128], [200, PY]]} draw={p(t, B.app - 0.1, 0.4)} color={wire} w={9} flow={down ? 0 : on(t, B.app + 0.3, T.care + 1)} />
      <Wire pts={[[300, TOP + 128], [300, 456], [860, 456], [860, PY]]} draw={t < B.back + 0.2 ? p(t, B.plan - 0.1, 0.8) * (1 - p(t, B.back, 0.2)) : 0} color={K.ok} w={10} flow={take} />
      {person(L, "client", "application", take > 0.5 ? "still working" : down ? "errors!" : "sending queries", false, take > 0.5 ? K.ok : down ? K.bad : K.line)}
      {person(L + 516, "user", "DBA", doing, true, K.ink)}
      <Wire pts={[[590, TOP + 128], [590, PY]]} draw={p(t, B.mon - 0.2, 0.4) * (1 - p(t, B.fail - 0.3, 0.2))} dashed w={7} color={K.ink} />
      <Abs x={L} y={PY} w={PW} h={PH} style={{ background: down ? K.badBg : K.pageBg, border: `5px solid ${down ? K.bad : K.page}`, borderRadius: 42, opacity: head, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 26, top: 18, display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontSize: 54, fontWeight: 780, letterSpacing: -1.4, color: down ? K.bad : K.page }}><Icon n="db" size={68} color={down ? K.bad : K.page} sw={2.1} />PostgreSQL</div>
        {[0, 1, 2].map((i) => row(26, PW - 62, i, down ? "#f0b9bf" : "#b9cffa", down ? "#eaa7ae" : "#9fbdf7"))}
      </Abs>
      {t > B.up - 0.1 ? <Abs x={L + PW - 214} y={PY + 26} w={190} style={{ display: "flex", justifyContent: "flex-end" }}><Pill s={down ? "DOWN" : "UP"} icon={down ? undefined : "check"} bg={down ? K.bad : K.ok} show={pop(t, B.up - 0.1, 0.45)} size={down ? 32 : 36} /></Abs> : null}
      {down1 ? <Badge x={190} y={PY + 168} show={pop(t, B.fail + 0.05, 0.4)} bg={K.bad} icon="bolt" size={60}>what if?</Badge> : null}
      {down2 ? <Badge x={190} y={PY + 168} show={pop(t, B.out, 0.4)} bg={K.bad} icon="bolt" size={64}>outage</Badge> : null}
      {rep > 0.01 ? <>
        <Abs x={L + 660 + (1 - rep) * 200} y={PY} w={340} h={PH} style={{ background: take > 0.5 ? K.okBg : K.walBg, border: `5px solid ${take > 0.5 ? K.ok : K.wal}`, borderRadius: 42, opacity: rep }}>
          <div style={{ position: "absolute", left: 24, top: 22, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 48, fontWeight: 770, letterSpacing: -1.2, color: take > 0.5 ? K.ok : K.wal }}><Ico n="copy" size={58} color={take > 0.5 ? K.ok : K.wal} sw={2.1} />replica</div>
          {[0, 1, 2].map((i) => row(24, 282, i, take > 0.5 ? "#a9dcc5" : "#f3c9a8", take > 0.5 ? "#a9dcc5" : "#f3c9a8", p(t, B.rep + 0.3 + i * 0.2, 0.3)))}
          {take > 0.01 ? <Badge x={20} y={166} show={take} bg={K.ok} icon="check" size={42}>takes over</Badge> : null}
        </Abs>
        <Wire pts={[[L + PW, PY + 170], [L + 660, PY + 170]]} draw={down1 ? 0 : rep} color={K.wal} w={10} flow={down ? 0 : rep} />
      </> : null}
      <Stage a={T.board} b={l(3) - 0.1}><Wishes /></Stage>
      <Stage a={l(3) - 0.1} b={l(4) - 0.1}><Avail /></Stage>
      <Stage a={l(4) - 0.1} b={l(5) - 0.1}><Secure /></Stage>
      <Stage a={l(5) - 0.1} b={l(6) - 0.1}><Perf /></Stage>
      <Stage a={l(6) - 0.1} b={l(8) - 0.1}><Backup /></Stage>
      <Stage a={l(8) - 0.1} b={T.care + 1}><Capacity /></Stage>
    </World>
  );
};

// ===== 4. Maintenance and upgrades =====
const C = { upd: w(9, "Update"), del: w(9, "delete"), space: w(9, "space"), vac: w(9, "VACUUM"), reuse: w(9, "వాడుకునేలా"), ana: w(9, "ANALYZE"), st: w(9, "statistics"), fresh: w(9, "fresh"), cur: w(10, "current"), rec: w(10, "సూచిస్తుంది"), bug: w(10, "bug"), sec: w(10, "security"), maj: w(11, "major", 0), yr: w(11, "ఏడాదికి"), five: w(11, "5") };
const ROWS: [string, "live" | "upd" | "del"][] = [["order 1", "live"], ["order 2", "upd"], ["order 3", "live"], ["order 4", "del"], ["order 5", "live"], ["order 6", "del"]];
// first and final release dates: https://www.postgresql.org/support/versioning/ (read 2026-12-15)
const VERS: [string, number, number][] = [["16", 2023.7, 2028.86], ["17", 2024.74, 2029.85], ["18", 2025.73, 2030.87], ["19", 2026.88, 2031.88]];
const MINOR = [0, 1, 2, 3, 4, 5, 6, 7];
const careCam = calm(T.care, C.vac - 0.3, C.ana - 0.3), upCam = calm(T.up, C.rec - 0.4, l(11) - 0.2);
const Care: React.FC = () => {
  const t = useT(), sweep = lin(t, C.vac, 1.1), fr = t > C.fresh - 0.05;
  return (
    <World a={T.care} b={T.up} cam={careCam}>
      <Panel y={TOP} w={WIDE} h={668} icon="db" title="table: orders" size={48} right={<Pill s="VACUUM" icon="check" bg={K.ok} size={42} show={pop(t, C.vac - 0.1, 0.45)} />} />
      {ROWS.map(([s, k], i) => {
        const dead = k === "upd" ? t > C.upd + 0.1 : k === "del" ? t > C.del + (i === 5 ? 0.25 : 0) : false, swept = dead && sweep > (i + 0.6) / 6, fill = k === "upd" && t > C.reuse, lab = t > C.space - 0.05;
        return <Abs key={i} x={L + 28} y={TOP + 102 + i * 91} w={944} h={78} style={{ borderRadius: 22, background: fill ? K.page : swept ? K.okBg : dead ? K.badBg : K.pageBg, border: `4px ${swept && !fill ? "dashed" : "solid"} ${swept && !fill ? K.ok : dead && !fill ? K.bad : "#b9cffa"}`, opacity: p(t, l(9) + 0.2 + i * 0.08), display: "flex", alignItems: "center", padding: "0 28px", fontFamily: MONO, fontSize: 40, fontWeight: 700, color: fill ? "#fff" : swept ? K.ok : dead ? K.bad : K.ink, whiteSpace: "nowrap" }}>
          {fill ? "order 7, a new row" : swept ? "free space, ready to reuse" : <><span style={{ textDecoration: dead ? "line-through" : "none", width: 230 }}>{s}</span>{dead ? <span style={{ fontFamily: SANS, fontSize: 37 }}>{k === "upd" ? "old version" : "deleted"}{lab ? ", still uses space" : ""}</span> : null}</>}
        </Abs>;
      })}
      {sweep > 0 && sweep < 1 ? <Abs x={L + 10} y={TOP + 96 + sweep * 550} w={980} h={12} style={{ borderRadius: 9, background: K.ok, boxShadow: "0 0 30px 10px rgba(13,138,85,.35)" }} /> : null}
      <Panel y={1000} h={BOT - 1000} icon="bars" title="Planner statistics" q={p(t, l(9) + 0.5, 0.6)} tone={fr ? K.ok : K.ink} size={46} right={<Pill s="ANALYZE" bg={K.ok} size={38} show={pop(t, C.ana - 0.1, 0.4)} />}>
        {[0.35, 0.8, 0.55, 0.95, 0.4, 0.65, 0.3].map((h, i) => { const nw = [0.6, 0.45, 0.9, 0.7, 0.85, 0.35, 0.75][i], q = io(t, C.st - 0.2 + i * 0.08, 0.6), H = 300 * mix(h, nw, q); return <Abs key={i} x={32 + i * 84} y={478 - H} w={66} h={H} style={{ borderRadius: 16, background: q > 0.5 ? K.ok : "#c7cdd6" }} />; })}
        <Txt x={630} y={290} size={54} weight={770} ls={-1.4} color={fr ? K.ok : K.sub}>{fr ? "fresh" : "out of\ndate"}</Txt>
      </Panel>
    </World>
  );
};
const Upgrade: React.FC = () => {
  const t = useT(), yx = (y: number) => 26 + (y - 2023.5) * 98, mk = mix(3, 7, io(t, C.cur - 0.1, 1.4)), mx = (m: number) => 70 + m * 122;
  return (
    <World a={T.up} b={T.check} cam={upCam} from="right">
      <Panel y={TOP} w={WIDE} h={502} icon="flag" title="Minor releases: PostgreSQL 18" size={50}>
        <Wire pts={[[mx(0), 240], [mx(7), 240]]} draw={p(t, l(10) + 0.2, 0.8)} w={11} />
        {MINOR.map((m) => { const last = m === 7, hot = mk >= m - 0.05; return <React.Fragment key={m}><Abs x={mx(m) - 28} y={212} w={56} h={56} style={{ borderRadius: 99, background: hot ? (last ? K.ok : K.page) : "#fff", border: `7px solid ${hot ? (last ? K.ok : K.page) : "#c3c9d2"}`, transform: `scale(${pop(t, l(10) + 0.3 + m * 0.08, 0.4)})` }} /><Txt x={mx(m) - 56} y={282} w={112} align="center" size={39} mono weight={700} color={last && hot ? K.ok : K.sub} o={p(t, l(10) + 0.4 + m * 0.08)}>18.{m}</Txt></React.Fragment>; })}
        <Abs x={Math.min(mx(mk) - 116, 738)} y={118} w={232} h={70} style={{ borderRadius: 22, background: mk > 6.9 ? K.ok : K.page, color: "#fff", textAlign: "center", fontFamily: SANS, fontSize: 39, fontWeight: 740, lineHeight: "70px", opacity: p(t, l(10) + 0.7) }}>{mk > 6.9 ? "current" : "your server"}</Abs>
        <Abs x={28} y={372} w={940} h={88} style={{ display: "flex", gap: 18, alignItems: "center" }}><Pill s="recommended" icon="check" bg={K.ok} size={38} show={pop(t, C.rec - 0.1, 0.4)} /><Pill s="bug fixes" bg={K.pageBg} color={K.page} size={38} show={pop(t, C.bug - 0.1, 0.4)} /><Pill s="security fixes" bg={K.pageBg} color={K.page} size={38} show={pop(t, C.sec - 0.1, 0.4)} /></Abs>
      </Panel>
      <Panel y={LOW} h={BOT - LOW} icon="clock" title={t > C.five - 0.1 ? "Major versions: 5 years each" : "Major versions: one a year"} q={p(t, l(10) + 0.5, 0.6)} size={46}>
        {[2024, 2026, 2028, 2030].map((y) => <React.Fragment key={y}><Abs x={yx(y)} y={104} w={3} h={500} style={{ background: K.line }} /><Txt x={yx(y) - 44} y={612} size={37} mono weight={620} color={K.sub}>{y}</Txt></React.Fragment>)}
        {VERS.map(([v, a, b], i) => { const q = pop(t, C.yr - 0.4 + i * 0.42, 0.4), g = io(t, C.five - 0.35 + i * 0.12, 0.9), y = 112 + i * 124; return q <= 0 ? null : <React.Fragment key={v}>
          <Abs x={yx(a)} y={y} w={mix(118, (b - a) * 98, g)} h={100} style={{ borderRadius: 28, background: K.pageBg, border: `4px solid ${K.page}`, transform: `scale(${q})`, transformOrigin: "0 50%", textAlign: "right", fontFamily: SANS, fontSize: 42, fontWeight: 740, color: K.page, lineHeight: "90px", paddingRight: 28, whiteSpace: "nowrap", overflow: "hidden" }}>{g > 0.7 ? "5 years" : ""}</Abs>
          <Abs x={yx(a)} y={y} w={118} h={100} style={{ borderRadius: 28, background: K.page, color: "#fff", textAlign: "center", fontFamily: MONO, fontSize: 54, fontWeight: 760, lineHeight: "100px", transform: `scale(${q})` }}>{v}</Abs>
        </React.Fragment>; })}
      </Panel>
    </World>
  );
};

// ===== 5. Morning check, real output (PostgreSQL 16 test server with one streaming replica) =====
const DB = "appdb=# ", D2 = "appdb-# ", SH = "$ ";
const M = { srv: w(13, "servers") - 0.5, rep: w(13, "replicas") - 0.5, disk: w(14, "disk") - 0.4, con: w(14, "connections") - 0.3, long: w(14, "ఎక్కువ") - 0.1, bk: w(15, "నిన్న") - 0.2, tune: w(16, "tuning") - 0.5, acc: w(16, "access") - 0.15 };
const pages: TermPage[] = [
  { from: T.check, to: l(13) - 0.15, lines: [
    { t: l(12), k: "note", s: "# the morning check" }, { t: l(12) + 0.7, k: "out", s: "1  servers and replicas" }, { t: l(12) + 1.2, k: "out", s: "2  disk, connections, long queries" }, { t: l(12) + 1.7, k: "out", s: "3  last night's backup" }, { t: l(12) + 2.2, k: "out", s: "4  planned work" }] },
  { from: l(13) - 0.15, to: l(14) - 0.15, lines: [
    { t: l(13) - 0.05, k: "note", s: "# 1  servers and replicas" }, { t: M.srv, pr: SH, s: "pg_isready", cps: 30 }, { t: M.srv + 0.5, k: "out", s: "/tmp/pg:5499 - accepting connections" },
    { t: M.rep, pr: DB, s: "SELECT state, pg_wal_lsn_diff(", cps: 90 }, { t: M.rep + 0.35, pr: D2, s: " sent_lsn, replay_lsn) AS lag_bytes", cps: 90 }, { t: M.rep + 0.75, pr: D2, s: "  FROM pg_stat_replication;", cps: 90 },
    { t: M.rep + 1.15, k: "out", s: "   state   | lag_bytes" }, { t: M.rep + 1.15, k: "out", s: "-----------+-----------" }, { t: M.rep + 1.2, k: "out", s: " streaming |         0" }, { t: M.rep + 1.2, k: "out", s: "(1 row)" },
  ], marks: [{ t: M.srv + 0.8, line: 2, col: 15, len: 21, color: K.ok }, { t: M.rep + 1.5, line: 8, col: 1, len: 21, color: K.ok }] },
  { from: l(14) - 0.15, to: M.long - 0.05, lines: [
    { t: l(14) - 0.05, k: "note", s: "# 2  disk, connections, long queries" }, { t: M.disk, pr: SH, s: "df -h --output=avail,pcent /tmp/pg", cps: 80 }, { t: M.disk + 0.5, k: "out", s: "Avail Use%" }, { t: M.disk + 0.5, k: "out", s: "  57G  22%" },
    { t: M.con, pr: DB, s: "SELECT count(*) FROM pg_stat_activity;", cps: 90 }, { t: M.con + 0.5, k: "out", s: " count" }, { t: M.con + 0.5, k: "out", s: "-------" }, { t: M.con + 0.5, k: "out", s: "     8" }, { t: M.con + 0.5, k: "out", s: "(1 row)" },
  ], marks: [{ t: M.disk + 0.7, line: 3, col: 6, len: 4, color: K.ok }, { t: M.con + 0.65, line: 7, col: 5, len: 1, color: K.page }] },
  { from: M.long - 0.05, to: l(15) - 0.15, lines: [
    { t: M.long, pr: DB, s: "SELECT pid, now() - query_start AS", cps: 160 }, { t: M.long + 0.2, pr: D2, s: " running FROM pg_stat_activity", cps: 160 }, { t: M.long + 0.4, pr: D2, s: " WHERE state = 'active'", cps: 160 }, { t: M.long + 0.55, pr: D2, s: "   AND backend_type = 'client backend'", cps: 160 }, { t: M.long + 0.8, pr: D2, s: " ORDER BY running DESC LIMIT 1;", cps: 160 },
    { t: M.long + 1.1, k: "out", s: " pid  |     running" }, { t: M.long + 1.1, k: "out", s: "------+-----------------" }, { t: M.long + 1.15, k: "out", s: " 1444 | 00:01:35.023783" }, { t: M.long + 1.15, k: "out", s: "(1 row)" },
  ], marks: [{ t: M.long + 1.35, line: 7, col: 8, len: 15, color: K.page }] },
  { from: l(15) - 0.15, to: l(16) - 0.15, lines: [
    { t: l(15) - 0.05, k: "note", s: "# 3  last night's backup" }, { t: M.bk, pr: SH, s: "pg_verifybackup backup/last_night", cps: 34 }, { t: w(15, "success") - 0.25, k: "out", s: "backup successfully verified" },
  ], marks: [{ t: w(15, "success"), line: 2, col: 0, len: 28, color: K.ok }] },
  { from: l(16) - 0.15, to: 999, lines: [
    { t: l(16) - 0.05, k: "note", s: "# 4  planned work" }, { t: w(16, "అంటే") - 0.1, k: "note", s: "-- tuning" }, { t: M.tune, pr: DB, s: "CREATE INDEX CONCURRENTLY", cps: 70 }, { t: M.tune + 0.4, pr: D2, s: "  ON orders (customer_id);", cps: 70 }, { t: M.tune + 0.85, k: "out", s: "CREATE INDEX" },
    { t: M.acc, k: "note", s: "-- access request" }, { t: M.acc + 0.1, pr: DB, s: "GRANT SELECT ON orders TO report_ro;", cps: 60 }, { t: M.acc + 0.85, k: "out", s: "GRANT" },
  ], marks: [{ t: M.tune + 0.95, line: 4, col: 0, len: 12, color: K.ok }, { t: M.acc + 0.95, line: 7, col: 0, len: 5, color: K.ok }] },
];
const checkCam = calm(T.check, l(13) - 0.2, l(14) - 0.2, l(15) - 0.2, l(16) - 0.2);
const STEPS: { a: string; b: string; from: number; ok: number }[] = [
  { a: "servers", b: "up, replicas in sync", from: l(13), ok: M.rep + 1.6 }, { a: "load", b: "disk, connections", from: l(14), ok: M.long + 1.6 }, { a: "backup", b: "last night", from: l(15), ok: w(15, "confirm") }, { a: "planned work", b: "tuning, access", from: l(16), ok: w(16, "changes") + 0.3 },
];
const Check: React.FC = () => {
  const t = useT();
  return (
    <World a={T.check} b={T.tip} cam={checkCam}>
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={662} title={t < l(13) - 0.15 ? "morning check" : "test server"} pages={pages} /></Abs>
      {STEPS.map((s, i) => { const q = pop(t, l(12) + 0.7 + i * 0.5, 0.45), now = t > s.from - 0.1 && t < (STEPS[i + 1]?.from ?? 1e9) - 0.1, ok = t > s.ok; return q <= 0 ? null : <Abs key={i} x={L + (i % 2) * 453} y={1036 + Math.floor(i / 2) * 249} w={437} h={232} style={{ borderRadius: 38, background: ok ? K.okBg : "#fff", border: `5px solid ${ok ? K.ok : now ? K.ink : K.line}`, opacity: Math.min(1, q * 2), transform: `scale(${mix(0.75, 1, q)})`, boxShadow: now ? "0 28px 46px -20px rgba(24,32,48,.45)" : "none", fontFamily: SANS, whiteSpace: "nowrap" }}>
        <div style={{ position: "absolute", left: 26, top: 22, width: 86, height: 86, borderRadius: 28, background: ok ? K.ok : now ? K.ink : K.soft, display: "flex", alignItems: "center", justifyContent: "center" }}>{ok ? <Icon n="check" size={56} color="#fff" sw={3} /> : <span style={{ fontSize: 52, fontWeight: 790, color: now ? "#fff" : K.sub }}>{i + 1}</span>}</div>
        <div style={{ position: "absolute", left: 28, top: 116, fontSize: 49, fontWeight: 760, letterSpacing: -1.2, lineHeight: 1.15, color: ok ? K.ok : K.ink }}>{s.a}</div><div style={{ position: "absolute", left: 28, top: 171, fontSize: 35, fontWeight: 600, color: K.sub, lineHeight: 1.2 }}>{s.b}</div>
      </Abs>; })}
    </World>
  );
};

// ===== 6. Why this series =====
const P = { cmd: l(17), in_: w(17, "లోపల"), what: w(17, "జరుగుతుందో"), und: w(17, "అర్థం"), imp: w(17, "ముఖ్యం"), ser: w(17, "series"), one: w(17, "ఒక్కో") };
const tipCam = calm(T.tip, P.in_ - 0.5, P.ser - 0.3);
const INSIDE: [string, string][] = [["cpu", "processes"], ["mem", "memory"], ["disk", "data files"], ["log", "WAL"]];
const Tip: React.FC = () => {
  const t = useT(), open = p(t, P.in_ - 0.8, 0.8), dim = p(t, w(17, "కానీ") - 0.1, 0.4), hot = t > P.und - 0.1;
  return (
    <World a={T.tip} b={T.outro} cam={tipCam}>
      {["pg_isready", "VACUUM", "GRANT", "pg_basebackup", "CREATE INDEX", "ANALYZE"].map((s, i) => { const q = pop(t, P.cmd + 0.1 + i * 0.2, 0.4); return <Abs key={s} x={L + (i % 3) * 337} y={TOP + Math.floor(i / 3) * 104} w={326} h={90} style={{ borderRadius: 24, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 38, fontWeight: 640, textAlign: "center", lineHeight: "90px", opacity: Math.min(1, q * 2) * (1 - dim * 0.7), transform: `scale(${q})` }}>{s}</Abs>; })}
      <Panel y={TOP + 222} w={WIDE} h={520} icon="db" title="Inside PostgreSQL" size={56} tone={K.page} bg={K.pageBg} q={open} right={<Pill s="this matters" bg={K.ok} size={38} show={pop(t, P.imp - 0.1, 0.4)} />}>
        <Wire pts={[[240, 190], [740, 190], [740, 400], [240, 400], [240, 190]]} draw={p(t, P.in_ + 0.6, 1.2)} color={K.page} w={9} flow={p(t, P.what, 0.5)} />
        {INSIDE.map(([ic, n], i) => { const q = pop(t, P.in_ + i * 0.22, 0.45); return q <= 0 ? null : <Abs key={n} x={28 + (i % 2) * 478} y={106 + Math.floor(i / 2) * 198} w={454} h={180} style={{ borderRadius: 34, background: "#fff", border: `4px solid ${hot ? K.page : "#b9cffa"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 54, fontWeight: 750, letterSpacing: -1.2, transform: `scale(${q})`, whiteSpace: "nowrap" }}><Icon n={ic} size={76} color={K.page} sw={2} />{n}</Abs>; })}
      </Panel>
      <Panel y={1072} h={BOT - 1072} title="140 episodes, step by step" size={46} q={p(t, w(17, "కానీ"), 0.6)}>
        {Array.from({ length: 140 }, (_, i) => { const q = p(t, P.ser - 0.3 + (i % 20) * 0.03 + Math.floor(i / 20) * 0.05, 0.3), one = i === 0 && t > P.one - 0.1, nxt = i > 0 && i < 8 && t > w(17, "నేర్చుకుందాం") - 0.2 + i * 0.09; return <Abs key={i} x={30 + (i % 20) * 41.4} y={100 + Math.floor(i / 20) * 47} w={35} h={40} style={{ borderRadius: 10, background: one ? K.ok : nxt ? "#9fbdf7" : mixGrey(q), transform: `scale(${one ? 1.12 : 1})` }} />; })}
      </Panel>
    </World>
  );
};
const mixGrey = (q: number) => (q > 0.5 ? "#d5dae2" : "#eef0f4");

// ===== 7. Closing card =====
const outCam = calm(T.outro, w(18, "Miss"));
const Outro: React.FC = () => {
  const t = useT(), N: [string, string, number][] = [["disk", "database", w(18, "database")], ["cpu", "DBMS", w(18, "DBMS")], ["pen", "SQL", w(18, "SQL")]], sub = w(18, "subscribe") + 0.1, done = t > sub + 0.05;
  return (
    <World a={T.outro} b={END + 5} cam={outCam}>
      <Panel y={TOP} w={WIDE} h={694}>
        <Txt x={40} y={30} size={44} weight={720} color={K.sub}>Episode 2</Txt>
        <Txt x={36} y={86} size={112} weight={800} ls={-4.8} o={0.3 + 0.7 * p(t, w(18, "database") - 0.15)}>Database vs</Txt>
        <Txt x={36} y={204} size={112} weight={800} ls={-4.8} o={0.3 + 0.7 * p(t, w(18, "DBMS") - 0.15)}>DBMS vs SQL</Txt>
        {N.map(([ic, n, at], i) => { const q = pop(t, at - 0.1, 0.5), h = t > at - 0.1; return <Abs key={n} x={30 + i * 290} y={366} w={276} h={290} style={{ borderRadius: 40, background: h ? K.pageBg : K.soft, border: `5px ${h ? "solid" : "dashed"} ${h ? K.page : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: 54, fontWeight: 770, letterSpacing: -1.2, color: h ? K.ink : K.faint, transform: `scale(${h ? mix(0.88, 1, q) : 1})` }}><Icon n={ic} size={112} color={h ? K.page : K.faint} sw={1.9} />{n}</Abs>; })}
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
  { t: 0, x: 880, y: 1440 }, c(0.4, 850, 1000, 1.4), c(T.title, 860, 1400), c(w(1, "Basics") - 0.4, 820, 1110), c(w(1, "production") - 0.6, 820, 1430),
  c(T.board + 0.3, 600, 640), c(w(2, "available") - 0.4, 860, 910, 0.6), c(w(2, "secure") - 0.4, 860, 1050, 0.6), c(w(2, "fast") - 0.4, 860, 1190, 0.5), c(w(2, "recover") - 0.5, 860, 1325, 0.6), c(w(2, "Data") - 0.2, 860, 1465, 0.6),
  c(B.app - 0.4, 480, 390), c(B.up - 0.5, 800, 560), c(B.mon - 0.5, 860, 1010), c(B.rep - 0.4, 900, 740), c(B.fail - 0.5, 560, 740, 0.5, true), c(B.plan - 0.2, 860, 1480, 0.8),
  c(B.who - 0.5, 440, 1040), c(B.read - 0.5, 560, 1060, 0.5), c(B.write - 0.4, 880, 1400, 0.6), c(B.ctl - 0.2, 980, 390),
  c(B.slow - 0.2, 860, 1010), c(B.plans - 0.4, 880, 1300), c(B.idx - 0.45, 420, 1490, 0.5, true), c(B.set, 820, 1500, 0.6),
  c(B.sch - 0.3, 900, 900, 0.6), c(B.bk + 0.3, 900, 1030), c(B.safe - 0.5, 900, 1260, 0.8), c(B.rec - 0.2, 560, 1480), c(B.only - 0.5, 900, 930, 0.6), c(B.res - 0.2, 330, 1500, 1.2), c(B.prac - 0.4, 890, 1490, 0.7, true),
  c(B.disk - 0.4, 290, 1440, 0.6), c(B.con - 0.4, 590, 1440, 0.6), c(B.gro - 0.4, 890, 1440, 0.6), c(B.out - 0.5, 600, 720, 0.8),
  c(C.upd - 0.4, 960, 560, 0.6), c(C.del - 0.2, 960, 740, 0.5), c(C.vac - 0.5, 980, 390, 0.6, true), c(C.ana - 0.4, 870, 1080, 0.7, true), c(C.fresh, 860, 1420),
  c(l(10) + 0.3, 560, 560), c(C.cur, 980, 560, 1.2), c(C.sec - 0.3, 900, 780), c(C.yr - 0.4, 700, 1200), c(C.five - 0.3, 890, 1420),
  c(l(12) + 0.6, 880, 880), c(l(13), 420, 1240), c(l(14), 880, 1240), c(l(15), 420, 1490), c(l(16), 880, 1490),
  c(P.cmd + 0.6, 980, 480), c(P.in_, 960, 700), c(P.und, 960, 980), c(P.one - 0.5, 90, 1220, 0.8),
  c(T.outro + 0.5, 300, 930), c(w(18, "DBMS") - 0.2, 590, 930), c(w(18, "SQL") - 0.2, 890, 930, 0.6), c(w(18, "subscribe") - 0.75, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "What does a DBA do?" }, { t: l(3) - 0.2, name: "1. Availability" }, { t: l(4) - 0.2, name: "2. Security" }, { t: l(5) - 0.2, name: "3. Performance" }, { t: l(6) - 0.2, name: "4. Backups" }, { t: l(7) - 0.2, name: "5. Recovery" }, { t: l(8) - 0.2, name: "6. Capacity" },
  { t: T.care, name: "Routine maintenance" }, { t: T.up, name: "Upgrades" }, { t: T.check, name: "The morning check" }, { t: T.tip, name: "Why this series?" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.care, T.up, T.check, T.tip, T.outro), ...typingSfx(pages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4, 5].map((i) => w(0, "అసలు") - 1 + i * 0.3), ...WISH.map((x) => x[2]), B.up, B.who, B.who + 0.35, B.read, B.write, B.idx, B.sch, B.only, B.val, B.prac, B.prac + 0.36, B.prac + 0.72, B.disk, B.con, B.gro, B.early, C.bug, C.sec, ...STEPS.map((s) => s.ok), P.imp, w(18, "database"), w(18, "DBMS"), w(18, "SQL")),
  ...at("land", B.fail + 0.05, B.bk + 0.6, B.bk + 1.02, B.bk + 1.44, B.safe + 0.3, B.res + 1.1, B.out, C.reuse), ...at("chime", B.plan + 0.8, B.idx + 1.2, C.fresh, w(18, "subscribe") + 0.2),
];

export const META: Meta = { ep: 1, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep001: React.FC = () => (
  <StudioFull ep={1} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><Care /><Upgrade /><Check /><Tip /><Outro />
  </StudioFull>
);
