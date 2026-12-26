// SQL Tips — everything that changes on the site when a post is published
// or unpublished. Shared by the publish Cloud Function (reading the live
// site, deploying through the Hosting API) and _tools/admin_sync.mjs
// (applying the same changes to the local folder before `firebase deploy`).
//
// io: { read(path) -> string|null, write(path, text), remove(path), listHtml() -> [paths] }
// Paths are site paths such as "/index.html". All edits are idempotent.

import {
  SITE, esc, plainText, postUrl, postPath, readingMinutes,
  blocksText, renderPostPage, sidebarLatestList, categoryLabel,
} from './render.mjs';
import { byNewest, coverSizes, writeLists, neighbours, refreshNav } from './lists.mjs';

export const REGISTRY = '/admin-posts.json';
// Addresses of older articles (made before the admin) that were deleted from it.
// Kept so the next `firebase deploy` from a computer does not bring them back.
export const REMOVED = '/removed-posts.json';
const STOP = new Set(('a about above after again all also an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having here how if in into is it its itself just let like make many may more most much must my no nor not now of off on once only or other our out over own same see should so some such than that the their them then there these they this those through to too under until up use used using very was we were what when where which while who why will with would you your yours example examples following given get one two three first second also new value values table tables data query queries sql select from where').split(' '));

function thumb(img, prefer = 768) {
  if (!img) return null;
  const v = (img.variants || []).slice().sort((a, b) => a.w - b.w);
  return (v.find(x => x.w >= prefer) || v[v.length - 1] || img).url || img.url;
}

// ---------------------------------------------------------------------------
// Page edits (list pages are rendered whole by lists.mjs)
// ---------------------------------------------------------------------------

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
    at: post.publishedAt,
    mins: readingMinutes(post.blocks),
    pics: post.featured ? coverSizes(thumb(post.featured, 300), (post.featured.variants || []).map(v => [v.w, v.url])) : undefined,
    tags: post.tags || [],
    headings: (post.blocks || []).filter(b => b.type === 'header').map(b => plainText(b.data.text)).slice(0, 20),
    keywords: errors.concat(top).join(' '),
  };
}

function parseJson(text, fallback) {
  try { return text ? JSON.parse(text) : fallback; } catch { return fallback; }
}

