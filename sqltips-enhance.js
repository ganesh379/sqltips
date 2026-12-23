/* ==========================================================================
   SQLTips.in — Interactive Enhancement Layer
   Search Modal, Category Filtering, Bookmarks, Code Copy, Reading Progress
   ========================================================================== */

(function () {
  'use strict';

  // Articles index for instant client-side search
  let searchArticles = [];
  const SAVE_KEY = 'sqltips-saved-v1';

  function getSavedPosts() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function setSavedPosts(obj) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  // 1. Reading Progress Bar
  function initReadingProgress() {
    let progressBar = document.getElementById('reading-progress');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.id = 'reading-progress';
      document.body.prepend(progressBar);
    }

    window.addEventListener('scroll', function () {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
        progressBar.style.width = pct + '%';
      }
    }, { passive: true });
  }

  // 2. Bookmarks / Save for later
  function initBookmarks() {
    const saved = getSavedPosts();

    document.querySelectorAll('.bookmark-btn').forEach(btn => {
      const id = btn.getAttribute('data-id') || btn.closest('.post-card')?.getAttribute('data-slug');
      if (!id) return;

      if (saved[id]) {
        btn.classList.add('saved');
        btn.setAttribute('aria-pressed', 'true');
        btn.setAttribute('aria-label', 'Remove from saved');
        const icon = btn.querySelector('svg');
        if (icon) icon.setAttribute('fill', 'currentColor');
      }

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const currentSaved = getSavedPosts();
        currentSaved[id] = !currentSaved[id];
        setSavedPosts(currentSaved);

        const isSaved = !!currentSaved[id];
        btn.classList.toggle('saved', isSaved);
        btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
        btn.setAttribute('aria-label', isSaved ? 'Remove from saved' : 'Save for later');
        const icon = btn.querySelector('svg');
        if (icon) icon.setAttribute('fill', isSaved ? 'currentColor' : 'none');
      });
    });
  }

  // 3. Category Filter Chips (Homepage)
  function initCategoryFilters() {
    const chips = document.querySelectorAll('.filter-chips .chip-btn');
    const cards = document.querySelectorAll('.posts-grid .post-card');
    if (!chips.length || !cards.length) return;

    chips.forEach(chip => {
      chip.addEventListener('click', function () {
        chips.forEach(c => c.classList.remove('active'));
        this.classList.add('active');

        const cat = this.getAttribute('data-filter') || 'all';

        cards.forEach(card => {
          const cardCat = card.getAttribute('data-category');
          if (cat === 'all' || cardCat === cat) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 4. Code Blocks with Header Dots and Copy Button
  function initCodeBlocks() {
    document.querySelectorAll('pre.wp-block-code, pre.wp-block-preformatted, .article-code-block pre').forEach(pre => {
      // Check if already enhanced
      if (pre.closest('.code-block-wrapper')) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'article-code-block code-block-wrapper';

      const header = document.createElement('div');
      header.className = 'code-header';
      header.innerHTML = `
        <div class="code-dots">
          <span></span><span></span><span></span>${pre.dataset.lang ? `<span class="code-lang">${pre.dataset.lang.replace(/[^\w\/ .+-]/g, '')}</span>` : ''}
        </div>
        <button class="copy-code-btn" type="button" aria-label="Copy code">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          <span>Copy</span>
        </button>
      `;

      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);

      const copyBtn = header.querySelector('.copy-code-btn');
      copyBtn.addEventListener('click', async function () {
        const codeText = pre.querySelector('code')?.innerText || pre.innerText;
        try {
          await navigator.clipboard.writeText(codeText.trim());
          copyBtn.querySelector('span').textContent = 'Copied!';
          copyBtn.style.background = 'var(--color-accent-2-400)';
          copyBtn.style.color = 'var(--color-accent-2-900)';
          setTimeout(() => {
            copyBtn.querySelector('span').textContent = 'Copy';
            copyBtn.style.background = '';
            copyBtn.style.color = '';
          }, 1600);
        } catch (err) {
          console.error('Failed to copy code:', err);
        }
      });
    });
  }

  // 5. Search Modal (Ctrl+K)
  function initSearchModal() {
    const modal = document.getElementById('searchModal');
    if (!modal) return;

    const input = modal.querySelector('input[type="text"]');
    const resultsContainer = modal.querySelector('.search-results-list');
    const closeBtn = modal.querySelector('.search-close-btn');
    let selectedIndex = 0;

    function openModal() {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => input && input.focus(), 50);
      renderResults(input ? input.value : '');
    }

    function closeModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (input) input.value = '';
    }

    // Open triggers
    document.querySelectorAll('.open-search-trigger, .header-search-btn, .st-search-trigger, [data-action="search"]').forEach(btn => {
      btn.addEventListener('click', openModal);
    });

    // The exported WordPress search forms submit to /?s=, which a static host
    // can't answer; run the query in this modal instead.
    document.querySelectorAll('form[role="search"], form.wp-block-search').forEach(form => {
      form.addEventListener('submit', function (e) {
        const field = form.querySelector('input[name="s"], input[type="search"]');
        if (!field || !input) return;
        e.preventDefault();
        input.value = field.value;
        openModal();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    // Keyboard shortcuts: Ctrl+K / Cmd+K / Esc
    window.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        modal.classList.contains('open') ? closeModal() : openModal();
      } else if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });

    // Load search index
    fetch('/search-index.json')
      .then(r => r.json())
      .then(data => {
        searchArticles = data;
      })
      .catch(() => {
        // Fallback: extract from DOM
        searchArticles = Array.from(document.querySelectorAll('.post-card')).map(c => ({
          title: c.querySelector('.post-card-title')?.innerText || '',
          url: c.querySelector('a')?.getAttribute('href') || '',
          category: c.getAttribute('data-category') || '',
          img: c.querySelector('img')?.getAttribute('src') || ''
        }));
      });

    const escapeHTML = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const track = (name, params) => { if (typeof window.gtag === 'function') window.gtag('event', name, params); };
    let trackTimer = null;

    // Weighted match: title > headings/tags > description > body keywords.
    // Every query word must match somewhere; the best-scoring articles come first.
    function scoreArticle(item, words) {
      const fields = [
        [(item.title || '').toLowerCase(), 10],
        [((item.headings || []).join(' ') + ' ' + (item.tags || []).join(' ')).toLowerCase(), 5],
        [((item.categoryLabel || '') + ' ' + (item.category || '')).toLowerCase(), 4],
        [(item.desc || '').toLowerCase(), 3],
        [(item.keywords || '').toLowerCase(), 1],
      ];
      let total = 0;
      for (const w of words) {
        let best = 0;
        for (const [text, weight] of fields) {
          if (text.includes(w)) best = Math.max(best, weight);
        }
        if (!best) return 0;
        total += best;
      }
      return total;
    }

    function renderResults(q) {
      if (!resultsContainer) return;
      const term = q.trim().toLowerCase();
      let matched = [];

      if (!term) {
        matched = searchArticles.slice(0, 6);
      } else {
        const words = term.split(/\s+/).filter(Boolean);
        matched = searchArticles
          .map(item => ({ item, score: scoreArticle(item, words) }))
          .filter(r => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .map(r => r.item)
          .slice(0, 12);

        clearTimeout(trackTimer);
        trackTimer = setTimeout(() => track('search', { search_term: term.slice(0, 60), results: matched.length }), 800);
      }

      if (!matched.length) {
        resultsContainer.innerHTML = `
          <div class="search-empty" role="status" style="padding: 24px; text-align: center; color: var(--color-neutral-700); font-weight: 600;">
            No guides match "${escapeHTML(term)}". Try "joins", "triggers", "cursor" or "PostgreSQL", or browse
            <a href="/category/sql/">SQL</a>, <a href="/category/plsql/">PL/SQL</a>,
            <a href="/category/postgresql/">PostgreSQL</a> and <a href="/category/interview-questions/">Interview Questions</a>.
          </div>
        `;
        return;
      }

      selectedIndex = 0;
      resultsContainer.setAttribute('role', 'listbox');
      resultsContainer.innerHTML = matched.map((item, i) => `
        <a href="${escapeHTML(item.url)}" class="search-item ${i === 0 ? 'selected' : ''}" data-idx="${i}" role="option" aria-selected="${i === 0}">
          ${item.img ? `<div class="search-item-thumb washed"><img src="${escapeHTML(item.img)}" alt="" loading="lazy" width="64" height="40"></div>` : ''}
          <div style="min-width: 0; flex: 1;">
            <span class="pill-badge ${escapeHTML(item.category || 'sql')}" style="font-size: 10.5px; padding: 2px 8px;">
              ${escapeHTML(item.categoryLabel || item.category || 'Guide')}
            </span>
            <div style="margin-top: 4px; font-weight: 700; font-size: 15px; line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${escapeHTML(item.title)}
            </div>
            ${item.desc ? `<div class="search-item-desc">${escapeHTML(item.desc)}</div>` : ''}
          </div>
        </a>
      `).join('');
    }

    if (resultsContainer) {
      resultsContainer.addEventListener('click', e => {
        const a = e.target.closest('.search-item');
        if (a) track('search_result_click', { link_url: a.getAttribute('href'), search_term: (input ? input.value : '').trim().slice(0, 60) });
      });
    }

    if (input) {
      input.addEventListener('input', function () {
        renderResults(this.value);
      });

      input.addEventListener('keydown', function (e) {
        const items = resultsContainer.querySelectorAll('.search-item');
        if (!items.length) return;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
          updateSelection(items);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selectedIndex = Math.max(selectedIndex - 1, 0);
          updateSelection(items);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const target = items[selectedIndex];
          if (target && target.href) {
            window.location.href = target.href;
          }
        }
      });
    }

    function updateSelection(items) {
      items.forEach((it, idx) => {
        it.classList.toggle('selected', idx === selectedIndex);
        it.setAttribute('aria-selected', idx === selectedIndex ? 'true' : 'false');
        if (idx === selectedIndex) {
          it.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    // Suggestions pills
    modal.querySelectorAll('.search-sug-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        if (input) {
          input.value = this.innerText.trim();
          renderResults(input.value);
          input.focus();
        }
      });
    });
  }

  
  
  // 6. Theme Toggle (Light / Dark)
  function initThemeToggle() {
    const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const savedTheme = localStorage.getItem('sqltips-theme') ||
      (darkQuery && darkQuery.matches ? 'dark' : 'light');

    document.documentElement.setAttribute('data-theme', savedTheme);

    // Follow the device theme live until the visitor picks one with the toggle
    if (darkQuery && darkQuery.addEventListener) {
      darkQuery.addEventListener('change', e => {
        if (localStorage.getItem('sqltips-theme')) return;
        document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
      });
    }

    function toggleTheme() {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('sqltips-theme', next);
    }

    document.querySelectorAll('.st-theme-toggle, .theme-toggle-btn, [data-action="theme"]').forEach(btn => {
      btn.removeEventListener('click', toggleTheme);
      btn.addEventListener('click', toggleTheme);
    });
  }

  // Ensure Mobile Bottom Navigation is present across all pages
  function ensureMobileBottomNav() {
    if (document.querySelector('.mobile-bottom-nav')) return;

    const nav = document.createElement('nav');
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile Navigation');

    const path = window.location.pathname;
    // Match whole path segments so /sql-queries-for-interview/ isn't treated as the SQL section
    const isIq = /\/interview-questions(\/|$)/.test(path);
    const isPg = !isIq && /\/postgresql(\/|$)/.test(path);
    const isPlsql = !isIq && /\/plsql(-2)?(\/|$)/.test(path);
    const isSql = !isIq && !isPg && !isPlsql && /\/sql(-2)?(\/|$)/.test(path);
    const isHome = path === '/' || path === '/index.html' || (!isSql && !isPlsql && !isPg && !isIq);

    nav.innerHTML = `
      <a href="/" class="${isHome ? 'active' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
        <span>Home</span>
      </a>
      <a href="/category/sql/" class="${isSql ? 'active' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
          <path d="M3 5V19A9 3 0 0 0 21 19V5"></path>
        </svg>
        <span>SQL</span>
      </a>
      <a href="/category/plsql/" class="${isPlsql ? 'active' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="16 18 22 12 16 6"></polyline>
          <polyline points="8 6 2 12 8 18"></polyline>
        </svg>
        <span>PL/SQL</span>
      </a>
      <a href="/category/postgresql/" class="${isPg ? 'active' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
        </svg>
        <span>Postgres</span>
      </a>
      <a href="/category/interview-questions/" class="${isIq ? 'active' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
        </svg>
        <span>Interview</span>
      </a>
    `;
    document.body.appendChild(nav);
  }

  // Ensure Search Modal is present across all pages
  function ensureSearchModal() {
    if (document.getElementById('searchModal')) return;

    const modal = document.createElement('div');
    modal.className = 'search-modal-backdrop';
    modal.id = 'searchModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Search guides');

    modal.innerHTML = `
      <div class="search-dialog">
        <div class="search-input-row">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-700)" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </svg>
          <input type="text" class="search-modal-input search-input" placeholder="Search SQL, PL/SQL &amp; PostgreSQL guides..." aria-label="Search query">
          <button class="search-close-btn" type="button">Esc</button>
        </div>
        <div style="padding: 4px 24px 6px; font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-neutral-700);">
          Quick suggestions
        </div>
        <div class="search-suggestions">
          <button class="search-sug-btn" type="button">joins</button>
          <button class="search-sug-btn" type="button">triggers</button>
          <button class="search-sug-btn" type="button">window functions</button>
          <button class="search-sug-btn" type="button">PostgreSQL</button>
          <button class="search-sug-btn" type="button">interview</button>
          <button class="search-sug-btn" type="button">pivot</button>
        </div>
        <div style="padding: 6px 24px 8px; font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-neutral-700);">
          Results
        </div>
        <div class="search-results-list"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  // Highlight currently viewed post in sidebar lists
  function highlightCurrentPost() {
    try {
      const currentPath = window.location.pathname.replace(/\/+$/, '');
      if (!currentPath || currentPath === '' || currentPath === '/index.html') return;
      const links = document.querySelectorAll('.sidebar .wp-block-latest-posts a, .sidebar .wp-block-latest-posts__list a');
      links.forEach(a => {
        const href = a.getAttribute('href');
        if (!href) return;
        const linkPath = href.replace(/\/+$/, '');
        if (linkPath === currentPath || (currentPath.length > 5 && (linkPath.endsWith(currentPath) || currentPath.endsWith(linkPath)))) {
          const li = a.closest('li');
          if (li) {
            li.classList.add('st-current-post');
            a.setAttribute('aria-current', 'page');
          }
        }
      });
    } catch (e) {
      console.warn('Error highlighting current post:', e);
    }
  }

  // Report clicks on the static "Related tutorials" block (no personal data)
  function initRelatedTracking() {
    document.querySelectorAll('.st-related a').forEach(a => {
      a.addEventListener('click', () => {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'related_article_click', { link_url: a.getAttribute('href') });
        }
      });
    });
  }

  // "12,480 readers so far" above the footer's bottom line. The number comes
  // from Google Analytics via /api/stats and is only fetched when the footer
  // comes near the screen, so it costs nothing for readers who never get there.
  function initReaders() {
    const anchor = document.querySelector('[data-st-readers]');
    if (!anchor || !window.fetch) return;
    // the badge is hidden until filled, so watch the footer it sits in
    const watched = anchor.closest('footer') || anchor.parentElement;
    let started = false;
    const load = () => {
      if (started) return;
      started = true;
      fetch('/api/stats', { credentials: 'omit' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          const n = d && Number(d.readers);
          if (!n || n < 1) return;
          anchor.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><span><strong></strong> readers so far</span>';
          anchor.querySelector('strong').textContent = n.toLocaleString('en-IN');
          anchor.hidden = false;
        })
        .catch(() => {});
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { io.disconnect(); load(); }
      }, { rootMargin: '800px 0px' });
      io.observe(watched);
    } else {
      setTimeout(load, 4000);
    }
  }

  // ---------------------------------------------------------------------
  // Premium polish. Everything below only moves things with opacity and
  // transform (no layout shifts) and stays still for readers who ask their
  // device for reduced motion.
  // ---------------------------------------------------------------------
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fast "back to top": about 0.3 s whatever the page length (the old
  // WordPress button crawled up long articles), with a ring showing progress.
  function initBackToTop() {
    if (document.querySelector('.st-totop')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'st-totop';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg class="st-totop-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="st-totop-bar" cx="24" cy="24" r="21"/></svg>' +
      '<svg class="st-totop-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(btn);
    const bar = btn.querySelector('.st-totop-bar');
    const LEN = 2 * Math.PI * 21;
    bar.style.strokeDasharray = LEN;
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = window.scrollY;
      btn.classList.toggle('is-visible', y > 480);
      bar.style.strokeDashoffset = LEN * (1 - (max > 0 ? Math.min(1, y / max) : 0));
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    btn.addEventListener('click', () => {
      const root = document.documentElement;
      const start = window.scrollY;
      if (reduceMotion || start < 2) { root.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); root.style.scrollBehavior = ''; return; }
      const duration = Math.min(420, 220 + start / 40);       // short page ~0.25 s, long ~0.4 s
      const t0 = performance.now();
      root.style.scrollBehavior = 'auto';                    // the site's smooth scrolling would slow it down
      const step = now => {
        const t = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        window.scrollTo(0, Math.round(start * (1 - ease)));
        if (t < 1) requestAnimationFrame(step);
        else { root.style.scrollBehavior = ''; const skip = document.querySelector('.st-header a, a'); if (skip) skip.focus({ preventScroll: true }); }
      };
      requestAnimationFrame(step);
    });
  }

  // Header turns a little more solid once the page is scrolled
  function initHeaderScroll() {
    const header = document.querySelector('.st-header');
    if (!header) return;
    let last = null;
    const update = () => {
      const scrolled = window.scrollY > 8;
      if (scrolled !== last) { header.classList.toggle('is-scrolled', scrolled); last = scrolled; }
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Cards and sections fade up as they come into view. Only elements below
  // the fold at load are touched, so nothing visible on arrival is hidden.
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const items = [...document.querySelectorAll('.post-card, .topic-card, .st-related li, .st-related-card, .archive article, .st-footer-card, .section-title')];
    const fold = innerHeight;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    let row = 0, lastTop = null;
    items.forEach(el => {
      const top = el.getBoundingClientRect().top;
      if (top < fold) return;                                // already on screen: leave it alone
      if (lastTop !== null && Math.abs(top - lastTop) < 4) row++; else row = 0;
      lastTop = top;
      el.style.setProperty('--st-delay', Math.min(row, 4) * 70 + 'ms');
      el.classList.add('st-reveal');
      io.observe(el);
    });
  }

  // Thumbnails: soft shimmer while loading, then fade in (no empty white box)
  function initThumbFade() {
    document.querySelectorAll('.post-card-thumb img, .hero-featured-thumb img, .archive .post-image img, .st-related img').forEach(img => {
      if (img.complete && img.naturalWidth) return;
      const box = img.parentElement;
      box.classList.add('st-thumb-loading');
      img.classList.add('st-fade-img');
      const done = () => { box.classList.remove('st-thumb-loading'); img.classList.add('is-loaded'); };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  // Homepage hero: a little SQL prompt that types a few queries in turn
  function initHeroTyping() {
    const el = document.querySelector('.hero-terminal .ht-code');
    if (!el || reduceMotion) return;
    const queries = [
      "SELECT title FROM tutorials WHERE level = 'pro';",
      'SELECT * FROM orders FOR UPDATE SKIP LOCKED;',
      'MERGE INTO products p USING feed f ON (p.product_id = f.product_id) ...',
      'SELECT dept, RANK() OVER (ORDER BY salary DESC) FROM emp;',
      "EXPLAIN ANALYZE SELECT * FROM interviews WHERE ready = 'yes';",
    ];
    let q = 0, i = queries[0].length, deleting = true;
    const tick = () => {
      if (document.hidden) { setTimeout(tick, 600); return; }
      const text = queries[q];
      if (deleting) {
        i = Math.max(0, i - 2);
        el.textContent = text.slice(0, i);
        if (i === 0) { deleting = false; q = (q + 1) % queries.length; }
        setTimeout(tick, i === 0 ? 350 : 18);
      } else {
        const next = queries[q];
        i++;
        el.textContent = next.slice(0, i);
        if (i >= next.length) { deleting = true; setTimeout(tick, 2600); }
        else setTimeout(tick, 34 + Math.random() * 40);
      }
    };
    setTimeout(tick, 2600);
  }

  // Article: the "In this article" list follows the section being read
  function initTocSpy() {
    const links = [...document.querySelectorAll('.st-toc a[href^="#"]')];
    if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map();
    links.forEach(a => { const h = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); if (h) map.set(h, a); });
    let current = null;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) current = e.target; });
      if (!current) return;
      links.forEach(a => a.classList.toggle('is-current', a === map.get(current)));
    }, { rootMargin: '-90px 0px -65% 0px' });
    map.forEach((a, h) => io.observe(h));
  }

  // Dark/light switch cross-fades instead of flashing
  function initThemeFade() {
    if (reduceMotion) return;
    document.addEventListener('click', e => {
      if (!e.target.closest('.st-theme-toggle, .theme-toggle-btn, [data-action="theme"]')) return;
      const root = document.documentElement;
      root.classList.add('st-theme-anim');
      clearTimeout(initThemeFade.t);
      initThemeFade.t = setTimeout(() => root.classList.remove('st-theme-anim'), 450);
    }, true);
  }

  // Series box at the end of a series article ("PostgreSQL DBA Part 6: ..."):
  // every published part, with previous/next. Built from the live search
  // index, so it only ever links to parts that are actually published.
  function initSeries() {
    const h1 = document.querySelector('h1.entry-title, .entry-header h1');
    const content = document.querySelector('.entry-content');
    if (!h1 || !content || !window.fetch) return;
    const m = h1.textContent.trim().match(/^(.{3,60}?) Part (\d+)\s*:/);
    if (!m) return;
    const series = m[1], current = Number(m[2]);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const prefix = new RegExp('^' + series.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' Part (\\d+)\\s*:\\s*(.*)$');
    fetch('/search-index.json', { credentials: 'omit' })
      .then(r => (r.ok ? r.json() : []))
      .then(index => {
        const parts = [];
        (index || []).forEach(e => {
          const pm = String(e.title || '').match(prefix);
          if (pm) parts.push({ n: Number(pm[1]), topic: pm[2], url: e.url });
        });
        if (!parts.some(p => p.n === current)) parts.push({ n: current, topic: h1.textContent.split(':').slice(1).join(':').trim(), url: location.pathname });
        parts.sort((a, b) => a.n - b.n);
        const prev = parts.filter(p => p.n < current).pop();
        const next = parts.find(p => p.n > current);
        const box = document.createElement('nav');
        box.className = 'st-series';
        box.setAttribute('aria-label', series + ' series');
        box.innerHTML =
          '<div class="st-series-head"><span class="st-series-kicker">Series</span>' +
          '<strong class="st-series-name">' + esc(series) + '</strong>' +
          '<span class="st-series-count">Part ' + current + ' · ' + parts.length + ' part' + (parts.length === 1 ? '' : 's') + ' published</span></div>' +
          '<div class="st-series-pn">' +
          (prev ? '<a class="st-series-prev" href="' + esc(prev.url) + '"><span>← Previous</span><b>Part ' + prev.n + ': ' + esc(prev.topic) + '</b></a>' : '<span></span>') +
          (next ? '<a class="st-series-next" href="' + esc(next.url) + '"><span>Next →</span><b>Part ' + next.n + ': ' + esc(next.topic) + '</b></a>'
            : '<span class="st-series-soon"><span>Next</span><b>Part ' + (current + 1) + ' is coming soon</b></span>') +
          '</div>' +
          '<details class="st-series-all"' + (parts.length <= 6 ? ' open' : '') + '><summary>All parts (' + parts.length + ')</summary><ol>' +
          parts.map(p => '<li' + (p.n === current ? ' class="is-current" aria-current="page"' : '') + '><a href="' + esc(p.url) + '"><span class="st-series-num">' + p.n + '</span>' + esc(p.topic) + '</a></li>').join('') +
          '</ol></details>';
        content.insertAdjacentElement('afterend', box);
      })
      .catch(() => {});
  }

  // Highlight the current section in the header menu (pages built from the
  // admin template don't carry it in their HTML)
  function initNavCurrent() {
    const links = document.querySelectorAll('.st-nav a');
    if (!links.length) return;
    const path = location.pathname;
    const m = path.match(/^\/(?:category|posts|tag)\/([a-z-]+)\//);
    let want = m ? '/category/' + m[1] + '/' : null;
    if (!want) {
      if (path === '/' || /^\/page\/\d+\/$/.test(path)) want = '/';
      else if (path.startsWith('/author/')) want = '/author/';
      else if (path.startsWith('/contact-us/')) want = '/contact-us/';
      else want = { '/sql-2/': '/category/sql/', '/plsql-2/': '/category/plsql/', '/postgresql/': '/category/postgresql/', '/interview-questions/': '/category/interview-questions/' }[path] || null;
    }
    links.forEach(a => {
      if (a.getAttribute('href') === want) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  // N. Branded PDF export (articles only)
  //
  // Uses the browser's own print pipeline rather than a rasteriser such as
  // html2canvas/jsPDF. That keeps the output as real vector text — selectable,
  // searchable and sharp at any zoom — and lands a long article at roughly
  // 150 KB instead of several megabytes of screenshots, which matters because
  // almost all of our readers are on phones.
  //
  // The branded cover and sign-off are built on first use and are invisible on
  // screen (see the PDF EXPORT section of sqltips-redesign.css).
  const SITE_NAME = 'SQL Tips';
  const SITE_HOST = 'sqltips.in';
  const INSTAGRAM_HANDLE = 'daily_sql_notes';
  const INSTAGRAM_URL = 'https://www.instagram.com/daily_sql_notes/';


  // Floating widgets (back-to-top, mobile bottom nav, toasts) are added by
  // script and their class names keep changing, so tag them by what they
  // actually are -- position:fixed outside the article -- and let the print
  // stylesheet hide the attribute. Anything added later is covered for free.
  function markNonPrintable() {
    const article = document.querySelector('.inside-article');

    // 1. Floating widgets, identified by what they are rather than by name.
    document.querySelectorAll('body *').forEach(function (el) {
      if (article && article.contains(el)) return;      // keep sticky table heads
      if (getComputedStyle(el).position === 'fixed') {
        el.setAttribute('data-st-noprint', '');
      }
    });

    // 2. Navigation and widget blocks that sit inside the article but are not
    //    part of it. Tagging beats widening the stylesheet selector: several
    //    of these ship their own !important display rule, which a plain class
    //    selector in the print block cannot outrank.
    ['.post-navigation', '.nav-previous', '.nav-next', '.tags-links',
     '.entry-content .wp-block-latest-posts',
     '.entry-content .wp-block-categories',
     '.entry-content .wp-block-archives'
    ].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.setAttribute('data-st-noprint', '');
        // a widget list is introduced by a heading; drop it too, or the PDF
        // ends with a dangling "Latest Posts :" above nothing
        const prev = el.previousElementSibling;
        if (prev && /^H[1-6]$/.test(prev.tagName)) {
          prev.setAttribute('data-st-noprint', '');
        }
      });
    });
  }

  // Some chrome ships an ID-based !important display rule (#nav-below), and
  // no attribute selector can outrank an ID. So hide tagged elements with an
  // INLINE important style for the duration of the print, then put them back.
  // Driving this from beforeprint/afterprint also means Ctrl+P produces the
  // same branded PDF as the button.
  function applyPrintHiding() {
    markNonPrintable();
    document.querySelectorAll('[data-st-noprint]').forEach(function (el) {
      el.setAttribute('data-st-prev-display', el.style.display || '');
      el.style.setProperty('display', 'none', 'important');
    });
  }

  function releasePrintHiding() {
    document.querySelectorAll('[data-st-noprint]').forEach(function (el) {
      el.style.removeProperty('display');
      const prev = el.getAttribute('data-st-prev-display');
      if (prev) el.style.display = prev;
      el.removeAttribute('data-st-prev-display');
    });
  }

  function initPdfDownload() {
    const article = document.querySelector('.inside-article');
    const heading = document.querySelector('h1.entry-title');
    const content = document.querySelector('.entry-content');

    // h1.entry-title only exists on a single post; archives use h2.
    if (!article || !heading || !content) return;
    if (article.querySelector('.st-pdf-btn')) return; // idempotent

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'st-pdf-btn';
    btn.setAttribute('aria-label', 'Download this article as a PDF');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
      '<polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' +
      '</svg><span>Download PDF</span>';

    // Cover Ctrl+P / browser menu printing as well as the button.
    window.addEventListener('beforeprint', function () {
      buildPrintFurniture(article, content, heading);
      applyPrintHiding();
    });
    window.addEventListener('afterprint', releasePrintHiding);

    const header = article.querySelector('.entry-header');
    if (header) header.appendChild(btn);
    else article.insertBefore(btn, content);

    btn.addEventListener('click', function () {
      buildPrintFurniture(article, content, heading);
      applyPrintHiding();                 // no-op repeat if beforeprint fires
      btn.setAttribute('aria-busy', 'true');

      // Lazy images are still placeholders until they scroll into view; print
      // them as-is and the PDF has blank gaps. Force them in first.
      settleImages(content).then(function () {
        btn.removeAttribute('aria-busy');
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'pdf_download', {
            page_path: location.pathname,
            page_title: heading.textContent.trim()
          });
        }
        window.print();
        // Safety net: if this engine never fires afterprint, the page would
        // stay with its navigation hidden. Releasing twice is harmless.
        setTimeout(releasePrintHiding, 1000);
      });
    });
  }

  // Resolve every lazy image, with a ceiling so a slow asset cannot hang the
  // button forever.
  function settleImages(scope) {
    const imgs = Array.prototype.slice.call(scope.querySelectorAll('img'));
    const pending = [];

    imgs.forEach(function (img) {
      if (img.getAttribute('loading') === 'lazy') img.setAttribute('loading', 'eager');
      if (img.complete && img.naturalWidth > 0) return;
      pending.push(new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      }));
    });

    if (!pending.length) return Promise.resolve();
    return Promise.race([
      Promise.all(pending),
      new Promise(function (resolve) { setTimeout(resolve, 2500); })
    ]);
  }

  function buildPrintFurniture(article, content, heading) {
    if (article.querySelector('.st-print-head')) return; // build once

    const canonical = document.querySelector('link[rel="canonical"]');
    const url = (canonical && canonical.href) || location.href;
    const savedOn = new Date().toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric'
    });

    // --- cover ---------------------------------------------------------
    const head = document.createElement('div');
    head.className = 'st-print-head';
    head.setAttribute('aria-hidden', 'true');
    head.innerHTML =
      '<div class="st-print-brandrow">' +
        '<div class="st-print-brand">' +
          '<svg class="st-print-logo" viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
            '<defs><linearGradient id="stPdfLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
              '<stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#06B6D4"/>' +
            '</linearGradient></defs>' +
            '<ellipse cx="18" cy="8" rx="14" ry="5" fill="url(#stPdfLogoGrad)" opacity="0.95"/>' +
            '<path d="M4 8v7c0 2.76 6.27 5 14 5s14-2.24 14-5V8" stroke="url(#stPdfLogoGrad)" stroke-width="2.5" fill="none"/>' +
            '<path d="M4 15v7c0 2.76 6.27 5 14 5s14-2.24 14-5v-7" stroke="url(#stPdfLogoGrad)" stroke-width="2.5" fill="none"/>' +
          '</svg>' +
          '<span class="st-print-wordmark">SQL<b>Tips</b><i>.in</i></span>' +
        '</div>' +
        '<div class="st-print-site">' + SITE_HOST +
          '<span>Saved ' + savedOn + '</span>' +
        '</div>' +
      '</div>';
    article.insertBefore(head, article.firstChild);

    // --- sign-off ------------------------------------------------------
    const foot = document.createElement('div');
    foot.className = 'st-print-foot';
    foot.setAttribute('aria-hidden', 'true');

    const row = document.createElement('div');
    row.className = 'st-print-foot-row';

    const left = document.createElement('div');
    const brand = document.createElement('strong');
    brand.textContent = SITE_NAME;
    left.appendChild(brand);
    left.appendChild(document.createTextNode(
      ' \u2014 Practical SQL, PL/SQL & PostgreSQL tutorials'
    ));
    const link = document.createElement('div');
    link.className = 'st-print-url';
    link.textContent = url;          // textContent: the URL is never parsed as markup
    left.appendChild(link);

    const right = document.createElement('div');
    right.className = 'st-print-social';
    right.appendChild(document.createTextNode('Instagram '));
    const handle = document.createElement('b');
    handle.textContent = '@' + INSTAGRAM_HANDLE;
    right.appendChild(handle);

    row.appendChild(left);
    row.appendChild(right);

    const copy = document.createElement('div');
    copy.className = 'st-print-copy';
    copy.textContent =
      '\u00A9 ' + new Date().getFullYear() + ' ' + SITE_NAME +
      ' \u00B7 ' + SITE_HOST +
      ' \u00B7 Follow @' + INSTAGRAM_HANDLE + ' on Instagram for daily SQL notes';

    foot.appendChild(row);
    foot.appendChild(copy);
    content.appendChild(foot);
  }

// Initialize all enhancements on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', function () {
    initNavCurrent();
    initReaders();
    initThemeFade();
    initBackToTop();
    initHeaderScroll();
    initThumbFade();
    initReveal();
    initHeroTyping();
    initTocSpy();
    initSeries();
    initRelatedTracking();
    initThemeToggle();
    ensureMobileBottomNav();
    ensureSearchModal();
    initReadingProgress();
    initBookmarks();
    initCategoryFilters();
    initCodeBlocks();
    initSearchModal();
    highlightCurrentPost();
    initPdfDownload();
  });
})();
