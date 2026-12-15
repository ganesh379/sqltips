// Telugu Episode 1: what a PostgreSQL DBA actually does. One production database is the living diagram;
// each of the DBA's jobs changes something around it. Blue = the live database, orange = a copy of it.
import React from "react";
import words from "../../../youtube/ep001/words.json";
import { Abs, Badge, CamKey, Card, CurKey, HookTe, Ico, Icon, K, MONO, Meta, Node, OutroTe, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, typingSfx, useT } from "./kit";
import { TitleScene } from "../studio/scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[18][W[18].length - 1].t + 2.7;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, care: l(9) - 0.25, check: l(12) - 0.25, tip: l(17) - 0.25, outro: l(18) - 0.25 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 500, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 500, s: 1.03, d: 4 }];
const Hook: React.FC = () => (
  <HookTe b={T.title} cam={hookCam} size={118} prompt="$ " cmd="whoami: PostgreSQL DBA" cmdAt={0.2} partsAt={w(0, "అసలు")}
    lines={[[{ s: "PostgreSQL", at: w(0, "PostgreSQL"), tone: K.page }, { s: " DBA", at: w(0, "DBA"), tone: K.page }], [{ s: "రోజూ", at: w(0, "రోజూ") }, { s: " అసలు", at: w(0, "అసలు") }], [{ s: "ఏం పని", at: w(0, "ఏం") }, { s: " చేస్తారు?", at: w(0, "చేస్తారు") }]]}
    parts={[{ icon: "check", name: "uptime" }, { icon: "shield", name: "security" }, { icon: "gauge", name: "speed" }, { icon: "copy", name: "backup" }, { icon: "grow", name: "growth" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Basics") - 0.2, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={1} phase="Foundations" rollAt={w(1, "140") - 0.3}
    title={["What a DBA", "actually does"]} titleAt={w(1, "episodes") - 0.1} lineAt={w(1, "series")} travelAt={w(1, "నుంచి")}
    stops={[{ icon: "bulb", name: "basics", at: w(1, "PostgreSQL") + 0.4, lag: w(1, "Basics") - w(1, "PostgreSQL") - 0.4 }, { icon: "db", name: "internals", at: w(1, "DBA") + 0.3, lag: w(1, "నుంచి") - w(1, "DBA") - 0.2 }, { icon: "flag", name: "production", at: w(1, "మొదటి"), lag: w(1, "production") - w(1, "మొదటి"), tone: K.page }]} />
);

// ===== 3. The living diagram =====
const PX = 320, PY = 240, PW = 380, PH = 340;            // primary
const RX = 742, RW = 228;                                  // replica
const GX = 30, GW = 250;                                   // access panel
const B = {
  app: w(3, "Application"), up: w(3, "up", 0), mon: w(3, "monitor"), rep: w(3, "replication"), fail: w(3, "failure"), plan: w(3, "ముందే"), back: l(4) - 0.35,
  who: w(4, "connect"), read: w(4, "చదవొచ్చు"), write: w(4, "మార్చొచ్చు"), ctl: w(4, "control"),
  slow: w(5, "Slow"), plans: w(5, "plans"), idx: w(5, "indexes"), set: w(5, "settings"), tune: w(5, "tune"),
  sch: w(6, "Schedule"), bk: w(6, "backup"), cp: w(6, "copies"), safe: w(6, "safe"),
  rec: w(7, "recovery"), only: w(7, "సరిపోదు"), res: w(7, "restore", 0), val: w(7, "విలువ"), prac: w(7, "practice"),
  cap: w(8, "capacity"), disk: w(8, "Disk"), con: w(8, "connections"), gro: w(8, "data"), early: w(8, "ముందే"), else_: w(8, "లేదంటే"), out: w(8, "outage"),
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 420, s: 1.1, rx: 4, ry: 6 }, { t: T.board + 0.6, x: 500, y: 412, s: 1.06, ry: -2, d: 2.6 },
  { t: w(2, "అవసరమైతే") - 0.3, x: 500, y: 425, s: 1.1, ry: 3 },
  { t: l(3) - 0.2, x: 440, y: 330, s: 1.2, ry: -2 }, { t: B.mon - 0.4, x: 600, y: 320, s: 1.24, ry: 3 }, { t: B.rep - 0.4, x: 640, y: 390, s: 1.2, ry: -3 }, { t: B.fail - 0.4, x: 500, y: 340, s: 1.06, rx: 2 },
  { t: l(4) - 0.3, x: 330, y: 350, s: 1.5, ry: 3 }, { t: B.read - 0.9, x: 270, y: 430, s: 1.78, ry: -2 }, { t: B.ctl - 0.6, x: 420, y: 330, s: 1.24 },
  { t: l(5) - 0.3, x: 420, y: 640, s: 1.16, ry: 3 }, { t: B.plans - 0.4, x: 300, y: 720, s: 1.6, ry: -3 }, { t: B.tune - 0.5, x: 380, y: 640, s: 1.28, ry: 2 },
  { t: l(6) - 0.3, x: 620, y: 640, s: 1.2, ry: -3 }, { t: B.cp - 0.4, x: 690, y: 890, s: 1.5, ry: 3 },
  { t: l(7) - 0.3, x: 500, y: 900, s: 1.08, ry: -3 }, { t: B.res - 0.5, x: 440, y: 950, s: 1.18, ry: 3 }, { t: B.prac - 0.6, x: 300, y: 1020, s: 1.5, ry: -2 },
  { t: l(8) - 0.2, x: 500, y: 1110, s: 1.06, ry: 3 }, { t: B.early - 0.2, x: 500, y: 1160, s: 1.1, ry: -2 }, { t: B.else_ - 0.1, x: 500, y: 716, s: 0.765, rx: 2, d: 1.1 },
];
const Tok: React.FC<{ x: number; y: number; w?: number; tone: string; bg: string; s: string; icon?: string; o?: number; sc?: number; solid?: boolean; h?: number; size?: number }> = ({ x, y, w: ww = 190, tone, bg, s, icon, o = 1, sc = 1, solid, h = 58, size = 25 }) => (
  <Abs x={x} y={y} w={ww} h={h} style={{ background: solid ? tone : bg, color: solid ? "#fff" : tone, border: `3px solid ${tone}`, borderRadius: 16, display: "flex", gap: 9, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 680, fontSize: size, whiteSpace: "nowrap", opacity: o, transform: `scale(${sc})` }}>{icon ? <Ico n={icon} size={size * 1.15} color={solid ? "#fff" : tone} sw={2.3} /> : null}{s}</Abs>
);
const Head: React.FC<{ icon: string; s: string; color?: string; size?: number; right?: React.ReactNode }> = ({ icon, s, color = K.ink, size = 30, right }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px 0", fontFamily: SANS, fontSize: size, fontWeight: 700, letterSpacing: -0.5, color, whiteSpace: "nowrap" }}><Ico n={icon} size={size * 1.2} color={color} />{s}<span style={{ marginLeft: "auto" }}>{right}</span></div>
);
const YesNo: React.FC<{ ok: boolean; show: number; size?: number }> = ({ ok, show, size = 32 }) => (
  <span style={{ width: size, height: size, borderRadius: 99, background: ok ? K.ok : K.bad, display: "inline-flex", alignItems: "center", justifyContent: "center", transform: `scale(${show})` }}><Icon n={ok ? "check" : "x"} size={size * 0.66} color="#fff" sw={3.4} /></span>
);
/** heartbeat trace */
const Beat: React.FC<{ x: number; y: number; w: number; flat: boolean; o: number }> = ({ x, y, w: ww, flat, o }) => {
  const t = useT(), n = 60, pts = Array.from({ length: n + 1 }, (_, i) => { const u = ((i / n) * 2.2 + t * 0.8) % 1, v = flat ? 0 : u > 0.42 && u < 0.47 ? -20 : u >= 0.47 && u < 0.52 ? 17 : u >= 0.52 && u < 0.56 ? -7 : 0; return `${(i / n) * ww},${24 + v}`; });
  return <svg width={ww} height={50} style={{ position: "absolute", left: x, top: y, opacity: o }}><polyline points={pts.join(" ")} fill="none" stroke={flat ? K.bad : K.ok} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" /></svg>;
};
const WISH: { s: string; icon: string; x: number; y: number; at: number; tone: string }[] = [
  { s: "available", icon: "check", x: 36, y: 250, at: w(2, "available"), tone: K.ink }, { s: "secure", icon: "shield", x: 36, y: 370, at: w(2, "secure"), tone: K.ink }, { s: "fast", icon: "gauge", x: 36, y: 490, at: w(2, "fast"), tone: K.ink },
  { s: "recoverable", icon: "loop", x: 726, y: 300, at: w(2, "recover"), tone: K.ink }, { s: "room to grow", icon: "grow", x: 726, y: 430, at: w(2, "పెరిగినా"), tone: K.ink },
];
const GHOSTS: [string, number, number, number, number, number][] = [["performance", 30, 636, 450, 256, B.plans - 0.5], ["backups", 520, 636, 450, 256, l(6)], ["recovery", 30, 920, 450, 188, B.rec], ["safe copies", 520, 920, 450, 188, B.cp], ["capacity", 30, 1140, 940, 256, B.disk - 0.2]];
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.care + 0.5) return null;
  const down1 = t > B.fail && t < B.back, down2 = t > B.out, down = down1 || down2;
  const takeover = on(t, B.plan + 0.1, B.back, 0.35), wish = 1 - p(t, l(3) - 0.35, 0.35);
  const gate = p(t, l(4) - 0.1, 0.6), gateIn = t > l(4) - 0.1;
  const repO = p(t, B.rep - 0.2, 0.6), perf = p(t, l(5) - 0.1, 0.6);
  const bar = t > B.out ? 1 : mix(mix(0.1, 1, io(t, B.slow - 0.2, 1.4)), 0.2, io(t, B.idx + 0.5, 1.2)), fast = t > B.idx + 1.1 && !down2;
  const scan = Math.floor((t - B.plans) * 9) % 24, isIdx = t > B.idx + 0.35;
  const store = p(t, l(6) - 0.1, 0.6), loc2 = p(t, B.cp - 0.1, 0.5), test = p(t, B.rec - 0.1, 0.6), gauges = p(t, B.cap - 0.3, 0.6);
  const doing = t < B.mon - 0.1 ? "on duty" : t < B.rep - 0.1 ? "monitoring" : t < B.fail ? "replication" : t < B.back ? "failover plan" : t < l(5) - 0.1 ? "access control" : t < l(6) - 0.1 ? "tuning" : t < l(7) - 0.1 ? "backups" : t < l(8) - 0.1 ? "restore test" : "capacity";
  const slot = (i: number): [number, number] => [548 + i * 136, 706], copyTo = (i: number): [number, number] => [548 + i * 136, 984];
  const restored = t > B.res + 1.15;
  const fills: [string, string, number, number, string][] = [["disk", "disk space", B.disk, 0.72, "disk"], ["client", "connections", B.con, 0.58, "conn"], ["grow", "data growth", B.gro, 0.64, "grow"]];
  const appWire: [number, number][] = gateIn ? [[155, 170], [155, 240]] : [[155, 170], [155, 410], [PX, 410]];
  const wireCol = down ? K.bad : t > B.up - 0.1 ? K.ok : "#c3c9d2";
  return (
    <World a={T.board} b={T.care} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1432} />
      {/* the jobs still to come */}
      {GHOSTS.map(([s, x, y, gw, gh, at], i) => { const o = p(t, T.board + 1 + i * 0.12, 0.5) * (1 - p(t, at - 0.1, 0.3)); return o < 0.01 ? null : <Abs key={i} x={x} y={y} w={gw} h={gh} style={{ borderRadius: 30, border: `3px dashed ${K.line}`, background: K.soft, opacity: o, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 32, fontWeight: 660, color: "#8d96a4" }}>{s}</Abs>; })}
      {/* application and DBA */}
      <Wire pts={appWire} draw={p(t, B.app - 0.1, 0.6)} color={wireCol} w={5} flow={down ? 0 : on(t, B.app + 0.5, T.care + 1)} />
      <Node x={30} y={40} w={290} h={130} icon="client" title="application" titleSize={31} sub={takeover > 0.5 ? "still working" : down ? "errors!" : "sending queries"} show={p(t, B.app - 0.5, 0.5)} hot={Math.max(on(t, B.app - 0.1, B.up + 0.2), on(t, B.fail, B.back), on(t, B.out, T.care + 1))} tone={takeover > 0.5 ? K.ok : down ? K.bad : K.ink} />
      <Wire pts={[[800, 170], [800, 205], [640, 205], [640, 240]]} draw={p(t, B.mon - 0.2, 0.5) * (1 - p(t, B.fail - 0.3, 0.2))} dashed w={5} color={K.ink} />
      <Abs x={680} y={40} w={290} h={130} style={{ background: K.ink, borderRadius: 26, opacity: p(t, l(3) - 0.1, 0.5), transform: `translateY(${(1 - p(t, l(3) - 0.1, 0.5)) * 30}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 24px 0", fontFamily: SANS, fontSize: 36, fontWeight: 760, color: "#fff" }}><Ico n="user" size={42} color="#fff" sw={2.1} />DBA</div>
        <div style={{ fontFamily: MONO, fontSize: 25, fontWeight: 600, color: "#cfd6e0", padding: "6px 24px 0", whiteSpace: "nowrap" }}>{doing}</div>
      </Abs>
      {/* what everybody wants from the database */}
      {wish > 0.01 ? WISH.map((x, i) => { const q = pop(t, x.at - 0.12, 0.5); return q <= 0 ? null : <React.Fragment key={x.s}>
        <Wire pts={i < 3 ? [[274, x.y + 42], [PX, x.y + 42]] : [[726, x.y + 42], [PX + PW, x.y + 42]]} draw={q * wish} color={K.page} w={4} />
        <Abs x={x.x} y={x.y} w={238} h={84} style={{ background: "#fff", border: `3px solid ${K.page}`, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 11, fontFamily: SANS, fontSize: 27, fontWeight: 700, letterSpacing: -0.6, whiteSpace: "nowrap", opacity: Math.min(1, q * 2) * wish, transform: `scale(${mix(0.7, 1, q)})` }}><Ico n={x.icon} size={35} color={K.page} sw={2.2} />{x.s}</Abs>
      </React.Fragment>; }) : null}
      {/* primary */}
      <Abs x={PX} y={PY} w={PW} h={PH} style={{ background: down ? K.badBg : K.pageBg, border: `4px solid ${down ? K.bad : K.page}`, borderRadius: 34, opacity: p(t, T.board + 0.3, 0.6), boxShadow: `0 30px 50px -26px rgba(33,96,232,${t < l(3) ? 0.5 : 0.25})` }}>
        <Head icon="db" s="PostgreSQL" color={down ? K.bad : K.page} size={35} />
        <Txt x={22} y={64} size={25} mono color={K.sub}>{t > B.rep - 0.2 ? "primary" : "live database"}</Txt>
        <Beat x={24} y={102} w={PW - 60} flat={down} o={p(t, B.mon - 0.2, 0.5)} />
        {[0, 1, 2].map((i) => <Abs key={i} x={24} y={172 + i * 46} w={PW - 56} h={38} style={{ borderRadius: 11, background: "#fff", border: `2px solid ${down ? "#f0b9bf" : "#b9cffa"}`, opacity: 1 - perf }}><Abs x={12} y={11} w={40 + ((i * 37) % 30)} h={12} style={{ borderRadius: 9, background: down ? "#eaa7ae" : "#9fbdf7" }} /><Abs x={118} y={11} w={130 - i * 22} h={12} style={{ borderRadius: 9, background: down ? "#f3ccd0" : "#cfdffb" }} /></Abs>)}
        <Abs x={22} y={166} w={PW - 52} h={146} style={{ borderRadius: 20, background: "#fff", opacity: perf }}>
          <Txt x={18} y={14} size={24} weight={680}>query time</Txt>
          <Abs x={18} y={56} w={288} h={32} style={{ borderRadius: 99, background: K.soft }} /><Abs x={18} y={56} w={288 * bar} h={32} style={{ borderRadius: 99, background: fast ? K.ok : K.bad }} />
          <Txt x={18} y={98} size={27} weight={740} color={fast ? K.ok : K.bad} o={p(t, B.slow)}>{down2 ? "no answer" : fast ? "fast" : "slow query"}</Txt>
        </Abs>
      </Abs>
      {t > B.up - 0.1 ? <Badge x={PX + PW - (down ? 142 : 108)} y={PY + 62} show={pop(t, B.up - 0.1, 0.45)} bg={down ? K.bad : K.ok} icon={down ? "x" : "check"} size={24}>{down ? "DOWN" : "UP"}</Badge> : null}
      {down1 ? <Badge x={PX + 46} y={PY + 190} show={pop(t, B.fail + 0.05, 0.4) * on(t, B.fail, B.back, 0.2)} bg={K.bad} icon="bolt" size={38}>what if?</Badge> : null}
      {/* replica and failover */}
      <Wire pts={[[PX + PW, 410], [RX, 410]]} draw={repO * (down1 ? 0 : 1)} color={K.wal} w={6} flow={down ? 0 : repO} />
      <Wire pts={[[230, 170], [230, 205], [RX + 114, 205], [RX + 114, PY]]} draw={t < B.back + 0.2 ? p(t, B.plan - 0.1, 0.9) * (1 - p(t, B.back, 0.2)) : 0} color={K.ok} w={7} flow={takeover} />
      <Abs x={RX} y={PY} w={RW} h={PH} style={{ background: takeover > 0.5 ? K.okBg : K.walBg, border: `4px solid ${takeover > 0.5 ? K.ok : K.wal}`, borderRadius: 34, opacity: repO, transform: `translateX(${(1 - repO) * 60}px)` }}>
        <Head icon="copy" s="replica" color={takeover > 0.5 ? K.ok : K.wal} size={33} />
        <Txt x={22} y={64} size={25} mono color={K.sub}>a live copy</Txt>
        {[0, 1, 2].map((i) => <Abs key={i} x={22} y={172 + i * 46} w={RW - 52} h={38} style={{ borderRadius: 11, background: "#fff", border: `2px solid ${takeover > 0.5 ? "#a9dcc5" : "#f3c9a8"}`, opacity: p(t, B.rep + 0.3 + i * 0.2, 0.3) }} />)}
        {takeover > 0.01 ? <Badge x={18} y={112} show={takeover} bg={K.ok} icon="check" size={25}>takes over</Badge> : null}
      </Abs>
      {/* who may connect, and what each role may do */}
      <Wire pts={[[GX + GW, 410], [PX, 410]]} draw={gateIn ? p(t, l(4) + 0.3, 0.4) : 0} color={wireCol} w={5} />
      <Abs x={GX} y={PY} w={GW} h={PH} style={{ background: "#fff", border: `4px solid ${t < l(5) ? K.ink : K.line}`, borderRadius: 30, opacity: gate, transform: `scale(${mix(0.85, 1, gate)})` }}>
        <Head icon="lock" s="who connects?" size={24} />
        {[["app_user", true], ["stranger", false]].map(([n, ok], i) => <Abs key={i} x={16} y={62 + i * 50} w={GW - 40} h={42} style={{ borderRadius: 13, background: t > B.who + i * 0.35 ? (ok ? K.okBg : K.badBg) : K.soft, display: "flex", alignItems: "center", padding: "0 10px 0 14px", justifyContent: "space-between", fontFamily: MONO, fontSize: 23, fontWeight: 620 }}>{n as string}<YesNo ok={ok as boolean} show={pop(t, B.who + i * 0.35, 0.4)} /></Abs>)}
        <Abs x={16} y={174} w={GW - 40} h={3} style={{ background: K.line }} />
        <Abs x={16} y={186} w={1} h={1} style={{ opacity: p(t, w(4, "role") - 0.2) }}>
          {[["role", "read", "write"]].map((r) => r.map((c, i) => <Txt key={c} x={[2, 110, 158][i]} y={0} size={20} weight={680} color={K.sub}>{c}</Txt>))}
          {[["app", true, true], ["report", true, false]].map(([n, r, wr], i) => <React.Fragment key={i}>
            <Txt x={2} y={36 + i * 46} size={24} mono weight={640}>{n as string}</Txt>
            <Abs x={114} y={34 + i * 46}><YesNo ok={r as boolean} show={pop(t, B.read + i * 0.25, 0.4)} /></Abs><Abs x={166} y={34 + i * 46}><YesNo ok={wr as boolean} show={pop(t, B.write + i * 0.25, 0.4)} /></Abs>
          </React.Fragment>)}
        </Abs>
      </Abs>
      {/* performance: the plan of the slow query */}
      <Wire pts={[[430, PY + PH], [430, 612], [250, 612], [250, 636]]} draw={p(t, B.plans - 0.6, 0.5)} w={4} arrow />
      <Abs x={30} y={636} w={450} h={256} style={{ background: "#fff", border: `4px solid ${t > B.plans - 0.4 && t < l(6) ? K.ink : K.line}`, borderRadius: 30, opacity: p(t, B.plans - 0.6, 0.5), transform: `translateY(${(1 - p(t, B.plans - 0.6, 0.5)) * 40}px)` }}>
        <Head icon="index" s="query plan" size={28} right={<span style={{ fontFamily: MONO, fontSize: 25, fontWeight: 720, color: isIdx ? K.ok : K.bad }}>{isIdx ? "Index Scan" : "Seq Scan"}</span>} />
        {Array.from({ length: 24 }, (_, i) => { const hit = i === 16, s = isIdx ? hit : t > B.plans && i <= scan; return <Abs key={i} x={22 + (i % 12) * 33.5} y={76 + Math.floor(i / 12) * 38} w={28} h={30} style={{ borderRadius: 8, background: s ? (isIdx ? K.ok : "#f2a5ad") : K.soft, border: `2px solid ${s ? (isIdx ? K.ok : K.bad) : K.line}` }} />; })}
        <Abs x={20} y={166} w={190} h={62} style={{ borderRadius: 16, background: K.okBg, color: K.ok, display: "flex", alignItems: "center", justifyContent: "center", gap: 9, fontFamily: MONO, fontSize: 26, fontWeight: 700, opacity: Math.min(1, pop(t, B.idx - 0.1) * 2), transform: `scale(${pop(t, B.idx - 0.1)})` }}><Icon n="index" size={30} color={K.ok} sw={2.3} />index</Abs>
        <Abs x={228} y={166} w={194} h={62} style={{ borderRadius: 16, background: K.soft, opacity: Math.min(1, pop(t, B.set - 0.1) * 2) }}>
          <Txt x={14} y={5} size={20} weight={660} color={K.sub}>settings</Txt><Abs x={14} y={40} w={164} h={6} style={{ borderRadius: 9, background: K.line }} /><Abs x={mix(30, 122, io(t, B.set + 0.15, 0.8))} y={32} w={22} h={22} style={{ borderRadius: 99, background: K.ink }} />
        </Abs>
      </Abs>
      {/* backups */}
      <Wire pts={[[610, PY + PH], [610, 636]]} draw={store} color={K.wal} w={5} flow={on(t, B.bk - 0.1, B.cp)} />
      <Abs x={520} y={636} w={450} h={256} style={{ background: "#fff", border: `4px solid ${t < l(8) && t > l(6) - 0.1 ? K.wal : K.line}`, borderRadius: 30, opacity: store, transform: `translateY(${(1 - store) * 40}px)` }}>
        <Head icon="copy" s="backups" size={28} right={t > B.sch - 0.1 ? <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: SANS, fontSize: 23, fontWeight: 700, color: "#fff", background: K.ink, borderRadius: 99, padding: "5px 14px", transform: `scale(${pop(t, B.sch - 0.1, 0.4)})` }}><Icon n="clock" size={25} color="#fff" sw={2.4} />schedule</span> : null} />
        {[0, 1, 2].map((i) => <Abs key={i} x={24 + i * 136} y={66} w={124} h={84} style={{ borderRadius: 16, border: `3px dashed ${K.line}` }} />)}
        {t > B.only - 0.15 && t < l(8) ? <Badge x={24} y={178} show={pop(t, B.only - 0.1, 0.4)} bg={t > B.val - 0.1 ? K.ok : K.bad} icon={t > B.val - 0.1 ? "check" : "x"} size={27}>{t > B.val - 0.1 ? "proven by a restore" : "a backup is not enough"}</Badge> : t < B.only ? <Txt x={26} y={180} size={25} color={K.sub} o={p(t, B.bk + 1)}>three scheduled copies</Txt> : null}
      </Abs>
      {/* the second, safe place */}
      <Abs x={520} y={920} w={450} h={188} style={{ background: t > B.safe + 0.6 ? K.okBg : K.soft, border: `4px solid ${t > B.safe + 0.6 ? K.ok : K.line}`, borderRadius: 30, opacity: loc2, transform: `translateY(${(1 - loc2) * 30}px)` }}>
        <Head icon="lock" s="another safe place" size={26} color={t > B.safe + 0.6 ? K.ok : K.ink} />
      </Abs>
      {["Mon", "Tue", "Wed"].map((s, i) => { const a = B.bk - 0.15 + i * 0.42; if (t < a) return null; const at = fly(t, a, 0.8, [548, 480], slot(i), 0); return <Tok key={s} x={at[0]} y={at[1]} w={116} h={76} size={28} tone={K.wal} bg={K.walBg} s={s} o={p(t, a, 0.2)} />; })}
      {["Mon", "Tue", "Wed"].map((s, i) => { const a = B.safe - 0.55 + i * 0.16; if (t < a) return null; const at = fly(t, a, 0.75, slot(i), copyTo(i), 0); return <Tok key={s} x={at[0]} y={at[1]} w={116} h={76} size={28} tone={K.wal} bg={K.walBg} s={s} />; })}
      {/* restore test */}
      <Abs x={30} y={920} w={450} h={188} style={{ background: restored ? K.okBg : K.soft, border: `4px ${restored ? "solid" : "dashed"} ${restored ? K.ok : K.faint}`, borderRadius: 30, opacity: test, transform: `translateY(${(1 - test) * 30}px)` }}>
        <Head icon="db" s="test server" size={28} color={restored ? K.ok : K.ink} right={restored ? <Badge x={0} y={0} show={0} bg="">{""}</Badge> : null} />
        {!restored ? <Txt x={24} y={82} size={29} mono color={K.faint} weight={600}>empty</Txt> : null}
        {[0, 1, 2].map((i) => { const q = pop(t, B.prac + i * 0.36, 0.4); return q > 0 ? <Abs key={i} x={212 + i * 72} y={74} w={64} h={80} style={{ borderRadius: 18, background: "#fff", border: `3px solid ${K.ok}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}><Icon n="check" size={42} color={K.ok} sw={3.2} /></Abs> : null; })}
      </Abs>
      {t > B.res - 0.1 ? (() => { const at = fly(t, B.res, 1.1, slot(2), [54, 996], 0); return <Tok x={at[0]} y={at[1]} w={166} h={76} size={28} tone={restored ? K.ok : K.wal} bg="#fff" solid={restored} icon={restored ? "check" : "loop"} s={restored ? "works" : "Wed"} />; })() : null}
      {t > B.val - 0.1 ? <Badge x={280} y={937} show={pop(t, B.val - 0.1, 0.4)} bg={K.ok} icon="check" size={26}>restored</Badge> : null}
      {/* capacity */}
      {fills.map(([ic, n, at, full, k], i) => { const q = p(t, at - 0.25, 0.5) * gauges, lv = i === 0 && t > B.else_ ? mix(full, 1, io(t, B.else_ + 0.1, 1)) : full * io(t, at, 1), bad = lv > 0.97; return <Abs key={k} x={30 + i * 320} y={1140} w={300} h={256} style={{ background: bad ? K.badBg : "#fff", border: `4px solid ${bad ? K.bad : K.line}`, borderRadius: 30, opacity: q, transform: `translateY(${(1 - q) * 40}px)` }}>
        <Head icon={ic} s={n} size={28} color={bad ? K.bad : K.ink} />
        <Abs x={22} y={72} w={248} h={150} style={{ borderRadius: 20, background: K.soft, overflow: "hidden" }}>
          <Abs x={0} y={150 * (1 - lv)} w={248} h={150 * lv + 2} style={{ background: bad ? K.bad : K.page }} />
          {bad ? <Txt x={0} y={46} w={248} size={46} weight={780} color="#fff" align="center">FULL</Txt> : null}
        </Abs>
        <Wire pts={[[14, 102], [278, 102]]} draw={p(t, B.early - 0.1 + i * 0.12, 0.4)} color={K.ink} dashed w={5} />
      </Abs>; })}
      {t > B.early - 0.05 && t < B.out ? <Badge x={372} y={1226} show={pop(t, B.early, 0.4)} bg={K.ink} icon="flag" size={30}>act at this line</Badge> : null}
      {down2 ? <Badge x={PX + 22} y={PY + 100} show={pop(t, B.out, 0.4)} bg={K.bad} icon="bolt" size={46}>outage</Badge> : null}
    </World>
  );
};

