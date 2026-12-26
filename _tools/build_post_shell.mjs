#!/usr/bin/env node
// Builds admin/lib/post-shell.tpl from a real published post, so posts
// written in the admin share the exact header, sidebar, footer, CSS and
// scripts of the rest of the site. Re-run after changing the site template
// (e.g. after _tools/site_optimize.py bumps the CSS version):
//
//     node _tools/build_post_shell.mjs
//
// The per-post parts are replaced with placeholders that admin/lib/render.mjs fills.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = 'posts/sql/difference-between-sql-and-plsql/index.html';
const OUT = 'admin/lib/post-shell.tpl';

let t = readFileSync(join(ROOT, SOURCE), 'utf8');
const must = (cond, what) => { if (!cond) throw new Error(`post-shell: could not find ${what} in ${SOURCE}`); };

// 1. Per-post head tags -> {{HEAD_META}} (at the <title> position)
must(/<title>/.test(t), '<title>');
t = t.replace(/<title>[\s\S]*?<\/title>/, '{{HEAD_META}}');
t = t.replace(/[ \t]*<meta\s+(?:name="(?:description|robots|generator|twitter:[^"]+)"|property="(?:og|article):[^"]+")[^>]*>\s*\n?/g, '');
t = t.replace(/[ \t]*<link rel="canonical"[^>]*>\s*\n?/g, '');

// 2. Stylesheets generated for that one WordPress post id
t = t.replace(/[ \t]*<link[^>]*uag-css-\d+\.css[^>]*>\s*\n?/g, '');

// 3. Structured data -> {{JSONLD}}
const ld = /<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/g;
must(ld.test(t), 'JSON-LD');
let placed = false;
t = t.replace(ld, () => (placed ? '' : (placed = true, '{{JSONLD}}\n')));

// 4. Body classes of that post -> {{BODY_CLASS}}
t = t.replace(/<body class="([^"]*)"/, (m, cls) =>
  `<body class="${cls.replace(/\b(postid-\d+|single-format-standard|wp-singular|post-template-default|single-post|single)\b/g, '').replace(/\s+/g, ' ').trim()} {{BODY_CLASS}}"`);

// 5. Everything inside <main> (article, related block, broken comment form)
const main = /(<main class="site-main" id="main">)[\s\S]*?(<\/main>)/;
must(main.test(t), '<main>');
t = t.replace(main, '$1\n{{MAIN}}\n$2');

// 6. Sidebar "Latest posts" list -> {{SIDEBAR_LATEST}}
const side = t.indexOf('id="right-sidebar"');
must(side !== -1, 'right sidebar');
const before = t.slice(0, side);
const after = t.slice(side).replace(/<ul[^>]*wp-block-latest-posts__list[^>]*>[\s\S]*?<\/ul>/, '{{SIDEBAR_LATEST}}');
t = before + after;

// 6b. The source post's menu highlight (SQL); sqltips-enhance.js marks the
// right section on each post
t = t.replace(/<nav class="st-nav"[\s\S]*?<\/nav>/, nav => nav.replace(/ aria-current="page"/g, ''));
// 7. Scripts only that post needed
t = t.replace(/[ \t]*<script[^>]*comment-reply[^>]*><\/script>\s*\n?/g, '');

for (const p of ['{{HEAD_META}}', '{{JSONLD}}', '{{BODY_CLASS}}', '{{MAIN}}', '{{SIDEBAR_LATEST}}']) must(t.includes(p), p);
writeFileSync(join(ROOT, OUT), t);
console.log(`${OUT}: ${Math.round(t.length / 1024)} KB from ${SOURCE}`);
