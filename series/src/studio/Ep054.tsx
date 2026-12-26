// Episode 54: data checksums and page verification. The living diagram follows ONE page (orders, page 0, which
// holds row 105) on a round trip: in shared memory, written to disk with a checksum stamped into pd_checksum,
// damaged on disk by one byte, read back, checked again, refused. Then the what-if (checksums off: wrong data,
// no error) and the PostgreSQL 18 default. Every value on screen comes from the real test run (B76A stored,
// E6F2 computed, item 105 -> item 195). Then psql proof.
// Blue = the page and its rows, orange = checksum values and the checksum engine, green = right, red = damage/error.
// Every time comes from a spoken word: l(line) and w(line, "word").
import React from "react";
import words from "../../episodes/ep054/words.json";
import { Abs, Badge, CamKey, Card, CurKey, Icon, K, MONO, Meta, Node, SANS, Sfx, Studio, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, fly, io, lin, mix, on, p, pop, termPt, typingSfx, useT } from "./kit";
import { HookScene, Info, MythScene, OutroScene, RecapScene, TitleScene } from "./scenes";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = 174.7;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, demo: l(13) - 0.25, myth: l(18) - 0.2, tip: l(20) - 0.2, recap: l(21) - 0.25, outro: l(23) - 0.2 };

// ===== 1. Hook =====
const hookCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1, ry: -5, rx: 3 }, { t: 0.2, x: 500, y: 470, s: 1.04, d: 3.2 }];
const Hook: React.FC = () => (
  <HookScene b={T.title} cam={hookCam} partsAt={w(0, "data") - 0.3} cmd="SELECT * FROM orders;"
    lines={[[{ s: "Can PostgreSQL", at: w(0, "Can") }], [{ s: "detect ", at: w(0, "detect") }, { s: "silent", at: w(0, "silent"), tone: K.bad }], [{ s: "data corruption?", at: w(0, "data") }]]}
    parts={[{ icon: "file", name: "page", tone: K.page }, { icon: "disk", name: "disk" }, { icon: "bolt", name: "bad byte", tone: K.bad }, { icon: "check", name: "checksum", tone: K.wal }, { icon: "x", name: "ERROR", tone: K.bad }]} />
);

// ===== 2. Title =====
const titleCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.0, ry: 9, rx: 2 }, { t: T.title + 0.5, x: 500, y: 440, s: 1.06, ry: -2, d: 3 }, { t: w(1, "Today") - 0.1, x: 500, y: 470, s: 1.08, ry: -4, rx: 2, d: 2.4 }];
const Title: React.FC = () => (
  <TitleScene a={T.title} b={T.board} cam={titleCam} ep={54} phase="Storage, WAL & Durability" rollAt={w(1, "episode") - 0.1}
    title={["Data checksums and", "page verification"]} titleAt={w(1, "PostgreSQL") - 0.25} lineAt={w(1, "one")} travelAt={w(1, "follow") - 0.1}
    stops={[{ icon: "mem", name: "page", at: w(1, "page"), tone: K.page }, { icon: "disk", name: "disk", at: w(1, "disk") }, { icon: "bolt", name: "bad byte", at: w(1, "catch"), tone: K.bad }]} />
);

