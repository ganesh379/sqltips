// File access for site-update.mjs.
//   liveIO  — reads the current live files over HTTPS and collects changes,
//             which index.js then deploys in one Hosting release.
//   localIO — reads/writes the site folder directly (Firebase emulator).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { listFiles, liveVersion } from './hosting.js';

export function liveIO(site) {
  const changes = new Map();
  const origin = `https://${site}.web.app`;
  const stamp = Date.now();
  // One IO object is one release, so a page only needs downloading once
  const seen = new Map();
  const load = path => {
    if (!seen.has(path)) seen.set(path, download(path));
    return seen.get(path);
  };
  async function download(path) {
      const res = await fetch(`${origin}${path}?v=${stamp}`, { headers: { 'cache-control': 'no-cache' } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Could not read ${path} from the live site (HTTP ${res.status})`);
      const text = await res.text();
      // Firebase serves 404.html with status 404, but guard against HTML fallbacks for JSON/XML anyway
      if (/\.(json|xml)$/.test(path) && text.trimStart().startsWith('<!')) return null;
      return text;
  }
  return {
    changes,
    async read(path) { return changes.has(path) ? changes.get(path) : load(path); },
    async write(path, text) { changes.set(path, text); },
    async remove(path) { changes.set(path, null); },
    async listHtml() {
      const files = await listFiles(await liveVersion(site));
      return Object.keys(files).filter(p => p.endsWith('.html') && !p.startsWith('/admin/') && changes.get(p) !== null);
    },
  };
}

const SKIP = new Set(['.git', 'wp-content', 'wp-includes', '_tools', '_templates', 'node_modules', 'functions', 'admin', '.firebase']);

export function localIO(root) {
  const file = p => join(root, p.replace(/^\//, '').split('/').join(sep));
  const changes = new Map();
  return {
    changes,
    async read(p) { const f = file(p); return existsSync(f) ? readFileSync(f, 'utf8') : null; },
    async write(p, text) { const f = file(p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); changes.set(p, text); },
    async remove(p) {
      const f = file(p);
      if (existsSync(f)) rmSync(f);
      const d = dirname(f);
      if (existsSync(d) && !readdirSync(d).length) rmSync(d, { recursive: true });
      changes.set(p, null);
    },
    async listHtml() {
      const out = [];
      (function walk(d) {
        for (const name of readdirSync(d)) {
          if (SKIP.has(name)) continue;
          const f = join(d, name);
          if (statSync(f).isDirectory()) walk(f);
          else if (name.endsWith('.html')) out.push('/' + relative(root, f).split(sep).join('/'));
        }
      })(root);
      return out;
    },
  };
}
