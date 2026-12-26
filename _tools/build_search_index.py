#!/usr/bin/env python3
"""
SQL Tips — search index builder
===============================

Writes /search-index.json, which the search modal in sqltips-enhance.js
loads on demand. Every field comes from the published post HTML:

  title, url, category, categoryLabel, img   (as before)
  desc       the page's meta description
  date       article:published_time (YYYY-MM-DD)
  tags       article:tag values
  headings   H2/H3 text, so "mutating table" finds the Oracle Q&A post
  keywords   the most frequent meaningful words in the article body,
             including error codes such as ORA-00942

Run after adding or editing a post:
    python _tools/build_search_index.py
"""

import html
import json
import os
import re
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "search-index.json")
DATA = json.load(open(os.path.join(ROOT, "_tools", "site_data.json"), encoding="utf-8"))

STOP = set("""
a about above after again all also an and any are as at be because been before being below between both but by can
could did do does doing down during each few for from further had has have having here how i if in into is it its
itself just let like make many may more most much must my no nor not now of off on once only or other our out over
own same see should so some such than that the their them then there these they this those through to too under
until up use used using very was we were what when where which while who why will with would you your yours
example examples following given get one two three first second also new value values table tables data query queries
sql select from where
""".split())


def strip_tags(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def meta(text, attr, name):
    m = re.search(r'<meta\s+%s="%s"\s+content="([^"]*)"' % (attr, re.escape(name)), text)
    return html.unescape(m.group(1)) if m else ""


def build_entry(path, url, previous):
    text = open(path, encoding="utf-8").read()
    category = url.strip("/").split("/")[1]
    title = strip_tags(re.search(r'<h1 class="entry-title"[^>]*>(.*?)</h1>', text, re.S).group(1))

    body_m = re.search(r'<div class="entry-content"[^>]*>(.*?)</article>', text, re.S)
    body = body_m.group(1) if body_m else ""
    body = re.sub(r"<!-- st-related -->.*?<!-- /st-related -->", "", body, flags=re.S)
    body = re.sub(r"<(script|style)\b.*?</\1>", "", body, flags=re.S)
    # stop before the author box / sidebar widgets the exporter left in the body
    body = body.split('<div class="author-box">')[0]

    headings = []
    for h in re.findall(r"<h[23][^>]*>(.*?)</h[23]>", body, re.S):
        t = strip_tags(h).strip(" :")
        if t and t.lower() not in ("latest posts", "categories", "conclusion", "introduction") and t not in headings:
            headings.append(t)

    words = re.findall(r"[A-Za-z][A-Za-z0-9_%$#-]{3,}", strip_tags(body))
    counts = Counter(w.lower() for w in words if w.lower() not in STOP)
    errors = sorted(set(re.findall(r"\bORA-\d{5}\b", strip_tags(body))))
    keywords = errors + [w for w, _ in counts.most_common(60) if w.upper() not in errors]

    img = (previous or {}).get("img") or meta(text, "property", "og:image").replace("https://sqltips.in", "")

    return {
        "title": title,
        "url": url,
        "category": category,
        "categoryLabel": DATA["categories"].get(category, {}).get("label", category),
        "img": img,
        "desc": meta(text, "name", "description"),
        "date": meta(text, "property", "article:published_time")[:10],
        # list-page fields, filled in by build_lists.mjs / the admin
        **{k: previous[k] for k in ("at", "mins", "pics", "cats") if previous and k in previous},
        "tags": [html.unescape(t) for t in re.findall(r'<meta property="article:tag" content="([^"]*)"', text)],
        "headings": headings[:20],
        "keywords": " ".join(keywords),
    }


def main():
    previous = {}
    if os.path.exists(OUT):
        try:
            previous = {e["url"]: e for e in json.load(open(OUT, encoding="utf-8"))}
        except ValueError:
            pass

    # posts replaced by another one are redirected, so they are not listed
    shared = open(os.path.join(ROOT, "admin", "lib", "site-update.mjs"), encoding="utf-8").read()
    replaced = re.findall(r"'([^']+)'", re.search(r"export const REPLACED = \[(.*?)\]", shared, re.S).group(1))

    entries = []
    posts_dir = os.path.join(ROOT, "posts")
    for category in sorted(os.listdir(posts_dir)):
        cat_dir = os.path.join(posts_dir, category)
        if not os.path.isdir(cat_dir):
            continue
        for slug in sorted(os.listdir(cat_dir)):
            path = os.path.join(cat_dir, slug, "index.html")
            if slug not in replaced and os.path.isfile(path):
                url = "/posts/%s/%s/" % (category, slug)
                entries.append(build_entry(path, url, previous.get(url)))

    entries.sort(key=lambda e: e["date"], reverse=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(entries, fh, ensure_ascii=False, indent=1)
    print("search-index.json: %d articles, %d KB" % (len(entries), os.path.getsize(OUT) // 1024))


if __name__ == "__main__":
    main()
