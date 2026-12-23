// Feature-photo generator for new posts (1200x630, drawn on canvas).
//  - "PostgreSQL DBA Part N: ..." posts get the dark series cover: big part
//    number, topic, progress through the series, a topic icon and a terminal
//    window showing the article's own first command.
//  - Other posts get a cover in their category colours with a code window.
// The author can always replace it with their own photo.
import { CATEGORIES, slugify } from './lib/render.mjs';

const W = 1200, H = 630;
const SANS = 'Inter, Arial, sans-serif';
const MONO = '"JetBrains Mono", Consolas, monospace';
export const SERIES_TOTAL = 52;
const SERIES_RE = /^(.{3,60}?) Part (\d+)\s*:\s*(.+)$/;
const PALETTE = {
  sql: ['#1d4ed8', '#0ea5e9'],
  plsql: ['#c2410c', '#f59e0b'],
  postgresql: ['#1e3a8a', '#0891b2'],
  'interview-questions': ['#6d28d9', '#db2777'],
};
const DEFAULT_CODE = {
  sql: ['SELECT name, salary', '  FROM employees', ' WHERE dept = 10', ' ORDER BY salary DESC;'],
  plsql: ['BEGIN', '  FOR r IN (SELECT * FROM emp) LOOP', '    DBMS_OUTPUT.PUT_LINE(r.ename);', '  END LOOP;', 'END;'],
  postgresql: ['SELECT relname, n_live_tup', '  FROM pg_stat_user_tables', ' ORDER BY n_live_tup DESC', ' LIMIT 5;'],
  'interview-questions': ['SELECT dept, MAX(salary)', '  FROM employees', ' GROUP BY dept', 'HAVING COUNT(*) > 5;'],
};
const KEYWORDS = new Set(('select from where and or not in is null as join left right on group by order having insert into values update set delete ' +
  'merge using when matched then else end case create table index view replace function procedure trigger begin declare loop for exit if ' +
  'commit rollback over partition limit offset with returning grant revoke alter role user database schema vacuum analyze explain ' +
  'show reload restart start stop sudo systemctl psql pg_basebackup pg_dump pg_restore pg_ctl pg_ctlcluster pg_createcluster pgbackrest ' +
  'primary_conninfo standby wal_level archive_mode archive_command max_wal_senders hot_standby').split(' '));

async function fontsReady() {
  try {
    await Promise.all(['800 60px Inter', '700 30px Inter', '600 24px Inter', '500 20px Inter', '500 22px "JetBrains Mono"', '700 22px "JetBrains Mono"']
      .map(f => document.fonts.load(f)));
  } catch {}
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function wrap(g, text, max) {
  const lines = [];
  let line = '';
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    const next = line ? line + ' ' + w : w;
    if (g.measureText(next).width > max && line) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
function fit(g, text, weight, max, min, width, maxLines) {
  let size = max, lines;
  for (;;) {
    g.font = `${weight} ${size}px ${SANS}`;
    lines = wrap(g, text, width);
    if (lines.length <= maxLines || size <= min) break;
    size -= 2;
  }
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '…'); }
  return { lines, size };
}

