// Episode 48: WAL archiving and archive_command. The living diagram follows ONE WAL segment from pg_wal,
// through the archiver and archive_command, into /archive, then a second segment that cannot get out.
// Orange = WAL (segments, .ready), green = archived / .done, red = failed. Every time comes from a spoken word.
import React from "react";
import words from "../../episodes/ep048/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, MythScene, OutroScene, RecapScene, StateTiles, TileState, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 177.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(11) - 0.25, myth: l(18) - 0.2, tip: l(20) - 0.2, recap: l(22) - 0.25, outro: l(24) - 0.2 };
const SEG = (n: number) => `00000001000000000000000${n}`;

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, ry: 3, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "actually") - 0.3} cmd="SELECT * FROM pg_stat_archiver"
    lines={[[{ s: "Your ", at: w(0, "Your") }, { s: "WAL archive", at: w(0, "WAL"), tone: K.wal }], [{ s: "is only useful", at: w(0, "only") }], [{ s: "if it is", at: w(0, "if") }], [{ s: "actually working.", at: w(0, "actually"), tone: K.ok }]]}
    parts={[{ icon: "log", name: "pg_wal", tone: K.wal }, { icon: "flag", name: ".ready", tone: K.wal }, { icon: "cpu", name: "archiver" }, { icon: "send", name: "command" }, { icon: "disk", name: "archive", tone: K.ok }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={48} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["WAL archiving and", "archive_command"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "pg_wal") - 0.1}
    stops={[{ icon: "log", name: "pg_wal", at: w(1, "pg_wal"), tone: K.wal }, { icon: "cpu", name: "archiver", at: w(1, "pg_wal") + 0.4, lag: 0.1 }, { icon: "disk", name: "archive", at: w(1, "archive"), tone: K.ok }]} />
);

