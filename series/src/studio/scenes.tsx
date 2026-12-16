// Ready-made scenes for the "Studio" look. An episode fills these with its own words and times and
// spends its effort on the one thing that must be custom: the living diagram in the middle.
import React from "react";
import { Abs, Badge, CamKey, Card, Icon, K, MONO, Node, SANS, Txt, Wire, World, fit, io, lin, mix, on, p, pop, useT } from "./kit";

/** 0 to 3 s. Big words that turn dark as they are spoken, a command bar, and up to 5 parts that fan out of it. */
export const HookScene: React.FC<{ b: number; cam: CamKey[]; lines: { s: string; at: number; tone?: string }[][]; prompt?: string; cmd: string; parts: { icon: string; name: string; tone?: string }[]; partsAt: number }> = ({ b, cam, lines, prompt = "appdb=# ", cmd, parts, partsAt }) => {
  const t = useT(), size = Math.min(124, ...lines.map((ln) => fit(ln.map((x) => x.s).join(""), 930, 124)));
  const step = size * 0.984, top = 40 + (4 - lines.length) * 61;
  return (
    <World a={0} b={b} cam={cam} from="none">
      {lines.map((ln, i) => (
        <Abs key={i} x={40} y={top + i * step} style={{ fontFamily: SANS, fontSize: size, fontWeight: 790, letterSpacing: -size * 0.0444, lineHeight: 1, whiteSpace: "pre" }}>
          {ln.map((x, j) => <span key={j} style={{ color: t > x.at - 0.05 ? x.tone ?? K.ink : "#b4bac4" }}>{x.s}</span>)}
        </Abs>
      ))}
      <Abs x={40} y={590} w={920} h={104} style={{ background: K.term, borderRadius: 99, display: "flex", alignItems: "center", padding: "0 44px", fontFamily: MONO, fontSize: 38, color: "#fff", whiteSpace: "pre", boxShadow: "0 40px 70px -26px rgba(16,20,26,.6)" }}>
        <span style={{ color: "#7f8b9b" }}>{prompt}</span>{cmd.slice(0, 9 + Math.floor(t * 12))}<span style={{ width: 20, height: 42, background: "#fff", marginLeft: 4, opacity: Math.floor(t * 2.5) % 2 ? 0.2 : 1 }} />
      </Abs>
      {parts.map(({ icon, name, tone }, i) => {
        const at = partsAt + 0.1 + i * 0.2, q = pop(t, at, 0.5), x = 40 + (5 - parts.length) * 94 + i * 188;
        return <React.Fragment key={name}>
          <Wire pts={[[500, 694], [500, 752], [x + 84, 752], [x + 84, 806]]} draw={p(t, at - 0.15, 0.45)} />
          {q > 0 ? <Abs x={x} y={806} w={168} h={150} style={{ background: "#fff", border: `3px solid ${K.line}`, borderRadius: 28, opacity: Math.min(1, q * 2), transform: `scale(${mix(0.7, 1, q)})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: SANS, fontSize: fit(name, 150, 30), fontWeight: 660 }}><Icon n={icon} size={48} color={tone ?? K.ink} />{name}</Abs> : null}
        </React.Fragment>;
      })}
    </World>
  );
};

/** Episode card: rolling number, the title in two lines, and three stops that preview the journey. */
export const TitleScene: React.FC<{ a: number; b: number; cam: CamKey[]; ep: number; total?: number; phase: string; rollAt: number; title: [string, string]; titleAt: number; lineAt: number; lineY?: number; stops: { icon: string; name: string; at: number; lag?: number; tone?: string }[]; travelAt: number }> = ({ a, b, cam, ep, total = 140, phase, rollAt, title, titleAt, lineAt, lineY = 572, stops, travelAt }) => {
  const t = useT(), roll = io(t, rollAt, 0.9), pk = lin(t, travelAt, 1.1);
  const ds = String(ep).split(""), last = Number(ds[ds.length - 1]), head = ds.slice(0, -1), size = Math.min(fit(title[0], 815, 97), fit(title[1], 825, 97));
  return (
    <World a={a} b={b} cam={cam} from="right">
      <Card x={30} y={0} w={940} h={900}>
        <Txt x={64} y={58} size={27} weight={680} color={K.sub} ls={2.5}>{phase.toUpperCase()}</Txt>
        <Abs x={58} y={104} w={560} style={{ height: 210, overflow: "hidden", fontFamily: MONO, fontWeight: 640, fontSize: 210, lineHeight: "210px", letterSpacing: -14 }}>
          {head.map((d, i) => <span key={i} style={{ position: "absolute", left: i * 112 }}>{d}</span>)}
          {[8, 9, 10].map((d, i) => <span key={d} style={{ position: "absolute", left: head.length * 112, top: (i - mix(0, 2, roll)) * 210 }}>{(last + d) % 10}</span>)}
        </Abs>
        <Txt x={96 + ds.length * 112} y={236} size={40} color={K.faint} weight={560}>of {total}</Txt>
        {title.map((s, i) => { const q = p(t, titleAt + i * 0.28, 0.6); return <Txt key={s} x={62} y={356 + i * 104 + (1 - q) * 30} size={size} weight={780} o={q} ls={-size * 0.0433}>{s}</Txt>; })}
        <Wire pts={[[62, lineY], [62 + 792, lineY]]} draw={p(t, lineAt, 0.7)} color={K.wal} w={7} />
        {stops.map(({ icon, name, at, lag = 0, tone }, i) => { const q = pop(t, at - 0.45, 0.5), hot = t > at + lag ? 1 : 0; return <React.Fragment key={name}>
          {i < stops.length - 1 ? <Wire pts={[[224 + i * 300, 724], [366 + i * 300, 724]]} draw={p(t, at - 0.1, 0.4)} w={4} /> : null}
          <Node x={64 + i * 300} y={650} w={164} h={150} title="" show={q} hot={hot} tone={tone ?? K.ink}><Abs x={0} y={22} w={158} style={{ textAlign: "center" }}><Icon n={icon} size={52} color={hot && tone ? tone : K.ink} /><div style={{ fontFamily: SANS, fontSize: fit(name, 150, 31), fontWeight: 660 }}>{name}</div></Abs></Node>
        </React.Fragment>; })}
        {pk > 0 && pk < 1 ? <Abs x={216 + pk * 450} y={712} w={26} style={{ height: 26, borderRadius: 9, background: K.wal }} /> : null}
      </Card>
    </World>
  );
};

/** Explanation card under a terminal (y 712). Use 2 of w 456 (x 30, 514) or 3 of w 300 (x 30, 350, 670). */
export const Info: React.FC<{ x: number; w: number; at: number; big: string; small: string; tone: string; bg: string; y?: number }> = ({ x, w, at, big, small, tone, bg, y = 712 }) => {
  const q = pop(useT(), at, 0.5);
  return q <= 0 ? null : <Abs x={x} y={y} w={w} h={186} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${tone}`, padding: "24px 26px", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)`, boxShadow: "0 26px 46px -24px rgba(24,32,48,.35)" }}>
    <span style={{ display: "inline-block", fontFamily: MONO, fontSize: 33, fontWeight: 720, color: tone, background: bg, borderRadius: 12, padding: "5px 14px" }}>{big}</span>
    <div style={{ fontFamily: SANS, fontSize: 31, fontWeight: 640, letterSpacing: -0.5, lineHeight: 1.16, marginTop: 15 }}>{small}</div>
  </Abs>;
};

/** Three live status tiles under a terminal: they answer "where is it now?" while commands run. */
export type TileState = { s: string; st: "ok" | "no" | "bad" | "idle"; at: number };
export const StateTiles: React.FC<{ from: number; question: string; tiles: { icon: string; name: string; tone?: string; now: TileState }[]; flows?: { on: number; draw: number; from: 0 | 1 | 2; to: 0 | 1 | 2; tone: string; label: string }[] }> = ({ from, question, tiles, flows = [] }) => {
  const t = useT(), q = p(t, from, 0.6), cx = (i: number) => 180 + i * 320;
  if (q <= 0) return null;
  return <Abs x={0} y={0} w={1} h={1} style={{ opacity: q }}>
    <Txt x={40} y={692 + (1 - q) * 30} size={33} weight={700}>{question}</Txt>
    {tiles.map(({ icon, name, tone, now: { s, st, at } }, i) => {
      const c = st === "ok" ? [K.ok, K.okBg] : st === "bad" ? [K.bad, K.badBg] : [K.sub, K.soft], k = pop(t, at, 0.45);
      return <Abs key={name} x={30 + i * 320} y={752 + (1 - q) * 40} w={300} h={196} style={{ background: "#fff", borderRadius: 30, border: `3px solid ${st === "ok" ? K.ok : st === "bad" ? K.bad : K.line}`, boxShadow: "0 26px 46px -26px rgba(24,32,48,.35)" }}>
        <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "22px 22px 0", fontFamily: SANS, fontSize: 30, fontWeight: 670, letterSpacing: -0.6, whiteSpace: "nowrap" }}><Icon n={icon} size={35} color={tone ?? K.ink} />{name}</div>
        {st === "idle" ? null : <div style={{ margin: "20px 20px 0", height: 80, borderRadius: 19, background: c[1], color: c[0], display: "flex", gap: 10, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 33, fontWeight: 700, transform: `scale(${mix(0.7, 1, k)})`, whiteSpace: "nowrap" }}>{st === "no" ? null : <Icon n={st === "ok" ? "check" : "x"} size={34} color={c[0]} sw={3} />}{s}</div>}
      </Abs>;
    })}
    {flows.map((f, i) => f.on > 0 ? <React.Fragment key={i}>
      <Wire pts={[[cx(f.from), 958], [cx(f.from), 1004], [cx(f.to), 1004], [cx(f.to), 960]]} draw={f.draw} color={f.tone} w={5} arrow flow={f.on} />
      <Badge x={(cx(f.from) + cx(f.to)) / 2 - f.label.length * 8.5} y={984} show={f.on} bg={f.tone}>{f.label}</Badge>
    </React.Fragment> : null)}
  </Abs>;
};

/** "Common mistake": the wrong belief is written as it is spoken, struck out, then answered. */
export const MythScene: React.FC<{ a: number; b: number; cam: CamKey[]; label?: string; labelAt: number; wrong: { s: string; at: number }[]; right: React.ReactNode; rightAt: number; lanes: { a: string; b: string; c: string; tone: string; at: number }[] }> = ({ a, b, cam, label = "Common mistake", labelAt, wrong, right, rightAt, lanes }) => {
  const t = useT(), st = p(t, rightAt - 0.1, 0.5), g = p(t, rightAt), size = Math.min(...wrong.map((x) => fit(x.s, 840, 82)));
  if (Math.min(...wrong.map((x) => x.at)) > rightAt - 0.6) throw new Error("STUDIO: MythScene shows the answer before the mistake is spoken; check the word index in rightAt");
  return (
    <World a={a} b={b} cam={cam} from="right">
      <Card x={30} y={0} w={940} h={960}>
        <Badge x={56} y={54} show={pop(t, labelAt)} bg={K.badBg} color={K.bad} icon="x" size={31}>{label}</Badge>
        {wrong.map(({ s, at }, i) => { const y = 168 + i * 100, w = Math.min(846, s.length * size * 0.463); return <React.Fragment key={i}>
          <Txt x={56} y={y} size={size} weight={760} ls={-size * 0.0415} o={p(t, at - 0.35) * (1 - st * 0.6)}>{s}</Txt>
          <Wire pts={[[50, y + size * 0.66], [56 + w, y + size * 0.66]]} draw={p(t, rightAt - 0.1 + i * 0.15, 0.45)} color={K.bad} w={9} />
        </React.Fragment>; })}
        <Abs x={56} y={432} w={828} h={190} style={{ borderRadius: 32, background: K.okBg, opacity: g, transform: `translateY(${(1 - g) * 40}px)`, display: "flex", alignItems: "center", gap: 26, padding: "0 36px", fontFamily: SANS, fontSize: 60, fontWeight: 750, letterSpacing: -2.2, color: K.ok, lineHeight: 1.1, whiteSpace: "pre" }}><Icon n="check" size={80} color={K.ok} sw={2.8} /><span>{right}</span></Abs>
        {lanes.map((L, i) => <Abs key={i} x={56} y={672 + i * 124} w={830} h={104} style={{ opacity: p(t, L.at, 0.5), display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontSize: 30, fontWeight: 650, whiteSpace: "nowrap" }}><span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 700, color: "#fff", background: L.tone, borderRadius: 14, padding: "13px 0", width: 216, textAlign: "center", flex: "none" }}>{L.a}</span><span style={{ color: K.faint }}>→</span>{L.b}<span style={{ color: K.faint }}>→</span><span style={{ color: L.tone }}>{L.c}</span></Abs>)}
      </Card>
    </World>
  );
};

/** Recap: 3 or 4 rows, each on its own word. `focus` rows stay bright from `focusAt` for the last line. */
export const RecapScene: React.FC<{ a: number; b: number; cam: CamKey[]; title: string; rows: { at: number; icon: string; a: string; b: string; tone: string; bg: string }[]; focusAt?: number; focus?: number[] }> = ({ a, b, cam, title, rows, focusAt = 1e9, focus = [] }) => {
  const t = useT();
  return (
    <World a={a} b={b} cam={cam} from="right">
      <Card x={30} y={0} w={940} h={960}>
        <Txt x={56} y={44} size={27} weight={680} color={K.sub} ls={2.5}>RECAP</Txt>
        <Txt x={56} y={84} size={fit(title, 830, 76)} weight={770} ls={-3.2}>{title}</Txt>
        {rows.map((r, i) => { const q = p(t, r.at, 0.55), f = t > focusAt, hot = f && focus.includes(i); return <Abs key={i} x={56} y={218 + i * 176 + (1 - q) * 40} w={828} h={152} style={{ borderRadius: 30, border: `${hot ? 5 : 3}px solid ${hot ? r.tone : K.line}`, background: "#fff", opacity: q * (f && !hot ? 0.4 : 1), display: "flex", alignItems: "center", gap: 26, padding: "0 28px", fontFamily: SANS, boxShadow: hot ? "0 26px 40px -22px rgba(24,32,48,.4)" : "none", whiteSpace: "nowrap" }}>
          <span style={{ width: 88, height: 88, borderRadius: 24, background: r.bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Icon n={r.icon} size={50} color={r.tone} sw={2.2} /></span>
          <span><div style={{ fontSize: 42, fontWeight: 720, letterSpacing: -1.3 }}>{r.a}</div><div style={{ fontSize: 29, fontWeight: 520, color: K.sub }}>{r.b}</div></span>
        </Abs>; })}
      </Card>
    </World>
  );
};

/** Last card: next episode, a small preview drawing (children, y 350 to 600), Follow button, share line. */
export const OutroScene: React.FC<{ a: number; b: number; cam: CamKey[]; next: number; title: { s: string; at: number }[]; followAt: number; sendAt: number; children?: React.ReactNode }> = ({ a, b, cam, next, title, followAt, sendAt, children }) => {
  const t = useT(), f = followAt, size = Math.min(...title.map((x) => fit(x.s, 840, 100)));
  return (
    <World a={a} b={b + 5} cam={cam}>
      <Card x={30} y={0} w={940} h={900}>
        <Txt x={60} y={54} size={30} weight={690} color={K.wal} ls={0.5}>Next up: Episode {next}</Txt>
        {title.map((x, i) => <Txt key={i} x={58} y={104 + i * 106} size={size} weight={785} ls={-size * 0.044} o={0.25 + 0.75 * p(t, x.at - 0.15)}>{x.s}</Txt>)}
        {children}
        <Abs x={60} y={636} w={818} style={{ height: 3, background: K.line }} />
        <Abs x={60} y={690} w={104} h={104} style={{ background: K.ink, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n="db" size={62} color="#ff8a2a" sw={2.1} /></Abs>
        <Txt x={186} y={696} size={41} weight={740}>@daily_sql_notes</Txt>
        <Txt x={186} y={750} size={29} color={K.sub}>A new episode every day</Txt>
        <Abs x={620} y={700} w={258} h={86} style={{ borderRadius: 99, background: t > f + 0.05 ? K.okBg : K.ink, color: t > f + 0.05 ? K.ok : "#fff", fontFamily: SANS, fontSize: 35, fontWeight: 720, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${1 - 0.07 * on(t, f - 0.1, f + 0.08, 0.1)})` }}>{t > f + 0.05 ? <><Icon n="check" size={36} color={K.ok} sw={3} />Following</> : "Follow"}</Abs>
      </Card>
      {t > sendAt - 0.3 ? <Badge x={216} y={950} show={pop(t, sendAt - 0.15, 0.5)} bg={K.wal} icon="send" size={39}>Send this to a friend</Badge> : null}
    </World>
  );
};
