// Episode 43: the worked example for the "Studio" look. One living diagram (Board) follows a single
// INSERT from client to disk, then the same story is proven in psql.
// Every time below comes from a spoken word: l(line) and w(line, "word"), see kit.tsx.
import React from "react";
import words from "../../episodes/ep043/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 170.7;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(19) - 0.2, tip: l(20) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "much")} cmd="INSERT INTO orders ..."
    lines={[[{ s: "An INSERT", at: w(0, "An") }, { s: " is", at: w(0, "is") }], [{ s: "much more", at: w(0, "much"), tone: K.wal }], [{ s: "than writing", at: w(0, "than") }], [{ s: "a row.", at: w(0, "row") - 0.3 }]]}
    parts={[{ icon: "cpu", name: "backend" }, { icon: "mem", name: "page" }, { icon: "log", name: "WAL", tone: K.wal }, { icon: "index", name: "index" }, { icon: "disk", name: "disk" }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={43} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["What happens", "during an INSERT?"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "client") - 0.1}
    stops={[{ icon: "client", name: "client", at: w(1, "client") }, { icon: "mem", name: "memory", at: w(1, "client") + 0.35, lag: 0.1 }, { icon: "disk", name: "disk", at: w(1, "disk"), tone: K.wal }]} />
);

// ===== 3. The living diagram =====
const cell = (c: number, r: number): [number, number] => [64 + c * 86, 336 + r * 82];
const SLOT = (i: number): [number, number] => [62 + i * 296, 692];
const WALROW = (i: number): [number, number] => [58, 972 + i * 52];
const REC = ["Heap INSERT", "Btree INSERT_LEAF", "COMMIT"];
const B = {
  sql: w(2, "INSERT") - 0.15, plan: w(2, "plans"), run: w(2, "runs"),
  mem: l(3) - 0.1, scan: w(3, "table"), pg: w(3, "enough") - 0.1, free: w(3, "free"), sb: w(3, "shared_buffers"),
  born: w(4, "new"), tup: w(4, "tuple"), drop: w(4, "goes"), dirty: w(4, "dirty"), old: w(4, "newer") - 0.2,
  rec: w(5, "creates") + 0.2, put: w(5, "puts"),
  ix: w(6, "index"), ixrow: w(6, "new"), ixwal: w(6, "WAL"),
  hid: w(7, "can't"), crash: w(7, "crashes"), never: w(7, "never"), back: l(8) - 0.15,
  com: w(8, "COMMIT", 0) - 0.1, crec: w(8, "commit", 1), wait: w(8, "waits"), flush: w(8, "flushed"),
  ok: w(9, "client"), dur: w(9, "durable"), only: w(9, "only", 1), late: w(10, "later"), ckpt: w(10, "checkpointer"), bg: w(10, "background"),
};
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 330, s: 1.03, rx: 4, ry: 6 },
  { t: T.board + 0.6, x: 500, y: 290, s: 1.06, ry: -2, d: 2.4 },
  { t: B.mem, x: 500, y: 440, s: 1.05, ry: 2 },
  { t: B.pg - 0.2, x: 640, y: 440, s: 1.34, ry: -3 },
  { t: B.sb - 0.7, x: 500, y: 470, s: 1.06, ry: 2 },
  { t: B.born - 0.3, x: 690, y: 330, s: 1.36, ry: -4 },
  { t: B.drop - 0.5, x: 690, y: 440, s: 1.6, ry: -2 },
  { t: B.old - 0.5, x: 590, y: 720, s: 1.12, rx: 2 },
  { t: l(5) - 0.4, x: 570, y: 250, s: 1.2, ry: 3 },
  { t: B.put - 0.45, x: 470, y: 620, s: 1.16, ry: -2 },
  { t: B.ix - 0.5, x: 640, y: 392, s: 1.42, ry: -3 },
  { t: l(7) - 0.4, x: 660, y: 352, s: 1.36, ry: 3 },
  { t: B.crash - 0.5, x: 500, y: 520, s: 1.04 },
  { t: B.back, x: 500, y: 215, s: 1.07, ry: -3 },
  { t: B.wait + 0.2, x: 480, y: 880, s: 1.08, rx: 2 },
  { t: l(9) - 0.3, x: 500, y: 215, s: 1.07, ry: 3 },
  { t: B.dur - 0.7, x: 290, y: 1000, s: 1.55, ry: 3 },
  { t: w(9, "but") - 0.1, x: 610, y: 720, s: 1.1, ry: -2 },
  { t: w(10, "example") - 0.2, x: 700, y: 820, s: 1.32, ry: -3 },
  { t: l(10) + 5.3, x: 500, y: 565, s: 0.9, rx: 3, d: 1.1 },
];
const Row: React.FC<{ y: number; ct: string; id: string; item: string; o?: number; col?: string; bg?: string; w: number; style?: any }> = ({ y, ct, id, item, o = 1, col = K.ink, bg = K.soft, w: ww, style }) => (
  <Abs x={18} y={y} w={ww} h={50} style={{ background: bg, borderRadius: 13, opacity: o, display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 25, fontWeight: 600, color: col, whiteSpace: "pre", padding: "0 16px", ...style }}>
    {ct ? <span style={{ color: col === K.ink ? K.sub : col, width: 110 }}>{ct}</span> : null}<span style={{ width: 46 }}>{id}</span>{item}
  </Abs>
);
const Rec: React.FC<{ at: [number, number]; s: string; w?: number; h?: number; o?: number; scale?: number; solid?: boolean }> = ({ at, s, w: ww = 280, h = 62, o = 1, scale = 1, solid }) => (
  <Abs x={at[0]} y={at[1]} w={ww} h={h} style={{ background: solid ? K.wal : K.walBg, color: solid ? "#fff" : K.wal, border: `3px solid ${K.wal}`, borderRadius: 15, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 660, fontSize: 24, letterSpacing: -0.5, whiteSpace: "nowrap", opacity: o, transform: `scale(${scale})` }}>{s}</Abs>
);
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const inMem = p(t, B.mem, 0.7), pgO = p(t, B.pg, 0.6), gone = on(t, B.crash + 0.15, B.back, 0.3);
  const landed = B.drop + 0.95, dirtyOn = pop(t, B.dirty, 0.45), clean = p(t, B.ckpt + 1.15, 0.4);
  const isDirty = t > B.dirty && t < B.ckpt + 1.15;
  const scanI = Math.floor(lin(t, B.scan, B.pg - B.scan) * 6), target: [number, number] = [1, 1];
  const tupPos = fly(t, B.drop, 0.95, [530, 196], [483, 460], 0);
  const bstat = t < B.plan - 0.1 ? "waiting for SQL" : t < B.run - 0.1 ? "planning ..." : t < B.com + 0.7 ? "running INSERT" : t < B.wait ? "COMMIT received" : t < B.flush + 0.7 ? "waiting: WAL flush" : "committed";
  const hotB = Math.max(on(t, w(2, "backend"), l(3)), on(t, l(5), B.put + 0.3), on(t, B.com + 0.6, B.flush + 0.9));
  // WAL records: born at the backend / index, parked in WAL buffers, flushed to pg_wal
  const recs = [
    { from: [640, 186] as [number, number], a: B.rec, go: B.put - 0.05 }, { from: [640, 566] as [number, number], a: B.ixwal - 0.15, go: B.ixwal + 0.15 }, { from: [640, 186] as [number, number], a: B.crec, go: B.crec + 0.55 },
  ];
  const wait = on(t, B.wait, B.flush + 0.7), flushed = B.flush + 0.75;
  const file3 = p(t, B.ckpt + 1.15, 0.4);
  const pgCopy = fly(t, B.ckpt + 0.25, 0.95, [470, 300], [560, 960], 60), copyO = on(t, B.ckpt + 0.2, B.ckpt + 1.25, 0.15);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1190} />
      {/* client and backend */}
      <Wire pts={[[330, 105], [590, 105]]} draw={p(t, w(2, "INSERT") - 0.5, 0.5)} w={4} color={t > B.ok - 0.1 && t < B.dur ? K.ok : "#c3c9d2"} />
      <Node x={36} y={40} w={296} h={130} icon="client" title="client" sub="appdb session" show={p(t, T.board + 0.35, 0.5)} hot={Math.max(on(t, T.board + 0.6, B.sql + 0.5), on(t, B.com - 0.5, B.com + 0.6), on(t, B.ok - 0.1, B.dur - 0.2))} tone={t > B.ok - 0.2 ? K.ok : K.ink} />
      <Node x={590} y={40} w={374} h={130} icon="cpu" title="backend process" sub={<span style={{ color: wait > 0.5 ? K.wal : K.sub }}>{bstat}</span>} show={p(t, w(2, "backend") - 0.5, 0.5)} hot={hotB} tone={wait > 0.5 ? K.wal : K.ink} />
      {/* what the backend does with the SQL */}
      {(() => { const q = p(t, w(2, "backend") - 0.2, 0.5), o = 1 - p(t, B.mem - 0.15, 0.35); return q * o > 0.01 ? <Abs x={36} y={226} w={928} h={400} style={{ opacity: q * o, transform: `translateY(${(1 - q) * 40}px)` }}>
        <Abs x={0} y={0} w={928} h={96} style={{ background: K.term, borderRadius: 26, color: "#fff", fontFamily: MONO, fontSize: 33, fontWeight: 560, lineHeight: "96px", paddingLeft: 34, whiteSpace: "pre" }}><span style={{ color: t > B.plan - 0.1 ? "#ff9a4d" : "#fff" }}>INSERT INTO</span> orders <span style={{ color: t > B.plan - 0.1 ? "#ff9a4d" : "#fff" }}>VALUES</span> (3, <span style={{ color: t > B.plan - 0.1 ? "#8fb4ff" : "#fff" }}>'lamp'</span>);</Abs>
        {[["pen", "parse", "check the SQL", w(2, "process")], ["index", "plan", "choose how", B.plan - 0.1], ["bolt", "run", "do the work", B.run - 0.1]].map(([ic, n, d, at], i) => { const h = t > (at as number) && (i === 2 || t < [B.plan - 0.1, B.run - 0.1][i]); return <React.Fragment key={i}>
          {i ? <Wire pts={[[i * 324 - 44, 224], [i * 324 - 4, 224]]} draw={p(t, (at as number) - 0.2, 0.3)} w={5} arrow color={K.ink} /> : null}
          <Node x={i * 324} y={144} w={280} h={166} icon={ic as string} title={n as string} sub={d as string} titleSize={40} show={p(t, w(2, "process") + i * 0.15)} hot={h ? 1 : 0} tone={i === 2 ? K.page : K.ink} />
        </React.Fragment>; })}
      </Abs> : null; })()}
      {/* shared memory */}
      <Abs x={30} y={212} w={940} h={574} style={{ borderRadius: 34, background: K.soft, border: gone > 0.5 ? `4px dashed ${K.bad}` : `3px solid ${K.line}`, opacity: inMem, transform: `translateY(${(1 - inMem) * 60}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "16px 26px", fontFamily: SANS, fontSize: 31, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="mem" size={38} />Shared memory</div>
      </Abs>
      <Abs x={0} y={0} w={1} h={1} style={{ opacity: inMem * (1 - gone * 0.86), filter: gone > 0.05 ? `grayscale(${gone})` : undefined }}>
        <Txt x={64} y={290} size={25} mono weight={t > B.sb - 0.1 && t < l(4) ? 800 : 560} color={t > B.sb - 0.1 && t < l(4) + 2 ? K.page : K.sub}>shared_buffers</Txt>
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = cell(i % 4, Math.floor(i / 4)), q = pop(t, B.mem + 0.35 + i * 0.045, 0.4), me = i === target[1] * 4 + target[0], scan = t > B.scan && t < B.pg && i === scanI;
          const fill = me && isDirty ? K.page : me && t > B.pg ? K.pageBg : "#fff";
          return <Abs key={i} x={x} y={y} w={74} h={70} style={{ borderRadius: 16, background: fill, border: `3px solid ${me && t > B.pg ? K.page : scan ? K.ink : K.line}`, transform: `scale(${q})` }} />;
        })}
        <Txt x={64} y={590} size={23} color={K.faint} o={p(t, B.mem + 1, 0.5)}>each square = one 8 kB page</Txt>
        {/* the orders page, opened up */}
        <Wire pts={[[cell(1, 1)[0] + 74, cell(1, 1)[1] + 35], [430, cell(1, 1)[1] + 35], [430, 400], [460, 400]]} draw={pgO} color={K.page} w={4} />
        <Abs x={460} y={282} w={490} h={244} style={{ background: "#fff", borderRadius: 26, border: `${isDirty ? 5 : 3}px solid ${t > B.pg ? K.page : K.line}`, opacity: pgO, transform: `translateX(${(1 - pgO) * -60}px) scale(${mix(0.85, 1, pgO)})`, transformOrigin: "0 50%" }}>
          <Txt x={22} y={15} size={27} weight={680}>orders, page 0</Txt>
          <Row y={62} w={440} ct="(0,1)" id="1" item="desk" o={p(t, B.pg + 0.3)} />
          <Row y={118} w={440} ct="(0,2)" id="2" item="chair" o={p(t, B.pg + 0.42)} />
          <Abs x={18} y={174} w={440} h={50} style={{ borderRadius: 13, border: `3px dashed ${t > B.free && t < landed ? K.page : K.line}`, background: t > B.free && t < landed ? K.pageBg : "transparent", fontFamily: SANS, fontSize: 25, fontWeight: 640, color: K.page, textAlign: "center", lineHeight: "43px", opacity: t < landed ? p(t, B.free - 0.1) : 0 }}>{t < B.drop + 0.4 ? "free space" : ""}</Abs>
        </Abs>
        {t > B.dirty ? <Badge x={800} y={291} show={clean > 0.01 ? Math.max(clean, 0.02) : dirtyOn} bg={clean > 0.01 ? K.ok : K.page} icon={clean > 0.01 ? "check" : "pen"}>{clean > 0.01 ? "clean" : "dirty"}</Badge> : null}
        {/* the tuple */}
        {t > B.born ? (
          <Abs x={tupPos[0]} y={tupPos[1]} w={440} h={50} style={{ borderRadius: 13, background: K.page, color: "#fff", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: MONO, fontSize: 25, fontWeight: 680, whiteSpace: "pre", opacity: p(t, B.born, 0.3), boxShadow: t < landed ? "0 24px 30px -10px rgba(33,96,232,.45)" : "none" }}>
            <span style={{ width: 110, opacity: p(t, landed) }}>(0,3)</span><span style={{ width: 46 }}>3</span>lamp
            {t > B.tup - 0.1 && t < B.dirty + 0.2 ? <span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 24, background: "rgba(255,255,255,.22)", borderRadius: 9, padding: "3px 12px", opacity: p(t, B.tup - 0.1) }}>tuple</span> : null}
            {t > B.hid - 0.1 && t < B.back ? <span style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center", fontFamily: SANS, fontSize: 23, background: "#fff", color: K.ink, borderRadius: 9, padding: "4px 12px", opacity: p(t, B.hid - 0.1) }}><Icon n="eyeoff" size={26} />only you</span> : null}
          </Abs>
        ) : null}
        {/* index page */}
        <Abs x={460} y={548} w={490} h={78} style={{ background: "#fff", borderRadius: 22, border: `3px solid ${t > B.ix && t < l(7) ? K.ink : K.line}`, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", fontFamily: MONO, fontSize: 25, fontWeight: 620, opacity: p(t, B.ix - 0.35), transform: `translateY(${(1 - p(t, B.ix - 0.35)) * 24}px)` }}>
          <Icon n="index" size={36} />orders_pkey
          <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>{["1", "2", "3"].map((k, i) => { const q = i < 2 ? 1 : pop(t, B.ixrow, 0.5); return <span key={k} style={{ width: 46, height: 46, lineHeight: "46px", textAlign: "center", borderRadius: 12, background: i < 2 ? K.soft : K.page, color: i < 2 ? K.ink : "#fff", transform: `scale(${q})` }}>{k}</span>; })}</span>
        </Abs>
        {/* WAL buffers */}
        <Txt x={64} y={648} size={25} mono weight={t > w(5, "WAL", 1) - 0.1 && t < l(6) ? 800 : 560} color={t > w(5, "WAL", 1) - 0.1 ? K.wal : K.sub} o={p(t, B.mem + 0.9, 0.5)}>WAL buffers</Txt>
        {[0, 1, 2].map((i) => <Abs key={i} x={SLOT(i)[0]} y={SLOT(i)[1]} w={280} h={62} style={{ borderRadius: 15, border: `3px dashed ${K.line}`, background: "#fff", opacity: p(t, B.mem + 0.9 + i * 0.08) }} />)}
        {recs.map((r, i) => {
          if (t < r.a) return null;
          const q = pop(t, r.a, 0.45), at = fly(t, r.go, 0.9, r.from, SLOT(i), i === 0 ? 90 : 40);
          return <Rec key={i} at={at} s={REC[i]} scale={q} o={Math.min(1, q * 2) * (t > flushed ? 0.45 : 1)} />;
        })}
        {on(t, w(5, "WAL", 0) - 0.05, B.put + 0.1) > 0 ? <Badge x={420} y={190} show={on(t, w(5, "WAL", 0) - 0.05, B.put)} bg={K.walBg} color={K.wal}>WAL record</Badge> : null}
      </Abs>
      {/* SQL packets */}
      {(() => { const q = on(t, B.sql - 0.35, B.sql + 1.25, 0.2), at = fly(t, B.sql + 0.05, 0.95, [300, 80], [520, 80]); return q > 0 ? <Abs x={at[0]} y={at[1]} h={50} style={{ background: K.ink, color: "#fff", borderRadius: 14, padding: "0 20px", lineHeight: "50px", fontFamily: MONO, fontSize: 26, fontWeight: 640, opacity: q }}>INSERT</Abs> : null; })()}
      {(() => { const q = on(t, B.com - 0.3, B.com + 1.15, 0.2), at = fly(t, B.com + 0.05, 0.9, [300, 80], [515, 80]); return q > 0 ? <Abs x={at[0]} y={at[1]} h={50} style={{ background: K.wal, color: "#fff", borderRadius: 14, padding: "0 20px", lineHeight: "50px", fontFamily: MONO, fontSize: 26, fontWeight: 660, opacity: q }}>COMMIT</Abs> : null; })()}
      {(() => { const q = on(t, l(9) + 0.5, B.dur + 0.2, 0.2), at = fly(t, l(9) + 0.95, 0.95, [490, 80], [330, 80]); return q > 0 ? <Abs x={at[0]} y={at[1]} h={50} style={{ background: K.ok, color: "#fff", borderRadius: 14, padding: "0 18px", display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 25, fontWeight: 660, opacity: q }}><Icon n="check" size={28} color="#fff" sw={3} />COMMIT</Abs> : null; })()}
      {/* crash what-if */}
      {gone > 0.01 ? <>
        <Badge x={330} y={405} show={pop(t, B.crash + 0.1, 0.4) * gone} bg={K.bad} icon="bolt" size={46}>crash here?</Badge>
        {t > B.never - 0.1 ? <Badge x={290} y={520} show={pop(t, B.never - 0.1, 0.4) * gone} bg="#fff" color={K.bad} size={35}>INSERT never committed</Badge> : null}
      </> : null}
      {/* disk */}
      {(() => { const q = p(t, B.old - 0.5, 0.6), q2 = Math.max(p(t, B.wait - 0.5, 0.6)); return <>
        <Wire pts={[[30, 838], [970, 838]]} draw={p(t, B.old - 0.5, 0.8)} dashed color="#aab1bc" w={5} />
        <Abs x={386} y={816} style={{ background: "#fff", padding: "0 20px", fontFamily: SANS, fontSize: 27, fontWeight: 680, color: K.sub, whiteSpace: "nowrap", opacity: q * (1 - p(t, B.ckpt - 0.5, 0.3)) }}>memory ↑&nbsp;&nbsp;&nbsp;↓ disk</Abs>
        <Node x={30} y={890} w={450} h={262} icon="log" title="pg_wal" show={q2} hot={Math.max(on(t, B.flush - 0.2, l(9) + 0.1), on(t, w(9, "row"), w(9, "but")))} tone={K.wal} />
        {[0, 1, 2].map((i) => { if (t < B.flush + 0.02 + i * 0.1) return null; const f = B.flush + 0.02 + i * 0.1, at = fly(t, f, 0.65, SLOT(i), WALROW(i)), q3 = io(t, f, 0.65); return <Rec key={i} at={at} s={REC[i]} w={mix(280, 394, q3)} h={mix(62, 45, q3)} solid />; })}
        {t > flushed ? <Badge x={274} y={908} show={pop(t, flushed + 0.1, 0.4)} bg={K.ok} icon="check">{t > B.dur - 0.1 ? "durable" : "flushed"}</Badge> : null}
        <Node x={520} y={890} w={450} h={262} icon="disk" title="data file" show={q} dim={on(t, l(5) - 0.2, B.wait + 0.2, 0.5)} hot={Math.max(on(t, B.old, l(5)), on(t, B.ckpt + 0.8, l(10) + 6))} tone={t > B.ckpt + 1 ? K.ok : K.ink}>
          <Row y={76} w={408} ct="" id="1" item="desk" /><Row y={130} w={408} ct="" id="2" item="chair" />
          <Row y={184} w={408} ct="" id="3" item="lamp" o={file3} bg={K.page} col="#fff" />
          {file3 < 0.5 && t > B.old ? <Abs x={18} y={184} w={408} h={50} style={{ borderRadius: 13, border: `3px dashed ${K.line}`, fontFamily: SANS, fontSize: 24, fontWeight: 620, color: K.sub, textAlign: "center", lineHeight: "44px" }}>{t > w(10, "written") ? "written later" : "no lamp yet"}</Abs> : null}
        </Node>
      </>; })()}
      {/* page goes out later */}
      <Wire pts={[[900, 534], [900, 534], [985, 534], [985, 800], [820, 800], [820, 884]]} draw={p(t, w(10, "written"), 1.1)} color={K.page} dashed w={5} arrow />
      {[["flag", "checkpointer", B.ckpt, 526], ["pen", "background writer", B.bg, 530]].map(([ic, n, at, x], i) => { const q = pop(t, (at as number) - 0.35, 0.45), h = t > (at as number) - 0.1 && (i === 1 || t < B.bg - 0.1); return q > 0 ? <Abs key={i} x={i ? 666 : 350} y={808} h={60} style={{ display: "flex", gap: 11, alignItems: "center", padding: "0 20px", background: h ? K.ink : "#fff", color: h ? "#fff" : K.ink, border: `3px solid ${K.ink}`, borderRadius: 18, fontFamily: SANS, fontWeight: 680, fontSize: 27, whiteSpace: "nowrap", transform: `scale(${q})` }}><Icon n={ic as string} size={30} color={h ? "#fff" : K.ink} />{n as string}</Abs> : null; })}
      {copyO > 0 ? <Abs x={pgCopy[0]} y={pgCopy[1]} w={380} h={110} style={{ background: K.page, color: "#fff", borderRadius: 22, opacity: copyO, fontFamily: SANS, fontSize: 31, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 34px 44px -14px rgba(33,96,232,.5)", transform: `scale(${1 - 0.15 * io(t, B.ckpt + 0.25, 0.95)})` }}>orders, page 0</Abs> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const D = {
  ins: w(11, "insert") - 0.1, sel: w(11, "then") - 0.1, res: w(12, "ctid") - 0.15,
  wq: w(13, "WAL") - 0.3, wr: l(14) - 0.1,
  dq: w(15, "table"), dr: w(15, "isdirty") + 0.15,
  stop: w(16, "Stopping"), start: w(16, "forces") + 0.1,
  lamp: l(17) - 0.2, redo: w(17, "PostgreSQL"),
  mug: w(18, "insert") - 0.15, ck: w(18, "CHECKPOINT") - 0.25, f: w(18, "isdirty") - 0.1,
};
const DB = "appdb=# ", D2 = "appdb-# ";
const pages: TermPage[] = [
  { from: T.demo, to: l(13) - 0.1, lines: [
    { t: D.ins, pr: DB, s: "INSERT INTO orders VALUES (3, 'lamp');" }, { t: D.sel - 0.45, k: "out", s: "INSERT 0 1" },
    { t: D.sel, pr: DB, s: "SELECT ctid, xmin, id FROM orders" }, { t: D.sel + 0.95, pr: D2, s: " WHERE id = 3;" },
    { t: D.res - 0.5, k: "out", s: " ctid  | xmin | id" }, { t: D.res - 0.5, k: "out", s: "-------+------+----" }, { t: D.res - 0.4, k: "out", s: " (0,3) |  757 |  3" }, { t: D.res - 0.4, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(12, "page") - 0.1, line: 6, col: 1, len: 5 }, { t: w(12, "xmin") - 0.1, line: 6, col: 10, len: 3, color: K.wal }] },
  { from: l(13) - 0.1, to: l(15) - 0.15, lines: [
    { t: l(13), k: "note", s: "-- :a, :b = LSN before and after the INSERT" },
    { t: D.wq, pr: DB, s: "SELECT resource_manager, record_type" }, { t: D.wq + 0.9, pr: D2, s: "  FROM pg_get_wal_records_info(" }, { t: D.wq + 1.65, pr: "appdb(# ", s: "       :'a', :'b');" },
    { t: D.wr - 0.35, k: "out", s: " resource_manager | record_type" }, { t: D.wr - 0.35, k: "out", s: "------------------+-------------" },
    { t: D.wr, k: "out", s: " Heap             | INSERT" }, { t: D.wr + 0.08, k: "out", s: " Btree            | INSERT_LEAF" }, { t: D.wr + 0.16, k: "out", s: " Transaction      | COMMIT" }, { t: D.wr + 0.16, k: "out", s: "(3 rows)" },
  ], marks: [{ t: w(14, "table") - 0.1, line: 6, col: 1, len: 25, color: K.wal }, { t: w(14, "primary") - 0.1, line: 7, col: 1, len: 30, color: K.wal }, { t: w(14, "commit") - 0.2, line: 8, col: 1, len: 25, color: K.wal }] },
  { from: l(15) - 0.15, to: l(16) - 0.1, lines: [
    { t: D.dq - 0.2, pr: DB, s: "SELECT isdirty FROM pg_buffercache" }, { t: D.dq + 0.7, pr: D2, s: " WHERE relfilenode =" }, { t: D.dq + 1.25, pr: D2, s: "  pg_relation_filenode('orders');" },
    { t: D.dr, k: "out", s: " isdirty" }, { t: D.dr, k: "out", s: "---------" }, { t: D.dr + 0.1, k: "out", s: " t" }, { t: D.dr + 0.1, k: "out", s: "(1 row)" },
  ], marks: [{ t: w(15, "true") - 0.1, line: 5, col: 1, len: 1 }] },
  { from: l(16) - 0.1, to: D.lamp, lines: [
    { t: w(16, "let's"), k: "note", s: "# test server only, never production" },
    { t: D.stop, pr: "$ ", s: "pg_ctl stop -m immediate" }, { t: D.stop + 1.1, k: "out", s: "waiting for server to shut down.... done" }, { t: D.stop + 1.5, k: "out", s: "server stopped" },
    { t: D.start, pr: "$ ", s: "pg_ctl start -l logfile" }, { t: D.start + 0.9, k: "out", s: "waiting for server to start.... done" }, { t: D.start + 1.2, k: "out", s: "server started" },
  ], marks: [{ t: w(16, "immediate") - 0.1, line: 1, col: 14, len: 12, color: K.bad }] },
  { from: D.lamp, to: l(18) - 0.1, lines: [
    { t: D.lamp, pr: DB, s: "SELECT * FROM orders WHERE id = 3;", cps: 80 }, { t: D.lamp + 0.6, k: "out", s: " id | item" }, { t: D.lamp + 0.6, k: "out", s: "----+------" }, { t: D.lamp + 0.65, k: "out", s: "  3 | lamp" }, { t: D.lamp + 0.65, k: "out", s: "(1 row)" },
    { t: D.redo - 0.1, k: "note", s: "# logfile, trimmed" }, { t: D.redo + 0.15, k: "out", s: "LOG:  redo starts at 0/1BD37F0" }, { t: D.redo + 0.7, k: "out", s: "LOG:  redo done at 0/1BD3A38" },
  ], marks: [{ t: w(17, "lamp") - 0.05, line: 3, col: 1, len: 9, color: K.ok }, { t: w(17, "rebuilt"), line: 6, col: 6, len: 11, color: K.wal }, { t: w(17, "change"), line: 7, col: 6, len: 9, color: K.wal }] },
  { from: l(18) - 0.1, to: 999, lines: [
    { t: D.mug, pr: DB, s: "INSERT INTO orders VALUES (4, 'mug');" , cps: 60 }, { t: D.mug + 0.85, k: "out", s: "INSERT 0 1" }, { t: D.ck, pr: DB, s: "CHECKPOINT;", cps: 24 }, { t: D.ck + 0.65, k: "out", s: "CHECKPOINT" },
    { t: D.f - 0.1, k: "note", s: "-- same isdirty query as before" }, { t: D.f + 0.2, k: "out", s: " isdirty" }, { t: D.f + 0.2, k: "out", s: "---------" }, { t: D.f + 0.3, k: "out", s: " f" }, { t: D.f + 0.3, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.ck + 0.5, line: 2, col: 8, len: 11, color: K.page }, { t: w(18, "false") - 0.1, line: 7, col: 1, len: 1, color: K.ok }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.res - 0.2, x: 500, y: 448, s: 1.11, ry: 4 }, { t: l(13) - 0.3, x: 500, y: 450, s: 1.05, ry: -4 }, { t: l(14) - 0.3, x: 500, y: 448, s: 1.1, ry: 4 },
  { t: l(15) - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: w(15, "Committed") - 0.4, x: 500, y: 462, s: 1.08, ry: 3, rx: 2 }, { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 },
  { t: w(16, "skips"), x: 500, y: 462, s: 1.08, ry: -3 }, { t: D.lamp - 0.2, x: 500, y: 455, s: 1.05, ry: -5, rx: 2 }, { t: D.redo - 0.2, x: 500, y: 465, s: 1.08, ry: 3 },
  { t: l(18) - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: w(18, "because") - 0.4, x: 500, y: 465, s: 1.08, ry: 3 },
];
const Where: React.FC = () => {
  const t = useT(), a = l(15) + 0.2;
  const crash = D.stop + 1.4, rec = D.start + 1.2, mug = D.mug + 0.9, done = D.ck + 0.75, item = t >= l(18) ? "mug" : "lamp";
  const ok = (s: string, at: number): TileState => ({ s, st: "ok", at }), idle: TileState = { s: "", st: "idle", at: l(18) };
  const mem: TileState = t < crash ? ok(item, a) : t < rec ? { s: "wiped", st: "bad", at: crash } : t < l(18) ? ok("lamp", rec) : t < mug ? idle : ok("mug", mug);
  const wal: TileState = t < l(18) ? ok("lamp", a) : t < mug ? idle : ok("mug", mug + 0.15);
  // crash recovery ends with a checkpoint, so the page reaches the data file then
  const dat: TileState = t < rec + 0.35 ? { s: "not yet", st: "no", at: a } : t < l(18) ? ok("lamp", rec + 0.35) : t < done ? { s: "not yet", st: "no", at: mug } : ok("mug", done);
  const r1 = D.start + 0.1, r2 = w(17, "PostgreSQL") + 0.1;
  return <StateTiles from={a} question={`Where is the ${item === "mug" ? "new row" : "lamp"} now?`}
    tiles={[{ icon: "mem", name: "Memory page", tone: K.page, now: mem }, { icon: "log", name: "WAL on disk", tone: K.wal, now: wal }, { icon: "disk", name: "Data file", now: dat }]}
    flows={[{ on: Math.max(on(t, r1, rec + 0.7), on(t, r2, l(18) - 0.3)), draw: p(t, t < l(17) ? r1 : r2, 0.8), from: 1, to: 0, tone: K.wal, label: "WAL replay" }, { on: on(t, D.ck + 0.2, done + 1.4), draw: p(t, D.ck + 0.2, 0.6), from: 0, to: 2, tone: K.page, label: "CHECKPOINT" }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={t > l(16) - 0.1 && t < D.lamp ? "postgres@db1: ~" : "psql: PostgreSQL 18"} pages={pages} />
      {t < l(13) ? <><Info x={30} w={456} at={w(12, "page")} big="(0,3)" small="ctid: page 0, item 3" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(12, "xmin")} big="757" small="xmin: transaction that inserted the row" tone={K.wal} bg={K.walBg} /></> : null}
      {t > l(14) - 0.1 && t < l(15) ? <><Info x={30} w={300} at={w(14, "table")} big="Heap" small="the table row" tone={K.wal} bg={K.walBg} /><Info x={350} w={300} at={w(14, "primary")} big="Btree" small="primary key index entry" tone={K.wal} bg={K.walBg} /><Info x={670} w={300} at={w(14, "commit") - 0.1} big="Transaction" small="the commit" tone={K.wal} bg={K.walBg} /></> : null}
      <Where />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(19, "The", 1) - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(19, "common") - 0.1} rightAt={w(19, "The", 1)}
    wrong={[{ s: "A commit is safe only", at: w(19, "commit") - 0.2 }, { s: "after a checkpoint.", at: w(19, "after") }]}
    right={<>The <span style={{ color: K.wal }}>WAL flush</span>{"\n"}makes it safe.</>}
    lanes={[{ a: "COMMIT", b: "flush the WAL", c: "row is durable", tone: K.ok, at: w(19, "flush") + 0.15 }, { a: "CHECKPOINT", b: "write dirty pages", c: "less to replay", tone: K.page, at: w(19, "makes") + 0.25 }]} />
);

// ===== 6. DBA tip =====
const BX = 1120;
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(20, "Look") - 0.2, x: 500, y: 490, s: 1.08, ry: -3 }, { t: l(21) - 0.2, x: BX + 500, y: 490, s: 1.05, ry: 3, d: 1.2 }, { t: w(21, "with") - 0.3, x: BX + 510, y: 490, s: 1.08, ry: -4 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const disk = w(20, "WAL") - 0.1, ws = w(20, "WalSync") - 0.1;
  const L0 = w(21, "loading"), one = w(21, "put");
  const stamp = (i: number) => L0 + 0.2 + i * 0.36;
  const n1 = [0, 1, 2, 3, 4].filter((i) => t > stamp(i) + 0.18).length, flush = w(21, "commit") + 0.1;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={48} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={80} weight={770} ls={-3.4} o={p(t, w(20, "small") - 0.25)}>Small commits slow?</Txt>
        {[0, 1, 2].map((i) => { const y = 290 + i * 128; return <React.Fragment key={i}>
          <Node x={56} y={y} w={330} h={104} icon="cpu" title="COMMIT" titleSize={30} sub="" show={p(t, w(20, "commits") - 0.2 + i * 0.12)} hot={t > ws ? 1 : 0} tone={K.wal} />
          {t > ws ? <Badge x={196} y={y + 55} show={pop(t, ws + i * 0.1, 0.4)} bg={K.wal} size={22} icon="clock">WalSync</Badge> : null}
          <Wire pts={[[386, y + 52], [470, y + 52], [470, 376], [590, 376]]} draw={p(t, w(20, "slow") + i * 0.1, 0.6)} color={t > disk ? K.wal : "#c3c9d2"} w={4} flow={t > disk ? 1 : 0} />
        </React.Fragment>; })}
        <Node x={590} y={304} w={324} h={144} icon="disk" title="WAL disk" sub="check first" show={p(t, w(20, "slow"))} hot={t > disk ? 1 : 0} tone={K.wal} />
        <Node x={590} y={506} w={324} h={144} icon="disk" title="table disk" sub="check after" show={p(t, w(20, "slow") + 0.15)} dim={p(t, disk)} />
        <Abs x={56} y={716} w={858} h={204} style={{ background: K.term, borderRadius: 28, padding: "24px 32px", fontFamily: MONO, fontSize: 29, lineHeight: "50px", color: "#fff", whiteSpace: "pre", opacity: p(t, w(20, "Look")), transform: `translateY(${(1 - p(t, w(20, "Look"))) * 36}px)` }}>{"SELECT pid, wait_event\n  FROM pg_stat_activity\n WHERE wait_event = "}<span style={{ background: t > ws ? K.wal : "transparent", borderRadius: 8, padding: "2px 6px" }}>'WalSync'</span>;</Abs>
      </Card>
      <Card x={BX + 30} y={0} w={940} h={980}>
        <Txt x={56} y={48} size={72} weight={770} ls={-3} o={p(t, l(21))}>Loading many rows?</Txt>
        {[0, 1].map((s) => { const x = 56 + s * 440, q = p(t, s ? one - 0.3 : l(21) + 0.3); return <React.Fragment key={s}>
          <Abs x={x} y={164} w={388} h={620} style={{ borderRadius: 30, background: s ? K.okBg : K.soft, border: `3px solid ${s ? K.ok : K.line}`, opacity: q }} />
          <Txt x={x + 28} y={186} size={33} weight={710} o={q} color={s ? K.ok : K.ink}>{s ? "1 transaction" : "5 commits"}</Txt>
        </React.Fragment>; })}
        {[0, 1, 2, 3, 4].map((i) => { const q = pop(t, stamp(i), 0.35), f = pop(t, stamp(i) + 0.18, 0.35), y = 248 + i * 91, q2 = pop(t, w(21, "inserts") + i * 0.11, 0.35); return <React.Fragment key={i}>
          {q > 0 ? <Abs x={84} y={y} w={188} h={72} style={{ background: "#fff", border: `3px solid ${K.line}`, borderRadius: 17, textAlign: "center", fontFamily: MONO, fontSize: 24, fontWeight: 650, lineHeight: "31px", paddingTop: 3, transform: `scale(${q})` }}>INSERT<br />COMMIT</Abs> : null}
          {f > 0 ? <Badge x={290} y={y + 15} show={f} bg={K.wal} size={24}>flush</Badge> : null}
          {q2 > 0 ? <Abs x={528} y={318 + i * 66} w={324} h={56} style={{ background: "#fff", border: `3px solid ${K.line}`, borderRadius: 15, textAlign: "center", fontFamily: MONO, fontSize: 25, fontWeight: 650, lineHeight: "48px", transform: `scale(${q2})` }}>INSERT</Abs> : null}
        </React.Fragment>; })}
        <Txt x={532} y={262} size={28} mono weight={720} color={K.ok} o={p(t, w(21, "one", 0) - 0.1)}>BEGIN</Txt>
        <Txt x={532} y={664} size={28} mono weight={720} color={K.ok} o={p(t, flush - 0.15)}>COMMIT</Txt>
        {t > flush ? <Badge x={732} y={656} show={pop(t, flush, 0.4)} bg={K.wal} size={26}>flush</Badge> : null}
        {[[84, n1, K.wal], [528, t > flush ? 1 : 0, K.ok]].map(([x, n, c], i) => <Txt key={i} x={x as number} y={716} size={34} weight={720} color={c as string} o={p(t, i ? one : L0)}>{`WAL fsyncs: ${n}`}</Txt>)}
        <Txt x={56} y={824} size={29} color={K.sub} w={820} lh={1.3} o={p(t, flush + 0.2)}>Measured with pg_stat_io, PostgreSQL 18, default settings</Txt>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: w(23, "Two") - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="One INSERT, four steps" focusAt={w(23, "Two") - 0.05} focus={[2, 3]}
    rows={[
      { at: w(22, "tuple") - 0.1, icon: "mem", a: "Tuple goes into a page", b: "in memory, now dirty", tone: K.page, bg: K.pageBg }, { at: w(22, "WAL") - 0.1, icon: "log", a: "WAL records the change", b: "table, index, commit", tone: K.wal, bg: K.walBg },
      { at: w(23, "Commit") - 0.05, icon: "check", a: "COMMIT flushes the WAL", b: "now the row is durable", tone: K.ok, bg: K.okBg }, { at: w(23, "data") - 0.1, icon: "disk", a: "Data page is written later", b: "checkpointer or background writer", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={44} title={[{ s: "WAL segments,", at: w(24, "WAL") }, { s: "LSN and pg_wal", at: w(24, "log") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      {["000000010000000000000001", "000000010000000000000002", "000000010000000000000003"].map((s, i) => { const q = pop(t, w(24, "segments") + i * 0.35, 0.5); return <Abs key={s} x={60 + i * 26} y={356 + i * 70} w={520} h={60} style={{ borderRadius: 16, background: i === 2 ? K.wal : K.walBg, color: i === 2 ? "#fff" : K.wal, border: `3px solid ${K.wal}`, fontFamily: MONO, fontSize: 28, fontWeight: 660, lineHeight: "53px", textAlign: "center", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -60}px)` }}>{s}</Abs>; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "client"), scene: "title", x: 760, y: 815, d: 1 },
  { t: T.board + 0.3, scene: "board", x: 250, y: 140 }, { t: B.sql + 0.1, scene: "board", x: 600, y: 150, d: 1 }, { t: B.plan - 0.3, scene: "board", x: 880, y: 150 }, { t: B.mem + 0.3, scene: "board", x: 250, y: 420 },
  { t: B.pg - 0.35, scene: "board", x: cell(1, 1)[0] + 44, y: cell(1, 1)[1] + 44, d: 0.4, click: true }, { t: B.free - 0.1, scene: "board", x: 800, y: 486, d: 0.7 }, { t: B.sb - 0.5, scene: "board", x: 280, y: 312 },
  { t: B.born - 0.2, scene: "board", x: 930, y: 240 }, { t: B.drop, scene: "board", x: 900, y: 490, d: 0.95 }, { t: B.dirty - 0.4, scene: "board", x: 905, y: 330, d: 0.6 }, { t: B.old - 0.1, scene: "board", x: 850, y: 1090, d: 1 },
  { t: B.rec - 0.6, scene: "board", x: 900, y: 235 }, { t: B.put, scene: "board", x: 300, y: 740, d: 1 }, { t: B.ix - 0.3, scene: "board", x: 720, y: 612 }, { t: B.ixrow - 0.3, scene: "board", x: 920, y: 606, d: 0.6 }, { t: B.ixwal, scene: "board", x: 590, y: 745 },
  { t: B.hid - 0.4, scene: "board", x: 905, y: 505 }, { t: B.crash - 0.4, scene: "board", x: 700, y: 470, d: 0.6, click: true }, { t: B.back + 0.1, scene: "board", x: 240, y: 140, d: 0.7, click: true }, { t: B.com + 0.8, scene: "board", x: 890, y: 745 },
  { t: B.wait + 0.2, scene: "board", x: 470, y: 800 }, { t: B.flush, scene: "board", x: 440, y: 1120, d: 0.9 }, { t: l(9) + 0.3, scene: "board", x: 240, y: 150 }, { t: B.dur - 0.6, scene: "board", x: 420, y: 950 }, { t: w(9, "table") - 0.2, scene: "board", x: 900, y: 420 },
  { t: w(10, "written"), scene: "board", x: 900, y: 1110, d: 1.2 }, { t: B.ckpt - 0.5, scene: "board", x: 520, y: 850, d: 0.6 }, { t: B.ckpt + 0.4, scene: "board", x: 880, y: 1100, d: 0.8 }, { t: l(10) + 5.5, scene: "board", x: 930, y: 1180 },
  { t: D.ins - 0.4, scene: "demo", x: 860, y: 560 }, { t: w(12, "ctid") - 0.3, scene: "demo", ...tp(6, 5) }, { t: w(12, "xmin") - 0.3, scene: "demo", ...tp(6, 12) }, { t: w(12, "transaction"), scene: "demo", x: 900, y: 860 },
  { t: l(13), scene: "demo", x: 880, y: 600 }, { t: w(14, "table") - 0.5, scene: "demo", ...tp(6, 27), d: 0.6 }, { t: w(14, "primary") - 0.5, scene: "demo", ...tp(7, 32), d: 0.5 }, { t: w(14, "commit") - 0.6, scene: "demo", ...tp(8, 27), d: 0.5 },
  { t: l(15), scene: "demo", x: 850, y: 590 }, { t: w(15, "true") - 0.6, scene: "demo", ...tp(5, 3), d: 0.6 }, { t: w(15, "Committed") + 0.1, scene: "demo", x: 890, y: 900 }, { t: D.stop - 0.3, scene: "demo", ...tp(1, 28) }, { t: D.stop + 1.1, scene: "demo", x: 260, y: 905 }, { t: D.start, scene: "demo", x: 800, y: 560 },
  { t: w(17, "lamp") - 0.5, scene: "demo", ...tp(3, 12), d: 0.6 }, { t: D.redo, scene: "demo", ...tp(6, 31) }, { t: w(17, "change"), scene: "demo", x: 270, y: 905 }, { t: l(18), scene: "demo", x: 850, y: 560 }, { t: D.ck + 0.2, scene: "demo", x: 890, y: 910 }, { t: w(18, "false") - 0.5, scene: "demo", ...tp(7, 3), d: 0.6 }, { t: w(18, "page"), scene: "demo", x: 890, y: 910 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(19, "The", 1) - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(19, "makes"), scene: "myth", x: 890, y: 750 },
  { t: w(20, "small") - 0.3, scene: "tip", x: 880, y: 230 }, { t: w(20, "WAL") - 0.5, scene: "tip", x: 850, y: 400 }, { t: w(20, "WalSync") - 0.7, scene: "tip", x: 640, y: 880 }, { t: l(21) + 0.2, scene: "tip", x: BX + 400, y: 640, d: 1 }, { t: w(21, "one", 0) - 0.4, scene: "tip", x: BX + 850, y: 420 }, { t: w(21, "commit") - 0.5, scene: "tip", x: BX + 880, y: 700 },
  { t: w(22, "tuple") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(22, "WAL") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(23, "Commit") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(23, "data") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One INSERT" }, { t: l(3) - 0.2, name: "The page in memory" }, { t: l(5) - 0.2, name: "WAL records" }, { t: l(8) - 0.2, name: "COMMIT" }, { t: l(10) - 0.2, name: "The data file, later" },
  { t: T.demo, name: "Proof in psql" }, { t: l(16) - 0.1, name: "Crash test" }, { t: l(18) - 0.1, name: "CHECKPOINT" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, l(21) - 0.2, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "much") + 0.1 + i * 0.2), w(1, "client") - 0.3, w(1, "disk") - 0.3, B.plan - 0.1, B.run - 0.1, B.pg, B.dirty, B.ixrow, w(20, "WalSync") - 0.1, ...[0, 1, 2, 3, 4].map((i) => w(21, "loading") + 0.38 + i * 0.36), w(22, "tuple"), w(22, "WAL"), w(23, "Commit"), w(23, "data"), w(24, "send")),
  ...at("land", B.drop + 0.9, B.put + 0.85, B.ixwal + 1, B.crec + 1.4, B.flush + 0.75, B.ckpt + 1.15, D.ck + 0.75),
  ...at("chime", l(9) + 1.85, D.start + 1.2),
];

export const META: Meta = { ep: 43, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep043: React.FC = () => (
  <Studio ep={43} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
