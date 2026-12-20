// Telugu Episode 7: inside the data directory (PGDATA). Full-screen layout without subtitles (full.tsx).
// One map of PGDATA stays at the top: the folder bar (path, mode) and a 3 x 3 grid of what lives inside. It fills up
// entry by entry, then shows the pid file gone, WAL growing, and the files you must never delete by hand.
// Green = per-database data (base, table files). Blue = cluster-wide (global, pg_xact, pg_tblspc, PG_VERSION).
// Orange = WAL. Ink = config files, the lock file and commands. Red = mistakes.
import React from "react";
import words from "../../../youtube/ep007/words.json";
import { Abs, CurKey, Ico, Icon, K, MONO, Meta, SANS, Sfx, Te, Term, TermPage, Txt, Wire, WordT, World, clickSfx, clock, mix, p, pop, typingSfx, useT } from "./kit";
import { L, LOW, Panel, Pill, SAFE, StudioFull, TOP, WIDE } from "./full";
import { BAD, Box, Closing, DATA as CW, Dark, Dot, GREY, INK, Later, PROC as DBT, Stage, TitlePage, WAL as WT, calm } from "./parts";

const W = words as WordT[][];
const { l, w } = clock(W);
export const END = W[23][W[23].length - 1].t + 2.6;
const T = { title: l(1) - 0.1, board: l(2) - 0.25, term: l(14) - 0.25, mis: l(19) - 0.25, recap: l(22) - 0.25, outro: l(23) - 0.25 };
const st = (i: number) => l(i) - 0.1;
const LG = "#8fe0bb", DIM = "#7f8b9b";

// ===== 1. Hook: a closed folder full of question marks =====
const H = { in: w(0, "లోపల"), what: w(0, "ఏముందో"), seen: w(0, "చూశారా") };
const Hook: React.FC = () => {
  const t = useT(), open = t > H.seen - 0.1;
  const N = ["base", "global", "pg_wal", "pg_xact", "PG_VERSION", ".conf"];
  return (
    <World a={0} b={T.title} cam={calm(-0.3, 2.2)} from="none">
      <Te x={L} y={TOP - 30} size={128} weight={800} color={t > 0.1 ? K.ink : "#b4bac4"}><span style={{ fontFamily: MONO }}>PGDATA</span></Te>
      <Te x={L} y={TOP + 150} size={118} weight={800} color={t > H.in - 0.05 ? K.ink : "#b4bac4"}>లోపల <span style={{ color: t > H.what - 0.05 ? K.wal : "#b4bac4" }}>ఏముంది?</span></Te>
      <Abs x={L} y={862} w={SAFE} h={640} style={{ borderRadius: 42, border: `5px solid ${K.ink}`, background: "#fff", opacity: Math.min(1, p(t, 0.05, 0.3) * 2) }}>
        <div style={{ position: "absolute", left: 28, top: 18, display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontSize: 46, fontWeight: 700, color: K.ink }}><Ico n="folder" size={58} sw={2.1} />PGDATA/</div>
      </Abs>
      {N.map((n, i) => { const x = L + 26 + (i % 2) * 426, y = 962 + Math.floor(i / 2) * 176, at = H.seen - 0.1 + i * 0.12;
        return <Box key={n} x={x} y={y} w={412} h={160} r={28} dashed={t < at} tone={t > at ? (i < 1 ? DBT : i === 2 ? WT : i === 5 ? INK : CW) : undefined} mono size={t > at ? 42 : 60} q={open ? mix(0.7, 1, pop(t, at, 0.4)) : pop(t, 0.3 + i * 0.12, 0.4)}>{t > at ? n : "?"}</Box>; })}
    </World>
  );
};

// ===== 2. Title =====
const Title: React.FC = () => {
  const t = useT(), d = w(1, "directory");
  const C: [string, string, typeof DBT][] = [["folder", "PGDATA", INK], ["file", "files", DBT], ["lock", "safety", BAD]];
  return (
    <TitlePage a={T.title} b={T.board} cam={calm(T.title, w(1, "series"), d)} ep={7} phase="FOUNDATIONS" title={["Inside the", "data directory"]} size={116} at={w(1, "PostgreSQL")} ruleAt={w(1, "series")}>
      {C.map(([ic, n, tone], i) => <Later key={n} at={d + i * 0.3} x={84 + i * 284} y={1050} w={268} h={400} col gap={18} size={48} tone={tone} q={pop(t, w(1, "episode") + i * 0.1, 0.4)} ghost={String(i + 1)}><Ico n={ic} size={110} color={tone.c} sw={2} />{n}</Later>)}
    </TitlePage>
  );
};

