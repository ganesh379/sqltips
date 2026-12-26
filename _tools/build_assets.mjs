#!/usr/bin/env node
// Makes the small files readers download, and points every page at them.
// Edit the sources (left), never the .min files (right), then run this last:
//   sqltips-redesign.css + sqltips-ui.css      -> site.min.css
//   _tools/article-base.css (WordPress styles) -> article.min.css
//   sqltips-enhance.js                         -> site.min.js
//   learn/{learn.css,learn.js,engine.js,oracle.js} -> learn/*.min.*
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = p => join(root, p);
const read = p => readFileSync(at(p), 'utf8');
const md5 = s => createHash('md5').update(s).digest('hex').slice(0, 8);

// esbuild if this computer has it; without it the files still work, only larger
const esbuild = (() => {
  const g = join(process.env.APPDATA || '', 'npm/node_modules');
  for (const base of [at('functions/'), g, ...(existsSync(g) ? readdirSync(g).map(d => join(g, d)) : [])]) {
    try { return createRequire(join(base, 'x.js'))('esbuild'); } catch { /* next */ }
  }
  return null;
})();
const minify = (code, loader) => (esbuild ? esbuild.transformSync(code, { loader, minify: true, legalComments: 'none', charset: 'utf8', target: loader === 'css' ? ['chrome111', 'safari16.2'] : 'es2020' }).code : code);

const pages = [];
(function walk(dir) {
  for (const f of readdirSync(at(dir || '.'), { withFileTypes: true })) {
    const p = dir + f.name;
    if (f.isDirectory()) { if (!/^(node_modules|wp-content|wp-includes|admin|functions|_.*|\..*)$/.test(f.name)) walk(`${p}/`); }
    else if (f.name.endsWith('.html')) pages.push(p);
  }
})('');
pages.push('admin/lib/post-shell.tpl', '_templates/new-post-template.html');

const BASE = '_tools/article-base.css';
const html = new Map(pages.map(p => [p, read(p)]));
const styleRe = /<style([^>]*)>([\s\S]*?)<\/style>[ \t]*\r?\n?/g;
const GP = /(spectra-block-positioning|components\/(comments|widget-areas)|generatepress\/assets\/css\/main)\.min\.css/;
const linkRe = /<link\b[^>]*rel="stylesheet"[^>]*>[ \t]*\r?\n?/g;

// First run only: collect the styles WordPress repeated inside every article
if (!existsSync(at(BASE))) {
  const seen = new Map(); const order = [];
  for (const s of html.values()) {
    const head = s.slice(0, s.indexOf('</head>'));
    let last = -1;
    for (const m of head.matchAll(/<style[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/style>|<link\b[^>]*rel="stylesheet"[^>]*href="([^"?]+)[^>]*>/g)) {
      if (m[3] && !GP.test(m[3])) continue;
      const key = m[1] || m[3];
      if (!seen.has(key)) { seen.set(key, new Map()); order.splice(last + 1, 0, key); }
      last = order.indexOf(key);
      const css = m[1] ? m[2] : read(m[3].slice(1));
      seen.get(key).set(css, (seen.get(key).get(css) || 0) + 1);
    }
  }
  writeFileSync(at(BASE), order.map(k => `/*@ ${k} */\n${[...seen.get(k)].sort((a, b) => b[1] - a[1])[0][0].trim()}\n`).join(''));
}
const base = read(BASE);
const parts = new Map([...base.matchAll(/\/\*@ (\S+) \*\/\n([\s\S]*?)(?=\/\*@ |$)/g)].map(m => [m[1], m[2].trim()]));

