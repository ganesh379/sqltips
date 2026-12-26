import re
from pathlib import Path

css_content = """/* ==========================================================================
   SQLTips.in — Bold Expressive Claymorphism Design System
   Global Design System & Editorial Stylesheet
   Version : 5.0 (Claymorphic Edition)
   ========================================================================== */

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

/* ==========================================================================
   1. CLAYMORPHISM DESIGN TOKENS (LIGHT & DARK MODE)
   ========================================================================== */

:root {
  /* -- Canvas & Backgrounds (Light Theme) ------------------------------- */
  --st-bg:              #EEF2F6;   /* Soft porcelain clay canvas                 */
  --st-bg-alt:          #E2E8F0;
  --st-bg-surface:      #F8FAFC;
  --st-card:            #FFFFFF;   /* Pure white clay surface                    */
  --st-card-hover:      #FFFFFF;

  /* -- Typography & Inks ------------------------------------------------ */
  --st-text:            #0F172A;   /* Deep slate ink - 100% visible contrast     */
  --st-text-2:          #475569;   /* Slate secondary body text                  */
  --st-text-muted:      #64748B;   /* Slate caption metadata                     */
  --st-border:          rgba(255, 255, 255, 0.8);
  --st-border-2:        #CBD5E1;

  /* -- Accent Colors ----------------------------------------------------- */
  --st-accent:          #2563EB;   /* Tech Sapphire / Royal Blue                 */
  --st-accent-hover:    #1D4ED8;
  --st-accent-soft:     #EFF6FF;   /* Soft blue tint                             */
  --st-accent-cyan:     #06B6D4;   /* Cyan secondary accent                      */
  --st-accent-emerald:  #10B981;   /* Success green                              */
  --st-accent-amber:    #F59E0B;   /* Warning amber                              */
  --st-accent-rose:     #F43F5E;   /* Error badge                                */

  /* -- Code Surfaces ----------------------------------------------------- */
  --st-code-bg:         #0A0F1D;   /* Inset dark clay terminal                   */
  --st-code-header:     #111827;
  --st-code-border:     rgba(255, 255, 255, 0.08);
  --st-code-text:       #F1F5F9;
  --st-code-num:        #475569;

  /* -- Claymorphic 3D Dual Inset & Drop Shadows (Light Mode) ------------ */
  --st-clay-card:       14px 18px 36px rgba(160, 175, 195, 0.36), -8px -8px 22px #FFFFFF, inset 2px 2px 5px rgba(255, 255, 255, 0.95), inset -2px -2px 5px rgba(160, 175, 195, 0.22);
  --st-clay-card-hover: 20px 28px 48px rgba(160, 175, 195, 0.48), -10px -10px 26px #FFFFFF, inset 3px 3px 6px #FFFFFF, inset -3px -3px 6px rgba(160, 175, 195, 0.28);
  --st-clay-btn:        6px 12px 22px rgba(37, 99, 235, 0.42), inset 2px 2px 4px rgba(255, 255, 255, 0.45), inset -3px -3px 6px rgba(0, 0, 0, 0.22);
  --st-clay-btn-active: 2px 4px 10px rgba(37, 99, 235, 0.4), inset 3px 3px 5px rgba(0, 0, 0, 0.3), inset -2px -2px 4px rgba(255, 255, 255, 0.25);
  --st-clay-inset:      inset 4px 4px 8px rgba(160, 175, 195, 0.32), inset -4px -4px 8px #FFFFFF;
  --st-clay-nav:        12px 18px 32px rgba(160, 175, 195, 0.32), -8px -8px 20px #FFFFFF, inset 2px 2px 4px rgba(255, 255, 255, 0.95), inset -2px -2px 4px rgba(160, 175, 195, 0.2);
  --st-clay-pill:       6px 10px 18px rgba(160, 175, 195, 0.3), -4px -4px 10px #FFFFFF, inset 2px 2px 4px rgba(255, 255, 255, 0.85), inset -2px -2px 4px rgba(160, 175, 195, 0.2);

  /* Legacy fallbacks */
  --st-shadow-xs:       var(--st-clay-pill);
  --st-shadow-sm:       var(--st-clay-card);
  --st-shadow:          var(--st-clay-card);
  --st-shadow-md:       var(--st-clay-card-hover);
  --st-shadow-lg:       var(--st-clay-card-hover);

  /* -- Rounded Clay Geometry --------------------------------------------- */
  --st-radius-xs:       8px;
  --st-radius-sm:       14px;
  --st-radius:          24px;
  --st-radius-lg:       32px;
  --st-radius-xl:       40px;
  --st-radius-pill:     9999px;

  /* -- Motion ------------------------------------------------------------ */
  --st-ease:            cubic-bezier(0.16, 1, 0.3, 1);
  --st-ease-bounce:     cubic-bezier(0.34, 1.56, 0.64, 1);
  --st-transition:      0.24s var(--st-ease);

  /* -- Sizing & Measures ------------------------------------------------- */
  --st-header-h:        72px;
  --st-reading-width:   760px;
  --st-container-width: 1240px;

  /* GeneratePress overrides */
  --accent:             #2563EB !important;
  --contrast:           #0F172A !important;
  --contrast-2:         #475569 !important;
  --contrast-3:         #64748B !important;
  --base:               #EEF2F6 !important;
  --base-2:             #EEF2F6 !important;
  --base-3:             #FFFFFF !important;
}

/* ==========================================================================
   DARK MODE CLAY TOKENS
   ========================================================================== */

html[data-theme="dark"],
body.dark-theme {
  --st-bg:              #0B1220;   /* Deep technical slate navy                  */
  --st-bg-alt:          #0F172A;
  --st-bg-surface:      #131E33;
  --st-card:            #152238;   /* Velvety elevated dark clay                 */
  --st-card-hover:      #1A2B47;

  --st-text:            #F8FAFC;   /* Crisp white text                           */
  --st-text-2:          #94A3B8;   /* Soft slate secondary                       */
  --st-text-muted:      #64748B;
  --st-border:          rgba(255, 255, 255, 0.08);
  --st-border-2:        rgba(255, 255, 255, 0.14);

  --st-accent:          #3B82F6;   /* Radiant tech blue                          */
  --st-accent-hover:    #60A5FA;
  --st-accent-soft:     rgba(59, 130, 246, 0.18);
  --st-accent-cyan:     #22D3EE;

  --st-code-bg:         #070B14;   /* Inset terminal black clay                  */
  --st-code-header:     #0D1524;
  --st-code-border:     rgba(255, 255, 255, 0.06);
  --st-code-text:       #F1F5F9;
  --st-code-num:        #475569;

  /* Clay Dual Inset & Drop Shadows (Dark Mode) */
  --st-clay-card:       16px 24px 44px rgba(0, 0, 0, 0.7), -6px -6px 20px rgba(255, 255, 255, 0.04), inset 2px 2px 4px rgba(255, 255, 255, 0.12), inset -3px -3px 6px rgba(0, 0, 0, 0.65);
  --st-clay-card-hover: 22px 32px 56px rgba(0, 0, 0, 0.85), -8px -8px 24px rgba(255, 255, 255, 0.06), inset 3px 3px 6px rgba(255, 255, 255, 0.18), inset -4px -4px 8px rgba(0, 0, 0, 0.75);
  --st-clay-btn:        8px 16px 28px rgba(59, 130, 246, 0.45), inset 3px 3px 5px rgba(255, 255, 255, 0.4), inset -3px -3px 6px rgba(0, 0, 0, 0.35);
  --st-clay-btn-active: 3px 6px 14px rgba(59, 130, 246, 0.4), inset 4px 4px 6px rgba(0, 0, 0, 0.4), inset -2px -2px 4px rgba(255, 255, 255, 0.25);
  --st-clay-inset:      inset 4px 4px 8px rgba(0, 0, 0, 0.7), inset -3px -3px 6px rgba(255, 255, 255, 0.04);
  --st-clay-nav:        14px 22px 36px rgba(0, 0, 0, 0.65), -6px -6px 18px rgba(255, 255, 255, 0.04), inset 2px 2px 4px rgba(255, 255, 255, 0.12), inset -2px -2px 4px rgba(0, 0, 0, 0.55);
  --st-clay-pill:       6px 10px 20px rgba(0, 0, 0, 0.55), -4px -4px 10px rgba(255, 255, 255, 0.03), inset 2px 2px 4px rgba(255, 255, 255, 0.1), inset -2px -2px 4px rgba(0, 0, 0, 0.5);

  --st-shadow-xs:       var(--st-clay-pill);
  --st-shadow-sm:       var(--st-clay-card);
  --st-shadow:          var(--st-clay-card);
  --st-shadow-md:       var(--st-clay-card-hover);
  --st-shadow-lg:       var(--st-clay-card-hover);

  --accent:             #3B82F6 !important;
  --contrast:           #F8FAFC !important;
  --contrast-2:         #94A3B8 !important;
  --contrast-3:         #64748B !important;
  --base:               #0B1220 !important;
  --base-2:             #0B1220 !important;
  --base-3:             #152238 !important;
}

/* ==========================================================================
   2. RESET & BASE ELEMENTS
   ========================================================================== */

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: calc(var(--st-header-h) + 24px);
  -webkit-text-size-adjust: 100%;
}

body {
  background-color: var(--st-bg) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important;
  font-size: 16px;
  line-height: 1.65;
  letter-spacing: -0.011em;
  margin: 0;
  padding: 0;
  transition: background-color var(--st-transition), color var(--st-transition);
}

/* Homepage full-width layout override */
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

body.home .inside-article {
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
}

body.home #right-sidebar {
  display: none !important;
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
  outline: 3px solid var(--st-accent) !important;
  outline-offset: 3px !important;
  border-radius: var(--st-radius-sm);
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
   3. FLOATING CLAY PILL HEADER
   ========================================================================== */

.site-header {
  position: sticky !important;
  top: 14px !important;
  z-index: 1000 !important;
  width: calc(100% - 32px) !important;
  max-width: var(--st-container-width) !important;
  margin: 12px auto 0 !important;
  background: var(--st-card) !important;
  border-radius: var(--st-radius-lg) !important;
  box-shadow: var(--st-clay-nav) !important;
  border: 1px solid var(--st-border) !important;
  padding: 0 !important;
  transition: all var(--st-transition) !important;
}

html[data-theme="dark"] .site-header {
  background: var(--st-card) !important;
  box-shadow: var(--st-clay-nav) !important;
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
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  filter: drop-shadow(0 4px 8px rgba(37, 99, 235, 0.35));
  transition: transform var(--st-transition);
}

.sqltips-brand-logo:hover .sqltips-brand-icon {
  transform: scale(1.08) rotate(3deg);
}

.sqltips-brand-text {
  font-size: 1.4rem;
  font-weight: 900;
  letter-spacing: -0.03em;
  color: var(--st-text) !important; /* Never white on white */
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
  padding: 3px 8px;
  border-radius: var(--st-radius-pill);
  margin-left: 8px;
  box-shadow: var(--st-clay-pill);
  border: 1px solid rgba(37, 99, 235, 0.2);
}

/* Desktop Navigation Links */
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
  gap: 6px !important;
}

.main-navigation .main-nav ul li a {
  font-family: 'Inter', sans-serif !important;
  font-size: 0.9375rem !important;
  font-weight: 600 !important;
  color: var(--st-text-2) !important;
  padding: 9px 16px !important;
  border-radius: var(--st-radius-pill) !important;
  line-height: 1.4 !important;
  display: inline-flex !important;
  align-items: center !important;
  transition: all var(--st-transition) !important;
  border: 1px solid transparent;
}

.main-navigation .main-nav ul li a:hover {
  color: var(--st-accent) !important;
  background: var(--st-card) !important;
  box-shadow: var(--st-clay-pill) !important;
  transform: translateY(-2px);
}

.main-navigation .main-nav ul li[class*="current-menu-"] a,
.main-navigation .main-nav ul li.active a {
  color: var(--st-accent) !important;
  background: var(--st-accent-soft) !important;
  box-shadow: var(--st-clay-pill) !important;
  font-weight: 700 !important;
}

/* Header Actions: Search & Theme Toggle */
.st-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.st-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  background: var(--st-card);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  color: var(--st-text-2);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--st-transition);
}

.st-search-trigger:hover {
  transform: translateY(-2px);
  color: var(--st-accent);
  box-shadow: var(--st-clay-card);
}

.st-search-trigger:active {
  transform: translateY(1px) scale(0.97);
  box-shadow: var(--st-clay-inset);
}

.st-search-trigger .st-kbd {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.72rem;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  border-radius: 6px;
  padding: 2px 6px;
  font-weight: 700;
}

.st-theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--st-card);
  border: 1px solid var(--st-border);
  box-shadow: var(--st-clay-pill);
  color: var(--st-text);
  cursor: pointer;
  transition: all var(--st-transition);
}

.st-theme-toggle:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: var(--st-clay-card);
  color: var(--st-accent);
}

.st-theme-toggle:active {
  transform: translateY(2px) scale(0.94);
  box-shadow: var(--st-clay-inset);
}

.st-theme-toggle svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Icon visibility */
html:not([data-theme="dark"]) .st-theme-toggle .icon-sun { display: none; }
html:not([data-theme="dark"]) .st-theme-toggle .icon-moon { display: block; }
html[data-theme="dark"] .st-theme-toggle .icon-moon { display: none; }
html[data-theme="dark"] .st-theme-toggle .icon-sun { display: block; stroke: #FBBF24; }

/* Mobile Menu Control */
.mobile-menu-control-wrapper .menu-toggle {
  background: var(--st-card) !important;
  box-shadow: var(--st-clay-pill) !important;
  border-radius: var(--st-radius-pill) !important;
  border: 1px solid var(--st-border) !important;
  padding: 10px 14px !important;
  color: var(--st-text) !important;
}

@media (max-width: 768px) {
  .site-header {
    width: calc(100% - 20px) !important;
    top: 10px !important;
    border-radius: var(--st-radius) !important;
  }
  .inside-header {
    padding: 0 16px !important;
    height: 64px !important;
  }
  .st-search-trigger .st-search-label,
  .st-search-trigger .st-kbd {
    display: none;
  }
  .st-search-trigger {
    padding: 10px;
    border-radius: 50%;
    width: 42px;
    height: 42px;
    justify-content: center;
  }
}

/* ==========================================================================
   4. CLAYMORPHIC HERO SECTION
   ========================================================================== */

.sqltips-hero {
  padding: 48px 44px !important;
  background: var(--st-card) !important;
  border-radius: var(--st-radius-lg) !important;
  box-shadow: var(--st-clay-card) !important;
  border: 1px solid var(--st-border) !important;
  margin: 32px 0 56px 0 !important;
  position: relative;
  overflow: hidden;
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
    padding: 32px 24px !important;
    border-radius: var(--st-radius) !important;
  }
  .sqltips-hero-container {
    grid-template-columns: 1fr;
    gap: 36px;
  }
}

.sqltips-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 18px;
  background: var(--st-accent-soft);
  border: 1px solid rgba(37, 99, 235, 0.25);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--st-accent);
  margin-bottom: 24px;
}

.sqltips-hero-badge::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--st-accent);
  box-shadow: 0 0 10px var(--st-accent);
}

/* Hero Title with 100% High Contrast */
.sqltips-hero-title,
.sqltips-hero h1 {
  font-size: clamp(2.1rem, 4.4vw, 3.4rem) !important;
  font-weight: 900 !important;
  line-height: 1.15 !important;
  letter-spacing: -0.035em !important;
  margin: 0 0 20px 0 !important;
}

.st-hero-line,
.st-hero-line1,
.st-hero-line2 {
  display: block;
  color: var(--st-text) !important; /* Always visible in light & dark */
}

.st-hero-accent,
.hero-accent {
  display: block;
  background: linear-gradient(135deg, var(--st-accent) 0%, var(--st-accent-cyan) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 2px 8px rgba(37, 99, 235, 0.25));
}

.sqltips-hero p.hero-desc {
  font-size: 1.125rem;
  line-height: 1.65;
  color: var(--st-text-2) !important;
  margin: 0 0 32px 0;
  max-width: 580px;
}

/* Clay Inset Search Capsule */
.sqltips-hero-search {
  position: relative;
  max-width: 540px;
  margin-bottom: 28px;
}

.sqltips-hero-search-input {
  width: 100%;
  height: 56px;
  padding: 0 124px 0 52px;
  background: var(--st-bg-surface) !important;
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-inset) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', sans-serif;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all var(--st-transition);
  cursor: pointer;
}

.sqltips-hero-search-input:focus,
.sqltips-hero-search-input:hover {
  border-color: var(--st-accent);
}

.sqltips-hero-search-icon {
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--st-text-muted);
  pointer-events: none;
}

.sqltips-hero-search-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  height: 42px;
  padding: 0 20px;
  background: var(--st-accent);
  color: #FFFFFF !important;
  border: none;
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-btn);
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--st-transition);
}

.sqltips-hero-search-btn:hover {
  transform: translateY(-50%) scale(1.03);
}

.sqltips-hero-search-btn:active {
  transform: translateY(-50%) scale(0.96);
  box-shadow: var(--st-clay-btn-active);
}

/* Clay Buttons */
.sqltips-hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 32px;
}

.sqltips-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 13px 26px;
  border-radius: var(--st-radius-pill);
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none !important;
  cursor: pointer;
  transition: all var(--st-transition);
}

.sqltips-btn.primary {
  background: linear-gradient(135deg, var(--st-accent) 0%, #1D4ED8 100%);
  color: #FFFFFF !important;
  box-shadow: var(--st-clay-btn);
  border: none;
}

.sqltips-btn.primary:hover {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 10px 18px 30px rgba(37, 99, 235, 0.5), inset 3px 3px 6px rgba(255, 255, 255, 0.5), inset -3px -3px 6px rgba(0, 0, 0, 0.3);
}

.sqltips-btn.primary:active {
  transform: translateY(1px) scale(0.96);
  box-shadow: var(--st-clay-btn-active);
}

.sqltips-btn.secondary {
  background: var(--st-card);
  color: var(--st-text) !important;
  border: 1px solid var(--st-border);
  box-shadow: var(--st-clay-pill);
}

.sqltips-btn.secondary:hover {
  color: var(--st-accent) !important;
  transform: translateY(-3px);
  box-shadow: var(--st-clay-card);
}

.sqltips-btn.secondary:active {
  transform: translateY(1px) scale(0.96);
  box-shadow: var(--st-clay-inset);
}

.sqltips-hero-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  font-size: 0.875rem;
  color: var(--st-text-2);
}

.sqltips-hero-stat strong {
  color: var(--st-text);
  font-weight: 800;
}

/* Clay SQL Editor Preview */
.sqltips-editor-preview {
  background: var(--st-code-bg);
  border: 1px solid var(--st-code-border);
  border-radius: var(--st-radius);
  overflow: hidden;
  box-shadow: var(--st-clay-card-hover) !important;
  position: relative;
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
  width: 11px;
  height: 11px;
  border-radius: 50%;
  box-shadow: inset 1px 1px 2px rgba(255, 255, 255, 0.6), inset -1px -1px 2px rgba(0, 0, 0, 0.3);
}
.sqltips-editor-dot.red    { background: #EF4444; }
.sqltips-editor-dot.yellow { background: #F59E0B; }
.sqltips-editor-dot.green  { background: #10B981; }

.sqltips-editor-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.78rem;
  font-weight: 600;
  color: #94A3B8;
  background: rgba(255, 255, 255, 0.08);
  padding: 4px 12px;
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-inset);
}

.sqltips-editor-code {
  padding: 20px 24px;
  margin: 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.86rem;
  line-height: 1.75;
  color: var(--st-code-text);
  overflow-x: auto;
  box-shadow: inset 3px 3px 8px rgba(0, 0, 0, 0.8), inset -2px -2px 6px rgba(255, 255, 255, 0.04);
}

/* ==========================================================================
   5. PUFFY CLAY TOPIC CARDS
   ========================================================================== */

.st-section-header {
  margin-bottom: 32px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.st-section-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.st-section-kicker {
  font-size: 0.8125rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--st-accent);
}

.st-section-title {
  font-size: 1.75rem !important;
  font-weight: 900 !important;
  color: var(--st-text) !important;
  margin: 0 !important;
  letter-spacing: -0.025em !important;
}

.st-section-link {
  font-size: 0.9375rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  background: var(--st-card);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  color: var(--st-accent) !important;
  transition: all var(--st-transition);
}

.st-section-link:hover {
  transform: translateY(-2px);
  box-shadow: var(--st-clay-card);
}

.sqltips-topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 28px;
  margin-bottom: 64px;
}

.sqltips-topic-card {
  background: var(--st-card);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius);
  box-shadow: var(--st-clay-card);
  padding: 28px;
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  transition: all var(--st-transition);
  position: relative;
  overflow: hidden;
}

.sqltips-topic-card:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: var(--st-clay-card-hover);
  border-color: var(--st-accent);
}

.sqltips-topic-card:active {
  transform: translateY(1px) scale(0.98);
  box-shadow: var(--st-clay-pill);
}

.sqltips-topic-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  box-shadow: var(--st-clay-pill);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  transition: transform var(--st-transition);
}

.sqltips-topic-card:hover .sqltips-topic-icon-wrap {
  transform: scale(1.12) rotate(6deg);
}

.sqltips-topic-title {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--st-text);
  margin: 0 0 10px;
  line-height: 1.35;
}

.sqltips-topic-desc {
  font-size: 0.875rem;
  color: var(--st-text-2);
  line-height: 1.6;
  margin: 0 0 20px;
  flex-grow: 1;
}

.sqltips-topic-meta {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--st-accent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--st-border);
}

/* ==========================================================================
   6. CLAY ARTICLE CARDS (EDITORIAL GRID)
   ========================================================================== */

.sqltips-articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 32px;
  margin-bottom: 64px;
}

@media (max-width: 640px) {
  .sqltips-articles-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}

.st-article-card {
  background: var(--st-card);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius);
  box-shadow: var(--st-clay-card);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all var(--st-transition);
  text-decoration: none !important;
}

.st-article-card:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: var(--st-clay-card-hover);
  border-color: var(--st-accent);
}

.st-card-media {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--st-bg-surface);
  overflow: hidden;
  border-bottom: 1px solid var(--st-border);
}

.st-card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s var(--st-ease);
}

.st-article-card:hover .st-card-media img {
  transform: scale(1.06);
}

.st-card-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.st-card-meta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 0.78rem;
}

.st-card-category {
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--st-accent);
  background: var(--st-accent-soft);
  padding: 4px 12px;
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
}

.st-card-readtime {
  color: var(--st-text-muted);
  font-weight: 600;
}

.st-card-title {
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1.4;
  color: var(--st-text);
  margin: 0 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.st-card-excerpt {
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--st-text-2);
  margin: 0 0 20px;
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
  padding-top: 16px;
  border-top: 1px solid var(--st-border);
  font-size: 0.8125rem;
  color: var(--st-text-muted);
}

.st-card-author {
  font-weight: 700;
  color: var(--st-text);
}

/* ==========================================================================
   7. ARTICLE READING EXPERIENCE (CLAY REFINEMENT)
   ========================================================================== */

/* Reading progress bar */
.st-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 4px;
  width: 0%;
  background: linear-gradient(90deg, var(--st-accent), var(--st-accent-cyan));
  z-index: 9999;
  transition: width 0.1s linear;
  pointer-events: none;
}

.single-post .site-content {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 36px 20px 64px;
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

/* Breadcrumbs */
.st-breadcrumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.8125rem;
  color: var(--st-text-muted);
  margin-bottom: 24px;
  padding: 10px 18px;
  background: var(--st-card);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  width: fit-content;
}

.st-breadcrumbs a {
  color: var(--st-text-2);
  text-decoration: none;
  font-weight: 600;
}

.st-breadcrumbs a:hover {
  color: var(--st-accent);
}

/* Article Header */
.entry-header {
  margin-bottom: 36px;
}

h1.entry-title {
  font-size: clamp(2rem, 3.6vw, 2.85rem) !important;
  font-weight: 900 !important;
  line-height: 1.25 !important;
  letter-spacing: -0.025em !important;
  color: var(--st-text) !important;
  margin: 14px 0 18px 0 !important;
}

.entry-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.875rem;
  color: var(--st-text-2);
  padding: 12px 20px;
  background: var(--st-card);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  width: fit-content;
  margin-bottom: 32px !important;
}

.single-featured-image {
  border-radius: var(--st-radius-lg);
  margin: 0 0 40px 0 !important;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  box-shadow: var(--st-clay-card);
  border: 1px solid var(--st-border);
}

/* Article Body Typography */
.entry-content {
  font-size: 1.08rem;
  line-height: 1.8;
  color: var(--st-text);
}

.entry-content p {
  margin-bottom: 1.6em;
}

.entry-content h2.wp-block-heading,
.entry-content h2 {
  font-size: 1.8rem !important;
  font-weight: 900 !important;
  line-height: 1.3 !important;
  letter-spacing: -0.02em !important;
  color: var(--st-text) !important;
  margin-top: 2.2em !important;
  margin-bottom: 0.8em !important;
  padding-bottom: 0.4em !important;
  border-bottom: 2px solid var(--st-border) !important;
  scroll-margin-top: calc(var(--st-header-h) + 24px);
}

.entry-content h3.wp-block-heading,
.entry-content h3 {
  font-size: 1.4rem !important;
  font-weight: 800 !important;
  line-height: 1.35 !important;
  letter-spacing: -0.015em !important;
  color: var(--st-text) !important;
  margin-top: 1.8em !important;
  margin-bottom: 0.6em !important;
  scroll-margin-top: calc(var(--st-header-h) + 24px);
}

.entry-content ul,
.entry-content ol {
  margin: 0 0 1.6em 0;
  padding-left: 1.5em;
}

.entry-content li {
  margin-bottom: 0.6em;
}

/* Inline code pill */
.entry-content :not(pre) > code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.88em;
  padding: 3px 8px;
  background: var(--st-card);
  color: var(--st-accent);
  box-shadow: var(--st-clay-pill);
  border-radius: var(--st-radius-pill);
  word-break: break-word;
  font-weight: 600;
}

/* ==========================================================================
   8. CLAY SQL CODE BLOCKS & SYNTAX HIGHLIGHTING
   ========================================================================== */

.st-code-wrapper {
  position: relative;
  margin: 2.4em 0 !important;
  border-radius: var(--st-radius);
  background: var(--st-code-bg);
  border: 1px solid var(--st-code-border);
  box-shadow: var(--st-clay-card-hover) !important;
  overflow: hidden;
}

.st-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  background: var(--st-code-header);
  border-bottom: 1px solid var(--st-code-border);
}

.st-code-dots {
  display: flex;
  align-items: center;
  gap: 7px;
}

.st-code-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: inset 1px 1px 2px rgba(255, 255, 255, 0.6), inset -1px -1px 2px rgba(0, 0, 0, 0.4);
}
.st-code-dot.red    { background: #EF4444; }
.st-code-dot.yellow { background: #F59E0B; }
.st-code-dot.green  { background: #10B981; }

.st-code-lang {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94A3B8;
  background: rgba(255, 255, 255, 0.08);
  padding: 3px 10px;
  border-radius: var(--st-radius-pill);
}

.st-code-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  color: #CBD5E1;
  font-family: 'Inter', sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--st-transition);
}

.st-code-copy-btn:hover {
  background: var(--st-accent);
  color: #FFFFFF;
  transform: translateY(-2px);
}

.st-code-copy-btn:active {
  transform: translateY(1px) scale(0.95);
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
  padding: 20px 24px !important;
  background: var(--st-code-bg) !important;
  border: none !important;
  border-radius: 0 !important;
  overflow-x: auto !important;
  -webkit-overflow-scrolling: touch;
  box-shadow: inset 3px 3px 8px rgba(0, 0, 0, 0.8), inset -2px -2px 6px rgba(255, 255, 255, 0.04);
}

.wp-block-code code,
.wp-block-preformatted code,
pre.wp-block-code,
pre.wp-block-preformatted {
  font-family: 'JetBrains Mono', Consolas, Monaco, monospace !important;
  font-size: 0.88rem !important;
  line-height: 1.75 !important;
  color: var(--st-code-text) !important;
  white-space: pre !important;
  tab-size: 2 !important;
}

/* Syntax Highlighting Tokens */
.st-tok-kw      { color: #60A5FA; font-weight: 700; }
.st-tok-fn      { color: #F472B6; font-weight: 700; }
.st-tok-type    { color: #C084FC; font-weight: 600; }
.st-tok-str     { color: #34D399; }
.st-tok-num     { color: #FBBF24; }
.st-tok-comment { color: #64748B; font-style: italic; }
.st-tok-op      { color: #94A3B8; }

/* ==========================================================================
   9. CLAY TABLE OF CONTENTS & IN-ARTICLE CALLOUTS
   ========================================================================== */

.st-toc {
  margin: 32px 0 !important;
  background: var(--st-card) !important;
  border: 1px solid var(--st-border) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-clay-card) !important;
  overflow: hidden;
}

.st-toc summary.st-toc__toggle {
  padding: 16px 24px;
  font-weight: 800;
  font-size: 1rem;
  color: var(--st-text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  list-style: none;
}

.st-toc summary::-webkit-details-marker { display: none; }

.st-toc__count {
  font-size: 0.78rem;
  font-weight: 700;
  padding: 3px 10px;
  background: var(--st-accent-soft);
  color: var(--st-accent);
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  margin-left: 10px;
}

.st-toc ol.st-toc__list {
  padding: 12px 24px 20px 44px !important;
  margin: 0 !important;
  border-top: 1px solid var(--st-border);
}

.st-toc li {
  margin-bottom: 8px;
  font-size: 0.92rem;
}

.st-toc li a {
  color: var(--st-text-2) !important;
  text-decoration: none !important;
  transition: color var(--st-transition);
}

.st-toc li a:hover,
.st-toc li a.is-active {
  color: var(--st-accent) !important;
  font-weight: 700;
}

/* In-Article Callout */
.rajudigitalservices-in-article-posts {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 18px !important;
  margin: 32px 0 !important;
  padding: 20px 24px !important;
  background: var(--st-card) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-clay-card) !important;
  border-left: 6px solid var(--st-accent) !important;
}

.rajudigitalservices-in-article-posts:before {
  content: 'RECOMMENDED' !important;
  font-size: 0.75rem !important;
  font-weight: 800 !important;
  letter-spacing: 0.08em !important;
  color: var(--st-accent) !important;
  background: var(--st-accent-soft) !important;
  padding: 4px 10px !important;
  border-radius: var(--st-radius-pill) !important;
  box-shadow: var(--st-clay-pill) !important;
}

/* Responsive Tables */
.st-table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin: 2.2em 0;
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius);
  box-shadow: var(--st-clay-card);
  background: var(--st-card);
}

.entry-content table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
  margin: 0 !important;
}

.entry-content table th {
  background: var(--st-bg-surface);
  color: var(--st-text);
  font-weight: 800;
  padding: 14px 18px;
  text-align: left;
  border-bottom: 2px solid var(--st-border);
  white-space: nowrap;
}

.entry-content table td {
  padding: 14px 18px;
  border-bottom: 1px solid var(--st-border);
  vertical-align: top;
}

.entry-content table tr:last-child td {
  border-bottom: none;
}

/* ==========================================================================
   10. CLAY ARTICLE FOOTER NAVIGATION & RELATED
   ========================================================================== */

.st-article-footer-nav {
  margin-top: 56px;
  padding-top: 36px;
  border-top: 2px solid var(--st-border);
}

.st-post-nav-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 56px;
}

@media (max-width: 600px) {
  .st-post-nav-grid { grid-template-columns: 1fr; }
}

.st-nav-card {
  padding: 24px;
  background: var(--st-card);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius);
  box-shadow: var(--st-clay-card);
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: all var(--st-transition);
}

.st-nav-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--st-clay-card-hover);
  border-color: var(--st-accent);
}

.st-nav-card-label {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--st-accent);
}

.st-nav-card-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--st-text);
  line-height: 1.4;
}

/* ==========================================================================
   11. ARCHIVE, CATEGORY & BLOG FEED (CLAY CARDS)
   ========================================================================== */

.archive .site-content,
.blog .site-content,
.search .site-content,
.category .site-content {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 36px 20px 64px;
}

.page-header {
  margin-bottom: 40px !important;
  padding: 32px 36px !important;
  background: var(--st-card) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-clay-card) !important;
  border: 1px solid var(--st-border) !important;
}

.page-header::before {
  content: "TOPIC TRACK & GUIDES";
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--st-accent);
  background: var(--st-accent-soft);
  padding: 4px 12px;
  border-radius: var(--st-radius-pill);
  box-shadow: var(--st-clay-pill);
  margin-bottom: 12px;
}

h1.page-title {
  font-size: clamp(2rem, 3.4vw, 2.6rem) !important;
  font-weight: 900 !important;
  letter-spacing: -0.025em !important;
  color: var(--st-text) !important;
  margin: 0 !important;
}

/* Archive Post Clay Cards */
.archive article.post,
.blog article.post,
.category article.post {
  margin-bottom: 32px !important;
}

.archive .inside-article,
.blog .inside-article,
.category .inside-article {
  background: var(--st-card) !important;
  border: 1px solid var(--st-border) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-clay-card) !important;
  padding: 32px !important;
  transition: all var(--st-transition);
}

.archive .inside-article:hover,
.blog .inside-article:hover,
.category .inside-article:hover {
  border-color: var(--st-accent) !important;
  transform: translateY(-4px);
  box-shadow: var(--st-clay-card-hover) !important;
}

.archive h2.entry-title a,
.blog h2.entry-title a,
.category h2.entry-title a {
  color: var(--st-text) !important;
  font-size: 1.45rem !important;
  font-weight: 800 !important;
  line-height: 1.35 !important;
  letter-spacing: -0.02em;
  text-decoration: none !important;
  transition: color var(--st-transition);
}

.archive h2.entry-title a:hover,
.blog h2.entry-title a:hover,
.category h2.entry-title a:hover {
  color: var(--st-accent) !important;
}

.archive .post-image img,
.blog .post-image img,
.category .post-image img {
  border-radius: var(--st-radius-sm) !important;
  box-shadow: var(--st-clay-card);
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  margin: 18px 0 !important;
}

.custom-readmore-button,
.ebpg-readmore-btn a {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  padding: 10px 22px !important;
  border-radius: var(--st-radius-pill) !important;
  background: linear-gradient(135deg, var(--st-accent) 0%, #1D4ED8 100%) !important;
  color: #FFFFFF !important;
  box-shadow: var(--st-clay-btn) !important;
  font-weight: 700 !important;
  font-size: 0.9rem !important;
  text-decoration: none !important;
  transition: all var(--st-transition) !important;
}

.custom-readmore-button:hover,
.ebpg-readmore-btn a:hover {
  transform: translateY(-2px) scale(1.03) !important;
}

/* ==========================================================================
   12. SIDEBAR CLAY CARDS
   ========================================================================== */

.sidebar {
  background: transparent !important;
  box-shadow: none !important;
}

.sidebar .widget {
  background: var(--st-card) !important;
  border: 1px solid var(--st-border) !important;
  border-radius: var(--st-radius) !important;
  box-shadow: var(--st-clay-card) !important;
  padding: 28px !important;
  margin-bottom: 28px !important;
}

.sidebar .widget-title,
.sidebar h3.wp-block-heading {
  font-size: 1rem !important;
  font-weight: 900 !important;
  color: var(--st-text) !important;
  text-transform: uppercase !important;
  letter-spacing: 0.06em !important;
  margin: 0 0 18px 0 !important;
  padding-bottom: 10px !important;
  border-bottom: 2px solid var(--st-accent) !important;
}

.sidebar .wp-block-latest-posts li {
  margin-bottom: 14px !important;
  padding-bottom: 14px !important;
  border-bottom: 1px solid var(--st-border) !important;
}

.sidebar .wp-block-latest-posts li a {
  color: var(--st-text) !important;
  font-size: 0.92rem !important;
  line-height: 1.45 !important;
  font-weight: 600 !important;
  text-decoration: none !important;
  transition: color var(--st-transition) !important;
}

.sidebar .wp-block-latest-posts li a:hover {
  color: var(--st-accent) !important;
}

/* ==========================================================================
   13. CLAY PAGINATION
   ========================================================================== */

.gb-query-loop-pagination,
.paging-navigation .nav-links {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-wrap: wrap !important;
  gap: 10px !important;
  margin: 44px 0 !important;
}

.page-numbers,
.gb-button.page-numbers,
.paging-navigation a,
.paging-navigation span {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 44px !important;
  height: 44px !important;
  padding: 0 16px !important;
  border-radius: var(--st-radius-pill) !important;
  background: var(--st-card) !important;
  box-shadow: var(--st-clay-pill) !important;
  color: var(--st-text) !important;
  font-family: 'Inter', sans-serif !important;
  font-weight: 700 !important;
  font-size: 0.9rem !important;
  text-decoration: none !important;
  transition: all var(--st-transition) !important;
}

.page-numbers:hover,
.paging-navigation a:hover {
  transform: translateY(-3px);
  color: var(--st-accent) !important;
}

.page-numbers.current,
.page-numbers.gb-block-is-current,
span.page-numbers.current {
  background: var(--st-accent) !important;
  color: #FFFFFF !important;
  box-shadow: var(--st-clay-btn) !important;
}

/* ==========================================================================
   14. CLAY SEARCH COMMAND PALETTE MODAL
   ========================================================================== */

.st-search-modal {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: none;
  align-items: flex-start;
  justify-content: center;
  padding: 80px 20px 20px;
  background: rgba(15, 23, 42, 0.65);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  animation: stFadeIn 0.2s var(--st-ease) both;
}

.st-search-modal.is-open {
  display: flex;
}

.st-search-dialog {
  width: 100%;
  max-width: 660px;
  background: var(--st-card);
  border: 1px solid var(--st-border);
  border-radius: var(--st-radius-lg);
  box-shadow: var(--st-clay-card-hover) !important;
  overflow: hidden;
  animation: stSlideDown 0.25s var(--st-ease) both;
}

.st-search-input-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 24px;
  border-bottom: 1px solid var(--st-border);
}

.st-search-input {
  width: 100%;
  background: transparent;
  border: none;
  font-family: 'Inter', sans-serif;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--st-text);
  outline: none !important;
}

.st-search-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: var(--st-bg-surface);
  border-bottom: 1px solid var(--st-border);
  overflow-x: auto;
}

.st-filter-chip {
  padding: 6px 14px;
  font-size: 0.78rem;
  font-weight: 700;
  border-radius: var(--st-radius-pill);
  background: var(--st-card);
  box-shadow: var(--st-clay-pill);
  color: var(--st-text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: all var(--st-transition);
}

.st-filter-chip.is-active,
.st-filter-chip:hover {
  background: var(--st-accent);
  color: #FFFFFF;
  box-shadow: var(--st-clay-btn);
}

.st-search-results {
  max-height: 400px;
  overflow-y: auto;
  padding: 12px 0;
}

.st-search-item {
  display: flex;
  flex-direction: column;
  padding: 14px 24px;
  text-decoration: none !important;
  border-left: 4px solid transparent;
  transition: all var(--st-transition);
}

.st-search-item:hover,
.st-search-item.is-selected {
  background: var(--st-accent-soft);
  border-left-color: var(--st-accent);
}

.st-search-item-title {
  font-size: 1rem;
  font-weight: 800;
  color: var(--st-text);
  margin-bottom: 4px;
}

.st-search-item-meta {
  font-size: 0.8rem;
  color: var(--st-text-muted);
  display: flex;
  align-items: center;
  gap: 12px;
}

.st-search-item-cat {
  color: var(--st-accent);
  font-weight: 700;
}

/* ==========================================================================
   15. CLAY FOOTER & UTILITY
   ========================================================================== */

.sqltips-footer-custom {
  background: var(--st-card) !important;
  border-radius: var(--st-radius-lg) var(--st-radius-lg) 0 0 !important;
  box-shadow: var(--st-clay-card) !important;
  padding: 64px 0 36px !important;
  color: var(--st-text-2) !important;
  margin-top: 72px !important;
}

.sqltips-footer-grid {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 0 24px;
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
  font-size: 1rem;
  font-weight: 800;
  color: var(--st-text);
  text-transform: uppercase;
  letter-spacing: 0.06em;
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
  font-size: 0.9rem;
  font-weight: 500;
  transition: color var(--st-transition);
}

.sqltips-footer-col ul li a:hover {
  color: var(--st-accent);
}

.sqltips-footer-bottom {
  max-width: var(--st-container-width);
  margin: 0 auto;
  padding: 24px 24px 0;
  border-top: 1px solid var(--st-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.8125rem;
  color: var(--st-text-muted);
}

/* Hide legacy elements */
footer.site-info,
#wp-bottom-menu {
  display: none !important;
}

/* ==========================================================================
   16. ANIMATIONS & ACCESSIBILITY
   ========================================================================== */

@keyframes stFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes stSlideDown {
  from { opacity: 0; transform: translateY(-20px) scale(0.96); }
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

/* Responsive sidebar fallback */
@media (max-width: 860px) {
  .site-content {
    display: flex !important;
    flex-direction: column !important;
  }
  .content-area,
  .sidebar {
    width: 100% !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
  }
}

/* Prevent horizontal overflow */
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
}
"""

Path(r"d:\github apps\sqltips\sqltips-redesign.css").write_text(css_content, encoding="utf-8")
print("Wrote Bold Expressive Claymorphism stylesheet!")
