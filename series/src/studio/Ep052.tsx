// Episode 52: the free space map and the visibility map. The living diagram follows ONE page (page 50 of a
// 100-page table) through a 10 x 10 grid of heap pages, with the two maps drawn as matching 10 x 10 grids
// below it: a DELETE clears its all-visible bit, VACUUM skips the all-visible pages, cleans page 50, records
// its free space and sets the bit again, an INSERT asks the FSM and lands on page 50 (clearing the bit), and
// an index-only scan reads the VM to decide whether it must visit the heap. Then psql proof on PostgreSQL 18.
// Blue = heap pages and rows, orange = free space map, green = all-visible bit set, red = dead rows / bit cleared.
// Every time comes from a spoken word: l(line) and w(line, "word"), see kit.tsx.
import React from "react";
import words from "../../episodes/ep052/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fit, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 178.4;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(13) - 0.25, myth: l(18) - 0.2, tip: l(19) - 0.2, recap: l(20) - 0.25, outro: l(22) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "PostgreSQL") - 0.2} cmd="VACUUM (VERBOSE) orders;"
    lines={[[{ s: "Two ", at: w(0, "Two") }, { s: "hidden", at: w(0, "hidden") }], [{ s: "maps", at: w(0, "maps"), tone: K.wal }, { s: " that help", at: w(0, "that") }], [{ s: "PostgreSQL", at: w(0, "PostgreSQL") }], [{ s: "work ", at: w(0, "work") }, { s: "efficiently.", at: w(0, "efficiently") - 0.6 }]]}
    parts={[{ icon: "db", name: "table", tone: K.page }, { icon: "map", name: "free space", tone: K.wal }, { icon: "eye", name: "visibility", tone: K.ok }, { icon: "index", name: "index" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={52} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Free Space Map and", "Visibility Map"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "reads") - 0.1}
    stops={[{ icon: "db", name: "table", at: w(1, "table"), tone: K.page }, { icon: "map", name: "FSM", at: w(1, "two"), tone: K.wal }, { icon: "eye", name: "VM", at: w(1, "maps"), tone: K.ok }]} />
);

// ===== 3. The living diagram: 100 heap pages, the FSM and the VM =====
const HS = 58, HSTEP = 64, hx = (c: number) => 200 + c * HSTEP, hy = (r: number) => 150 + r * HSTEP;
const MS = 34, MSTEP = 40, MY = 940, fx = (c: number) => 90 + c * MSTEP, vx = (c: number) => 560 + c * MSTEP, my = (r: number) => MY + r * MSTEP;
const rc = (pg: number) => [pg % 10, Math.floor(pg / 10)] as const;
const hc = (pg: number): [number, number] => [hx(rc(pg)[0]) + HS / 2, hy(rc(pg)[1]) + HS / 2];
const fc = (pg: number): [number, number] => [fx(rc(pg)[0]) + MS / 2, my(rc(pg)[1]) + MS / 2];
const vc = (pg: number): [number, number] => [vx(rc(pg)[0]) + MS / 2, my(rc(pg)[1]) + MS / 2];
const B = {
  orders: w(2, "orders") - 0.2, hundred: w(2, "100") - 0.15, kb: w(2, "8") - 0.1, files: w(2, "companion") - 0.3,
  fsm: w(3, "free") - 0.1, byte: w(3, "byte") - 0.1, room: w(3, "room") - 0.1,
  vm: w(4, "visibility") - 0.1, bits: w(4, "bits") - 0.1, first: w(4, "first") - 0.1, allvis: w(4, "all-visible") - 0.05, clean: w(4, "clean") - 0.1,
  frozen: w(5, "all-frozen") - 0.1, every: w(5, "every") - 0.1, none: w(5, "none") - 0.1,
  del: w(6, "delete") - 0.15, sit: w(6, "sit") - 0.1, p50: w(6, "50") - 0.1, p51: w(6, "51") - 0.1, lose: w(6, "lose") - 0.1,
  vac: w(7, "VACUUM") - 0.15, reads: w(7, "reads") - 0.1, skip: w(7, "skip") - 0.1,
  cleans: w(8, "cleans") - 0.1, rec: w(8, "records") - 0.1, sets: w(8, "sets") - 0.1,
  ins: w(9, "INSERT") - 0.15, row: w(9, "new") - 0.2, asks: w(9, "asks") - 0.05, which: w(9, "which") - 0.1,
  points: w(10, "points") - 0.1, lands: w(10, "lands") - 0.35, cleared: w(10, "cleared") - 0.1,
  ios: w(11, "index-only") - 0.2, entry: w(11, "entry") - 0.3, checks: w(11, "checks") - 0.1,
  set: w(12, "Bit", 0) - 0.05, straight: w(12, "straight") - 0.1, notset: w(12, "Bit", 1) - 0.05, visit: w(12, "visit") - 0.15,
};
const FULL = { x: 500, y: 625, s: 0.78 };
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 420, s: 1.02, rx: 4, ry: 6 },
  { t: T.board + 0.4, x: 500, y: 430, s: 1.08, ry: -2, d: 1.4 },
  { t: B.files - 0.3, ...FULL, ry: 3 },
  { t: l(3) - 0.2, x: 290, y: 1110, s: 1.45, ry: -3 },
  { t: l(4) - 0.25, x: 740, y: 1110, s: 1.45, ry: 3 },
  { t: B.del - 0.3, x: 520, y: 430, s: 1.12, ry: -3 },
  { t: B.lose - 0.6, x: 500, y: 800, s: 1.0, ry: 2 },
  { t: B.reads - 0.35, x: 740, y: 1110, s: 1.3, ry: -2 },
  { t: B.skip - 0.4, x: 500, y: 470, s: 1.1, ry: 3 },
  { t: B.cleans - 0.35, x: 520, y: 430, s: 1.12, ry: -3 },
  { t: B.rec - 0.45, x: 290, y: 1110, s: 1.45, ry: 2 },
  { t: B.sets - 0.45, x: 740, y: 1110, s: 1.45, ry: -2 },
  { t: l(9) - 0.25, x: 560, y: 360, s: 1.12, ry: 3 },
  { t: B.asks - 0.35, x: 500, y: 760, s: 0.86, ry: -2 },
  { t: B.points - 0.35, x: 320, y: 820, s: 1.0, ry: 3 },
  { t: B.cleared - 0.5, x: 560, y: 820, s: 1.0, ry: -3 },
  { t: l(11) - 0.3, ...FULL, ry: 2, rx: 3 },
  { t: B.notset - 0.3, x: 500, y: 640, s: 0.8, ry: -3, rx: 2 },
];
// what each heap page holds, as fractions of the page: live rows (blue) and dead rows (red)
const DEAD = 100 / 185, LEFT = 85 / 185;
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const headQ = p(t, B.orders, 0.5), idxQ = p(t, B.ios, 0.5);
  const delAt = (pg: number) => (pg === 50 ? B.p50 : B.p51), landed = B.lands + 0.9;
  const pageState = (pg: number) => {
    if (pg !== 50 && pg !== 51) return { live: 1, dead: 0 };
    if (t < delAt(pg)) return { live: 1, dead: 0 };
    const c = io(t, B.cleans + (pg - 50) * 0.2, 0.6);
    return { live: LEFT + (pg === 50 && t > landed ? 1 / 185 : 0), dead: DEAD * (1 - c) };
  };
  const vis = (pg: number) => {
    if (t < B.allvis + (pg % 10) * 0.03 + Math.floor(pg / 10) * 0.06) return false;
    if (pg === 50) return !(t > B.lose && t < B.sets) && !(t > B.cleared);
    if (pg === 51) return !(t > B.lose + 0.15 && t < B.sets + 0.15);
    return true;
  };
  const freeOf = (pg: number) => (t > B.rec + (pg - 50) * 0.2 ? (pg === 50 ? 4416 : pg === 51 ? 4000 : 0) : 0);
  // VACUUM: reads the VM row by row, then passes over the heap; skips all-visible pages
  const vmRead = t > B.reads && t < B.skip ? Math.floor(lin(t, B.reads, B.skip - B.reads - 0.2) * 10) : -1;
  const sweep = t > B.skip && t < B.cleans + 0.6 ? Math.min(9, Math.floor((t - B.skip) / 0.24)) : -1;
  const scanned = (pg: number) => pg === 50 || pg === 51 || pg === 99;
  // index-only scan: checks VM row by row
  const ioRow = t > B.checks && t < l(12) + 0.4 ? Math.min(9, Math.floor((t - B.checks) / 0.2)) : -1;
  const chip = t < B.del - 0.2 ? null : t < B.vac - 0.2 ? { s: "DELETE 200 rows", bg: K.bad, a: B.del } : t < B.ins - 0.2 ? { s: "VACUUM orders", bg: K.ink, a: B.vac } : t < B.ios - 0.2 ? { s: "INSERT 'lamp'", bg: K.page, a: B.ins } : null;
  const fsmPoint = on(t, B.which, B.lands + 0.5, 0.25), tokQ = p(t, B.row, 0.4);
  const tok = fly(t, B.lands, 0.9, [850, 152], [hc(50)[0] - 50, hc(50)[1] - 22], -120);
  const ask = fly(t, B.asks, 0.9, [870, 200], [270, 1120], 0), askQ = on(t, B.asks - 0.05, B.which + 0.3, 0.2);
  const fsmScan = t > B.which && t < B.points ? Math.floor(lin(t, B.which, B.points - B.which) * 6) * 10 : -1;
  const hot50 = Math.max(on(t, B.p50 - 0.1, B.lose + 1.2), on(t, B.cleans - 0.2, B.cleans + 1.2), on(t, B.points, B.cleared + 1.2), on(t, B.visit - 0.2, T.demo));
  const toHeap = (draw: number, color: string, from: [number, number], fromEdge: number): [number, number][] => [[fromEdge, from[1]], [fromEdge === fx(0) ? 26 : fromEdge - 24, from[1]], [fromEdge === fx(0) ? 26 : fromEdge - 24, 812], [174, 812], [174, hc(50)[1]], [hx(0) - 4, hc(50)[1]]];
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1380} />
      {/* ---- top band: the table, later the index ---- */}
      <Abs x={44} y={48} h={70} style={{ display: "flex", alignItems: "center", gap: 14, opacity: headQ * (1 - idxQ), fontFamily: SANS, fontSize: 38, fontWeight: 720, letterSpacing: -0.8, whiteSpace: "nowrap" }}>
        <Icon n="db" size={42} color={K.page} />orders
        <span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: K.page, background: K.pageBg, borderRadius: 12, padding: "5px 14px", opacity: p(t, B.hundred, 0.4) }}>100 pages{t > B.kb ? " × 8 kB" : ""}</span>
      </Abs>
      {chip ? <Abs x={600} y={50} w={360} h={66} style={{ borderRadius: 18, background: chip.bg, color: "#fff", fontFamily: MONO, fontSize: 27, fontWeight: 680, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", opacity: pop(t, chip.a - 0.1, 0.4), transform: `scale(${mix(0.8, 1, pop(t, chip.a - 0.1, 0.4))})` }}>{chip.s}</Abs> : null}
      {idxQ > 0 ? <Abs x={40} y={44} w={920} h={80} style={{ borderRadius: 20, background: K.term, opacity: idxQ, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", fontFamily: MONO, fontSize: 27, fontWeight: 650, color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>
        <Icon n="index" size={34} color="#fff" />Index Only Scan<span style={{ color: "#8b96a5" }}>orders_pkey</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 7 }}>{Array.from({ length: 9 }, (_, i) => { const lit = t > B.entry + i * 0.12; return <span key={i} style={{ width: 30, height: 34, borderRadius: 7, background: lit ? "#ffffff" : "#3a434f" }} />; })}</span>
      </Abs> : null}
      {/* ---- heap pages ---- */}
      {Array.from({ length: 10 }, (_, r) => <Txt key={r} x={100} y={hy(r) + 15} w={46} size={23} mono weight={600} color={K.faint} align="right" o={pop(t, B.hundred + r * 0.05, 0.4)}>{String(r * 10)}</Txt>)}
      {Array.from({ length: 100 }, (_, pg) => {
        const [c, r] = rc(pg), q = pop(t, B.hundred + r * 0.05 + c * 0.015, 0.4), st = pageState(pg);
        const special = pg === 50 || pg === 51;
        const skipQ = sweep === r && !scanned(pg) ? 1 : 0, scanQ = sweep >= r && scanned(pg) && t < B.cleans + 0.6;
        const ring = (pg === 50 && hot50 > 0.5) || (pg === 51 && on(t, B.p51 - 0.1, B.lose + 1.2) > 0.5) || (special && on(t, B.cleans - 0.2, B.cleans + 1.2) > 0.5);
        return q <= 0 ? null : (
          <Abs key={pg} x={hx(c)} y={hy(r)} w={HS} h={HS} style={{ borderRadius: 12, background: "#fff", border: `3px solid ${ring || scanQ ? K.ink : K.line}`, overflow: "hidden", transform: `scale(${q})`, opacity: skipQ ? 0.35 : 1 }}>
            <Abs x={0} y={(HS - 6) * (1 - st.live)} w={HS - 6} h={(HS - 6) * st.live} style={{ background: pg === 50 && t > landed && t < landed + 1.2 ? "#5b8cff" : K.page }} />
            {st.dead > 0.01 ? <Abs x={0} y={(HS - 6) * (1 - st.live - st.dead)} w={HS - 6} h={(HS - 6) * st.dead} style={{ background: `repeating-linear-gradient(135deg, ${K.bad} 0 6px, #f0707d 6px 12px)` }} /> : null}
            {special && t > delAt(pg) - 0.3 ? <Abs x={0} y={4} w={HS - 6} style={{ textAlign: "center", fontFamily: MONO, fontSize: 22, fontWeight: 760, color: st.live < 0.6 && st.dead < 0.1 ? K.page : "#fff" }}>{pg}</Abs> : null}
          </Abs>
        );
      })}
      {/* VACUUM sweep over the heap */}
      {sweep >= 0 && t < B.cleans ? <>
        <Abs x={hx(0) - 10} y={hy(sweep) - 5} w={10 * HSTEP + 4} h={HS + 10} style={{ borderRadius: 16, border: `3px dashed ${K.ink}`, opacity: 0.55 }} />
        <Badge x={846} y={hy(sweep) + 10} show={1} bg={sweep === 5 || sweep === 9 ? K.ink : K.soft} color={sweep === 5 || sweep === 9 ? "#fff" : K.sub} size={23}>{sweep === 5 ? "scan 50, 51" : sweep === 9 ? "scan 99" : "skip"}</Badge>
      </> : null}
      {t > B.skip + 2.5 && t < B.cleans + 0.3 ? <Badge x={250} y={800} show={pop(t, B.skip + 2.5, 0.4)} bg={K.ok} icon="check" size={26}>97 all-visible pages skipped</Badge> : null}
      {/* DELETE label */}
      {on(t, B.sit, B.lose + 0.6, 0.3) > 0 ? <Badge x={330} y={hy(5) + 10} show={on(t, B.sit, B.lose + 0.6, 0.3)} bg={K.badBg} color={K.bad} icon="x" size={25}>100 dead rows on each</Badge> : null}
      {on(t, B.cleans + 0.4, B.rec + 0.2, 0.3) > 0 ? <Badge x={330} y={hy(5) + 10} show={on(t, B.cleans + 0.4, B.rec + 0.2, 0.3)} bg={K.pageBg} color={K.page} icon="check" size={25}>dead rows removed</Badge> : null}
      {/* ---- the two maps ---- */}
      {[0, 1].map((m) => {
        const q = p(t, B.files, 0.5), titled = p(t, m ? B.vm : B.fsm, 0.4), x = m ? 512 : 44;
        return q <= 0 ? null : <Abs key={m} x={x} y={846} h={44} style={{ display: "flex", alignItems: "center", gap: 12, opacity: q, whiteSpace: "nowrap", fontFamily: SANS, fontSize: 31, fontWeight: 710, letterSpacing: -0.6 }}>
          <span style={{ fontFamily: MONO, fontSize: 23, fontWeight: 700, color: m ? K.ok : K.wal, background: m ? K.okBg : K.walBg, borderRadius: 10, padding: "4px 12px" }}>{m ? "_vm" : "_fsm"}</span>
          <span style={{ opacity: titled }}>{m ? "visibility map" : "free space map"}</span>
        </Abs>;
      })}
      {/* FSM sub line */}
      <Abs x={44} y={896} h={34} style={{ fontFamily: MONO, fontSize: 23, fontWeight: 600, color: K.sub, whiteSpace: "nowrap", opacity: p(t, B.byte, 0.4) }}>1 byte per page{t > B.room ? <span style={{ color: K.wal }}> · free space</span> : null}</Abs>
      {/* VM sub line: the two bits */}
      <Abs x={512} y={896} h={34} style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: MONO, fontSize: 23, fontWeight: 600, color: K.sub, whiteSpace: "nowrap", opacity: p(t, B.bits, 0.4) }}>
        {t < B.first ? "2 bits per page" : <>
          <span style={{ display: "flex", alignItems: "center", gap: 7, color: K.ok }}><i style={{ width: 16, height: 16, borderRadius: 9, background: K.ok }} />all-visible</span>
          <span style={{ display: "flex", alignItems: "center", gap: 7, opacity: p(t, B.frozen, 0.4) }}><i style={{ width: 16, height: 16, borderRadius: 9, border: `3px solid ${K.faint}`, boxSizing: "border-box" }} />all-frozen</span>
        </>}
      </Abs>
      {Array.from({ length: 100 }, (_, pg) => {
        const [c, r] = rc(pg), q = pop(t, B.fsm + 0.2 + r * 0.05 + c * 0.01, 0.35), free = freeOf(pg) / 8192;
        const ring = (fsmScan >= 0 && Math.floor(pg / 10) * 10 === fsmScan) || (pg === 50 && t > B.points - 0.05 && fsmPoint > 0.3) || ((pg === 50 || pg === 51) && on(t, B.rec, B.sets - 0.3, 0.2) > 0.5);
        return q <= 0 ? null : <Abs key={pg} x={fx(c)} y={my(r)} w={MS} h={MS} style={{ borderRadius: 8, background: free > 0 ? `rgba(232,100,12,${0.25 + free})` : "#fff", border: `3px solid ${ring ? K.wal : free > 0 ? K.wal : K.line}`, transform: `scale(${q * (ring ? 1.12 : 1)})` }} />;
      })}
      {Array.from({ length: 100 }, (_, pg) => {
        const [c, r] = rc(pg), q = pop(t, B.vm + 0.2 + r * 0.05 + c * 0.01, 0.35), v = vis(pg);
        const ring = vmRead === r || ioRow === r || ((pg === 50 || pg === 51) && on(t, B.lose, B.lose + 1.6, 0.2) > 0.5) || (pg === 50 && (on(t, B.cleared, B.cleared + 1.4, 0.2) > 0.5 || t > B.notset));
        const wasCleared = (pg === 50 || pg === 51) && !v && t > B.lose;
        return q <= 0 ? null : <Abs key={pg} x={vx(c)} y={my(r)} w={MS} h={MS} style={{ borderRadius: 8, background: "#fff", border: `3px solid ${ring ? (wasCleared ? K.bad : K.ink) : K.line}`, transform: `scale(${q})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 3 }}>
          <i style={{ width: 12, height: 12, borderRadius: 7, background: v ? K.ok : "transparent", border: v ? "none" : `2px solid ${wasCleared ? K.bad : K.faint}`, boxSizing: "border-box" }} />
          <i style={{ width: 10, height: 10, borderRadius: 6, border: `2px solid ${K.faint}`, boxSizing: "border-box", opacity: p(t, B.frozen, 0.3) }} />
        </Abs>;
      })}
      {/* page number tags next to the maps */}
      {[50, 51].map((pg) => { const show = Math.max(on(t, B.lose - 0.2, B.sets + 1.4, 0.3), pg === 50 ? Math.max(on(t, B.points - 0.2, B.cleared + 1.6, 0.3), on(t, B.notset - 0.2, T.demo, 0.3)) : 0, on(t, B.rec - 0.2, B.rec + 2, 0.3)); return show > 0 ? <React.Fragment key={pg}>
        <Txt x={vx(0) - 50} y={my(5) + 4 + (pg - 50) * 0} size={23} mono weight={760} color={K.ink} o={pg === 50 ? show : 0}>50</Txt>
        <Txt x={fx(0) - 48} y={my(5) + 4} size={23} mono weight={760} color={K.ink} o={pg === 50 ? show * (1 - on(t, B.points - 0.2, B.cleared + 1.3, 0.2)) : 0}>50</Txt>
      </React.Fragment> : null; })}
      {/* badges on the maps */}
      {on(t, B.byte, B.room + 1.4, 0.3) > 0 ? <Badge x={fx(1)} y={my(1) + 2} show={on(t, B.byte, B.room + 1.4, 0.3)} bg={K.wal} size={25}>0 free: every page is full</Badge> : null}
      {on(t, B.allvis + 0.4, l(5) - 0.1, 0.3) > 0 ? <Badge x={vx(1)} y={my(1) + 2} show={on(t, B.allvis + 0.4, l(5) - 0.1, 0.3)} bg={K.ok} icon="check" size={25}>nothing to vacuum</Badge> : null}
      {on(t, B.none, l(6) - 0.1, 0.3) > 0 ? <Badge x={vx(2)} y={my(3) + 2} show={on(t, B.none, l(6) - 0.1, 0.3)} bg="#fff" color={K.sub} size={25}>all-frozen: 0 pages</Badge> : null}
      {on(t, B.lose, B.vac - 0.1, 0.3) > 0 ? <Badge x={vx(2)} y={my(5) - 2} show={on(t, B.lose, B.vac - 0.1, 0.3)} bg={K.bad} icon="x" size={25}>bit cleared</Badge> : null}
      {on(t, B.reads, B.skip - 0.1, 0.3) > 0 ? <Badge x={vx(1)} y={my(8) + 2} show={on(t, B.reads, B.skip - 0.1, 0.3)} bg={K.ink} size={25}>VACUUM reads the map</Badge> : null}
      {on(t, B.rec + 0.3, B.sets - 0.2, 0.3) > 0 ? <Badge x={fx(2)} y={my(5) - 2} show={on(t, B.rec + 0.3, B.sets - 0.2, 0.3)} bg={K.wal} size={25}>about 4 kB free</Badge> : null}
      {on(t, B.sets + 0.3, l(9) - 0.1, 0.3) > 0 ? <Badge x={vx(2)} y={my(5) - 2} show={on(t, B.sets + 0.3, l(9) - 0.1, 0.3)} bg={K.ok} icon="check" size={25}>all-visible again</Badge> : null}
      {on(t, B.cleared + 0.1, l(11) - 0.2, 0.3) > 0 ? <Badge x={vx(2)} y={my(5) - 2} show={on(t, B.cleared + 0.1, l(11) - 0.2, 0.3)} bg={K.bad} icon="x" size={25}>bit cleared</Badge> : null}
      {/* INSERT: the new row asks the FSM, then lands on page 50 */}
      {t > B.row - 0.1 && t < landed + 0.3 ? <Abs x={tok[0]} y={tok[1]} w={124} h={46} style={{ borderRadius: 12, background: K.page, color: "#fff", fontFamily: MONO, fontSize: 25, fontWeight: 700, textAlign: "center", lineHeight: "46px", opacity: tokQ * (1 - p(t, landed, 0.25)), boxShadow: "0 20px 30px -10px rgba(33,96,232,.5)", transform: `scale(${mix(1, 0.6, io(t, B.lands, 0.9))})` }}>lamp</Abs> : null}
      {askQ > 0 ? <Badge x={ask[0]} y={ask[1]} show={askQ} bg={K.wal} size={25}>which page has space?</Badge> : null}
      <Wire pts={toHeap(0, K.wal, fc(50), fx(0))} draw={p(t, B.points, 0.8) * (1 - p(t, B.cleared + 1, 0.3))} color={K.wal} w={5} arrow />
      {/* index-only scan: bit set -> from the index; bit not set -> visit the heap page */}
      <Wire pts={[[vx(9) + MS + 4, my(2)], [985, my(2)], [985, 84], [962, 84]]} draw={p(t, B.straight - 0.2, 0.7) * (1 - p(t, B.notset, 0.3))} color={K.ok} w={5} arrow flow={on(t, B.straight, B.notset, 0.2)} />
      {on(t, B.set, B.notset + 0.2, 0.25) > 0 ? <Badge x={540} y={798} show={on(t, B.set, B.notset + 0.2, 0.25)} bg={K.ok} icon="check" size={26}>bit set: answer from the index</Badge> : null}
      <Wire pts={toHeap(0, K.page, vc(50), vx(0))} draw={p(t, B.visit, 0.8)} color={K.page} w={5} arrow flow={p(t, B.visit + 0.8, 0.3)} />
      {t > B.notset ? <Badge x={286} y={hy(5) + 6} show={pop(t, B.notset + 0.1, 0.4)} bg={K.page} size={26}>bit not set: visit page 50</Badge> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ";
const D = {
  a: l(13), vac0: w(13, "After") - 0.2, cnt: w(13, "After") + 0.5, res0: w(13, "all-visible") - 0.4,
  del: l(14) - 0.1, vm: w(14, "pg_visibility") - 0.6, res1: w(14, "50") - 0.3,
  vac: l(15) - 0.1, scan: w(15, "scanned") - 0.25, fsq: w(15, "pg_freespace") - 0.5, fsr: w(15, "4") - 0.4,
  ins: l(16) - 0.1, ct: w(16, "ctid") - 0.2, vm2: w(16, "page", 1) - 0.4,
  ex: l(17) - 0.1, hf: w(17, "86") - 0.3, vac2: w(17, "After") - 0.25, hf0: w(17, "zero") - 0.3,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(14) - 0.15, lines: [
    { t: D.a, k: "note", s: "-- test table, autovacuum off (demo only)" },
    { t: D.vac0, pr: DB, s: "VACUUM orders;", cps: 40 }, { t: D.vac0 + 0.45, k: "out", s: "VACUUM" },
    { t: D.cnt, pr: DB, s: "SELECT count(*) FILTER", cps: 70 }, { t: D.cnt + 0.35, pr: D2, s: "  (WHERE all_visible) AS visible,", cps: 90 },
    { t: D.cnt + 0.75, pr: D2, s: "  count(*) AS pages", cps: 90 }, { t: D.cnt + 1.0, pr: D2, s: "FROM pg_visibility_map('orders');", cps: 90 },
    { t: D.res0, k: "out", s: " visible | pages" }, { t: D.res0, k: "out", s: "---------+-------" }, { t: D.res0 + 0.08, k: "out", s: "     100 |   100" }, { t: D.res0 + 0.08, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(13, "all-visible") - 0.1, line: 9, col: 5, len: 3, color: K.ok }] },
  { from: l(14) - 0.15, to: l(15) - 0.15, lines: [
    { t: D.del, pr: DB, s: "DELETE FROM orders", cps: 60 }, { t: D.del + 0.35, pr: D2, s: "  WHERE id BETWEEN 9336 AND 9535;", cps: 80 }, { t: D.del + 0.9, k: "out", s: "DELETE 200" },
    { t: D.vm, pr: DB, s: "SELECT blkno, all_visible", cps: 80 }, { t: D.vm + 0.35, pr: D2, s: "  FROM pg_visibility_map('orders')", cps: 90 }, { t: D.vm + 0.75, pr: D2, s: "  WHERE NOT all_visible;", cps: 90 },
    { t: D.res1, k: "out", s: " blkno | all_visible" }, { t: D.res1, k: "out", s: "-------+-------------" }, { t: D.res1 + 0.05, k: "out", s: "    50 | f" }, { t: D.res1 + 0.05, k: "out", s: "    51 | f" }, { t: D.res1 + 0.05, k: "out", s: "(2 rows)" },
  ], marks: [{ t: w(14, "200") - 0.1, line: 2, col: 7, len: 3, color: K.bad }, { t: w(14, "50") - 0.05, line: 8, col: 4, len: 2, color: K.bad }, { t: w(14, "51") - 0.05, line: 9, col: 4, len: 2, color: K.bad }] },
  { from: l(15) - 0.15, to: l(16) - 0.15, lines: [
    { t: D.vac, pr: DB, s: "VACUUM (VERBOSE) orders;", cps: 50 }, { t: D.scan - 0.25, k: "note", s: "-- output trimmed to the pages line" },
    { t: D.scan, k: "out", s: "pages: 0 removed, 100 remain," }, { t: D.scan + 0.05, k: "out", s: "3 scanned (3.00% of total)" },
    { t: D.fsq, pr: DB, s: "SELECT * FROM pg_freespace('orders')", cps: 90 }, { t: D.fsq + 0.45, pr: D2, s: "  WHERE avail > 0;", cps: 80 },
    { t: D.fsr, k: "out", s: " blkno | avail" }, { t: D.fsr, k: "out", s: "-------+-------" }, { t: D.fsr + 0.05, k: "out", s: "    50 |  4416" }, { t: D.fsr + 0.05, k: "out", s: "    51 |  4000" }, { t: D.fsr + 0.05, k: "out", s: "(2 rows)" },
  ], marks: [{ t: w(15, "3") - 0.1, line: 3, col: 0, len: 9, color: K.page }, { t: w(15, "4") - 0.05, line: 8, col: 10, len: 4, color: K.wal }, { t: w(15, "4") + 0.1, line: 9, col: 10, len: 4, color: K.wal }] },
  { from: l(16) - 0.15, to: l(17) - 0.15, lines: [
    { t: D.ins, pr: DB, s: "INSERT INTO orders", cps: 60 }, { t: D.ins + 0.35, pr: D2, s: "  VALUES (20001, 'lamp') RETURNING ctid;", cps: 90 },
    { t: D.ct - 0.1, k: "out", s: "  ctid" }, { t: D.ct - 0.1, k: "out", s: "---------" }, { t: D.ct, k: "out", s: " (50,86)" }, { t: D.ct, k: "out", s: "(1 row)" }, { t: D.ct, k: "out", s: "" }, { t: D.ct, k: "out", s: "INSERT 0 1" },
    { t: D.vm2 - 0.2, k: "note", s: "-- same visibility query as before" },
    { t: D.vm2, k: "out", s: " blkno | all_visible" }, { t: D.vm2, k: "out", s: "-------+-------------" }, { t: D.vm2 + 0.05, k: "out", s: "    50 | f" },
  ], marks: [{ t: w(16, "page", 0) - 0.1, line: 4, col: 1, len: 7, color: K.page }, { t: w(16, "longer") - 0.1, line: 11, col: 4, len: 6, color: K.bad }] },
  { from: l(17) - 0.15, to: 999, lines: [
    { t: D.ex, pr: DB, s: "EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF,", cps: 90 }, { t: D.ex + 0.45, pr: D2, s: "  SUMMARY OFF) SELECT id FROM orders", cps: 90 }, { t: D.ex + 0.85, pr: D2, s: "  WHERE id > 0;", cps: 80 },
    { t: D.hf - 0.7, k: "note", s: "-- plan trimmed" },
    { t: D.hf - 0.6, k: "out", s: " Index Only Scan using orders_pkey on orders" }, { t: D.hf - 0.5, k: "out", s: "   Heap Fetches: 86" },
    { t: D.vac2, pr: DB, s: "VACUUM orders;", cps: 50 }, { t: D.vac2 + 0.4, k: "out", s: "VACUUM" },
    { t: D.hf0 - 0.5, k: "note", s: "-- the same EXPLAIN again" },
    { t: D.hf0 - 0.3, k: "out", s: " Index Only Scan using orders_pkey on orders" }, { t: D.hf0 - 0.2, k: "out", s: "   Heap Fetches: 0" },
  ], marks: [{ t: w(17, "86") - 0.1, line: 5, col: 3, len: 16, color: K.page }, { t: w(17, "zero") - 0.1, line: 10, col: 3, len: 15, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: l(14) - 0.2, x: 500, y: 452, s: 1.05, ry: -4 }, { t: w(14, "shows") - 0.2, x: 500, y: 460, s: 1.09, ry: 3 },
  { t: l(15) - 0.2, x: 500, y: 452, s: 1.05, ry: 4 }, { t: w(15, "pg_freespace") - 0.2, x: 500, y: 462, s: 1.09, ry: -3 },
  { t: l(16) - 0.2, x: 500, y: 452, s: 1.05, ry: -4 }, { t: w(16, "and") - 0.2, x: 500, y: 462, s: 1.09, ry: 3, rx: 2 },
  { t: l(17) - 0.2, x: 500, y: 452, s: 1.05, ry: 4 }, { t: w(17, "After") - 0.3, x: 500, y: 462, s: 1.09, ry: -3 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const between = (a: number, b: number) => t > a - 0.1 && t < b;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18" pages={pages} />
      {between(l(13), l(14)) ? <><Info x={30} w={456} at={w(13, "test") - 0.1} big="autovacuum off" small="test table only, never in production" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={w(13, "all-visible") - 0.1} big="100 of 100" small="pages all-visible after VACUUM" tone={K.ok} bg={K.okBg} /></> : null}
      {between(l(14), l(15)) ? <><Info x={30} w={456} at={w(14, "200")} big="DELETE 200" small="rows on pages 50 and 51" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={w(14, "longer") - 0.2} big="50, 51: f" small="all-visible bit cleared" tone={K.bad} bg={K.badBg} /></> : null}
      {between(l(15), l(16)) ? <><Info x={30} w={456} at={w(15, "3") - 0.1} big="3 of 100" small="pages scanned, 97 skipped" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(15, "4") - 0.1} big="4416, 4000" small="bytes free, now in the FSM" tone={K.wal} bg={K.walBg} /></> : null}
      {between(l(16), l(17)) ? <><Info x={30} w={456} at={w(16, "page", 0) - 0.1} big="(50,86)" small="page 50, item 86" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(16, "longer") - 0.2} big="50 | f" small="the INSERT cleared the bit" tone={K.bad} bg={K.badBg} /></> : null}
      {t > l(17) - 0.1 ? <><Info x={30} w={456} at={w(17, "86") - 0.1} big="86" small="heap fetches: the rows on page 50" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(17, "zero") - 0.1} big="0" small="VACUUM set the bit again" tone={K.ok} bg={K.okBg} /></> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(18, "It") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "Common") - 0.1} rightAt={w(18, "It")}
    wrong={[{ s: "An index-only scan", at: w(18, "thinking") }, { s: "never reads the table.", at: w(18, "never") }]}
    right={<>It visits every page{"\n"}whose <span style={{ color: K.ink }}>bit is not set</span>.</>}
    lanes={[{ a: "bit set", b: "read the index", c: "no heap visit", tone: K.ok, at: w(18, "every") }, { a: "bit not set", b: "read the index", c: "visit the heap page", tone: K.bad, at: w(18, "not") }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(19, "watch") - 0.4, x: 500, y: 500, s: 1.08, ry: -3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const vq = p(t, w(19, "VACUUM") - 0.2), both = w(19, "both") - 0.1, keep = w(19, "Keep") - 0.1, watch = w(19, "watch") - 0.1, heap = w(19, "Heap") - 0.1;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={48} show={pop(t, l(19))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={fit("VACUUM keeps both maps fresh", 830, 76)} weight={770} ls={-3} o={vq}>VACUUM keeps both maps fresh</Txt>
        <Abs x={56} y={262} w={250} h={110} style={{ borderRadius: 26, background: K.ink, color: "#fff", fontFamily: MONO, fontSize: 32, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: vq }}>VACUUM</Abs>
        {[["map", "free space map", "free space recorded", K.wal, K.walBg], ["eye", "visibility map", "all-visible bits set", K.ok, K.okBg]].map(([ic, a, b, c, bg], i) => { const q = p(t, both + i * 0.25); return <React.Fragment key={i}>
          <Wire pts={[[306, 317], [360, 317], [360, 256 + i * 124], [404, 256 + i * 124]]} draw={q} color={c} w={5} arrow />
          <Abs x={410} y={208 + i * 124} w={504} h={100} style={{ borderRadius: 24, background: bg, border: `3px solid ${c}`, opacity: q, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", whiteSpace: "nowrap" }}>
            <Icon n={ic} size={44} color={c} sw={2.2} /><span><div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 720, letterSpacing: -0.8 }}>{a}</div><div style={{ fontFamily: SANS, fontSize: 25, fontWeight: 560, color: K.sub }}>{b}</div></span>
          </Abs>
        </React.Fragment>; })}
        <Abs x={56} y={492} w={858} h={110} style={{ borderRadius: 26, border: `3px solid ${t > keep + 0.3 ? K.ok : K.line}`, opacity: p(t, keep), display: "flex", alignItems: "center", gap: 22, padding: "0 30px", fontFamily: MONO, fontSize: 34, fontWeight: 680, whiteSpace: "nowrap" }}>
          autovacuum = <span style={{ color: K.ok }}>on</span>
          <span style={{ marginLeft: "auto", width: 104, height: 56, borderRadius: 30, background: t > keep + 0.3 ? K.ok : K.faint, position: "relative" }}><i style={{ position: "absolute", top: 6, left: t > keep + 0.3 ? 54 : 6, width: 44, height: 44, borderRadius: 22, background: "#fff" }} /></span>
        </Abs>
        <Txt x={60} y={614} size={27} color={K.sub} o={p(t, keep + 0.4)}>for busy tables</Txt>
        <Abs x={56} y={690} w={858} h={210} style={{ background: K.term, borderRadius: 28, padding: "28px 26px", fontFamily: MONO, fontSize: 29, lineHeight: "52px", color: "#c9d2de", whiteSpace: "pre", opacity: p(t, watch), transform: `translateY(${(1 - p(t, watch)) * 36}px)` }}>
          <span style={{ color: "#7f8b9b" }}>{"EXPLAIN (ANALYZE) ...\n"}</span>{" Index Only Scan using orders_pkey ...\n   "}<span style={{ background: t > heap ? K.page : "transparent", color: "#fff", borderRadius: 8, padding: "2px 6px" }}>Heap Fetches: 86</span>
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(21) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Two small maps"
    rows={[
      { at: w(20, "free") - 0.1, icon: "map", a: "Free space map", b: "1 byte per page", tone: K.wal, bg: K.walBg },
      { at: w(20, "find") - 0.1, icon: "db", a: "Finds room for new rows", b: "INSERT asks it which page has space", tone: K.page, bg: K.pageBg },
      { at: w(21, "visibility") - 0.1, icon: "eye", a: "Visibility map: 2 bits", b: "set by VACUUM, cleared by changes", tone: K.ok, bg: K.okBg },
      { at: w(21, "skip") - 0.15, icon: "check", a: "Used to skip work", b: "VACUUM and index-only scans", tone: K.ok, bg: K.okBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={53} title={[{ s: "Relation files, forks", at: w(22, "relation") }, { s: "and segment files", at: w(22, "segment") }]} followAt={w(22, "Follow") + 0.1} sendAt={w(22, "send")}>
      {[["16384", K.page, K.pageBg], ["16384_fsm", K.wal, K.walBg], ["16384_vm", K.ok, K.okBg], ["16384.1", K.page, K.pageBg]].map(([s, c, bg], i) => { const q = pop(t, w(22, "files", 0) + i * 0.3, 0.5); return <Abs key={s} x={60 + (i % 2) * 420} y={360 + Math.floor(i / 2) * 110} w={390} h={84} style={{ borderRadius: 18, background: bg, border: `3px solid ${c}`, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", fontFamily: MONO, fontSize: 30, fontWeight: 680, color: c, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}><Icon n="log" size={36} color={c} />{s}</Abs>; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.4, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "table"), scene: "title", x: 200, y: 800, d: 0.8 }, { t: w(1, "maps"), scene: "title", x: 790, y: 800, d: 1 },
  { t: B.orders - 0.3, scene: "board", x: 250, y: 120 }, { t: B.hundred + 0.3, scene: "board", x: 860, y: 760, d: 1.2 }, { t: B.files - 0.1, scene: "board", x: 150, y: 890 }, { t: B.files + 0.6, scene: "board", x: 610, y: 890 },
  { t: B.byte - 0.3, scene: "board", x: fx(0) + 22, y: my(0) + 24, click: true }, { t: B.room, scene: "board", x: 430, y: 1300 },
  { t: B.bits - 0.3, scene: "board", x: vx(0) + 22, y: my(0) + 24 }, { t: B.allvis - 0.3, scene: "board", x: 700, y: 915 }, { t: B.frozen - 0.3, scene: "board", x: 870, y: 915 }, { t: B.none, scene: "board", x: 900, y: 1300 },
  { t: B.del - 0.2, scene: "board", x: 760, y: 90, click: true }, { t: B.p50 - 0.4, scene: "board", x: hc(50)[0] + 6, y: hc(50)[1] + 8 }, { t: B.p51 - 0.4, scene: "board", x: hc(51)[0] + 6, y: hc(51)[1] + 8 }, { t: B.lose - 0.4, scene: "board", x: vc(50)[0] + 20, y: vc(50)[1] + 10 },
  { t: B.vac - 0.6, scene: "board", x: 780, y: 90, click: true }, { t: B.reads, scene: "board", x: 900, y: 1000 }, { t: B.skip, scene: "board", x: 900, y: 300, d: 1 }, { t: B.skip + 1.4, scene: "board", x: 900, y: 500 },
  { t: B.cleans - 0.4, scene: "board", x: hc(51)[0] + 10, y: hc(51)[1] + 10 }, { t: B.rec - 0.4, scene: "board", x: fc(51)[0] + 10, y: fc(51)[1] + 12 }, { t: B.sets - 0.4, scene: "board", x: vc(51)[0] + 10, y: vc(51)[1] + 12 },
  { t: B.ins - 0.5, scene: "board", x: 780, y: 90, click: true }, { t: B.row - 0.2, scene: "board", x: 930, y: 190 }, { t: B.asks, scene: "board", x: 470, y: 1160, d: 1 },
  { t: B.points - 0.4, scene: "board", x: fc(50)[0] + 8, y: fc(50)[1] + 10, click: true }, { t: B.lands, scene: "board", x: hc(50)[0] + 12, y: hc(50)[1] + 12, d: 0.9 }, { t: B.cleared - 0.4, scene: "board", x: vc(50)[0] + 10, y: vc(50)[1] + 12 },
  { t: B.ios - 0.4, scene: "board", x: 420, y: 90 }, { t: B.checks - 0.3, scene: "board", x: 900, y: 1000, d: 1 }, { t: B.straight - 0.3, scene: "board", x: 940, y: 150 }, { t: B.notset - 0.4, scene: "board", x: vc(50)[0] + 10, y: vc(50)[1] + 12 }, { t: B.visit + 0.2, scene: "board", x: hc(50)[0] + 12, y: hc(50)[1] + 12, d: 1 },
  { t: D.a - 0.2, scene: "demo", x: 860, y: 560 }, { t: w(13, "all-visible") - 0.5, scene: "demo", ...tp(9, 8), d: 0.6 }, { t: l(14), scene: "demo", x: 880, y: 600 }, { t: w(14, "50") - 0.5, scene: "demo", ...tp(8, 6), d: 0.6 }, { t: w(14, "longer"), scene: "demo", x: 880, y: 860 },
  { t: w(15, "scanned") - 0.4, scene: "demo", ...tp(3, 9), d: 0.6 }, { t: w(15, "4") - 0.6, scene: "demo", ...tp(8, 14), d: 0.6 }, { t: l(16), scene: "demo", x: 880, y: 560 }, { t: w(16, "ctid") - 0.4, scene: "demo", ...tp(4, 8), d: 0.6 }, { t: w(16, "longer") - 0.6, scene: "demo", ...tp(11, 10), d: 0.6 },
  { t: w(17, "86") - 0.6, scene: "demo", ...tp(5, 19), d: 0.6 }, { t: w(17, "After") - 0.3, scene: "demo", ...tp(6, 22), d: 0.6 }, { t: w(17, "zero") - 0.5, scene: "demo", ...tp(10, 18), d: 0.6 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "It") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(18, "not") - 0.3, scene: "myth", x: 890, y: 880 },
  { t: w(19, "VACUUM") - 0.3, scene: "tip", x: 300, y: 360 }, { t: w(19, "both"), scene: "tip", x: 880, y: 420 }, { t: w(19, "Keep") - 0.2, scene: "tip", x: 880, y: 560, click: true }, { t: w(19, "Heap") - 0.5, scene: "tip", x: 560, y: 860 },
  { t: w(20, "free") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(20, "find") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(21, "visibility") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(21, "skip") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 500 }, { t: w(22, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(22, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One table, two maps" }, { t: l(3) - 0.2, name: "Free space map" }, { t: l(4) - 0.2, name: "Visibility map" }, { t: l(6) - 0.2, name: "DELETE, then VACUUM" },
  { t: l(9) - 0.2, name: "INSERT asks the FSM" }, { t: l(11) - 0.2, name: "Index-only scan" }, { t: T.demo, name: "Proof in psql" }, { t: T.myth, name: "Common mistake" },
  { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro, B.skip), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3].map((i) => w(0, "PostgreSQL") - 0.1 + i * 0.2), w(1, "table") - 0.3, w(1, "two") - 0.3, w(1, "maps") - 0.3, B.hundred, B.fsm + 0.2, B.vm + 0.2, B.p50, B.p51, B.rec, B.sets, B.ins, w(19, "both"), w(20, "free"), w(20, "find"), w(21, "visibility"), w(21, "skip"), w(22, "send")),
  ...at("land", B.lands + 0.9, B.cleans + 0.5),
  ...at("chime", B.sets + 0.2, w(17, "zero")),
];

export const META: Meta = { ep: 52, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep052: React.FC = () => (
  <Studio ep={52} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
