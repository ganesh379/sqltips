#!/usr/bin/env python3
"""
SQL Tips — site optimizer (SEO, performance, discoverability)
=============================================================

Idempotent post-processor for the static WordPress export. Safe to run any
number of times, and meant to be re-run after a fresh export or a new post
(after _tools/seo_fix.py, before _tools/seo_verify.py).

What it does, page by page:
  head      drop dead WordPress endpoints (feeds, wp-json, oEmbed, xmlrpc,
            shortlink, emoji) and unused icon-font stylesheets; trim Google
            Fonts to the weights that render; load the redesign fonts with a
            <link> instead of a render-blocking CSS @import chain
  links     rewrite links to old root slugs (which only 301) to the final
            /posts/<category>/<slug>/ URL; fix the one dead article link;
            remove the sidebar Archives widget (date archives were never
            exported, so every link in it 404s)
  schema    replace the stale/duplicated post JSON-LD (Rank Math graph with
            pre-move URLs + an incomplete Article stub) with one graph built
            from the visible page; seo_fix.py's BreadcrumbList is kept
  social    default og:image / twitter:image where a page has none
  meta      category intros + descriptions from _tools/site_data.json, and
            readable descriptions for paginated archives
  images    width/height, WebP (existing WordPress siblings only), responsive
            srcset for post featured images, fetchpriority on the LCP image,
            lazy-loading below the fold, alt text from real titles
  related   a static, crawlable "Related tutorials" block on every post
  assets    cache-busting version on sqltips-redesign.css / sqltips-enhance.js

Usage:
    python _tools/site_optimize.py            # apply
    python _tools/site_optimize.py --check    # report what would change
"""

import argparse
import html
import json
import os
import re
import sys

try:
    from PIL import Image
except ImportError:
    # Without Pillow the image sizes in markup and schema would silently go
    # missing, so refuse to run rather than strip them.
    sys.exit("site_optimize.py needs Pillow: python -m pip install pillow")

SITE = "https://sqltips.in"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {".git", "wp-content", "wp-includes", "_tools", "_templates", "node_modules", "admin", "functions"}
ASSET_VERSION = "14"

DATA = json.load(open(os.path.join(ROOT, "_tools", "site_data.json"), encoding="utf-8"))

AUTHOR_NAME = "PT Ganesh"
AUTHOR_URL = SITE + "/author/ganesh379/"
AUTHOR_GRAVATAR = "95bdd81adb2b8fc895bfdf0b73021910a4fb8f19b399ab07fd9a6e69fa03b398"
# A real PNG (the exported cropped-Logo*.png files are JPEG data)
LOGO = ("/wp-content/uploads/2026/02/sqltips-logo-512.png", 512, 512)
OLD_LOGOS = ("/wp-content/uploads/2026/02/cropped-Logo.png", "/wp-content/uploads/2026/02/cropped-Logo-150x100.png")
# Category hubs from the WordPress menu whose pagination cannot work on a
# static host; navigation points at the full category archives instead.
HUB_TO_CATEGORY = {
    "/sql-2/": "/category/sql/",
    "/plsql-2/": "/category/plsql/",
    "/postgresql/": "/category/postgresql/",
    "/interview-questions/": "/category/interview-questions/",
}

# Content images whose file names are descriptive titles written by the
# author. Generic names (image-3.png, Screenshot-...) are left for review.
CONTENT_ALT = {
    "Creating-Procedure-in-PL_SQL": "Creating a procedure in PL/SQL",
    "Cursor-FOR-Loop": "Cursor FOR loop",
    "Dynamic-SQL-in-PL_SQL": "Dynamic SQL in PL/SQL",
    "EXCEPTION-in-PLSQL": "EXCEPTION handling in PL/SQL",
    "PRAGMA-AUTONOMOUS_TRANSACTION": "PRAGMA AUTONOMOUS_TRANSACTION",
    "Ref-Cursors-in-PL_SQL": "Ref cursors in PL/SQL",
    "Trigger-in-PL_SQL": "Trigger in PL/SQL",
    "PostgreSQL-Architecture": "PostgreSQL architecture diagram",
    "Postmaster": "PostgreSQL postmaster process",
}


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------

def iter_pages():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            if name.endswith(".html") and not name.endswith(".bak"):
                yield os.path.join(dirpath, name)


