"""AdSense readiness fixes for the static sqltips.in export (idempotent).

  1. ads.txt at the site root (authorises Google to sell the ad inventory).
  2. Privacy policy with the disclosures AdSense requires (advertising
     cookies, third-party vendors, opt-out links) plus Analytics and the
     other third parties the pages actually load.
  3. Contact page: the WordPress form cannot submit on Firebase Hosting, so
     it is replaced by the email address; WPForms CSS/JS removed from it.
  4. Spam comments removed from posts (real reader comments, the author's
     replies to them and internal pingbacks are kept); comment counts fixed.

Run from the site root:  python _tools/adsense_fix.py
"""
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PUB_ID = "pub-7491448216620938"
EMAIL = "ganeshpudi12@gmail.com"
UPDATED_ISO = "2026-10-16T10:00:00+05:30"
UPDATED_TEXT = "16 October 2026"

# Comment ids judged to be spam (link-drop comments to unrelated sites).
# Removing a comment also removes the replies nested under it.
SPAM_COMMENTS = {
    "posts/interview-questions/what-is-cursor-in-sql-types-examples-benefits": {"35"},
    "posts/plsql/understanding-oracle-triggers-a-comprehensive-guide-with-examples": {"39", "41", "42", "78", "81"},
    "posts/sql/sql-query-design-patterns-writing-efficient-queries": {"43"},
    "posts/sql/top-10-common-oracle-errors-and-proven-ways-to-fix-them": {"50"},
}

PRIVACY_DESC = ("How SQL Tips (sqltips.in) handles your information: Google AdSense "
                "advertising cookies, Google Analytics, other third parties and how to opt out.")

PRIVACY_HTML = f"""
<p><em>Last updated: {UPDATED_TEXT}</em></p>

<p>At SQL Tips (<a href="/">sqltips.in</a>), we respect your privacy. This policy explains what information is collected when you visit the website, how it is used, and the choices you have.</p>

<h2 class="wp-block-heading">Information we collect</h2>

<ul class="wp-block-list">
<li><strong>Information you send us</strong>: if you email us, we receive your name, your email address and whatever you write. Comments published on articles show the name the commenter chose.</li>
<li><strong>Log data</strong>: like most websites, our hosting provider (Google Firebase Hosting) records technical details each time a page is requested, such as your IP address, browser type, the page requested and the time of the request.</li>
<li><strong>Cookies and similar technologies</strong>: cookies are small files stored by your browser. We and the third parties described below use them for analytics and advertising. The site also remembers your light or dark theme choice and any articles you save in your browser's local storage; these settings never leave your device.</li>
</ul>

<h2 class="wp-block-heading">How we use information</h2>

<ul class="wp-block-list">
<li>To run, secure and improve the website, and to understand which tutorials readers find useful.</li>
<li>To reply to your messages and comments.</li>
<li>To show advertising, which keeps the tutorials free to read.</li>
</ul>

<p>We do not sell your personal information.</p>

<h2 class="wp-block-heading">Advertising (Google AdSense)</h2>

<p>We use Google AdSense to show ads on this website.</p>

<ul class="wp-block-list">
<li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
<li>Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.</li>
<li>Besides Google, ads on this site may be served by third-party vendors and ad networks that Google has certified (see Google's list of <a href="https://support.google.com/adsense/answer/94149" target="_blank" rel="noopener">vendors certified for third-party ads</a>), and their cookies may be used to serve those ads. You can visit those vendors' websites to opt out of their use of cookies for personalised advertising.</li>
<li>You can opt out of personalised advertising by visiting Google <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Ads Settings</a>. You can also opt out of some third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info</a> or, in Europe, <a href="https://www.youronlinechoices.eu/" target="_blank" rel="noopener">www.youronlinechoices.eu</a>.</li>
</ul>

<p>To learn more, read <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses information from sites or apps that use its services</a> and <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">how Google uses cookies in advertising</a>.</p>

<h2 class="wp-block-heading">Analytics</h2>

<p>We use Google Analytics (through the Google tag) to understand how the site is used, for example which pages are read, how visitors find them and which words are typed into the site search. Google Analytics uses cookies and receives your IP address; it does not tell us your name or email address. You can opt out with the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics opt-out browser add-on</a>.</p>

<h2 class="wp-block-heading">Other third-party services</h2>

<ul class="wp-block-list">
<li><strong>Google Firebase Hosting</strong> delivers the website and keeps the server logs described above.</li>
<li><strong>Google Fonts</strong> supplies the fonts; your browser downloads them from Google's servers, which receive your IP address.</li>
<li><strong>Gravatar</strong> shows the profile pictures next to comments; your browser loads these images from Gravatar's servers.</li>
<li>Articles may include embedded content such as YouTube videos. Embedded content behaves exactly as if you had visited the other website, which may collect data about you under its own privacy policy.</li>
</ul>

<h2 class="wp-block-heading">Your choices and rights</h2>

<ul class="wp-block-list">
<li>You can block or delete cookies in your browser settings. The site still works without them, although ads may be less relevant to you.</li>
<li>Where the law requires it, for example in the European Economic Area, the United Kingdom and Switzerland, you are asked for consent before personalised ads are shown, and you can change your choice at any time.</li>
<li>You can ask us to see, correct or delete personal information you have sent us, such as a comment, by emailing us.</li>
</ul>

<h2 class="wp-block-heading">Children's privacy</h2>

<p>SQL Tips is written for students and professionals learning databases. It is not directed at children under 13, and we do not knowingly collect personal information from them. If you believe a child has sent us personal information, contact us and we will delete it.</p>

<h2 class="wp-block-heading">Security and retention</h2>

<p>We take data security seriously and keep emails and comments only as long as they are needed to reply to you or to keep a discussion on the page. However, no method of transmission over the internet is 100% secure.</p>

<h2 class="wp-block-heading">Changes to this policy</h2>

<p>We may update this policy from time to time. The date at the top of this page shows when it last changed.</p>

<h2 class="wp-block-heading">Contact us</h2>

<p>If you have any questions about this Privacy Policy, email us at <a href="mailto:{EMAIL}">{EMAIL}</a> or use the <a href="/contact-us/">contact page</a>.</p>
"""

