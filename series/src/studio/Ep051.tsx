// Episode 51: TOAST, storing large values. The living diagram follows big values into a heap page that holds
// at most 8 kB: a repetitive value is compressed and stays in its row; a random one does not compress, so it
// leaves the row, is cut into ~2,000-byte chunks in the table's TOAST table, and only an 18-byte pointer stays
// behind. Then: reading with and without the column, an UPDATE that keeps the pointer, the four storage
// strategies, psql proof on PostgreSQL 18, the pg_relation_size mistake, takeaway, recap.
// Blue = the heap page and its rows, orange = TOAST (out-of-line chunks and the pointer to them),
// green = stays in the row / correct, red = does not fit / wrong.
// Every time comes from a spoken word: l(line) and w(line, "word"), see kit.tsx.
import React from "react";
import words from "../../episodes/ep051/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fit, fly, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, StateTiles, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 177.9;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, strat: l(10) - 0.25, demo: l(12) - 0.25, myth: l(18) - 0.2, tip: l(20) - 0.2, recap: l(21) - 0.25, outro: l(23) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "large") - 0.4} cmd="SELECT body FROM docs;"
    lines={[[{ s: "Where does", at: w(0, "Where") }], [{ s: "PostgreSQL store", at: w(0, "PostgreSQL") }], [{ s: "very large", at: w(0, "very"), tone: K.wal }], [{ s: "column values?", at: w(0, "column") }]]}
    parts={[{ icon: "log", name: "row" }, { icon: "mem", name: "8 kB page", tone: K.page }, { icon: "bolt", name: "compress", tone: K.ok }, { icon: "index", name: "chunks", tone: K.wal }, { icon: "db", name: "pg_toast", tone: K.wal }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={51} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["TOAST: Storing", "Large Values"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "value") - 0.1}
    stops={[{ icon: "log", name: "big value", at: w(1, "big"), tone: K.wal }, { icon: "mem", name: "heap page", at: w(1, "where"), tone: K.page }, { icon: "db", name: "pg_toast", at: w(1, "goes"), tone: K.wal }]} />
);

