// Episode 55: why VACUUM exists. The living diagram follows ONE row (orders, row 2, slot (0,2)) through its life:
// live, deleted (xmax 768 written, row stays), still seen by an older snapshot (MVCC), dead tuple, found and removed
// by VACUUM (table and index entries), slot marked free, and reused by a new row (100001, xmin 770). A lifecycle track
// under the page shows the state; the table file under it keeps its size (541 pages, 4328 kB), and the what-if shows
// bloat. Every value comes from the real PostgreSQL 18.7 test run. Then psql proof.
// Blue = the page and its rows, orange = transaction IDs (xmin, xmax), red = dead, green = free / reused / right.
// Every time comes from a spoken word: l(line) and w(line, "word").
import React from "react";
import words from "../../episodes/ep055/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 176.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(16) - 0.2, tip: l(17) - 0.2, recap: l(19) - 0.25, outro: l(21) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "row") - 0.2} cmd="DELETE FROM orders WHERE id = 2;"
    lines={[[{ s: "DELETE ", at: w(0, "DELETE"), tone: K.bad }, { s: "does not", at: w(0, "does") }], [{ s: "immediately remove", at: w(0, "immediately") }], [{ s: "a row from disk.", at: w(0, "row") }]]}
    parts={[{ icon: "file", name: "row", tone: K.page }, { icon: "pen", name: "xmax", tone: K.wal }, { icon: "x", name: "dead", tone: K.bad }, { icon: "broom", name: "VACUUM" }, { icon: "check", name: "reuse", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={55} phase="Vacuum & Maintenance" rollAt={w(1, "episode") - 0.1}
    title={["Why does", "VACUUM exist?"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "follow") - 0.1}
    stops={[{ icon: "x", name: "dead row", at: w(1, "deleted"), tone: K.bad }, { icon: "broom", name: "VACUUM", at: w(1, "VACUUM") }, { icon: "check", name: "new row", at: w(1, "new"), tone: K.ok }]} />
);

// ===== 3. The living diagram: one row, from live to reused =====
const RX = 60, RW = 880, RH = 70, ROW = (i: number) => 344 + i * 84; // page rows, i = 0..4 (lp 1..5)
const COL = { lp: 26, id: 118, xmin: 380, xmax: 540, st: 690 };
const B = {
  page: w(2, "orders") - 0.3, row2: w(2, "row") - 0.1, xmin: w(2, "xmin") - 0.1, x767: w(2, "767") - 0.1,
  del: w(3, "deletes") - 0.3, erase: w(3, "erase") - 0.1, writes: w(3, "writes"), x768: w(3, "768") - 0.1, xmax: w(3, "xmax") - 0.1,
  keep: w(4, "keep") - 0.1, earlier: w(4, "earlier") - 0.4, see: w(4, "see") - 0.1, mvcc: w(4, "MVCC") - 0.1, snap: w(4, "snapshot") - 0.1,
  once: w(5, "Once") - 0.1, dead: w(5, "dead") - 0.1, space: w(5, "space") - 0.1,
  vac: w(6, "VACUUM") - 0.15, goes: w(6, "goes"), finds: w(6, "finds") - 0.1,
  rem: w(7, "removes") - 0.1, idx: w(7, "indexes") - 0.1, marks: w(7, "marks"), free: w(7, "free") - 0.1,
  ins: w(8, "INSERT") - 0.2, test: w(8, "test"), n100k: w(8, "100001") - 0.1, land: w(8, "landed") - 0.1, slot: w(8, "slot") - 0.1,
  file: w(9, "file") - 0.3, shrink: w(9, "shrink") - 0.1, inside: w(9, "inside") - 0.1, same: w(9, "same") - 0.1,
  what: w(10, "What") - 0.1, never: w(10, "never") - 0.1, dmlD: w(10, "DELETE") - 0.1, dmlU: w(10, "UPDATE") - 0.1, grow: w(10, "growing") - 0.3, bloat: w(10, "bloat") - 0.1,
};
const LANDED = B.land + 0.85;
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 420, s: 1.02, rx: 4, ry: 6 },
  { t: T.board + 0.3, x: 500, y: 476, s: 1.05, ry: -2, d: 1.3 },
  { t: B.xmin - 0.4, x: 500, y: 462, s: 1.08, ry: 3 },
  { t: B.del - 0.3, x: 500, y: 410, s: 1.04, ry: -3 },
  { t: B.x768 - 0.5, x: 500, y: 450, s: 1.08, ry: 3 },
  { t: B.keep - 0.2, x: 500, y: 420, s: 1.02, ry: -2 },
  { t: B.once - 0.2, x: 500, y: 462, s: 1.08, ry: 3 },
  { t: B.dead - 0.4, x: 500, y: 462, s: 1.08, ry: -3 },
  { t: B.vac - 0.4, x: 500, y: 420, s: 1.02, ry: 2 },
  { t: B.finds - 0.4, x: 500, y: 462, s: 1.08, ry: -3 },
  { t: B.idx - 0.6, x: 500, y: 330, s: 1.08, ry: 3 },
  { t: B.marks - 0.4, x: 500, y: 462, s: 1.08, ry: -2 },
  { t: B.ins - 0.3, x: 500, y: 430, s: 1.02, ry: 3 },
  { t: B.land - 0.3, x: 500, y: 462, s: 1.08, ry: -3 },
  { t: B.file - 0.2, x: 500, y: 880, s: 1.02, ry: 2 },
  { t: B.what - 0.2, x: 500, y: 920, s: 0.98, ry: -3 },
  { t: B.grow - 0.4, x: 500, y: 640, s: 0.78, rx: 3, ry: 2, d: 1.2 },
];
const ROWS = [["1", "767"], ["2", "767"], ["3", "767"], ["4", "767"], ["5", "767"]];
const STAGES: [string, string, string][] = [["live", K.page, K.pageBg], ["deleted", K.wal, K.walBg], ["dead", K.bad, K.badBg], ["free", K.ok, K.okBg], ["reused", K.ok, K.okBg]];
const cell = (x: number, s: React.ReactNode, color: string, bg?: string, o = 1) => <span style={{ position: "absolute", left: x, top: 11, height: 48, lineHeight: "48px", padding: bg ? "0 12px" : 0, marginLeft: bg ? -12 : 0, borderRadius: 11, background: bg, color, opacity: o, whiteSpace: "nowrap" }}>{s}</span>;
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const pg = p(t, B.page, 0.6);
  // row 2's life
  const deleted = t > B.x768, isDead = t > B.dead, removed = p(t, B.rem, 0.7), isFree = t > B.free && t < LANDED, reused = t > LANDED;
  const stage = reused ? 4 : t > B.free ? 3 : isDead ? 2 : deleted ? 1 : 0;
  const seen = on(t, B.see, B.once + 0.4, 0.35);
  const scanY = mix(ROW(0) - 6, ROW(4) + RH - 10, io(t, B.goes, B.finds - B.goes));
  const scanO = on(t, B.goes - 0.1, B.finds + 0.25, 0.2);
  const found = on(t, B.finds, B.rem + 0.3, 0.2);
  // top row: who acts
  const s1 = on(t, B.del - 0.4, B.vac - 0.3, 0.4), s2 = on(t, B.earlier, B.once + 0.9, 0.4), vacO = on(t, B.vac - 0.15, B.ins - 0.25, 0.4), idxO = p(t, B.idx - 0.45, 0.5);
  const insO = on(t, B.ins - 0.2, LANDED + 0.6, 0.3), insAt = fly(t, B.land - 0.1, 0.95, [RX + 12, 40], [RX, ROW(1)], 0);
  // the file
  const fileO = p(t, B.file - 0.1, 0.5), extra = Math.floor(lin(t, B.dmlD, B.bloat + 0.6 - B.dmlD) * 16), bl = t > B.what;
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1200} />
      {/* top row: session 1 (DELETE), session 2 (older snapshot), then VACUUM and the index */}
      <Node x={30} y={30} w={455} h={140} icon="client" title="session 1" sub={t > B.x768 + 0.4 ? "xid 768: committed" : "DELETE ... id = 2"} show={s1} hot={on(t, B.del, B.xmax + 0.6)} tone={K.wal} />
      <Node x={515} y={30} w={455} h={140} icon="eye" title="session 2" sub={t > B.once + 0.1 ? "ended" : t > B.snap ? "reads its snapshot" : "started earlier"} show={s2} hot={on(t, B.see - 0.1, B.once)} tone={K.page} dim={p(t, B.once + 0.1, 0.4)} />
      <Node x={30} y={30} w={455} h={140} icon="broom" title="VACUUM" sub={t > B.free ? "space marked free" : t > B.rem ? "removing dead tuples" : t > B.finds ? "found 1 dead tuple" : "scanning pages ..."} show={vacO} hot={on(t, B.vac, B.free + 0.8)} tone={K.ok} />
      {idxO > 0.001 && t < B.ins - 0.2 + 0.4 ? <Node x={515} y={30} w={455} h={140} icon="index" title="index entries" show={idxO * on(t, B.idx - 1, B.ins - 0.2, 0.3)} hot={on(t, B.idx, B.marks)} tone={K.bad}>
        <Abs x={26} y={84} style={{ display: "flex", gap: 12 }}>{["1", "2", "3", "4", "5"].map((k, i) => { const me = i === 1, g = me ? 1 - p(t, B.idx + 0.5, 0.5) : 1; return <span key={k} style={{ width: 62, height: 40, lineHeight: "40px", textAlign: "center", borderRadius: 10, fontFamily: MONO, fontSize: 24, fontWeight: 650, background: me && t > B.idx ? K.bad : K.soft, color: me && t > B.idx ? "#fff" : K.ink, opacity: g, transform: `scale(${mix(0.4, 1, g)})` }}>{k}</span>; })}</Abs>
      </Node> : null}
      {/* DELETE packet */}
      {(() => { const q = on(t, B.del - 0.1, B.erase, 0.2), at = fly(t, B.del + 0.15, 0.8, [250, 120], [600, ROW(1) + 10], 40); return q > 0 ? <Abs x={at[0]} y={at[1]} h={50} style={{ background: K.bad, color: "#fff", borderRadius: 14, padding: "0 20px", lineHeight: "50px", fontFamily: MONO, fontSize: 26, fontWeight: 660, opacity: q }}>DELETE</Abs> : null; })()}
      {/* the page */}
      <Abs x={30} y={205} w={940} h={572} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}`, opacity: pg, transform: `translateY(${(1 - pg) * 50}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "18px 28px", fontFamily: SANS, fontSize: 33, fontWeight: 700, letterSpacing: -0.6 }}><Icon n="file" size={38} color={K.page} />orders, page 0</div>
        <Abs x={RX - 30} y={92} w={RW} style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, color: K.sub, height: 34 }}>
          {cell(COL.lp, "lp", K.sub)}{cell(COL.id, "id", K.sub)}{cell(COL.xmin, "xmin", t > B.xmin - 0.1 && t < l(3) ? K.wal : K.sub)}{cell(COL.xmax, "xmax", t > B.xmax - 0.1 && t < l(4) ? K.wal : K.sub)}
        </Abs>
      </Abs>
      {ROWS.map(([id, xmin], i) => {
        const me = i === 1, q = p(t, B.page + 0.35 + i * 0.08, 0.45), y = ROW(i);
        if (!me) return <Abs key={i} x={RX} y={y} w={RW} h={RH} style={{ background: "#fff", borderRadius: 16, border: `3px solid ${K.line}`, fontFamily: MONO, fontSize: 27, fontWeight: 600, color: K.ink, opacity: q * (t > B.row2 && t < B.vac ? 0.55 : 1) }}>
          {cell(COL.lp, i + 1, K.sub)}{cell(COL.id, id, K.ink)}{cell(COL.xmin, xmin, K.wal)}{cell(COL.xmax, "0", K.sub)}
        </Abs>;
        const bg = reused ? K.okBg : isFree ? "transparent" : isDead ? K.badBg : t > B.row2 ? K.pageBg : "#fff";
        const bd = reused ? K.ok : isFree ? K.ok : isDead ? K.bad : t > B.row2 ? K.page : K.line;
        const content = 1 - removed * (reused ? 0 : 1);
        return <Abs key={i} x={RX} y={y} w={RW} h={RH} style={{ background: bg, borderRadius: 16, border: `${isFree ? "3px dashed" : "4px solid"} ${bd}`, fontFamily: MONO, fontSize: 27, fontWeight: 650, color: K.ink, opacity: q, boxShadow: found > 0.05 ? `0 0 0 ${8 * found}px rgba(213,40,58,.18)` : "none" }}>
          {cell(COL.lp, "2", K.sub)}
          {reused ? <>
            {cell(COL.id, "100001", K.ok, undefined, p(t, LANDED - 0.2, 0.3))}{cell(COL.xmin, "770", K.wal, undefined, p(t, LANDED - 0.2, 0.3))}{cell(COL.xmax, "0", K.sub, undefined, p(t, LANDED - 0.2, 0.3))}
          </> : <span style={{ opacity: content }}>
            {cell(COL.id, "2", isDead ? K.bad : K.ink)}
            {cell(COL.xmin, "767", K.wal, t > B.x767 && t < l(3) ? K.walBg : undefined)}
            {cell(COL.xmax, deleted ? "768" : "0", deleted ? (isDead ? K.bad : "#fff") : K.sub, deleted && !isDead ? K.wal : undefined)}
          </span>}
          {isFree ? <span style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, lineHeight: "62px", textAlign: "center", fontFamily: SANS, fontSize: 27, fontWeight: 680, color: K.ok, opacity: p(t, B.free, 0.4) }}>free space</span> : null}
        </Abs>;
      })}
      {/* state badge on row 2 */}
      {(() => {
        const items: [number, number, string, string, string?][] = [
          [B.erase, B.keep, "not erased", K.wal], [B.dead, B.rem, "dead tuple", K.bad, "x"], [LANDED, T.demo + 1, "new row", K.ok, "check"],
        ];
        return items.map(([a, b, s, c, ic], i) => { const q = on(t, a, b, 0.3) * pop(t, a, 0.4); return q > 0.01 ? <Badge key={i} x={RX + COL.st} y={ROW(1) + 12} show={q} bg={c} icon={ic}>{s}</Badge> : null; });
      })()}
      {/* session 2 still sees row 2 */}
      {seen > 0.01 ? <>
        <Wire pts={[[742, 170], [742, 250], [850, 250], [850, ROW(1) - 4]]} draw={p(t, B.see - 0.2, 0.5) * seen} color={K.page} dashed w={5} arrow />
        <Badge x={RX + COL.st} y={ROW(1) + 12} show={seen * pop(t, B.see, 0.4)} bg="#fff" color={K.page} icon="eye">still visible</Badge>
        {t > B.mvcc ? <Badge x={560} y={236} show={pop(t, B.mvcc, 0.4) * seen} bg={K.page} size={27}>MVCC: snapshot</Badge> : null}
      </> : null}
      {/* takes space */}
      {on(t, B.space, B.vac, 0.3) > 0.01 ? <Badge x={RX + 300} y={ROW(1) + 82} show={on(t, B.space, B.vac, 0.3)} bg={K.badBg} color={K.bad} size={24}>still takes space in the page</Badge> : null}
      {/* VACUUM scan line */}
      {scanO > 0.01 ? <Abs x={RX - 16} y={scanY} w={RW + 32} h={6} style={{ background: K.ok, borderRadius: 4, opacity: scanO, boxShadow: "0 0 18px rgba(13,138,85,.6)" }} /> : null}
      {/* INSERT packet */}
      {insO > 0.01 && t < LANDED ? <Abs x={insAt[0]} y={insAt[1]} w={RW} h={RH} style={{ background: K.ok, color: "#fff", borderRadius: 16, fontFamily: MONO, fontSize: 27, fontWeight: 680, opacity: insO, boxShadow: "0 24px 30px -10px rgba(13,138,85,.45)", display: "flex", alignItems: "center", paddingLeft: 26 }}>
        INSERT &nbsp;100001
      </Abs> : null}
      {/* lifecycle track */}
      <Abs x={30} y={800} w={940} h={110} style={{ opacity: p(t, B.row2, 0.5) }}>
        <Txt x={6} y={0} size={24} weight={650} color={K.sub}>row 2, slot (0,2):</Txt>
        {STAGES.map(([s, c, bg], i) => { const act = i === stage, past = i < stage, x = i * 190; const q = pop(t, i === 0 ? B.row2 : [0, B.x768, B.dead, B.free, LANDED][i], 0.4); return <React.Fragment key={s}>
          {i ? <Wire pts={[[x - 22, 72], [x - 4, 72]]} draw={1} color={K.faint} w={4} /> : null}
          <Abs x={x} y={42} w={168} h={60} style={{ borderRadius: 99, background: act ? c : past ? bg : "#fff", border: `3px solid ${act || past ? c : K.line}`, color: act ? "#fff" : past ? c : K.faint, fontFamily: SANS, fontSize: 27, fontWeight: 700, textAlign: "center", lineHeight: "54px", transform: `scale(${act ? mix(1, 1.06, q) : 1})` }}>{s}</Abs>
        </React.Fragment>; })}
      </Abs>
      {/* the table file */}
      <Abs x={30} y={946} w={940} h={232} style={{ borderRadius: 30, border: `3px solid ${bl ? K.bad : K.line}`, background: "#fff", opacity: fileO, transform: `translateY(${(1 - fileO) * 40}px)` }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 31, fontWeight: 700 }}><Icon n="disk" size={36} />orders table file<span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 26, color: bl ? K.bad : K.page }}>{bl ? (t > B.grow ? "keeps growing" : "541 pages") : "541 pages, 4328 kB"}</span></div>
        {Array.from({ length: 20 }, (_, i) => <Abs key={i} x={26 + i * 44} y={92} w={36} h={44} style={{ borderRadius: 8, background: i === 0 ? K.pageBg : K.soft, border: `3px solid ${i === 0 ? K.page : K.line}` }} />)}
        {Array.from({ length: 20 }, (_, i) => i < extra ? <Abs key={i} x={26 + i * 44} y={148} w={36} h={44} style={{ borderRadius: 8, background: K.badBg, border: `3px solid ${K.bad}`, transform: `scale(${pop(t, B.dmlD + i * ((B.bloat + 0.6 - B.dmlD) / 16), 0.35)})` }} /> : null)}
        {t > B.same - 1.6 && t < B.what ? <Txt x={30} y={160} size={24} color={K.sub} o={p(t, B.same - 1.6, 0.4)}>same size: free space stays inside the table</Txt> : null}
      </Abs>
      {t > B.shrink ? <Badge x={640} y={1104} show={on(t, B.shrink, B.what, 0.3) * pop(t, B.shrink, 0.4)} bg={K.ok} icon="check">does not shrink</Badge> : null}
      {t > B.bloat ? <Badge x={700} y={1106} show={pop(t, B.bloat, 0.45)} bg={K.bad} icon="x" size={30}>bloat</Badge> : null}
      {t > B.what && t < B.bloat + 3 ? <Badge x={500} y={796} show={pop(t, B.what, 0.4)} bg={K.ink} icon="bolt">what if VACUUM never ran?</Badge> : null}
      {/* space stays inside the table: arrow from the free slot down to the file */}
      <Wire pts={[[RX + RW - 30, ROW(1) + RH / 2], [985, ROW(1) + RH / 2], [985, 1010], [966, 1010]]} draw={p(t, B.inside - 0.2, 0.9) * (1 - p(t, B.what, 0.3))} color={K.ok} dashed w={5} arrow />
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ", D3 = "appdb(# ";
const D = {
  mk: l(11) + 0.1, ins: w(11, "test") - 0.2, av: w(11, "autovacuum") - 0.1, del: w(11, "delete") - 0.4,
  pi: l(12) - 0.1, out: w(12, "still") - 0.3,
  d2: l(13) - 0.1, sq: w(13, "pg_stat_user_tables") - 0.5, sr: w(13, "50000") - 0.4,
  vac: w(14, "run") - 0.1, vr: w(14, "Dead") - 0.4,
  i2: l(15) - 0.1, sz: w(15, "size") - 0.6, cr: w(15, "100001") - 0.35,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(12) - 0.15, lines: [
    { t: D.mk - 0.2, k: "note", s: "-- test server, PostgreSQL 18" },
    { t: D.mk, pr: DB, s: "CREATE TABLE orders (id int, item text)", cps: 60 }, { t: D.mk + 0.75, pr: D2, s: "  WITH (autovacuum_enabled = off);", cps: 60 }, { t: D.mk + 1.4, k: "out", s: "CREATE TABLE" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders", cps: 60 }, { t: D.ins + 0.4, pr: D2, s: "  SELECT g, 'item ' || g", cps: 60 }, { t: D.ins + 0.9, pr: D2, s: "  FROM generate_series(1, 100000) g;", cps: 60 }, { t: D.ins + 1.6, k: "out", s: "INSERT 0 100000" },
    { t: D.del, pr: DB, s: "DELETE FROM orders WHERE id = 2;", cps: 60 }, { t: D.del + 0.7, k: "out", s: "DELETE 1" },
  ], marks: [{ t: D.av + 0.1, line: 2, col: 16, len: 24, color: "#3a4a63" }, { t: D.del + 0.6, line: 8, col: 8, len: 32, color: K.bad }] },
  { from: l(12) - 0.15, to: l(13) - 0.15, lines: [
    { t: D.pi, pr: DB, s: "SELECT lp, t_xmin, t_xmax", cps: 55 }, { t: D.pi + 0.5, pr: D2, s: "  FROM heap_page_items(", cps: 55 }, { t: D.pi + 0.95, pr: D3, s: "       get_raw_page('orders', 0))", cps: 55 }, { t: D.pi + 1.55, pr: D2, s: " LIMIT 3;", cps: 40 },
    { t: D.out, k: "out", s: " lp | t_xmin | t_xmax" }, { t: D.out, k: "out", s: "----+--------+--------" },
    { t: D.out + 0.1, k: "out", s: "  1 |    767 |      0" }, { t: D.out + 0.15, k: "out", s: "  2 |    767 |    768" }, { t: D.out + 0.2, k: "out", s: "  3 |    767 |      0" }, { t: D.out + 0.2, k: "out", s: "(3 rows)" },
  ], marks: [{ t: D.out + 0.25, line: 7, col: 0, len: 22, color: "#3a4a63" }, { t: w(12, "xmax") - 0.1, line: 7, col: 16, len: 6, color: K.wal }] },
  { from: l(13) - 0.15, to: l(14) - 0.1, lines: [
    { t: D.d2, pr: DB, s: "DELETE FROM orders WHERE id % 2 = 0;", cps: 60 }, { t: D.d2 + 0.8, k: "out", s: "DELETE 49999" },
    { t: D.sq, pr: DB, s: "SELECT n_dead_tup, pg_size_pretty(", cps: 60 }, { t: D.sq + 0.6, pr: D3, s: "         pg_relation_size(relid))", cps: 60 }, { t: D.sq + 1.1, pr: D2, s: "  FROM pg_stat_user_tables", cps: 60 }, { t: D.sq + 1.55, pr: D2, s: " WHERE relname = 'orders';", cps: 60 },
    { t: D.sr, k: "out", s: " n_dead_tup | pg_size_pretty" }, { t: D.sr, k: "out", s: "------------+----------------" }, { t: D.sr + 0.1, k: "out", s: "      50000 | 4328 kB" }, { t: D.sr + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(13, "50000") - 0.1, line: 8, col: 0, len: 11, color: K.bad }, { t: w(13, "size") - 0.1, line: 8, col: 13, len: 8, color: K.page }] },
  { from: l(14) - 0.1, to: l(15) - 0.15, lines: [
    { t: D.vac, pr: DB, s: "VACUUM orders;", cps: 30 }, { t: D.vac + 0.6, k: "out", s: "VACUUM" },
    { t: D.vac + 0.75, k: "note", s: "-- the same query as before" },
    { t: D.vr, k: "out", s: " n_dead_tup | pg_size_pretty" }, { t: D.vr, k: "out", s: "------------+----------------" }, { t: D.vr + 0.1, k: "out", s: "          0 | 4328 kB" }, { t: D.vr + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(14, "0") - 0.1, line: 5, col: 0, len: 11, color: K.ok }, { t: w(14, "size") - 0.1, line: 5, col: 13, len: 8, color: K.page }] },
  { from: l(15) - 0.15, to: 999, lines: [
    { t: D.i2, pr: DB, s: "INSERT INTO orders", cps: 60 }, { t: D.i2 + 0.4, pr: D2, s: "  SELECT g, 'item ' || g", cps: 60 }, { t: D.i2 + 0.85, pr: D2, s: "FROM generate_series(100001, 150000) g;", cps: 60 }, { t: D.i2 + 1.6, k: "out", s: "INSERT 0 50000" },
    { t: D.sz, pr: DB, s: "SELECT ctid, id, pg_size_pretty(", cps: 60 }, { t: D.sz + 0.55, pr: D3, s: "  pg_relation_size('orders'))", cps: 60 }, { t: D.sz + 1.05, pr: D2, s: "  FROM orders WHERE id = 100001;", cps: 60 },
    { t: D.cr, k: "out", s: " ctid  |   id   | pg_size_pretty" }, { t: D.cr, k: "out", s: "-------+--------+----------------" }, { t: D.cr + 0.1, k: "out", s: " (0,2) | 100001 | 4328 kB" }, { t: D.cr + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(15, "100001") + 0.2, line: 9, col: 9, len: 6, color: K.ok }, { t: w(15, "page") - 0.1, line: 9, col: 0, len: 7, color: K.ok }, { t: w(15, "size") + 1.6, line: 9, col: 17, len: 8, color: K.page }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 470, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 470, s: 1.06, ry: 2, d: 2 },
  { t: D.del - 0.3, x: 500, y: 462, s: 1.09, ry: 4 }, { t: l(12) - 0.3, x: 500, y: 470, s: 1.05, ry: -4 }, { t: D.out, x: 500, y: 462, s: 1.1, ry: 3 },
  { t: l(13) - 0.3, x: 500, y: 470, s: 1.05, ry: -4 }, { t: D.sr - 0.3, x: 500, y: 480, s: 1.08, ry: 3, rx: 2 }, { t: l(14) - 0.3, x: 500, y: 470, s: 1.05, ry: 5 },
  { t: D.vr, x: 500, y: 480, s: 1.08, ry: -3 }, { t: l(15) - 0.3, x: 500, y: 470, s: 1.05, ry: -5, rx: 2 }, { t: D.cr - 0.2, x: 500, y: 480, s: 1.08, ry: 3 },
];
const Where: React.FC = () => {
  const t = useT(), a = T.demo + 0.6;
  const gone = D.del + 0.7, vacd = D.vac + 0.6, back = D.i2 + 1.6;
  const slot: TileState = t < gone ? { s: "row 2", st: "ok", at: D.ins + 1.6 } : t < vacd ? { s: "row 2 dead", st: "bad", at: gone } : t < back ? { s: "free", st: "no", at: vacd } : { s: "row 100001", st: "ok", at: D.cr + 0.15 };
  const dead: TileState = t < D.sr + 0.1 ? { s: "", st: "idle", at: a } : t < D.vr + 0.1 ? { s: "50000", st: "bad", at: D.sr + 0.1 } : { s: "0", st: "ok", at: D.vr + 0.1 };
  const size: TileState = t < D.sr + 0.1 ? { s: "", st: "idle", at: a } : { s: "4328 kB", st: "no", at: D.sr + 0.15 };
  return <StateTiles from={a} question="What does the table look like now?"
    tiles={[{ icon: "file", name: "Slot (0,2)", tone: K.page, now: slot }, { icon: "x", name: "Dead rows", tone: K.bad, now: dead }, { icon: "disk", name: "File size", tone: K.page, now: size }]}
    flows={[{ on: on(t, D.vac + 0.2, D.vr + 1.6), draw: p(t, D.vac + 0.2, 0.6), from: 1, to: 0, tone: K.ok, label: "VACUUM" }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      <Where />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(16, "Plain") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(16, "common") - 0.1} rightAt={w(16, "Plain")}
    wrong={[{ s: "VACUUM gives disk", at: w(16, "VACUUM", 0) - 0.2 }, { s: "space back to the OS.", at: w(16, "back") - 0.2 }]}
    right={<>Plain VACUUM keeps it{"\n"}<span style={{ color: K.ink }}>for reuse.</span></>}
    lanes={[{ a: "dead tuple", b: "space marked free", c: "reused by the table", tone: K.ok, at: w(16, "reuse") }, { a: "last pages", b: "only if fully empty", c: "can be cut off", tone: K.page, at: w(16, "end") - 0.2 }]} />
);

// ===== 6. DBA takeaway =====
const BX = 1120;
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(17, "VERBOSE") - 0.3, x: 500, y: 560, s: 1.08, ry: -3 }, { t: l(18) - 0.2, x: BX + 500, y: 490, s: 1.05, ry: 3, d: 1.2 }, { t: w(18, "short") - 0.6, x: BX + 500, y: 520, s: 1.08, ry: -4 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const open = w(17, "open") - 0.2, hold = w(17, "holds") - 0.1, vb = w(17, "VERBOSE") - 0.2, dd = w(17, "dead") - 0.1;
  const find = w(18, "find") - 0.2, act = w(18, "pg_stat_activity") - 0.3, short = w(18, "short") - 0.15;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={48} show={pop(t, l(17))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={70} weight={770} ls={-3} o={p(t, open - 0.3)}>An open transaction</Txt>
        <Txt x={56} y={214} size={70} weight={770} ls={-3} color={K.bad} o={p(t, hold)}>holds back cleanup</Txt>
        <Node x={56} y={340} w={380} h={140} icon="clock" title="session 1" sub="BEGIN; ... still open" show={p(t, open)} hot={t > open + 0.3 ? 1 : 0} tone={K.wal} />
        <Wire pts={[[436, 410], [540, 410]]} draw={p(t, hold, 0.5)} color={K.bad} w={5} arrow />
        <Abs x={556} y={340} w={330} h={140} style={{ borderRadius: 26, background: "#fff", border: `3px solid ${t > hold ? K.bad : K.line}`, opacity: p(t, open + 0.2), padding: "18px 0 0 22px" }}>
          {[0, 1, 2].map((i) => <Abs key={i} x={22 + i * 100} y={22} w={84} h={52} style={{ borderRadius: 12, background: K.badBg, border: `3px solid ${K.bad}` }} />)}
          <Txt x={22} y={88} size={25} weight={650} color={K.bad}>dead, kept</Txt>
        </Abs>
        <Abs x={56} y={530} w={830} h={400} style={{ background: K.term, borderRadius: 28, padding: "26px 30px", fontFamily: MONO, fontSize: 27, lineHeight: "48px", color: "#c9d2de", whiteSpace: "pre", opacity: p(t, vb - 0.2), transform: `translateY(${(1 - p(t, vb - 0.2)) * 36}px)` }}>
          <span style={{ color: "#7f8b9b" }}>{"-- session 1 still open\n"}</span><span style={{ color: "#7f8b9b" }}>appdb=# </span><span style={{ color: "#fff" }}>VACUUM (VERBOSE) orders;</span>{"\nINFO:  vacuuming \"appdb.public.orders\"\n"}<span style={{ color: "#7f8b9b" }}>{"-- output trimmed and wrapped\n"}</span>{"tuples: 0 removed, 100000 remain,\n"}<span style={{ background: t > dd ? K.bad : "transparent", color: "#fff", borderRadius: 8, padding: "2px 6px" }}>{"50000 are dead but not yet removable"}</span>
        </Abs>
      </Card>
      <Card x={BX + 30} y={0} w={940} h={860}>
        <Txt x={56} y={56} size={72} weight={770} ls={-3} o={p(t, find)}>Find old transactions</Txt>
        <Abs x={56} y={190} w={830} h={290} style={{ background: K.term, borderRadius: 28, padding: "26px 30px", fontFamily: MONO, fontSize: 29, lineHeight: "50px", color: "#fff", whiteSpace: "pre", opacity: p(t, act - 0.2), transform: `translateY(${(1 - p(t, act - 0.2)) * 36}px)` }}>
          {"SELECT pid, state,\n       "}<span style={{ background: t > act + 0.6 ? K.wal : "transparent", borderRadius: 8, padding: "2px 6px" }}>now() - xact_start</span>{" AS age\n  FROM pg_stat_activity\n WHERE xact_start IS NOT NULL\n ORDER BY age DESC;"}
        </Abs>
        <Txt x={56} y={515} size={29} color={K.sub} w={830} lh={1.3} o={p(t, act + 0.6)}>The oldest open transactions come first. A common practice: check them before blaming VACUUM.</Txt>
        <Abs x={56} y={640} w={830} h={170} style={{ borderRadius: 32, background: K.okBg, opacity: p(t, short), transform: `translateY(${(1 - p(t, short)) * 30}px)`, display: "flex", alignItems: "center", gap: 24, padding: "0 36px", fontFamily: SANS, fontSize: 56, fontWeight: 750, letterSpacing: -2, color: K.ok }}><Icon n="check" size={70} color={K.ok} sw={2.8} />Keep transactions short</Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(20) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Why VACUUM exists" focusAt={w(20, "file") - 0.1} focus={[2, 3]}
    rows={[
      { at: w(19, "DELETE") - 0.1, icon: "pen", a: "DELETE keeps the old row", b: "xmax is set, the row stays", tone: K.wal, bg: K.walBg },
      { at: w(19, "because") - 0.1, icon: "eye", a: "Older snapshots may need it", b: "that is MVCC", tone: K.page, bg: K.pageBg },
      { at: w(20, "removes") - 0.1, icon: "broom", a: "VACUUM removes dead tuples", b: "in the table and its indexes", tone: K.ok, bg: K.okBg },
      { at: w(20, "marks") - 0.1, icon: "disk", a: "Space is reused", b: "the file keeps its size", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  const a = w(21, "VACUUM", 0), b = w(21, "FULL");
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={56} title={[{ s: "VACUUM versus", at: a }, { s: "VACUUM FULL", at: b }]} followAt={w(21, "Follow") + 0.1} sendAt={w(21, "send")}>
      {[["VACUUM", 14, a], ["VACUUM FULL", 8, b]].map(([n, k, at], r) => { const q = p(t, (at as number) + 0.1, 0.6); return <React.Fragment key={r}>
        <Txt x={60} y={366 + r * 120} size={28} mono weight={700} o={q} color={r ? K.page : K.ok}>{n as string}</Txt>
        {Array.from({ length: k as number }, (_, i) => <Abs key={i} x={330 + i * 40} y={360 + r * 120} w={32} h={48} style={{ borderRadius: 8, background: r ? K.pageBg : K.okBg, border: `3px solid ${r ? K.page : K.ok}`, opacity: q, transform: `scale(${pop(t, (at as number) + 0.1 + i * 0.04, 0.4)})` }} />)}
      </React.Fragment>; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const r2 = (dx: number) => ({ x: RX + dx, y: ROW(1) + 40 });
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "deleted"), scene: "title", x: 220, y: 815, d: 0.8 }, { t: w(1, "new") - 0.3, scene: "title", x: 790, y: 815, d: 1 },
  { t: T.board + 0.3, scene: "board", x: 400, y: 250 }, { t: B.row2 - 0.3, scene: "board", ...r2(140), d: 0.6 }, { t: B.x767 - 0.3, scene: "board", ...r2(COL.xmin + 30) },
  { t: B.del - 0.2, scene: "board", x: 300, y: 120 }, { t: B.x768 - 0.3, scene: "board", ...r2(COL.xmax + 30), d: 0.6 }, { t: B.earlier - 0.1, scene: "board", x: 760, y: 120 },
  { t: B.see - 0.2, scene: "board", x: 860, y: 300 }, { t: B.dead - 0.4, scene: "board", ...r2(120), d: 0.6 }, { t: B.space - 0.3, scene: "board", ...r2(500) },
  { t: B.vac - 0.3, scene: "board", x: 300, y: 110, d: 0.6, click: true }, { t: B.finds - 0.3, scene: "board", ...r2(100) }, { t: B.idx - 0.4, scene: "board", x: 640, y: 135 },
  { t: B.free - 0.4, scene: "board", ...r2(460) }, { t: B.ins - 0.2, scene: "board", x: 420, y: 140 }, { t: B.land, scene: "board", ...r2(200), d: 0.95 },
  { t: B.file - 0.1, scene: "board", x: 820, y: 990 }, { t: B.inside, scene: "board", x: 960, y: 700 }, { t: B.what - 0.2, scene: "board", x: 300, y: 1080 }, { t: B.bloat - 0.4, scene: "board", x: 760, y: 1130 },
  { t: D.mk - 0.4, scene: "demo", x: 860, y: 560 }, { t: D.av - 0.3, scene: "demo", ...tp(2, 30) }, { t: D.del, scene: "demo", ...tp(8, 38) },
  { t: w(12, "xmax") - 0.4, scene: "demo", ...tp(7, 20), d: 0.6 }, { t: w(13, "50000") - 0.5, scene: "demo", ...tp(8, 6), d: 0.6 }, { t: w(13, "size") - 0.4, scene: "demo", ...tp(8, 18) },
  { t: w(14, "0") - 0.5, scene: "demo", ...tp(5, 9), d: 0.5 }, { t: w(14, "same") - 0.3, scene: "demo", x: 820, y: 860 },
  { t: w(15, "100001") - 0.2, scene: "demo", ...tp(9, 12), d: 0.6 }, { t: w(15, "slot") - 0.3, scene: "demo", x: 200, y: 860 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(16, "Plain") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(16, "end") - 0.4, scene: "myth", x: 890, y: 880 },
  { t: w(17, "open") - 0.3, scene: "tip", x: 380, y: 430 }, { t: w(17, "holds"), scene: "tip", x: 820, y: 430 }, { t: w(17, "dead") - 0.5, scene: "tip", x: 720, y: 900, d: 0.6 },
  { t: l(18) + 0.2, scene: "tip", x: BX + 500, y: 330, d: 1 }, { t: w(18, "pg_stat_activity") + 0.2, scene: "tip", x: BX + 560, y: 290 }, { t: w(18, "short") - 0.4, scene: "tip", x: BX + 850, y: 740 },
  { t: w(19, "DELETE") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(19, "because") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(20, "removes") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(20, "marks") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(21, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(21, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One deleted row" }, { t: l(3) - 0.2, name: "DELETE writes xmax" }, { t: l(5) - 0.2, name: "Dead tuple" }, { t: l(6) - 0.2, name: "VACUUM" }, { t: l(9) - 0.2, name: "Space and bloat" },
  { t: T.demo, name: "Proof in psql" }, { t: l(13) - 0.15, name: "50,000 dead rows" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, l(18) - 0.2, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "row") - 0.1 + i * 0.2), w(1, "deleted") - 0.3, w(1, "new") - 0.3, B.x768, B.see, B.dead, B.finds, B.idx, B.free, w(19, "DELETE"), w(19, "because"), w(20, "removes"), w(20, "marks"), w(21, "send")),
  ...at("land", B.del + 0.95, LANDED, D.sr + 0.1, D.vr + 0.1),
  ...at("chime", B.free + 0.3, D.cr + 0.15),
];

export const META: Meta = { ep: 55, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep055: React.FC = () => (
  <Studio ep={55} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
