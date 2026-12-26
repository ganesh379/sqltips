// Telugu variant of the Studio kit for the YouTube channel "PostgreSQL DBA Telugu".
// Everything from ../studio/kit is re-exported; what is defined here replaces the English version:
// the Telugu font, clock (Telugu words as cues), the branded frame (Studio), captions, hook and closing card.
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Abs, CamKey, Card, CurKey, Cursor, Icon, K, MONO, Meta, Paper, SANS, Txt, Wire, WordT, World, lin, mix, on, p, pop, useT } from "../studio/kit";
export * from "../studio/kit";

// The Telugu font joins the families "StudioInter" and "StudioMono" for Telugu letters only,
// so every English scene and component can show Telugu without changes.
if (typeof document !== "undefined") {
  const h = delayRender("telugu font");
  Promise.all(["StudioInter", "StudioMono"].map(async (name) => {
    const ff = new FontFace(name, `url(${staticFile("fonts/notosanstelugu.woff2")}) format("woff2")`, { weight: "100 900", unicodeRange: "U+0951-0952, U+0964-0965, U+0C00-0C7F, U+200C-200D, U+25CC" });
    await ff.load(); (document.fonts as any).add(ff);
  })).then(() => continueRender(h));
}

/** Brand colours of the channel. Yellow is for branding only: header, captions, closing card. */
export const Y = { yellow: "#FFDE59", black: "#0b0c0f", white: "#ffffff" };
export const CHANNEL = "PostgreSQL DBA Telugu", HANDLE = "@PostgresqlDba-Telugu";

// ---------- time ----------
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9_ఀ-౿]/g, "");
/** Same as the English clock, but Telugu words work as cues too: w(3, "ముందే"). */
export const clock = (words: WordT[][]) => ({
  l: (i: number) => words[i][0].t,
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

// ---------- more icons ----------
const MORE: Record<string, string> = {
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9.2C7.5 20 4 17 4 12V6z", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.5 3.6-7 8-7s8 2.5 8 7",
  gauge: "M4.5 18a9 9 0 1 1 15 0M12 14l4-5", lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", loop: "M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4",
  grow: "M4 18l6-6 4 4 7-9M21 12V7h-5", copy: "M8 8h12v12H8zM4 16V4h12", broom: "M14 3l-4 9M6 12h9l2 9H4z", bars: "M5 20V11M12 20V5M19 20v-6",
  folder: "M3 6.5h6.5l2 2.2H21V19H3z", table: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9",
  file: "M6 3h8l4 4v14H6zM14 3v4h4", link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  pkg: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9", cloud: "M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 11 3.5 3.5 0 0 0 7 18z",
  term: "M3 5h18v14H3zM7 10l3 2-3 2M12 15h5", power: "M12 3v8M7 6.5a7 7 0 1 0 10 0", wrench: "M15 4a5 5 0 0 0-5 6.5L4 16.5V20h3.5l6-6A5 5 0 0 0 20 9l-3 1-2-2 1-3z",
};
export const Ico: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 34, color = K.ink, sw = 1.9 }) =>
  MORE[n] ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d={MORE[n]} /></svg> : <Icon n={n} size={size} color={color} sw={sw} />;

// ---------- Telugu text ----------
/** Text that may hold Telugu: more line height, never negative letter spacing. */
export const Te: React.FC<{ x: number; y: number; size: number; w?: number; weight?: number; color?: string; o?: number; align?: any; children: React.ReactNode }> = ({ x, y, size, w, weight = 700, color = K.ink, o = 1, align, children }) => (
  <Abs x={x} y={y} w={w} style={{ fontFamily: SANS, fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1.42, letterSpacing: 0, whiteSpace: w ? "normal" : "pre", textAlign: align }}>{children}</Abs>
);
/** Rough width in em of a word in the caption font. */
export const em = (s: string) => [...s].reduce((a, c) => a + (/[ా-ౖఁ-ః]/.test(c) ? (/[ు-ౄం]/.test(c) ? 0.4 : 0.1) : /[అ-హ]/.test(c) ? 0.74 : /[A-Z]/.test(c) ? 0.68 : /[a-z0-9]/.test(c) ? 0.56 : 0.3), 0);

