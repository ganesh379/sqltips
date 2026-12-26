#!/usr/bin/env node
// Runs every lesson query and practice answer through learn/engine.js and
// through SQLite (built into Node 22+), and fails on any difference.
//   node _tools/learn/test.mjs
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { COURSE } from './course.mjs';
import { TABLES, RULES } from './data.mjs';
const require = createRequire(import.meta.url);
const { Database, sameResult } = require('../../learn/engine.js');
const ROOT = new URL('../../', import.meta.url);

let pass = 0; const bad = [];
const check = (ok, what) => { ok ? pass++ : bad.push(what); };
const defs = rules => rules ? Object.fromEntries(Object.entries(TABLES).map(([k, v]) => [k, { ...v, ...(RULES[k] || {}) }])) : TABLES;

function lite(rules) {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA case_sensitive_like = ON; PRAGMA foreign_keys = ' + (rules ? 'ON' : 'OFF'));
  for (const [n, t] of Object.entries(defs(rules))) {
    const pk = t.pk === undefined ? t.columns[0][0] : t.pk;
    const parts = t.columns.map(([c, ty]) => `${c} ${ty === 'int' ? 'INTEGER' : ty === 'num' ? 'REAL' : 'TEXT'}${c === pk ? ' PRIMARY KEY' : ''}${(t.notnull || []).includes(c) ? ' NOT NULL' : ''}`);
    for (const [name, e] of t.check || []) parts.push(`CONSTRAINT ${name} CHECK (${e})`);
    for (const [c, ref] of Object.entries(t.fk || {})) parts.push(`FOREIGN KEY (${c}) REFERENCES ${ref.replace('.', '(')})`);
    db.exec(`CREATE TABLE ${n} (${parts.join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${n} VALUES (${t.columns.map(() => '?').join(',')})`);
    for (const r of t.rows) ins.run(...r);
  }
  return db;
}
// PostgreSQL sorts NULL last ascending, first descending; tell SQLite so.
const forLite = q => q.replace(/ORDER BY (?!CASE)([\w.]+)( DESC)?(?=[;,)\s]|$)/g, (m, c, d) => m + (d ? ' NULLS FIRST' : ' NULLS LAST'));
const norm = v => v === null ? null : typeof v === 'boolean' ? +v : typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v;
const isRead = q => /^\s*(SELECT|WITH)/i.test(q);

function compare(label, sql, mine, sq, ordered) {
  let r;
  try { r = mine.run(sql); } catch (e) { check(false, `${label}: engine said "${e.message}"`); return null; }
  if (!isRead(sql)) {
    sq.exec(sql);
    for (const n of Object.keys(TABLES)) {
      const a = mine.tables[n].rows.map(x => JSON.stringify([...x].map(norm))).sort(), b = sq.prepare('SELECT * FROM ' + n).all().map(o => JSON.stringify(Object.values(o).map(norm))).sort();
      check(a.join() === b.join(), `${label}: table ${n} differs\n   mine ${a}\n   lite ${b}`);
    }
    return r;
  }
  const st = sq.prepare(forLite(sql)); st.setReturnArrays(true);
  let a = r.rows.map(x => JSON.stringify(x.v.map(norm))), b = st.all().map(x => JSON.stringify(x.map(norm)));
  if (!ordered) { a.sort(); b.sort(); }
  check(a.join('\n') === b.join('\n'), `${label}: result differs\n   mine ${a.join(' ')}\n   lite ${b.join(' ')}`);
  return r;
}

const slugs = new Set(); let steps = 0;
for (const m of COURSE) for (const l of m.lessons) {
  check(!slugs.has(l.slug), 'duplicate slug ' + l.slug); slugs.add(l.slug);
  for (const u of l.read || []) check(existsSync(new URL('.' + u + 'index.html', ROOT)), `${l.slug}: missing article ${u}`);
  let mine = new Database(defs(l.rules)), sq = lite(l.rules);
  l.steps.forEach((s, i) => {
    steps++; const label = `${l.slug}#${i + 1}`;
    check(!s.hl || Math.max(...s.hl) <= s.sql.split('\n').length, label + ': highlight past the end');
    check(s.text.length <= 260, `${label}: text is ${s.text.length} characters, too long for a phone`);
    if (!l.carry) { mine = new Database(defs(l.rules)); sq = lite(l.rules); }
    if (!s.sql || s.scene) return;
    if (s.err) {
      let msg = null; try { mine.run(s.sql); } catch (e) { msg = e.message; }
      check(msg && msg.includes(s.err), `${label}: expected error "${s.err}", got ${msg}`);
      if (!s.nolite) { let threw = false; try { isRead(s.sql) ? sq.prepare(s.sql).all() : sq.exec(s.sql); } catch { threw = true; } if (!threw && !/GROUP BY/.test(s.err) && !/does not exist/.test(s.err)) check(false, label + ': SQLite accepts it'); }
      return;
    }
    compare(label, s.sql, mine, sq, /ORDER BY[^)]*$/.test(s.sql));
  });
  if (l.try) {
    const r = compare(l.slug + '#try', l.try.a, new Database(defs(l.rules)), lite(l.rules), false);
    check(!!r && (!l.try.check || TABLES[l.try.check]), l.slug + ': bad try');
  }
}

