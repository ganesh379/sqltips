// "Studio" look for the PostgreSQL DBA Series: light canvas, 3D cards, a moving camera,
// a guiding cursor and word-by-word captions. Everything is timed from spoken words.
import React from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";

export const K = {
  bg: "#f3f4f7", ink: "#11151c", sub: "#5f6875", faint: "#aab1bc", line: "#dfe3e9", card: "#ffffff", soft: "#f7f8fa",
  term: "#10141a", termLine: "#252c36",
  wal: "#e8640c", walBg: "#fff0e4", page: "#2160e8", pageBg: "#e7efff", ok: "#0d8a55", okBg: "#e2f5ec", bad: "#d5283a", badBg: "#fdeaec",
};
export const SANS = "StudioInter, Inter, sans-serif";
export const MONO = "StudioMono, 'DejaVu Sans Mono', monospace";

if (typeof document !== "undefined") {
  const h = delayRender("studio fonts");
  Promise.all(
    [["StudioInter", "inter"], ["StudioMono", "jbmono"]].map(async ([name, f]) => {
      const ff = new FontFace(name, `url(${staticFile(`fonts/${f}.woff2`)}) format("woff2")`, { weight: "100 900" });
      await ff.load();
      (document.fonts as any).add(ff);
    }),
  ).then(() => continueRender(h));
}

// ---------- time ----------
export type WordT = { w: string; t: number };
export const useT = () => useCurrentFrame() / 30;
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9_]/g, "");
export const clock = (words: WordT[][]) => ({
  /** start of line i */
  l: (i: number) => words[i][0].t,
  /**
   * Moment a word is spoken in line i. A whole-word match wins over a prefix match.
   * If the word occurs more than once you MUST say which one (n = 0, 1, ...): guessing once made
   * an answer appear before the question.
   */
  w: (i: number, s: string, n?: number) => {
    if (!words[i]) throw new Error(`STUDIO: there is no line ${i}`);
    let hit = words[i].filter((x) => norm(x.w) === norm(s));
    if (!hit.length) hit = words[i].filter((x) => norm(x.w).startsWith(norm(s)));
    const all = hit.map((x) => `${x.w}@${x.t}`).join(", ");
    if (!hit.length) throw new Error(`STUDIO: line ${i} has no word "${s}". Words: ${words[i].map((x) => x.w).join(" ")}`);
    if (hit.length > 1 && n === undefined) throw new Error(`STUDIO: "${s}" is spoken ${hit.length} times in line ${i} (${all}); add the index, e.g. w(${i}, "${s}", 1)`);
    if (!hit[n ?? 0]) throw new Error(`STUDIO: line ${i} "${s}" has no occurrence #${n} (${all})`);
    return hit[n ?? 0].t;
  },
});
const OUT = Easing.bezier(0.2, 0.9, 0.25, 1);
const IO = Easing.bezier(0.62, 0.02, 0.18, 1);
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const p = (t: number, t0: number, d = 0.5) => interpolate(t, [t0, t0 + d], [0, 1], { ...clampOpt, easing: OUT });
export const io = (t: number, t0: number, d = 1) => interpolate(t, [t0, t0 + d], [0, 1], { ...clampOpt, easing: IO });
export const lin = (t: number, t0: number, d = 1) => interpolate(t, [t0, t0 + d], [0, 1], clampOpt);
export const pop = (t: number, t0: number, d = 0.5) => interpolate(t, [t0, t0 + d], [0, 1], { ...clampOpt, easing: Easing.bezier(0.3, 1.5, 0.5, 1) });
export const mix = (a: number, b: number, q: number) => a + (b - a) * q;
/** 1 between a and b, with soft edges */
export const on = (t: number, a: number, b: number, f = 0.3) => Math.min(p(t, a, f), 1 - p(t, b, f));