// ===== the PGDATA map (top zone, screen pixels) =====
type Id = "base" | "global" | "wal" | "tbl" | "xact" | "ver" | "pid" | "conf" | "auto";
const GRID: [Id, string, string, string, typeof DBT][] = [
  ["base", "base", "databases", "db", DBT], ["global", "global", "cluster-wide", "index", CW], ["wal", "pg_wal", "WAL files", "log", WT],
  ["tbl", "pg_tblspc", "tablespace links", "link", CW], ["xact", "pg_xact", "commit status", "check", CW], ["ver", "PG_VERSION", "major version", "flag", CW],
  ["pid", "postmaster.pid", "lock file", "lock", INK], ["conf", "*.conf", "config files", "file", INK], ["auto", "auto.conf", "ALTER SYSTEM", "pen", INK],
];
type MapAt = { dir: number; path: number } & Record<Id, number>;
type Fx = { pidGone?: number; grow?: number; bad?: number; mode?: number };
const Map_: React.FC<{ at: MapAt; hot?: string; fx?: Fx }> = ({ at, hot = "", fx = {} }) => {
  const t = useT(), up = (x: number) => t > x, on_ = (x?: number) => x !== undefined && t > x, H_ = (id: string) => hot.split(" ").includes(id);
  const q = (x: number) => (up(x) ? mix(0.6, 1, pop(t, x, 0.45)) : 1);
  const mode = on_(fx.mode);
  return <>
    <Later at={at.dir} x={L} y={TOP} w={WIDE} h={96} r={28} size={46} mono tone={INK} solid={H_("dir")} q={q(at.dir)} ghost="which folder?" style={{ justifyContent: "flex-start", padding: "0 26px", gap: 16 }}>
      <Ico n="folder" size={54} color={H_("dir") ? "#fff" : K.ink} sw={2.1} />PGDATA
      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, fontSize: 31, fontWeight: 650, opacity: mode ? 1 : p(t, at.path, 0.3), color: mode ? K.ok : H_("dir") ? "#fff" : K.sub }}>
        {mode ? <><Ico n="lock" size={36} color={K.ok} sw={2.3} />mode 0700 · owner only</> : up(at.path) ? "/var/lib/postgresql/16/main" : ""}</span>
    </Later>
    {GRID.map(([id, name, sub, ic, tone], i) => {
      const x = L + (i % 3) * 339, y = 418 + Math.floor(i / 3) * 140, gone = id === "pid" && on_(fx.pidGone), grow = id === "wal" && on_(fx.grow), bad = on_(fx.bad) && (id === "base" || id === "wal" || id === "xact");
      const tn = bad ? BAD : grow ? BAD : tone, h = H_(id) || bad;
      if (gone) return <Box key={id} x={x} y={y} w={322} h={124} r={24} dashed col gap={2} size={34} mono q={1} style={{ border: `4px dashed ${K.bad}`, color: K.bad }}><span style={{ textDecoration: "line-through" }}>{name}</span><span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650 }}>not running: no file</span></Box>;
      return <Later key={id} at={at[id]} x={x} y={y} w={322} h={124} r={24} tone={tn} solid={h} col gap={2} size={name.length > 12 ? 30 : 34} mono q={q(at[id])} ghost="?">
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}><Ico n={grow ? "grow" : ic} size={36} color={h ? "#fff" : tn.c} sw={2.2} />{name}</span>
        <span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650, color: h ? "#fff" : K.ink, opacity: 0.85 }}>{grow ? "keeps growing?" : sub}</span>
      </Later>;
    })}
  </>;
};
const ALL: MapAt = { dir: 0, path: 0, base: 0, global: 0, wal: 0, tbl: 0, xact: 0, ver: 0, pid: 0, conf: 0, auto: 0 };

