// SQL Tips — every page that lists posts: home, topics, author, tags, and all
// of their numbered pages. They are rendered from search-index.json, so counts,
// order and page numbers cannot drift apart. Used by site-update.mjs (publish /
// unpublish) and by _tools/build_lists.mjs (rebuild everything locally).

import { SITE, AUTHOR, esc, categoryLabel } from './render.mjs';

export const PER_PAGE = 10;

export const TOPICS = {
  sql: { name: 'SQL', hub: '/sql-2/', title: 'SQL Tutorials with Examples', blurb: 'Practical SQL tutorials with worked examples: window functions, PIVOT, normalization, query design patterns and fixes for common Oracle errors.' },
  plsql: { name: 'PL/SQL', hub: '/plsql-2/', title: 'PL/SQL Tutorials with Examples', blurb: 'Oracle PL/SQL guides you can run: bulk collect, triggers, dynamic SQL, locking, and the errors you meet at work with the fix for each.' },
  postgresql: { name: 'PostgreSQL', hub: '/postgresql/', title: 'PostgreSQL Tutorials and DBA Series', blurb: 'PostgreSQL for developers and DBAs: a step-by-step DBA series, from installation to replication, plus everyday query recipes.' },
  'interview-questions': { name: 'Interview', long: 'Interview questions', hub: '/interview-questions/', title: 'SQL and PL/SQL Interview Questions', blurb: 'SQL and PL/SQL interview questions with clear answers and queries, from joins and cursors to query optimization.' },
};
const TOPIC_KEYS = Object.keys(TOPICS);
const longName = t => TOPICS[t].long || TOPICS[t].name;

const LEARN = [
  ['/learn/#sql', 'SQL foundations', '42 lessons', 'SELECT to window functions. Start here if SQL is new.'],
  ['/learn/#oracle', 'Oracle SQL', '20 lessons', 'CONNECT BY, PIVOT, MERGE, flashback and locks.'],
  ['/learn/#plsql', 'PL/SQL', '29 lessons', 'Run programs line by line and watch every variable.'],
];

const POPULAR = [
  '/posts/interview-questions/mastering-oracle-sql-joins-the-ultimate-guide-to-data-retrieval-and-performance/',
  '/posts/sql/mastering-sql-window-functions-types-and-uses-with-examples/',
  '/posts/plsql/oracle-database-architecture-the-hidden-engine-of-data-powerhouse/',
  '/posts/sql/top-10-common-oracle-errors-and-proven-ways-to-fix-them/',
  '/posts/plsql/understanding-oracle-triggers-a-comprehensive-guide-with-examples/',
  '/posts/interview-questions/query-optimization-in-sql-best-practices-and-examples/',
];

// ---------------------------------------------------------------------------
// Order and small helpers
// ---------------------------------------------------------------------------

const when = e => e.at || e.date;
// newest first; the URL breaks ties so repeated runs give identical files
export const byNewest = (a, b) => (when(a) === when(b) ? (a.url < b.url ? -1 : 1) : (when(a) < when(b) ? 1 : -1));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const niceDate = d => { const [y, m, day] = d.slice(0, 10).split('-').map(Number); return `${day} ${MONTHS[m - 1]} ${y}`; };
const slugOf = url => url.split('/').filter(Boolean).pop();
const inTopic = (e, t) => e.category === t || (e.cats || []).includes(t);
const tagSlug = t => String(t).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const KEYWORDS = new Set('select from where and or not in is null as on join left right inner outer full cross group by order having limit offset fetch first rows only row insert into values update set delete merge using when matched then create replace table view index procedure function trigger package body type begin end declare exception loop for while if elsif else case return returns cursor open close bulk collect forall exit commit rollback alter drop grant revoke to with over partition distinct union all exists between like execute immediate raise pragma explain analyze show vacuum primary key references unique constraint default before after each sudo psql varchar2 number integer text date timestamp boolean language'.split(' '));

