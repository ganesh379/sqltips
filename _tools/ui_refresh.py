"""Puts the shared interface layer on every page (idempotent):
fonts, sqltips-ui.css, asset versions, the article sidebar, closed contents list.
Run from the site root. Bump V when a shared css/js file changes."""
import glob, io, re
V = "18"
FONT = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..800&amp;family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;600;700&amp;display=swap"
SIDE = """<div class="widget-area sidebar is-right-sidebar" id="right-sidebar">
	<div class="inside-right-sidebar">
		<div class="sx-side" data-side-toc></div>
		<div class="sx-side"><h2>Latest guides</h2>
%s
<a class="sx-side-all" href="/#latest">All guides</a></div>
	</div>
</div>
	</div>
</div>
"""
files = [p for p in glob.glob("**/*.html", recursive=True) if not re.match(r"(node_modules|wp-|admin|functions|learn|_tools)[\\/]?", p)] + ["admin/lib/post-shell.tpl"]
n = 0
for p in files:
    s = old = io.open(p, encoding="utf-8", newline="").read()
    if "sqltips-redesign.css" not in s: continue
    s = re.sub(r'(<link[^>]*href=")https://fonts\.googleapis\.com/css2\?family=Archivo[^"]*', lambda m: m.group(1) + FONT, s)
    s = re.sub(r"(sqltips-(?:redesign\.css|enhance\.js))\?v=\d+", r"\1?v=" + V, s)
    s = re.sub(r'\s*<link rel="stylesheet" href="/sqltips-ui\.css[^>]*>', "", s)
    s = s.replace("</head>", '<link rel="stylesheet" href="/sqltips-ui.css?v=%s" media="screen">\n</head>' % V, 1)
    s = s.replace('<details class="st-toc" open>', '<details class="st-toc">')
    a = s.find('<div class="widget-area sidebar is-right-sidebar"'); b = s.find('<footer class="st-footer"', a)
    if a > 0 and b > 0:
        ul = re.search(r"<ul[^>]*wp-block-latest-posts__list[\s\S]*?</ul>|\{\{SIDEBAR_LATEST\}\}", s[a:b])
        assert ul, p
        s = s[:a] + SIDE % ul.group(0) + s[b:]
    if p == "index.html": s = re.sub(r'\s*(<!-- Floating Mobile[^>]*>\s*)?<nav class="mobile-bottom-nav"[\s\S]*?</nav>', "", s)
    if s != old: io.open(p, "w", encoding="utf-8", newline="").write(s); n += 1
print("ui_refresh: %d of %d files changed" % (n, len(files)))