// ===== 3. Board: what PGDATA is, where it is, a fresh cluster, entry by entry =====
const B = {
  pg: w(2, "PGDATA") - 0.1, dir: w(2, "directory") - 0.1, init: w(2, "initdb") - 0.1, dbs: w(2, "databases") - 0.1,
  env: w(3, "environment") - 0.1, D: w(3, "d") - 0.3, vw: w(3, "వాడొచ్చు") - 0.1,
  show: w(4, "SHOW") - 0.4, lib: w(4, "varlib") - 0.1,
  cf: w(5, "config_file") - 0.4, etc: w(5, "etc") - 0.1, out: w(5, "బయట") - 0.1,
  ls: w(6, "ls") - 0.4, n22: w(6, "22") - 0.1,
  base: w(7, "base") - 0.1, sub: w(7, "subdirectory") - 0.1, oid: w(7, "OID") - 0.1,
  glob: w(8, "global") - 0.1, cl: w(8, "cluster") - 0.1, pgd: w(8, "pg_database") - 0.1,
  wal: w(9, "pg_wal") - 0.1, wlog: w(9, "log") - 0.1,
  tbl: w(10, "pg_tblspc") - 0.1, sym: w(10, "symbolic") - 0.1,
  xact: w(11, "pg_xact") - 0.1, com: w(11, "commit") - 0.1,
  ver: w(12, "PG_VERSION") - 0.1, maj: w(12, "major") - 0.1, pid: w(12, "postmaster.pid") - 0.1, lock: w(12, "lock") - 0.1, stop: w(12, "ఆగితే") - 0.1, never: w(12, "కాలేదు") - 0.1,
  conf: w(13, "config") - 0.1, alt: w(13, "ALTER") - 0.1, auto: w(13, "postgresql.auto.conf") - 0.1,
};
const BOARD: MapAt = { dir: B.pg, path: B.lib, base: B.base, global: B.glob, wal: B.wal, tbl: B.tbl, xact: B.xact, ver: B.ver, pid: B.pid, conf: B.conf, auto: B.auto };
const PS = "postgres=# ";
const WhatS: React.FC = () => {
  const t = useT(), a = T.board + 0.1;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.dir} tone={t > B.dir ? INK : undefined} solid={t > B.dir} size={58}>{t > B.dir ? <><Ico n="folder" size={70} color="#fff" sw={2} /><span style={{ fontFamily: MONO }}>PGDATA</span>= data directory</> : "what is PGDATA?"}</Box>
    <Later at={B.init} x={L} y={LOW + 172} w={420} h={190} tone={INK} solid mono size={58} col gap={4} ghost="made by?"><span>initdb</span><span style={{ fontFamily: SANS, fontSize: 36, fontWeight: 650 }}>creates it</span></Later>
    <Wire pts={[[466, LOW + 267], [500, LOW + 267]]} draw={p(t, B.init + 0.3, 0.3)} color={K.ink} w={11} arrow />
    <Box x={510} y={LOW + 172} w={420} h={190} q={pop(t, a + 0.2, 0.45)} tone={INK} col gap={4} size={48}><Ico n="folder" size={64} sw={2} />one cluster</Box>
    <Panel y={LOW + 384} h={298} q={p(t, a + 0.3, 0.5)} dashed={t < B.dbs} icon="db" title={t > B.dbs ? "database files: here by default" : "what is inside?"} size={44} tone={t > B.dbs ? K.ok : K.ink}>
      {Array.from({ length: 4 }, (_, i) => <Later key={i} at={B.dbs + i * 0.15} x={22 + i * 212} y={100} w={196} h={170} tone={DBT} size={40} col gap={4} ghost="?"><Ico n="db" size={64} color={K.ok} sw={2} />DB</Later>)}
    </Panel>
  </>;
};
const VarS: React.FC = () => {
  const t = useT(), a = st(3);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < B.env} tone={t > B.env ? INK : undefined} solid={t > B.env} size={48}>{t > B.env ? <><Ico n="pen" size={62} color="#fff" sw={2} />the name: an environment variable</> : "where does the name come from?"}</Box>
    <Later at={B.D} x={L} y={LOW + 172} w={420} h={250} tone={INK} mono col gap={6} size={56} ghost="option?">initdb -D<span style={{ fontFamily: SANS, fontSize: 36, fontWeight: 650, color: K.sub }}>command option</span></Later>
    <Txt x={468} y={LOW + 262} size={44} weight={760} color={K.sub} o={p(t, B.D + 0.2, 0.3)}>or</Txt>
    <Later at={B.D + 0.4} x={530} y={LOW + 172} w={400} h={250} tone={INK} solid mono col gap={6} size={56} ghost="?">$PGDATA<span style={{ fontFamily: SANS, fontSize: 36, fontWeight: 650 }}>variable</span></Later>
    <Later at={B.vw} x={L} y={LOW + 444} w={SAFE} h={238} tone={INK} col gap={8} size={52} ghost="same result?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Ico n="folder" size={66} sw={2} />both name the</span><span>data directory</span></Later>
  </>;
};
const ShowS: React.FC = () => {
  const t = useT(), a = st(4);
  return <>
    <Dark y={LOW} h={300} size={31} q={pop(t, a, 0.45)} lines={[{ t: B.show, pr: PS, s: "SHOW data_directory;" }, { t: B.show + 0.9, s: "       data_directory" }, { t: B.show + 0.95, s: "-----------------------------", c: DIM }, { t: B.show + 1, s: " /var/lib/postgresql/16/main", c: LG }]} />
    <Later at={B.lib} x={L} y={LOW + 322} w={SAFE} h={200} tone={DBT} col gap={4} size={50} ghost="where?"><span style={{ display: "flex", alignItems: "center", gap: 16 }}><Ico n="folder" size={60} color={K.ok} sw={2} />data: under <span style={{ fontFamily: MONO }}>/var/lib</span></span><span style={{ fontSize: 36, fontWeight: 650, color: K.ink }}>this is PGDATA</span></Later>
    <Box x={L} y={LOW + 544} w={SAFE} h={138} q={pop(t, a + 0.4, 0.45)} tone={INK} size={44}><Ico n="cpu" size={54} sw={2} />Ubuntu test server, PostgreSQL 16</Box>
  </>;
};
const ConfS: React.FC = () => {
  const t = useT(), a = st(5);
  return <>
    <Dark y={LOW} h={300} size={31} q={pop(t, a, 0.45)} lines={[{ t: B.cf, pr: PS, s: "SHOW config_file;" }, { t: B.cf + 0.9, s: "               config_file" }, { t: B.cf + 0.95, s: "-----------------------------------------", c: DIM }, { t: B.cf + 1, s: " /etc/postgresql/16/main/postgresql.conf", c: "#ffd2a8" }]} />
    <Box x={L} y={LOW + 322} w={434} h={360} q={pop(t, a + 0.2, 0.45)} tone={DBT} col gap={10} size={44}><Ico n="folder" size={80} color={K.ok} sw={2} /><span style={{ fontFamily: MONO }}>/var/lib</span><span style={{ fontSize: 36, fontWeight: 650, color: K.ink }}>data (PGDATA)</span></Box>
    <Later at={B.etc} x={L + 456} y={LOW + 322} w={434} h={360} tone={WT} col gap={10} size={44} ghost="config?"><Ico n="file" size={80} color={K.wal} sw={2} /><span style={{ fontFamily: MONO }}>/etc</span><span style={{ fontSize: 36, fontWeight: 650, color: K.ink, opacity: p(t, B.out, 0.3) }}>config: outside</span></Later>
  </>;
};
const LS = ["PG_VERSION     pg_serial", "base           pg_snapshots", "global         pg_stat", "pg_commit_ts   pg_stat_tmp", "pg_dynshmem    pg_subtrans", "pg_hba.conf    pg_tblspc", "pg_ident.conf  pg_twophase", "pg_logical     pg_wal", "pg_multixact   pg_xact", "pg_notify      postgresql.auto.conf", "pg_replslot    postgresql.conf"];
const LsS: React.FC = () => {
  const t = useT(), a = st(6);
  return <>
    <Dark y={LOW} h={556} size={27} q={pop(t, a, 0.45)} lines={[{ t: a + 0.2, s: "-- fresh cluster, made with initdb", c: DIM }, { t: B.ls, pr: "$ ", s: "ls $PGDATA" }, ...LS.map((s, i) => ({ t: B.ls + 0.7 + i * 0.06, s }))]} />
    <Later at={B.n22} x={L} y={LOW + 576} w={SAFE} h={106} tone={INK} solid size={50} ghost="how many?"><span style={{ fontFamily: MONO }}>22</span>entries</Later>
  </>;
};
const BaseS: React.FC = () => {
  const t = useT(), a = st(7);
  const R: [string, string][] = [["1", "template1"], ["4", "template0"], ["5", "postgres"], ["16384", "appdb"]];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={DBT} solid size={52}><Ico n="db" size={66} color="#fff" sw={2} /><span style={{ fontFamily: MONO }}>base/</span>one folder per database</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} icon="folder" title="ls base" size={44} tone={K.ok} right={<Pill s="name = database OID" bg={K.ok} size={32} show={pop(t, B.oid, 0.4)} />}>
      {R.map(([n, db], i) => <Later key={n} at={B.sub + i * 0.2} x={22 + i * 212} y={104} w={196} h={370} tone={DBT} col gap={12} size={44} mono ghost="?"><Ico n="folder" size={70} color={K.ok} sw={2} />{n}<span style={{ fontFamily: SANS, fontSize: 31, fontWeight: 650, color: K.ink, opacity: p(t, B.oid, 0.3), transform: "rotate(-0deg)" }}>{db}</span></Later>)}
    </Panel>
  </>;
};
const GlobalS: React.FC = () => {
  const t = useT(), a = st(8);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={CW} solid size={58}><Ico n="index" size={66} color="#fff" sw={2} /><span style={{ fontFamily: MONO }}>global/</span></Box>
    <Later at={B.cl} x={L} y={LOW + 172} w={SAFE} h={220} tone={CW} col gap={8} size={54} ghost="what kind?"><span>tables of the whole cluster</span><span style={{ fontSize: 38, fontWeight: 650, color: K.ink }}>not of one database</span></Later>
    <Later at={B.pgd} x={L} y={LOW + 414} w={SAFE} h={268} tone={CW} solid mono col gap={6} size={76} ghost="for example?"><span style={{ fontFamily: SANS, fontSize: 38, fontWeight: 650 }}>for example</span>pg_database</Later>
  </>;
};
const WalS: React.FC = () => {
  const t = useT(), a = st(9);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={WT} solid size={58}><Ico n="log" size={66} color="#fff" sw={2} /><span style={{ fontFamily: MONO }}>pg_wal/</span>write-ahead log</Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} icon="folder" title="ls pg_wal (fresh cluster)" size={42} tone={K.wal}>
      <Later at={B.wlog - 0.2} x={22} y={110} w={842} h={170} tone={WT} solid mono col gap={2} size={44} ghost="?">000000010000000000000001<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650 }}>a WAL segment file</span></Later>
      <Later at={B.wlog + 0.3} x={22} y={300} w={842} h={170} tone={WT} mono col gap={2} size={44} ghost="?">archive_status<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, color: K.ink }}>a folder</span></Later>
    </Panel>
  </>;
};
const TblS: React.FC = () => {
  const t = useT(), a = st(10), on = t > B.sym;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={CW} solid size={58}><Ico n="link" size={66} color="#fff" sw={2} /><span style={{ fontFamily: MONO }}>pg_tblspc/</span></Box>
    <Box x={L} y={LOW + 172} w={300} h={300} q={pop(t, a + 0.2, 0.45)} tone={CW} mono col gap={10} size={40}><Ico n="folder" size={80} color={K.page} sw={2} />pg_tblspc</Box>
    <Wire pts={[[346, LOW + 322], [600, LOW + 322]]} draw={p(t, B.sym, 0.4)} color={K.page} w={10} dashed arrow />
    <Txt x={392} y={LOW + 250} size={34} weight={720} color={K.page} o={p(t, B.sym, 0.3)}>symlink</Txt>
    {on ? <Dot a={[346, LOW + 322]} b={[600, LOW + 322]} at={B.sym} loop={1.2} c={K.page} s={28} /> : null}
    <Box x={610} y={LOW + 172} w={320} h={300} tone={on ? CW : undefined} dashed={!on} col gap={10} size={40} q={pop(t, a + 0.3, 0.45)}><Ico n="disk" size={80} color={on ? K.page : K.faint} sw={2} />tablespace</Box>
    <Later at={B.sym + 0.3} x={L} y={LOW + 494} w={SAFE} h={188} tone={CW} col gap={4} size={50} ghost="what is inside?"><span>symbolic links</span><span style={{ fontSize: 38, fontWeight: 650, color: K.ink }}>to tablespaces, which can live elsewhere</span></Later>
  </>;
};
const XactS: React.FC = () => {
  const t = useT(), a = st(11);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} tone={CW} solid size={58}><Ico n="check" size={66} color="#fff" sw={2.4} /><span style={{ fontFamily: MONO }}>pg_xact/</span></Box>
    <Panel y={LOW + 172} h={510} q={p(t, a + 0.15, 0.5)} icon="index" title="transaction commit status" size={44} tone={K.page}>
      {["transaction A", "transaction B"].map((n, i) => <React.Fragment key={n}>
        <Box x={22} y={110 + i * 190} w={420} h={170} tone={INK} size={42} q={pop(t, a + 0.3 + i * 0.2, 0.45)}>{n}</Box>
        <Wire pts={[[448, 195 + i * 190], [488, 195 + i * 190]]} draw={p(t, B.com + i * 0.3, 0.3)} color={K.page} w={9} arrow />
        <Later at={B.com + i * 0.3} x={496} y={110 + i * 190} w={368} h={170} tone={i ? BAD : DBT} solid size={42} ghost="?"><Icon n={i ? "x" : "check"} size={50} color="#fff" sw={3.2} />{i ? "not committed" : "committed"}</Later>
      </React.Fragment>)}
    </Panel>
  </>;
};
const VerS: React.FC = () => {
  const t = useT(), a = st(12), gone = t > B.stop;
  return <>
    <Panel y={LOW} w={434} h={682} q={p(t, a, 0.5)} icon="flag" title="PG_VERSION" size={42} tone={K.page}>
      <Later at={B.maj} x={22} y={110} w={382} h={360} tone={CW} solid mono col gap={0} size={170} ghost="?">16<span style={{ fontFamily: SANS, fontSize: 36, fontWeight: 650 }}>major version</span></Later>
      <Txt x={30} y={500} size={31} weight={650} color={K.sub} o={p(t, B.maj + 0.3, 0.3)}>cat PG_VERSION</Txt>
    </Panel>
    <Panel x={L + 456} y={LOW} w={434} h={682} q={p(t, a + 0.15, 0.5)} dashed={t < B.pid} icon="lock" title=".pid" size={42}>
      <Later at={B.lock} x={22} y={110} w={382} h={170} tone={INK} solid col gap={2} size={42} ghost="?">lock file<span style={{ fontFamily: MONO, fontSize: 31 }}>postmaster.pid</span></Later>
      <Later at={B.stop} x={22} y={300} w={382} h={150} tone={BAD} col gap={2} size={40} ghost="when?"><span style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon n="x" size={44} color={K.bad} sw={3.2} />server stopped</span><span style={{ fontSize: 31, fontWeight: 650, color: K.ink }}>file is gone</span></Later>
      <Later at={B.never} x={22} y={470} w={382} h={180} tone={gone ? INK : undefined} col gap={2} size={38} ghost="in our list?"><span>our fresh cluster:</span><span style={{ fontSize: 34, fontWeight: 650, color: K.sub }}>never started, so no file</span></Later>
    </Panel>
  </>;
};
const ConfS2: React.FC = () => {
  const t = useT(), a = st(13);
  const R = ["postgresql.conf", "pg_hba.conf", "pg_ident.conf"];
  return <>
    <Box x={L} y={LOW} w={SAFE} h={130} q={pop(t, a, 0.45)} tone={INK} size={52}><Ico n="file" size={60} sw={2} />config files: usually here too</Box>
    {R.map((n, i) => <Later key={n} at={B.conf + i * 0.15} x={L} y={LOW + 150 + i * 116} w={SAFE} h={100} tone={INK} mono size={44} ghost="?" style={{ justifyContent: "flex-start", padding: "0 30px", gap: 18 }}><Ico n="file" size={50} sw={2} />{n}</Later>)}
    <Later at={B.alt} x={L} y={LOW + 506} w={330} h={176} tone={INK} solid mono col gap={0} size={42} ghost="?">ALTER<span>SYSTEM</span></Later>
    <Wire pts={[[376, LOW + 594], [414, LOW + 594]]} draw={p(t, B.auto, 0.3)} color={K.ink} w={10} arrow />
    <Later at={B.auto} x={422} y={LOW + 506} w={508} h={176} tone={INK} mono col gap={2} size={38} ghost="stored where?">postgresql.<span>auto.conf</span></Later>
  </>;
};
const Board: React.FC = () => {
  const t = useT(); if (t < T.board - 0.05 || t > T.term + 0.5) return null;
  const hot = t < st(4) ? (t > B.pg ? "dir" : "") : t < st(6) ? (t > B.lib ? "dir" : "") : t < st(7) ? "" : t < st(8) ? "base" : t < st(9) ? "global" : t < st(10) ? "wal" : t < st(11) ? "tbl" : t < st(12) ? "xact" : t < st(13) ? (t > B.pid ? "pid" : "ver") : (t > B.auto ? "auto" : "conf");
  const S: [number, number, React.ReactNode][] = [[2, 3, <WhatS />], [3, 4, <VarS />], [4, 5, <ShowS />], [5, 6, <ConfS />], [6, 7, <LsS />], [7, 8, <BaseS />], [8, 9, <GlobalS />], [9, 10, <WalS />], [10, 11, <TblS />], [11, 12, <XactS />], [12, 13, <VerS />], [13, 14, <ConfS2 />]];
  return <World a={T.board} b={T.term} cam={calm(T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(l))}><Map_ at={BOARD} hot={hot} fx={{ pidGone: B.never }} />{S.map(([a, b, n]) => <Stage key={a} a={a === 2 ? T.board : st(a)} b={b === 14 ? T.term + 1 : st(b)}>{n}</Stage>)}</World>;
};