// ===== 4. Keeping it healthy: maintenance, minor and major versions =====
const CX2 = 1120;
const C = { upd: w(9, "Update"), del: w(9, "delete"), space: w(9, "space"), vac: w(9, "VACUUM"), reuse: w(9, "వాడుకునేలా"), ana: w(9, "ANALYZE"), st: w(9, "statistics"), fresh: w(9, "fresh"), cur: w(10, "current"), rec: w(10, "సూచిస్తుంది"), bug: w(10, "bug"), sec: w(10, "security"), maj: w(11, "major", 0), yr: w(11, "ఏడాదికి"), five: w(11, "5") };
const careCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.care + 0.5, x: 500, y: 480, s: 1.06, ry: 3, d: 3 }, { t: C.upd - 0.4, x: 470, y: 400, s: 1.2, ry: -2 }, { t: C.ana - 0.4, x: 500, y: 560, s: 1.12, ry: 3 },
  { t: l(10) - 0.2, x: CX2 + 500, y: 440, s: 1.05, ry: 3, d: 1.2 }, { t: C.cur - 0.2, x: CX2 + 500, y: 420, s: 1.1, ry: -3 }, { t: l(11) - 0.2, x: CX2 + 500, y: 560, s: 1.08, ry: 3 }, { t: C.five - 0.8, x: CX2 + 500, y: 600, s: 1.12, ry: -2 }];
