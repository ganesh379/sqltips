// Episode 47: Full page writes and torn pages. The board follows ONE page (orders, page 0): on disk it is
// 16 sectors of 512 bytes, a crash in the middle of a write tears it, and the full page image that the
// first change after a checkpoint put into the WAL rebuilds it. Then the same story is proven in psql.
// Colours: orange = WAL, blue = new page content, grey = old sectors, red = torn / broken, green = correct.
// Every number below is real output from PostgreSQL 18.7.
import React from "react";
import words from "../../episodes/ep047/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 174.2;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(18) - 0.2, tip: l(20) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };
const OLD = "#c9ced6", OLDBG = "#eef0f3";

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, ry: 2, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "against") - 0.3} cmd="SHOW full_page_writes;"
    lines={[[{ s: "How does", at: w(0, "How") }], [{ s: "PostgreSQL protect", at: w(0, "PostgreSQL") }], [{ s: "against", at: w(0, "against") }], [{ s: "torn pages?", at: w(0, "torn") - 0.05, tone: K.bad }]]}
    parts={[{ icon: "mem", name: "page", tone: K.page }, { icon: "disk", name: "sectors" }, { icon: "bolt", name: "crash", tone: K.bad }, { icon: "log", name: "WAL", tone: K.wal }, { icon: "check", name: "checksum", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={47} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Full page writes", "and torn pages"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one", 0)} travelAt={w(1, "crash") - 0.1}
    stops={[{ icon: "mem", name: "one page", at: w(1, "page"), tone: K.page }, { icon: "bolt", name: "crash", at: w(1, "crash"), tone: K.bad }, { icon: "log", name: "the copy", at: w(1, "copy"), tone: K.wal }]} />
);

