// LinkedIn kit: post text, first comment with a tracked link, and a carousel
// (LinkedIn "document" post) drawn on canvas and saved as a PDF. Nothing here
// talks to LinkedIn; the admin copies the text and uploads the PDF by hand.
import { CATEGORIES, plainText, slugify } from './lib/render.mjs';

export const SITE = 'https://sqltips.in';
export const POST_LIMIT = 3000;          // LinkedIn's limit for a post
export const SEE_MORE_AT = 210;          // roughly where "...see more" cuts on phones

const PALETTE = {
  sql: ['#1d4ed8', '#0ea5e9'],
  plsql: ['#c2410c', '#f59e0b'],
  postgresql: ['#1e3a8a', '#336791'],
  'interview-questions': ['#7c3aed', '#db2777'],
};
const HASHTAGS = {
  sql: '#SQL #Database #SQLTips',
  plsql: '#Oracle #PLSQL #OracleSQL #Database',
  postgresql: '#PostgreSQL #SQL #Database',
  'interview-questions': '#SQL #SQLInterview #InterviewPreparation',
};
const QUESTIONS = {
  sql: 'Which SQL concept took you the longest to really understand?',
  plsql: 'Which PL/SQL feature do you use the most at work?',
  postgresql: 'Are you running PostgreSQL in production yet, or still exploring it?',
  'interview-questions': "What's the toughest SQL question you've been asked in an interview?",
};
const FOLLOW = {
  sql: 'Follow for more practical SQL tips',
  plsql: 'Follow for more Oracle & PL/SQL tips',
  postgresql: 'Follow for more PostgreSQL tips',
  'interview-questions': 'Follow for more SQL interview prep',
};
export const CTA_LINE = 'Full tutorial with examples: link in the first comment.';

