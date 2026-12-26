"""One header and one footer for every page (idempotent).

The site had three of each: the WordPress (GeneratePress) ones on most pages,
and separate hand-made ones on the homepage and the 404 page. This replaces
all of them with the same markup (styled by the "SHARED HEADER & FOOTER"
section of sqltips-redesign.css), and marks the current section in the menu.

Run from the site root, then rebuild the admin post template:
    python _tools/unify_chrome.py
    node _tools/build_post_shell.mjs
"""
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKIP_DIRS = {".git", "node_modules", "admin", "functions", "wp-content", "wp-includes", "_tools", ".firebase"}
EXTRA_FILES = ["_templates/new-post-template.html"]

NAV = [
    ("home", "/", "Home"),
    ("learn", "/learn/", "Learn"),
    ("sql", "/category/sql/", "SQL"),
    ("plsql", "/category/plsql/", "PL/SQL"),
    ("postgresql", "/category/postgresql/", "PostgreSQL"),
    ("interview-questions", "/category/interview-questions/", "Interview Questions"),
    ("author", "/author/", "Author"),
    ("contact", "/contact-us/", "Contact"),
]

LOGO = """<svg class="sqltips-brand-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <defs><linearGradient id="{gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#06B6D4"/></linearGradient></defs>
          <ellipse cx="18" cy="8" rx="14" ry="5" fill="url(#{gid})" opacity="0.95"/>
          <path d="M4 8v7c0 2.76 6.27 5 14 5s14-2.24 14-5V8" stroke="url(#{gid})" stroke-width="2.5" fill="none"/>
          <path d="M4 15v7c0 2.76 6.27 5 14 5s14-2.24 14-5v-7" stroke="url(#{gid})" stroke-width="2.5" fill="none"/>
        </svg>"""

HEADER = """<header class="st-header" id="st-header">
    <div class="st-header-bar">
      <a href="/" class="sqltips-brand-logo st-brand" aria-label="SQL Tips home">
        {logo}
        <span class="sqltips-brand-text">SQL<span class="tips">Tips</span><span class="domain">.in</span></span>
      </a>
      <nav class="st-nav" aria-label="Primary">
{nav}
      </nav>
      <div class="st-header-actions">
        <button type="button" class="st-search-trigger" aria-label="Search articles">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <span class="st-search-label">Search</span>
          <span class="st-kbd">⌘K</span>
        </button>
        <button type="button" class="st-theme-toggle" aria-label="Toggle dark mode" title="Toggle theme">
          <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
          <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
        </button>
      </div>
    </div>
  </header>"""

FOOTER = """<footer class="st-footer" aria-label="Site">
    <div class="st-footer-card">
      <div class="st-footer-grid">
        <div class="st-footer-about">
          <a href="/" class="sqltips-brand-logo st-brand" aria-label="SQL Tips home">
            {logo}
            <span class="sqltips-brand-text">SQL<span class="tips">Tips</span><span class="domain">.in</span></span>
          </a>
          <p>Practical SQL, PL/SQL and PostgreSQL tutorials, worked examples and interview preparation for developers and DBAs.</p>
                    <p class="st-footer-social"><a href="https://www.instagram.com/daily_sql_notes/" target="_blank" rel="me noopener noreferrer" aria-label="Follow SQL Tips on Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg><span>@daily_sql_notes</span></a></p>
          <p class="st-readers" data-st-readers hidden></p>
        </div>
        <nav class="st-footer-col" aria-label="Topics">
          <p class="st-footer-title">Topics</p>
          <ul>
            <li><a href="/learn/">Visual SQL Lessons</a></li>
            <li><a href="/category/sql/">SQL Tutorials</a></li>
            <li><a href="/category/plsql/">PL/SQL Guides</a></li>
            <li><a href="/category/postgresql/">PostgreSQL</a></li>
            <li><a href="/category/interview-questions/">Interview Questions</a></li>
          </ul>
        </nav>
        <nav class="st-footer-col" aria-label="Featured tutorials">
          <p class="st-footer-title">Featured tutorials</p>
          <ul>
            <li><a href="/posts/interview-questions/mastering-oracle-sql-joins-the-ultimate-guide-to-data-retrieval-and-performance/">Oracle SQL Joins Guide</a></li>
            <li><a href="/posts/sql/mastering-sql-window-functions-types-and-uses-with-examples/">SQL Window Functions</a></li>
            <li><a href="/posts/interview-questions/query-optimization-in-sql-best-practices-and-examples/">Query Optimization Tips</a></li>
            <li><a href="/posts/interview-questions/what-is-cursor-in-sql-types-examples-benefits/">SQL Cursors Explained</a></li>
          </ul>
        </nav>
        <nav class="st-footer-col" aria-label="Site">
          <p class="st-footer-title">Site</p>
          <ul>
            <li><a href="/about-us/">About Us</a></li>
            <li><a href="/author/">Author</a></li>
            <li><a href="/contact-us/">Contact Us</a></li>
            <li><a href="/privacy-policy-2/">Privacy Policy</a></li>
            <li><a href="/terms-and-conditions/">Terms and Conditions</a></li>
            <li><a href="/disclaimer/">Disclaimer</a></li>
          </ul>
        </nav>
      </div>
      <div class="st-footer-bottom">
        <span>&copy; 2026 SQL Tips &bull; All rights reserved</span>
        <span>Made for SQL, PL/SQL &amp; PostgreSQL developers</span>
      </div>
    </div>
  </footer>"""