// Prev/next (neighbours in the same topic) and related posts for the page
export function pageContext(post, index) {
  const others = index.filter(e => e.url !== postUrl(post)).sort(byNewest);
  const byUrl = new Map(index.map(e => [e.url, e]));
  let related = (post.related || []).map(u => byUrl.get(u)).filter(Boolean);
  if (related.length < 3) {
    const tagSet = new Set((post.tags || []).map(t => t.toLowerCase()));
    const score = e => (e.category === post.category ? 2 : 0) + (e.tags || []).filter(t => tagSet.has(String(t).toLowerCase())).length;
    const pool = others.filter(e => !related.includes(e)).map(e => [score(e), e]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    related = related.concat(pool).slice(0, 3);
  }
  const latest = index.slice().sort(byNewest).slice(0, 5);
  return {
    ...neighbours(postUrl(post), index),
    related: related.slice(0, 3).map(e => ({ url: e.url, title: e.title, category: e.category })),
    latest,
  };
}

// ---------------------------------------------------------------------------
// Publish / unpublish
// ---------------------------------------------------------------------------

// post: { slug, title, category, tags, description, featured, blocks, related,
//         publishedAt, modifiedAt } (dates as +05:30 ISO strings)
// lists: false skips the shared pages, for callers that apply many posts and
// then call refreshShared() once.
// Posts replaced by another one: firebase.json redirects their address, so they
// stay out of lists, search and the sitemap. The post itself is kept.
// _tools/build_search_index.py reads this line too.
export const REPLACED = ['postgresql-dba-part-40-ssl-tls-client-connections'];

export async function applyPublish(io, post, { shell, lists = true }) {
  const registry = parseJson(await io.read(REGISTRY), []);
  const previous = registry.find(p => p.slug === post.slug);

  // A category change moves the page: drop the old URL everywhere first
  if (previous && previous.category !== post.category) await applyUnpublish(io, previous.slug, { keepRegistry: true, lists: false });

  let index = parseJson(await io.read('/search-index.json'), []);
  index = index.filter(e => e.url !== postUrl(post)).concat(REPLACED.includes(post.slug) ? [] : [searchEntry(post)]).sort(byNewest);
  await io.write('/search-index.json', JSON.stringify(index, null, 1));

  const ctx = pageContext(post, index);
  await io.write(postPath(post), renderPostPage(shell, post, ctx));

  if (lists) {
    await writeLists(io, index);
    await updateSidebars(io, ctx.latest, postPath(post));
    await updateNeighbours(io, ctx, index);
  }

  const sm = await io.read('/post-sitemap.xml');
  if (sm) await io.write('/post-sitemap.xml', REPLACED.includes(post.slug) ? removeSitemap(sm, post) : upsertSitemap(sm, post));
  for (const idx of ['/sitemap_index.xml', '/sitemap.xml']) {
    const x = await io.read(idx);
    if (x) await io.write(idx, sitemapIndexLastmod(x, post.modifiedAt || post.publishedAt));
  }

  // a new post may take the address of a deleted one
  const removed = parseJson(await io.read(REMOVED), []);
  if (removed.includes(postUrl(post))) await io.write(REMOVED, JSON.stringify(removed.filter(u => u !== postUrl(post)), null, 1));

  const entry = { ...post, status: 'published' };
  await io.write(REGISTRY, JSON.stringify(registry.filter(p => p.slug !== post.slug).concat([entry]), null, 1));
  return { url: postUrl(post) };
}

// category: where the page is, for a post that is missing from the registry
export async function applyUnpublish(io, slug, { keepRegistry = false, lists = true, category = null } = {}) {
  const registry = parseJson(await io.read(REGISTRY), []);
  const post = registry.find(p => p.slug === slug) || (category ? { slug, category } : null);
  if (!post) return { removed: false };
  await takeDown(io, post, lists);
  if (!keepRegistry) await io.write(REGISTRY, JSON.stringify(registry.filter(p => p.slug !== slug), null, 1));
  return { removed: true, url: postUrl(post) };
}

export const ARTICLE_URL = /^\/posts\/([a-z0-9-]+)\/([a-z0-9-]+)\/$/;

// Deletes an older article, one that was never written in the admin
export async function applyRemoveArticle(io, url, { lists = true } = {}) {
  const m = ARTICLE_URL.exec(url);
  if (!m) return { removed: false };
  await takeDown(io, { category: m[1], slug: m[2] }, lists);
  const removed = parseJson(await io.read(REMOVED), []);
  if (!removed.includes(url)) await io.write(REMOVED, JSON.stringify(removed.concat([url]).sort(), null, 1));
  return { removed: true, url };
}

async function takeDown(io, post, lists) {
  await io.remove(postPath(post));
  let index = parseJson(await io.read('/search-index.json'), []);
  const around = neighbours(postUrl(post), index);
  index = index.filter(e => e.url !== postUrl(post));
  await io.write('/search-index.json', JSON.stringify(index, null, 1));
  const sm = await io.read('/post-sitemap.xml');
  if (sm) await io.write('/post-sitemap.xml', removeSitemap(sm, post));
  if (lists) {
    await writeLists(io, index);
    await updateSidebars(io, index.slice().sort(byNewest).slice(0, 5), null, [postUrl(post)]);
    await updateNeighbours(io, around, index);
  }
}

// Cards and "read more" lines that point at articles which are gone
function dropLinks(html, gone) {
  for (const url of gone) {
    if (!html.includes(`href="${url}"`)) continue;
    html = html.replace(/<li><a (?:class="st-related-card" )?href="([^"]+)">(?:(?!<\/li>)[\s\S])*<\/a><\/li>\n?/g, (m, u) => (u === url ? '' : m));
    // links inside the text keep their words
    html = html.replace(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (m, u, text) => (u === url ? text : m));
  }
  return html
    .replace(/\s*<!-- st-related -->(?:(?!<!-- \/st-related -->)[\s\S])*<ul class="st-related-list">\s*<\/ul>\s*<\/section>\s*<!-- \/st-related -->/g, '')
    .replace(/<h3>Read more on SQL Tips<\/h3><ul class="sl-read">\s*<\/ul>/g, '');
}

async function updateSidebars(io, latest, skip, gone = []) {
  const paths = (await io.listHtml()).filter(p => p !== skip && !p.startsWith('/admin/'));
  // on the live site every read is a download, so take them a group at a time
  for (let i = 0; i < paths.length; i += 16) {
    await Promise.all(paths.slice(i, i + 16).map(async path => {
      const html = await io.read(path);
      if (!html) return;
      let updated = html.includes('id="right-sidebar"') ? sidebarLatest(html, latest) : html;
      if (gone.length) updated = dropLinks(updated, gone);
      if (updated !== html) await io.write(path, updated);
    }));
  }
}

// The articles on either side now point to a different previous / next
async function updateNeighbours(io, { prev, next }, index) {
  for (const e of [prev, next]) {
    if (!e) continue;
    const path = `${e.url}index.html`;
    const html = await io.read(path);
    if (!html) continue;
    const updated = refreshNav(html, e.url, index);
    if (updated !== html) await io.write(path, updated);
  }
}

// Everything that depends on the whole set of posts, in one pass.
// gone: addresses just taken down, so links to them are dropped too.
export async function refreshShared(io, { gone = [] } = {}) {
  const index = parseJson(await io.read('/search-index.json'), []).sort(byNewest);
  const lists = await writeLists(io, index);
  await updateSidebars(io, index.slice(0, 5), null, gone);
  for (const e of index) {
    const path = `${e.url}index.html`;
    const html = await io.read(path);
    if (!html) continue;
    const updated = refreshNav(html, e.url, index);
    if (updated !== html) await io.write(path, updated);
  }
  return { lists, posts: index.length };
}
