// SQL Tips — everything that changes on the site when a post is published
// or unpublished. Shared by the publish Cloud Function (reading the live
// site, deploying through the Hosting API) and _tools/admin_sync.mjs
// (applying the same changes to the local folder before `firebase deploy`).
//
// io: { read(path) -> string|null, write(path, text), remove(path), listHtml() -> [paths] }
// Paths are site paths such as "/index.html". All edits are idempotent.

import {
  SITE, AUTHOR, CATEGORIES, esc, plainText, postUrl, postPath, readingMinutes,
  blocksText, renderPostPage, sidebarLatestList, categoryLabel, imgAttrs,
} from './render.mjs';

export const REGISTRY = '/admin-posts.json';
const ARCHIVE_SIZES = '(max-width: 640px) 104px, (max-width: 980px) 45vw, 420px';

// newest first; URL breaks ties so repeated runs give identical files
const byDateDesc = (a, b) => (a.date === b.date ? (a.url < b.url ? -1 : 1) : (a.date < b.date ? 1 : -1));

const STOP = new Set(('a about above after again all also an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having here how if in into is it its itself just let like make many may more most much must my no nor not now of off on once only or other our out over own same see should so some such than that the their them then there these they this those through to too under until up use used using very was we were what when where which while who why will with would you your yours example examples following given get one two three first second also new value values table tables data query queries sql select from where').split(' '));

