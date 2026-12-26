#!/usr/bin/env python3
"""
SQLTips.in — Site-wide Consistency & SEO Modernizer
Applies brand SVG wordmark, header actions (search + theme toggle),
zero-FOUC script, and H1 fixes across all pages.
"""

import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {".git", "wp-content", "wp-includes", "_tools", "_templates", "node_modules"}

THEME_SCRIPT = """<script>
(function(){
  try {
    var saved = localStorage.getItem('sqltips-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch(e){}
})();
</script>"""

SVG_LOGO = """<div class="site-logo">
					<a href="/" rel="home" class="sqltips-brand-logo">
						<svg class="sqltips-brand-icon" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
							<defs>
								<linearGradient id="stLogoGradSite" x1="0%" y1="0%" x2="100%" y2="100%">
									<stop offset="0%" stop-color="#2563EB"/>
									<stop offset="100%" stop-color="#06B6D4"/>
								</linearGradient>
							</defs>
							<ellipse cx="18" cy="8" rx="14" ry="5" fill="url(#stLogoGradSite)" opacity="0.95"/>
							<path d="M4 8v7c0 2.76 6.27 5 14 5s14-2.24 14-5V8" stroke="url(#stLogoGradSite)" stroke-width="2.5" fill="none"/>
							<path d="M4 15v7c0 2.76 6.27 5 14 5s14-2.24 14-5v-7" stroke="url(#stLogoGradSite)" stroke-width="2.5" fill="none"/>
							<ellipse cx="18" cy="15" rx="14" ry="5" stroke="url(#stLogoGradSite)" stroke-width="0.5" fill="none" opacity="0.3"/>
							<ellipse cx="18" cy="22" rx="14" ry="5" stroke="url(#stLogoGradSite)" stroke-width="0.5" fill="none" opacity="0.3"/>
						</svg>
						<span class="sqltips-brand-text">SQL<span class="tips">Tips</span><span class="domain">.in</span></span>
					</a>
				</div>"""

HEADER_ACTIONS = """<div class="st-header-actions">
						<button type="button" class="st-search-trigger" aria-label="Search articles">
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
							<span class="st-search-label">Search</span>
							<span class="st-kbd">⌘K</span>
						</button>
						<button type="button" class="st-theme-toggle" aria-label="Toggle Dark Mode" title="Toggle Theme">
							<svg class="icon-moon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
							<svg class="icon-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
						</button>
					</div>"""

count = 0

for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
    for filename in filenames:
        if not filename.endswith(".html"):
            continue

        filepath = os.path.join(dirpath, filename)
        relpath = os.path.relpath(filepath, ROOT).replace("\\", "/")

        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            html = f.read()

        changed = False

        # 1. Update CSS/JS version
        if "sqltips-redesign.css?v=7" in html:
            html = html.replace("sqltips-redesign.css?v=7", "sqltips-redesign.css?v=8")
            changed = True
        elif "sqltips-redesign.css\"" in html:
            html = html.replace("sqltips-redesign.css\"", "sqltips-redesign.css?v=8\"")
            changed = True

        if "sqltips-enhance.js?v=7" in html:
            html = html.replace("sqltips-enhance.js?v=7", "sqltips-enhance.js?v=8")
            changed = True
        elif "sqltips-enhance.js\"" in html:
            html = html.replace("sqltips-enhance.js\"", "sqltips-enhance.js?v=8\"")
            changed = True

        # 2. Add Zero-FOUC Theme Script before </head> if missing
        if "sqltips-theme" not in html and "</head>" in html:
            html = html.replace("</head>", f"{THEME_SCRIPT}\n</head>")
            changed = True

        # 3. Standardize SVG Logo in .site-logo if present
        if '<div class="site-logo">' in html:
            old_logo_match = re.search(r'<div class="site-logo">.*?</div>', html, re.DOTALL)
            if old_logo_match and "sqltips-brand-logo" not in old_logo_match.group(0):
                html = html[:old_logo_match.start()] + SVG_LOGO + html[old_logo_match.end():]
                changed = True

        # 4. Standardize Header Actions if missing
        if "st-header-actions" not in html and "</nav>\n					</div>\n		</header>" in html:
            html = html.replace('</nav>\n					</div>\n		</header>', f'</nav>\n					{HEADER_ACTIONS}\n					</div>\n		</header>')
            changed = True

        # 5. Fix H1 warning on author/index.html
        if relpath == "author/index.html":
            if '<h3 class="wp-block-heading has-text-align-center" style="text-decoration:underline">Author</h3>' in html:
                html = html.replace('<h3 class="wp-block-heading has-text-align-center" style="text-decoration:underline">Author</h3>', '<h1 class="wp-block-heading has-text-align-center">About the Author</h1>')
                changed = True

        # 6. Fix H1 warning on page/2/index.html & page/3/index.html
        if relpath in ["page/2/index.html", "page/3/index.html"]:
            page_num = "2" if "page/2" in relpath else "3"
            if "<h1>" not in html and '<h1 ' not in html:
                target = '<div class="entry-content" itemprop="text">'
                replacement = f'<div class="entry-content" itemprop="text">\n<h1 class="st-section-title" style="margin-bottom: 24px !important;">All Database Tutorials — Page {page_num}</h1>'
                if target in html:
                    html = html.replace(target, replacement)
                    changed = True

        if changed:
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(html)
            count += 1
            print(f"Updated: {relpath}")

print(f"\nDone! Updated {count} HTML files.")
