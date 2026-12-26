#!/usr/bin/env python3
"""Search and sharing details on every page. Safe to run again.

Icons, web manifest, theme colour and RSS link; titles that fit a search result;
shorter titles and descriptions for older articles; profile links in the
structured data; the share pictures of the lessons.
"""
import glob, html, io, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
NAVY, MINT, WHITE = '#0d1b2a', '#00cfae', '#ffffff'

# Older articles: (title for search results, description)
OLD = {
 'mastering-postgresql-architecture-6-powerful-steps-to-optimize-performance-scalability': ('PostgreSQL Architecture Explained in 6 Steps', 'PostgreSQL architecture explained: postmaster, backend processes, shared memory, WAL, MVCC and background processes, and how each one affects performance.'),
 'top-10-essential-plsql-developer-interview-questions-part-3-ace-your-interview': ('Top 10 PL/SQL Developer Interview Questions, Part 3', 'Ten PL/SQL developer interview questions with answers, part 3: SQL vs PL/SQL, procedures vs functions and more, for experienced developers.'),
 'mastering-oracle-sql-joins-the-ultimate-guide-to-data-retrieval-and-performance': ('Oracle SQL Joins: Complete Guide with Examples', 'Learn Oracle SQL joins with examples: how each join type combines tables, which rows it keeps, and what to watch for when a join runs slowly.'),
 'understanding-oracle-triggers-a-comprehensive-guide-with-examples': ('Oracle Triggers: Types, Uses and Examples', None),
 'master-oracle-interview-questions-key-concepts-examples-for-2024': ('Oracle Interview Questions with Answers and Examples', None),
 'forward-and-backward-navigation-in-oracle-pl-sql-expert-examples': ('Forward and Backward Navigation in Oracle PL/SQL', 'Move forward and backward through rows in Oracle PL/SQL using cursors, collections and scrollable cursors, with worked examples.'),
 'ace-your-pl-sql-interview-questions-for-success-part-4': ('PL/SQL Interview Questions and Answers, Part 4', 'The most asked PL/SQL interview questions with clear answers, part 4: practise the queries and the theory before your developer interview.'),
 'top-10-common-oracle-errors-and-proven-ways-to-fix-them': (None, 'Fix the 10 most common Oracle errors, including ORA-00942, ORA-01017 and ORA-00001: what each one means, why it happens and how to solve it.'),
 'query-optimization-in-sql-best-practices-and-examples': ('SQL Query Optimization: Best Practices and Examples', 'Make SQL queries faster in Oracle and PostgreSQL: indexing strategies, execution plans and best practices, with examples on the emp and dept tables.'),
 'sql-query-design-patterns-writing-efficient-queries': (None, 'Learn SQL query design patterns that make queries faster and easier to maintain, with real-world examples you can adapt.'),
 'mastering-normalization-in-sql-explained-with-powerful-examples': ('Normalization in SQL Explained with Examples', None),
 'oracle-database-architecture-the-hidden-engine-of-data-powerhouse': (None, None),
}
# Pictures inside older articles that had no description
ALT = {
 "mastering-oracle-sql-joins-the": {
  "unnamed-2": "Oracle SQL joins cheat sheet: equi, non-equi, self, cross and outer joins, with nested loop, sort merge and hash join methods"
 },
 "query-optimization-in-sql": {
  "image-3": "SQL query with four LOWER and LIKE conditions joined by OR",
  "image-5": "The same filter written with one REGEXP_LIKE condition",
  "image-6": "SQL CASE expression with many LIKE conditions to find a brand",
  "image-7": "The brand lookup written with one regexp_extract call"
 },
 "how-to-use-pivot": {
  "image": "Query result listing empno, ename, job and deptno from the emp table",
  "image-1": "Query result showing the dept table with deptno, dname and loc",
  "image-2": "PostgreSQL crosstab query that pivots job counts per department into columns"
 },
 "difference-between-sql": {
  "Screenshot-2024-09-27-103427": "PL/SQL engine sending SQL statements from a loop to the SQL engine one at a time"
 },
 "mastering-postgresql-architecture": {
  "Screenshot-2025-04-16-104828": "Postmaster starting a Postgres backend process that uses work_mem and shared memory",
  "image-1": "Client connected to a PostgreSQL backend process that waits for SQL",
  "image-2": "Backend processes reading data through shared buffers from the database files",
  "image-3": "Checkpoint writing changed pages from shared buffers to the database files",
  "image-4": "Backend processes writing to shared buffers and WAL buffers, then the transaction log",
  "image-5": "Archive command copying the PostgreSQL transaction log",
  "image-7": "What is written before commit, after commit and after a checkpoint in PostgreSQL",
  "image-8": "PostgreSQL statement processing: parse, optimize and execute",
  "image-9": "A PostgreSQL cluster with its own data directory, TCP port and processes, holding many databases",
  "image-10": "Folders in the PostgreSQL data directory, including global, base, pg_tblspc and pg_wal"
 },
 "sql-query-design-patterns": {
  "QUERY": "SQL query selecting salaries above 50000 with a 5 percent raise",
  "QUERY-1": "The same salary query written as a CTE",
  "QUERY-2": "Cursor declared over employee salaries",
  "QUERY-3": "One UPDATE that raises salaries for department 3",
  "QUERY-4": "Window function query with SUM OVER for a running total of salaries",
  "QUERY-5": "Query using LOWER on first_name in the WHERE clause",
  "QUERY-6": "Query comparing first_name directly in the WHERE clause"
 }
}
ORG = ['https://www.instagram.com/daily_sql_notes/']
ME = ['https://www.linkedin.com/in/pudi-tirumala-ganesh-1b6427288/']
HEAD = ('<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" type="image/svg+xml" href="/favicon.svg">\n'
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n'
        '<meta name="theme-color" content="#fbfcfe" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="#0a1122" media="(prefers-color-scheme: dark)">\n'
        '<link rel="alternate" type="application/rss+xml" title="SQL Tips" href="/feed.xml">\n')