// ===== 3. The living diagram: one heap page, one TOAST table =====
const PG = { x: 30, y: 40, w: 940, h: 560 }, TB = { x: 30, y: 720, w: 940, h: 600 };
const rowY = (i: number) => 196 + i * 122;     // centre of row i in the page
const BX = 350, LONG = 800, THR = 600;          // body cell start, long value width, 2 kB line
const chunkY = (k: number) => 892 + k * 74;     // centre of chunk row k in the TOAST table
const NCH = 5;
const B = {
  page: w(2, "page") - 0.15, kb8: w(2, "8") - 0.1, row: w(2, "row") - 0.2, span: w(2, "span") - 0.1, two: w(2, "two") - 0.1,
  wider: w(3, "wider") - 0.1, kb2: w(3, "2") - 0.1, toast: w(3, "TOAST") - 0.1, ov: w(3, "Oversized-Attribute") - 0.05, st: w(3, "Storage") - 0.05, tech: w(3, "Technique") - 0.05,
  comp: w(4, "compress") - 0.15, rep: w(4, "repeated") - 0.1, shrink: w(4, "shrink") - 0.15, kb1: w(4, "1") - 0.1, stay: w(4, "stay") - 0.1,
  rnd: w(5, "random") - 0.2, comp2: w(5, "compress") - 0.25, moves: w(5, "moves") - 0.1, tt: w(5, "TOAST") - 0.4,
  cut: w(6, "cut") - 0.1, chunks: w(6, "chunks") - 0.1, b2k: w(6, "2,000") - 0.1, each: w(6, "Each") - 0.1, crow: w(6, "row") - 0.1, cid: w(6, "chunk_id") - 0.1, cseq: w(6, "chunk_seq") - 0.1, cdata: w(6, "chunk_data") - 0.1,
  main: w(7, "main") - 0.1, ptr: w(7, "18-byte") - 0.1, wire: w(7, "pointer") - 0.1,
  skip: w(8, "Skip") - 0.1, col: w(8, "column") - 0.1, never: w(8, "never") - 0.1, sel: w(8, "Select") - 0.1, join: w(8, "joined") - 0.1,
  upd: w(9, "update") - 0.15, other: w(9, "another") - 0.1, nv: w(9, "new") - 0.1, same: w(9, "same") - 0.1, copied: w(9, "copied") - 0.15,
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 320, s: 1.0, rx: 4, ry: 6 },
  { t: T.board + 0.4, x: 500, y: 330, s: 1.05, ry: -2, d: 1.4 },
  { t: B.span - 0.3, x: 690, y: 330, s: 0.8, ry: 3, d: 1.1 },
  { t: l(3) - 0.2, x: 500, y: 330, s: 1.0, ry: -3 },
  { t: B.toast - 0.2, x: 500, y: 360, s: 1.04, ry: 2 },
  { t: l(4) - 0.3, x: 500, y: 240, s: 1.08, ry: -3 },
  { t: B.shrink - 0.2, x: 500, y: 250, s: 1.1, ry: 3 },
  { t: l(5) - 0.3, x: 500, y: 330, s: 1.08, ry: -2 },
  { t: B.moves - 0.3, x: 500, y: 660, s: 0.8, rx: 3, ry: 2, d: 1.2 },
  { t: B.cut - 0.5, x: 500, y: 960, s: 1.05, ry: -3 },
  { t: B.crow - 0.3, x: 500, y: 990, s: 1.1, ry: 3 },
  { t: l(7) - 0.3, x: 500, y: 320, s: 1.08, ry: -2 },
  { t: B.wire - 0.3, x: 500, y: 660, s: 0.8, ry: 3, rx: 2 },
  { t: l(8) - 0.25, x: 500, y: 330, s: 1.05, ry: -3 },
  { t: B.never - 0.3, x: 500, y: 660, s: 0.8, ry: 2 },
  { t: B.join - 0.4, x: 500, y: 380, s: 1.0, ry: -2 },
  { t: l(9) - 0.25, x: 500, y: 340, s: 1.05, ry: 3 },
  { t: B.same - 0.3, x: 500, y: 660, s: 0.8, rx: 3, ry: -2, d: 1.2 },
];
/** A row in the heap page: id, title and a body cell drawn by the caller. */
const RowCells: React.FC<{ i: number; id: string; title: string; show: number; hot?: number; dim?: number; tag?: string; tagTone?: string }> = ({ i, id, title, show, hot = 0, dim = 0, tag, tagTone = K.sub }) =>
  show <= 0.001 ? null : (
    <Abs x={0} y={0} w={1} h={1} style={{ opacity: Math.min(1, show * 1.6) * (1 - dim * 0.55), transform: `translateX(${(1 - show) * -60}px)` }}>
      {[[60, 84, id], [154, 186, title]].map(([x, ww, s], k) => (
        <Abs key={k} x={x as number} y={rowY(i) - 40} w={ww as number} h={80} style={{ borderRadius: 16, background: hot > 0.5 ? K.pageBg : "#fff", border: `3px solid ${hot > 0.5 ? K.page : K.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 26, fontWeight: 650, color: K.ink, whiteSpace: "nowrap" }}>{s}</Abs>
      ))}
      {tag ? <Txt x={64} y={rowY(i) - 74} size={23} weight={650} color={tagTone}>{tag}</Txt> : null}
    </Abs>
  );
/** The body value as a bar. */
const Bar: React.FC<{ x: number; y: number; ww: number; label: string; tone: string; bg: string; o?: number; dashed?: boolean; fill?: string; shake?: number }> = ({ x, y, ww, label, tone, bg, o = 1, dashed, fill, shake = 0 }) =>
  ww <= 1 || o <= 0.001 ? null : (
    <Abs x={x + shake} y={y - 40} w={ww} h={80} style={{ borderRadius: 16, background: bg, border: `3px ${dashed ? "dashed" : "solid"} ${tone}`, overflow: "hidden", opacity: o, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", fontFamily: MONO, fontSize: 25, fontWeight: 680, color: tone, whiteSpace: "nowrap" }}>
      <span style={{ flex: "none" }}>{label}</span>{fill && ww > 90 + label.length * 15 ? <span style={{ color: tone, opacity: 0.45, fontWeight: 500 }}>{fill.slice(0, Math.max(0, Math.floor((ww - 60 - label.length * 15) / 15)))}</span> : null}
    </Abs>
  );
const XS = "x".repeat(80), HEX = "9f3a7c1e04b28d65f1c9e2a7b30d48c6f5e1a92d7b4c08e3f6a1d59b27e0c4a8f3d16";
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.strat + 0.5) return null;
  const pageQ = p(t, B.page, 0.6);
  // value A: repeated letters, row 0
  const r0 = p(t, B.row, 0.5), grow0 = io(t, B.row + 0.15, 0.8);
  const w0 = mix(LONG, 250, io(t, B.shrink, 0.7)) * grow0, compressed = t > B.shrink + 0.5;
  // value B: random text, row 1
  const r1 = p(t, B.rnd, 0.5), grow1 = io(t, B.rnd + 0.1, 0.7);
  const tryC = t > B.comp2 && t < B.comp2 + 0.9 ? Math.sin(((t - B.comp2) / 0.9) * Math.PI) * 90 : 0;
  const left = t > B.moves, cutQ = io(t, B.cut, 0.45);
  const fl = fly(t, B.moves, 0.9, [BX, rowY(1)], [100, 640], 0);
  const ptrQ = pop(t, B.ptr, 0.45), wireQ = p(t, B.wire, 0.7);
  const toastQ = p(t, B.tt, 0.6), notRead = on(t, B.never, B.sel, 0.25);
  const flowUp = on(t, B.sel + 0.1, B.join + 0.4, 0.2);
  const joinQ = on(t, B.join, l(9) - 0.05, 0.3);
  const newQ = p(t, B.nv, 0.5), wire2 = p(t, B.same, 0.6);
  const ghost = on(t, B.two, l(3) - 0.1, 0.3), thrQ = p(t, B.wider, 0.5) * (1 - p(t, B.moves, 0.5));
  const acr = on(t, B.toast, l(4) - 0.15, 0.3);
  const q = t < B.upd ? (t < B.sel ? "SELECT id, title FROM docs;" : "SELECT body FROM docs;") : "UPDATE docs SET title = 'renamed' ...";
  const qQ = on(t, B.skip, l(10) - 0.1, 0.3);
  const hotTB = Math.max(on(t, B.tt, B.wire + 0.6), on(t, B.sel, B.join + 0.6), on(t, B.same, l(10)));
  return (
    <World a={T.board} b={T.strat} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={mix(640, 1350, io(t, B.moves - 0.2, 0.9))} />
      {/* ---- the heap page ---- */}
      <Abs x={PG.x} y={PG.y} w={PG.w} h={PG.h} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${pageQ > 0.5 ? K.page : K.line}`, opacity: pageQ, transform: `translateY(${(1 - pageQ) * 40}px)` }} />
      {pageQ > 0 ? <Abs x={60} y={64} h={60} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 33, fontWeight: 700, whiteSpace: "nowrap", opacity: pageQ }}>
        <Icon n="mem" size={38} color={K.page} />heap page
        <span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 700, color: K.page, background: K.pageBg, borderRadius: 12, padding: "4px 14px", opacity: p(t, B.kb8, 0.4) }}>8 kB</span>
      </Abs> : null}
      {/* the second page: a row never spans two pages */}
      {ghost > 0 ? <>
        <Abs x={1010} y={PG.y} w={PG.w} h={PG.h} style={{ borderRadius: 34, background: K.soft, border: `3px dashed ${K.faint}`, opacity: ghost }} />
        <Txt x={1040} y={76} size={33} weight={700} color={K.faint} o={ghost}>next page</Txt>
        <Badge x={880} y={rowY(0) + 64} show={pop(t, B.two + 0.1, 0.4) * ghost} bg={K.bad} icon="x" size={30}>no row spans two pages</Badge>
      </> : null}
      {/* 2 kB line */}
      {thrQ > 0 ? <>
        <Wire pts={[[THR, 140], [THR, 470]]} draw={thrQ} color={K.bad} w={4} dashed />
        <Badge x={THR - 52} y={476} show={pop(t, B.kb2, 0.4) * thrQ} bg={K.badBg} color={K.bad} size={26}>2 kB</Badge>
      </> : null}
      {/* TOAST, spelled out */}
      {acr > 0 ? <Abs x={60} y={360} w={880} h={210} style={{ borderRadius: 26, background: "#fff", border: `3px solid ${K.wal}`, opacity: acr, transform: `translateY(${(1 - acr) * 30}px)`, padding: "22px 30px" }}>
        <div style={{ fontFamily: MONO, fontSize: 52, fontWeight: 760, color: K.wal, letterSpacing: 6 }}>TOAST</div>
        <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 680, marginTop: 14, whiteSpace: "nowrap" }}>
          {[["The ", B.ov - 0.15], ["Oversized-Attribute ", B.ov], ["Storage ", B.st], ["Technique", B.tech]].map(([s, a], i) => <span key={i} style={{ opacity: 0.15 + 0.85 * p(t, a as number, 0.3) }}><span style={{ color: K.wal }}>{(s as string)[0]}</span>{(s as string).slice(1)}</span>)}
        </div>
      </Abs> : null}
      {/* query being run (lines 8 and 9) */}
      {qQ > 0 ? <Abs x={470} y={66} w={480} h={56} style={{ borderRadius: 16, background: K.term, color: "#fff", fontFamily: MONO, fontSize: fit(q, 370, 23), fontWeight: 600, display: "flex", alignItems: "center", padding: "0 18px", whiteSpace: "nowrap", opacity: qQ }}>{q}</Abs> : null}

      {/* ---- row 0: value A, repeated letters ---- */}
      <RowCells i={0} id="2" title="repeats" show={r0} dim={on(t, l(5) - 0.2, l(10), 0.4) * 0.4} />
      {r0 > 0 ? <Bar x={BX} y={rowY(0)} ww={w0} tone={compressed ? K.ok : K.page} bg={compressed ? K.okBg : K.pageBg}
        label={compressed ? (t > B.kb1 ? "A: 1 kB, pglz" : "A: pglz") : "A: 100,000 bytes"} fill={compressed ? undefined : t > B.rep ? XS : undefined} /> : null}
      {t > B.comp && t < B.shrink + 0.8 ? <Badge x={BX + 300} y={rowY(0) - 96} show={on(t, B.comp, B.shrink + 0.7, 0.3)} bg={K.ink} icon="bolt" size={26}>compress</Badge> : null}
      {t > B.stay ? <Badge x={BX + 270} y={rowY(0) - 24} show={pop(t, B.stay, 0.45) * (1 - p(t, l(5) - 0.2, 0.3))} bg={K.ok} icon="check" size={26}>stays in the row</Badge> : null}

      {/* ---- row 1: value B, random text ---- */}
      <RowCells i={1} id="3" title="random" show={r1} hot={Math.max(on(t, B.main, B.wire + 0.5), on(t, B.col, B.never + 0.6))} dim={on(t, B.nv, l(10), 0.4) * 0.45} tag={t > B.nv ? "old row version" : undefined} />
      {r1 > 0 && !left ? <Bar x={BX} y={rowY(1)} ww={(LONG - tryC) * grow1} tone={K.page} bg={K.pageBg} label="B: 100,000 bytes" fill={HEX} /> : null}
      {t > B.comp2 && t < B.moves + 0.3 ? <Badge x={BX + 260} y={rowY(1) - 96} show={on(t, B.comp2, B.moves + 0.2, 0.3)} bg={t > B.comp2 + 0.8 ? K.bad : K.ink} icon={t > B.comp2 + 0.8 ? "x" : "bolt"} size={26}>{t > B.comp2 + 0.8 ? "does not compress" : "compress?"}</Badge> : null}
      {/* the empty slot, then the pointer */}
      {left ? <Bar x={BX} y={rowY(1)} ww={220} tone={ptrQ > 0 ? K.wal : K.faint} bg={ptrQ > 0.5 ? K.wal : "transparent"} dashed={ptrQ <= 0.5} label={ptrQ > 0.5 ? "pointer" : "moved out"} /> : null}
      {ptrQ > 0.5 ? <Abs x={BX} y={rowY(1) - 40} w={220} h={80} style={{ borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 25, fontWeight: 700, color: "#fff", background: K.wal }}>pointer to B</Abs> : null}
      {ptrQ > 0 ? <Badge x={BX + 240} y={rowY(1) - 24} show={ptrQ * (1 - p(t, B.nv, 0.3))} bg={K.walBg} color={K.wal} size={26}>18 bytes</Badge> : null}
      <Wire pts={[[BX + 110, rowY(1) + 42], [BX + 110, 384], [940, 384], [940, TB.y]]} draw={wireQ} color={K.wal} w={5} arrow flow={on(t, B.wire + 0.5, B.wire + 1.6, 0.2)} />
      {/* value B on its way to the TOAST table, then cut */}
      {left && t < B.chunks + 2.2 ? (() => {
        if (t < B.cut) return <Bar x={fl[0]} y={fl[1]} ww={LONG} tone={K.wal} bg={K.walBg} label="B: 100,000 bytes" fill={HEX} />;
        const items = Array.from({ length: NCH }, (_, k) => {
          const start = t > B.chunks ? B.chunks + k * 0.24 : 1e9;
          const seg = LONG / NCH, sx = fl[0] + k * seg + cutQ * (k - 2) * 26;
          const [x, y] = fly(t, start, 0.7, [sx, fl[1]], [520, chunkY(k)], -60);
          return <Abs key={k} x={x} y={y - 34} w={(seg - 8) * mix(1, 330 / (seg - 8), io(t, start, 0.7))} h={68} style={{ borderRadius: cutQ > 0.2 ? 14 : 0, background: K.walBg, border: `3px solid ${K.wal}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 22, fontWeight: 680, color: K.wal, whiteSpace: "nowrap", overflow: "hidden" }}>{t > B.b2k && t > start + 0.5 ? "~2,000 bytes" : HEX.slice(k * 9, k * 9 + 9)}</Abs>;
        });
        return <>{items}</>;
      })() : null}

      {/* ---- row 2: the new row version after UPDATE ---- */}
      <RowCells i={2} id="3" title="renamed" show={newQ} hot={on(t, B.nv, B.copied + 0.5)} tag="new row version" tagTone={K.page} />
      {newQ > 0 ? <Abs x={BX} y={rowY(2) - 40} w={220} h={80} style={{ borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 25, fontWeight: 700, color: "#fff", background: K.wal, opacity: newQ }}>pointer to B</Abs> : null}
      <Wire pts={[[BX + 110, rowY(2) + 42], [BX + 110, 540], [940, 540], [940, TB.y]]} draw={wire2} color={K.wal} w={5} arrow />
      {t > B.same ? <Badge x={BX + 240} y={rowY(2) - 24} show={pop(t, B.same, 0.4)} bg={K.walBg} color={K.wal} size={26}>same pointer</Badge> : null}
      {/* value B joined again for SELECT body */}
      {joinQ > 0 ? <Bar x={BX} y={rowY(2)} ww={LONG * io(t, B.join, 0.5)} tone={K.wal} bg={K.walBg} label="B: 100,000 bytes, joined" fill={HEX} o={joinQ} /> : null}

      {/* ---- the TOAST table ---- */}
      {toastQ > 0 ? <Abs x={0} y={0} w={1} h={1} style={{ opacity: toastQ * (1 - Math.max(notRead, on(t, l(7) - 0.2, B.ptr + 0.3, 0.3)) * 0.55), transform: `translateY(${(1 - toastQ) * 50}px)` }}>
        <Abs x={TB.x} y={TB.y} w={TB.w} h={TB.h} style={{ borderRadius: 34, background: "#fff", border: `3px solid ${hotTB > 0.5 ? K.wal : K.line}`, boxShadow: hotTB > 0.5 ? "0 26px 46px -24px rgba(24,32,48,.35)" : "none" }} />
        <Abs x={60} y={TB.y + 24} h={60} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 33, fontWeight: 700, whiteSpace: "nowrap" }}>
          <Icon n="db" size={38} color={K.wal} />TOAST table<span style={{ fontFamily: MONO, fontSize: 25, fontWeight: 600, color: K.sub }}>schema pg_toast</span>
        </Abs>
        {[["chunk_id", 70, B.cid], ["chunk_seq", 250, B.cseq], ["chunk_data", 520, B.cdata]].map(([s, x, a], k) => { const h = on(t, a as number, (a as number) + 1.1, 0.2); return (
          <Abs key={k} x={(x as number) - 10} y={TB.y + 100} h={46} style={{ borderRadius: 12, padding: "0 10px", background: h > 0.5 ? K.wal : "transparent", color: h > 0.5 ? "#fff" : K.sub, fontFamily: MONO, fontSize: 25, fontWeight: 700, lineHeight: "46px", whiteSpace: "nowrap" }}>{s}</Abs>); })}
        <Abs x={60} y={TB.y + 150} w={880} style={{ height: 3, background: K.line }} />
        {Array.from({ length: NCH }, (_, k) => { const at = B.chunks + k * 0.24 + 0.7, q2 = p(t, at - 0.1, 0.3), hl = on(t, B.crow + k * 0.1, B.crow + 1.3, 0.2) + on(t, B.same + 0.4, B.copied + 0.6, 0.3); return q2 <= 0 ? null : <React.Fragment key={k}>
          <Abs x={56} y={chunkY(k) - 34} w={888} h={68} style={{ borderRadius: 14, background: hl > 0.5 ? "rgba(232,100,12,.08)" : "transparent", border: `2px solid ${hl > 0.5 ? K.wal : "transparent"}` }} />
          <Txt x={90} y={chunkY(k) - 17} size={27} mono weight={700} color={K.wal} o={q2}>B</Txt>
          <Txt x={290} y={chunkY(k) - 17} size={27} mono weight={650} o={q2}>{String(k)}</Txt>
        </React.Fragment>; })}
        {t > B.b2k + 0.3 ? <Txt x={90} y={chunkY(NCH) - 20} size={27} mono weight={650} color={K.sub} o={p(t, B.b2k + 0.3, 0.4)}>B    ...  more chunks of the same value</Txt> : null}
        {notRead > 0 ? <Badge x={640} y={TB.y + 30} show={notRead} bg={K.ink} icon="eyeoff" size={26}>not read</Badge> : null}
        {t > B.copied ? <Badge x={610} y={TB.y + 30} show={pop(t, B.copied, 0.45)} bg={K.ok} icon="check" size={26}>not copied</Badge> : null}
      </Abs> : null}
      {/* chunks resting in the table after they land */}
      {t > B.chunks + 0.7 ? Array.from({ length: NCH }, (_, k) => { const at = B.chunks + k * 0.24 + 0.7; return t < at ? null : <Abs key={k} x={520} y={chunkY(k) - 34} w={330} h={68} style={{ borderRadius: 14, background: K.walBg, border: `3px solid ${K.wal}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 22, fontWeight: 680, color: K.wal, whiteSpace: "nowrap", opacity: 1 - notRead * 0.55 }}>{t > B.b2k ? "~2,000 bytes" : HEX.slice(k * 9, k * 9 + 9)}</Abs>; }) : null}
      {/* reading the chunks back */}
      <Wire pts={[[940, TB.y], [940, 384], [BX + 110, 384], [BX + 110, rowY(1) + 42]]} draw={flowUp > 0 ? 1 : 0} color={K.wal} w={5} flow={flowUp} />
    </World>
  );
};