def section_for(rel):
    """Which menu item is current for a page path like posts/plsql/x/index.html."""
    url = "/" + rel.replace(os.sep, "/").replace("index.html", "").replace("404.html", "")
    if url.startswith("/learn/"):
        return "learn"
    m = re.match(r"^/(?:category|posts|tag)/([a-z-]+)/", url)
    if m:
        return {"sql": "sql", "plsql": "plsql", "postgresql": "postgresql", "interview-questions": "interview-questions"}.get(m.group(1))
    return {"/": "home", "/sql-2/": "sql", "/plsql-2/": "plsql", "/postgresql/": "postgresql",
            "/interview-questions/": "interview-questions", "/author/": "author", "/contact-us/": "contact"}.get(
        url, "home" if url.startswith("/page/") else ("author" if url.startswith("/author/") else None))


def header_html(current):
    links = "\n".join(
        f'        <a href="{href}"{" aria-current=\"page\"" if key == current else ""}>{label}</a>'
        for key, href, label in NAV)
    return HEADER.format(logo=LOGO.format(gid="stLogoGradHdr"), nav=links)


def footer_html():
    return FOOTER.format(logo=LOGO.format(gid="stLogoGradFtr"))


def balanced(text, start, tag):
    """End index of the element starting at `start` (balanced on `tag`)."""
    depth = 0
    for m in re.finditer(rf"<(/?){tag}\b", text[start:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            close = text.index(">", start + m.start())
            return close + 1
    raise ValueError(f"unbalanced <{tag}>")


def replace_block(text, start_re, tag, new):
    m = re.search(start_re, text)
    if not m:
        return text, False
    end = balanced(text, m.start(), tag)
    return text[:m.start()] + new + text[end:], True


HEADER_RES = [(r'<header class="st-header"', "header"),
              (r'<header[^>]*class="site-header[^"]*"', "header")]
FOOTER_RES = [(r'<footer class="st-footer"', "footer"),
              (r'<div class="site-footer[^"]*"', "div"),
              (r'<footer class="site-footer"', "footer")]


def unify(text, rel):
    done_h = done_f = False
    for rx, tag in HEADER_RES:
        text, done_h = replace_block(text, rx, tag, header_html(section_for(rel)))
        if done_h:
            break
    for rx, tag in FOOTER_RES:
        text, done_f = replace_block(text, rx, tag, footer_html())
        if done_f:
            break
    if not done_f:
        # older template: a loose custom footer block followed by the
        # WordPress bottom bar
        text, done_f = replace_block(text, r'<div class="sqltips-footer-custom"', "div", footer_html())
        if done_f:
            text, _ = replace_block(text, r'<footer class="site-info"', "footer", "")
            text = text.replace("<!-- Custom Footer -->\n", "")
    return text, done_h, done_f


def files():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith("_")]
        for name in filenames:
            if name.endswith(".html"):
                yield os.path.relpath(os.path.join(dirpath, name), ROOT)
    for extra in EXTRA_FILES:
        if os.path.exists(os.path.join(ROOT, extra)):
            yield extra


def main():
    changed, missing = [], []
    for rel in files():
        path = os.path.join(ROOT, rel)
        with open(path, encoding="utf-8") as fh:
            old = fh.read()
        if "<header" not in old and "site-footer" not in old and "st-footer" not in old:
            continue                     # redirect stubs, fragments
        new, h, f = unify(old, rel)
        if not (h and f):
            missing.append(f"{rel} (header: {h}, footer: {f})")
        if new != old:
            with open(path, "w", encoding="utf-8", newline="") as fh:
                fh.write(new)
            changed.append(rel)
    print(f"unify_chrome: {len(changed)} page(s) updated")
    for m in missing:
        print("  not fully replaced:", m)
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
