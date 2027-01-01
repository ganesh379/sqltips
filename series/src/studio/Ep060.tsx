// Episode 60: Freeze and visibility, VACUUM FREEZE. The living diagram follows ONE row, the lamp row written by
// XID 757, from brand new to frozen: an XID number line with the horizon (the oldest snapshot still running),
// the page with the row's xmin, and the visibility map's two bits (all-visible, all-frozen). Then the same story
// is proven in psql: an old REPEATABLE READ snapshot in session A keeps VACUUM (FREEZE) from freezing the lamp,
// and after A commits the same VACUUM (FREEZE) freezes it. Every psql value is from one real PostgreSQL 18.7 test.
// Orange = transaction IDs (xmin, now, the horizon), blue = the page and its rows, green = visible to all / frozen,
// red = invisible or blocked.
import React from "react";
import words from "../../episodes/ep060/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[21][W[21].length - 1].t + 1.4;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(17) - 0.2, tip: l(18) - 0.2, recap: l(19) - 0.25, outro: l(21) - 0.2 };
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "freeze")} cmd="VACUUM (FREEZE) orders;"
    lines={[[{ s: "Why does", at: w(0, "Why") }], [{ s: "PostgreSQL", at: w(0, "PostgreSQL") }], [{ s: "freeze", at: w(0, "freeze"), tone: K.ok }, { s: " old", at: w(0, "old") }], [{ s: "transaction IDs?", at: w(0, "transaction"), tone: K.wal }]]}
    parts={[{ icon: "log", name: "xmin", tone: K.wal }, { icon: "eye", name: "snapshot" }, { icon: "flag", name: "horizon", tone: K.wal }, { icon: "map", name: "vis. map", tone: K.page }, { icon: "snow", name: "frozen", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={60} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["Freeze and", "visibility"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "brand") - 0.1}
    stops={[{ icon: "pen", name: "new", at: w(1, "new"), tone: K.wal }, { icon: "eye", name: "visible", at: w(1, "new") + 0.35, lag: 0.1 }, { icon: "snow", name: "frozen", at: w(1, "frozen"), tone: K.ok }]} />
);

// ===== 3. The living diagram =====
const XL = (n: number) => 150 + (n - 753) * 110; // x of an XID on the number line
const LY = 172; // y of the number line
const PG = { x: 30, y: 512, w: 940, h: 434 };
const ROW = (i: number) => ({ x: 60, y: PG.y + 80 + i * 84 });
const SB: [number, number] = [380, 350]; // where the lamp leaves session B
const B = {
  lamp: w(2, "lamp"), ins: w(2, "inserted"), xid: w(2, "757") - 0.15, xmin: w(2, "xmin") - 0.15,
  reader: w(3, "reader") - 0.1, snap: w(3, "snapshot", 0), ask: w(3, "did") - 0.1, com: w(3, "commit") - 0.1,
  A: l(4) - 0.1, early: w(4, "earlier") - 0.1, hide: w(4, "lamp") - 0.15,
  hz: w(5, "horizon", 0) - 0.15, older: w(5, "older") - 0.1, all: w(5, "visible") - 0.1,
  ends: w(6, "ends") - 0.1, move: w(6, "moves") - 0.1, past: w(6, "lamp") - 0.1, vac: w(6, "VACUUM") - 0.1, av: w(6, "all-visible") - 0.05, vm: w(6, "visibility") - 0.2,
  age: w(7, "older") - 0.1, min: w(7, "vacuum_freeze_min_age") - 0.1, fifty: w(7, "50") - 0.1, can: w(7, "frozen") - 0.1,
  frz: w(8, "freezes") - 0.05, flag: w(8, "flag") - 0.1, stays: w(8, "stays") - 0.1, every: w(8, "older") - 0.2,
  allrows: w(9, "every") - 0.1, second: w(9, "second") - 0.1, af: w(9, "all-frozen") - 0.05, anti: w(9, "anti-wraparound") - 0.2, skip: w(9, "skip") - 0.1,
  upd: w(10, "updated") - 0.15, clear: w(10, "clears") - 0.05, nv: w(10, "new", 0) - 0.1, nx: w(10, "xmin") - 0.15,
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 420, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.5, x: 500, y: 470, s: 1.04, ry: -2, d: 1.6 },
  { t: B.ins - 0.3, x: 500, y: 580, s: 1.05, ry: 3 },
  { t: B.xmin - 0.6, x: 500, y: 710, s: 1.15, ry: -3 },
  { t: B.reader - 0.3, x: 500, y: 560, s: 1.05, ry: 3 },
  { t: B.A - 0.2, x: 480, y: 470, s: 1.08, ry: -3, rx: 2 },
  { t: l(5) - 0.4, x: 500, y: 270, s: 1.05, ry: 3 },
  { t: B.all + 0.2, x: 500, y: 470, s: 1.0, ry: -2 },
  { t: B.move - 0.6, x: 500, y: 270, s: 1.05, ry: 3 },
  { t: B.vac - 0.5, x: 500, y: 940, s: 1.0, ry: -3 },
  { t: B.age - 0.4, x: 770, y: 1100, s: 1.3, ry: 3, rx: 2 },
  { t: B.frz - 0.4, x: 500, y: 620, s: 1.0, ry: -3 },
  { t: B.every - 0.6, x: 500, y: 340, s: 1.02, ry: 3 },
  { t: B.allrows - 0.3, x: 500, y: 700, s: 1.04, ry: -2 },
  { t: B.second - 0.5, x: 330, y: 1080, s: 1.22, ry: 3 },
  { t: B.anti - 0.5, x: 500, y: 700, s: 0.9, ry: -3, rx: 2 },
  { t: B.upd - 0.4, x: 500, y: 760, s: 1.05, ry: 3 },
  { t: B.clear - 0.2, x: 500, y: 890, s: 0.92, ry: -2 },
  { t: B.nv - 0.3, x: 500, y: 780, s: 1.05, ry: 2 },
  { t: B.nx + 1.0, x: 500, y: 620, s: 0.8, rx: 3, d: 1.1 },
];
const Chip: React.FC<{ x: number; y: number; show: number; tone: string; bg: string; icon?: string; children: React.ReactNode }> = ({ x, y, show, tone, bg, icon, children }) =>
  show <= 0.01 ? null : (
    <Abs x={x} y={y} h={48} style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 16px", borderRadius: 14, background: bg, color: tone, fontFamily: SANS, fontSize: 25, fontWeight: 690, whiteSpace: "nowrap", opacity: Math.min(1, show * 2), transform: `scale(${mix(0.7, 1, show)})`, transformOrigin: "0 50%" }}>
      {icon ? <Icon n={icon} size={28} color={tone} sw={2.3} /> : null}{children}
    </Abs>
  );
