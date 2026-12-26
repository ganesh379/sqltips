#!/usr/bin/env python3
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(ROOT, "index.html")

with open(INDEX_PATH, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Zero-FOUC theme script before </head>
theme_script = """<script>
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

if "sqltips-theme" not in html:
    html = html.replace("</head>", f"{theme_script}\n</head>")

# 2. Modern SVG logo in header
old_logo_pattern = r'<div class="site-logo">.*?</div>'
new_logo = """<div class="site-logo">
					<a href="/" rel="home" class="sqltips-brand-logo">
						<svg class="sqltips-brand-icon" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
							<defs>
								<linearGradient id="stLogoGradMain" x1="0%" y1="0%" x2="100%" y2="100%">
									<stop offset="0%" stop-color="#2563EB"/>
									<stop offset="100%" stop-color="#06B6D4"/>
								</linearGradient>
							</defs>
							<ellipse cx="18" cy="8" rx="14" ry="5" fill="url(#stLogoGradMain)" opacity="0.95"/>
							<path d="M4 8v7c0 2.76 6.27 5 14 5s14-2.24 14-5V8" stroke="url(#stLogoGradMain)" stroke-width="2.5" fill="none"/>
							<path d="M4 15v7c0 2.76 6.27 5 14 5s14-2.24 14-5v-7" stroke="url(#stLogoGradMain)" stroke-width="2.5" fill="none"/>
							<ellipse cx="18" cy="15" rx="14" ry="5" stroke="url(#stLogoGradMain)" stroke-width="0.5" fill="none" opacity="0.3"/>
							<ellipse cx="18" cy="22" rx="14" ry="5" stroke="url(#stLogoGradMain)" stroke-width="0.5" fill="none" opacity="0.3"/>
						</svg>
						<span class="sqltips-brand-text">SQL<span class="tips">Tips</span><span class="domain">.in</span></span>
					</a>
				</div>"""

html = re.sub(old_logo_pattern, new_logo, html, flags=re.DOTALL)

# 3. Header actions (Search trigger + Theme switch) inside .inside-header
header_actions = """<div class="st-header-actions">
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

if "st-header-actions" not in html:
    html = html.replace('</nav>\n					</div>\n		</header>', f'</nav>\n					{header_actions}\n					</div>\n		</header>')

# 4. Replace .entry-content content with modern sections A-F
new_entry_content = """<div class="entry-content" itemprop="text">

<!-- SECTION A: HERO -->
<div class="sqltips-hero">
  <div class="sqltips-hero-container">
    <div class="sqltips-hero-content">
      <div class="sqltips-hero-badge">Technical Publication &bull; Updated for 2026</div>
      <h1>Practical SQL. <span class="hero-accent">Better Queries.</span> Smarter Databases.</h1>
      <p class="hero-desc">Explore practical SQL tutorials, PostgreSQL and Oracle guides, database administration tips, performance optimization, and real-world troubleshooting.</p>
      
      <div class="sqltips-hero-search">
        <svg class="sqltips-hero-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="text" class="sqltips-hero-search-input" placeholder="Search 23+ tutorials, PostgreSQL, Oracle, query patterns..." readonly>
        <button type="button" class="sqltips-hero-search-btn">Search</button>
      </div>

      <div class="sqltips-hero-actions">
        <a href="#topics" class="sqltips-btn primary">Explore Tutorials</a>
        <a href="#latest" class="sqltips-btn secondary">Browse Latest Articles</a>
      </div>

      <div class="sqltips-hero-stats">
        <span class="sqltips-hero-stat"><strong>23</strong> In-depth Guides</span>
        <span class="sqltips-hero-stat"><strong>4</strong> Core Disciplines</span>
        <span class="sqltips-hero-stat"><strong>100%</strong> Free &amp; Open Access</span>
      </div>
    </div>

    <div class="sqltips-hero-visual">
      <div class="sqltips-editor-preview">
        <div class="sqltips-editor-header">
          <div class="sqltips-editor-dots">
            <span class="sqltips-editor-dot red"></span>
            <span class="sqltips-editor-dot yellow"></span>
            <span class="sqltips-editor-dot green"></span>
          </div>
          <span class="sqltips-editor-tab">query_optimization.sql</span>
        </div>
        <pre class="sqltips-editor-code"><code><span class="st-tok-comment">-- Top 3 customer orders with window functions</span>
<span class="st-tok-kw">WITH</span> RankedOrders <span class="st-tok-kw">AS</span> (
  <span class="st-tok-kw">SELECT</span>
    customer_id, order_date, total_amount,
    <span class="st-tok-fn">ROW_NUMBER</span>() <span class="st-tok-kw">OVER</span> (
      <span class="st-tok-kw">PARTITION BY</span> customer_id
      <span class="st-tok-kw">ORDER BY</span> order_date <span class="st-tok-kw">DESC</span>
    ) <span class="st-tok-kw">AS</span> order_rank
  <span class="st-tok-kw">FROM</span> customer_orders
  <span class="st-tok-kw">WHERE</span> status = <span class="st-tok-str">'COMPLETED'</span>
)
<span class="st-tok-kw">SELECT</span> customer_id, order_date, total_amount
<span class="st-tok-kw">FROM</span> RankedOrders
<span class="st-tok-kw">WHERE</span> order_rank &lt;= <span class="st-tok-num">3</span>;</code></pre>
      </div>
    </div>
  </div>
</div>

<!-- SECTION B: EXPLORE TOPICS -->
<section id="topics" style="margin-bottom: 56px;">
  <div class="st-section-header">
    <div class="st-section-title-wrap">
      <span class="st-section-kicker">Curated Tracks</span>
      <h2 class="st-section-title">Explore Core Database Disciplines</h2>
    </div>
  </div>

  <div class="sqltips-topics-grid">
    <a href="/sql-2/" class="sqltips-topic-card">
      <div class="sqltips-topic-icon-wrap">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
      </div>
      <h3 class="sqltips-topic-title">SQL Fundamentals &amp; Analytics</h3>
      <p class="sqltips-topic-desc">Window functions, normalization, grouping sets, CTEs, pivot tables, and analytical SQL queries.</p>
      <div class="sqltips-topic-meta"><span>8 Tutorials</span> <span>Explore &rarr;</span></div>
    </a>

    <a href="/postgresql/" class="sqltips-topic-card">
      <div class="sqltips-topic-icon-wrap">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg>
      </div>
      <h3 class="sqltips-topic-title">PostgreSQL Architecture &amp; Tuning</h3>
      <p class="sqltips-topic-desc">Memory architecture, shared buffers, WAL, vacuuming, connection pooling, and performance scaling.</p>
      <div class="sqltips-topic-meta"><span>Deep Dive Guide</span> <span>Explore &rarr;</span></div>
    </a>

    <a href="/plsql-2/" class="sqltips-topic-card">
      <div class="sqltips-topic-icon-wrap">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
      </div>
      <h3 class="sqltips-topic-title">Oracle Database &amp; PL/SQL</h3>
      <p class="sqltips-topic-desc">Stored procedures, compound triggers, forward/backward cursor navigation, and DB architecture.</p>
      <div class="sqltips-topic-meta"><span>4 Guides</span> <span>Explore &rarr;</span></div>
    </a>

    <a href="/posts/interview-questions/query-optimization-in-sql-best-practices-and-examples/" class="sqltips-topic-card">
      <div class="sqltips-topic-icon-wrap">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
      </div>
      <h3 class="sqltips-topic-title">Query Optimization &amp; Indexes</h3>
      <p class="sqltips-topic-desc">B-tree indexes, execution plans, join algorithms, reducing I/O bottlenecks, and query tuning.</p>
      <div class="sqltips-topic-meta"><span>Best Practices</span> <span>Read Guide &rarr;</span></div>
    </a>

    <a href="/interview-questions/" class="sqltips-topic-card">
      <div class="sqltips-topic-icon-wrap">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
      </div>
      <h3 class="sqltips-topic-title">Technical Interview Questions</h3>
      <p class="sqltips-topic-desc">Tricky interview queries, cursor concepts, mutating table errors, and senior DBA questions.</p>
      <div class="sqltips-topic-meta"><span>10 In-depth Sets</span> <span>Explore &rarr;</span></div>
    </a>

    <a href="/posts/sql/top-10-common-oracle-errors-and-proven-ways-to-fix-them/" class="sqltips-topic-card">
      <div class="sqltips-topic-icon-wrap">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
      </div>
      <h3 class="sqltips-topic-title">Troubleshooting &amp; Error Handling</h3>
      <p class="sqltips-topic-desc">ORA error resolution, concurrency deadlocks, transaction rollbacks, and schema integrity.</p>
      <div class="sqltips-topic-meta"><span>Troubleshooting</span> <span>Read Guide &rarr;</span></div>
    </a>
  </div>
</section>

<!-- SECTION C: FEATURED ARTICLES -->
<section style="margin-bottom: 56px;">
  <div class="st-section-header">
    <div class="st-section-title-wrap">
      <span class="st-section-kicker">Editorial Selection</span>
      <h2 class="st-section-title">Featured Deep Dives</h2>
    </div>
  </div>

  <div class="sqltips-articles-grid">
    <a href="/posts/postgresql/mastering-postgresql-architecture-6-powerful-steps-to-optimize-performance-scalability/" class="st-article-card">
      <div class="st-card-media">
        <img loading="lazy" decoding="async" src="/wp-content/uploads/2025/04/PostgreSQL-Architecture-Explained-Optimize-Performance-Scalability.png" alt="PostgreSQL Architecture Explained">
      </div>
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">PostgreSQL</span>
          <span class="st-card-readtime">8 min read</span>
        </div>
        <h3 class="st-card-title">Mastering PostgreSQL Architecture: 6 Powerful Steps to Optimize Performance &amp; Scalability</h3>
        <p class="st-card-excerpt">Comprehensive breakdown of PostgreSQL internals, memory buffer pools, background writer processes, WAL logs, and scaling techniques.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>16/04/2025</span>
        </div>
      </div>
    </a>

    <a href="/posts/interview-questions/mastering-oracle-sql-joins-the-ultimate-guide-to-data-retrieval-and-performance/" class="st-article-card">
      <div class="st-card-media">
        <img loading="lazy" decoding="async" src="/wp-content/uploads/2026/02/unnamed-3-scaled.png" alt="Oracle SQL Joins Guide">
      </div>
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">SQL &amp; Oracle</span>
          <span class="st-card-readtime">5 min read</span>
        </div>
        <h3 class="st-card-title">Mastering Oracle SQL Joins: The Ultimate Guide to Data Retrieval and Performance</h3>
        <p class="st-card-excerpt">Equi joins, non-equi joins, self joins, hash joins, and nested loop performance considerations with practical database examples.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>26/02/2026</span>
        </div>
      </div>
    </a>

    <a href="/posts/sql/mastering-sql-window-functions-types-and-uses-with-examples/" class="st-article-card">
      <div class="st-card-media">
        <img loading="lazy" decoding="async" src="/wp-content/uploads/2024/10/sql-window-functions.png" alt="SQL Window Functions">
      </div>
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">SQL Analytics</span>
          <span class="st-card-readtime">4 min read</span>
        </div>
        <h3 class="st-card-title">Mastering SQL Window Functions: Types, Uses, and Real-World Examples</h3>
        <p class="st-card-excerpt">Understand ROW_NUMBER, RANK, DENSE_RANK, NTILE, LAG, LEAD, and cumulative aggregates without collapsing row details.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>02/10/2024</span>
        </div>
      </div>
    </a>
  </div>
</section>

<!-- SECTION D: LATEST TUTORIALS -->
<section id="latest" style="margin-bottom: 56px;">
  <div class="st-section-header">
    <div class="st-section-title-wrap">
      <span class="st-section-kicker">Recent Publications</span>
      <h2 class="st-section-title">Latest Technical Articles</h2>
    </div>
    <a href="/sql-2/" class="st-section-link">View all 23 articles &rarr;</a>
  </div>

  <div class="sqltips-articles-grid">
    <a href="/posts/interview-questions/tricky-sql-queries-for-interview-preparation/" class="st-article-card">
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">Interview Prep</span>
          <span class="st-card-readtime">6 min read</span>
        </div>
        <h3 class="st-card-title">Tricky SQL Queries for Interview Preparation</h3>
        <p class="st-card-excerpt">Tackle tough interview problems: finding Nth highest salary, detecting consecutive logins, rolling averages, and self-join challenges.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>01/10/2024</span>
        </div>
      </div>
    </a>

    <a href="/posts/sql/sql-query-design-patterns-writing-efficient-queries/" class="st-article-card">
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">SQL Design</span>
          <span class="st-card-readtime">5 min read</span>
        </div>
        <h3 class="st-card-title">SQL Query Design Patterns: Writing Efficient Queries</h3>
        <p class="st-card-excerpt">Learn modular CTE patterns, avoiding correlated subqueries in large datasets, and indexing strategies for high throughput.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>22/10/2024</span>
        </div>
      </div>
    </a>

    <a href="/posts/plsql/understanding-oracle-triggers-a-comprehensive-guide-with-examples/" class="st-article-card">
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">PL/SQL</span>
          <span class="st-card-readtime">5 min read</span>
        </div>
        <h3 class="st-card-title">Understanding Oracle Triggers: A Comprehensive Guide with Examples</h3>
        <p class="st-card-excerpt">Before, After, and Instead Of triggers, row-level vs statement-level triggers, audit logging, and avoiding mutating table pitfalls.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>29/10/2024</span>
        </div>
      </div>
    </a>

    <a href="/posts/sql/top-10-sql-window-function-queries/" class="st-article-card">
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">SQL Analytics</span>
          <span class="st-card-readtime">5 min read</span>
        </div>
        <h3 class="st-card-title">Top 10 SQL Window Function Queries Every Developer Should Know</h3>
        <p class="st-card-excerpt">Real production queries using running totals, moving averages, year-over-year growth, and percentile rankings.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>02/10/2024</span>
        </div>
      </div>
    </a>

    <a href="/posts/plsql/forward-and-backward-navigation-in-oracle-pl-sql-expert-examples/" class="st-article-card">
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">PL/SQL</span>
          <span class="st-card-readtime">5 min read</span>
        </div>
        <h3 class="st-card-title">Forward and Backward Navigation in Oracle PL/SQL: Expert Examples</h3>
        <p class="st-card-excerpt">Master cursor navigation, scrollable cursors, collection traversal, and bi-directional result set manipulation in Oracle PL/SQL.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>15/10/2024</span>
        </div>
      </div>
    </a>

    <a href="/posts/sql/how-to-use-pivot-in-sql-easy-to-follow-examples-and-tips/" class="st-article-card">
      <div class="st-card-body">
        <div class="st-card-meta-top">
          <span class="st-card-category">SQL Tutorials</span>
          <span class="st-card-readtime">4 min read</span>
        </div>
        <h3 class="st-card-title">How to Use PIVOT in SQL: Easy-to-Follow Examples and Tips</h3>
        <p class="st-card-excerpt">Transform rows into columns effortlessly in Oracle, SQL Server, and PostgreSQL using native PIVOT syntax and conditional aggregation.</p>
        <div class="st-card-footer">
          <span class="st-card-author">PT Ganesh</span>
          <span>08/10/2024</span>
        </div>
      </div>
    </a>
  </div>
</section>

<!-- SECTION E: ESSENTIAL GUIDES -->
<section style="margin-bottom: 56px;">
  <div class="st-section-header">
    <div class="st-section-title-wrap">
      <span class="st-section-kicker">Core Knowledge</span>
      <h2 class="st-section-title">Essential Guides</h2>
    </div>
  </div>

  <div class="sqltips-topics-grid" style="grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));">
    <a href="/posts/sql/mastering-normalization-in-sql-explained-with-powerful-examples/" class="sqltips-topic-card">
      <span class="st-card-category" style="align-self: flex-start; margin-bottom: 12px;">Database Architecture</span>
      <h3 class="sqltips-topic-title" style="font-size: 1rem;">Mastering Normalization in SQL: 1NF to BCNF</h3>
      <p class="sqltips-topic-desc">Eliminate data redundancy and anomaly risks through step-by-step database normalization.</p>
      <div class="sqltips-topic-meta"><span>Read Guide &rarr;</span></div>
    </a>

    <a href="/posts/sql/difference-between-sql-and-plsql/" class="sqltips-topic-card">
      <span class="st-card-category" style="align-self: flex-start; margin-bottom: 12px;">Fundamentals</span>
      <h3 class="sqltips-topic-title" style="font-size: 1rem;">Difference Between SQL and PL/SQL Explained</h3>
      <p class="sqltips-topic-desc">Declarative vs procedural database development: performance, compilation, and use cases.</p>
      <div class="sqltips-topic-meta"><span>Read Guide &rarr;</span></div>
    </a>

    <a href="/posts/interview-questions/what-is-cursor-in-sql-types-examples-benefits/" class="sqltips-topic-card">
      <span class="st-card-category" style="align-self: flex-start; margin-bottom: 12px;">Cursors &amp; Loops</span>
      <h3 class="sqltips-topic-title" style="font-size: 1rem;">What is a Cursor in SQL: Types, Examples &amp; Benefits</h3>
      <p class="sqltips-topic-desc">Implicit vs explicit cursors, cursor lifecycle, and best practices for bulk operations.</p>
      <div class="sqltips-topic-meta"><span>Read Guide &rarr;</span></div>
    </a>

    <a href="/posts/sql/top-10-common-oracle-errors-and-proven-ways-to-fix-them/" class="sqltips-topic-card">
      <span class="st-card-category" style="align-self: flex-start; margin-bottom: 12px;">Troubleshooting</span>
      <h3 class="sqltips-topic-title" style="font-size: 1rem;">Top 10 Common Oracle Errors &amp; Fixes</h3>
      <p class="sqltips-topic-desc">Proven diagnostic steps to resolve ORA-00942, ORA-00001, ORA-04091 mutating table errors.</p>
      <div class="sqltips-topic-meta"><span>Read Guide &rarr;</span></div>
    </a>
  </div>
</section>

<!-- SECTION F: NEWSLETTER -->
<section style="margin-bottom: 48px;">
  <div style="background: var(--st-bg-surface); border: 1px solid var(--st-border); border-radius: var(--st-radius); padding: 40px 32px; text-align: center; max-width: 680px; margin: 0 auto;">
    <span class="st-section-kicker">Stay Sharp</span>
    <h3 style="font-size: 1.5rem; font-weight: 800; color: var(--st-text); margin: 6px 0 10px;">Get Weekly Database Engineering Insights</h3>
    <p style="color: var(--st-text-2); font-size: 0.9375rem; margin-bottom: 24px;">Practical SQL patterns, PostgreSQL performance tips, and database interview problems delivered straight to your inbox.</p>
    <form id="newsletter-form" onsubmit="event.preventDefault(); var btn=document.getElementById('nl-btn'); var msg=document.getElementById('nl-msg'); btn.textContent='Subscribed!'; btn.style.background='#10B981'; msg.style.display='block'; localStorage.setItem('sqltips_subscribed', 'true');" style="display: flex; gap: 10px; max-width: 440px; margin: 0 auto; flex-wrap: wrap;">
      <input type="email" required placeholder="Enter your email address" style="flex: 1; min-width: 220px; height: 46px; padding: 0 16px; border: 1px solid var(--st-border); border-radius: var(--st-radius-sm); background: var(--st-card); color: var(--st-text); font-family: inherit;">
      <button id="nl-btn" type="submit" class="sqltips-btn primary" style="height: 46px; border: none;">Subscribe</button>
    </form>
    <div id="nl-msg" style="display: none; margin-top: 14px; font-size: 0.8125rem; color: #10B981; font-weight: 600;">&check; Thank you for subscribing! You will receive our next publication.</div>
  </div>
</section>

</div>"""

entry_content_pattern = r'<div class="entry-content" itemprop="text">.*?</div>\s*</div>\s*</article>'
replacement = f"{new_entry_content}\n\t\t\t</div>\n</article>"
html = re.sub(entry_content_pattern, replacement, html, flags=re.DOTALL)

with open(INDEX_PATH, "w", encoding="utf-8") as f:
    f.write(html)

print("Homepage updated successfully.")