// ===== 3. The living diagram: one page, to disk and back =====
const PX = 60, PW = 520, PH = 306, PY_MEM = 250, PY_DISK = 866; // the page and its two homes
const EX = 620, EY = 250, EW = 330, EH = 300; // checksum engine
const B = {
  pg: w(2, "orders") - 0.2, r105: w(2, "105") - 0.1, kb: w(2, "eight") - 0.1, sb: w(2, "shared") - 0.1,
  wr: w(3, "writes") - 0.1, disk: w(3, "disk") - 0.3, comp: w(3, "computes") - 0.1, cont: w(3, "contents") - 0.1,
  hdr: w(4, "header") - 0.15, field: w(4, "field") - 0.1, pdc: w(4, "pd_checksum") - 0.15, val: w(4, "B76A") - 0.1,
  imag: w(5, "imagine") - 0.1, dmg: w(5, "damages") - 0.1, says: w(5, "195") - 0.15,
  noerr: w(6, "no") - 0.1, silent: w(6, "silent") - 0.1,
  query: w(7, "query") - 0.2, reads: w(7, "reads") - 0.1,
  comp2: w(8, "computes") - 0.1, cmp: w(8, "compares") - 0.1,
  e6: w(9, "E6F2") - 0.1, b7: w(9, "B76A") - 0.1, match: w(9, "match") - 0.15,
  refuse: w(10, "refuses") - 0.1, inv: w(10, "invalid") - 0.15, wrong: w(10, "wrong") - 0.1,
  whatif: w(11, "What") - 0.1, off: w(11, "off") - 0.1, read3: w(11, "read") - 0.1, get: w(11, "get") - 0.1, n195: w(11, "195") - 0.1, tru: w(11, "true") - 0.2,
  v18: w(12, "18") - 0.1, initdb: w(12, "initdb") - 0.15, onAgain: w(12, "on") - 0.1, dflt: w(12, "default") - 0.2, before: w(12, "before") - 0.1, offOld: w(12, "off") - 0.1, chose: w(12, "chose") - 0.15,
};
const DOWN = B.val + 0.75, UP = B.reads; // the page travels down after the stamp, and up when the query reads it
const boardCam: CamKey[] = [
  { t: 0, x: 500, y: 400, s: 1.02, rx: 4, ry: 6 },
  { t: T.board + 0.3, x: 320, y: 400, s: 1.45, ry: -2, d: 1.3 },
  { t: B.wr - 0.2, x: 500, y: 600, s: 0.9, ry: 3 },
  { t: B.comp - 0.3, x: 505, y: 400, s: 1.06, ry: -2 },
  { t: B.hdr - 0.4, x: 505, y: 370, s: 1.12, ry: 3 },
  { t: DOWN - 0.3, x: 500, y: 660, s: 0.8, ry: -2 },
  { t: B.dmg - 0.6, x: 320, y: 1010, s: 1.4, ry: 3 },
  { t: w(6, "disk") - 0.4, x: 505, y: 1010, s: 1.05, ry: -3 },
  { t: B.query - 0.4, x: 500, y: 600, s: 0.86, ry: 2 },
  { t: B.comp2 - 0.5, x: 500, y: 350, s: 1.08, ry: -3 },
  { t: B.e6 - 0.5, x: 785, y: 520, s: 1.35, ry: 3 },
  { t: B.refuse - 0.4, x: 500, y: 330, s: 1.06, ry: -3 },
  { t: B.whatif - 0.2, x: 500, y: 340, s: 1.05, ry: 3 },
  { t: B.initdb - 0.5, x: 785, y: 1040, s: 1.4, ry: -3 },
  { t: w(12, "Clusters") + 1.6, x: 500, y: 625, s: 0.79, rx: 3, ry: 2, d: 1.2 },
];
const hex = (t: number, seed: number) => ((((Math.floor(t * 14) + seed) * 2654435761) >>> 0) % 65536).toString(16).toUpperCase().padStart(4, "0");
const Board: React.FC = () => {
  const t = useT();
  if (t < T.board - 0.05 || t > T.demo + 0.5) return null;
  // where is the page?
  const dn = io(t, DOWN, 0.95), up = io(t, UP, 1.0);
  const py = t < UP ? mix(PY_MEM, PY_DISK, dn) : mix(PY_DISK, PY_MEM, up);
  const moving = (t > DOWN && t < DOWN + 0.95) || (t > UP && t < UP + 1.0);
  const isOff = t > B.off && t < B.onAgain;
  const refused = t > B.refuse && t < B.off;
  const damaged = t > B.says, flash = on(t, B.dmg, B.says + 0.8, 0.2);
  const stamped = t > B.val + 0.75;
  // sweeps: the engine reads the whole page
  const sw1 = B.comp, sw2 = B.comp2, sweep = [sw1, sw2].find((s) => t > s && t < s + 1.6);
  const sq = sweep ? lin(t, sweep, 1.6) : 0;
  const readPhase = t > B.comp2 - 0.3;
  const pageShow = p(t, B.pg, 0.5);
  const hotRow = t > B.r105 && (t < l(3) || on(t, B.imag, l(7)) > 0.5 || on(t, B.query, B.reads + 1) > 0.5 || on(t, B.get, l(12)) > 0.5);
  const border = refused ? K.bad : damaged && t < B.reads + 1 && t > B.dmg ? K.bad : t > B.pg && t < l(3) ? K.page : K.line;
  const stampFly = fly(t, B.val + 0.15, 0.6, [EX + 92, EY + 150], [PX + 360, PY_MEM + 62], 40), stampO = on(t, B.val + 0.05, B.val + 0.75, 0.1);
  const engO = p(t, B.comp - 0.3, 0.5);
  const result = t < B.inv ? null : t < B.off ? "err" : t < B.get ? null : t < l(12) ? "wrong" : null;
  return (
    <World a={T.board} b={T.demo} cam={boardCam}>
      <Card x={0} y={0} w={1000} h={1250} />
      {/* the query that needs row 105 */}
      {(() => { const q = p(t, B.query, 0.5); if (q <= 0.01) return null; const cmd = "SELECT * FROM orders WHERE id = 105;", n = Math.floor(Math.max(0, t - B.query - 0.2) * 40);
        return <Abs x={30} y={22} w={940} h={118} style={{ background: K.term, borderRadius: 26, opacity: q, transform: `translateY(${(1 - q) * -30}px)`, fontFamily: MONO, fontSize: 28, fontWeight: 600, color: "#fff", whiteSpace: "pre" }}>
          <Abs x={28} y={14} style={{ whiteSpace: "pre" }}><span style={{ color: "#7f8b9b" }}>appdb=# </span>{cmd.slice(0, n)}</Abs>
          {result === "err" ? <Abs x={28} y={64} style={{ whiteSpace: "pre", color: "#ff8b97", opacity: p(t, B.inv, 0.3) }}>ERROR:  invalid page in block 0</Abs> : null}
          {result === "wrong" ? <Abs x={28} y={64} style={{ whiteSpace: "pre", color: "#c9d2de", opacity: p(t, B.get, 0.3) }}> 105 | item 1<span style={{ color: t > B.n195 ? "#ff8b97" : "#c9d2de", background: t > B.n195 ? "rgba(213,40,58,.35)" : "transparent", borderRadius: 6 }}>9</span>5</Abs> : null}
        </Abs>; })()}
      {result === "err" && t > B.wrong ? <Badge x={640} y={74} show={pop(t, B.wrong, 0.4)} bg={K.ok} icon="check" size={23}>no wrong data</Badge> : null}
      {result === "wrong" && t > B.tru ? <Badge x={520} y={74} show={pop(t, B.tru, 0.4)} bg={K.bad} icon="x" size={23}>wrong, and no error</Badge> : null}
      {/* shared memory */}
      <Abs x={30} y={160} w={940} h={440} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, T.board + 0.2, 0.5) }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 30, fontWeight: 690, letterSpacing: -0.6, whiteSpace: "nowrap" }}><Icon n="mem" size={36} />Shared memory<span style={{ fontFamily: MONO, fontSize: 26, fontWeight: t > B.sb ? 760 : 560, color: t > B.sb ? K.page : K.sub }}>shared_buffers</span></div>
      </Abs>
      {/* the empty buffer while the page is on disk */}
      {t > DOWN + 0.3 && t < UP + 0.9 ? <Abs x={PX} y={PY_MEM} w={PW} h={PH} style={{ borderRadius: 26, border: `3px dashed ${K.line}`, opacity: p(t, DOWN + 0.3, 0.4) * (1 - p(t, UP + 0.6, 0.3)), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 26, fontWeight: 600, color: K.faint }}>not in memory</Abs> : null}
      {/* disk */}
      <Abs x={30} y={776} w={940} h={444} style={{ borderRadius: 34, background: K.soft, border: `3px solid ${K.line}`, opacity: p(t, B.disk, 0.5), transform: `translateY(${(1 - p(t, B.disk, 0.5)) * 40}px)` }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", padding: "18px 26px", fontFamily: SANS, fontSize: 30, fontWeight: 690, letterSpacing: -0.6, whiteSpace: "nowrap" }}><Icon n="disk" size={36} />Disk<span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 560, color: K.sub }}>base/16384/16385</span></div>
      </Abs>
      {/* write and read paths */}
      <Wire pts={[[250, 600], [250, 776]]} draw={p(t, B.wr, 0.6)} dashed color={t > DOWN - 0.1 && t < DOWN + 1.2 ? K.ink : "#aab1bc"} w={5} arrow />
      {t > B.wr ? <Badge x={92} y={664} show={pop(t, B.wr, 0.4)} bg={t > B.reads - 0.3 ? "#fff" : K.ink} color={t > B.reads - 0.3 ? K.sub : "#fff"} icon="pen" size={24}>write</Badge> : null}
      <Wire pts={[[420, 776], [420, 600]]} draw={p(t, B.reads - 0.35, 0.6)} dashed color={t > UP - 0.1 && t < UP + 1.3 ? K.ink : "#aab1bc"} w={5} arrow />
      {t > B.reads - 0.35 ? <Badge x={444} y={664} show={pop(t, B.reads - 0.35, 0.4)} bg={K.ink} icon="eye" size={24}>read</Badge> : null}
      {/* checksum engine */}
      {engO > 0.01 ? <Node x={EX} y={EY} w={EW} h={EH} icon="cpu" title="checksum" titleSize={30} show={engO} dim={isOff ? 1 : 0} hot={Math.max(on(t, B.comp, B.val + 0.8), on(t, B.comp2, B.match + 1.2))} tone={K.wal}>
        {t > B.whatif ? <Abs x={214} y={18} w={94} h={44} style={{ borderRadius: 99, background: isOff ? K.bad : K.ok, color: "#fff", fontFamily: MONO, fontSize: 24, fontWeight: 700, textAlign: "center", lineHeight: "44px", transform: `scale(${mix(0.6, 1, pop(t, B.whatif, 0.4))})` }}>{isOff ? "off" : "on"}</Abs> : null}
        {!readPhase ? <>
          <Txt x={24} y={96} size={24} color={K.sub} weight={600}>{t > B.val ? "computed, then stamped" : "computed"}</Txt>
          <Abs x={24} y={136} w={276} h={78} style={{ borderRadius: 18, background: t > B.val ? K.walBg : "#fff", border: `3px solid ${t > B.comp ? K.wal : K.line}`, fontFamily: MONO, fontSize: 44, fontWeight: 720, color: t > B.val ? K.wal : K.faint, textAlign: "center", lineHeight: "72px" }}>{t > B.val ? "B76A" : t > B.comp ? hex(t, 3) : "····"}</Abs>
          <Txt x={24} y={232} size={23} color={K.sub} w={286} lh={1.25} o={p(t, B.cont)}>from the page's contents</Txt>
        </> : isOff ? <Txt x={24} y={130} size={34} weight={700} color={K.bad} w={286} lh={1.2} o={p(t, B.off, 0.4)}>not checked</Txt> : <>
          {[["computed", t > B.e6 ? "E6F2" : t > B.comp2 ? hex(t, 7) : "····", t > B.e6 ? K.bad : K.faint, 96, B.comp2 - 0.3], ["in header", "B76A", K.wal, 166, B.cmp]].map(([lab, v, c, y, at], i) => { const q = p(t, at as number, 0.4); return <React.Fragment key={i}>
            <Txt x={24} y={(y as number) + 16} size={23} color={K.sub} weight={600} o={q}>{lab as string}</Txt>
            <Abs x={148} y={y as number} w={156} h={58} style={{ opacity: q, borderRadius: 14, border: `3px solid ${i === 0 ? (t > B.e6 ? K.bad : K.line) : t > B.b7 ? K.wal : K.line}`, background: i === 0 ? (t > B.e6 ? K.badBg : "#fff") : K.walBg, fontFamily: MONO, fontSize: 32, fontWeight: 720, color: c as string, textAlign: "center", lineHeight: "52px" }}>{v as string}</Abs>
          </React.Fragment>; })}
          {t > B.match ? <Badge x={24} y={238} show={pop(t, B.match, 0.4)} bg={K.bad} icon="x" size={27}>no match</Badge> : null}
        </>}
      </Node> : null}
      {/* scanning wire from the page into the engine */}
      {sweep ? <Wire pts={[[PX + PW, PY_MEM + 150], [EX, PY_MEM + 150]]} draw={1} color={K.wal} w={4} flow={1} /> : null}
      {/* the page */}
      {pageShow > 0.01 ? <Abs x={PX} y={py} w={PW} h={PH} style={{ background: "#fff", borderRadius: 26, border: `${border === K.line ? 3 : 5}px solid ${border}`, opacity: Math.min(1, pageShow * 1.5), transform: `translateY(${(1 - pageShow) * 40}px) scale(${moving ? 0.97 : 1})`, boxShadow: moving ? "0 40px 50px -18px rgba(33,96,232,.45)" : "0 18px 30px -18px rgba(24,32,48,.3)" }}>
        <Txt x={20} y={13} size={27} weight={690}>orders, page 0</Txt>
        {t > B.kb ? <Badge x={238} y={12} show={pop(t, B.kb, 0.4)} bg={K.page} size={21}>8 kB</Badge> : null}
        {/* header with pd_checksum */}
        <Abs x={14} y={56} w={486} h={58} style={{ borderRadius: 14, background: on(t, B.hdr, B.val + 1) > 0.5 ? K.walBg : K.soft, border: `3px solid ${on(t, B.hdr, B.val + 1) > 0.5 ? K.wal : "transparent"}` }}>
          <Txt x={14} y={13} size={22} color={K.sub} weight={650}>header</Txt>
          <Abs x={120} y={6} w={354} h={40} style={{ borderRadius: 10, background: "#fff", border: `3px ${stamped ? "solid" : "dashed"} ${t > B.pdc || stamped ? K.wal : K.line}`, display: "flex", alignItems: "center", padding: "0 12px", fontFamily: MONO, fontSize: 22, fontWeight: 650, color: K.sub, whiteSpace: "nowrap" }}>
            pd_checksum<span style={{ marginLeft: "auto", fontSize: 26, fontWeight: 760, color: K.wal, opacity: stamped ? 1 : 0, background: on(t, B.b7, B.match + 0.5) > 0.5 ? K.walBg : "transparent", borderRadius: 6, padding: "0 4px" }}>B76A</span>
          </Abs>
        </Abs>
        {t > B.field && t < B.val + 0.8 ? <Badge x={250} y={118} show={on(t, B.field, B.val + 0.7, 0.2)} bg={K.wal} size={20}>2 bytes</Badge> : null}
        {/* rows */}
        {[103, 104, 105, 106].map((id, i) => { const me = id === 105, q = p(t, B.pg + 0.25 + i * 0.08, 0.4), y = 128 + i * 42, bad = me && damaged;
          return <Abs key={id} x={14} y={y} w={486} h={38} style={{ borderRadius: 11, opacity: q, background: me && hotRow ? (bad ? K.badBg : K.pageBg) : K.soft, border: `3px solid ${me && flash > 0.5 ? K.bad : me && hotRow ? (bad ? K.bad : K.page) : "transparent"}`, display: "flex", alignItems: "center", padding: "0 14px", fontFamily: MONO, fontSize: 23, fontWeight: 620, color: me && hotRow ? (bad ? K.bad : K.page) : K.ink, whiteSpace: "pre" }}>
            <span style={{ width: 70 }}>{id}</span>item {me && bad ? <>1<span style={{ background: K.bad, color: "#fff", borderRadius: 5, padding: "0 2px" }}>9</span>5</> : id}
          </Abs>; })}
        {/* sweep line */}
        {sweep ? <Abs x={8} y={56 + sq * 238} w={PW - 22} h={6} style={{ borderRadius: 3, background: K.wal, boxShadow: `0 0 18px 4px rgba(232,100,12,.45)` }} /> : null}
        {/* refused */}
        {refused ? <Abs x={0} y={0} w={PW - 6} h={PH - 6} style={{ borderRadius: 22, background: `rgba(253,234,236,${0.7 * p(t, B.refuse, 0.4)})` }} /> : null}
        {refused ? <Badge x={150} y={196} show={pop(t, B.refuse, 0.45)} bg={K.bad} icon="x" size={36}>refused</Badge> : null}
      </Abs> : null}
      {/* the stamp flies into pd_checksum */}
      {stampO > 0.01 ? <Abs x={stampFly[0]} y={stampFly[1]} w={112} h={46} style={{ background: K.wal, color: "#fff", borderRadius: 12, fontFamily: MONO, fontSize: 28, fontWeight: 740, textAlign: "center", lineHeight: "46px", opacity: stampO, boxShadow: "0 20px 26px -10px rgba(232,100,12,.5)" }}>B76A</Abs> : null}
      {/* one damaged byte */}
      {t > B.dmg - 0.2 && t < B.reads ? <>
        <Badge x={330} y={PY_DISK - 34} show={pop(t, B.dmg - 0.2, 0.4) * (1 - p(t, B.reads - 0.4, 0.3))} bg={K.bad} icon="bolt" size={26}>1 byte damaged</Badge>
      </> : null}
      {/* disk status: silent */}
      {(() => { const q = on(t, B.noerr, B.query, 0.35); return q > 0.01 ? <Abs x={620} y={866} w={330} h={124} style={{ borderRadius: 24, background: "#fff", border: `3px solid ${K.line}`, opacity: q, transform: `translateY(${(1 - Math.min(1, p(t, B.noerr, 0.4))) * 26}px)` }}>
        <Txt x={22} y={18} size={25} color={K.sub} weight={650}>disk reports</Txt>
        <Abs x={22} y={58} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 30, fontWeight: 720, color: K.ok, whiteSpace: "nowrap" }}><Icon n="check" size={32} color={K.ok} sw={3} />no error</Abs>
      </Abs> : null; })()}
      {t > B.silent && t < B.query + 0.4 ? <Badge x={630} y={1016} show={on(t, B.silent, B.query, 0.3)} bg={K.badBg} color={K.bad} icon="eyeoff" size={26}>silent corruption</Badge> : null}
      {/* PostgreSQL 18 default */}
      {(() => { const q = p(t, B.initdb - 0.2, 0.5); if (q <= 0.01) return null; const n = Math.floor(Math.max(0, t - B.initdb) * 20);
        return <Abs x={620} y={866} w={330} h={330} style={{ borderRadius: 26, background: K.term, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, fontFamily: MONO, fontSize: 23, fontWeight: 600, color: "#fff", whiteSpace: "pre" }}>
          <Abs x={24} y={22} style={{ whiteSpace: "pre" }}><span style={{ color: "#7f8b9b" }}>$ </span>{"initdb".slice(0, n)}</Abs>
          <Abs x={24} y={64} style={{ whiteSpace: "pre", color: "#c9d2de", opacity: p(t, B.dflt, 0.3), lineHeight: 1.35 }}>{"Data page checksums\nare "}<span style={{ color: "#5fd39b" }}>enabled</span>.</Abs>
          <Abs x={24} y={160} w={282} style={{ height: 2, background: K.termLine, opacity: p(t, B.before, 0.3) }} />
          <Abs x={24} y={180} style={{ whiteSpace: "pre", fontFamily: SANS, fontSize: 24, color: "#c9d2de", opacity: p(t, B.before, 0.3) }}>Before PostgreSQL 18:</Abs>
          <Abs x={24} y={222} style={{ whiteSpace: "pre", color: "#ff8b97", opacity: p(t, B.offOld, 0.3) }}>off by default</Abs>
          <Abs x={24} y={262} style={{ whiteSpace: "pre", color: "#c9d2de", opacity: p(t, B.chose, 0.3) }}>unless <span style={{ color: "#fff" }}>initdb -k</span></Abs>
        </Abs>; })()}
      {t > B.v18 ? <Badge x={630} y={1210} show={pop(t, B.v18, 0.4)} bg={K.ok} icon="check" size={24}>PostgreSQL 18</Badge> : null}
    </World>
  );
};