CONTACT_HTML = f"""
<p>Have a question about a tutorial, found a mistake in an example, or want us to cover a topic? Send us an email.</p>

<aside class="st-callout st-callout--tip" role="note"><p class="st-callout-title">Email</p><div class="st-callout-body"><p><a href="mailto:{EMAIL}?subject=SQL%20Tips%20question"><strong>{EMAIL}</strong></a></p></div></aside>

<h2 class="wp-block-heading">What to include</h2>

<ul class="wp-block-list">
<li>The link to the article you are asking about.</li>
<li>Your database and version, for example Oracle 19c or PostgreSQL 16.</li>
<li>The query you ran and the exact error message, if there is one.</li>
</ul>

<p>You can also read more <a href="/about-us/">about SQL Tips</a> or see our <a href="/privacy-policy-2/">privacy policy</a>.</p>
"""

ENTRY_RE = re.compile(
    r'(<div class="entry-content" itemprop="text">)(.*?)(\s*</div>\s*</div>\s*</article>)', re.S)


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return fh.read()


def write(rel, text):
    path = os.path.join(ROOT, rel)
    with open(path, encoding="utf-8") as fh:
        old = fh.read()
    if old == text:
        return False
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(text)
    return True


def replace_entry(page, inner):
    page, n = ENTRY_RE.subn(
        lambda m: m.group(1) + "\n" + inner.strip() + "\n\t\t" + m.group(3).lstrip(), page, count=1)
    if n != 1:
        raise SystemExit("entry-content block not found")
    return page


def bump_modified(page):
    page = re.sub(r'"dateModified":"[^"]*"', f'"dateModified":"{UPDATED_ISO}"', page)
    for prop in ("og:updated_time", "article:modified_time"):
        page = re.sub(rf'(<meta property="{prop}" content=")[^"]*(")', rf'\g<1>{UPDATED_ISO}\g<2>', page)
    return page


def bump_sitemap(urls):
    rel = "page-sitemap.xml"
    xml = read(rel)
    for url in urls:
        xml = re.sub(rf'(<loc>{re.escape(url)}</loc>\s*<lastmod>)[^<]*(</lastmod>)',
                     rf'\g<1>{UPDATED_ISO}\g<2>', xml)
    # The contact page no longer shows the form's spinner image.
    xml = re.sub(r'(<loc>https://sqltips\.in/contact-us/</loc>\s*<lastmod>[^<]*</lastmod>)\s*<image:image>\s*'
                 r'<image:loc>[^<]*wpforms[^<]*</image:loc>\s*</image:image>', r'\1', xml)
    changed = write(rel, xml)
    # Keep the sitemap index in step so crawlers re-read page-sitemap.xml.
    for index in ("sitemap_index.xml", "sitemap.xml"):
        if os.path.exists(os.path.join(ROOT, index)):
            text = re.sub(r'(<loc>https://sqltips\.in/page-sitemap\.xml</loc>\s*<lastmod>)[^<]*(</lastmod>)',
                          rf'\g<1>{UPDATED_ISO}\g<2>', read(index))
            changed = write(index, text) or changed
    return changed