// ---------- branding ----------
/** The channel logo, drawn from scratch: a black database cylinder with white gaps and DBA in yellow. */
export const Logo: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none" }}>
    <path d="M12 20v60c0 8 17 14 38 14s38-6 38-14V20z" fill={Y.black} /><ellipse cx={50} cy={20} rx={38} ry={14} fill={Y.black} />
    <path d="M12 23c0 8 17 14 38 14s38-6 38-14" fill="none" stroke="#fff" strokeWidth={4.5} /><path d="M12 66c0 8 17 14 38 14s38-6 38-14" fill="none" stroke="#fff" strokeWidth={4.5} />
    <text x={50} y={67} textAnchor="middle" fontFamily={SANS} fontSize={30} fontWeight={850} fill={Y.yellow} letterSpacing={0.5}>DBA</text>
  </svg>
);
/** The picture is centred a little left of the middle: the YouTube Shorts buttons cover the right edge. */
export const MID = 500;
const HeaderTe: React.FC<{ ep: number; total: number; chapters: Meta["chapters"]; end: number }> = ({ ep, total, chapters, end }) => {
  const t = useT(); let ci = 0; chapters.forEach((c, i) => { if (t >= c.t) ci = i; });
  const c = chapters[ci], q = p(t, c.t, 0.35), n = chapters.length, W = 700, gap = 8, sw = (W - 64 - gap * (n - 1)) / n;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 296, background: `linear-gradient(${K.bg} 88%, rgba(243,244,247,0))` }} />
      <div style={{ position: "absolute", left: MID - W / 2, top: 82, width: W, height: 132, borderRadius: 36, background: Y.black, boxShadow: "0 18px 34px -16px rgba(11,12,15,.5)" }}>
        <div style={{ position: "absolute", left: 20, top: 16, width: 84, height: 84, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={68} /></div>
        <div style={{ position: "absolute", left: 124, top: 22, fontFamily: SANS, color: "#fff", whiteSpace: "nowrap" }}>
          <div style={{ fontSize: 38, fontWeight: 760, letterSpacing: -0.6, lineHeight: 1.15 }}>{CHANNEL}</div>
          <div style={{ fontSize: 25, fontWeight: 640, color: Y.yellow, lineHeight: 1.35 }}>Ep {ep} of {total}</div>
        </div>
        {chapters.map((k, i) => { const e = chapters[i + 1]?.t ?? end; return <div key={i} style={{ position: "absolute", left: 32 + i * (sw + gap), top: 113, width: sw, height: 7, borderRadius: 9, background: "#3a3d45", overflow: "hidden" }}><div style={{ width: `${lin(t, k.t, e - k.t) * 100}%`, height: 7, background: Y.yellow }} /></div>; })}
      </div>
      <div style={{ position: "absolute", left: MID - 400, top: 226, width: 800, textAlign: "center", fontFamily: SANS, fontSize: 31, fontWeight: 720, color: K.ink, opacity: q, lineHeight: 1.42, transform: `translateY(${(1 - q) * 10}px)` }}>{c.name}</div>
    </>
  );
};
const Watermark: React.FC = () => <div style={{ position: "absolute", left: MID - 300, top: 1508, width: 600, textAlign: "center", fontFamily: SANS, fontSize: 27, fontWeight: 680, color: K.ink, opacity: 0.5 }}>{HANDLE}</div>;