// ===== 3. The living diagram =====
const SX = (i: number) => 52 + i * 150, SY = 124, SW = 136, SH = 150;      // segment slots in pg_wal
const AX = (i: number) => 60 + i * 180, AY = 1010;                          // file slots in /archive
const B = {
  wal: T.board + 0.3, writes: w(2, "writes"), chain: w(2, "chain"), safe: w(2, "somewhere"),
  conf: l(3) - 0.15, lvl: w(3, "wal_level") - 0.15, mode: w(3, "archive_mode") - 0.15, cmd: w(3, "archive_command") - 0.15, restart: w(4, "restart") - 0.1, reload: w(4, "reload") - 0.1,
  follow: w(5, "segment"), full: w(5, "full"), sw: w(5, "pg_switch_wal"), closed: w(5, "closed"), ready: w(5, "ready") - 0.1,
  arch: w(6, "archiver") - 0.2, picks: w(6, "picks"), runs: w(6, "runs"), pp: w(6, "p"), ff: w(6, "f"),
  never: w(7, "never") - 0.1, copy: w(7, "archived") - 0.35,
  exit: w(8, "Exit"), zero: w(8, "0") - 0.1, done: w(8, "done") - 0.1, recyc: w(8, "recycled") - 0.1,
  f1: l(9) - 0.1, fail: w(9, "fails") - 0.1, keeps: w(9, "keeps"), retries: w(9, "retries") - 0.1,
  grow: w(10, "growing"), disk: w(10, "disk"), panic: w(10, "panic") - 0.1,
};
const landed = B.copy + 0.9;
// one record per segment: when it appears, when it is full, when it is marked ready / done / recycled
const SEGS = [
  { name: SEG(1), a: B.wal + 0.4, f0: B.writes, f1: B.full, ready: B.ready, done: B.done, gone: B.recyc },
  { name: SEG(2), a: B.closed, f0: B.closed, f1: B.f1 + 0.4, ready: B.f1 + 0.45, done: 1e9, gone: 1e9 },
  { name: SEG(3), a: B.f1 + 0.5, f0: B.f1 + 0.5, f1: B.grow - 0.35, ready: B.grow - 0.3, done: 1e9, gone: 1e9 },
  { name: SEG(4), a: B.grow - 0.25, f0: B.grow - 0.2, f1: B.grow + 0.55, ready: B.grow + 0.6, done: 1e9, gone: 1e9 },
  { name: SEG(5), a: B.grow + 0.65, f0: B.grow + 0.7, f1: B.disk - 0.05, ready: B.disk, done: 1e9, gone: 1e9 },
  { name: SEG(6), a: B.disk + 0.1, f0: B.disk + 0.1, f1: B.panic + 3, ready: 1e9, done: 1e9, gone: 1e9 },
];
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 230, s: 1.05, rx: 4, ry: 6 },
  { t: T.board + 0.6, x: 500, y: 300, s: 1.2, ry: -2, d: 2 },
  { t: B.chain - 0.7, x: 500, y: 1010, s: 1.08, ry: 3 },
  { t: B.conf - 0.3, x: 500, y: 660, s: 1.08, ry: -3 },
  { t: B.restart - 0.5, x: 560, y: 650, s: 1.18, ry: 2 },
  { t: l(5) - 0.3, x: 500, y: 250, s: 1.18, ry: -3 },
  { t: B.sw - 0.4, x: 290, y: 240, s: 1.5, ry: 3 },
  { t: l(6) - 0.35, x: 500, y: 430, s: 1.04, ry: -2 },
  { t: B.pp - 0.5, x: 500, y: 760, s: 1.14, ry: 3 },
  { t: B.never - 0.5, x: 500, y: 850, s: 0.98, ry: -2 },
  { t: l(8) - 0.3, x: 500, y: 560, s: 0.9, ry: 2 },
  { t: w(8, "removed") - 0.5, x: 290, y: 240, s: 1.4, ry: -3 },
  { t: B.f1 - 0.2, x: 500, y: 560, s: 0.9, ry: 3 },
  { t: B.retries - 0.4, x: 470, y: 560, s: 1.16, ry: -2 },
  { t: l(10) - 0.3, x: 500, y: 250, s: 1.1, ry: 2 },
  { t: B.disk - 0.3, x: 500, y: 575, s: 0.86, rx: 3, d: 1.1 },
];
const segState = (s: typeof SEGS[0], t: number) => (t > s.gone ? "recycled" : t > s.done ? ".done" : t > s.ready ? ".ready" : t > s.f1 ? "closed" : "writing");
const Seg: React.FC<{ i: number }> = ({ i }) => {
  const t = useT(), s = SEGS[i];
  const q = pop(t, s.a, 0.45);
  if (q <= 0) return null;
  const st = segState(s, t), fill = mix(0.08, 1, lin(t, s.f0, Math.max(0.1, s.f1 - s.f0)));
  const col = st === ".ready" ? K.wal : st === ".done" ? K.ok : st === "recycled" ? K.faint : K.line;
  const ghost = st === "recycled";
  return (
    <Abs x={SX(i)} y={SY} w={SW} h={SH + 64} style={{ transform: `scale(${mix(0.7, 1, q)})`, opacity: Math.min(1, q * 2) }}>
      <Abs x={0} y={0} w={SW} h={SH} style={{ background: ghost ? "transparent" : "#fff", border: `${st === ".ready" || st === ".done" ? 4 : 3}px ${ghost ? "dashed" : "solid"} ${col}`, borderRadius: 22, opacity: ghost ? 0.7 : 1 }}>
        <Abs x={16} y={14} style={{ display: "flex", gap: 8, alignItems: "center", fontFamily: SANS, fontSize: 23, fontWeight: 700, color: ghost ? K.faint : K.wal }}><Icon n="log" size={26} color={ghost ? K.faint : K.wal} />WAL</Abs>
        <Txt x={16} y={58} size={30} mono weight={700} color={ghost ? K.faint : K.ink}>{`…${s.name.slice(-4)}`}</Txt>
        {!ghost ? <Abs x={16} y={112} w={SW - 38} h={14} style={{ borderRadius: 7, background: K.soft, overflow: "hidden" }}><div style={{ width: `${fill * 100}%`, height: 14, background: st === "writing" ? K.wal : K.wal, opacity: st === "writing" ? 0.6 : 1 }} /></Abs> : null}
      </Abs>
      <Abs x={0} y={SH + 14} w={SW} h={44} style={{ borderRadius: 99, textAlign: "center", lineHeight: "44px", fontFamily: MONO, fontSize: 23, fontWeight: 700,
        background: st === ".ready" ? K.walBg : st === ".done" ? K.okBg : K.soft, color: st === ".ready" ? K.wal : st === ".done" ? K.ok : K.sub }}>{st}</Abs>
    </Abs>
  );
};
const Chip: React.FC<{ at: [number, number]; s: string; o?: number; scale?: number; tone?: string }> = ({ at, s, o = 1, scale = 1, tone = K.wal }) => (
  <Abs x={at[0]} y={at[1]} w={136} h={58} style={{ background: tone, color: "#fff", borderRadius: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: MONO, fontSize: 26, fontWeight: 700, opacity: o, transform: `scale(${scale})`, boxShadow: "0 22px 30px -12px rgba(24,32,48,.4)" }}><Icon n="log" size={26} color="#fff" sw={2.2} />{s}</Abs>
);
const CmdLine: React.FC<{ t: number; size: number; dim?: boolean }> = ({ t, size }) => {
  const hl = (on_: boolean, c: string, bg: string) => ({ background: on_ ? bg : "transparent", color: on_ ? c : undefined, borderRadius: 8, padding: "0 3px" });
  const tst = t > B.never && t < l(8) + 0.4, P = t > B.pp - 0.1 && t < l(7), F = t > B.ff - 0.1 && t < l(7);
  return <span style={{ fontFamily: MONO, fontSize: size, fontWeight: 600, whiteSpace: "pre" }}>
    <span style={hl(tst, K.page, K.pageBg)}>test ! -f</span> /archive/<span style={hl(F, K.wal, K.walBg)}>%f</span> && cp <span style={hl(P, K.wal, K.walBg)}>%p</span> /archive/<span style={hl(F, K.wal, K.walBg)}>%f</span>
  </span>;
};