def fix_ads_txt():
    path = os.path.join(ROOT, "ads.txt")
    line = f"google.com, {PUB_ID}, DIRECT, f08c47fec0942fa0\n"
    if os.path.exists(path) and open(path, encoding="utf-8").read() == line:
        return False
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(line)
    return True


def fix_privacy():
    rel = "privacy-policy-2/index.html"
    page = replace_entry(read(rel), PRIVACY_HTML)
    for attr in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        page = re.sub(rf'(<meta {attr} content=")[^"]*(")', rf'\g<1>{PRIVACY_DESC}\g<2>', page)
    return write(rel, bump_modified(page))


def fix_contact():
    rel = "contact-us/index.html"
    page = replace_entry(read(rel), CONTACT_HTML)
    page = re.sub(r'<link rel="stylesheet" id="wpforms-[^>]*>\n?', "", page)
    page = re.sub(r'<style id="wpforms-[^"]*">.*?</style>\n?', "", page, flags=re.S)
    page = re.sub(r'<script src="[^"]*/wpforms-lite/[^"]*"[^>]*></script>\n?', "", page)
    page = re.sub(r"<script type='text/javascript'>\s*/\* <!\[CDATA\[ \*/\s*var wpforms_settings = .*?</script>\n?",
                  "", page, flags=re.S)
    if "wpforms" in page:
        raise SystemExit("contact-us: WPForms markup left behind")
    return write(rel, bump_modified(page))


def remove_li(page, cid):
    """Remove <li id="comment-cid"> with everything nested in it."""
    start = page.find(f'<li id="comment-{cid}"')
    if start < 0:
        return page, False
    depth, pos = 0, start
    tag = re.compile(r"<li[\s>]|</li>")
    for m in tag.finditer(page, start):
        depth += 1 if m.group() != "</li>" else -1
        if depth == 0:
            pos = m.end()
            break
    else:
        raise SystemExit(f"unbalanced comment {cid}")
    tail = re.match(r"<!-- #comment-## -->", page[pos:])
    if tail:
        pos += tail.end()
    # swallow the indentation before the <li> and the newline after it
    line_start = page.rfind("\n", 0, start) + 1
    if not page[line_start:start].strip():
        start = line_start
    if page[pos:pos + 1] == "\n":
        pos += 1
    return page[:start] + page[pos:], True


def fix_comments():
    changed = []
    for folder, ids in SPAM_COMMENTS.items():
        rel = folder + "/index.html"
        page = read(rel)
        for cid in sorted(ids):
            page, _ = remove_li(page, cid)
        page = re.sub(r'\s*<ul class="children">\s*</ul><!-- \.children -->', "", page)
        list_m = re.search(r'<ol class="comment-list">(.*?)</ol><!-- \.comment-list -->', page, re.S)
        if list_m:
            count = len(re.findall(r'<li id="comment-\d+"', list_m.group(1)))
            if count == 0:
                page = re.sub(r'\s*<h2 class="comments-title">.*?</h2>\s*<ol class="comment-list">.*?'
                              r'</ol><!-- \.comment-list -->', "", page, count=1, flags=re.S)
            else:
                label = "One thought" if count == 1 else f"{count} thoughts"
                page = re.sub(r'(<h2 class="comments-title">)(?:One thought|\d+ thoughts)( on )',
                              rf"\g<1>{label}\g<2>", page, count=1)
        for cid in ids:
            if f'id="comment-{cid}"' in page:
                raise SystemExit(f"{rel}: comment {cid} still present")
        if write(rel, page):
            changed.append(rel)
    return changed


def main():
    os.chdir(ROOT)
    print("ads.txt:", "written" if fix_ads_txt() else "unchanged")
    print("privacy policy:", "updated" if fix_privacy() else "unchanged")
    print("contact page:", "updated" if fix_contact() else "unchanged")
    print("page-sitemap.xml:", "updated" if bump_sitemap(
        ["https://sqltips.in/privacy-policy-2/", "https://sqltips.in/contact-us/"]) else "unchanged")
    changed = fix_comments()
    print("spam comments removed from:", len(changed), "posts")
    for rel in changed:
        print("  ", rel)


if __name__ == "__main__":
    sys.exit(main())
