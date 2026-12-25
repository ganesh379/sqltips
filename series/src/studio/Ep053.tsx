// Episode 53: relation files, forks and segment files. The living diagram follows ONE table (orders) from its
// name to its files: the data directory tree, the base/16384 folder of appdb, pg_class turning the name into a
// filenode, the main fork and its _fsm and _vm forks, an unlogged table with its _init fork, the main fork
// growing into 1 GB segments, and TRUNCATE moving the table to a new filenode. A breadcrumb at the top builds
// the path as the story goes; at the end pg_relation_filepath answers with the same path. Then psql proof.
// Blue = the main fork and its segments (the rows), orange = the extra forks (_fsm, _vm, _init),
// green = right / unchanged, red = wrong / gone. Every time comes from a spoken word: l(line) and w(line, "word").
import React from "react";
import words from "../../episodes/ep053/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 176.8;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(12) - 0.25, myth: l(17) - 0.2, tip: l(18) - 0.2, recap: l(19) - 0.25, outro: l(21) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "multiple") - 0.3} prompt="$ " cmd="ls base/16384/16385*"
    lines={[[{ s: "Why can one", at: w(0, "Why") }], [{ s: "PostgreSQL table", at: w(0, "PostgreSQL") }], [{ s: "have ", at: w(0, "have") }, { s: "multiple", at: w(0, "multiple"), tone: K.wal }], [{ s: "files?", at: w(0, "files") - 0.3 }]]}
    parts={[{ icon: "file", name: "16385", tone: K.page }, { icon: "file", name: "_fsm", tone: K.wal }, { icon: "file", name: "_vm", tone: K.wal }, { icon: "file", name: "_init", tone: K.wal }, { icon: "file", name: ".1", tone: K.page }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={53} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Relation files, forks", "and segment files"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "from") - 0.1}
    stops={[{ icon: "db", name: "orders", at: w(1, "name") }, { icon: "folder", name: "folder", at: w(1, "files") - 0.1 }, { icon: "file", name: "files", at: w(1, "disk"), tone: K.page }]} />
);

// ===== 3. The living diagram: from the name orders to its files =====
const B = {
  tree: w(2, "data") - 0.2, base: w(2, "base") - 0.1, sub: w(2, "subfolder") - 0.1, named: w(2, "named") - 0.1, oidw: w(2, "OID") - 0.1,
  appdb: w(3, "appdb") - 0.15, oid: w(3, "16384") - 0.15, folder: w(3, "so") - 0.1,
  orders: w(4, "orders") - 0.2, noFile: w(4, "no") - 0.1, filenode: w(4, "filenode") - 0.1, relfn: w(4, "pg_class") - 0.1,
  number: w(5, "number") - 0.15, main: w(5, "main") - 0.1, pages: w(5, "pages") - 0.15,
  two: w(6, "two") - 0.1, fsm: w(6, "_fsm") - 0.35, vm: w(6, "_vm") - 0.35,
  unlog: w(7, "unlogged") - 0.15, init: w(7, "_init") - 0.35, empty: w(7, "empty") - 0.1, reset: w(7, "reset") - 0.1, copy: w(7, "table", 1), crash: w(7, "crash") - 0.1,
  grows: w(8, "grows") - 0.1, passes: w(8, "passes") - 0.1, gb: w(8, "GB") - 0.1, second: w(8, "second") - 0.2, seg: w(8, "segment") - 0.1,
  plain: w(9, "plain") - 0.1, d1: w(9, "1", 0) - 0.2, d2: w(9, "2") - 0.2, each: w(9, "each") - 0.1,
  trunc: w(10, "TRUNCATE") - 0.25, keeps: w(10, "keeps") - 0.1, moves: w(10, "moves") - 0.1, newf: w(10, "new") - 0.15, changes: w(10, "changes") - 0.1,
  guess: w(11, "guess") - 0.1, guessOid: w(11, "OID") - 0.1, ask: w(11, "Ask") - 0.1, fp: w(11, "pg_relation_filepath") - 0.2,
};
const RX = 396, RW = 544; // file rows in the right panel
const ROW = { A: 384, B: 528, C: 624, D: 732, E: 828, F: 960 };
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 430, s: 1.02, rx: 4, ry: 6 },
  { t: T.board + 0.3, x: 330, y: 400, s: 1.3, ry: -2, d: 1.3 },
  { t: B.oid - 0.6, x: 330, y: 470, s: 1.3, ry: 3 },
  { t: B.folder, x: 560, y: 420, s: 1.05, ry: -2 },
  { t: B.orders - 0.3, x: 668, y: 340, s: 1.5, ry: 3 },
  { t: B.number - 0.3, x: 668, y: 450, s: 1.55, ry: -3 },
  { t: B.two - 0.3, x: 668, y: 530, s: 1.5, ry: 3 },
  { t: B.unlog - 0.3, x: 260, y: 990, s: 1.6, ry: -3 },
  { t: B.grows - 0.4, x: 668, y: 560, s: 1.35, ry: 3 },
  { t: B.d1 - 0.4, x: 668, y: 680, s: 1.4, ry: -2 },
  { t: B.trunc - 0.4, x: 600, y: 500, s: 1.0, ry: 3 },
  { t: B.newf - 0.4, x: 668, y: 640, s: 1.08, ry: -3 },
  { t: B.guess - 0.3, x: 500, y: 640, s: 0.78, rx: 3, ry: 2, d: 1.2 },
];
const FileRow: React.FC<{ y: number; h?: number; name: string; tone: string; bg: string; show: number; dead?: number; hot?: number; children?: React.ReactNode; x?: number; w?: number; size?: number }> = ({ y, h = 84, name, tone, bg, show, dead = 0, hot = 0, children, x = RX, w: ww = RW, size = 30 }) =>
  show <= 0.001 ? null : (
    <Abs x={x} y={y} w={ww} h={h} style={{ background: dead > 0.5 ? "#fff" : bg, borderRadius: 20, border: `${hot > 0.5 ? 5 : 3}px solid ${dead > 0.5 ? K.line : tone}`, opacity: Math.min(1, show * 1.6) * (1 - dead * 0.6), transform: `translateX(${(1 - show) * 50}px) scale(${mix(0.9, 1, show)})`, transformOrigin: "0 50%", boxShadow: hot > 0.02 ? `0 ${18 * hot}px ${30 * hot}px -12px rgba(24,32,48,${0.3 * hot})` : "none" }}>
      <div style={{ position: "absolute", left: 20, top: 18, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: size, fontWeight: 700, color: dead > 0.5 ? K.faint : tone, whiteSpace: "nowrap" }}><Icon n="file" size={size * 1.15} color={dead > 0.5 ? K.faint : tone} sw={2.1} />{name}</div>
      {children}
      {dead > 0.01 ? <div style={{ position: "absolute", left: 14, top: 40, width: (ww - 28) * dead, height: 5, borderRadius: 3, background: K.bad }} /> : null}
    </Abs>
  );
