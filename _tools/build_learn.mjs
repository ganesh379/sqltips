#!/usr/bin/env node
// Builds the visual SQL course: /learn/, /learn/playground/ and one page per
// lesson, from _tools/learn/course*.mjs. Also lists the pages in the sitemap.
//
//   node _tools/learn/test.mjs         # check every query first
//   node _tools/learn/test-oracle.mjs  # Oracle SQL and PL/SQL
//   node _tools/build_learn.mjs
//
// Header and footer come from 404.html, so run _tools/unify_chrome.py first
// after a menu change.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { lessonsFor, NAMES } from '../admin/lib/lesson-links.mjs';
import { COURSE as BASE } from './learn/course.mjs';
import { ORACLE } from './learn/course-oracle.mjs';
import { PLSQL } from './learn/course-plsql.mjs';
import { TABLES as SQL_TABLES, ORA_TABLES, RULES } from './learn/data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { Database, tokenize } = createRequire(import.meta.url)('../learn/engine.js');
const { trace } = createRequire(import.meta.url)('../learn/oracle.js');
const TABLES = { ...SQL_TABLES, ...ORA_TABLES };
const COURSE = [...BASE, ...ORACLE, ...PLSQL].map(m => ({ track: 'sql', ...m }));
const TRACKS = [
  { id: 'sql', title: 'SQL foundations', blurb: 'From SELECT to window functions and indexes. Start here if SQL is new.' },
  { id: 'oracle', title: 'Oracle SQL', blurb: 'Oracle functions, CONNECT BY, PIVOT, MERGE, flashback, partitions and locks.' },
  { id: 'plsql', title: 'PL/SQL', blurb: 'Run real programs one line at a time and watch variables, cursors and errors.' },
].map(t => ({ ...t, modules: COURSE.filter(m => m.track === t.id) })).map(t => ({ ...t, count: t.modules.reduce((n, m) => n + m.lessons.length, 0) }));
const SITE = 'https://sqltips.in';
const read = p => readFileSync(join(ROOT, p), 'utf8');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const plain = s => s.replace(/`|\*\*/g, '');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const ver = f => createHash('md5').update(read(f)).digest('hex').slice(0, 8);
const V = { css: ver('learn/learn.css'), js: ver('learn/learn.js'), en: ver('learn/engine.js'), ora: ver('learn/oracle.js') };

const shell = read('404.html');
const cut = (tag, cls) => { const a = shell.indexOf(`<${tag} class="${cls}"`), b = shell.indexOf(`</${tag}>`, a); if (a < 0 || b < 0) throw new Error('404.html has no ' + cls); return shell.slice(a, b + tag.length + 3); };
const HEADER = cut('header', 'st-header').replace(/ aria-current="page"/g, '').replace('<a href="/learn/">', '<a href="/learn/" aria-current="page">');
const FOOTER = cut('footer', 'st-footer');
if (!HEADER.includes('/learn/" aria-current')) throw new Error('The menu has no Learn tab: run python _tools/unify_chrome.py first');
const siteCss = shell.match(/site\.min\.css\?v=\w+/)[0], siteJs = shell.match(/site\.min\.js\?v=\w+/)[0];
const I = {
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13"/></svg>', x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',
  redo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5"/></svg>', minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>', plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>', fit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/></svg>',
  tick: '<span class="sl-tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span>', run: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
};
const ALL = COURSE.flatMap(m => m.lessons.map(l => ({ ...l, module: m, ora: m.track !== 'sql', pl: m.track === 'plsql' })));

// A search result has room for about 155 characters: the lesson's own line, then what you do there
function longDesc(l) {
  const kind = l.pl ? 'Oracle PL/SQL' : l.ora ? 'Oracle SQL' : 'SQL';
  const more = [l.try && ` Free animated ${kind} lesson in ${l.steps.length} short steps, with code you can run and practise on your phone.`, ` Free animated ${kind} lesson in ${l.steps.length} short steps, made for your phone.`, ` Free animated ${kind} lesson.`];
  return l.desc + (more.find(m => m && l.desc.length + m.length <= 158) || '');
}
function page({ path, title, desc, og = 'learn', cls, body, data, ld, next, ora }) {
  const url = SITE + path;
  const html = `<!DOCTYPE html>
<html lang="en-US" prefix="og: https://ogp.me/ns#">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:locale" content="en_US">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="SQL Tips">
  <meta property="og:image" content="${SITE}/learn/og/${og}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${SITE}/learn/og/${og}.png">
  <script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': ld })}</script>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="apple-touch-icon" href="/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..800&amp;family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;600;700&amp;display=swap" media="print" onload="this.onload=null;this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..800&amp;family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;600;700&amp;display=swap"></noscript>
  <link rel="stylesheet" href="/${siteCss}">
  <link rel="stylesheet" href="/learn/learn.css?v=${V.css}">${next ? `\n  <link rel="prefetch" href="${next}">` : ''}
  <script>
  (function(){try{var s=localStorage.getItem('sqltips-theme'),d=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;if(s==='dark'||(!s&&d))document.documentElement.setAttribute('data-theme','dark');}catch(e){}})();
  </script>
  <script src="https://www.googletagmanager.com/gtag/js?id=GT-MQRT4NL5" async></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("set","linker",{"domains":["sqltips.in"]});gtag("js",new Date());gtag("config","GT-MQRT4NL5");</script>
</head>
<body class="sl-body ${cls}">
  ${HEADER}
${body}
  ${FOOTER}
  <script type="application/json" id="sl-data">${json(data)}</script>
  <script src="/${siteJs}" defer></script>
  <script src="/learn/engine.js?v=${V.en}" defer></script>
${ora ? `  <script src="/learn/oracle.js?v=${V.ora}" defer></script>\n` : ''}  <script src="/learn/learn.js?v=${V.js}" defer></script>
</body>
</html>
`;
  const file = join(ROOT, path, 'index.html'); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html);
}
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });
const pick = (names, rules) => Object.fromEntries(names.map(n => [n, { ...TABLES[n], ...(rules && RULES[n] || {}) }]));
const tablesIn = sql => { try { return tokenize(sql || '').filter(t => t.k === 'id' && TABLES[t.v]).map(t => t.v); } catch { return []; } };
const listItem = (l, cur, sub) => `<li data-find="${esc((l.desc || '').toLowerCase())}"><a href="/learn/${l.slug}/" data-lesson="${l.slug}"${cur ? ' aria-current="page"' : ''}>${I.tick}<span>${esc(l.title)}${sub ? `<small>${esc(l.desc)}</small>` : ''}</span></a></li>`;
const drawer = cur => `  <div class="sl-shade"></div>
  <aside class="sl-drawer" id="sl-drawer" aria-label="All lessons" inert>
    <div class="sl-drawer-h"><div><span>All lessons</span><button type="button" class="sl-ico" data-close aria-label="Close">${I.x}</button></div><input type="search" placeholder="Find a lesson" aria-label="Find a lesson"></div>
    <nav>${TRACKS.map(t => `<p class="sl-track">${esc(t.title)}</p>` + t.modules.map(m => `<div data-module><p>${esc(m.title)} <span data-count>${m.lessons.length} lessons</span></p><ul class="sl-list">${m.lessons.map(l => listItem(l, l.slug === cur)).join('')}</ul></div>`).join('')).join('')}<p data-nohit hidden>No lesson matches that. Try a word like join, cursor or merge.</p></nav>
  </aside>`;
const articleTitle = u => { const h = read(u.slice(1) + 'index.html'); return h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').trim(); }; // already escaped
const codePanel = inner => `<section class="sl-code" aria-label="SQL">${inner}</section>`;
const tools = play => `<div class="sl-tools">${play ? `<button type="button" data-play aria-pressed="false" aria-label="Play all steps">${I.play}</button>` : ''}<button type="button" data-replay aria-label="Replay">${I.redo}</button><button type="button" data-zoom=".8" aria-label="Zoom out">${I.minus}</button><button type="button" data-zoom="0" aria-label="Fit to screen">${I.fit}</button><button type="button" data-zoom="1.25" aria-label="Zoom in">${I.plus}</button></div>`;
const cellText = v => v === null ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v);

function outTable(cols, rows) {
  const cut = rows.slice(0, 8);
  return `<div class="sl-out"><table><thead><tr>${cols.map(c => `<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody>${cut.map(r => `<tr>${r.map(v => `<td>${esc(cellText(v)).replace(/^ +/, x => '&nbsp;'.repeat(x.length))}</td>`).join('')}</tr>`).join('')}</tbody></table>${rows.length > 8 ? `<p>Showing 8 of ${rows.length} rows.</p>` : ''}</div>`;
}
const plOut = pl => { const t = trace(new Database(pick(Object.keys(TABLES)), { ora: true }), pl), q = t.frames.filter(f => f.res).pop(); return (t.out.length ? `<p>It prints:</p><div class="sl-sql">${esc(t.out.join('\n'))}</div>` : '') + (q ? outTable(q.res.cols, q.res.rows) : '') + (t.error ? `<p>It ends with <code>${esc(t.error)}</code></p>` : ''); };
// guides for a lesson: the ones chosen by hand, then those that link to it
const GUIDES = JSON.parse(readFileSync(join(ROOT, 'search-index.json'), 'utf8')).map(e => e.url);
const guidesFor = l => [...new Set([...(l.read || []), ...GUIDES.filter(u => lessonsFor(u.split('/').at(-2)).includes(l.slug) && !u.includes('part-40'))])].slice(0, Math.max(4, (l.read || []).length));
for (const [slug, name] of Object.entries(NAMES)) if (ALL.find(l => l.slug === slug)?.title !== name) throw new Error(`lesson-links.mjs: no lesson ${slug} called "${name}"`);
function notes(l, i) {
  const defs = pick(Object.keys(l.ora ? TABLES : SQL_TABLES), l.rules), fresh = () => new Database(defs, { ora: l.ora }); let db = fresh();
  const parts = l.steps.map(s => {
    if (s.pl) return `<h3>${esc(s.title)}</h3>\n<p>${fmt(s.text)}</p>\n<div class="sl-sql">${esc(s.pl)}</div>${plOut(s.pl)}`;
    if (!l.carry) db = fresh();
    let out = '';
    if (s.sql && !s.scene) {
      try {
        const r = db.run(s.sql);
        if (r.type === 'select') out = r.rows.length ? outTable(r.cols, r.rows.map(x => x.v)) : '<p>Result: no rows.</p>';
        else if (r.type === 'dml') out = `<p>The <code>${r.table}</code> table afterwards:</p>` + outTable(db.tables[r.table].columns, db.tables[r.table].rows);
      } catch (e) { out = `<p>Error: <code>${esc(e.message)}</code></p>`; }
    }
    return `<h3>${esc(s.title)}</h3>\n<p>${fmt(s.text)}</p>${s.sql ? `\n<div class="sl-sql">${esc(s.sql)}</div>` : ''}${s.ora ? `\n<p>In Oracle:</p><div class="sl-sql">${esc(s.ora)}</div>` : ''}${out}`;
  }).join('\n');
  const prev = ALL[i - 1], next = ALL[i + 1];
  return `<article class="sl-notes">
    <h2>${esc(l.title)}, written out</h2>
    <p>${esc(l.desc)}</p>
${parts}${l.ora ? '\n    <p>These lessons run on a small Oracle simulator in your browser, so nothing here touches a real database. In its data, today is 10 March 2026.</p>' : ''}
    ${guidesFor(l).length ? `<h3>Read more on SQL Tips</h3><ul class="sl-read">${guidesFor(l).map(u => `<li><a href="${u}">${articleTitle(u)}</a></li>`).join('')}</ul>` : ''}
    <nav class="sl-pager" aria-label="Lessons">${prev ? `<a class="sl-btn" href="/learn/${prev.slug}/">Previous: ${esc(prev.title)}</a>` : `<a class="sl-btn" href="/learn/">All lessons</a>`}${next ? `<a class="sl-btn" href="/learn/${next.slug}/">Next: ${esc(next.title)}</a>` : `<a class="sl-btn" href="/learn/playground/">Practice in the playground</a>`}</nav>
  </article>`;
}

ALL.forEach((l, i) => {
  const used = [...new Set([...(l.tables || []), ...l.steps.flatMap(s => [...tablesIn(s.scene ? '' : s.sql), ...(s.tables || [])]), ...tablesIn(l.try?.a)])];
  if (l.pl) { const all = [...l.steps, l.try || {}].map(s => s.pl || '').join('\n'); for (const t of Object.keys(TABLES)) if (new RegExp('\\b' + t + '\\b').test(all) || (t === 'user_scheduler_jobs' && /DBMS_SCHEDULER/.test(all))) used.push(t); }
  const n = l.steps.length + (l.try ? 1 : 0), s0 = l.steps[0], next = ALL[i + 1], path = `/learn/${l.slug}/`;
  const body = `  <main class="sl">
    <div class="sl-bar"><button type="button" class="sl-ico" data-drawer aria-expanded="false" aria-controls="sl-drawer" aria-label="Show all lessons">${I.menu}</button><span class="sl-crumb">${esc(l.module.title)} /</span><h1>${esc(l.title)}</h1></div>
    <div class="sl-app">
      <section class="sl-stagewrap" aria-label="Animated tables">
        <div class="sl-stage"></div>${l.pl ? '' : tools(true)}
        <p class="sl-tip">${l.app === null ? '' : 'Tap a row to trace it'}</p>
        <nav class="sl-steps" aria-label="Steps"><ol>${l.steps.map(s => s.title).concat(l.try ? ['Your turn'] : []).map((t, k) => `<li><button type="button" value="${k}"><b>${k + 1}</b>${esc(t)}</button></li>`).join('')}</ol></nav>
      </section>
      <div class="sl-rail">
        <section class="sl-coach" aria-live="polite">
          <div class="sl-segs" data-segs aria-hidden="true">${'<i></i>'.repeat(n)}</div>
          <span class="sl-num" data-num>Step 1 of ${n}</span>
          <span class="sl-warn" data-warn${s0.warn ? '' : ' hidden'}>Common mistake</span>
          <h2 data-title>${esc(s0.title)}</h2>
          <p data-text>${fmt(s0.text)}</p>
          ${l.pl ? '<button type="button" class="sl-more" data-more>Explain</button><div class="sl-opts" data-opts hidden></div>' : ''}<div class="sl-say" data-say hidden></div>
          <div class="sl-help" data-help hidden><button type="button" data-hint>Show a hint</button><button type="button" data-answer>Show the answer</button></div>
          <div class="sl-nav"><button type="button" class="sl-btn" data-back>Back</button><button type="button" class="sl-btn is-main" data-next><span>Next</span></button></div>
        </section>
        ${codePanel(`<div class="sl-code-h"><span>${l.pl ? 'PL/SQL' : l.ora ? 'Oracle SQL' : 'SQL'}</span><div class="sl-dialect" data-dialect hidden><button type="button" value="pg" aria-pressed="true">PostgreSQL</button><button type="button" value="ora" aria-pressed="false">Oracle</button></div></div><div class="sl-lines" data-code>${(s0.pl || s0.sql || '-- no query yet').split('\n').map(x => `<span class="sl-ln">${esc(x)}</span>`).join('')}</div><div data-edit hidden></div><button type="button" class="sl-run" data-run hidden>${I.run}Run query</button><ol class="sl-pipe" data-pipe aria-label="Rows left after each clause" hidden></ol>`)}
      </div>
    </div>
    ${notes(l, i)}
  </main>
${drawer(l.slug)}`;
  page({
    path, title: l.pl ? `${/PL\/SQL/.test(l.title) ? l.title : l.title + ' in PL/SQL'}: visual lesson - SQL Tips` : l.ora ? `Oracle ${/^[A-Z][a-z]/.test(l.title) ? l.title[0].toLowerCase() + l.title.slice(1) : l.title}: visual lesson - SQL Tips` : `${l.title}: animated SQL lesson - SQL Tips`.replace(/^(.{52,}) - SQL Tips$/, '$1'), desc: longDesc(l), og: l.slug, cls: 'sl-lesson' + (l.pl ? ' sl-pl' : ''), body, ora: l.ora, next: next && `/learn/${next.slug}/`,
    data: { mode: 'lesson', oracle: l.ora || undefined, pl: l.pl || undefined, slug: l.slug, title: l.title, steps: l.steps.map(({ err, nolite, ...s }) => s), try: l.try, app: l.app || undefined, show: l.tables, carry: l.carry, next: next?.slug, tables: pick(used, l.rules) },
    ld: [{ '@type': 'LearningResource', name: l.title, description: l.desc, url: SITE + path, learningResourceType: 'Interactive lesson', educationalLevel: 'Beginner', isAccessibleForFree: true, inLanguage: 'en', teaches: l.steps.map(s => s.title), isPartOf: { '@type': 'Course', name: 'Visual SQL course', url: SITE + '/learn/' }, publisher: { '@type': 'Organization', name: 'SQL Tips', url: SITE + '/' } },
      crumbs([['Home', '/'], ['Learn', '/learn/'], [l.title, path]])],
  });
});

// Hub
const steps = ALL.reduce((n, l) => n + l.steps.length, 0), tries = ALL.filter(l => l.try);
const demos = [
  { name: 'Join', sql: 'SELECT c.name, o.dish\nFROM customers c\nJOIN orders o\n  ON o.customer_id = c.id;' },
  { name: 'Filter', sql: 'SELECT dish, price\nFROM menu\nWHERE price < 150\nORDER BY price;' },
  { name: 'Group', sql: 'SELECT dish, SUM(amount) AS revenue\nFROM orders\nGROUP BY dish\nORDER BY revenue DESC;' },
  { name: 'Rank', sql: 'SELECT name, dept,\n  RANK() OVER (\n    PARTITION BY dept ORDER BY salary DESC) AS r\nFROM employees;' },
];
page({
  path: '/learn/', title: 'Learn SQL visually: animated lessons and practice - SQL Tips', desc: `See what SQL does. ${ALL.length} free animated lessons on SQL, Oracle and PL/SQL, with practice you can run on your phone.`, cls: 'sl-hub',
  body: `  <main class="sl">
    <section class="sl-hero">
      <div><h1>See what your SQL does</h1><p>Watch rows move from table to result as each clause runs. Step through PL/SQL one line at a time. ${ALL.length} short lessons and ${tries.length} questions to try yourself. Free, and made for your phone.</p>
        <div class="sl-cta"><a class="sl-btn is-main" data-resume href="/learn/${ALL[0].slug}/">Start the first lesson</a><a class="sl-btn" href="/learn/playground/">Open the playground</a></div></div>
      <div class="sl-demo"><div class="sl-tabs" role="group" aria-label="Example queries">${demos.map((d, i) => `<button type="button" data-demo aria-pressed="${!i}">${d.name}</button>`).join('')}</div>${codePanel(`<div class="sl-lines" data-code style="padding-top:14px">${demos[0].sql.split('\n').map(x => `<span class="sl-ln">${esc(x)}</span>`).join('')}</div><ol class="sl-pipe" data-pipe aria-label="Rows left after each clause"></ol>`)}<div class="sl-stagewrap"><div class="sl-stage"></div></div></div>
    </section>
    <div class="sl-progress" data-progress><span data-progress-text>${ALL.length} lessons</span><i><u></u></i></div>
    <div class="sl-tracks" role="group" aria-label="Choose a track">${TRACKS.map(t => `<button type="button" data-track value="${t.id}" aria-pressed="false"><b>${t.title} <i>${t.count} lessons</i></b><span>${t.blurb}</span></button>`).join('')}</div>
${COURSE.map(m => `    <section class="sl-module" id="${m.id}" data-in="${m.track}" data-module><div><h2>${esc(m.title)}</h2><p>${esc(m.blurb)}</p><span data-count>${m.lessons.length} lessons</span></div><ul class="sl-list">${m.lessons.map(l => listItem(l, false, true)).join('')}</ul></section>`).join('\n')}
  </main>`,
  data: { mode: 'hub', demos, tables: pick(['customers', 'orders', 'menu', 'employees']) },
  ld: [{ '@type': 'Course', name: 'Visual SQL course', description: 'Animated lessons on SQL, Oracle SQL and PL/SQL, from SELECT to packages, triggers and bulk processing.', url: SITE + '/learn/', isAccessibleForFree: true, inLanguage: 'en', provider: { '@type': 'Organization', name: 'SQL Tips', url: SITE + '/' }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT9H' } }, crumbs([['Home', '/'], ['Learn', '/learn/']])],
});

// Playground
const quiz = tries.filter(l => !l.pl), playTables = Object.keys(TABLES).filter(t => !['city_date_idx', 'price_log', 'app_log', 'user_scheduler_jobs'].includes(t));
const samples = [['Join two tables', demos[0].sql], ['Sales per dish', demos[2].sql], ['Rank by department', demos[3].sql], ['Who never ordered', 'SELECT c.name\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id\nWHERE o.id IS NULL;'], ['Running total', 'SELECT day, revenue,\n  SUM(revenue) OVER (ORDER BY day) AS running\nFROM sales;'], ['Update a row', "UPDATE stock\nSET qty = qty + 5\nWHERE dish = 'Dosa';"],
  ['Oracle: org chart', "SELECT LEVEL, name\nFROM employees\nSTART WITH manager_id IS NULL\nCONNECT BY PRIOR id = manager_id;", 1], ['Oracle: MERGE', 'MERGE INTO stock s\nUSING delivery d ON (s.dish = d.dish)\nWHEN MATCHED THEN\n  UPDATE SET s.qty = s.qty + d.qty\nWHEN NOT MATCHED THEN\n  INSERT (dish, qty) VALUES (d.dish, d.qty);', 1], ['PL/SQL: a loop', "BEGIN\n  FOR r IN (SELECT dish, price FROM menu) LOOP\n    DBMS_OUTPUT.PUT_LINE(r.dish || ' ' || r.price);\n  END LOOP;\nEND;", 1]];
page({
  path: '/learn/playground/', title: 'SQL playground: write a query and watch it run - SQL Tips', desc: `Write PostgreSQL or Oracle SQL in your browser and watch the rows move. ${quiz.length} practice questions with instant checking. Nothing to install.`, cls: 'sl-play', ora: true,
  body: `  <main class="sl">
    <div class="sl-play-h"><h1>SQL playground</h1><p>Write a query, run it and watch the rows move. Everything happens in your browser, so you cannot break anything.</p></div>
    <div class="sl-app">
      <section class="sl-stagewrap" aria-label="Animated tables"><div class="sl-stage"></div>${tools(false)}<p class="sl-tip">Tap a row to trace it</p></section>
      <div class="sl-rail">
        ${codePanel(`<div class="sl-dialect" data-dialect role="group" aria-label="Database"><button type="button" value="pg" aria-pressed="true">PostgreSQL</button><button type="button" value="ora" aria-pressed="false">Oracle</button></div><div class="sl-task" data-task hidden><p></p><button type="button" data-hint>Show a hint</button><button type="button" data-answer>Show the answer</button><button type="button" data-free>Leave question</button></div><div data-edit style="padding-top:12px"></div><button type="button" class="sl-run" data-run>${I.run}Run query</button><div class="sl-say" data-say role="status" hidden></div><ol class="sl-pipe" data-pipe aria-label="Rows left after each clause" hidden></ol>`)}
        <section class="sl-side"><h2>Try an example</h2><div class="sl-chips is-words">${samples.map(([n, q, o]) => `<button type="button" data-sample${o ? ' data-ora' : ''} value="${esc(q)}">${n}</button>`).join('')}</div><h2>Look inside a table</h2><div class="sl-chips">${playTables.map(t => `<button type="button" data-peek value="${t}">${t}</button>`).join('')}</div><div class="sl-chips is-words"><button type="button" data-reset>Reset all data</button></div></section>
      </div>
    </div>
    <section class="sl-qs"><h2>Practice questions</h2><p data-solved>${quiz.length} questions</p>
${COURSE.filter(m => m.track !== 'plsql' && m.lessons.some(l => l.try)).map(m => `      <h3>${esc(m.title)}</h3><div class="sl-qgrid">${m.lessons.filter(l => l.try).map(l => `<button type="button" class="sl-q" data-challenge value="${l.slug}" aria-pressed="false">${I.tick}<span>${esc(l.try.q)}</span></button>`).join('')}</div>`).join('\n')}
    </section>
  </main>`,
  data: { mode: 'play', start: demos[2].sql, challenges: quiz.map(l => ({ slug: l.slug, oracle: l.ora || undefined, ...l.try, rules: l.rules })), tables: pick(playTables, true) },
  ld: [{ '@type': 'WebApplication', name: 'SQL Tips playground', url: SITE + '/learn/playground/', applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' } }, crumbs([['Home', '/'], ['Learn', '/learn/'], ['Playground', '/learn/playground/']])],
});

// Pages of lessons that were renamed or removed
const keep = new Set([...ALL.map(l => l.slug), 'playground']);
for (const d of readdirSync(join(ROOT, 'learn'), { withFileTypes: true })) if (d.isDirectory() && !keep.has(d.name) && existsSync(join(ROOT, 'learn', d.name, 'index.html'))) { rmSync(join(ROOT, 'learn', d.name), { recursive: true }); console.log('removed /learn/' + d.name + '/'); }

// Sitemap: replace our own block, keep everything else
// a page's date moves only when its lesson changes, not on every build
const datesFile = join(ROOT, '_tools/learn/dates.json');
const dates = existsSync(datesFile) ? JSON.parse(readFileSync(datesFile, 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const dated = (path, what) => {
  const hash = createHash('md5').update(JSON.stringify(what)).digest('hex').slice(0, 10);
  if (!dates[path] || dates[path][0] !== hash) dates[path] = [hash, today];
};
dated('/learn/', ALL.map(l => [l.slug, l.title, l.desc])); dated('/learn/playground/', quiz); ALL.forEach(l => dated(`/learn/${l.slug}/`, l));
writeFileSync(datesFile, JSON.stringify(dates, null, 1));
writeFileSync(join(ROOT, '_tools/learn/og.json'), JSON.stringify([{ slug: 'learn', title: 'See what your SQL does', kind: `${ALL.length} free animated lessons` }, ...ALL.map(l => ({ slug: l.slug, title: l.title, kind: l.pl ? 'PL/SQL lesson' : l.ora ? 'Oracle SQL lesson' : 'SQL lesson' }))]));
const paths = ['/learn/', '/learn/playground/', ...ALL.map(l => `/learn/${l.slug}/`)];
let map = read('page-sitemap.xml').replace(/\t<url>\s*<loc>https:\/\/sqltips\.in\/learn\/[\s\S]*?<\/url>\r?\n/g, '');
map = map.replace('</urlset>', paths.map(p => `\t<url>\n\t\t<loc>${SITE}${p}</loc>\n\t\t<lastmod>${dates[p][1]}</lastmod>\n\t</url>\n`).join('') + '</urlset>');
writeFileSync(join(ROOT, 'page-sitemap.xml'), map);
console.log(`build_learn: ${ALL.length} lessons, ${steps} steps, ${tries.length} questions (${quiz.length} in the playground), ${paths.length} pages`);