def meta(s, key, val):
    return re.sub(r'(<meta (?:name|property)="%s" content=")[^"]*' % re.escape(key), lambda m: m[1] + html.escape(val, quote=True), s, count=1)

def ld(m):
    try: d = json.loads(m[2])
    except ValueError: return m[0]
    before = json.dumps(d)
    for n in d.get('@graph', []) if isinstance(d, dict) else []:
        if n.get('@type') == 'Organization' and n.get('@id'):
            n.setdefault('sameAs', ORG)
            if isinstance(n.get('logo'), dict) and 'sqltips-logo-512' in n['logo'].get('url', ''): n['logo'].update(width=512, height=512)
        if n.get('@type') == 'Person' and n.get('name'): n.setdefault('jobTitle', 'PostgreSQL DBA and SQL developer'); n.setdefault('sameAs', ME)
        if n.get('@type') == 'WebSite' and n.get('@id'): n.setdefault('publisher', {'@id': 'https://sqltips.in/#organization'}); n.setdefault('inLanguage', 'en-US')
        if n.get('@type') == 'BlogPosting': n.setdefault('isAccessibleForFree', True)
    return m[0] if json.dumps(d) == before else m[1] + json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + m[3]

def fix(p, s):
    cut = s.find('</head>')
    h, rest = s[:cut], s[cut:]
    h = re.sub(r'<link\b[^>]*rel="(?:shortcut )?(?:icon|apple-touch-icon|manifest)"[^>]*>[ \t]*\r?\n?', '', h)
    h = re.sub(r'<meta name="theme-color"[^>]*>[ \t]*\r?\n?', '', h)
    h = re.sub(r'<link\b[^>]*type="application/rss\+xml"[^>]*>[ \t]*\r?\n?', '', h)
    h = h.rstrip() + '\n' + HEAD
    slug = p.split('/')[-2] if '/' in p else ''
    t = re.search(r'<title>([^<]*)</title>', h)
    if t and '{{' not in t[1]:
        title = html.unescape(t[1])
        short, desc = OLD.get(slug, (None, None)) if p.startswith('posts/') else (None, None)
        if short: title = short + (' - SQL Tips' if len(short) <= 51 else '')
        elif len(title) > 62 and title.endswith(' - SQL Tips'): title = title[:-11]
        if title != html.unescape(t[1]):
            h = h.replace(t[0], f'<title>{html.escape(title, quote=False)}</title>', 1)
            for k in ('og:title', 'twitter:title'): h = meta(h, k, title)
        if desc:
            for k in ('description', 'og:description', 'twitter:description'): h = meta(h, k, desc)
    for start, alts in ALT.items():
        if not slug.startswith(start): continue
        def alt(m):
            name = re.sub(r'(-\d+x\d+)?\.\w+$', '', (re.search(r'src="[^"]*/([^"/]+)"', m[0]) or ['', ''])[1])
            return m[0].replace('alt=""', f'alt="{html.escape(alts[name])}"', 1) if name in alts else m[0]
        rest = re.sub(r'<img[^>]*alt=""[^>]*>', alt, rest)
    s = h + rest
    return re.sub(r'(<script\b[^>]*ld\+json[^>]*>)([\s\S]*?)(</script>)', ld, s)

files = [p.replace('\\', '/') for p in glob.glob('**/*.html', recursive=True)]
files = [p for p in files if not re.match(r'(admin|functions|node_modules|wp-|_)', p)] + ['admin/lib/post-shell.tpl', '_templates/new-post-template.html']
n = 0
for p in files:
    a = io.open(p, encoding='utf-8', newline='').read(); b = fix(p, a)
    if a != b: io.open(p, 'w', encoding='utf-8', newline='').write(b); n += 1

