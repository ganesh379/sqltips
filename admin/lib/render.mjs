// SQL Tips — post renderer shared by the admin preview (browser), the
// publish Cloud Function (Node) and the local deploy sync. Pure functions
// only: no DOM and no Node APIs, so the same file runs everywhere.

import { lessonsHtml } from './lesson-links.mjs';

export const SITE = 'https://sqltips.in';
export const AUTHOR = {
  name: 'PT Ganesh',
  url: SITE + '/author/ganesh379/',
  path: '/author/ganesh379/',
  avatar: 'https://secure.gravatar.com/avatar/95bdd81adb2b8fc895bfdf0b73021910a4fb8f19b399ab07fd9a6e69fa03b398',
  bio: 'An experienced PostgreSQL DBA/SQL developer with years of expertise in designing and implementing robust database solutions. Proficient in writing complex queries, developing stored procedures, and conducting performance tuning to deliver highly efficient data-driven applications that meet business requirements.',
};
export const SOCIAL = { site: ['https://www.instagram.com/daily_sql_notes/'], author: ['https://www.linkedin.com/in/pudi-tirumala-ganesh-1b6427288/'] };
// Google cuts titles at about 60 characters, so the site name is only added when it fits
export const pageTitle = t => (t.length + 11 <= 62 ? `${t} - SQL Tips` : t);
export const LOGO = { url: SITE + '/wp-content/uploads/2026/02/sqltips-logo-512.png', width: 512, height: 512 };

// label: archive/breadcrumb text; pill: homepage pill text
export const CATEGORIES = {
  sql: { label: 'SQL', pill: 'SQL' },
  plsql: { label: 'PL/SQL', pill: 'PL/SQL' },
  postgresql: { label: 'PostgreSQL', pill: 'Postgres' },
  'interview-questions': { label: 'Interview Questions', pill: 'Interview' },
};

export const CODE_LANGUAGES = {
  sql: 'SQL', plsql: 'PL/SQL', postgresql: 'PostgreSQL', bash: 'Shell', text: 'Plain text',
};
export const CALLOUTS = { note: 'Note', tip: 'Tip', warning: 'Warning', danger: 'Important' };

// ---------------------------------------------------------------------------
// Escaping and sanitising
// ---------------------------------------------------------------------------

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