// ---------- captions ----------
type Chunk = { ws: WordT[]; a: number; b: number };
const CAP = 56, CAPW = 830, MAXEM = (CAPW / CAP) * 1.72;   // two lines, with room for uneven wrapping
/** Short words that belong to the word before them: never start a line or a caption with one. */
const GLUE = /^(ని|కి|లో|గా|కూడా|వరకు|నుంచి|తో|కు|ను)[.,?!]?$/;
export const chunkTe = (lines: WordT[][]): Chunk[] => {
  const out: WordT[][] = [], len = (x: WordT[]) => x.reduce((a, y) => a + em(y.w) + 0.28, 0);
  for (const l of lines) {
    const sents: WordT[][] = [[]];
    l.forEach((w, i) => { sents[sents.length - 1].push(w); if (/[.?!]$/.test(w.w) && l[i + 1]) sents.push([]); });
    for (let i = sents.length - 1; i > 0; i--) if (len(sents[i - 1]) + len(sents[i]) <= MAXEM && Math.min(sents[i - 1].length, sents[i].length) <= 2) sents.splice(i - 1, 2, [...sents[i - 1], ...sents[i]]);
    for (const s of sents) {
      // a long sentence becomes 2 or more captions of similar length, cut after a comma when there is one near
      let rest = s;
      while (len(rest) > MAXEM) {
        const goal = len(rest) / Math.ceil(len(rest) / MAXEM); let best = 1, cost = 1e9;
        for (let k = 1; k < rest.length; k++) { const a = len(rest.slice(0, k)); if (a > MAXEM) break; const c = Math.abs(a - goal) - (/,$/.test(rest[k - 1].w) ? 5 : 0) + (GLUE.test(rest[k].w) ? 30 : 0); if (c < cost) { cost = c; best = k; } }
        out.push(rest.slice(0, best)); rest = rest.slice(best);
      }
      out.push(rest);
    }
  }
  return out.map((ws, i) => ({ ws, a: ws[0].t - 0.08, b: out[i + 1] ? out[i + 1][0].t - 0.08 : 1e9 }));
};
const CaptionTe: React.FC<{ chunks: Chunk[]; until: number }> = ({ chunks, until }) => {
  const t = useT(), c = chunks.find((x) => t >= x.a && t < x.b);
  if (!c || t > until) return null;
  const q = p(t, c.a, 0.2); let now = -1; c.ws.forEach((w, i) => { if (t >= w.t - 0.05) now = i; });
  return (
    <div style={{ position: "absolute", left: MID - 460, top: 1306, width: 920, height: 190, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div data-box="1" style={{ background: Y.black, borderRadius: 32, padding: "9px 34px 13px", maxWidth: CAPW + 72, boxSizing: "border-box", fontFamily: SANS, fontSize: CAP, fontWeight: 700, lineHeight: 1.44, letterSpacing: 0, textAlign: "center", textWrap: "balance" as any, opacity: 0.4 + 0.6 * q, transform: `translateY(${(1 - q) * 8}px)` }}>
        {c.ws.map((w, i) => <React.Fragment key={i}><span style={{ color: i === now ? Y.yellow : i < now ? "#ffffff" : "#a6acb8" }}>{w.w}</span>{i < c.ws.length - 1 ? (GLUE.test(c.ws[i + 1].w) ? "\u00a0" : " ") : ""}</React.Fragment>)}
      </div>
    </div>
  );
};

// ---------- the episode frame ----------
export const Lint: React.FC = () => {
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
/**
 * Scenes are drawn exactly as in the English kit (screen y 300 to 1410, x 20 to 1060), then this stage shrinks them
 * to 90% so that captions and watermark end above the Shorts title and the right edge stays free.
 */
export const Studio: React.FC<{ ep: number; total?: number; words: WordT[][]; chapters: Meta["chapters"]; end: number; cursor: CurKey[]; cams: Record<string, CamKey[]>; children: React.ReactNode }> = ({ ep, total = 140, words, chapters, end, cursor, cams, children }) => {
  const chunks = React.useMemo(() => chunkTe(words), [words]);
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Paper />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${MID - 540 * 0.9}px, ${300 - 300 * 0.9}px) scale(0.9)` }}>{children}<Cursor keys={cursor} cams={cams} /></AbsoluteFill>
      <HeaderTe ep={ep} total={total} chapters={chapters} end={end} />
      <div style={{ position: "absolute", left: 0, top: 1300, width: 1080, height: 620, background: `linear-gradient(rgba(243,244,247,0), ${K.bg} 22px)` }} />
      <CaptionTe chunks={chunks} until={end} />
      <Watermark />
      {(getInputProps() as any).audio ? <Audio src={staticFile((getInputProps() as any).audio)} /> : null}
      <Lint />
    </AbsoluteFill>
  );
};

// ---------- ready scenes ----------
/** 0 to 4 s. Big Telugu and English words that turn dark as they are spoken, a command bar and up to 5 parts. */
export const HookTe: React.FC<{ b: number; cam: CamKey[]; lines: { s: string; at: number; tone?: string }[][]; prompt: string; cmd: string; cmdAt: number; parts: { icon: string; name: string; tone?: string }[]; partsAt: number; size?: number }> = ({ b, cam, lines, prompt, cmd, cmdAt, parts, partsAt, size = 120 }) => {
  const t = useT(), step = size * 1.3;
  return (
    <World a={0} b={b} cam={cam} from="none">
      {lines.map((ln, i) => <Abs key={i} x={36} y={10 + i * step} style={{ fontFamily: SANS, fontSize: size, fontWeight: 790, lineHeight: 1.42, whiteSpace: "pre" }}>{ln.map((x, j) => <span key={j} style={{ color: t > x.at - 0.05 ? x.tone ?? K.ink : "#b4bac4" }}>{x.s}</span>)}</Abs>)}
      <Abs x={40} y={60 + lines.length * step} w={920} h={104} style={{ background: K.term, borderRadius: 99, display: "flex", alignItems: "center", padding: "0 44px", fontFamily: MONO, fontSize: 38, color: "#fff", whiteSpace: "pre", boxShadow: "0 40px 70px -26px rgba(16,20,26,.6)" }}>
        <span style={{ color: "#7f8b9b" }}>{prompt}</span>{cmd.slice(0, Math.max(0, Math.floor((t - cmdAt) * 14)))}<span style={{ width: 20, height: 42, background: "#fff", marginLeft: 4, opacity: Math.floor(t * 2.5) % 2 ? 0.2 : 1 }} />
      </Abs>
      {parts.map(({ icon, name, tone }, i) => {
        const at = partsAt + i * 0.22, q = pop(t, at, 0.5), x = 40 + (5 - parts.length) * 94 + i * 188, y = 60 + lines.length * step + 104;
        return <React.Fragment key={name}>
          <Wire pts={[[500, y], [500, y + 50], [x + 84, y + 50], [x + 84, y + 98]]} draw={p(t, at - 0.15, 0.45)} />
          {q > 0 ? <Abs x={x} y={y + 98} w={168} h={150} style={{ background: "#fff", border: `3px solid ${K.line}`, borderRadius: 28, opacity: Math.min(1, q * 2), transform: `scale(${mix(0.7, 1, q)})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: 30, fontWeight: 680 }}><Ico n={icon} size={50} color={tone ?? K.ink} />{name}</Abs> : null}
        </React.Fragment>;
      })}
    </World>
  );
};