// Extra coverage for things readers may type
const EXTRA = `
SELECT 7 / 2 AS a, 7 / 2.0 AS b, -7 / 2 AS c, 7 % 3 AS d
SELECT * FROM orders WHERE customer_id IN (1, NULL)
SELECT * FROM orders WHERE customer_id NOT IN (1, 2)
SELECT * FROM orders WHERE NOT (customer_id = 1)
SELECT dish FROM menu WHERE rating BETWEEN 4.3 AND 4.5 AND NOT type = 'Rice'
SELECT dept, COUNT(*) FROM employees GROUP BY dept HAVING MAX(salary) > 85000
SELECT dept, SUM(salary) * 1.0 / COUNT(*) FROM employees GROUP BY 1 ORDER BY 1 DESC
SELECT SUM(SUM(amount)) OVER () AS t, dish FROM orders GROUP BY dish
SELECT dish, SUM(amount) AS s, RANK() OVER (ORDER BY SUM(amount) DESC) AS r FROM orders GROUP BY dish
SELECT name, NTILE(4) OVER (ORDER BY id) FROM employees
SELECT name, salary, SUM(salary) OVER (ORDER BY salary) AS running FROM employees
SELECT name, FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC, id) AS top FROM employees
SELECT name, LAST_VALUE(id) OVER (PARTITION BY dept ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS l FROM employees
SELECT day, SUM(revenue) OVER (ORDER BY day ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) AS x FROM sales
SELECT c.name, o.dish, m.type FROM customers c JOIN orders o ON o.customer_id = c.id JOIN menu m ON m.dish = o.dish
SELECT dish, m.price, o.id FROM menu m JOIN orders o USING (dish)
SELECT * FROM menu JOIN stock USING (dish)
SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS n FROM customers c
SELECT * FROM (SELECT type, AVG(price) AS p FROM menu GROUP BY type) t WHERE p > 100
SELECT type FROM menu UNION ALL SELECT dept FROM employees EXCEPT SELECT 'Rice'
SELECT COUNT(DISTINCT dish), COUNT(DISTINCT customer_id) FROM orders
SELECT dish FROM orders WHERE amount = (SELECT MAX(amount) FROM orders) GROUP BY dish
SELECT UPPER(name), LENGTH(city), SUBSTR(name, 2, 3), REPLACE(city, 'e', '3') FROM customers
SELECT COALESCE(NULLIF(type, 'Rice'), 'none') FROM menu
SELECT dish, CASE type WHEN 'Rice' THEN 1 ELSE 0 END AS rice FROM menu
SELECT MIN(name), MAX(name) FROM employees
SELECT a.name, b.name FROM employees a JOIN employees b ON a.dept = b.dept AND a.id < b.id
SELECT c.city, o.dish, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.city, o.dish
SELECT AVG(amount) FROM orders WHERE 1 = 0
SELECT 'x' WHERE EXISTS (SELECT 1 FROM orders WHERE amount > 1000)
WITH a AS (SELECT 1 AS x), b AS (SELECT x + 1 AS y FROM a) SELECT * FROM a, b
WITH RECURSIVE t(n, s) AS (SELECT 1, 1 UNION ALL SELECT n + 1, s * 2 FROM t WHERE n < 6) SELECT * FROM t
SELECT ROUND(2.5), ROUND(-2.5), ROUND(4.567, 2), ABS(-3)
SELECT COUNT(*) FILTER (WHERE amount > 150) FROM orders
SELECT id FROM orders ORDER BY customer_id DESC, id LIMIT 3
SELECT name FROM customers WHERE city LIKE '_u%'
`.trim().split('\n');
EXTRA.forEach(q => { try { compare('extra: ' + q, q, new Database(TABLES), lite(), false); } catch (e) { check(false, q + ' -> ' + e.message); } });
const ERR = [
  ['SELECT nope FROM menu', 'column "nope" does not exist'], ['SELECT * FROM nope', 'relation "nope" does not exist'], ['SELEC * FROM menu', 'syntax error'],
  ['SELECT id FROM customers c JOIN orders o ON o.customer_id = c.id', 'ambiguous'], ['SELECT * FROM menu WHERE', 'end of input'], ["SELECT * FROM menu WHERE dish = 'Dosa", 'unterminated'],
  ['SELECT dish FROM menu WHERE price > (SELECT price, id FROM menu)', 'only one column'], ['DROP TABLE menu', 'not available'], ['WITH RECURSIVE n AS (SELECT 1 AS x UNION ALL SELECT x FROM n) SELECT * FROM n', 'never stops'],
  ['SELECT 1 / 0', 'division by zero'], ["SELECT * FROM menu WHERE price = 'abc'", 'invalid input syntax'], ['SELECT nope FROM menu WHERE 1 = 0', 'does not exist'], ['', 'Write a query'],
];
ERR.forEach(([q, w]) => { let m = null; try { new Database(TABLES).run(q); } catch (e) { m = e.name === 'SqlError' ? e.message : 'CRASH ' + e.stack; } check(m && m.includes(w), `${q}: wanted "${w}", got ${m}`); });

console.log(`${slugs.size} lessons, ${steps} steps, ${pass} checks passed, ${bad.length} failed`);
bad.forEach(b => console.log(' FAIL ' + b));
process.exit(bad.length ? 1 : 0);