// ===== 4. Live demo =====
const TX = 30, TY = 0, TH = 662;
const DB = "appdb=# ", D2 = "appdb-# ", SH = "$ ";
const D = {
  show: w(13, "SHOW") - 0.55, says: w(13, "says") - 0.1, on: w(13, "on", 1) - 0.15, fp: w(13, "pg_relation_filepath") - 0.3, file: w(13, "file") - 0.1, ord: w(13, "orders") - 0.1,
  note: l(14) - 0.05, stop: w(14, "stop") - 0.3, chg: w(14, "change") - 0.35, byte: w(14, "byte") - 0.1, dd: w(14, "dd") - 0.1,
  start: w(15, "start") - 0.15, sel: w(15, "select") - 0.2, stops: w(15, "stops") - 0.1, inv: w(15, "invalid") - 0.1,
  both: w(16, "both") - 0.1, cf: w(16, "pg_stat_database") - 0.6, counts: w(16, "counts") - 0.1, one: w(16, "one") - 0.15,
  stop2: l(17) + 0.1, pc: w(17, "pg_checksums") - 0.3, scans: w(17, "scans") + 0.2, rep: w(17, "reports") - 0.1, bad: w(17, "bad") - 0.1, blk: w(17, "block") - 0.1,
};
const P3 = w(15, "select") - 0.4;
const pages: TermPage[] = [
  { from: T.demo, to: l(14) - 0.1, lines: [
    { t: D.show, pr: DB, s: "SHOW data_checksums;" }, { t: D.says, k: "out", s: " data_checksums " }, { t: D.says, k: "out", s: "----------------" }, { t: D.on, k: "out", s: " on" }, { t: D.on, k: "out", s: "(1 row)" },
    { t: D.fp, pr: DB, s: "SELECT pg_relation_filepath('orders');", cps: 50 }, { t: D.file - 0.1, k: "out", s: " pg_relation_filepath " }, { t: D.file - 0.1, k: "out", s: "----------------------" }, { t: D.file, k: "out", s: " base/16384/16385" }, { t: D.file, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.on + 0.1, line: 3, col: 1, len: 2, color: K.ok }, { t: D.file + 0.2, line: 8, col: 1, len: 16, color: K.page }] },
  { from: l(14) - 0.1, to: P3, lines: [
    { t: D.note, k: "note", s: "# test server only, never production" },
    { t: D.stop, pr: SH, s: "pg_ctl stop" }, { t: D.stop + 0.45, k: "out", s: "waiting for server to shut down.... done" }, { t: D.stop + 0.6, k: "out", s: "server stopped" },
    { t: D.chg, pr: SH, s: "printf '9' | dd of=base/16384/16385 \\", cps: 60 }, { t: D.chg + 0.7, pr: "> ", s: "  bs=1 seek=4027 conv=notrunc", cps: 60 },
    { t: D.dd - 0.1, k: "out", s: "1+0 records in" }, { t: D.dd - 0.1, k: "out", s: "1+0 records out" }, { t: D.dd, k: "out", s: "1 byte copied, 2.2904e-05 s, 43.7 kB/s" },
    { t: D.start, pr: SH, s: "pg_ctl start -l logfile", cps: 60 }, { t: D.start + 0.45, k: "out", s: "waiting for server to start.... done" }, { t: D.start + 0.6, k: "out", s: "server started" },
  ], marks: [{ t: D.byte, line: 5, col: 9, len: 9, color: K.bad }] },
  { from: P3, to: l(17) - 0.1, lines: [
    { t: D.sel, pr: DB, s: "SELECT * FROM orders WHERE id = 105;", cps: 60 }, { t: D.stops, k: "out", s: "ERROR:  invalid page in block 0 of relation" }, { t: D.stops, k: "out", s: "        \"base/16384/16385\"" },
    { t: D.cf, pr: DB, s: "SELECT checksum_failures", cps: 70 }, { t: D.cf + 0.4, pr: D2, s: "  FROM pg_stat_database", cps: 70 }, { t: D.cf + 0.8, pr: D2, s: " WHERE datname = 'appdb';", cps: 70 },
    { t: D.counts, k: "out", s: " checksum_failures " }, { t: D.counts, k: "out", s: "-------------------" }, { t: D.one, k: "out", s: "                 1" }, { t: D.one, k: "out", s: "(1 row)" },
  ], marks: [{ t: D.inv, line: 1, col: 8, len: 23, color: K.bad }, { t: D.one + 0.15, line: 8, col: 17, len: 1, color: K.bad }] },
  { from: l(17) - 0.1, to: 999, lines: [
    { t: D.stop2, pr: SH, s: "pg_ctl stop -s", cps: 50 }, { t: D.pc, pr: SH, s: "pg_checksums --check", cps: 45 },
    { t: D.scans, k: "out", s: "pg_checksums: error: checksum verification" }, { t: D.scans, k: "out", s: "  failed in file \"/var/lib/postgresql/18/" }, { t: D.scans + 0.05, k: "out", s: "  main/base/16384/16385\", block 0:" },
    { t: D.scans + 0.05, k: "out", s: "  calculated checksum E6F2 but block" }, { t: D.scans + 0.1, k: "out", s: "  contains B76A" },
    { t: D.scans + 0.4, k: "out", s: "Checksum operation completed" }, { t: D.scans + 0.45, k: "out", s: "Files scanned:   1253" }, { t: D.scans + 0.5, k: "out", s: "Blocks scanned:  3872" },
    { t: D.scans + 0.55, k: "out", s: "Bad checksums:  1" }, { t: D.scans + 0.6, k: "out", s: "Data checksum version: 1" },
  ], marks: [{ t: D.rep, line: 10, col: 0, len: 17, color: K.bad }, { t: D.blk, line: 4, col: 26, len: 7, color: K.bad }, { t: D.scans + 0.9, line: 5, col: 22, len: 4, color: K.wal }, { t: D.scans + 1.1, line: 6, col: 11, len: 4, color: K.wal }] },
];
const demoCam: CamKey[] = [
  { t: 0, x: 500, y: 455, s: 1.02, ry: -8, rx: 4 }, { t: T.demo + 0.6, x: 500, y: 450, s: 1.07, ry: 2, d: 2 },
  { t: D.on - 0.3, x: 500, y: 448, s: 1.1, ry: 4 }, { t: l(14) - 0.3, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.byte - 0.3, x: 500, y: 462, s: 1.09, ry: 3 },
  { t: P3 - 0.1, x: 500, y: 455, s: 1.05, ry: -4 }, { t: D.inv - 0.3, x: 500, y: 460, s: 1.09, ry: 3, rx: 2 }, { t: D.cf - 0.2, x: 500, y: 455, s: 1.05, ry: -3 },
  { t: l(17) - 0.2, x: 500, y: 455, s: 1.05, ry: 5 }, { t: D.rep - 0.3, x: 500, y: 465, s: 1.08, ry: -3 },
];
const Demo: React.FC = () => {
  const t = useT();
  if (t < T.demo - 0.05 || t > T.myth + 0.5) return null;
  const shell = (t > l(14) - 0.1 && t < P3) || t > l(17) - 0.1;
  return (
    <World a={T.demo} b={T.myth} cam={demoCam}>
      <Term x={TX} y={TY} w={940} h={TH} title={shell ? "postgres@db1: ~/18/main" : "psql: PostgreSQL 18"} pages={pages} />
      {t < l(14) - 0.1 ? <><Info x={30} w={456} at={D.on + 0.1} big="on" small="checksums on, for the whole cluster" tone={K.ok} bg={K.okBg} /><Info x={514} w={456} at={D.ord} big="16385" small="the file of orders, in base/16384" tone={K.page} bg={K.pageBg} /></> : null}
      {t > l(14) - 0.1 && t < P3 ? <><Info x={30} w={456} at={D.byte} big="byte 4027" small="inside page 0, in row 105" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={D.dd + 0.3} big="item 195" small="what row 105 now says on disk" tone={K.bad} bg={K.badBg} /></> : null}
      {t > P3 && t < l(16) - 0.1 ? <Info x={30} w={456} at={D.inv} big="block 0" small="the page we damaged" tone={K.bad} bg={K.badBg} /> : null}
      {t > l(16) - 0.1 && t < l(17) - 0.1 ? <><Info x={30} w={456} at={D.both} big="59122 ≠ 46954" small="server log: calculated vs expected" tone={K.wal} bg={K.walBg} /><Info x={514} w={456} at={D.one} big="1" small="checksum failure counted in appdb" tone={K.bad} bg={K.badBg} /></> : null}
      {t > l(17) - 0.1 ? <><Info x={30} w={456} at={D.rep} big="Bad checksums: 1" small="found with the server stopped" tone={K.bad} bg={K.badBg} /><Info x={514} w={456} at={D.scans + 0.9} big="E6F2 ≠ B76A" small="the same values, in hex" tone={K.wal} bg={K.walBg} /></> : null}
    </World>
  );
};