// Every name that occurs in a page, script or template. A rule needing any other
// class or id can never match, so it is left out.
const words = new Set();
const learn = readdirSync(at('learn')).filter(f => f.endsWith('.js') && !f.endsWith('.min.js')).map(f => `learn/${f}`);
const text = [...[...html.values()].map(s => s.replace(styleRe, '')), ...learn.map(read), read('sqltips-enhance.js'), ...['render.mjs', 'lists.mjs', 'site-update.mjs'].map(f => read(`admin/lib/${f}`)), read('_tools/build_learn.mjs')];
for (const s of text) for (const w of s.match(/[\w-]+/g) || []) words.add(w);
// names put together in code, such as 'st-callout--' + type
const stems = new Set(text.slice(html.size).join(' ').match(/[a-z][\w-]+-(?=['"`$])/g) || []);
const known = n => words.has(n) || [...stems].some(p => n.startsWith(p));
const alive = sel => !(sel.replace(/:(not|is|where|has)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '').match(/[.#](?:[\w-]|\\.)+/g) || [])
  .some(t => !t.includes('\\') && !known(t.slice(1)));

function splitTop(s, sep) {
  const out = []; let d = 0, q = '', from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c;
    else if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--;
    else if (c === sep && !d) { out.push(s.slice(from, i)); from = i + 1; }
  }
  return [...out, s.slice(from)];
}
function prune(css) {
  let out = '', i = 0;
  while (i < css.length) {
    let j = i, q = '';
    for (; j < css.length; j++) { const c = css[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '{' || c === ';') break; }
    if (j >= css.length) break;
    const head = css.slice(i, j).trim();
    if (css[j] === ';') { out += `${head};`; i = j + 1; continue; }
    let d = 1, k = j + 1; q = '';
    for (; k < css.length && d; k++) { const c = css[k]; if (q) { if (c === '\\') k++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '{') d++; else if (c === '}') d--; }
    const body = css.slice(j + 1, k - 1); i = k;
    if (/^@(media|supports|layer|container)/.test(head)) { const b = prune(body); if (b) out += `${head}{${b}}\n`; }
    else if (head[0] === '@') out += `${head}{${body}}\n`;
    else { const keep = splitTop(head, ',').filter(alive); if (keep.length) out += `${keep.join(',')}{${body}}\n`; }
  }
  return out;
}
const bare = css => css.replace(/\/\*[\s\S]*?\*\//g, '');
const cssOut = css => minify(prune(bare(css)), 'css');

const built = {
  'site.min.css': cssOut(`${bare(read('sqltips-redesign.css'))}\n@media screen{${bare(read('sqltips-ui.css'))}}`),
  'article.min.css': cssOut(base),
  'site.min.js': minify(read('sqltips-enhance.js'), 'js'),
  'learn/learn.min.css': minify(read('learn/learn.css'), 'css'),
};
for (const f of learn) built[f.replace('.js', '.min.js')] = minify(read(f), 'js');
const ver = {};
for (const [f, css] of Object.entries(built)) { writeFileSync(at(f), css); ver[f] = `/${f}?v=${md5(css)}`; }

let changed = 0;
for (const [p, old] of html) {
  const cut = old.indexOf('</head>');
  let head = old.slice(0, cut), body = old.slice(cut);
  let moved = head.includes('/article.min.css');
  const mark = '<!--base-->';
  const drop = () => { if (moved) return ''; moved = true; return mark; };
  head = head.replace(styleRe, (all, attrs, css) => { const id = (attrs.match(/id="([^"]+)"/) || [])[1]; return id && parts.get(id) === css.trim() ? drop() : all; });
  head = head.replace(linkRe, all => (GP.test(all) ? drop() : /\/sqltips-ui\.css/.test(all) ? '' : all));
  const tag = `<link rel="stylesheet" href="${ver['article.min.css']}">\n`;
  head = head.replace(mark, () => tag).replace(/<link rel="stylesheet" href="\/article\.min\.css[^>]*>\n?/, () => tag);
  head = head.replace(/<link\b[^>]*href="\/(sqltips-redesign\.css|site\.min\.css)[^>]*>/, () => `<link rel="stylesheet" href="${ver['site.min.css']}">`);
  let s = head + body;
  s = s.replace(/\/(?:sqltips-enhance|site\.min)\.js(\?v=\w+)?/g, () => ver['site.min.js']);
  s = s.replace(/\/learn\/([\w-]+?)(?:\.min)?\.(css|js)\?v=\w+/g, (all, n, x) => ver[`learn/${n}.min.${x}`] || all);
  if (s !== old) { writeFileSync(at(p), s); changed++; }
}
console.log(`build_assets: ${changed} of ${html.size} pages updated${esbuild ? '' : ' (esbuild not found: files are not minified)'}`);
for (const [f, c] of Object.entries(built)) console.log(`  ${f} ${Math.round(c.length / 1024)} KB`);