const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  const walQ = p(t, B.wal, 0.6), arcQ = p(t, B.chain - 0.4, 0.6);
  const confQ = p(t, B.conf, 0.5) * (1 - p(t, l(5) - 0.3, 0.35));
  const archQ = p(t, B.arch, 0.5), cmdQ = p(t, B.arch + 0.15, 0.5);
  const failing = t > B.f1 + 0.5, broke = t > B.fail;
  const cur = failing ? 2 : 1;
  const astat = t < B.picks ? "idle" : t < B.zero + 0.3 ? "running your command" : t < B.f1 + 0.6 ? "idle" : t < B.fail + 0.2 ? "running your command" : t < B.retries ? "failed: exit 1" : "will try again";
  const present = SEGS.filter((s) => t > s.a && t < s.gone).length;
  const gauge = t < B.disk + 0.2 ? Math.min(0.62, present * 0.1) : mix(0.62, 1, io(t, B.disk + 0.2, 1.2));
  const tries = Math.min(3, 1 + Math.floor(Math.max(0, t - B.retries) / 0.55));
  // flights: segment -> archiver, then the copy -> /archive
  const tok1 = fly(t, B.picks - 0.1, 0.9, [SX(0), SY + 40], [300, 520], 60), tok1o = on(t, B.picks - 0.15, B.runs + 0.1, 0.15);
  const tok2 = fly(t, B.f1 + 0.6, 0.8, [SX(1), SY + 40], [300, 520], 60), tok2o = on(t, B.f1 + 0.55, B.fail, 0.15);
  const cp = fly(t, B.copy, 0.9, [300, 540], [AX(0), AY], -80), cpo = on(t, B.copy - 0.05, landed + 0.05, 0.1);
  const bad = fly(t, B.fail - 0.4, 0.55, [300, 540], [AX(1) + 10, AY - 120], -40), bado = on(t, B.fail - 0.45, B.fail + 0.4, 0.12);
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1210} />
      {/* pg_wal */}
      <Abs x={30} y={34} w={940} h={420} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${t > B.disk + 0.4 ? K.bad : K.line}`, opacity: walQ, transform: `translateY(${(1 - walQ) * 50}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 33, fontWeight: 700, letterSpacing: -0.6 }}><Icon n="log" size={38} color={K.wal} />pg_wal<span style={{ fontFamily: MONO, fontSize: 23, fontWeight: 560, color: K.sub, marginLeft: 12 }}>{t < B.follow ? "WAL segment files" : `following …${SEG(cur).slice(-4)}`}</span></div>
        <Txt x={22} y={344} size={23} weight={640} color={t > B.disk + 0.4 ? K.bad : K.sub} o={p(t, B.grow - 0.6)}>disk space used by pg_wal</Txt>
        <Abs x={22} y={378} w={896} h={20} style={{ borderRadius: 10, background: "#e3e6eb", overflow: "hidden", opacity: p(t, B.grow - 0.6) }}><div style={{ width: `${gauge * 100}%`, height: 20, background: gauge > 0.95 ? K.bad : K.wal }} /></Abs>
      </Abs>
      <Abs x={30} y={34} w={1} h={1} style={{ opacity: walQ }}>{SEGS.map((_, i) => <Seg key={i} i={i} />)}</Abs>
      {/* pg_switch_wal and "closed" */}
      {on(t, B.sw - 0.15, B.ready + 0.4) > 0 ? <Badge x={SX(0) + 160} y={SY + 70} show={on(t, B.sw - 0.15, B.ready + 0.4)} bg={K.ink} icon="bolt" size={26}>pg_switch_wal()</Badge> : null}
      {/* postgresql.conf (lines 3 and 4) */}
      {confQ > 0.01 ? <Abs x={30} y={484} w={940} h={380} style={{ opacity: confQ, transform: `translateY(${(1 - p(t, B.conf, 0.5)) * 50}px)`, background: "#fff", borderRadius: 32, border: `3px solid ${K.line}`, boxShadow: "0 30px 50px -30px rgba(24,32,48,.35)" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "22px 30px", fontFamily: MONO, fontSize: 28, fontWeight: 650, color: K.sub }}><Icon n="pen" size={32} color={K.sub} />postgresql.conf</div>
        <Txt x={34} y={96} size={31} mono weight={650} o={p(t, B.lvl)}>wal_level = <span style={{ color: K.wal }}>replica</span></Txt>
        <Txt x={34} y={160} size={31} mono weight={650} o={p(t, B.mode)}>archive_mode = <span style={{ color: K.ok }}>on</span></Txt>
        <Txt x={34} y={224} size={31} mono weight={650} o={p(t, B.cmd)}>archive_command =</Txt>
        <Abs x={34} y={276} w={872} h={66} style={{ borderRadius: 16, background: K.soft, display: "flex", alignItems: "center", paddingLeft: 18, opacity: p(t, B.cmd + 0.25) }}><span style={{ fontFamily: MONO, fontSize: 27, fontWeight: 600 }}>{"'test ! -f /archive/%f && cp %p /archive/%f'"}</span></Abs>
        {t > B.restart ? <Badge x={470} y={158} show={pop(t, B.restart, 0.4)} bg={K.ink} icon="bolt" size={26}>needs a restart</Badge> : null}
        {t > B.reload ? <Badge x={470} y={222} show={pop(t, B.reload, 0.4)} bg={K.ok} icon="check" size={26}>reload is enough</Badge> : null}
      </Abs> : null}
      {/* archiver + command */}
      <Wire pts={[[300, 454], [300, 484]]} draw={archQ} w={4} />
      <Node x={30} y={484} w={500} h={140} icon="cpu" title="archiver process" sub={<span style={{ color: broke ? K.bad : K.sub }}>{astat}</span>} show={archQ}
        hot={Math.max(on(t, B.arch, B.zero + 0.5), on(t, B.f1 + 0.6, l(10) - 0.2))} tone={broke ? K.bad : K.ink} />
      {t > B.zero && t < B.f1 + 0.6 ? <Badge x={570} y={520} show={pop(t, B.zero, 0.45)} bg={K.ok} icon="check" size={36}>exit 0</Badge> : null}
      {t > B.fail + 0.1 ? <Badge x={570} y={498} show={pop(t, B.fail + 0.1, 0.45)} bg={K.bad} icon="x" size={36}>exit 1</Badge> : null}
      {t > B.retries ? <Badge x={570} y={566} show={pop(t, B.retries, 0.4)} bg="#fff" color={K.bad} icon="clock" size={28}>{`try ${tries} of 3, then later`}</Badge> : null}
      {cmdQ > 0.01 ? <Abs x={30} y={660} w={940} h={200} style={{ opacity: cmdQ, transform: `translateY(${(1 - cmdQ) * 40}px)`, background: "#fff", borderRadius: 30, border: `3px solid ${t > B.runs && t < B.zero + 0.4 ? K.ink : broke ? K.bad : K.line}` }}>
        <Txt x={30} y={20} size={24} mono weight={650} color={K.sub}>archive_command</Txt>
        <Abs x={30} y={58}><CmdLine t={t} size={31} /></Abs>
        <Txt x={30} y={118} size={25} mono weight={600} color={K.wal} o={p(t, B.pp - 0.1)}>{`%p = pg_wal/${SEG(cur)}`}</Txt>
        <Txt x={30} y={152} size={25} mono weight={600} color={K.wal} o={p(t, B.ff - 0.1)}>{`%f = ${SEG(cur)}`}</Txt>
      </Abs> : null}
      {/* /archive */}
      <Abs x={30} y={900} w={940} h={280} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${broke ? K.bad : t > landed ? K.ok : K.line}`, opacity: arcQ, transform: `translateY(${(1 - arcQ) * 50}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 33, fontWeight: 700, letterSpacing: -0.6 }}><Icon n="disk" size={38} color={K.ok} />/archive<span style={{ fontFamily: SANS, fontSize: 25, fontWeight: 600, color: K.sub, marginLeft: 12 }}>{t < B.safe + 0.2 ? "" : "archive storage, somewhere safe"}</span></div>
      </Abs>
      <Abs x={30} y={0} w={1} h={1} style={{ opacity: arcQ }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const q = p(t, B.chain + i * 0.12, 0.4), x = AX(i), filled = i === 0 && t > landed, miss = i === 1 && broke;
          return <React.Fragment key={i}>
            {i < 4 ? <Wire pts={[[x + 136, AY + 29], [x + 180, AY + 29]]} draw={q} w={5} color={i === 0 && broke ? K.bad : "#c3c9d2"} /> : null}
            <Abs x={x} y={AY} w={136} h={58} style={{ borderRadius: 15, border: `3px dashed ${miss ? K.bad : K.faint}`, opacity: q, background: miss ? K.badBg : "transparent", fontFamily: MONO, fontSize: 24, fontWeight: 700, color: K.bad, textAlign: "center", lineHeight: "52px" }}>{miss ? "missing" : ""}</Abs>
            {filled ? <Chip at={[x, AY]} s="…0001" tone={K.ok} /> : null}
          </React.Fragment>;
        })}
        <Txt x={60} y={1090} size={25} weight={640} color={broke ? K.bad : K.sub} o={p(t, B.chain + 0.3)}>{broke ? "segment 2 missing: a gap in the chain" : "recovery needs every file, in order"}</Txt>
        {t > B.never && t < landed + 0.2 ? <Badge x={650} y={1080} show={on(t, B.never, landed + 0.2, 0.25)} bg={K.page} icon="check" size={25}>not in /archive yet</Badge> : null}
        {broke ? <Badge x={650} y={1080} show={pop(t, B.fail, 0.4)} bg={K.bad} icon="x" size={25}>copy failed</Badge> : null}
      </Abs>
      {/* flights */}
      {tok1o > 0 ? <Chip at={tok1} s="…0001" o={tok1o} /> : null}
      {tok2o > 0 ? <Chip at={tok2} s="…0002" o={tok2o} /> : null}
      {cpo > 0 ? <Chip at={cp} s="…0001" o={cpo} tone={K.ok} /> : null}
      {bado > 0 ? <Chip at={bad} s="…0002" o={bado * (1 - p(t, B.fail, 0.3))} tone={K.bad} /> : null}
      {/* recycled note */}
      {t > B.recyc ? <Badge x={SX(0) + 4} y={SY + 300} show={on(t, B.recyc, B.f1, 0.3)} bg="#fff" color={K.sub} size={24}>can be removed or recycled</Badge> : null}
      {/* what if the disk fills */}
      {t > B.panic ? <Badge x={250} y={180} show={pop(t, B.panic, 0.45)} bg={K.bad} icon="bolt" size={42}>disk full: PANIC shutdown</Badge> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const D = {
  ins: w(11, "insert") - 0.15, sw: w(11, "force") - 0.05, chk: w(11, "check") - 0.1, out1: w(12, "Archived") - 0.25, ls: w(12, "file") - 0.4,
  brk: w(13, "archive") - 0.2, ins2: w(13, "writable") + 0.1, sw2: w(13, "Switch") - 0.15, q2: w(13, "again") + 0.4, out2: w(14, "3") - 0.15,
  xo: w(14, "And") - 0.05, st: w(14, "pg_ls_archive_statusdir"),
  log: l(15) - 0.1, fix: w(16, "fix") - 0.1, q3: w(16, "next"), out3: w(16, "archived") - 0.2,
};
const DB = "appdb=# ", D2 = "appdb-# ";
const pages: TermPage[] = [
  { from: T.demo, to: D.chk - 0.1, lines: [
    { t: T.demo + 0.4, k: "note", s: "-- expanded display (\\x) is on" },
    { t: D.ins, pr: DB, s: "INSERT INTO orders VALUES (1, 'desk');", cps: 70 }, { t: D.ins + 0.7, k: "out", s: "INSERT 0 1" },
    { t: D.sw, pr: DB, s: "SELECT pg_switch_wal();", cps: 50 }, { t: D.sw + 0.65, k: "out", s: "-[ RECORD 1 ]-+----------" }, { t: D.sw + 0.65, k: "out", s: "pg_switch_wal | 0/1BC5848" },
  ], marks: [{ t: w(11, "pg_switch_wal") - 0.1, line: 3, col: 7, len: 13, color: K.wal }] },
  { from: D.chk - 0.1, to: l(13) - 0.1, lines: [
    { t: D.chk, pr: DB, s: "SELECT archived_count,", cps: 60 }, { t: D.chk + 0.45, pr: D2, s: "  last_archived_wal, failed_count", cps: 60 }, { t: D.chk + 1.1, pr: D2, s: "  FROM pg_stat_archiver;", cps: 60 },
    { t: D.out1, k: "out", s: "-[ RECORD 1 ]-----+-------------------------" }, { t: D.out1, k: "out", s: "archived_count    | 1" }, { t: D.out1 + 0.05, k: "out", s: "last_archived_wal | 000000010000000000000001" }, { t: D.out1 + 0.1, k: "out", s: "failed_count      | 0" },
    { t: D.ls, pr: DB, s: "\\! ls /archive", cps: 40 }, { t: D.ls + 0.6, k: "out", s: "000000010000000000000001" },
  ], marks: [{ t: w(12, "1") - 0.1, line: 4, col: 20, len: 1, color: K.ok }, { t: w(12, "archive") - 0.1, line: 8, col: 0, len: 24, color: K.ok }] },
  { from: l(13) - 0.1, to: D.xo - 0.1, lines: [
    { t: D.brk, k: "note", s: "# as root: chown root:root /archive" },
    { t: D.ins2, pr: DB, s: "INSERT INTO orders VALUES (2, 'chair');", cps: 90 }, { t: D.ins2 + 0.5, k: "out", s: "INSERT 0 1" },
    { t: D.sw2, pr: DB, s: "SELECT pg_switch_wal();", cps: 70 }, { t: D.sw2 + 0.42, k: "out", s: "-[ RECORD 1 ]-+----------" }, { t: D.sw2 + 0.42, k: "out", s: "pg_switch_wal | 0/20000B0" },
    { t: D.q2, pr: DB, s: "SELECT archived_count, failed_count,", cps: 95 }, { t: D.q2 + 0.42, pr: D2, s: "  last_failed_wal FROM pg_stat_archiver;", cps: 95 },
    { t: D.out2, k: "out", s: "-[ RECORD 1 ]---+-------------------------" }, { t: D.out2, k: "out", s: "archived_count  | 1" }, { t: D.out2 + 0.05, k: "out", s: "failed_count    | 3" }, { t: D.out2 + 0.1, k: "out", s: "last_failed_wal | 000000010000000000000002" },
  ], marks: [{ t: w(13, "writable") - 0.1, line: 0, col: 11, len: 15, color: K.bad }, { t: w(14, "3") - 0.05, line: 10, col: 18, len: 1, color: K.bad }] },
  { from: D.xo - 0.1, to: D.log, lines: [
    { t: D.xo, pr: DB, s: "\\x off", cps: 40 }, { t: D.xo + 0.3, k: "out", s: "Expanded display is off." },
    { t: D.st - 0.1, pr: DB, s: "SELECT name", cps: 60 }, { t: D.st + 0.25, pr: D2, s: "  FROM pg_ls_archive_statusdir()", cps: 60 }, { t: D.st + 0.95, pr: D2, s: "  ORDER BY 1;", cps: 60 },
    { t: D.st + 1.4, k: "out", s: "              name" }, { t: D.st + 1.4, k: "out", s: "--------------------------------" }, { t: D.st + 1.45, k: "out", s: " 000000010000000000000001.done" }, { t: D.st + 1.5, k: "out", s: " 000000010000000000000002.ready" }, { t: D.st + 1.5, k: "out", s: "(2 rows)" },
  ], marks: [{ t: w(14, "segment") - 0.1, line: 8, col: 1, len: 24, color: K.wal }, { t: w(14, "ready") - 0.1, line: 8, col: 25, len: 6, color: K.wal }] },
  { from: D.log, to: l(16) - 0.1, lines: [
    { t: D.log + 0.1, k: "note", s: "# logfile, trimmed and wrapped" },
    { t: D.log + 0.4, k: "out", s: "cp: cannot create regular file" }, { t: D.log + 0.45, k: "out", s: "  '/archive/000000010000000000000002':" }, { t: D.log + 0.5, k: "out", s: "  Permission denied" },
    { t: w(15, "archive") - 0.3, k: "out", s: "LOG:  archive command failed with exit code 1" },
    { t: w(15, "After") - 0.3, k: "note", s: "# the same, 3 times, about 1 second apart" },
    { t: w(15, "will") - 0.4, k: "out", s: "WARNING:  archiving write-ahead log file" }, { t: w(15, "will") - 0.35, k: "out", s: "  \"000000010000000000000002\" failed too many" }, { t: w(15, "will") - 0.3, k: "out", s: "  times, will try again later" },
  ], marks: [{ t: w(15, "failed") - 0.1, line: 4, col: 6, len: 40, color: K.bad }, { t: w(15, "try") - 0.1, line: 8, col: 9, len: 19, color: K.wal }] },
  { from: l(16) - 0.1, to: 999, lines: [
    { t: D.fix, k: "note", s: "# as root: chown postgres:postgres /archive" },
    { t: D.q3 - 0.2, k: "note", s: "-- after the next retry, the same view:" },
    { t: D.q3 + 0.2, pr: DB, s: "SELECT archived_count, failed_count,", cps: 95 }, { t: D.q3 + 0.6, pr: D2, s: "  last_archived_wal", cps: 95 }, { t: D.q3 + 0.85, pr: D2, s: "  FROM pg_stat_archiver;", cps: 95 },
    { t: D.out3, k: "out", s: "-[ RECORD 1 ]-----+-------------------------" }, { t: D.out3, k: "out", s: "archived_count    | 2" }, { t: D.out3 + 0.05, k: "out", s: "failed_count      | 3" }, { t: D.out3 + 0.1, k: "out", s: "last_archived_wal | 000000010000000000000002" },
  ], marks: [{ t: w(16, "2", 0) - 0.1, line: 6, col: 20, len: 1, color: K.ok }, { t: w(16, "2", 1) - 0.1, line: 8, col: 20, len: 24, color: K.ok }, { t: w(17, "3") - 0.1, line: 7, col: 20, len: 1, color: K.wal }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.out1 - 0.3, x: 500, y: 448, s: 1.11, ry: 4 }, { t: l(13) - 0.3, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.out2 - 0.3, x: 500, y: 448, s: 1.1, ry: 4 },
  { t: D.xo - 0.2, x: 500, y: 455, s: 1.05, ry: -3 }, { t: w(14, "ready") - 0.6, x: 500, y: 462, s: 1.08, ry: 3, rx: 2 }, { t: l(15) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 },
  { t: w(15, "After") - 0.3, x: 500, y: 462, s: 1.08, ry: -3 }, { t: l(16) - 0.2, x: 500, y: 455, s: 1.05, ry: -5, rx: 2 }, { t: l(17) - 0.2, x: 500, y: 465, s: 1.09, ry: 3 },
];
const Where: React.FC = () => {
  const t = useT(), a = l(11) + 0.3, two = t > l(13) - 0.1;
  const S = (s: string, st: TileState["st"], at: number): TileState => ({ s, st, at });
  const wal: TileState = !two ? (t < D.out1 ? S("writing", "no", a) : S(".done", "ok", D.out1)) : t < w(14, "ready") - 0.2 ? S("writing", "no", l(13)) : t < w(16, "done") - 0.1 ? S(".ready", "bad", w(14, "ready") - 0.2) : S(".done", "ok", w(16, "done") - 0.1);
  const arc: TileState = !two ? (t < D.out1 ? S("", "idle", a) : S("exit 0", "ok", D.out1)) : t < D.out2 ? S("", "idle", l(13)) : t < w(16, "retry") ? S("exit 1", "bad", D.out2) : S("exit 0", "ok", w(16, "retry"));
  const dst: TileState = !two ? (t < w(12, "file") ? S("not yet", "no", a) : S("copied", "ok", w(12, "file"))) : t < w(13, "writable") ? S("not yet", "no", l(13)) : t < w(16, "permissions") ? S("read-only", "bad", w(13, "writable")) : t < w(16, "retry") + 0.2 ? S("writable", "no", w(16, "permissions")) : S("copied", "ok", w(16, "retry") + 0.2);
  return <StateTiles from={a} question={`Where is segment ${two ? 2 : 1} now?`}
    tiles={[{ icon: "log", name: "pg_wal", tone: K.wal, now: wal }, { icon: "cpu", name: "archiver", now: arc }, { icon: "disk", name: "/archive", tone: K.ok, now: dst }]}
    flows={[{ on: Math.max(on(t, w(12, "file") - 0.3, l(13) - 0.3), on(t, w(16, "retry"), l(17) + 1)), draw: p(t, t < l(13) ? w(12, "file") - 0.3 : w(16, "retry"), 0.7), from: 0, to: 2, tone: K.ok, label: "archived" }]} />;
};
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={t > l(15) - 0.1 && t < l(16) - 0.1 ? "postgres@db1: logfile" : t > l(13) - 0.1 ? "psql: PostgreSQL 18, test server" : "psql: PostgreSQL 18"} pages={pages} />
      <Where />
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: l(19) - 0.3, x: 500, y: 480, s: 1.07, ry: 3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "Common") - 0.1} rightAt={w(19, "broken") - 0.1}
    wrong={[{ s: "archive_command =", at: w(18, "archive") }, { s: "'cp %p /nowhere/%f || true'", at: w(18, "ending") }]}
    right={<>Exit 0 only when{"\n"}the <span style={{ color: K.wal }}>copy</span> worked.</>}
    lanes={[{ a: "cp", b: "copy failed", c: "exit 0 anyway", tone: K.bad, at: w(19, "failed") }, { a: "archiver", b: "archived count went up", c: "file missing", tone: K.bad, at: w(19, "counted") }]} />
);

