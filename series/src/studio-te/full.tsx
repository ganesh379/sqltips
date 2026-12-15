// Full-screen frame for YouTube Shorts: no subtitles, scenes drawn in screen pixels (camera { x: 540, y: 800, s: 1 }).
// Where things may go on the 1080 x 1920 canvas:
//   y   96 to  296  brand header and the section name
//   y  306 to  850  full width, x 40 to 1040
//   y  850 to 1522  x 40 to 930: the like, comment and share buttons cover the right side
//   y 1548 to 1920  black band: YouTube writes the channel name and the title here
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile } from "remotion";
import { Abs, CHANNEL, CamKey, Cursor, CurKey, HANDLE, Ico, K, Lint, Logo, Meta, Paper, SANS, Y, lin, mix, p, useT } from "./kit";

export const L = 40, WIDE = 1000, SAFE = 890, TOP = 306, LOW = 840, BOT = 1522;

const Head: React.FC<{ ep: number; total: number; chapters: Meta["chapters"]; end: number }> = ({ ep, total, chapters, end }) => {
  const t = useT(); let ci = 0; chapters.forEach((c, i) => { if (t >= c.t) ci = i; });
  const c = chapters[ci], q = p(t, c.t, 0.35), n = chapters.length, gap = 8, sw = (WIDE - 56 - gap * (n - 1)) / n;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 304, background: `linear-gradient(${K.bg} 95%, rgba(243,244,247,0))` }} />
      <div style={{ position: "absolute", left: L, top: 92, width: WIDE, height: 126, borderRadius: 36, background: Y.black, boxShadow: "0 18px 34px -16px rgba(11,12,15,.5)" }}>
        <div style={{ position: "absolute", left: 18, top: 14, width: 82, height: 82, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={68} /></div>
        <div style={{ position: "absolute", left: 122, top: 27, fontFamily: SANS, color: "#fff", whiteSpace: "nowrap", fontSize: 47, fontWeight: 770, letterSpacing: -0.9, lineHeight: 1.15 }}>{CHANNEL}</div>
        <div style={{ position: "absolute", right: 22, top: 26, height: 58, borderRadius: 99, background: Y.yellow, color: Y.black, fontFamily: SANS, fontSize: 32, fontWeight: 780, lineHeight: "58px", padding: "0 24px", whiteSpace: "nowrap" }}>Ep {ep} of {total}</div>
        {chapters.map((k, i) => { const e = chapters[i + 1]?.t ?? end; return <div key={i} style={{ position: "absolute", left: 28 + i * (sw + gap), top: 107, width: sw, height: 7, borderRadius: 9, background: "#3a3d45", overflow: "hidden" }}><div style={{ width: `${lin(t, k.t, e - k.t) * 100}%`, height: 7, background: Y.yellow }} /></div>; })}
      </div>
      <div style={{ position: "absolute", left: L, top: 228, width: WIDE, textAlign: "center", fontFamily: SANS, fontSize: 48, fontWeight: 790, letterSpacing: -0.8, color: K.ink, opacity: q, lineHeight: 1.35, transform: `translateY(${(1 - q) * 12}px)` }}>{c.name}</div>
    </>
  );
};
export const StudioFull: React.FC<{ ep: number; total?: number; chapters: Meta["chapters"]; end: number; cursor: CurKey[]; cams: Record<string, CamKey[]>; children: React.ReactNode }> = ({ ep, total = 140, chapters, end, cursor, cams, children }) => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Paper />
    {children}
    <Cursor keys={cursor} cams={cams} />
    <Head ep={ep} total={total} chapters={chapters} end={end} />
    <div style={{ position: "absolute", left: 0, top: 1548, width: 1080, height: 372, background: Y.black, borderRadius: "48px 48px 0 0" }} />
    <div style={{ position: "absolute", left: L, top: 1566, width: SAFE, fontFamily: SANS, fontSize: 30, fontWeight: 680, color: "#fff", opacity: 0.5, textAlign: "center" }}>{HANDLE}</div>
    {(getInputProps() as any).audio ? <Audio src={staticFile((getInputProps() as any).audio)} /> : null}
    <Lint />
  </AbsoluteFill>
);

/** White card with an icon and a title. `q` 0..1 brings it in. */
export const Panel: React.FC<{ x?: number; y: number; w?: number; h: number; icon?: string; title?: string; tone?: string; bg?: string; q?: number; dashed?: boolean; size?: number; right?: React.ReactNode; children?: React.ReactNode }> = ({ x = L, y, w = SAFE, h, icon, title, tone = K.ink, bg = "#fff", q = 1, dashed, size = 42, right, children }) => q <= 0.001 ? null : (
  <Abs x={x} y={y} w={w} h={h} style={{ background: bg, border: `4px ${dashed ? "dashed" : "solid"} ${tone === K.ink ? K.line : tone}`, borderRadius: 38, opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 46}px) scale(${mix(0.96, 1, q)})`, boxShadow: dashed ? "none" : "0 26px 44px -28px rgba(24,32,48,.35)" }}>
    {title ? <div style={{ position: "absolute", left: 28, right: 26, top: 20, height: 62, display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontSize: size, fontWeight: 740, letterSpacing: -0.9, color: tone, whiteSpace: "nowrap" }}>{icon ? <Ico n={icon} size={size * 1.2} color={tone} sw={2.1} /> : null}{title}<span style={{ marginLeft: "auto", display: "inline-flex" }}>{right}</span></div> : null}
    {children}
  </Abs>
);
/** Small round label inside a Panel title. */
export const Pill: React.FC<{ s: string; bg: string; color?: string; icon?: string; show?: number; size?: number }> = ({ s, bg, color = "#fff", icon, show = 1, size = 32 }) => show <= 0.001 ? null : (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: SANS, fontSize: size, fontWeight: 740, letterSpacing: -0.3, color, background: bg, borderRadius: 99, padding: "9px 24px", transform: `scale(${mix(0.6, 1, show)})`, opacity: Math.min(1, show * 2), whiteSpace: "nowrap" }}>{icon ? <Ico n={icon} size={size * 1.1} color={color} sw={2.6} /> : null}{s}</span>
);
