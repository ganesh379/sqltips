// Telugu Episode 6: cluster, instance, database, schema. Full-screen layout without subtitles (full.tsx).
// One hierarchy map stays at the top: the instance bar, the cluster box with its global objects, the databases, and the
// schemas inside appdb. It fills up part by part, then shows the connection limit, the shared WAL and the backup.
// Blue = the instance (running part). Orange = cluster-wide things (the cluster, global objects, WAL).
// Green = databases. Ink = schemas and tables. Red = the cross-database error.
import React from "react";
import words from "../../../youtube/ep006/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, mix, p, pop, typingSfx, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";
import { BAD, Box, Closing, DATA as INST, Dark, Dot, GREY, INK, Later, PROC as DBT, Stage, TitlePage, WAL as CLU, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, term: l(12) - 0.25, mis: l(16) - 0.25, adv: l(20) - 0.25, take: l(21) - 0.25, recap: l(22) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;

// ===== 1. Hook: three nested frames =====
const H = { db: w(0, "database"), sc: w(0, "schema"), cf: w(0, "confuse") };
const Hook: React.FC = () => {
  const t = useT(), c = (at: number) => (t > at - 0.05 ? K.ink : "#b4bac4");
  const frame = (x: number, y: number, ww: number, h: number, at: number, tone: typeof CLU, ic: string, name: string) => {
    const u = t > at - 0.05;
    return <Abs x={x} y={y} w={ww} h={h} style={{ borderRadius: 40, border: `5px ${u ? "solid" : "dashed"} ${u ? tone.c : GREY}`, background: u ? tone.bg : K.soft, opacity: Math.min(1, p(t, 0.05, 0.3) * 2), transform: `scale(${u ? mix(0.97, 1, pop(t, at, 0.4)) : 1})` }}>
      <div style={{ position: "absolute", left: 26, top: 16, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontSize: 44, fontWeight: 760, color: u ? tone.c : K.faint }}><Ico n={ic} size={50} color={u ? tone.c : K.faint} sw={2.1} />{u ? name : "?"}</div>
    </Abs>;
  };
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2.4)} from="none">
      <Te x={L} y={TOP - 24} size={124} weight={800} color={c(0.1)}>Cluster,</Te>
      <Te x={L} y={TOP + 150} size={124} weight={800} color={c(H.db)}>database,</Te>
      <Te x={L} y={TOP + 324} size={124} weight={800} color={c(H.sc)}>schema.</Te>
      {frame(L, 862, SAFE, 640, 0.1, CLU, "folder", "cluster")}
      {frame(L + 40, 952, SAFE - 80, 530, H.db, DBT, "db", "database")}
      {frame(L + 80, 1042, SAFE - 160, 420, H.sc, INK, "index", "schema")}
      <Abs x={L + 110} y={1130} w={SAFE - 220} h={300} style={{ borderRadius: 30, background: t > H.cf ? K.bad : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t > H.cf ? mix(0.85, 1, pop(t, H.cf, 0.45)) : 1})` }}>
        {t > H.cf ? <Te x={0} y={44} w={SAFE - 220} size={78} weight={800} color="#fff" align="center">confuse<br />చేసుకోకండి</Te> : null}
      </Abs>
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT(), ly = w(1, "layers"), d = w(1, "DBA", 1);
  const K4: [string, string, typeof CLU][] = [["folder", "cluster", CLU], ["flag", "instance", INST], ["db", "database", DBT], ["index", "schema", INK]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), ly)} ep={6} phase="FOUNDATIONS" title={["Cluster, instance,", "database, schema"]} size={88} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {K4.map(([ic, n, tone], i) => <Later key={n} at={ly + i * 0.3} x={84 + (i % 2) * 422} y={1040 + Math.floor(i / 2) * 230} w={410} h={210} col gap={8} size={50} tone={tone} q={pop(t, d + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={84} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== the hierarchy map (top zone, screen pixels) =====
type MapAt = { inst: number; clu: number; data: number; glob: number[]; appdb: number; defs: number[]; rep: number; sch: number[]; tab: number };
type Fx = { conn?: number; block?: number; ok?: number; fdw?: number; wal?: number; backup?: number };
const NONE = 1e9;
const CY = 428;
const Map_: React.FC<{ at: MapAt; hot?: string; fx?: Fx }> = ({ at, hot = "", fx = {} }) => {
  const t = useT(), up = (x: number) => t > x, q = (x: number) => (up(x) ? mix(0.6, 1, pop(t, x, 0.45)) : 1), H_ = (id: string) => hot.split(" ").includes(id);
  const on_ = (x?: number) => x !== undefined && t > x;
  const cu = up(at.clu), bk = on_(fx.backup), hc = H_("clu");
  const tile = (x: number, y: number, name: string, a: number, id: string) => {
    const h = H_(id), blk = id === "rep" && on_(fx.block) && !on_(fx.fdw), fdw = id === "rep" && on_(fx.fdw);
    if (blk) return <Box x={x} y={y} w={202} h={112} r={22} tone={BAD} solid col gap={0} size={32} mono q={mix(0.7, 1, pop(t, fx.block!, 0.4))}><Icon n="x" size={40} color="#fff" sw={3.2} />{name}</Box>;
    if (fdw) return <Box x={x} y={y} w={202} h={112} r={22} tone={INK} col gap={0} size={32} mono q={mix(0.7, 1, pop(t, fx.fdw!, 0.4))}>{name}<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 680 }}>via fdw</span></Box>;
    return <Later at={a} x={x} y={y} w={202} h={112} r={22} tone={DBT} solid={h} col gap={0} size={32} mono q={q(a)} ghost="?"><Ico n="db" size={40} color={h ? "#fff" : K.ok} sw={2} />{name}</Later>;
  };
  const schema = (x: number, name: string, a: number, i: number) => {
    const ok = i === 1 && on_(fx.ok), h = H_(name) || ok, tb = up(at.tab);
    return <Later at={a} x={x} y={638} w={236} h={162} r={24} tone={ok ? DBT : INK} solid={h} col gap={6} size={38} mono q={q(a)} ghost="?">
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>{ok ? <Icon n="check" size={38} color="#fff" sw={3.2} /> : null}{name}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontSize: 31, fontWeight: 650, opacity: tb ? 1 : 0.35 }}><Ico n="table" size={34} color={h ? "#fff" : K.ink} sw={2} />{i === 1 && on_(fx.ok) ? "invoices" : "tables"}</span>
    </Later>;
  };
  const gl: [string, number, number][] = [["roles", 190, 196], ["tablespaces", 402, 282], ["db names", 700, 236]];
  return <>
    <Later at={at.inst} x={L} y={TOP} w={WIDE} h={96} r={28} size={44} tone={INST} solid={H_("inst")} q={q(at.inst)} ghost="who runs it?" style={{ justifyContent: "flex-start", padding: "0 28px", gap: 16 }}>
      <Ico n="flag" size={54} color={H_("inst") ? "#fff" : K.page} sw={2} />instance<span style={{ marginLeft: "auto", fontSize: 31, fontWeight: 650, color: H_("inst") ? "#fff" : K.ink }}>postmaster · processes · memory</span>
    </Later>
    <Wire pts={[[540, TOP + 100], [540, CY - 4]]} draw={p(t, at.inst, 0.3)} color={K.page} w={8} arrow />
    <Abs x={L} y={CY} w={WIDE} h={402} style={{ borderRadius: 34, background: cu ? (hc ? "#ffe2c9" : K.walBg) : K.soft, border: `5px ${cu && !bk ? "solid" : "dashed"} ${bk ? K.ink : cu ? K.wal : GREY}` }} />
    <Abs x={66} y={CY + 10} h={52} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontSize: 40, fontWeight: 770, color: cu ? K.wal : K.faint, whiteSpace: "nowrap", opacity: cu ? mix(0.5, 1, pop(t, at.clu, 0.4)) : 1 }}><Ico n="folder" size={46} color={cu ? K.wal : K.faint} sw={2.1} />{cu ? "database cluster" : "what holds it all?"}</Abs>
    {bk ? <Abs x={650} y={CY + 10} w={356} h={52} style={{ borderRadius: 99, background: K.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 31, fontWeight: 740, transform: `scale(${mix(0.7, 1, pop(t, fx.backup!, 0.4))})` }}><Ico n="copy" size={34} color="#fff" sw={2.2} />physical backup</Abs>
      : <Box x={818} y={CY + 10} w={188} h={52} r={99} size={31} mono tone={up(at.data) ? CLU : undefined} solid={up(at.data)} dashed={!up(at.data)} q={q(at.data)}>{up(at.data) ? "PGDATA" : "?"}</Box>}
    {on_(fx.wal) ? <Abs x={64} y={CY + 72} w={952} h={62} style={{ borderRadius: 20, background: K.wal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontSize: 36, fontWeight: 760, transform: `scale(${mix(0.9, 1, pop(t, fx.wal!, 0.4))})` }}><Ico n="log" size={42} color="#fff" sw={2.2} />one shared WAL for all databases</Abs> : <>
      <Txt x={68} y={CY + 84} size={31} weight={720} color={up(at.glob[0]) ? K.wal : K.faint}>global</Txt>
      {gl.map(([n, x, ww], i) => <Box key={n} x={x} y={CY + 72} w={ww} h={62} r={18} size={31} tone={up(at.glob[i]) ? CLU : undefined} dashed={!up(at.glob[i])} solid={H_("glob") && up(at.glob[i])} q={q(at.glob[i])}>{up(at.glob[i]) ? n : "?"}</Box>)}
    </>}
    <Abs x={60} y={576} w={520} h={238} style={{ borderRadius: 30, background: up(at.appdb) ? (H_("appdb") ? "#cdeedd" : DBT.bg) : K.soft, border: `${on_(fx.conn) ? 7 : 4}px ${up(at.appdb) ? "solid" : "dashed"} ${up(at.appdb) ? K.ok : GREY}`, transform: `scale(${up(at.appdb) ? mix(0.95, 1, pop(t, at.appdb, 0.4)) : 1})` }} />
    <Abs x={80} y={582} h={50} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 36, fontWeight: 700, color: up(at.appdb) ? K.ok : K.faint }}><Ico n="db" size={40} color={up(at.appdb) ? K.ok : K.faint} sw={2} />{up(at.appdb) ? "appdb" : "?"}</Abs>
    {on_(fx.conn) ? <Abs x={356} y={586} w={206} h={44} style={{ borderRadius: 99, background: K.ok, color: "#fff", fontFamily: SANS, fontSize: 31, fontWeight: 740, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transform: `scale(${mix(0.6, 1, pop(t, fx.conn!, 0.4))})` }}><Ico n="client" size={32} color="#fff" sw={2.2} />connected</Abs> : null}
    {schema(76, "public", at.sch[0], 0)}{schema(328, "billing", at.sch[1], 1)}
    {tile(600, 576, "postgres", at.defs[0], "defs")}{tile(818, 576, "template1", at.defs[1], "defs")}
    {tile(600, 704, "reportdb", at.rep, "rep")}{tile(818, 704, "template0", at.defs[2], "defs")}
  </>;
};
const ALL: MapAt = { inst: 0, clu: 0, data: 0, glob: [0, 0, 0], appdb: 0, defs: [0, 0, 0], rep: 0, sch: [0, 0], tab: 0 };

// ===== 3. Board: cluster, instance, databases, globals, schemas, hierarchy =====
const B = {
  clu: w(2, "cluster") - 0.1, srv: w(2, "server") - 0.1, dbs: w(2, "databases") - 0.1,
  init: w(3, "initdb") - 0.1, disk: w(3, "Disk") - 0.1, dir: w(3, "directory") - 0.1, pg: w(3, "PGDATA") - 0.1,
  inst: w(4, "Instance") - 0.1, pm: w(4, "Postmaster") - 0.1, pr: w(4, "processes") - 0.1, shm: w(4, "shared") - 0.1,
  one: w(5, "సరిగ్గా") - 0.1, ports: w(5, "Ports") - 0.1, many: w(5, "instances") - 0.1,
  dbs6: w(6, "databases") - 0.1, app: w(6, "appdb") - 0.1,
  three: w(7, "3") - 0.1, pgd: w(7, "postgres") - 0.1, t1: w(7, "template1") - 0.1, t0: w(7, "template0") - 0.1,
  roles: w(8, "Roles") - 0.1, ts: w(8, "tablespaces") - 0.1, nm: w(8, "names") - 0.1, glob: w(8, "global") - 0.1, share: w(8, "share") - 0.1,
  sch: w(9, "schemas", 0) - 0.1, tab: w(9, "tables") - 0.1, vw: w(9, "views") - 0.1, fn: w(9, "functions") - 0.1,
  h1: w(10, "Cluster") - 0.1, h2: w(10, "database") - 0.1, h3: w(10, "schema") - 0.1, h4: w(10, "table") - 0.1,
  care: l(11) - 0.1, docs: w(11, "Docs") - 0.1, ins: w(11, "instance") - 0.1, cmd: w(11, "cluster", 1) - 0.1,
};
const BOARD: MapAt = { inst: B.inst, clu: B.clu, data: B.pg, glob: [B.roles, B.ts, B.nm], appdb: B.app, defs: [B.pgd, B.t1, B.t0], rep: NONE, sch: [B.sch, B.sch + 0.3], tab: B.tab };
const ClusterS: React.FC = () => {
  const t = useT(), a = T.board + 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.clu} tone={t > B.clu ? CLU : undefined} solid={t > B.clu} size={64}>{t > B.clu ? <><Ico n="folder" size={78} color="#fff" sw={2} />database cluster</> : "the top layer?"}</Box>
    <Later at={B.srv} x={L} y={LOW + 172} w={SAFE} h={150} tone={INST} size={52} ghost="who manages it?"><Ico n="flag" size={64} color={K.page} sw={2} />one running server</Later>
    <Panel y={LOW + 344} h={338} q={p(t, a + 0.2, 0.5)} dashed={t < B.dbs} icon="db" title={t > B.dbs ? "a collection of databases" : "manages what?"} size={46} tone={t > B.dbs ? K.ok : K.ink}>
      {Array.from({ length: 4 }, (_, i) => <Later key={i} at={B.dbs + i * 0.15} x={22 + i * 212} y={104} w={196} h={200} tone={DBT} size={40} col gap={6} ghost="?"><Ico n="db" size={72} color={K.ok} sw={2} />DB</Later>)}
    </Panel>
  </>;
};
const InitS: React.FC = () => {
  const t = useT(), a = st(3);
  return <>
    <Later at={B.init} x={L} y={LOW} w={420} h={180} tone={INK} solid mono size={56} col gap={4} ghost="made by?"><span>initdb</span><span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 650 }}>creates it</span></Later>
    <Wire pts={[[466, LOW + 90], [500, LOW + 90]]} draw={p(t, B.init + 0.3, 0.3)} color={K.ink} w={11} arrow />
    <Box x={510} y={LOW} w={420} h={180} q={pop(t, a, 0.45)} tone={CLU} col gap={4} size={48}><Ico n="folder" size={64} color={K.wal} sw={2} />cluster</Box>
    <Later at={B.disk} x={L} y={LOW + 202} w={SAFE} h={200} tone={CLU} col gap={6} size={54} ghost="where on disk?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Ico n="disk" size={70} color={K.wal} sw={2} />on disk</span><span style={{ fontSize: 46, fontWeight: 680, color: K.ink, opacity: p(t, B.dir, 0.3) }}>one data directory</span></Later>
    <Later at={B.pg} x={L} y={LOW + 424} w={SAFE} h={258} tone={CLU} solid mono size={104} col gap={0} ghost="its name?"><span style={{ fontFamily: SANS, fontSize: 40, fontWeight: 660 }}>often called</span>PGDATA</Later>
  </>;
};
const InstS: React.FC = () => {
  const t = useT(), a = st(4);
  const row = (y: number, at: number, ic: string, s: string) => <Later at={at} x={L} y={y} w={SAFE} h={156} tone={INST} size={56} ghost="?" style={{ justifyContent: "flex-start", padding: "0 34px", gap: 24 }}><Ico n={ic} size={70} color={K.page} sw={2} />{s}</Later>;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={INST} solid size={60}><Ico n="flag" size={74} color="#fff" sw={2} />instance = the running part</Box>
    {row(LOW + 172, B.pm, "flag", "postmaster")}{row(LOW + 344, B.pr, "cpu", "its processes")}{row(LOW + 516, B.shm, "mem", "their shared memory")}
  </>;
};
const OneS: React.FC = () => {
  const t = useT(), a = st(5);
  const col = (x: number, port: string, k: number) => { const at = k === 0 ? a + 0.3 : B.many; return <>
    <Later at={at} x={x} y={100} w={400} h={170} tone={INST} col gap={2} size={44} ghost="?"><span style={{ display: "flex", alignItems: "center", gap: 12 }}><Ico n="flag" size={50} color={K.page} sw={2} />instance</span><span style={{ fontFamily: MONO, fontSize: 36, color: K.ink, opacity: p(t, B.ports, 0.3) }}>port {port}</span></Later>
    <Wire pts={[[x + 200, 276], [x + 200, 316]]} draw={p(t, at + 0.2, 0.3)} color={K.page} w={9} arrow />
    <Later at={at + 0.2} x={x} y={324} w={400} h={150} tone={CLU} size={46} ghost="?"><Ico n="folder" size={56} color={K.wal} sw={2} />cluster</Later>
  </>; };
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.one} tone={t > B.one ? INK : undefined} solid={t > B.one} size={56}>{t > B.one ? "1 instance = exactly 1 cluster" : "how many clusters?"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} icon="cpu" title="one server" size={46} right={<Pill s="different ports" bg={K.page} size={34} show={pop(t, B.ports, 0.4)} />}>
      {col(22, "5432", 0)}{col(464, "5433", 1)}
    </Panel>
  </>;
};
const DbS: React.FC = () => {
  const t = useT(), a = st(6);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.dbs6} tone={t > B.dbs6 ? DBT : undefined} size={56}>{t > B.dbs6 ? <><Ico n="folder" size={66} color={K.ok} sw={2} />inside the cluster: databases</> : "what is inside?"}</Box>
    <Later at={B.app} x={L} y={LOW + 172} w={SAFE} h={250} tone={DBT} solid mono size={96} ghost="for example?"><Ico n="db" size={100} color="#fff" sw={2} />appdb</Later>
    {[0, 1, 2].map((i) => <Box key={i} x={L + i * 302} y={LOW + 444} w={286} h={238} dashed size={60}>?</Box>)}
  </>;
};
const DefS: React.FC = () => {
  const t = useT(), a = st(7);
  const R: [string, string, number][] = [["postgres", "default database", B.pgd], ["template1", "template", B.t1], ["template0", "template", B.t0]];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.three} tone={t > B.three ? INK : undefined} solid={t > B.three} size={56}>{t > B.three ? "a new cluster already has 3" : "a new cluster has?"}</Box>
    {R.map(([n, s, at], i) => <Later key={n} at={at} x={L} y={LOW + 172 + i * 172} w={SAFE} h={156} tone={DBT} size={54} mono ghost="?" style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><Ico n="db" size={66} color={K.ok} sw={2} />{n}<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 36, fontWeight: 650, color: K.ink }}>{s}</span></Later>)}
  </>;
};
const GlobS: React.FC = () => {
  const t = useT(), a = st(8);
  const R: [string, string, number][] = [["user", "roles", B.roles], ["disk", "tablespaces", B.ts], ["db", "database names", B.nm]];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.glob} tone={t > B.glob ? CLU : undefined} solid={t > B.glob} size={60}>{t > B.glob ? <><Ico n="folder" size={72} color="#fff" sw={2} />global objects</> : "what are these?"}</Box>
    {R.map(([ic, n, at], i) => <Later key={n} at={at} x={L} y={LOW + 172 + i * 136} w={SAFE} h={120} tone={CLU} size={52} ghost="?" style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><Ico n={ic} size={62} color={K.wal} sw={2} />{n}</Later>)}
    <Box x={L} y={LOW + 584} w={SAFE} h={98} q={pop(t, a + 0.3, 0.45)} dashed={t < B.share} tone={t > B.share ? INK : undefined} size={46}>{t > B.share ? "shared by the whole cluster" : "who uses them?"}</Box>
  </>;
};
const SchS: React.FC = () => {
  const t = useT(), a = st(9);
  const R: [string, string, number][] = [["table", "tables", B.tab], ["eyeoff", "views", B.vw], ["bolt", "functions", B.fn]];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={140} q={pop(t, a, 0.45)} tone={DBT} size={56}><Ico n="db" size={66} color={K.ok} sw={2} />every database</Box>
    <Wire pts={[[485, LOW + 146], [485, LOW + 184]]} draw={p(t, B.sch - 0.2, 0.3)} color={K.ink} w={11} arrow />
    <Later at={B.sch} x={L} y={LOW + 192} w={SAFE} h={140} tone={INK} solid size={60} ghost="holds?"><Ico n="index" size={70} color="#fff" sw={2} />schemas</Later>
    <Wire pts={[[485, LOW + 338], [485, LOW + 376]]} draw={p(t, B.tab - 0.2, 0.3)} color={K.ink} w={11} arrow />
    {R.map(([ic, n, at], i) => <Later key={n} at={at} x={L + i * 302} y={LOW + 384} w={286} h={298} tone={INK} col gap={14} size={46} ghost="?"><Ico n={ic} size={96} color={K.ink} sw={2} />{n}</Later>)}
  </>;
};
const HierS: React.FC = () => {
  const R: [string, string, number, typeof CLU][] = [["folder", "cluster", B.h1, CLU], ["db", "database", B.h2, DBT], ["index", "schema", B.h3, INK], ["table", "table", B.h4, INK]];
  return <>{R.map(([ic, n, at, tone], i) => <Later key={n} at={at} x={L + i * 60} y={LOW + i * 172} w={SAFE - i * 60} h={152} tone={tone} solid={i === 3} size={58} ghost={String(i + 1)} style={{ justifyContent: "flex-start", padding: "0 32px", gap: 22 }}>
    <span style={{ fontFamily: MONO, fontSize: 40, opacity: 0.6 }}>{i + 1}</span><Ico n={ic} size={68} color={i === 3 ? "#fff" : tone.c} sw={2} />{n}</Later>)}</>;
};
const CareS: React.FC = () => {
  const t = useT(), a = B.care;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={BAD} size={56}><Icon n="bulb" size={66} color={K.bad} sw={2.4} />careful: one word, 2 uses</Box>
    <Panel y={LOW + 172} h={250} q={p(t, a + 0.2, 0.5)} dashed={t < B.docs} icon="index" title="the docs say" size={44}>
      <Abs x={26} y={100} w={836} h={120} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: SANS, fontSize: 45, fontWeight: 750, color: K.ink, opacity: p(t, B.ins, 0.35), whiteSpace: "nowrap" }}><span style={{ fontFamily: MONO, color: K.wal }}>cluster</span>= sometimes<span style={{ color: K.page }}>the instance</span></Abs>
    </Panel>
    <Later at={B.cmd} x={L} y={LOW + 444} w={SAFE} h={238} tone={BAD} solid col gap={6} size={52} ghost="and the command?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Icon n="x" size={66} color="#fff" sw={3.2} />not the</span><span style={{ fontFamily: MONO, fontSize: 64 }}>CLUSTER command</span></Later>
  </>;
};
const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.term + 0.5) return null;
  const hot = t < st(3) ? (t > B.clu ? "clu" : "") : t < st(4) ? "clu" : t < st(6) ? (t > B.inst ? "inst" : "") : t < st(7) ? (t > B.app ? "appdb" : "") : t < st(8) ? "defs" : t < st(9) ? "glob" : t < st(10) ? (t > B.tab ? "public billing" : t > B.sch ? "public billing" : "appdb")
    : t < st(11) ? (t > B.h4 ? "public billing" : t > B.h3 ? "public billing" : t > B.h2 ? "appdb" : t > B.h1 ? "clu" : "") : t > B.ins && t < B.cmd ? "inst clu" : "";
  const S: [number, number, React.ReactNode][] = [[2, 3, <ClusterS />], [3, 4, <InitS />], [4, 5, <InstS />], [5, 6, <OneS />], [6, 7, <DbS />], [7, 8, <DefS />], [8, 9, <GlobS />], [9, 10, <SchS />], [10, 11, <HierS />], [11, 12, <CareS />]];
  return <World a={T.board} b={T.term} cam={calm(T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map(l))}><Map_ at={BOARD} hot={hot} />{S.map(([a, b, n]) => <Stage key={a} a={a === 2 ? T.board : st(a)} b={b === 12 ? T.term + 1 : st(b)}>{n}</Stage>)}</World>;
};

// ===== 4. Real psql output, local PostgreSQL 16 test server (2026-12-20, youtube/ep006/terminal.txt) =====
const DB = "appdb=# ", D2 = "appdb-# ";
const Q = { sel: w(12, "pg_database") - 0.4, rows: w(13, "5") - 0.1, defs: w(13, "defaults") - 0.1, demo: w(13, "demo") - 0.1, app: w(13, "appdb") - 0.1, rep: w(13, "reportdb") - 0.1,
  dn: w(14, "dn") - 0.4, pub: w(15, "public") - 0.1, def: w(15, "default") - 0.1 };
const DBS = [" postgres", " appdb", " template1", " template0", " reportdb"];
const termPages: TermPage[] = [
  { from: T.term, to: st(14), lines: [{ t: Q.sel, pr: DB, s: "SELECT datname FROM pg_database;", cps: 22 }, { t: Q.sel + 1.6, k: "out", s: "  datname" }, { t: Q.sel + 1.65, k: "out", s: "-----------" },
    ...DBS.map((s, i) => ({ t: Q.sel + 1.7 + i * 0.08, k: "out" as const, s })), { t: Q.sel + 2.2, k: "out", s: "(5 rows)" }],
    marks: [{ t: Q.rows, line: 8, col: 0, len: 8, color: K.ink }, ...[3, 5, 6].map((ln, i) => ({ t: Q.defs + i * 0.12, line: ln, col: 1, len: DBS[ln - 3].length - 1, color: K.ok })), { t: Q.app, line: 4, col: 1, len: 5, color: K.sub }, { t: Q.rep, line: 7, col: 1, len: 8, color: K.sub }] },
  { from: st(14), to: 999, lines: [{ t: Q.dn, pr: DB, s: "\\dn", cps: 8 }, { t: Q.dn + 0.6, k: "out", s: "       List of schemas" }, { t: Q.dn + 0.65, k: "out", s: "  Name   |       Owner" }, { t: Q.dn + 0.7, k: "out", s: "---------+-------------------" },
    { t: Q.dn + 0.75, k: "out", s: " billing | postgres" }, { t: Q.dn + 0.8, k: "out", s: " public  | pg_database_owner" }, { t: Q.dn + 0.85, k: "out", s: "(2 rows)" }],
    marks: [{ t: Q.pub, line: 5, col: 1, len: 6, color: K.ok }] },
];
const TermScene: React.FC = () => {
  const t = useT(), two = t > st(14);
  const big = (x: number, at: number, n: string, s: string, tone: typeof CLU, ghost: string) => <Later at={at} x={x} y={1030} w={286} h={230} tone={tone} solid col gap={0} size={84} ghost={ghost}>{n}<span style={{ fontSize: 38, fontWeight: 660 }}>{s}</span></Later>;
  return (
    <World a={T.term} b={T.mis} cam={calm(T.term, Q.rows, st(14), Q.pub)} from="right">
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={524} title="psql: appdb (PostgreSQL 16 test server)" pages={termPages} /></Abs>
      {!two ? <>
        <Box x={L} y={890} w={SAFE} h={120} q={pop(t, T.term + 0.2, 0.45)} dashed={t < Q.sel} tone={t > Q.sel ? INK : undefined} size={50}>{t > Q.sel ? <><Ico n="db" size={60} sw={2} />every database in the cluster</> : "let's look"}</Box>
        {big(L, Q.rows, "5", "rows", INK, "how many?")}{big(L + 302, Q.defs, "3", "defaults", DBT, "?")}{big(L + 604, Q.demo, "2", "for this demo", INK, "?")}
        <Later at={Q.app} x={L} y={1282} w={SAFE} h={220} tone={INK} col gap={6} size={44} ghost="which two?"><span>created by me for this demo:</span><span style={{ fontFamily: MONO, fontSize: 62, opacity: p(t, Q.rep - 0.4, 0.3) }}>appdb, reportdb</span></Later>
      </> : <>
        <Box x={L} y={890} w={SAFE} h={120} q={pop(t, st(14), 0.45)} dashed={t < Q.dn} tone={t > Q.dn ? INK : undefined} solid={t > Q.dn} size={52}>{t > Q.dn ? <><span style={{ fontFamily: MONO }}>\dn</span>= list the schemas</> : "schemas in appdb?"}</Box>
        <Later at={Q.dn + 0.75} x={L} y={1030} w={434} h={200} tone={INK} col gap={4} size={56} mono ghost="?">billing<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>made for this demo</span></Later>
        <Later at={Q.pub} x={L + 456} y={1030} w={434} h={200} tone={DBT} solid col gap={4} size={56} mono ghost="?">public<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>in every new database</span></Later>
        <Later at={Q.def} x={L} y={1252} w={SAFE} h={250} tone={DBT} col gap={8} size={48} ghost="no schema name?"><span>table with no schema name</span><span style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 56 }}>→ <span style={{ fontFamily: MONO }}>public</span><span style={{ fontSize: 38, fontWeight: 650, color: K.ink }}>(by default)</span></span></Later>
      </>}
    </World>
  );
};

// ===== 5. Mistake: one connection, one database (real errors from the same test server) =====
const M = { con: w(16, "connection") - 0.1, only: w(16, "మాత్రమే") - 0.1, q: w(17, "query") - 0.6, no: w(17, "ఒప్పుకోలేదు") - 0.1, err: w(17, "Cross-database") - 0.1,
  sc: w(18, "Schemas") - 0.1, bi: w(18, "billing.invoices") - 0.6, ok: w(18, "పని") - 0.1, pv: w(18, "privileges") - 0.1,
  fo: w(19, "foreign") - 0.1, fdw: w(19, "postgres_fdw") - 0.1, show: w(19, "చూపిస్తాయి") - 0.1 };
const OneConn: React.FC = () => {
  const t = useT(), a = st(16), no = t > M.only;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < M.con} tone={t > M.con ? INK : undefined} solid={t > M.con} size={58}>{t > M.con ? "1 connection = 1 database" : "a common mistake"}</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} icon="client" title="one connection" size={46}>
      <Box x={22} y={110} w={250} h={370} tone={INK} col gap={10} size={42} q={pop(t, a + 0.3, 0.45)}><Ico n="client" size={90} sw={2} />client</Box>
      <Wire pts={[[278, 250], [418, 190]]} draw={p(t, M.con, 0.4)} color={K.ok} w={12} arrow />
      <Wire pts={[[278, 340], [418, 400]]} draw={p(t, M.con + 0.3, 0.4)} color={no ? K.bad : GREY} w={10} dashed arrow />
      <Later at={M.con} x={430} y={110} w={430} h={160} tone={DBT} solid mono size={52}><Ico n="db" size={60} color="#fff" sw={2} />appdb</Later>
      <Box x={430} y={320} w={430} h={160} tone={no ? BAD : undefined} dashed={!no} mono size={52} q={1}>{no ? <><Icon n="x" size={60} color={K.bad} sw={3.2} />reportdb</> : "another DB?"}</Box>
    </Panel>
  </>;
};
const ErrS: React.FC = () => {
  const t = useT(), a = st(17), LG = "#ffb0b8";
  return <>
    <Dark y={LOW} h={430} size={30} q={pop(t, a, 0.45)} lines={[{ t: M.q, pr: DB, s: "SELECT * FROM" }, { t: M.q + 0.4, pr: D2, s: "  reportdb.public.sales;" },
      { t: M.no, s: "ERROR:  cross-database references", c: LG }, { t: M.no + 0.1, s: "  are not implemented:", c: LG }, { t: M.no + 0.2, s: "  \"reportdb.public.sales\"", c: LG }]} />
    <Box x={L} y={LOW + 452} w={SAFE} h={230} q={pop(t, a + 0.3, 0.45)} dashed={t < M.no} tone={t > M.no ? BAD : undefined} solid={t > M.no} col gap={4} size={60}>{t > M.no ? <><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Icon n="x" size={70} color="#fff" sw={3.2} />refused</span><span style={{ fontSize: 42, fontWeight: 660, opacity: p(t, M.err, 0.3) }}>cross-database: not implemented</span></> : "from appdb to reportdb?"}</Box>
  </>;
};
const OkS: React.FC = () => {
  const t = useT(), a = st(18);
  return <>
    <Dark y={LOW} h={400} size={30} q={pop(t, a, 0.45)} lines={[{ t: a + 0.1, s: "-- another schema, same database", c: "#7f8b9b" }, { t: M.bi, pr: DB, s: "SELECT count(*)" }, { t: M.bi + 0.3, pr: D2, s: "  FROM billing.invoices;" },
      { t: M.ok - 0.2, s: " count" }, { t: M.ok - 0.15, s: "-------", c: "#7f8b9b" }, { t: M.ok - 0.1, s: "     0", c: "#8fe0bb" }, { t: M.ok - 0.05, s: "(1 row)" }]} />
    <Later at={M.ok} x={L} y={LOW + 420} w={SAFE} h={130} tone={DBT} solid size={54} ghost="does it work?"><Icon n="check" size={68} color="#fff" sw={3.2} />schemas: it works</Later>
    <Later at={M.pv} x={L} y={LOW + 570} w={SAFE} h={112} tone={INK} size={50} ghost="any condition?"><Ico n="lock" size={60} sw={2} />if you have the privileges</Later>
  </>;
};
const FdwS: React.FC = () => {
  const t = useT(), a = st(19), on = t > M.fdw;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < M.fo} tone={t > M.fo ? INK : undefined} solid={t > M.fo} size={56}>{t > M.fo ? <><Ico n="send" size={66} color="#fff" sw={2} />foreign data wrappers</> : "reach another database?"}</Box>
    <Box x={L} y={LOW + 172} w={250} h={240} tone={DBT} mono col gap={6} size={42} q={pop(t, a + 0.2, 0.45)}><Ico n="db" size={66} color={K.ok} sw={2} />appdb</Box>
    <Wire pts={[[296, LOW + 292], [326, LOW + 292]]} draw={p(t, M.fdw, 0.3)} color={K.ink} w={10} arrow />
    <Later at={M.fdw} x={334} y={LOW + 172} w={340} h={240} tone={INK} solid mono col gap={6} size={44} ghost="?"><Ico n="send" size={66} color="#fff" sw={2} />postgres_fdw</Later>
    <Wire pts={[[680, LOW + 292], [710, LOW + 292]]} draw={p(t, M.fdw + 0.3, 0.3)} color={K.ink} w={10} arrow />
    <Box x={718} y={LOW + 172} w={212} h={240} tone={on ? DBT : undefined} dashed={!on} mono col gap={6} size={36} q={pop(t, a + 0.3, 0.45)}><Ico n="db" size={60} color={on ? K.ok : K.faint} sw={2} />reportdb</Box>
    {on ? <Dot a={[160, LOW + 292]} b={[820, LOW + 292]} at={M.fdw} loop={1.4} c={K.ink} s={30} /> : null}
    <Later at={M.show} x={L} y={LOW + 434} w={SAFE} h={248} tone={INK} col gap={6} size={50} ghost="who says so?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Ico n="index" size={64} sw={2} />the docs point here</span><span style={{ fontSize: 40, fontWeight: 650, color: K.sub }}>across databases, use a wrapper</span></Later>
  </>;
};
const Mistake: React.FC = () => {
  const t = useT(); if (t < T.mis - 0.05 || t > T.adv + 0.5) return null;
  const hot = t > M.fdw ? "rep appdb" : t > st(18) && t < M.ok ? "appdb" : t > st(17) ? "" : t > M.con ? "appdb" : "";
  const S: [number, number, React.ReactNode][] = [[16, 17, <OneConn />], [17, 18, <ErrS />], [18, 19, <OkS />], [19, 20, <FdwS />]];
  return <World a={T.mis} b={T.adv} cam={calm(T.mis, l(17), l(18), l(19))} from="right"><Map_ at={ALL} hot={hot} fx={{ conn: M.con, block: M.no, ok: M.ok, fdw: M.fdw }} />{S.map(([a, b, n]) => <Stage key={a} a={a === 16 ? T.mis : st(a)} b={b === 20 ? T.adv + 1 : st(b)}>{n}</Stage>)}</World>;
};

// ===== 6. The docs' advice: separate databases or separate schemas =====
const A = { un: w(20, "లేని") - 0.1, dbs: w(20, "databases") - 0.1, rel: w(20, "ఉన్న") - 0.1, one: w(20, "database") - 0.1, sch: w(20, "schemas") - 0.1 };
const Advice: React.FC = () => {
  const t = useT(), a = T.adv;
  const hot = t > A.sch ? "public billing" : t > A.one ? "appdb" : t > A.dbs ? "appdb rep" : "";
  return (
    <World a={a} b={T.take} cam={calm(a, A.rel)}>
      <Map_ at={ALL} hot={hot} />
      <Panel y={LOW} w={434} h={682} q={p(t, a + 0.1, 0.5)} dashed={t < A.un} icon="x" title="unrelated" size={46} tone={t > A.un ? K.ok : K.ink}>
        <Txt x={26} y={96} size={34} weight={650} color={K.sub} o={p(t, A.un, 0.3)}>projects</Txt>
        {["project A", "project B"].map((n, i) => <Later key={n} at={A.dbs + i * 0.25} x={22} y={160 + i * 250} w={382} h={230} tone={DBT} solid col gap={6} size={42} ghost="?"><Ico n="db" size={74} color="#fff" sw={2} />database<span style={{ fontSize: 31, fontWeight: 650 }}>{n}</span></Later>)}
      </Panel>
      <Panel x={L + 456} y={LOW} w={434} h={682} q={p(t, a + 0.25, 0.5)} dashed={t < A.rel} icon="check" title="related" size={46} tone={t > A.rel ? K.ink : K.ink}>
        <Txt x={26} y={96} size={34} weight={650} color={K.sub} o={p(t, A.rel, 0.3)}>projects</Txt>
        <Later at={A.one} x={22} y={160} w={382} h={480} tone={DBT} size={42} ghost="?" style={{ alignItems: "flex-start", paddingTop: 20 }}><Ico n="db" size={52} color={K.ok} sw={2} />one database</Later>
        {["schema A", "schema B"].map((n, i) => <Later key={n} at={A.sch + i * 0.25} x={50} y={260 + i * 186} w={326} h={164} tone={INK} solid col gap={4} size={40} ghost="?"><Ico n="index" size={56} color="#fff" sw={2} />{n}</Later>)}
      </Panel>
    </World>
  );
};

// ===== 7. DBA takeaway: one WAL, cluster-wide physical backup =====
const Y6 = { wal: w(21, "WAL") - 0.1, sh: w(21, "share") - 0.1, ph: w(21, "physical") - 0.1, cov: w(21, "cover") - 0.1 };
const Take: React.FC = () => {
  const t = useT(), a = T.take;
  return (
    <World a={a} b={T.recap} cam={calm(a, Y6.wal, Y6.ph)} from="right">
      <Map_ at={ALL} hot={t > Y6.cov ? "appdb rep defs" : ""} fx={{ wal: Y6.wal, backup: Y6.ph }} />
      <Panel y={LOW} h={330} q={p(t, a + 0.1, 0.5)} icon="db" title="all databases in the cluster" size={44}>
        {["appdb", "reportdb", "postgres"].map((n, i) => <Box key={n} x={22 + i * 286} y={96} w={270} h={100} tone={DBT} mono size={38} q={pop(t, a + 0.3 + i * 0.12, 0.4)}>{n}</Box>)}
        {[0, 1, 2].map((i) => <Wire key={i} pts={[[157 + i * 286, 200], [157 + i * 286, 230]]} draw={p(t, Y6.wal, 0.3)} color={K.wal} w={9} arrow />)}
        {t > Y6.sh ? [0, 1, 2].map((i) => <Dot key={i} a={[157 + i * 286, 196]} b={[157 + i * 286, 236]} at={Y6.sh} loop={0.8} off={i * 0.3} c={K.wal} s={24} />) : null}
        <Later at={Y6.wal} x={22} y={238} w={842} h={70} r={22} tone={CLU} solid size={40} ghost="?"><Ico n="log" size={46} color="#fff" sw={2} />one WAL</Later>
      </Panel>
      <Later at={Y6.ph} x={L} y={LOW + 352} w={SAFE} h={150} tone={INK} solid size={58} ghost="so a backup?"><Ico n="copy" size={70} color="#fff" sw={2} />physical backup</Later>
      <Later at={Y6.cov} x={L} y={LOW + 522} w={SAFE} h={160} tone={CLU} size={56} ghost="covers what?"><Ico n="folder" size={68} color={K.wal} sw={2} />= the whole cluster</Later>
    </World>
  );
};

// ===== 8. Recap =====
const REC: [string, string, string, number, string, typeof CLU][] = [["folder", "cluster", "= the data", w(22, "cluster"), "clu", CLU], ["flag", "instance", "= runs it", w(22, "instance"), "inst", INST], ["db", "databases", "= isolated", w(22, "Databases"), "appdb rep defs", DBT], ["index", "schemas", "= namespaces", w(22, "schemas"), "public billing", INK]];
const Recap: React.FC = () => {
  const t = useT(); let hot = ""; REC.forEach((r) => { if (t > r[3] - 0.1) hot = r[4]; });
  return (
    <World a={T.recap} b={T.outro} cam={calm(T.recap, REC[1][3], REC[3][3])}>
      <Map_ at={ALL} hot={hot} />
      {REC.map(([ic, a, b, at, , tone], i) => { const h = t > at - 0.1; return <Box key={a} x={L} y={LOW + 8 + i * 170} w={SAFE} h={156} r={30} q={pop(t, T.recap + 0.1 + i * 0.08, 0.35)} dashed={!h} tone={h ? tone : undefined} size={56} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><Ico n={ic} size={64} color={!h ? K.faint : tone.c} sw={2.1} />{h ? a : "?"}<span style={{ marginLeft: "auto", fontSize: 50, fontWeight: 680, color: K.ink }}>{h ? b : ""}</span></Box>; })}
    </World>
  );
};

// ===== 9. Closing card =====
const O = { pg: w(23, "PostgreSQL"), dt: w(23, "data"), dr: w(23, "directory"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.dr)} next={7} title={[{ s: "Inside the data", at: O.dt }, { s: "directory (PGDATA)", at: O.dr }]} size={84} parts={[["db", "PostgreSQL", O.pg], ["folder", "data dir", O.dt], ["disk", "PGDATA", O.dr]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1000 }, c(H.cf - 0.3, 860, 1300, 0.8), c(T.title, 880, 1480), c(w(1, "layers") - 0.4, 880, 1400, 0.6),
  c(B.clu - 0.3, 880, 920, 0.6), c(B.dbs - 0.3, 860, 1300, 0.6), c(B.init - 0.3, 400, 930, 0.6), c(B.pg - 0.3, 880, 1400, 0.6), c(B.inst - 0.3, 860, 360, 0.6), c(B.shm - 0.3, 860, 1440, 0.6),
  c(B.many - 0.3, 880, 1200, 0.6), c(B.app - 0.3, 880, 1150, 0.6), c(B.pgd - 0.3, 880, 1080, 0.6), c(B.t0 - 0.3, 880, 1420, 0.6), c(B.roles - 0.3, 860, 1060, 0.6), c(B.share - 0.3, 880, 1470, 0.6),
  c(B.sch - 0.3, 860, 1100, 0.6), c(B.fn - 0.3, 880, 1400, 0.6), c(B.h1 - 0.3, 880, 920, 0.6), c(B.h4 - 0.3, 880, 1440, 0.6), c(B.ins - 0.3, 860, 1180, 0.6), c(B.cmd - 0.3, 880, 1420, 0.6),
  c(Q.sel - 0.4, 820, 420, 0.6), c(Q.rows - 0.3, 300, 1150, 0.6), c(Q.app - 0.3, 860, 1400, 0.6), c(Q.dn - 0.4, 820, 420, 0.6), c(Q.pub - 0.3, 860, 1130, 0.6), c(Q.def - 0.3, 880, 1400, 0.6),
  c(M.con - 0.3, 860, 920, 0.6), c(M.only - 0.3, 860, 1400, 0.6), c(M.no - 0.4, 860, 1400, 0.6, true), c(M.ok - 0.3, 860, 1330, 0.6), c(M.fdw - 0.3, 600, 1140, 0.6), c(M.show - 0.3, 860, 1400, 0.6),
  c(A.dbs - 0.3, 400, 1150, 0.6), c(A.sch - 0.3, 860, 1250, 0.6), c(Y6.wal - 0.3, 860, 1150, 0.6), c(Y6.cov - 0.3, 880, 1440, 0.6),
  c(REC[0][3] - 0.2, 880, 930, 0.5), c(REC[3][3] - 0.2, 880, 1440, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "Don't confuse these" }, { t: T.board, name: "The database cluster" }, { t: st(4) - 0.1, name: "The instance" }, { t: st(6) - 0.1, name: "Databases" }, { t: st(8) - 0.1, name: "Global objects" },
  { t: st(9) - 0.1, name: "Schemas" }, { t: st(11) - 0.1, name: "One word, two meanings" }, { t: T.term, name: "Check a real server" }, { t: T.mis, name: "Mistake: cross-database query" },
  { t: T.adv, name: "Databases or schemas?" }, { t: T.take, name: "DBA takeaway" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 17, 18, 19].map(st), T.term, T.mis, T.adv, T.take, T.recap, T.outro), ...typingSfx(termPages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", H.db, H.sc, B.clu, B.srv, B.dbs, B.init, B.pg, B.pm, B.pr, B.shm, B.many, B.app, B.pgd, B.t1, B.t0, B.roles, B.ts, B.nm, B.sch, B.tab, B.vw, B.fn, B.h1, B.h2, B.h3, B.h4, Q.rows, Q.defs, Q.demo, Q.pub, M.con, M.ok, M.fdw, A.dbs, A.sch, Y6.wal, Y6.ph, ...REC.map((r) => r[3]), O.pg, O.dt, O.dr),
  ...at("land", H.cf, B.cmd, M.only, M.no), ...at("chime", B.one, Q.def, M.pv, Y6.cov, w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 6, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep006: React.FC = () => (
  <StudioFull ep={6} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><TermScene /><Mistake /><Advice /><Take /><Recap /><Outro />
  </StudioFull>
);