const ROWS: [string, "live" | "upd" | "del"][] = [["order 1", "live"], ["order 2", "upd"], ["order 3", "live"], ["order 4", "del"], ["order 5", "live"], ["order 6", "del"]];
// first and final release dates: https://www.postgresql.org/support/versioning/ (read 2026-12-15)
const VERS: [string, number, number][] = [["16", 2023.7, 2028.86], ["17", 2024.74, 2029.85], ["18", 2025.73, 2030.87], ["19", 2026.88, 2031.88]];
const MINOR = [0, 1, 2, 3, 4, 5, 6, 7];
const Care: React.FC = () => {
  const t = useT();
  if (t < T.care - 0.05 || t > T.check + 0.5) return null;
  const sweep = lin(t, C.vac, 1.1), yx = (y: number) => 110 + (y - 2023.4) * 89, mk = mix(3, 7, io(t, C.cur - 0.1, 1.4));
  return (
    <World a={T.care} b={T.check} cam={careCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={46} show={pop(t, l(9))} bg={K.ink} icon="pen" size={30}>Routine maintenance</Badge>
        <Txt x={56} y={128} size={34} weight={720} o={p(t, l(9) + 0.3)}>table: orders</Txt>
        {ROWS.map(([s, k], i) => {
          const dead = k === "upd" ? t > C.upd + 0.1 : k === "del" ? t > C.del + (i === 5 ? 0.25 : 0) : false, y = 186 + i * 74, swept = dead && sweep > (i + 0.6) / 6, lab = t > C.space - 0.05;
          const fill = k === "upd" && t > C.reuse;
          return <Abs key={i} x={56} y={y} w={828} h={62} style={{ borderRadius: 17, background: fill ? K.page : swept ? K.okBg : dead ? K.badBg : K.pageBg, border: `3px ${swept && !fill ? "dashed" : "solid"} ${swept && !fill ? K.ok : dead && !fill ? K.bad : K.page}`, opacity: p(t, l(9) + 0.2 + i * 0.08), display: "flex", alignItems: "center", padding: "0 24px", fontFamily: MONO, fontSize: 28, fontWeight: 660, color: fill ? "#fff" : swept ? K.ok : dead ? K.bad : K.ink, whiteSpace: "nowrap" }}>
            {fill ? "order 7, a new row" : swept ? "free space, ready for new rows" : <><span style={{ textDecoration: dead ? "line-through" : "none" }}>{s}</span>{dead ? <span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 25 }}>{k === "upd" ? "old version" : "deleted"}{lab ? ", still uses space" : ""}</span> : null}</>}
          </Abs>;
        })}
        {sweep > 0 && sweep < 1 ? <Abs x={40} y={180 + sweep * 450} w={860} h={10} style={{ borderRadius: 9, background: K.ok, boxShadow: `0 0 26px 8px rgba(13,138,85,.35)` }} /> : null}
        <Badge x={672} y={118} show={pop(t, C.vac - 0.1, 0.45)} bg={K.ok} icon="check" size={31}>VACUUM</Badge>
        <Abs x={56} y={664} w={828} h={268} style={{ borderRadius: 30, background: K.soft, border: `3px solid ${t > C.fresh ? K.ok : K.line}`, opacity: p(t, C.vac + 0.6) }}>
          <Head icon="bars" s="planner statistics" size={31} color={t > C.fresh ? K.ok : K.ink} right={t > C.ana - 0.05 ? <span style={{ fontFamily: SANS, fontWeight: 720, fontSize: 28, color: "#fff", background: K.ok, borderRadius: 99, padding: "7px 18px" }}>ANALYZE</span> : null} />
          {[0.35, 0.8, 0.55, 0.95, 0.4, 0.65, 0.3].map((h, i) => { const nw = [0.6, 0.45, 0.9, 0.7, 0.85, 0.35, 0.75][i], q = io(t, C.st - 0.2 + i * 0.08, 0.6); return <Abs key={i} x={30 + i * 82} y={238 - 140 * mix(h, nw, q)} w={62} h={140 * mix(h, nw, q)} style={{ borderRadius: 12, background: q > 0.5 ? K.ok : "#c7cdd6" }} />; })}
          <Txt x={624} y={128} size={34} weight={740} color={t > C.fresh - 0.05 ? K.ok : K.sub}>{t > C.fresh - 0.05 ? "fresh" : "out of date"}</Txt>
        </Abs>
      </Card>
      <Card x={CX2 + 30} y={0} w={940} h={980}>
        <Badge x={56} y={46} show={pop(t, l(10))} bg={K.ink} icon="flag" size={30}>Upgrades</Badge>
        <Txt x={56} y={124} size={40} weight={750} o={p(t, l(10) + 0.2)}>Minor releases of PostgreSQL 18</Txt>
        <Wire pts={[[92, 262], [848, 262]]} draw={p(t, l(10) + 0.3, 0.9)} w={7} />
        {MINOR.map((m) => { const x = 92 + m * 108, last = m === 7, hot = mk >= m - 0.05; return <React.Fragment key={m}><Abs x={x - 17} y={245} w={34} h={34} style={{ borderRadius: 99, background: hot ? (last ? K.ok : K.page) : "#fff", border: `5px solid ${hot ? (last ? K.ok : K.page) : "#c3c9d2"}`, transform: `scale(${pop(t, l(10) + 0.4 + m * 0.08, 0.4)})` }} /><Txt x={x - 32} y={292} w={66} align="center" size={25} mono weight={660} color={last && hot ? K.ok : K.sub} o={p(t, l(10) + 0.5 + m * 0.08)}>18.{m}</Txt></React.Fragment>; })}
        <Abs x={92 + mk * 108 - 60} y={184} w={120} h={50} style={{ borderRadius: 15, background: mk > 6.9 ? K.ok : K.page, color: "#fff", textAlign: "center", fontFamily: SANS, fontSize: 25, fontWeight: 720, lineHeight: "50px", opacity: p(t, l(10) + 0.7) }}>you</Abs>
        <Txt x={420} y={338} size={26} color={K.sub} weight={600} w={464} align="right" o={p(t, C.cur + 1)}>current minor, December 2026</Txt>
        <Badge x={56} y={392} show={pop(t, C.rec - 0.1, 0.4)} bg={K.okBg} color={K.ok} icon="check" size={28}>recommended</Badge>
        <Badge x={342} y={392} show={pop(t, C.bug - 0.1, 0.4)} bg={K.pageBg} color={K.page} icon="pen" size={28}>bug fixes</Badge>
        <Badge x={576} y={392} show={pop(t, C.sec - 0.1, 0.4)} bg={K.pageBg} color={K.page} icon="check" size={28}>security fixes</Badge>
        <Abs x={56} y={478} w={828} h={3} style={{ background: K.line }} />
        <Txt x={56} y={506} size={40} weight={750} o={p(t, l(10) + 1.2)}>{t > C.five - 0.1 ? "Major versions: 5 years each" : "Major versions"}</Txt>
        {[2024, 2026, 2028, 2030, 2032].map((y) => <React.Fragment key={y}><Abs x={yx(y)} y={580} w={2} h={318} style={{ background: K.line, opacity: p(t, l(10) + 1.4) }} /><Txt x={yx(y) - 34} y={906} size={25} mono color={K.sub} o={p(t, l(10) + 1.4)}>{y}</Txt></React.Fragment>)}
        {VERS.map(([v, a, b], i) => { const at = C.yr - 0.4 + i * 0.42, q = pop(t, at, 0.4), g = io(t, C.five - 0.35 + i * 0.12, 0.9); return q <= 0 ? null : <React.Fragment key={v}>
          <Abs x={yx(a)} y={592 + i * 78} w={mix(74, (b - a) * 89, g)} h={58} style={{ borderRadius: 17, background: K.pageBg, border: `3px solid ${K.page}`, transform: `scale(${q})`, transformOrigin: "0 50%", textAlign: "right", fontFamily: SANS, fontSize: 25, fontWeight: 700, color: K.page, lineHeight: "50px", paddingRight: 18, whiteSpace: "nowrap", overflow: "hidden" }}>{g > 0.7 ? "5 years" : ""}</Abs>
          <Abs x={yx(a)} y={592 + i * 78} w={74} h={58} style={{ borderRadius: 17, background: K.page, color: "#fff", textAlign: "center", fontFamily: MONO, fontSize: 30, fontWeight: 740, lineHeight: "58px", transform: `scale(${q})` }}>{v}</Abs>
        </React.Fragment>; })}
      </Card>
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
const checkCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 4 }, { t: T.check + 0.5, x: 500, y: 485, s: 1.06, ry: 2, d: 2 }, { t: l(13) - 0.2, x: 500, y: 480, s: 1.08, ry: -3 }, { t: l(14) - 0.2, x: 500, y: 485, s: 1.05, ry: 4 }, { t: M.long - 0.3, x: 500, y: 478, s: 1.08, ry: -2 }, { t: l(15) - 0.2, x: 500, y: 490, s: 1.05, ry: -4 }, { t: l(16) - 0.2, x: 500, y: 485, s: 1.07, ry: 3 }];
const STEPS: { icon: string; a: string; b: string; from: number; ok: number }[] = [
  { icon: "check", a: "servers", b: "replicas", from: l(13), ok: M.rep + 1.6 }, { icon: "gauge", a: "disk", b: "connections", from: l(14), ok: M.long + 1.6 }, { icon: "copy", a: "backup", b: "last night", from: l(15), ok: w(15, "confirm") }, { icon: "pen", a: "planned", b: "work", from: l(16), ok: w(16, "changes") + 0.3 },
];
const Check: React.FC = () => {
  const t = useT();
  if (t < T.check - 0.05 || t > T.tip + 0.5) return null;
  return (
    <World a={T.check} b={T.tip} cam={checkCam}>
      <Term x={30} y={0} w={940} h={662} title={t < l(13) - 0.15 ? "morning check" : "test server"} pages={pages} />
      {STEPS.map((s, i) => { const q = pop(t, l(12) + 0.7 + i * 0.5, 0.45), now = t > s.from - 0.1 && t < (STEPS[i + 1]?.from ?? 1e9) - 0.1, ok = t > s.ok; return q <= 0 ? null : <Abs key={i} x={30 + i * 239} y={706 - (now ? 8 : 0)} w={223} h={230} style={{ borderRadius: 30, background: ok ? K.okBg : "#fff", border: `4px solid ${ok ? K.ok : now ? K.ink : K.line}`, opacity: Math.min(1, q * 2), transform: `scale(${mix(0.75, 1, q)})`, boxShadow: now ? "0 28px 46px -20px rgba(24,32,48,.45)" : "0 20px 40px -26px rgba(24,32,48,.3)", fontFamily: SANS, textAlign: "center" }}>
        <div style={{ margin: "20px auto 0", width: 74, height: 74, borderRadius: 24, background: ok ? K.ok : now ? K.ink : K.soft, display: "flex", alignItems: "center", justifyContent: "center" }}>{ok ? <Icon n="check" size={46} color="#fff" sw={3} /> : <span style={{ fontSize: 42, fontWeight: 780, color: now ? "#fff" : K.sub }}>{i + 1}</span>}</div>
        <div style={{ fontSize: 33, fontWeight: 730, letterSpacing: -0.6, marginTop: 14, lineHeight: 1.15, color: ok ? K.ok : K.ink }}>{s.a}</div><div style={{ fontSize: 27, fontWeight: 560, color: K.sub, lineHeight: 1.25 }}>{s.b}</div>
      </Abs>; })}
    </World>
  );
};

