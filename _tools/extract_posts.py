#!/usr/bin/env python3
import os
import re
import json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS_DIR = os.path.join(ROOT, "posts")

CATEGORY_NAMES = {
    "sql": "SQL Tutorials",
    "plsql": "Oracle & PL/SQL",
    "postgresql": "PostgreSQL",
    "interview-questions": "Interview Prep"
}

posts = []

for cat in sorted(os.listdir(POSTS_DIR)):
    cat_dir = os.path.join(POSTS_DIR, cat)
    if not os.path.isdir(cat_dir):
        continue
    for slug in sorted(os.listdir(cat_dir)):
        slug_dir = os.path.join(cat_dir, slug)
        idx_path = os.path.join(slug_dir, "index.html")
        if not os.path.isfile(idx_path):
            continue

        with open(idx_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()

        # Title
        m_title = re.search(r'<h1[^>]*class="[^"]*entry-title[^"]*"[^>]*>(.*?)</h1>', content, re.DOTALL)
        if m_title:
            title = re.sub(r'<[^>]+>', '', m_title.group(1)).strip()
        else:
            m_t = re.search(r'<title>(.*?)</title>', content)
            title = m_t.group(1).replace(" - SQL Tips", "").strip() if m_t else slug

        # Description
        m_desc = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', content)
        desc = m_desc.group(1).strip() if m_desc else ""

        # Date
        m_date = re.search(r'<time[^>]*class="[^"]*entry-date[^"]*"[^>]*>(.*?)</time>', content)
        pub_date = m_date.group(1).strip() if m_date else ""
        if not pub_date:
            m_d2 = re.search(r'<meta\s+property="article:published_time"\s+content="([^"]*)"', content)
            pub_date = m_d2.group(1)[:10] if m_d2 else ""

        # Reading time
        m_read = re.search(r'<meta\s+name="twitter:data2"\s+content="([^"]*)"', content)
        read_time = m_read.group(1).strip() if m_read else "5 min"

        # Canonical
        m_can = re.search(r'<link\s+rel="canonical"\s+href="([^"]*)"', content)
        can_url = m_can.group(1).strip() if m_can else f"https://sqltips.in/posts/{cat}/{slug}/"
        rel_url = can_url.replace("https://sqltips.in", "")
        if not rel_url.endswith("/"):
            rel_url += "/"

        # Image
        m_img = re.search(r'<img[^>]*class="[^"]*single-featured-image[^"]*"[^>]*src="([^"]*)"', content)
        img_src = m_img.group(1).strip() if m_img else ""
        if not img_src:
            m_og = re.search(r'<meta\s+property="og:image"\s+content="([^"]*)"', content)
            img_src = m_og.group(1).strip() if m_og else ""
        if img_src.startswith("https://sqltips.in"):
            img_src = img_src.replace("https://sqltips.in", "")

        # Extract headings for search/content indexing
        headings = re.findall(r'<h[23][^>]*>(.*?)</h[23]>', content, re.DOTALL)
        clean_headings = [re.sub(r'<[^>]+>', '', h).strip() for h in headings]
        # Filter out generic widget headings
        clean_headings = [h for h in clean_headings if h and not re.search(r'trending|latest posts|categories|archives|comments', h, re.I)]

        posts.append({
            "category": cat,
            "categoryName": CATEGORY_NAMES.get(cat, cat.title()),
            "slug": slug,
            "title": title,
            "description": desc,
            "url": rel_url,
            "canonical": can_url,
            "date": pub_date,
            "readTime": read_time,
            "image": img_src,
            "headings": clean_headings[:8]
        })

print(f"Total posts extracted: {len(posts)}")
out_file = os.path.join(ROOT, "search-index.json")
with open(out_file, "w", encoding="utf-8") as f:
    json.dump(posts, f, indent=2)
print(f"Wrote search index to: {out_file}")