// Smaller and larger copies of a cover differ only in the end of the address,
// so an index entry keeps just those ends: { 768: '-768.webp' }
const COVER_END = /(-300)?\.(webp|png|jpe?g)(?=$|\?)/i;
export function coverSizes(img, urls) {
  const pics = {};
  for (const [w, url] of urls) if (+w >= 700 && +w <= 1200) {
    const end = (url.match(/-\d+(x\d+)?\.(webp|png|jpe?g)(?=$|\?)/i) || [])[0];
    if (end && img.replace(COVER_END, end) === url) pics[w] = end;
  }
  return Object.keys(pics).length ? pics : undefined;
}
function cover(e, sizes, eager) {
  const set = Object.entries(e.pics || {}).map(([w, end]) => [+w, e.img.replace(COVER_END, end)]);
  const src = set.length ? set[0][1] : e.img;
  return `<img src="${esc(src)}"${set.length > 1 ? ` srcset="${set.map(([w, u]) => `${esc(u)} ${w}w`).join(', ')}" sizes="${sizes}"` : ''} alt="" width="1200" height="630" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

const ICON = {
  save: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>',
  prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>',
};

// ---------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------

function meta(e) {
  return `<p class="sx-meta"><a class="sx-topic" href="/category/${e.category}/">${esc(TOPICS[e.category] ? TOPICS[e.category].name : categoryLabel(e.category))}</a>${e.mins ? `<span>${e.mins} min</span>` : ''}<time datetime="${esc(e.date)}">${niceDate(e.date)}</time></p>`;
}

export function card(e, { lead = false, level = 2 } = {}) {
  const id = slugOf(e.url);
  const face = e.img
    ? cover(e, lead ? '(min-width: 1000px) 600px, (min-width: 640px) 50vw, 100vw' : '(min-width: 1000px) 400px, (min-width: 640px) 50vw, 100vw', lead && level === 2)
    : `<ul>${(e.headings || []).slice(0, 4).map(h => `<li>${esc(h)}</li>`).join('')}</ul>`;
  return `<article class="sx-card${lead ? ' is-lead' : ''}" data-topic="${esc(e.category)}">
<a class="sx-face${e.img ? '' : ' is-text'}" href="${esc(e.url)}" tabindex="-1" aria-hidden="true">${face}</a>
<div class="sx-card-body"><h${level} class="sx-card-title"><a href="${esc(e.url)}">${esc(e.title)}</a></h${level}>
<p class="sx-card-desc">${esc(e.desc || '')}</p>
<div class="sx-card-foot">${meta(e)}<button class="bookmark-btn sx-save" data-id="${esc(id)}" type="button" aria-label="Save for later" aria-pressed="false">${ICON.save}</button></div></div>
</article>`;
}

// 1 … 4 [5] 6 … 10 — never more than seven slots, so it fits a 320px phone
export function pageSlots(page, pages) {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
  const mid = page <= 2 ? [2, 3] : page >= pages - 1 ? [pages - 2, pages - 1] : [page];
  const nums = [1, ...mid, pages];
  const out = [];
  nums.forEach((n, i) => { if (i && n - nums[i - 1] === 2) out.push(n - 1); else if (i && n - nums[i - 1] > 2) out.push(0); out.push(n); });
  return out;
}

export function pager({ page, pages, total, href, what = 'guides' }) {
  const from = (page - 1) * PER_PAGE + 1;
  const to = Math.min(page * PER_PAGE, total);
  const count = pages > 1 ? `Rows <b>${from}</b> to <b>${to}</b> of <b>${total}</b>` : `All <b>${total}</b> ${what} shown`;
  if (pages === 1) return `<nav class="sx-pager is-single" aria-label="Pages"><p class="sx-pager-count">${count}</p></nav>`;
  const nums = pageSlots(page, pages).map(n => (n === 0 ? '<li class="is-gap" aria-hidden="true">…</li>'
    : n === page ? `<li><span aria-current="page"><span class="sx-sr">Page </span>${n}</span></li>`
      : `<li><a href="${href(n)}"><span class="sx-sr">Page </span>${n}</a></li>`)).join('');
  return `<nav class="sx-pager" aria-label="Pages">
<p class="sx-pager-count">${count}</p>
<ol class="sx-pager-nums">${nums}</ol>
<div class="sx-pager-go">${page > 1 ? `<a class="sx-pager-prev" rel="prev" href="${href(page - 1)}">${ICON.prev}Previous</a>` : ''}${page < pages ? `<a class="sx-pager-next" rel="next" href="${href(page + 1)}">Next${ICON.next}</a>` : ''}</div>
</nav>`;
}

function tabs(index, active) {
  const tab = (key, href, name, n) => `<a href="${href}"${key ? ` data-topic="${key}"` : ''}${key === active ? ' aria-current="true"' : ''}>${esc(name)}<span>${n}</span></a>`;
  return `<nav class="sx-tabs" aria-label="Topics">${tab('', '/#latest', 'All', index.length)}${TOPIC_KEYS.map(t => tab(t, `/category/${t}/`, TOPICS[t].name, index.filter(e => inTopic(e, t)).length)).join('')}</nav>`;
}

function feed(items, page, level = 2) {
  const rows = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return `<div class="sx-feed">\n${rows.map((e, i) => card(e, { lead: i === 0, level })).join('\n')}\n</div>`;
}

// ---------------------------------------------------------------------------
// Homepage
// ---------------------------------------------------------------------------

function heroQuery(index) {
  const rows = (key, list) => `<ol class="sx-q-rows" data-rows="${key}"${key ? ' hidden' : ''}>${list.slice(0, 4).map(e => `<li data-topic="${esc(e.category)}"><a href="${esc(e.url)}"><span>${esc(e.title)}</span><small>${e.mins ? `${e.mins} min` : ''}</small></a></li>`).join('')}</ol>`;
  return `<section class="sx-q" aria-label="Newest guides by topic">
<pre class="sx-q-code" aria-hidden="true"><b>SELECT</b> title <b>FROM</b> guides
<b>WHERE</b> topic <b>LIKE</b> <i data-q-value>'%'</i>
<b>ORDER BY</b> published <b>DESC</b>
<b>FETCH FIRST</b> 4 <b>ROWS ONLY</b>;</pre>
<div class="sx-q-tabs" role="group" aria-label="Topic"><button type="button" data-q="" aria-pressed="true">All</button>${TOPIC_KEYS.map(t => `<button type="button" data-q="${t}" data-topic="${t}" aria-pressed="false">${TOPICS[t].name}</button>`).join('')}</div>
<div class="sx-q-result" aria-live="polite">${rows('', index)}${TOPIC_KEYS.map(t => rows(t, index.filter(e => inTopic(e, t)))).join('')}</div>
</section>`;
}

function seriesStrip(index) {
  const seen = new Map();
  for (const e of index) {
    const m = e.title.match(/^PostgreSQL DBA Part (\d+)\s*:\s*(.*)$/);
    if (m && !seen.has(+m[1])) seen.set(+m[1], { n: +m[1], name: m[2], url: e.url });
  }
  const parts = [...seen.values()].sort((a, b) => a.n - b.n);
  if (parts.length < 3) return '';
  const last = parts[parts.length - 1];
  return `<section class="sx-series" aria-labelledby="sx-series-t" data-topic="postgresql">
<div class="sx-series-copy"><h2 id="sx-series-t">Become a PostgreSQL DBA, one part at a time</h2>
<p>${parts.length} parts so far, from installing the server to high availability and security.</p>
<div class="sx-actions"><a class="sx-btn" href="${esc(parts[0].url)}">Start with part ${parts[0].n}</a><a class="sx-btn is-quiet" href="${esc(last.url)}">Newest: part ${last.n}</a></div></div>
<ol class="sx-parts">${parts.map(p => `<li><a href="${esc(p.url)}" title="${esc(p.name)}" aria-label="Part ${p.n}: ${esc(p.name)}">${p.n}</a></li>`).join('')}</ol>
</section>`;
}

function homeMain(index) {
  const byUrl = new Map(index.map(e => [e.url, e]));
  const popular = POPULAR.map(u => byUrl.get(u)).filter(Boolean);
  const pages = Math.ceil(index.length / PER_PAGE);
  return `<main class="sx-main sx-home" id="main">
<section class="sx-hero">
<div class="sx-hero-copy"><h1>Learn SQL by watching it run</h1>
<p>${index.length} step-by-step guides and 91 animated lessons for SQL, Oracle PL/SQL and PostgreSQL. Free to read, and easy to follow on your phone.</p>
<div class="sx-actions"><a class="sx-btn" href="/learn/">Start the visual lessons</a><a class="sx-btn is-quiet" href="#latest">Browse the guides</a></div></div>
${heroQuery(index)}
</section>
<section class="sx-learn" aria-labelledby="sx-learn-t">
<div class="sx-learn-head"><h2 id="sx-learn-t">See what your SQL does</h2><p>Rows join, group and sort in front of you. PL/SQL runs one line at a time.</p><span class="st-learn-art" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b><b></b></span></div>
<ul>${LEARN.map(([u, n, c, d]) => `<li><a href="${u}"><strong>${n}</strong><small>${c}</small><span>${d}</span></a></li>`).join('')}</ul>
</section>
${seriesStrip(index)}
<section class="sx-popular" aria-labelledby="sx-pop-t"><h2 id="sx-pop-t">Good places to start</h2>
<ul>${popular.map(e => `<li data-topic="${esc(e.category)}"><a href="${esc(e.url)}">${esc(e.title)}</a>${meta(e)}</li>`).join('')}</ul></section>
<section class="sx-latest" id="latest" aria-labelledby="sx-latest-t"><h2 id="sx-latest-t">Latest guides</h2>
${tabs(index, '')}
${feed(index, 1, 3)}
${pager({ page: 1, pages, total: index.length, href: n => (n === 1 ? '/#latest' : `/page/${n}/`) })}
</section>
</main>`;
}

// ---------------------------------------------------------------------------
// Whole pages: the homepage's own <head>, header and footer around a new <main>
// ---------------------------------------------------------------------------

function setMeta(html, attr, name, value) {
  return html.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), (_, a, b) => a + esc(value) + b);
}

function pageFrom(shell, { url, title, desc, noindex, canonical, nav, crumbs, main, items }) {
  const at = shell.indexOf('<main'), end = shell.indexOf('</main>') + 7;
  let head = shell.slice(0, at);
  const full = SITE + url;
  head = head.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (_, a, b) => a + (canonical ? SITE + canonical : full) + b);
  for (const [a, n, v] of [['name', 'description', desc], ['property', 'og:title', title], ['property', 'og:description', desc], ['property', 'og:url', full], ['name', 'twitter:title', title], ['name', 'twitter:description', desc]]) head = setMeta(head, a, n, v);
  const list = [['Home', '/'], ...crumbs];
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': full + '#webpage', url: full, name: title, description: desc, isPartOf: { '@id': SITE + '/#website' }, inLanguage: 'en',
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + e.url, name: e.title })) } },
      { '@type': 'BreadcrumbList', '@id': full + '#breadcrumb', itemListElement: list.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) },
    ],
  };
  let first = true;
  head = head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, () => {
    if (!first) return ''; first = false;
    return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  });
  head = head.replace(/\s*<meta name="robots"[^>]*>/g, '')
    .replace('</title>', `</title>\n  <meta name="robots" content="${noindex ? 'follow, noindex' : 'follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large'}">`);
  head = head.replace(/(<nav class="st-nav"[\s\S]*?<\/nav>)/, n => n.replace(/ aria-current="page"/g, '').replace(`<a href="${nav}"`, `<a href="${nav}" aria-current="page"`));
  return head + main + shell.slice(end);
}

function listMain({ heading, intro, aside = '', tabBar, items, page, pages, href, topic }) {
  return `<main class="sx-main sx-list" id="main"${topic ? ` data-topic="${topic}"` : ''}>
<header class="sx-list-head">${aside}<div><h1>${heading}${page > 1 ? ` <span>page ${page}</span>` : ''}</h1>${page === 1 && intro ? `<p>${intro}</p>` : ''}</div></header>
${tabBar}
${feed(items, page)}
${pager({ page, pages, total: items.length, href })}
</main>`;
}

const AVATAR = 'https://secure.gravatar.com/avatar/95bdd81adb2b8fc895bfdf0b73021910a4fb8f19b399ab07fd9a6e69fa03b398';

// Returns [path, html] for every listing page
export function renderLists(shell, index) {
  index = index.slice().sort(byNewest);
  const out = [];
  const add = spec => {
    const { base, items } = spec;
    const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
    const href = n => (n === 1 ? (spec.first || base) : `${base}page/${n}/`);
    for (let page = spec.from || 1; page <= pages; page++) {
      const url = page === 1 ? base : `${base}page/${page}/`;
      const title = `${spec.title}${page > 1 ? ` - Page ${page}` : ''} - SQL Tips`;
      const from = (page - 1) * PER_PAGE + 1;
      const desc = page === 1 ? spec.desc : `${spec.title}, page ${page} of ${pages}: guides ${from} to ${Math.min(page * PER_PAGE, items.length)} of ${items.length} on SQL Tips.`;
      out.push([`${url}index.html`, pageFrom(shell, {
        url, title, desc, nav: spec.nav, noindex: spec.noindex || (spec.deepNoindex && page > 1), crumbs: spec.crumbs.concat(page > 1 ? [[`Page ${page}`, url]] : []),
        items: items.slice((page - 1) * PER_PAGE, page * PER_PAGE),
        main: listMain({ heading: spec.heading, intro: spec.intro, aside: spec.aside, tabBar: tabs(index, spec.topic === undefined ? null : spec.topic), items, page, pages, href, topic: spec.topic }),
      })]);
    }
    spec.pages = pages;
    return spec;
  };

  const sets = [];
  // home feed: page 1 is on the homepage itself
  sets.push(add({ base: '/', first: '/#latest', from: 2, items: index, title: 'All Database Tutorials', heading: 'Latest guides', topic: '', nav: '/', noindex: true, crumbs: [] }));
  const at = shell.indexOf('<main');
  out.push(['/index.html', shell.slice(0, at) + homeMain(index) + shell.slice(shell.indexOf('</main>') + 7)]);

  for (const t of TOPIC_KEYS) {
    const items = index.filter(e => inTopic(e, t));
    if (!items.length) continue;
    const T = TOPICS[t], base = `/category/${t}/`;
    sets.push(add({ base, items, title: T.title, heading: esc(longName(t)), intro: esc(T.blurb), desc: T.blurb, topic: t, nav: base, crumbs: [[longName(t), base]] }));
    // the older hub address shows the first page and hands over to the topic's pages
    const pages = Math.ceil(items.length / PER_PAGE);
    out.push([`${T.hub}index.html`, pageFrom(shell, {
      url: T.hub, canonical: base, title: `${longName(t)} Guides - SQL Tips`, desc: `Every ${longName(t)} guide on SQL Tips, newest first, with worked examples and queries you can copy.`, nav: base, crumbs: [[longName(t), T.hub]], items: items.slice(0, PER_PAGE),
      main: listMain({ heading: esc(longName(t)), intro: esc(T.blurb), tabBar: tabs(index, t), items, page: 1, pages, href: n => (n === 1 ? base : `${base}page/${n}/`), topic: t }),
    })]);
  }

  sets.push(add({
    base: AUTHOR.path, deepNoindex: true, items: index, title: `Guides by ${AUTHOR.name}`, heading: esc(AUTHOR.name), nav: '/author/',
    aside: `<img src="${AVATAR}?s=192&amp;r=g" alt="${esc(AUTHOR.name)}" width="96" height="96" decoding="async">`,
    intro: `PostgreSQL DBA and SQL developer. Writes every guide here from hands-on work with Oracle and PostgreSQL. <a href="/author/">More about the author</a>`,
    desc: `All SQL, PL/SQL and PostgreSQL guides written by ${AUTHOR.name}, PostgreSQL DBA and SQL developer.`, crumbs: [['Author', '/author/'], [AUTHOR.name, AUTHOR.path]],
  }));

  for (const t of TOPIC_KEYS) {
    const items = index.filter(e => (e.tags || []).some(x => tagSlug(x) === t));
    if (!items.length) continue;
    const base = `/tag/${t}/`;
    sets.push(add({ base, items, title: `Guides tagged ${longName(t)}`, heading: `Tagged ${esc(longName(t))}`, desc: `SQL Tips guides tagged ${longName(t)}, newest first.`, nav: `/category/${t}/`, noindex: true, crumbs: [[`Tag: ${longName(t)}`, base]] }));
  }
  return { files: out, sets: sets.map(s => ({ base: s.base, pages: s.pages })) };
}

const newest = list => list.map(when).sort().pop();

// The topic and author sitemaps and the RSS feed, dated by their newest guide
function feeds(index) {
  if (!index.length) return [];
  const url = (loc, lastmod) => `\t<url>\n\t\t<loc>${SITE}${loc}</loc>\n\t\t<lastmod>${lastmod}</lastmod>\n\t</url>\n`;
  const map = rows => `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="${SITE}/main-sitemap.xsl"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('')}</urlset>\n`;
  const topics = TOPIC_KEYS.flatMap(t => {
    const items = index.filter(e => inTopic(e, t));
    return Array.from({ length: Math.ceil(items.length / PER_PAGE) }, (_, i) => url(`/category/${t}/${i ? `page/${i + 1}/` : ''}`, newest(items)));
  });
  const items = index.slice().sort(byNewest).slice(0, 30).map(e => `<item><title>${esc(e.title)}</title><link>${SITE}${e.url}</link><guid isPermaLink="true">${SITE}${e.url}</guid><pubDate>${new Date(when(e)).toUTCString()}</pubDate><category>${esc(e.categoryLabel || '')}</category><description>${esc(e.desc || '')}</description></item>`);
  return [
    ['/category-sitemap.xml', map(topics)],
    ['/author-sitemap.xml', map([url('/author/', newest(index)), url(AUTHOR.path, newest(index))])],
    ['/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>SQL Tips</title><link>${SITE}/</link><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/><description>New SQL, PL/SQL and PostgreSQL guides</description><language>en</language><lastBuildDate>${new Date(newest(index)).toUTCString()}</lastBuildDate>\n${items.join('\n')}\n</channel></rss>\n`],
  ];
}

