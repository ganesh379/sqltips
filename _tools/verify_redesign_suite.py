import os
import sys
import json
import urllib.request
import urllib.error
import re
from pathlib import Path

BASE_DIR = Path(r"d:\github apps\sqltips")
SERVER_URL = "http://localhost:3000"

def log(msg, status="INFO"):
    colors = {
        "INFO": "\033[94m[INFO]\033[0m",
        "PASS": "\033[92m[PASS]\033[0m",
        "WARN": "\033[93m[WARN]\033[0m",
        "FAIL": "\033[91m[FAIL]\033[0m"
    }
    print(f"{colors.get(status, '[INFO]')} {msg}")

def test_http_endpoint(path, expected_status=200):
    url = f"{SERVER_URL}/{path.lstrip('/')}"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "SQLTipsValidator/1.0"}
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            return response.status, response.read().decode("utf-8", errors="ignore")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:
        return 0, str(e)

def main():
    print("=" * 70)
    print("SQLTIPS.IN REDESIGN AUTOMATED VERIFICATION SUITE")
    print("=" * 70)
    
    total_checks = 0
    passed_checks = 0
    failed_checks = 0
    warnings = 0

    # 1. Verify Assets
    log("Verifying core assets...", "INFO")
    assets = [
        "sqltips-redesign.css",
        "sqltips-enhance.js",
        "search-index.json",
        "favicon.svg",
        "robots.txt",
        "sitemap_index.xml",
        "post-sitemap.xml",
        "category-sitemap.xml",
        "page-sitemap.xml",
    ]
    for asset in assets:
        total_checks += 1
        status, body = test_http_endpoint(asset)
        if status == 200 and len(body) > 0:
            log(f"Asset accessible: {asset} (status: 200, size: {len(body):,} bytes)", "PASS")
            passed_checks += 1
        else:
            log(f"Asset failed: {asset} (status: {status})", "FAIL")
            failed_checks += 1

    # 2. Verify Search Index integrity
    total_checks += 1
    status, body = test_http_endpoint("search-index.json")
    try:
        data = json.loads(body)
        if isinstance(data, list) and len(data) == 23:
            log(f"Search index has all {len(data)} published posts with valid JSON structure", "PASS")
            passed_checks += 1
        else:
            log(f"Search index invalid count: {len(data) if isinstance(data, list) else 'not a list'}", "FAIL")
            failed_checks += 1
    except Exception as e:
        log(f"Search index parsing failed: {e}", "FAIL")
        failed_checks += 1

    # 3. Find and verify all HTML files on server
    html_files = list(BASE_DIR.glob("**/index.html"))
    html_files.append(BASE_DIR / "404.html")
    # exclude templates and backups
    html_files = [f for f in html_files if "_templates" not in f.parts and not f.name.endswith(".bak")]

    log(f"Verifying {len(html_files)} live HTML pages via HTTP server...", "INFO")

    post_count = 0
    category_count = 0

    for file_path in html_files:
        rel_path = file_path.relative_to(BASE_DIR).as_posix()
        if rel_path == "index.html":
            url_path = "/"
        elif rel_path == "404.html":
            url_path = "/404.html"
        else:
            # e.g., category/sql/index.html -> /category/sql/
            url_path = "/" + rel_path[:-10] + "/"

        total_checks += 1
        status, html = test_http_endpoint(url_path)
        if status != 200:
            log(f"Failed to fetch {url_path}: HTTP {status}", "FAIL")
            failed_checks += 1
            continue
        
        passed_checks += 1

        # Check essential criteria for every page
        is_post = "posts/" in rel_path
        if is_post:
            post_count += 1
        elif "category/" in rel_path or rel_path.endswith("-2/index.html"):
            category_count += 1

        # Check required tags
        errors = []
        if "<title>" not in html:
            errors.append("Missing <title>")
        if '<meta name="viewport"' not in html:
            errors.append("Missing viewport")
        if 'rel="canonical"' not in html:
            errors.append("Missing canonical")
        if "sqltips-redesign.css?v=8" not in html:
            errors.append("Missing redesign CSS v=8")
        if "sqltips-enhance.js?v=8" not in html:
            errors.append("Missing enhance JS v=8")
        if "sqltips-brand-logo" not in html:
            errors.append("Missing brand logo")
        if "st-theme-toggle" not in html:
            errors.append("Missing theme toggle")
        if "st-search-trigger" not in html:
            errors.append("Missing search trigger")
        if "sqltips-theme" not in html:
            errors.append("Missing inline theme init script")

        total_checks += 1
        if errors:
            log(f"{url_path}: Errors: {', '.join(errors)}", "FAIL")
            failed_checks += 1
        else:
            passed_checks += 1

    log(f"Pages verified: {len(html_files)} total ({post_count} posts, {category_count} categories/archives)", "PASS")

    # 4. Check Google Analytics & Verification Retention
    log("Verifying third-party analytics and verification tags retention...", "INFO")
    sample_pages = ["/", "/category/sql/", "/posts/postgresql/mastering-postgresql-architecture-6-powerful-steps-to-optimize-performance-scalability/"]
    for sp in sample_pages:
        total_checks += 1
        _, html = test_http_endpoint(sp)
        preserved = []
        if "GT-MQRT4NL5" in html:
            preserved.append("Google Analytics (GT-MQRT4NL5)")
        if "IFvmOD7md9QJtkKtEi8NNRL1xJREUGj2F4hslZ0O2_U" in html:
            preserved.append("Search Console Verification")
        if "ca-pub-7491448216620938" in html:
            preserved.append("Google AdSense (ca-pub-7491448216620938)")

        if len(preserved) >= 2:
            log(f"{sp}: Preserved integrations: {', '.join(preserved)}", "PASS")
            passed_checks += 1
        else:
            log(f"{sp}: Missing some legacy integrations: {preserved}", "WARN")
            warnings += 1

    # 5. Check CSS Tokens & Accessibility
    log("Auditing sqltips-redesign.css rules...", "INFO")
    css_content = (BASE_DIR / "sqltips-redesign.css").read_text(encoding="utf-8")
    
    tokens = [
        "--st-bg", "--st-text", "--st-accent", "--st-border", "--st-card",
        "--st-code-bg", "--st-code-header", "--st-reading-width"
    ]
    total_checks += 1
    if all(tok in css_content for tok in tokens):
        log("All specified design system tokens present in CSS", "PASS")
        passed_checks += 1
    else:
        log("Missing some CSS design system tokens", "FAIL")
        failed_checks += 1

    total_checks += 1
    if "prefers-reduced-motion" in css_content:
        log("prefers-reduced-motion accessibility media query verified", "PASS")
        passed_checks += 1
    else:
        log("Missing prefers-reduced-motion in CSS", "FAIL")
        failed_checks += 1

    total_checks += 1
    if "JetBrains Mono" in css_content and "Inter" in css_content:
        log("Modern typography fonts (Inter & JetBrains Mono) defined", "PASS")
        passed_checks += 1
    else:
        log("Typography definition check failed", "FAIL")
        failed_checks += 1

    # Summary
    print("=" * 70)
    print(f"VERIFICATION SUMMARY: {passed_checks}/{total_checks} checks passed.")
    if warnings:
        print(f"Warnings: {warnings}")
    if failed_checks == 0:
        print("\033[92mALL TESTS PASSED WITH 0 FAILURES!\033[0m")
    else:
        print(f"\033[91m{failed_checks} CHECKS FAILED!\033[0m")
    print("=" * 70)

    return 0 if failed_checks == 0 else 1

if __name__ == "__main__":
    sys.exit(main())
