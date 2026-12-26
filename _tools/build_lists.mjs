#!/usr/bin/env node
// Rebuilds every page that lists posts (home, topics, author, tags and their
// numbered pages), the sidebars and the previous/next links inside articles.
// Run after adding or editing a post by hand:
//   python _tools/build_search_index.py && node _tools/build_lists.mjs
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localIO } from './admin_sync.mjs';
import { refreshShared } from '../admin/lib/site-update.mjs';
import { lessonsHtml } from '../admin/lib/lesson-links.mjs';
import { coverSizes, byNewest } from '../admin/lib/lists.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const io = localIO(root);
const registry = JSON.parse(await io.read('/admin-posts.json') || '[]');
const uploaded = new Map((Array.isArray(registry) ? registry : Object.values(registry.posts || registry)).map(p => [p.slug, (p.featured || {}).variants || []]));

// [width, address] of every copy of a cover: uploads list theirs, older ones sit in the same folder
function copies(e) {
  if (!e.img.startsWith('/')) return (uploaded.get(e.url.split('/').at(-2)) || []).map(v => [v.w, v.url]);
  const dir = e.img.slice(0, e.img.lastIndexOf('/') + 1);
  const stem = e.img.slice(dir.length).replace(/\.\w+$/, '');
  return readdirSync(join(root, dir)).filter(f => f.startsWith(`${stem}-`))
    .map(f => [f, f.slice(stem.length).match(/^-(\d+)x(\d+)\.webp$/)])
    .filter(([, m]) => m && [768, 1024].includes(+m[1])).map(([f, m]) => [+m[1], dir + f]);
}

const index = JSON.parse(await io.read('/search-index.json'));
for (const e of index) {
  const html = await io.read(`${e.url}index.html`);
  if (!html) throw new Error(`${e.url} is in search-index.json but has no page`);
  // older articles: lesson links go in front of the related tutorials
  const bare = html.replace(/\s*<!-- st-lessons -->[\s\S]*?<!-- \/st-lessons -->/, '');
  const linked = bare.replace(/\s*<!-- st-related -->/, m => lessonsHtml(e.url.split('/').at(-2)) + m);
  if (linked !== html) await io.write(`${e.url}index.html`, linked);
  const art = html.slice(html.indexOf('<article'), html.indexOf('class="author-box"') + 1 || undefined);
  e.at = (html.match(/<meta property="article:published_time" content="([^"]+)"/) || art.match(/class="entry-date published" datetime="([^"]+)"/) || [])[1] || e.at || e.date;
  e.mins = +(art.match(/class="st-read-time">(\d+)/) || [])[1] || Math.max(1, Math.round((art.slice(art.indexOf('entry-content')).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\S+/g) || []).length / 200));
  delete e.code;
  const pics = coverSizes(e.img || '', e.img ? copies(e) : []);
  if (pics) e.pics = pics; else delete e.pics;
  const cats = [...new Set([...(art.match(/gp-custom-category-section">([\s\S]*?)<\/div>/) || ['', ''])[1].matchAll(/\/category\/([a-z-]+)\//g)].map(m => m[1]))].filter(c => c !== e.category);
  if (cats.length) e.cats = cats; else delete e.cats;
}
index.sort(byNewest);
await io.write('/search-index.json', JSON.stringify(index, null, 1));
const r = await refreshShared(io);
console.log(`build_lists: ${r.posts} posts, ${r.lists} list pages updated, ${index.filter(e => !e.pics).length} posts without a sharp cover`);