// First command from the article for the code window
function pickCode(blocks, category, preferShell) {
  const code = (blocks || []).filter(b => b && b.type === 'sqlcode' && b.data && b.data.code);
  const order = preferShell ? ['bash', 'postgresql', 'sql', 'plsql'] : ['postgresql', 'sql', 'plsql', 'bash'];
  for (const lang of order) {
    const b = code.find(x => x.data.language === lang && !/^\s*(--|#)?\s*output/i.test(x.data.caption || ''));
    if (!b) continue;
    const lines = b.data.code.replace(/\t/g, '  ').split('\n').map(l => l.replace(/\s+$/, '')).filter((l, i, a) => l || (i && a[i - 1]));
    if (!lines.length) continue;
    return { lang, lines: lines.slice(0, 6) };
  }
  return { lang: category === 'plsql' ? 'plsql' : 'sql', lines: DEFAULT_CODE[category] || DEFAULT_CODE.sql };
}

// Code window sized to its content and centred on centerY (at most maxH tall)
function drawCodeWindow(g, x, centerY, w, maxH, code, accent, label) {
  const shell0 = code.lang === 'bash';
  let size = 21;
  const longest = Math.max(...code.lines.map(l => l.length + (shell0 ? 2 : 0)), 12);
  g.font = `500 ${size}px ${MONO}`;
  // stay readable: very long lines are shortened with "…" rather than shrunk
  while (size > 17 && g.measureText('M'.repeat(Math.min(longest, 40))).width > w - 56) { size--; g.font = `500 ${size}px ${MONO}`; }
  const lineH = size * 1.62;
  const rows = Math.min(code.lines.length, Math.floor((maxH - 100) / lineH));
  const h = Math.max(190, Math.round(50 + 24 + rows * lineH + 28));
  const y = Math.round(centerY - h / 2);
  g.save();
  g.shadowColor = 'rgba(2, 6, 23, 0.55)';
  g.shadowBlur = 40;
  g.shadowOffsetY = 18;
  g.fillStyle = 'rgba(11, 18, 36, 0.94)';
  roundRect(g, x, y, w, h, 22); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  g.lineWidth = 1.5;
  roundRect(g, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 22); g.stroke();
  // title bar
  ['#f87171', '#fbbf24', '#34d399'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 26 + i * 20, y + 26, 6, 0, Math.PI * 2); g.fill(); });
  g.font = `500 15px ${MONO}`;
  g.fillStyle = 'rgba(203, 213, 225, 0.6)';
  g.fillText(label, x + 96, y + 31);
  g.fillStyle = 'rgba(255, 255, 255, 0.06)';
  g.fillRect(x, y + 50, w, 1);
  // code
  g.save();
  roundRect(g, x, y, w, h, 22); g.clip();
  const shell = shell0;
  const lh = lineH;
  let ty = y + 50 + 24 + size;
  for (const raw of code.lines) {
    if (ty > y + h - 18) break;
    let tx = x + 28;
    const line = (shell && raw.trim() && !raw.startsWith(' ') ? '$ ' : '') + raw;
    let text = line;
    g.font = `700 ${size}px ${MONO}`;            // measure as if bold: keywords are drawn bold
    while (g.measureText(text).width > w - 60 && text.length > 4) text = text.slice(0, -2);
    if (text !== line) text = text.replace(/.$/, '…');
    const re = /(--.*$|#.*$)|('(?:[^']|'')*'?)|([A-Za-z_][\w$.-]*)|(\s+)|([^A-Za-z_'\s]+)/g;
    let m;
    while ((m = re.exec(text))) {
      const [tok, comment, str, word] = m;
      let color = '#e2e8f0', weight = 500;
      if (shell && tok === '$' ) color = '#64748b';
      else if (comment) color = '#64748b';
      else if (str) color = '#86efac';
      else if (word && KEYWORDS.has(word.toLowerCase())) { color = accent; weight = 700; }
      else if (/^-{1,2}[a-z]/i.test(tok) || /^\d/.test(tok)) color = '#fca5a5';
      g.font = `${weight} ${size}px ${MONO}`;
      g.fillStyle = color;
      g.fillText(tok, tx, ty);
      tx += g.measureText(tok).width;
    }
    ty += lh;
  }
  g.restore();
}

// Topic icon (line art) for series covers
function iconFor(topic) {
  const t = topic.toLowerCase();
  if (/backup|restore|pitr|recovery|pg_dump|pgbackrest|archiv/.test(t)) return 'backup';
  if (/replicat|standby|failover|switchover|patroni|logical|promote|rewind|load balanc|read scal/.test(t)) return 'replication';
  if (/secur|ssl|tls|auth|pg_hba|role|privilege|password|audit|row-level|scram/.test(t)) return 'security';
  if (/perform|index|explain|memory|tun|statistic|vacuum|bloat|lock|pool|partition|checkpoint|slow/.test(t)) return 'performance';
  if (/install|psql|postgresql\.conf|data directory|pgdata|config|upgrade|extension/.test(t)) return 'terminal';
  return 'database';
}
function cylinder(g, cx, cy, w, h) {
  const rx = w / 2, ry = w / 7;
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx - rx, cy); g.lineTo(cx - rx, cy + h); g.ellipse(cx, cy + h, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, cy); g.stroke();
  g.beginPath(); g.ellipse(cx, cy + h / 2, rx, ry, 0, 0, Math.PI); g.stroke();
}
function drawIcon(g, kind, cx, cy, r, color) {
  g.save();
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r * 1.9);
  grad.addColorStop(0, 'rgba(59, 130, 246, 0.35)'); grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
  g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, r * 1.9, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(15, 23, 42, 0.85)';
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(147, 197, 253, 0.35)'; g.lineWidth = 2;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = color; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
  const s = r / 48;
  if (kind === 'backup') {
    cylinder(g, cx - 6 * s, cy - 20 * s, 36 * s, 34 * s);
    g.beginPath(); g.arc(cx + 18 * s, cy + 18 * s, 15 * s, Math.PI * 0.2, Math.PI * 1.75); g.stroke();
    g.beginPath(); g.moveTo(cx + 28 * s, cy + 4 * s); g.lineTo(cx + 30 * s, cy + 13 * s); g.lineTo(cx + 21 * s, cy + 13 * s); g.stroke();
  } else if (kind === 'replication') {
    cylinder(g, cx - 20 * s, cy - 14 * s, 24 * s, 26 * s);
    cylinder(g, cx + 20 * s, cy - 14 * s, 24 * s, 26 * s);
    g.beginPath(); g.moveTo(cx - 4 * s, cy + 22 * s); g.lineTo(cx + 6 * s, cy + 22 * s); g.stroke();
    g.beginPath(); g.moveTo(cx + 2 * s, cy + 17 * s); g.lineTo(cx + 7 * s, cy + 22 * s); g.lineTo(cx + 2 * s, cy + 27 * s); g.stroke();
  } else if (kind === 'security') {
    g.beginPath(); g.moveTo(cx, cy - 28 * s); g.lineTo(cx + 24 * s, cy - 18 * s); g.lineTo(cx + 22 * s, cy + 6 * s);
    g.quadraticCurveTo(cx + 16 * s, cy + 24 * s, cx, cy + 30 * s); g.quadraticCurveTo(cx - 16 * s, cy + 24 * s, cx - 22 * s, cy + 6 * s);
    g.lineTo(cx - 24 * s, cy - 18 * s); g.closePath(); g.stroke();
    g.beginPath(); g.arc(cx, cy - 2 * s, 6 * s, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cx, cy + 4 * s); g.lineTo(cx, cy + 14 * s); g.stroke();
  } else if (kind === 'performance') {
    g.beginPath(); g.arc(cx, cy + 10 * s, 26 * s, Math.PI, 0); g.stroke();
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 20 * s, cy + 10 * s + Math.sin(a) * 20 * s); g.lineTo(cx + Math.cos(a) * 26 * s, cy + 10 * s + Math.sin(a) * 26 * s); g.stroke();
    }
    g.beginPath(); g.moveTo(cx, cy + 10 * s); g.lineTo(cx + 15 * s, cy - 8 * s); g.stroke();
    g.fillStyle = color; g.beginPath(); g.arc(cx, cy + 10 * s, 4 * s, 0, Math.PI * 2); g.fill();
  } else if (kind === 'terminal') {
    roundRect(g, cx - 28 * s, cy - 22 * s, 56 * s, 44 * s, 8 * s); g.stroke();
    g.beginPath(); g.moveTo(cx - 16 * s, cy - 6 * s); g.lineTo(cx - 6 * s, cy + 2 * s); g.lineTo(cx - 16 * s, cy + 10 * s); g.stroke();
    g.beginPath(); g.moveTo(cx, cy + 10 * s); g.lineTo(cx + 14 * s, cy + 10 * s); g.stroke();
  } else {
    cylinder(g, cx, cy - 20 * s, 44 * s, 38 * s);
  }
  g.restore();
}