// ===== 4. A real table's files: local PostgreSQL 16 test server (2026-12-21, youtube/ep007/terminal.txt) =====
const DB = "appdb=# ", D2 = "appdb-# ";
const Q = { oid: w(14, "OID") - 0.1, num: w(14, "16384") - 0.1, fp: w(15, "pg_relation_filepath") - 0.6, base: w(15, "base") - 0.1, aoid: w(15, "OID") - 0.1, fnum: w(15, "number") - 0.3,
  vac: w(16, "VACUUM") - 0.1, ls: w(16, "ls") - 0.3, main: w(16, "Main") - 0.1, fsm: w(16, "free") - 0.1, vm: w(16, "visibility") - 0.1,
  gb: w(17, "gigabyte", 0) - 0.1, seg: w(17, "segments") - 0.1, d1: w(17, "1", 2) - 0.1, d2: w(17, "2") - 0.1,
  care: w(18, "జాగ్రత్త") - 0.1, node: w(18, "filenode") - 0.1, notoid: w(18, "కాకపోవచ్చు") - 0.1, tr: w(18, "TRUNCATE") - 0.3, same: w(18, "అదే") - 0.1, chg: w(18, "మారింది") - 0.1, re: w(18, "REINDEX") - 0.1 };
const termPages: TermPage[] = [
  { from: T.term, to: st(15), lines: [{ t: T.term + 0.4, pr: DB, s: "SELECT oid FROM pg_database", cps: 26 }, { t: T.term + 1.6, pr: D2, s: "  WHERE datname = 'appdb';", cps: 26 },
    { t: Q.oid - 0.2, k: "out", s: "  oid" }, { t: Q.oid - 0.15, k: "out", s: "-------" }, { t: Q.oid - 0.1, k: "out", s: " 16384" }, { t: Q.oid - 0.05, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.num, line: 4, col: 1, len: 5, color: K.ok }] },
  { from: st(15), to: st(18), lines: [{ t: Q.fp, pr: DB, s: "SELECT pg_relation_filepath(", cps: 24 }, { t: Q.fp + 1.1, pr: D2, s: "  'orders');", cps: 20 },
    { t: Q.base - 0.3, k: "out", s: " pg_relation_filepath" }, { t: Q.base - 0.25, k: "out", s: "----------------------" }, { t: Q.base - 0.2, k: "out", s: " base/16384/16385" }, { t: Q.base - 0.15, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.base, line: 4, col: 1, len: 4, color: K.ok }, { t: Q.aoid, line: 4, col: 6, len: 5, color: K.ok }, { t: Q.fnum, line: 4, col: 12, len: 5, color: K.ink }] },
  { from: st(18), to: 999, lines: [{ t: Q.tr, pr: DB, s: "TRUNCATE orders;", cps: 20 }, { t: Q.tr + 0.8, k: "out", s: "TRUNCATE TABLE" }, { t: Q.tr + 1.0, pr: DB, s: "SELECT oid, relfilenode FROM pg_class", cps: 34 }, { t: Q.tr + 2.2, pr: D2, s: "  WHERE relname = 'orders';", cps: 30 },
    { t: Q.same - 0.4, k: "out", s: "  oid  | relfilenode" }, { t: Q.same - 0.35, k: "out", s: "-------+-------------" }, { t: Q.same - 0.3, k: "out", s: " 16385 |       16392" }, { t: Q.same - 0.25, k: "out", s: "(1 row)" }],
    marks: [{ t: Q.same, line: 6, col: 1, len: 5, color: K.ok }, { t: Q.chg, line: 6, col: 15, len: 5, color: K.wal }] },
];
const OidS: React.FC = () => {
  const t = useT(), a = T.term;
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a + 0.2, 0.45)} dashed={t < Q.oid} tone={t > Q.oid ? INK : undefined} solid={t > Q.oid} size={52}>{t > Q.oid ? <><Ico n="db" size={60} color="#fff" sw={2} />appdb: its OID</> : "a real table"}</Box>
    <Later at={Q.num} x={L} y={1042} w={SAFE} h={250} tone={DBT} solid mono col gap={0} size={130} ghost="?"><span style={{ fontFamily: SANS, fontSize: 36, fontWeight: 650 }}>database OID</span>16384</Later>
    <Later at={Q.num + 0.4} x={L} y={1314} w={SAFE} h={188} tone={DBT} mono size={56} ghost="its folder?"><Ico n="folder" size={66} color={K.ok} sw={2} />base/16384/</Later>
  </>;
};
const PathS: React.FC = () => {
  const t = useT(), a = st(15);
  const P: [string, string, number, typeof DBT][] = [["base/", "databases", Q.base, DBT], ["16384/", "appdb OID", Q.aoid, DBT], ["16385", "file number", Q.fnum, INK]];
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < Q.fp + 0.5} tone={t > Q.fp + 0.5 ? INK : undefined} size={46}>{t > Q.fp + 0.5 ? <>where is <span style={{ fontFamily: MONO }}>orders</span> on disk?</> : "find a table's file"}</Box>
    {P.map(([s, d, at, tone], i) => <Later key={s} at={at} x={L + i * 302} y={1042} w={286} h={460} tone={tone} solid={i === 2} col gap={18} size={52} mono ghost={String(i + 1)}><Ico n={i === 2 ? "file" : "folder"} size={84} color={i === 2 ? "#fff" : tone.c} sw={2} />{s}<span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 650 }}>{d}</span></Later>)}
  </>;
};
const FilesS: React.FC = () => {
  const t = useT(), a = st(16);
  const F: [string, string, number, typeof DBT][] = [["16385", "main data", Q.main, DBT], ["_fsm", "free space map", Q.fsm, WT], ["_vm", "visibility map", Q.vm, CW]];
  return <>
    <Dark y={890} h={260} size={30} q={pop(t, a, 0.45)} lines={[{ t: Q.vac - 0.1, s: "-- after VACUUM orders", c: DIM }, { t: Q.ls, pr: "$ ", s: "ls base/16384/16385*" }, { t: Q.ls + 0.6, s: "base/16384/16385", c: LG }, { t: Q.ls + 0.65, s: "base/16384/16385_fsm", c: "#ffd2a8" }, { t: Q.ls + 0.7, s: "base/16384/16385_vm", c: "#b9cffa" }]} />
    {F.map(([s, d, at, tone], i) => <Later key={s} at={at} x={L + i * 302} y={1170} w={286} h={332} tone={tone} col gap={12} size={48} mono ghost={String(i + 1)}><Ico n="file" size={74} color={tone.c} sw={2} />{s}<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650, color: K.ink, whiteSpace: "normal", textAlign: "center", lineHeight: 1.2, width: 250 }}>{d}</span></Later>)}
  </>;
};
const SegS: React.FC = () => {
  const t = useT(), a = st(17);
  const G: [string, string, number][] = [["16385", "first 1 GB", Q.gb + 0.3], ["16385.1", "next 1 GB", Q.d1], ["16385.2", "and so on", Q.d2]];
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < Q.gb} tone={t > Q.gb ? DBT : undefined} solid={t > Q.gb} size={50}>{t > Q.gb ? "a table or index past 1 GB" : "a very big table?"}</Box>
    {G.map(([n, d, at], i) => <Later key={n} at={at} x={L} y={1042 + i * 156} w={SAFE} h={140} tone={DBT} mono size={50} ghost="?" style={{ justifyContent: "flex-start", padding: "0 30px", gap: 20 }}><Ico n="file" size={58} color={K.ok} sw={2} />{n}<span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 38, fontWeight: 650, color: K.ink }}>{d}</span></Later>)}
  </>;
};
const NodeS: React.FC = () => {
  const t = useT(), a = st(18);
  return <>
    <Box x={L} y={890} w={SAFE} h={130} q={pop(t, a, 0.45)} dashed={t < Q.node} tone={t > Q.notoid ? BAD : undefined} solid={t > Q.notoid} size={48}>{t > Q.notoid ? <>file name = filenode, not always OID</> : t > Q.node ? "file name = filenode" : "careful"}</Box>
    <Later at={Q.same} x={L} y={1042} w={434} h={300} tone={DBT} col gap={6} size={44} ghost="OID?"><span style={{ display: "flex", alignItems: "center", gap: 12 }}><Icon n="check" size={50} color={K.ok} sw={3.2} />OID</span><span style={{ fontFamily: MONO, fontSize: 70 }}>16385</span><span style={{ fontSize: 34, fontWeight: 650, color: K.ink }}>same</span></Later>
    <Later at={Q.chg} x={L + 456} y={1042} w={434} h={300} tone={WT} solid col gap={6} size={44} ghost="file?"><span>filenode</span><span style={{ fontFamily: MONO, fontSize: 56 }}>16385→16392</span><span style={{ fontSize: 34, fontWeight: 650 }}>changed</span></Later>
    <Later at={Q.re} x={L} y={1364} w={SAFE} h={138} tone={INK} size={48} ghost="what else?"><span style={{ fontFamily: MONO }}>REINDEX</span>can change it too</Later>
  </>;
};
const TableScene: React.FC = () => {
  const t = useT();
  const S: [number, number, React.ReactNode][] = [[14, 15, <OidS />], [15, 16, <PathS />], [16, 17, <FilesS />], [17, 18, <SegS />], [18, 19, <NodeS />]];
  return (
    <World a={T.term} b={T.mis} cam={calm(T.term, ...[15, 16, 17, 18].map(l))} from="right">
      <Abs x={L} y={TOP} style={{ transform: `scale(${WIDE / 940})`, transformOrigin: "0 0" }}><Term x={0} y={0} w={940} h={524} title="psql: appdb (PostgreSQL 16 test server)" pages={termPages} /></Abs>
      {t > -1 ? S.map(([a, b, n]) => <Stage key={a} a={a === 14 ? T.term : st(a)} b={b === 19 ? T.mis + 1 : st(b)}>{n}</Stage>) : null}
    </World>
  );
};