const Bar: React.FC<{ x: number; y: number; w: number; q: number; tone: string; label?: string; lo?: number }> = ({ x, y, w: ww, q, tone, label, lo = 1 }) => (
  <>
    <Abs x={x} y={y} w={ww} h={16} style={{ borderRadius: 9, background: "rgba(17,21,28,.08)", overflow: "hidden" }}><div style={{ width: `${Math.max(0, Math.min(1, q)) * 100}%`, height: 16, background: tone }} /></Abs>
    {label ? <Txt x={x + ww - 90} y={y - 36} w={90} size={24} mono weight={700} color={tone} o={lo} align="right">{label}</Txt> : null}
  </>
);
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const open = io(t, B.base + 0.25, 0.7);
  const cut = p(t, B.moves, 0.6); // old files of orders are gone after TRUNCATE
  const fnNew = t > B.moves + 0.2;
  const grow = io(t, B.grows, B.gb + 0.25 - B.grows);
  const mainLabel = grow < 0.02 ? "48 kB" : grow > 0.98 ? "1 GB" : "";
  const crumbs = [
    { icon: "folder", s: "data directory", at: B.tree, tone: K.ink },
    { s: "base", at: B.base + 0.1, tone: K.ink },
    { s: "16384", at: B.oid + 0.3, tone: K.ink },
    { s: fnNew ? "16398" : "16385", at: B.number, tone: K.page },
  ];
  const ok = p(t, B.fp + 1.0, 0.4);
  const hotDir = (name: string) => (name === "base" ? on(t, B.base, B.appdb) : name === "16384" ? on(t, B.oid - 0.1, B.orders) : 0);
  const kids = [["1", "template1"], ["4", "template0"], ["5", "postgres"], ["16384", ""]];
  const others = ["global", "pg_wal", "pg_xact"];
  const tagAt = fly(t, B.appdb, 0.9, [250, -60], [222, 236 + 4 * 58 + 10], 40);
  const fnPos = fly(t, B.number - 0.05, 0.85, [800, 318], [RX + 64, ROW.A + 14], -50);
  // unlogged carts block
  const cartsFill = t < B.copy + 0.3 ? 0.62 : 0.62 * (1 - io(t, B.copy + 0.3, 0.6));
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1300} />
      {/* breadcrumb: the path being built */}
      <Abs x={36} y={36} w={928} h={92} style={{ borderRadius: 24, background: ok > 0.01 ? K.okBg : K.soft, border: `3px solid ${ok > 0.5 ? K.ok : K.line}`, opacity: p(t, T.board + 0.3), display: "flex", alignItems: "center", gap: 6, padding: "0 22px", fontFamily: MONO, fontSize: 31, fontWeight: 700, whiteSpace: "nowrap" }}>
        {crumbs.map((c, i) => { const q = p(t, c.at, 0.4), flash = i === 3 && on(t, B.changes - 0.1, B.changes + 1.4) > 0; return q <= 0.01 ? null : <React.Fragment key={i}>
          {i > 1 ? <span style={{ color: K.faint, opacity: q }}>/</span> : i === 1 ? <span style={{ color: K.faint, opacity: q, fontFamily: SANS, padding: "0 6px" }}>›</span> : null}
          <span style={{ display: "flex", alignItems: "center", gap: 10, opacity: q, color: ok > 0.5 ? K.ok : c.tone, background: flash ? K.pageBg : "transparent", borderRadius: 10, padding: "2px 6px", fontFamily: i === 0 ? SANS : MONO, fontSize: i === 0 ? 28 : 31, fontWeight: i === 0 ? 650 : 700 }}>{c.icon ? <Icon n={c.icon} size={32} color={K.ink} /> : null}{c.s}</span>
        </React.Fragment>; })}
        {ok > 0.01 ? <span style={{ marginLeft: "auto", opacity: ok }}><Icon n="check" size={40} color={K.ok} sw={3} /></span> : null}
      </Abs>
      {/* left: data directory tree */}
      <Abs x={36} y={160} w={300} h={600} style={{ borderRadius: 30, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, B.tree, 0.5), transform: `translateY(${(1 - p(t, B.tree, 0.5)) * 40}px)` }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "18px 22px", fontFamily: SANS, fontSize: 27, fontWeight: 690, letterSpacing: -0.5, whiteSpace: "nowrap" }}><Icon n="folder" size={32} />data directory</div>
      </Abs>
      {[{ name: "base", y: 236, at: B.tree + 0.3 }, ...others.map((n, i) => ({ name: n, y: 236 + (i + 1) * 58 + open * 4 * 58, at: B.tree + 0.45 + i * 0.12 }))].map((r) => { const q = p(t, r.at, 0.4), h = hotDir(r.name); return q <= 0.01 ? null :
        <Abs key={r.name} x={56} y={r.y} w={260} h={50} style={{ borderRadius: 14, background: h > 0.5 ? K.ink : "#fff", color: h > 0.5 ? "#fff" : r.name === "base" ? K.ink : K.sub, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", fontFamily: MONO, fontSize: 26, fontWeight: 650, opacity: q * (r.name === "base" ? 1 : 1 - 0.45 * open), whiteSpace: "nowrap" }}><Icon n="folder" size={28} color={h > 0.5 ? "#fff" : K.sub} />{r.name}</Abs>; })}
      {kids.map(([n, lab], i) => { const q = pop(t, B.sub + i * 0.18, 0.4), h = hotDir(n), y = 236 + (i + 1) * 58; return q <= 0.01 ? null :
        <Abs key={n} x={92} y={y} w={224} h={50} style={{ borderRadius: 14, background: h > 0.5 ? K.ink : "#fff", border: `3px solid ${n === "16384" && t > B.oid ? K.ink : K.line}`, color: h > 0.5 ? "#fff" : K.ink, display: "flex", alignItems: "center", gap: 10, padding: "0 12px", fontFamily: MONO, fontSize: 25, fontWeight: 680, transform: `scale(${q})`, transformOrigin: "0 50%", whiteSpace: "nowrap" }}>
          <Icon n="folder" size={26} color={h > 0.5 ? "#fff" : K.sub} />{n}<span style={{ fontFamily: SANS, fontSize: 21, fontWeight: 560, color: h > 0.5 ? "#c9d2de" : K.faint }}>{lab}</span>
        </Abs>; })}
      {t > B.named && t < B.appdb + 0.4 ? <Badge x={56} y={700} show={on(t, B.named, B.appdb + 0.3)} bg={K.ink} size={23}>name = database OID</Badge> : null}
      {t > B.appdb - 0.05 ? <Badge x={tagAt[0]} y={tagAt[1]} show={pop(t, B.appdb, 0.4)} bg={K.ok} size={22}>appdb</Badge> : null}
      {/* right: inside base/16384 */}
      <Abs x={372} y={160} w={592} h={1000} style={{ borderRadius: 30, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, B.folder, 0.5), transform: `translateY(${(1 - p(t, B.folder, 0.5)) * 40}px)` }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "18px 22px", fontFamily: MONO, fontSize: 28, fontWeight: 700, whiteSpace: "nowrap" }}><Icon n="folder" size={32} />base/16384<span style={{ fontFamily: SANS, fontSize: 24, fontWeight: 560, color: K.sub }}>(appdb)</span></div>
      </Abs>
      {/* pg_class turns the name into a filenode */}
      {(() => { const q = p(t, B.orders, 0.5); if (q <= 0.01) return null; const hotFn = on(t, B.filenode, B.number + 0.6) > 0.5 || on(t, B.moves, B.changes + 1) > 0.5, sameOid = t > B.keeps;
        return <Abs x={RX} y={236} w={RW} h={124} style={{ background: "#fff", borderRadius: 20, border: `3px solid ${K.line}`, opacity: q, transform: `translateY(${(1 - q) * 24}px)`, fontFamily: MONO, fontSize: 26, fontWeight: 650 }}>
          <Abs x={20} y={12} style={{ fontFamily: SANS, fontSize: 22, fontWeight: 650, color: K.sub, whiteSpace: "nowrap" }}>pg_class</Abs>
          {[["relname", 20], ["oid", 200], ["relfilenode", 340]].map(([s, x]) => <Abs key={s as string} x={x as number} y={44} style={{ color: K.sub, fontSize: 23, whiteSpace: "nowrap" }}>{s}</Abs>)}
          <Abs x={20} y={76} style={{ whiteSpace: "nowrap" }}>orders</Abs>
          <Abs x={190} y={70} w={118} h={44} style={{ borderRadius: 10, border: `3px solid ${sameOid ? K.ok : "transparent"}`, background: sameOid ? K.okBg : "transparent", color: sameOid ? K.ok : K.ink, textAlign: "center", lineHeight: "38px" }}>16385</Abs>
          <Abs x={330} y={70} w={118} h={44} style={{ borderRadius: 10, border: `3px solid ${hotFn ? K.page : "transparent"}`, background: hotFn ? K.pageBg : "transparent", color: hotFn ? K.page : K.ink, textAlign: "center", lineHeight: "38px" }}>{fnNew ? "16398" : "16385"}</Abs>
        </Abs>; })()}
      {t > B.keeps ? <Badge x={RX + 186} y={242} show={pop(t, B.keeps, 0.4)} bg={K.ok} icon="check" size={19}>same OID</Badge> : null}
      {t > B.moves + 0.2 ? <Badge x={RX + 340} y={242} show={pop(t, B.moves + 0.2, 0.4)} bg={K.page} size={19}>new filenode</Badge> : null}
      {/* no file is called orders */}
      {(() => { const q = on(t, B.noFile, B.number - 0.1, 0.25); return q > 0.01 ? <Abs x={RX} y={ROW.A} w={RW} h={84} style={{ borderRadius: 20, border: `3px dashed ${K.bad}`, background: K.badBg, opacity: q, display: "flex", alignItems: "center", gap: 14, padding: "0 20px", fontFamily: MONO, fontSize: 30, fontWeight: 700, color: K.bad, whiteSpace: "nowrap" }}><Icon n="file" size={34} color={K.bad} />orders<span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontSize: 24 }}><Icon n="x" size={28} color={K.bad} sw={3} />no such file</span></Abs> : null; })()}
      {/* the filenode flies down and becomes the file name */}
      {on(t, B.number - 0.1, B.number + 0.85, 0.12) > 0 ? <Abs x={fnPos[0]} y={fnPos[1]} h={50} style={{ background: K.page, color: "#fff", borderRadius: 12, padding: "0 14px", lineHeight: "50px", fontFamily: MONO, fontSize: 29, fontWeight: 700 }}>16385</Abs> : null}
      {/* orders: main fork */}
      <FileRow y={ROW.A} h={128} name="16385" tone={K.page} bg={K.pageBg} show={p(t, B.number + 0.75, 0.35)} dead={cut} hot={Math.max(on(t, B.main, B.two), on(t, B.grows, B.gb + 0.8), on(t, B.plain, B.d1))}>
        {t > B.main ? <Badge x={200} y={20} show={pop(t, B.main, 0.4)} bg={K.page} size={22}>{t > B.plain ? "first segment" : "main fork"}</Badge> : null}
        {Array.from({ length: 8 }, (_, i) => { const q = pop(t, B.pages + i * 0.06, 0.35); return q > 0 ? <Abs key={i} x={22 + i * 30} y={82} w={24} h={26} style={{ borderRadius: 6, background: K.page, opacity: 0.35 + 0.65 * (i < 6 ? 1 : 0), transform: `scale(${q})` }} /> : null; })}
        <Txt x={22} y={50} size={23} color={K.sub} o={p(t, B.pages + 0.4)}>8 kB pages</Txt>
        <Bar x={300} y={96} w={220} q={0.02 + 0.98 * grow} tone={K.page} label={mainLabel} lo={p(t, B.pages + 0.6)} />
      </FileRow>
      {/* _fsm and _vm */}
      <FileRow y={ROW.B} name="16385_fsm" tone={K.wal} bg={K.walBg} show={p(t, B.fsm, 0.4)} dead={cut} hot={on(t, B.fsm, B.vm)} size={28}>
        <Txt x={318} y={26} size={23} color={K.wal} weight={650}>free space map</Txt>
      </FileRow>
      <FileRow y={ROW.C} name="16385_vm" tone={K.wal} bg={K.walBg} show={p(t, B.vm, 0.4)} dead={cut} hot={on(t, B.vm, B.unlog)} size={28}>
        <Txt x={318} y={26} size={23} color={K.wal} weight={650}>visibility map</Txt>
      </FileRow>
      {/* segments */}
      <FileRow y={ROW.D} name="16385.1" tone={K.page} bg={K.pageBg} show={p(t, B.second, 0.4)} dead={cut} hot={on(t, B.d1, B.d2)} size={28}>
        <Bar x={300} y={46} w={220} q={io(t, B.seg, l(9) + 1.2 - B.seg)} tone={K.page} label={t > B.each ? "1 GB" : ""} lo={p(t, B.each)} />
      </FileRow>
      <FileRow y={ROW.E} name="16385.2" tone={K.page} bg={K.pageBg} show={p(t, B.d2, 0.4)} dead={cut} hot={on(t, B.d2, B.each)} size={28}>
        <Bar x={300} y={46} w={220} q={0.35 * io(t, B.d2 + 0.3, 0.9)} tone={K.page} />
      </FileRow>
      {t > B.d2 + 0.6 ? <Txt x={RX + 24} y={ROW.E + 96} size={30} weight={700} color={K.page} o={p(t, B.d2 + 0.6) * (1 - cut * 0.6)}>...</Txt> : null}
      {t > B.each && t < B.trunc ? <Badge x={RX + 110} y={ROW.E + 100} show={on(t, B.each, B.trunc - 0.1)} bg={K.ink} size={22}>each segment: up to 1 GB</Badge> : null}
      {/* after TRUNCATE: a new filenode */}
      <FileRow y={ROW.F} name="16398" tone={K.page} bg={K.pageBg} show={p(t, B.newf, 0.4)} hot={on(t, B.newf, B.guess)}>
        <Txt x={318} y={26} size={23} color={K.page} weight={650}>new main fork</Txt>
      </FileRow>
      {(() => { const q = on(t, B.trunc - 0.1, B.keeps - 0.15, 0.2), at = fly(t, B.trunc, 0.8, [560, 1240], [RX + 250, 166], 50); return q > 0 ? <Abs x={at[0]} y={at[1]} h={54} style={{ background: K.ink, color: "#fff", borderRadius: 14, padding: "0 20px", lineHeight: "54px", fontFamily: MONO, fontSize: 28, fontWeight: 680, opacity: q, whiteSpace: "nowrap" }}>TRUNCATE orders;</Abs> : null; })()}
      {/* unlogged table: init fork */}
      <Abs x={36} y={800} w={300} h={360} style={{ borderRadius: 30, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, B.unlog, 0.5) * (1 - 0.5 * p(t, B.grows, 0.5)), transform: `translateY(${(1 - p(t, B.unlog, 0.5)) * 40}px)` }}>
        <div style={{ padding: "18px 22px 0", fontFamily: MONO, fontSize: 28, fontWeight: 700 }}>carts</div>
        <div style={{ padding: "2px 22px", fontFamily: SANS, fontSize: 22, fontWeight: 650, color: K.sub }}>UNLOGGED table</div>
      </Abs>
      {(() => { const o = 1 - 0.5 * p(t, B.grows, 0.5); return <Abs x={0} y={0} w={1} h={1} style={{ opacity: o }}>
        <FileRow x={56} w={260} y={910} h={96} name="16402" tone={K.page} bg={K.pageBg} show={p(t, B.unlog + 0.3, 0.4)} hot={on(t, B.copy, B.crash + 0.8)} size={26}>
          <Bar x={20} y={66} w={220} q={cartsFill} tone={K.page} />
        </FileRow>
        <FileRow x={56} w={260} y={1040} h={96} name="16402_init" tone={K.wal} bg={K.walBg} show={p(t, B.init, 0.4)} hot={on(t, B.init, B.copy + 0.6)} size={26}>
          <Txt x={20} y={58} size={22} color={K.wal} weight={650} o={p(t, B.empty)}>empty copy</Txt>
        </FileRow>
        <Wire pts={[[300, 1060], [328, 1060], [328, 960], [300, 960]]} draw={p(t, B.copy, 0.5)} color={K.wal} w={5} arrow />
        {t > B.reset ? <Badge x={66} y={1170} show={on(t, B.reset, B.grows, 0.3)} bg={K.bad} icon="bolt" size={22}>after a crash</Badge> : null}
        {t > B.copy + 0.5 ? <Txt x={236} y={924} size={22} weight={700} color={K.page} o={on(t, B.copy + 0.5, B.grows)}>reset</Txt> : null}
      </Abs>; })()}
      {/* never guess: ask pg_relation_filepath */}
      {(() => { const q = p(t, B.guess - 0.1, 0.4); if (q <= 0.01) return null; const term = p(t, B.ask, 0.4), n = Math.floor(Math.max(0, t - B.ask - 0.1) * 40);
        const cmd = "SELECT pg_relation_filepath('orders');", res = t > B.fp + 0.9;
        return <>
          {[["orders", B.guess], ["16385", B.guessOid]].map(([s, at], i) => { const g = pop(t, (at as number), 0.4) * (1 - term); return g > 0.01 ? <Abs key={i} x={60 + i * 330} y={1196} h={66} style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderRadius: 18, border: `3px dashed ${K.bad}`, background: K.badBg, color: K.bad, fontFamily: MONO, fontSize: 28, fontWeight: 700, opacity: g, whiteSpace: "nowrap" }}>base/16384/{s as string}?<Icon n="x" size={28} color={K.bad} sw={3} /></Abs> : null; })}
          {term > 0.01 ? <Abs x={36} y={1184} w={928} h={92} style={{ borderRadius: 24, background: K.term, opacity: term, display: "flex", alignItems: "center", padding: "0 24px", fontFamily: MONO, fontSize: 27, fontWeight: 600, color: "#fff", whiteSpace: "pre" }}>
            <span style={{ color: "#7f8b9b" }}>appdb=# </span>{res ? <span style={{ color: "#c9d2de" }}>{"→ "}<span style={{ background: K.ok, borderRadius: 8, padding: "2px 8px", color: "#fff" }}>base/16384/16398</span></span> : cmd.slice(0, n)}
          </Abs> : null}
          <Wire pts={[[500, 1184], [500, 1170], [990, 1170], [990, 82], [966, 82]]} draw={p(t, B.fp + 0.9, 0.7)} color={K.ok} w={5} arrow />
        </>; })()}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ", SH = "$ ";