export async function writeLists(io, index) {
  const shell = await io.read('/index.html');
  if (!shell || !shell.includes('<main') || !shell.includes('</main>')) return 0;
  const { files, sets } = renderLists(shell, index);
  let changed = 0;
  for (const [path, html] of files) if (await io.read(path) !== html) { await io.write(path, html); changed++; }
  for (const [path, xml] of feeds(index)) if (await io.read(path) !== xml) { await io.write(path, xml); changed++; }
  for (const path of ['/sitemap_index.xml', '/sitemap.xml']) {
    const x = await io.read(path);
    const y = x && x.replace(/(<loc>[^<]*\/(?:category|author)-sitemap\.xml<\/loc>\s*<lastmod>)[^<]*/g, (_, a) => a + newest(index));
    if (y !== x) { await io.write(path, y); changed++; }
  }
  // the short list behind the "Part 5 of 43" box in series articles
  const series = JSON.stringify(index.filter(e => / Part \d+\s*:/.test(e.title)).map(e => ({ title: e.title, url: e.url })));
  if (await io.read('/guides.json') !== series) { await io.write('/guides.json', series); changed++; }
  // numbered pages that no longer have rows
  for (const { base, pages } of sets) {
    for (let n = pages + 1; await io.read(`${base}page/${n}/index.html`); n++) { await io.remove(`${base}page/${n}/index.html`); changed++; }
  }
  return changed;
}

// ---------------------------------------------------------------------------
// Previous / next inside an article: the neighbours in the same topic
// ---------------------------------------------------------------------------

export function neighbours(url, index) {
  const me = index.find(e => e.url === url);
  if (!me) return { prev: null, next: null };
  const list = index.filter(e => e.category === me.category).sort(byNewest);
  const i = list.findIndex(e => e.url === url);
  const pick = e => (e ? { url: e.url, title: e.title } : null);
  return { prev: pick(list[i + 1]), next: pick(list[i - 1]) };
}

export function postNav({ prev, next }) {
  if (!prev && !next) return '';
  const a = (e, dir) => (e ? `<div class="nav-${dir === 'prev' ? 'previous' : 'next'}"><span class="${dir}"><a href="${esc(e.url)}" rel="${dir}">${esc(e.title)}</a></span></div>` : '');
  return `<nav id="nav-below" class="post-navigation" aria-label="Posts">${a(prev, 'prev')}${a(next, 'next')}</nav>`;
}

export function refreshNav(html, url, index) {
  const nav = postNav(neighbours(url, index));
  const re = /<nav id="nav-below" class="post-navigation"[\s\S]*?<\/nav>/;
  return re.test(html) ? html.replace(re, () => nav) : html;
}