function ddmmyyyy(iso) {
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

function marker(slug) { return [`<!-- st-admin:${slug} -->`, `<!-- /st-admin:${slug} -->`]; }
function stripMarked(html, slug) {
  const [a, b] = marker(slug);
  const re = new RegExp(`\\s*${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g');
  return html.replace(re, '');
}

// ---------------------------------------------------------------------------
// Card markup
// ---------------------------------------------------------------------------

function thumb(img, prefer = 768) {
  if (!img) return null;
  const v = (img.variants || []).slice().sort((a, b) => a.w - b.w);
  return (v.find(x => x.w >= prefer) || v[v.length - 1] || img).url || img.url;
}

export function archiveCard(post) {
  const url = postUrl(post);
  const img = post.featured || {};
  const [a, b] = marker(post.slug);
  return `${a}
<article id="post-${esc(post.slug)}" class="post type-post status-publish format-standard has-post-thumbnail hentry category-${esc(post.category)}" itemtype="https://schema.org/CreativeWork" itemscope>
	<div class="inside-article">
		<header class="entry-header">
			<div class="gp-custom-category-section"><a href="/category/${esc(post.category)}/">${esc(categoryLabel(post.category))}</a></div><h2 class="entry-title" itemprop="headline"><a href="${url}" rel="bookmark">${esc(post.title)}</a></h2>
			<div class="entry-meta"><div class="gp-post-date-author"><span class="posted-on"><time class="entry-date published" datetime="${post.publishedAt}" itemprop="datePublished">${ddmmyyyy(post.publishedAt)}</time></span><span class="st-read-time">${readingMinutes(post.blocks)} min read</span> <span class="byline">by <span class="author vcard" itemprop="author" itemtype="https://schema.org/Person" itemscope><a class="url fn n" href="${AUTHOR.path}" title="View all posts by ${esc(AUTHOR.name)}" rel="author" itemprop="url"><span class="author-name" itemprop="name">${esc(AUTHOR.name)}</span></a></span></span></div></div>
		</header>
		${img.url ? `<div class="post-image"><a href="${url}"><img ${imgAttrs(img, ARCHIVE_SIZES)} class="attachment-full size-full wp-post-image" alt="${esc(img.alt || post.title)}" itemprop="image" decoding="async" fetchpriority="high"></a></div>` : ''}
		<div class="entry-summary" itemprop="text"><p>${esc(post.description)}</p></div>
	</div>
</article>
${b}`;
}

export function homeCard(post) {
  const url = postUrl(post);
  const img = post.featured || {};
  const cat = CATEGORIES[post.category] || {};
  const [a, b] = marker(post.slug);
  return `${a}
      <div class="post-card" data-category="${esc(post.category)}" data-slug="${esc(post.slug)}">
        <a href="${url}" class="post-card-link">
          <div class="post-card-thumb washed">
            ${img.url ? `<img src="${esc(thumb(img))}" alt="${esc(img.alt || post.title)}" loading="lazy" width="290" height="145" decoding="async">` : ''}
          </div>
          <div class="post-card-title">${esc(post.title)}</div>
        </a>
        <div class="post-card-footer">
          <a href="/category/${esc(post.category)}/" class="pill-badge ${esc(post.category)}">${esc(cat.pill || categoryLabel(post.category))}</a>
          <button class="bookmark-btn" data-id="${esc(post.slug)}" type="button" aria-label="Save for later" aria-pressed="false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>
          </button>
        </div>
      </div>
${b}`;
}

// ---------------------------------------------------------------------------
// Page edits
// ---------------------------------------------------------------------------

function upsertArchive(html, post) {
  if (!html) return html;
  html = stripMarked(html, post.slug);
  const mainAt = html.indexOf('<main class="site-main" id="main">');
  if (mainAt === -1) return html;
  const headerEnd = html.indexOf('</header>', mainAt);
  if (headerEnd === -1) return html;
  const at = headerEnd + '</header>'.length;
  html = html.slice(0, at) + '\n' + archiveCard(post) + html.slice(at);
  // only the first card (ours, now) may load with high priority
  let seen = false;
  return html.replace(/<img\b[^>]*wp-post-image[^>]*>/g, tag => {
    if (!seen) { seen = true; return tag; }
    return tag.replace(/\s+fetchpriority="high"/, '');
  });
}

function upsertHome(html, post) {
  if (!html) return html;
  html = stripMarked(html, post.slug);
  const m = html.match(/<div class="posts-grid">/);
  if (!m) return html;
  const at = m.index + m[0].length;
  return html.slice(0, at) + '\n' + homeCard(post) + html.slice(at);
}

function homeTopicCounts(html, index) {
  if (!html) return html;
  const counts = {};
  for (const e of index) counts[e.category] = (counts[e.category] || 0) + 1;
  return html.replace(/(<a href="\/category\/([a-z-]+)\/" class="topic-card[^"]*">[\s\S]*?<span class="topic-card-count">)[^<]*(<\/span>)/g,
    (m, a, cat, b) => counts[cat] ? `${a}${counts[cat]} ${counts[cat] === 1 ? 'guide' : 'guides'}${b}` : m)
    // the hero's "N In-depth Guides" badge
    .replace(/(<span class="hero-stat-badge">)\d+( In-depth Guides<\/span>)/, `$1${index.length}$2`);
}

function sidebarLatest(html, latest) {
  if (!html) return html;
  const side = html.indexOf('id="right-sidebar"');
  if (side === -1) return html;
  const tail = html.slice(side).replace(/<ul[^>]*wp-block-latest-posts__list[^>]*>[\s\S]*?<\/ul>/, () => sidebarLatestList(latest));
  return html.slice(0, side) + tail;
}

function upsertSitemap(xml, post) {
  if (!xml) return xml;
  xml = removeSitemap(xml, post);
  const img = post.featured && post.featured.url;
  const entry = `\t<url>\n\t\t<loc>${SITE}${postUrl(post)}</loc>\n\t\t<lastmod>${post.modifiedAt || post.publishedAt}</lastmod>\n${img ? `\t\t<image:image>\n\t\t\t<image:loc>${esc(img)}</image:loc>\n\t\t</image:image>\n` : ''}\t</url>\n`;
  return xml.replace('</urlset>', entry + '</urlset>');
}
function removeSitemap(xml, post) {
  if (!xml) return xml;
  const loc = `<loc>${SITE}${postUrl(post)}</loc>`;
  return xml.replace(/\t?<url>[\s\S]*?<\/url>\n?/g, block => (block.includes(loc) ? '' : block));
}
function sitemapIndexLastmod(xml, when) {
  if (!xml) return xml;
  return xml.replace(/(<loc>[^<]*\/post-sitemap\.xml<\/loc>\s*<lastmod>)[^<]*(<\/lastmod>)/, `$1${when}$2`);
}

export function searchEntry(post) {
  const text = blocksText(post.blocks);
  const counts = new Map();
  for (const w of text.match(/[A-Za-z][A-Za-z0-9_%$#-]{3,}/g) || []) {
    const k = w.toLowerCase();
    if (!STOP.has(k)) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const errors = [...new Set(text.match(/\bORA-\d{5}\b/g) || [])].sort();
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 60).map(e => e[0]).filter(w => !errors.includes(w.toUpperCase()));
  return {
    title: post.title,
    url: postUrl(post),
    category: post.category,
    categoryLabel: categoryLabel(post.category),
    img: post.featured ? thumb(post.featured, 300) : '',
    desc: post.description || '',
    date: post.publishedAt.slice(0, 10),
    tags: post.tags || [],
    headings: (post.blocks || []).filter(b => b.type === 'header').map(b => plainText(b.data.text)).slice(0, 20),
    keywords: errors.concat(top).join(' '),
  };
}

function parseJson(text, fallback) {
  try { return text ? JSON.parse(text) : fallback; } catch { return fallback; }
}

// Prev/next (by date across all posts) and related posts for the page
export function pageContext(post, index) {
  const others = index.filter(e => e.url !== postUrl(post)).sort(byDateDesc);
  const older = others.filter(e => e.date <= post.publishedAt.slice(0, 10));
  const newer = others.filter(e => e.date > post.publishedAt.slice(0, 10));
  const byUrl = new Map(index.map(e => [e.url, e]));
  let related = (post.related || []).map(u => byUrl.get(u)).filter(Boolean);
  if (related.length < 3) {
    const tagSet = new Set((post.tags || []).map(t => t.toLowerCase()));
    const score = e => (e.category === post.category ? 2 : 0) + (e.tags || []).filter(t => tagSet.has(String(t).toLowerCase())).length;
    const pool = others.filter(e => !related.includes(e)).map(e => [score(e), e]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    related = related.concat(pool).slice(0, 3);
  }
  const latest = index.slice().sort(byDateDesc).slice(0, 5);
  return {
    prev: older[0] ? { url: older[0].url, title: older[0].title } : null,
    next: newer.length ? { url: newer[newer.length - 1].url, title: newer[newer.length - 1].title } : null,
    related: related.slice(0, 3).map(e => ({ url: e.url, title: e.title, category: e.category })),
    latest,
  };
}

// ---------------------------------------------------------------------------
// Publish / unpublish
// ---------------------------------------------------------------------------

// post: { slug, title, category, tags, description, featured, blocks, related,
//         publishedAt, modifiedAt } (dates as +05:30 ISO strings)
export async function applyPublish(io, post, { shell }) {
  const registry = parseJson(await io.read(REGISTRY), []);
  const previous = registry.find(p => p.slug === post.slug);

  // A category change moves the page: drop the old URL everywhere first
  if (previous && previous.category !== post.category) await applyUnpublish(io, previous.slug, { keepRegistry: true });

  let index = parseJson(await io.read('/search-index.json'), []);
  index = index.filter(e => e.url !== postUrl(post)).concat([searchEntry(post)]).sort(byDateDesc);
  await io.write('/search-index.json', JSON.stringify(index, null, 1));

  const ctx = pageContext(post, index);
  await io.write(postPath(post), renderPostPage(shell, post, ctx));

  for (const page of [`/category/${post.category}/index.html`, `${AUTHOR.path}index.html`]) {
    const html = await io.read(page);
    if (html) await io.write(page, upsertArchive(html, post));
  }
  const home = await io.read('/index.html');
  if (home) await io.write('/index.html', homeTopicCounts(upsertHome(home, post), index));

  await updateSidebars(io, ctx.latest, postPath(post));

  const sm = await io.read('/post-sitemap.xml');
  if (sm) await io.write('/post-sitemap.xml', upsertSitemap(sm, post));
  for (const idx of ['/sitemap_index.xml', '/sitemap.xml']) {
    const x = await io.read(idx);
    if (x) await io.write(idx, sitemapIndexLastmod(x, post.modifiedAt || post.publishedAt));
  }

  const entry = { ...post, status: 'published' };
  await io.write(REGISTRY, JSON.stringify(registry.filter(p => p.slug !== post.slug).concat([entry]), null, 1));
  return { url: postUrl(post) };
}

export async function applyUnpublish(io, slug, { keepRegistry = false } = {}) {
  const registry = parseJson(await io.read(REGISTRY), []);
  const post = registry.find(p => p.slug === slug);
  if (!post) return { removed: false };

  await io.remove(postPath(post));
  for (const page of [`/category/${post.category}/index.html`, `${AUTHOR.path}index.html`, '/index.html']) {
    const html = await io.read(page);
    if (html) await io.write(page, stripMarked(html, slug));
  }
  let index = parseJson(await io.read('/search-index.json'), []);
  index = index.filter(e => e.url !== postUrl(post));
  await io.write('/search-index.json', JSON.stringify(index, null, 1));
  const home = await io.read('/index.html');
  if (home) await io.write('/index.html', homeTopicCounts(home, index));

  const sm = await io.read('/post-sitemap.xml');
  if (sm) await io.write('/post-sitemap.xml', removeSitemap(sm, post));
  await updateSidebars(io, index.slice().sort(byDateDesc).slice(0, 5), null);

  if (!keepRegistry) await io.write(REGISTRY, JSON.stringify(registry.filter(p => p.slug !== slug), null, 1));
  return { removed: true };
}

async function updateSidebars(io, latest, skip) {
  for (const path of await io.listHtml()) {
    if (path === skip || path.startsWith('/admin/')) continue;
    const html = await io.read(path);
    if (!html || !html.includes('id="right-sidebar"')) continue;
    const updated = sidebarLatest(html, latest);
    if (updated !== html) await io.write(path, updated);
  }
}