// ===== 6. Why this series =====
const P = { cmd: l(17), in_: w(17, "లోపల"), what: w(17, "జరుగుతుందో"), und: w(17, "అర్థం"), imp: w(17, "ముఖ్యం"), ser: w(17, "series"), one: w(17, "ఒక్కో") };
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: 8, rx: 3 }, { t: T.tip + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 2 }, { t: P.in_ - 0.9, x: 500, y: 450, s: 1.12, ry: 3 }, { t: P.ser - 0.3, x: 500, y: 540, s: 1.08, ry: -2 }];
const INSIDE: [string, string, number][] = [["cpu", "processes", 0], ["mem", "shared memory", 0.5], ["log", "WAL", 1], ["disk", "data files", 1.5]];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.outro + 0.5) return null;
  const open = p(t, P.in_ - 0.8, 0.8), dim = p(t, w(17, "కానీ") - 0.1, 0.4), hot = t > P.und - 0.1;
  return (
    <World a={T.tip} b={T.outro} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1010}>
        <Txt x={56} y={42} size={32} weight={700} color={K.sub} o={p(t, l(17)) * (1 - dim * 0.5)}>Commands: easy to look up</Txt>
        {["pg_isready", "VACUUM", "GRANT", "pg_basebackup", "CREATE INDEX", "ANALYZE"].map((s, i) => { const q = pop(t, P.cmd + 0.15 + i * 0.22, 0.4); return <Abs key={s} x={56 + (i % 3) * 280} y={96 + Math.floor(i / 3) * 72} w={268} h={60} style={{ borderRadius: 16, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 27, fontWeight: 600, textAlign: "center", lineHeight: "60px", opacity: Math.min(1, q * 2) * (1 - dim * 0.72), transform: `scale(${q})` }}>{s}</Abs>; })}
        <Abs x={56} y={268} w={828} h={410} style={{ borderRadius: 34, background: K.pageBg, border: `4px solid ${K.page}`, opacity: open, transform: `translateY(${(1 - open) * 50}px)`, boxShadow: hot ? "0 34px 54px -26px rgba(33,96,232,.55)" : "none" }}>
          <Head icon="db" s="Inside PostgreSQL" size={38} color={K.page} right={t > P.imp - 0.1 ? <span style={{ display: "inline-block", fontFamily: SANS, fontWeight: 720, fontSize: 27, color: "#fff", background: K.ok, borderRadius: 99, padding: "7px 20px", transform: `scale(${pop(t, P.imp - 0.1, 0.4)})` }}>this matters</span> : null} />
          <Wire pts={[[214, 178], [600, 178], [600, 320], [214, 320], [214, 178]]} draw={p(t, P.in_ + 0.6, 1.2)} color={K.page} w={5} flow={p(t, P.what, 0.5)} />
          {INSIDE.map(([ic, n, d], i) => { const q = pop(t, P.in_ + d * 0.45, 0.45), pos = [[30, 100], [420, 100], [420, 250], [30, 250]][i]; return q <= 0 ? null : <Abs key={n} x={pos[0]} y={pos[1]} w={364} h={122} style={{ borderRadius: 24, background: "#fff", border: `3px solid ${hot ? K.page : "#b9cffa"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontSize: 34, fontWeight: 700, letterSpacing: -0.6, transform: `scale(${q})`, whiteSpace: "nowrap" }}><Icon n={ic} size={44} color={K.page} sw={2} />{n}</Abs>; })}
        </Abs>
        <Txt x={56} y={712} size={34} weight={720} o={p(t, P.ser - 0.2)}>140 episodes, one step at a time</Txt>
        {Array.from({ length: 140 }, (_, i) => { const q = p(t, P.ser + (i % 28) * 0.025 + Math.floor(i / 28) * 0.06, 0.3), on1 = i === 0 && t > P.one - 0.1; return <Abs key={i} x={56 + (i % 28) * 29.7} y={772 + Math.floor(i / 28) * 40} w={on1 ? 26 : 23} h={on1 ? 32 : 29} style={{ borderRadius: 7, background: on1 ? K.ok : i < 5 && t > w(17, "నేర్చుకుందాం") - 0.1 + i * 0.1 ? "#9fbdf7" : "#dfe3ea", opacity: q }} />; })}
      </Card>
    </World>
  );
};

// ===== 7. Closing card =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 475, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT(), N: [string, string, number][] = [["disk", "database", w(18, "database")], ["cpu", "DBMS", w(18, "DBMS")], ["pen", "SQL", w(18, "SQL")]];
  return (
    <OutroTe a={T.outro} b={END} cam={outCam} next={2} title={[{ s: "Database vs DBMS", at: w(18, "database") }, { s: "vs SQL", at: w(18, "SQL") }]} subAt={w(18, "subscribe") + 0.1}>
      {N.map(([ic, n, at], i) => { const q = pop(t, at - 0.1, 0.5); return <React.Fragment key={n}>
        {i ? <Txt x={i * 290 + 14} y={436} size={34} weight={760} color={K.sub} o={p(t, w(18, "ఈ"))}>vs</Txt> : null}
        {q > 0 ? <Abs x={60 + i * 290} y={364} w={240} h={190} style={{ borderRadius: 30, background: K.pageBg, border: `4px solid ${K.page}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 750, transform: `scale(${q})` }}><Icon n={ic} size={66} color={K.page} sw={2} />{n}</Abs> : null}
      </React.Fragment>; })}
    </OutroTe>
  );
};