type St = { s: string; tone: string; bg: string; icon?: string; at: number };
const lampState = (t: number): St => {
  if (t < B.com) return { s: "inserting ...", tone: K.wal, bg: K.walBg, icon: "pen", at: B.ins + 0.6 };
  if (t < B.hide) return { s: "committed", tone: K.ink, bg: K.soft, icon: "check", at: B.com };
  if (t < B.older) return { s: "A can't see it", tone: K.bad, bg: K.badBg, icon: "eyeoff", at: B.hide };
  if (t < B.past) return { s: "not visible to all", tone: K.bad, bg: K.badBg, icon: "eyeoff", at: B.older };
  if (t < B.can) return { s: "visible to all", tone: K.ok, bg: K.okBg, icon: "eye", at: B.past };
  if (t < B.frz) return { s: "can be frozen", tone: K.ok, bg: K.okBg, icon: "clock", at: B.can };
  if (t < B.upd + 0.9) return { s: "frozen", tone: "#fff", bg: K.ok, icon: "snow", at: B.frz };
  return { s: "old version", tone: K.sub, bg: K.soft, icon: "x", at: B.upd + 0.9 };
};
const Row: React.FC<{ x: number; y: number; ctid: string; item: string; xmin: string; o?: number; hot?: number; st?: St; dead?: number; xminHot?: boolean }> = ({ x, y, ctid, item, xmin, o = 1, hot = 0, st, dead = 0, xminHot }) => {
  const t = useT();
  return (
    <Abs x={x} y={y} w={880} h={66} style={{ background: hot > 0.5 ? K.pageBg : K.soft, border: `3px solid ${hot > 0.5 ? K.page : "transparent"}`, borderRadius: 16, opacity: o * (1 - dead * 0.5) }}>
      <Txt x={18} y={15} size={26} mono color={K.sub}>{ctid}</Txt>
      <Txt x={140} y={13} size={31} weight={680}>{item}</Txt>
      <Abs x={300} y={8} w={190} h={44} style={{ borderRadius: 12, background: xminHot ? K.wal : K.walBg, color: xminHot ? "#fff" : K.wal, fontFamily: MONO, fontSize: 25, fontWeight: 700, textAlign: "center", lineHeight: "44px" }}>xmin {xmin}</Abs>
      {st ? <Chip x={516} y={6} show={pop(t, st.at, 0.4)} tone={st.tone} bg={st.bg} icon={st.icon}>{st.s}</Chip> : null}
      {dead > 0.01 ? <Abs x={14} y={31} w={470 * dead} h={4} style={{ background: K.sub, borderRadius: 2 }} /> : null}
    </Abs>
  );
};
const Bit: React.FC<{ x: number; y: number; name: string; v: number; show: number; hot: number; icon: string }> = ({ x, y, name, v, show, hot, icon }) =>
  show <= 0.01 ? null : (
    <Abs x={x} y={y} w={236} h={176} style={{ borderRadius: 26, background: v > 0.5 ? K.okBg : "#fff", border: `${hot > 0.5 ? 5 : 3}px solid ${v > 0.5 ? K.ok : hot > 0.5 ? K.ink : K.line}`, opacity: Math.min(1, show * 2), transform: `translateY(${(1 - show) * 26}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "18px 20px 0", fontFamily: SANS, fontSize: 28, fontWeight: 690, color: v > 0.5 ? K.ok : K.ink, whiteSpace: "nowrap" }}><Icon n={icon} size={32} color={v > 0.5 ? K.ok : K.sub} />{name}</div>
      <div style={{ fontFamily: MONO, fontSize: 76, fontWeight: 760, color: v > 0.5 ? K.ok : K.faint, textAlign: "center", marginTop: 6 }}>{v > 0.5 ? "1" : "0"}</div>
    </Abs>
  );
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  // the number line
  const lineO = p(t, T.board + 0.3, 0.6);
  const now = t < B.com + 0.2 ? 757 : 758;
  const hzX = mix(XL(757) - 55, XL(758) - 55, io(t, B.move, 0.9));
  const hzO = p(t, B.hz, 0.5), snapO = on(t, B.early, B.hz + 0.2, 0.3);
  const lampDot = fly(t, B.every, 1.0, [XL(757), LY], [79, 186], 40), frozenZone = p(t, B.every - 0.4, 0.5);
  // the lamp row
  const landed = B.ins + 0.85, lampPos = fly(t, B.ins, 0.85, SB, [ROW(2).x, ROW(2).y], 0);
  const st = lampState(t), dead = io(t, B.upd + 0.9, 0.5);
  const upO = on(t, B.upd - 0.1, B.upd + 1.0, 0.2), upPos = fly(t, B.upd, 0.85, [700, 350], [ROW(2).x + 560, ROW(2).y], 30);
  // bits
  const vmO = p(t, B.vac + 0.2, 0.6), cleared = t > B.clear;
  const av = t > B.av && !cleared ? 1 : 0, af = t > B.af && !cleared ? 1 : 0;
  // freeze age meter
  const ageO = p(t, B.age - 0.2, 0.5), fill = io(t, B.age + 0.2, B.fifty - B.age + 0.1);
  const skipPos = lin(t, B.anti + 0.1, 2.0);
  const aHot = Math.max(on(t, B.reader, B.hide + 0.9), on(t, B.ends - 0.1, B.move));
  const aEnded = t > B.ends + 0.2;
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1310} />
      {/* ---- transaction IDs ---- */}
      <Abs x={0} y={0} w={1} h={1} style={{ opacity: lineO }}>
        <Txt x={50} y={38} size={27} weight={700} color={K.sub} ls={1.5}>TRANSACTION IDS</Txt>
        {frozenZone > 0.01 ? <Abs x={36} y={96} w={86} h={130} style={{ borderRadius: 18, background: K.okBg, border: `3px solid ${K.ok}`, opacity: frozenZone, display: "flex", justifyContent: "center", paddingTop: 12 }}><Icon n="snow" size={44} color={K.ok} /></Abs> : null}
        {t > B.every + 0.6 ? <Txt x={36} y={238} size={23} weight={700} color={K.ok} o={p(t, B.every + 0.6)}>always in the past</Txt> : null}
        {/* visible-to-everyone region, left of the horizon */}
        {hzO > 0.01 ? <Abs x={130} y={110} w={Math.max(0, hzX - 130)} h={110} style={{ borderRadius: 16, background: K.okBg, opacity: p(t, B.all, 0.5) * 0.9 }} /> : null}
        {p(t, B.all, 0.5) > 0.01 ? <Txt x={148} y={230} size={23} weight={680} color={K.ok} o={p(t, B.all, 0.5) * (1 - p(t, B.every - 0.6, 0.3))}>visible to everyone</Txt> : null}
        <Wire pts={[[130, LY], [960, LY]]} draw={p(t, T.board + 0.4, 0.8)} color={K.faint} w={4} />
        {[753, 754, 755, 756, 757, 758, 759, 760].map((n) => <React.Fragment key={n}>
          <Abs x={XL(n) - 2} y={LY - 12} w={4} h={24} style={{ background: K.faint, borderRadius: 2 }} />
          <Txt x={XL(n) - 24} y={LY + 18} size={24} mono color={n === 757 && t > B.xid ? K.wal : K.sub} weight={n === 757 && t > B.xid ? 760 : 520}>{String(n)}</Txt>
        </React.Fragment>)}
        {/* desk and chair: xmin 756, already frozen */}
        <Abs x={XL(756) - 13} y={LY - 13} w={26} h={26} style={{ borderRadius: 13, background: K.page, opacity: 0.55 }} />
        <Txt x={XL(756) - 58} y={LY - 56} size={23} color={K.sub} weight={600}>desk, chair</Txt>
        {/* the lamp */}
        {t > B.xid ? <>
          <Abs x={lampDot[0] - 18} y={lampDot[1] - 18} w={36} h={36} style={{ borderRadius: 18, background: t > B.frz ? K.ok : K.page, border: "4px solid #fff", boxShadow: "0 8px 16px -4px rgba(24,32,48,.4)", transform: `scale(${pop(t, B.xid, 0.5)})` }} />
          <Txt x={lampDot[0] - 30} y={LY - 66} size={27} weight={760} color={t > B.frz ? K.ok : K.page} o={p(t, B.xid) * (1 - p(t, B.every, 0.3))}>lamp</Txt>
        </> : null}
        {/* now */}
        {t > B.lamp ? <Abs x={XL(now) - 30} y={LY + 52} h={34} style={{ padding: "0 10px", borderRadius: 9, background: K.wal, color: "#fff", fontFamily: SANS, fontSize: 22, fontWeight: 720, lineHeight: "34px", opacity: p(t, B.lamp, 0.4) * (1 - p(t, B.hz - 0.3, 0.3)) }}>▲ now</Abs> : null}
        {/* session A's snapshot, which becomes the horizon */}
        {snapO > 0.01 ? <>
          <Wire pts={[[XL(757) - 55, 96], [XL(757) - 55, 240]]} draw={snapO} color={K.sub} dashed w={5} />
          <Badge x={XL(757) - 262} y={228} show={snapO} bg={K.ink} size={22} icon="eye">A's snapshot</Badge>
        </> : null}
        {hzO > 0.01 ? <>
          <Abs x={hzX - 4} y={92} w={8} h={150} style={{ background: K.wal, borderRadius: 4, opacity: hzO }} />
          <Badge x={hzX + 14} y={226} show={hzO} bg={K.wal} size={23} icon="flag">horizon</Badge>
        </> : null}
      </Abs>
      {/* ---- sessions ---- */}
      <Node x={30} y={296} w={300} h={118} icon="eye" title="Session A" sub={aEnded ? "committed" : t > B.early ? "old snapshot" : "reading"} show={p(t, B.reader - 0.3, 0.5)} hot={aHot} tone={aEnded ? K.ok : K.ink} dim={aEnded ? p(t, B.ends + 1.2, 0.5) : 0} />
      <Node x={350} y={296} w={300} h={118} icon="pen" title="Session B" sub={t < B.com ? "XID 757" : "committed"} show={p(t, T.board + 0.5, 0.5)} hot={on(t, B.lamp - 0.3, B.ins + 0.9)} tone={K.wal} dim={on(t, B.reader, 1e9, 0.5) * 0.6} />
      <Node x={670} y={296} w={300} h={118} icon="broom" title="VACUUM" sub={t > B.af ? "page all-frozen" : t > B.frz ? "freezing" : "page scanned"} show={p(t, B.vac - 0.3, 0.5)} hot={Math.max(on(t, B.vac, B.vm + 0.6), on(t, B.frz - 0.2, B.flag + 0.6))} tone={K.ok} dim={t > B.anti - 0.3 ? 0.6 : 0} />
      {t > B.reader && t < B.hide + 1.2 ? <Badge x={40} y={440} show={on(t, B.ask, B.hide + 1.0)} bg={K.ink} size={24}>did 757 commit before my snapshot?</Badge> : null}
      {/* ---- the page ---- */}
      <Abs x={PG.x} y={PG.y} w={PG.w} h={PG.h} style={{ borderRadius: 32, background: "#fff", border: `3px solid ${t > B.allrows && t < B.upd ? K.ok : K.page}`, opacity: p(t, T.board + 0.4, 0.5) }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 30, fontWeight: 700, color: K.page }}><Icon n="file" size={34} color={K.page} />orders, page 0</div>
      </Abs>
      {[["(0,1)", "desk"], ["(0,2)", "chair"]].map(([c, it], i) => <Row key={c} x={ROW(i).x} y={ROW(i).y} ctid={c} item={it} xmin="756" o={p(t, T.board + 0.6 + i * 0.12)} hot={on(t, B.allrows, B.second, 0.3)} st={{ s: "frozen", tone: K.ok, bg: K.okBg, icon: "snow", at: T.board + 0.9 + i * 0.12 }} />)}
      {t > B.ins - 0.2 ? <Row x={lampPos[0]} y={lampPos[1]} ctid={t > landed ? "(0,3)" : ""} item="lamp" xmin="757" o={p(t, B.ins - 0.2, 0.3)} xminHot={on(t, B.xmin, B.xmin + 1.6, 0.2) > 0.5 || on(t, B.stays, B.stays + 1.4, 0.2) > 0.5} hot={Math.max(on(t, B.hide, B.hide + 1.2), on(t, B.frz, B.stays + 1.6), on(t, B.allrows, B.second, 0.3))} st={t > landed ? st : undefined} dead={dead} /> : null}
      {t > B.flag - 0.1 && t < B.upd ? <Badge x={ROW(2).x + 480} y={ROW(3).y + 10} show={on(t, B.flag - 0.1, B.every + 0.4)} bg={K.ink} size={22} icon="flag">flag bit set</Badge> : null}
      {/* update: a new version */}
      {upO > 0.01 ? <Abs x={upPos[0]} y={upPos[1]} h={52} style={{ background: K.ink, color: "#fff", borderRadius: 14, padding: "0 20px", lineHeight: "52px", fontFamily: MONO, fontSize: 26, fontWeight: 660, opacity: upO }}>UPDATE</Abs> : null}
      {t > B.nv - 0.2 ? <Row x={ROW(3).x} y={ROW(3).y} ctid="(0,4)" item="lamp" xmin="new" o={p(t, B.nv - 0.2, 0.4)} hot={1} xminHot={t > B.nx} st={{ s: "new version", tone: K.wal, bg: K.walBg, icon: "pen", at: B.nv + 0.2 }} /> : null}
      {/* anti-wraparound vacuum skips the page */}
      {on(t, B.anti, B.skip + 1.4, 0.3) > 0.01 ? (() => { const x = mix(-40, 250, skipPos), y = 448 - Math.sin(Math.PI * skipPos) * 20; return <>
        <Abs x={x} y={y} h={48} style={{ display: "flex", gap: 9, alignItems: "center", padding: "0 16px", borderRadius: 14, background: K.ink, color: "#fff", fontFamily: SANS, fontSize: 23, fontWeight: 700, whiteSpace: "nowrap", opacity: on(t, B.anti, B.skip + 1.4, 0.3) }}><Icon n="broom" size={26} color="#fff" />anti-wraparound vacuum</Abs>
        {t > B.skip - 0.1 ? <Badge x={650} y={450} show={pop(t, B.skip - 0.1, 0.4) * on(t, B.skip - 0.2, B.skip + 1.4, 0.3)} bg={K.ok} icon="check" size={26}>skips this page</Badge> : null}
      </>; })() : null}
      {/* ---- visibility map ---- */}
      <Abs x={30} y={978} w={560} h={306} style={{ borderRadius: 32, background: K.soft, border: `3px solid ${K.line}`, opacity: vmO, transform: `translateY(${(1 - vmO) * 40}px)` }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "18px 24px", fontFamily: SANS, fontSize: 28, fontWeight: 700 }}><Icon n="map" size={32} color={K.page} />visibility map</div>
      </Abs>
      <Bit x={50} y={1070} name="all-visible" icon="eye" v={av} show={vmO} hot={on(t, B.av - 0.2, B.av + 1.6)} />
      <Bit x={334} y={1070} name="all-frozen" icon="snow" v={af} show={vmO} hot={on(t, B.second, B.af + 1.6)} />
      {cleared ? <Badge x={290} y={992} show={pop(t, B.clear, 0.4)} bg={K.bad} icon="x" size={25}>both bits cleared</Badge> : null}
      {/* ---- freeze age ---- */}
      <Abs x={620} y={978} w={350} h={306} style={{ borderRadius: 32, background: "#fff", border: `3px solid ${t > B.can ? K.ok : K.line}`, opacity: ageO, transform: `translateY(${(1 - ageO) * 40}px)` }}>
        <Txt x={24} y={20} size={28} weight={700}>lamp's age</Txt>
        <Txt x={24} y={66} size={40} mono weight={760} color={K.wal}>{fmt(Math.max(1, fill * 50000000))}</Txt>
        <Abs x={24} y={132} w={300} h={26} style={{ borderRadius: 13, background: K.soft, overflow: "hidden" }}><div style={{ width: `${fill * 100}%`, height: 26, background: fill >= 0.999 ? K.ok : K.wal }} /></Abs>
        <Txt x={24} y={176} size={22} mono color={K.sub} o={p(t, B.min, 0.4)}>vacuum_freeze_min_age</Txt>
        <Txt x={24} y={208} size={26} weight={700} o={p(t, B.fifty, 0.4)}>50,000,000 (default)</Txt>
        {t > B.can ? <Abs x={24} y={250} style={{ opacity: pop(t, B.can, 0.4) }}><Chip x={0} y={0} show={1} tone={K.ok} bg={K.okBg} icon="snow">can be frozen</Chip></Abs> : null}
      </Abs>
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const D = {
  def: l(11) + 0.2, a: w(12, "Session") - 0.2, cnt: w(12, "counts") - 0.5, ins: w(12, "insert") - 0.3, sel: w(12, "lamp") - 0.2,
  vac: l(13) - 0.1, cut: w(13, "removable") - 0.2, zero: w(13, "Zero") - 0.3,
  vm: l(14) - 0.2, vmr: w(14, "not", 0) - 0.3,
  ac: l(15) - 0.15, vac2: w(15, "same") - 0.3, fr: w(15, "one", 0) - 0.3, bits: w(15, "both") - 0.3,
  pi: l(16) + 0.05, pir: w(16, "flag") + 0.35,
};
const DB = "appdb=# ", D2 = "appdb-# ", D3 = "appdb(# ";
const pages: TermPage[] = [
  { from: T.demo, to: D.a - 0.1, lines: [
    { t: D.def, k: "note", s: "-- PostgreSQL docs, VACUUM:" },
    { t: D.def + 0.3, k: "note", s: "-- FREEZE = VACUUM with these set to 0:" },
    { t: w(11, "ages") - 0.2, k: "out", s: "   vacuum_freeze_min_age   = 0" },
    { t: w(11, "ages") + 0.1, k: "out", s: "   vacuum_freeze_table_age = 0" },
  ], marks: [{ t: w(11, "zero") - 0.1, line: 2, col: 29, len: 1, color: K.ok }, { t: w(11, "zero") + 0.05, line: 3, col: 29, len: 1, color: K.ok }] },
  { from: D.a - 0.1, to: D.ins - 0.1, lines: [
    { t: D.a, k: "note", s: "-- session A" },
    { t: D.a + 0.2, pr: DB, s: "BEGIN ISOLATION LEVEL REPEATABLE READ;", cps: 60 }, { t: D.a + 1.0, k: "out", s: "BEGIN" },
    { t: D.cnt, pr: DB, s: "SELECT count(*) FROM orders;", cps: 70 }, { t: D.cnt + 0.5, k: "out", s: " count " }, { t: D.cnt + 0.5, k: "out", s: "-------" }, { t: D.cnt + 0.55, k: "out", s: "     2" }, { t: D.cnt + 0.55, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(12, "2") - 0.05, line: 6, col: 5, len: 1, color: K.page }] },
  { from: D.ins - 0.1, to: D.vac - 0.1, lines: [
    { t: D.ins, k: "note", s: "-- session B" },
    { t: D.ins + 0.1, pr: DB, s: "INSERT INTO orders VALUES (3, 'lamp');", cps: 90 }, { t: D.ins + 0.6, k: "out", s: "INSERT 0 1" },
    { t: D.sel, pr: DB, s: "SELECT ctid, xmin, item FROM orders;", cps: 90 },
    { t: D.sel + 0.45, k: "out", s: " ctid  | xmin | item  " }, { t: D.sel + 0.45, k: "out", s: "-------+------+-------" },
    { t: D.sel + 0.5, k: "out", s: " (0,1) |  756 | desk" }, { t: D.sel + 0.5, k: "out", s: " (0,2) |  756 | chair" }, { t: D.sel + 0.55, k: "out", s: " (0,3) |  757 | lamp" }, { t: D.sel + 0.55, k: "out", s: "(3 rows)" },
  ], marks: [{ t: w(12, "757") - 0.1, line: 8, col: 10, len: 3, color: K.wal }] },
  { from: D.vac - 0.1, to: D.vm - 0.1, lines: [
    { t: D.vac, pr: DB, s: "VACUUM (FREEZE, VERBOSE) orders;", cps: 50 },
    { t: D.vac + 0.9, k: "note", s: "-- INFO lines trimmed, long lines wrapped" },
    { t: D.cut - 0.1, k: "out", s: "removable cutoff: 757, which was 1 XIDs old" }, { t: D.cut - 0.1, k: "out", s: "  when operation ended" },
    { t: D.zero - 0.1, k: "out", s: "frozen: 0 pages from table (0.00% of total)" }, { t: D.zero - 0.1, k: "out", s: "  had 0 tuples frozen" },
    { t: D.zero + 0.3, k: "out", s: "visibility map: 0 pages set all-visible," }, { t: D.zero + 0.3, k: "out", s: "  0 pages set all-frozen (0 were all-visible)" },
  ], marks: [{ t: w(13, "cutoff") - 0.1, line: 2, col: 18, len: 3, color: K.wal }, { t: w(13, "Zero") - 0.05, line: 5, col: 6, len: 8, color: K.bad }] },
  { from: D.vm - 0.1, to: D.ac - 0.1, lines: [
    { t: D.vm, pr: DB, s: "SELECT * FROM", cps: 50 }, { t: D.vm + 0.4, pr: D2, s: "  pg_visibility_map('orders');", cps: 60 },
    { t: D.vmr, k: "out", s: " blkno | all_visible | all_frozen " }, { t: D.vmr, k: "out", s: "-------+-------------+------------" }, { t: D.vmr + 0.05, k: "out", s: "     0 | f           | f" }, { t: D.vmr + 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "all-visible") - 0.1, line: 4, col: 9, len: 1, color: K.bad }, { t: w(14, "all-frozen") - 0.1, line: 4, col: 23, len: 1, color: K.bad }] },
  { from: D.ac - 0.1, to: D.pi - 0.1, lines: [
    { t: D.ac, k: "note", s: "-- session A" },
    { t: D.ac + 0.1, pr: DB, s: "COMMIT;", cps: 30 }, { t: D.ac + 0.5, k: "out", s: "COMMIT" },
    { t: D.vac2 - 0.2, k: "note", s: "-- session B" },
    { t: D.vac2, pr: DB, s: "VACUUM (FREEZE, VERBOSE) orders;", cps: 70 },
    { t: D.fr - 0.1, k: "out", s: "frozen: 1 pages from table (100.00% of total)" }, { t: D.fr - 0.1, k: "out", s: "  had 1 tuples frozen" },
    { t: D.fr + 0.4, k: "out", s: "visibility map: 1 pages set all-visible," }, { t: D.fr + 0.4, k: "out", s: "  1 pages set all-frozen (0 were all-visible)" },
    { t: D.bits - 0.2, k: "note", s: "-- pg_visibility_map('orders') again:" }, { t: D.bits, k: "out", s: "     0 | t           | t" },
  ], marks: [{ t: w(15, "tuple") - 0.15, line: 6, col: 2, len: 18, color: K.ok }, { t: w(15, "true") - 0.2, line: 10, col: 9, len: 1, color: K.ok }, { t: w(15, "true") - 0.1, line: 10, col: 23, len: 1, color: K.ok }] },
  { from: D.pi - 0.1, to: 999, lines: [
    { t: D.pi, pr: DB, s: "SELECT lp, t_xmin, combined_flags", cps: 130 }, { t: D.pi + 0.3, pr: D2, s: "  FROM heap_page_items(", cps: 130 }, { t: D.pi + 0.55, pr: D3, s: "    get_raw_page('orders', 0)),", cps: 130 },
    { t: D.pi + 0.85, pr: D2, s: "  heap_tuple_infomask_flags(", cps: 130 }, { t: D.pi + 1.1, pr: D3, s: "    t_infomask, t_infomask2);", cps: 130 },
    { t: D.pir - 0.3, k: "out", s: " lp | t_xmin |   combined_flags   " }, { t: D.pir - 0.3, k: "out", s: "----+--------+--------------------" },
    { t: D.pir - 0.25, k: "out", s: "  1 |    756 | {HEAP_XMIN_FROZEN}" }, { t: D.pir - 0.2, k: "out", s: "  2 |    756 | {HEAP_XMIN_FROZEN}" }, { t: D.pir - 0.15, k: "out", s: "  3 |    757 | {HEAP_XMIN_FROZEN}" }, { t: D.pir - 0.15, k: "out", s: "(3 rows)" },
  ], marks: [{ t: w(16, "HEAP_XMIN_FROZEN") - 0.1, line: 9, col: 15, len: 18, color: K.ok }, { t: w(16, "757") - 0.2, line: 9, col: 9, len: 3, color: K.wal }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.a - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.cnt + 0.2, x: 500, y: 460, s: 1.09, ry: 3 },
  { t: D.ins - 0.2, x: 500, y: 455, s: 1.05, ry: -3 }, { t: D.sel + 0.6, x: 500, y: 462, s: 1.09, ry: 4, rx: 2 },
  { t: D.vac - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.zero - 0.4, x: 500, y: 465, s: 1.08, ry: 3 },
  { t: D.vm - 0.2, x: 500, y: 455, s: 1.05, ry: -3 }, { t: w(14, "Even") - 0.3, x: 500, y: 470, s: 1.08, ry: 4 },
  { t: D.ac - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.fr - 0.3, x: 500, y: 462, s: 1.08, ry: 3 },
  { t: D.pi - 0.2, x: 500, y: 455, s: 1.05, ry: -3, rx: 2 }, { t: D.pir, x: 500, y: 465, s: 1.08, ry: 4 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const inP = (a: number, b: number) => t > a - 0.1 && t < b;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      {inP(T.demo, D.a) ? <><Info x={30} w={456} at={w(11, "ages") - 0.1} big="min_age = 0" small="freeze rows behind the cutoff" tone={K.ok} bg={K.okBg} /><Info x={514} w={456} at={w(11, "everything") - 0.2} big="table_age = 0" small="aggressive: every page not all-frozen" tone={K.ok} bg={K.okBg} /></> : null}
      {inP(D.a, D.ins) ? <Info x={30} w={940} at={w(12, "2") - 0.1} big="2 rows" small="A's snapshot is fixed: it will never see the lamp" tone={K.page} bg={K.pageBg} /> : null}
      {inP(D.ins, D.vac) ? <Info x={30} w={940} at={w(12, "757") - 0.1} big="xmin 757" small="the lamp's inserting transaction" tone={K.wal} bg={K.walBg} /> : null}
      {inP(D.vac, D.vm) ? <><Info x={30} w={456} at={w(13, "cutoff")} big="cutoff 757" small="A's snapshot still needs it" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={w(13, "Zero")} big="0 frozen" small="the lamp is too new" tone={K.bad} bg={K.badBg} /></> : null}
      {inP(D.vm, D.ac) ? <><Info x={30} w={456} at={w(14, "all-visible") - 0.1} big="f | f" small="not all-visible, not all-frozen" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={w(14, "cannot") - 0.1} big="blocked" small="by the oldest snapshot" tone={K.bad} bg={K.badBg} /></> : null}
      {inP(D.ac, D.pi) ? <><Info x={30} w={456} at={w(15, "tuple")} big="1 frozen" small="the lamp" tone={K.ok} bg={K.okBg} /><Info x={514} w={456} at={w(15, "true") - 0.1} big="t | t" small="all-visible and all-frozen" tone={K.ok} bg={K.okBg} /></> : null}
      {inP(D.pi, 999) ? <><Info x={30} w={456} at={w(16, "HEAP_XMIN_FROZEN")} big="FROZEN" small="one flag bit in the row header" tone={K.ok} bg={K.okBg} /><Info x={514} w={456} at={w(16, "757") - 0.1} big="757" small="xmin kept for forensics" tone={K.wal} bg={K.walBg} /></> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(17, "Autovacuum") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(17, "common") - 0.1} rightAt={w(17, "Autovacuum")}
    wrong={[{ s: "VACUUM FREEZE", at: w(17, "VACUUM") - 0.2 }, { s: "on a schedule", at: w(17, "schedule") - 0.2 }]}
    right={<>Autovacuum <span style={{ color: K.ok }}>freezes</span>.{"\n"}Fix old transactions.</>}
    lanes={[{ a: "autovacuum", b: "freezes rows", c: "as they age", tone: K.ok, at: w(17, "freezes") + 0.1 }, { a: "open xact", b: "holds the horizon", c: "blocks FREEZE", tone: K.bad, at: w(17, "old") - 0.1 }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(18, "daily") - 0.3, x: 500, y: 500, s: 1.07, ry: -3 }, { t: w(18, "end") - 0.3, x: 500, y: 560, s: 1.08, ry: 3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const c1 = w(18, "loading") - 0.2, c2 = w(18, "daily") - 0.2, q3 = w(18, "end") - 0.2;
  const col = (x: number, at: number, icon: string, head: string, sub: string, act: string, tone: string, bg: string) => { const q = p(t, at, 0.5); return <Abs x={x} y={250 + (1 - q) * 30} w={408} h={380} style={{ borderRadius: 30, background: bg, border: `3px solid ${tone}`, opacity: q, padding: "26px 28px" }}>
    <Icon n={icon} size={52} color={tone} />
    <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 740, letterSpacing: -1, marginTop: 12, whiteSpace: "nowrap" }}>{head}</div>
    <div style={{ fontFamily: SANS, fontSize: 27, fontWeight: 540, color: K.sub, marginTop: 6 }}>{sub}</div>
    <div style={{ fontFamily: MONO, fontSize: 27, fontWeight: 720, color: tone, marginTop: 30, background: "#fff", borderRadius: 14, padding: "12px 16px", whiteSpace: "nowrap" }}>{act}</div>
  </Abs>; };
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={48} show={pop(t, l(18))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={72} weight={770} ls={-3} o={p(t, w(18, "common") - 0.25)}>When to run FREEZE</Txt>
        {col(56, c1, "disk", "After a bulk load", "data that will rarely change", "VACUUM (FREEZE) once", K.page, K.pageBg)}
        {col(496, c2, "broom", "Daily work", "rows keep changing", "let autovacuum freeze", K.ok, K.okBg)}
        <Abs x={56} y={676} w={848} h={270} style={{ background: K.term, borderRadius: 28, padding: "22px 30px", fontFamily: MONO, fontSize: 29, lineHeight: "48px", color: "#fff", whiteSpace: "pre", opacity: p(t, q3), transform: `translateY(${(1 - p(t, q3)) * 36}px)` }}>
          <span style={{ color: "#7f8b9b" }}>{"-- find long open transactions\n"}</span>{"SELECT pid, state, "}<span style={{ background: t > q3 + 0.6 ? K.wal : "transparent", borderRadius: 8, padding: "2px 4px" }}>age(backend_xmin)</span>{"\n  FROM pg_stat_activity\n ORDER BY 3 DESC NULLS LAST;"}
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(20) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="From new row to frozen"
    rows={[
      { at: w(19, "xmin") - 0.1, icon: "log", a: "xmin decides who sees it", b: "checked against each snapshot", tone: K.wal, bg: K.walBg },
      { at: w(19, "oldest") - 0.1, icon: "flag", a: "Oldest snapshot = horizon", b: "nothing newer can be frozen", tone: K.wal, bg: K.walBg },
      { at: w(20, "freezes") - 0.1, icon: "snow", a: "VACUUM freezes: a flag bit", b: "xmin kept, always in the past", tone: K.ok, bg: K.okBg },
      { at: w(20, "all-frozen") - 0.1, icon: "map", a: "All-frozen pages skipped", b: "even by anti-wraparound vacuum", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={61} title={[{ s: "Table and", at: w(21, "table") }, { s: "index bloat", at: w(21, "index") }]} followAt={w(21, "Follow") + 0.1} sendAt={w(21, "send")}>
      <Abs x={60} y={360} w={520} h={240} style={{ borderRadius: 24, border: `3px solid ${K.page}`, background: "#fff", opacity: p(t, w(21, "bloat") - 0.2) }}>
        {[0, 1, 2, 3].map((i) => { const dead = i % 2 === 1, q = pop(t, w(21, "bloat") + i * 0.18, 0.4); return <Abs key={i} x={20} y={20 + i * 52} w={480 * q} h={42} style={{ borderRadius: 12, background: dead ? "#fff" : K.pageBg, border: `3px ${dead ? "dashed" : "solid"} ${dead ? K.faint : K.page}`, fontFamily: SANS, fontSize: 22, fontWeight: 650, color: dead ? K.faint : K.page, lineHeight: "36px", paddingLeft: 16, overflow: "hidden", whiteSpace: "nowrap" }}>{dead ? "dead space" : "live row"}</Abs>; })}
      </Abs>
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.4, x: 800, y: 980, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "frozen") - 0.3, scene: "title", x: 760, y: 815, d: 0.6 },
  { t: T.board + 0.3, scene: "board", x: 600, y: 360 }, { t: B.ins - 0.3, scene: "board", x: 560, y: 390, d: 0.4, click: true }, { t: B.xid, scene: "board", x: XL(757) + 10, y: LY + 30, d: 0.7 }, { t: B.xmin - 0.3, scene: "board", x: 480, y: ROW(2).y + 40 },
  { t: B.reader - 0.2, scene: "board", x: 220, y: 380 }, { t: B.ask, scene: "board", x: 560, y: 470 }, { t: B.hide - 0.4, scene: "board", x: 760, y: ROW(2).y + 38 },
  { t: B.hz - 0.4, scene: "board", x: XL(757) - 40, y: 150 }, { t: B.all - 0.3, scene: "board", x: 300, y: 200 }, { t: B.ends - 0.3, scene: "board", x: 230, y: 380, d: 0.5, click: true },
  { t: B.move - 0.2, scene: "board", x: XL(758) - 40, y: 150, d: 0.9 }, { t: B.past, scene: "board", x: 760, y: ROW(2).y + 38 }, { t: B.vac - 0.3, scene: "board", x: 860, y: 380 }, { t: B.av - 0.4, scene: "board", x: 200, y: 1190 },
  { t: B.age - 0.2, scene: "board", x: 880, y: 1140 }, { t: B.fifty - 0.3, scene: "board", x: 880, y: 1200 }, { t: B.can - 0.3, scene: "board", x: 880, y: 1255 },
  { t: B.frz - 0.3, scene: "board", x: 760, y: ROW(2).y + 38 }, { t: B.stays - 0.3, scene: "board", x: 470, y: ROW(2).y + 40 }, { t: B.every - 0.3, scene: "board", x: 90, y: 190, d: 1 },
  { t: B.allrows - 0.2, scene: "board", x: 760, y: ROW(0).y + 40 }, { t: B.second - 0.4, scene: "board", x: 460, y: 1190 }, { t: B.anti, scene: "board", x: 420, y: 470, d: 1.4 },
  { t: B.upd - 0.3, scene: "board", x: 760, y: 380 }, { t: B.clear - 0.3, scene: "board", x: 330, y: 1180 }, { t: B.nv - 0.2, scene: "board", x: 760, y: ROW(3).y + 38 }, { t: B.nx + 1.2, scene: "board", x: 930, y: 1270 },
  { t: T.demo + 0.4, scene: "demo", x: 860, y: 560 }, { t: w(11, "zero") - 0.5, scene: "demo", ...tp(2, 30), d: 0.5 }, { t: w(12, "2") - 0.5, scene: "demo", ...tp(6, 7), d: 0.5 }, { t: w(12, "757") - 0.5, scene: "demo", ...tp(8, 14), d: 0.5 },
  { t: w(13, "cutoff") - 0.5, scene: "demo", ...tp(2, 22), d: 0.5 }, { t: w(13, "Zero") - 0.5, scene: "demo", ...tp(5, 15), d: 0.5 }, { t: w(14, "all-visible") - 0.5, scene: "demo", ...tp(4, 11), d: 0.5 }, { t: w(14, "cannot") - 0.3, scene: "demo", x: 880, y: 860 },
  { t: D.ac - 0.2, scene: "demo", ...tp(1, 16), d: 0.5, click: true }, { t: w(15, "tuple") - 0.5, scene: "demo", ...tp(6, 21), d: 0.5 }, { t: w(15, "true") - 0.5, scene: "demo", ...tp(10, 25), d: 0.5 },
  { t: w(16, "HEAP_XMIN_FROZEN") - 0.5, scene: "demo", ...tp(9, 34), d: 0.5 }, { t: w(16, "757") - 0.4, scene: "demo", ...tp(9, 13), d: 0.5 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(17, "Autovacuum") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(17, "blocks") - 0.2, scene: "myth", x: 890, y: 880 },
  { t: w(18, "loading") - 0.3, scene: "tip", x: 400, y: 560 }, { t: w(18, "daily") - 0.3, scene: "tip", x: 840, y: 560 }, { t: w(18, "end") - 0.2, scene: "tip", x: 700, y: 760 },
  { t: w(19, "xmin") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(19, "oldest") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(20, "freezes") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(20, "all-frozen") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(21, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(21, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One new row" }, { t: l(3) - 0.2, name: "Snapshots" }, { t: l(5) - 0.2, name: "The horizon" }, { t: l(7) - 0.2, name: "Freezing" }, { t: l(9) - 0.2, name: "All-frozen pages" },
  { t: T.demo, name: "VACUUM FREEZE" }, { t: l(12) - 0.1, name: "Proof in psql" }, { t: l(15) - 0.15, name: "After A commits" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "freeze") + 0.1 + i * 0.2), w(1, "new") - 0.3, w(1, "frozen") - 0.3, B.xid, B.hz, B.av, B.can, B.af, B.clear, w(19, "xmin"), w(19, "oldest"), w(20, "freezes"), w(20, "all-frozen"), w(21, "send")),
  ...at("land", B.ins + 0.85, B.move + 0.9, B.every + 1.0, B.nv + 0.2),
  ...at("chime", B.frz + 0.3, D.fr),
];

export const META: Meta = { ep: 60, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep060: React.FC = () => (
  <Studio ep={60} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