// ===== 6. DBA takeaway =====
const BX = 1120;
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(20, "failure") - 0.4, x: 500, y: 470, s: 1.08, ry: -3 }, { t: w(20, "ready") - 0.5, x: 500, y: 560, s: 1.08, ry: 3 }, { t: l(21) - 0.2, x: BX + 500, y: 490, s: 1.05, ry: 3, d: 1.2 }, { t: w(21, "docs") - 0.3, x: BX + 510, y: 500, s: 1.08, ry: -4 }];
const Q: React.FC<{ y: number; at: number; lines: React.ReactNode; h: number; res: string; resAt: number; tone: string; bg: string }> = ({ y, at, lines, h, res, resAt, tone, bg }) => {
  const t = useT(), q = p(t, at);
  return <>
    <Abs x={56} y={y} w={858} h={h} style={{ background: K.term, borderRadius: 26, padding: "22px 30px", fontFamily: MONO, fontSize: 28, lineHeight: "46px", color: "#fff", whiteSpace: "pre", opacity: q, transform: `translateY(${(1 - q) * 36}px)` }}>{lines}</Abs>
    {t > resAt ? <Badge x={640} y={y + h - 34} show={pop(t, resAt, 0.45)} bg={bg} color={tone} size={30}>{res}</Badge> : null}
  </>;
};
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const f1 = w(20, "failure") - 0.3, f2 = w(20, "ready") - 0.3;
  const q0 = p(t, w(21, "quiet") - 0.2), q1 = p(t, w(21, "forces") - 0.2);
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={980}>
        <Badge x={56} y={48} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={130} size={74} weight={770} ls={-3.2} o={p(t, w(20, "alert") - 0.25)}>Is archiving healthy?</Txt>
        <Txt x={56} y={240} size={30} weight={680} o={p(t, f1)}>1. Last failure newer than last success?</Txt>
        <Q y={290} at={f1 + 0.1} h={196} tone={K.ok} bg={K.okBg} res="healthy | t" resAt={w(20, "success") + 0.1}
          lines={<>SELECT <span style={{ color: K.ok }}>last_archived_time</span>{"\n"}     {">"} <span style={{ color: "#ff8a8a" }}>last_failed_time</span> AS healthy{"\n"}  FROM pg_stat_archiver;</>} />
        <Txt x={56} y={540} size={30} weight={680} o={p(t, f2)}>2. Ready files piling up?</Txt>
        <Q y={590} at={f2 + 0.1} h={196} tone={K.wal} bg={K.walBg} res="ready | 0" resAt={w(20, "pile") + 0.1}
          lines={<>SELECT count(*) AS ready{"\n"}  FROM pg_ls_archive_statusdir(){"\n"} WHERE name LIKE <span style={{ color: "#ff9a4d" }}>'%.ready'</span>;</>} />
        <Txt x={56} y={840} size={27} color={K.sub} w={840} lh={1.3} o={p(t, w(20, "pile"))}>Results from our PostgreSQL 18 test server, after the fix</Txt>
      </Card>
      <Card x={BX + 30} y={0} w={940} h={980}>
        <Txt x={56} y={48} size={72} weight={770} ls={-3} o={p(t, l(21))}>Quiet server?</Txt>
        <Txt x={56} y={150} size={30} weight={560} color={K.sub} w={840} lh={1.3} o={p(t, l(21) + 0.3)}>Only finished segments are archived.</Txt>
        {[0, 1].map((r) => { const y = 250 + r * 290, q = r ? q1 : q0; return <React.Fragment key={r}>
          <Abs x={56} y={y} w={858} h={250} style={{ borderRadius: 30, background: r ? K.okBg : K.soft, border: `3px solid ${r ? K.ok : K.line}`, opacity: q }} />
          <Txt x={86} y={y + 22} size={30} mono weight={700} o={q} color={r ? K.ok : K.ink}>{r ? "archive_timeout = 60s" : "archive_timeout = 0 (default)"}</Txt>
          <Wire pts={[[86, y + 200], [884, y + 200]]} draw={p(t, (r ? w(21, "forces") : w(21, "quiet")) - 0.1, 0.9)} color="#c3c9d2" w={4} arrow />
          <Txt x={790} y={y + 210} size={23} color={K.sub} o={q}>time</Txt>
        </React.Fragment>; })}
        {/* default: one long open segment */}
        <Abs x={86} y={325} w={mix(0, 790, io(t, w(21, "quiet"), 1.6))} h={70} style={{ borderRadius: 16, background: "#fff", border: `3px solid ${K.wal}`, opacity: q0, overflow: "hidden", fontFamily: MONO, fontSize: 25, fontWeight: 650, color: K.wal, lineHeight: "64px", paddingLeft: 18, whiteSpace: "nowrap" }}>still open, not archived yet</Abs>
        {/* with a timeout: a switch about every minute */}
        {[0, 1, 2].map((i) => { const q = pop(t, w(21, "switch") - 0.1 + i * 0.35, 0.4); return q > 0 ? <React.Fragment key={i}>
          <Abs x={86 + i * 268} y={615} w={250} h={70} style={{ borderRadius: 16, background: "#fff", border: `3px solid ${K.ok}`, transform: `scale(${q})`, display: "flex", gap: 10, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 25, fontWeight: 650, color: K.ok }}><Icon n="check" size={28} color={K.ok} sw={3} />archived</Abs>
        </React.Fragment> : null; })}
        <Txt x={56} y={830} size={29} weight={640} w={840} lh={1.3} o={p(t, w(21, "docs") - 0.1)}>Docs: a minute or so is usually reasonable. Each switched file is still full size.</Txt>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(23) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="One segment, four steps" focusAt={w(23, "watch") - 0.1} focus={[3]}
    rows={[
      { at: w(22, "ready") - 0.3, icon: "log", a: "Finished segment: .ready", b: "when full, or pg_switch_wal()", tone: K.wal, bg: K.walBg },
      { at: w(22, "archiver") - 0.1, icon: "cpu", a: "Archiver runs your command", b: "%p = path, %f = file name", tone: K.ink, bg: K.soft },
      { at: w(22, "Exit") - 0.1, icon: "check", a: "Exit 0: .done", b: "only then removed or recycled", tone: K.ok, bg: K.okBg },
      { at: w(23, "failure") - 0.1, icon: "x", a: "Failure: keep and retry", b: "watch pg_stat_archiver", tone: K.bad, bg: K.badBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={49} title={[{ s: "WAL retention and", at: w(24, "WAL") }, { s: "replication slots", at: w(24, "replication") }]} followAt={w(24, "Follow") + 0.1} sendAt={w(24, "send")}>
      <Abs x={60} y={380} w={818} h={60} style={{ borderRadius: 16, background: K.soft, border: `3px solid ${K.line}`, overflow: "hidden" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => { const q = pop(t, w(24, "retention") + i * 0.25, 0.4); return <Abs key={i} x={8 + i * 134} y={7} w={124} h={40} style={{ borderRadius: 10, background: K.wal, opacity: Math.min(1, q * 2), transform: `scale(${q})` }} />; })}
      </Abs>
      <Txt x={60} y={460} size={28} weight={640} color={K.sub} o={p(t, w(24, "retention"))}>pg_wal</Txt>
      {t > w(24, "slots") - 0.2 ? <Badge x={560} y={470} show={pop(t, w(24, "slots") - 0.2, 0.45)} bg={K.ink} icon="flag" size={30}>replication slot</Badge> : null}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "pg_wal") - 0.3, scene: "title", x: 200, y: 815, d: 1 }, { t: w(1, "archive") - 0.3, scene: "title", x: 760, y: 815, d: 0.8 },
  { t: T.board + 0.3, scene: "board", x: 250, y: 120 }, { t: B.writes, scene: "board", x: SX(0) + 110, y: SY + 160, d: 0.9 }, { t: B.chain - 0.5, scene: "board", x: 760, y: 1060 }, { t: B.safe, scene: "board", x: 560, y: 960, d: 0.7 },
  { t: B.lvl - 0.3, scene: "board", x: 450, y: 600 }, { t: B.mode - 0.3, scene: "board", x: 420, y: 664 }, { t: B.cmd - 0.3, scene: "board", x: 760, y: 790 }, { t: B.restart - 0.3, scene: "board", x: 760, y: 664, d: 0.6 }, { t: B.reload - 0.3, scene: "board", x: 780, y: 728, d: 0.6 },
  { t: B.follow - 0.3, scene: "board", x: SX(0) + 100, y: SY + 120 }, { t: B.sw - 0.4, scene: "board", x: SX(0) + 300, y: SY + 120, d: 0.5, click: true }, { t: B.ready - 0.3, scene: "board", x: SX(0) + 110, y: SY + 220, d: 0.6 },
  { t: B.arch - 0.3, scene: "board", x: 380, y: 570 }, { t: B.pp - 0.5, scene: "board", x: 560, y: 770, d: 0.6 }, { t: B.ff - 0.4, scene: "board", x: 360, y: 800, d: 0.5 }, { t: B.never - 0.4, scene: "board", x: 170, y: 760, d: 0.6 },
  { t: B.copy + 0.2, scene: "board", x: AX(0) + 120, y: AY + 50, d: 0.9 }, { t: B.zero - 0.4, scene: "board", x: 760, y: 560, d: 0.6 }, { t: B.done - 0.3, scene: "board", x: SX(0) + 110, y: SY + 220, d: 0.7 },
  { t: B.f1 + 0.2, scene: "board", x: SX(1) + 110, y: SY + 220, d: 0.7 }, { t: B.fail - 0.3, scene: "board", x: 760, y: 950, d: 0.6 }, { t: B.retries - 0.3, scene: "board", x: 900, y: 600, d: 0.6 },
  { t: B.grow - 0.4, scene: "board", x: SX(4) + 100, y: SY + 220, d: 0.9 }, { t: B.disk - 0.2, scene: "board", x: 850, y: 425, d: 0.6 }, { t: B.panic, scene: "board", x: 760, y: 240, d: 0.6 },
  { t: D.ins - 0.4, scene: "demo", x: 860, y: 560 }, { t: w(11, "pg_switch_wal") - 0.4, scene: "demo", ...tp(3, 21), d: 0.6 }, { t: w(12, "1") - 0.5, scene: "demo", ...tp(4, 22), d: 0.5 }, { t: w(12, "archive") - 0.5, scene: "demo", ...tp(8, 25), d: 0.5 },
  { t: w(13, "writable") - 0.5, scene: "demo", ...tp(0, 27), d: 0.5 }, { t: w(14, "3") - 0.4, scene: "demo", ...tp(10, 20), d: 0.4 }, { t: w(14, "ready") - 0.6, scene: "demo", ...tp(8, 31), d: 0.5 },
  { t: w(15, "failed") - 0.5, scene: "demo", ...tp(4, 46), d: 0.5 }, { t: w(15, "try") - 0.5, scene: "demo", ...tp(8, 29), d: 0.5 }, { t: w(16, "retry") - 0.3, scene: "demo", x: 820, y: 900, d: 0.6 }, { t: w(17, "3") - 0.5, scene: "demo", ...tp(7, 22), d: 0.5 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(19, "failed") - 0.3, scene: "myth", x: 860, y: 720 }, { t: w(19, "broken") - 0.2, scene: "myth", x: 830, y: 560 },
  { t: w(20, "alert") - 0.3, scene: "tip", x: 880, y: 200 }, { t: w(20, "success") - 0.4, scene: "tip", x: 900, y: 470, d: 0.6 }, { t: w(20, "pile") - 0.4, scene: "tip", x: 900, y: 770, d: 0.6 }, { t: l(21) + 0.2, scene: "tip", x: BX + 820, y: 380, d: 1 }, { t: w(21, "switch") - 0.3, scene: "tip", x: BX + 860, y: 690 },
  { t: w(22, "ready") - 0.5, scene: "recap", x: 850, y: 320 }, { t: w(22, "archiver") - 0.4, scene: "recap", x: 850, y: 500 }, { t: w(22, "Exit") - 0.4, scene: "recap", x: 860, y: 680 }, { t: w(23, "failure") - 0.4, scene: "recap", x: 870, y: 850 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(24, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(24, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One WAL file" }, { t: l(3) - 0.2, name: "Three settings" }, { t: l(5) - 0.2, name: "Marked ready" }, { t: l(6) - 0.2, name: "The archiver" }, { t: l(8) - 0.2, name: "Exit 0: done" }, { t: l(9) - 0.2, name: "When it fails" },
  { t: T.demo, name: "Proof in psql" }, { t: l(13) - 0.1, name: "Break it" }, { t: l(16) - 0.1, name: "Fix it" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, l(21) - 0.2, T.recap, T.outro), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "actually") - 0.2 + i * 0.2), w(1, "pg_wal") - 0.3, w(1, "archive") - 0.3, B.ready, B.restart, B.reload, B.zero, B.done, B.fail + 0.1, B.panic, w(22, "ready") - 0.3, w(22, "archiver"), w(22, "Exit"), w(23, "failure"), w(24, "send")),
  ...at("land", landed - 0.05, B.picks + 0.75, D.out1, D.out2, D.out3),
  ...at("chime", B.zero + 0.1, w(16, "done")),
];

export const META: Meta = { ep: 48, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep048: React.FC = () => (
  <Studio ep={48} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
