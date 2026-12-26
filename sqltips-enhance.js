/* ==========================================================================
   SQLTips.in — Interactive Enhancement Layer
   Search Modal, Category Filtering, Bookmarks, Code Copy, Reading Progress
   ========================================================================== */

(function () {
  'use strict';

  // Articles index for instant client-side search
  let searchArticles = [];
  // The guide list is large, so it is fetched on the first search, Topics or
  // Saved tap (a touch on the button already starts it), not on every page
  let indexLoad = null;
  function loadIndex() {
    if (!indexLoad) indexLoad = fetch('/search-index.json').then(r => r.json()).then(d => { searchArticles = d; }).catch(() => { indexLoad = null; });
    return indexLoad;
  }
  const NEEDS_INDEX = '.open-search-trigger, .header-search-btn, .st-search-trigger, [data-action="search"], [data-sheet]';
  document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest(NEEDS_INDEX)) loadIndex(); }, { passive: true });
  document.addEventListener('focusin', e => { if (e.target.closest(NEEDS_INDEX)) loadIndex(); });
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
      if (searchArticles.length) renderResults(input ? input.value : '');
      else {
        if (resultsContainer) resultsContainer.innerHTML = '<p class="sx-loading" role="status">Loading guides</p>';
        loadIndex().then(() => renderResults(input ? input.value : ''));
      }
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
        <a href="${escapeHTML(item.url)}" class="search-item ${i === 0 ? 'selected' : ''}" data-topic="${escapeHTML(item.category || 'sql')}" data-idx="${i}" role="option" aria-selected="${i === 0}">
          <span class="sx-hit"><b>${escapeHTML(item.title)}</b>
          <small><span class="sx-topic">${escapeHTML(item.categoryLabel || 'Guide')}</span>${item.mins ? ' ' + item.mins + ' min' : ''}</small></span>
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
  const TOPICS = [['sql', 'SQL'], ['plsql', 'PL/SQL'], ['postgresql', 'PostgreSQL'], ['interview-questions', 'Interview questions']];
  const escText = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Bottom sheet on phones, centred dialog on larger screens
  function openSheet(title, body) {
    let sheet = document.querySelector('.sx-sheet');
    if (!sheet) {
      sheet = document.createElement('dialog');
      sheet.className = 'sx-sheet';
      sheet.setAttribute('aria-labelledby', 'sx-sheet-t');
      sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.close(); });
      document.body.appendChild(sheet);
    }
    sheet.innerHTML = '<div class="sx-sheet-h"><h2 id="sx-sheet-t">' + title + '</h2><button type="button" data-close aria-label="Close">&times;</button></div>' + body;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }

  function openTopics(again) {
    if (!searchArticles.length && again !== true) loadIndex().then(() => { if (document.querySelector('.sx-sheet[open] .sx-topics')) openTopics(true); });
    const n = {};
    searchArticles.forEach(e => [e.category].concat(e.cats || []).forEach(c => { n[c] = (n[c] || 0) + 1; }));
    openSheet('Topics', '<ul class="sx-topics">' + TOPICS.map(t => '<li data-topic="' + t[0] + '"><a href="/category/' + t[0] + '/">' + t[1] + (n[t[0]] ? '<small>' + n[t[0]] + ' guides</small>' : '') + '</a></li>').join('') +
      '<li><hr></li><li><a href="/author/">Author</a></li><li><a href="/about-us/">About</a></li><li><a href="/contact-us/">Contact</a></li></ul>');
  }

  function openSaved(again) {
    if (!searchArticles.length && again !== true) { loadIndex().then(() => openSaved(true)); return; }
    const saved = getSavedPosts();
    const list = searchArticles.filter(e => saved[e.url.split('/').filter(Boolean).pop()]);
    openSheet('Saved guides', list.length
      ? '<ul>' + list.map(e => '<li data-topic="' + escText(e.category) + '"><a href="' + escText(e.url) + '">' + escText(e.title) + '</a></li>').join('') + '</ul>'
      : '<p>Nothing saved yet. Tap the bookmark on any guide and it will wait for you here, on this device.</p>');
  }

  function ensureMobileBottomNav() {
    document.querySelectorAll('.mobile-bottom-nav').forEach(n => n.remove());
    const path = window.location.pathname;
    const here = path.startsWith('/learn/') ? 'learn' : /^\/(category|posts|tag|sql-2|plsql-2|postgresql|interview-questions)\//.test(path) ? 'topics' : /^\/(page\/\d+\/)?(index\.html)?$/.test(path) ? 'home' : '';
    const on = k => (k === here ? ' class="active"' : '');
    const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
    const nav = document.createElement('nav');
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'Main');
    nav.innerHTML =
      '<a href="/"' + on('home') + '>' + icon('<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>') + '<span>Home</span></a>' +
      '<a href="/learn/"' + on('learn') + '>' + icon('<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>') + '<span>Learn</span></a>' +
      '<button type="button" data-sheet="topics"' + on('topics') + '>' + icon('<path d="M4 6h16M4 12h16M4 18h10"/>') + '<span>Topics</span></button>' +
      '<button type="button" data-sheet="saved">' + icon('<path d="M18 21l-6-4-6 4V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/>') + '<span>Saved</span></button>' +
      '<button type="button" class="open-search-trigger">' + icon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>') + '<span>Search</span></button>';
    nav.querySelector('[data-sheet="topics"]').addEventListener('click', openTopics);
    nav.querySelector('[data-sheet="saved"]').addEventListener('click', openSaved);
    document.body.appendChild(nav);
  }

  // Homepage: picking a topic changes the WHERE value and the rows under it
  function initHeroQuery() {
    const box = document.querySelector('.sx-q');
    if (!box) return;
    const value = box.querySelector('[data-q-value]');
    box.addEventListener('click', e => {
      const btn = e.target.closest('[data-q]');
      if (!btn) return;
      const key = btn.getAttribute('data-q');
      box.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      box.querySelectorAll('[data-rows]').forEach(r => { r.hidden = r.getAttribute('data-rows') !== key; });
      value.textContent = "'" + (key || '%') + "'";
      value.classList.remove('is-new'); void value.offsetWidth; value.classList.add('is-new');
    });
  }

  // Desktop: the article's contents list sits beside the text
  function initSideToc() {
    const toc = document.querySelector('.entry-content .st-toc ol'), slot = document.querySelector('[data-side-toc]');
    if (!toc || !slot) return;
    slot.innerHTML = '<h2>In this article</h2><div class="st-toc"></div>';
    slot.lastElementChild.appendChild(toc.cloneNode(true));
    document.documentElement.classList.add('has-side-toc');
  }

  // Scroll the topic tabs so the current one is visible
  function initTabs() {
    document.querySelectorAll('.sx-tabs').forEach(t => { const a = t.querySelector('[aria-current]'); if (a) t.scrollLeft = a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2; });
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
    let ticking = false, lastY = window.scrollY;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = window.scrollY;
      // phones: only while scrolling up, so it never covers what is being read
      if (innerWidth > 900 || Math.abs(y - lastY) > 4) btn.classList.toggle('is-visible', y > 480 && (innerWidth > 900 || y < lastY));
      lastY = y;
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

  // Article: the "In this article" list follows the section being read
  function initTocSpy() {
    const links = [...document.querySelectorAll('.st-toc a[href^="#"]')];
    if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map();
    links.forEach(a => { const h = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); if (h) map.set(h, (map.get(h) || []).concat(a)); });
    // the last heading above the reading line is the section being read
    const heads = [...map.keys()];
    let current = null;
    const update = () => {
      let now = null;
      for (const h of heads) { if (h.getBoundingClientRect().top < 210) now = h; else break; }
      if (now === current) return;
      current = now;
      links.forEach(a => a.classList.toggle('is-current', !!now && map.get(now).includes(a)));
    };
    const io = new IntersectionObserver(update, { rootMargin: '0px 0px -80% 0px' });
    heads.forEach(h => io.observe(h));
    let wait = 0;
    addEventListener('scroll', () => { if (!wait) wait = setTimeout(() => { wait = 0; update(); }, 120); }, { passive: true });
    update();
  }

  // Fetch the next page while the finger is still on the link. Chrome does this
  // itself from the speculation rules in the page; this covers Safari and Firefox.
  function initPrefetch() {
    if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) return;
    if (navigator.connection && navigator.connection.saveData) return;
    const done = new Set([location.pathname]);
    const go = e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.origin !== location.origin || done.has(a.pathname) || !a.pathname.endsWith('/') || a.pathname.startsWith('/admin')) return;
      done.add(a.pathname);
      const l = document.createElement('link');
      l.rel = 'prefetch'; l.href = a.pathname;
      document.head.appendChild(l);
    };
    document.addEventListener('touchstart', go, { passive: true });
    document.addEventListener('mouseover', go, { passive: true });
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
    fetch('/guides.json')
      .then(r => (r.ok ? r.json() : fetch('/search-index.json').then(x => x.json())))
      .then(index => {
        const parts = [];
        (index || []).forEach(e => {
          const pm = String(e.title || '').match(prefix);
          if (pm && !(parts.some(p => p.n === Number(pm[1])) && Number(pm[1]) !== current)) parts.push({ n: Number(pm[1]), topic: pm[2], url: e.url });
        });
        if (!parts.some(p => p.n === current)) parts.push({ n: current, topic: h1.textContent.split(':').slice(1).join(':').trim(), url: location.pathname });
        // two articles can carry the same part number: keep this one, or the newest
        const mine = parts.findIndex(p => p.n === current && p.url === location.pathname);
        if (mine > -1) for (let i = parts.length - 1; i >= 0; i--) if (i !== mine && parts[i].n === current) parts.splice(i, 1);
        parts.sort((a, b) => a.n - b.n);
        const prev = parts.filter(p => p.n < current).pop();
        const next = parts.find(p => p.n > current);
        const box = document.createElement('nav');
        box.className = 'st-series';
        box.setAttribute('aria-label', series + ' series');
        box.innerHTML =
          '<div class="st-series-head"><span class="st-series-kicker">Series</span>' +
          '<strong class="st-series-name">' + esc(series) + '</strong>' +
          '<span class="st-series-count">Part ' + current + ' of ' + parts.length + ' so far</span></div>' +
          '<div class="st-series-pn">' +
          (prev ? '<a class="st-series-prev" href="' + esc(prev.url) + '"><span>Previous part</span><b>Part ' + prev.n + ': ' + esc(prev.topic) + '</b></a>' : '<span></span>') +
          (next ? '<a class="st-series-next" href="' + esc(next.url) + '"><span>Next part</span><b>Part ' + next.n + ': ' + esc(next.topic) + '</b></a>'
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
      else if (path.startsWith('/learn/')) want = '/learn/';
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
    if (!document.body.classList.contains('single')) return; // articles only, not About or Contact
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
    initPrefetch();
    initThemeFade();
    initBackToTop();
    initHeaderScroll();
    initHeroQuery();
    initTabs();
    initSideToc();
    initTocSpy();
    initSeries();
    initRelatedTracking();
    initThemeToggle();
    ensureMobileBottomNav();
    ensureSearchModal();
    initReadingProgress();
    initBookmarks();
    initCodeBlocks();
    initSearchModal();
    highlightCurrentPost();
    initPdfDownload();
  });
})();