// ===== 3. The living diagram: one page, 16 sectors, a WAL strip and memory =====
const B = {
  page: w(2, "pages") - 0.4, kb: w(2, "8") - 0.1, disk: w(2, "disk") - 0.2, sect: w(2, "sectors") - 0.1, b512: w(2, "512") - 0.1,
  sixteen: w(3, "16") - 0.1, wr: w(3, "If") - 0.1, power: w(3, "power") - 0.1, fails: w(3, "fails") - 0.05, half: w(3, "halfway"), neu: w(3, "new") - 0.1, old: w(3, "old") - 0.1,
  torn: w(4, "torn") - 0.15, mix: w(4, "mix") - 0.1,
  rec: w(5, "record") - 0.2, cant: w(5, "can't") - 0.1, row: w(5, "row") - 0.1, intact: w(5, "intact") - 0.15,
  fix: w(6, "full") - 0.15, def: w(6, "default") - 0.15,
  back0: l(7) - 0.3, ckpt: w(7, "checkpoint") - 0.2, first: w(7, "first") - 0.1, copy: w(7, "copy") - 0.25, wal: w(7, "WAL") - 0.1,
  later: w(8, "Later") - 0.1, next: w(8, "next") - 0.1, small: w(8, "small") - 0.15,
  crash: w(9, "crash") - 0.15, starts: w(9, "starts") - 0.1, finds: w(9, "finds") - 0.1, puts: w(9, "puts") - 0.15, pback: w(9, "back") - 0.1,
  replay: w(10, "replays") - 0.1, top: w(10, "top") - 0.1, ok: w(10, "correct") - 0.15,
};
// the page on disk: 2 rows of 8 sectors
const tx = (i: number) => 80 + (i % 8) * 106, ty = (i: number) => 150 + Math.floor(i / 8) * 146;
const TW = 96, TH = 130;
// WAL strip
const FLAGX = 96, FPI: [number, number] = [170, 640], CHIP = (i: number): [number, number] => [575 + i * 136, 655];
const MEMPG: [number, number] = [70, 960]; // where page 0 sits in memory
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 300, s: 1.04, rx: 4, ry: 6 },
  { t: T.board + 0.6, x: 500, y: 290, s: 1.08, ry: -2, d: 2.2 },
  { t: B.sect - 0.3, x: 500, y: 300, s: 1.1, ry: 3 },
  { t: B.power - 0.4, x: 500, y: 360, s: 1.04, ry: -3, rx: 2 },
  { t: B.torn - 0.4, x: 500, y: 335, s: 1.06, ry: 3 },
  { t: B.rec - 0.5, x: 500, y: 450, s: 0.98, ry: -2, rx: 2 },
  { t: B.fix - 0.4, x: 500, y: 640, s: 1.0, ry: 3 },
  { t: B.ckpt - 0.5, x: 500, y: 640, s: 1.0, ry: -3, rx: 2 },
  { t: B.later - 0.3, x: 530, y: 650, s: 1.02, ry: 3 },
  { t: B.crash - 0.5, x: 500, y: 420, s: 0.96, ry: -3, rx: 2 },
  { t: B.puts - 0.3, x: 500, y: 400, s: 0.98, ry: 3 },
  { t: B.replay - 0.2, x: 520, y: 430, s: 0.98, ry: -2 },
  { t: B.ok + 0.6, x: 500, y: 585, s: 0.85, rx: 3, d: 1.2 },
];
const Chip: React.FC<{ at: [number, number]; s: string; o?: number; scale?: number; hot?: boolean; w?: number }> = ({ at, s, o = 1, scale = 1, hot, w: ww = 120 }) => (
  <Abs x={at[0]} y={at[1]} w={ww} h={74} style={{ background: hot ? K.wal : K.walBg, color: hot ? "#fff" : K.wal, border: `3px solid ${K.wal}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 680, fontSize: 25, opacity: o, transform: `scale(${scale})`, whiteSpace: "nowrap" }}>{s}</Abs>
);
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const split = p(t, B.sect, 0.6);
  // state of each sector over time
  const firstTear = t > B.fails && t < B.back0, secondTear = t > B.crash + 0.2 && t < B.pback + 0.3;
  const restored = t > B.pback + 0.3, okNow = t > B.ok;
  const writeI = (t0: number) => Math.min(8, Math.floor(Math.max(0, t - t0) / 0.08));
  const sector = (i: number): { bg: string; bd: string; fg: string } => {
    if (restored) return { bg: okNow ? K.ok : K.page, bd: okNow ? K.ok : K.page, fg: "#fff" };
    if (t > B.wr && t < B.back0) return i < writeI(B.wr) ? { bg: K.page, bd: K.page, fg: "#fff" } : { bg: OLDBG, bd: OLD, fg: K.sub };
    if (t > B.crash - 0.6 && t < B.pback + 0.3) return i < writeI(B.crash - 0.6) ? { bg: K.page, bd: K.page, fg: "#fff" } : { bg: OLDBG, bd: OLD, fg: K.sub };
    return { bg: "#fff", bd: K.line, fg: K.sub };
  };
  const torn = firstTear || secondTear;
  const tornQ = Math.max(on(t, B.fails + 0.1, B.back0, 0.3), on(t, B.crash + 0.3, B.pback + 0.2, 0.3));
  const before = on(t, B.back0, B.crash - 0.3, 0.3);
  // WAL strip
  const stripQ = p(t, B.rec - 0.6, 0.6), flagQ = p(t, B.ckpt, 0.5);
  const fpiPos = fly(t, B.copy, 0.9, [MEMPG[0] + 30, MEMPG[1] + 20], FPI, 60), fpiQ = pop(t, B.copy, 0.4);
  const chips = [{ s: "mug", a: B.later + 0.1 }, { s: "lamp", a: B.small }];
  const ptrX = t < B.starts ? FLAGX : t < B.finds ? FLAGX : t < B.replay ? mix(FLAGX, FPI[0] + 170, io(t, B.finds - 0.2, 0.6)) : t < B.top ? mix(FPI[0] + 170, CHIP(0)[0] + 60, io(t, B.replay, 0.5)) : mix(CHIP(0)[0] + 60, CHIP(1)[0] + 60, io(t, B.top - 0.3, 0.5));
  const ptrQ = on(t, B.starts - 0.1, B.ok + 0.8, 0.3);
  const copyO = on(t, B.puts, B.pback + 0.35, 0.15), copyAt = fly(t, B.puts, 0.75, FPI, [180, 200], 0);
  // the lonely WAL record that cannot fix a torn page
  const lone = on(t, B.rec, B.fix - 0.1, 0.25), loneAt = fly(t, B.cant, 0.7, CHIP(0), [452, 362], 0);
  // memory
  const memQ = p(t, B.back0 - 0.2, 0.6), wiped = t > B.crash + 0.2;
  const rows = [{ id: "3", s: "pen", a: B.first }, { id: "4", s: "mug", a: B.later + 0.1 }, { id: "5", s: "lamp", a: B.small }];
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1200} />
      {/* ---- the page on disk ---- */}
      <Abs x={30} y={30} w={940} h={460} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, B.page - 0.3, 0.5) }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 31, fontWeight: 690, letterSpacing: -0.6 }}><Icon n="disk" size={38} />Data file: orders, page 0</div>
      </Abs>
      <Txt x={706} y={52} size={27} mono weight={700} color={K.page} o={p(t, B.kb)}>{t > B.sixteen ? "16 × 512 B" : "8 kB"}</Txt>
      <Abs x={60} y={130} w={880} h={326} style={{ borderRadius: 24, border: `${torn ? 5 : 3}px ${torn ? "dashed" : "solid"} ${torn ? K.bad : okNow ? K.ok : K.ink}`, opacity: p(t, B.page, 0.5), transform: `scale(${mix(0.92, 1, p(t, B.page, 0.5))})` }} />
      {Array.from({ length: 16 }, (_, i) => {
        const c = sector(i), q = p(t, B.page + 0.1, 0.5);
        const flash = Math.max(on(t, B.replay + 0.15, B.replay + 0.6, 0.15), on(t, B.top, B.top + 0.45, 0.15)) * (i === 2 || i === 5 ? 1 : 0);
        return <Abs key={i} x={tx(i)} y={ty(i)} w={TW} h={TH} style={{ borderRadius: mix(4, 16, split), background: flash > 0.3 ? K.wal : c.bg, border: `3px solid ${flash > 0.3 ? K.wal : c.bd}`, opacity: q, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 10, fontFamily: MONO, fontSize: 24, fontWeight: 650, color: c.fg }}>{split > 0.5 ? String(i + 1) : ""}</Abs>;
      })}
      {/* before "sectors": one solid 8 kB block */}
      {split < 0.99 ? <Abs x={80} y={150} w={840} h={276} style={{ borderRadius: 18, background: "#fff", border: `3px solid ${K.page}`, opacity: p(t, B.page, 0.5) * (1 - split), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 64, fontWeight: 760, color: K.page, letterSpacing: -2 }}>8 kB page</Abs> : null}
      {t > B.b512 && t < B.power ? <Badge x={tx(0) - 8} y={ty(0) - 34} show={pop(t, B.b512, 0.4)} bg={K.ink} size={24}>512 B</Badge> : null}
      {before > 0.01 ? <Badge x={340} y={262} show={before} bg={K.ink} icon="clock" size={34}>before the crash</Badge> : null}
      {/* write in progress, then power fails */}
      {(() => { const q = on(t, B.wr - 0.1, B.fails + 0.25, 0.2); return q > 0 ? <Badge x={330} y={92} show={q} bg={K.page} icon="pen" size={24}>writing to disk ...</Badge> : null; })()}
      {t > B.fails ? <Badge x={420} y={258} show={pop(t, B.fails, 0.4) * on(t, B.fails, B.torn + 0.1, 0.25)} bg={K.bad} icon="bolt" size={44}>power fails</Badge> : null}
      {/* facts panel under the page, lines 2 to 4 (the WAL strip takes this place later) */}
      {(() => { const o = 1 - p(t, B.rec - 0.9, 0.4); if (o <= 0.01) return null; const done = t > B.wr ? writeI(B.wr) : 0;
        const rows: [string, string, string, number, string][] = [
          ["db", "PostgreSQL writes", "8 kB = 8192 bytes per page", B.kb, K.page],
          ["disk", "A disk writes", "sectors, commonly 512 bytes", B.disk, K.ink],
          ["index", "One page", "8192 / 512 = 16 sectors", B.sixteen, K.ink],
          ["bolt", "Power fails at", t > B.old ? `sectors 1-${done} new, ${done + 1}-16 old` : `sector ${done} of 16 written`, B.half, K.bad],
        ];
        return rows.map(([ic, a, b, at0, c], i) => { const q = p(t, at0 - 0.15, 0.45); return q > 0 ? <Abs key={i} x={30} y={528 + i * 92} w={940} h={78} style={{ borderRadius: 22, background: "#fff", border: `3px solid ${i === 3 ? K.bad : K.line}`, opacity: q * o, transform: `translateY(${(1 - q) * 24}px)`, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", whiteSpace: "nowrap" }}>
          <Icon n={ic} size={38} color={c} /><span style={{ fontFamily: SANS, fontSize: 29, fontWeight: 690, width: 270 }}>{a}</span><span style={{ fontFamily: MONO, fontSize: 27, fontWeight: 650, color: c }}>{b}</span>
        </Abs> : null; }); })()}
      {tornQ > 0.01 ? <Badge x={642} y={92} show={tornQ * (t > B.crash ? 1 : pop(t, B.torn, 0.45))} bg={K.bad} icon="x" size={28}>torn page</Badge> : null}
      {t > B.mix && t < B.rec + 0.3 ? <Badge x={300} y={258} show={pop(t, B.mix, 0.4) * (1 - p(t, B.rec, 0.3))} bg="#fff" color={K.bad} size={34}>old + new mixed</Badge> : null}
      {/* crash during recovery story */}
      {t > B.crash && t < B.pback + 0.3 ? <Badge x={420} y={258} show={pop(t, B.crash, 0.4) * (1 - p(t, B.starts + 0.2, 0.3))} bg={K.bad} icon="bolt" size={44}>crash</Badge> : null}
      {restored ? <Badge x={okNow ? 590 : 520} y={92} show={pop(t, okNow ? B.ok : B.pback + 0.3, 0.45)} bg={okNow ? K.ok : K.wal} icon={okNow ? "check" : "log"} size={26}>{okNow ? "page correct" : "page image restored"}</Badge> : null}
      {/* ---- WAL strip ---- */}
      <Abs x={30} y={530} w={940} h={270} style={{ borderRadius: 34, background: "#fff", border: `3px solid ${t > B.copy && t < B.later ? K.wal : K.line}`, opacity: stripQ, transform: `translateY(${(1 - stripQ) * 40}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "16px 26px", fontFamily: SANS, fontSize: 31, fontWeight: 690, letterSpacing: -0.6, color: K.wal }}><Icon n="log" size={38} color={K.wal} />WAL</div>
      </Abs>
      <Wire pts={[[60, 760], [950, 760]]} draw={stripQ} color={K.walBg} w={8} />
      {flagQ > 0 ? <>
        <Abs x={FLAGX - 3} y={600} w={6} h={176} style={{ background: K.ink, borderRadius: 3, opacity: flagQ, transformOrigin: "50% 100%", transform: `scaleY(${flagQ})` }} />
        <Abs x={FLAGX - 40} y={770} style={{ fontFamily: MONO, fontSize: 23, fontWeight: 700, color: K.ink, opacity: flagQ, whiteSpace: "nowrap" }}>CHECKPOINT</Abs>
        <Icon n="flag" size={40} style={{ position: "absolute", left: FLAGX - 2, top: 590, opacity: flagQ }} />
      </> : null}
      {(() => { const q = p(t, B.next, 0.5); return q > 0 ? <><Abs x={930} y={600} w={4} h={170} style={{ background: K.faint, opacity: q }} /><Abs x={760} y={560} style={{ fontFamily: SANS, fontSize: 23, fontWeight: 640, color: K.sub, opacity: q, whiteSpace: "nowrap" }}>next checkpoint</Abs></> : null; })()}
      {t > B.copy ? <Abs x={fpiPos[0]} y={fpiPos[1]} w={380} h={104} style={{ background: t > B.finds && t < B.replay ? K.wal : K.walBg, color: t > B.finds && t < B.replay ? "#fff" : K.wal, border: `4px solid ${K.wal}`, borderRadius: 20, transform: `scale(${mix(0.4, 1, fpiQ)})`, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 20px", fontFamily: SANS, boxShadow: t < B.wal + 0.4 ? "0 30px 40px -16px rgba(232,100,12,.5)" : "none" }}>
        <span style={{ fontSize: 30, fontWeight: 760, letterSpacing: -0.6 }}>full page image</span><span style={{ fontFamily: MONO, fontSize: 23, fontWeight: 620 }}>page 0 + change: pen</span>
      </Abs> : null}
      {chips.map((c, i) => { if (t < c.a) return null; const at = fly(t, c.a, 0.8, [MEMPG[0] + 150, MEMPG[1] + 40 + i * 50], CHIP(i), 30); return <Chip key={i} at={at} s={c.s} scale={pop(t, c.a, 0.4)} hot={(i === 0 && t > B.replay && t < B.top) || (i === 1 && t > B.top && t < B.ok + 0.4)} />; })}
      {t > B.small + 0.9 && t < B.crash ? <Badge x={575} y={740} show={pop(t, B.small + 0.9, 0.4)} bg="#fff" color={K.wal} size={24}>small records</Badge> : null}
      {lone > 0.01 ? <>
        <Chip at={loneAt} s="row change" w={190} o={lone} hot />
        {t > B.row ? <Badge x={330} y={448} show={pop(t, B.row, 0.4) * lone * (1 - p(t, B.intact - 0.1, 0.2))} bg="#fff" color={K.wal} size={28}>describes one row</Badge> : null}
        {t > B.intact ? <Badge x={300} y={448} show={pop(t, B.intact, 0.4) * lone} bg={K.bad} icon="x" size={28}>needs an intact page</Badge> : null}
      </> : null}
      {/* replay pointer */}
      {ptrQ > 0.01 ? <Abs x={ptrX - 74} y={604} style={{ opacity: ptrQ, display: "flex", flexDirection: "column", alignItems: "center", width: 148 }}>
        <span style={{ background: K.ink, color: "#fff", borderRadius: 10, padding: "3px 12px", fontFamily: SANS, fontSize: 22, fontWeight: 700 }}>replay</span>
        <span style={{ width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `18px solid ${K.ink}` }} />
      </Abs> : null}
      {copyO > 0 ? <Abs x={copyAt[0]} y={copyAt[1]} w={640} h={200} style={{ background: K.wal, color: "#fff", borderRadius: 24, opacity: copyO, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 40, fontWeight: 760, boxShadow: "0 34px 44px -14px rgba(232,100,12,.5)", transform: `scale(${mix(0.6, 1, io(t, B.puts, 0.75))})` }}>full page image</Abs> : null}
      {/* ---- memory and the setting ---- */}
      <Node x={30} y={850} w={470} h={320} icon="mem" title="Shared memory" sub={wiped ? <span style={{ color: K.bad }}>lost in the crash</span> : "orders, page 0"} show={memQ} hot={Math.max(on(t, B.first - 0.2, B.copy + 0.5), on(t, B.later - 0.1, B.small + 0.6))} tone={K.page} dim={wiped ? 0.6 : 0}>
        {rows.map((r, i) => { const ch = t > r.a; return <Abs key={i} x={24} y={120 + i * 60} w={420} h={50} style={{ borderRadius: 13, background: ch ? K.page : K.soft, color: ch ? "#fff" : K.ink, display: "flex", alignItems: "center", gap: 30, padding: "0 18px", fontFamily: MONO, fontSize: 25, fontWeight: 640, whiteSpace: "pre", filter: wiped ? "grayscale(1)" : undefined }}><span>id {r.id}</span><span>{ch ? r.s : `item ${r.id}`}</span>{ch ? <span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 22 }}>changed</span> : null}</Abs>; })}
      </Node>
      <Node x={530} y={850} w={440} h={320} icon="check" title="The fix" show={p(t, B.fix - 0.1)} hot={on(t, B.fix, B.ckpt)} tone={K.ok} dim={p(t, B.crash - 0.3, 0.5)}>
        <Abs x={24} y={100} w={392} h={64} style={{ borderRadius: 16, background: K.okBg, color: K.ok, fontFamily: MONO, fontSize: 25, fontWeight: 720, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>full_page_writes = on</Abs>
        <Txt x={28} y={186} size={25} weight={620} color={K.sub} o={p(t, B.def)}>default: on</Txt>
        <Txt x={28} y={228} size={25} weight={620} color={K.sub} w={390} lh={1.25} o={p(t, B.first)}>page image on the first change after each checkpoint</Txt>
      </Node>
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH2 = 662;
const D = {
  show: l(11) + 0.1, ck: w(11, "checkpoint") - 0.25, u1: w(11, "change") - 0.3, u2: w(11, "rows") + 0.15,
  q: l(12) - 0.1, res: w(12, "first") - 0.3,
  tear: l(14) + 0.05, stop: w(14, "Crash") - 0.2, dd: w(14, "overwrite") - 0.3,
  start: l(15) - 0.1, sel: w(15, "row") - 0.6, cnt: w(15, "all") - 0.5,
  off: l(16) - 0.1, st2: w(16, "Now") - 0.4,
  ck2: l(17),
};
const DB = "appdb=# ", D2 = "appdb-# ";
const pages: TermPage[] = [
  { from: T.demo, to: l(12) - 0.15, lines: [
    { t: D.show, pr: DB, s: "SHOW full_page_writes;", cps: 50 }, { t: D.show + 0.6, k: "out", s: " full_page_writes" }, { t: D.show + 0.6, k: "out", s: "------------------" }, { t: D.show + 0.65, k: "out", s: " on" }, { t: D.show + 0.65, k: "out", s: "(1 row)" },
    { t: D.ck, pr: DB, s: "CHECKPOINT;", cps: 30 }, { t: D.ck + 0.5, k: "out", s: "CHECKPOINT" },
    { t: D.u1, pr: DB, s: "UPDATE orders SET item='pen' WHERE id=3;", cps: 70 }, { t: D.u1 + 0.65, k: "out", s: "UPDATE 1" },
    { t: D.u2, pr: DB, s: "UPDATE orders SET item='mug' WHERE id=4;", cps: 70 }, { t: D.u2 + 0.65, k: "out", s: "UPDATE 1" },
  ], marks: [{ t: w(11, "checkpoint") - 0.05, line: 5, col: 8, len: 11, color: K.ink }] },
  { from: l(12) - 0.15, to: l(14) - 0.15, lines: [
    { t: D.q, k: "note", s: "-- :a = LSN after CHECKPOINT, :b = now" },
    { t: D.q + 0.1, pr: DB, s: "SELECT record_type, record_length,", cps: 60 }, { t: D.q + 0.7, pr: D2, s: "       fpi_length", cps: 60 }, { t: D.q + 1.0, pr: D2, s: "FROM pg_get_wal_records_info(:'a',:'b')", cps: 60 }, { t: D.q + 1.7, pr: D2, s: " WHERE resource_manager = 'Heap';", cps: 60 },
    { t: D.res - 0.4, k: "out", s: " record_type | record_length | fpi_length" }, { t: D.res - 0.4, k: "out", s: "-------------+---------------+------------" },
    { t: D.res - 0.3, k: "out", s: " HOT_UPDATE  |          7605 |       7540" }, { t: D.res - 0.3, k: "out", s: " HOT_UPDATE  |            72 |          0" }, { t: D.res - 0.3, k: "out", s: "(2 rows)" },
  ], marks: [{ t: w(12, "7,605") - 0.1, line: 7, col: 24, len: 5, color: K.wal }, { t: w(12, "image") - 0.3, line: 7, col: 37, len: 4, color: K.wal }, { t: w(13, "72") - 0.1, line: 8, col: 26, len: 2, color: K.page }, { t: w(13, "no") - 0.1, line: 8, col: 40, len: 1, color: K.page }] },
  { from: l(14) - 0.15, to: D.start, lines: [
    { t: D.tear - 0.05, pr: DB, s: "CHECKPOINT;", cps: 40 }, { t: D.tear + 0.3, k: "out", s: "CHECKPOINT" },
    { t: D.tear + 0.4, pr: DB, s: "UPDATE orders SET item='lamp'", cps: 70 }, { t: D.tear + 0.85, pr: D2, s: "  WHERE id=5;", cps: 70 }, { t: D.tear + 1.15, k: "out", s: "UPDATE 1" },
    { t: w(14, "test") - 0.1, k: "note", s: "# test server only, never production" },
    { t: D.stop, pr: "$ ", s: "pg_ctl stop -m immediate", cps: 50 }, { t: D.stop + 0.7, k: "out", s: "waiting for server to shut down.... done" }, { t: D.stop + 0.9, k: "out", s: "server stopped" },
    { t: D.dd, pr: "$ ", s: "dd if=/dev/urandom bs=4096 seek=1 count=1 \\", cps: 60 }, { t: D.dd + 0.85, pr: "  ", s: "  conv=notrunc of=$PGDATA/base/16384/16392", cps: 60 },
  ], marks: [{ t: w(14, "immediate") - 0.1, line: 6, col: 14, len: 12, color: K.bad }, { t: w(14, "half") - 0.1, line: 9, col: 21, len: 22, color: K.bad }] },
  { from: D.start, to: l(16) - 0.15, lines: [
    { t: D.start, pr: "$ ", s: "pg_ctl start -l logfile", cps: 50 }, { t: D.start + 0.7, k: "out", s: "waiting for server to start.... done" }, { t: D.start + 0.9, k: "out", s: "server started" },
    { t: D.sel, pr: DB, s: "SELECT * FROM orders WHERE id = 5;", cps: 80 }, { t: D.sel + 0.45, k: "out", s: " id | item" }, { t: D.sel + 0.45, k: "out", s: "----+------" }, { t: D.sel + 0.5, k: "out", s: "  5 | lamp" }, { t: D.sel + 0.5, k: "out", s: "(1 row)" },
    { t: D.cnt, pr: DB, s: "SELECT count(*) FROM orders;", cps: 80 }, { t: D.cnt + 0.4, k: "out", s: " count" }, { t: D.cnt + 0.4, k: "out", s: "-------" }, { t: D.cnt + 0.45, k: "out", s: "   170" },
  ], marks: [{ t: w(15, "Recovery") - 0.1, line: 1, col: 32, len: 4, color: K.ok }, { t: w(15, "back") - 0.1, line: 6, col: 1, len: 9, color: K.ok }, { t: w(15, "170") - 0.1, line: 11, col: 3, len: 3, color: K.ok }] },
  { from: l(16) - 0.15, to: 999, lines: [
    { t: D.off, pr: DB, s: "ALTER SYSTEM SET full_page_writes = off;", cps: 60 }, { t: D.off + 0.75, pr: DB, s: "SELECT pg_reload_conf();", cps: 60 },
    { t: w(16, "Same") - 0.1, k: "note", s: "-- same test: CHECKPOINT, UPDATE, crash, dd" },
    { t: D.st2, pr: "$ ", s: "pg_ctl start -l logfile", cps: 50 }, { t: D.st2 + 0.6, k: "out", s: "waiting for server to start.... stopped waiting" }, { t: D.st2 + 0.8, k: "out", s: "pg_ctl: could not start server" },
    { t: w(16, "invalid") - 0.5, k: "note", s: "# logfile, trimmed and wrapped" },
    { t: w(16, "invalid") - 0.4, k: "out", s: "LOG:  page verification failed, calculated" }, { t: w(16, "invalid") - 0.4, k: "out", s: "      checksum 49333 but expected 9120" },
    { t: w(16, "invalid") - 0.25, k: "out", s: "FATAL:  invalid page in block 0 of relation" }, { t: w(16, "invalid") - 0.25, k: "out", s: "        \"base/16384/16392\"" },
  ], marks: [{ t: D.off + 0.3, line: 0, col: 25, len: 22, color: K.bad }, { t: w(16, "refuses") - 0.1, line: 5, col: 0, len: 30, color: K.bad }, { t: w(16, "invalid") - 0.05, line: 9, col: 8, len: 35, color: K.bad }, { t: w(17, "checksums", 0) - 0.15, line: 7, col: 6, len: 24, color: K.page }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: l(12) - 0.3, x: 500, y: 450, s: 1.05, ry: -4 }, { t: D.res - 0.2, x: 500, y: 455, s: 1.1, ry: 4 }, { t: l(13) - 0.2, x: 500, y: 460, s: 1.08, ry: -3 },
  { t: l(14) - 0.2, x: 500, y: 455, s: 1.05, ry: 4 }, { t: D.dd - 0.2, x: 500, y: 450, s: 1.08, ry: -3, rx: 2 },
  { t: D.start - 0.2, x: 500, y: 455, s: 1.05, ry: -5 }, { t: D.cnt - 0.2, x: 500, y: 462, s: 1.08, ry: 3 },
  { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: 4 }, { t: w(16, "invalid") - 0.4, x: 500, y: 460, s: 1.08, ry: -3 },
  { t: l(17) - 0.2, x: 500, y: 470, s: 1.05, ry: 3, rx: 2 }, { t: w(17, "Full") - 0.3, x: 500, y: 478, s: 1.07, ry: -3 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const host = (t > l(14) + 1.5 && t < D.sel - 0.1) || (t > w(16, "Same") - 0.1 && t < w(16, "invalid") - 0.5);
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH2} title={host ? "postgres@db1: ~" : "psql: PostgreSQL 18"} pages={pages} />
      {t < l(12) - 0.1 ? <><Info x={30} w={456} at={l(11) + 0.6} big="170 rows" small="all in orders, page 0" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={D.u1 + 0.2} big="same page" small="two changes after one CHECKPOINT" tone={K.ink} bg={K.soft} /></> : null}
      {t > l(12) && t < l(14) - 0.1 ? <><Info x={30} w={456} at={w(12, "7,605")} big="7605 bytes" small="first change: page image 7540" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={w(13, "72")} big="72 bytes" small="second change: no page image" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(14) && t < D.start ? <><Info x={30} w={456} at={w(14, "Crash") - 0.1} big="-m immediate" small="no clean shutdown, like a crash" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={w(14, "half")} big="4096 bytes" small="second half of page 0 overwritten" tone={K.bad} bg={K.badBg} /></> : null}
      {t > D.start && t < l(16) - 0.1 ? <><Info x={30} w={456} at={w(15, "Recovery")} big="redo" small="replayed the page image from WAL" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={w(15, "back")} big="lamp, 170 rows" small="page 0 is whole again" tone={K.ok} bg={K.okBg} /></> : null}
      {t > l(16) && t < l(17) - 0.1 ? <><Info x={30} w={456} at={D.off + 0.3} big="off" small="no page images in WAL" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={w(16, "refuses")} big="FATAL" small="recovery hits the torn page" tone={K.bad} bg={K.badBg} /></> : null}
      {t > l(17) - 0.1 ? <><Info x={30} w={456} at={w(17, "checksums", 1) - 0.1} big="checksums" small="detect a broken page" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={w(17, "Full") - 0.05} big="full_page_writes" small="repair it from the WAL" tone={K.wal} bg={K.walBg} /></> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: l(19) - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "Common") - 0.1} rightAt={w(18, "docs")}
    wrong={[{ s: "Turn off full page", at: w(18, "turning") - 0.2 }, { s: "writes to save WAL.", at: w(18, "save") - 0.3 }]}
    right={<>Keep it <span style={{ color: K.ok }}>on.</span>{"\n"}Corruption risk.</>}
    lanes={[{ a: "off", b: "torn page after a crash", c: "corruption", tone: K.bad, at: w(18, "unrecoverable") }, { a: "ZFS", b: "no partial page writes", c: "the exception", tone: K.ink, at: w(19, "exception") }]} />
);

// ===== 6. DBA tip =====
const BX = 1120;
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(20, "Watch") - 0.3, x: 500, y: 500, s: 1.08, ry: -3 }, { t: l(21) - 0.2, x: BX + 500, y: 490, s: 1.05, ry: 3, d: 1.2 }, { t: w(21, "test") - 0.3, x: BX + 510, y: 495, s: 1.08, ry: -4 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const ck = w(20, "checkpoint") - 0.3, bars = [0.95, 0.12, 0.1, 0.12, 0.11, 0.9, 0.1, 0.12, 0.11];
  const z = w(21, "zstd") - 0.1, five = w(21, "five") - 0.1;
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={48} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={70} weight={770} ls={-3} o={p(t, w(20, "page") - 0.25)}>WAL after a checkpoint</Txt>
        {/* WAL bytes per change, two checkpoints */}
        <Wire pts={[[70, 640], [890, 640]]} draw={p(t, w(20, "images") - 0.2, 0.6)} color={K.line} w={4} />
        {[0, 5].map((i) => <React.Fragment key={i}>
          <Abs x={86 + i * 88} y={300} w={5} h={350} style={{ background: K.ink, opacity: p(t, ck + i * 0.08) }} />
          <Icon n="flag" size={38} style={{ position: "absolute", left: 88 + i * 88, top: 290, opacity: p(t, ck + i * 0.08) }} />
        </React.Fragment>)}
        {bars.map((h, i) => { const q = p(t, w(20, "bigger") - 0.3 + i * 0.07, 0.5); return <Abs key={i} x={104 + i * 88} y={640 - 300 * h * q} w={60} h={300 * h * q} style={{ background: h > 0.5 ? K.wal : K.walBg, border: `3px solid ${K.wal}`, borderRadius: 10, opacity: q > 0 ? 1 : 0 }} />; })}
        <Txt x={70} y={660} size={26} color={K.sub} o={p(t, ck + 0.4)}>WAL per change (not to scale), page images solid</Txt>
        <Abs x={56} y={760} w={858} h={150} style={{ background: K.term, borderRadius: 28, padding: "26px 32px", fontFamily: MONO, fontSize: 30, lineHeight: "50px", color: "#fff", whiteSpace: "pre", opacity: p(t, w(20, "Watch") - 0.1), transform: `translateY(${(1 - p(t, w(20, "Watch") - 0.1)) * 36}px)` }}>{"SELECT "}<span style={{ background: t > w(20, "wal_fpi") - 0.1 ? K.wal : "transparent", borderRadius: 8, padding: "2px 6px" }}>wal_fpi</span>{", wal_bytes\n  FROM pg_stat_wal;"}</Abs>
      </Card>
      <Card x={BX + 30} y={0} w={940} h={980}>
        <Txt x={56} y={48} size={72} weight={770} ls={-3} o={p(t, l(21))}>To reduce them</Txt>
        {[["clock", "checkpoint less often", "fewer \"first changes\"", w(21, "checkpoint")], ["log", "wal_compression", "compresses page images", w(21, "turn")]].map(([ic, a, b, at], i) => { const q = p(t, (at as number) - 0.2); return <Abs key={i} x={56} y={160 + i * 140} w={828} h={118} style={{ borderRadius: 26, border: `3px solid ${K.line}`, background: "#fff", opacity: q, transform: `translateY(${(1 - q) * 30}px)`, display: "flex", alignItems: "center", gap: 22, padding: "0 26px" }}>
          <Icon n={ic as string} size={50} color={K.wal} /><span><div style={{ fontFamily: i ? MONO : SANS, fontSize: 36, fontWeight: 720, letterSpacing: i ? 0 : -1 }}>{a as string}</div><div style={{ fontFamily: SANS, fontSize: 27, color: K.sub }}>{b as string}</div></span>
        </Abs>; })}
        <Txt x={56} y={470} size={33} weight={710} o={p(t, w(21, "test") - 0.2)}>Our test: first change after CHECKPOINT</Txt>
        {[["off", 7605, K.wal], ["zstd", 1431, K.ok]].map(([n, v, c], i) => { const q = io(t, i ? z : w(21, "test"), 0.8), wd = 620 * ((v as number) / 7605) * q; return <React.Fragment key={i}>
          <Txt x={56} y={552 + i * 120} size={30} mono weight={700} color={c as string} o={p(t, i ? z - 0.2 : w(21, "test"))}>{n as string}</Txt>
          <Abs x={190} y={540 + i * 120} w={Math.max(1, wd)} h={64} style={{ background: c as string, borderRadius: 14, opacity: q > 0 ? 1 : 0 }} />
          <Txt x={200 + Math.max(wd, 0) + (i ? 10 : -170)} y={553 + i * 120} size={29} mono weight={700} color={i ? K.ok : "#fff"} o={p(t, (i ? z : w(21, "test")) + 0.6)}>{`${v} B`}</Txt>
        </React.Fragment>; })}
        <Txt x={56} y={810} size={29} color={K.sub} w={820} lh={1.3} o={p(t, five)}>WAL record size, PostgreSQL 18, wal_compression = zstd vs off</Txt>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(23) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="One page, one crash"
    rows={[
      { at: w(22, "crash") - 0.1, icon: "bolt", a: "A crash can tear a page", b: "16 sectors, some new, some old", tone: K.bad, bg: K.badBg },
      { at: w(22, "first") - 0.1, icon: "log", a: "First change logs the page", b: "full page image after each checkpoint", tone: K.wal, bg: K.walBg },
      { at: w(23, "Recovery") - 0.05, icon: "check", a: "Recovery puts it back", b: "page image, then the small records", tone: K.ok, bg: K.okBg },
      { at: w(23, "checksums") - 0.1, icon: "eyeoff", a: "Checksums detect damage", b: "on by default in new PostgreSQL 18 clusters", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT(), a0 = w(24, "archiving");
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={48} title={[{ s: "WAL archiving and", at: w(24, "WAL") }, { s: "archive_command", at: w(24, "archive_command") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      {["...0001", "...0002", "...0003"].map((s, i) => { const q = pop(t, a0 + i * 0.3, 0.5), x = fly(t, a0 + 0.9 + i * 0.3, 0.8, [60, 0], [560, 0])[0]; return <Abs key={s} x={x} y={380 + i * 72} w={250} h={58} style={{ borderRadius: 16, background: K.walBg, color: K.wal, border: `3px solid ${K.wal}`, fontFamily: MONO, fontSize: 27, fontWeight: 660, lineHeight: "51px", textAlign: "center", opacity: Math.min(1, q * 2) * (1 - p(t, a0 + 1.6 + i * 0.3, 0.3)) }}>{s}</Abs>; })}
      <Node x={600} y={380} w={278} h={200} icon="db" title="archive" sub="copies of WAL" show={p(t, a0 + 0.5)} hot={on(t, a0 + 1.2, a0 + 3)} tone={K.wal} />
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.3, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "page"), scene: "title", x: 240, y: 760, d: 0.9 }, { t: w(1, "copy") - 0.3, scene: "title", x: 830, y: 790, d: 1 },
  { t: T.board + 0.3, scene: "board", x: 850, y: 300 }, { t: B.b512 - 0.4, scene: "board", x: tx(0) + 60, y: ty(0) + 90 }, { t: B.power - 0.4, scene: "board", x: 360, y: 120 },
  { t: B.fails - 0.3, scene: "board", x: tx(7) + 50, y: ty(7) + 70, d: 0.5, click: true }, { t: B.old - 0.2, scene: "board", x: tx(12) + 50, y: ty(12) + 80 }, { t: B.torn - 0.3, scene: "board", x: 840, y: 112 },
  { t: B.rec - 0.3, scene: "board", x: 700, y: 720 }, { t: B.intact - 0.3, scene: "board", x: 640, y: 480 }, { t: B.fix - 0.2, scene: "board", x: 860, y: 990 },
  { t: B.ckpt - 0.3, scene: "board", x: FLAGX + 40, y: 640 }, { t: B.first - 0.2, scene: "board", x: 380, y: 1000 }, { t: B.copy, scene: "board", x: 500, y: 700, d: 0.9 },
  { t: B.later - 0.2, scene: "board", x: 420, y: 1060 }, { t: B.small, scene: "board", x: 840, y: 700, d: 0.8 }, { t: B.next - 0.2, scene: "board", x: 930, y: 600 },
  { t: B.crash - 0.4, scene: "board", x: 560, y: 300, d: 0.5, click: true }, { t: B.starts - 0.3, scene: "board", x: FLAGX + 30, y: 630 }, { t: B.finds - 0.2, scene: "board", x: 420, y: 700, d: 0.6 },
  { t: B.puts - 0.1, scene: "board", x: 520, y: 330, d: 0.8 }, { t: B.replay - 0.2, scene: "board", x: CHIP(0)[0] + 70, y: 710 }, { t: B.top - 0.2, scene: "board", x: CHIP(1)[0] + 70, y: 710 }, { t: B.ok - 0.2, scene: "board", x: 760, y: 112 },
  { t: D.show - 0.4, scene: "demo", x: 860, y: 560 }, { t: w(11, "checkpoint") - 0.4, scene: "demo", ...tp(5, 19) }, { t: D.u2 + 0.3, scene: "demo", ...tp(9, 46) },
  { t: w(12, "7,605") - 0.5, scene: "demo", ...tp(7, 30), d: 0.6 }, { t: w(12, "image") - 0.5, scene: "demo", ...tp(7, 43), d: 0.5 }, { t: w(13, "72") - 0.5, scene: "demo", ...tp(8, 30), d: 0.5 }, { t: w(13, "no") - 0.3, scene: "demo", x: 880, y: 860 },
  { t: D.stop - 0.3, scene: "demo", ...tp(6, 27) }, { t: w(14, "half") - 0.4, scene: "demo", ...tp(9, 43), d: 0.6 }, { t: D.start + 0.3, scene: "demo", x: 820, y: 560 },
  { t: w(15, "back") - 0.5, scene: "demo", ...tp(6, 11), d: 0.6 }, { t: w(15, "170") - 0.5, scene: "demo", ...tp(11, 7), d: 0.5 },
  { t: D.off + 0.1, scene: "demo", ...tp(0, 47) }, { t: w(16, "refuses") - 0.4, scene: "demo", ...tp(5, 31) }, { t: w(16, "invalid") - 0.3, scene: "demo", ...tp(9, 44), d: 0.6 },
  { t: w(17, "checksums", 0) - 0.4, scene: "demo", ...tp(7, 31) }, { t: w(17, "Full") - 0.4, scene: "demo", x: 880, y: 860 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "docs") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(19, "exception") - 0.3, scene: "myth", x: 890, y: 860 },
  { t: w(20, "page") - 0.3, scene: "tip", x: 880, y: 230 }, { t: w(20, "checkpoint") - 0.5, scene: "tip", x: 150, y: 330 }, { t: w(20, "Watch") - 0.3, scene: "tip", x: 500, y: 840 },
  { t: l(21) + 0.2, scene: "tip", x: BX + 820, y: 230, d: 1 }, { t: w(21, "turn") - 0.3, scene: "tip", x: BX + 820, y: 370 }, { t: w(21, "zstd") - 0.3, scene: "tip", x: BX + 560, y: 720 },
  { t: w(22, "crash") - 0.4, scene: "recap", x: 850, y: 320 }, { t: w(22, "first") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(23, "Recovery") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(23, "checksums") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One page" }, { t: l(2) - 0.2, name: "16 sectors" }, { t: l(4) - 0.2, name: "A torn page" }, { t: l(6) - 0.2, name: "Full page writes" }, { t: l(9) - 0.2, name: "Crash recovery" },
  { t: T.demo, name: "Proof in psql" }, { t: l(14) - 0.1, name: "Tearing a page" }, { t: l(16) - 0.1, name: "full_page_writes = off" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, l(21) - 0.2, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "against") - 0.2 + i * 0.2), w(1, "page") - 0.3, w(1, "crash") - 0.3, w(1, "copy") - 0.3, B.sect + 0.2, B.b512, B.torn, B.intact, B.def, B.later + 0.1, B.small, w(22, "crash"), w(22, "first"), w(23, "Recovery"), w(23, "checksums"), w(24, "send")),
  ...at("land", B.wal, B.later + 0.9, B.small + 0.8, B.pback + 0.3, D.stop + 0.9),
  ...at("chime", B.ok, D.cnt + 0.45),
];

export const META: Meta = { ep: 47, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep047: React.FC = () => (
  <Studio ep={47} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