function brand(g, x, y, light) {
  g.save();
  g.strokeStyle = light ? '#93c5fd' : '#ffffff';
  g.lineWidth = 2.4;
  cylinder(g, x + 13, y - 18, 24, 18);
  g.restore();
  g.font = `700 24px ${SANS}`;
  g.fillStyle = '#ffffff';
  g.fillText('sqltips.in', x + 36, y);
}

function grid(g, step, alpha) {
  g.save();
  g.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
  g.lineWidth = 1;
  for (let x = step; x < W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = step; y < H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.restore();
}
function glow(g, x, y, r, color) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}

function drawSeries(g, series, part, topic, code) {
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#060b18'); bg.addColorStop(0.55, '#0b1730'); bg.addColorStop(1, '#0f2547');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  glow(g, 160, 120, 420, 'rgba(37, 99, 235, 0.35)');
  glow(g, 1080, 560, 420, 'rgba(6, 182, 212, 0.22)');
  grid(g, 48, 0.035);

  // series pill
  const label = `${series.toUpperCase()} SERIES`;
  g.font = `800 17px ${SANS}`;
  const pw = g.measureText(label).width + 40;
  g.fillStyle = 'rgba(96, 165, 250, 0.14)';
  roundRect(g, 72, 64, pw, 40, 20); g.fill();
  g.strokeStyle = 'rgba(147, 197, 253, 0.35)'; g.lineWidth = 1.5; roundRect(g, 72, 64, pw, 40, 20); g.stroke();
  g.fillStyle = '#bfdbfe';
  g.fillText(label, 92, 90);

  // part number
  g.font = `700 26px ${SANS}`;
  g.fillStyle = 'rgba(191, 219, 254, 0.75)';
  g.fillText('PART', 76, 160);
  const num = String(part).padStart(2, '0');
  g.font = `800 150px ${SANS}`;
  const ng = g.createLinearGradient(70, 170, 70 + g.measureText(num).width, 300);
  ng.addColorStop(0, '#93c5fd'); ng.addColorStop(1, '#22d3ee');
  g.fillStyle = ng;
  g.fillText(num, 66, 292);

  // topic
  const t = fit(g, topic, 800, 44, 30, 560, 3);
  g.font = `800 ${t.size}px ${SANS}`;
  g.fillStyle = '#ffffff';
  let y = 345 + t.size * 0.3;
  for (const line of t.lines) { g.fillText(line, 72, y); y += t.size * 1.18; }

  // progress through the series
  const total = Math.max(SERIES_TOTAL, part);
  g.font = `600 17px ${SANS}`;
  g.fillStyle = 'rgba(203, 213, 225, 0.8)';
  g.fillText(`Part ${part} of ${total}`, 72, 548);
  g.fillStyle = 'rgba(255, 255, 255, 0.1)';
  roundRect(g, 200, 538, 300, 10, 5); g.fill();
  const pg = g.createLinearGradient(200, 0, 500, 0);
  pg.addColorStop(0, '#3b82f6'); pg.addColorStop(1, '#22d3ee');
  g.fillStyle = pg;
  roundRect(g, 200, 538, Math.max(14, 300 * part / total), 10, 5); g.fill();
  brand(g, 72, 600, true);

  // terminal with the article's command, and the topic icon
  drawCodeWindow(g, 650, 372, 480, 330, code, '#7dd3fc', code.lang === 'bash' ? 'postgres@db1: ~' : 'psql (postgres)');
  drawIcon(g, iconFor(topic), 1052, 132, 54, '#93c5fd');
}