// ---------- camera ----------
export const CX = 540, CY = 800, PERSP = 2300;
export type CamKey = { t: number; x: number; y: number; s: number; rx?: number; ry?: number; rz?: number; d?: number };
export type Cam = { x: number; y: number; s: number; rx: number; ry: number; rz: number };
export const camAt = (keys: CamKey[], t: number): Cam => {
  const k0 = keys[0];
  let c: Cam = { x: k0.x, y: k0.y, s: k0.s, rx: k0.rx ?? 0, ry: k0.ry ?? 0, rz: k0.rz ?? 0 };
  for (const k of keys.slice(1)) {
    if (t <= k.t) break;
    const q = io(t, k.t, k.d ?? 1.15);
    c = { x: mix(c.x, k.x, q), y: mix(c.y, k.y, q), s: mix(c.s, k.s, q), rx: mix(c.rx, k.rx ?? 0, q), ry: mix(c.ry, k.ry ?? 0, q), rz: mix(c.rz, k.rz ?? 0, q) };
  }
  return { ...c, rx: c.rx + Math.sin(t * 0.55) * 0.9, ry: c.ry + Math.cos(t * 0.43) * 1.5 };
};
/** world point -> screen point, the same maths the browser does for the 3D card */
export const project = (c: Cam, wx: number, wy: number) => {
  const r = Math.PI / 180;
  let x = (wx - c.x) * c.s, y = (wy - c.y) * c.s, z = 0;
  [x, y] = [x * Math.cos(c.rz * r) - y * Math.sin(c.rz * r), x * Math.sin(c.rz * r) + y * Math.cos(c.rz * r)];
  [x, z] = [x * Math.cos(c.ry * r) + z * Math.sin(c.ry * r), -x * Math.sin(c.ry * r) + z * Math.cos(c.ry * r)];
  [y, z] = [y * Math.cos(c.rx * r) - z * Math.sin(c.rx * r), y * Math.sin(c.rx * r) + z * Math.cos(c.rx * r)];
  const f = PERSP / (PERSP - z);
  return { x: CX + x * f, y: CY + y * f };
};

/** A scene in 3D space. Flies in at `a`, leaves at `b`; `cam` is its camera path. */
export const World: React.FC<{ a: number; b: number; cam: CamKey[]; from?: "down" | "right" | "none"; children: React.ReactNode }> = ({ a, b, cam, from = "down", children }) => {
  const t = useT();
  if (t < a - 0.02 || t > b + 0.45) return null;
  const c = camAt(cam, t), c0 = camAt(cam, t - 1 / 30);
  const i = from === "none" ? 1 : interpolate(t, [a, a + 0.85], [0, 1], { ...clampOpt, easing: OUT });
  const o = lin(t, b, 0.42) ** 2;
  const ox = from === "right" ? (1 - i) * 900 : 0, oy = (from === "down" ? (1 - i) * 1150 : 0) - o * 620;
  const speed = Math.hypot((c.x - c0.x) * c.s, (c.y - c0.y) * c.s) + Math.abs(c.s - c0.s) * 350 + (from !== "none" && i < 0.9 ? 22 * (1 - i) : 0);
  const blur = speed > 13 ? Math.min(3.2, (speed - 13) * 0.11) : 0;
  return (
    <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: `${CX}px ${CY}px`, opacity: 1 - lin(t, b + 0.12, 0.3), filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <div style={{
        position: "absolute", left: CX, top: CY, width: 0, height: 0, transformOrigin: "0 0",
        transform: `translate(${ox}px,${oy}px) rotateX(${c.rx + (from === "down" ? (1 - i) * 24 : 0) - o * 14}deg) rotateY(${c.ry + (1 - i) * (from === "right" ? -26 : 10)}deg) rotateZ(${c.rz}deg) scale(${c.s * (1 - o * 0.08)}) translate(${-c.x}px,${-c.y}px)`,
      }}>{children}</div>
    </AbsoluteFill>
  );
};

