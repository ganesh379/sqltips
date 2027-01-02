// Episode 61: Table and index bloat. The living diagram follows ONE table page, page 0 of orders (rows 1 to 172),
// while the file around it grows: session A keeps an old snapshot open, 9 of every 10 rows are deleted, VACUUM can
// remove nothing, new rows go to new pages at the end of the file, and the file nearly doubles (637 to 1,211 pages).
// After A commits, VACUUM turns the dead tuples into free space that the next inserts reuse. Then the index: leaf
// page 1 drops from 367 keys to 37 and stays, because VACUUM frees only completely empty index pages, while higher
// new keys go to new leaf pages on the right. Every psql value is from one real PostgreSQL 18.7 test.
// Blue = live rows, red = dead tuples, orange = session A and its open transaction, green = free space reused / done.
import React from "react";
import words from "../../episodes/ep061/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[24][W[24].length - 1].t + 1.5;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(14) - 0.25, myth: l(20) - 0.2, tip: l(21) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "even")} cmd="DELETE FROM orders WHERE ..."
    lines={[[{ s: "Why is your", at: w(0, "Why") }], [{ s: "table growing", at: w(0, "table"), tone: K.page }], [{ s: "even after", at: w(0, "even") }], [{ s: "deleting rows?", at: w(0, "deleting"), tone: K.bad }]]}
    parts={[{ icon: "file", name: "page", tone: K.page }, { icon: "x", name: "dead", tone: K.bad }, { icon: "broom", name: "VACUUM" }, { icon: "index", name: "index" }, { icon: "disk", name: "file" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={61} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["Table and", "index bloat"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "page") - 0.1}
    stops={[{ icon: "file", name: "one page", at: w(1, "page"), tone: K.page }, { icon: "eye", name: "density", at: w(1, "density"), tone: K.ok }, { icon: "disk", name: "not size", at: w(1, "size"), tone: K.bad }]} />
);

// ===== 3. The living diagram =====
const B = {
  file: l(2) + 0.2, rows: w(2, "100,000"), page: w(2, "Page") - 0.2, packed: w(2, "packed") - 0.2,
  sA: l(3) - 0.1, open: w(3, "open"), snap: w(3, "snapshot") - 0.1,
  del: w(4, "delete") - 0.1, dead: w(4, "dead") - 0.1,
  vac1: l(5) - 0.15, none: w(5, "nothing") - 0.1, read: w(5, "read") - 0.2,
  newr: l(6) - 0.1, room: w(6, "room") - 0.2, end: w(6, "end") - 0.35,
  dbl: w(7, "doubles") - 0.3, bloat: w(7, "bloat") - 0.1,
  com: w(8, "commits") - 0.3, vac2: w(8, "VACUUM") - 0.1, freeS: w(8, "free") - 0.1,
  fill: w(9, "inserts") - 0.1, grow: w(9, "grow") - 0.3,
  ix: l(10) - 0.1, k367: w(10, "367") - 0.1, k37: w(10, "37") - 0.2,
  empty: w(11, "completely") - 0.1, stays: w(11, "stays") - 0.1,
  newk: w(12, "keys") - 0.1, right: w(12, "right") - 0.2, waits: w(12, "waits") - 0.2,
  back: l(13) - 0.2, dens: w(13, "density") - 0.1,
};
const NT = 15, OLD = 8; // file tiles: 8 old pages (637 real pages), 15 after the growth (1,211 real pages)
const TILE = (i: number): [number, number] => [40 + i * 62, 104];
const CELL = (i: number): [number, number] => [64 + (i % 10) * 88, 512 + Math.floor(i / 10) * 60];
const keep = (i: number) => i % 10 === 9;
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 420, s: 1.02, rx: 4, ry: 6 },
  { t: B.file - 0.1, x: 500, y: 330, s: 1.12, ry: -3, d: 1.2 },
  { t: B.page - 0.3, x: 500, y: 600, s: 1.1, ry: 3 },
  { t: B.sA - 0.2, x: 500, y: 520, s: 1.04, ry: -3, rx: 2 },
  { t: B.del - 0.4, x: 500, y: 640, s: 1.14, ry: 3 },
  { t: B.vac1 - 0.2, x: 500, y: 560, s: 1.04, ry: -3 },
  { t: B.newr - 0.2, x: 500, y: 450, s: 0.95, ry: 3, rx: 3 },
  { t: B.dbl - 0.5, x: 500, y: 300, s: 1.14, ry: -4 },
  { t: B.com - 0.3, x: 500, y: 560, s: 1.04, ry: 3 },
  { t: B.fill - 0.3, x: 500, y: 450, s: 0.97, ry: -3, rx: 3 },
  { t: B.ix - 0.3, x: 500, y: 1060, s: 1.1, ry: 3, rx: 2 },
  { t: B.empty - 0.2, x: 480, y: 1070, s: 1.12, ry: -4 },
  { t: B.newk - 0.4, x: 520, y: 1060, s: 1.06, ry: 3 },
  { t: B.back, x: 500, y: 640, s: 0.78, rx: 3, ry: -2, d: 1.3 },
];
// 0 = live, 1 = dead, 2 = free, 3 = new live row
const cellState = (t: number, i: number) => {
  if (keep(i)) return 0;
  if (t < B.del + i * 0.018) return 0;
  if (t < B.vac2 + 0.3 + (i % 10) * 0.07) return 1;
  if (t < B.fill + 0.2 + i * 0.025) return 2;
  return 3;
};
const Bar: React.FC<{ x: number; y: number; w: number; h: number; parts: [number, string, string][]; o?: number }> = ({ x, y, w: ww, h, parts, o = 1 }) => {
  let acc = 0;
  return <Abs x={x} y={y} w={ww} h={h} style={{ borderRadius: 12, overflow: "hidden", background: "#fff", border: `3px dashed ${K.line}`, opacity: o }}>
    {parts.map(([f, c, label], i) => { const left = acc; acc += f; return f > 0.005 ? <Abs key={i} x={left * (ww - 6)} y={0} w={f * (ww - 6)} h={h - 6} style={{ background: c, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 23, lineHeight: `${h - 6}px`, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden" }}>{f > 0.12 ? label : ""}</Abs> : null; })}
  </Abs>;
};
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  // page 0 and its density
  const states = Array.from({ length: 40 }, (_, i) => cellState(t, i));
  const n = [0, 1, 2, 3].map((k) => states.filter((s) => s === k).length / 40);
  const sA = t < B.com + 0.3 ? "open transaction" : "committed";
  const aHot = Math.max(on(t, B.sA, B.snap + 1), on(t, B.read - 0.2, l(6)), on(t, B.com - 0.1, B.vac2));
  const pages = t < B.end + 1.2 ? 637 : 1211;
  // old tiles: live / dead fractions follow page 0
  const oldLive = t < B.del ? 1 : t < B.fill + 0.3 ? 0.1 : mix(0.1, 1, io(t, B.fill + 0.3, 1.2));
  const oldDead = t < B.del ? 0 : t < B.vac2 + 0.4 ? mix(0, 0.9, io(t, B.del, 0.8)) : mix(0.9, 0, io(t, B.vac2 + 0.4, 0.7));
  const sweep1 = lin(t, B.vac1 + 0.1, 1.5), sweep2 = lin(t, B.vac2, 1.2);
  // index
  const kCount = t < B.k37 ? 367 : 37;
  const leafDens = t < B.k37 ? 0.9 : 0.1;
  const blocked = on(t, B.none, B.newr, 0.3);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1290} />
      {/* the file */}
      <Abs x={0} y={0} w={1} h={1} style={{ opacity: p(t, B.file - 0.3, 0.5) }}>
        <Abs x={40} y={34} style={{ display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap", fontFamily: SANS, fontSize: 31, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="file" size={36} color={K.page} />orders file</Abs>
        <Txt x={600} y={38} w={360} size={29} mono weight={t > B.end + 0.9 && t < B.grow + 1.5 ? 760 : 600} color={t > B.end + 0.9 && t < B.fill ? K.bad : K.ink} align="right">{`${pages.toLocaleString("en-US")} pages`}</Txt>
        {Array.from({ length: NT }, (_, i) => {
          const isNew = i >= OLD, q = isNew ? pop(t, B.end + 0.6 + (i - OLD) * 0.12, 0.45) : pop(t, B.file + i * 0.05, 0.45);
          if (q <= 0) return null;
          const [x, y] = TILE(i), live = isNew ? 1 : oldLive, dead = isNew ? 0 : oldDead, me = i === 0 && t > B.page;
          return <Abs key={i} x={x} y={y} w={56} h={78} style={{ borderRadius: 12, border: `3px solid ${me ? K.page : K.line}`, background: "#fff", overflow: "hidden", transform: `scale(${q})` }}>
            <Abs x={0} y={72 * (1 - live)} w={50} h={72 * live} style={{ background: K.page, opacity: 0.85 }} />
            <Abs x={0} y={72 * (1 - live - dead)} w={50} h={72 * dead} style={{ background: K.bad, opacity: 0.85 }} />
          </Abs>;
        })}
        <Txt x={36} y={194} size={23} weight={650} color={K.page} o={p(t, B.page)}>page 0</Txt>
        {t > B.end + 0.6 ? <><Wire pts={[[TILE(OLD)[0], 198], [TILE(NT - 1)[0] + 56, 198]]} draw={p(t, B.end + 0.8, 0.6)} color={K.page} w={4} /><Txt x={TILE(OLD)[0] + 120} y={208} size={23} weight={650} color={K.page} o={p(t, B.end + 1)}>new pages at the end</Txt></> : null}
        {t > B.bloat ? <Badge x={150} y={190} show={pop(t, B.bloat, 0.4) * (1 - p(t, B.vac2 + 0.5, 0.4))} bg={K.bad} icon="x" size={24}>bloat: dead space</Badge> : null}
        {t > B.grow ? <Badge x={560} y={190} show={pop(t, B.grow, 0.4) * (1 - p(t, B.ix + 1.2, 0.3))} bg={K.ok} icon="check" size={24}>file does not grow</Badge> : null}
      </Abs>
      {/* session A and the app */}
      <Node x={40} y={262} w={440} h={120} icon="clock" title="session A" sub={<span style={{ color: t > B.com + 0.3 ? K.ok : K.wal }}>{sA}</span>} show={p(t, B.sA - 0.2, 0.5)} hot={aHot} tone={t > B.com + 0.3 ? K.ok : K.wal} />
      {t > B.snap ? <Badge x={270} y={282} show={pop(t, B.snap, 0.4) * (1 - p(t, B.com + 0.2, 0.3))} bg={K.walBg} color={K.wal} icon="eye" size={22}>sees every row</Badge> : null}
      <Node x={520} y={262} w={440} h={120} icon="client" title="app" sub="INSERT new rows" show={p(t, B.newr - 0.5, 0.5)} hot={Math.max(on(t, B.newr - 0.1, B.end + 0.6), on(t, B.fill - 0.3, B.fill + 1.5))} tone={K.page} />
      {/* A's snapshot reaches into the page */}
      <Wire pts={[[260, 384], [260, 430]]} draw={p(t, B.read - 0.2, 0.4) * (1 - p(t, B.com + 0.2, 0.3))} color={K.wal} w={5} dashed />
      {/* page 0 */}
      <Abs x={30} y={430} w={940} h={400} style={{ borderRadius: 32, background: K.soft, border: `${t > B.page && t < B.ix ? 4 : 3}px solid ${t > B.page && t < B.ix ? K.page : K.line}`, opacity: p(t, B.page - 0.2, 0.5), transform: `translateY(${(1 - p(t, B.page - 0.2, 0.5)) * 50}px)` }}>
        <Abs x={30} y={20} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontSize: 31, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="file" size={36} color={K.page} />orders, page 0<span style={{ fontFamily: MONO, fontSize: 24, color: K.sub, fontWeight: 560, marginLeft: 8 }}>8 kB, rows 1 to 172</span></Abs>
      </Abs>
      {Array.from({ length: 40 }, (_, i) => {
        const s = states[i], q = pop(t, B.packed + i * 0.02, 0.35);
        if (q <= 0) return null;
        const [x, y] = CELL(i), bg = s === 0 ? K.page : s === 1 ? K.bad : s === 3 ? K.page : "#fff";
        return <Abs key={i} x={x} y={y} w={80} h={50} style={{ borderRadius: 11, background: bg, border: s === 2 ? `3px dashed ${K.faint}` : s === 3 ? `3px solid ${K.ok}` : "none", transform: `scale(${q})`, opacity: s === 0 && t > B.dens && t < T.demo ? 1 : 1 }} />;
      })}
      <Bar x={64} y={760} w={872} h={46} o={p(t, B.packed + 0.6, 0.5)} parts={[[n[0] + n[3], K.page, "live"], [n[1], K.bad, "dead"]]} />
      {t > B.dead ? <Badge x={660} y={446} show={pop(t, B.dead, 0.4) * (1 - p(t, B.vac2 + 0.6, 0.3))} bg={K.bad} icon="x" size={24}>155 of 172 dead</Badge> : null}
      {t > B.freeS ? <Badge x={700} y={446} show={pop(t, B.freeS, 0.4) * (1 - p(t, B.fill + 0.2, 0.3))} bg="#fff" color={K.sub} size={24}>free space</Badge> : null}
      {t > B.fill + 0.8 ? <Badge x={680} y={446} show={pop(t, B.fill + 0.8, 0.4)} bg={K.ok} icon="check" size={24}>space reused</Badge> : null}
      {/* VACUUM sweeps */}
      {[[B.vac1, sweep1], [B.vac2, sweep2]].map(([a, s], i) => { const o = on(t, a + 0.05, a + (i ? 1.35 : 1.7), 0.15); return o > 0 ? <Abs key={i} x={mix(40, 860, s)} y={494} w={6} h={262} style={{ background: i ? K.ok : K.ink, borderRadius: 4, opacity: o, boxShadow: `0 0 24px ${i ? K.ok : K.ink}` }} /> : null; })}
      {[[B.vac1, 1], [B.vac2, 0]].map(([a, b2], i) => { const o = on(t, a - 0.1, a + 1.9, 0.2); return o > 0 ? <Badge key={i} x={mix(30, 760, i ? sweep2 : sweep1)} y={442} show={o} bg={K.ink} icon="broom" size={24}>VACUUM</Badge> : null; })}
      {blocked > 0 ? <Badge x={250} y={610} show={pop(t, B.none, 0.4) * blocked} bg="#fff" color={K.wal} icon="lock" size={38}>not yet removable</Badge> : null}
      {/* new rows: bounce off page 0, go to the end of the file */}
      {[0, 1, 2].map((i) => {
        const t0 = B.newr + 0.35 + i * 0.18, o = on(t, t0, B.end + 0.75, 0.15);
        if (o <= 0) return null;
        const a = fly(t, t0, 0.6, [700, 330], [520 + i * 110, 440], 0), b = fly(t, B.end + i * 0.08, 0.65, [520 + i * 110, 440], [TILE(OLD + 1 + i * 2)[0], TILE(0)[1] + 10], 60);
        const at = t < B.end ? a : b;
        return <Abs key={i} x={at[0]} y={at[1]} w={96} h={46} style={{ borderRadius: 12, background: K.page, color: "#fff", fontFamily: MONO, fontSize: 23, fontWeight: 700, textAlign: "center", lineHeight: "46px", opacity: o, boxShadow: "0 18px 26px -10px rgba(33,96,232,.5)" }}>row</Abs>;
      })}
      {t > B.room ? <Badge x={450} y={500} show={pop(t, B.room, 0.35) * (1 - p(t, B.end + 0.2, 0.25))} bg={K.bad} icon="x" size={30}>no room</Badge> : null}
      {[0, 1, 2].map((i) => { const t0 = B.fill + i * 0.15, o = on(t, t0 - 0.1, t0 + 0.8, 0.12); if (o <= 0) return null; const at = fly(t, t0, 0.7, [700, 330], CELL(i * 3)); return <Abs key={i} x={at[0]} y={at[1]} w={80} h={50} style={{ borderRadius: 11, background: K.page, opacity: o, boxShadow: "0 18px 26px -10px rgba(33,96,232,.5)" }} />; })}
      {/* the index */}
      <Abs x={30} y={870} w={940} h={400} style={{ borderRadius: 32, background: K.soft, border: `${t > B.ix ? 4 : 3}px solid ${t > B.ix ? K.ink : K.line}`, opacity: p(t, B.ix - 0.5, 0.5) * (1 - (t > B.ix ? 0 : 0)), transform: `translateY(${(1 - p(t, B.ix - 0.5, 0.5)) * 50}px)` }}>
        <Abs x={30} y={20} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontSize: 31, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="index" size={36} />orders_pkey<span style={{ fontFamily: MONO, fontSize: 24, color: K.sub, fontWeight: 560, marginLeft: 8 }}>B-tree leaf pages</span></Abs>
      </Abs>
      {t > B.ix - 0.5 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: p(t, B.ix - 0.3, 0.5) }}>
        <Abs x={60} y={946} w={430} h={236} style={{ background: "#fff", borderRadius: 24, border: `${t > B.stays ? 5 : 3}px solid ${t > B.k367 ? K.page : K.line}` }}>
          <Txt x={22} y={14} size={28} weight={690}>leaf page 1</Txt>
          <Txt x={236} y={16} w={170} size={27} mono weight={720} color={t > B.k37 ? K.bad : K.page} align="right" o={p(t, B.k367 - 0.1)}>{`${kCount} keys`}</Txt>
          {Array.from({ length: 10 }, (_, i) => { const alive = i === 4 || t < B.k37 + i * 0.03; const o = alive ? 1 : 1 - p(t, B.k37 + i * 0.03, 0.3); return <Abs key={i} x={22 + (i % 5) * 80} y={70 + Math.floor(i / 5) * 76} w={68} h={62} style={{ borderRadius: 12, background: alive || o > 0.05 ? K.page : "transparent", border: alive ? "none" : `3px dashed ${K.faint}`, opacity: Math.max(o, alive ? 1 : 0.9), transform: `scale(${pop(t, B.ix + 0.2 + i * 0.04, 0.4)})` }}>{!alive && o < 0.05 ? null : null}</Abs>; })}
        </Abs>
        <Bar x={60} y={1196} w={430} h={44} parts={[[leafDens, K.page, t < B.k37 ? "90% full" : ""]]} />
        {t > B.k37 ? <Txt x={176} y={1202} size={24} weight={680} color={K.bad} o={p(t, B.k37 + 0.3)}>about 10% full</Txt> : null}
        {/* new leaf pages on the right */}
        {[0, 1, 2].map((j) => { const q = pop(t, B.right - 0.3 + j * 0.15, 0.45); return q > 0 ? <Abs key={j} x={530 + j * 140} y={946} w={124} h={236} style={{ background: "#fff", borderRadius: 20, border: `3px solid ${K.page}`, transform: `scale(${q})` }}>
          {[0, 1, 2, 3].map((k) => <Abs key={k} x={14} y={18 + k * 52} w={90} h={40} style={{ borderRadius: 10, background: K.page, opacity: p(t, B.right + j * 0.15 + k * 0.08, 0.3) }} />)}
        </Abs> : null; })}
        {t > B.right - 0.3 ? <Txt x={700} y={902} size={24} weight={650} color={K.page} o={p(t, B.right)}>new, higher keys</Txt> : null}
        {[0, 1, 2].map((j) => { const t0 = B.newk + j * 0.15, o = on(t, t0, t0 + 0.9, 0.12); if (o <= 0) return null; const at = fly(t, t0, 0.8, [300, 880], [544 + j * 140, 964], 40); return <Abs key={j} x={at[0]} y={at[1]} w={90} h={40} style={{ borderRadius: 10, background: K.page, color: "#fff", fontFamily: MONO, fontSize: 20, fontWeight: 700, textAlign: "center", lineHeight: "40px", opacity: o }}>{`key`}</Abs>; })}
      </Abs> : null}
      {t > B.empty ? <Badge x={530} y={1040} show={pop(t, B.empty, 0.4) * (1 - p(t, B.stays - 0.15, 0.3))} bg={K.ink} icon="broom" size={24}>freed only when empty</Badge> : null}
      {t > B.stays ? <Badge x={80} y={1128} show={pop(t, B.stays, 0.4)} bg={K.bad} icon="pen" size={26}>{t > B.waits ? "space waits" : "page stays"}</Badge> : null}
      {/* pull back: density, not size */}
      {t > B.dens ? <>
        <Badge x={760} y={763} show={pop(t, B.dens, 0.4)} bg={K.ok} icon="eye" size={30}>density</Badge>
        <Badge x={530} y={1196} show={pop(t, B.dens + 0.25, 0.4)} bg={K.ok} icon="eye" size={30}>density</Badge>
      </> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ", DP = "appdb(# ", DA = "appdb=*# ";
const D = {
  p2: l(15) - 0.15, p3: w(15, "VACUUM") - 0.35, p4: w(16, "doubled") - 0.75, p5: l(17) - 0.1, p6: l(18) - 0.15, p7: w(18, "first") - 0.5, p8: l(19) - 0.1,
};
const pages: TermPage[] = [
  { from: T.demo, to: D.p2, lines: [
    { t: l(14) + 0.2, pr: DB, s: "SELECT tuple_percent, free_percent", cps: 50 }, { t: l(14) + 1.0, pr: D2, s: "  FROM pgstattuple('orders');", cps: 50 },
    { t: w(14, "84%") - 0.5, k: "out", s: " tuple_percent | free_percent" }, { t: w(14, "84%") - 0.5, k: "out", s: "---------------+--------------" }, { t: w(14, "84%") - 0.4, k: "out", s: "         84.31 |         0.07" }, { t: w(14, "84%") - 0.4, k: "out", s: "(1 row)" },
    { t: w(14, "live") + 0.1, pr: DB, s: "SELECT avg_leaf_density", cps: 60 }, { t: w(14, "live") + 0.55, pr: D2, s: "  FROM pgstatindex('orders_pkey');", cps: 60 },
    { t: w(14, "90%") - 0.5, k: "out", s: " avg_leaf_density" }, { t: w(14, "90%") - 0.5, k: "out", s: "------------------" }, { t: w(14, "90%") - 0.4, k: "out", s: "            89.78" }, { t: w(14, "90%") - 0.4, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "84%") - 0.1, line: 4, col: 9, len: 5 }, { t: w(14, "90%") - 0.1, line: 10, col: 12, len: 5 }] },
  { from: D.p2, to: D.p3, lines: [
    { t: D.p2 + 0.05, k: "note", s: "-- session A, in a second psql" },
    { t: D.p2 + 0.25, pr: DB, s: "BEGIN ISOLATION LEVEL REPEATABLE READ;", cps: 80 }, { t: D.p2 + 0.85, k: "out", s: "BEGIN" },
    { t: w(15, "holds") - 0.35, pr: DA, s: "SELECT count(*) FROM orders;", cps: 80 }, { t: w(15, "snapshot") - 0.3, k: "out", s: " count" }, { t: w(15, "snapshot") - 0.3, k: "out", s: "--------" }, { t: w(15, "snapshot") - 0.2, k: "out", s: " 100000" }, { t: w(15, "snapshot") - 0.2, k: "out", s: "(1 row)" },
    { t: w(15, "We") - 0.25, k: "note", s: "-- session B" },
    { t: w(15, "delete") - 0.2, pr: DB, s: "DELETE FROM orders WHERE id % 10 <> 0;", cps: 90 }, { t: w(15, "rows") + 0.05, k: "out", s: "DELETE 90000" },
  ], marks: [{ t: w(15, "snapshot") - 0.05, line: 6, col: 1, len: 6, color: K.wal }, { t: w(15, "rows") + 0.1, line: 10, col: 0, len: 12, color: K.bad }] },
  { from: D.p3, to: D.p4, lines: [
    { t: D.p3 + 0.05, pr: DB, s: "VACUUM (VERBOSE) orders;", cps: 60 }, { t: w(15, "says") - 0.25, k: "note", s: "-- output trimmed and wrapped" },
    { t: w(15, "dead") - 0.35, k: "out", s: "tuples: 0 removed, 100000 remain," }, { t: w(15, "dead") - 0.3, k: "out", s: "  90000 are dead but not yet removable" },
    { t: l(16) - 0.15, pr: DB, s: "INSERT INTO orders", cps: 90 }, { t: l(16) + 0.15, pr: D2, s: "SELECT g, 'item ' || g, g % 10", cps: 110 }, { t: l(16) + 0.5, pr: D2, s: "FROM generate_series(100001, 190000) g;", cps: 110 },
    { t: l(16) + 1.05, k: "out", s: "INSERT 0 90000" },
  ], marks: [{ t: w(15, "dead") - 0.1, line: 3, col: 2, len: 36, color: K.bad }] },
  { from: D.p4, to: D.p5, lines: [
    { t: D.p4 + 0.05, pr: DB, s: "SELECT pg_size_pretty(", cps: 90 }, { t: D.p4 + 0.35, pr: DP, s: "  pg_relation_size('orders'));", cps: 110 },
    { t: w(16, "doubled") - 0.1, k: "out", s: " pg_size_pretty" }, { t: w(16, "doubled") - 0.1, k: "out", s: "----------------" }, { t: w(16, "doubled"), k: "out", s: " 9688 kB" }, { t: w(16, "doubled"), k: "out", s: "(1 row)" },
    { t: w(16, "and") - 0.15, pr: DB, s: "SELECT ctid FROM orders", cps: 90 }, { t: w(16, "and") + 0.2, pr: D2, s: " WHERE id = 100001;", cps: 90 },
    { t: w(16, "last") - 0.4, k: "out", s: "   ctid" }, { t: w(16, "last") - 0.4, k: "out", s: "-----------" }, { t: w(16, "last") - 0.3, k: "out", s: " (636,134)" }, { t: w(16, "last") - 0.3, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(16, "doubled") + 0.1, line: 4, col: 1, len: 7, color: K.bad }, { t: w(16, "last") - 0.1, line: 10, col: 1, len: 9 }] },
  { from: D.p5, to: D.p6, lines: [
    { t: D.p5 + 0.05, k: "note", s: "-- session A" },
    { t: w(17, "commits") - 0.45, pr: DA, s: "COMMIT;", cps: 30 }, { t: w(17, "commits") - 0.05, k: "out", s: "COMMIT" },
    { t: w(17, "VACUUM") - 0.25, pr: DB, s: "VACUUM (VERBOSE) orders;", cps: 70 },
    { t: w(17, "removes") + 0.2, k: "out", s: "tuples: 90000 removed, 100000 remain," }, { t: w(17, "removes") + 0.25, k: "out", s: "  0 are dead but not yet removable" },
    { t: w(17, "pgstattuple") - 0.45, pr: DB, s: "SELECT tuple_percent, free_percent", cps: 80 }, { t: w(17, "pgstattuple") + 0.05, pr: D2, s: "  FROM pgstattuple('orders');", cps: 80 },
    { t: w(17, "44%") - 0.55, k: "out", s: " tuple_percent | free_percent" }, { t: w(17, "44%") - 0.55, k: "out", s: "---------------+--------------" }, { t: w(17, "44%") - 0.45, k: "out", s: "         44.35 |        43.78" }, { t: w(17, "44%") - 0.45, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(17, "removes") + 0.3, line: 4, col: 8, len: 13, color: K.ok }, { t: w(17, "44%") - 0.1, line: 10, col: 9, len: 5 }, { t: w(17, "free") - 0.1, line: 10, col: 24, len: 5, color: K.ok }] },
  { from: D.p6, to: D.p7, lines: [
    { t: D.p6 + 0.05, pr: DB, s: "INSERT INTO orders", cps: 90 }, { t: D.p6 + 0.35, pr: D2, s: "SELECT g, 'item ' || g, g % 10", cps: 110 }, { t: D.p6 + 0.7, pr: D2, s: "FROM generate_series(190001, 280000) g;", cps: 110 },
    { t: D.p6 + 1.2, k: "out", s: "INSERT 0 90000" },
    { t: w(18, "size") - 0.2, pr: DB, s: "SELECT pg_size_pretty(", cps: 100 }, { t: w(18, "size") + 0.05, pr: DP, s: "  pg_relation_size('orders'));", cps: 110 },
    { t: w(18, "same") - 0.2, k: "out", s: " pg_size_pretty" }, { t: w(18, "same") - 0.2, k: "out", s: "----------------" }, { t: w(18, "same") - 0.1, k: "out", s: " 9688 kB" }, { t: w(18, "same") - 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(18, "same"), line: 8, col: 1, len: 7, color: K.ok }] },
  { from: D.p7, to: D.p8, lines: [
    { t: D.p7 + 0.05, pr: DB, s: "SELECT ctid FROM orders", cps: 90 }, { t: D.p7 + 0.4, pr: D2, s: " WHERE id = 190001;", cps: 90 },
    { t: w(18, "row") - 0.2, k: "out", s: " ctid" }, { t: w(18, "row") - 0.2, k: "out", s: "-------" }, { t: w(18, "row") - 0.1, k: "out", s: " (0,1)" }, { t: w(18, "row") - 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(18, "page") - 0.1, line: 4, col: 1, len: 5, color: K.ok }] },
  { from: D.p8, to: 999, lines: [
    { t: l(19) + 0.05, pr: DB, s: "SELECT live_items, free_size", cps: 80 }, { t: l(19) + 0.5, pr: D2, s: "  FROM bt_page_stats('orders_pkey', 1);", cps: 80 },
    { t: w(19, "37") - 0.45, k: "out", s: " live_items | free_size" }, { t: w(19, "37") - 0.45, k: "out", s: "------------+-----------" }, { t: w(19, "37") - 0.35, k: "out", s: "         37 |      7408" }, { t: w(19, "37") - 0.35, k: "out", s: "(1 row)" },
    { t: w(19, "keys") + 0.1, pr: DB, s: "SELECT avg_leaf_density", cps: 80 }, { t: w(19, "keys") + 0.5, pr: D2, s: "  FROM pgstatindex('orders_pkey');", cps: 80 },
    { t: w(19, "61%") - 0.45, k: "out", s: " avg_leaf_density" }, { t: w(19, "61%") - 0.45, k: "out", s: "------------------" }, { t: w(19, "61%") - 0.35, k: "out", s: "            61.18" }, { t: w(19, "61%") - 0.35, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(19, "37") - 0.05, line: 4, col: 9, len: 2, color: K.bad }, { t: w(19, "61%") - 0.05, line: 10, col: 12, len: 5, color: K.bad }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: w(14, "84%") - 0.3, x: 500, y: 448, s: 1.1, ry: 4 }, { t: D.p2 - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.p3 - 0.2, x: 500, y: 448, s: 1.09, ry: 4 },
  { t: D.p4 - 0.2, x: 500, y: 455, s: 1.05, ry: -4, rx: 2 }, { t: D.p5 - 0.2, x: 500, y: 450, s: 1.08, ry: 4 }, { t: D.p6 - 0.2, x: 500, y: 455, s: 1.05, ry: -4 },
  { t: D.p7 - 0.2, x: 500, y: 462, s: 1.08, ry: 3 }, { t: D.p8 - 0.2, x: 500, y: 455, s: 1.05, ry: -4, rx: 2 }, { t: w(19, "61%") - 0.4, x: 500, y: 465, s: 1.08, ry: 3 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const trimmed = (t > D.p3 && t < D.p4) || (t > D.p5 && t < D.p6);
  const info = (a: number, b2: number, ...cards: React.ReactNode[]) => (t > a - 0.1 && t < b2 ? <>{cards}</> : null);
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={trimmed ? "psql: PostgreSQL 18 (output trimmed)" : "psql: PostgreSQL 18, appdb"} pages={pages} />
      {info(T.demo, D.p2, <Info key="a" x={30} w={456} at={w(14, "84%") - 0.1} big="84.31" small="% of the table is live rows" tone={K.page} bg={K.pageBg} />, <Info key="b" x={514} w={456} at={w(14, "90%") - 0.1} big="89.78" small="% full: index leaf pages" tone={K.page} bg={K.pageBg} />)}
      {info(D.p2, D.p3, <Info key="c" x={30} w={456} at={w(15, "snapshot") - 0.1} big="100000" small="rows session A still sees" tone={K.wal} bg={K.walBg} />, <Info key="d" x={514} w={456} at={w(15, "rows") + 0.1} big="90000" small="rows deleted by session B" tone={K.bad} bg={K.badBg} />)}
      {info(D.p3, D.p4, <Info key="e" x={30} w={940} at={w(15, "dead") - 0.1} big="0 removed" small="the old snapshot may still need those rows" tone={K.bad} bg={K.badBg} />)}
      {info(D.p4, D.p5, <Info key="f" x={30} w={456} at={w(16, "doubled") + 0.05} big="9688 kB" small="table size, was 5096 kB" tone={K.bad} bg={K.badBg} />, <Info key="g" x={514} w={456} at={w(16, "last") - 0.1} big="(636,134)" small="page 636: the last old page" tone={K.page} bg={K.pageBg} />)}
      {info(D.p5, D.p6, <Info key="h" x={30} w={456} at={w(17, "44%") - 0.1} big="44.35" small="% live rows" tone={K.page} bg={K.pageBg} />, <Info key="i" x={514} w={456} at={w(17, "free") - 0.1} big="43.78" small="% free space, ready for reuse" tone={K.ok} bg={K.okBg} />)}
      {info(D.p6, D.p7, <Info key="j" x={30} w={940} at={w(18, "same")} big="9688 kB" small="90,000 more rows, and the file did not grow" tone={K.ok} bg={K.okBg} />)}
      {info(D.p7, D.p8, <Info key="k" x={30} w={940} at={w(18, "page") - 0.1} big="(0,1)" small="page 0, slot 1: free space reused" tone={K.ok} bg={K.okBg} />)}
      {info(D.p8, 999, <Info key="l" x={30} w={456} at={w(19, "37") - 0.05} big="37 keys" small="leaf page 1, it had 367" tone={K.bad} bg={K.badBg} />, <Info key="m" x={514} w={456} at={w(19, "61%") - 0.05} big="61.18" small="% full on average, was 89.78" tone={K.bad} bg={K.badBg} />)}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(20, "grew") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(20, "common") - 0.1} rightAt={w(20, "grew")}
    wrong={[{ s: "A bigger file means", at: w(20, "judging") - 0.1 }, { s: "a bloated table.", at: w(20, "file") }]}
    right={<>Look at <span style={{ color: K.page }}>density</span>{"\n"}instead.</>}
    lanes={[{ a: "file size", b: "5096 kB to 9688 kB", c: "it grew", tone: K.sub, at: w(20, "grew") + 0.3 }, { a: "density", b: "190,000 rows", c: "84% live", tone: K.ok, at: w(20, "holds") }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(21, "pgstattuple_approx") - 0.3, x: 500, y: 500, s: 1.07, ry: -3 }, { t: w(21, "fix") - 0.3, x: 500, y: 540, s: 1.06, ry: 3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const every = w(21, "every") - 0.2, ap = w(21, "pgstattuple_approx") - 0.2, fix = w(21, "fix") - 0.2, lo = w(21, "long") - 0.2;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={48} show={pop(t, l(21))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={74} weight={770} ls={-3.2} o={p(t, w(21, "pgstattuple") - 0.25)}>Measure, then fix</Txt>
        <Node x={56} y={260} w={404} h={206} icon="eye" title="pgstattuple" titleSize={31} sub="exact" show={p(t, w(21, "pgstattuple") - 0.1)} hot={on(t, w(21, "pgstattuple"), ap)} tone={K.page}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <Abs key={i} x={26 + i * 50} y={128} w={40} h={50} style={{ borderRadius: 9, background: t > every + i * 0.12 ? K.page : "#fff", border: `3px solid ${K.page}` }} />)}
        </Node>
        <Txt x={56} y={478} size={27} weight={640} color={K.sub} o={p(t, every)}>reads every page</Txt>
        <Node x={496} y={260} w={418} h={206} icon="eye" title="pgstattuple_approx" titleSize={31} sub="approximate" show={p(t, ap)} hot={on(t, ap + 0.1, fix)} tone={K.ok}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => { const read = i === 2 || i === 5; return <Abs key={i} x={26 + i * 52} y={128} w={40} h={50} style={{ borderRadius: 9, background: read && t > ap + 0.3 + i * 0.1 ? K.ok : "#fff", border: `3px ${read ? "solid" : "dashed"} ${read ? K.ok : K.faint}` }} />; })}
        </Node>
        <Txt x={496} y={478} w={420} size={27} weight={640} color={K.sub} lh={1.25} o={p(t, ap + 0.4)}>skips all-visible pages: cheaper</Txt>
        <Abs x={56} y={560} w={858} h={2} style={{ background: K.line, opacity: p(t, fix) }} />
        <Txt x={56} y={590} size={40} weight={740} o={p(t, fix)}>Then fix the cause:</Txt>
        <Abs x={56} y={660} w={858} h={250} style={{ background: K.term, borderRadius: 28, padding: "24px 32px", fontFamily: MONO, fontSize: 29, lineHeight: "50px", color: "#fff", whiteSpace: "pre", opacity: p(t, lo), transform: `translateY(${(1 - p(t, lo)) * 36}px)` }}>{"SELECT pid, state, "}<span style={{ background: t > lo + 0.5 ? K.wal : "transparent", borderRadius: 8, padding: "2px 6px" }}>xact_start</span>{"\n  FROM pg_stat_activity\n WHERE xact_start IS NOT NULL\n ORDER BY xact_start;"}</Abs>
        <Txt x={56} y={930} size={25} color={K.sub} o={p(t, lo + 0.8)}>pgstattuple needs superuser or pg_stat_scan_tables</Txt>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: w(23, "Measure") - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Bloat: density, not size" focusAt={w(23, "Measure") - 0.05} focus={[2, 3]}
    rows={[
      { at: w(22, "Dead") - 0.1, icon: "x", a: "Dead tuples wait for VACUUM", b: "until no snapshot needs them", tone: K.bad, bg: K.badBg },
      { at: w(22, "open") - 0.1, icon: "clock", a: "An open transaction blocks it", b: "new rows go to new pages", tone: K.wal, bg: K.walBg },
      { at: w(23, "Table") - 0.1, icon: "check", a: "Table free space is reused", b: "after VACUUM removes dead tuples", tone: K.ok, bg: K.okBg },
      { at: w(23, "Half") - 0.1, icon: "index", a: "Half-empty index pages stay", b: "only empty pages are freed", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={62} title={[{ s: "REINDEX:", at: w(24, "REINDEX") }, { s: "when and how", at: w(24, "when") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      {[0, 1].map((r) => <React.Fragment key={r}>
        <Txt x={60} y={362 + r * 116} size={25} weight={650} color={r ? K.ok : K.sub} o={p(t, w(24, "REINDEX") + r * 0.5)}>{r ? "rebuilt" : "now"}</Txt>
        {[0, 1, 2, 3].map((i) => { const q = pop(t, w(24, "REINDEX") + 0.2 + r * 0.5 + i * 0.1, 0.45); return q > 0 ? <Abs key={i} x={200 + i * 150} y={346 + r * 116} w={132} h={80} style={{ borderRadius: 16, border: `3px solid ${r ? K.ok : K.line}`, background: "#fff", overflow: "hidden", transform: `scale(${q})` }}><Abs x={0} y={0} w={r ? 126 : [16, 110, 20, 14][i]} h={74} style={{ background: K.page, opacity: 0.85 }} /></Abs> : null; })}
      </React.Fragment>)}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.3, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one") - 0.2, scene: "title", x: 280, y: 760, d: 0.9 }, { t: w(1, "density") - 0.3, scene: "title", x: 560, y: 760, d: 0.6 }, { t: w(1, "size") - 0.3, scene: "title", x: 860, y: 760, d: 0.6 },
  { t: T.board + 0.3, scene: "board", x: 600, y: 60 }, { t: B.rows - 0.3, scene: "board", x: 860, y: 60 }, { t: B.page - 0.4, scene: "board", x: 70, y: 150, d: 0.5, click: true }, { t: B.packed, scene: "board", x: 700, y: 640, d: 0.9 },
  { t: B.sA - 0.2, scene: "board", x: 300, y: 330 }, { t: B.snap - 0.2, scene: "board", x: 420, y: 360 }, { t: B.del - 0.5, scene: "board", x: 150, y: 540, d: 0.5, click: true }, { t: B.dead - 0.3, scene: "board", x: 840, y: 470 },
  { t: B.vac1 - 0.3, scene: "board", x: 120, y: 470 }, { t: B.none - 0.3, scene: "board", x: 520, y: 650 }, { t: B.read - 0.4, scene: "board", x: 300, y: 340 },
  { t: B.newr - 0.3, scene: "board", x: 800, y: 330, d: 0.5, click: true }, { t: B.room - 0.3, scene: "board", x: 600, y: 540 }, { t: B.end, scene: "board", x: 780, y: 150, d: 0.9 },
  { t: B.dbl - 0.3, scene: "board", x: 900, y: 60 }, { t: B.bloat - 0.3, scene: "board", x: 280, y: 230 },
  { t: B.com - 0.6, scene: "board", x: 260, y: 330, d: 0.5, click: true }, { t: B.vac2, scene: "board", x: 860, y: 640, d: 1.2 }, { t: B.freeS - 0.2, scene: "board", x: 780, y: 470 },
  { t: B.fill - 0.4, scene: "board", x: 800, y: 330 }, { t: B.grow - 0.3, scene: "board", x: 700, y: 230 },
  { t: B.ix - 0.2, scene: "board", x: 300, y: 900 }, { t: B.k367 - 0.3, scene: "board", x: 420, y: 980 }, { t: B.k37 - 0.2, scene: "board", x: 380, y: 1080, d: 0.6 },
  { t: B.empty - 0.2, scene: "board", x: 300, y: 1140 }, { t: B.stays - 0.3, scene: "board", x: 420, y: 1050 }, { t: B.newk - 0.3, scene: "board", x: 300, y: 900 }, { t: B.right - 0.2, scene: "board", x: 820, y: 1100, d: 0.9 }, { t: B.waits - 0.3, scene: "board", x: 420, y: 1050 },
  { t: B.back + 0.3, scene: "board", x: 760, y: 790 }, { t: B.dens + 0.4, scene: "board", x: 760, y: 1220, d: 0.8 },
  { t: T.demo + 0.4, scene: "demo", x: 860, y: 560 }, { t: w(14, "84%") - 0.5, scene: "demo", ...tp(4, 15), d: 0.5 }, { t: w(14, "90%") - 0.5, scene: "demo", ...tp(10, 18), d: 0.5 },
  { t: w(15, "snapshot") - 0.4, scene: "demo", ...tp(6, 8), d: 0.5 }, { t: w(15, "delete") - 0.3, scene: "demo", ...tp(9, 47), d: 0.5 }, { t: w(15, "dead") - 0.4, scene: "demo", ...tp(3, 39), d: 0.5 },
  { t: w(16, "doubled") - 0.3, scene: "demo", ...tp(4, 9), d: 0.5 }, { t: w(16, "last") - 0.4, scene: "demo", ...tp(10, 11), d: 0.5 },
  { t: w(17, "commits") - 0.7, scene: "demo", ...tp(1, 17), d: 0.4, click: true }, { t: w(17, "removes") + 0.1, scene: "demo", ...tp(4, 22), d: 0.5 }, { t: w(17, "44%") - 0.4, scene: "demo", ...tp(10, 15), d: 0.5 }, { t: w(17, "free") - 0.3, scene: "demo", ...tp(10, 30), d: 0.5 },
  { t: w(18, "same") - 0.3, scene: "demo", ...tp(8, 9), d: 0.5 }, { t: w(18, "page") - 0.4, scene: "demo", ...tp(4, 7), d: 0.5 },
  { t: w(19, "37") - 0.4, scene: "demo", ...tp(4, 12), d: 0.5 }, { t: w(19, "61%") - 0.4, scene: "demo", ...tp(10, 18), d: 0.5 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(20, "grew") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(20, "holds") - 0.2, scene: "myth", x: 890, y: 880 },
  { t: w(21, "pgstattuple") - 0.3, scene: "tip", x: 400, y: 400 }, { t: w(21, "pgstattuple_approx") - 0.3, scene: "tip", x: 860, y: 400 }, { t: w(21, "long") - 0.3, scene: "tip", x: 660, y: 720 },
  { t: w(22, "Dead") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(22, "open") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(23, "Table") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(23, "Half") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "Bloat" }, { t: l(2) - 0.2, name: "One page" }, { t: l(3) - 0.2, name: "An open transaction" }, { t: l(8) - 0.2, name: "Free space, reused" }, { t: l(10) - 0.2, name: "Index pages" },
  { t: l(13) - 0.2, name: "Density, not size" }, { t: T.demo, name: "Proof in psql" }, { t: l(17) - 0.15, name: "After A commits" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro, B.back), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "even") + 0.1 + i * 0.2), w(1, "page") - 0.3, w(1, "size") - 0.3, B.dead, B.none, B.room, B.bloat, B.freeS, B.k37, B.stays, B.dens, w(22, "Dead"), w(22, "open"), w(23, "Table"), w(23, "Half"), w(24, "send")),
  ...at("land", B.end + 0.65, B.fill + 0.7, B.right + 0.5),
  ...at("chime", B.grow, w(18, "slot")),
];

export const META: Meta = { ep: 61, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep061: React.FC = () => (
  <Studio ep={61} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
