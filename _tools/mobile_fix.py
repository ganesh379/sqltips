#!/usr/bin/env python3
"""Strips leftover WordPress parts that slow phones down or no longer work.

Safe to run again. Covers every page plus the shell the admin publishes with:
  - scripts of the old menu, smooth scroll, emoji and block plugins
  - the hidden second bottom menu and back-to-top link
  - the Poppins font and a stylesheet for a widget that is gone
  - comment forms, which posted to a page that does not exist (comments stay)
  - loads the site fonts without holding up the first paint
"""
import glob, html, io, json, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
DEAD_SRC = re.compile(r'essential-blocks/assets|gp-premium/general/js/smooth-scroll|spectra-block-positioning\.min\.js|generatepress/assets/js/|comment-reply\.min\.js|wp-includes/js/(clipboard|dist/vendor|jquery)|speedycache-pro')
DEAD_ID = re.compile(r'id="(generate-a11y|essential-blocks-[\w-]*-js-(extra|before)|generate-smooth-scroll-js-extra|wp-bottom-menu-js-extra|generate-menu-js-before|generate-back-to-top-js-before|wp-emoji-settings|jquery[\w-]*-js-\w+)"')
DEAD_CSS = re.compile(r'family=Poppins|recent-posts-widget-with-thumbnails|essential-blocks/assets/css/(animate|hover|liquid)')

RULES = '<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":["/admin/*","/wp-content/*","/*\\\\?(.+)"]}}]},"eagerness":"moderate"}]}</script>\n'

def div_end(s, i):
    depth = 0
    for m in re.compile(r'<(/?)div\b[^>]*>').finditer(s, i):
        depth += -1 if m[1] else 1
        if not depth: return m.end()
    raise ValueError('unclosed div')

def cut_div(s, opening):
    m = re.search(opening, s)
    return s[:m.start()] + s[div_end(s, m.start()):] if m else s

def script(m):
    tag, body = m[1], m[2]
    if DEAD_ID.search(tag) or DEAD_SRC.search(tag): return ''
    if '_wpemojiSettings' in body: return ''
    return m[0]

def fonts(m):
    tag = m[0]
    if 'onload' in tag: return tag
    href = re.search(r'href="([^"]+)"', tag)[1]
    return (f'<link rel="stylesheet" href="{href}" media="print" onload="this.onload=null;this.media=\'all\'">'
            f'<noscript><link rel="stylesheet" href="{href}"></noscript>')

def toc_targets(s):
    # a plugin script used to add the ids its contents list links to
    m = re.search(r'class="eb-toc-wrapper[^"]*"[^>]*data-headers="([^"]*)"', s)
    if not m: return s
    plain = lambda t: re.sub(r'\W+', '', html.unescape(re.sub(r'<[^>]+>', '', t))).lower()
    for h in json.loads(html.unescape(m[1])):
        if f' id="{h["link"]}"' in s: continue
        for g in re.finditer(r'<h([2-6])\b([^>]*)>([\s\S]*?)</h\1>', s):
            if plain(g[3]) != plain(h['text']) or 'eb-toc' in g[2]: continue
            old = re.search(r' id="([^"]+)"', g[2])
            if old: s = s.replace(f'href="#{h["link"]}"', f'href="#{old[1]}"')
            else: s = f'{s[:g.start(2)]}{g[2]} id="{h["link"]}"{s[g.end(2):]}'
            break
    return s

def fix(s):
    s = toc_targets(s)
    s = re.sub(r'(<script\b[^>]*>)([\s\S]*?)</script>[ \t]*\n?', script, s)
    s = re.sub(r'<link\b[^>]*>[ \t]*\n?', lambda m: '' if 'stylesheet' in m[0] and DEAD_CSS.search(m[0]) else m[0], s)
    s = re.sub(r'(?<!<noscript>)<link\b[^>]*fonts\.googleapis\.com/css2\?family=Archivo[^>]*>', fonts, s)
    s = re.sub(r'<style type="text/css">(?:(?!</style>)[\s\S])*?--wpbottommenu-[\s\S]*?</style>\s*', '', s)
    s = cut_div(s, r'<div class="wp-bottom-menu" id="wp-bottom-menu">')
    s = re.sub(r'<a [^>]*class="generate-back-to-top"[\s\S]*?</a>', '', s)
    s = re.sub(r'<h5 class="author-title"([^>]*)>([\s\S]*?)</h5>', r'<p class="author-title"\1>\2</p>', s)
    if 'id="respond"' in s:
        s = cut_div(s, r'<div id="respond"')
    if 'class="comment-list"' in s:
        s = re.sub(r'<(div|span) class="reply">[\s\S]*?</\1>', '', s)
    else:
        s = cut_div(s, r'<div class="comments-area">')
        s = re.sub(r'<link\b[^>]*id="generate-comments-css"[^>]*>\s*', '', s)
    # get the next page ready as soon as a link is touched, and open the image host early
    s = re.sub(r'<script type="speculationrules">[\s\S]*?</script>[ \t]*\n?', '', s)
    if '</body>' in s:
        i = s.rindex('</body>'); s = s[:i] + RULES + s[i:]
    if 'firebasestorage' in s and 'rel="preconnect" href="https://firebasestorage' not in s:
        s = s.replace('</title>', '</title>\n<link rel="preconnect" href="https://firebasestorage.googleapis.com">', 1)
    return s.replace('sqlCopy code', '')

files = [p for p in glob.glob('**/*.html', recursive=True)
         if not re.match(r'(admin|functions|node_modules|wp-|_tools|sx_)', p.replace('\\', '/'))] + ['admin/lib/post-shell.tpl', '_templates/new-post-template.html']
changed = saved = 0
for p in files:
    a = io.open(p, encoding='utf-8', newline='').read()
    b = fix(a)
    if a != b:
        changed += 1; saved += len(a) - len(b)
        io.open(p, 'w', encoding='utf-8', newline='').write(b)
print(f'mobile_fix: {len(files)} files, {changed} changed, {saved // 1024} KB removed')