export function plainText(html) {
  return decodeEntities(String(html || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function safeUrl(url) {
  const u = decodeEntities(String(url || '').trim());
  if (/^(https?:\/\/|\/(?!\/)|#|mailto:)/i.test(u)) return u;
  return null;
}

const INLINE_TAGS = { b: 'strong', strong: 'strong', i: 'em', em: 'em', u: 'u', br: 'br', code: 'code', mark: 'mark', a: 'a', s: 's' };

// Inline HTML from the editor (bold, italic, links, inline code, marker).
// Everything else is dropped; attributes are rebuilt, never copied.
export function sanitizeInline(html) {
  const src = String(html == null ? '' : html);
  let out = '';
  let last = 0;
  const open = [];
  const re = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g;
  let m;
  while ((m = re.exec(src))) {
    out += textPart(src.slice(last, m.index));
    last = re.lastIndex;
    const tag = INLINE_TAGS[m[1].toLowerCase()];
    const closing = m[0][1] === '/';
    if (!tag) continue;
    if (tag === 'br') { if (!closing) out += '<br>'; continue; }
    if (closing) {
      const i = open.lastIndexOf(tag);
      if (i !== -1) { out += open.splice(i).reverse().map(t => `</${t}>`).join(''); }
      continue;
    }
    if (tag === 'a') {
      const href = safeUrl((m[2].match(/href\s*=\s*"([^"]*)"/i) || m[2].match(/href\s*=\s*'([^']*)'/i) || [])[1]);
      if (!href) continue;
      const external = /^https?:\/\//i.test(href) && !href.startsWith(SITE);
      out += `<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>`;
    } else if (tag === 'code') {
      out += '<code class="inline-code">';
    } else {
      out += `<${tag}>`;
    }
    open.push(tag);
  }
  out += textPart(src.slice(last));
  return out + open.reverse().map(t => `</${t}>`).join('');
}

function textPart(t) {
  // keep entities the editor produced, escape anything that could form markup
  return t.replace(/&(?!(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

export function slugify(s) {
  return String(s || '').toLowerCase()
    .replace(/pl\/sql/g, 'plsql')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '');
}

export function postUrl(post) { return `/posts/${post.category}/${post.slug}/`; }
export function postPath(post) { return `/posts/${post.category}/${post.slug}/index.html`; }

export function blocksText(blocks) {
  const parts = [];
  for (const b of blocks || []) {
    const d = b.data || {};
    if (d.text) parts.push(plainText(d.text));
    if (d.title) parts.push(plainText(d.title));
    if (d.code) parts.push(d.code);
    if (d.caption) parts.push(plainText(d.caption));
    if (d.items) parts.push(listText(d.items));
    if (d.content) parts.push(d.content.flat().map(plainText).join(' '));
  }
  return parts.join(' ');
}
function listText(items) {
  return (items || []).map(it => typeof it === 'string' ? plainText(it)
    : plainText(it.content || it.text || '') + ' ' + listText(it.items)).join(' ');
}

export function wordCount(blocks) {
  return blocksText(blocks).split(/\s+/).filter(Boolean).length;
}
export function readingMinutes(blocks) {
  return Math.max(1, Math.round(wordCount(blocks) / 200));
}

export function headingId(text, used) {
  let id = slugify(plainText(text)) || 'section';
  let n = 2;
  const base = id;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

function ddmmyyyy(iso) {
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

// ISO timestamp in India time (+05:30), matching the existing posts' meta
export function istIso(date) {
  const d = new Date(new Date(date).getTime() + 330 * 60000);
  return d.toISOString().replace(/\.\d{3}Z$/, '+05:30');
}

// <img> attributes for an uploaded image ({url, width, height, variants:[{url,w}]})
export function imgAttrs(img, sizes) {
  if (!img || !img.url) return '';
  let a = `src="${esc(img.url)}"`;
  const v = (img.variants || []).filter(x => x && x.url && x.w).sort((x, y) => x.w - y.w);
  if (v.length > 1) a += ` srcset="${v.map(x => `${esc(x.url)} ${x.w}w`).join(', ')}" sizes="${esc(sizes)}"`;
  if (img.width && img.height) a += ` width="${img.width}" height="${img.height}"`;
  return a;
}

// ---------------------------------------------------------------------------
// Blocks -> HTML
// ---------------------------------------------------------------------------

function renderList(items, style) {
  if (!items || !items.length) return '';
  const tag = style === 'ordered' ? 'ol' : 'ul';
  const cls = style === 'checklist' ? ' class="wp-block-list st-checklist"' : ' class="wp-block-list"';
  const lis = items.map(it => {
    if (typeof it === 'string') return `<li>${sanitizeInline(it)}</li>`;
    const checked = it.meta && it.meta.checked;
    const box = style === 'checklist' ? `<span class="st-check${checked ? ' is-checked' : ''}" aria-hidden="true"></span>` : '';
    return `<li${style === 'checklist' && checked ? ' class="is-checked"' : ''}>${box}${sanitizeInline(it.content || it.text || '')}${renderList(it.items, style)}</li>`;
  }).join('');
  return `<${tag}${cls}>${lis}</${tag}>`;
}

function embedHtml(d) {
  const ok = { youtube: /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\/[\w-]+/, vimeo: /^https:\/\/player\.vimeo\.com\/video\/\d+/ };
  const rule = ok[d.service];
  if (!rule || !rule.test(d.embed || '')) return '';
  const src = d.embed.split('"')[0];
  const cap = d.caption ? `<figcaption>${sanitizeInline(d.caption)}</figcaption>` : '';
  return `<figure class="st-embed"><div class="st-embed-frame"><iframe src="${esc(src)}" title="${esc(plainText(d.caption) || 'Embedded video')}" loading="lazy" allowfullscreen allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe></div>${cap}</figure>`;
}

export function renderBlocks(blocks, opts = {}) {
  const used = new Set();
  const toc = [];
  const html = [];
  for (const b of blocks || []) {
    const d = b.data || {};
    switch (b.type) {
      case 'paragraph': {
        const t = sanitizeInline(d.text);
        if (plainText(t)) html.push(`<p>${t}</p>`);
        break;
      }
      case 'header': {
        const level = Math.min(4, Math.max(2, Number(d.level) || 2));
        const id = headingId(d.text, used);
        if (level === 2) toc.push({ id, text: plainText(d.text) });
        html.push(`<h${level} class="wp-block-heading" id="${id}">${sanitizeInline(d.text)}</h${level}>`);
        break;
      }
      case 'list':
        html.push(renderList(d.items, d.style));
        break;
      case 'checklist':
        html.push(renderList((d.items || []).map(i => ({ content: i.text, meta: { checked: i.checked } })), 'checklist'));
        break;
      case 'sqlcode': {
        const lang = CODE_LANGUAGES[d.language] ? d.language : 'sql';
        const caption = d.caption ? `<figcaption class="st-code-caption">${sanitizeInline(d.caption)}</figcaption>` : '';
        html.push(`<figure class="st-code"><pre class="wp-block-code" data-lang="${esc(CODE_LANGUAGES[lang])}"><code class="language-${lang}">${esc(d.code || '')}</code></pre>${caption}</figure>`);
        break;
      }
      case 'image': {
        const f = d.file || {};
        if (!f.url) break;
        const alt = plainText(d.alt || d.caption || '');
        const cls = ['wp-block-image', 'size-large', d.stretched ? 'st-img-wide' : '', d.withBorder ? 'st-img-border' : '', d.withBackground ? 'st-img-bg' : ''].filter(Boolean).join(' ');
        const cap = d.caption ? `<figcaption class="wp-element-caption">${sanitizeInline(d.caption)}</figcaption>` : '';
        html.push(`<figure class="${cls}"><img ${imgAttrs(f, '(max-width: 980px) calc(100vw - 32px), 860px')} alt="${esc(alt)}" loading="lazy" decoding="async">${cap}</figure>`);
        break;
      }
      case 'table': {
        const rows = (d.content || []).filter(r => r && r.length);
        if (!rows.length) break;
        const head = d.withHeadings ? rows.shift() : null;
        const thead = head ? `<thead><tr>${head.map(c => `<th>${sanitizeInline(c)}</th>`).join('')}</tr></thead>` : '';
        const tbody = `<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${sanitizeInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        html.push(`<figure class="wp-block-table"><table>${thead}${tbody}</table></figure>`);
        break;
      }
      case 'quote': {
        const cite = d.caption ? `<cite>${sanitizeInline(d.caption)}</cite>` : '';
        html.push(`<blockquote class="wp-block-quote"><p>${sanitizeInline(d.text)}</p>${cite}</blockquote>`);
        break;
      }
      case 'callout': {
        const type = CALLOUTS[d.type] ? d.type : 'note';
        const title = plainText(d.title) || CALLOUTS[type];
        html.push(`<aside class="st-callout st-callout--${type}" role="note"><p class="st-callout-title">${esc(title)}</p><div class="st-callout-body">${String(d.text || '').split(/\n{2,}/).map(p => `<p>${sanitizeInline(p.replace(/\n/g, '<br>'))}</p>`).join('')}</div></aside>`);
        break;
      }
      case 'delimiter':
        html.push('<hr class="wp-block-separator st-delimiter">');
        break;
      case 'embed':
        html.push(embedHtml(d));
        break;
      default:
        break;
    }
  }
  let tocHtml = '';
  if (opts.toc !== false && toc.length >= 3) {
    tocHtml = `<details class="st-toc"><summary>In this article</summary><ol>${toc.map(t => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol></details>`;
  }
  return { html: html.filter(Boolean).join('\n'), toc, tocHtml };
}

// ---------------------------------------------------------------------------
// Page pieces
// ---------------------------------------------------------------------------

export function categoryLabel(cat) { return (CATEGORIES[cat] || {}).label || cat; }

// Image for link previews (LinkedIn, WhatsApp, X). LinkedIn often shows no
// photo for WebP, so uploads also save a JPEG copy (featured.ogUrl). Posts
// published before that use a JPEG made for them at /wp-content/uploads/og/
// (the admin won't publish a WebP-only post unless that file exists).
export function socialImage(post) {
  const img = post.featured || {};
  if (img.ogUrl) return img.ogUrl.startsWith('/') ? SITE + img.ogUrl : img.ogUrl;
  if (/\.webp(\?|$)/i.test(img.url || '')) return `${SITE}${OG_FALLBACK_DIR}${post.slug}.jpg`;
  return img.url && img.url.startsWith('/') ? SITE + img.url : img.url;
}
export const OG_FALLBACK_DIR = '/wp-content/uploads/og/';

export function headMeta(post) {
  const url = SITE + postUrl(post);
  const title = pageTitle(post.title);
  const desc = post.description || '';
  const img = post.featured || {};
  const tags = (post.tags || []).map(t => `<meta property="article:tag" content="${esc(t)}">`).join('\n');
  return [
    `<title>${esc(title)}</title>`,
    /firebasestorage/.test(img.url || '') ? '<link rel="preconnect" href="https://firebasestorage.googleapis.com">' : '',
    `<meta name="description" content="${esc(desc)}">`,
    `<meta name="robots" content="follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large">`,
    `<meta name="generator" content="sqltips-admin">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:site_name" content="SQL Tips">`,
    tags,
    `<meta property="article:section" content="${esc(categoryLabel(post.category))}">`,
    img.url ? `<meta property="og:image" content="${esc(socialImage(post))}">` : '',
    img.url && img.width ? `<meta property="og:image:width" content="${img.width}">\n<meta property="og:image:height" content="${img.height}">` : '',
    img.url ? `<meta property="og:image:alt" content="${esc(img.alt || post.title)}">` : '',
    `<meta property="article:published_time" content="${post.publishedAt}">`,
    `<meta property="article:modified_time" content="${post.modifiedAt || post.publishedAt}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    img.url ? `<meta name="twitter:image" content="${esc(socialImage(post))}">` : '',
    `<meta name="twitter:label1" content="Written by">`,
    `<meta name="twitter:data1" content="${esc(AUTHOR.name)}">`,
    `<meta name="twitter:label2" content="Time to read">`,
    `<meta name="twitter:data2" content="${readingMinutes(post.blocks)} minutes">`,
  ].filter(Boolean).join('\n');
}

export function jsonLd(post) {
  const url = SITE + postUrl(post);
  const img = post.featured || {};
  const org = { '@type': 'Organization', '@id': SITE + '/#organization', name: 'SQL Tips', url: SITE + '/', logo: { '@type': 'ImageObject', url: LOGO.url, width: LOGO.width, height: LOGO.height }, sameAs: SOCIAL.site };
  const website = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'SQL Tips', publisher: { '@id': org['@id'] }, inLanguage: 'en-US' };
  const person = { '@type': 'Person', '@id': AUTHOR.url, name: AUTHOR.name, url: AUTHOR.url, jobTitle: 'PostgreSQL DBA and SQL developer', sameAs: SOCIAL.author };
  const webpage = { '@type': 'WebPage', '@id': url + '#webpage', url, name: post.title, isPartOf: { '@id': website['@id'] }, inLanguage: 'en-US', datePublished: post.publishedAt, dateModified: post.modifiedAt || post.publishedAt };
  const article = {
    '@type': 'BlogPosting', '@id': url + '#article', headline: post.title, url,
    mainEntityOfPage: { '@id': webpage['@id'] }, isPartOf: { '@id': webpage['@id'] },
    author: { '@id': person['@id'] }, publisher: { '@id': org['@id'] }, inLanguage: 'en-US',
    description: post.description, datePublished: post.publishedAt, dateModified: post.modifiedAt || post.publishedAt,
    articleSection: categoryLabel(post.category), isAccessibleForFree: true,
  };
  if (img.url) {
    article.image = { '@type': 'ImageObject', url: img.url, ...(img.width ? { width: img.width, height: img.height } : {}) };
    webpage.primaryImageOfPage = { '@type': 'ImageObject', url: img.url };
  }
  if ((post.tags || []).length) article.keywords = post.tags.join(', ');
  const graph = { '@context': 'https://schema.org', '@graph': [org, website, person, webpage, article] };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: categoryLabel(post.category), item: `${SITE}/category/${post.category}/` },
    { '@type': 'ListItem', position: 3, name: post.title, item: url },
  ] };
  const dump = o => JSON.stringify(o).replace(/</g, '\\u003c');
  return `<script type="application/ld+json" class="st-schema">${dump(graph)}</script>\n<script type="application/ld+json" class="st-breadcrumb-jsonld">${dump(crumbs)}</script>`;
}

const TAG_ICON = '<span class="gp-icon icon-tags"><svg viewBox="0 0 512 512" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em"><path d="M20 39.5c-8.836 0-16 7.163-16 16v176c0 4.243 1.686 8.313 4.687 11.314l224 224c6.248 6.248 16.378 6.248 22.626 0l176-176c6.244-6.244 6.25-16.364.013-22.615l-223.5-224A15.999 15.999 0 00196.5 39.5H20zm56 96c0-13.255 10.745-24 24-24s24 10.745 24 24-10.745 24-24 24-24-10.745-24-24z"/></svg></span>';

export function renderArticle(post, ctx = {}) {
  const { html, tocHtml } = renderBlocks(post.blocks);
  const cat = post.category;
  const img = post.featured || {};
  const mins = readingMinutes(post.blocks);
  const modified = post.modifiedAt && post.modifiedAt.slice(0, 10) !== post.publishedAt.slice(0, 10)
    ? `<time class="updated" datetime="${post.modifiedAt}" itemprop="dateModified">${ddmmyyyy(post.modifiedAt)}</time>` : '';
  const tags = (post.tags || []).length
    ? `<span class="tags-links">${TAG_ICON}<span class="screen-reader-text">Tags </span>${post.tags.map(t => esc(t)).join(', ')}</span>` : '';
  const prev = ctx.prev ? `<div class="nav-previous"><span class="prev"><a href="${esc(ctx.prev.url)}" rel="prev">${esc(ctx.prev.title)}</a></span></div>` : '';
  const next = ctx.next ? `<div class="nav-next"><span class="next"><a href="${esc(ctx.next.url)}" rel="next">${esc(ctx.next.title)}</a></span></div>` : '';
  const nav = prev || next ? `<nav id="nav-below" class="post-navigation" aria-label="Posts">${prev}${next}</nav>` : '';
  const featured = img.url
    ? `<img class="single-featured-image" alt="${esc(img.alt || post.title)}" ${imgAttrs(img, '(max-width: 980px) calc(100vw - 32px), 860px')} fetchpriority="high" decoding="async">` : '';
  const related = (ctx.related || []).filter(r => r && r.url && r.title);
  const relatedHtml = related.length ? `
<!-- st-related -->
<section class="st-related" aria-labelledby="st-related-title">
<h2 id="st-related-title" class="st-related-title">Related tutorials</h2>
<ul class="st-related-list">
${related.map(r => `<li><a class="st-related-card" href="${esc(r.url)}"><span class="st-related-cat">${esc(categoryLabel(r.category))}</span><span class="st-related-name">${esc(r.title)}</span></a></li>`).join('\n')}
</ul>
</section>
<!-- /st-related -->` : '';

  return `
<article id="post-${esc(post.slug)}" class="post type-post status-publish format-standard has-post-thumbnail hentry category-${esc(cat)} st-admin-post" itemtype="https://schema.org/CreativeWork" itemscope>
	<div class="inside-article">
		<header class="entry-header">
			<div class="gp-custom-category-section"><a href="/category/${esc(cat)}/">${esc(categoryLabel(cat))}</a></div><h1 class="entry-title" itemprop="headline">${esc(post.title)}</h1>
			<div class="entry-meta">
				<div class="gp-post-date-author"><span class="posted-on">${modified}<time class="entry-date published" datetime="${post.publishedAt}" itemprop="datePublished">${ddmmyyyy(post.publishedAt)}</time></span><span class="st-read-time">${mins} min read</span> <span class="byline">by <span class="author vcard" itemprop="author" itemtype="https://schema.org/Person" itemscope><a class="url fn n" href="${AUTHOR.path}" title="View all posts by ${esc(AUTHOR.name)}" rel="author" itemprop="url"><span class="author-name" itemprop="name">${esc(AUTHOR.name)}</span></a></span></span></div>
			</div>
		</header>
		${featured}
		<div class="entry-content" itemprop="text">
${tocHtml}
${html}
		</div>
		<footer class="entry-meta" aria-label="Entry meta">
			${tags}
			${nav}
		</footer>
		<div class="author-box">
			<div class="avatar"><img alt="${esc(AUTHOR.name)}" src="${AUTHOR.avatar}?s=250&amp;r=g" srcset="${AUTHOR.avatar}?s=500&amp;r=g 2x" class="avatar avatar-250 photo" height="250" width="250" loading="lazy" decoding="async"></div>
			<div class="author-info">
				<p class="author-title" itemprop="author" itemscope itemtype="http://schema.org/Person"><span itemprop="name">${esc(AUTHOR.name)}</span></p>
				<div class="author-summary"><p class="author-description">${esc(AUTHOR.bio)}</p></div>
				<div class="author-links"><h4 class="author-readmore"><a href="${AUTHOR.path}" title="Read more about ${esc(AUTHOR.name)}" class="author-button">Read more about ${esc(AUTHOR.name)}</a></h4></div>
			</div>
		</div>
	</div>
</article>${lessonsHtml(post.slug)}${relatedHtml}
`;
}

export function sidebarLatestList(latest) {
  return `<ul style="font-size:15px;" class="wp-block-latest-posts__list alignleft cat_widget wp-block-latest-posts">${latest.map(p =>
    `<li><a class="wp-block-latest-posts__post-title" href="${esc(p.url)}">${esc(p.title)}</a></li>`).join('\n')}\n</ul>`;
}

// Full page from the shared site shell (admin/lib/post-shell.tpl)
export function renderPostPage(shell, post, ctx = {}) {
  let page = shell
    .replace('{{HEAD_META}}', () => headMeta(post))
    .replace('{{JSONLD}}', () => jsonLd(post))
    .replace('{{BODY_CLASS}}', `single single-post st-admin-post category-${esc(post.category)}`)
    .replace('{{MAIN}}', () => renderArticle(post, ctx));
  if (ctx.latest && ctx.latest.length) page = page.replace('{{SIDEBAR_LATEST}}', () => sidebarLatestList(ctx.latest));
  return page.replace('{{SIDEBAR_LATEST}}', '');
}