// ===== 4. Storage strategies =====
const stCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: 8, rx: 3 }, { t: T.strat + 0.5, x: 500, y: 470, s: 1.06, ry: -2, d: 2 }, { t: l(11) - 0.3, x: 500, y: 500, s: 1.06, ry: 3, d: 1.4 }];
type Can = "yes" | "no" | "last";
const STRAT: { k: string; c: Can; o: Can; at: number; ca: number; oa: number; note?: string }[] = [
  { k: "extended", c: "yes", o: "yes", at: w(10, "extended") - 0.1, ca: w(10, "compresses") - 0.1, oa: w(10, "moves") - 0.1, note: "default for text" },
  { k: "external", c: "no", o: "yes", at: w(11, "external") - 0.1, ca: w(11, "without") - 0.1, oa: w(11, "moves", 0) - 0.1 },
  { k: "main", c: "yes", o: "last", at: w(11, "main") - 0.1, ca: w(11, "compresses") - 0.1, oa: w(11, "last") - 0.1 },
  { k: "plain", c: "no", o: "no", at: w(11, "plain") - 0.1, ca: w(11, "neither") - 0.15, oa: w(11, "neither") - 0.05 },
];
const Strat: React.FC = () => {
  const t = useT();
  if (t < T.strat - 0.05 || t > T.demo + 0.5) return null;
  let cur = -1; STRAT.forEach((s, i) => { if (t > s.at) cur = i; });
  const cell = (v: Can, at: number, x: number, y: number) => { const q = pop(t, at, 0.4); if (q <= 0) return null; const c = v === "yes" ? [K.ok, K.okBg] : v === "no" ? [K.bad, K.badBg] : [K.sub, K.soft];
    return <Abs x={x} y={y} w={210} h={70} style={{ borderRadius: 18, background: c[1], color: c[0], display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: SANS, fontSize: 28, fontWeight: 720, transform: `scale(${mix(0.7, 1, q)})`, opacity: Math.min(1, q * 2), whiteSpace: "nowrap" }}>{v === "last" ? "last resort" : <><Icon n={v === "yes" ? "check" : "x"} size={34} color={c[0]} sw={3} />{v === "yes" ? "yes" : "no"}</>}</Abs>; };
  return (
    <World a={T.strat} b={T.demo} cam={stCam} from="right">
      <Card x={30} y={0} w={940} h={1000}>
        <Txt x={56} y={48} size={27} weight={680} color={K.sub} ls={2.5} o={p(t, l(10) - 0.1, 0.4)}>PER COLUMN</Txt>
        <Txt x={56} y={88} size={62} weight={770} ls={-2.4} o={p(t, w(10, "storage") - 0.25, 0.5)}>Storage strategy</Txt>
        <Txt x={420} y={208} size={28} weight={680} color={K.sub} o={p(t, w(10, "strategy") - 0.1, 0.4)}>compress</Txt>
        <Txt x={660} y={208} size={28} weight={680} color={K.sub} o={p(t, w(10, "strategy"), 0.4)}>move out</Txt>
        {STRAT.map((s, i) => { const q = p(t, s.at - 0.15, 0.45), y = 262 + i * 176, hot = cur === i; return q <= 0 ? null : <React.Fragment key={s.k}>
          <Abs x={46} y={y + (1 - q) * 30} w={848} h={150} style={{ borderRadius: 28, background: "#fff", border: `${hot ? 5 : 3}px solid ${hot ? K.ink : K.line}`, opacity: Math.min(1, q * 2), boxShadow: hot ? "0 26px 40px -22px rgba(24,32,48,.4)" : "none" }} />
          <Abs x={72} y={y + 40} w={300} h={70} style={{ borderRadius: 16, background: K.term, color: "#fff", fontFamily: MONO, fontSize: 31, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: q }}>{s.k}</Abs>
          {s.note ? <Txt x={74} y={y + 116} size={23} weight={650} color={K.sub} o={p(t, w(10, "default") - 0.1, 0.4)}>{s.note}</Txt> : null}
          {cell(s.c, s.ca, 410, y + 40)}{cell(s.o, s.oa, 650, y + 40)}
        </React.Fragment>; })}
      </Card>
    </World>
  );
};