// ===== 5. Mistakes and safety: never delete by hand, growing pg_wal, mode 0700 =====
const M = { big: w(19, "పెద్ద") - 0.1, full: w(19, "full") - 0.1, del: w(19, "delete") - 0.1, no: w(19, "చేయకండి") - 0.1,
  old: w(20, "WAL", 0) - 0.1, rm: w(20, "remove") - 0.1, rec: w(20, "recycle") - 0.1, grow: w(20, "పెరుగుతుంటే") - 0.1, arc: w(20, "archive_command") - 0.1, sl: w(20, "replication") - 0.1,
  sec: w(21, "Security") - 0.1, usr: w(21, "user") - 0.1, grp: w(21, "group") - 0.1, mode: w(21, "0700") - 0.3 };
const DelS: React.FC = () => {
  const t = useT(), a = st(19), no = t > M.no;
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < M.big} tone={t > M.big ? BAD : undefined} solid={t > M.big} size={58}>{t > M.big ? <><Icon n="bulb" size={66} color="#fff" sw={2.4} />a big mistake</> : "a common mistake"}</Box>
    <Panel y={LOW + 172} h={250} q={p(t, a + 0.15, 0.5)} icon="disk" title="disk is full" size={44} tone={t > M.full ? K.bad : K.ink}>
      <Abs x={26} y={110} w={836} h={70} style={{ borderRadius: 20, background: K.soft, border: `4px solid ${K.line}`, overflow: "hidden" }}><div style={{ width: `${mix(70, 100, p(t, M.full, 0.6))}%`, height: "100%", background: t > M.full ? K.bad : GREY }} /></Abs>
      <Txt x={30} y={190} size={32} weight={650} color={K.sub} o={p(t, M.full, 0.3)}>tempting: delete some files in PGDATA?</Txt>
    </Panel>
    <Later at={M.del} x={L} y={LOW + 444} w={SAFE} h={238} tone={BAD} solid={no} col gap={6} size={58} ghost="what then?"><span style={{ display: "flex", alignItems: "center", gap: 18 }}><Ico n="trash" size={70} color={no ? "#fff" : K.bad} sw={2.2} />never by hand</span><span style={{ fontSize: 40, fontWeight: 650 }}>not data files, not WAL files</span></Later>
  </>;
};
const GrowS: React.FC = () => {
  const t = useT(), a = st(20);
  return <>
    <Box x={L} y={LOW} w={SAFE} h={150} q={pop(t, a, 0.45)} dashed={t < M.rm} tone={t > M.rm ? WT : undefined} solid={t > M.rm} size={50}>{t > M.rm ? <><Ico n="loop" size={62} color="#fff" sw={2.2} />old WAL: PostgreSQL removes it</> : "who cleans old WAL?"}</Box>
    <Later at={M.rec} x={L} y={LOW + 172} w={SAFE} h={130} tone={WT} size={50} ghost="or?"><Ico n="loop" size={58} color={K.wal} sw={2.2} />or recycles it, by itself</Later>
    <Later at={M.grow} x={L} y={LOW + 324} w={SAFE} h={120} tone={BAD} size={50} ghost="still growing?"><Ico n="grow" size={58} color={K.bad} sw={2.2} />pg_wal keeps growing? check:</Later>
    <Later at={M.arc} x={L} y={LOW + 466} w={434} h={216} tone={INK} solid mono col gap={6} size={40} ghost="1">archive_command<span style={{ fontFamily: SANS, fontSize: 32, fontWeight: 650 }}>is it failing?</span></Later>
    <Later at={M.sl} x={L + 456} y={LOW + 466} w={434} h={216} tone={INK} solid col gap={6} size={44} ghost="2">replication slots<span style={{ fontSize: 32, fontWeight: 650 }}>is one stuck?</span></Later>
  </>;
};
const SecS: React.FC = () => {
  const t = useT(), a = st(21);
  return <>
    <Dark y={LOW} h={210} size={31} q={pop(t, a, 0.45)} lines={[{ t: a + 0.2, s: "-- fresh cluster, made with initdb", c: DIM }, { t: M.sec + 0.3, pr: "$ ", s: "stat -c \"%a %U\" $PGDATA" }, { t: M.usr, s: "700 postgres", c: LG }]} />
    <Later at={M.usr} x={L} y={LOW + 230} w={SAFE} h={150} tone={DBT} solid size={52} ghost="who may read it?"><Ico n="user" size={62} color="#fff" sw={2} />only the PostgreSQL user</Later>
    <Later at={M.grp} x={L} y={LOW + 400} w={SAFE} h={120} tone={INK} size={46} ghost="and the group?"><Ico n="user" size={54} sw={2} />its group: only if you choose</Later>
    <Later at={M.mode} x={L} y={LOW + 540} w={SAFE} h={142} tone={DBT} mono size={72} ghost="mode?"><Ico n="lock" size={70} color={K.ok} sw={2.2} />0700<span style={{ fontFamily: SANS, fontSize: 40, fontWeight: 650, color: K.ink }}>owner only</span></Later>
  </>;
};
const Mistake: React.FC = () => {
  const t = useT(); if (t < T.mis - 0.05 || t > T.recap + 0.5) return null;
  const hot = t > st(21) ? "dir" : t > st(20) ? "wal" : "";
  const S: [number, number, React.ReactNode][] = [[19, 20, <DelS />], [20, 21, <GrowS />], [21, 22, <SecS />]];
  return <World a={T.mis} b={T.recap} cam={calm(T.mis, l(20), l(21))} from="right"><Map_ at={ALL} hot={hot} fx={{ bad: t < st(20) ? M.del : undefined, grow: t > st(20) && t < st(21) ? M.grow : undefined, mode: M.mode }} />{S.map(([a, b, n]) => <Stage key={a} a={a === 19 ? T.mis : st(a)} b={b === 22 ? T.recap + 1 : st(b)}>{n}</Stage>)}</World>;
};

