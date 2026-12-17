// Pieces shared by the Telugu episodes (from Ep003): tones, centred boxes, "later" boxes, lower stages, moving dots,
// the calm camera, title page and closing card. Import these instead of copying them.
import React from "react";
import { Abs, CHANNEL, CamKey, HANDLE, Ico, Icon, K, Logo, MONO, SANS, Txt, Wire, World, Y, io, lin, mix, on, p, pop, useT } from "./kit";
import { BOT, L, Panel, SAFE, TOP, WIDE } from "./full";

/** The camera only breathes: everything is drawn at its final place on the screen. */
export const calm = (a: number, ...ts: number[]): CamKey[] => [{ t: 0, x: 540, y: 800, s: 0.985, ry: 4, rx: 2 }, { t: a + 0.3, x: 540, y: 800, s: 1, ry: -1, d: 2 }, ...ts.map((t, i) => ({ t, x: 540, y: 800, s: i % 2 ? 1 : 1.008, ry: i % 2 ? -1.4 : 1.4, d: 1.6 }))];

export type Tone = { c: string; bg: string; line: string };
export const DATA: Tone = { c: K.page, bg: K.pageBg, line: "#b9cffa" }, PROC: Tone = { c: K.ok, bg: K.okBg, line: "#a9dcc5" }, WAL: Tone = { c: K.wal, bg: K.walBg, line: "#f3c9a8" }, BAD: Tone = { c: K.bad, bg: K.badBg, line: "#f2b3ba" }, INK: Tone = { c: K.ink, bg: "#fff", line: K.line };
export const GREY = "#c3c9d2";
/** centred box */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; tone?: Tone; solid?: boolean; dashed?: boolean; q?: number; size?: number; mono?: boolean; col?: boolean; gap?: number; r?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w: ww, h, tone, solid, dashed, q = 1, size = 46, mono, col, gap = 16, r = 34, style, children }) => q <= 0.001 ? null : (
  <Abs x={x} y={y} w={ww} h={h} style={{ borderRadius: r, background: tone ? (solid ? tone.c : tone.bg) : dashed ? K.soft : "#fff", border: `4px ${dashed ? "dashed" : "solid"} ${tone ? tone.c : dashed ? GREY : K.line}`, color: tone ? (solid ? "#fff" : tone.c) : dashed ? K.faint : K.ink, display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap, fontFamily: mono ? MONO : SANS, fontSize: size, fontWeight: 740, letterSpacing: mono ? 0 : -0.8, lineHeight: 1.2, whiteSpace: "nowrap", opacity: Math.min(1, q * 2), transform: `scale(${mix(0.8, 1, q)})`, ...style }}>{children}</Abs>
);
/** a box that stands there dashed and grey until its moment */
export const Later: React.FC<{ at: number; ghost?: string } & React.ComponentProps<typeof Box>> = ({ at, ghost = "?", ...b }) => { const t = useT(); return t < at ? <Box {...b} tone={undefined} solid={false} dashed q={1} mono={false} style={undefined} size={Math.min(b.size ?? 46, ghost.length > 1 ? 46 : 60)}>{ghost}</Box> : <Box {...b} q={mix(0.5, 1, pop(t, at, 0.45))} />; };
/** a set of lower panels is on screen from a to b */
export const Stage: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const t = useT(), o = 1 - lin(t, b - 0.22, 0.22);
  return t < a - 0.02 || t > b ? null : <Abs x={0} y={0} w={1} h={1} style={{ opacity: o, transform: `translateX(${(1 - o) * -60}px)` }}>{children}</Abs>;
};
export const Dot: React.FC<{ a: [number, number]; b: [number, number]; at?: number; d?: number; loop?: number; off?: number; c: string; s?: number }> = ({ a, b, at = 0, d = 0.6, loop, off = 0, c, s = 26 }) => {
  const t = useT(); if (t < at) return null;
  const u = loop ? ((t - at) / loop + off) % 1 : lin(t, at, d); if (!loop && u >= 1) return null;
  return <Abs x={mix(a[0], b[0], u) - s / 2} y={mix(a[1], b[1], u) - s / 2} w={s} h={s} style={{ borderRadius: 99, background: c, border: "4px solid #fff", boxShadow: "0 6px 12px -4px rgba(24,32,48,.5)" }} />;
};
/** dark block with real psql text; lines appear at their time */
export const Dark: React.FC<{ x?: number; y: number; w?: number; h: number; size: number; q?: number; lines: { t: number; s: string; pr?: string; c?: string }[] }> = ({ x = L, y, w = SAFE, h, size, q = 1, lines }) => {
  const t = useT();
  return q <= 0.001 ? null : <Abs x={x} y={y} w={w} h={h} style={{ background: K.term, borderRadius: 34, padding: "0 26px", opacity: Math.min(1, q * 2), transform: `scale(${mix(0.94, 1, q)})`, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: MONO, fontSize: size, fontWeight: 600, lineHeight: 1.5, color: "#e9edf3", whiteSpace: "pre", overflow: "hidden" }}>
    {lines.map((l, i) => <div key={i} style={{ opacity: p(t, l.t, 0.2), color: l.c }}><span style={{ color: "#7f8b9b" }}>{l.pr ?? ""}</span>{l.s}</div>)}
  </Abs>;
};
/** Title page: the episode number rolls in, two title lines, then `children` (y 1040 to 1500). */
export const TitlePage: React.FC<{ a: number; b: number; cam: CamKey[]; ep: number; phase: string; title: string[]; size?: number; at: number; ruleAt: number; children?: React.ReactNode }> = ({ a, b, cam, ep, phase, title, size = 132, at, ruleAt, children }) => {
  const t = useT(), roll = io(t, a + 0.35, 0.8), dw = String(ep).length * 190;
  return (
    <World a={a} b={b} cam={cam} from="right">
      <Abs x={L} y={TOP} w={WIDE} h={BOT - TOP} style={{ background: "#fff", borderRadius: 46, boxShadow: "0 40px 70px -30px rgba(24,32,48,.3)" }} />
      <Txt x={90} y={346} size={38} weight={700} color={K.sub} ls={3}>{phase}</Txt>
      <Abs x={84} y={394} w={dw + 40} style={{ height: 300, overflow: "hidden", fontFamily: MONO, fontWeight: 700, fontSize: 300, lineHeight: "300px" }}>{[ep - 1, ep].map((d, i) => <span key={i} style={{ position: "absolute", left: 0, top: (i - roll) * 300 }}>{d}</span>)}</Abs>
      <Txt x={120 + dw} y={580} size={76} weight={620} color={K.faint}>of 140</Txt>
      {title.map((s, i) => { const q = p(t, at + i * 0.35, 0.6); return <Txt key={s} x={86} y={706 + i * 136 + (1 - q) * 30} size={size} weight={800} ls={-5} o={q}>{s}</Txt>; })}
      <Wire pts={[[90, 1010], [920, 1010]]} draw={p(t, ruleAt, 0.7)} color={K.ink} w={9} />
      {children}
    </World>
  );
};
/** Closing card: the next episode with 3 parts, the channel and the Subscribe button. */
export const Closing: React.FC<{ a: number; end: number; cam: CamKey[]; next: number; title: { s: string; at: number }[]; size?: number; parts: [string, string, number][]; sub: number }> = ({ a, end, cam, next, title, size = 100, parts, sub }) => {
  const t = useT(), done = t > sub + 0.45;
  return (
    <World a={a} b={end + 5} cam={cam}>
      <Panel y={TOP} w={WIDE} h={694}>
        <Txt x={40} y={30} size={44} weight={720} color={K.sub}>Episode {next}</Txt>
        {title.map((x, i) => <Txt key={i} x={36} y={92 + i * 112} size={size} weight={800} ls={-4} o={0.3 + 0.7 * p(t, x.at)}>{x.s}</Txt>)}
        {parts.map(([ic, n, at], i) => { const q = pop(t, at - 0.1, 0.5), h = t > at - 0.1; return <Abs key={n} x={30 + i * 318} y={366} w={300} h={290} style={{ borderRadius: 40, background: h ? K.soft : "#fff", border: `5px ${h ? "solid" : "dashed"} ${h ? K.ink : K.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontSize: n.length > 8 ? 47 : 56, fontWeight: 770, letterSpacing: -1.2, color: h ? K.ink : K.faint, transform: `scale(${h ? mix(0.88, 1, q) : 1})` }}><Ico n={ic} size={112} color={h ? K.ink : K.faint} sw={1.9} />{n}</Abs>; })}
      </Panel>
      <Abs x={L} y={1022} w={SAFE} h={BOT - 1022} style={{ background: Y.black, borderRadius: 46 }}>
        <Abs x={36} y={38} w={184} h={184} style={{ background: "#fff", borderRadius: 50, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={150} /></Abs>
        <Txt x={250} y={62} size={55} weight={780} ls={-1.6} color="#fff">{CHANNEL}</Txt>
        <Txt x={252} y={142} size={40} weight={600} color="#b9bec8">{HANDLE}</Txt>
        <Abs x={36} y={270} w={SAFE - 72} h={184} style={{ borderRadius: 60, background: done ? "#fff" : Y.yellow, color: Y.black, fontFamily: SANS, fontSize: 76, fontWeight: 800, lineHeight: 1.42, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, transform: `scale(${1 - 0.05 * on(t, sub + 0.3, sub + 0.48, 0.1)})`, whiteSpace: "nowrap" }}>{done ? <Icon n="check" size={76} color={K.ok} sw={3.2} /> : null}Subscribe చేయండి</Abs>
      </Abs>
    </World>
  );
};