// Firestore document id for an article URL
export function keyFor(url) {
  return slugify(String(url).replace(/^\/posts\//, '').replace(/\//g, '-')) || 'post';
}

// Google Analytics shows these as linkedin / post and linkedin / comment, so
// the two ways of sharing can be compared; the page itself identifies the
// article, so no campaign name is needed
export function trackedUrl(url, medium = 'post') {
  return `${SITE}${url}?utm_source=linkedin&utm_medium=${medium}`;
}

export function firstComment(url) {
  return `Full tutorial with runnable examples 👉 ${trackedUrl(url, 'comment')}`;
}

// The two places the link can go. Written posts end with CTA_LINE ("link in
// the first comment"); "link in post" swaps that line for the link itself, so
// LinkedIn shows the article's feature photo as a clickable card.
const POST_LINK_LABEL = 'Read the full tutorial with examples:';
const POST_LINK_RE = new RegExp(`${POST_LINK_LABEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n\\S*sqltips\\.in\\S*`);
const CTA_RE = /^.*link in the first comment.*$/im;

export function withLinkInPost(text, url) {
  if (POST_LINK_RE.test(text)) return text;
  const link = `${POST_LINK_LABEL}\n${trackedUrl(url, 'post')}`;
  if (CTA_RE.test(text)) return text.replace(CTA_RE, link);
  // no call-to-action line: put the link just above the hashtags (or at the end)
  const lines = text.replace(/\s+$/, '').split('\n');
  let at = lines.length;
  while (at > 0 && /^#\w/.test(lines[at - 1].trim())) at--;
  if (at === lines.length) return `${lines.join('\n')}\n\n${link}`;
  lines.splice(at, 0, ...(at > 0 && lines[at - 1].trim() ? ['', link] : [link]));
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// One-tap share: open LinkedIn's composer with the text already in the box.
//
// LinkedIn reads `text` from the feed URL and puts it in a new post; nothing
// is posted until the user presses Post. The text is also put on the
// clipboard by the caller, because LinkedIn does drop very long text and a
// signed-out visit loses it behind the login screen.
// ---------------------------------------------------------------------------
export const SHARE_URL_LIMIT = 2600;     // keeps the whole URL inside every browser's limit

export function shareIntentUrl(text) {
  const t = String(text || '').trim().slice(0, SHARE_URL_LIMIT);
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(t)}`;
}

// Post text for an article with no written kit, from the search index alone
// (no page fetch), so the share button on a list can act on the tap itself.
export function quickPost(entry) {
  return kitFromSections({
    title: entry.title, description: entry.desc || entry.description,
    category: entry.category, sections: [],
  }).post;
}

export function withLinkInComment(text) {
  return POST_LINK_RE.test(text) ? text.replace(POST_LINK_RE, CTA_LINE) : text;
}

// Text LinkedIn may turn into a link: word.ending where the ending is a real
// domain ending (p.id, e.name, o.date). The article link itself is fine.
export function linkTraps(text, tlds) {
  const found = new Set();
  const clean = String(text).replace(/https?:\/\/\S+/g, ' ');
  for (const m of clean.matchAll(/(?<![\w./@])([A-Za-z_][\w$#]*)\.([A-Za-z]{2,})(?![\w(])/g)) {
    if (tlds.has(m[2].toLowerCase())) found.add(m[0]);
  }
  return [...found];
}

// HTML version of a post for the clipboard: one paragraph per line and an
// empty paragraph for each blank line, which is how LinkedIn's editor keeps
// the spacing (plain-text pastes there can lose the blank lines)
export function postHtml(text) {
  const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return String(text).split('\n').map(l => (l.trim() ? `<p>${escHtml(l)}</p>` : '<p><br></p>')).join('');
}

// ---------------------------------------------------------------------------
// Kit shape: { post: string, slides: [{ title, body?, points?, code?, lang? }] }
// Used for hand-written kits (library.json), kits from the writing assistant
// and auto-generated ones. Returns null when there is nothing usable.
// ---------------------------------------------------------------------------
const clip = (s, n) => {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;
};

export function normaliseKit(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const post = typeof raw.post === 'string' ? raw.post.replace(/\r\n/g, '\n').trim().slice(0, POST_LIMIT) : '';
  const slides = (Array.isArray(raw.slides) ? raw.slides : []).slice(0, 9).map(s => {
    if (!s || typeof s !== 'object' || !s.title) return null;
    const out = { title: clip(s.title, 70) };
    if (Array.isArray(s.points) && s.points.length) out.points = s.points.slice(0, 5).map(p => clip(p, 120)).filter(Boolean);
    else if (s.body) out.body = clip(s.body, 300);
    if (typeof s.code === 'string' && s.code.trim()) {
      out.code = s.code.replace(/\r\n/g, '\n').replace(/\t/g, '  ').split('\n').slice(0, 12).join('\n').replace(/\s+$/, '');
      out.lang = ['sql', 'plsql', 'postgresql'].includes(s.lang) ? s.lang : 'sql';
    }
    return out;
  }).filter(Boolean);
  if (!post && !slides.length) return null;
  return { post, slides };
}

// ---------------------------------------------------------------------------
// Automatic drafts, from the editor blocks or from the live page
// ---------------------------------------------------------------------------
const SKIP_SECTION = /^(table of contents|contents|conclusion|summary|faq|frequently asked|final thoughts|wrap.?up|key takeaways|references)/i;

// sections: [{ heading, text, points, code }]
function kitFromSections({ title, description, category, sections }) {
  const useful = sections.filter(s => s.heading && !SKIP_SECTION.test(s.heading)
    && (s.points.length || s.code || (s.text && !/:\s*$/.test(s.text))));
  const firstSentence = String(description || '').split(/(?<=[.?!])\s/)[0] || title;
  const covers = useful.slice(0, 5);
  const lines = [
    clip(firstSentence, 140),
    '',
    `I wrote a practical guide: ${title}.`,
    '',
    // only promise a list when there is one (an article whose sections could
    // not be read still needs a post that reads properly)
    ...(covers.length ? ["Here's what it covers:", ...covers.map(s => `→ ${clip(s.heading, 90)}`), ''] : []),
    QUESTIONS[category] || QUESTIONS.sql,
    '',
    CTA_LINE,
    '',
    HASHTAGS[category] || HASHTAGS.sql,
  ];
  const slides = [{ title: clip(title, 70), body: clip(description, 110) }];
  const withCode = useful.filter(s => s.code);
  const picked = [...new Set([...useful.slice(0, 5), ...withCode.slice(0, 2)])]
    .sort((a, b) => useful.indexOf(a) - useful.indexOf(b)).slice(0, 6);
  for (const s of picked) {
    const slide = { title: clip(s.heading, 60) };
    if (s.points.length) slide.points = s.points.slice(0, s.code ? 2 : 4).map(p => clip(p, 95));
    else if (s.text) slide.body = clip(s.text, s.code ? 120 : 230);
    if (s.code) { slide.code = s.code.split('\n').slice(0, 9).join('\n'); slide.lang = s.lang || 'sql'; }
    slides.push(slide);
  }
  return { post: lines.join('\n'), slides, auto: true };
}

export function autoKitFromBlocks(post) {
  const sections = [];
  let cur = null;
  for (const b of post.blocks || []) {
    const d = b.data || {};
    if (b.type === 'header' && Number(d.level) === 2) { cur = { heading: plainText(d.text), text: '', points: [], code: '' }; sections.push(cur); continue; }
    if (!cur) continue;
    if (b.type === 'paragraph' && !cur.text) cur.text = plainText(d.text);
    if (b.type === 'list' && !cur.points.length) cur.points = (d.items || []).map(i => plainText(typeof i === 'string' ? i : i.content)).filter(Boolean);
    if (b.type === 'sqlcode' && !cur.code && ['sql', 'plsql', 'postgresql'].includes(d.language)) { cur.code = d.code; cur.lang = d.language; }
  }
  return kitFromSections({ title: post.title, description: post.description, category: post.category, sections });
}

export function autoKitFromHtml(html, entry) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const body = doc.querySelector('.entry-content');
  const sections = [];
  let cur = null;
  if (body) {
    // older articles use h3/h4 for their sections
    const level = ['H2', 'H3', 'H4'].find(h => body.querySelectorAll(h).length >= 3) || 'H2';
    for (const el of body.querySelectorAll(`${level}, p, ul, ol, pre`)) {
      if (el.closest('.st-toc, .st-related, nav, aside.st-callout')) continue;
      if (el.tagName === level) { cur = { heading: el.textContent.trim(), text: '', points: [], code: '' }; sections.push(cur); continue; }
      if (!cur) continue;
      if (el.tagName === 'P' && !cur.text && el.textContent.trim().length > 30) cur.text = el.textContent.trim();
      if ((el.tagName === 'UL' || el.tagName === 'OL') && !cur.points.length && !el.closest('li')) {
        cur.points = [...el.children].map(li => li.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
      }
      if (el.tagName === 'PRE' && !cur.code) {
        // exported WordPress code keeps line breaks as <br>
        const pre = el.cloneNode(true);
        pre.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
        const code = pre.textContent.replace(/\u00a0/g, ' ').replace(/\s+$/, '');
        if (code.length < 1200) cur.code = code;
      }
    }
  }
  return kitFromSections({ title: entry.title, description: entry.desc, category: entry.category, sections });
}

// ---------------------------------------------------------------------------
// Carousel: 1080x1350 slides (LinkedIn's 4:5 document format)
// ---------------------------------------------------------------------------
const W = 1080, H = 1350, PAD = 84;
const SANS = 'Inter, Arial, sans-serif';
const MONO = '"JetBrains Mono", Consolas, monospace';
const INK = '#0f172a', MUTED = '#64748b', PAPER = '#ffffff', SOFT = '#f1f5f9';

async function fontsReady() {
  try {
    await Promise.all(['800 60px Inter', '700 40px Inter', '500 36px Inter', '600 30px "JetBrains Mono"', '400 30px "JetBrains Mono"']
      .map(f => document.fonts.load(f)));
  } catch {}
}

function wrap(g, text, max) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const next = line ? line + ' ' + w : w;
      if (g.measureText(next).width > max && line) { lines.push(line); line = w; } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Fit wrapped text into a box by shrinking the font; returns the lines + size
function fit(g, text, weight, maxSize, minSize, width, maxLines) {
  let size = maxSize, lines;
  for (;;) {
    g.font = `${weight} ${size}px ${SANS}`;
    lines = wrap(g, text, width);
    if (lines.length <= maxLines || size <= minSize) break;
    size -= 2;
  }
  return { lines: lines.slice(0, maxLines), size };
}

const SQL_WORDS = new Set(('select from where and or not in is null as join left right full inner outer cross on group by order having ' +
  'insert into values update set delete merge using when matched then else end case create table view index or replace ' +
  'procedure function trigger begin declare exception return returns language plpgsql cursor open fetch close loop for while exit if elsif ' +
  'commit rollback over partition rank dense_rank row_number lag lead distinct union all exists limit offset with recursive ' +
  'primary key foreign references default constraint check unique varchar2 varchar number integer int date timestamp text boolean ' +
  'pivot unpivot skip locked nowait into bulk collect forall raise do each row before after instead of execute immediate').split(' '));

// Break a code line that is too wide into continuation lines (at spaces or
// after commas, or mid-token as a last resort), each indented two spaces more
// than the original line
function wrapCode(g, line, max) {
  if (g.measureText(line).width <= max) return [line];
  const indent = (line.match(/^\s*/) || [''])[0] + '  ';
  const parts = [];
  for (const part of line.match(/[^\s,]+,?\s*|,\s*|\s+/g) || [line]) {
    if (g.measureText(indent + part).width <= max) { parts.push(part); continue; }
    // a single token wider than the box: break it by characters
    let chunk = '';
    for (const ch of part) {
      if (g.measureText(indent + chunk + ch).width > max && chunk) { parts.push(chunk); chunk = ch; }
      else chunk += ch;
    }
    if (chunk) parts.push(chunk);
  }
  const out = [];
  let cur = '';
  for (const part of parts) {
    const next = cur + part;
    if (g.measureText(next).width > max && cur.trim()) { out.push(cur.replace(/\s+$/, '')); cur = indent + part.replace(/^\s+/, ''); }
    else cur = next;
  }
  if (cur.trim()) out.push(cur.replace(/\s+$/, ''));
  return out;
}

// Font size and wrapped lines for a code box of width w and at most maxH tall;
// `shown` is cut (ending in "…") only when even the smallest size won't fit
function layoutCode(g, code, w, maxH) {
  const src = code.split('\n');
  const inner = w - 64;
  let size = 34, lines;
  for (;;) {
    g.font = `400 ${size}px ${MONO}`;
    lines = src.flatMap(l => wrapCode(g, l, inner));
    const tooWide = src.some(l => g.measureText(l).width > inner);
    if ((!tooWide || size <= 22) && lines.length * size * 1.5 + 60 <= maxH) break;
    if (size <= 18) break;
    size -= 1;
  }
  const lh = size * 1.5;
  let shown = lines.slice(0, Math.max(1, Math.floor((maxH - 60) / lh)));
  if (shown.length < lines.length) shown = [...shown.slice(0, -1), '…'];
  return { size, lh, shown, boxH: shown.length * lh + 56 };
}

function drawCode(g, code, x, y, w, maxH, accent) {
  const { size, lh, shown, boxH } = layoutCode(g, code, w, maxH);
  g.save();
  g.fillStyle = '#0f172a';
  roundRect(g, x, y, w, boxH, 22); g.fill();
  g.clip();
  // window dots
  ['#f87171', '#fbbf24', '#34d399'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 30 + i * 22, y + 24, 6, 0, Math.PI * 2); g.fill(); });
  let ty = y + 46 + size;
  for (const line of shown) {
    let tx = x + 32;
    // tokens: comments, strings, words, everything else
    const re = /(--.*$)|('(?:[^']|'')*'?)|([A-Za-z_][A-Za-z0-9_$#]*)|(\s+)|([^A-Za-z_'\s-]+|-)/g;
    let m;
    while ((m = re.exec(line))) {
      const [tok, comment, str, word] = m;
      let color = '#e2e8f0', weight = 400;
      if (comment) color = '#94a3b8';
      else if (str) color = '#86efac';
      else if (word && SQL_WORDS.has(word.toLowerCase())) { color = accent; weight = 600; }
      else if (/^\d/.test(tok)) color = '#fca5a5';
      g.font = `${weight} ${size}px ${MONO}`;
      g.fillStyle = color;
      g.fillText(tok, tx, ty);
      tx += g.measureText(tok).width;
    }
    ty += lh;
  }
  g.restore();
  return boxH;
}

function lighten(hex) {
  // accent for code keywords on the dark code box
  return { '#1d4ed8': '#93c5fd', '#c2410c': '#fdba74', '#1e3a8a': '#93c5fd', '#7c3aed': '#c4b5fd' }[hex] || '#93c5fd';
}

function footer(g, n, total, light) {
  g.font = `700 28px ${SANS}`;
  g.fillStyle = light ? 'rgba(255,255,255,.92)' : INK;
  g.fillText('sqltips.in', PAD, H - 70);
  g.font = `600 26px ${SANS}`;
  g.fillStyle = light ? 'rgba(255,255,255,.8)' : MUTED;
  const right = n < total ? 'Swipe  →' : `${n} / ${total}`;
  g.fillText(right, W - PAD - g.measureText(right).width, H - 70);
}

function drawCover(g, slide, category, total) {
  const [a, b] = PALETTE[category] || PALETTE.sql;
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, a); grad.addColorStop(1, b);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.12; g.fillStyle = '#fff';
  g.beginPath(); g.arc(W - 90, 150, 260, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(60, H - 120, 300, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;

  const label = ((CATEGORIES[category] || {}).pill || 'SQL').toUpperCase();
  g.font = `800 28px ${SANS}`;
  g.fillStyle = 'rgba(255,255,255,.2)';
  roundRect(g, PAD, 130, g.measureText(label).width + 52, 60, 30); g.fill();
  g.fillStyle = '#fff';
  g.fillText(label, PAD + 26, 171);

  const t = fit(g, slide.title, 800, 96, 60, W - PAD * 2, 5);
  g.font = `800 ${t.size}px ${SANS}`;
  g.fillStyle = '#fff';
  let y = 330 + t.size;
  for (const line of t.lines) { g.fillText(line, PAD, y); y += t.size * 1.16; }

  if (slide.body) {
    const s = fit(g, slide.body, 500, 40, 30, W - PAD * 2, 3);
    g.font = `500 ${s.size}px ${SANS}`;
    g.fillStyle = 'rgba(255,255,255,.9)';
    y += 30;
    for (const line of s.lines) { g.fillText(line, PAD, y); y += s.size * 1.4; }
  }
  footer(g, 1, total, true);
}

function drawContent(g, slide, category, n, total) {
  const [a] = PALETTE[category] || PALETTE.sql;
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = a; g.fillRect(0, 0, W, 14);

  // step number
  g.font = `800 34px ${SANS}`;
  g.fillStyle = a;
  g.fillText(String(n - 1).padStart(2, '0'), PAD, 140);

  const t = fit(g, slide.title, 800, 72, 44, W - PAD * 2, 3);
  g.font = `800 ${t.size}px ${SANS}`;
  g.fillStyle = INK;
  let y = 196 + t.size * 0.8;
  for (const line of t.lines) { g.fillText(line, PAD, y); y += t.size * 1.18; }
  y += 26;

  const bottom = H - 150;
  // the code gets the room it needs first (up to 620px, always leaving some
  // for the text); the points or paragraph shrink to fit what is left
  const codeH = slide.code ? layoutCode(g, slide.code, W - PAD * 2, Math.min(620, bottom - y - 140)).boxH : 0;
  const textMax = bottom - y - (slide.code ? codeH + 40 : 0);

  if (slide.points && slide.points.length) {
    let size = 46, blocks;
    for (;;) {
      g.font = `500 ${size}px ${SANS}`;
      blocks = slide.points.map(p => wrap(g, p, W - PAD * 2 - 56));
      const need = blocks.reduce((h, l) => h + l.length * size * 1.4 + 26, 0);
      if (need <= textMax || size <= 26) break;
      size -= 2;
    }
    for (const lines of blocks) {
      g.fillStyle = a;
      g.beginPath(); g.arc(PAD + 12, y - size * 0.34, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1e293b';
      g.font = `500 ${size}px ${SANS}`;
      for (const line of lines) { g.fillText(line, PAD + 52, y); y += size * 1.4; }
      y += 26;
    }
  } else if (slide.body) {
    let size = 46, lines;
    for (;;) {
      g.font = `500 ${size}px ${SANS}`;
      lines = wrap(g, slide.body, W - PAD * 2);
      if (lines.length * size * 1.45 <= textMax || size <= 26) break;
      size -= 2;
    }
    g.fillStyle = '#1e293b';
    for (const line of lines) { g.fillText(line, PAD, y); y += size * 1.45; }
    y += 10;
  }

  if (slide.code) {
    y += 14;
    drawCode(g, slide.code, PAD, y, W - PAD * 2, Math.max(200, bottom - y), lighten(a));
  }
  footer(g, n, total, false);
}

function drawCta(g, entry, category, n) {
  const [a, b] = PALETTE[category] || PALETTE.sql;
  g.fillStyle = SOFT; g.fillRect(0, 0, W, H);
  const grad = g.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, a); grad.addColorStop(1, b);
  g.fillStyle = grad; g.fillRect(0, 0, W, 14);

  g.font = `800 72px ${SANS}`;
  g.fillStyle = INK;
  let y = 330;
  for (const line of ['Want the full', 'tutorial?']) { g.fillText(line, PAD, y); y += 86; }

  const t = fit(g, entry.title, 600, 40, 30, W - PAD * 2, 3);
  g.font = `600 ${t.size}px ${SANS}`;
  g.fillStyle = '#334155';
  y += 30;
  for (const line of t.lines) { g.fillText(line, PAD, y); y += t.size * 1.35; }

  y += 50;
  const items = ['Every example explained step by step', 'Free to read, no sign-up', 'Link in the first comment'];
  g.font = `600 36px ${SANS}`;
  for (const item of items) {
    g.fillStyle = a;
    roundRect(g, PAD, y - 34, 44, 44, 12); g.fill();
    g.fillStyle = '#fff';
    g.font = `800 30px ${SANS}`;
    g.fillText('✓', PAD + 10, y - 2);
    g.font = `600 36px ${SANS}`;
    g.fillStyle = INK;
    g.fillText(item, PAD + 66, y);
    y += 74;
  }

  g.fillStyle = a;
  roundRect(g, PAD, H - 330, W - PAD * 2, 130, 26); g.fill();
  g.fillStyle = '#fff';
  g.font = `800 40px ${SANS}`;
  const follow = FOLLOW[category] || FOLLOW.sql;
  g.fillText(follow, (W - g.measureText(follow).width) / 2, H - 252);
  footer(g, n, n, false);
}

// Returns an array of canvases, one per slide (cover + content + closing)
export async function renderSlides(kit, entry) {
  await fontsReady();
  const category = entry.category || 'sql';
  const slides = kit.slides && kit.slides.length ? kit.slides : [{ title: entry.title, body: entry.desc || '' }];
  const total = slides.length + 1;
  const canvases = [];
  slides.forEach((slide, i) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.textBaseline = 'alphabetic';
    if (i === 0) drawCover(g, slide, category, total);
    else drawContent(g, slide, category, i + 1, total);
    canvases.push(c);
  });
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  drawCta(c.getContext('2d'), entry, category, total);
  canvases.push(c);
  return canvases;
}

// ---------------------------------------------------------------------------
// Minimal PDF writer: one full-page JPEG per page
// ---------------------------------------------------------------------------
export async function slidesPdf(canvases, title) {
  const enc = new TextEncoder();
  const chunks = [];
  let length = 0;
  const offsets = [];
  const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; chunks.push(b); length += b.length; };
  const obj = (id, ...parts) => { offsets[id] = length; push(`${id} 0 obj\n`); parts.forEach(push); push('\nendobj\n'); };

  const images = [];
  for (const c of canvases) {
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
    images.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height });
  }
  const n = images.length;
  const pageIds = images.map((_, i) => 4 + i * 3);
  const pdfTitle = String(title || 'SQL Tips').replace(/[^\x20-\x7e]/g, '').replace(/[()\\]/g, '');

  push('%PDF-1.4\n%\xff\xff\xff\xff\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${n} >>`);
  obj(3, `<< /Title (${pdfTitle}) /Author (SQL Tips) /Creator (sqltips.in) >>`);
  images.forEach((img, i) => {
    const id = pageIds[i];
    const content = `q ${img.w} 0 0 ${img.h} 0 0 cm /Im0 Do Q`;
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${img.w} ${img.h}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    obj(id + 1, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`, img.bytes, '\nendstream');
  });
  const count = 3 + n * 3;
  const xref = length;
  push(`xref\n0 ${count + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= count; id++) push(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${count + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}