function drawRegular(g, title, category, code) {
  const [a, b] = PALETTE[category] || PALETTE.sql;
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, a); bg.addColorStop(1, b);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  glow(g, 220, 80, 460, 'rgba(255, 255, 255, 0.18)');
  glow(g, 1100, 620, 420, 'rgba(15, 23, 42, 0.35)');
  // dot grid
  g.fillStyle = 'rgba(255, 255, 255, 0.12)';
  for (let x = 24; x < W; x += 32) for (let y = 24; y < H; y += 32) { g.beginPath(); g.arc(x, y, 1.4, 0, Math.PI * 2); g.fill(); }

  const label = ((CATEGORIES[category] || {}).label || 'SQL').toUpperCase();
  g.font = `800 18px ${SANS}`;
  const pw = g.measureText(label).width + 40;
  g.fillStyle = 'rgba(255, 255, 255, 0.2)';
  roundRect(g, 72, 72, pw, 42, 21); g.fill();
  g.fillStyle = '#ffffff';
  g.fillText(label, 92, 99);

  const t = fit(g, title, 800, 58, 36, 560, 5);
  g.font = `800 ${t.size}px ${SANS}`;
  g.fillStyle = '#ffffff';
  let y = 170 + t.size;
  for (const line of t.lines) { g.fillText(line, 72, y); y += t.size * 1.16; }
  brand(g, 72, 588, false);

  drawCodeWindow(g, 680, 315, 450, 360, code, '#7dd3fc', category === 'plsql' ? 'SQL*Plus' : category === 'postgresql' ? 'psql (postgres)' : 'sql');
}

// Returns a PNG File ready for uploadImage()
export async function makeCover({ title, category, blocks }) {
  await fontsReady();
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.textBaseline = 'alphabetic';
  const m = String(title).match(SERIES_RE);
  if (m) drawSeries(g, m[1], Number(m[2]), m[3], pickCode(blocks, category, true));
  else drawRegular(g, title, category, pickCode(blocks, category, false));
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  return new File([blob], `${slugify(title) || 'post'}-cover.png`, { type: 'image/png' });
}