// ===== 5. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ", D3 = "appdb(# ";
const D = {
  ct: l(12) + 0.12, rt: w(12, "Our") - 0.3, rto: w(12, "TOAST") - 0.15,
  i1: l(13) + 0.1, i2: w(13, "100,000") - 0.35, i3: w(13, "same") - 0.45,
  s1: l(14) + 0.02, r1: w(14, "small") + 0.3, r2: w(14, "compressed") - 0.3, r3: w(15, "random") - 0.2,
  c1: w(15, "That") - 0.3, co: w(15, "51") + 0.05,
  pi: l(16) + 0.05, hp: w(16, "pageinspect") + 0.2, hpo: w(16, "whole") - 0.3,
  up: l(17) + 0.12, sc: w(17, "chunk") - 0.4, sco: w(17, "same") - 0.35,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(13) - 0.1, lines: [
    { t: D.ct, pr: DB, s: "CREATE TABLE docs (id int,", cps: 60 }, { t: D.ct + 0.5, pr: D3, s: "  title text, body text);", cps: 60 }, { t: D.ct + 1.0, k: "out", s: "CREATE TABLE" },
    { t: D.rt, pr: DB, s: "SELECT reltoastrelid::regclass", cps: 70 }, { t: D.rt + 0.5, pr: D2, s: "  FROM pg_class WHERE relname = 'docs';", cps: 80 },
    { t: D.rto, k: "out", s: "      reltoastrelid" }, { t: D.rto, k: "out", s: "-------------------------" }, { t: D.rto + 0.05, k: "out", s: " pg_toast.pg_toast_16442" }, { t: D.rto + 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(12, "pg_toast") - 0.1, line: 7, col: 1, len: 8, color: K.wal }] },
  { from: l(13) - 0.1, to: l(14) - 0.1, lines: [
    { t: D.i1, pr: DB, s: "INSERT INTO docs VALUES", cps: 70 }, { t: D.i1 + 0.4, pr: D2, s: "  (1, 'small', repeat('a', 100)),", cps: 80 }, { t: D.i2, pr: D2, s: "  (2, 'repeats', repeat('x', 100000));", cps: 80 },
    { t: D.i2 + 0.6, k: "out", s: "INSERT 0 2" },
    { t: D.i3, pr: DB, s: "INSERT INTO docs SELECT 3, 'random',", cps: 90 }, { t: D.i3 + 0.45, pr: D2, s: "  string_agg(md5(random()::text), '')", cps: 90 }, { t: D.i3 + 0.9, pr: D2, s: "  FROM generate_series(1, 3125);", cps: 90 },
    { t: D.i3 + 1.35, k: "out", s: "INSERT 0 1" },
  ], marks: [{ t: w(13, "repeated") - 0.1, line: 2, col: 25, len: 19, color: K.ok }, { t: w(13, "random") - 0.1, line: 5, col: 10, len: 35, color: K.wal }] },
  { from: l(14) - 0.1, to: D.c1 - 0.05, lines: [
    { t: D.s1, pr: DB, s: "SELECT id, length(body),", cps: 110 }, { t: D.s1 + 0.24, pr: D2, s: "  pg_column_size(body) stored,", cps: 110 }, { t: D.s1 + 0.54, pr: D2, s: "  pg_column_compression(body) comp,", cps: 110 },
    { t: D.s1 + 0.88, pr: D2, s: "  pg_column_toast_chunk_id(body) chunk", cps: 110 }, { t: D.s1 + 1.24, pr: D2, s: "  FROM docs;", cps: 110 },
    { t: D.r1 - 0.1, k: "out", s: " id | length | stored | comp | chunk" }, { t: D.r1 - 0.1, k: "out", s: "----+--------+--------+------+-------" },
    { t: D.r1, k: "out", s: "  1 |    100 |    101 |      |" }, { t: D.r2, k: "out", s: "  2 | 100000 |   1156 | pglz |" }, { t: D.r3, k: "out", s: "  3 | 100000 | 100000 |      | 16447" }, { t: D.r3, k: "out", s: "(3 rows)" },
  ], marks: [{ t: w(14, "stored") - 0.1, line: 7, col: 18, len: 3, color: K.page }, { t: w(14, "pglz") - 0.1, line: 8, col: 24, len: 4, color: K.ok }, { t: w(14, "1,156") - 0.1, line: 8, col: 17, len: 4, color: K.ok },
    { t: w(15, "not") - 0.1, line: 9, col: 15, len: 6, color: K.bad }, { t: w(15, "chunk") - 0.15, line: 9, col: 31, len: 5, color: K.wal }] },
  { from: D.c1 - 0.05, to: l(16) - 0.1, lines: [
    { t: D.c1, pr: DB, s: "SELECT count(*), max(length(chunk_data))", cps: 150 }, { t: D.c1 + 0.3, pr: D2, s: "  FROM pg_toast.pg_toast_16442", cps: 150 }, { t: D.c1 + 0.53, pr: D2, s: " WHERE chunk_id = 16447;", cps: 150 },
    { t: D.co - 0.05, k: "out", s: " count | max" }, { t: D.co - 0.05, k: "out", s: "-------+------" }, { t: D.co, k: "out", s: "    51 | 1996" }, { t: D.co, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.co + 0.1, line: 5, col: 4, len: 2, color: K.wal }, { t: w(15, "1,996") - 0.1, line: 5, col: 10, len: 4, color: K.wal }] },
  { from: l(16) - 0.1, to: l(17) - 0.1, lines: [
    { t: D.pi, pr: DB, s: "CREATE EXTENSION pageinspect;", cps: 100 }, { t: D.pi + 0.35, k: "out", s: "CREATE EXTENSION" },
    { t: D.hp, pr: DB, s: "SELECT lp, lp_len FROM heap_page_items(", cps: 110 }, { t: D.hp + 0.4, pr: D3, s: "  get_raw_page('docs', 0));", cps: 110 },
    { t: D.hpo, k: "out", s: " lp | lp_len" }, { t: D.hpo, k: "out", s: "----+--------" }, { t: D.hpo + 0.05, k: "out", s: "  1 |    135" }, { t: D.hpo + 0.05, k: "out", s: "  2 |   1192" }, { t: D.hpo + 0.1, k: "out", s: "  3 |     53" }, { t: D.hpo + 0.1, k: "out", s: "(3 rows)" },
  ], marks: [{ t: w(16, "53") - 0.1, line: 8, col: 10, len: 2, color: K.wal }] },
  { from: l(17) - 0.1, to: 999, lines: [
    { t: D.up, pr: DB, s: "UPDATE docs SET title = 'renamed'", cps: 90 }, { t: D.up + 0.45, pr: D2, s: " WHERE id = 3;", cps: 90 }, { t: D.up + 0.75, k: "out", s: "UPDATE 1" },
    { t: D.sc, pr: DB, s: "SELECT pg_column_toast_chunk_id(body)", cps: 110 }, { t: D.sc + 0.38, pr: D2, s: "  FROM docs WHERE id = 3;", cps: 110 },
    { t: D.sco, k: "out", s: " pg_column_toast_chunk_id" }, { t: D.sco, k: "out", s: "--------------------------" }, { t: D.sco + 0.05, k: "out", s: "                    16447" }, { t: D.sco + 0.05, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(17, "title") - 0.1, line: 0, col: 32, len: 9, color: K.page }, { t: w(17, "16447") - 0.15, line: 7, col: 20, len: 5, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 470, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 470, s: 1.06, ry: 2, d: 2 },
  { t: l(13) - 0.2, x: 500, y: 462, s: 1.07, ry: -3 }, { t: l(14) - 0.2, x: 500, y: 470, s: 1.05, ry: 4 }, { t: w(15, "random") - 0.3, x: 500, y: 478, s: 1.07, ry: -3 },
  { t: D.c1 - 0.2, x: 500, y: 470, s: 1.05, ry: 3 }, { t: l(16) - 0.2, x: 500, y: 474, s: 1.07, ry: -4 }, { t: l(17) - 0.2, x: 500, y: 470, s: 1.05, ry: 4, rx: 2 },
];
const Under: React.FC = () => {
  const t = useT();
  const tilesOn = t > l(13) + 0.2 && t < D.c1 - 0.05;
  const idle = { s: "", st: "idle" as const, at: 0 };
  return <>
    {t < l(13) - 0.1 ? <>
      <Info x={30} w={456} at={w(12, "table", 1) - 0.1} big="reltoastrelid" small="pg_class points to it" tone={K.page} bg={K.pageBg} />
      <Info x={514} w={456} at={w(12, "pg_toast") - 0.1} big="pg_toast" small="the schema it lives in" tone={K.wal} bg={K.walBg} />
    </> : null}
    {tilesOn ? <StateTiles from={l(13) + 0.3} question="Where is each body?" tiles={[
      { icon: "log", name: "small", now: t > D.r1 ? { s: "in the row", st: "ok", at: D.r1 } : idle },
      { icon: "log", name: "repeats", tone: K.ok, now: t > w(14, "compressed") - 0.1 ? { s: "compressed", st: "ok", at: w(14, "compressed") - 0.1 } : idle },
      { icon: "db", name: "random", tone: K.wal, now: t > w(15, "moved") - 0.1 ? { s: "in TOAST", st: "no", at: w(15, "moved") - 0.1 } : idle },
    ]} /> : null}
    {t > D.c1 - 0.05 && t < l(16) - 0.1 ? <>
      <Info x={30} w={456} at={D.co} big="51 chunks" small="for one 100,000-byte value" tone={K.wal} bg={K.walBg} />
      <Info x={514} w={456} at={w(15, "1,996") - 0.15} big="max 1,996" small="bytes in one chunk" tone={K.wal} bg={K.walBg} />
    </> : null}
    {t > l(16) - 0.1 && t < l(17) - 0.1 ? <>
      <Info x={30} w={456} at={w(16, "53") - 0.1} big="53 bytes" small="the whole row on the page" tone={K.page} bg={K.pageBg} />
      <Info x={514} w={456} at={w(16, "page") - 0.1} big="18 of them" small="the pointer to TOAST" tone={K.wal} bg={K.walBg} />
    </> : null}
    {t > l(17) - 0.1 ? <>
      <Info x={30} w={456} at={w(17, "chunk") - 0.1} big="UPDATE 1" small="a new row version" tone={K.page} bg={K.pageBg} />
      <Info x={514} w={456} at={w(17, "16447") - 0.1} big="16447" small="same chunks, not copied" tone={K.ok} bg={K.okBg} />
    </> : null}
  </>;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title="psql: PostgreSQL 18, database appdb" pages={pages} />
      <Under />
    </World>
  );
};

