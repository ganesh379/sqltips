/* ==========================================================================
   SQLTips.in - Oracle dialect and PL/SQL for the teaching engine
   Part 1 adds Oracle grammar, functions, DDL and MERGE to learn/engine.js.
   Part 2 is a small PL/SQL interpreter. It runs a whole program and records a
   frame after every statement (line, variables, cursors, tables, output), so
   the debugger on the page can move forwards and backwards through real runs.
   It is a simulation for teaching, checked by _tools/learn/test-oracle.mjs.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.SQLTipsOracle = factory(root.SQLTipsEngine);
})(typeof self !== 'undefined' ? self : this, function (E) {
  'use strict';
  var _ = E._, X = _.X, ev = _.ev, fail = _.fail, sub = _.sub, truth = _.truth, num = _.num, ISO = _.ISO, Parser = _.Parser;
  var TODAY = '2026-03-10';
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var MONTH = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  var DAY = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  function set(words) { var o = Object.create(null); words.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- errors: PostgreSQL wording in, ORA- codes out ---------- */
  function up(s) { return String(s).replace(/"/g, '').toUpperCase(); }
  var ERR = [
    [/^relation "(.+?)" does not exist/, function () { return [942, 'table or view does not exist']; }],
    [/^missing FROM-clause entry for table "(.+?)"/, function (m) { return [904, '"' + up(m[1]) + '": invalid identifier']; }],
    [/^column (.+?)(?: of relation .+)? does not exist/, function (m) { return [904, up(m[1]).split('.').map(function (x) { return '"' + x + '"'; }).join('.') + ': invalid identifier']; }],
    [/^function (.+?)\(\) does not exist/, function (m) { return [904, '"' + up(m[1]) + '": invalid identifier']; }],
    [/ambiguous/, function () { return [918, 'column ambiguously defined']; }],
    [/must appear in the GROUP BY/, function () { return [979, 'not a GROUP BY expression']; }],
    [/^aggregate functions are not allowed/, function () { return [934, 'group function is not allowed here']; }],
    [/^window functions are not allowed/, function () { return [30483, 'window functions are not allowed here']; }],
    [/^division by zero/, function () { return [1476, 'divisor is equal to zero']; }],
    [/^invalid input syntax for type (integer|numeric)/, function () { return [1722, 'invalid number']; }],
    [/^invalid input syntax for type date/, function () { return [1861, 'literal does not match format string']; }],
    [/^more than one row returned by a subquery/, function () { return [1427, 'single-row subquery returns more than one row']; }],
    [/^duplicate key .*constraint "(.+?)"/, function (m) { return [1, 'unique constraint (DABBA.' + up(m[1]).replace(/_PKEY$/, '_PK').replace(/_KEY$/, '_UK') + ') violated']; }],
    [/check constraint "(.+?)"/, function (m) { return [2290, 'check constraint (DABBA.' + up(m[1]) + ') violated']; }],
    [/^null value in column "(.+?)" of relation "(.+?)"/, function (m) { return [1400, 'cannot insert NULL into ("DABBA"."' + up(m[2]) + '"."' + up(m[1]) + '")']; }],
    [/^insert or update .*constraint "(.+?)"/, function (m) { return [2291, 'integrity constraint (DABBA.' + up(m[1]).replace(/_FKEY$/, '_FK') + ') violated - parent key not found']; }],
    [/^update or delete .*constraint "(.+?)"/, function (m) { return [2292, 'integrity constraint (DABBA.' + up(m[1]).replace(/_FKEY$/, '_FK') + ') violated - child record found']; }],
    [/^(INSERT has more expressions|subquery (must return only one|has too many))/, function () { return [913, 'too many values']; }],
    [/^INSERT has more target/, function () { return [947, 'not enough values']; }],
    [/^syntax error at end of input/, function () { return [936, 'missing expression']; }],
    [/^syntax error at or near "(.*?)"/, function (m) { return [933, 'SQL command not properly ended, near "' + m[1] + '"']; }],
    [/^unterminated quoted string/, function () { return [1756, 'quoted string not properly terminated']; }],
  ];
  function code5(n) { return 'ORA-' + ('0000' + Math.abs(n)).slice(-5); }
  function ora(n, msg) { var e = new E.SqlError(code5(n) + ': ' + msg); e.code = -n; throw e; }
  X.error = function (e) {
    if (/^(ORA|PLS)-\d+/.test(e.message)) { if (e.code == null) e.code = -parseInt(e.message.slice(4), 10); return e; }
    for (var i = 0; i < ERR.length; i++) { var m = ERR[i][0].exec(e.message); if (m) { var r = ERR[i][1](m), x = new E.SqlError(code5(r[0]) + ': ' + r[1], e.pos); x.code = -r[0]; return x; } }
    return e;
  };

  /* ======================================================================
     Part 1a. Grammar
     ====================================================================== */
  X.reserved = set('CONNECT START PIVOT UNPIVOT BULK FOR');
  var P = Parser.prototype, ATTR = set('FOUND NOTFOUND ROWCOUNT ISOPEN BULK_ROWCOUNT BULK_EXCEPTIONS');
  P.ln = function (pos) { var n = 1, s = this.src; for (var i = 0; i < pos; i++) if (s.charCodeAt(i) === 10) n++; return n; };
  P.line = function () { return this.ln(this.peek().pos); };
  P.text = function (i0) { return this.src.slice(this.t[i0].pos, this.t[this.i].pos).trim().replace(/\s+/g, ' '); };
  P.list = function (f) { var o = [f.call(this)]; while (this.op(',')) o.push(f.call(this)); return o; };
  P.parens = function (f) { this.needOp('('); var o = this.list(f); this.needOp(')'); return o; };

  X.primary = function (p) {
    var t = p.peek(), u = t.u, parts = null, f;
    if (p.isOp(':')) {
      p.i++; var b = p.peek(); p.i++;
      if (b.k === 'id' && (b.u === 'NEW' || b.u === 'OLD') && p.op('.')) return { k: 'path', p: [{ n: ':' + b.v }, { n: p.anyName() }] };
      return { k: 'x', x: 'bind', name: String(b.v), i: (p.binds = (p.binds || 0) + 1) - 1 };
    }
    if (t.k !== 'id') return null;
    switch (u) {
      case 'PRIOR': p.i++; return { k: 'x', x: 'prior', e: p.unary() };
      case 'CONNECT_BY_ROOT': p.i++; return { k: 'x', x: 'root', name: 'root', e: p.unary() };
      case 'ROWNUM': case 'LEVEL': case 'SYSDATE': case 'SYSTIMESTAMP': case 'CONNECT_BY_ISLEAF': p.i++; return { k: 'x', x: u.toLowerCase(), name: u.toLowerCase() };
      case 'USER': if (p.isOp('(', 1) || p.isOp('.', 1)) break; p.i++; return { k: 'x', x: 'user', name: 'user' };
      case 'INTERVAL': if (p.peek(1).k !== 'str') break; p.i += 2; var n = Number(p.peek(-1).v), un = p.anyName().toUpperCase(); return { k: 'lit', v: n / ({ DAY: 1, HOUR: 24, MINUTE: 1440, SECOND: 86400 }[un] || 1) };
      case 'DATE': case 'CASE': case 'CAST': case 'EXTRACT': case 'EXISTS': case 'NULL': case 'TRUE': case 'FALSE': case 'NOT': return null;
    }
    if (p.pl && (u === 'SQLERRM' || u === 'SQLCODE' || u === 'INSERTING' || u === 'UPDATING' || u === 'DELETING') && !p.isOp('(', 1)) { p.i++; return { k: 'x', x: u.toLowerCase(), name: u.toLowerCase() }; }
    if (p.isOp('%', 1) && ATTR[p.peek(2).u]) {
      p.i += 2; var a = p.anyName();
      if (a === 'bulk_rowcount' || a === 'bulk_exceptions') parts = [{ n: 'sql%' + a }]; else return { k: 'x', x: 'attr', cur: t.v, a: a };
    } else if (p.res(u)) return null;
    else if (p.isOp('(', 1) && p.pl) { f = p.func(); if (!p.isOp('.')) return f; parts = [{ n: t.v }, { a: f.args }]; }
    else if (p.isOp('.', 1) && p.peek(2).k === 'id' && (p.isOp('(', 3) || p.isOp('.', 3))) { p.i++; parts = [{ n: t.v }]; }
    if (!parts) return null;
    return { k: 'path', p: rest(p, parts), pos: t.pos };
  };
  function rest(p, parts) {
    for (;;) {
      if (p.op('.')) parts.push({ n: p.anyName() });
      else if (p.isOp('(')) { p.i++; var a = []; if (!p.isOp(')')) a = p.list(p.arg); p.needOp(')'); parts.push({ a: a }); }
      else return parts;
    }
  }
  function lval(p) { // something you can assign to or call
    var t = p.peek(), b = '';
    if (p.op(':')) { b = ':'; t = p.peek(); }
    if (t.k !== 'id') p.bad(); p.i++;
    return { k: 'path', p: rest(p, [{ n: b + t.v }]), pos: t.pos };
  }

  X.into = function (p, c) {
    if (p.isKw('BULK')) { p.i++; p.needKw('COLLECT'); c.bulk = true; p.needKw('INTO'); c.into = p.list(function () { return lval(p); }); }
    else if (p.kw('INTO')) c.into = p.list(function () { return lval(p); });
  };
  X.returning = function (p, s) {
    if (!p.kw('RETURNING') && !(p.pl && p.isKw('RETURN') && p.kw('RETURN'))) return;
    s.ret = { e: p.list(p.expr) }; if (p.kw('BULK')) { p.needKw('COLLECT'); s.ret.bulk = true; }
    p.needKw('INTO'); s.ret.into = p.list(function () { return lval(p); });
  };
  X.forUpdate = function (p, q) {
    if (!(p.isKw('FOR') && p.isKw('UPDATE', 1))) return;
    p.i += 2; q.lock = {}; if (p.kw('OF')) p.list(p.anyName);
    if (p.kw('NOWAIT')) q.lock.nowait = true; else if (p.kw('SKIP')) { p.needKw('LOCKED'); q.lock.skip = true; } else if (p.kw('WAIT')) p.int();
  };
  X.connectBy = function (p, c) {
    for (;;) {
      if (p.isKw('START') && p.isKw('WITH', 1)) { p.i += 2; c.start = p.expr(); }
      else if (p.kw('CONNECT')) { p.needKw('BY'); c.nocycle = p.kw('NOCYCLE'); c.connect = p.expr(); }
      else return;
    }
  };
  X.groupBy = function (p, c) { // plain list, ROLLUP(...), CUBE(...), GROUPING SETS (...)
    var all = [], sets = [[]], sigs = {}, fancy = false;
    var id = function (e) { var s = _.sig(e); if (sigs[s] == null) { sigs[s] = all.length; all.push(e); } return sigs[s]; };
    var group = function () { if (p.op('(')) { if (p.op(')')) return []; var g = p.list(p.expr).map(id); p.needOp(')'); return g; } return [id(p.expr())]; };
    var cross = function (opts) { var o = []; sets.forEach(function (s) { opts.forEach(function (x) { o.push(s.concat(x)); }); }); sets = o; };
    do {
      if (p.isKw('ROLLUP') || p.isKw('CUBE')) {
        var cube = p.peek().u === 'CUBE'; p.i++; fancy = true; p.needOp('('); var gs = [group()]; while (p.op(',')) gs.push(group()); p.needOp(')');
        var o = [], n = gs.length, flat = function (a) { return a.reduce(function (x, y) { return x.concat(y); }, []); };
        if (cube) for (var m = (1 << n) - 1; m >= 0; m--) o.push(flat(gs.filter(function (_g, i) { return m & (1 << (n - 1 - i)); })));
        else for (var k = n; k >= 0; k--) o.push(flat(gs.slice(0, k)));
        cross(o);
      } else if (p.isKw('GROUPING') && p.isKw('SETS', 1)) { p.i += 2; fancy = true; p.needOp('('); var l = [group()]; while (p.op(',')) l.push(group()); p.needOp(')'); cross(l); }
      else cross([[id(p.expr())]]);
    } while (p.op(','));
    c.group = all; if (fancy) c.sets = sets;
  };
  X.tableRef = function (p) {
    if (p.isKw('JSON_TABLE') && p.isOp('(', 1)) {
      p.i += 2; var j = { k: 'json', e: p.expr(), cols: [] }; p.needOp(','); j.path = p.peek().v; p.i++; p.needKw('COLUMNS'); var br = p.op('(');
      j.cols = p.list(function () {
        var c = { name: p.name() };
        if (p.kw('FOR')) { p.needKw('ORDINALITY'); c.ord = true; return c; }
        c.type = p.type(); p.needKw('PATH'); c.path = p.peek().v; p.i++; return c;
      });
      if (br) p.needOp(')'); p.needOp(')'); return j;
    }
    if (p.isKw('TABLE') && p.isOp('(', 1)) { p.i += 2; var e = p.expr(); p.needOp(')'); return { k: 'tfn', e: e }; }
    return null;
  };
  X.tableSuffix = function (p, r) {
    if (p.isKw('AS') && p.isKw('OF', 1)) { p.i += 2; p.kw('TIMESTAMP') || p.needKw('SCN'); p.expr(); r.past = true; }
    if (p.kw('PIVOT')) {
      r = { k: 'pivot', src: r }; p.needOp('(');
      r.agg = p.list(function () { var f = p.func(), a = null; if (p.kw('AS')) a = p.anyName(); else if (p.peek().k === 'id' && !p.isKw('FOR')) a = p.anyName(); return { f: f, alias: a }; });
      p.needKw('FOR'); r.col = p.name(); p.needKw('IN');
      r.vals = p.parens(function () { var v = p.primary().v, a = String(v); if (p.kw('AS')) a = p.anyName(); else if (p.peek().k === 'id') a = p.anyName(); return { v: v, name: a }; });
      p.needOp(')');
    } else if (p.kw('UNPIVOT')) {
      r = { k: 'unpivot', src: r }; if (p.kw('INCLUDE')) { p.needKw('NULLS'); r.nulls = true; } p.needOp('('); r.val = p.name(); p.needKw('FOR'); r.col = p.name(); p.needKw('IN');
      r.vals = p.parens(function () { var c = p.name(), a = c.toUpperCase(); if (p.kw('AS')) { a = p.peek().v; p.i++; } return { c: c, v: a }; }); p.needOp(')');
    }
    return r;
  };

  /* ---------- statements ---------- */
  X.statement = function (p) {
    var u = p.peek().u, s, L = p.line();
    if (u === 'DECLARE' || (u === 'BEGIN' && !p.isOp(';', 1))) { p.pl = true; s = { k: 'plblock', b: block(p), line: L }; p.pl = false; return s; }
    if (u === 'EXEC' || u === 'EXECUTE') { p.i++; p.pl = true; s = { k: 'plcall', c: { k: 'call', t: lval(p), line: L }, line: L }; p.pl = false; return s; }
    if (u === 'CREATE') return create(p);
    if (u === 'MERGE') return mergeStmt(p);
    if (u === 'TRUNCATE') { p.i++; p.needKw('TABLE'); return { k: 'truncate', table: p.name() }; }
    if (u === 'DROP') { p.i++; var what = p.anyName(); s = { k: 'drop', what: what, name: p.anyName() }; if (p.kw('PURGE')) s.purge = true; return s; }
    if (u === 'FLASHBACK') { p.i++; p.needKw('TABLE'); s = { k: 'flashback', table: p.name() }; p.needKw('TO'); if (p.kw('BEFORE')) { p.needKw('DROP'); s.drop = true; } else { p.kw('TIMESTAMP') || p.needKw('SCN'); p.expr(); } return s; }
    if (u === 'GRANT' || u === 'REVOKE') { while (p.peek().k !== 'end' && !p.isOp(';')) p.i++; return { k: 'note', msg: u === 'GRANT' ? 'Grant succeeded' : 'Revoke succeeded' }; }
    if (u === 'ALTER') {
      p.i++; var kind = p.anyName(); s = { k: 'alter', kind: kind, name: p.anyName() };
      if (kind !== 'table') { while (p.peek().k !== 'end' && !p.isOp(';')) p.i++; return s; }
      if (p.kw('ADD')) { if (p.kw('CONSTRAINT')) { s.act = 'constraint'; s.con = constraint(p, p.anyName()); } else { s.act = 'add'; var br = p.op('('); s.cols = p.list(function () { return colDef(p, {}); }); if (br) p.needOp(')'); } }
      else if (p.kw('MODIFY')) { s.act = 'modify'; var b2 = p.op('('); s.cols = p.list(function () { return colDef(p, {}); }); if (b2) p.needOp(')'); }
      else if (p.kw('RENAME')) { p.needKw('COLUMN'); s.act = 'rename'; s.from = p.anyName(); p.needKw('TO'); s.to = p.anyName(); }
      else if (p.kw('DROP')) { p.needKw('COLUMN'); s.act = 'dropcol'; s.col = p.anyName(); }
      else p.bad();
      return s;
    }
    return null;
  };
  function colDef(p, t) {
    var c = { name: p.anyName(), notnull: false };
    if (p.peek().k === 'id' && !set('NOT NULL PRIMARY UNIQUE CHECK DEFAULT GENERATED REFERENCES')[p.peek().u]) {
      var ty = p.anyName(); c.type = /^(number|integer|int|float)$/.test(ty) ? 'num' : /^(date|timestamp)$/.test(ty) ? 'date' : 'text';
      if (p.op('(')) { var n = p.int(); if (p.op(',')) p.int(); else if (c.type === 'num') c.type = 'int'; p.kw('CHAR') || p.kw('BYTE'); p.needOp(')'); if (c.type === 'text') c.len = n; }
    }
    for (;;) {
      if (p.kw('CONSTRAINT')) c.cname = p.anyName();
      if (p.kw('NOT')) { p.needKw('NULL'); c.notnull = true; }
      else if (p.kw('NULL')) c.notnull = false;
      else if (p.kw('PRIMARY')) { p.needKw('KEY'); c.pk = true; }
      else if (p.kw('UNIQUE')) c.unique = true;
      else if (p.kw('DEFAULT')) c.def = p.concat();
      else if (p.kw('GENERATED')) { p.kw('ALWAYS') ? c.always = true : (p.needKw('BY'), p.needKw('DEFAULT')); if (p.kw('ON')) p.needKw('NULL'); p.needKw('AS'); p.needKw('IDENTITY'); c.identity = true; }
      else if (p.kw('CHECK')) { p.needOp('('); var i0 = p.i; p.expr(); c.check = p.text(i0); p.needOp(')'); }
      else if (p.kw('REFERENCES')) { var rt = p.anyName(); c.fk = rt + '.' + (p.op('(') ? p.anyName() : 'id'); p.op(')'); }
      else return c;
    }
  }
  function constraint(p, name) {
    var c = { name: name };
    if (p.kw('PRIMARY')) { p.needKw('KEY'); c.pk = p.parens(p.anyName)[0]; } else if (p.kw('UNIQUE')) c.unique = p.parens(p.anyName)[0];
    else if (p.kw('FOREIGN')) { p.needKw('KEY'); c.col = p.parens(p.anyName)[0]; p.needKw('REFERENCES'); var t = p.anyName(); c.fk = t + '.' + p.parens(p.anyName)[0]; }
    else { p.needKw('CHECK'); p.needOp('('); var i0 = p.i; p.expr(); c.check = p.text(i0); p.needOp(')'); }
    return c;
  }
  function create(p) {
    var L = p.line(), s; p.i++; if (p.kw('OR')) p.needKw('REPLACE');
    if (p.kw('GLOBAL')) { p.needKw('TEMPORARY'); } p.kw('PRIVATE') && p.needKw('TEMPORARY'); p.kw('EDITIONABLE');
    if (p.kw('TABLE')) {
      s = { k: 'ctable', name: p.anyName(), cols: [], cons: [] };
      if (p.op('(')) { do { if (p.kw('CONSTRAINT')) s.cons.push(constraint(p, p.anyName())); else s.cols.push(colDef(p, s)); } while (p.op(',')); p.needOp(')'); }
      if (p.kw('ON')) { p.needKw('COMMIT'); p.kw('DELETE') || p.needKw('PRESERVE'); p.needKw('ROWS'); }
      if (p.kw('AS')) s.q = p.select(); return s;
    }
    if (p.kw('MATERIALIZED')) { p.needKw('VIEW'); s = { k: 'cview', name: p.anyName(), mat: true }; while (!p.isKw('AS')) { if (p.peek().k === 'end') p.bad(); p.i++; } p.i++; s.q = p.select(); return s; }
    if (p.kw('VIEW')) { s = { k: 'cview', name: p.anyName() }; p.needKw('AS'); s.q = p.select(); if (p.kw('WITH')) { p.kw('READ') ? p.needKw('ONLY') : (p.needKw('CHECK'), p.needKw('OPTION')); } return s; }
    if (p.kw('SEQUENCE')) {
      s = { k: 'cseq', name: p.anyName(), start: 1, inc: 1 };
      for (;;) { if (p.kw('START')) { p.needKw('WITH'); s.start = p.int(); } else if (p.kw('INCREMENT')) { p.needKw('BY'); s.inc = p.int(); } else if (p.kw('CACHE')) p.int(); else if (p.kw('NOCACHE') || p.kw('NOCYCLE')) { /* no effect here */ } else return s; }
    }
    if (p.kw('PUBLIC')) p.needKw('SYNONYM'); else if (!p.isKw('SYNONYM')) return createPl(p, L); else p.i++;
    s = { k: 'csyn', name: p.anyName() }; p.needKw('FOR'); s.of = p.anyName(); if (p.op('.')) s.of = p.anyName(); return s;
  }
  function mergeStmt(p) {
    p.i++; p.needKw('INTO'); var s = { k: 'merge', table: p.name() }; if (p.peek().k === 'id' && !p.isKw('USING')) s.alias = p.name();
    p.needKw('USING'); s.src = p.tablePrimary(); p.needKw('ON'); s.on = p.expr();
    while (p.kw('WHEN')) {
      if (p.kw('NOT')) { p.needKw('MATCHED'); p.needKw('THEN'); p.needKw('INSERT'); s.cols = null; if (p.isOp('(')) s.cols = p.parens(function () { var c = p.anyName(); if (p.op('.')) c = p.anyName(); return c; }); p.needKw('VALUES'); s.vals = p.parens(p.expr); if (p.kw('WHERE')) s.insWhere = p.expr(); }
      else { p.needKw('MATCHED'); p.needKw('THEN'); p.needKw('UPDATE'); p.needKw('SET'); s.set = p.setList(); if (p.kw('WHERE')) s.updWhere = p.expr(); if (p.kw('DELETE')) { p.needKw('WHERE'); s.delWhere = p.expr(); } }
    }
    return s;
  }

  /* ======================================================================
     Part 1b. Queries: CONNECT BY, ROLLUP, PIVOT, JSON_TABLE, views
     ====================================================================== */
  X.connect = function (c, base, tuples) {
    var out = [], hasPrior = _.some(c.connect, function (n) { return n.k === 'x' && n.x === 'prior'; });
    var order = function (list) { if (!c.sib) return list; return list.map(function (t, i) { return { t: t, i: i, k: c.sib.map(function (o) { return ev(o.e, sub(base, { tup: t })); }) }; }).sort(function (a, b) { return _.sortCmp(c.sib, a.k, b.k) || a.i - b.i; }).map(function (x) { return x.t; }); };
    var walk = function (t, level, anc) {
      if (level > 60 || out.length > 1500) ora(1436, 'CONNECT BY loop in user data');
      var me = { r: t.r, lin: t.lin, level: level, anc: anc.concat([t]) }; out.push(me);
      var kids = order(tuples.filter(function (k) { return truth(ev(c.connect, sub(base, { tup: k, prior: t, level: level + 1 }))) === true; }));
      if (hasPrior) kids = kids.filter(function (k) { if (me.anc.indexOf(k) < 0) return true; if (!c.nocycle) ora(1436, 'CONNECT BY loop in user data'); return false; });
      me.leaf = kids.length ? 0 : 1; kids.forEach(function (k) { walk(k, level + 1, me.anc); });
    };
    order(tuples.filter(function (t) { return !c.start || truth(ev(c.start, sub(base, { tup: t }))) === true; })).forEach(function (t) { walk(t, 1, []); });
    return out;
  };
  X.sets = function (c, gx, base, tuples, map) {
    c.sets.forEach(function (set, si) {
      var nul = {}; gx.forEach(function (g, i) { if (set.indexOf(i) < 0) nul[_.sig(g)] = 1; });
      var any = false, add = function (k, t) { k = si + ':' + k; if (!map.has(k)) { var a = []; a.nul = nul; map.set(k, a); } if (t) map.get(k).push(t); any = true; };
      tuples.forEach(function (t) { add(_.keyOf(set.map(function (i) { return ev(gx[i], sub(base, { tup: t })); })), t); });
      if (!any && !set.length) add('', null);
    });
  };
  function jpath(v, path) { // '$.a.b[*]' -> list of matches
    var list = [v];
    (path.replace(/^\$/, '').match(/\.\w+|\[\*\]|\[\d+\]/g) || []).forEach(function (s) {
      var o = []; list.forEach(function (x) { if (x == null) return; if (s === '[*]') o = o.concat(Array.isArray(x) ? x : [x]); else { var y = s[0] === '.' ? (Array.isArray(x) ? undefined : x[s.slice(1)]) : x[+s.slice(1, -1)]; if (y !== undefined) o.push(y); } }); list = o;
    });
    return list;
  }
  function jparse(s) { if (s === null) return null; try { return JSON.parse(s); } catch (e) { ora(40441, 'JSON syntax error'); } }
  function jval(v) { return v === undefined || v === null ? null : typeof v === 'object' ? JSON.stringify(v) : v; }
  function lateral(f, ctx) {
    if (f.k === 'json') return jpath(jparse(ev(f.e, ctx)), f.path).map(function (o, i) { return f.cols.map(function (c) { if (c.ord) return i + 1; var v = jval(jpath(o, c.path)[0]); return v !== null && /NUM|INT/.test(c.type) ? num(v) : v; }); });
    var c = ev(f.e, ctx); if (!c || !c.coll) ora(22905, 'cannot access rows from a non-nested table item');
    return keys(c).map(function (k) { var v = c.m[k]; return v && v.rec ? v.o.map(function (n) { return v.f[n]; }) : [v]; });
  }
  function latCols(f, ctx) {
    if (f.k === 'json') return f.cols.map(function (c) { return { name: c.name, type: c.ord || /NUM|INT/.test(c.type) ? 'num' : 'text' }; });
    f.cached = null; var c = ev(f.e, ctx), v = c && c.coll && c.m[keys(c)[0]]; f.cached = c;
    return v && v.rec ? v.o.map(function (n) { return { name: n }; }) : [{ name: 'column_value', type: typeof v === 'number' ? 'num' : 'text' }];
  }
  X.from = function (f, env, parent) {
    var db = env.db, t;
    if (f.k === 'table') {
      if (db.syns[f.name]) return _.buildFrom(Object.assign({}, f, { name: db.syns[f.name], alias: f.alias || f.name }), env, parent);
      if (f.past) { t = db.table(f.name); return { src: [{ alias: f.alias || f.name, table: f.name, cols: t.columns, pk: t.pk }], tup: (db.past[f.name] || { rows: [] }).rows.map(function (r) { return { r: [r], lin: [] }; }) }; }
      var v = db.views[f.name]; if (!v || (env.ctes && env.ctes[f.name])) return null;
      return _.buildFrom({ k: 'sub', q: v.q, alias: f.alias || f.name }, { db: db, ctes: null }, null);
    }
    if (f.k === 'json' || f.k === 'tfn') {
      var c0 = { src: [], tup: { r: [], lin: [] }, env: env, parent: parent }, cols = latCols(f, c0), rows = f.cached ? lateral({ k: 'tfn', e: { k: 'x', x: 'val', v: f.cached } }, c0) : lateral(f, c0);
      return { src: [{ alias: f.alias || '', table: null, cols: cols }], tup: rows.map(function (r) { return { r: [r], lin: [] }; }) };
    }
    if (f.k === 'join' && f.r.k === 'json') {
      var L = _.buildFrom(f.l, env, parent), jc = latCols(f.r), out = [];
      var src = L.src.concat([{ alias: f.r.alias || '', table: null, cols: jc }]);
      L.tup.forEach(function (l) { var rows = lateral(f.r, { src: L.src, tup: l, env: env, parent: parent }); rows.forEach(function (r) { out.push({ r: l.r.concat([r]), lin: l.lin }); }); if (!rows.length && f.type === 'LEFT') out.push({ r: l.r.concat([null]), lin: l.lin }); });
      return { src: src, tup: out, using: L.using };
    }
    if (f.k === 'pivot' || f.k === 'unpivot') {
      var S = _.buildFrom(f.src, env, parent), all = []; S.src.forEach(function (s, si) { s.cols.forEach(function (c, ci) { all.push({ si: si, ci: ci, name: c.name, col: c, s: s }); }); });
      var get = function (tp, c) { return tp.r[c.si] ? tp.r[c.si][c.ci] : null; }, find = function (n) { var h = all.filter(function (c) { return c.name === n; })[0]; if (!h) fail('column "' + n + '" does not exist'); return h; };
      var keepCol = function (c) { return { name: c.name, type: c.col.type, src: c.s.table || c.col.src, alias: c.s.table ? c.s.alias : c.col.alias }; };
      if (f.k === 'unpivot') {
        var vs = f.vals.map(function (v) { return find(v.c); }), keep = all.filter(function (c) { return vs.indexOf(c) < 0; }), o2 = [];
        S.tup.forEach(function (tp) { vs.forEach(function (c, i) { var v = get(tp, c); if (v === null && !f.nulls) return; o2.push({ r: [keep.map(function (k) { return get(tp, k); }).concat([f.vals[i].v, v])], lin: tp.lin }); }); });
        return { src: [{ alias: f.alias || '', table: null, cols: keep.map(keepCol).concat([{ name: f.col, type: 'text' }, { name: f.val, type: vs[0].col.type }]) }], tup: o2 };
      }
      var pc = find(f.col), used = {}; f.agg.forEach(function (a) { (function walk(n) { if (!n || typeof n !== 'object') return; if (n.k === 'col') used[n.name] = 1; Object.keys(n).forEach(function (k) { walk(n[k]); }); })(a.f); });
      var gc = all.filter(function (c) { return c !== pc && !used[c.name]; }), map = new Map();
      S.tup.forEach(function (tp) { var k = _.keyOf(gc.map(function (c) { return get(tp, c); })); if (!map.has(k)) map.set(k, []); map.get(k).push(tp); });
      var pcols = gc.map(keepCol); f.vals.forEach(function (v) { f.agg.forEach(function (a) { pcols.push({ name: a.alias ? v.name + '_' + a.alias : v.name, type: 'num' }); }); });
      return { src: [{ alias: f.alias || '', table: null, cols: pcols }], tup: Array.from(map.values()).map(function (g) {
        var row = gc.map(function (c) { return get(g[0], c); });
        f.vals.forEach(function (v) { var hit = g.filter(function (tp) { return get(tp, pc) === v.v; }); f.agg.forEach(function (a) { row.push(ev(a.f, { src: S.src, tup: hit[0] || { r: S.src.map(function () { return null; }), lin: [] }, group: hit, env: env, parent: parent })); }); });
        return { r: [row], lin: g.reduce(function (x, tp) { return _.merge(x, tp.lin); }, []) };
      }) };
    }
    return null;
  };

  /* ---------- pseudo-columns and other Oracle-only expressions ---------- */
  function outer(ctx, k) { for (var c = ctx; c; c = c.parent) if (c[k] != null) return c[k]; return null; }
  X.ev = function (n, ctx) {
    var db = ctx.env.db, pl = db.pl;
    if (n.k === 'path') { if (pl) return pl.get(n.p, ctx); fail('column "' + n.p.map(function (x) { return x.n || ''; }).join('.') + '" does not exist'); }
    if (n.k !== 'x') fail('unsupported expression');
    switch (n.x) {
      case 'val': return n.v;
      case 'rownum': return ctx.rownum != null ? ctx.rownum : ctx.tup && ctx.tup.rn || null;
      case 'level': return ctx.level != null ? ctx.level : ctx.tup && ctx.tup.level || 0;
      case 'connect_by_isleaf': return ctx.tup.leaf;
      case 'prior': { var pr = outer(ctx, 'prior') || (ctx.tup.anc && ctx.tup.anc[ctx.tup.anc.length - 2]); return pr ? ev(n.e, sub(ctx, { tup: pr })) : null; }
      case 'root': return ev(n.e, sub(ctx, { tup: ctx.tup.anc[0] }));
      case 'sysdate': case 'systimestamp': return db.today;
      case 'user': return 'DABBA';
      case 'named': return ev(n.e, ctx);
      case 'bind': if (!db.binds || n.i >= db.binds.length) ora(1008, 'not all variables bound'); return db.binds[n.i];
    }
    if (pl) return pl.pseudo(n, ctx);
    fail('unsupported expression');
  };
  X.host = function (db, node, ctx) {
    var s = node.t && db.seqs[node.t];
    if (s && node.name === 'nextval') { s.cur = s.next; s.next += s.inc; return { v: s.cur }; }
    if (s && node.name === 'currval') { if (s.cur == null) ora(8002, 'sequence ' + up(node.t) + '.CURRVAL is not yet defined in this session'); return { v: s.cur }; }
    return db.pl ? db.pl.host(node, ctx) : null;
  };
  X.user = function (node, ctx) { return ctx.env.db.pl ? ctx.env.db.pl.userFn(node, ctx) : null; };

  /* ---------- functions ---------- */
  function trimNum(n) { var s = String(_.clean(n)); return s.replace(/^(-?)0\./, '$1.'); }
  X.str = function (v) { return v === null || v === undefined ? '' : typeof v === 'number' ? trimNum(v) : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v); };
  function dt(v) { if (!ISO.test(String(v))) fail('invalid input syntax for type date: "' + v + '"'); return new Date(Date.parse(String(v).slice(0, 10))); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function lastDay(d) { return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)); }
  function addMonths(d, n) { var end = lastDay(d).getUTCDate() === d.getUTCDate(), t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)), l = lastDay(t).getUTCDate(); t.setUTCDate(end ? l : Math.min(d.getUTCDate(), l)); return t; }
  function dateText(v, f) {
    var d = dt(v), fm = /^FM/i.test(f), pad = function (s, n) { return fm ? s : (s + '         ').slice(0, Math.max(n, s.length)); }, p2 = function (n) { return fm ? String(n) : ('0' + n).slice(-2); };
    var cs = function (word, tok) { return tok === tok.toUpperCase() ? word : tok[0] === tok[0].toUpperCase() ? word[0] + word.slice(1).toLowerCase() : word.toLowerCase(); };
    return f.replace(/^FM/i, '').replace(/"([^"]*)"|YYYY|MONTH|HH24|MON|DAY|YY|MM|DD|DY|MI|SS|Q|D/gi, function (t, q) {
      if (q != null) return q;
      switch (t.toUpperCase()) {
        case 'YYYY': return d.getUTCFullYear(); case 'YY': return String(d.getUTCFullYear()).slice(2); case 'MM': return p2(d.getUTCMonth() + 1); case 'DD': return p2(d.getUTCDate());
        case 'MON': return cs(MON[d.getUTCMonth()], t); case 'MONTH': return pad(cs(MONTH[d.getUTCMonth()], t), 9); case 'DAY': return pad(cs(DAY[d.getUTCDay()], t), 9); case 'DY': return cs(DAY[d.getUTCDay()].slice(0, 3), t);
        case 'Q': return Math.floor(d.getUTCMonth() / 3) + 1; case 'D': return d.getUTCDay() + 1; default: return '00';
      }
    });
  }
  function numText(n, f) {
    var fm = /^FM/i.test(f); f = f.replace(/^FM/i, ''); var cur = f[0] === '$' ? '$' : ''; f = f.replace('$', '');
    var parts = f.split('.'), dec = (parts[1] || '').length, s = Math.abs(Math.sign(n) * Math.round(Math.abs(n) * Math.pow(10, dec) + 1e-7) / Math.pow(10, dec)).toFixed(dec).split('.'), dig = s[0] === '0' ? '' : s[0], slots = parts[0].replace(/,/g, '');
    if (dig.length > slots.length) return new Array(f.length + 2).join('#');
    var need = slots.indexOf('0') < 0 ? 0 : slots.length - slots.indexOf('0'); while (dig.length < need) dig = '0' + dig; if (!dig && !dec) dig = '0';
    var out = '', di = dig.length - 1;
    for (var i = parts[0].length - 1; i >= 0 && di >= 0; i--) { if (parts[0][i] === ',') out = ',' + out; else out = dig[di--] + out; }
    if (dec) out += '.' + (fm ? s[1].split('').map(function (c, i) { return c; }).join('').replace(/0+$/, function (z) { var keep = parts[1].lastIndexOf('0') + 1 - (s[1].length - z.length); return z.slice(0, Math.max(0, keep)); }) : s[1]);
    out = (n < 0 ? '-' : fm ? '' : ' ') + cur + out; if (!fm) while (out.length < f.length + 1 + cur.length) out = ' ' + out; return out;
  }
  function toDate(s, f) {
    if (!f) return iso(dt(s)); var re = '', got = [];
    f.replace(/YYYY|MONTH|MON|MM|DD|HH24|MI|SS|YY|[\s\S]/gi, function (t) { var u = t.toUpperCase(); if (/^(YYYY|MM|DD|HH24|MI|SS|YY)$/.test(u)) { got.push(u); re += u === 'YYYY' ? '(\\d{4})' : '(\\d{1,2})'; } else if (u === 'MON' || u === 'MONTH') { got.push(u); re += '([A-Za-z]+)'; } else re += /\w/.test(t) ? t : '\\W?'; });
    var m = new RegExp('^\\s*' + re + '\\s*$').exec(s); if (!m) { if (/^\s*[A-Za-z]/.test(s) && !/^MON/i.test(f)) ora(1858, 'a non-numeric character was found where a numeric was expected'); ora(1861, 'literal does not match format string'); }
    var y = +TODAY.slice(0, 4), mo = +TODAY.slice(5, 7), d = 1;
    got.forEach(function (u, i) { var v = m[i + 1]; if (u === 'YYYY') y = +v; else if (u === 'YY') y = 2000 + +v; else if (u === 'MM') mo = +v; else if (u === 'DD') d = +v; else if (u === 'MON' || u === 'MONTH') { mo = MON.indexOf(v.slice(0, 3).toUpperCase()) + 1; if (!mo) ora(1843, 'not a valid month'); } });
    if (mo < 1 || mo > 12) ora(1843, 'not a valid month'); var r = new Date(Date.UTC(y, mo - 1, d)); if (r.getUTCMonth() !== mo - 1 || d < 1) ora(1847, 'day of month must be between 1 and last day of month'); return iso(r);
  }
  function rx(p, flags) { return new RegExp(String(p).replace(/\[:(\w+):\]/g, function (m, c) { return { digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', punct: '!-\\/:-@\\[-`{-~' }[c] || ''; }), 'g' + (/i/.test(flags || '') ? 'i' : '')); }
  X.fn = function (node, ctx, a) {
    var n = node.name, db = ctx.env.db, s = a[0], arr;
    var need = function (lo, hi) { if (a.length < lo) ora(938, 'not enough arguments for function'); if (a.length > (hi || lo)) ora(939, 'too many arguments for function'); };
    switch (n) {
      case 'NVL2': need(3); return a[0] !== null ? a[1] : a[2];
      case 'DECODE': { if (a.length < 3) need(3); for (var i = 1; i + 1 < a.length; i += 2) if (a[i] === a[0] || (a[i] !== null && a[0] !== null && _.cmpVals(a[0], a[i]) === 0)) return a[i + 1]; return i < a.length ? a[i] : null; }
      case 'GREATEST': case 'LEAST': return a.some(function (x) { return x === null; }) ? null : a.reduce(function (p, c) { return (_.cmpVals(c, p) > 0) === (n === 'GREATEST') ? c : p; });
      case 'GROUPING': return ctx.nul && ctx.nul[_.sig(node.args[0])] ? 1 : 0;
      case 'SYS_CONNECT_BY_PATH': return ctx.tup.anc.map(function (t) { return a[1] + X.str(ev(node.args[0], sub(ctx, { tup: t }))); }).join('');
      case 'SQLERRM': case 'SQLCODE': return db.pl ? db.pl.pseudo({ x: n.toLowerCase(), arg: a[0] }) : null;
      case 'CONCAT': return (X.str(a[0]) + X.str(a[1])) || null;
      case 'REPLACE': if (s === null) return null; return X.str(s).split(X.str(a[1]) || '\u0000').join(X.str(a[2])) || null;
      case 'EXTRACT': case 'NVL': case 'COALESCE': case 'NULLIF': return undefined;
    }
    var names = 'LPAD RPAD INSTR SUBSTR LENGTH TRIM LTRIM RTRIM TRANSLATE UPPER LOWER INITCAP ASCII CHR ROUND TRUNC CEIL FLOOR MOD ABS POWER SQRT SIGN ADD_MONTHS MONTHS_BETWEEN LAST_DAY NEXT_DAY TO_DATE TO_CHAR TO_NUMBER REGEXP_LIKE REGEXP_SUBSTR REGEXP_REPLACE REGEXP_COUNT REGEXP_INSTR JSON_VALUE';
    if (!set(names)[n]) return undefined;
    if (!a.length) need(1); if (a[0] === null || (n !== 'REGEXP_REPLACE' && a.slice(0, 2).some(function (x) { return x === null; }))) return null;
    var S = X.str(s), t, d, f;
    switch (n) {
      case 'LPAD': case 'RPAD': need(2, 3); f = X.str(a[2] == null ? ' ' : a[2]); if (S.length >= a[1]) return S.slice(0, a[1]) || null; t = ''; while (t.length < a[1] - S.length) t += f; t = t.slice(0, a[1] - S.length); return n === 'LPAD' ? t + S : S + t;
      case 'INSTR': { need(2, 4); var from = a[2] || 1, occ = a[3] || 1, at = -1; if (from < 0) { at = S.length + from + 1; for (var kb = 0; kb < occ; kb++) { at = at < 1 ? -1 : S.lastIndexOf(a[1], at - 1); if (at < 0) return 0; } return at + 1; } at = from - 2; for (var k = 0; k < occ; k++) { at = S.indexOf(a[1], at + 1); if (at < 0) return 0; } return at + 1; }
      case 'SUBSTR': need(2, 3); t = a[1] < 0 ? S.length + a[1] : Math.max(0, a[1] - 1); return t < 0 ? null : (a[2] == null ? S.slice(t) : S.slice(t, t + Math.max(0, a[2]))) || null;
      case 'LENGTH': return S.length;
      case 'UPPER': return S.toUpperCase(); case 'LOWER': return S.toLowerCase(); case 'INITCAP': return S.toLowerCase().replace(/[a-z0-9]+/g, function (w) { return w[0].toUpperCase() + w.slice(1); });
      case 'TRIM': return S.replace(/^ +| +$/g, '') || null;
      case 'LTRIM': case 'RTRIM': f = X.str(a[1] == null ? ' ' : a[1]); arr = S.split(''); while (arr.length && f.indexOf(n === 'LTRIM' ? arr[0] : arr[arr.length - 1]) >= 0) n === 'LTRIM' ? arr.shift() : arr.pop(); return arr.join('') || null;
      case 'TRANSLATE': need(3); return S.split('').map(function (c) { var i = a[1].indexOf(c); return i < 0 ? c : (a[2][i] || ''); }).join('') || null;
      case 'ASCII': return S.charCodeAt(0); case 'CHR': return String.fromCharCode(num(s));
      case 'ROUND': case 'TRUNC':
        if (typeof s === 'string' && ISO.test(s)) { d = dt(s); f = String(a[1] || 'DD').toUpperCase(); if (n === 'ROUND' && f === 'MM' && d.getUTCDate() > 15) d = addMonths(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)), 1); if (/^(MM|MON|MONTH)$/.test(f)) d.setUTCDate(1); else if (/^(YYYY|YEAR|YY)$/.test(f)) { d.setUTCDate(1); d.setUTCMonth(0); } else if (f === 'Q') { d.setUTCDate(1); d.setUTCMonth(Math.floor(d.getUTCMonth() / 3) * 3); } else if (f === 'IW') d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return iso(d); }
        f = Math.pow(10, a[1] || 0); t = num(s) * f; return _.clean((n === 'TRUNC' ? Math.trunc(_.clean(t)) : Math.sign(t) * Math.round(Math.abs(t) + 1e-9)) / f);
      case 'CEIL': return Math.ceil(num(s)); case 'FLOOR': return Math.floor(num(s)); case 'ABS': return Math.abs(num(s)); case 'SIGN': return Math.sign(num(s)); case 'SQRT': return Math.sqrt(num(s));
      case 'MOD': need(2); return num(a[1]) === 0 ? num(s) : num(s) % num(a[1]); case 'POWER': need(2); return Math.pow(num(s), num(a[1]));
      case 'ADD_MONTHS': need(2); return iso(addMonths(dt(s), Math.trunc(num(a[1]))));
      case 'LAST_DAY': return iso(lastDay(dt(s)));
      case 'NEXT_DAY': { need(2); d = dt(s); var w = DAY.map(function (x) { return x.slice(0, 3); }).indexOf(String(a[1]).slice(0, 3).toUpperCase()); if (w < 0) ora(1846, 'not a valid day of the week'); do d.setUTCDate(d.getUTCDate() + 1); while (d.getUTCDay() !== w); return iso(d); }
      case 'MONTHS_BETWEEN': { need(2); var x = dt(s), y = dt(a[1]), mo = (x.getUTCFullYear() - y.getUTCFullYear()) * 12 + x.getUTCMonth() - y.getUTCMonth(), dx = x.getUTCDate(), dy = y.getUTCDate(); if (dx === dy || (dx === lastDay(x).getUTCDate() && dy === lastDay(y).getUTCDate())) return mo; return _.clean(mo + (dx - dy) / 31); }
      case 'TO_DATE': return toDate(S, a[1]);
      case 'TO_CHAR': if (a.length < 2) return S; return typeof s === 'string' && ISO.test(s) ? dateText(s, a[1]) : numText(num(s), a[1]);
      case 'TO_NUMBER': t = a[1] ? S.replace(/[,$]/g, '') : S; if (t.trim() === '' || isNaN(Number(t))) ora(1722, 'invalid number'); return Number(t);
      case 'REGEXP_LIKE': return rx(a[1], a[2]).test(S);
      case 'REGEXP_SUBSTR': { arr = S.slice((a[2] || 1) - 1); var re = rx(a[1], a[4]), m, c = 0; while ((m = re.exec(arr))) { if (++c === (a[3] || 1)) return (a[5] ? m[a[5]] : m[0]) || null; if (!m[0]) re.lastIndex++; } return null; }
      case 'REGEXP_REPLACE': return S.replace(rx(a[1]), X.str(a[2]).replace(/\$/g, '$$$$').replace(/\\(\d)/g, '$$$1')) || null;
      case 'REGEXP_COUNT': return (S.match(rx(a[1], a[3])) || []).length;
      case 'REGEXP_INSTR': return S.search(rx(a[1])) + 1;
      case 'JSON_VALUE': return jval(jpath(jparse(S), a[1])[0]);
    }
  };

  /* ======================================================================
     Part 1c. Database: DDL, MERGE, sequences, commit and rollback
     ====================================================================== */
  X.init = function (db) { db.today = TODAY; db.views = Object.create(null); db.seqs = Object.create(null); db.syns = Object.create(null); db.bin = Object.create(null); db.progs = Object.create(null); db.pkgs = Object.create(null); db.types = Object.create(null); db.trigs = []; db.mut = []; db.committed = db.snapshot(); db.past = db.committed; };
  function same(a, b) { return !!a && !!b && a.length === b.length && a.every(function (r, i) { return r === b[i]; }); }
  X.dirty = function (db) { return Object.keys(db.tables).filter(function (n) { return !same(db.tables[n].rows, (db.committed[n] || { rows: [] }).rows); }); };
  X.currentOf = function (db, name, table) { var c = db.pl && db.pl.cursor(name), r = c && c.rows[c.pos - 1]; if (!r) ora(1410, 'invalid ROWID'); var l = r.lin.filter(function (x) { return x.split('|')[0] === table; })[0]; return l ? +l.split('|')[2] : -1; };
  X.defaults = function (db, t, row, given) {
    if (t.identity) { var ii = db.col(t, t.identity.col); if (given.indexOf(ii) >= 0 && row[ii] !== null && t.identity.always) ora(32795, 'cannot insert into a generated always identity column'); if (row[ii] === null) row[ii] = t.identity.next++; }
    Object.keys(t.defaults || {}).forEach(function (c) { var i = db.col(t, c); if (given.indexOf(i) < 0) row[i] = ev(t.defaults[c], { src: [], tup: { r: [] }, env: { db: db, ctes: null } }); });
  };
  var checkRow = E.Database.prototype.checkRow;
  E.Database.prototype.checkRow = function (t, row) {
    if (this.ora) t.columns.forEach(function (c, i) { if (c.len && row[i] !== null && String(row[i]).length > c.len) ora(12899, 'value too large for column "DABBA"."' + up(t.name) + '"."' + up(c.name) + '" (actual: ' + String(row[i]).length + ', maximum: ' + c.len + ')'); });
    checkRow.call(this, t, row);
  };
  function addColumn(t, c) {
    t.columns = t.columns.concat([{ name: c.name, type: c.type || 'text', len: c.len }]);
    if (c.pk) t.pk = c.name; if (c.unique) t.unique = t.unique.concat([c.name]); if (c.notnull) t.notnull = t.notnull.concat([c.name]);
    if (c.fk) { t.fk = Object.assign({}, t.fk); t.fk[c.name] = c.fk; } if (c.check) t.check = t.check.concat([[c.cname || t.name + '_' + c.name + '_ck', c.check]]);
    if (c.def) { t.defaults = Object.assign({}, t.defaults); t.defaults[c.name] = c.def; } if (c.identity) t.identity = { col: c.name, next: 1, always: c.always };
  }
  function fill(db, name, cols, rows) { var t = db.tables[name] = { name: name, columns: cols, pk: null, unique: [], notnull: [], fk: {}, check: [], next: 1, rows: [] }; t.rows = rows.map(function (r) { var a = r.slice(); a._id = t.next++; return a; }); return t; }
  function commit(db) { db.committed = db.snapshot(); db.stack = []; if (db.pl) db.pl.locks = {}; }
  X.exec = function (db, s) {
    var done = function (msg, table) { commit(db); return { type: 'ddl', msg: msg, table: table, used: table && db.tables[table] ? [{ table: table, alias: table }] : null }; }, t, r;
    if (s.table && db.syns[s.table] && s.k !== 'flashback') s = Object.assign({}, s, { alias: s.alias || s.table, table: db.syns[s.table] });
    if (db.mut.length && /^(select|insert|update|delete|merge)$/.test(s.k)) { var use = _.usedTables(s, db).map(function (u) { return u.table; }).concat(s.k === 'select' ? [] : [s.table]); db.mut.forEach(function (m) { if (use.indexOf(m) >= 0) ora(4091, 'table DABBA.' + up(m) + ' is mutating, trigger/function may not see it'); }); }
    switch (s.k) {
      case 'commit': commit(db); return { type: 'tx', verb: 'COMMIT' };
      case 'savepoint': db.stack = db.stack.filter(function (x) { return x.name !== s.name; }).concat([{ name: s.name, s: db.snapshot() }]); return { type: 'tx', verb: 'SAVEPOINT' };
      case 'rollback':
        if (s.to) { var i = db.stack.map(function (x) { return x.name; }).indexOf(s.to); if (i < 0) ora(1086, "savepoint '" + up(s.to) + "' never established in this session or is invalid"); db.restore(db.stack[i].s); db.stack = db.stack.slice(0, i + 1); }
        else { db.restore(db.committed); db.stack = []; if (db.pl) db.pl.locks = {}; } return { type: 'tx', verb: 'ROLLBACK' };
      case 'note': return done(s.msg);
      case 'ctable':
        if (db.tables[s.name] || db.views[s.name]) ora(955, 'name is already used by an existing object');
        if (s.q) { r = _.execSelect(s.q, { db: db, ctes: null }, null); fill(db, s.name, r.cols.map(function (c) { return { name: c.name, type: c.type || 'text' }; }), r.rows.map(function (x) { return x.v; })); }
        else { t = fill(db, s.name, [], []); s.cols.forEach(function (c) { addColumn(t, c); }); s.cons.forEach(function (c) { con(t, c); }); }
        return done('Table created', s.name);
      case 'alter':
        if (s.kind !== 'table') return done(s.kind[0].toUpperCase() + s.kind.slice(1) + ' altered'); t = db.table(s.name);
        if (s.act === 'add') s.cols.forEach(function (c) { if (c.notnull && !c.def && t.rows.length) ora(1758, 'table must be empty to add mandatory (NOT NULL) column'); addColumn(t, c); var v = c.def ? ev(c.def, { src: [], tup: { r: [] }, env: { db: db } }) : null; t.rows = t.rows.map(function (x) { var y = x.concat([v]); y._id = x._id; return y; }); });
        else if (s.act === 'modify') s.cols.forEach(function (c) { var o = t.columns[db.col(t, c.name)], ci = db.col(t, c.name); if (c.len) { if (t.rows.some(function (x) { return x[ci] !== null && String(x[ci]).length > c.len; })) ora(1441, 'cannot decrease column length because some value is too big'); o.len = c.len; } if (c.notnull) { if (t.rows.some(function (x) { return x[ci] === null; })) ora(2296, 'cannot enable (DABBA.) - null values found'); t.notnull = t.notnull.concat([c.name]); } if (c.def) { t.defaults = Object.assign({}, t.defaults); t.defaults[c.name] = c.def; } });
        else if (s.act === 'rename') { var rc = db.col(t, s.from); t.columns = t.columns.map(function (c, i) { return i === rc ? Object.assign({}, c, { name: s.to }) : c; }); if (t.pk === s.from) t.pk = s.to; }
        else if (s.act === 'dropcol') { var dc = db.col(t, s.col); t.columns = t.columns.filter(function (_c, i) { return i !== dc; }); t.rows = t.rows.map(function (x) { var y = x.filter(function (_v, i) { return i !== dc; }); y._id = x._id; return y; }); if (t.pk === s.col) t.pk = null; }
        else { con(t, s.con); t.rows.forEach(function (x) { try { db.checkRow(t, x.slice()); } catch (e) { ora(s.con.fk ? 2298 : 2293, 'cannot validate (DABBA.' + up(s.con.name) + ') - ' + (s.con.fk ? 'parent keys not found' : 'check constraint violated')); } }); }
        return done('Table altered', s.name);
      case 'truncate': t = db.table(s.table); t.rows = []; return done('Table truncated', s.table);
      case 'drop':
        if (s.what === 'table') { t = db.table(s.name); if (!s.purge) db.bin[s.name] = t; delete db.tables[s.name]; return done('Table dropped'); }
        if (s.what === 'view') { if (!db.views[s.name]) ora(942, 'table or view does not exist'); delete db.views[s.name]; }
        if (s.what === 'synonym') delete db.syns[s.name]; if (s.what === 'sequence') delete db.seqs[s.name]; if (s.what === 'trigger') db.trigs = db.trigs.filter(function (x) { return x.name !== s.name; });
        return done(s.what[0].toUpperCase() + s.what.slice(1) + ' dropped');
      case 'flashback':
        if (s.drop) { if (!db.bin[s.table]) ora(38305, 'object not in RECYCLE BIN'); db.tables[s.table] = db.bin[s.table]; delete db.bin[s.table]; } else { t = db.table(s.table); t.rows = db.past[s.table].rows.slice(); }
        return done('Flashback complete', s.table);
      case 'cview':
        r = _.execSelect(s.q, { db: db, ctes: null }, null); if (!s.mat) { db.views[s.name] = { q: s.q }; return done('View created'); }
        t = fill(db, s.name, r.cols.map(function (c) { return { name: c.name, type: c.type || 'text' }; }), r.rows.map(function (x) { return x.v; })); t.mv = s.q; return done('Materialized view created', s.name);
      case 'cseq': db.seqs[s.name] = { next: s.start, inc: s.inc, cur: null }; return done('Sequence created');
      case 'csyn': db.syns[s.name] = s.of; return done('Synonym created');
      case 'merge': return doMerge(db, s);
      case 'plblock': case 'plcall': case 'plcreate': { var pl = db.pl || new PL(db); return pl.top(s) || { type: 'ddl', msg: s.k === 'plcreate' ? s.kind + ' created' : 'PL/SQL procedure successfully completed' }; }
    }
    return null;
  };
  function con(t, c) { if (c.pk) t.pk = c.pk; else if (c.unique) t.unique = t.unique.concat([c.unique]); else if (c.fk) { t.fk = Object.assign({}, t.fk); t.fk[c.col] = c.fk; } else t.check = t.check.concat([[c.name, c.check]]); }
  X.refresh = function (db, name) { var t = db.tables[String(name).toLowerCase()]; if (!t || !t.mv) ora(23401, 'materialized view "DABBA"."' + up(name) + '" does not exist'); var r = _.execSelect(t.mv, { db: db, ctes: null }, null); t.rows = r.rows.map(function (x, i) { var a = x.v.slice(), old = t.rows[i]; if (old && same(old.slice(), a)) return old; a._id = i + 1; return a; }); commit(db); };
  function doMerge(db, s) {
    var env = { db: db, ctes: null }, t = db.table(s.table), al = s.alias || s.table, S = _.buildFrom(s.src, env, null), undo = db.snapshot(), src = [{ alias: al, table: t.name, cols: t.columns }].concat(S.src), upd = 0, ins = 0, del = 0, seen = {}, start = t.rows.slice();
    try {
      S.tup.forEach(function (st) {
        var ctx = function (r) { return { src: src, tup: { r: [r].concat(st.r), lin: [] }, env: env, parent: null }; };
        var hits = start.filter(function (r) { return truth(ev(s.on, ctx(r))) === true; });
        hits.forEach(function (r) {
          if (!s.set || (s.updWhere && truth(ev(s.updWhere, ctx(r))) !== true)) return;
          if (seen[r._id]) ora(30926, 'unable to get a stable set of rows in the source tables'); seen[r._id] = 1;
          var nr = r.slice(); nr._id = r._id; s.set.forEach(function (a) { nr[db.col(t, a.col)] = ev(a.e, ctx(r)); }); db.checkRow(t, nr); upd++;
          if (s.delWhere && truth(ev(s.delWhere, ctx(nr))) === true) { t.rows = t.rows.filter(function (x) { return x !== r; }); del++; } else t.rows = t.rows.map(function (x) { return x === r ? nr : x; });
        });
        if (hits.length || !s.vals || (s.insWhere && truth(ev(s.insWhere, ctx(null))) !== true)) return;
        var row = t.columns.map(function () { return null; }), cols = s.cols ? s.cols.map(function (c) { return db.col(t, c); }) : t.columns.map(function (_c, i) { return i; });
        s.vals.forEach(function (e, i) { row[cols[i]] = ev(e, ctx(null)); }); row._id = t.next++; db.checkRow(t, row); var h = db.clash(t, row); if (h) fail('duplicate key value violates unique constraint "' + t.name + '_pkey"'); t.rows = t.rows.concat([row]); ins++;
      });
    } catch (e) { db.restore(undo); throw e; }
    return { type: 'dml', verb: 'MERGE', table: t.name, count: upd + ins, msg: upd + ' updated, ' + ins + ' inserted' + (del ? ', ' + del + ' deleted' : ''), rows: [] };
  }
  X.triggers = function (db, t, s) {
    var verb = s.k.toUpperCase(), cols = s.set ? s.set.map(function (x) { return x.col; }) : null;
    var list = db.trigs.filter(function (g) { return g.table === t.name && g.ops.some(function (o) { return o.op === verb && (!o.of || !cols || o.of.some(function (c) { return cols.indexOf(c) >= 0; })); }); });
    if (!list.length) return null; var pl = db.pl || new PL(db), states = {};
    var fire = function (when, row, old, neu) { list.forEach(function (g) { if (g.compound ? !g.sec[when + (row ? ' ROW' : ' STATEMENT')] : g.when !== when || !!g.row !== row) return; pl.fire(g, { op: verb, old: old, neu: neu, t: t, when: when, row: row }, states); }); };
    return { stmt: function (w) { fire(w, false, null, null); }, row: function (w, o, n) { fire(w, true, o, n); } };
  };

  /* ======================================================================
     Part 2a. PL/SQL grammar
     ====================================================================== */
  function typeRef(p) {
    var i0 = p.i, a = p.anyName(), parts = [a]; while (p.isOp('.') ) { p.i++; parts.push(p.anyName()); }
    if (p.op('%')) { var k = p.anyName(); return { pct: k, of: parts, txt: p.text(i0) }; }
    var t = { n: parts.join('.'), txt: parts.join('.') }; if (a === 'double') p.kw('PRECISION');
    if (p.isOp('(') && (p.peek(1).k === 'num' || p.isOp('*', 1))) { p.i++; if (!p.op('*')) t.a = p.int(); if (p.op(',')) t.b = p.int(); p.kw('CHAR') || p.kw('BYTE'); p.needOp(')'); t.txt = p.text(i0); }
    return t;
  }
  function params(p) {
    if (!p.op('(')) return [];
    var o = p.list(function () { var q = { n: p.anyName(), mode: 'IN' }; if (p.kw('IN')) { if (p.kw('OUT')) q.mode = 'IN OUT'; } else if (p.kw('OUT')) q.mode = 'OUT'; p.kw('NOCOPY'); q.type = typeRef(p); if (p.op(':=') || p.kw('DEFAULT')) q.def = p.expr(); return q; });
    p.needOp(')'); return o;
  }
  function typeDef(p, n) {
    if (p.kw('RECORD')) return { rec: p.parens(function () { var f = { n: p.anyName(), type: typeRef(p) }; if (p.op(':=') || p.kw('DEFAULT')) f.def = p.expr(); return f; }), name: n };
    if (p.kw('REF')) { p.needKw('CURSOR'); if (p.kw('RETURN')) typeRef(p); return { ref: true, name: n }; }
    if (p.kw('VARRAY')) { p.needOp('('); var m = p.int(); p.needOp(')'); p.needKw('OF'); return { coll: 'va', max: m, of: typeRef(p), name: n }; }
    p.needKw('TABLE'); p.needKw('OF'); var t = { coll: 'nt', of: typeRef(p), name: n }; if (p.kw('NOT')) p.needKw('NULL');
    if (p.kw('INDEX')) { p.needKw('BY'); t.coll = 'aa'; t.idx = /varchar/.test(typeRef(p).n) ? 'str' : 'num'; } return t;
  }
  function subprogram(p, fn, name) {
    var s = { k: 'sub', fn: fn, name: name || p.anyName(), line: p.line(), params: params(p) };
    if (fn) { p.needKw('RETURN'); s.ret = typeRef(p); }
    for (;;) { if (p.kw('PIPELINED')) s.piped = true; else if (p.kw('DETERMINISTIC') || p.kw('RESULT_CACHE')) s.det = true; else if (p.kw('AUTHID')) p.i++; else break; }
    if (p.kw('IS') || p.kw('AS')) { s.block = { k: 'block', line: p.line(), decls: decls(p) }; body(p, s.block); s.auto = s.block.decls.some(function (d) { return d.k === 'auto'; }); }
    return s;
  }
  function decls(p) {
    var out = [];
    for (;;) {
      var t = p.peek(), L = p.line(), u = t.u; if (t.k !== 'id' || u === 'BEGIN' || u === 'END' || ((u === 'AFTER' || u === 'BEFORE') && (p.isKw('EACH', 1) || p.isKw('STATEMENT', 1)))) return out;
      var d = null;
      if (p.kw('PRAGMA')) { var pr = p.anyName(); d = { k: pr === 'autonomous_transaction' ? 'auto' : 'pragma' }; if (p.op('(')) { var a = p.anyName(); if (p.op(',')) { var neg = p.op('-'), n = p.int(); if (pr === 'exception_init') d = { k: 'init', n: a, code: neg ? -n : n }; } p.needOp(')'); } }
      else if (p.kw('TYPE')) { var tn = p.anyName(); p.needKw('IS'); d = { k: 'type', n: tn, def: typeDef(p, tn) }; }
      else if (p.kw('SUBTYPE')) { var sn = p.anyName(); p.needKw('IS'); d = { k: 'type', n: sn, def: { same: typeRef(p) } }; }
      else if (p.isKw('CURSOR')) { p.i++; d = { k: 'cursor', n: p.anyName(), params: params(p) }; if (p.kw('RETURN')) typeRef(p); if (p.kw('IS')) { d.q = p.select(); } }
      else if (u === 'PROCEDURE' || u === 'FUNCTION') { p.i++; d = subprogram(p, u === 'FUNCTION'); }
      else {
        d = { k: 'var', n: p.anyName() }; if (p.kw('CONSTANT')) d.con = true;
        if (p.kw('EXCEPTION')) d.k = 'exc'; else { d.type = typeRef(p); if (p.kw('NOT')) { p.needKw('NULL'); d.nn = true; } if (p.op(':=') || p.kw('DEFAULT')) d.def = p.expr(); }
      }
      d.line = L; out.push(d); p.needOp(';');
    }
  }
  function body(p, b) {
    b.bline = p.line(); p.needKw('BEGIN'); b.body = stmts(p);
    if (p.kw('EXCEPTION')) {
      b.exc = [];
      while (p.isKw('WHEN')) { var L = p.line(); p.i++; var ns = [p.anyName()]; if (p.op('.')) ns[0] = p.anyName(); while (p.kw('OR')) ns.push(p.anyName()); p.needKw('THEN'); b.exc.push({ names: ns, line: L, body: stmts(p) }); }
    }
    b.end = p.line(); p.needKw('END'); if (p.peek().k === 'id' && !set('IF LOOP CASE AFTER BEFORE')[p.peek().u]) p.i++; return b;
  }
  function block(p) { var b = { k: 'block', line: p.line(), decls: [] }; if (p.kw('DECLARE')) b.decls = decls(p); return body(p, b); }
  function stmts(p) { var o = []; for (;;) { var t = p.peek(); if (t.k === 'id' && set('END EXCEPTION ELSE ELSIF WHEN')[t.u]) { if (!o.length) p.bad(); return o; } if (t.k === 'end') p.bad(); o.push(stmt(p)); p.needOp(';'); } }
  function cond(p) { var i0 = p.i, e = p.expr(); return { e: e, txt: p.text(i0) }; }
  function stmt(p) {
    if (p.op('<<')) { var lb = p.anyName(); p.needOp('>>'); var ls = stmt(p); ls.label = lb; return ls; }
    var t = p.peek(), u = t.k === 'id' ? t.u : '', L = p.line(), s = { line: L }, r = function (o) { return Object.assign(s, o); };
    if (u === 'DECLARE' || u === 'BEGIN') return block(p);
    if (p.kw('IF')) {
      s.k = 'if'; s.arms = []; var c = cond(p); p.needKw('THEN'); s.arms.push({ c: c, line: L, body: stmts(p) });
      for (;;) { var l2 = p.line(); if (p.kw('ELSIF')) { c = cond(p); p.needKw('THEN'); s.arms.push({ c: c, line: l2, body: stmts(p) }); } else if (p.kw('ELSE')) { s.els = { line: l2, body: stmts(p) }; } else break; }
      p.needKw('END'); p.needKw('IF'); return s;
    }
    if (p.kw('CASE')) {
      s.k = 'case'; s.arms = []; if (!p.isKw('WHEN')) s.base = cond(p);
      while (p.isKw('WHEN')) { var l3 = p.line(); p.i++; var w = cond(p); p.needKw('THEN'); s.arms.push({ c: w, line: l3, body: stmts(p) }); }
      if (p.isKw('ELSE')) { var l4 = p.line(); p.i++; s.els = { line: l4, body: stmts(p) }; } p.needKw('END'); p.needKw('CASE'); return s;
    }
    var loop = function (o) { p.needKw('LOOP'); o.body = stmts(p); o.end = p.line(); p.needKw('END'); p.needKw('LOOP'); if (p.peek().k === 'id') p.i++; return r(o); };
    if (p.isKw('LOOP')) return loop({ k: 'loop' });
    if (p.kw('WHILE')) { var wc = cond(p); return loop({ k: 'while', c: wc }); }
    if (p.kw('FOR')) {
      var v = p.anyName(); p.needKw('IN'); var rev = p.kw('REVERSE');
      if (p.isOp('(') && (p.isKw('SELECT', 1) || p.isKw('WITH', 1))) { p.i++; var q = p.select(); p.needOp(')'); return loop({ k: 'forcur', v: v, q: q }); }
      var a = p.concat(); if (p.op('..')) { var b = p.concat(); return loop({ k: 'for', v: v, rev: rev, a: a, b: b }); }
      return loop({ k: 'forcur', v: v, cur: String(a.name || (a.p ? a.p[0].n : p.bad())).toLowerCase(), args: a.args || [] });
    }
    if (p.kw('FORALL')) { var fv = p.anyName(); p.needKw('IN'); var fa = p.concat(); p.needOp('..'); var fb = p.concat(), sv = false; if (p.kw('SAVE')) { p.needKw('EXCEPTIONS'); sv = true; } return r({ k: 'forall', v: fv, a: fa, b: fb, save: sv, sl: p.line(), q: p.statement() }); }
    if (p.isKw('EXIT') || p.isKw('CONTINUE')) { p.i++; s.k = u.toLowerCase(); if (p.peek().k === 'id' && !p.isKw('WHEN')) s.to = p.anyName(); if (p.kw('WHEN')) s.c = cond(p); return s; }
    if (p.kw('RETURN')) { s.k = 'return'; if (!p.isOp(';')) s.e = p.expr(); return s; }
    if (p.kw('RAISE')) { s.k = 'raise'; if (!p.isOp(';')) { s.n = p.anyName(); if (p.op('.')) s.n = p.anyName(); } return s; }
    if (p.kw('NULL')) return r({ k: 'null' });
    if (p.kw('OPEN')) { s.k = 'open'; s.t = lval(p); if (p.kw('FOR')) { if (p.isKw('SELECT') || p.isKw('WITH')) s.q = p.select(); else { s.dyn = p.expr(); if (p.kw('USING')) s.using = p.list(p.expr); } } return s; }
    if (p.kw('FETCH')) { s.k = 'fetch'; s.t = lval(p); if (p.kw('BULK')) { p.needKw('COLLECT'); s.bulk = true; } p.needKw('INTO'); s.into = p.list(function () { return lval(p); }); if (p.kw('LIMIT')) s.limit = p.concat(); return s; }
    if (p.kw('CLOSE')) return r({ k: 'close', t: lval(p) });
    if (p.kw('PIPE')) { p.needKw('ROW'); p.needOp('('); s.k = 'pipe'; s.e = p.expr(); p.needOp(')'); return s; }
    if (p.kw('EXECUTE')) { p.needKw('IMMEDIATE'); s.k = 'dyn'; s.e = p.concat(); if (p.kw('BULK')) { p.needKw('COLLECT'); s.bulk = true; } if (p.kw('INTO')) s.into = p.list(function () { return lval(p); }); if (p.kw('USING')) s.using = p.list(function () { p.kw('IN'); return p.expr(); }); return s; }
    if (set('SELECT WITH INSERT UPDATE DELETE MERGE COMMIT ROLLBACK SAVEPOINT')[u]) return r({ k: 'sql', q: p.statement() });
    if (set('CREATE DROP TRUNCATE ALTER')[u]) { var e0 = new E.SqlError('PLS-00103: Encountered the symbol "' + u + '". DDL needs EXECUTE IMMEDIATE inside PL/SQL', t.pos); throw e0; }
    var i0 = p.i, tg = lval(p); s.t = tg; s.txt = p.text(i0); if (p.op(':=')) { s.k = 'set'; var i1 = p.i; s.e = p.expr(); s.etxt = p.text(i1); } else s.k = 'call'; return s;
  }
  function createPl(p, L) {
    p.pl = true; var s = { k: 'plcreate', line: L }, u = p.peek().u; p.i++;
    if (u === 'PROCEDURE' || u === 'FUNCTION') { s.kind = u === 'FUNCTION' ? 'Function' : 'Procedure'; s.sub = subprogram(p, u === 'FUNCTION'); s.name = s.sub.name; }
    else if (u === 'PACKAGE') { s.body = p.kw('BODY'); s.kind = s.body ? 'Package body' : 'Package'; s.name = p.anyName(); p.kw('IS') || p.needKw('AS'); s.decls = decls(p); if (s.body && p.kw('BEGIN')) s.init = stmts(p); p.needKw('END'); if (p.peek().k === 'id') p.i++; }
    else if (u === 'TYPE') { s.kind = 'Type'; s.name = p.anyName(); p.kw('IS') || p.needKw('AS'); if (p.kw('OBJECT')) s.def = { rec: p.parens(function () { return { n: p.anyName(), type: typeRef(p) }; }), name: s.name }; else s.def = typeDef(p, s.name); }
    else if (u === 'TRIGGER') {
      s.kind = 'Trigger'; var g = s.trig = { name: p.anyName(), line: L, ops: [] }; s.name = g.name;
      if (p.kw('BEFORE')) g.when = 'BEFORE'; else if (p.kw('AFTER')) g.when = 'AFTER'; else { p.needKw('FOR'); g.compound = true; g.sec = {}; }
      do { var op = p.anyName().toUpperCase(), o = { op: op }; if (op === 'UPDATE' && p.kw('OF')) o.of = p.list(p.anyName); g.ops.push(o); } while (p.kw('OR'));
      p.needKw('ON'); g.table = p.anyName(); if (p.kw('FOR')) { p.needKw('EACH'); p.needKw('ROW'); g.row = true; }
      if (p.kw('WHEN')) { p.needOp('('); var i0 = p.i; g.cond = p.expr(); g.ctxt = p.text(i0); p.needOp(')'); }
      if (g.compound) {
        p.needKw('COMPOUND'); p.needKw('TRIGGER'); g.decls = decls(p);
        while (p.isKw('BEFORE') || p.isKw('AFTER')) { var w = p.anyName().toUpperCase(), sl = p.line(), row = p.kw('EACH'); row ? p.needKw('ROW') : p.needKw('STATEMENT'); p.needKw('IS'); var b = { k: 'block', line: sl, decls: decls(p) }; body(p, b); if (p.isKw('AFTER') || p.isKw('BEFORE')) { p.i++; p.kw('EACH'); p.i++; } p.needOp(';'); g.sec[w + (row ? ' ROW' : ' STATEMENT')] = b; }
        p.needKw('END'); if (p.peek().k === 'id') p.i++;
      } else g.block = block(p);
    } else { p.i--; fail('CREATE ' + u + ' is not available in this practice database'); }
    p.pl = false; return s;
  }

  /* ======================================================================
     Part 2b. PL/SQL runtime
     ====================================================================== */
  var NAMED = { no_data_found: [100, 'ORA-01403: no data found'], too_many_rows: [-1422, 'ORA-01422: exact fetch returns more than requested number of rows'], zero_divide: [-1476, 'ORA-01476: divisor is equal to zero'], dup_val_on_index: [-1, 'ORA-00001: unique constraint violated'], value_error: [-6502, 'ORA-06502: PL/SQL: numeric or value error'], invalid_number: [-1722, 'ORA-01722: invalid number'], invalid_cursor: [-1001, 'ORA-01001: invalid cursor'], cursor_already_open: [-6511, 'ORA-06511: PL/SQL: cursor already open'], case_not_found: [-6592, 'ORA-06592: CASE not found while executing CASE statement'], subscript_beyond_count: [-6533, 'ORA-06533: Subscript beyond count'], subscript_outside_limit: [-6532, 'ORA-06532: Subscript outside of limit'], collection_is_null: [-6531, 'ORA-06531: Reference to uninitialized collection'] };
  function Exc(code, msg, name) { this.exc = 1; this.code = code; this.msg = msg; this.name = name || null; this.message = msg; }
  function named(n) { return new Exc(NAMED[n][0], NAMED[n][1], n); }
  function stop(msg) { var e = new Exc(-6550, msg); e.fatal = 1; return e; }
  function keys(c) { var k = Object.keys(c.m); return c.coll === 'aa' && c.idx === 'str' ? k.sort() : k.map(Number).sort(function (a, b) { return a - b; }); }
  function copy(v) { if (v && v.rec) { var f = {}; v.o.forEach(function (n) { f[n] = copy(v.f[n]); }); return { rec: 1, f: f, o: v.o }; } if (v && v.coll) { var m = {}; Object.keys(v.m).forEach(function (k) { m[k] = copy(v.m[k]); }); return { coll: v.coll, idx: v.idx, m: m, n: v.n, max: v.max }; } return v; }
  function q(v) { return v === null || v === undefined ? 'NULL' : v.isCur ? 'an open cursor' : v.rec ? 'a record' : v.coll ? keys(v).length + (keys(v).length === 1 ? ' element' : ' elements') : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : X.str(v); }
  function disp(v, d) { if (v && v.rec) return { rec: v.o.map(function (n) { return [n, disp(v.f[n], 1)]; }) }; if (v && v.coll) return { coll: keys(v).map(function (k) { return [k, d ? q(v.m[k]) : disp(v.m[k], 1)]; }) }; if (v && v.isCur) return { cur: v.name }; return v === undefined ? null : v; }
  function rows(n) { return n + (n === 1 ? ' row' : ' rows'); }
  var LIMIT = 420;

  function PL(db) { this.db = db; db.pl = this; this.acts = []; this.frames = []; this.out = []; this.open = []; this.touched = {}; this.scope = { vars: {}, subs: {}, types: {}, parent: null }; this.trips = 0; this.quiet = 0; this.steps = 0; this.locks = {}; this.sqlrc = null; this.cur = null; this.trg = null; this.record = false; }
  var R = PL.prototype;

  R.rec = function (line, kind, note, more) {
    if (!this.record || this.quiet) return;
    if (this.frames.length >= LIMIT) throw stop('This program never finishes. Give the loop a way out.');
    var db = this.db, self = this, tabs = {}; Object.keys(db.tables).forEach(function (n) { tabs[n] = { columns: db.tables[n].columns, rows: db.tables[n].rows.slice() }; });
    var list = function (sc) { return Object.keys(sc.vars).map(function (k) { return sc.vars[k]; }).filter(function (v) { return !v.hide; }).map(function (v) { return { n: v.n, t: v.tx || '', v: disp(v.v) }; }); };
    var acts = this.acts.map(function (a, i) {
      var chain = [], s = i === self.acts.length - 1 ? self.scope : a.cur; for (; s && s !== a.scope.parent; s = s.parent) chain.unshift(s); if (chain[0] !== a.scope && a.scope !== s) chain = [a.scope];
      return { title: a.title, kind: a.kind, vars: chain.reduce(function (o, x) { return o.concat(list(x)); }, a.binds ? a.binds() : []) };
    });
    Object.keys(db.pkgs).forEach(function (n) { var p = db.pkgs[n]; if (p.scope && p.used) { var v = list(p.scope); if (v.length) acts.unshift({ title: n, kind: 'package state', vars: v }); } });
    this.frames.push(Object.assign({ line: line, kind: kind, note: note, acts: acts, tabs: tabs, dirty: X.dirty(db), out: this.out.length, trips: this.trips, locks: Object.assign({}, this.locks), pipe: this.piped ? this.piped.map(function (v) { return disp(v); }) : null,
      curs: this.open.map(function (c) { return { name: c.name, cols: c.cols, rows: c.rows.map(function (r) { return r.v; }), pos: c.pos, step: c.step || 1, done: c.miss }; }) }, more || {}));
  };
  R.ctx = function () { return { env: { db: this.db, ctes: null } }; };
  R.conv = function (e) {
    if (e.exc || e.sig) return e; if (!(e instanceof E.SqlError)) throw e; e = X.error(e);
    var n = null; Object.keys(NAMED).forEach(function (k) { if (NAMED[k][0] === e.code || (k === 'no_data_found' && e.code === -1403)) n = k; });
    var x = new Exc(n === 'no_data_found' ? 100 : e.code || -900, e.message, n); if (/^PLS-/.test(e.message)) x.fatal = 1; return x;
  };
  R.eval = function (node) {
    try { return ev(node, this.ctx()); } catch (e) {
      e = this.conv(e); if (e.code === -1722) throw new Exc(-6502, 'ORA-06502: PL/SQL: numeric or value error: character to number conversion error', 'value_error');
      if (e.code === -904) throw stop('PLS-00201: identifier ' + (/"([^"]+)"/.exec(e.msg) || ['', '?'])[1].replace(/^(.*)$/, "'$1'") + ' must be declared'); throw e;
    }
  };
  R.test = function (c) { var v = this.eval(c.e); return v === null ? null : truth(v); };

  /* ---------- names ---------- */
  R.look = function (n) { for (var s = this.scope; s; s = s.parent) if (own(s.vars, n)) return s.vars[n]; return null; };
  R.subs = function (n) { for (var s = this.scope; s; s = s.parent) if (s.subs && own(s.subs, n)) return s.subs[n]; return this.db.progs[n] || null; };
  R.typeOf = function (n) { for (var s = this.scope; s; s = s.parent) if (s.types && own(s.types, n)) return s.types[n]; var d = n.split('.'); if (d[1] && this.db.pkgs[d[0]]) return this.pkg(d[0]).scope.types[d[1]]; return this.db.types[n] || null; };
  R.pkg = function (n) {
    var k = this.db.pkgs[n]; if (!k) return null; k.used = true; if (k.scope) return k;
    k.scope = { vars: {}, subs: {}, types: {}, parent: null }; var sv = this.scope, qu = this.quiet; this.scope = k.scope; this.quiet++;
    try { this.declare(k.decls); if (k.body) { this.declare(k.body); if (k.init) this.run(k.init); } } finally { this.scope = sv; this.quiet = qu; } return k;
  };
  R.type = function (t) {
    if (t.same) return this.type(t.same); if (t.rec || t.coll || t.ref) return this.build(t);
    if (t.pct === 'type') { var v = t.of.length === 1 ? this.look(t.of[0]) : null; if (v) return v.t; if (t.of.length === 2) { var rv = this.look(t.of[0]); if (rv && rv.t.b === 'rec') return rv.t.f.filter(function (f) { return f[0] === t.of[1]; })[0][1]; var tb = this.db.table(t.of[0]); return this.colType(tb.columns[this.db.col(tb, t.of[1])]); } }
    if (t.pct && t.pct !== 'type' && t.pct !== 'rowtype') throw stop('PLS-00103: Encountered the symbol "' + up(t.pct) + '"');
    if (t.pct === 'rowtype') {
      if (t.of.length > 1) throw stop("PLS-00310: with %ROWTYPE attribute, '" + up(t.of.join('.')) + "' must name a table, cursor or cursor-variable");
      var n = t.of[0], c = this.look(n), self = this, cols;
      if (c && c.t.b === 'curdef') cols = this.probe(c.def); else if (this.db.tables[n]) cols = this.db.tables[n].columns; else cols = this.db.exec({ k: 'select', body: { k: 'core', items: [{ star: true }], from: { k: 'table', name: n } }, order: null, limit: null, offset: 0 }).cols;
      return { b: 'rec', f: cols.map(function (x) { return [x.name, self.colType(x)]; }) };
    }
    var u = this.typeOf(t.n); if (u) return this.type(u);
    if (/^(number|numeric|decimal|float|binary_double|double|real)$/.test(t.n)) return { b: 'num', p: t.a, s: t.a ? t.b || 0 : null };
    if (/^(pls_integer|binary_integer|simple_integer|integer|int|natural|positive)$/.test(t.n)) return { b: 'num', p: 38, s: 0 };
    if (/^(varchar2|varchar|char|nvarchar2|clob|string)$/.test(t.n)) return { b: 'str', len: t.a };
    if (/^(date|timestamp)$/.test(t.n)) return { b: 'date' }; if (t.n === 'boolean') return { b: 'bool' }; if (t.n === 'sys_refcursor') return { b: 'ref' };
    throw stop("PLS-00201: identifier '" + up(t.n) + "' must be declared");
  };
  R.colType = function (c) { return c.type === 'int' || c.type === 'num' ? { b: 'num' } : c.type === 'date' ? { b: 'date' } : c.type ? { b: 'str', len: c.len } : { b: 'any' }; };
  R.build = function (t) {
    var self = this; if (t.ref) return { b: 'ref' };
    if (t.rec) return { b: 'rec', f: t.rec.map(function (f) { return [f.n, self.type(f.type), f.def]; }), name: t.name };
    return { b: 'coll', kind: t.coll, max: t.max, idx: t.idx, of: this.type(t.of), name: t.name };
  };
  R.blank = function (t) { var self = this; if (t.b === 'rec') { var f = {}; t.f.forEach(function (x) { f[x[0]] = x[2] ? self.eval(x[2]) : self.blank(x[1]); }); return { rec: 1, f: f, o: t.f.map(function (x) { return x[0]; }) }; } if (t.b === 'coll' && t.kind === 'aa') return { coll: 'aa', idx: t.idx, m: {} }; return null; };
  R.fit = function (v, t) {
    if (v === undefined) v = null; if (v === null) return t.b === 'rec' ? this.blank(t) : null;
    if (t.b === 'num') {
      if (typeof v !== 'number') { if (typeof v === 'object' || String(v).trim() === '' || isNaN(Number(v))) throw new Exc(-6502, 'ORA-06502: PL/SQL: numeric or value error: character to number conversion error', 'value_error'); v = Number(v); }
      if (t.s != null) { var f = Math.pow(10, t.s); v = _.clean(Math.sign(v) * Math.round(Math.abs(v) * f + 1e-9) / f); if (t.p && Math.abs(v) >= Math.pow(10, t.p - t.s)) throw new Exc(-6502, 'ORA-06502: PL/SQL: numeric or value error: number precision too large', 'value_error'); } return v;
    }
    if (t.b === 'str') { if (typeof v === 'object') throw stop('PLS-00382: expression is of wrong type'); v = X.str(v); if (t.len && v.length > t.len) throw new Exc(-6502, 'ORA-06502: PL/SQL: numeric or value error: character string buffer too small', 'value_error'); return v || null; }
    if (t.b === 'date') { if (!ISO.test(String(v))) throw new Exc(-1858, 'ORA-01858: a non-numeric character was found where a numeric was expected'); return v; }
    if (t.b === 'rec') { if (!v.rec) throw stop('PLS-00382: expression is of wrong type'); var o = this.blank(t), self = this; t.f.forEach(function (x, i) { o.f[x[0]] = self.fit(copy(v.f[v.o[i]]), x[1]); }); return o; }
    if (t.b === 'coll') return copy(v); return v;
  };

  /* ---------- reading and writing variables ---------- */
  R.host = function (node, ctx) {
    if (node.t) {
      if (this.look(node.t) || this.db.pkgs[node.t]) return { v: this.get([{ n: node.t }, { n: node.name }], ctx) }; return null;
    }
    var v = this.look(node.name); if (v) { if (v.t.b === 'exc') return null; return { v: v.v }; }
    var s = this.subs(node.name); return s ? { v: this.call(node.name, s, [], ctx, null) } : null;
  };
  R.userFn = function (node, ctx) {
    var v = this.look(node.name.toLowerCase()), n = node.name.toLowerCase();
    if (v && v.t.b === 'coll') return { v: this.get([{ n: n }, { a: node.args }], ctx) };
    if (this.subs(n)) return { v: this.call(n, this.subs(n), node.args, ctx, null) }; var t = this.typeOf(n); if (t) return { v: this.make(this.type(t), node.args, ctx) }; return null;
  };
  R.make = function (t, args, ctx) {
    var self = this, vals = args.map(function (a) { return ev(a, ctx || self.ctx()); });
    if (t.b === 'rec') { var r = this.blank(t); vals.forEach(function (v, i) { r.f[r.o[i]] = self.fit(v, t.f[i][1]); }); return r; }
    if (t.max && vals.length > t.max) throw named('subscript_outside_limit'); var m = {}; vals.forEach(function (v, i) { m[i + 1] = self.fit(v, t.of); }); return { coll: t.kind, m: m, n: vals.length, max: t.max };
  };
  R.get = function (p, ctx) {
    var self = this, i = 1, n = p[0].n, v; ctx = ctx || this.ctx();
    if (n === 'sql%bulk_rowcount') return this.bulkrc[ev(p[1].a[0], ctx) - 1]; if (n === 'sql%bulk_exceptions') v = this.bulkex || { coll: 'nt', m: {}, n: 0 };
    else if (n === ':new' || n === ':old') { var g = this.trg; if (!g) throw stop('PLS-00049: bad bind variable'); if (!g.row) throw stop('ORA-04082: NEW or OLD references not allowed in table level triggers'); var row = n === ':new' ? g.neu : g.old, ci = this.db.col(g.t, p[1].n); return row ? row[ci] : null; }
    else {
      var h = this.look(n); if (h) v = h.v;
      else if (this.db.pkgs[n] && p[1]) { var k = this.pkg(n), m = p[1].n; if (own(k.scope.vars, m)) { v = k.scope.vars[m].v; i = 2; } else { var ps = k.scope.subs[m]; if (!ps) throw stop("PLS-00302: component '" + up(m) + "' must be declared"); v = this.call(n + '.' + m, ps, p[2] ? p[2].a : [], ctx, k.scope); i = p[2] ? 3 : 2; } }
      else if (this.subs(n)) { var has = p[1] && p[1].a; v = this.call(n, this.subs(n), has ? p[1].a : [], ctx, null); i = has ? 2 : 1; }
      else { var ty = this.typeOf(n); if (!ty) throw stop("PLS-00201: identifier '" + up(p.map(function (x) { return x.n || ''; }).filter(Boolean).join('.')) + "' must be declared"); v = this.make(this.type(ty), p[1].a, ctx); i = 2; }
    }
    for (; i < p.length; i++) {
      var s = p[i];
      if (s.a) v = self.elem(v, ev(s.a[0], ctx));
      else if (v && v.rec) { if (!own(v.f, s.n)) throw stop("PLS-00302: component '" + up(s.n) + "' must be declared"); v = v.f[s.n]; }
      else { var next = p[i + 1] && p[i + 1].a; v = self.method(v, s.n, next ? next.map(function (a) { return ev(a, ctx); }) : []); if (next) i++; }
    }
    return v === undefined ? null : v;
  };
  R.elem = function (c, k) {
    if (!c || !c.coll) throw named('collection_is_null'); if (own(c.m, k)) return c.m[k];
    if (c.coll === 'aa' || (k >= 1 && k <= c.n)) throw named('no_data_found'); if (k < 1 || (c.max && k > c.max)) throw named('subscript_outside_limit'); throw named('subscript_beyond_count');
  };
  R.method = function (c, m, a) {
    if (!c || !c.coll) throw named('collection_is_null'); var ks = keys(c);
    switch (m) {
      case 'count': return ks.length; case 'first': return ks.length ? ks[0] : null; case 'last': return ks.length ? ks[ks.length - 1] : null; case 'limit': return c.max || null; case 'exists': return own(c.m, a[0]);
      case 'next': for (var i = 0; i < ks.length; i++) if (ks[i] > a[0]) return ks[i]; return null; case 'prior': for (var j = ks.length - 1; j >= 0; j--) if (ks[j] < a[0]) return ks[j]; return null;
      case 'extend': { var n = a.length ? a[0] : 1; if (c.max && c.n + n > c.max) throw named('subscript_outside_limit'); while (n--) c.m[++c.n] = null; return null; }
      case 'trim': { var t = a.length ? a[0] : 1; if (t > c.n) throw named('subscript_beyond_count'); while (t--) delete c.m[c.n--]; return null; }
      case 'delete': if (!a.length) { c.m = {}; if (c.coll !== 'aa') c.n = 0; } else if (a.length === 1) delete c.m[a[0]]; else ks.forEach(function (k) { if (k >= a[0] && k <= a[1]) delete c.m[k]; }); return null;
    }
    throw stop("PLS-00302: component '" + up(m) + "' must be declared");
  };
  R.put = function (p, val) {
    var n = p[0].n, self = this, h, i = 1;
    if (n[0] === ':') { var g = this.trg; if (!g || !g.row || n === ':old') throw stop('ORA-04085: cannot change the value of an OLD reference variable'); if (g.when === 'AFTER') throw stop('ORA-04084: cannot change NEW values for this trigger type'); g.neu[this.db.col(g.t, p[1].n)] = val === undefined ? null : val; return val; }
    h = this.look(n); if (!h && this.db.pkgs[n] && p[1]) { h = this.pkg(n).scope.vars[p[1].n]; i = 2; }
    if (!h || h.t.b === 'exc') throw stop("PLS-00201: identifier '" + up(n) + "' must be declared"); if (h.con) throw stop("PLS-00363: expression '" + up(n) + "' cannot be used as an assignment target");
    if (i >= p.length) { if (val === null && h.nn) throw named('value_error'); h.v = self.fit(copy(val), h.t); return h.v; }
    (function go(v, t, k) {
      var s = p[k], last = k === p.length - 1, ft;
      if (s.a) {
        if (!v || !v.coll) throw named('collection_is_null'); var key = self.eval(s.a[0]); if (key === null) throw named('value_error');
        if (v.coll !== 'aa' && (key < 1 || key > v.n)) { if (key < 1 || (v.max && key > v.max)) throw named('subscript_outside_limit'); throw named('subscript_beyond_count'); }
        if (last) v.m[key] = self.fit(copy(val), t.of); else { if (!own(v.m, key) || v.m[key] === null) v.m[key] = self.blank(t.of); go(v.m[key], t.of, k + 1); }
      } else {
        ft = t.b === 'rec' && t.f.filter(function (f) { return f[0] === s.n; })[0]; if (!ft) throw stop("PLS-00302: component '" + up(s.n) + "' must be declared");
        if (last) v.f[s.n] = self.fit(copy(val), ft[1]); else go(v.f[s.n], ft[1], k + 1);
      }
    })(h.v, h.t, i); return val;
  };
  R.cursor = function (n) { var v = this.look(n); return v && (v.cur || (v.v && v.v.isCur && v.v)) || null; };
  R.pseudo = function (n) {
    var e = this.cur;
    switch (n.x) {
      case 'sqlcode': return e ? (e.user ? 1 : e.code) : 0;
      case 'sqlerrm': if (n.arg != null) { var c = n.arg, k = Object.keys(NAMED).filter(function (x) { return NAMED[x][0] === c; })[0]; return k ? NAMED[k][1] : code5(c) + ': message ' + Math.abs(c) + ' not found'; } return e ? (e.user ? 'User-Defined Exception' : e.msg) : 'ORA-0000: normal, successful completion';
      case 'inserting': return !!this.trg && this.trg.op === 'INSERT'; case 'updating': return !!this.trg && this.trg.op === 'UPDATE'; case 'deleting': return !!this.trg && this.trg.op === 'DELETE';
      case 'attr': {
        if (n.cur === 'sql') { var r = this.sqlrc; return n.a === 'rowcount' ? r : n.a === 'isopen' ? false : r === null ? null : n.a === 'found' ? r > 0 : r === 0; }
        var cu = this.cursor(n.cur), v = this.look(n.cur); if (!v) throw stop("PLS-00201: identifier '" + up(n.cur) + "' must be declared"); if (n.a === 'isopen') return !!cu; if (!cu) throw named('invalid_cursor');
        return n.a === 'rowcount' ? cu.got : cu.found === null ? null : n.a === 'found' ? cu.found : !cu.found;
      }
    }
    fail('unsupported expression');
  };

  /* ---------- calls ---------- */
  R.pick = function (name, list, args, ctx) { // overload resolution by name, number and type of arguments
    var self = this, vals = args.map(function (a) { var e = a.x === 'named' ? a.e : a; return ev(e, ctx); }), best = null, score = -1;
    list.forEach(function (s) {
      var map = [], ok = args.length <= s.params.length, sc = 0;
      args.forEach(function (a, i) { var pi = a.x === 'named' ? s.params.map(function (x) { return x.n; }).indexOf(a.name) : i; if (pi < 0 || !s.params[pi]) { ok = false; return; } map[pi] = i; var t = self.type(s.params[pi].type).b, v = vals[i], vt = v === null ? t : typeof v === 'number' ? 'num' : typeof v === 'boolean' ? 'bool' : typeof v === 'object' ? (v.rec ? 'rec' : v.coll ? 'coll' : 'ref') : ISO.test(v) ? 'date' : 'str'; if (vt === t) sc += 2; else if (t === 'str' || t === 'num') sc += 0; else ok = false; });
      s.params.forEach(function (q0, i) { if (map[i] == null && !q0.def) ok = false; });
      if (ok && sc > score) { best = { s: s, map: map }; score = sc; }
    });
    if (!best) throw stop("PLS-00306: wrong number or types of arguments in call to '" + up(name) + "'"); best.vals = vals; return best;
  };
  R.call = function (name, list, args, ctx, home) {
    var pk = this.pick(name, list, args, ctx || this.ctx()), s = pk.s, self = this, db = this.db, fromSql = !!(ctx && ctx.src), line = this.at, sv = this.scope;
    if (!s.block) throw stop('ORA-04067: package body "DABBA.' + up(name.split('.')[0]) + '" does not exist');
    if (this.acts.length > 40) throw stop('This program calls itself forever. Give the recursion a way out.');
    var scope = { vars: {}, subs: {}, types: {}, parent: s.home || home || null }, silent = fromSql && !s.piped, outs = [];
    var act = { title: name, kind: s.auto ? 'autonomous' : s.fn ? 'function' : 'procedure', scope: scope, cur: scope };
    s.params.forEach(function (q0, i) { var ai = pk.map[i], t = self.type(q0.type), v = q0.mode === 'OUT' ? self.blank(t) : self.fit(ai == null ? ev(q0.def, self.ctx()) : copy(pk.vals[ai]), t); scope.vars[q0.n] = { n: q0.n, t: t, tx: q0.mode, v: v, con: q0.mode === 'IN' }; if (q0.mode !== 'IN') { var a = args[ai]; a = a.x === 'named' ? a.e : a; outs.push([q0.n, a.k === 'path' ? a.p : a.k === 'col' ? (a.t ? [{ n: a.t }, { n: a.name }] : [{ n: a.name }]) : a.k === 'fn' ? [{ n: a.name.toLowerCase() }, { a: a.args }] : null]); } });
    if (this.acts.length) this.acts[this.acts.length - 1].cur = sv;
    if (silent) this.quiet++; this.acts.push(act); this.scope = scope; var ret = null, main = null, base = null, pipe0 = this.piped, mut0 = db.mut, done = false;
    if (s.auto) { main = db.snapshot(); base = db.committed; db.restore(base); db.mut = []; }
    if (s.piped) { this.piped = []; this.pipeT = this.type(s.ret).of; }
    try {
      this.rec(s.line, 'call', (s.auto ? 'A separate transaction starts for ' : 'Step into ') + '`' + name + '`' + (s.params.length ? ' with ' + s.params.filter(function (x) { return x.mode !== 'OUT'; }).map(function (x) { return '`' + x.n + '` = ' + q(scope.vars[x.n].v); }).join(', ') : '').replace(/ with $/, ''));
      try { this.block(s.block, true); } catch (e) { if (e.sig !== 'return') throw e; ret = e.v; done = true; }
      if (s.piped) { var all = this.piped, m = {}; all.forEach(function (v, i) { m[i + 1] = v; }); ret = { coll: 'nt', m: m, n: all.length }; }
      else if (s.fn) { if (!done) throw new Exc(-6503, 'ORA-06503: PL/SQL: Function returned without value'); ret = this.fit(ret, Object.assign({}, this.type(s.ret))); }
      if (s.auto && X.dirty(db).length) { db.restore(db.committed); throw new Exc(-6519, 'ORA-06519: active autonomous transaction detected and rolled back'); }
    } catch (e) {
      e = this.conv(e); if (!e.fatal && !e.sig) { this.rec(s.block.end || s.line, 'unwind', '`' + name + '` has no handler for this, so it ends and the error goes back to the caller'); e.line = null; }
      if (fromSql && e.code === 100) { ret = null; } else throw e;
    } finally {
      var res = outs.map(function (o) { return scope.vars[o[0]].v; });
      if (s.auto) { var kept = db.committed; db.restore(main); Object.keys(kept).forEach(function (n) { if (db.tables[n] && base[n] && !same(kept[n].rows, base[n].rows)) { db.tables[n].rows = kept[n].rows.slice(); db.tables[n].next = kept[n].next; } }); db.mut = mut0; }
      if (s.piped) this.piped = pipe0; this.drop(act); this.acts.pop(); this.scope = sv; if (silent) this.quiet--;
    }
    outs.forEach(function (o, i) { if (!o[1]) throw stop("PLS-00363: expression cannot be used as an assignment target"); self.put(o[1], res[i]); });
    if (!s.fn) this.rec(line, 'back', '`' + name + '` is finished' + (outs.length ? '. ' + outs.map(function (o, i) { return '`' + o[1].map(function (x) { return x.n || ''; }).join('.') + '` comes back as ' + q(res[i]); }).join(', ') : ''));
    return ret;
  };
  R.drop = function (act) { this.open = this.open.filter(function (c) { return c.act !== act || c.ref; }); };
  R.fire = function (g, info, states) {
    var sv = this.scope, svt = this.trg, line = this.at, db = this.db, self = this, scope, blk = g.block, act;
    if (g.compound) { if (!states[g.name]) { states[g.name] = { vars: {}, subs: {}, types: {}, parent: null }; this.scope = states[g.name]; this.quiet++; try { this.declare(g.decls); } finally { this.quiet--; this.scope = sv; } } blk = g.sec[info.when + (info.row ? ' ROW' : ' STATEMENT')]; scope = states[g.name]; } else scope = { vars: {}, subs: {}, types: {}, parent: null };
    this.trg = info; if (this.acts.length) this.acts[this.acts.length - 1].cur = sv; var mut = db.mut;
    act = { title: g.name, kind: (info.when + (info.row ? ' each row' : ' statement')).toLowerCase() + ' trigger', scope: scope, cur: scope, binds: function () { if (!info.row) return []; var r = function (n, row) { return { n: n, t: '', v: row ? { rec: info.t.columns.map(function (c, i) { return [c.name, row[i]]; }) } : null }; }; return [r(':OLD', info.old), r(':NEW', info.neu)]; } };
    this.acts.push(act); this.scope = scope;
    try {
      if (info.row) db.mut = mut.concat([info.t.name]);
      if (g.cond) { var c = truth(ev(g.condN || (g.condN = binds(g.cond)), this.ctx())); if (c !== true) { this.rec(g.line, 'skip', '`' + g.ctxt + '` is ' + (c === null ? 'NULL' : 'false') + ', so the trigger does nothing for this row'); return; } }
      this.rec(blk.line, 'call', 'Trigger `' + g.name + '` fires ' + info.when.toLowerCase() + ' the ' + info.op.toLowerCase() + (info.row ? ' of this row' : ' statement')); this.touched[g.table] = 1;
      this.block(blk, false);
    } catch (e) { e = this.conv(e); if (e.sig !== 'return') { e.line = null; throw e; } } finally { db.mut = mut; this.acts.pop(); this.scope = sv; this.trg = svt; this.at = line; this.drop(act); }
  };
  function binds(n) { if (!n || typeof n !== 'object') return n; if (Array.isArray(n)) return n.map(binds); if (n.k === 'col' && (n.t === 'new' || n.t === 'old')) return { k: 'path', p: [{ n: ':' + n.t }, { n: n.name }] }; var o = {}; Object.keys(n).forEach(function (k) { o[k] = binds(n[k]); }); return o; }

  /* ---------- blocks ---------- */
  R.declare = function (ds) {
    var self = this, sc = this.scope, made = [];
    ds.forEach(function (d) {
      self.at = d.line;
      if (d.k === 'var') { var t = self.type(d.type), v = d.def ? self.fit(self.eval(d.def), t) : self.blank(t); if (d.nn && v === null) throw stop("PLS-00218: a variable declared NOT NULL must have an initialization assignment"); sc.vars[d.n] = { n: d.n, t: t, tx: d.con ? 'constant' : d.type.txt, v: v, con: d.con, nn: d.nn }; made.push(d); }
      else if (d.k === 'exc') sc.vars[d.n] = { n: d.n, t: { b: 'exc' }, hide: 1, v: null, code: null };
      else if (d.k === 'init') { var x = self.look(d.n); if (x) x.code = d.code; }
      else if (d.k === 'type') sc.types[d.n] = d.def;
      else if (d.k === 'cursor') sc.vars[d.n] = { n: d.n, t: { b: 'curdef' }, hide: 1, v: null, def: d };
      else if (d.k === 'sub') { d.home = sc; var l = own(sc.subs, d.name) ? sc.subs[d.name] : (sc.subs[d.name] = []), fwd = l.filter(function (x) { return !x.block && x.params.length === d.params.length && x.params.every(function (q0, i) { return q0.type.txt === d.params[i].type.txt; }); })[0]; if (fwd) l[l.indexOf(fwd)] = d; else l.push(d); }
    });
    return made;
  };
  R.block = function (b, same0) {
    var sv = this.scope, h = null, self = this; if (!same0) this.scope = { vars: {}, subs: {}, types: {}, parent: sv };
    try {
      var made; try { made = this.declare(b.decls); } catch (e) { throw this.mark(e, this.at); }
      if (made.length) this.rec(made[0].line, 'decl', made.length === 1 ? '`' + made[0].n + '` is created' + (made[0].def ? ' with ' + q(this.look(made[0].n).v) : ' and starts as ' + q(this.look(made[0].n).v)) : made.length + ' variables are created');
      try { this.run(b.body); }
      catch (e0) {
        var e = this.conv(e0); if (e.sig || e.fatal) throw e;
        (b.exc || []).some(function (x) { return x.names.some(function (n) { var v = self.look(n); if (n === 'others' || (v && v.t.b === 'exc' && (e.user === v || (v.code != null && v.code === e.code))) || (!v && NAMED[n] && NAMED[n][0] === e.code)) { h = x; h.hit = n; return true; } return false; }); });
        if (!h) throw e; var prev = this.cur; this.cur = e;
        this.rec(h.line, 'catch', 'Control jumps to `WHEN ' + up(h.hit) + '`. The rest of the block is skipped', { from: e.line || this.at });
        try { this.run(h.body); } finally { this.cur = prev; }
      }
    } finally { this.scope = sv; }
  };
  R.mark = function (e, line) { e = this.conv(e); if (e.sig) return e; if (!e.line) { e.line = line; if (!e.fatal) this.rec(line, 'raise', e.user ? 'Exception `' + e.user.n + '` is raised' : e.msg, { err: e.msg }); } return e; };
  R.run = function (list) {
    for (var i = 0; i < list.length; i++) {
      var s = list[i]; if (++this.steps > 20000) throw stop('This program never finishes. Give the loop a way out.');
      this.at = s.line; try { this.exec(s); } catch (e) { throw s.k === 'block' ? e : this.mark(e, s.line); }
    }
  };
  function sig(k, to, v) { return { sig: k, to: to || null, v: v }; }
  R.loopBody = function (s) { // true = leave the loop
    try { this.run(s.body); } catch (e) { if (e.sig === 'exit' && (!e.to || e.to === s.label)) return true; if (e.sig === 'continue' && (!e.to || e.to === s.label)) return false; throw e; } return false;
  };
  R.exec = function (s) {
    var self = this, v, c, i, sv = this.scope, L = s.line;
    switch (s.k) {
      case 'null': this.rec(L, 'line', '`NULL` does nothing, on purpose'); return;
      case 'block': this.block(s, false); return;
      case 'set': v = this.eval(s.e); v = this.put(s.t.p, v); this.rec(L, 'set', '`' + s.txt + '` becomes ' + q(v), { v: s.t.p[0].n }); return;
      case 'if': case 'case': {
        var base = s.base ? this.eval(s.base.e) : null;
        for (i = 0; i < s.arms.length; i++) {
          var a = s.arms[i]; this.at = a.line; if (s.base) { v = this.eval(a.c.e); c = base !== null && v !== null && _.cmpVals(base, v) === 0; } else c = this.test(a.c);
          this.rec(a.line, 'test', (s.base ? '`' + s.base.txt + '` is ' + q(base) + '. Does it equal ' + q(v) + '? ' + (c ? 'Yes' : 'No') : '`' + a.c.txt + '` is ' + (c === null ? 'NULL, which counts as not true' : c)), { yes: c === true });
          if (c === true) { this.run(a.body); return; }
        }
        if (s.els) { this.rec(s.els.line, 'line', 'Nothing matched, so `ELSE` runs'); this.run(s.els.body); } else if (s.k === 'case') throw named('case_not_found'); return;
      }
      case 'loop': for (;;) { this.at = L; if (this.loopBody(s)) return; if (++this.steps > 20000) throw stop('This program never finishes. Give the loop a way out.'); }
      case 'while': for (;;) { this.at = L; c = this.test(s.c); this.rec(L, 'test', '`' + s.c.txt + '` is ' + (c === true ? 'true, go round' : c === null ? 'NULL, so the loop ends' : 'false, so the loop ends'), { yes: c === true }); if (c !== true || this.loopBody(s)) return; }
      case 'for': {
        var lo = this.fit(this.eval(s.a), { b: 'num', s: 0 }), hi = this.fit(this.eval(s.b), { b: 'num', s: 0 }); if (lo === null || hi === null) throw named('value_error');
        if (lo > hi) { this.rec(L, 'test', 'The range ' + lo + ' to ' + hi + ' is empty, so the loop never runs'); return; }
        for (i = s.rev ? hi : lo; s.rev ? i >= lo : i <= hi; s.rev ? i-- : i++) { this.scope = { vars: {}, subs: {}, types: {}, parent: sv }; this.scope.vars[s.v] = { n: s.v, t: { b: 'num' }, tx: 'loop', v: i, con: true }; try { this.at = L; this.rec(L, 'loop', '`' + s.v + '` is ' + i, { v: s.v }); if (this.loopBody(s)) return; } finally { this.scope = sv; } } return;
      }
      case 'forcur': {
        var cu = s.q ? this.mkCur(s.v, s.q, null) : this.openDef(s.cur, s.args), n = 0; this.trips++; this.open.push(cu);
        this.rec(L, 'open', 'The query runs. ' + rows(cu.rows.length) + ' to visit'); this.lock(cu);
        try { while (cu.pos < cu.rows.length) { cu.pos++; cu.got++; cu.found = true; this.scope = { vars: {}, subs: {}, types: {}, parent: sv }; this.scope.vars[s.v] = { n: s.v, t: cu.t, tx: 'row', v: this.rowRec(cu, cu.pos - 1) }; if (!s.q) this.look(s.cur).cur = cu; this.at = L; this.rec(L, 'fetch', 'Row ' + (++n) + ' goes into `' + s.v + '`', { v: s.v, fly: cu.name }); if (this.loopBody(s)) return; this.scope = sv; } cu.miss = true; this.at = L; this.rec(L, 'loop', 'No more rows. The loop closes the cursor and ends'); }
        finally { this.scope = sv; this.open.splice(this.open.indexOf(cu), 1); if (!s.q) this.look(s.cur).cur = null; } return;
      }
      case 'exit': case 'continue': c = s.c ? this.test(s.c) : true; this.rec(L, 'test', (s.c ? '`' + s.c.txt + '` is ' + (c === null ? 'NULL' : c) + (c === true ? '. ' : ', carry on') : '') + (c === true ? (s.k === 'exit' ? 'Leave the loop' : 'Skip to the next round') : ''), { yes: c === true }); if (c === true) throw sig(s.k, s.to); return;
      case 'return': v = s.e ? this.eval(s.e) : null; this.rec(L, 'ret', s.e ? 'Return ' + q(v) : 'Return'); throw sig('return', null, v);
      case 'raise': {
        if (!s.n) { if (!this.cur) throw stop('PLS-00367: a RAISE statement with no exception name must be inside an exception handler'); var o = this.cur, re = new Exc(o.code, o.msg, o.name); re.user = o.user; throw re; }
        var x = this.look(s.n), e; if (x) { e = x.code != null ? new Exc(x.code, code5(x.code) + ':') : new Exc(-6510, 'ORA-06510: PL/SQL: unhandled user-defined exception'); e.user = x; if (x.code != null) e.user = null, e.user = x; } else if (NAMED[s.n]) e = named(s.n); else throw stop("PLS-00201: identifier '" + up(s.n) + "' must be declared"); throw e;
      }
      case 'open': {
        var h = this.look(s.t.p[0].n), name = s.t.p[0].n; if (!h) throw stop("PLS-00201: identifier '" + up(name) + "' must be declared"); if (h.cur) throw named('cursor_already_open'); var cur;
        if (h.t.b === 'curdef') { cur = h.cur = this.openDef(name, s.t.p[1] ? s.t.p[1].a : []); } else { cur = s.q ? this.mkCur(name, s.q, null) : this.mkCur(name, this.parseDyn(this.eval(s.dyn)), (s.using || []).map(function (u) { return self.eval(u); })); cur.ref = 1; h.v = cur; }
        this.trips++; cur.act = this.acts[this.acts.length - 1]; this.open.push(cur); this.lock(cur); this.rec(L, 'open', 'The query runs and finds ' + rows(cur.rows.length) + '. The pointer waits before the first one' + (cur.lock ? ', and the rows are locked' : '')); return;
      }
      case 'fetch': {
        var f = this.cursor(s.t.p[0].n); if (!f) throw named('invalid_cursor'); this.trips++; f.name = s.t.p[0].n; if (this.open.indexOf(f) < 0) this.open.push(f);
        if (s.bulk) { var lim = s.limit ? this.eval(s.limit) : Infinity, from = f.pos, got = f.rows.slice(from, from + lim); f.pos += got.length; f.step = got.length || 1; f.got += got.length; f.found = got.length > 0 && !(s.limit && got.length < lim); f.miss = !got.length; this.collect(s.into, f, got); this.rec(L, 'fetch', got.length ? rows(got.length) + ' arrive in one trip' : 'Nothing left to fetch, so the collection is empty', { v: s.into[0].p[0].n, fly: f.name }); return; }
        f.step = 1; if (f.pos >= f.rows.length) { f.found = false; f.miss = true; f.pos = f.rows.length + 1; this.rec(L, 'fetch', 'No row left. `' + f.name + '%NOTFOUND` is now true and the variables keep their old values'); return; }
        f.pos++; f.got++; f.found = true; this.into(s.into, f, f.pos - 1); this.rec(L, 'fetch', 'Row ' + f.pos + ' is copied into ' + s.into.map(function (t) { return '`' + t.p[0].n + '`'; }).join(', '), { v: s.into[0].p[0].n, fly: f.name }); return;
      }
      case 'close': { var k = this.cursor(s.t.p[0].n), hv = this.look(s.t.p[0].n); if (!k) throw named('invalid_cursor'); this.open = this.open.filter(function (y) { return y !== k; }); hv.cur = null; if (k.ref) hv.v = null; this.rec(L, 'close', 'The cursor is closed and its memory is freed'); return; }
      case 'pipe': v = this.fit(this.eval(s.e), this.pipeT || { b: 'any' }); this.piped.push(copy(v)); this.rec(L, 'pipe', 'Row ' + this.piped.length + ' goes straight to the query: ' + q(v)); return;
      case 'sql': this.sql(s.q, L); return;
      case 'forall': {
        var a1 = this.eval(s.a), b1 = this.eval(s.b), tot = 0, last = null; if (a1 === null || b1 === null) throw named('value_error'); this.bulkrc = []; var errs = {}, en = 0; this.trips++;
        for (i = a1; i <= b1; i++) { this.scope = { vars: {}, subs: {}, types: {}, parent: sv }; this.scope.vars[s.v] = { n: s.v, t: { b: 'num' }, v: i, con: true, hide: 1 }; this.quiet++; try { last = this.db.exec(s.q); tot += last.count; this.bulkrc.push(last.count); } catch (e1) { if (!s.save) throw e1; e1 = this.conv(e1); this.bulkrc.push(0); errs[++en] = { rec: 1, f: { error_index: i, error_code: Math.abs(e1.code) }, o: ['error_index', 'error_code'] }; } finally { this.quiet--; this.scope = sv; } }
        this.sqlrc = tot; if (last) this.touched[last.table] = 1; this.bulkex = { coll: 'nt', m: errs, n: en }; this.rec(L, 'dml', Math.max(0, b1 - a1 + 1) + ' statements go to SQL in one trip. ' + rows(tot) + ' changed' + (en ? ', ' + en + ' failed' : ''), { hot: last && last.table }); if (en) throw new Exc(-24381, 'ORA-24381: error(s) in array DML'); return;
      }
      case 'dyn': {
        var txt = this.eval(s.e); if (txt === null) throw new Exc(-6535, 'ORA-06535: statement string in EXECUTE IMMEDIATE is NULL or 0 length'); var ast = this.parseDyn(txt); this.rec(L, 'text', 'The finished text is parsed as SQL', { sql: txt });
        var old = this.db.binds; this.db.binds = (s.using || []).map(function (u) { return self.eval(u); });
        try { this.sql(ast, L, s); } finally { this.db.binds = old; } return;
      }
      case 'call': this.callStmt(s); return;
    }
    throw new Error('unknown statement ' + s.k);
  };
  R.parseDyn = function (t) { var p = new Parser(String(t).replace(/;\s*$/, /^\s*(BEGIN|DECLARE)/i.test(t) ? ';' : ''), { ora: true }), s = p.statement(); p.op(';'); if (p.peek().k !== 'end') p.bad(); return s; };

  /* ---------- SQL inside PL/SQL ---------- */
  R.mkCur = function (name, ast, bnd) { var old = this.db.binds; if (bnd) this.db.binds = bnd; try { var r = this.db.exec(ast), self = this; return { isCur: 1, name: name, cols: r.cols, rows: r.rows, pos: 0, got: 0, found: null, lock: ast.lock, act: this.acts[this.acts.length - 1], used: r.used, t: { b: 'rec', f: r.cols.map(function (c) { return [c.name, self.colType(c)]; }) } }; } finally { this.db.binds = old; } };
  R.withArgs = function (d, args, f) { var self = this, sv = this.scope, sc = { vars: {}, subs: {}, types: {}, parent: sv }; d.params.forEach(function (p, i) { var a = args[i], t = self.type(p.type); sc.vars[p.n] = { n: p.n, t: t, v: args === true ? null : self.fit(a ? self.eval(a.x === 'named' ? a.e : a) : p.def ? self.eval(p.def) : null, t), hide: 1 }; }); this.scope = sc; try { return f(); } finally { this.scope = sv; } };
  R.openDef = function (name, args) { var v = this.look(name), self = this; if (!v || v.t.b !== 'curdef') throw stop("PLS-00201: identifier '" + up(name) + "' must be declared"); return this.withArgs(v.def, args, function () { return self.mkCur(name, v.def.q, null); }); };
  R.probe = function (d) { var self = this; return this.withArgs(d, true, function () { return self.db.exec(d.q).cols; }); };
  R.rowRec = function (c, i) { var f = {}; c.cols.forEach(function (x, j) { f[x.name] = c.rows[i].v[j]; }); return { rec: 1, f: f, o: c.cols.map(function (x) { return x.name; }) }; };
  R.lock = function (c) { if (!c.lock) return; var l = this.locks; c.rows.forEach(function (r) { r.lin.forEach(function (x) { var p = x.split('|'); (l[p[0]] = (l[p[0]] || []).slice()).push(+p[2]); }); }); this.locks = l; var s = this; (c.used || []).forEach(function (u) { s.touched[u.table] = 1; }); };
  R.into = function (tg, c, i) {
    var v0 = tg.length === 1 && tg[0].p.length === 1 && this.look(tg[0].p[0].n), self = this; if (v0 && v0.t.b === 'rec') { this.put(tg[0].p, this.rowRec(c, i)); return; }
    if (tg.length === 1 && c.cols.length > 1) { var cur = null; try { cur = this.get(tg[0].p); } catch (e) { cur = null; } if (cur && cur.rec) { this.put(tg[0].p, this.rowRec(c, i)); return; } }
    if (tg.length !== c.cols.length) throw stop('PLS-00394: wrong number of values in the INTO list of a FETCH statement'); tg.forEach(function (t, j) { self.put(t.p, c.rows[i].v[j]); });
  };
  R.collect = function (tg, c, got) {
    var self = this; tg.forEach(function (t, j) { var h = self.look(t.p[0].n); if (!h || h.t.b !== 'coll') throw stop('PLS-00497: cannot mix between single row and multi-row (BULK) in INTO list'); var m = {}; got.forEach(function (r, i) { m[i + 1] = h.t.of.b === 'rec' ? self.fit(self.rowRec({ cols: c.cols, rows: [r] }, 0), h.t.of) : self.fit(r.v[j], h.t.of); }); h.v = { coll: h.t.kind, idx: h.t.idx, m: m, n: got.length, max: h.t.max }; });
  };
  function hitOf(list) { var h = {}; list.forEach(function (r) { r.lin.forEach(function (l) { var p = l.split('|'); (h[p[0]] = h[p[0]] || []).push(+p[2]); }); }); return h; }
  R.sql = function (ast, L, dyn) {
    var self = this, into = dyn ? dyn.into : ast.body && ast.body.into, bulk = dyn ? dyn.bulk : ast.body && ast.body.bulk, r;
    if (ast.k !== 'commit' && ast.k !== 'rollback' && ast.k !== 'savepoint') this.trips++;
    r = this.db.exec(ast); this.at = L; if (!r) return;
    if (r.type === 'select') {
      if (!into) { if (dyn) { this.rec(L, 'sql', 'The query is parsed but nobody collects the rows'); return; } throw stop('PLS-00428: an INTO clause is expected in this SELECT statement'); }
      (r.used || []).forEach(function (u) { self.touched[u.table] = 1; });
      if (bulk) { this.sqlrc = r.rows.length; this.collect(into, r, r.rows); this.rec(L, 'into', rows(r.rows.length) + ' arrive in one trip', { hit: hitOf(r.rows), v: into[0].p[0].n }); return; }
      this.sqlrc = r.rows.length; if (!r.rows.length) { this.sqlrc = 0; throw named('no_data_found'); } if (r.rows.length > 1) { this.sqlrc = 1; throw named('too_many_rows'); }
      this.into(into, { cols: r.cols, rows: r.rows }, 0); this.rec(L, 'into', 'One row found. ' + into.map(function (t) { return '`' + t.p.map(function (x) { return x.n || ''; }).join('.') + '`'; }).join(', ') + (into.length > 1 ? ' are filled' : ' is filled'), { hit: hitOf(r.rows), v: into[0].p[0].n }); return;
    }
    if (r.type === 'dml') {
      this.sqlrc = r.count; this.touched[r.table] = 1;
      if (ast.ret) { var t = this.db.tables[r.table], out = r.rows.map(function (row) { return { v: ast.ret.e.map(function (e) { return ev(e, { src: [{ alias: r.table, table: r.table, cols: t.columns }], tup: { r: [row], lin: [] }, env: { db: self.db, ctes: null } }); }), lin: [] }; }), cc = { cols: ast.ret.e.map(function (e) { return { name: e.name || 'x' }; }), rows: out }; if (ast.ret.bulk) this.collect(ast.ret.into, cc, out); else { if (out.length > 1) throw named('too_many_rows'); if (out.length) this.into(ast.ret.into, cc, 0); } }
      this.rec(L, 'dml', rows(r.count) + ' ' + ({ INSERT: 'inserted', UPDATE: 'updated', DELETE: 'deleted', MERGE: 'merged' }[r.verb]) + ' in `' + r.table + '`', { hot: r.table }); return;
    }
    if (r.type === 'tx') { this.rec(L, 'tx', { COMMIT: 'The changes are permanent, and any locks are released', ROLLBACK: 'The uncommitted changes are undone', SAVEPOINT: 'A point to come back to is saved' }[r.verb], { hot: null }); return; }
    if (r.table) this.touched[r.table] = 1; this.rec(L, 'sql', r.msg, { hot: r.table });
  };

  /* ---------- procedure calls and built-in packages ---------- */
  R.callStmt = function (s) {
    var p = s.t.p, n = p[0].n, self = this, m = p[1] && p[1].n, args = (p[p.length - 1].a || []), val = function (i) { return args[i] ? self.eval(args[i].x === 'named' ? args[i].e : args[i]) : null; }, by = {}; 
    if (n === 'raise_application_error') { var c = val(0); if (c > -20000 || c < -20999) throw new Exc(-21000, 'ORA-21000: error number argument to raise_application_error of ' + c + ' is out of range'); throw new Exc(c, code5(c) + ': ' + X.str(val(1))); }
    if (n === 'dbms_output') { if (m === 'put_line') { var tv = val(0); if (typeof tv === 'boolean' || (tv && typeof tv === 'object')) throw stop("PLS-00306: wrong number or types of arguments in call to 'PUT_LINE'"); var t = X.str(tv); this.out.push(t); this.rec(s.line, 'out', 'Print a line', { said: 1 }); } return; }
    if (n === 'dbms_mview') { X.refresh(this.db, val(0)); this.touched[String(val(0)).toLowerCase()] = 1; this.rec(s.line, 'dml', 'The stored result is built again'); return; }
    if (n === 'dbms_scheduler') {
      args.forEach(function (a) { if (a.x === 'named') by[a.name] = self.eval(a.e); }); var jt = this.db.table('user_scheduler_jobs'), nm = up(by.job_name || by.name || val(0)), row = jt.rows.filter(function (r) { return r[0] === nm; })[0]; this.touched.user_scheduler_jobs = 1; this.jobs = this.jobs || {};
      var chg = function (f) { var x = row.slice(); x._id = row._id; f(x); jt.rows = jt.rows.map(function (r) { return r === row ? x : r; }); };
      if (m === 'create_job') { if (row) ora(27477, '"DABBA"."' + nm + '" already exists'); this.jobs[nm] = by; row = [nm, by.enabled === true ? 'TRUE' : 'FALSE', by.enabled === true ? 'SCHEDULED' : 'DISABLED']; row._id = jt.next++; jt.rows = jt.rows.concat([row]); this.rec(s.line, 'dml', 'Job `' + nm + '` is stored. ' + (by.enabled === true ? 'It will run on its schedule' : 'It is disabled until you enable it'), { hot: 'user_scheduler_jobs' }); return; }
      if (!row) ora(27475, '"DABBA"."' + nm + '" must be a job');
      if (m === 'enable' || m === 'disable') { chg(function (x) { x[1] = m === 'enable' ? 'TRUE' : 'FALSE'; x[2] = m === 'enable' ? 'SCHEDULED' : 'DISABLED'; }); this.rec(s.line, 'dml', 'The job is ' + m + 'd', { hot: 'user_scheduler_jobs' }); return; }
      if (m === 'drop_job') { jt.rows = jt.rows.filter(function (r) { return r !== row; }); this.rec(s.line, 'dml', 'The job is removed', { hot: 'user_scheduler_jobs' }); return; }
      if (m === 'run_job') { this.rec(s.line, 'call', 'The scheduler starts the job now'); var a = this.parseDyn(/PLSQL_BLOCK/i.test(this.jobs[nm].job_type) ? this.jobs[nm].job_action : 'BEGIN ' + this.jobs[nm].job_action + '; END;'); var strip = JSON.parse(JSON.stringify(a.b, function (k, v) { return k === 'line' || k === 'bline' ? s.line : v; })); this.quiet++; try { this.block(strip, false); } finally { this.quiet--; } this.rec(s.line, 'dml', 'The job has finished one run', { hot: 'user_scheduler_jobs' }); return; }
      throw stop('DBMS_SCHEDULER.' + up(m) + ' is not simulated here');
    }
    var v = this.look(n);
    if (v && v.t.b === 'coll' && m) { this.method(v.v, m, args.map(function (a) { return self.eval(a); })); this.rec(s.line, 'set', '`' + s.txt + '` leaves ' + q(v.v), { v: n }); return; }
    if (this.db.pkgs[n]) { if (!m) throw stop("PLS-00221: '" + up(n) + "' is not a procedure or is undefined"); var k = this.pkg(n), l = k.scope.subs[m]; if (!l || !k.decls.some(function (d) { return d.k === 'sub' && d.name === m; }) && this.outside(k)) throw stop("PLS-00302: component '" + up(m) + "' must be declared"); this.call(n + '.' + m, l, args, null, k.scope); return; }
    var sb = this.subs(n); if (!sb) throw stop("PLS-00201: identifier '" + up(p.map(function (x) { return x.n || ''; }).filter(Boolean).join('.')) + "' must be declared"); this.call(n, sb, args, null, null);
  };
  R.outside = function (k) { for (var s = this.scope; s; s = s.parent) if (s === k.scope) return false; return true; };

  /* ---------- top level ---------- */
  R.top = function (s) {
    var db = this.db, act, undo = db.snapshot();
    if (s.k === 'plcreate') {
      if (s.sub) db.progs[s.name] = [s.sub]; else if (s.trig) db.trigs = db.trigs.filter(function (g) { return g.name !== s.name; }).concat([s.trig]); else if (s.def) db.types[s.name] = s.def;
      else if (s.body) { if (!db.pkgs[s.name]) ora(4067, 'package body does not exist'); db.pkgs[s.name].body = s.decls; db.pkgs[s.name].init = s.init; db.pkgs[s.name].scope = null; } else db.pkgs[s.name] = { decls: s.decls, body: null, scope: null, used: false };
      this.rec(s.line, 'made', s.kind + ' `' + s.name + '` is stored in the database. Nothing runs yet'); return null;
    }
    act = { title: s.k === 'plcall' ? 'EXEC' : 'Anonymous block', kind: '', scope: this.scope, cur: this.scope }; var sc = this.scope = act.scope = act.cur = { vars: {}, subs: {}, types: {}, parent: null }; this.acts.push(act); this.at = s.line;
    try { if (s.k === 'plcall') { try { this.callStmt(s.c); } catch (e) { throw this.mark(e, s.line); } } else this.block(s.b, true); if (s.b) this.rec(s.b.end, 'end', 'The block is finished'); }
    catch (e) {
      e = this.conv(e); if (e.sig === 'return') return null; db.restore(undo); this.open = [];
      this.rec(e.line || this.at, 'fail', e.fatal ? e.msg : 'Nobody handled the error, so the whole block fails and its changes are undone', { err: e.msg }); throw e;
    } finally { this.acts.pop(); this.scope = sc.parent || { vars: {}, subs: {}, types: {}, parent: null }; this.open = []; }
    return null;
  };

  /* Run a script and return its frames. {frames, out, error, tables} */
  function trace(db, src) {
    var pl = new PL(db), err = null, list, ps = null; pl.record = true;
    try { ps = new Parser(src, { ora: true }); list = ps.script(); } catch (e) {
      if (!(e instanceof E.SqlError)) throw e; var sy = /at or near "(.*?)"|at end/.exec(e.message); e = X.error(e);
      if (ps && ps.pl && sy) e.message = 'PLS-00103: Encountered the symbol "' + (sy[1] == null ? 'end-of-file' : up(sy[1])) + '"';
      pl.rec(1 + src.slice(0, e.pos || 0).split('\n').length - 1, 'fail', e.message, { err: e.message }); return { frames: pl.frames, out: [], error: e.message, tables: [] }; }
    for (var i = 0; i < list.length && !err; i++) {
      var s = list[i], L = src.slice(0, s.at).split('\n').length, f0 = pl.frames.length, o0 = pl.out.length; pl.at = L;
      try {
        if (/^pl/.test(s.k)) { pl.top(s); continue; }
        var r = db.exec(s); pl.trips++;
        if (r.type === 'select') pl.rec(L, 'query', 'The query returns ' + rows(r.rows.length), { res: { cols: r.cols, rows: r.rows.map(function (x) { return x.v; }) }, hit: hitOf(r.rows) });
        else { if (r.table) pl.touched[r.table] = 1; pl.rec(L, r.type === 'tx' ? 'tx' : 'dml', r.type === 'dml' ? rows(r.count) + ' ' + { INSERT: 'inserted', UPDATE: 'updated', DELETE: 'deleted', MERGE: 'merged' }[r.verb] + ' in `' + r.table + '`' : r.msg || { COMMIT: 'The changes are permanent', ROLLBACK: 'The uncommitted changes are undone', SAVEPOINT: 'A point to come back to is saved' }[r.verb], { hot: r.table }); }
      } catch (e) {
        var x = pl.conv(e);
        // a compile error is found before the block starts, so nothing in it ran
        if (/^PLS-|^ORA-0408/.test(x.msg)) { pl.frames.length = f0; pl.out.length = o0; pl.rec(x.line || L, 'fail', 'This does not compile, so none of it runs. ' + x.msg, { err: x.msg }); }
        if (!pl.frames.length || pl.frames[pl.frames.length - 1].kind !== 'fail') pl.rec(x.line || L, 'fail', x.msg, { err: x.msg }); err = x.msg; }
    }
    return { frames: pl.frames, out: pl.out, error: err, tables: Object.keys(pl.touched) };
  }
  return { trace: trace };
});