// ===== 6. Recap =====
const REC: [string, string, string, number, string, typeof DBT][] = [["db", "base/", "= databases", w(22, "base"), "base", DBT], ["index", "global/", "= cluster-wide", w(22, "global"), "global", CW], ["log", "pg_wal/", "= WAL", w(22, "pg_wal"), "wal", WT], ["trash", "files", "never by hand", w(22, "delete"), "", BAD]];
const Recap: React.FC = () => {
  const t = useT(); let hot = ""; REC.forEach((r) => { if (t > r[3] - 0.1) hot = r[4]; });
  return (
    <World a={T.recap} b={T.outro} cam={calm(T.recap, REC[1][3], REC[3][3])}>
      <Map_ at={ALL} hot={hot} fx={{ bad: REC[3][3] - 0.1 }} />
      {REC.map(([ic, a, b, at, , tone], i) => { const h = t > at - 0.1; return <Box key={a} x={L} y={LOW + 8 + i * 170} w={SAFE} h={156} r={30} q={pop(t, T.recap + 0.1 + i * 0.08, 0.35)} dashed={!h} tone={h ? tone : undefined} solid={h && i === 3} size={54} style={{ justifyContent: "flex-start", padding: "0 34px", gap: 22 }}><Ico n={ic} size={62} color={!h ? K.faint : i === 3 ? "#fff" : tone.c} sw={2.1} /><span style={{ fontFamily: MONO }}>{h ? a : "?"}</span><span style={{ marginLeft: "auto", fontSize: 46, fontWeight: 680, color: i === 3 ? "#fff" : K.ink }}>{h ? b : ""}</span></Box>; })}
    </World>
  );
};