// ===== 6. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 480, s: 1.05, ry: -3, d: 3 }, { t: w(19, "pg_table_size") - 0.3, x: 500, y: 500, s: 1.05, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "Common") - 0.1} rightAt={w(19, "pg_table_size") - 0.05}
    wrong={[{ s: "Table size =", at: w(18, "checking") }, { s: "pg_relation_size", at: w(18, "pg_relation_size") }]}
    right={<>pg_table_size{"\n"}<span style={{ color: K.ink }}>includes </span><span style={{ color: K.wal }}>TOAST</span></>}
    lanes={[{ a: "relation", b: "main fork only", c: "8192 bytes", tone: K.bad, at: w(18, "main") - 0.1 }, { a: "table", b: "plus the TOAST table", c: "152 kB", tone: K.ok, at: w(19, "152") - 0.15 }]} />
);
const MythExtra: React.FC = () => {
  const t = useT();
  if (t < T.myth - 0.05 || t > T.tip + 0.5) return null;
  const at = w(19, "pg_total_relation_size") - 0.1;
  return <World a={T.myth} b={T.tip} cam={mythCam} from="right">
    {t > at - 0.3 ? <Badge x={60} y={990} show={pop(t, at, 0.5)} bg={K.ink} icon="index" size={31}>pg_total_relation_size: + indexes</Badge> : null}
  </World>;
};