// ---------- pieces ----------
type Box = { x: number; y: number; w: number; h: number };
export const Abs: React.FC<Partial<Box> & { style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 0, y = 0, w, h, style, children }) => (
  <div data-box={w && h && w > 4 && h > 4 ? "1" : undefined} style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", ...style }}>{children}</div>
);
export const Card: React.FC<Box & { style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children, ...b }) => (
  <Abs {...b} style={{ background: K.card, borderRadius: 46, boxShadow: "0 50px 90px -30px rgba(24,32,48,.28), 0 10px 26px rgba(24,32,48,.07)", ...style }}>{children}</Abs>
);
export const Txt: React.FC<{ x: number; y: number; size: number; w?: number; weight?: number; color?: string; mono?: boolean; o?: number; ls?: number; align?: any; lh?: number; children: React.ReactNode }> = ({ x, y, size, w, weight = 500, color = K.ink, mono, o = 1, ls, align, lh = 1.2, children }) => (
  <Abs x={x} y={y} w={w} style={{ fontFamily: mono ? MONO : SANS, fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: lh, letterSpacing: ls ?? (mono ? 0 : -size * 0.018), whiteSpace: w ? "normal" : "pre", textAlign: align }}>{children}</Abs>
);
const PATHS: Record<string, string> = {
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  client: "M4 5h16v11H4zM2 20h20M9 16v4M15 16v4",
  cpu: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  mem: "M3 8h18v8H3zM7 11v2M11 11v2M15 11v2M6 16v3M10 16v3M14 16v3M18 16v3",
  disk: "M3 14l3-9h12l3 9v5H3zM3 14h18M7 16.8h.01M10.5 16.8h.01",
  log: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
  flag: "M5 21V4M5 4c5-3 8 3 14 0v10c-6 3-9-3-14 0",
  pen: "M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  eyeoff: "M3 3l18 18M10 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.6M6.5 6.8A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 5-1.5M9.9 9.9a3 3 0 0 0 4.2 4.2",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2",
  index: "M10 4h4v4h-4zM3 16h4v4H3zM10 16h4v4h-4zM17 16h4v4h-4zM12 8v8M5 16v-3h14v3",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
  map: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  folder: "M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z",
  file: "M6 3h8l5 5v13H6zM14 3v5h5",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2",
  snow: "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3.6 10.6l3.7-.6-1.3-3.6M20.4 13.4l-3.7.6 1.3 3.6M3.6 13.4l3.7.6-1.3 3.6M20.4 10.6l-3.7-.6 1.3-3.6",
  broom: "M20 3l-7.5 7.5M10.5 9.5l4 4M10.5 9.5L4 15l-1 6 6-1 5.5-6.5M6 17l-1.5 2.5M8.5 18L7 20.5",
};
export const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number; style?: React.CSSProperties }> = ({ n, size = 34, color = K.ink, sw = 1.8, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", ...style }}><path d={PATHS[n]} /></svg>
);

/** Component box. `hot` 0..1 = being talked about: dark outline and a lift. */
export const Node: React.FC<Box & { icon?: string; title: string; sub?: React.ReactNode; show?: number; hot?: number; tone?: string; dim?: number; titleSize?: number; children?: React.ReactNode }> = ({ icon, title, sub, show = 1, hot = 0, tone = K.ink, dim = 0, titleSize = 33, children, ...b }) =>
  show <= 0.001 ? null : (
    <Abs {...b} style={{ background: "#fff", borderRadius: 26, border: `3px solid ${hot > 0.5 ? tone : K.line}`, opacity: Math.min(1, show * 1.4) * (1 - dim * 0.62), transform: `translateY(${(1 - show) * 34 - hot * 5}px) scale(${mix(0.94, 1, show)})`, boxShadow: hot > 0.02 ? `0 ${22 * hot}px ${38 * hot}px -14px rgba(24,32,48,${0.32 * hot})` : "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 24px 0" }}>
        {icon ? <Icon n={icon} size={titleSize * 1.12} color={hot > 0.5 ? tone : K.ink} /> : null}
        <span style={{ fontFamily: SANS, fontSize: titleSize, fontWeight: 680, letterSpacing: -0.6, color: K.ink, whiteSpace: "nowrap" }}>{title}</span>
      </div>
      {sub ? <div style={{ fontFamily: MONO, fontSize: 24, color: K.sub, padding: "8px 24px 0", whiteSpace: "nowrap" }}>{sub}</div> : null}
      {children}
    </Abs>
  );

export const Badge: React.FC<{ x: number; y: number; show: number; bg: string; color?: string; icon?: string; size?: number; children: React.ReactNode }> = ({ x, y, show, bg, color = "#fff", icon, size = 25, children }) =>
  show <= 0.001 ? null : (
    <Abs x={x} y={y} style={{ display: "flex", alignItems: "center", gap: 10, padding: `${size * 0.32}px ${size * 0.72}px`, borderRadius: 99, background: bg, color, fontFamily: SANS, fontWeight: 680, fontSize: size, letterSpacing: -0.2, whiteSpace: "nowrap", opacity: Math.min(1, show * 2), transform: `scale(${mix(0.6, 1, show)})`, transformOrigin: "0 50%" }}>
      {icon ? <Icon n={icon} size={size * 1.15} color={color} sw={2.3} /> : null}{children}
    </Abs>
  );

/** Line that draws itself; `flow` > 0 keeps small packets moving along it. */
export const Wire: React.FC<{ pts: [number, number][]; draw: number; color?: string; dashed?: boolean; flow?: number; w?: number; arrow?: boolean }> = ({ pts, draw, color = "#c3c9d2", dashed, flow = 0, w = 3, arrow }) => {
  const t = useT();
  if (draw <= 0.001) return null;
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const len = seg.reduce((a, b) => a + b, 0);
  const at = (d: number): [number, number] => {
    let r = Math.max(0, Math.min(len, d));
    for (let i = 0; i < seg.length; i++) { if (r <= seg[i] || i === seg.length - 1) { const q = seg[i] ? r / seg[i] : 0; return [mix(pts[i][0], pts[i + 1][0], q), mix(pts[i][1], pts[i + 1][1], q)]; } r -= seg[i]; }
    return pts[0];
  };
  const tip: [number, number][] = [pts[0]]; let acc = 0;
  for (let i = 0; i < seg.length; i++) { if (acc + seg[i] < len * draw) { tip.push(pts[i + 1]); acc += seg[i]; } else { tip.push(at(len * draw)); break; } }
  const e = at(len * draw), b = at(len * draw - 14), an = Math.atan2(e[1] - b[1], e[0] - b[0]);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}>
      <polyline points={tip.map((q) => q.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dashed ? "3 13" : undefined} />
      {arrow ? <path d={`M${e[0]} ${e[1]}L${e[0] - 17 * Math.cos(an - 0.5)} ${e[1] - 17 * Math.sin(an - 0.5)}M${e[0]} ${e[1]}L${e[0] - 17 * Math.cos(an + 0.5)} ${e[1] - 17 * Math.sin(an + 0.5)}`} stroke={color} strokeWidth={w + 0.5} strokeLinecap="round" /> : null}
      {flow > 0.01 ? [0, 1, 2].map((i) => { const q = at((((t * 0.9 + i / 3) % 1) * len)); return <circle key={i} cx={q[0]} cy={q[1]} r={7} fill={color} opacity={flow} />; }) : null}
    </svg>
  );
};