// ===== 5. Myth =====
const mythCam: CamKey[] = [{ t: 0, x: 500, y: 470, s: 1.02, ry: 8, rx: 3 }, { t: T.myth + 0.4, x: 500, y: 470, s: 1.06, ry: -3, d: 3 }, { t: w(18, "detect") - 0.3, x: 500, y: 478, s: 1.07, ry: 3, d: 1.4 }, { t: l(19) - 0.2, x: 500, y: 500, s: 1.05, ry: -3, d: 1.4 }];
const Myth: React.FC = () => (
  <MythScene a={T.myth} b={T.tip} cam={mythCam} labelAt={w(18, "Common") - 0.1} rightAt={w(18, "detect")}
    wrong={[{ s: "Checksums work", at: w(18, "treating") - 0.2 }, { s: "like a backup.", at: w(18, "like") }]}
    right={<>Checksums <span style={{ color: K.wal }}>detect</span>.{"\n"}Backups repair.</>}
    lanes={[{ a: "checksum", b: "finds a bad page", c: "ERROR", tone: K.wal, at: w(18, "cannot") }, { a: "enable later", b: "item 195", c: "gets a valid checksum", tone: K.bad, at: w(19, "later") - 0.1 }]} />
);

// ===== 6. DBA takeaway =====
const tipCam: CamKey[] = [{ t: 0, x: 500, y: 490, s: 1.02, ry: -8, rx: 3 }, { t: T.tip + 0.5, x: 500, y: 490, s: 1.05, ry: 3, d: 3 }, { t: w(20, "tested") - 0.4, x: 500, y: 520, s: 1.07, ry: -3, d: 1.3 }];
const Tip: React.FC = () => {
  const t = useT();
  if (t < T.tip - 0.05 || t > T.recap + 0.5) return null;
  const row = (y: number, at: number, icon: string, head: string, code: string, tone: string, mono = true) => { const q = p(t, at, 0.5); return <Abs x={56} y={y} w={858} h={156} style={{ borderRadius: 28, border: `3px solid ${tone}`, background: "#fff", opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
    <Abs x={26} y={22} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 38, fontWeight: 730, letterSpacing: -1, whiteSpace: "nowrap" }}><Icon n={icon} size={42} color={tone} sw={2.2} />{head}</Abs>
    <Abs x={26} y={90} style={{ fontFamily: mono ? MONO : SANS, fontSize: mono ? 30 : 30, fontWeight: 650, color: tone, whiteSpace: "nowrap" }}>{code}</Abs>
  </Abs>; };
  const servers = ["db1", "db2", "db3"];
  return (
    <World a={T.tip} b={T.recap} cam={tipCam}>
      <Card x={30} y={0} w={940} h={1000}>
        <Badge x={56} y={48} show={pop(t, l(20))} bg={K.ink} icon="bulb" size={31}>DBA takeaway</Badge>
        <Txt x={56} y={134} size={74} weight={770} ls={-3.2} o={p(t, w(20, "takeaway"))}>Check, watch, restore</Txt>
        {row(268, w(20, "run") - 0.1, "eye", "Check every server", "SHOW data_checksums;", K.ok)}
        {servers.map((s, i) => { const q = pop(t, w(20, "every") + i * 0.15, 0.4); return q > 0 ? <Abs key={s} x={606 + i * 100} y={292} w={88} h={50} style={{ borderRadius: 14, background: K.okBg, color: K.ok, fontFamily: MONO, fontSize: 22, fontWeight: 700, textAlign: "center", lineHeight: "50px", transform: `scale(${q})` }}>{s}</Abs> : null; })}
        {row(448, w(20, "watch") - 0.1, "flag", "Watch for failures", "pg_stat_database.checksum_failures", K.wal)}
        {row(628, w(20, "tested") - 0.2, "disk", "Keep tested backups", "a damaged page comes back from a backup", K.page, false)}
        <Txt x={60} y={812} size={27} color={K.sub} w={850} lh={1.3} o={p(t, w(20, "restore"), 0.5)}>Checksums tell you which page is bad. Only a backup gives you the good copy.</Txt>
      </Card>
    </World>
  );
};

