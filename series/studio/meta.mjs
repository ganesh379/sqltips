// Load the episode module outside the browser: catches wrong word cues before any frame is drawn,
// and writes build/meta.json (length, chapters, sounds) for the other steps.
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const out = path.resolve(process.argv[2]); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: ["src/studio/current.tsx"], bundle: true, platform: "node", format: "cjs", outfile: `${out}/episode.cjs`, logLevel: "error", jsx: "automatic" });
try {
  const m = (await import(pathToFileURL(`${out}/episode.cjs`).href)).default.META;
  const bad = m.sfx.filter((s) => !(s.t >= 0 && s.t < m.end));
  if (bad.length) throw new Error(`STUDIO: ${bad.length} sounds fall outside the video: ${JSON.stringify(bad.slice(0, 3))}`);
  m.chapters.forEach((c, i) => { if (i && c.t <= m.chapters[i - 1].t) throw new Error(`STUDIO: chapter "${c.name}" does not come after the one before it`); });
  fs.writeFileSync(`${out}/meta.json`, JSON.stringify(m)); console.log(`episode ${m.ep}: ${m.end.toFixed(2)} s, ${m.chapters.length} chapters, ${m.sfx.length} sounds`);
} catch (e) { console.error(`ERROR ${e.message}`); process.exit(1); }