// ===== 7. Closing card =====
const O = { tb: w(23, "tables"), pg: w(23, "pages"), tu: w(23, "tuples"), sub: w(23, "Subscribe") + 0.1 };
const Outro: React.FC = () => <Closing a={T.outro} end={END} cam={calm(T.outro, O.pg)} next={8} title={[{ s: "Tables, rows,", at: O.tb }, { s: "pages, tuples", at: O.pg }]} size={92} parts={[["table", "tables", O.tb], ["file", "pages", O.pg], ["bars", "tuples", O.tu]]} sub={O.sub} />;

// ===== cursor path (screen pixels) =====
const c = (t: number, x: number, y: number, d = 0.8, click?: boolean): CurKey => ({ t, x, y, d, click });
const cur: CurKey[] = [
  { t: 0, x: 700, y: 1000 }, c(H.seen - 0.4, 860, 1250, 0.7, true), c(T.title, 880, 1480), c(w(1, "directory") - 0.4, 880, 1400, 0.6),
  c(B.dir - 0.3, 880, 920, 0.6), c(B.init - 0.3, 400, 1100, 0.6), c(B.dbs - 0.3, 860, 1380, 0.6), c(B.D - 0.3, 400, 1150, 0.6), c(B.vw - 0.3, 860, 1420, 0.6),
  c(B.show - 0.4, 820, 900, 0.6), c(B.lib - 0.3, 860, 1240, 0.6), c(B.cf - 0.4, 820, 900, 0.6), c(B.etc - 0.3, 860, 1350, 0.6), c(B.n22 - 0.3, 860, 1470, 0.6),
  c(B.base - 0.3, 860, 520, 0.6), c(B.oid - 0.3, 880, 1100, 0.6), c(B.glob - 0.3, 860, 520, 0.6), c(B.pgd - 0.3, 860, 1380, 0.6), c(B.wal - 0.3, 900, 520, 0.6), c(B.tbl - 0.3, 200, 660, 0.6),
  c(B.sym - 0.3, 600, 1170, 0.6), c(B.xact - 0.3, 540, 660, 0.6), c(B.ver - 0.3, 880, 660, 0.6), c(B.pid - 0.3, 200, 800, 0.6), c(B.stop - 0.3, 860, 1220, 0.6), c(B.conf - 0.3, 540, 800, 0.6), c(B.auto - 0.3, 860, 1420, 0.6),
  c(T.term + 0.2, 820, 420, 0.6), c(Q.num - 0.3, 860, 1180, 0.6), c(Q.fnum - 0.3, 760, 1300, 0.6), c(Q.ls - 0.3, 820, 960, 0.6), c(Q.vm - 0.3, 760, 1350, 0.6), c(Q.d2 - 0.3, 860, 1380, 0.6),
  c(Q.tr - 0.3, 820, 420, 0.6), c(Q.chg - 0.3, 760, 1200, 0.6),
  c(M.full - 0.3, 860, 1100, 0.6), c(M.no - 0.4, 860, 1400, 0.6, true), c(M.grow - 0.3, 860, 1220, 0.6), c(M.sl - 0.3, 760, 1400, 0.6), c(M.mode - 0.3, 860, 1420, 0.6),
  c(REC[0][3] - 0.2, 880, 930, 0.5), c(REC[3][3] - 0.2, 880, 1440, 0.6), c(T.outro + 0.4, 960, 930), c(w(23, "Subscribe") - 0.35, 850, 1430, 0.8, true),
];
const CHAPTERS = [
  { t: 0, name: "What is inside PGDATA?" }, { t: T.board, name: "The data directory" }, { t: st(4) - 0.1, name: "Where is it?" }, { t: st(6) - 0.1, name: "A fresh cluster" },
  { t: st(12) - 0.1, name: "Version, lock file, config" }, { t: T.term, name: "Find a table's file" }, { t: st(18) - 0.1, name: "Filenode is not always OID" },
  { t: T.mis, name: "Mistake: deleting files" }, { t: st(20) - 0.1, name: "pg_wal keeps growing?" }, { t: st(21) - 0.1, name: "Security" }, { t: T.recap, name: "Recap" }, { t: T.outro, name: "Next episode" },
];