// ===== 7. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(20, "select") - 0.3, x: 500, y: 510, s: 1.06, ry: -3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const head = "Wide columns live in TOAST", ms = w(20, "Measure") - 0.1, sel = w(20, "select") - 0.1, need = w(20, "need") - 0.3;
  const row = (y: number, at: number, tone: string, bg: string, icon: string, code: string, note: string) => { const q = pop(t, at, 0.45); return q <= 0 ? null : <Abs x={56} y={y} w={828} h={128} style={{ borderRadius: 26, background: "#fff", border: `3px solid ${tone}`, display: "flex", alignItems: "center", gap: 22, padding: "0 24px", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 24}px)`, whiteSpace: "nowrap" }}>
    <span style={{ width: 76, height: 76, borderRadius: 20, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Icon n={icon} size={44} color={tone} sw={2.6} /></span>
    <span><div style={{ fontFamily: MONO, fontSize: 31, fontWeight: 700 }}>{code}</div><div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: K.sub, marginTop: 4 }}>{note}</div></span>
  </Abs>; };
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={960}>
        <Badge x={56} y={48} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={140} size={fit(head, 830, 74)} weight={770} ls={-3} o={p(t, w(20, "wide") - 0.25)}>{head}</Txt>
        <Txt x={58} y={270} size={30} weight={700} color={K.sub} o={p(t, ms, 0.4)}>Measure size with</Txt>
        {row(320, ms, K.ok, K.okBg, "check", "pg_table_size('docs')", "counts the TOAST table too")}
        <Txt x={58} y={500} size={30} weight={700} color={K.sub} o={p(t, sel, 0.4)}>Read the big column only when needed</Txt>
        {row(550, sel, K.bad, K.badBg, "x", "SELECT * FROM docs;", "reads the chunks of every TOASTed body")}
        {row(700, need, K.ok, K.okBg, "check", "SELECT id, title FROM docs;", "the TOAST table is not read")}
      </Card>
    </World>
  );
};

// ===== 8. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(22) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="Where big values go" focusAt={w(22, "UPDATE") - 0.05} focus={[3]}
    rows={[
      { at: w(21, "Rows") - 0.1, icon: "mem", a: "Over ~2 kB: toasted", b: "a row never spans two pages", tone: K.page, bg: K.pageBg },
      { at: w(21, "Compression") - 0.1, icon: "bolt", a: "Compress first", b: "it stays in the row if it fits", tone: K.ok, bg: K.okBg },
      { at: w(21, "chunks") - 0.1, icon: "index", a: "Then chunks", b: "about 2,000 bytes each, in the TOAST table", tone: K.wal, bg: K.walBg },
      { at: w(22, "18-byte") - 0.1, icon: "log", a: "An 18-byte pointer", b: "an UPDATE of other columns keeps it", tone: K.wal, bg: K.walBg },
    ]} />
);

// ===== 9. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  const a = pop(t, w(23, "free") + 0.1, 0.5), b = pop(t, w(23, "visibility") + 0.1, 0.5);
  const fills = [0.3, 0.85, 0.55, 0.12], bits = ["1", "0", "1", "1"];
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={52} title={[{ s: "Free Space Map and", at: w(23, "free") }, { s: "Visibility Map", at: w(23, "visibility") }]} followAt={w(23, "Follow") + 0.1} sendAt={w(23, "send")}>
      {a > 0 ? fills.map((f, i) => <Abs key={i} x={60 + i * 118} y={360} w={98} h={150} style={{ borderRadius: 14, border: `3px solid ${K.page}`, background: "#fff", overflow: "hidden", opacity: Math.min(1, a * 2), transform: `translateY(${(1 - a) * 20}px)` }}>
        <Abs x={0} y={144 * f} w={92} h={144 * (1 - f)} style={{ background: K.pageBg }} />
      </Abs>) : null}
      {a > 0 ? <Txt x={60} y={526} size={25} weight={650} color={K.sub} o={a}>how full is each page?</Txt> : null}
      {b > 0 ? bits.map((s, i) => <Abs key={i} x={560 + i * 82} y={400} w={68} h={68} style={{ borderRadius: 14, background: s === "1" ? K.okBg : K.soft, border: `3px solid ${s === "1" ? K.ok : K.line}`, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: s === "1" ? K.ok : K.sub, lineHeight: "62px", textAlign: "center", opacity: Math.min(1, b * 2) }}>{s}</Abs>) : null}
      {b > 0 ? <Txt x={560} y={526} size={25} weight={650} color={K.sub} o={b}>all-visible bits</Txt> : null}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "big") - 0.3, scene: "title", x: 200, y: 800, d: 0.8 }, { t: w(1, "goes") - 0.3, scene: "title", x: 800, y: 800, d: 0.8 },
  { t: T.board + 0.3, scene: "board", x: 300, y: 120 }, { t: B.row - 0.3, scene: "board", x: 230, y: rowY(0) + 20, d: 0.6 }, { t: B.span - 0.2, scene: "board", x: 990, y: rowY(0) + 30, d: 0.8 },
  { t: B.wider - 0.3, scene: "board", x: THR + 20, y: 300, d: 0.6 }, { t: B.toast - 0.3, scene: "board", x: 300, y: 420, d: 0.6 },
  { t: B.comp - 0.3, scene: "board", x: BX + 600, y: rowY(0) + 20, d: 0.6 }, { t: B.shrink - 0.3, scene: "board", x: BX + 160, y: rowY(0) + 20, d: 0.8 }, { t: B.stay - 0.3, scene: "board", x: BX + 420, y: rowY(0) + 10 },
  { t: B.rnd - 0.3, scene: "board", x: BX + 400, y: rowY(1) + 20 }, { t: B.moves - 0.3, scene: "board", x: BX + 200, y: rowY(1) + 20, d: 0.5, click: true }, { t: B.tt - 0.3, scene: "board", x: 400, y: TB.y + 60 },
  { t: B.cut - 0.3, scene: "board", x: 500, y: 650, d: 0.5, click: true }, { t: B.chunks + 0.4, scene: "board", x: 700, y: chunkY(2) + 20, d: 0.9 },
  { t: B.cid - 0.3, scene: "board", x: 160, y: TB.y + 130, d: 0.4 }, { t: B.cseq - 0.3, scene: "board", x: 350, y: TB.y + 130, d: 0.4 }, { t: B.cdata - 0.3, scene: "board", x: 650, y: TB.y + 130, d: 0.4 },
  { t: B.main - 0.3, scene: "board", x: 250, y: rowY(1) + 20 }, { t: B.ptr - 0.3, scene: "board", x: BX + 100, y: rowY(1) + 20, d: 0.5 }, { t: B.wire, scene: "board", x: 950, y: 700, d: 1.1 },
  { t: B.skip - 0.3, scene: "board", x: 700, y: 110, d: 0.6, click: true }, { t: B.never - 0.3, scene: "board", x: 760, y: TB.y + 60 }, { t: B.sel - 0.3, scene: "board", x: 700, y: 110, d: 0.5, click: true }, { t: B.join - 0.2, scene: "board", x: BX + 500, y: rowY(2) + 20 },
  { t: B.upd - 0.3, scene: "board", x: 760, y: 110, d: 0.5, click: true }, { t: B.nv - 0.3, scene: "board", x: 250, y: rowY(2) + 20 }, { t: B.same - 0.3, scene: "board", x: BX + 300, y: rowY(2) + 10 }, { t: B.copied - 0.3, scene: "board", x: 760, y: TB.y + 80 },
  ...STRAT.flatMap((s, i) => [{ t: s.at - 0.35, scene: "strat", x: 300, y: 320 + i * 176, d: 0.5 }, { t: s.oa - 0.35, scene: "strat", x: 790, y: 320 + i * 176, d: 0.5 }]),
  { t: D.ct - 0.2, scene: "demo", x: 860, y: 560 }, { t: w(12, "pg_toast") - 0.4, scene: "demo", ...tp(7, 9), d: 0.5 },
  { t: w(13, "repeated") - 0.4, scene: "demo", ...tp(2, 44), d: 0.5 }, { t: w(13, "random") - 0.4, scene: "demo", ...tp(5, 45), d: 0.5 },
  { t: w(14, "small") - 0.3, scene: "demo", x: 200, y: 870 }, { t: w(14, "pglz") - 0.4, scene: "demo", ...tp(8, 28), d: 0.5 }, { t: w(15, "chunk") - 0.45, scene: "demo", ...tp(9, 36), d: 0.5 },
  { t: D.co - 0.3, scene: "demo", ...tp(5, 6), d: 0.4 }, { t: w(16, "53") - 0.4, scene: "demo", ...tp(8, 12), d: 0.5 }, { t: w(17, "16447") - 0.45, scene: "demo", ...tp(7, 25), d: 0.5 }, { t: w(17, "16447") + 0.3, scene: "demo", x: 820, y: 820 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(19, "pg_table_size") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(19, "152") - 0.3, scene: "myth", x: 890, y: 850 }, { t: w(19, "pg_total_relation_size") - 0.2, scene: "myth", x: 760, y: 1020 },
  { t: w(20, "wide") - 0.3, scene: "tip", x: 880, y: 200 }, { t: w(20, "Measure") - 0.3, scene: "tip", x: 820, y: 390 }, { t: w(20, "select") - 0.3, scene: "tip", x: 820, y: 620 }, { t: w(20, "need") - 0.4, scene: "tip", x: 820, y: 770 },
  { t: w(21, "Rows") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(21, "Compression") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(21, "chunks") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(22, "18-byte") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 700, y: 480 }, { t: w(23, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(23, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, strat: stCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One big value" }, { t: l(2) - 0.2, name: "A row must fit in a page" }, { t: l(4) - 0.2, name: "Step 1: compress" }, { t: l(5) - 0.2, name: "Step 2: move out of line" },
  { t: l(7) - 0.2, name: "The 18-byte pointer" }, { t: l(9) - 0.2, name: "What if you UPDATE?" }, { t: T.strat, name: "Storage strategies" }, { t: T.demo, name: "Proof in psql" },
  { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, B.moves, T.strat, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "large") - 0.3 + i * 0.2), w(1, "big") - 0.45, w(1, "where") - 0.45, w(1, "goes") - 0.45, B.page, B.row, B.kb2, B.toast, B.rnd, B.ptr, B.nv,
    ...STRAT.flatMap((s) => [s.ca, s.oa]), w(20, "Measure") - 0.1, w(20, "select") - 0.1, w(21, "Rows"), w(21, "Compression"), w(21, "chunks"), w(22, "18-byte"), w(23, "send")),
  ...at("land", B.two, B.shrink + 0.6, ...Array.from({ length: NCH }, (_, k) => B.chunks + k * 0.24 + 0.7), w(15, "51")),
  ...at("chime", B.stay, B.copied, w(17, "16447")),
];

export const META: Meta = { ep: 51, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep051: React.FC = () => (
  <Studio ep={51} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Strat /><Demo /><Myth /><MythExtra /><Tip /><Recap /><Outro />
  </Studio>
);