// ===== 7. Recap =====
const recapCam: CamKey[] = [{ t: 0, x: 500, y: 480, s: 1.02, ry: -7, rx: 3 }, { t: T.recap + 0.4, x: 500, y: 480, s: 1.06, ry: 2, d: 4 }, { t: l(22) - 0.3, x: 500, y: 482, s: 1.08, ry: -3 }];
const Recap: React.FC = () => (
  <RecapScene a={T.recap} b={T.outro} cam={recapCam} title="A checksum on every page" focusAt={w(22, "Checksums") - 0.1} focus={[3]}
    rows={[
      { at: w(21, "written") - 0.1, icon: "pen", a: "Stamped on every write", b: "pd_checksum, in the page header", tone: K.wal, bg: K.walBg },
      { at: w(21, "checked") - 0.1, icon: "eye", a: "Checked on every read", b: "computed again and compared", tone: K.wal, bg: K.walBg },
      { at: w(22, "mismatch") - 0.1, icon: "x", a: "Mismatch: ERROR", b: "instead of wrong data", tone: K.bad, bg: K.badBg },
      { at: w(22, "Checksums") - 0.1, icon: "check", a: "Detect, not repair", b: "backups do the repair", tone: K.ok, bg: K.okBg },
    ]} />
);

// ===== 8. Outro =====
const outCam: CamKey[] = [{ t: 0, x: 500, y: 440, s: 1.03, ry: 8, rx: 3 }, { t: T.outro + 0.4, x: 500, y: 440, s: 1.07, ry: -3, d: 5 }];
const Outro: React.FC = () => {
  const t = useT();
  return (
    <OutroScene a={T.outro} b={END} cam={outCam} next={55} title={[{ s: "Why VACUUM", at: w(23, "why") }, { s: "exists", at: w(23, "exists") }]} followAt={w(23, "Follow") + 0.1} sendAt={w(23, "send")}>
      {["id 1  desk", "id 2  chair", "id 2  chair", "id 3  lamp"].map((s, i) => { const q = pop(t, w(23, "VACUUM") + i * 0.18, 0.5), dead = i === 1; return q > 0 ? <Abs key={i} x={60} y={350 + i * 62} w={520} h={52} style={{ borderRadius: 14, background: dead ? "#fff" : K.pageBg, border: `3px ${dead ? "dashed" : "solid"} ${dead ? K.faint : K.page}`, color: dead ? K.faint : K.page, fontFamily: MONO, fontSize: 25, fontWeight: 660, lineHeight: "46px", paddingLeft: 18, whiteSpace: "pre", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -50}px)`, textDecoration: dead ? "line-through" : "none" }}>{s}</Abs> : null; })}
      {t > w(23, "exists") ? <Badge x={600} y={410} show={pop(t, w(23, "exists"), 0.4)} bg={K.soft} color={K.sub} size={24}>dead tuple</Badge> : null}
    </OutroScene>
  );
};

// ===== cursor path =====
const tp = (line: number, col: number) => { const q = termPt(TX, TY, line, col); return { x: q.x, y: q.y + 8 }; };
const cur: CurKey[] = [
  { t: 0, x: 900, y: 1300 }, { t: 0.2, x: 760, y: 985, d: 1.3 }, { t: T.title, x: 930, y: 1290, d: 0.9 }, { t: w(1, "one"), scene: "title", x: 850, y: 590, d: 0.9 }, { t: w(1, "page") - 0.3, scene: "title", x: 200, y: 815, d: 0.8 }, { t: w(1, "catch") - 0.3, scene: "title", x: 790, y: 815, d: 0.8 },
  { t: T.board + 0.3, scene: "board", x: 400, y: 280 }, { t: B.r105 - 0.4, scene: "board", x: 420, y: PY_MEM + 228, d: 0.6 }, { t: B.kb - 0.3, scene: "board", x: 330, y: PY_MEM + 40, d: 0.5 }, { t: B.sb - 0.3, scene: "board", x: 560, y: 210, d: 0.6 },
  { t: B.wr - 0.2, scene: "board", x: 270, y: 700, d: 0.8 }, { t: B.comp - 0.3, scene: "board", x: 860, y: 420, d: 0.7 }, { t: B.hdr - 0.4, scene: "board", x: 160, y: PY_MEM + 90, d: 0.7 },
  { t: B.pdc - 0.4, scene: "board", x: 400, y: PY_MEM + 92, d: 0.5 }, { t: B.val - 0.3, scene: "board", x: 820, y: 430, d: 0.5, click: true }, { t: DOWN, scene: "board", x: 470, y: 1060, d: 1 },
  { t: B.dmg - 0.4, scene: "board", x: 360, y: PY_DISK + 228, d: 0.6 }, { t: B.noerr - 0.4, scene: "board", x: 850, y: 950, d: 0.7 }, { t: B.silent - 0.3, scene: "board", x: 880, y: 1050, d: 0.5 },
  { t: B.query - 0.3, scene: "board", x: 860, y: 90, d: 0.8 }, { t: B.reads - 0.3, scene: "board", x: 470, y: 700, d: 0.6, click: true }, { t: B.comp2 - 0.3, scene: "board", x: 860, y: 400, d: 0.7 },
  { t: B.e6 - 0.35, scene: "board", x: 910, y: 380, d: 0.5 }, { t: B.b7 - 0.35, scene: "board", x: 910, y: 450, d: 0.5 }, { t: B.refuse - 0.3, scene: "board", x: 460, y: PY_MEM + 230, d: 0.6 }, { t: B.inv - 0.3, scene: "board", x: 560, y: 110, d: 0.6 },
  { t: B.whatif, scene: "board", x: 890, y: 290, d: 0.6 }, { t: B.off - 0.35, scene: "board", x: 890, y: 290, d: 0.3, click: true }, { t: B.get - 0.2, scene: "board", x: 420, y: 112, d: 0.7 },
  { t: B.v18 - 0.2, scene: "board", x: 900, y: 290, d: 0.4, click: true }, { t: B.initdb - 0.2, scene: "board", x: 900, y: 950, d: 0.8 }, { t: B.before - 0.2, scene: "board", x: 900, y: 1090, d: 0.6 }, { t: B.chose, scene: "board", x: 920, y: 1180, d: 0.5 },
  { t: D.show - 0.4, scene: "demo", x: 860, y: 560 }, { t: D.on - 0.4, scene: "demo", ...tp(3, 4), d: 0.5 }, { t: D.file - 0.3, scene: "demo", ...tp(8, 18), d: 0.5 }, { t: D.ord + 0.4, scene: "demo", x: 800, y: 860 },
  { t: D.stop - 0.4, scene: "demo", ...tp(1, 14), d: 0.5 }, { t: D.byte - 0.4, scene: "demo", ...tp(5, 19), d: 0.5 }, { t: D.dd + 0.2, scene: "demo", x: 780, y: 860 }, { t: D.start - 0.2, scene: "demo", ...tp(9, 26), d: 0.5 },
  { t: D.sel - 0.2, scene: "demo", x: 860, y: 560 }, { t: D.inv - 0.4, scene: "demo", ...tp(1, 32), d: 0.5 }, { t: D.both - 0.3, scene: "demo", x: 300, y: 860, d: 0.6 }, { t: D.one - 0.4, scene: "demo", ...tp(8, 19), d: 0.5 },
  { t: D.pc - 0.3, scene: "demo", ...tp(1, 22), d: 0.5 }, { t: D.blk - 0.4, scene: "demo", ...tp(4, 34), d: 0.5 }, { t: D.rep - 0.4, scene: "demo", ...tp(10, 18), d: 0.5 }, { t: D.rep + 1.2, scene: "demo", x: 800, y: 870 },
  { t: T.myth + 0.3, scene: "myth", x: 900, y: 360 }, { t: w(18, "detect") - 0.2, scene: "myth", x: 830, y: 560 }, { t: w(19, "later"), scene: "myth", x: 890, y: 850 },
  { t: w(20, "run") - 0.4, scene: "tip", x: 520, y: 380 }, { t: w(20, "every") - 0.3, scene: "tip", x: 870, y: 340, d: 0.6 }, { t: w(20, "watch") - 0.4, scene: "tip", x: 870, y: 560 }, { t: w(20, "tested") - 0.4, scene: "tip", x: 870, y: 740 },
  { t: w(21, "written") - 0.4, scene: "recap", x: 850, y: 300 }, { t: w(21, "checked") - 0.4, scene: "recap", x: 850, y: 470 }, { t: w(22, "mismatch") - 0.4, scene: "recap", x: 860, y: 650 }, { t: w(22, "Checksums") - 0.5, scene: "recap", x: 870, y: 830 },
  { t: T.outro + 0.5, scene: "outro", x: 640, y: 480 }, { t: w(23, "Follow") - 0.75, scene: "outro", x: 760, y: 760, d: 0.8, click: true }, { t: w(23, "send") - 0.3, scene: "outro", x: 720, y: 1010 },
];
const CAMS = { title: titleCam, board: boardCam, demo: demoCam, myth: mythCam, tip: tipCam, recap: recapCam, outro: outCam };
const CHAPTERS = [
  { t: 0, name: "One page" }, { t: l(3) - 0.2, name: "On write: stamp the checksum" }, { t: l(5) - 0.2, name: "Silent damage" }, { t: l(7) - 0.2, name: "On read: check it" }, { t: l(11) - 0.2, name: "What if: checksums off" }, { t: l(12) - 0.2, name: "The PostgreSQL 18 default" },
  { t: T.demo, name: "Proof in psql" }, { t: l(17) - 0.1, name: "Offline check" }, { t: T.myth, name: "Common mistake" }, { t: T.tip, name: "DBA takeaway" }, { t: T.recap, name: "Recap" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, T.demo, T.myth, T.tip, T.recap, T.outro, DOWN, UP), ...typingSfx(pages), ...clickSfx(cur),
  ...at("pop", ...[0, 1, 2, 3, 4].map((i) => w(0, "data") - 0.2 + i * 0.2), w(1, "page") - 0.3, w(1, "disk") - 0.3, B.kb, B.wr, B.match, B.refuse, B.tru, B.v18,
    w(21, "written"), w(21, "checked"), w(22, "mismatch"), w(22, "Checksums"), w(23, "send")),
  ...at("land", B.val + 0.75, DOWN + 0.95, UP + 1.0, B.dmg),
  ...at("chime", B.wrong),
];

export const META: Meta = { ep: 54, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep054: React.FC = () => (
  <Studio ep={54} words={W} chapters={CHAPTERS} end={END} cursor={cur} cams={CAMS}>
    <Hook /><Title /><Board /><Demo /><Myth /><Tip /><Recap /><Outro />
  </Studio>
);
