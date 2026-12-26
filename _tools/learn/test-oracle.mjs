#!/usr/bin/env node
// Checks the Oracle SQL and PL/SQL tracks: every statement and program runs,
// expected errors appear, and each quiz has exactly one option that works.
//   node _tools/learn/test-oracle.mjs [--show]
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { ORACLE } from './course-oracle.mjs';
import { PLSQL } from './course-plsql.mjs';
import { TABLES, ORA_TABLES } from './data.mjs';
const require = createRequire(import.meta.url);
const { Database, sameResult } = require('../../learn/engine.js'), { trace } = require('../../learn/oracle.js');
const ALL = { ...TABLES, ...ORA_TABLES }, ROOT = new URL('../../', import.meta.url), show = process.argv.includes('--show');
let pass = 0; const bad = [], ok = (c, m) => { c ? pass++ : bad.push(m); }, db = () => new Database(ALL, { ora: true });
const cell = v => v === null ? 'NULL' : String(v);
// Oracle reserved words that must not be used as a bare alias or name
const RES = /\b(?:AS|IS TABLE OF)\s+(ACCESS|ADD|ALL|ALTER|AND|ANY|AS|ASC|AUDIT|BETWEEN|BY|CHAR|CHECK|CLUSTER|COLUMN|COMMENT|COMPRESS|CONNECT|CREATE|CURRENT|DATE|DECIMAL|DEFAULT|DELETE|DESC|DISTINCT|DROP|ELSE|EXCLUSIVE|EXISTS|FILE|FLOAT|FOR|FROM|GRANT|GROUP|HAVING|IDENTIFIED|IMMEDIATE|IN|INCREMENT|INDEX|INITIAL|INSERT|INTEGER|INTERSECT|INTO|LEVEL|LIKE|LOCK|LONG|MAXEXTENTS|MINUS|MODE|MODIFY|NOAUDIT|NOCOMPRESS|NOT|NOWAIT|NUMBER|OFFLINE|ON|ONLINE|OPTION|OR|ORDER|PCTFREE|PRIOR|PUBLIC|RAW|RENAME|RESOURCE|REVOKE|ROW|ROWID|ROWNUM|ROWS|SESSION|SET|SHARE|SIZE|SMALLINT|START|SUCCESSFUL|SYNONYM|SYSDATE|TABLE|THEN|TO|TRIGGER|UID|UNION|UNIQUE|UPDATE|USER|VALIDATE|VALUES|VARCHAR|VIEW|WHENEVER|WHERE|WITH)\b(?!\s*\()/i;
const slugs = new Set(); let steps = 0;
for (const m of [...ORACLE, ...PLSQL]) for (const l of m.lessons) {
  ok(!slugs.has(l.slug), 'duplicate ' + l.slug); slugs.add(l.slug); ok(l.steps.length >= 3, l.slug + ': too few steps');
  for (const u of l.read || []) ok(existsSync(new URL('.' + u + 'index.html', ROOT)), `${l.slug}: missing article ${u}`);
  let d = db();
  l.steps.forEach((s, i) => {
    steps++; const at = `${l.slug}#${i + 1}`; ok(s.text.length <= 260, `${at}: text ${s.text.length}`);
    const code = s.pl || s.sql; code.split('\n').forEach((x, k) => ok(x.length <= 48, `${at}: line ${k + 1} is ${x.length} wide: ${x}`));
    if (!s.pl && !s.scene) { const r = RES.exec(code.replace(/AS (OF|SELECT|IDENTITY|TABLE OF|OBJECT)/g, '')); ok(!r, `${at}: reserved word used as a name: ${r}`); }
    if (s.pl) {
      const t = trace(db(), s.pl); if (show) console.log(`${at} [${t.frames.length}] ${JSON.stringify(t.out)} ${t.error || ''} {${t.tables}}`);
      ok(s.err ? t.error && t.error.includes(s.err) : !t.error, `${at}: wanted ${s.err || 'no error'}, got ${t.error}`);
      ok(t.frames.length <= 60, `${at}: ${t.frames.length} frames is too long`); ok(t.frames.every(f => f.line >= 1 && f.line <= code.split('\n').length && f.note), at + ': bad frame');
      ok(!/undefined|NaN|\[object/.test(JSON.stringify(t.frames.map(f => [f.note, f.acts]))), at + ': bad value in a frame'); return;
    }
    ok(!s.hl || Math.max(...s.hl) <= code.split('\n').length, at + ': highlight past the end'); if (!code || s.scene) return;
    if (!l.carry) d = db(); let r, e = null; try { r = d.run(code); } catch (x) { if (x.name !== 'SqlError') throw x; e = x.message; }
    ok(s.err ? e && e.includes(s.err) : !e, `${at}: wanted ${s.err || 'no error'}, got ${e}`);
    if (show) console.log(at, e || (r.type === 'select' ? r.cols.map(c => c.name).join('|') + '  ' + r.rows.map(x => x.v.map(cell).join('|')).join('  ') : JSON.stringify({ ...r, rows: undefined, used: undefined })));
  });
  const q = l.try; if (!q) continue;
  if (q.pl) {
    const run = o => { const t = trace(db(), q.pl.trim().replace('____', o)); return t.out.join('\n') + '|' + (t.error || ''); }, right = run(q.opts[q.a]);
    ok(right.endsWith('|') && right.length > 1, `${l.slug}#try: the answer gives ${right}`); q.opts.forEach((o, i) => { if (i !== q.a) ok(run(o) !== right, `${l.slug}#try: "${o}" works too`); });
    q.pl.trim().split('\n').forEach(x => ok(x.length <= 48, `${l.slug}#try too wide: ${x}`)); if (show) console.log(l.slug + '#try', q.opts.map(run));
  } else { const r = db().run(q.a); ok(r.type === 'select' && r.rows.length && sameResult(r, r).ok, l.slug + '#try'); if (show) console.log(l.slug + '#try', r.rows.map(x => x.v.map(cell).join('|')).join('  ')); }
}
// Known Oracle results, from the documented behaviour of each function
const T = [
  ["SUBSTR('ABCDEFG',3,4)", 'CDEF'], ["SUBSTR('ABCDEFG',-5,4)", 'CDEF'], ["INSTR('CORPORATE FLOOR','OR', 3, 2)", 14], ["INSTR('CORPORATE FLOOR','OR', -3, 2)", 2], ["LPAD('Page 1',15,'*.')", '*.*.*.*.*Page 1'], ["RPAD('MORRISON',12,'ab')", 'MORRISONabab'],
  ["TRANSLATE('SQL*Plus User''s Guide', ' */''', '___')", 'SQL_Plus_Users_Guide'], ["INITCAP('the soap')", 'The Soap'], ['MOD(11,4)', 3], ['MOD(-11,4)', -3], ['MOD(5,0)', 5], ['ROUND(15.193,1)', 15.2], ['ROUND(15.193,-1)', 20], ['ROUND(-2.5)', -3], ['TRUNC(15.79,1)', 15.7], ['TRUNC(15.79,-1)', 10], ['CEIL(268651.8)', 268652], ['FLOOR(15.7)', 15],
  ["ADD_MONTHS(DATE '2026-01-31',1)", '2026-02-28'], ["ADD_MONTHS(DATE '2026-02-28',1)", '2026-03-31'], ["LAST_DAY(DATE '2028-02-03')", '2028-02-29'], ["NEXT_DAY(DATE '2009-10-15','TUESDAY')", '2009-10-20'], ["ROUND(MONTHS_BETWEEN(DATE '1995-02-02',DATE '1995-01-01'),4)", 1.0323], ["TRUNC(DATE '1992-10-27','YEAR')", '1992-01-01'], ["ROUND(DATE '2026-03-16','MM')", '2026-04-01'],
  ["TO_CHAR(DATE '2026-03-01','FMMonth DD, YYYY')", 'March 1, 2026'], ["TO_CHAR(DATE '2026-03-01','MONTH') || '|'", 'MARCH    |'], ["TO_CHAR(1234567.891,'FM9,999,999.00')", '1,234,567.89'], ["TO_CHAR(12,'FM0000')", '0012'], ["TO_CHAR(0.5,'FM990.00')", '0.50'], ["TO_CHAR(12345,'FM999')", '####'], ["TO_CHAR(5,'999') || '|'", '   5|'], ['TO_CHAR(0.25)', '.25'], ["TO_DATE('10-MAR-2026','DD-MON-YYYY')", '2026-03-10'],
  ["NVL2('', 'x', 'y')", 'y'], ["'a' || NULL || 'b'", 'ab'], ["DECODE(NULL, NULL, 'same', 'no')", 'same'], ['7 / 2', 3.5], ['GREATEST(1, NULL)', null], ["REGEXP_SUBSTR('500 Oracle Parkway, Redwood Shores, CA', ',[^,]+,')", ', Redwood Shores,'], ["REGEXP_REPLACE('515.123.4567', '([[:digit:]]{3})\\.([[:digit:]]{3})\\.([[:digit:]]{4})', '(\\1) \\2-\\3')", '(515) 123-4567'], ["REGEXP_COUNT('123123123', '123')", 3],
];
for (const [x, w] of T) { let g; try { g = db().run(`SELECT ${x} AS v FROM dual`).rows[0].v[0]; } catch (e) { g = e.message; } ok(g === w, `${x}: wanted ${w}, got ${g}`); }
console.log(`${slugs.size} Oracle lessons, ${steps} steps, ${pass} checks passed, ${bad.length} failed`); bad.forEach(b => console.log(' FAIL ' + b)); process.exit(bad.length ? 1 : 0);