// ===== cursor path =====
const c = (t: number, scene: string, x: number, y: number, d?: number, click?: boolean): CurKey => ({ t, scene, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.3, x: 820, y: 900, d: 1.5 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, c(w(1, "Basics") - 0.3, "title", 260, 815), c(w(1, "production") - 0.5, "title", 850, 815, 0.8),
  c(T.board + 0.3, "board", 560, 480), c(w(2, "secure") - 0.3, "board", 240, 440), c(w(2, "recover") - 0.5, "board", 930, 370), c(w(2, "పెరిగినా") - 0.4, "board", 930, 500, 0.6),
  c(B.app - 0.4, "board", 270, 140), c(B.up - 0.5, "board", 670, 300), c(B.mon - 0.4, "board", 930, 140, 0.6, true), c(B.rep - 0.3, "board", 930, 520), c(B.fail - 0.4, "board", 600, 470, 0.5, true), c(B.plan - 0.2, "board", 900, 320, 0.9),
  c(B.who - 0.6, "board", 260, 330), c(B.read - 0.5, "board", 180, 510, 0.5), c(B.write - 0.4, "board", 250, 540, 0.5), c(B.ctl - 0.3, "board", 900, 140, 0.8),
  c(B.slow - 0.2, "board", 660, 490), c(B.plans - 0.4, "board", 440, 760), c(B.idx - 0.45, "board", 200, 850, 0.5, true), c(B.set - 0.1, "board", 390, 850, 0.6), c(B.tune, "board", 640, 490, 0.6),
  c(B.sch - 0.4, "board", 930, 690, 0.6), c(B.bk + 0.4, "board", 930, 800), c(B.safe - 0.5, "board", 930, 1070, 0.9),
  c(B.rec - 0.2, "board", 420, 1060), c(B.only - 0.5, "board", 880, 860, 0.6), c(B.res - 0.3, "board", 240, 1090, 1.2), c(B.prac - 0.4, "board", 450, 1080, 0.7, true),
  c(B.disk - 0.4, "board", 270, 1340, 0.6), c(B.con - 0.4, "board", 590, 1340, 0.6), c(B.gro - 0.4, "board", 910, 1340, 0.6), c(B.else_, "board", 290, 1330, 0.8), c(B.out, "board", 640, 520, 0.8),
  c(C.upd - 0.4, "care", 840, 300, 0.6), c(C.del - 0.2, "care", 850, 450, 0.5), c(C.vac - 0.5, "care", 860, 160, 0.6, true), c(C.ana - 0.4, "care", 860, 730, 0.7, true), c(C.fresh, "care", 820, 840),
  c(l(10) + 0.2, "care", CX2 + 500, 330), c(C.cur, "care", CX2 + 880, 320, 1.2), c(C.sec - 0.3, "care", CX2 + 860, 450), c(C.yr - 0.4, "care", CX2 + 700, 640), c(C.five - 0.3, "care", CX2 + 890, 860),
  c(l(12) + 0.6, "check", 860, 560), c(l(13), "check", 120, 910), c(l(14), "check", 370, 910), c(l(15), "check", 610, 910), c(l(16), "check", 850, 910),
  c(P.cmd + 0.6, "tip", 860, 230), c(P.in_, "tip", 860, 480), c(P.und, "tip", 860, 640), c(P.one - 0.5, "tip", 70, 800, 0.8),
  c(T.outro + 0.5, "outro", 260, 540), c(w(18, "DBMS") - 0.2, "outro", 560, 540), c(w(18, "SQL") - 0.2, "outro", 850, 540, 0.6), c(w(18, "subscribe") - 0.75, "outro", 780, 870, 0.8, true),
];
const CAMS = { title: titleCam, board: boardCam, care: careCam, check: checkCam, tip: tipCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "What a DBA does" }, { t: l(3) - 0.2, name: "1. Availability" }, { t: l(4) - 0.2, name: "2. Security" }, { t: l(5) - 0.2, name: "3. Performance" }, { t: l(6) - 0.2, name: "4. Backups" }, { t: l(7) - 0.2, name: "5. Recovery" }, { t: l(8) - 0.2, name: "6. Capacity" },
  { t: T.care, name: "Maintenance" }, { t: l(10) - 0.2, name: "Upgrades" }, { t: T.check, name: "The morning check" }, { t: T.tip, name: "Why this series" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.care, l(10) - 0.2, T.check, T.tip, T.outro), ...typingSfx(pages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "అసలు") + 0.1 + i * 0.22), ...WISH.map((x) => x.at), B.up, B.who, B.who + 0.35, B.read, B.write, B.idx, B.sch, B.only, B.val, B.prac, B.prac + 0.36, B.prac + 0.72, B.disk, B.con, B.gro, B.early, C.bug, C.sec, ...STEPS.map((s) => s.ok), P.imp, w(18, "database"), w(18, "DBMS"), w(18, "SQL")),
  ...at("land", B.fail + 0.05, B.bk + 0.6, B.bk + 1.02, B.bk + 1.44, B.safe + 0.3, B.res + 1.1, B.out, C.reuse), ...at("chime", B.plan + 0.8, B.idx + 1.2, C.fresh, w(18, "subscribe") + 0.2),
];

export const META: Meta = { ep: 1, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep001: React.FC = () => (
  <Studio ep={1} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Care /><Check /><Tip /><Outro />
  </Studio>
);