# old topic pages now redirect to the category pages; the page index carries its newest date
x = io.open('page-sitemap.xml', encoding='utf-8', newline='').read()
y = re.sub(r'\s*<url>\s*<loc>https://sqltips\.in/(?:sql-2|plsql-2|postgresql|interview-questions)/</loc>[\s\S]*?</url>', '', x)
if y != x: io.open('page-sitemap.xml', 'w', encoding='utf-8', newline='').write(y)
last = max(re.findall(r'<lastmod>([^<]*)', y))
for f in ('sitemap_index.xml', 'sitemap.xml'):
    a = io.open(f, encoding='utf-8', newline='').read(); b = re.sub(r'(page-sitemap\.xml</loc>\s*<lastmod>)[^<]*', lambda m: m[1] + last, a)
    if a != b: io.open(f, 'w', encoding='utf-8', newline='').write(b)

# --- icons and share pictures: drawn once, redrawn only when a title changes ---
made = 0
want = json.load(open('_tools/learn/og.json', encoding='utf-8'))
have_file = '_tools/learn/og-made.json'
have = json.load(open(have_file, encoding='utf-8')) if os.path.exists(have_file) else {}
todo = [w for w in want if have.get(w['slug']) != [w['title'], w['kind']] or not os.path.exists(f"learn/og/{w['slug']}.png")]
if todo or not os.path.exists('favicon.ico'):
    from PIL import Image, ImageDraw, ImageFont
    def mark(size, pad=0.0, round_=True):
        k = 8; S = 64 * k; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, S - 1, S - 1), 14 * k if round_ else 0, fill=NAVY)
        f = 1 - pad; q = lambda v: (32 + (v - 32) * f) * k
        e = 1.4 * k * f; d.ellipse((q(17) - e, q(14) - e, q(47) + e, q(26) + e), fill=MINT)
        for y0 in (20, 27, 34):
            w = int(2.8 * k * f)
            for x0 in (17, 47): d.line((q(x0), q(y0), q(x0), q(y0 + 7)), fill=MINT, width=w)
            d.arc((q(17) - w / 2, q(y0 + 1), q(47) + w / 2, q(y0 + 13)), 0, 180, fill=MINT, width=w)
        return im.resize((size, size), Image.LANCZOS)
    mark(48).save('favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
    mark(180, 0, False).convert('RGB').save('apple-touch-icon.png', optimize=True)
    mark(192).save('icon-192.png', optimize=True); mark(512).save('icon-512.png', optimize=True)
    mark(512, .18, False).convert('RGB').save('icon-maskable-512.png', optimize=True)
    json.dump({'name': 'SQL Tips', 'short_name': 'SQL Tips', 'description': 'SQL, PL/SQL and PostgreSQL guides and animated lessons', 'start_url': '/', 'scope': '/', 'display': 'minimal-ui', 'background_color': '#fbfcfe', 'theme_color': '#0d1b2a',
               'icons': [{'src': '/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': '/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, open('site.webmanifest', 'w'), indent=1)
    font = lambda n, z: ImageFont.truetype(f'C:/Windows/Fonts/{n}.ttf', z)
    os.makedirs('learn/og', exist_ok=True)
    logo = mark(64)
    for w in todo:
        im = Image.new('RGB', (1200, 630), '#0b1736'); d = ImageDraw.Draw(im)
        hue = {'PL': '#ff9d5c', 'Or': '#fcc02e'}.get(w['kind'][:2], '#6f9dff')
        for x0, rows, col in ((790, 4, '#6f9dff'), (985, 5, '#fcc02e')):   # two small tables, rows paired
            for i in range(rows):
                d.rounded_rectangle((x0, 150 + i * 62, x0 + 150, 196 + i * 62), 10, fill=col if i in (0, 2) else '#1b2b55')
        for i in (0, 2): d.line((940, 173 + i * 62, 985, 173 + i * 62), fill=WHITE, width=4)
        d.text((72, 92), w['kind'], font=font('seguisb', 34), fill=hue)
        size = 84
        while True:
            f = font('segoeuib', size); lines = []; cur = ''
            for word in w['title'].split():
                if d.textlength((cur + ' ' + word).strip(), font=f) > 660 and cur: lines.append(cur); cur = word
                else: cur = (cur + ' ' + word).strip()
            lines.append(cur)
            if (len(lines) * size * 1.14 <= 330 and all(d.textlength(l, font=f) <= 670 for l in lines)) or size <= 40: break
            size -= 4
        for i, l in enumerate(lines): d.text((70, 150 + i * size * 1.14), l, font=f, fill=WHITE)
        im.paste(logo, (72, 512), logo); d.text((154, 520), 'sqltips.in/learn', font=font('seguisb', 34), fill='#c9d6f5')
        im.quantize(64).save(f"learn/og/{w['slug']}.png", optimize=True); made += 1
        have[w['slug']] = [w['title'], w['kind']]
    json.dump(have, open(have_file, 'w', encoding='utf-8'))
print(f'seo_ready: {n} of {len(files)} pages updated, {made} share pictures drawn')
