// Check frames. Usage: node studio/stills.mjs <outDir> t1 t2 ...  Prints LINT lines for text that does not fit.
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import fs from "node:fs";
const [out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const roots = ["/opt/pw-browsers", `${process.env.HOME}/.cache/ms-playwright`].filter((d) => fs.existsSync(d));
const exe = [process.env.REMOTION_BROWSER, ...roots.flatMap((d) => fs.readdirSync(d).filter((x) => x.startsWith("chromium_headless_shell")).map((x) => `${d}/${x}/chrome-headless-shell-linux64/chrome-headless-shell`))].find((x) => x && fs.existsSync(x));
const inputProps = { lint: true }, serveUrl = await bundle({ entryPoint: "src/index.ts" }), b = await openBrowser("chrome", { browserExecutable: exe });
const c = await selectComposition({ serveUrl, id: "Studio", puppeteerInstance: b, browserExecutable: exe, inputProps }), seen = new Set();
for (const t of ts.map(Number)) {
  const frame = Math.max(0, Math.min(c.durationInFrames - 1, Math.round(t * 30)));
  await renderStill({ composition: c, serveUrl, frame, inputProps, output: `${out}/${t.toFixed(2).padStart(6, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 88, puppeteerInstance: b, browserExecutable: exe,
    onBrowserLog: (l) => { if (l.type !== "error") return; const k = l.text.replace(/t=[\d.]+ /, ""); if (!seen.has(k)) { seen.add(k); console.log(l.text); } } });
}
await b.close({ silent: true });
console.log(`${ts.length} frames, ${[...seen].filter((x) => x.includes("LINT")).length} text-fit problems`);
process.exit(0);
