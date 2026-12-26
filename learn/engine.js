/* ==========================================================================
   SQLTips.in - teaching SQL engine
   A small in-memory SQL interpreter that records LINEAGE: for every result
   row it knows which source rows produced it. The lesson stage uses that to
   animate any query, including ones the reader types.

   Dialect: PostgreSQL behaviour (NULL ordering, integer division, messages)
   plus common Oracle spellings (NVL, FETCH FIRST, MINUS, FROM dual).
   Checked against SQLite by _tools/learn/test.mjs.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SQLTipsEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function SqlError(message, pos) {
    this.name = 'SqlError';
    this.message = message;
    this.pos = pos == null ? null : pos;
  }
  SqlError.prototype = Object.create(Error.prototype);
  function fail(msg, pos) { throw new SqlError(msg, pos); }
  var X = {}; // filled in by learn/oracle.js: Oracle grammar, functions and PL/SQL. Used only when db.ora is set

  /* ---------- tokenizer ---------- */
  function tokenize(sql) {
    var out = [], i = 0, n = sql.length, m;
    while (i < n) {
      var c = sql[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '-' && sql[i + 1] === '-') { while (i < n && sql[i] !== '\n') i++; continue; }
      if (c === '/' && sql[i + 1] === '*') { var e = sql.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === "'") {
        var s = '', st = i; i++;
        for (;;) {
          if (i >= n) fail('unterminated quoted string', st);
          if (sql[i] === "'") { if (sql[i + 1] === "'") { s += "'"; i += 2; continue; } i++; break; }
          s += sql[i++];
        }
        out.push({ k: 'str', v: s, pos: st }); continue;
      }
      if (c === '"') {
        var q = sql.indexOf('"', i + 1); if (q < 0) fail('unterminated quoted identifier', i);
        out.push({ k: 'qid', v: sql.slice(i + 1, q), pos: i }); i = q + 1; continue;
      }
      if ((m = /^(\d+(\.\d+)?|\.\d+)/.exec(sql.slice(i, i + 40)))) {
        out.push({ k: 'num', v: parseFloat(m[0]), int: m[0].indexOf('.') < 0, pos: i }); i += m[0].length; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        var j = i; while (j < n && /[A-Za-z0-9_$]/.test(sql[j])) j++;
        var w = sql.slice(i, j);
        out.push({ k: 'id', v: w.toLowerCase(), u: w.toUpperCase(), pos: i }); i = j; continue;
      }
      var two = sql.substr(i, 2);
      if (['<=', '>=', '<>', '!=', '||', '::', ':=', '=>', '..', '<<', '>>'].indexOf(two) >= 0) { out.push({ k: 'op', v: two === '!=' ? '<>' : two, pos: i }); i += 2; continue; }
      if ('+-*/%(),.;=<>:'.indexOf(c) >= 0) { out.push({ k: 'op', v: c, pos: i }); i++; continue; }
      fail('syntax error at or near "' + c + '"', i);
    }
    out.push({ k: 'end', v: '', pos: n });
    return out;
  }

  /* ---------- parser ---------- */
  var RESERVED = {};
  ('SELECT FROM WHERE GROUP HAVING ORDER LIMIT OFFSET FETCH UNION INTERSECT EXCEPT MINUS JOIN INNER LEFT RIGHT FULL CROSS ' +
   'OUTER ON USING AND OR NOT IN IS LIKE ILIKE BETWEEN CASE WHEN THEN ELSE END AS DISTINCT WITH NULL SET VALUES INTO ' +
   'EXISTS BY ASC DESC NATURAL RETURNING').split(' ').forEach(function (k) { RESERVED[k] = 1; });
  var AGG = { COUNT: 1, SUM: 1, AVG: 1, MIN: 1, MAX: 1, STRING_AGG: 1, LISTAGG: 1 };
  var WINONLY = { ROW_NUMBER: 1, RANK: 1, DENSE_RANK: 1, NTILE: 1, LAG: 1, LEAD: 1, FIRST_VALUE: 1, LAST_VALUE: 1 };

  function Parser(sql, opt) { this.t = tokenize(sql); this.i = 0; this.src = sql; this.ora = !!(opt && opt.ora); this.pl = !!(opt && opt.pl); }
  var P = Parser.prototype;
  P.peek = function (o) { return this.t[Math.min(this.i + (o || 0), this.t.length - 1)]; };
  P.isKw = function (kw, o) { var t = this.peek(o); return t.k === 'id' && t.u === kw; };
  P.isOp = function (op, o) { var t = this.peek(o); return t.k === 'op' && t.v === op; };
  P.kw = function (kw) { if (this.isKw(kw)) { this.i++; return true; } return false; };
  P.op = function (op) { if (this.isOp(op)) { this.i++; return true; } return false; };
  P.bad = function () {
    var t = this.peek();
    if (t.k === 'end') fail('syntax error at end of input', t.pos);
    fail('syntax error at or near "' + (t.k === 'id' ? t.u : t.v) + '"', t.pos);
  };
  P.res = function (u) { return RESERVED[u] || (this.ora && X.reserved[u]); };
  P.needKw = function (kw) { if (!this.kw(kw)) this.bad(); };
  P.needOp = function (op) { if (!this.op(op)) this.bad(); };
  P.name = function () {
    var t = this.peek();
    if (t.k === 'qid' || (t.k === 'id' && !this.res(t.u))) { this.i++; return t.v; }
    this.bad();
  };
  P.int = function () { var t = this.peek(); if (t.k !== 'num') this.bad(); this.i++; return t.v; };

  P.script = function () {
    var out = [];
    while (this.peek().k !== 'end') {
      if (this.op(';') || (this.ora && this.op('/'))) continue;
      var at = this.peek().pos, st = this.statement(); st.at = at; out.push(st);
      if (this.peek().k !== 'end') this.needOp(';');
    }
    if (!out.length) fail('Write a query first, then run it.', 0);
    return out;
  };
  P.statement = function () {
    if (this.ora) { var x = X.statement(this); if (x) return x; }
    if (this.isKw('INSERT')) return this.insert();
    if (this.isKw('UPDATE')) return this.update();
    if (this.isKw('DELETE')) return this.del();
    if (this.kw('BEGIN')) { this.kw('TRANSACTION'); return { k: 'begin' }; }
    if (this.kw('START')) { this.needKw('TRANSACTION'); return { k: 'begin' }; }
    if (this.kw('COMMIT')) return { k: 'commit' };
    if (this.kw('SAVEPOINT')) return { k: 'savepoint', name: this.name() };
    if (this.kw('ROLLBACK')) { if (this.kw('TO')) { this.kw('SAVEPOINT'); return { k: 'rollback', to: this.name() }; } return { k: 'rollback' }; }
    if (this.isKw('SELECT') || this.isKw('WITH') || this.isOp('(')) return this.select();
    if (['CREATE', 'DROP', 'ALTER', 'TRUNCATE', 'MERGE', 'GRANT'].indexOf(this.peek().u) >= 0) fail(this.peek().u + ' is not available in this practice database. Use SELECT, INSERT, UPDATE or DELETE.', this.peek().pos);
    this.bad();
  };
  P.select = function () {
    var q = { k: 'select', ctes: null, recursive: false, order: null, limit: null, offset: 0 };
    if (this.kw('WITH')) {
      q.recursive = this.kw('RECURSIVE'); q.ctes = [];
      do {
        var c = { name: this.name(), cols: null };
        if (this.op('(')) { c.cols = [this.name()]; while (this.op(',')) c.cols.push(this.name()); this.needOp(')'); }
        this.needKw('AS'); this.needOp('('); c.q = this.select(); this.needOp(')');
        q.ctes.push(c);
      } while (this.op(','));
    }
    q.body = this.setExpr();
    if (this.kw('ORDER')) { var sib = this.ora && this.kw('SIBLINGS'); this.needKw('BY'); if (sib) q.body.sib = this.orderList(); else q.order = this.orderList(); }
    for (;;) {
      if (!this.ora && this.kw('LIMIT')) { if (!this.kw('ALL')) q.limit = this.int(); }
      else if (this.kw('OFFSET')) { q.offset = this.int(); this.kw('ROWS') || this.kw('ROW'); }
      else if (this.kw('FETCH')) {
        this.kw('FIRST') || this.needKw('NEXT');
        q.limit = this.peek().k === 'num' ? this.int() : 1; if (this.ora && this.kw('PERCENT')) q.pct = true;
        this.kw('ROWS') || this.needKw('ROW');
        if (this.kw('WITH')) { this.needKw('TIES'); q.ties = true; } else this.needKw('ONLY');
      } else break;
    }
    if (this.ora) X.forUpdate(this, q);
    return q;
  };
  P.setExpr = function () {
    var l = this.setTerm();
    while (this.isKw('UNION') || this.isKw('EXCEPT') || this.isKw('MINUS')) {
      var op = this.peek().u; this.i++; if (op === 'MINUS') op = 'EXCEPT';
      var all = this.kw('ALL'); this.kw('DISTINCT');
      l = { k: 'set', op: op, all: all, l: l, r: this.setTerm() };
    }
    return l;
  };
  P.setTerm = function () {
    var l = this.core();
    while (this.kw('INTERSECT')) { var all = this.kw('ALL'); l = { k: 'set', op: 'INTERSECT', all: all, l: l, r: this.core() }; }
    return l;
  };
  P.core = function () {
    if (this.op('(')) { var q = this.select(); this.needOp(')'); return q; }
    this.needKw('SELECT');
    var c = { k: 'core', distinct: false, items: [], from: null, where: null, group: null, having: null };
    if (this.kw('DISTINCT')) c.distinct = true; else this.kw('ALL');
    do { c.items.push(this.item()); } while (this.op(','));
    if (this.pl) X.into(this, c);
    if (this.kw('FROM')) {
      c.from = this.tableRef();
      while (this.op(',')) c.from = { k: 'join', type: 'CROSS', l: c.from, r: this.tableRef() };
    }
    if (this.kw('WHERE')) c.where = this.expr();
    if (this.ora) X.connectBy(this, c);
    if (this.kw('GROUP')) { this.needKw('BY'); if (this.ora) X.groupBy(this, c); else c.group = [this.expr()]; if (!this.ora) while (this.op(',')) c.group.push(this.expr()); }
    if (this.kw('HAVING')) c.having = this.expr();
    return c;
  };
  P.item = function () {
    if (this.op('*')) return { star: true };
    var t = this.peek();
    if ((t.k === 'id' || t.k === 'qid') && this.isOp('.', 1) && this.isOp('*', 2)) { this.i += 3; return { star: true, of: t.v }; }
    if (t.k === 'id' && t.u === 'FROM') fail('syntax error at or near "FROM": list at least one column after SELECT', t.pos);
    var e = this.expr(), alias = null;
    if (this.kw('AS')) alias = this.anyName();
    else { var a = this.peek(); if (a.k === 'qid' || (a.k === 'id' && !this.res(a.u))) { alias = a.v; this.i++; } }
    return { e: e, alias: alias };
  };
  P.anyName = function () { var t = this.peek(); if (t.k !== 'id' && t.k !== 'qid') this.bad(); this.i++; return t.v; };
  P.tableRef = function () {
    var l = this.tablePrimary();
    for (;;) {
      var type = null;
      if (this.kw('CROSS')) { this.needKw('JOIN'); type = 'CROSS'; }
      else if (this.kw('INNER')) { this.needKw('JOIN'); type = 'INNER'; }
      else if (this.isKw('LEFT') || this.isKw('RIGHT') || this.isKw('FULL')) { type = this.peek().u; this.i++; this.kw('OUTER'); this.needKw('JOIN'); }
      else if (this.kw('JOIN')) type = 'INNER';
      else return l;
      var j = { k: 'join', type: type, l: l, r: this.tablePrimary() };
      if (type !== 'CROSS') {
        if (this.kw('ON')) j.on = this.expr();
        else if (this.kw('USING')) { this.needOp('('); j.using = [this.name()]; while (this.op(',')) j.using.push(this.name()); this.needOp(')'); }
        else this.bad();
      }
      l = j;
    }
  };
  P.tablePrimary = function () {
    var r = this.ora ? X.tableRef(this) : null;
    if (r) { /* JSON_TABLE(...) or TABLE(...) */ }
    else if (this.op('(')) {
      if (this.isKw('SELECT') || this.isKw('WITH')) { r = { k: 'sub', q: this.select() }; this.needOp(')'); }
      else { r = this.tableRef(); this.needOp(')'); return r; }
    } else { var p = this.peek().pos; r = { k: 'table', name: this.name(), pos: p }; }
    if (this.ora) r = X.tableSuffix(this, r);
    var as = this.kw('AS'), t = this.peek();
    if (as || t.k === 'qid' || (t.k === 'id' && !this.res(t.u))) r.alias = this.name();
    return r;
  };
  P.orderList = function () {
    var out = [];
    do {
      var o = { e: this.expr(), desc: false, nulls: null };
      if (this.kw('DESC')) o.desc = true; else this.kw('ASC');
      if (this.kw('NULLS')) { if (this.kw('FIRST')) o.nulls = 'first'; else { this.needKw('LAST'); o.nulls = 'last'; } }
      out.push(o);
    } while (this.op(','));
    return out;
  };

  P.expr = function () { var l = this.and(); while (this.kw('OR')) l = { k: 'or', l: l, r: this.and() }; return l; };
  P.and = function () { var l = this.not(); while (this.kw('AND')) l = { k: 'and', l: l, r: this.not() }; return l; };
  P.not = function () { if (this.kw('NOT')) return { k: 'not', e: this.not() }; return this.cmp(); };
  P.cmp = function () {
    var l = this.concat();
    for (;;) {
      var t = this.peek();
      if (t.k === 'op' && ['=', '<>', '<', '>', '<=', '>='].indexOf(t.v) >= 0) { this.i++; l = { k: 'cmp', op: t.v, l: l, r: this.concat() }; continue; }
      if (this.kw('IS')) { var nn = this.kw('NOT'); this.needKw('NULL'); l = { k: 'isnull', e: l, not: nn }; continue; }
      var neg = false;
      if (this.isKw('NOT') && ['IN', 'LIKE', 'ILIKE', 'BETWEEN'].indexOf(this.peek(1).u) >= 0) { neg = true; this.i++; }
      if (this.kw('IN')) {
        this.needOp('(');
        if (this.isKw('SELECT') || this.isKw('WITH')) l = { k: 'in', e: l, q: this.select(), not: neg };
        else { var list = [this.expr()]; while (this.op(',')) list.push(this.expr()); l = { k: 'in', e: l, list: list, not: neg }; }
        this.needOp(')'); continue;
      }
      if (this.isKw('LIKE') || this.isKw('ILIKE')) { var ci = this.peek().u === 'ILIKE'; this.i++; l = { k: 'like', e: l, p: this.concat(), ci: ci, not: neg }; continue; }
      if (this.kw('BETWEEN')) { var a = this.concat(); this.needKw('AND'); l = { k: 'between', e: l, a: a, b: this.concat(), not: neg }; continue; }
      return l;
    }
  };
  P.concat = function () { var l = this.add(); while (this.op('||')) l = { k: 'concat', l: l, r: this.add() }; return l; };
  P.add = function () { var l = this.mul(); for (;;) { if (this.op('+')) l = { k: 'math', op: '+', l: l, r: this.mul() }; else if (this.op('-')) l = { k: 'math', op: '-', l: l, r: this.mul() }; else return l; } };
  P.mul = function () { var l = this.unary(); for (;;) { var t = this.peek(); if (t.k === 'op' && (t.v === '*' || t.v === '/' || (t.v === '%' && !this.ora))) { this.i++; l = { k: 'math', op: t.v, l: l, r: this.unary() }; } else return l; } };
  P.unary = function () {
    if (this.op('-')) return { k: 'neg', e: this.unary() };
    this.op('+');
    var e = this.primary();
    while (this.op('::')) e = { k: 'cast', e: e, type: this.type() };
    return e;
  };
  P.type = function () {
    var t = this.anyName().toUpperCase();
    if (this.op('(')) { this.int(); if (this.op(',')) this.int(); this.needOp(')'); }
    return t;
  };
  P.primary = function () {
    var t = this.peek();
    if (this.ora) { var x = X.primary(this); if (x) return x; }
    if (t.k === 'num') { this.i++; return { k: 'lit', v: t.v, int: t.int }; }
    if (t.k === 'str') { this.i++; return { k: 'lit', v: t.v }; }
    if (this.op('(')) {
      var r;
      if (this.isKw('SELECT') || this.isKw('WITH')) r = { k: 'scalar', q: this.select() };
      else r = this.expr();
      this.needOp(')'); return r;
    }
    if (t.k === 'id') {
      if (this.kw('NULL')) return { k: 'lit', v: null };
      if (this.kw('TRUE')) return { k: 'lit', v: true };
      if (this.kw('FALSE')) return { k: 'lit', v: false };
      if (t.u === 'DATE' && this.peek(1).k === 'str') { this.i += 2; return { k: 'lit', v: this.peek(-1).v }; }
      if (this.kw('CASE')) {
        var c = { k: 'case', base: null, whens: [], els: null };
        if (!this.isKw('WHEN')) c.base = this.expr();
        while (this.kw('WHEN')) { var w = this.expr(); this.needKw('THEN'); c.whens.push({ w: w, t: this.expr() }); }
        if (!c.whens.length) this.bad();
        if (this.kw('ELSE')) c.els = this.expr();
        this.needKw('END'); return c;
      }
      if (this.kw('EXISTS')) { this.needOp('('); var q = this.select(); this.needOp(')'); return { k: 'exists', q: q }; }
      if (t.u === 'CAST' && this.isOp('(', 1)) { this.i += 2; var e = this.expr(); this.needKw('AS'); var ty = this.type(); this.needOp(')'); return { k: 'cast', e: e, type: ty }; }
      if (t.u === 'EXTRACT' && this.isOp('(', 1)) { this.i += 2; var f = this.anyName(); this.needKw('FROM'); var d = this.expr(); this.needOp(')'); return { k: 'fn', name: 'EXTRACT', args: [{ k: 'lit', v: f }, d] }; }
      if (this.isOp('(', 1) && (!this.res(t.u) || t.u === 'LEFT' || t.u === 'RIGHT')) return this.func();
    }
    if (t.k === 'qid' || (t.k === 'id' && !this.res(t.u))) {
      this.i++;
      if (this.isOp('.')) { this.i++; return { k: 'col', q: null, t: t.v, name: this.anyName(), pos: t.pos }; }
      return { k: 'col', t: null, name: t.v, pos: t.pos };
    }
    this.bad();
  };
  P.func = function () {
    var t = this.peek(), f = { k: 'fn', name: t.u, args: [], pos: t.pos }; this.i += 2;
    if (this.op('*')) f.star = true;
    else if (!this.isOp(')')) {
      if (this.kw('DISTINCT')) f.distinct = true;
      f.args.push(this.arg()); while (this.op(',')) f.args.push(this.arg());
      if (this.kw('ORDER')) { this.needKw('BY'); f.order = this.orderList(); }
    }
    this.needOp(')');
    if (this.kw('WITHIN')) { this.needKw('GROUP'); this.needOp('('); this.needKw('ORDER'); this.needKw('BY'); f.order = this.orderList(); this.needOp(')'); }
    if (this.kw('FILTER')) { this.needOp('('); this.needKw('WHERE'); f.filter = this.expr(); this.needOp(')'); }
    if (this.kw('OVER')) {
      this.needOp('('); f.over = { part: [], order: null, frame: null };
      if (this.kw('PARTITION')) { this.needKw('BY'); f.over.part.push(this.expr()); while (this.op(',')) f.over.part.push(this.expr()); }
      if (this.kw('ORDER')) { this.needKw('BY'); f.over.order = this.orderList(); }
      if (this.isKw('ROWS') || this.isKw('RANGE')) {
        var fr = { mode: this.peek().u }; this.i++;
        if (this.kw('BETWEEN')) { fr.a = this.bound(); this.needKw('AND'); fr.b = this.bound(); }
        else { fr.a = this.bound(); fr.b = { t: 'cur' }; }
        if (fr.mode === 'RANGE' && (fr.a.t === 'off' || fr.b.t === 'off')) fail('RANGE with an offset is not supported here. Use ROWS.', t.pos);
        f.over.frame = fr;
      }
      this.needOp(')');
    }
    if (WINONLY[f.name] && !f.over) fail('window function ' + f.name.toLowerCase() + ' requires an OVER clause', t.pos);
    return f;
  };
  P.arg = function () { if (this.ora && this.isOp('=>', 1)) { var n = this.anyName(); this.i++; return { k: 'x', x: 'named', name: n, e: this.expr() }; } return this.expr(); };
  P.bound = function () {
    if (this.kw('UNBOUNDED')) { if (this.kw('PRECEDING')) return { t: 'start' }; this.needKw('FOLLOWING'); return { t: 'endb' }; }
    if (this.kw('CURRENT')) { this.needKw('ROW'); return { t: 'cur' }; }
    var n = this.int(); if (this.kw('PRECEDING')) return { t: 'off', n: -n }; this.needKw('FOLLOWING'); return { t: 'off', n: n };
  };
  P.insert = function () {
    this.i++; this.needKw('INTO');
    var s = { k: 'insert', table: this.name(), cols: null };
    if (this.isOp('(') && !this.isKw('SELECT', 1)) { this.i++; s.cols = [this.name()]; while (this.op(',')) s.cols.push(this.name()); this.needOp(')'); }
    if (this.kw('VALUES')) {
      s.values = [];
      do { this.needOp('('); var r = [this.expr()]; while (this.op(',')) r.push(this.expr()); this.needOp(')'); s.values.push(r); } while (this.op(','));
    } else s.q = this.select();
    if (this.kw('ON')) {
      this.needKw('CONFLICT'); s.conflict = { col: null };
      if (this.op('(')) { s.conflict.col = this.name(); this.needOp(')'); }
      this.needKw('DO');
      if (this.kw('NOTHING')) s.conflict.set = null;
      else { this.needKw('UPDATE'); this.needKw('SET'); s.conflict.set = this.setList(); }
    }
    if (this.ora) X.returning(this, s);
    return s;
  };
  P.setList = function () { var out = []; do { var c = this.name(); if (this.ora && this.op('.')) c = this.anyName(); this.needOp('='); out.push({ col: c, e: this.expr() }); } while (this.op(',')); return out; };
  P.update = function () {
    this.i++; var s = { k: 'update', table: this.name() };
    if (!this.isKw('SET')) { this.kw('AS'); s.alias = this.name(); }
    this.needKw('SET'); s.set = this.setList(); this.dmlWhere(s); return s;
  };
  P.del = function () { this.i++; if (!this.kw('FROM') && !this.ora) this.bad(); var s = { k: 'delete', table: this.name() }; if (!this.isKw('WHERE') && this.peek().k === 'id' && !this.res(this.peek().u)) s.alias = this.name(); this.dmlWhere(s); return s; };
  P.dmlWhere = function (s) { if (this.kw('WHERE')) { if (this.ora && this.isKw('CURRENT') && this.isKw('OF', 1)) { this.i += 2; s.current = this.name(); } else s.where = this.expr(); } if (this.ora) X.returning(this, s); };

  /* ---------- helpers ---------- */
  function children(node, fn) { // direct child expressions; never enters subqueries
    if (!node || typeof node !== 'object') return;
    Object.keys(node).forEach(function (key) {
      if (key === 'q' && typeof node[key] === 'object') return;
      var v = node[key];
      if (Array.isArray(v)) v.forEach(function (x) { if (x && typeof x === 'object') fn(x); });
      else if (v && typeof v === 'object') fn(v);
    });
  }
  function some(node, test) {
    if (!node) return false;
    if (node.k && test(node)) return true;
    var hit = false; children(node, function (c) { if (!hit && some(c, test)) hit = true; }); return hit;
  }
  function isAgg(n) { return n.k === 'fn' && AGG[n.name] && !n.over; }
  function isWin(n) { return n.k === 'fn' && !!n.over; }
  function collect(node, test, out) { if (!node) return; if (node.k && test(node)) { out.push(node); return; } children(node, function (c) { collect(c, test, out); }); }
  function sig(node) { return JSON.stringify(node, function (k, v) { return k === 'pos' ? undefined : v; }); }
  function merge(a, b) { var o = a.slice(); b.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function keyOf(v) { return JSON.stringify(v); }
  var ISO = /^\d{4}-\d{2}-\d{2}/;

  function cmpVals(a, b) {
    if (typeof a === 'number' && typeof b === 'string') { var nb = Number(b); if (isNaN(nb) || b === '') fail('invalid input syntax for type integer: "' + b + '"'); b = nb; }
    else if (typeof b === 'number' && typeof a === 'string') { var na = Number(a); if (isNaN(na) || a === '') fail('invalid input syntax for type integer: "' + a + '"'); a = na; }
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function sortCmp(keys, a, b) {
    for (var i = 0; i < keys.length; i++) {
      var x = a[i], y = b[i], o = keys[i];
      if (x === null || y === null) {
        if (x === y) continue;
        var nullsFirst = o.nulls ? o.nulls === 'first' : o.desc;
        return (x === null) === nullsFirst ? -1 : 1;
      }
      var c = cmpVals(x, y); if (c) return o.desc ? -c : c;
    }
    return 0;
  }
  function truth(v) { if (v === null) return null; if (typeof v === 'boolean') return v; fail('argument of WHERE must be type boolean, not type ' + (typeof v === 'number' ? 'integer' : 'text')); }
  function num(v) { if (typeof v === 'number') return v; if (typeof v === 'boolean') return v ? 1 : 0; var n = Number(v); if (isNaN(n) || v === '') fail('invalid input syntax for type numeric: "' + v + '"'); return n; }
  function clean(n) { return Math.round(n * 1e10) / 1e10; }

  /* ---------- evaluation ---------- */
  function isOra(ctx) { return ctx.env && ctx.env.db && ctx.env.db.ora; }
  function resolve(ctx, node) {
    var tableSeen = false;
    for (var c = ctx; c; c = c.parent) {
      if (!c.src) continue;
      var hits = [];
      for (var s = 0; s < c.src.length; s++) {
        if (node.t && c.src[s].alias !== node.t) continue;
        if (node.t) tableSeen = true;
        for (var i = 0; i < c.src[s].cols.length; i++) if (c.src[s].cols[i].name === node.name) hits.push({ ctx: c, s: s, c: i, col: c.src[s].cols[i] });
      }
      if (hits.length > 1) {
        if (c.using && c.using.indexOf(node.name) >= 0) { hits[0].alt = hits[1]; return hits[0]; }
        fail('column reference "' + node.name + '" is ambiguous. Say which table it comes from, like ' + c.src[hits[0].s].alias + '.' + node.name, node.pos);
      }
      if (hits.length) return hits[0];
    }
    if (isOra(ctx)) { var h = X.host(ctx.env.db, node, ctx); if (h) return { host: h, col: { type: typeof h.v === 'number' ? 'num' : null }, ctx: null }; }
    if (node.t && !tableSeen) fail('missing FROM-clause entry for table "' + node.t + '"', node.pos);
    fail('column ' + (node.t ? node.t + '.' + node.name : '"' + node.name + '"') + ' does not exist', node.pos);
  }
  function isInt(node, ctx) {
    if (!node) return false;
    switch (node.k) {
      case 'lit': return !!node.int;
      case 'neg': return isInt(node.e, ctx);
      case 'math': return isInt(node.l, ctx) && isInt(node.r, ctx);
      case 'col': return resolve(ctx, node).col.type === 'int';
      case 'cast': return /INT/.test(node.type);
      case 'case': return node.whens.every(function (w) { return isInt(w.t, ctx); }) && (!node.els || isInt(node.els, ctx));
      case 'fn':
        if (node.name === 'COUNT' || node.name === 'LENGTH' || node.name === 'ROW_NUMBER' || node.name === 'RANK' || node.name === 'DENSE_RANK' || node.name === 'NTILE' || node.name === 'EXTRACT') return true;
        if (['SUM', 'MIN', 'MAX', 'COALESCE', 'NVL', 'NULLIF', 'ABS', 'LAG', 'LEAD', 'FIRST_VALUE', 'LAST_VALUE', 'MOD'].indexOf(node.name) >= 0) return isInt(node.args[0], ctx);
        return false;
    }
    return false;
  }
  function sub(ctx, over) { return Object.assign({}, ctx, over); }

  function ev(node, ctx) {
    if (ctx.nul && ctx.nul[sig(node)]) return null; // column rolled up by ROLLUP, CUBE or GROUPING SETS
    switch (node.k) {
      case 'lit': return node.v === '' && isOra(ctx) ? null : node.v;
      case 'col': {
        var r = resolve(ctx, node); if (r.host) return r.host.v; var row = r.ctx.tup && r.ctx.tup.r[r.s], v = row ? row[r.c] : null;
        if (v === null && r.alt) { row = r.ctx.tup.r[r.alt.s]; v = row ? row[r.alt.c] : null; }
        return v === undefined ? null : v;
      }
      case 'and': { var a = truth(ev(node.l, ctx)); if (a === false) return false; var b = truth(ev(node.r, ctx)); if (b === false) return false; return a === null || b === null ? null : true; }
      case 'or': { var c = truth(ev(node.l, ctx)); if (c === true) return true; var d = truth(ev(node.r, ctx)); if (d === true) return true; return c === null || d === null ? null : false; }
      case 'not': { var n = truth(ev(node.e, ctx)); return n === null ? null : !n; }
      case 'cmp': {
        var x = ev(node.l, ctx), y = ev(node.r, ctx); if (x === null || y === null) return null;
        var q = cmpVals(x, y);
        return node.op === '=' ? q === 0 : node.op === '<>' ? q !== 0 : node.op === '<' ? q < 0 : node.op === '>' ? q > 0 : node.op === '<=' ? q <= 0 : q >= 0;
      }
      case 'isnull': return (ev(node.e, ctx) === null) !== node.not;
      case 'between': {
        var bv = ev(node.e, ctx), lo = ev(node.a, ctx), hi = ev(node.b, ctx); if (bv === null || lo === null || hi === null) return null;
        return (cmpVals(bv, lo) >= 0 && cmpVals(bv, hi) <= 0) !== node.not;
      }
      case 'like': {
        var s = ev(node.e, ctx), p = ev(node.p, ctx); if (s === null || p === null) return null;
        var re = new RegExp('^' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '[\\s\\S]') + '$', node.ci ? 'i' : '');
        return re.test(String(s)) !== node.not;
      }
      case 'in': {
        var iv = ev(node.e, ctx), vals;
        if (node.q) { var sr = execSelect(node.q, ctx.env, ctx); if (sr.cols.length !== 1) fail('subquery has too many columns'); vals = sr.rows.map(function (z) { return z.v[0]; }); }
        else vals = node.list.map(function (z) { return ev(z, ctx); });
        if (!vals.length) return node.not;
        if (iv === null) return null;
        var sawNull = false;
        for (var i = 0; i < vals.length; i++) { if (vals[i] === null) sawNull = true; else if (cmpVals(iv, vals[i]) === 0) return !node.not; }
        return sawNull ? null : node.not;
      }
      case 'exists': return execSelect(node.q, ctx.env, ctx).rows.length > 0;
      case 'scalar': {
        var res = execSelect(node.q, ctx.env, ctx);
        if (res.cols.length !== 1) fail('subquery must return only one column');
        if (res.rows.length > 1) fail('more than one row returned by a subquery used as an expression');
        return res.rows.length ? res.rows[0].v[0] : null;
      }
      case 'neg': { var g = ev(node.e, ctx); return g === null ? null : -num(g); }
      case 'concat': { var l = ev(node.l, ctx), m = ev(node.r, ctx); if (isOra(ctx)) return (X.str(l) + X.str(m)) || null; return l === null || m === null ? null : String(l) + String(m); }
      case 'math': {
        var e = ev(node.l, ctx), f = ev(node.r, ctx); if (e === null || f === null) return null;
        if (typeof e === 'string' && ISO.test(e)) {
          if (typeof f === 'string' && ISO.test(f) && node.op === '-') return Math.round((Date.parse(e.slice(0, 10)) - Date.parse(f.slice(0, 10))) / 864e5);
          if (typeof f === 'number') return new Date(Date.parse(e.slice(0, 10)) + (node.op === '-' ? -f : f) * 864e5).toISOString().slice(0, 10);
        }
        e = num(e); f = num(f);
        if (node.op === '+') return clean(e + f); if (node.op === '-') return clean(e - f); if (node.op === '*') return clean(e * f);
        if (f === 0) fail('division by zero');
        if (node.op === '%') return e % f;
        return !isOra(ctx) && isInt(node.l, ctx) && isInt(node.r, ctx) ? Math.trunc(e / f) : e / f;
      }
      case 'case': {
        var base = node.base ? ev(node.base, ctx) : null;
        for (var w = 0; w < node.whens.length; w++) {
          var t = ev(node.whens[w].w, ctx);
          if (node.base ? (t !== null && base !== null && cmpVals(base, t) === 0) : truth(t) === true) return ev(node.whens[w].t, ctx);
        }
        return node.els ? ev(node.els, ctx) : null;
      }
      case 'cast': {
        var cv = ev(node.e, ctx); if (cv === null) return null;
        if (/INT/.test(node.type)) return Math.round(num(cv));
        if (/NUM|DEC|FLOAT|REAL|DOUBLE/.test(node.type)) return num(cv);
        if (/CHAR|TEXT/.test(node.type)) return String(cv);
        if (/DATE/.test(node.type)) return String(cv).slice(0, 10);
        return cv;
      }
      case 'fn':
        if (node.over) { if (!ctx.win) fail('window functions are not allowed here. Wrap the query and filter outside it', node.pos); return ctx.win.get(node); }
        if (AGG[node.name]) { if (!ctx.group) fail('aggregate functions are not allowed here', node.pos); return aggregate(node, ctx.group, ctx); }
        return scalarFn(node, ctx);
    }
    if (isOra(ctx)) return X.ev(node, ctx);
    fail('unsupported expression');
  }

  function aggregate(node, tuples, ctx) {
    if (node.star) { if (node.name !== 'COUNT') fail(node.name.toLowerCase() + '(*) does not exist', node.pos); return node.filter ? tuples.filter(function (t) { return ev(node.filter, sub(ctx, { tup: t, group: null })) === true; }).length : tuples.length; }
    if (!node.args.length) fail(node.name.toLowerCase() + '() needs an argument', node.pos);
    var rows = [];
    tuples.forEach(function (t) {
      var c = sub(ctx, { tup: t, group: t.group || null, win: null, nul: null });
      if (node.filter && ev(node.filter, c) !== true) return;
      var v = ev(node.args[0], c);
      if (v !== null) rows.push({ v: v, k: node.order ? node.order.map(function (o) { return ev(o.e, c); }) : null });
    });
    if (node.order) rows.sort(function (a, b) { return sortCmp(node.order, a.k, b.k); });
    var vals = rows.map(function (r) { return r.v; });
    if (node.distinct) vals = vals.filter(function (v, i) { return vals.indexOf(v) === i; });
    if (node.name === 'COUNT') return vals.length;
    if (!vals.length) return null;
    switch (node.name) {
      case 'SUM': return clean(vals.reduce(function (a, b) { return a + num(b); }, 0));
      case 'AVG': return vals.reduce(function (a, b) { return a + num(b); }, 0) / vals.length;
      case 'MIN': return vals.reduce(function (a, b) { return cmpVals(b, a) < 0 ? b : a; });
      case 'MAX': return vals.reduce(function (a, b) { return cmpVals(b, a) > 0 ? b : a; });
      default: { var sep = node.args[1] ? ev(node.args[1], ctx) : ''; return vals.join(sep === null ? '' : sep); }
    }
  }

  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function scalarFn(node, ctx) {
    var ora = isOra(ctx), u = ora && X.user(node, ctx); if (u) return u.v;
    var a = node.args.map(function (x) { return ev(x, ctx); }), n = node.name;
    if (ora) { u = X.fn(node, ctx, a); if (u !== undefined) return u; }
    function need(min, max) { if (a.length < min || a.length > max) fail('wrong number of arguments for ' + n.toLowerCase() + '()', node.pos); }
    if (n === 'COALESCE') { for (var i = 0; i < a.length; i++) if (a[i] !== null) return a[i]; return null; }
    if (n === 'NVL') { need(2, 2); return a[0] === null ? a[1] : a[0]; }
    if (n === 'NULLIF') { need(2, 2); return a[0] !== null && a[1] !== null && cmpVals(a[0], a[1]) === 0 ? null : a[0]; }
    if (n === 'CONCAT') return a.map(function (x) { return x === null ? '' : x; }).join('');
    if (n === 'GREATEST' || n === 'LEAST') { var nn = a.filter(function (x) { return x !== null; }); return nn.length ? nn.reduce(function (p, c) { return (cmpVals(c, p) > 0) === (n === 'GREATEST') ? c : p; }) : null; }
    var known = { UPPER: 1, LOWER: 1, INITCAP: 1, LENGTH: 1, TRIM: 1, ROUND: 1, ABS: 1, FLOOR: 1, CEIL: 1, MOD: 1, SUBSTR: 1, SUBSTRING: 1, REPLACE: 1, LEFT: 1, RIGHT: 1, EXTRACT: 1, DATE_TRUNC: 1, TO_CHAR: 1 };
    if (!known[n]) fail('function ' + n.toLowerCase() + '() does not exist in this practice database', node.pos);
    need(1, 3);
    if (a.some(function (x) { return x === null; })) return null;
    var s = String(a[0]);
    switch (n) {
      case 'UPPER': return s.toUpperCase();
      case 'LOWER': return s.toLowerCase();
      case 'INITCAP': return s.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
      case 'LENGTH': return s.length;
      case 'TRIM': return s.trim();
      case 'ABS': return Math.abs(num(a[0]));
      case 'FLOOR': return Math.floor(num(a[0]));
      case 'CEIL': return Math.ceil(num(a[0]));
      case 'MOD': need(2, 2); return num(a[0]) % num(a[1]);
      case 'ROUND': { var f = Math.pow(10, a[1] || 0), z = num(a[0]) * f; return Math.sign(z) * Math.round(Math.abs(z) + 1e-9) / f; }
      case 'SUBSTR': case 'SUBSTRING': need(2, 3); return a.length > 2 ? s.substr(a[1] - 1, a[2]) : s.substr(a[1] - 1);
      case 'REPLACE': need(3, 3); return s.split(a[1]).join(a[2]);
      case 'LEFT': need(2, 2); return s.slice(0, a[1]);
      case 'RIGHT': need(2, 2); return a[1] ? s.slice(-a[1]) : '';
      case 'EXTRACT': {
        var u = s.toUpperCase(), d = String(a[1]);
        if (!ISO.test(d)) fail('invalid input syntax for type date: "' + d + '"');
        if (u === 'YEAR') return +d.slice(0, 4); if (u === 'MONTH') return +d.slice(5, 7); if (u === 'DAY') return +d.slice(8, 10);
        fail('EXTRACT supports YEAR, MONTH and DAY here');
      }
      case 'DATE_TRUNC': {
        need(2, 2); var dt = String(a[1]); if (!ISO.test(dt)) fail('invalid input syntax for type date: "' + dt + '"');
        if (s === 'month') return dt.slice(0, 7) + '-01'; if (s === 'year') return dt.slice(0, 4) + '-01-01'; if (s === 'day') return dt.slice(0, 10);
        fail("DATE_TRUNC supports 'day', 'month' and 'year' here");
      }
      case 'TO_CHAR': need(2, 2); if (!ISO.test(s)) return s;
        return String(a[1]).replace(/YYYY|MM|DD|Mon/g, function (p) { return p === 'YYYY' ? s.slice(0, 4) : p === 'MM' ? s.slice(5, 7) : p === 'DD' ? s.slice(8, 10) : MON[+s.slice(5, 7) - 1]; });
    }
  }

  /* ---------- FROM ---------- */
  function buildFrom(f, env, parent) {
    if (env.db.ora) { var xf = X.from(f, env, parent); if (xf) return xf; }
    if (f.k === 'table') {
      var cte = env.ctes && env.ctes[f.name];
      if (cte) return { src: [{ alias: f.alias || f.name, table: null, cols: cte.cols }], tup: cte.rows.map(function (r) { return { r: [r.v], lin: r.lin }; }) };
      if (f.name === 'dual') return { src: [{ alias: 'dual', table: null, cols: [] }], tup: [{ r: [[]], lin: [] }] };
      var t = env.db.tables[f.name];
      if (!t) fail('relation "' + f.name + '" does not exist', f.pos);
      var al = f.alias || f.name;
      return { src: [{ alias: al, table: f.name, cols: t.columns, pk: t.pk }], tup: t.rows.map(function (r) { return { r: [r], lin: [f.name + '|' + al + '|' + r._id] }; }) };
    }
    if (f.k === 'sub') {
      var res = execSelect(f.q, env, parent);
      return { src: [{ alias: f.alias || '', table: null, cols: res.cols }], tup: res.rows.map(function (r) { return { r: [r.v], lin: r.lin }; }) };
    }
    var L = buildFrom(f.l, env, parent), R = buildFrom(f.r, env, parent);
    var src = L.src.concat(R.src), using = (L.using || []).concat(R.using || [], f.using || []);
    L.src.forEach(function (a) { R.src.forEach(function (b) { if (a.alias && a.alias === b.alias) fail('table name "' + a.alias + '" specified more than once. Give each copy its own alias'); }); });
    var on = f.on;
    if (f.using) f.using.forEach(function (c) {
      var ls = L.src.filter(function (s) { return s.cols.some(function (x) { return x.name === c; }); })[0], rs = R.src.filter(function (s) { return s.cols.some(function (x) { return x.name === c; }); })[0];
      if (!ls || !rs) fail('column "' + c + '" specified in USING clause does not exist in both tables');
      var e = { k: 'cmp', op: '=', l: { k: 'col', t: ls.alias, name: c }, r: { k: 'col', t: rs.alias, name: c } };
      on = on ? { k: 'and', l: on, r: e } : e;
    });
    if (on && some(on, isAgg)) fail('aggregate functions are not allowed in JOIN conditions');
    var out = [], seenR = {}, nl = L.src.map(function () { return null; }), nr = R.src.map(function () { return null; });
    if (on && (!L.tup.length || !R.tup.length)) validate(on, { src: src, tup: { r: nl.concat(nr), lin: [] }, parent: parent, env: env });
    L.tup.forEach(function (l) {
      var hit = false;
      R.tup.forEach(function (r, ri) {
        var tup = { r: l.r.concat(r.r), lin: merge(l.lin, r.lin) };
        if (!on || truth(ev(on, { src: src, tup: tup, parent: parent, env: env })) === true) { hit = true; seenR[ri] = 1; out.push(tup); }
      });
      if (!hit && (f.type === 'LEFT' || f.type === 'FULL')) out.push({ r: l.r.concat(nr), lin: l.lin });
    });
    if (f.type === 'RIGHT' || f.type === 'FULL') R.tup.forEach(function (r, ri) { if (!seenR[ri]) out.push({ r: nl.concat(r.r), lin: r.lin }); });
    return { src: src, tup: out, using: using };
  }
  function hasJoin(f) { return f && f.k === 'join'; }

  /* ---------- SELECT ---------- */
  function outName(e) { return e.k === 'col' ? e.name : e.k === 'fn' ? e.name.toLowerCase() : e.k === 'case' ? 'case' : e.k === 'cast' ? outName(e.e) : e.k === 'x' ? e.name || e.x : '?column?'; }

  function execCore(c, env, parent, order) {
    var stages = [], F = c.from ? buildFrom(c.from, env, parent) : { src: [], tup: [{ r: [], lin: [] }] };
    var base = { src: F.src, using: F.using, parent: parent, env: env }, tuples = F.tup;
    if (c.from) stages.push({ c: hasJoin(c.from) ? 'FROM + JOIN' : 'FROM', n: tuples.length });
    if (c.connect) { tuples = X.connect(c, base, tuples); stages.push({ c: 'CONNECT BY', n: tuples.length }); }
    var ora = env.db.ora, rn = 0;
    if (ora && !c.where) tuples.forEach(function (t, i) { t.rn = i + 1; });
    if (c.where) {
      if (some(c.where, isAgg)) fail('aggregate functions are not allowed in WHERE');
      if (some(c.where, isWin)) fail('window functions are not allowed in WHERE');
      if (!tuples.length) validate(c.where, base);
      tuples = tuples.filter(function (t) { var ok = truth(ev(c.where, sub(base, { tup: t, rownum: rn + 1 }))) === true; if (ok) t.rn = ++rn; return ok; });
      stages.push({ c: 'WHERE', n: tuples.length });
    }
    var kept = tuples;

    // expand *
    var items = [];
    c.items.forEach(function (it) {
      if (!it.star) { items.push(it); return; }
      if (!c.from) fail('SELECT * with no tables specified is not valid');
      var any = false;
      F.src.forEach(function (s, si) {
        if (it.of && s.alias !== it.of) return; any = true;
        s.cols.forEach(function (col) {
          if (!it.of && F.using && F.using.indexOf(col.name) >= 0 && F.src.slice(0, si).some(function (p) { return p.cols.some(function (x) { return x.name === col.name; }); })) return;
          items.push({ e: { k: 'col', t: F.using && F.using.indexOf(col.name) >= 0 && !it.of ? null : s.alias, name: col.name } });
        });
      });
      if (!any) fail('missing FROM-clause entry for table "' + it.of + '"');
    });

    // ORDER BY may name an output column, a position, or any input expression
    var ord = (order || []).map(function (o) {
      if (o.e.k === 'lit' && o.e.int) { if (o.e.v < 1 || o.e.v > items.length) fail('ORDER BY position ' + o.e.v + ' is not in select list'); return items[o.e.v - 1].e; }
      if (o.e.k === 'col' && !o.e.t) for (var i = 0; i < items.length; i++) if ((items[i].alias || outName(items[i].e)) === o.e.name) return items[i].e;
      return o.e;
    });

    var grouped = !!c.group || !!c.having || items.some(function (i) { return some(i.e, isAgg); }) || ord.some(function (e) { return some(e, isAgg); });
    var ctxs;
    if (grouped) {
      var gx = (c.group || []).map(function (g) {
        if (g.k === 'lit' && g.int) { if (!items[g.v - 1]) fail('GROUP BY position ' + g.v + ' is not in select list'); return items[g.v - 1].e; }
        if (g.k === 'col' && !g.t) {
          var isCol = F.src.some(function (s) { return s.cols.some(function (x) { return x.name === g.name; }); });
          if (!isCol) for (var i = 0; i < items.length; i++) if (items[i].alias === g.name) return items[i].e;
        }
        return g;
      });
      gx.forEach(function (g) { if (some(g, isAgg)) fail('aggregate functions are not allowed in GROUP BY'); });
      var keys = {}, sigs = {};
      gx.forEach(function (g) { sigs[sig(g)] = 1; if (g.k === 'col') { var r = resolve(base, g); if (r.ctx === base) { keys[r.s + ':' + r.c] = 1; if (F.src[r.s].pk === g.name) keys['pk' + r.s] = 1; } } });
      var check = function (n) {
        if (!n || typeof n !== 'object') return;
        if (n.k) {
          if (sigs[sig(n)] || isAgg(n)) return;
          if (n.k === 'col') {
            var r = resolve(base, n);
            if (r.ctx === base && !keys[r.s + ':' + r.c] && !keys['pk' + r.s])
              fail('column "' + (F.src[r.s].alias ? F.src[r.s].alias + '.' : '') + n.name + '" must appear in the GROUP BY clause or be used in an aggregate function', n.pos);
            return;
          }
        }
        children(n, check);
      };
      items.forEach(function (i) { check(i.e); }); if (c.having) check(c.having); ord.forEach(check);
      var map = new Map();
      if (c.sets) X.sets(c, gx, base, tuples, map);
      else tuples.forEach(function (t) { var k = keyOf(gx.map(function (g) { return ev(g, sub(base, { tup: t })); })); if (!map.has(k)) map.set(k, []); map.get(k).push(t); });
      if (!c.group && !map.size) map.set('', []);
      if (c.group) stages.push({ c: 'GROUP BY', n: map.size });
      ctxs = Array.from(map.values()).map(function (g) {
        var t = { r: g[0] ? g[0].r : F.src.map(function () { return null; }), lin: g.reduce(function (a, x) { return merge(a, x.lin); }, []), group: g };
        return sub(base, { tup: t, group: g, nul: g.nul || null });
      });
      if (c.having) {
        if (some(c.having, isWin)) fail('window functions are not allowed in HAVING');
        ctxs = ctxs.filter(function (x) { return truth(ev(c.having, x)) === true; }); stages.push({ c: 'HAVING', n: ctxs.length });
      }
    } else ctxs = tuples.map(function (t) { return sub(base, { tup: t }); });

    // window functions run on what is left, before DISTINCT and ORDER BY
    var wins = []; items.forEach(function (i) { collect(i.e, isWin, wins); }); ord.forEach(function (e) { collect(e, isWin, wins); });
    if (wins.length) {
      ctxs.forEach(function (x) { x.win = new Map(); });
      wins.forEach(function (w, wi) { computeWindow(w, ctxs, wi === 0); });
      stages.push({ c: 'OVER', n: ctxs.length });
    }

    if (!ctxs.length) { var empty = sub(base, { tup: { r: F.src.map(function () { return null; }), lin: [] } }); items.concat(ord.map(function (e) { return { e: e }; })).forEach(function (i) { validate(i.e, empty); }); }
    var cols = items.map(function (it) {
      var src = null, al = null, type = null;
      if (it.e.k === 'col') { var r = resolve(base, it.e); type = r.col.type; if (r.ctx === base) { src = F.src[r.s].table || r.col.src || null; al = F.src[r.s].table ? F.src[r.s].alias : r.col.alias || null; } }
      else type = isInt(it.e, base) ? 'int' : null;
      return { name: it.alias || outName(it.e), src: src, alias: al, type: type };
    });
    var rows = ctxs.map(function (x) {
      return { v: items.map(function (i) { return ev(i.e, x); }), lin: x.tup.lin, part: x.part == null ? null : x.part, k: ord.map(function (e) { return ev(e, x); }) };
    });
    stages.push({ c: 'SELECT', n: rows.length });
    if (c.distinct) { rows = dedupe(rows); stages.push({ c: 'DISTINCT', n: rows.length }); }
    return { cols: cols, rows: rows, stages: stages, pairs: kept.map(function (t) { return t.lin; }), grouped: grouped && !!c.group, aggregated: grouped, windowed: wins.length > 0 };
  }
  function validate(node, ctx) { if (!node) return; if (node.k === 'col') { resolve(ctx, node); return; } children(node, function (c) { validate(c, ctx); }); }
  function dedupe(rows) {
    var m = new Map();
    rows.forEach(function (r) { var k = keyOf(r.v); if (m.has(k)) m.get(k).lin = merge(m.get(k).lin, r.lin); else m.set(k, Object.assign({}, r)); });
    return Array.from(m.values());
  }

  function computeWindow(w, ctxs, tag) {
    if (!AGG[w.name] && !WINONLY[w.name]) fail('OVER specified, but ' + w.name.toLowerCase() + ' is not a window function', w.pos);
    var parts = new Map();
    ctxs.forEach(function (x) { var k = keyOf(w.over.part.map(function (p) { return ev(p, x); })); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(x); });
    var pi = 0, ord = w.over.order;
    parts.forEach(function (list) {
      var rows = list.map(function (x) { return { x: x, k: ord ? ord.map(function (o) { return ev(o.e, x); }) : [] }; });
      if (ord) rows.sort(function (a, b) { return sortCmp(ord, a.k, b.k); });
      var peer = function (i, j) { return !ord || sortCmp(ord, rows[i].k, rows[j].k) === 0; };
      var rank = 1, dense = 1, n = rows.length;
      rows.forEach(function (r, i) {
        if (i && !peer(i, i - 1)) { rank = i + 1; dense++; }
        if (tag && w.over.part.length) r.x.part = pi;
        var v, arg = w.args[0];
        var a, b, fr = w.over.frame;
        if (fr) {
          var lim = function (bd, end) { return bd.t === 'start' ? 0 : bd.t === 'endb' ? n - 1 : bd.t === 'off' ? i + bd.n : i; };
          a = Math.max(0, lim(fr.a)); b = Math.min(n - 1, lim(fr.b));
          if (fr.mode === 'RANGE') { if (fr.a.t === 'cur') while (a > 0 && peer(a, a - 1)) a--; if (fr.b.t === 'cur') while (b < n - 1 && peer(b, b + 1)) b++; }
        } else if (ord) { a = 0; b = i; while (b < n - 1 && peer(b, b + 1)) b++; } else { a = 0; b = n - 1; }
        switch (w.name) {
          case 'ROW_NUMBER': v = i + 1; break;
          case 'RANK': v = rank; break;
          case 'DENSE_RANK': v = dense; break;
          case 'NTILE': { var q = ev(arg, r.x), size = Math.floor(n / q), extra = n % q, cut = extra * (size + 1); v = i < cut ? Math.floor(i / (size + 1)) + 1 : extra + Math.floor((i - cut) / size) + 1; break; }
          case 'LAG': case 'LEAD': { var off = w.args[1] ? ev(w.args[1], r.x) : 1, j = w.name === 'LAG' ? i - off : i + off; v = j >= 0 && j < n ? ev(arg, rows[j].x) : w.args[2] ? ev(w.args[2], r.x) : null; break; }
          case 'FIRST_VALUE': v = a <= b ? ev(arg, rows[a].x) : null; break;
          case 'LAST_VALUE': v = a <= b ? ev(arg, rows[b].x) : null; break;
          default: v = aggregate(w, rows.slice(a, b + 1).map(function (z) { return z.x.tup; }), r.x);
        }
        r.x.win.set(w, v);
      });
      pi++;
    });
  }

  function execBody(b, env, parent, order) {
    if (b.k === 'core') return execCore(b, env, parent, order);
    if (b.k === 'select') { var s = execSelect(b, env, parent); return order ? withKeys(s, order) : s; }
    var L = execBody(b.l, env, parent), R = execBody(b.r, env, parent), rows;
    if (L.cols.length !== R.cols.length) fail('each ' + b.op + ' query must have the same number of columns');
    if (b.op === 'UNION') { rows = L.rows.concat(R.rows); if (!b.all) rows = dedupe(rows); }
    else {
      var counts = {}, lins = {};
      R.rows.forEach(function (r) { var k = keyOf(r.v); counts[k] = (counts[k] || 0) + 1; lins[k] = merge(lins[k] || [], r.lin); });
      rows = (b.all ? L.rows : dedupe(L.rows)).filter(function (r) {
        var k = keyOf(r.v), has = counts[k] > 0; if (has && b.all) counts[k]--;
        return b.op === 'INTERSECT' ? has : !has;
      }).map(function (r) { return b.op === 'INTERSECT' ? Object.assign({}, r, { lin: merge(r.lin, lins[keyOf(r.v)]) }) : r; });
    }
    rows = rows.map(function (r) { return { v: r.v, lin: r.lin, part: null, k: [] }; });
    var cols = L.cols.map(function (c, i) { return c.src === R.cols[i].src ? c : { name: c.name, src: null, alias: null, type: c.type }; });
    var res = { cols: cols, rows: rows, pairs: [], stages: [{ c: 'Query 1', n: L.rows.length }, { c: 'Query 2', n: R.rows.length }, { c: b.op + (b.all ? ' ALL' : ''), n: rows.length }] };
    return order ? withKeys(res, order) : res;
  }
  function withKeys(res, order) {
    var idx = order.map(function (o) {
      if (o.e.k === 'lit' && o.e.int && res.cols[o.e.v - 1]) return o.e.v - 1;
      if (o.e.k === 'col') for (var i = 0; i < res.cols.length; i++) if (res.cols[i].name === o.e.name) return i;
      fail('ORDER BY on a combined query must use an output column name or position');
    });
    res.rows.forEach(function (r) { r.k = idx.map(function (i) { return r.v[i]; }); });
    return res;
  }

  function selfRef(c) { return c.q.body.k === 'set' && c.q.body.op === 'UNION' && !c.q.ctes && JSON.stringify(c.q.body.r).indexOf('"name":"' + c.name + '"') >= 0; }
  function execSelect(q, env, parent) {
    if (q.ctes) {
      env = { db: env.db, ctes: Object.assign(Object.create(null), env.ctes) };
      q.ctes.forEach(function (c) {
        var rename = function (r) {
          if (c.cols) { if (c.cols.length !== r.cols.length) fail('WITH query "' + c.name + '" has ' + r.cols.length + ' columns available but ' + c.cols.length + ' columns specified'); r.cols = r.cols.map(function (x, i) { return Object.assign({}, x, { name: c.cols[i] }); }); }
          return r;
        };
        if ((q.recursive || env.db.ora) && c.cols && selfRef(c) || q.recursive && c.q.body.k === 'set' && c.q.body.op === 'UNION' && !c.q.ctes) {
          var b = c.q.body, first = rename(execBody(b.l, env, parent)), all = b.all ? first.rows : dedupe(first.rows), work = all, seen = {}, guard = 0;
          all.forEach(function (r) { seen[keyOf(r.v)] = 1; });
          while (work.length) {
            if (++guard > 200 || all.length > 2000) fail('this recursive query never stops. Add a condition that ends it');
            env.ctes[c.name] = { cols: first.cols, rows: work };
            work = execBody(b.r, env, parent).rows;
            if (!b.all) work = dedupe(work).filter(function (r) { var k = keyOf(r.v); if (seen[k]) return false; seen[k] = 1; return true; });
            all = all.concat(work);
          }
          env.ctes[c.name] = { cols: first.cols, rows: all };
        } else env.ctes[c.name] = rename(execSelect(c.q, env, parent));
      });
    }
    var res = execBody(q.body, env, parent, q.order), stages = (res.stages || []).slice(), rows = res.rows;
    if (q.order) {
      rows = rows.map(function (r, i) { return { r: r, i: i }; }).sort(function (a, b) { return sortCmp(q.order, a.r.k, b.r.k) || a.i - b.i; }).map(function (x) { return x.r; });
      stages.push({ c: 'ORDER BY', n: rows.length });
    }
    if (q.limit !== null || q.offset) {
      if (q.pct) q = Object.assign({}, q, { limit: Math.ceil(rows.length * q.limit / 100) });
      var end = q.limit === null ? rows.length : q.offset + q.limit;
      if (q.ties && q.order) while (end < rows.length && end > 0 && sortCmp(q.order, rows[end].k, rows[end - 1].k) === 0) end++;
      rows = rows.slice(q.offset, end); stages.push({ c: env.db.ora ? 'FETCH' : 'LIMIT', n: rows.length });
    }
    return Object.assign({}, res, { rows: rows, stages: stages });
  }

  /* ---------- database + DML ---------- */
  // tables: { name: { columns: [['id','int'],...], rows: [[...]], pk, unique, notnull, fk: {col:'table.col'}, check: [['name','expr']] } }
  function Database(defs, opt) {
    var self = this; this.tables = {}; this.stack = [];
    Object.keys(defs).forEach(function (n) {
      var d = defs[n];
      self.tables[n] = {
        name: n, columns: d.columns.map(function (c) { return { name: c[0], type: c[1] || 'text' }; }), pk: d.pk === undefined ? d.columns[0][0] : d.pk,
        unique: d.unique || [], notnull: d.notnull || [], fk: d.fk || {}, check: d.check || [], next: d.rows.length + 1,
        rows: d.rows.map(function (r, i) { var a = r.slice(); a._id = i + 1; return a; })
      };
    });
    if (opt && opt.ora) { this.ora = true; X.init(this); }
  }
  Database.prototype.snapshot = function () { var o = {}, t = this.tables; Object.keys(t).forEach(function (n) { o[n] = { rows: t[n].rows.slice(), next: t[n].next }; }); return o; };
  Database.prototype.restore = function (s) { var t = this.tables; Object.keys(s).forEach(function (n) { if (!t[n]) return; t[n].rows = s[n].rows.slice(); t[n].next = s[n].next; }); };
  Database.prototype.table = function (n) { var t = this.tables[n]; if (!t) fail('relation "' + n + '" does not exist'); return t; };
  Database.prototype.col = function (t, n) { for (var i = 0; i < t.columns.length; i++) if (t.columns[i].name === n) return i; fail('column "' + n + '" of relation "' + t.name + '" does not exist'); };
  Database.prototype.checkRow = function (t, row) {
    var self = this;
    t.columns.forEach(function (c, i) {
      if (row[i] === null && (c.name === t.pk || t.notnull.indexOf(c.name) >= 0)) fail('null value in column "' + c.name + '" of relation "' + t.name + '" violates not-null constraint');
      if (c.type === 'int' && row[i] !== null) { var v = Number(row[i]); if (isNaN(v)) fail('invalid input syntax for type integer: "' + row[i] + '"'); row[i] = v; }
    });
    t.check.forEach(function (c) { var e = new Parser(c[1]).expr(); if (ev(e, { src: [{ alias: t.name, cols: t.columns }], tup: { r: [row] }, env: { db: self } }) === false) fail('new row for relation "' + t.name + '" violates check constraint "' + c[0] + '"'); });
    Object.keys(t.fk).forEach(function (c) {
      var v = row[self.col(t, c)]; if (v === null) return;
      var p = t.fk[c].split('.'), pt = self.tables[p[0]]; if (!pt) return; var pi = self.col(pt, p[1]);
      if (!pt.rows.some(function (r) { return r[pi] === v; })) fail('insert or update on table "' + t.name + '" violates foreign key constraint "' + t.name + '_' + c + '_fkey"');
    });
  };
  Database.prototype.clash = function (t, row) {
    var cols = [t.pk].concat(t.unique).filter(Boolean);
    for (var i = 0; i < cols.length; i++) { var ci = this.col(t, cols[i]); for (var j = 0; j < t.rows.length; j++) if (t.rows[j]._id !== row._id && row[ci] !== null && t.rows[j][ci] === row[ci]) return { col: cols[i], row: t.rows[j] }; }
    return null;
  };
  Database.prototype.parents = function (t, before) {
    var self = this;
    Object.keys(this.tables).forEach(function (n) {
      var c = self.tables[n];
      Object.keys(c.fk).forEach(function (col) {
        var p = c.fk[col].split('.'); if (p[0] !== t.name) return;
        var ci = self.col(c, col), pi = self.col(t, p[1]);
        before.forEach(function (old) {
          var v = old[pi];
          if (!t.rows.some(function (r) { return r[pi] === v; }) && c.rows.some(function (r) { return r[ci] === v; })) fail('update or delete on table "' + t.name + '" violates foreign key constraint "' + n + '_' + col + '_fkey" on table "' + n + '"');
        });
      });
    });
  };
  Database.prototype.exec = function (s) {
    var self = this, env = { db: this, ctes: null }, T = null;
    if (this.ora) { var xr = X.exec(this, s); if (xr) return xr; }
    if (s.k === 'select') { var r = execSelect(s, env, null); r.type = 'select'; r.used = usedTables(s, this); return r; }
    if (s.k === 'begin') { this.stack = [{ name: null, s: this.snapshot() }]; return { type: 'tx', verb: 'BEGIN' }; }
    if (s.k === 'commit') { this.stack = []; return { type: 'tx', verb: 'COMMIT' }; }
    if (s.k === 'savepoint') { if (!this.stack.length) fail('SAVEPOINT can only be used in transaction blocks'); this.stack.push({ name: s.name, s: this.snapshot() }); return { type: 'tx', verb: 'SAVEPOINT' }; }
    if (s.k === 'rollback') {
      var i = s.to ? this.stack.map(function (x) { return x.name; }).lastIndexOf(s.to) : 0;
      if (i < 0) fail('savepoint "' + s.to + '" does not exist');
      if (this.stack.length) { this.restore(this.stack[i].s); this.stack = s.to ? this.stack.slice(0, i + 1) : []; }
      return { type: 'tx', verb: 'ROLLBACK' };
    }
    var t = this.table(s.table), undo = this.snapshot(), count = 0, done = [];
    if (this.ora) T = X.triggers(this, t, s);
    var ctx = function (row, extra) { return { src: [{ alias: s.alias || t.name, table: t.name, cols: t.columns }].concat(extra ? [{ alias: 'excluded', cols: t.columns }] : []), tup: { r: extra ? [row, extra] : [row], lin: [] }, env: env, parent: null }; };
    // in SET/WHERE of DO UPDATE an unqualified column means the existing row
    try {
      if (T) T.stmt('BEFORE');
      if (s.k === 'insert') {
        var cols = s.cols ? s.cols.map(function (c) { return self.col(t, c); }) : t.columns.map(function (_, i) { return i; });
        var rows = s.values ? s.values.map(function (v) { return v.map(function (e) { return ev(e, { src: [], tup: { r: [] }, env: env }); }); }) : execSelect(s.q, env, null).rows.map(function (r) { return r.v; });
        rows.forEach(function (v) {
          if (v.length > cols.length) fail('INSERT has more expressions than target columns');
          if (v.length < cols.length && s.cols) fail('INSERT has more target columns than expressions');
          var row = t.columns.map(function () { return null; }); v.forEach(function (x, i) { row[cols[i]] = x; }); row._id = t.next;
          if (self.ora) X.defaults(self, t, row, cols);
          if (T) T.row('BEFORE', null, row);
          var hit = null;
          if (!t.pk || row[self.col(t, t.pk)] !== null) hit = self.clash(t, row);
          if (hit) {
            if (!s.conflict || (s.conflict.col && s.conflict.col !== hit.col)) fail('duplicate key value violates unique constraint "' + t.name + (hit.col === t.pk ? '_pkey' : '_' + hit.col + '_key') + '"');
            if (!s.conflict.set) return;
            var nr = hit.row.slice(); nr._id = hit.row._id;
            s.conflict.set.forEach(function (a) { var c0 = ctx(hit.row, row); nr[self.col(t, a.col)] = ev(qualify(a.e, t.name), c0); });
            self.checkRow(t, nr); t.rows = t.rows.map(function (r) { return r === hit.row ? nr : r; }); count++; return;
          }
          self.checkRow(t, row); t.next++; t.rows = t.rows.concat([row]); count++; done.push(row);
          if (T) T.row('AFTER', null, row);
        });
      } else {
        var match = function (r) { if (s.current) return r._id === X.currentOf(self, s.current, t.name); return !s.where || truth(ev(s.where, ctx(r))) === true; };
        if (s.where) validate(s.where, ctx(null));
        var touched = t.rows.filter(match); count = touched.length;
        done = touched;
        if (T) {
          done = touched.map(function (r) {
            var nr = null; if (s.k === 'update') { nr = r.slice(); nr._id = r._id; s.set.forEach(function (a) { nr[self.col(t, a.col)] = ev(a.e, ctx(r)); }); }
            T.row('BEFORE', r, nr); if (nr) { self.checkRow(t, nr); var h = self.clash(t, nr); if (h) fail('duplicate key value violates unique constraint "' + t.name + (h.col === t.pk ? '_pkey' : '_' + h.col + '_key') + '"'); }
            t.rows = nr ? t.rows.map(function (x) { return x === r ? nr : x; }) : t.rows.filter(function (x) { return x !== r; });
            T.row('AFTER', r, nr); return nr || r;
          });
          this.parents(t, touched);
        } else if (s.k === 'delete') { t.rows = t.rows.filter(function (r) { return touched.indexOf(r) < 0; }); this.parents(t, touched); }
        else {
          var after = touched.map(function (r) { var nr = r.slice(); nr._id = r._id; s.set.forEach(function (a) { nr[self.col(t, a.col)] = ev(a.e, ctx(r)); }); return nr; });
          done = after; t.rows = t.rows.map(function (r) { var i = touched.indexOf(r); return i < 0 ? r : after[i]; });
          after.forEach(function (r) { self.checkRow(t, r); var h = self.clash(t, r); if (h) fail('duplicate key value violates unique constraint "' + t.name + (h.col === t.pk ? '_pkey' : '_' + h.col + '_key') + '"'); });
          this.parents(t, touched);
        }
      }
      if (T) T.stmt('AFTER');
    } catch (e) { this.restore(undo); throw e; }
    return { type: 'dml', verb: s.k.toUpperCase(), table: t.name, count: count, rows: done };
  };
  function qualify(e, table) {
    if (!e || typeof e !== 'object') return e;
    if (Array.isArray(e)) return e.map(function (x) { return qualify(x, table); });
    if (e.k === 'col' && !e.t) return Object.assign({}, e, { t: table });
    var o = {}; Object.keys(e).forEach(function (k) { o[k] = qualify(e[k], table); }); return o;
  }
  Database.prototype.run = function (sql) {
    var last = null, self = this;
    try { new Parser(sql, { ora: this.ora }).script().forEach(function (s) { last = self.exec(s); }); }
    catch (e) { throw this.ora && e instanceof SqlError ? X.error(e) : e; }
    return last;
  };

  // base tables a query reads, in reading order; the same table appears twice only for a self join
  function usedTables(q, db) {
    var out = [];
    (function walk(n, inFrom) {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(function (x) { walk(x); }); return; }
      if (n.k === 'core' && n.from) { walk(n.from); }
      var nm = n.k === 'table' ? (db.syns && db.syns[n.name]) || n.name : null;
      if (nm && !n.past && db.tables[nm]) { var a = n.alias || n.name; if (!out.some(function (o) { return o.table === nm && o.alias === a; })) out.push({ table: nm, alias: a }); }
      if (n.k === 'table' && db.views && db.views[n.name]) walk(db.views[n.name].q);
      Object.keys(n).forEach(function (k) { if (!(n.k === 'core' && k === 'from')) walk(n[k]); });
    })(q);
    return out;
  }

  /* Do two results hold the same data? Used to mark practice answers. */
  function sameResult(got, want, ordered) {
    var norm = function (r) { return r.rows.map(function (x) { return JSON.stringify(x.v.map(function (v) { return typeof v === 'number' ? Math.round(v * 100) / 100 : v; })); }); };
    if (got.cols.length !== want.cols.length) return { ok: false, why: 'Your result has ' + got.cols.length + ' column' + (got.cols.length === 1 ? '' : 's') + '. It should have ' + want.cols.length + ': ' + want.cols.map(function (c) { return c.name; }).join(', ') + '.' };
    if (got.rows.length !== want.rows.length) return { ok: false, why: 'Your result has ' + got.rows.length + ' row' + (got.rows.length === 1 ? '' : 's') + '. It should have ' + want.rows.length + '.' };
    var a = norm(got), b = norm(want);
    if (a.join('\n') === b.join('\n')) return { ok: true };
    if (a.slice().sort().join('\n') === b.slice().sort().join('\n')) return ordered ? { ok: false, why: 'Right rows, wrong order. Check your ORDER BY.' } : { ok: true };
    return { ok: false, why: 'The row count is right but some values differ. Compare each column with the question.' };
  }

  return { Database: Database, SqlError: SqlError, tokenize: tokenize, sameResult: sameResult,
    _: { X: X, Parser: Parser, ev: ev, execSelect: execSelect, buildFrom: buildFrom, truth: truth, sortCmp: sortCmp, merge: merge, sig: sig, some: some, sub: sub, fail: fail, cmpVals: cmpVals, clean: clean, keyOf: keyOf, ISO: ISO, num: num, usedTables: usedTables } };
});