// ===== sounds =====
const at = (k: Sfx["k"], ...ts: number[]): Sfx[] => ts.map((t) => ({ t, k }));
const SFX: Sfx[] = [
  ...at("whoosh", T.title, T.board, ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 20, 21].map(st), T.term, T.mis, T.recap, T.outro), ...typingSfx(termPages).filter((_, i) => i % 2 === 0), ...clickSfx(cur),
  ...at("pop", B.dir, B.init, B.dbs, B.D, B.lib, B.etc, B.n22, B.base, B.oid, B.glob, B.pgd, B.wal, B.tbl, B.sym, B.xact, B.com, B.ver, B.pid, B.conf, B.auto, Q.num, Q.base, Q.aoid, Q.fnum, Q.main, Q.fsm, Q.vm, Q.d1, Q.d2, Q.same, Q.chg, M.rec, M.arc, M.sl, M.usr, ...REC.map((r) => r[3]), O.tb, O.pg, O.tu),
  ...at("land", H.seen, B.never, Q.notoid, M.no, M.grow), ...at("chime", B.vw, Q.re, M.mode, w(23, "Subscribe") + 0.5),
];

export const META: Meta = { ep: 7, end: END, chapters: CHAPTERS, sfx: SFX };
export const Ep007: React.FC = () => (
  <StudioFull ep={7} chapters={CHAPTERS} end={END} cursor={cur} cams={{}}>
    <Hook /><Title /><Board /><TableScene /><Mistake /><Recap /><Outro />
  </StudioFull>
);