def url_for(path):
    rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def strip_tags(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def meta(text, attr, name):
    m = re.search(r'<meta\s+%s="%s"\s+content="([^"]*)"' % (attr, re.escape(name)), text)
    return html.unescape(m.group(1)) if m else None


def attr_escape(s):
    return html.escape(s, quote=True)


_dims = {}


def local_file(src):
    """Map a site URL to a file on disk, or None."""
    src = html.unescape(src).split("?")[0].split("#")[0]
    if src.startswith(SITE):
        src = src[len(SITE):]
    if not src.startswith("/") or src.startswith("//"):
        return None
    path = os.path.join(ROOT, src.lstrip("/").replace("/", os.sep))
    return path if os.path.isfile(path) else None


def image_size(src):
    path = local_file(src)
    if not path or Image is None:
        return None
    if path not in _dims:
        try:
            with Image.open(path) as im:
                _dims[path] = im.size
        except Exception:
            _dims[path] = None
    return _dims[path]


def webp_for(src):
    """Same URL with .webp if WordPress exported a WebP sibling, else None."""
    m = re.match(r"^(.*)\.(png|jpe?g)$", src, re.I)
    if not m:
        return None
    candidate = m.group(1) + ".webp"
    return candidate if local_file(candidate) else None


def set_attr(tag, name, value):
    """Set (or replace) an attribute on a single start tag."""
    pattern = re.compile(r'\s%s="[^"]*"' % re.escape(name))
    new = ' %s="%s"' % (name, value)
    if pattern.search(tag):
        return pattern.sub(new, tag, count=1)
    return re.sub(r"\s*/?>$", lambda m: new + m.group(0), tag, count=1)


def del_attr(tag, name):
    return re.sub(r'\s%s="[^"]*"' % re.escape(name), "", tag)


def get_attr(tag, name):
    m = re.search(r'\s%s="([^"]*)"' % re.escape(name), tag)
    return m.group(1) if m else None


# --------------------------------------------------------------------------
# Site-wide lookups
# --------------------------------------------------------------------------

def load_redirects():
    """old root path -> final path, from firebase.json 301s."""
    fb = json.load(open(os.path.join(ROOT, "firebase.json"), encoding="utf-8"))
    out = {}
    for r in fb.get("hosting", {}).get("redirects", []):
        src, dst = r["source"], r["destination"]
        if "*" in src:
            continue
        dst = re.sub(r"index\.html$", "", dst)
        out[src.rstrip("/")] = dst
    # A post that was renamed before the export; its old slug never got a 301
    out["/understanding-cursors-in-sql-explore-types-and-benefits"] = \
        "/posts/interview-questions/what-is-cursor-in-sql-types-examples-benefits/"
    return out


def article_words(text):
    """Words in the article body (no author box, tags, nav or widgets)."""
    m = re.search(r'<div class="entry-content"[^>]*>(.*?)</article>', text, re.S)
    body = m.group(1) if m else ""
    body = body.split('<div class="author-box">')[0].split('<footer class="entry-meta"')[0]
    body = re.sub(r"<(script|style)\b.*?</\1>", "", body, flags=re.S)
    return len(strip_tags(body).split())


POST_WORDS = {}


def load_post_titles():
    titles = {}
    for path in iter_pages():
        url = url_for(path)
        if not url.startswith("/posts/"):
            continue
        text = open(path, encoding="utf-8").read()
        m = re.search(r'<h1 class="entry-title"[^>]*>(.*?)</h1>', text, re.S)
        if m:
            titles[url] = strip_tags(m.group(1))
        POST_WORDS[url] = article_words(text)
    return titles


# --------------------------------------------------------------------------
# 1. <head> cleanup and font loading
# --------------------------------------------------------------------------

DEAD_LINK_RE = re.compile(
    r'[ \t]*<link\b[^>]*(?:'
    r'rel="(?:https://api\.w\.org/|EditURI|pingback|shortlink|wlwmanifest)"'
    r'|href="[^"]*(?:/feed/|/wp-json/|xmlrpc\.php|wlwmanifest\.xml)[^"]*"'
    r')[^>]*>[ \t]*\n?'
)
EMOJI_RE = re.compile(
    r'<script[^>]*>\s*window\._wpemojiSettings.*?</script>\s*'
    r'|<script[^>]*wp-emoji-release\.min\.js[^>]*></script>\s*'
    r'|<style[^>]*id="wp-emoji-styles-inline-css"[^>]*>.*?</style>\s*',
    re.S,
)
# Icon fonts nothing visible uses: the redesign replaced wp-bottom-menu with
# its own nav (#wp-bottom-menu is display:none) and GP draws icons as SVG.
UNUSED_ASSET_RE = re.compile(
    r'[ \t]*<link\b[^>]*href="[^"]*(?:'
    r'/wp-includes/css/dashicons\.min\.css'
    r'|/wp-bottom-menu/assets/css/style\.css'
    r'|/wp-bottom-menu/inc/customizer/customizer-repeater/css/font-awesome\.min\.css'
    r')[^"]*"[^>]*>[ \t]*\n?'
    r'|[ \t]*<script\b[^>]*src="[^"]*/wp-bottom-menu/assets/js/main\.js[^"]*"[^>]*></script>[ \t]*\n?'
)

POPPINS_RE = re.compile(r'href="https://fonts\.googleapis\.com/css\?family=Poppins[^"]*"')
POPPINS_HREF = 'href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&amp;display=swap"'
# Homepage-only families that never render (the redesign CSS sets Inter)
HOME_FONTS_RE = re.compile(r'[ \t]*<link href="https://fonts\.googleapis\.com/css2\?family=Caprasimo[^"]*" rel="stylesheet">[ \t]*\n?')
FONTS_LINK = ('<link rel="stylesheet" id="st-fonts-css" href="https://fonts.googleapis.com/css2?'
              'family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;600;700&amp;display=swap">\n')
GSTATIC_PRECONNECT = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'


def fix_head(text):
    text = DEAD_LINK_RE.sub("", text)
    text = EMOJI_RE.sub("", text)
    text = UNUSED_ASSET_RE.sub("", text)
    text = POPPINS_RE.sub(POPPINS_HREF, text)
    text = HOME_FONTS_RE.sub("", text)

    if 'id="st-fonts-css"' not in text:
        m = re.search(r'<link[^>]*href="/sqltips-redesign\.css[^"]*"[^>]*>', text)
        if m:
            text = text[: m.start()] + FONTS_LINK + text[m.start():]
    if not re.search(r'<link[^>]*fonts\.gstatic\.com[^>]*crossorigin', text):
        text = text.replace(FONTS_LINK, GSTATIC_PRECONNECT + FONTS_LINK, 1)

    text = re.sub(r'(/sqltips-(?:redesign\.css|enhance\.js))\?v=\d+', r"\1?v=" + ASSET_VERSION, text)
    return text


ADSENSE_TAG = ('<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'
               '?client=ca-pub-7491448216620938"\n     crossorigin="anonymous"></script>\n')


def fix_adsense(text, url):
    """Every content page loads the AdSense script once. Not the 404 page:
    AdSense policy forbids ads on screens without publisher content."""
    if url == "/404.html" or "adsbygoogle.js" in text:
        return text
    return text.replace("</head>", ADSENSE_TAG + "</head>", 1)


# --------------------------------------------------------------------------
# 2. Links
# --------------------------------------------------------------------------

ARCHIVES_WIDGET_RE = re.compile(
    r'<aside id="block-\d+" class="widget inner-padding widget_block">'
    r'(?:(?!</aside>).)*?wp-block-archives-list(?:(?!</aside>).)*?</aside>',
    re.S,
)


def fix_labels(text):
    """No traffic data backs 'Popular' / 'Trending': these lists are picked
    by hand, so they are labelled as featured."""
    text = text.replace("<h4>Popular Posts</h4>", "<h4>Featured tutorials</h4>")
    text = text.replace("<h4>More tutorials</h4>", "<h4>Featured tutorials</h4>")
    return text.replace('<strong>Trending</strong> :</h3>', '<strong>Featured</strong> :</h3>')


def fix_links(text, redirects):
    text = fix_labels(text)
    text = ARCHIVES_WIDGET_RE.sub("", text)
    for hub, cat in HUB_TO_CATEGORY.items():
        text = text.replace('href="%s"' % hub, 'href="%s"' % cat)

    def repl(m):
        prefix, path = m.group(1) or "", m.group(2)
        new = redirects.get(path)
        if not new:
            return m.group(0)
        return (SITE if prefix else "") + new

    # Only a whole old slug right after a quote / bracket, optionally with the
    # domain, so "/posts/sql/<slug>/" (already final) is never touched.
    keys = "|".join(re.escape(k) for k in sorted(redirects, key=len, reverse=True))
    rx = re.compile(r'(?<=["\'(])(https://sqltips\.in)?(%s)/' % keys)
    return rx.sub(repl, text)


# --------------------------------------------------------------------------
# 3. Structured data for posts
# --------------------------------------------------------------------------

SCHEMA_MARKER = "st-schema"
RANKMATH_RE = re.compile(r'<script type="application/ld\+json" class="rank-math-schema-pro">.*?</script>\s*', re.S)
STUB_ARTICLE_RE = re.compile(
    r'<script type="application/ld\+json">\{"@context":"https://schema\.org","@type":"Article",'
    r'"author":\{[^{}]*\}\}</script>'
    # the BlogPosting block that _templates/new-post-template.html starts with
    r'|<script type="application/ld\+json">\{"@context":"https://schema\.org","@type":"BlogPosting".*?</script>\s*',
    re.S,
)
OWN_SCHEMA_RE = re.compile(r'<script type="application/ld\+json" class="%s">.*?</script>\s*' % SCHEMA_MARKER, re.S)


def category_of(url):
    parts = url.strip("/").split("/")
    return parts[1] if len(parts) >= 3 and parts[0] == "posts" else None


def build_post_schema(text, url):
    canonical = SITE + url
    h1 = re.search(r'<h1 class="entry-title"[^>]*>(.*?)</h1>', text, re.S)
    headline = strip_tags(h1.group(1)) if h1 else meta(text, "property", "og:title")
    title_tag = strip_tags(re.search(r"<title[^>]*>(.*?)</title>", text, re.S).group(1))
    description = meta(text, "name", "description")
    published = meta(text, "property", "article:published_time")
    modified = meta(text, "property", "article:modified_time") or published
    tags = [html.unescape(t) for t in re.findall(r'<meta property="article:tag" content="([^"]*)"', text)]
    cat = category_of(url)
    section = DATA["categories"].get(cat, {}).get("label") if cat else None

    og_image = meta(text, "property", "og:image")
    image = None
    if og_image:
        image = {"@type": "ImageObject", "url": og_image}
        size = image_size(og_image)
        if size:
            image["width"], image["height"] = size

    org = organization()
    website = {
        "@type": "WebSite",
        "@id": SITE + "/#website",
        "url": SITE + "/",
        "name": "SQL Tips",
        "publisher": {"@id": org["@id"]},
        "inLanguage": "en-US",
    }
    person = {"@type": "Person", "@id": AUTHOR_URL, "name": AUTHOR_NAME, "url": AUTHOR_URL}
    webpage = {
        "@type": "WebPage",
        "@id": canonical + "#webpage",
        "url": canonical,
        "name": title_tag,
        "isPartOf": {"@id": website["@id"]},
        "inLanguage": "en-US",
    }
    article = {
        "@type": "BlogPosting",
        "@id": canonical + "#article",
        "headline": headline,
        "url": canonical,
        "mainEntityOfPage": {"@id": webpage["@id"]},
        "isPartOf": {"@id": webpage["@id"]},
        "author": {"@id": person["@id"]},
        "publisher": {"@id": org["@id"]},
        "inLanguage": "en-US",
    }
    if description:
        article["description"] = description
    if published:
        article["datePublished"] = published
        webpage["datePublished"] = published
    if modified:
        article["dateModified"] = modified
        webpage["dateModified"] = modified
    if image:
        article["image"] = image
        webpage["primaryImageOfPage"] = {"@type": "ImageObject", "url": image["url"]}
    if section:
        article["articleSection"] = section
    if tags:
        article["keywords"] = ", ".join(tags)

    data = {"@context": "https://schema.org", "@graph": [org, website, person, webpage, article]}
    dumped = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return '<script type="application/ld+json" class="%s">%s</script>\n' % (SCHEMA_MARKER, dumped)


ORG_ID = SITE + "/#organization"


def organization():
    return {
        "@type": "Organization",
        "@id": ORG_ID,
        "name": "SQL Tips",
        "url": SITE + "/",
        "logo": {"@type": "ImageObject", "url": SITE + LOGO[0], "width": LOGO[1], "height": LOGO[2]},
        "sameAs": ["https://www.instagram.com/daily_sql_notes/"],
    }


def harmonize_node(n):
    """Rank Math described the site as a Person named 'SQL Tips'; posts and
    the homepage use one Organization. Give every page the same entity."""
    if not isinstance(n, dict):
        return n
    if n.get("@id") == SITE + "/#person":
        return organization()
    if n.get("@type") == "ProfilePage" and "mainEntity" not in n:
        n = dict(n, mainEntity={"@id": AUTHOR_URL})
    return n


def relink(node):
    if isinstance(node, dict):
        if node.get("@id") == SITE + "/#person" and len(node) == 1:
            return {"@id": ORG_ID}
        return {k: relink(v) for k, v in node.items()}
    if isinstance(node, list):
        return [relink(v) for v in node]
    return node


def drop_page_articles(text):
    """Rank Math marked plain pages (contact, privacy, landing pages) as
    Article; they already carry a WebPage node, so the Article is dropped."""
    def repl(m):
        try:
            data = json.loads(m.group(2))
        except ValueError:
            return m.group(0)
        graph = data.get("@graph") if isinstance(data, dict) else None
        if not isinstance(graph, list):
            return m.group(0)
        kept = [n for n in graph if not (isinstance(n, dict) and n.get("@type") in ("Article", "BlogPosting"))]
        kept = [relink(harmonize_node(n)) for n in kept]
        if kept == graph:
            return m.group(0)
        data["@graph"] = kept
        dumped = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        return m.group(1) + dumped + m.group(3)

    return re.sub(r'(<script type="application/ld\+json" class="rank-math-schema-pro">)(.*?)(</script>)',
                  repl, text, flags=re.S)


def fix_schema(text, url):
    if not url.startswith("/posts/"):
        return drop_page_articles(text)
    text = RANKMATH_RE.sub("", text)
    text = STUB_ARTICLE_RE.sub("", text)
    text = OWN_SCHEMA_RE.sub("", text)
    block = build_post_schema(text, url)
    anchor = text.find('<script type="application/ld+json" class="st-breadcrumb-jsonld">')
    if anchor == -1:
        anchor = text.find("</head>")
    return text[:anchor] + block + text[anchor:]


# --------------------------------------------------------------------------
# 4. Social metadata
# --------------------------------------------------------------------------

def set_meta(text, attr, name, value):
    """Replace a <meta> tag's content, or add the tag before </head>."""
    tag = '<meta %s="%s" content="%s">' % (attr, name, attr_escape(value))
    rx = re.compile(r'<meta\s+%s="%s"\s+content="[^"]*"\s*/?>' % (attr, re.escape(name)))
    if rx.search(text):
        return rx.sub(lambda m: tag, text, count=1)
    return text.replace("</head>", tag + "\n</head>", 1)


def fix_social(text, url):
    """og:/twitter: tags mirror the page's own canonical, description and
    image (several exported pages said "Previous" or pointed og:url at /)."""
    if url == "/404.html":
        return text
    head_end = text.find("</head>")
    head, rest = text[:head_end], text[head_end:]
    for old in OLD_LOGOS:
        head = head.replace(SITE + old, SITE + LOGO[0])
    text = head + rest

    canonical = re.search(r'<link rel="canonical" href="([^"]+)"', text)
    if canonical:
        text = set_meta(text, "property", "og:url", canonical.group(1))
    desc = meta(text, "name", "description")
    if desc:
        text = set_meta(text, "property", "og:description", desc)
        text = set_meta(text, "name", "twitter:description", desc)

    image = meta(text, "property", "og:image")
    if not image:
        image = SITE + LOGO[0]
        text = set_meta(text, "property", "og:image", image)
        text = set_meta(text, "property", "og:image:alt", "SQL Tips")
    size = image_size(image)
    if size:
        text = set_meta(text, "property", "og:image:width", str(size[0]))
        text = set_meta(text, "property", "og:image:height", str(size[1]))
    text = set_meta(text, "name", "twitter:image", image)
    # a square logo is cropped badly by the large-image card
    if image == SITE + LOGO[0]:
        text = set_meta(text, "name", "twitter:card", "summary")
    return text


# --------------------------------------------------------------------------
# 5. Category intros and archive descriptions
# --------------------------------------------------------------------------

def short_description(intro, limit=158):
    """Cut a long intro at the last list comma that keeps it under the limit."""
    if len(intro) <= limit:
        return intro
    cut = intro[:limit].rsplit(", ", 1)[0]
    return cut.rstrip(" ,:;") + "."


def set_description(text, desc):
    value = attr_escape(desc)
    for pattern in (
        r'(<meta name="description" content=")[^"]*(")',
        r'(<meta property="og:description" content=")[^"]*(")',
        r'(<meta name="twitter:description" content=")[^"]*(")',
    ):
        text = re.sub(pattern, lambda m: m.group(1) + value + m.group(2), text, count=1)
    return text


def fix_archive_meta(text, url):
    m = re.match(r"^/category/([^/]+)/(?:page/(\d+)/)?$", url)
    if m:
        cat, page = m.group(1), m.group(2)
        info = DATA["categories"].get(cat)
        if not info:
            return text
        desc = short_description(info["intro"])
        if page:
            desc = short_description(info["intro"], 146)[:-1] + " (page %s)." % page
            text = re.sub(r'\s*<div class="taxonomy-description">.*?</div>', "", text, count=1, flags=re.S)
        text = set_description(text, desc)
        if not page:
            intro_html = '<div class="taxonomy-description"><p>%s</p>\n</div>' % html.escape(info["intro"])
            if '<div class="taxonomy-description">' in text:
                text = re.sub(r'<div class="taxonomy-description">.*?</div>', intro_html, text, count=1, flags=re.S)
            else:
                text = re.sub(r'(<h1 class="page-title">.*?</h1>)', lambda mm: mm.group(1) + "\n\t\t\t" + intro_html,
                              text, count=1, flags=re.S)
        return text

    m = re.match(r"^/tag/([^/]+)/page/(\d+)/$", url)
    if m:
        return set_description(text, "Articles tagged %s on SQL Tips (page %s)." % (m.group(1), m.group(2)))
    return text


# --------------------------------------------------------------------------
# 6. Images
# --------------------------------------------------------------------------

IMG_RE = re.compile(r"<img\b[^>]*>")


def featured_srcset(src):
    """Responsive WebP candidates for a full-size featured image, built only
    from derivatives WordPress already exported next to it."""
    path = local_file(src)
    if not path:
        return None
    folder, name = os.path.split(path)
    m = re.match(r"^(.*?)(-scaled)?\.(png|jpe?g)$", name, re.I)
    if not m:
        return None
    base = m.group(1)
    full = image_size(src)
    if not full:
        return None
    ratio = full[0] / float(full[1])
    url_dir = src.rsplit("/", 1)[0]
    cands = {}
    for f in os.listdir(folder):
        mm = re.match(r"^%s-(\d+)x(\d+)\.webp$" % re.escape(base), f)
        if not mm:
            continue
        w, h = int(mm.group(1)), int(mm.group(2))
        if w >= 300 and abs(w / float(h) - ratio) < 0.03:      # same crop only
            cands[w] = "%s/%s" % (url_dir, f)
    whole = webp_for(src)
    if whole and full[0] <= 2560:
        cands.setdefault(full[0], whole)
    if not cands:
        return None
    widths = sorted(cands)
    srcset = ", ".join("%s %dw" % (cands[w], w) for w in widths)
    # default src: the smallest candidate that still covers an 860px column
    default = next((cands[w] for w in widths if w >= 860), cands[widths[-1]])
    return default, srcset


GENERIC_TITLE_RE = re.compile(r"^(image|img|screenshot|unnamed|query|heading|untitled)\b", re.I)


def alt_from_title(title):
    """The WordPress media title the author gave a screenshot, cleaned up
    ("Forall-in-PL_SQL" -> "Forall in PL/SQL"); generic names are skipped."""
    if not title:
        return None
    t = html.unescape(title)
    t = re.sub(r"\s*\(\d+\)$", "", t).replace("PL_SQL", "PL/SQL")
    t = re.sub(r"[-_]+", " ", t).strip()
    if not t or GENERIC_TITLE_RE.match(t) or re.fullmatch(r"[\d\s]+", t):
        return None
    return t


def clean_srcset(srcset):
    """WebP where a sibling exists; drop candidates that have no width
    descriptor next to ones that do, or whose declared width is wrong."""
    cands = [c.strip().split() for c in srcset.split(",") if c.strip()]
    has_w = any(len(c) > 1 and c[1].endswith("w") for c in cands)
    out = []
    for c in cands:
        if has_w and (len(c) < 2 or not c[1].endswith("w")):
            continue
        if len(c) > 1 and c[1].endswith("w"):
            size = image_size(c[0])
            if size and abs(size[0] - int(c[1][:-1])) > 0.1 * size[0]:
                continue
        c[0] = webp_for(c[0]) or c[0]
        out.append(" ".join(c))
    return out


def fix_images(text, url, titles):
    body_at = text.find("<body")
    if body_at == -1:
        return text
    head, body = text[:body_at], text[body_at:]
    is_post = url.startswith("/posts/")
    state = {"lcp_done": False}
    page_title = titles.get(url)

    def enclosing_link(pos):
        before = body[max(0, pos - 600):pos]
        a, close = before.rfind("<a "), before.rfind("</a>")
        if a == -1 or close > a:
            return None
        href = re.search(r'href="([^"]+)"', before[a:])
        return href.group(1).replace(SITE, "") if href else None

    def repl(m):
        tag = m.group(0)
        src = get_attr(tag, "src") or ""
        cls = get_attr(tag, "class") or ""
        if src.startswith("data:") or "st-related" in cls:
            return tag

        # --- alt text from real titles -----------------------------------
        alt = get_attr(tag, "alt")
        # Commenters' avatars must not carry the author's name
        if "gravatar.com" in src and AUTHOR_GRAVATAR not in src and alt == AUTHOR_NAME:
            tag = set_attr(tag, "alt", "")
            alt = ""
        if alt is None or not alt.strip():
            new_alt = None
            if "gravatar.com" in src:
                new_alt = AUTHOR_NAME if AUTHOR_GRAVATAR in src else None
            elif "single-featured-image" in cls and page_title:
                new_alt = page_title
            else:
                href = enclosing_link(m.start())
                if href not in titles and "gb-image" in cls:
                    # query-loop card: unlinked image, title link in the next heading
                    nxt = re.search(r'<h[2-4][^>]*>\s*<a href="([^"]+)"', body[m.end():m.end() + 500])
                    href = nxt.group(1).replace(SITE, "") if nxt else None
                if href in titles:
                    new_alt = titles[href]
                else:
                    stem = re.sub(r"-\d+x\d+$", "", os.path.splitext(src.rsplit("/", 1)[-1])[0])
                    new_alt = CONTENT_ALT.get(stem) or alt_from_title(get_attr(tag, "title"))
            if new_alt:
                tag = set_attr(tag, "alt", attr_escape(new_alt))

        # --- post featured image: responsive WebP + LCP priority ----------
        if is_post and "single-featured-image" in cls and not state["lcp_done"]:
            state["lcp_done"] = True
            size = image_size(src)
            resp = featured_srcset(src)
            if resp:
                tag = set_attr(tag, "src", resp[0])
                tag = set_attr(tag, "srcset", resp[1])
                tag = set_attr(tag, "sizes", "(max-width: 980px) calc(100vw - 32px), 860px")
            if size and not get_attr(tag, "width"):
                tag = set_attr(tag, "width", str(size[0]))
                tag = set_attr(tag, "height", str(size[1]))
            tag = del_attr(tag, "loading")
            tag = set_attr(tag, "fetchpriority", "high")
            tag = set_attr(tag, "decoding", "async")
            return tag

        # --- everything else -----------------------------------------------
        # Only the LCP image gets high priority (re-added below for listings)
        tag = del_attr(tag, "fetchpriority")
        if src and not get_attr(tag, "width"):
            size = image_size(src)
            if size:
                tag = set_attr(tag, "width", str(size[0]))
                tag = set_attr(tag, "height", str(size[1]))
        new_src = webp_for(src)
        if new_src:
            tag = set_attr(tag, "src", new_src)
        srcset = get_attr(tag, "srcset")
        if srcset:
            parts = clean_srcset(srcset)
            if parts:
                tag = set_attr(tag, "srcset", ", ".join(parts))
            else:
                tag = del_attr(tag, "srcset")
                tag = del_attr(tag, "sizes")
        if not get_attr(tag, "loading") and get_attr(tag, "fetchpriority") != "high" and "logo" not in cls:
            tag = set_attr(tag, "loading", "lazy")
        if not get_attr(tag, "decoding"):
            tag = set_attr(tag, "decoding", "async")
        return tag

    body = IMG_RE.sub(repl, body)

    # Listing pages and the homepage hero: the first card image is the likely
    # LCP element, so it must not wait for lazy-loading.
    m = None
    if url == "/":
        m = re.search(r"<main\b.*?(<img\b[^>]*>)", body, re.S)
    elif not is_post and url != "/404.html":
        m = re.search(r'(<img\b[^>]*class="[^"]*(?:wp-post-image|gb-image)[^"]*"[^>]*>)', body)
    if m and "fetchpriority" not in m.group(1):
        tag = del_attr(m.group(1), "loading")
        tag = set_attr(tag, "fetchpriority", "high")
        body = body[: m.start(1)] + tag + body[m.end(1):]
    return head + body


# --------------------------------------------------------------------------
# 6b. Archive cards (category / tag / author pages)
# --------------------------------------------------------------------------

ARCHIVE_SIZES = "(max-width: 640px) 104px, (max-width: 980px) 45vw, 420px"


def fix_archive_cards(text):
    """Reading time from the article's real word count (200 words/min), and
    a sizes attribute that matches the card instead of the full viewport."""
    if not re.search(r'<body class="archive\b', text):
        return text

    def card(m):
        block = m.group(0)
        link = re.search(r'<h2 class="entry-title"[^>]*>\s*<a href="([^"]+)"', block)
        words = POST_WORDS.get(link.group(1).replace(SITE, "")) if link else None
        if words and "st-read-time" not in block:
            minutes = max(1, int(round(words / 200.0)))
            block = re.sub(r'(<span class="posted-on">.*?</span>)',
                           lambda mm: mm.group(1) + '<span class="st-read-time">%d min read</span>' % minutes,
                           block, count=1, flags=re.S)
        block = re.sub(r'(<img\b[^>]*wp-post-image[^>]*>)',
                       lambda mm: set_attr(mm.group(1), "sizes", ARCHIVE_SIZES) if get_attr(mm.group(1), "srcset") else mm.group(1),
                       block, count=1)
        return block

    return re.sub(r"<article\b.*?</article>", card, text, flags=re.S)


# --------------------------------------------------------------------------
# 7. Related tutorials
# --------------------------------------------------------------------------

RELATED_RE = re.compile(r"\n<!-- st-related -->.*?<!-- /st-related -->\n", re.S)


def fix_related(text, url, titles):
    text = RELATED_RE.sub("", text)
    items = DATA["related"].get(url)
    if not items:
        return text
    lis = []
    for target, _reason in items:
        title = titles.get(target)
        if not title:
            raise SystemExit("related target missing on disk: %s (from %s)" % (target, url))
        label = DATA["categories"].get(category_of(target), {}).get("label", "")
        lis.append(
            '<li><a class="st-related-card" href="%s"><span class="st-related-cat">%s</span>'
            '<span class="st-related-name">%s</span></a></li>'
            % (target, html.escape(label), html.escape(title))
        )
    block = (
        '<!-- st-related -->\n'
        '<section class="st-related" aria-labelledby="st-related-title">\n'
        '<h2 id="st-related-title" class="st-related-title">Related tutorials</h2>\n'
        '<ul class="st-related-list">\n%s\n</ul>\n'
        '</section>\n'
        '<!-- /st-related -->\n' % "\n".join(lis)
    )
    at = text.find("</article>")
    if at == -1:
        return text
    at += len("</article>")
    return text[:at] + "\n" + block + text[at:]


# --------------------------------------------------------------------------
# Main
# --------------------------------------------------------------------------

def process(check_only):
    redirects = load_redirects()
    titles = load_post_titles()
    changed = []
    for path in sorted(iter_pages()):
        url = url_for(path)
        with open(path, encoding="utf-8", newline="") as fh:
            original = fh.read()
        # Posts written in the admin are rendered complete by admin/lib/render.mjs
        if '<meta name="generator" content="sqltips-admin">' in original:
            continue
        text = original
        text = fix_head(text)
        text = fix_adsense(text, url)
        text = fix_links(text, redirects)
        text = fix_schema(text, url)
        text = fix_archive_meta(text, url)
        text = fix_social(text, url)
        text = fix_images(text, url, titles)
        text = fix_archive_cards(text)
        if url.startswith("/posts/"):
            text = fix_related(text, url, titles)
        if text != original:
            changed.append(url)
            if not check_only:
                with open(path, "w", encoding="utf-8", newline="") as fh:
                    fh.write(text)
    return changed


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="report pages that would change; write nothing")
    args = ap.parse_args()
    changed = process(args.check)
    verb = "would change" if args.check else "changed"
    print("%d pages %s" % (len(changed), verb))
    for url in changed:
        print("  " + url)
    return 0


if __name__ == "__main__":
    sys.exit(main())