/** Closing card: the next episode, a small preview (children, y 330 to 590) and the channel with the Subscribe button. */
export const OutroTe: React.FC<{ a: number; b: number; cam: CamKey[]; next: number; title: { s: string; at: number }[]; subAt: number; children?: React.ReactNode }> = ({ a, b, cam, next, title, subAt, children }) => {
  const t = useT(), done = t > subAt + 0.05, size = Math.min(94, ...title.map((x) => 840 / em(x.s)));
  return (
    <World a={a} b={b + 5} cam={cam}>
      <Card x={30} y={0} w={940} h={960}>
        <Txt x={60} y={50} size={31} weight={700} color={K.sub}>Next: Episode {next}</Txt>
        {title.map((x, i) => <Txt key={i} x={58} y={102 + i * 104} size={size} weight={785} ls={-1.5} o={0.25 + 0.75 * p(t, x.at - 0.15)}>{x.s}</Txt>)}
        {children}
        <Abs x={40} y={630} w={860} h={290} style={{ background: Y.black, borderRadius: 40 }}>
          <Abs x={32} y={32} w={112} h={112} style={{ background: "#fff", borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={90} /></Abs>
          <Txt x={170} y={38} size={45} weight={760} color="#fff">{CHANNEL}</Txt>
          <Txt x={170} y={96} size={29} weight={560} color="#b9bec8">{HANDLE}</Txt>
          <Abs x={32} y={170} w={796} h={92} style={{ borderRadius: 99, background: done ? "#fff" : Y.yellow, color: Y.black, fontFamily: SANS, fontSize: 46, fontWeight: 780, lineHeight: 1.42, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${1 - 0.05 * on(t, subAt - 0.1, subAt + 0.08, 0.1) + 0.02 * Math.max(0, Math.sin((t - subAt) * 4)) * (done ? 1 : 0)})` }}>{done ? <Icon n="check" size={44} color={K.ok} sw={3.2} /> : null}Subscribe చేయండి</Abs>
        </Abs>
      </Card>
    </World>
  );
};
