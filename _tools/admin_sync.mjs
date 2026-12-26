#!/usr/bin/env node
// Brings posts published from the admin (https://sqltips.in/admin/) into
// this folder, so a `firebase deploy` from this PC never removes them.
// Runs automatically as the hosting predeploy hook (see firebase.json).
//
//   node _tools/admin_sync.mjs                 # pull from the live site
//   node _tools/admin_sync.mjs --registry f    # use a local admin-posts.json
//   node _tools/admin_sync.mjs --root DIR      # apply to another folder (tests)
//
// It re-renders each published post with admin/lib/render.mjs and applies
// the same listing/sitemap/search/sidebar updates the publish function made,
// and removes local copies of posts that were unpublished.

import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyPublish, applyUnpublish, applyRemoveArticle, refreshShared, REGISTRY, REMOVED } from '../admin/lib/site-update.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i === -1 ? null : args[i + 1]; };
const ROOT = opt('--root') || join(HERE, '..');
const SKIP = new Set(['.git', 'wp-content', 'wp-includes', '_tools', '_templates', 'node_modules', 'functions', 'admin', '.firebase']);

export function localIO(root) {
  const file = p => join(root, p.replace(/^\//, '').split('/').join(sep));
  return {
    async read(p) { const f = file(p); return existsSync(f) ? readFileSync(f, 'utf8') : null; },
    async write(p, text) { const f = file(p); mkdirSync(dirname(f), { recursive: true });
      // Windows can lock a file for a moment (virus scan, indexing): try again
      for (let n = 0; ; n++) {
        try { writeFileSync(f, text); return; } catch (e) {
          if (n === 8 || !['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw e;
          await new Promise(r => setTimeout(r, 100 * (n + 1)));
        }
      }
    },
    async remove(p) {
      const f = file(p);
      if (existsSync(f)) rmSync(f);
      const d = dirname(f);
      if (existsSync(d) && !readdirSync(d).length) rmSync(d, { recursive: true });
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

async function main() {
  let registryText;
  const regFile = opt('--registry');
  if (regFile) {
    registryText = readFileSync(regFile, 'utf8');
  } else {
    const res = await fetch('https://sqltips.in' + REGISTRY + '?t=' + Date.now(), { headers: { 'cache-control': 'no-cache' } });
    if (res.status === 404) { console.log('admin_sync: no admin posts published yet'); return; }
    if (!res.ok) throw new Error(`admin_sync: could not fetch ${REGISTRY} (HTTP ${res.status}); refusing to deploy without it`);
    registryText = await res.text();
  }
  const live = JSON.parse(registryText);
  const io = localIO(ROOT);
  const shell = readFileSync(join(ROOT, 'admin', 'lib', 'post-shell.tpl'), 'utf8');

  // older articles deleted in the admin: the live list says which
  const gone = [];
  if (!regFile) {
    const res = await fetch('https://sqltips.in' + REMOVED + '?t=' + Date.now(), { headers: { 'cache-control': 'no-cache' } });
    if (!res.ok && res.status !== 404) throw new Error(`admin_sync: could not fetch ${REMOVED} (HTTP ${res.status}); refusing to deploy without it`);
    for (const url of res.ok ? await res.json() : []) {
      const here = await io.read(`${url}index.html`);
      await applyRemoveArticle(io, url, { lists: false });
      if (here) { gone.push(url); console.log('admin_sync: deleted', url); }
    }
  }

  // posts unpublished on the live site but still here
  const local = JSON.parse((await io.read(REGISTRY)) || '[]');
  for (const p of local) {
    if (!live.find(x => x.slug === p.slug)) {
      await applyUnpublish(io, p.slug, { lists: false });
      gone.push(`/posts/${p.category}/${p.slug}/`);
      console.log('admin_sync: removed', p.slug);
    }
  }
  for (const post of live.sort((a, b) => (a.publishedAt < b.publishedAt ? -1 : 1))) {
    await applyPublish(io, post, { shell, lists: false });
    console.log('admin_sync: synced', `/posts/${post.category}/${post.slug}/`);
  }
  await refreshShared(io, { gone });
  console.log(`admin_sync: ${live.length} admin post(s) in sync`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch(e => { console.error(e.message); process.exit(1); });
}