/** Something that flies from A to B along a soft arc. Returns the position at time t. */
export const fly = (t: number, t0: number, d: number, a: [number, number], b: [number, number], arc = 0): [number, number] => {
  const q = io(t, t0, d), n = Math.sin(Math.PI * q) * arc;
  return [mix(a[0], b[0], q) + n, mix(a[1], b[1], q) - Math.abs(n) * 0.25];
};

// ---------- terminal ----------
export type TL = { t: number; k?: "cmd" | "out" | "note"; pr?: string; s: string; cps?: number };
export type Mark = { t: number; line: number; col: number; len: number; color?: string };
export const FS = 30, LH = 47, CW = FS * 0.6, TPAD = 36, TTOP = 84;
export const termPt = (x: number, y: number, line: number, col: number) => ({ x: x + TPAD + col * CW, y: y + TTOP + line * LH + LH / 2 });
export type TermPage = { from: number; to: number; lines: TL[]; marks?: Mark[] };
export const Term: React.FC<Box & { title: string; pages: TermPage[] }> = ({ title, pages, ...b }) => {
  const t = useT();
  const max = Math.floor((b.w - TPAD * 2) / CW), rows = Math.floor((b.h - TTOP - 14) / LH);
  for (const pg of pages) {
    if (pg.lines.length > rows) throw new Error(`STUDIO: terminal page has ${pg.lines.length} lines, only ${rows} fit`);
    for (const l of pg.lines) if ((l.pr ?? "").length + l.s.length > max) throw new Error(`STUDIO: terminal line is ${(l.pr ?? "").length + l.s.length} characters, only ${max} fit: ${l.s}`);
  }
  return (
    <Abs {...b} style={{ background: K.term, borderRadius: 38, boxShadow: "0 50px 90px -30px rgba(16,20,26,.55)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 11, height: 64, padding: "0 36px", borderBottom: `2px solid ${K.termLine}` }}>
        {[0, 1, 2].map((i) => <i key={i} style={{ width: 15, height: 15, borderRadius: 9, background: "#3a434f" }} />)}
        <span style={{ fontFamily: MONO, fontSize: 24, color: "#8b96a5", marginLeft: 14 }}>{title}</span>
      </div>
      {pages.map((pg, pi) => {
        if (t < pg.from || t > pg.to) return null;
        const out = 1 - lin(t, pg.to - 0.22, 0.22);
        let typing = -1; pg.lines.forEach((l, i) => { if (t >= l.t) typing = i; });
        return (
          <div key={pi} style={{ position: "absolute", inset: 0, opacity: out }}>
            {(pg.marks ?? []).map((m, i) => {
              const q = p(t, m.t, 0.45);
              return q <= 0 ? null : <div key={i} style={{ position: "absolute", left: TPAD + m.col * CW - 7, top: TTOP + m.line * LH + 2, width: (m.len * CW + 14) * q, height: LH - 4, borderRadius: 9, background: m.color ?? K.page }} />;
            })}
            {pg.lines.map((l, i) => {
              if (t < l.t) return null;
              const cmd = (l.k ?? "cmd") === "cmd";
              const n = cmd ? Math.floor((t - l.t) * (l.cps ?? 42)) : 999;
              const cur = cmd && i === typing && (n < l.s.length || Math.floor(t * 2.2) % 2 === 0);
              return (
                <div key={i} style={{ position: "absolute", left: TPAD, top: TTOP + i * LH, height: LH, lineHeight: `${LH}px`, fontFamily: MONO, fontSize: FS, fontWeight: 500, whiteSpace: "pre", color: l.k === "note" ? "#7f8b9b" : l.k === "out" ? "#c9d2de" : "#ffffff", opacity: cmd ? 1 : p(t, l.t, 0.25) }}>
                  {l.pr ? <span style={{ color: "#7f8b9b" }}>{l.pr}</span> : null}{l.s.slice(0, n)}
                  {cur ? <span style={{ display: "inline-block", width: CW * 0.9, height: FS * 1.1, background: "#fff", verticalAlign: "-6px", marginLeft: 2 }} /> : null}
                </div>
              );
            })}
          </div>
        );
      })}
    </Abs>
  );
};

// ---------- cursor ----------
export type CurKey = { t: number; x: number; y: number; scene?: string; d?: number; click?: boolean };
export const Cursor: React.FC<{ keys: CurKey[]; cams: Record<string, CamKey[]>; dark?: [number, number][] }> = ({ keys, cams }) => {
  const t = useT();
  const at = (k: CurKey) => (k.scene ? project(camAt(cams[k.scene], t), k.x, k.y) : { x: k.x, y: k.y });
  let c = at(keys[0]);
  for (const k of keys.slice(1)) {
    if (t <= k.t) break;
    const q = io(t, k.t, k.d ?? 0.8), g = at(k), dx = g.x - c.x, dy = g.y - c.y, bow = Math.sin(Math.PI * q) * 0.1;
    c = { x: c.x + dx * q - dy * bow, y: c.y + dy * q + dx * bow };
  }
  const clicks = keys.filter((k) => k.click).map((k) => k.t + (k.d ?? 0.8) + 0.05);
  const press = Math.max(0, ...clicks.map((x) => on(t, x - 0.08, x + 0.08, 0.08)));
  return (
    <>
      {clicks.map((x) => { const q = lin(t, x, 0.5); return q > 0 && q < 1 ? <div key={x} style={{ position: "absolute", left: c.x - 60 * q, top: c.y - 60 * q, width: 120 * q, height: 120 * q, borderRadius: 99, border: `4px solid rgba(17,21,28,${0.5 * (1 - q)})` }} /> : null; })}
      <svg width={58} height={66} viewBox="0 0 22 25" style={{ position: "absolute", left: c.x - 5, top: c.y - 4, transform: `scale(${1 - press * 0.16})`, transformOrigin: "5px 4px", filter: "drop-shadow(0 6px 8px rgba(0,0,0,.28))" }}>
        <path d="M2 1.5v17.2l4.5-4 2.9 6.9 3.4-1.5-2.9-6.7 6-.5z" fill="#11151c" stroke="#fff" strokeWidth={1.7} strokeLinejoin="round" />
      </svg>
    </>
  );
};

// ---------- overlays ----------
export const Paper: React.FC = () => {
  const t = useT();
  return <AbsoluteFill style={{ background: K.bg, backgroundImage: "radial-gradient(rgba(17,21,28,.10) 2px, transparent 2.4px)", backgroundSize: "46px 46px", backgroundPosition: `${(t * 4) % 46}px ${(t * 6) % 46}px` }} />;
};
export const Header: React.FC<{ ep: number; total: number; chapters: { t: number; name: string }[]; end: number }> = ({ ep, total, chapters, end }) => {
  const t = useT();
  let ci = 0; chapters.forEach((c, i) => { if (t >= c.t) ci = i; });
  const c = chapters[ci], q = p(t, c.t, 0.35), n = chapters.length, W = 620, gap = 8, sw = (W - gap * (n - 1)) / n;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 292, background: `linear-gradient(${K.bg} 85%, rgba(243,244,247,0))` }} />
      <div style={{ position: "absolute", top: 92, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ width: 62, height: 62, borderRadius: 18, background: K.ink, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n="db" size={38} color="#ff8a2a" sw={2.2} /></div>
        <div style={{ fontFamily: SANS, lineHeight: 1.15 }}>
          <div style={{ fontSize: 36, fontWeight: 740, letterSpacing: -0.8, color: K.ink }}>@daily_sql_notes</div>
          <div style={{ fontSize: 24, fontWeight: 520, color: K.sub }}>PostgreSQL DBA Series · Ep {ep} of {total}</div>
        </div>
      </div>
      {chapters.map((k, i) => {
        const e = chapters[i + 1]?.t ?? end;
        return <div key={i} style={{ position: "absolute", left: 540 - W / 2 + i * (sw + gap), top: 184, width: sw, height: 7, borderRadius: 9, background: "#d7dbe2", overflow: "hidden" }}><div style={{ width: `${lin(t, k.t, e - k.t) * 100}%`, height: 7, background: K.wal }} /></div>;
      })}
      <div style={{ position: "absolute", top: 206, width: 1080, textAlign: "center", fontFamily: SANS, fontSize: 27, fontWeight: 660, color: K.ink, opacity: q, transform: `translateY(${(1 - q) * 10}px)` }}>{c.name}</div>
    </>
  );
};

const TONE: [RegExp, string][] = [[/^(wal|pg_wal|pg_walinspect|walsync)\b/i, K.wal], [/^(shared_buffers|dirty|isdirty|pg_buffercache)\b/i, K.page]];
export type Chunk = { ws: WordT[]; a: number; b: number };
export const chunkWords = (lines: WordT[][]): Chunk[] => {
  const out: WordT[][] = [];
  for (const l of lines) {
    let cur: WordT[] = [];
    const len = (x: WordT[]) => x.map((y) => y.w).join(" ").length;
    const start = out.length;
    l.forEach((w, i) => {
      cur.push(w);
      const strong = /[.?!:]$/.test(w.w), comma = /,$/.test(w.w), nx = l[i + 1];
      if (!nx || strong || (comma && len(cur) >= 13) || len([...cur, nx]) > 27) { out.push(cur); cur = []; }
    });
    // no lonely last words: pull a single short word back into the previous group
    for (let i = out.length - 1; i > start; i--) if (out[i].length === 1 && !/[.?!:]$/.test(out[i - 1][out[i - 1].length - 1].w) && len([...out[i - 1], ...out[i]]) <= 34) { out[i - 1] = [...out[i - 1], ...out[i]]; out.splice(i, 1); }
  }
  return out.map((ws, i) => ({ ws, a: ws[0].t - 0.08, b: out[i + 1] ? out[i + 1][0].t - 0.08 : 1e9 }));
};
export const Caption: React.FC<{ chunks: Chunk[]; y?: number }> = ({ chunks, y = 1478 }) => {
  const t = useT();
  const c = chunks.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const q = p(t, c.a, 0.2);
  return (
    <div style={{ position: "absolute", left: 0, top: y - 60, width: 1080, height: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "rgba(243,244,247,.95)", borderRadius: 30, padding: "14px 34px", fontFamily: SANS, fontSize: 53, fontWeight: 660, letterSpacing: -1.3, whiteSpace: "pre", opacity: 0.35 + 0.65 * q, transform: `translateY(${(1 - q) * 8}px)` }}>
        {c.ws.map((w, i) => { const s = p(t, w.t - 0.04, 0.12), tone = TONE.find(([r]) => r.test(w.w))?.[1] ?? K.ink; return <span key={i} style={{ color: s > 0.5 ? tone : "#a9b0bb" }}>{w.w}{i < c.ws.length - 1 ? " " : ""}</span>; })}
      </div>
    </div>
  );
};

/** Largest size up to `max` at which a heavy headline fits in `w` pixels. */
export const fit = (text: string, w: number, max: number) => Math.floor(Math.min(max, w / (text.length * 0.5)));

// ---------- sounds (mixed under the voice by studio/sfx.py) ----------
export type Sfx = { t: number; k: "key" | "click" | "pop" | "land" | "whoosh" | "chime"; d?: number; f?: number };
export const typingSfx = (pages: TermPage[]): Sfx[] =>
  pages.flatMap((pg) => pg.lines.filter((x) => (x.k ?? "cmd") === "cmd").flatMap((x) =>
    [...x.s].flatMap((c, i) => (i % 2 === 0 && c !== " " ? [{ t: x.t + i / (x.cps ?? 42), k: "key" as const }] : []))));
export const clickSfx = (keys: CurKey[]): Sfx[] => keys.filter((k) => k.click).map((k) => ({ t: k.t + (k.d ?? 0.8) + 0.05, k: "click" as const }));
export type Meta = { ep: number; end: number; chapters: { t: number; name: string }[]; sfx: Sfx[] };

// ---------- the episode frame ----------
/** In check frames only: report boxes whose text does not fit. */
const Lint: React.FC = () => {
  const f = useCurrentFrame();
  React.useEffect(() => {
    if (!(getInputProps() as any).lint) return;
    document.querySelectorAll<HTMLElement>("[data-box]").forEach((el) => {
      const dx = el.scrollWidth - el.clientWidth, dy = el.scrollHeight - el.clientHeight;
      if (dx > 6 || dy > 6) console.error(`LINT t=${(f / 30).toFixed(2)} text does not fit (${dx > 6 ? `${dx}px too wide` : `${dy}px too tall`}): "${(el.innerText || "").replace(/\s+/g, " ").slice(0, 60)}"`);
    });
  });
  return null;
};
export const Studio: React.FC<{ ep: number; total?: number; words: WordT[][]; chapters: Meta["chapters"]; end: number; cursor: CurKey[]; cams: Record<string, CamKey[]>; children: React.ReactNode }> = ({ ep, total = 140, words, chapters, end, cursor, cams, children }) => {
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Paper />
      {children}
      <Header ep={ep} total={total} chapters={chapters} end={end} />
      <Caption chunks={chunks} />
      <Cursor keys={cursor} cams={cams} />
      {(getInputProps() as any).audio ? <Audio src={staticFile((getInputProps() as any).audio)} /> : null}
      <Lint />
    </AbsoluteFill>
  );
};
