from pathlib import Path

css = """/* ==========================================================================
   SQLTips.in — Refined Premium Technical Publication Design System
   Global Design System & Editorial Stylesheet
   Version : 6.0 (High Precision Editorial Edition)
   ========================================================================== */

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

/* ==========================================================================
   1. HARMONIOUS COLOR PALETTE & TOKENS (LIGHT & DARK MODE)
   ========================================================================== */

:root {
  /* -- Light Mode Palette ---------------------------------------------- */
  --st-bg:              #F8FAFC;   /* Crisp, clean slate canvas                  */
  --st-bg-alt:          #F1F5F9;
  --st-bg-surface:      #FFFFFF;
  --st-card:            #FFFFFF;   /* Solid crisp card surface                   */
  --st-card-hover:      #FFFFFF;

  /* -- Typography Inks -------------------------------------------------- */
  --st-text:            #0F172A;   /* Deep high-contrast slate ink               */
  --st-text-2:          #475569;   /* Slate secondary body text                  */
  --st-text-muted:      #64748B;   /* Slate captions and metadata                */
  --st-border:          #E2E8F0;   /* Clean light dividers                       */
  --st-border-2:        #CBD5E1;

  /* -- Accents ---------------------------------------------------------- */
  --st-accent:          #2563EB;   /* Tech Sapphire / Royal Blue                 */
  --st-accent-hover:    #1D4ED8;
  --st-accent-soft:     #EFF6FF;   /* Soft blue tint                             */
  --st-accent-cyan:     #06B6D4;
  --st-accent-emerald:  #10B981;
  --st-accent-amber:    #F59E0B;
  --st-accent-rose:     #F43F5E;

  /* -- Code Surfaces ---------------------------------------------------- */
  --st-code-bg:         #0F172A;   /* Terminal dark slate                        */
  --st-code-header:     #1E293B;
  --st-code-border:     #334155;
  --st-code-text:       #F1F5F9;
  --st-code-num:        #475569;

  /* -- UIStyleGuide 3D Claymorphic Multi-Shadow Recipe (Light Mode) ---- */
  --st-clay-card:       8px 12px 24px rgba(15, 23, 42, 0.07), inset -4px -4px 8px rgba(15, 23, 42, 0.04), inset 4px 4px 8px rgba(255, 255, 255, 0.85);
  --st-clay-card-hover: 12px 20px 32px rgba(15, 23, 42, 0.11), inset -4px -4px 8px rgba(15, 23, 42, 0.04), inset 4px 4px 8px rgba(255, 255, 255, 0.95);
  --st-clay-btn:        0 6px 16px rgba(37, 99, 235, 0.28), inset -3px -3px 6px rgba(0, 0, 0, 0.2), inset 3px 3px 6px rgba(255, 255, 255, 0.4);
  --st-clay-btn-hover:  0 10px 22px rgba(37, 99, 235, 0.38), inset -3px -3px 6px rgba(0, 0, 0, 0.2), inset 3px 3px 6px rgba(255, 255, 255, 0.5);
  --st-clay-btn-active: 0 2px 6px rgba(37, 99, 235, 0.2), inset 3px 3px 6px rgba(0, 0, 0, 0.25), inset -2px -2px 4px rgba(255, 255, 255, 0.2);
  --st-clay-inset:      inset 3px 3px 6px rgba(15, 23, 42, 0.06), inset -3px -3px 6px rgba(255, 255, 255, 0.7);
  --st-clay-pill:       0 4px 12px rgba(15, 23, 42, 0.06), inset -2px -2px 4px rgba(0, 0, 0, 0.04), inset 2px 2px 4px rgba(255, 255, 255, 0.7);
  --st-card-border:     3px solid rgba(255, 255, 255, 0.75);

  --st-shadow-card:     var(--st-clay-card);
  --st-shadow-hover:    var(--st-clay-card-hover);
  --st-btn-shadow:      var(--st-clay-btn);
  --st-btn-hover:       var(--st-clay-btn-hover);
  --st-btn-active:      var(--st-clay-btn-active);
  --st-input-shadow:    var(--st-clay-inset);
  --st-shadow-xs:       0 2px 6px rgba(15, 23, 42, 0.04);
  --st-shadow-sm:       var(--st-clay-card);
  --st-shadow:          var(--st-clay-card);
  --st-shadow-md:       var(--st-clay-card-hover);
  --st-shadow-lg:       var(--st-clay-card-hover);

  /* -- Geometry (Chunky Smooth Radii as per UIStyleGuide) -------------- */
  --st-radius-xs:       8px;
  --st-radius-sm:       14px;
  --st-radius:          22px;
  --st-radius-lg:       28px;
  --st-radius-pill:     9999px;

  /* -- Motion ----------------------------------------------------------- */
  --st-ease:            cubic-bezier(0.16, 1, 0.3, 1);
  --st-transition:      0.2s var(--st-ease);

  /* -- Layout ----------------------------------------------------------- */
  --st-header-h:        68px;
  --st-reading-width:   760px;
  --st-container-width: 1240px;

  /* GeneratePress overrides */
  --accent:             #2563EB !important;
  --contrast:           #0F172A !important;
  --contrast-2:         #475569 !important;
  --contrast-3:         #64748B !important;
  --base:               #F8FAFC !important;
  --base-2:             #F8FAFC !important;
  --base-3:             #FFFFFF !important;
}

/* ==========================================================================
   DARK MODE PALETTE & TOKENS
   ========================================================================== */

html[data-theme="dark"],
body.dark-theme {
  --st-bg:              #0A0F1D;   /* Rich deep technical slate                  */
  --st-bg-alt:          #0F172A;
  --st-bg-surface:      #111A2E;
  --st-card:            #111A2E;   /* Elevated dark card surface                 */
  --st-card-hover:      #16223B;

  --st-text:            #F8FAFC;   /* Crisp white text                           */
  --st-text-2:          #94A3B8;   /* Soft slate secondary                       */
  --st-text-muted:      #64748B;
  --st-border:          rgba(255, 255, 255, 0.08);
  --st-border-2:        rgba(255, 255, 255, 0.14);

  --st-accent:          #3B82F6;   /* Radiant tech blue                          */
  --st-accent-hover:    #60A5FA;
  --st-accent-soft:     rgba(59, 130, 246, 0.16);
  --st-accent-cyan:     #22D3EE;

  --st-code-bg:         #070B14;
  --st-code-header:     #0D1524;
  --st-code-border:     rgba(255, 255, 255, 0.08);
  --st-code-text:       #F1F5F9;
  --st-code-num:        #475569;

  /* -- UIStyleGuide 3D Claymorphic Multi-Shadow Recipe (Dark Mode) ----- */
  --st-clay-card:       10px 14px 28px rgba(0, 0, 0, 0.45), inset -4px -4px 8px rgba(0, 0, 0, 0.35), inset 4px 4px 8px rgba(255, 255, 255, 0.07);
  --st-clay-card-hover: 14px 22px 36px rgba(0, 0, 0, 0.55), inset -4px -4px 8px rgba(0, 0, 0, 0.35), inset 4px 4px 8px rgba(255, 255, 255, 0.1);
  --st-clay-btn:        0 6px 18px rgba(37, 99, 235, 0.35), inset -3px -3px 6px rgba(0, 0, 0, 0.35), inset 3px 3px 6px rgba(255, 255, 255, 0.35);
  --st-clay-btn-hover:  0 10px 24px rgba(37, 99, 235, 0.45), inset -3px -3px 6px rgba(0, 0, 0, 0.35), inset 3px 3px 6px rgba(255, 255, 255, 0.45);
  --st-clay-btn-active: 0 2px 6px rgba(37, 99, 235, 0.25), inset 3px 3px 6px rgba(0, 0, 0, 0.4), inset -2px -2px 4px rgba(255, 255, 255, 0.15);
  --st-clay-inset:      inset 3px 3px 6px rgba(0, 0, 0, 0.45), inset -2px -2px 4px rgba(255, 255, 255, 0.04);
  --st-clay-pill:       0 4px 12px rgba(0, 0, 0, 0.35), inset -2px -2px 4px rgba(0, 0, 0, 0.3), inset 2px 2px 4px rgba(255, 255, 255, 0.06);
  --st-card-border:     2px solid rgba(255, 255, 255, 0.08);

  --st-shadow-card:     var(--st-clay-card);
  --st-shadow-hover:    var(--st-clay-card-hover);
  --st-btn-shadow:      var(--st-clay-btn);
  --st-btn-hover:       var(--st-clay-btn-hover);
  --st-btn-active:      var(--st-clay-btn-active);
  --st-input-shadow:    var(--st-clay-inset);
  --st-shadow-xs:       0 2px 6px rgba(0, 0, 0, 0.3);
  --st-shadow-sm:       var(--st-clay-card);
  --st-shadow:          var(--st-clay-card);
  --st-shadow-md:       var(--st-clay-card-hover);
  --st-shadow-lg:       var(--st-clay-card-hover);

  --accent:             #3B82F6 !important;
  --contrast:           #F8FAFC !important;
  --contrast-2:         #94A3B8 !important;
  --contrast-3:         #64748B !important;
  --base:               #0A0F1D !important;
  --base-2:             #0A0F1D !important;
  --base-3:             #111A2E !important;
}

/* ==========================================================================
   2. GLOBAL RESETS & CONTAINER ARCHITECTURE
   ========================================================================== */

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: calc(var(--st-header-h) + 20px);
  -webkit-text-size-adjust: 100%;
}

body {
  background-color: var(--st-bg) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  font-size: 16px;
  line-height: 1.65;
  letter-spacing: -0.011em;
  margin: 0;
  padding: 0;
  transition: background-color var(--st-transition), color var(--st-transition);
}

/* Eliminate ANY legacy white background leaking through .inside-article or containers */
#page,
.site,
.grid-container,
.site-content,
.content-area,
.site-main,
article.page,
.inside-article,
.entry-content {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
}

.inside-article {
  padding: 0 !important;
}

/* Homepage full-width layout */
body.home .site-content {
  max-width: var(--st-container-width) !important;
  width: 100% !important;
  margin: 0 auto !important;
  padding: 24px 20px 64px !important;
}

body.home .content-area {
  width: 100% !important;
  max-width: 100% !important;
  float: none !important;
}

body.home #right-sidebar {
  display: none !important;
}

/* Multi-column Grid for Category / Archive / Blog Pages */
body:not(.home):not(.single-post) .site-content {
  display: grid !important;
  grid-template-columns: 1fr 340px !important;
  gap: 36px !important;
  align-items: start !important;
  max-width: var(--st-container-width) !important;
  margin: 0 auto !important;
  padding: 32px 20px 64px !important;
}

body:not(.home):not(.single-post) .content-area {
  width: 100% !important;
  max-width: 100% !important;
  float: none !important;
  margin: 0 !important;
}

body:not(.home):not(.single-post) .sidebar {
  width: 100% !important;
  float: none !important;
  margin: 0 !important;
  position: sticky !important;
  top: 96px !important;
}

@media (max-width: 900px) {
  body:not(.home):not(.single-post) .site-content {
    grid-template-columns: 1fr !important;
    gap: 36px !important;
  }
}

a {
  color: var(--st-accent);
  text-decoration: none;
  transition: all var(--st-transition);
}

a:hover {
  color: var(--st-accent-hover);
}

a:focus-visible,
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--st-accent) !important;
  outline-offset: 3px !important;
  border-radius: var(--st-radius-xs);
}

img {
  max-width: 100%;
  height: auto;
  display: block;
}

::selection {
  background-color: var(--st-accent-soft);
  color: var(--st-accent);
}

/* ==========================================================================
   3. MODERN FLOATING GLASS/CLAY HEADER
   ========================================================================== */

.site-header {
  position: sticky !important;
  top: 12px !important;
  z-index: 1000 !important;
  width: calc(100% - 32px) !important;
  max-width: var(--st-container-width) !important;
  margin: 12px auto 0 !important;
  background: var(--st-card) !important;
  border-radius: var(--st-radius-pill) !important;
  box-shadow: var(--st-clay-card) !important;
  border: 3px solid rgba(255, 255, 255, 0.75) !important;
  padding: 0 !important;
  transition: all var(--st-transition) !important;
}

html[data-theme="dark"] .site-header {
  background: rgba(17, 26, 46, 0.95) !important;
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  border: 2px solid rgba(255, 255, 255, 0.1) !important;
  box-shadow: var(--st-clay-card) !important;
}

.inside-header {
  max-width: 100% !important;
  margin: 0 auto !important;
  padding: 0 24px !important;
  height: var(--st-header-h) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
}

/* Brand Wordmark */
.site-logo {
  display: flex;
  align-items: center;
  line-height: 1;
}

.sqltips-brand-logo {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-family: 'Inter', sans-serif;
  text-decoration: none !important;
}

.sqltips-brand-icon {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  transition: transform var(--st-transition);
}

.sqltips-brand-logo:hover .sqltips-brand-icon {
  transform: scale(1.06);
}

.sqltips-brand-text {
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--st-text) !important;
  display: inline-flex;
  align-items: center;
}

.sqltips-brand-text .tips {
  color: var(--st-accent);
  margin-left: 2px;
}

.sqltips-brand-text .domain {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  padding: 2px 7px;
  border-radius: var(--st-radius-pill);
  margin-left: 8px;
  border: 1px solid rgba(37, 99, 235, 0.2);
}

/* Navigation Links */
#site-navigation {
  display: flex !important;
  align-items: center !important;
}

.main-navigation .main-nav ul {
  display: flex !important;
  align-items: center !important;
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
  gap: 4px !important;
}

.main-navigation .main-nav ul li a {
  font-family: 'Inter', sans-serif !important;
  font-size: 0.9375rem !important;
  font-weight: 600 !important;
  color: var(--st-text-2) !important;
  padding: 8px 16px !important;
  border-radius: var(--st-radius-pill) !important;
  line-height: 1.4 !important;
  display: inline-flex !important;
  align-items: center !important;
  transition: all var(--st-transition) !important;
}

.main-navigation .main-nav ul li a:hover {
  color: var(--st-accent) !important;
  background: var(--st-accent-soft) !important;
}

.main-navigation .main-nav ul li[class*="current-menu-"] a,
.main-navigation .main-nav ul li.active a {
  color: #FFFFFF !important;
  background: var(--st-accent) !important;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35) !important;
}

/* Header Action Controls */
.st-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.st-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--st-bg-alt);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius-pill);
  color: var(--st-text-2);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--st-transition);
}

.st-search-trigger:hover {
  border-color: var(--st-accent);
  color: var(--st-accent);
  background: var(--st-accent-soft);
}

.st-search-trigger .st-kbd {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.72rem;
  background: var(--st-card);
  color: var(--st-text-muted);
  border-radius: 4px;
  padding: 1px 5px;
  border: 1px solid var(--st-border);
}

.st-theme-toggle {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 40px !important;
  height: 40px !important;
  border-radius: 50% !important;
  background: var(--st-card) !important;
  border: 2px solid var(--st-border) !important;
  box-shadow: var(--st-clay-pill) !important;
  color: var(--st-text) !important;
  cursor: pointer !important;
  position: relative !important;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, border-color 0.2s ease-out !important;
}

.st-theme-toggle:hover {
  transform: scale(1.08) !important;
  border-color: var(--st-accent) !important;
  box-shadow: var(--st-shadow-hover) !important;
}

.st-theme-toggle:active {
  transform: scale(0.94) !important;
}

.st-theme-toggle svg {
  width: 20px !important;
  height: 20px !important;
  stroke-width: 2 !important;
  stroke-linecap: round !important;
  stroke-linejoin: round !important;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
}

/* Light mode icon display (Moon) */
html:not([data-theme="dark"]) .st-theme-toggle .icon-sun,
body:not(.dark-theme) .st-theme-toggle .icon-sun {
  display: none !important;
}

html:not([data-theme="dark"]) .st-theme-toggle .icon-moon,
body:not(.dark-theme) .st-theme-toggle .icon-moon {
  display: block !important;
  stroke: #2563EB !important;
  fill: #3B82F6 !important;
  fill-opacity: 0.15 !important;
}

/* Dark mode icon display (Sun) */
html[data-theme="dark"] .st-theme-toggle .icon-moon,
body.dark-theme .st-theme-toggle .icon-moon {
  display: none !important;
}

html[data-theme="dark"] .st-theme-toggle .icon-sun,
body.dark-theme .st-theme-toggle .icon-sun {
  display: block !important;
  stroke: #F59E0B !important;
  fill: #FBBF24 !important;
  fill-opacity: 0.2 !important;
  filter: drop-shadow(0 0 6px rgba(245, 158, 11, 0.5)) !important;
}

@media (max-width: 768px) {
  .site-header {
    width: calc(100% - 20px) !important;
    top: 8px !important;
    border-radius: 20px !important;
  }
  .inside-header {
    padding: 0 16px !important;
    height: 60px !important;
  }
  .st-search-trigger .st-search-label,
  .st-search-trigger .st-kbd {
    display: none;
  }
  .st-search-trigger {
    padding: 8px;
    width: 38px;
    height: 38px;
    justify-content: center;
    border-radius: 50%;
  }
}

/* ==========================================================================
   4. HOMEPAGE HERO SECTION (CLEAN & INTEGRATED)
   ========================================================================== */

.sqltips-hero {
  padding: 44px 0 52px 0 !important;
  background: transparent !important;
  margin: 16px 0 48px 0 !important;
  position: relative;
}

.sqltips-hero-container {
  max-width: 100%;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 48px;
  align-items: center;
}

@media (max-width: 992px) {
  .sqltips-hero {
    padding: 24px 0 36px !important;
  }
  .sqltips-hero-container {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}

.sqltips-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: var(--st-accent-soft);
  border: 1px solid rgba(37, 99, 235, 0.25);
  border-radius: var(--st-radius-pill);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--st-accent);
  margin-bottom: 20px;
}

.sqltips-hero-badge::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--st-accent);
}

.sqltips-hero-title,
.sqltips-hero h1 {
  font-size: clamp(2.2rem, 4.4vw, 3.4rem) !important;
  font-weight: 900 !important;
  line-height: 1.15 !important;
  letter-spacing: -0.035em !important;
  margin: 0 0 18px 0 !important;
}

.st-hero-line,
.st-hero-line1,
.st-hero-line2 {
  display: block;
  color: var(--st-text) !important;
}

.st-hero-accent,
.hero-accent {
  display: block;
  background: linear-gradient(135deg, var(--st-accent) 0%, var(--st-accent-cyan) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sqltips-hero p.hero-desc {
  font-size: 1.125rem;
  line-height: 1.65;
  color: var(--st-text-2) !important;
  margin: 0 0 28px 0;
  max-width: 560px;
}

/* Hero Search Capsule */
.sqltips-hero-search {
  position: relative !important;
  max-width: 560px !important;
  width: 100% !important;
  margin-bottom: 28px !important;
  display: flex !important;
  align-items: center !important;
}

.sqltips-hero-search input[type="text"].sqltips-hero-search-input,
.sqltips-hero-search-input {
  width: 100% !important;
  height: 58px !important;
  line-height: 58px !important;
  padding-left: 56px !important;
  padding-right: 130px !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  margin: 0 !important;
  background: var(--st-card) !important;
  border: 2px solid var(--st-border) !important;
  border-radius: var(--st-radius-pill) !important;
  box-shadow: var(--st-input-shadow) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', sans-serif !important;
  font-size: 0.95rem !important;
  font-weight: 500 !important;
  outline: none !important;
  box-sizing: border-box !important;
  cursor: pointer !important;
  transition: all 0.2s ease-out !important;
}

html[data-theme="dark"] .sqltips-hero-search input[type="text"].sqltips-hero-search-input,
body.dark-theme .sqltips-hero-search input[type="text"].sqltips-hero-search-input {
  background: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(255, 255, 255, 0.14) !important;
  color: #F8FAFC !important;
}

.sqltips-hero-search input[type="text"].sqltips-hero-search-input::placeholder {
  color: var(--st-text-muted) !important;
  opacity: 1 !important;
}

.sqltips-hero-search input[type="text"].sqltips-hero-search-input:focus,
.sqltips-hero-search input[type="text"].sqltips-hero-search-input:hover {
  border-color: var(--st-accent) !important;
}

.sqltips-hero-search-icon {
  position: absolute !important;
  left: 20px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  width: 20px !important;
  height: 20px !important;
  color: var(--st-accent) !important;
  pointer-events: none !important;
  z-index: 3 !important;
  display: block !important;
}

.sqltips-hero-search-btn {
  position: absolute !important;
  right: 7px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  height: 44px !important;
  padding: 0 24px !important;
  background: var(--st-accent) !important;
  color: #FFFFFF !important;
  border: 2px solid rgba(255, 255, 255, 0.35) !important;
  border-radius: var(--st-radius-pill) !important;
  box-shadow: var(--st-btn-shadow) !important;
  font-family: 'Inter', sans-serif !important;
  font-size: 0.9rem !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  z-index: 3 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, background-color 0.2s ease-out !important;
}

.sqltips-hero-search-btn:hover {
  background: var(--st-accent-hover) !important;
  box-shadow: var(--st-btn-hover) !important;
  transform: translateY(-50%) scale(1.02) !important;
}

.sqltips-hero-search-btn:active {
  transform: translateY(-50%) scale(0.96) !important;
  box-shadow: var(--st-btn-active) !important;
}

/* Action Buttons */
.sqltips-hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 28px;
}

.sqltips-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: var(--st-radius-pill);
  font-size: 0.9375rem;
  font-weight: 700;
  text-decoration: none !important;
  cursor: pointer;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, background-color 0.2s ease-out;
}

.sqltips-btn.primary {
  background: var(--st-accent);
  color: #FFFFFF !important;
  box-shadow: var(--st-btn-shadow);
  border: 2px solid rgba(255, 255, 255, 0.35);
}

.sqltips-btn.primary:hover {
  background: var(--st-accent-hover);
  transform: translateY(-2px);
  box-shadow: var(--st-btn-hover);
}

.sqltips-btn.primary:active {
  transform: translateY(1px) scale(0.98);
  box-shadow: var(--st-btn-active);
}

.sqltips-btn.secondary {
  background: var(--st-card);
  color: var(--st-text) !important;
  border: 2px solid var(--st-border);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06), inset -2px -2px 4px rgba(0, 0, 0, 0.05), inset 2px 2px 4px rgba(255, 255, 255, 0.7);
}

.sqltips-btn.secondary:hover {
  border-color: var(--st-accent);
  color: var(--st-accent) !important;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08), inset -2px -2px 4px rgba(0, 0, 0, 0.05), inset 2px 2px 4px rgba(255, 255, 255, 0.85);
}

.sqltips-btn.secondary:active {
  transform: translateY(1px) scale(0.98);
  box-shadow: inset 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.sqltips-hero-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 0.875rem;
  color: var(--st-text-2);
}

.sqltips-hero-stat strong {
  color: var(--st-text);
  font-weight: 800;
}

/* SQL Editor Mockup */
.sqltips-editor-preview {
  background: var(--st-code-bg);
  border: 1px solid var(--st-code-border);
  border-radius: var(--st-radius);
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4) !important;
}

.sqltips-editor-header {
  background: var(--st-code-header);
  padding: 12px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--st-code-border);
}

.sqltips-editor-dots {
  display: flex;
  align-items: center;
  gap: 7px;
}

.sqltips-editor-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.sqltips-editor-dot.red    { background: #EF4444; }
.sqltips-editor-dot.yellow { background: #F59E0B; }
.sqltips-editor-dot.green  { background: #10B981; }

.sqltips-editor-tab {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.78rem;
  font-weight: 600;
  color: #94A3B8;
  background: rgba(255, 255, 255, 0.08);
  padding: 3px 10px;
  border-radius: 6px;
}

.sqltips-editor-code {
  padding: 20px 22px;
  margin: 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.86rem;
  line-height: 1.7;
  color: var(--st-code-text);
  overflow-x: auto;
}

/* ==========================================================================
   5. TOPIC CARDS & EDITORIAL SECTIONS
   ========================================================================== */

.st-section-header {
  margin-bottom: 28px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.st-section-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.st-section-kicker {
  font-size: 0.8125rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--st-accent);
}

.st-section-title {
  font-size: 1.65rem !important;
  font-weight: 800 !important;
  color: var(--st-text) !important;
  margin: 0 !important;
  letter-spacing: -0.02em !important;
}

.st-section-link {
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--st-accent) !important;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.st-section-link:hover {
  color: var(--st-accent-hover) !important;
}

.sqltips-topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 56px;
}

.sqltips-topic-card {
  background: var(--st-card);
  border: var(--st-card-border);
  border-radius: var(--st-radius);
  box-shadow: var(--st-shadow-card);
  padding: 24px;
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, border-color 0.2s ease-out;
}

.sqltips-topic-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--st-shadow-hover);
  border-color: var(--st-accent);
}

.sqltips-topic-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.sqltips-topic-title {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--st-text);
  margin: 0 0 8px;
  line-height: 1.35;
}

.sqltips-topic-desc {
  font-size: 0.875rem;
  color: var(--st-text-2);
  line-height: 1.55;
  margin: 0 0 16px;
  flex-grow: 1;
}

.sqltips-topic-meta {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--st-accent);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* ==========================================================================
   6. ARTICLE CARDS (EDITORIAL GRID & GENERATEBLOCKS QUERY LOOPS)
   ========================================================================== */

.sqltips-articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 28px;
  margin-bottom: 56px;
}

@media (max-width: 640px) {
  .sqltips-articles-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

.st-article-card {
  background: var(--st-card);
  border: var(--st-card-border);
  border-radius: var(--st-radius);
  box-shadow: var(--st-shadow-card);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, border-color 0.2s ease-out;
  text-decoration: none !important;
}

.st-article-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--st-shadow-hover);
  border-color: var(--st-accent);
}

.st-card-media {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--st-bg-surface);
  overflow: hidden;
}

.st-card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s var(--st-ease);
}

.st-article-card:hover .st-card-media img {
  transform: scale(1.04);
}

.st-card-body {
  padding: 22px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.st-card-meta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 0.78rem;
}

.st-card-category {
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--st-accent);
  background: var(--st-accent-soft);
  padding: 3px 10px;
  border-radius: var(--st-radius-pill);
}

.st-card-readtime {
  color: var(--st-text-muted);
  font-weight: 600;
}

.st-card-title {
  font-size: 1.15rem;
  font-weight: 800;
  line-height: 1.4;
  color: var(--st-text);
  margin: 0 0 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.st-card-excerpt {
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--st-text-2);
  margin: 0 0 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex-grow: 1;
}

.st-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--st-border);
  font-size: 0.8125rem;
  color: var(--st-text-muted);
}

.st-card-author {
  font-weight: 700;
  color: var(--st-text);
}

/* GenerateBlocks Query Loop Overrides (Fixes Screenshot 2 Clumsy Alignment!) */
.gb-grid-wrapper {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)) !important;
  gap: 24px !important;
  margin-bottom: 40px !important;
}

.gb-grid-column {
  width: 100% !important;
  padding: 0 !important;
  margin: 0 !important;
}

.gb-grid-column .gb-container,
.gb-query-loop-item .gb-container {
  background: var(--st-card) !important;
  border: var(--st-card-border) !important;
  border-radius: var(--st-radius) !important;
  overflow: hidden !important;
  box-shadow: var(--st-shadow-card) !important;
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, border-color 0.2s ease-out !important;
}

.gb-grid-column .gb-container:hover,
.gb-query-loop-item .gb-container:hover {
  transform: translateY(-4px) !important;
  box-shadow: var(--st-shadow-hover) !important;
  border-color: var(--st-accent) !important;
}

.gb-grid-column .gb-block-image,
.gb-query-loop-item .gb-block-image {
  margin: 0 !important;
  width: 100% !important;
  aspect-ratio: 16 / 9 !important;
  overflow: hidden !important;
  background: #090E17 !important;
}

.gb-grid-column .gb-block-image img,
.gb-query-loop-item .gb-block-image img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  transition: transform 0.3s ease !important;
}

.gb-grid-column .gb-container:hover .gb-block-image img,
.gb-query-loop-item .gb-container:hover .gb-block-image img {
  transform: scale(1.04) !important;
}

.gb-grid-column .gb-headline,
.gb-query-loop-item .gb-headline {
  padding: 18px 20px 22px 20px !important;
  margin: 0 !important;
  flex-grow: 1 !important;
}

.gb-grid-column .gb-headline a,
.gb-query-loop-item .gb-headline a {
  color: var(--st-text) !important;
  font-size: 1.125rem !important;
  font-weight: 700 !important;
  line-height: 1.45 !important;
  text-decoration: none !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 2 !important;
  -webkit-box-orient: vertical !important;
  overflow: hidden !important;
  transition: color var(--st-transition) !important;
}

.gb-grid-column .gb-headline a:hover,
.gb-query-loop-item .gb-headline a:hover {
  color: var(--st-accent) !important;
}

/* Standard Archive / Category Article Cards */
body.archive article.post,
body.blog article.post {
  background: var(--st-card) !important;
  border: var(--st-card-border) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-shadow-card) !important;
  overflow: hidden !important;
  margin-bottom: 28px !important;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, border-color 0.2s ease-out !important;
}

body.archive article.post:hover,
body.blog article.post:hover {
  transform: translateY(-4px) !important;
  box-shadow: var(--st-shadow-hover) !important;
  border-color: var(--st-accent) !important;
}

body.archive article.post .inside-article,
body.blog article.post .inside-article {
  padding: 24px !important;
  background: transparent !important;
}

body.archive article.post .post-image,
body.blog article.post .post-image {
  margin: -24px -24px 20px -24px !important;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #090E17;
}

body.archive article.post .post-image img,
body.blog article.post .post-image img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  transition: transform 0.3s ease !important;
}

body.archive article.post:hover .post-image img,
body.blog article.post:hover .post-image img {
  transform: scale(1.04) !important;
}

body.archive h2.entry-title a,
body.blog h2.entry-title a {
  color: var(--st-text) !important;
  font-size: 1.35rem !important;
  font-weight: 800 !important;
  line-height: 1.35 !important;
  text-decoration: none !important;
  transition: color var(--st-transition) !important;
}

body.archive h2.entry-title a:hover,
body.blog h2.entry-title a:hover {
  color: var(--st-accent) !important;
}

body.archive .read-more-section .custom-readmore-button,
body.blog .read-more-section .custom-readmore-button {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 10px 20px !important;
  border-radius: var(--st-radius-pill) !important;
  background: var(--st-accent) !important;
  color: #FFFFFF !important;
  border: none !important;
  font-weight: 700 !important;
  font-size: 0.875rem !important;
  box-shadow: var(--st-btn-shadow) !important;
  text-decoration: none !important;
  transition: all var(--st-transition) !important;
}

body.archive .read-more-section .custom-readmore-button:hover,
body.blog .read-more-section .custom-readmore-button:hover {
  background: var(--st-accent-hover) !important;
  transform: translateY(-2px) !important;
  box-shadow: var(--st-btn-hover) !important;
}

/* ==========================================================================
   7. SIDEBAR & WIDGET CARD MODERNIZATION (Fixes Floating Widget Overflow!)
   ========================================================================== */

.sidebar {
  background: transparent !important;
  box-shadow: none !important;
}

.sidebar .inside-right-sidebar {
  display: flex !important;
  flex-direction: column !important;
  gap: 28px !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin: 0 !important;
}

/* Strip any nested container backgrounds/borders inside sidebar */
.sidebar .gb-container,
.sidebar .wp-block-group,
.sidebar .wp-block-group__inner-container,
.sidebar .has-background,
.sidebar .has-base-3-background-color {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin: 0 !important;
  border-radius: 0 !important;
}

/* Hide empty or redundant sidebar widgets (like empty block-29) */
.sidebar aside#block-29,
.sidebar .widget:empty,
.sidebar .gb-container:empty {
  display: none !important;
}

/* Individual Widget Cards - flow-root guarantees no internal float collapse */
.sidebar .widget {
  display: flow-root !important;
  clear: both !important;
  width: 100% !important;
  background: var(--st-card) !important;
  border: var(--st-card-border) !important;
  border-radius: var(--st-radius) !important;
  padding: 24px !important;
  margin-bottom: 0 !important;
  box-shadow: var(--st-shadow-card) !important;
  position: relative !important;
}

.sidebar .widget::after {
  content: "" !important;
  display: table !important;
  clear: both !important;
}

.sidebar .widget-title,
.sidebar h3.wp-block-heading {
  font-size: 0.875rem !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.08em !important;
  color: var(--st-text) !important;
  margin: 0 0 16px 0 !important;
  padding-bottom: 10px !important;
  border-bottom: 2px solid var(--st-accent) !important;
}

/* Sidebar Search Widget - UIStyleGuide Claymorphic Search */
.sidebar .wp-block-search {
  margin-bottom: 24px !important;
}

.sidebar .wp-block-search__inside-wrapper {
  display: flex !important;
  gap: 8px !important;
  border: none !important;
  background: transparent !important;
  padding: 0 !important;
}

.sidebar .wp-block-search__input {
  background: var(--st-card) !important;
  border: 2px solid var(--st-border) !important;
  border-radius: var(--st-radius-pill) !important;
  box-shadow: var(--st-input-shadow) !important;
  color: var(--st-text) !important;
  padding: 10px 18px !important;
  font-size: 0.9rem !important;
  outline: none !important;
  flex: 1 !important;
  transition: border-color 0.2s ease-out !important;
}

.sidebar .wp-block-search__input:focus {
  border-color: var(--st-accent) !important;
}

.sidebar .wp-block-search__button {
  background: var(--st-accent) !important;
  color: #FFFFFF !important;
  border: 2px solid rgba(255, 255, 255, 0.35) !important;
  border-radius: var(--st-radius-pill) !important;
  padding: 10px 20px !important;
  font-weight: 700 !important;
  font-size: 0.875rem !important;
  cursor: pointer !important;
  box-shadow: var(--st-btn-shadow) !important;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, background-color 0.2s ease-out !important;
}

.sidebar .wp-block-search__button:hover {
  background: var(--st-accent-hover) !important;
  box-shadow: var(--st-btn-hover) !important;
  transform: translateY(-2px) !important;
}

.sidebar .wp-block-search__button:active {
  transform: translateY(1px) scale(0.98) !important;
  box-shadow: var(--st-btn-active) !important;
}

/* Defeat ANY WordPress float leaks on latest posts, categories, or archives */
.sidebar .wp-block-latest-posts,
.sidebar .wp-block-latest-posts__list,
.sidebar .wp-block-categories-list,
.sidebar .wp-block-archives-list,
.sidebar ul.cat_widget,
.sidebar .alignleft,
.sidebar .alignright,
.sidebar .aligncenter {
  float: none !important;
  clear: both !important;
  display: block !important;
  width: 100% !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

.sidebar .wp-block-latest-posts li,
.sidebar .wp-block-latest-posts__list li {
  padding: 12px 0 !important;
  margin: 0 !important;
  border-bottom: 1px solid var(--st-border) !important;
  background: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.sidebar .wp-block-latest-posts li:last-child,
.sidebar .wp-block-latest-posts__list li:last-child {
  border-bottom: none !important;
  padding-bottom: 0 !important;
}

.sidebar .wp-block-latest-posts li a,
.sidebar .wp-block-latest-posts__list li a {
  color: var(--st-text) !important;
  font-size: 0.9rem !important;
  line-height: 1.45 !important;
  font-weight: 500 !important;
  text-decoration: none !important;
  display: block !important;
  transition: color var(--st-transition) !important;
}

.sidebar .wp-block-latest-posts li a:hover,
.sidebar .wp-block-latest-posts__list li a:hover {
  color: var(--st-accent) !important;
}

/* Categories List */
.sidebar .wp-block-categories-list {
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

.sidebar .wp-block-categories-list li {
  padding: 10px 0 !important;
  border-bottom: 1px solid var(--st-border) !important;
  font-size: 0.9rem !important;
  color: var(--st-text-muted) !important;
}

.sidebar .wp-block-categories-list li a {
  color: var(--st-text) !important;
  font-weight: 500 !important;
  text-decoration: none !important;
}

.sidebar .wp-block-categories-list li a:hover {
  color: var(--st-accent) !important;
}

/* ==========================================================================
   8. ARTICLE READING EXPERIENCE (POST PAGES)
   ========================================================================== */

.st-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  width: 0%;
  background: linear-gradient(90deg, var(--st-accent), var(--st-accent-cyan));
  z-index: 9999;
  transition: width 0.1s linear;
  pointer-events: none;
}

.single-post .site-content {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 32px 20px 64px;
}

.single-post .content-area {
  width: 100% !important;
  max-width: 100% !important;
}

.single-post .inside-article {
  max-width: var(--st-reading-width) !important;
  margin: 0 auto !important;
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

.st-breadcrumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.8125rem;
  color: var(--st-text-muted);
  margin-bottom: 20px;
}

.st-breadcrumbs a {
  color: var(--st-text-2);
  text-decoration: none;
}

.st-breadcrumbs a:hover {
  color: var(--st-accent);
}

.entry-header {
  margin-bottom: 32px;
}

h1.entry-title {
  font-size: clamp(1.9rem, 3.4vw, 2.75rem) !important;
  font-weight: 900 !important;
  line-height: 1.25 !important;
  letter-spacing: -0.025em !important;
  color: var(--st-text) !important;
  margin: 12px 0 16px 0 !important;
}

.entry-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.875rem;
  color: var(--st-text-2);
  margin-bottom: 28px !important;
}

.single-featured-image {
  border-radius: var(--st-radius);
  margin: 0 0 36px 0 !important;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  box-shadow: var(--st-shadow-card);
  border: 1px solid var(--st-border);
}

.entry-content {
  font-size: 1.0625rem;
  line-height: 1.78;
  color: var(--st-text);
}

.entry-content p {
  margin-bottom: 1.5em;
}

.entry-content h2.wp-block-heading,
.entry-content h2 {
  font-size: 1.75rem !important;
  font-weight: 800 !important;
  line-height: 1.3 !important;
  letter-spacing: -0.02em !important;
  color: var(--st-text) !important;
  margin-top: 2em !important;
  margin-bottom: 0.8em !important;
  padding-bottom: 0.4em !important;
  border-bottom: 1px solid var(--st-border) !important;
  scroll-margin-top: calc(var(--st-header-h) + 24px);
}

.entry-content h3.wp-block-heading,
.entry-content h3 {
  font-size: 1.35rem !important;
  font-weight: 700 !important;
  line-height: 1.35 !important;
  letter-spacing: -0.015em !important;
  color: var(--st-text) !important;
  margin-top: 1.6em !important;
  margin-bottom: 0.6em !important;
  scroll-margin-top: calc(var(--st-header-h) + 24px);
}

.entry-content ul,
.entry-content ol {
  margin: 0 0 1.5em 0;
  padding-left: 1.4em;
}

.entry-content li {
  margin-bottom: 0.5em;
}

.entry-content :not(pre) > code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875em;
  padding: 2px 6px;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  border: 1px solid rgba(37, 99, 235, 0.2);
  border-radius: 5px;
  word-break: break-word;
}

/* ==========================================================================
   9. SQL CODE BLOCKS & SYNTAX HIGHLIGHTING
   ========================================================================== */

.st-code-wrapper {
  position: relative;
  margin: 2em 0 !important;
  border-radius: var(--st-radius-sm);
  background: var(--st-code-bg);
  border: 1px solid var(--st-code-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3) !important;
  overflow: hidden;
}

.st-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--st-code-header);
  border-bottom: 1px solid var(--st-code-border);
}

.st-code-dots {
  display: flex;
  align-items: center;
  gap: 6px;
}

.st-code-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.st-code-dot.red    { background: #EF4444; }
.st-code-dot.yellow { background: #F59E0B; }
.st-code-dot.green  { background: #10B981; }

.st-code-lang {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94A3B8;
  background: rgba(255, 255, 255, 0.08);
  padding: 2px 8px;
  border-radius: 4px;
}

.st-code-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 4px;
  color: #CBD5E1;
  font-family: 'Inter', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--st-transition);
}

.st-code-copy-btn:hover {
  background: var(--st-accent);
  color: #FFFFFF;
}

.st-code-copy-btn.is-copied {
  background: #10B981 !important;
  color: #FFFFFF !important;
}

.wp-block-code,
.wp-block-preformatted,
pre.wp-block-code,
pre.wp-block-preformatted {
  margin: 0 !important;
  padding: 18px 20px !important;
  background: var(--st-code-bg) !important;
  border: none !important;
  border-radius: 0 !important;
  overflow-x: auto !important;
  -webkit-overflow-scrolling: touch;
}

.wp-block-code code,
.wp-block-preformatted code,
pre.wp-block-code,
pre.wp-block-preformatted {
  font-family: 'JetBrains Mono', Consolas, monospace !important;
  font-size: 0.875rem !important;
  line-height: 1.7 !important;
  color: var(--st-code-text) !important;
  white-space: pre !important;
  tab-size: 2 !important;
}

/* Syntax Highlighting */
.st-tok-kw      { color: #60A5FA; font-weight: 600; }
.st-tok-fn      { color: #F472B6; font-weight: 600; }
.st-tok-type    { color: #C084FC; font-weight: 500; }
.st-tok-str     { color: #34D399; }
.st-tok-num     { color: #FBBF24; }
.st-tok-comment { color: #64748B; font-style: italic; }
.st-tok-op      { color: #94A3B8; }

/* Table of Contents */
.st-toc {
  margin: 28px 0 !important;
  background: var(--st-card) !important;
  border: 1px solid var(--st-border) !important;
  border-radius: var(--st-radius-sm) !important;
  overflow: hidden;
  box-shadow: var(--st-shadow-card);
}

.st-toc summary.st-toc__toggle {
  padding: 12px 18px;
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--st-text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  list-style: none;
}

.st-toc summary::-webkit-details-marker { display: none; }

.st-toc__count {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 7px;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  border-radius: var(--st-radius-xs);
  margin-left: 8px;
}

.st-toc ol.st-toc__list {
  padding: 10px 18px 16px 36px !important;
  margin: 0 !important;
  border-top: 1px solid var(--st-border);
}

.st-toc li {
  margin-bottom: 6px;
  font-size: 0.875rem;
}

.st-toc li a {
  color: var(--st-text-2) !important;
  text-decoration: none !important;
}

.st-toc li a:hover,
.st-toc li a.is-active {
  color: var(--st-accent) !important;
  font-weight: 600;
}

/* In-Article Callout */
.rajudigitalservices-in-article-posts {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 16px !important;
  margin: 28px 0 !important;
  padding: 16px 20px !important;
  background: var(--st-accent-soft) !important;
  border: 1px solid rgba(37, 99, 235, 0.25) !important;
  border-left: 4px solid var(--st-accent) !important;
  border-radius: var(--st-radius-xs);
}

.rajudigitalservices-in-article-posts:before {
  content: 'RECOMMENDED' !important;
  font-size: 0.72rem !important;
  font-weight: 800 !important;
  letter-spacing: 0.06em !important;
  color: var(--st-accent) !important;
}

/* Responsive Tables */
.st-table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin: 2em 0;
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius-sm);
  box-shadow: var(--st-shadow-card);
  background: var(--st-card);
}

.entry-content table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
  margin: 0 !important;
}

.entry-content table th {
  background: var(--st-bg-surface);
  color: var(--st-text);
  font-weight: 700;
  padding: 12px 16px;
  text-align: left;
  border-bottom: 2px solid var(--st-border);
  white-space: nowrap;
}

.entry-content table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--st-border);
  vertical-align: top;
}

.entry-content table tr:last-child td {
  border-bottom: none;
}

/* ==========================================================================
   10. ARTICLE NAVIGATION (NEXT / PREV)
   ========================================================================== */

.st-article-footer-nav {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--st-border);
}

.st-post-nav-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 48px;
}

@media (max-width: 600px) {
  .st-post-nav-grid { grid-template-columns: 1fr; }
}

.st-nav-card {
  padding: 20px;
  background: var(--st-card);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius-sm);
  box-shadow: var(--st-shadow-card);
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: all var(--st-transition);
}

.st-nav-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--st-shadow-hover);
  border-color: var(--st-accent);
}

.st-nav-card-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--st-accent);
}

.st-nav-card-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--st-text);
  line-height: 1.4;
}

/* ==========================================================================
   11. PAGINATION STYLING
   ========================================================================== */

.gb-query-loop-pagination,
.paging-navigation .nav-links {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-wrap: wrap !important;
  gap: 8px !important;
  margin: 36px 0 !important;
}

.page-numbers,
.gb-button.page-numbers,
.paging-navigation a,
.paging-navigation span {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 40px !important;
  height: 40px !important;
  padding: 0 14px !important;
  border-radius: 8px !important;
  border: 1px solid var(--st-border) !important;
  background: var(--st-card) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', sans-serif !important;
  font-weight: 600 !important;
  font-size: 0.875rem !important;
  text-decoration: none !important;
  box-shadow: var(--st-shadow-card) !important;
  transition: all var(--st-transition) !important;
}

.page-numbers:hover,
.paging-navigation a:hover {
  border-color: var(--st-accent) !important;
  color: var(--st-accent) !important;
  transform: translateY(-1px);
}

.page-numbers.current,
.page-numbers.gb-block-is-current,
span.page-numbers.current {
  background: var(--st-accent) !important;
  color: #FFFFFF !important;
  border-color: var(--st-accent) !important;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35) !important;
}

/* ==========================================================================
   12. SEARCH MODAL (COMMAND PALETTE)
   ========================================================================== */

.st-search-modal {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: none;
  align-items: flex-start;
  justify-content: center;
  padding: 60px 20px 20px;
  background: rgba(15, 23, 42, 0.6);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  animation: stFadeIn 0.2s var(--st-ease) both;
}

.st-search-modal.is-open {
  display: flex;
}

.st-search-dialog {
  width: 100%;
  max-width: 640px;
  background: var(--st-bg-surface);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius);
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.45) !important;
  overflow: hidden;
  animation: stSlideDown 0.25s var(--st-ease) both;
}

.st-search-input-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--st-border);
}

.st-search-input {
  width: 100%;
  background: transparent;
  border: none;
  font-family: 'Inter', sans-serif;
  font-size: 1.05rem;
  color: var(--st-text);
  outline: none !important;
}

.st-search-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: var(--st-bg);
  border-bottom: 1px solid var(--st-border);
  overflow-x: auto;
}

.st-filter-chip {
  padding: 4px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: var(--st-radius-pill);
  background: var(--st-card);
  border: 1px solid var(--st-border);
  color: var(--st-text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: all var(--st-transition);
}

.st-filter-chip.is-active,
.st-filter-chip:hover {
  background: var(--st-accent);
  color: #FFFFFF;
  border-color: var(--st-accent);
}

.st-search-results {
  max-height: 380px;
  overflow-y: auto;
  padding: 10px 0;
}

.st-search-item {
  display: flex;
  flex-direction: column;
  padding: 12px 20px;
  text-decoration: none !important;
  border-left: 3px solid transparent;
  transition: all var(--st-transition);
}

.st-search-item:hover,
.st-search-item.is-selected {
  background: var(--st-accent-soft);
  border-left-color: var(--st-accent);
}

.st-search-item-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--st-text);
  margin-bottom: 4px;
}

.st-search-item-meta {
  font-size: 0.78rem;
  color: var(--st-text-muted);
  display: flex;
  align-items: center;
  gap: 12px;
}

.st-search-item-cat {
  color: var(--st-accent);
  font-weight: 600;
}

/* ==========================================================================
   13. FOOTER
   ========================================================================== */

.sqltips-footer-custom {
  background: var(--st-card) !important;
  border-top: 1px solid var(--st-border) !important;
  padding: 56px 0 32px !important;
  color: var(--st-text-2) !important;
  margin-top: 64px !important;
}

.sqltips-footer-grid {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  gap: 40px;
  margin-bottom: 48px;
}

@media (max-width: 900px) {
  .sqltips-footer-grid {
    grid-template-columns: 1fr 1fr;
    gap: 32px;
  }
}

@media (max-width: 500px) {
  .sqltips-footer-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}

.sqltips-footer-col h4 {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--st-text);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0 0 16px;
}

.sqltips-footer-col ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sqltips-footer-col ul li {
  margin-bottom: 10px;
}

.sqltips-footer-col ul li a {
  color: var(--st-text-2);
  font-size: 0.875rem;
  transition: color var(--st-transition);
}

.sqltips-footer-col ul li a:hover {
  color: var(--st-accent);
}

.sqltips-footer-bottom {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 24px 20px 0;
  border-top: 1px solid var(--st-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.8125rem;
  color: var(--st-text-muted);
}

footer.site-info,
#wp-bottom-menu {
  display: none !important;
}

/* ==========================================================================
   14. WPFORMS CLAYMORPHIC STYLING (Contact Us Form)
   ========================================================================== */

div.wpforms-container-full {
  margin: 0 !important;
  max-width: 720px !important;
}

div.wpforms-container-full .wpforms-form {
  background: var(--st-card) !important;
  border: var(--st-card-border) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-shadow-card) !important;
  padding: 36px 32px !important;
}

div.wpforms-container-full .wpforms-field {
  padding: 12px 0 !important;
}

div.wpforms-container-full .wpforms-field-label,
div.wpforms-container-full legend.wpforms-field-label {
  font-family: 'Inter', sans-serif !important;
  font-size: 0.95rem !important;
  font-weight: 700 !important;
  color: var(--st-text) !important;
  margin-bottom: 8px !important;
}

div.wpforms-container-full .wpforms-field-sublabel {
  font-size: 0.8rem !important;
  color: var(--st-text-muted) !important;
  margin-top: 6px !important;
}

div.wpforms-container-full .wpforms-required-label {
  color: var(--st-accent-rose) !important;
}

div.wpforms-container-full input[type="text"],
div.wpforms-container-full input[type="email"],
div.wpforms-container-full textarea {
  width: 100% !important;
  background: var(--st-bg) !important;
  border: 2px solid var(--st-border) !important;
  border-radius: var(--st-radius-sm) !important;
  box-shadow: var(--st-input-shadow) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', sans-serif !important;
  font-size: 0.95rem !important;
  padding: 12px 16px !important;
  outline: none !important;
  transition: all 0.2s ease-out !important;
}

div.wpforms-container-full input[type="text"]:focus,
div.wpforms-container-full input[type="email"]:focus,
div.wpforms-container-full textarea:focus {
  border-color: var(--st-accent) !important;
}

div.wpforms-container-full textarea {
  min-height: 140px !important;
  resize: vertical !important;
}

div.wpforms-container-full button.wpforms-submit {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 14px 36px !important;
  background: var(--st-accent) !important;
  color: #FFFFFF !important;
  font-family: 'Inter', sans-serif !important;
  font-size: 1rem !important;
  font-weight: 700 !important;
  border: 2px solid rgba(255, 255, 255, 0.35) !important;
  border-radius: var(--st-radius-pill) !important;
  box-shadow: var(--st-btn-shadow) !important;
  cursor: pointer !important;
  transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, background-color 0.2s ease-out !important;
  margin-top: 12px !important;
}

div.wpforms-container-full button.wpforms-submit:hover {
  background: var(--st-accent-hover) !important;
  box-shadow: var(--st-btn-hover) !important;
  transform: translateY(-2px) !important;
}

div.wpforms-container-full button.wpforms-submit:active {
  transform: translateY(1px) scale(0.98) !important;
  box-shadow: var(--st-btn-active) !important;
}

/* ==========================================================================
   15. ANIMATIONS & ACCESSIBILITY
   ========================================================================== */

@keyframes stFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes stSlideDown {
  from { opacity: 0; transform: translateY(-16px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Prevent horizontal overflow */
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
}
"""

Path(r"d:\github apps\sqltips\sqltips-redesign.css").write_text(css, encoding="utf-8")
print("Refined High-Precision Design System written to sqltips-redesign.css!")