const D = {
  fp: l(12) + 0.6, path: w(12, "path") - 0.15, ord: w(12, "orders") - 0.1,
  cd: l(13) - 0.05, stat: w(13, "shell"), st3: w(13, "three") - 0.1,
  ev: l(14) - 0.05, gb: w(14, "exactly") - 0.1, rest: w(14, "rest") - 0.1,
  sel: l(15) - 0.1, tr: w(15, "The", 0) - 0.25, again: w(15, "same") - 0.5, same: w(15, "same") - 0.1, rfn: w(15, "relfilenode") - 0.1,
  carts: l(16) - 0.05, init: w(16, "init") - 0.2, main: w(16, "main") - 0.1,
};
const pages: TermPage[] = [
  { from: T.demo, to: l(13) - 0.1, lines: [
    { t: D.fp, pr: DB, s: "SELECT pg_relation_filepath('orders');", cps: 34 }, { t: D.fp + 1.4, k: "out", s: " pg_relation_filepath " }, { t: D.fp + 1.4, k: "out", s: "----------------------" }, { t: D.fp + 1.5, k: "out", s: " base/16384/16385" }, { t: D.fp + 1.5, k: "out", s: "(1 row)" },
    { t: D.fp + 2.2, pr: DB, s: "SELECT oid FROM pg_database", cps: 60 }, { t: D.fp + 2.75, pr: D2, s: " WHERE datname = 'appdb';", cps: 60 },
    { t: D.fp + 3.4, k: "out", s: "  oid  " }, { t: D.fp + 3.4, k: "out", s: "-------" }, { t: D.fp + 3.5, k: "out", s: " 16384" }, { t: D.fp + 3.5, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.path, line: 3, col: 6, len: 5, color: "#4a5563" }, { t: D.ord, line: 3, col: 12, len: 5, color: K.page }, { t: D.fp + 3.6, line: 9, col: 1, len: 5, color: "#4a5563" }] },
  { from: l(13) - 0.1, to: l(14) - 0.1, lines: [
    { t: D.cd, pr: SH, s: "cd /var/lib/postgresql/18/main", cps: 80 }, { t: D.stat, pr: SH, s: "stat -c '%s %n' base/16384/16385*", cps: 60 },
    { t: D.stat + 0.75, k: "out", s: "49152 base/16384/16385" }, { t: D.stat + 0.8, k: "out", s: "24576 base/16384/16385_fsm" }, { t: D.stat + 0.85, k: "out", s: "8192 base/16384/16385_vm" },
  ], marks: [{ t: D.st3, line: 2, col: 0, len: 5, color: K.page }, { t: D.st3 + 0.25, line: 3, col: 0, len: 5, color: K.wal }, { t: D.st3 + 0.5, line: 4, col: 0, len: 4, color: K.wal }] },
  { from: l(14) - 0.1, to: l(15) - 0.15, lines: [
    { t: D.ev, k: "note", s: "# 16393 = events, from pg_relation_filepath" }, { t: D.ev + 0.4, pr: SH, s: "stat -c '%s %n' base/16384/16393*", cps: 60 },
    { t: D.ev + 1.15, k: "out", s: "1073741824 base/16384/16393" }, { t: D.ev + 1.2, k: "out", s: "275775488 base/16384/16393.1" },
  ], marks: [{ t: D.gb, line: 2, col: 0, len: 10, color: K.page }, { t: D.rest, line: 3, col: 0, len: 9, color: K.page }, { t: D.rest + 0.4, line: 3, col: 26, len: 2, color: K.page }] },
  { from: l(15) - 0.15, to: l(16) - 0.1, lines: [
    { t: D.sel, pr: DB, s: "SELECT oid, relfilenode FROM pg_class", cps: 100 }, { t: D.sel + 0.4, pr: D2, s: " WHERE relname = 'orders';", cps: 100 },
    { t: D.sel + 0.75, k: "out", s: "  oid  | relfilenode " }, { t: D.sel + 0.75, k: "out", s: "-------+-------------" }, { t: D.sel + 0.8, k: "out", s: " 16385 |       16385" },
    { t: D.tr, pr: DB, s: "TRUNCATE orders;", cps: 50 }, { t: D.tr + 0.45, k: "out", s: "TRUNCATE TABLE" },
    { t: D.again, k: "note", s: "-- the same SELECT again" },
    { t: D.again + 0.3, k: "out", s: "  oid  | relfilenode " }, { t: D.again + 0.3, k: "out", s: "-------+-------------" }, { t: D.again + 0.35, k: "out", s: " 16385 |       16398" },
  ], marks: [{ t: D.same, line: 10, col: 1, len: 5, color: K.ok }, { t: D.rfn, line: 10, col: 15, len: 5, color: K.page }] },
  { from: l(16) - 0.1, to: 999, lines: [
    { t: D.carts, k: "note", s: "# carts: CREATE UNLOGGED TABLE carts (id int);" }, { t: D.carts + 0.3, k: "note", s: "# its path: base/16384/16402" },
    { t: D.carts + 0.7, pr: SH, s: "ls base/16384/16402*", cps: 50 }, { t: D.carts + 1.25, k: "out", s: "base/16384/16402" }, { t: D.carts + 1.3, k: "out", s: "base/16384/16402_init" },
  ], marks: [{ t: D.init, line: 4, col: 16, len: 5, color: K.wal }, { t: D.main, line: 3, col: 11, len: 5, color: K.page }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.path - 0.3, x: 500, y: 448, s: 1.11, ry: 4 }, { t: l(13) - 0.3, x: 500, y: 450, s: 1.05, ry: -4 }, { t: D.st3 - 0.3, x: 500, y: 460, s: 1.09, ry: 3 },
  { t: l(14) - 0.2, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.rest - 0.3, x: 500, y: 462, s: 1.08, ry: 3, rx: 2 }, { t: l(15) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 },
  { t: D.same - 0.3, x: 500, y: 462, s: 1.08, ry: -3 }, { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: -5, rx: 2 }, { t: D.main - 0.3, x: 500, y: 465, s: 1.08, ry: 3 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const shell = (t > l(13) - 0.1 && t < l(15) - 0.15) || t > l(16) - 0.1;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={shell ? "postgres@db1: ~/18/main" : "psql: PostgreSQL 18"} pages={pages} />
      {t < l(13) - 0.1 ? <><Info x={30} w={456} at={D.path} big="base/16384" small="appdb's folder: its OID is 16384" tone={K.ink} bg={K.soft} /><Info x={514} w={456} at={D.ord} big="16385" small="the filenode of orders" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(13) - 0.1 && t < l(14) - 0.1 ? <><Info x={30} w={300} at={D.st3} big="49152" small="main: 6 pages of 8 kB" tone={K.page} bg={K.pageBg} /><Info x={350} w={300} at={D.st3 + 0.25} big="_fsm" small="free space map" tone={K.wal} bg={K.walBg} /><Info x={670} w={300} at={D.st3 + 0.5} big="_vm" small="visibility map" tone={K.wal} bg={K.walBg} /></> : null}
      {t > l(14) - 0.1 && t < l(15) - 0.15 ? <><Info x={30} w={456} at={D.gb} big="1073741824" small="exactly 1 GB: segment one is full" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={D.rest} big=".1" small="the rest: 263 MB in the next segment" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(15) - 0.15 && t < l(16) - 0.1 ? <><Info x={30} w={456} at={D.same} big="oid 16385" small="the table is the same table" tone={K.ok} bg={K.okBg} /><Info x={514} w={456} at={D.rfn} big="16385 → 16398" small="new filenode, new file" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(16) - 0.1 ? <><Info x={30} w={456} at={D.main} big="16402" small="main fork of carts" tone={K.page} bg={K.pageBg} /><Info x={514} w={456} at={D.init} big="_init" small="init fork: unlogged tables" tone={K.wal} bg={K.walBg} /></> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(17, "TRUNCATE") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(17, "Common") - 0.1} rightAt={w(17, "TRUNCATE")}
    wrong={[{ s: "The file name is always", at: w(17, "file") - 0.2 }, { s: "the table's OID.", at: w(17, "always") }]}
    right={<>The <span style={{ color: K.page }}>filenode</span>{"\n"}can change.</>}
    lanes={[{ a: "oid", b: "the table itself", c: "stays", tone: K.ok, at: w(17, "TRUNCATE") + 0.4 }, { a: "relfilenode", b: "TRUNCATE, REINDEX ...", c: "can change", tone: K.page, at: w(17, "CLUSTER") }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(18, "Never") - 0.3, x: 500, y: 520, s: 1.07, ry: -3, d: 1.3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const find = w(18, "find") - 0.1, meas = w(18, "measure") - 0.1, never = w(18, "Never") - 0.1;
  const acts = [["copy", w(18, "copy") - 0.1], ["move", w(18, "move") - 0.1], ["delete", w(18, "delete") - 0.1]] as const;
  const row = (y: number, at: number, icon: string, head: string, code: string, tone: string) => { const q = p(t, at, 0.5); return <Abs x={56} y={y} w={858} h={150} style={{ borderRadius: 28, border: `3px solid ${tone}`, background: "#fff", opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
    <Abs x={26} y={22} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 730, letterSpacing: -1, whiteSpace: "nowrap" }}><Icon n={icon} size={42} color={tone} sw={2.2} />{head}</Abs>
    <Abs x={26} y={86} style={{ fontFamily: MONO, fontSize: 30, fontWeight: 650, color: tone, whiteSpace: "nowrap" }}>{code}</Abs>
  </Abs>; };
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={48} show={pop(t, l(18))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={80} weight={770} ls={-3.4} o={p(t, w(18, "takeaway"))}>Look, don't touch</Txt>
        {row(270, find, "folder", "Find the files", "pg_relation_filepath('orders')", K.page)}
        {row(444, meas, "disk", "Measure them", "pg_relation_size('orders')", K.page)}
        <Txt x={60} y={606} size={26} color={K.sub} o={p(t, meas + 0.7)}>{"add 'fsm', 'vm' or 'init' to measure one fork"}</Txt>
        <Abs x={56} y={680} w={858} h={270} style={{ borderRadius: 28, background: K.badBg, border: `3px solid ${K.bad}`, opacity: p(t, never, 0.5), transform: `translateY(${(1 - p(t, never, 0.5)) * 30}px)` }}>
          <Abs x={26} y={24} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 740, color: K.bad, letterSpacing: -1, whiteSpace: "nowrap" }}><Icon n="x" size={42} color={K.bad} sw={3} />Never by hand</Abs>
          {acts.map(([s, at], i) => { const q = pop(t, at, 0.4); return q > 0 ? <Abs key={s} x={26 + i * 272} y={110} w={250} h={124} style={{ borderRadius: 22, background: "#fff", border: `3px solid ${K.line}`, transform: `scale(${q})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: SANS, fontSize: 31, fontWeight: 700 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 24, color: K.sub }}><Icon n="file" size={28} color={K.sub} />16385</span>
            <span style={{ color: K.bad, textDecoration: "line-through", textDecorationThickness: 4 }}>{s}</span>
          </Abs> : null; })}
        </Abs>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(20) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="One table, several files" focusAt={w(20, "segments") - 0.3} focus={[3]}
    rows={[
      { at: w(19, "main") - 0.1, icon: "file", a: "main: the rows", b: "in 8 kB pages", tone: K.page, bg: K.pageBg },
      { at: w(19, "fsm") - 0.1, icon: "map", a: "_fsm and _vm", b: "free space map, visibility map", tone: K.wal, bg: K.walBg },
      { at: w(19, "init") - 0.1, icon: "bolt", a: "_init", b: "unlogged tables only", tone: K.wal, bg: K.walBg },
      { at: w(20, "segments") - 0.3, icon: "folder", a: "1 GB segments: .1, .2 ...", b: "named by filenode, not table name", tone: K.page, bg: K.pageBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={54} title={[{ s: "Data checksums and", at: w(21, "data") }, { s: "page verification", at: w(21, "page") }]} followAt={w(21, "Follow") + 0.1} sendAt={w(21, "send")}>
      {[0, 1, 2, 3].map((i) => { const q = pop(t, w(21, "checksums") + i * 0.25, 0.5); return q > 0 ? <Abs key={i} x={60 + i * 210} y={370} w={180} h={200} style={{ borderRadius: 22, background: K.pageBg, border: `3px solid ${K.page}`, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
        <Txt x={20} y={18} size={26} mono weight={700} color={K.page}>8 kB</Txt>
        {[0, 1, 2].map((r) => <Abs key={r} x={20} y={64 + r * 26} w={136} h={14} style={{ borderRadius: 7, background: "rgba(33,96,232,.25)" }} />)}
        <Badge x={20} y={142} show={pop(t, w(21, "verification") + i * 0.15, 0.4)} bg={K.ok} icon="check" size={20}>checksum</Badge>
      </Abs> : null; })}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "name"), scene: "title", x: 200, y: 815, d: 0.8 }, { t: w(1, "disk") - 0.3, scene: "title", x: 790, y: 815, d: 0.8 },
  { t: T.board + 0.3, scene: "board", x: 280, y: 200 }, { t: B.base - 0.4, scene: "board", x: 200, y: 262, d: 0.5, click: true }, { t: B.sub + 0.3, scene: "board", x: 230, y: 470, d: 0.8 },
  { t: B.oid - 0.4, scene: "board", x: 180, y: 525, d: 0.5, click: true }, { t: B.folder - 0.2, scene: "board", x: 560, y: 205, d: 0.8 },
  { t: B.orders - 0.3, scene: "board", x: 450, y: 330 }, { t: B.noFile, scene: "board", x: 880, y: 430, d: 0.6 }, { t: B.filenode - 0.3, scene: "board", x: 800, y: 330, d: 0.6 },
  { t: B.number - 0.2, scene: "board", x: 560, y: 420, d: 0.8 }, { t: B.main - 0.4, scene: "board", x: 690, y: 412 }, { t: B.pages - 0.3, scene: "board", x: 560, y: 480 },
  { t: B.fsm - 0.4, scene: "board", x: 760, y: 570 }, { t: B.vm - 0.4, scene: "board", x: 760, y: 666 },
  { t: B.unlog - 0.2, scene: "board", x: 250, y: 860 }, { t: B.init - 0.3, scene: "board", x: 240, y: 1080 }, { t: B.copy - 0.3, scene: "board", x: 330, y: 1010, d: 0.6 },
  { t: B.grows - 0.3, scene: "board", x: 820, y: 490 }, { t: B.gb - 0.2, scene: "board", x: 900, y: 490, d: 0.6 }, { t: B.second - 0.3, scene: "board", x: 700, y: 775 },
  { t: B.d1 - 0.3, scene: "board", x: 720, y: 775, d: 0.5 }, { t: B.d2 - 0.3, scene: "board", x: 720, y: 870, d: 0.5 }, { t: B.each, scene: "board", x: 900, y: 790 },
  { t: B.trunc - 0.2, scene: "board", x: 600, y: 1230 }, { t: B.keeps - 0.3, scene: "board", x: 630, y: 320 }, { t: B.moves, scene: "board", x: 830, y: 320, d: 0.5 }, { t: B.newf - 0.2, scene: "board", x: 700, y: 1000 }, { t: B.changes - 0.3, scene: "board", x: 760, y: 90 },
  { t: B.guess, scene: "board", x: 330, y: 1230 }, { t: B.ask - 0.3, scene: "board", x: 470, y: 1236, d: 0.5, click: true }, { t: B.fp + 1.0, scene: "board", x: 930, y: 140, d: 0.9 },
  { t: D.fp - 0.4, scene: "demo", x: 860, y: 560 }, { t: D.path - 0.4, scene: "demo", ...tp(3, 9), d: 0.5 }, { t: D.ord - 0.4, scene: "demo", ...tp(3, 16), d: 0.4 }, { t: D.ord + 0.6, scene: "demo", x: 800, y: 860 },
  { t: D.st3 - 0.4, scene: "demo", ...tp(2, 4), d: 0.5 }, { t: D.st3 + 0.4, scene: "demo", ...tp(4, 3), d: 0.5 },
  { t: D.gb - 0.4, scene: "demo", ...tp(2, 9), d: 0.5 }, { t: D.rest + 0.2, scene: "demo", ...tp(3, 28), d: 0.6 },
  { t: D.sel, scene: "demo", x: 860, y: 560 }, { t: D.tr - 0.3, scene: "demo", ...tp(5, 22), d: 0.5 }, { t: D.same - 0.4, scene: "demo", ...tp(10, 5), d: 0.5 }, { t: D.rfn - 0.3, scene: "demo", ...tp(10, 20), d: 0.5 },
  { t: D.carts + 0.4, scene: "demo", x: 860, y: 600 }, { t: D.init - 0.4, scene: "demo", ...tp(4, 21), d: 0.5 }, { t: D.main - 0.4, scene: "demo", ...tp(3, 16), d: 0.5 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(17, "TRUNCATE") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(17, "CLUSTER"), scene: "myth", x: 890, y: 850 },
  { t: w(18, "find") - 0.4, scene: "tip", x: 880, y: 340 }, { t: w(18, "measure") - 0.4, scene: "tip", x: 880, y: 510 }, { t: w(18, "copy") - 0.4, scene: "tip", x: 230, y: 890, d: 0.5 }, { t: w(18, "delete") - 0.4, scene: "tip", x: 770, y: 890, d: 0.6 },
  { t: w(19, "main") - 0.4, scene: "recap", x: 850, y: 300 }, { t: w(19, "fsm") - 0.4, scene: "recap", x: 850, y: 470 }, { t: w(19, "init") - 0.4, scene: "recap", x: 860, y: 650 }, { t: w(20, "segments") - 0.5, scene: "recap", x: 870, y: 830 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(21, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(21, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One table" }, { t: l(2) - 0.2, name: "The data directory" }, { t: l(4) - 0.2, name: "Name to filenode" }, { t: l(5) - 0.2, name: "Forks" }, { t: l(8) - 0.2, name: "1 GB segments" }, { t: l(10) - 0.2, name: "What if: TRUNCATE" },
  { t: T.demo, name: "Proof in psql" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "multiple") - 0.2 + i * 0.2), w(1, "name") - 0.3, w(1, "disk") - 0.3, ...[0, 1, 2, 3].map((i) => B.sub + i * 0.18), B.appdb + 0.85, B.main, B.fsm + 0.1, B.vm + 0.1, B.init + 0.1, B.second + 0.1, B.d2 + 0.1, B.keeps, B.newf + 0.1,
    w(19, "main"), w(19, "fsm"), w(19, "init"), w(20, "segments") - 0.3, w(21, "send")),
  ...at("land", B.number + 0.8, B.copy + 0.5, B.trunc + 0.8),
  ...at("chime", B.fp + 1.0),
];

export const META: Meta = { ep: 53, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep053: React.FC = () => (
  <Studio ep={53} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
