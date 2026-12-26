/* ==========================================================================
   SQLTips.in - visual SQL lessons
   Stage (animated tables), lesson player, SQL editor, practice and progress.
   Every picture is drawn from the lineage that learn/engine.js returns, so
   the same code animates the lessons and whatever the reader types.
   ========================================================================== */
(function () {
  'use strict';
  var E = window.SQLTipsEngine, dataEl = document.getElementById('sl-data');
  if (!E || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = window.matchMedia('(max-width: 999px)');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); };
  var el = function (cls, html, tag) { var e = document.createElement(tag || 'div'); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, still ? 0 : ms); }); };
  var EASE = 'cubic-bezier(.22,.9,.25,1)';
  function anim(node, frames, opt) {
    if (still || !node.animate) return Promise.resolve();
    return node.animate(frames, Object.assign({ easing: EASE, fill: 'backwards' }, opt)).finished.catch(function () {});
  }

  /* ---------- saved progress ---------- */
  var KEY = 'sqltips-learn-v1';
  var store = { get: function () { try { return Object.assign({ done: {}, solved: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { done: {}, solved: {} }; } }, set: function (f) { var s = store.get(); f(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} paintProgress(); } };
  function paintProgress() {
    var s = store.get(), links = $$('[data-lesson]'), all = {}, n = 0;
    links.forEach(function (a) { var k = a.getAttribute('data-lesson'); a.classList.toggle('is-done', !!s.done[k]); a.classList.toggle('is-solved', !!s.solved[k]); if (!all[k]) { all[k] = 1; if (s.done[k]) n++; } });
    $$('[data-module]').forEach(function (m) { var ls = $$('[data-lesson]', m), c = ls.filter(function (a) { return a.classList.contains('is-done'); }).length, o = $('[data-count]', m); if (o) o.textContent = c ? c + ' of ' + ls.length + ' done' : ls.length + ' lessons'; });
    var total = Object.keys(all).length;
    $$('[data-progress]').forEach(function (p) { p.style.setProperty('--p', total ? n / total : 0); var t = $('[data-progress-text]', p); if (t) t.textContent = n + ' of ' + total + ' lessons done'; });
  }

  /* ---------- values ---------- */
  function show(v) { return v === null ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v); }
  var MONEY = /amount|price|revenue|spent|salary|offer|paid|balance|average|smallest|largest|total|avg|diff|change|running|yesterday|tomorrow|_pay$|^week_|type_max|sum|max|min/;
  function money(name, v) { if (typeof v !== 'number') return show(v); if (!MONEY.test(name)) return show(v); var a = Math.round(Math.abs(v) * 100) / 100; return (v < 0 ? '\u2212' : '') + '\u20B9' + a.toLocaleString('en-IN'); }

  /* ---------- SQL colouring ---------- */
  var KW = {}; ('SELECT FROM WHERE GROUP BY HAVING ORDER LIMIT OFFSET FETCH FIRST NEXT ROWS ROW ONLY UNION ALL INTERSECT EXCEPT MINUS JOIN INNER LEFT RIGHT FULL CROSS OUTER ON USING AND OR NOT IN IS LIKE BETWEEN CASE WHEN THEN ELSE END AS DISTINCT WITH RECURSIVE NULL SET VALUES INTO EXISTS ASC DESC INSERT UPDATE DELETE OVER PARTITION PRECEDING FOLLOWING CURRENT UNBOUNDED BEGIN COMMIT ROLLBACK CONFLICT DO NOTHING CREATE INDEX EXPLAIN PLAN FOR MERGE MATCHED PIVOT CONNECT LEVEL FILTER DECLARE EXCEPTION IS LOOP WHILE EXIT CONTINUE IF ELSIF RETURN RAISE OPEN CLOSE CURSOR FUNCTION PROCEDURE PACKAGE BODY TRIGGER BEFORE AFTER EACH TYPE RECORD TABLE VIEW MATERIALIZED SEQUENCE START INCREMENT OF OBJECT VARRAY BULK COLLECT FORALL SAVE EXCEPTIONS EXECUTE IMMEDIATE PIPE PIPELINED PRAGMA CONSTANT DEFAULT OUT REVERSE COMPOUND STATEMENT ALTER ADD DROP TRUNCATE GRANT TO ROLE SYNONYM FLASHBACK PRIMARY KEY GENERATED ALWAYS IDENTITY UNPIVOT PRIOR SIBLINGS ROLLUP CUBE GROUPING SETS WITHIN COLUMNS PATH GLOBAL TEMPORARY PRESERVE LESS THAN RANGE TIMESTAMP INTERVAL LOCKED SKIP').split(' ').forEach(function (k) { KW[k] = 1; });
  function colour(line, hues) {
    return line.replace(/(--.*)|('(?:[^']|'')*'?)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|([\s\S])/g, function (m, c, s, n, w) {
      if (c) return '<i class="q-c">' + esc(c) + '</i>';
      if (s) return '<i class="q-s">' + esc(s) + '</i>';
      if (n) return '<i class="q-n">' + n + '</i>';
      if (w) { if (KW[w.toUpperCase()] && w === w.toUpperCase() || (hues && hues._ci && KW[w.toUpperCase()])) return '<i class="q-k">' + w + '</i>'; var h = hues && hues[w.toLowerCase()]; return h != null ? '<i class="q-t" data-hue="' + h + '">' + w + '</i>' : w; }
      return esc(m);
    });
  }

  /* ======================================================================
     Stage
     ====================================================================== */
  function Stage(root) {
    this.root = root; this.tok = 0; this.scale = 1; this.zoom = 1; this.prev = null;
    root.innerHTML = '';
    this.sizer = el('sl-sizer'); this.world = el('sl-world');
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'sl-edges'); this.svg.setAttribute('aria-hidden', 'true');
    this.src = el('sl-src'); this.mid = el('sl-mid'); this.air = el('sl-air'); this.air.setAttribute('aria-hidden', 'true');
    this.world.append(this.src, this.mid, this.svg, this.air); this.sizer.append(this.world); root.append(this.sizer);
    var self = this, t;
    if ('ResizeObserver' in window) { var w0 = 0; new ResizeObserver(function () { var w = root.clientWidth + 'x' + (phone.matches ? 0 : root.clientHeight); if (w === w0) return; w0 = w; clearTimeout(t); t = setTimeout(function () { self.fit(); self.edges(false); }, 60); }).observe(root); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.fit(); self.edges(false); });
    this.interact();
  }
  var S = Stage.prototype;

  S.fit = function () {
    var w = this.world, r = this.root, cs = getComputedStyle(r);
    var aw = r.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah = r.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (aw <= 0) return;
    var small = r.clientWidth < 700, natural = phone.matches;
    w.classList.toggle('is-small', small); w.classList.remove('is-tall', 'is-stack'); w.style.width = 'max-content'; w.style.transform = 'none';
    if (small) {
      if (this.src.children.length > 1 && this.src.scrollWidth > aw * 1.3) w.classList.add('is-tall');
      if (this.mid.scrollWidth > aw * 1.12) w.classList.add('is-stack');
      if (w.offsetWidth < aw) w.style.width = aw + 'px';
    }
    var W = w.offsetWidth, H = w.offsetHeight, k = Math.min(small ? 1 : 1.2, aw / W); if (!natural) k = Math.max(Math.min(k, ah / H), Math.min(k, .75)); // tall results scroll rather than shrink away
    k = Math.max(k, .3) * this.zoom; this.scale = k;
    w.style.transform = 'scale(' + k + ')';
    this.sizer.style.width = W * k + 'px'; this.sizer.style.height = H * k + 'px';
  };
  S.setZoom = function (z) { this.zoom = Math.max(.6, Math.min(3, z)); this.fit(); };
  S.box = function (n) { var a = n.getBoundingClientRect(), b = this.world.getBoundingClientRect(), k = this.scale || 1; return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k }; };

  function widths(cols, rows) { return cols.map(function (c, i) { return Math.max(Math.ceil(c.name.length * .86), rows.reduce(function (m, r) { return Math.max(m, Math.min(30, show(r[i]).length) + (r[i] === null ? 1 : 0)); }, 2)); }); }
  function cell(v, cls, numeric) { return '<span class="sl-cell' + (typeof v === 'number' || numeric ? ' is-num' : '') + (cls ? ' ' + cls : '') + (typeof v === 'string' && v.length > 30 ? ' is-long' : '') + '" role="cell">' + (v === null ? '<em class="sl-null">NULL</em>' : esc(show(v))) + '</span>'; }

  S.card = function (o) { // {title, alias, hue, cols, rows:[{v,lin,cls,hue[]}], badge, kind}
    var c = el('sl-card ' + (o.kind || '')); if (o.hue != null) c.setAttribute('data-hue', o.hue);
    if (o.key) c.setAttribute('data-key', o.key);
    c.setAttribute('role', 'table'); c.setAttribute('aria-label', o.title);
    var ws = widths(o.cols, o.rows.map(function (r) { return r.v; }));
    c.style.setProperty('--cols', ws.map(function (w) { return w + 'ch'; }).join(' '));
    c.style.setProperty('--cols2', ws.map(function (w, i) { var end = i === ws.length - 1, c = 'calc(' + w + 'ch + ' + (13 + (i ? 0 : 6) + (end ? 3 : 0)) + 'px)'; return end && w < 30 ? 'minmax(' + c + ',1fr)' : c; }).join(' '));
    c.innerHTML = '<div class="sl-card-h"><span class="sl-dot"></span><b>' + esc(o.title) + '</b>' + (o.alias && o.alias !== o.title ? '<i>' + esc(o.alias) + '</i>' : '') + '<span class="sl-badge">' + esc(o.badge) + '</span></div>' +
      '<div class="sl-cols" role="row">' + o.cols.map(function (x, i) { return '<span role="columnheader" class="' + (x.type === 'int' || x.type === 'num' || o.rows.some(function (r) { return typeof r.v[i] === 'number'; }) ? 'is-num' : '') + '"' + (o.colHue && o.colHue[i] != null ? ' data-hue="' + o.colHue[i] + '"' : '') + '>' + esc(x.name) + '</span>'; }).join('') + '</div>';
    var body = el('sl-rows');
    o.rows.forEach(function (r) {
      var n = el('sl-row' + (r.cls ? ' ' + r.cls : ''), r.v.map(function (v, i) { return cell(v, r.cell && r.cell[i], o.cols[i].type === 'int' || o.cols[i].type === 'num'); }).join('')); n.setAttribute('role', 'row');
      if (o.colHue) $$('.sl-cell', n).forEach(function (x, i) { if (o.colHue[i] != null) x.setAttribute('data-hue', o.colHue[i]); });
      if (r.lin) n._lin = r.lin; body.append(n);
    });
    if (!o.rows.length) body.append(el('sl-empty', o.empty || 'No rows'));
    c.append(body); return c;
  };

  /* spec: {tables:[{table,alias,columns,rows,before}], result, error, app, msg, scene, idle} */
  S.show = async function (spec, animate) {
    var tok = ++this.tok, self = this, live = function () { return tok === self.tok; };
    this.air.innerHTML = ''; this.svg.innerHTML = ''; this.pairs = []; this.world.classList.remove('has-focus', 'is-scene');
    this.spec = spec;
    if (spec.scene) { this.prev = null; return this.scene(spec.scene, animate, live); }

    // source tables
    var hue = {}, sameSrc = false, srcKey = spec.tables.map(function (t) { return t.table + ' ' + t.alias; }).join();
    sameSrc = this.prev && this.prev.srcKey === srcKey && this.src.children.length;
    this.src.innerHTML = '';
    spec.tables.forEach(function (t, i) {
      hue[t.alias] = i; if (hue[t.table] == null) hue[t.table] = i;
      var rows = t.rows.map(function (r) { return { v: r, lin: [t.table + '|' + t.alias + '|' + r._id] }; }), base = t.before;
      if (base) {
        var after = {}; t.rows.forEach(function (r) { after[r._id] = r; }); var old = {}; base.forEach(function (r) { old[r._id] = 1; });
        rows = base.map(function (r) { var a = after[r._id]; return a ? { v: a, was: r, cell: a.map(function (v, j) { return v !== r[j] ? 'is-changed' : ''; }), cls: a.some(function (v, j) { return v !== r[j]; }) ? 'is-updated' : '' } : { v: r, cls: 'is-deleted' }; })
          .concat(t.rows.filter(function (r) { return !old[r._id]; }).map(function (r) { return { v: r, cls: 'is-inserted' }; }));
      }
      self.src.append(self.card({ title: t.table, alias: t.alias, key: t.table + '|' + t.alias, hue: i % 4, cols: t.columns, rows: rows, badge: t.rows.length + (t.rows.length === 1 ? ' row' : ' rows') }));
    });
    this.src.hidden = !spec.tables.length;

    // result
    this.mid.innerHTML = '';
    var res = spec.result, sel = res && res.type === 'select', rc = null, limit = 12;
    if (spec.error) {
      rc = el('sl-card is-result is-error', '<div class="sl-card-h"><span class="sl-dot"></span><b>result</b><span class="sl-badge">error</span></div><div class="sl-err"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3.5v.01M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg><p>' + esc(spec.error) + '</p></div>');
    } else if (sel) {
      var hues = res.cols.map(function (c) { return c.src ? (hue[c.alias] != null ? hue[c.alias] : hue[c.src]) % 4 : 'x'; });
      rc = this.card({ title: 'result', cols: res.cols, colHue: hues, kind: 'is-result', badge: res.rows.length + (res.rows.length === 1 ? ' row' : ' rows'), empty: 'No rows matched',
        rows: res.rows.slice(0, limit).map(function (r) { return { v: r.v, lin: r.lin }; }) });
      if (res.rows.length > limit) $('.sl-rows', rc).append(el('sl-empty', 'and ' + (res.rows.length - limit) + ' more'));
    } else if (spec.msg) rc = el('sl-card is-result is-msg', '<div class="sl-card-h"><span class="sl-dot"></span><b>done</b></div><p>' + esc(spec.msg) + '</p>');
    else if (spec.idle) rc = el('sl-card is-result is-idle', '<div class="sl-card-h"><span class="sl-dot"></span><b>result</b><span class="sl-badge">no query yet</span></div><p>' + esc(spec.idle) + '</p>');
    if (rc) this.mid.append(rc);
    var app = spec.app ? this.app(spec) : null; if (app) this.mid.append(app);
    this.world.classList.toggle('is-solo', spec.tables.length < 2);
    this.fit();

    // colour buckets (GROUP BY) and partitions (OVER)
    var rowOf = {}; $$('.sl-row', this.src).forEach(function (n) { if (n._lin) rowOf[n._lin[0]] = n; });
    var find = function (l) { if (rowOf[l]) return rowOf[l]; var p = l.split('|'); for (var k in rowOf) { var q = k.split('|'); if (q[0] === p[0] && q[2] === p[2]) return rowOf[k]; } return null; };
    this.find = find;
    var resRows = rc && sel ? $$('.sl-row', rc) : [];
    if (sel) {
      var tint = res.rows.some(function (r) { return r.part != null; }) ? function (r) { return r.part; } : res.grouped ? function (r, i) { return i; } : null;
      if (tint) res.rows.slice(0, limit).forEach(function (r, i) { var g = tint(r, i); if (g == null) return; g = g % 6; if (resRows[i]) resRows[i].setAttribute('data-g', g); r.lin.forEach(function (l) { var n = find(l); if (n && !n.hasAttribute('data-g')) n.setAttribute('data-g', g); }); });
      res.cols.forEach(function (c) { if (!c.src) return; spec.tables.forEach(function (t, i) { if (t.alias !== c.alias && t.table !== c.src) return; $$('.sl-cols span', self.src.children[i]).forEach(function (h) { if (h.textContent === c.name) h.classList.add('is-picked'); }); }); });
    }
    // which source rows survive FROM + WHERE
    var keep = null;
    if (sel) { keep = new Set(); (res.pairs.length ? res.pairs : res.rows.map(function (r) { return r.lin; })).forEach(function (p) { p.forEach(function (l) { var n = find(l); if (n) keep.add(n); }); }); }
    this.pairs = sel ? res.pairs : [];
    var prev = this.prev; this.prev = { srcKey: srcKey, cols: sel ? res.cols.map(function (c) { return c.name; }).join() : null, rows: null };

    var mark = function (n) { n.classList.add(keep.has(n) ? 'is-kept' : 'is-dropped'); };
    var remember = function () { if (sel) { var m = {}; resRows.forEach(function (n) { m[n._lin.join('&')] = self.box(n); }); self.prev.rows = m; } };
    if (!animate || still) {
      if (keep) Object.keys(rowOf).forEach(function (k) { mark(rowOf[k]); });
      this.edges(false); remember(); this.world.classList.add('is-ready');
      return;
    }

    /* choreography */
    if (!sameSrc) Array.prototype.forEach.call(this.src.children, function (c, i) { anim(c, [{ opacity: 0, transform: 'translateY(18px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 80 }); });
    if (app) anim(app, [{ opacity: sameSrc ? 1 : 0, transform: sameSrc ? 'none' : 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 140 });
    var screen = app && $('.sl-screen', app), hideApp = function () { if (screen && (sel || spec.error)) screen.style.opacity = 0; }, showApp = function () {
      if (!screen) return; screen.style.opacity = '';
      $$('.sl-pop', screen).slice(0, 12).forEach(function (n, i) { anim(n, [{ opacity: 0, transform: 'translateY(10px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: i * 45 }); });
      $$('.sl-bar-fill', screen).forEach(function (n, i) { anim(n, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 620, delay: 80 + i * 60 }); });
      $$('.sl-linepath', screen).forEach(function (p) { var L = p.getTotalLength(); anim(p, [{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 900 }); });
    };
    hideApp(); resRows.forEach(function (n) { n.style.visibility = 'hidden'; });
    if (rc && !sel) { anim(rc, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 120 }); }
    await wait(sameSrc ? 120 : 420); if (!live()) return;

    if (spec.error) { showApp(); if (rc) anim(rc, [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
    if (!sel) { // INSERT / UPDATE / DELETE
      if (this.follow && rc) this.follow(rc);
      $$('.is-inserted', this.src).forEach(function (n) { anim(n, [{ opacity: 0, transform: 'translateX(-34px)' }, { opacity: 1, transform: 'none' }], { duration: 520 }); });
      $$('.is-changed', this.src).forEach(function (n, i) { anim(n, [{ transform: 'rotateX(90deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: i * 70 }); });
      $$('.is-deleted', this.src).forEach(function (n) { anim(n, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(26px)', opacity: .45 }], { duration: 520, fill: 'none' }); });
      showApp(); await wait(600); return;
    }

    // 1. scan: a beam walks each table and every row is kept or dropped
    var perRow = 70, longest = 0;
    Array.prototype.forEach.call(this.src.children, function (c) {
      var rows = $$('.sl-row', c); longest = Math.max(longest, rows.length);
      if (!rows.length) return;
      var beam = el('sl-beam'); $('.sl-rows', c).append(beam);
      var h = $('.sl-rows', c).offsetHeight;
      anim(beam, [{ transform: 'translateY(-10px)', opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { transform: 'translateY(' + h + 'px)', opacity: 0 }], { duration: rows.length * perRow + 160, easing: 'linear' }).then(function () { beam.remove(); });
      rows.forEach(function (n, i) { setTimeout(function () { if (live()) mark(n); }, 60 + i * perRow); });
    });
    await wait(longest * perRow + 180); if (!live()) return;

    // 2. join lines
    if (this.edges(true)) { await wait(560); if (!live()) return; }

    if (this.follow && rc) this.follow(rc);
    // 3. rows travel into the result. Rows already there glide to their new place.
    var old = prev && prev.rows && prev.cols === this.prev.cols && prev.srcKey === srcKey ? prev.rows : null;
    var gap = Math.max(26, Math.min(110, 900 / Math.max(1, resRows.length))), last = 0, dur = 620;
    resRows.forEach(function (n, i) {
      var to = self.box(n), was = old && old[n._lin.join('&')];
      if (was) { n.style.visibility = ''; anim(n, [{ transform: 'translate(' + (was.x - to.x) + 'px,' + (was.y - to.y) + 'px)' }, { transform: 'none' }], { duration: 560 }); return; }
      var from = n._lin.map(find).filter(Boolean), delay = i * gap; last = Math.max(last, delay);
      from.slice(0, 8).forEach(function (s, j) {
        var a = self.box(s), g = s.cloneNode(true); g.classList.add('sl-ghost'); g.setAttribute('data-hue', s.closest('.sl-card').getAttribute('data-hue'));
        g.style.width = a.w + 'px'; g.style.height = a.h + 'px'; g.style.setProperty('--cols', getComputedStyle(s.closest('.sl-card')).getPropertyValue('--cols'));
        self.air.append(g);
        var dx = to.x - a.x, dy = to.y - a.y, lift = Math.min(46, 14 + Math.abs(dx) * .08);
        var f = 'translate(', o = a.x + 'px,' + a.y + 'px)';
        anim(g, [
          { transform: f + o + ' scale(1)', opacity: 0 }, { transform: f + o + ' scale(1.05)', opacity: 1, offset: .12 },
          { transform: f + (a.x + dx * .55) + 'px,' + (a.y + dy * .5 - lift) + 'px) scale(1.03)', opacity: 1, offset: .55 },
          { transform: f + to.x + 'px,' + to.y + 'px) scale(' + Math.min(1, to.w / a.w) + ',1)', opacity: .1 }
        ], { duration: dur, delay: delay + j * 45, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both' }).then(function () { g.remove(); });
      });
      setTimeout(function () { if (!live()) return; n.style.visibility = ''; anim(n, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1.025)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 300 }); }, delay + (from.length ? dur * .82 : 0));
    });
    if (rc && !resRows.length) anim($('.sl-empty', rc), [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    await wait(resRows.length ? last + (old ? 420 : dur * .9) : 200); if (!live()) return;
    remember(); showApp(); await wait(420);
  };

  // lines between rows that were joined
  S.edges = function (animate) {
    var self = this, seen = {}, n = 0; this.svg.innerHTML = '';
    if (this.treeEdges) return this.treeEdges(false);
    if (!this.pairs || !this.find || this.src.children.length < 2) return 0;
    this.svg.setAttribute('width', this.world.offsetWidth); this.svg.setAttribute('height', this.world.offsetHeight);
    this.pairs.forEach(function (p) {
      for (var i = 0; i < p.length - 1; i++) {
        var a = self.find(p[i]), b = self.find(p[i + 1]); if (!a || !b || a === b) continue;
        var ca = a.closest('.sl-card'), cb = b.closest('.sl-card'); if (ca === cb) continue;
        var k = p[i] + '>' + p[i + 1]; if (seen[k] || n > 60) continue; seen[k] = 1;
        var A = self.box(a), B = self.box(b), d, x1, x2, y1 = A.y + A.h / 2, y2 = B.y + B.h / 2;
        if (Math.abs(A.x - B.x) < 60) { x1 = A.x + A.w; x2 = B.x + B.w; var bend = 26 + Math.abs(y2 - y1) * .1; d = 'M' + x1 + ' ' + y1 + 'C' + (x1 + bend) + ' ' + y1 + ' ' + (x2 + bend) + ' ' + y2 + ' ' + x2 + ' ' + y2; }
        else { if (A.x > B.x) { var T = A; A = B; B = T; T = y1; y1 = y2; y2 = T; } x1 = A.x + A.w; x2 = B.x; var m = (x1 + x2) / 2; d = 'M' + x1 + ' ' + y1 + 'C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2; }
        self.line(d, animate, n++, k, x2, y2, x1, y1);
      }
    });
    return n;
  };
  S.line = function (d, animate, i, key, x2, y2, x1, y1, cls) {
    var NS = 'http://www.w3.org/2000/svg', p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'sl-edge ' + (cls || '')); if (key) p.setAttribute('data-k', key); this.svg.append(p);
    [[x1, y1], [x2, y2]].forEach(function (c, j) { if (c[0] == null) return; var o = document.createElementNS(NS, 'circle'); o.setAttribute('cx', c[0]); o.setAttribute('cy', c[1]); o.setAttribute('r', 3); o.setAttribute('class', 'sl-edge-dot'); this.svg.append(o); if (animate) anim(o, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: i * 40 + j * 320 }); }, this);
    if (animate) { var L = p.getTotalLength(); anim(p, [{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 460, delay: i * 40 }); }
    return p;
  };

  // point at any row to see where it came from or where it went
  S.interact = function () {
    var self = this, w = this.world, r = this.root;
    var clear = function () { w.classList.remove('has-focus'); $$('.is-focus', w).forEach(function (n) { n.classList.remove('is-focus'); }); };
    var focus = function (row) {
      clear(); if (!row || !row._lin || !row._lin.length || !self.find) return;
      var isSrc = self.src.contains(row), set = new Set([row]), res = $$('.is-result .sl-row', w);
      if (isSrc) res.forEach(function (n) { if (n._lin.some(function (l) { return self.find(l) === row; })) { set.add(n); n._lin.forEach(function (l) { var s = self.find(l); if (s) set.add(s); }); } });
      else row._lin.forEach(function (l) { var s = self.find(l); if (s) set.add(s); });
      if (set.size < 2) return;
      w.classList.add('has-focus'); set.forEach(function (n) { n.classList.add('is-focus'); });
      $$('.sl-edge', w).forEach(function (p) { var k = p.getAttribute('data-k'); if (!k) return; k = k.split('>'); p.classList.toggle('is-focus', set.has(self.find(k[0])) && set.has(self.find(k[1]))); });
      $$('.sl-screen [data-row]', w).forEach(function (n) { var x = res[+n.getAttribute('data-row')]; if (x && set.has(x)) n.classList.add('is-focus'); });
    };
    var pick = function (e) { var n = e.target.closest('.sl-row'); if (n) return n; var c = e.target.closest('[data-row]'); return c ? $$('.is-result .sl-row', w)[+c.getAttribute('data-row')] : null; };
    w.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') focus(pick(e)); });
    w.addEventListener('pointerleave', clear);
    w.addEventListener('click', function (e) { var n = pick(e); if (n && !n.classList.contains('is-focus')) focus(n); else if (!n) clear(); });
    // drag to pan, ctrl + wheel to zoom
    var d = null;
    r.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) d = { x: e.clientX, y: e.clientY, l: r.scrollLeft, t: r.scrollTop }; });
    window.addEventListener('pointermove', function (e) { if (d) { r.scrollLeft = d.l - (e.clientX - d.x); r.scrollTop = d.t - (e.clientY - d.y); } });
    window.addEventListener('pointerup', function () { d = null; });
    r.addEventListener('wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); self.setZoom(self.zoom * (e.deltaY < 0 ? 1.1 : .9)); }, { passive: false });
    r.addEventListener('dblclick', function () { self.setZoom(1); });
  };

  /* ---------- the app on the phone ---------- */
  S.app = function (spec) {
    var a = spec.app, res = spec.result, body = '', cols, rows, idIdx;
    var frame = function (h) { return el('sl-phone', '<div class="sl-phone-top"><span></span></div><div class="sl-app-h"><small>Dabba</small><b>' + esc(a.title) + '</b></div><div class="sl-screen">' + h + '</div>'); };
    if (spec.error) return frame('<div class="sl-app-err sl-pop"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5m0 3v.01"/></svg><b>Something went wrong</b><span>The query failed, so there is nothing to show.</span></div>');
    if (a.from) { var t = spec.tables.filter(function (x) { return x.table === a.from; })[0]; if (!t) return null; cols = t.columns; rows = t.rows.map(function (r) { return { v: r }; }); }
    else if (res && res.type === 'select') { cols = res.cols; rows = res.rows; }
    else return frame('<div class="sl-skel"></div><div class="sl-skel"></div><div class="sl-skel"></div><span class="sl-wait">Waiting for data</span>');
    if (!rows.length) return frame('<div class="sl-app-none sl-pop">Nothing to show</div>');
    var isNum = cols.map(function (c, i) { return rows.some(function (r) { return typeof r.v[i] === 'number'; }) && !/(^|_)id$|^rn$|^level$|^week$|^manager_id$/.test(c.name); });
    var texts = cols.map(function (c, i) { return i; }).filter(function (i) { return !isNum[i] && !/(^|_)id$/.test(cols[i].name); }), nums = cols.map(function (c, i) { return i; }).filter(function (i) { return isNum[i]; });
    var last = nums[nums.length - 1];
    if (rows.length === 1 && !a.from && nums.length && !texts.length) body = rows[0].v.map(function (v, i) { return '<div class="sl-stat sl-pop" data-row="0"><b>' + esc(v === null ? 'NULL' : money(cols[i].name, v)) + '</b><span>' + esc(cols[i].name.replace(/_/g, ' ')) + '</span></div>'; }).join('');
    else if (a.view === 'line' && nums.length >= 2 && rows.length > 2) {
      var ys = rows.map(function (r) { return r.v[last]; }), ok = ys.filter(function (y) { return y !== null; }), hi = Math.max.apply(0, ok.concat(0)), lo = Math.min.apply(0, ok.concat(0)), W = 200, H = 120, px = function (i) { return 14 + i * (W - 28) / (rows.length - 1); }, py = function (y) { return 14 + (hi - y) / (hi - lo || 1) * (H - 28); };
      var pts = ys.map(function (y, i) { return y === null ? null : [px(i), py(y), i]; }).filter(Boolean);
      var segs = ''; pts.forEach(function (p, i) { segs += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
      body = '<div class="sl-chart"><span>' + esc(cols[last].name.replace(/_/g, ' ')) + '</span><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Line chart of ' + esc(cols[last].name) + '"><line x1="8" x2="' + (W - 8) + '" y1="' + py(0) + '" y2="' + py(0) + '" class="sl-axis"/><path class="sl-linepath" d="' + segs + '"/>' + pts.map(function (p) { return '<circle class="sl-pop" data-row="' + p[2] + '" cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join('') + '</svg><b>' + esc(money(cols[last].name, ys[ys.length - 1])) + '</b><small>latest</small></div>';
    } else if ((a.view === 'bars' || (res && res.grouped && !a.from)) && texts.length && nums.length) {
      var max = Math.max.apply(0, rows.map(function (r) { return Math.abs(r.v[last] || 0); })) || 1;
      body = rows.slice(0, 7).map(function (r, i) { return '<div class="sl-bar sl-pop" data-row="' + i + '"><span>' + esc(texts.map(function (t) { return show(r.v[t]); }).join(', ')) + '</span><b>' + esc(money(cols[last].name, r.v[last])) + '</b><i><u class="sl-bar-fill" style="width:' + Math.max(3, Math.abs(r.v[last] || 0) / max * 100) + '%"></u></i></div>'; }).join('');
    } else body = rows.slice(0, 7).map(function (r, i) {
      var ti = texts[0], idc = cols.map(function (c) { return c.name; }).indexOf('id'), title = ti != null ? r.v[ti] : idc >= 0 ? 'Order ' + r.v[idc] : show(r.v[0]), sub = texts.slice(1).map(function (t) { return show(r.v[t]); });
      var none = title === null;
      return '<div class="sl-item sl-pop" data-row="' + i + '"><u>' + esc(none ? '?' : String(title).charAt(0)) + '</u><span><b>' + (none ? '<em class="sl-null">NULL</em>' : esc(title)) + '</b>' + (sub.length ? '<small>' + esc(sub.join(', ')) + '</small>' : '') + '</span>' + (last != null ? '<strong>' + esc(money(cols[last].name, r.v[last])) + '</strong>' : '') + '</div>';
    }).join('') + (rows.length > 7 ? '<span class="sl-wait">' + (rows.length - 7) + ' more</span>' : '');
    return frame(body);
  };

  /* ---------- drawn scenes: index lookups and query plans ---------- */
  S.scene = async function (sc, animate, live) {
    var self = this; this.src.innerHTML = ''; this.mid.innerHTML = ''; this.src.hidden = false; this.world.classList.add('is-scene', 'is-solo'); this.find = null; this.treeEdges = null;
    if (sc.type === 'board') return this.board(sc, animate, live);
    if (sc.type === 'plan') {
      var box = el('sl-plan'); this.src.append(box);
      sc.nodes.forEach(function (n) { var d = el('sl-plan-n', '<b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span><i><u class="sl-bar-fill" style="width:' + Math.max(2, n[2]) + '%"></u></i>'); d.style.setProperty('--d', n[3]); box.append(d); });
      this.fit(); if (!animate || still) return;
      var ns = $$('.sl-plan-n', box).map(function (n, i) { return { n: n, d: sc.nodes[i][3], i: i }; }).sort(function (a, b) { return b.d - a.d || a.i - b.i; });
      ns.forEach(function (o, i) { anim(o.n, [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 150 + i * 420 }); anim($('.sl-bar-fill', o.n), [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 640, delay: 380 + i * 420 }); });
      return wait(600 + ns.length * 420);
    }
    var keys = []; for (var k = 101; k <= 112; k++) keys.push(k);
    var seek = sc.mode === 'seek', find = sc.find, wrap = el('sl-tree' + (seek ? '' : ' is-heap'));
    var node = function (ks, cls) { return '<div class="sl-node ' + cls + '">' + ks.map(function (x) { return '<span data-key="' + x + '">' + x + '</span>'; }).join('') + '</div>'; };
    if (seek) wrap.innerHTML = '<div class="sl-level">' + node([107], 'is-inner') + '</div><div class="sl-level">' + node([104], 'is-inner') + node([110], 'is-inner') + '</div><div class="sl-level is-leaves">' + [0, 3, 6, 9].map(function (i) { return node(keys.slice(i, i + 3), 'is-leaf'); }).join('') + '</div>';
    else wrap.innerHTML = '<div class="sl-heap">' + keys.map(function (x) { return '<span data-key="' + x + '">' + x + '<small></small></span>'; }).join('') + '</div>';
    var meter = el('sl-meter', '<div><b data-n>0</b><span>' + (seek ? 'index blocks read' : 'rows read') + '</span></div><div><b data-m>0</b><span>' + (find.length === 1 ? 'row found' : 'rows found') + '</span></div>');
    this.src.append(wrap); this.mid.append(meter); this.fit();
    var N = $('[data-n]', meter), M = $('[data-m]', meter), rd = 0, hit = 0;
    var bump = function (b, v) { b.textContent = v; if (animate) anim(b, [{ transform: 'translateY(-6px) scale(1.18)' }, { transform: 'none' }], { duration: 220 }); };
    if (!seek) {
      for (var i = 0; i < keys.length; i++) {
        var c = $('[data-key="' + keys[i] + '"]', wrap); if (animate) { await wait(150); if (!live()) return; }
        c.classList.add('is-read'); bump(N, ++rd); if (find.indexOf(keys[i]) >= 0) { c.classList.add('is-hit'); bump(M, ++hit); }
      }
      return;
    }
    var L = $$('.sl-level', wrap).map(function (l) { return $$('.sl-node', l); }), f = find[0], mid = f >= 107 ? 1 : 0, leaf = mid * 2 + (f >= (mid ? 110 : 104) ? 1 : 0);
    var links = [[L[0][0], L[1][0]], [L[0][0], L[1][1]], [L[1][0], L[2][0]], [L[1][0], L[2][1]], [L[1][1], L[2][2]], [L[1][1], L[2][3]]], hot = [];
    this.treeEdges = function () {
      self.svg.innerHTML = ''; self.svg.setAttribute('width', self.world.offsetWidth); self.svg.setAttribute('height', self.world.offsetHeight);
      links.forEach(function (l, i) { var A = self.box(l[0]), B = self.box(l[1]), x1 = A.x + A.w / 2, y1 = A.y + A.h, x2 = B.x + B.w / 2, y2 = B.y, my = (y1 + y2) / 2; self.line('M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + y2, false, 0, null, null, null, null, null, 'is-tree' + (hot.indexOf(i) >= 0 ? ' is-hot' : '')); });
    };
    this.treeEdges();
    var visit = function (n) { n.classList.add('is-read'); bump(N, ++rd); if (animate) anim(n, [{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 320 }); };
    var go = async function (idx) { hot.push(idx); self.treeEdges(); if (!animate || still) return; var p = self.svg.children[idx], len = p.getTotalLength(); anim(p, [{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: 360 }); await wait(380); };
    if (animate) { await wait(420); if (!live()) return; } visit(L[0][0]); if (animate) { await wait(520); if (!live()) return; }
    await go(mid); if (!live()) return; visit(L[1][mid]); if (animate) { await wait(520); if (!live()) return; }
    await go(2 + leaf); if (!live()) return; visit(L[2][leaf]);
    for (var q = 0; q < find.length; q++) {
      if (animate) { await wait(190); if (!live()) return; }
      var h = $('.is-leaf [data-key="' + find[q] + '"]', wrap), par = h.parentNode; if (!par.classList.contains('is-read')) visit(par);
      h.classList.add('is-hit'); bump(M, ++hit);
    }
  };

  /* ======================================================================
     Running SQL for the stage
     ====================================================================== */
  function freshDb(ora) { return new E.Database(D.tables, { ora: ora == null ? !!D.oracle : ora }); }
  function snap(db) { var o = {}; Object.keys(db.tables).forEach(function (n) { o[n] = db.tables[n].rows.slice(); }); return o; }
  function plan(db, sql, opt) { // -> stage spec
    opt = opt || {}; var before = snap(db), res = null, error = null, spec = { tables: [], app: opt.app };
    if (db.pl) db.pl.out = [];
    if (sql) try { res = db.run(sql); } catch (e) { if (!(e instanceof E.SqlError)) throw e; error = e.message; spec.pos = e.pos; }
    var used = [];
    if (res && res.used) used = res.used.slice();
    else if (sql) { try { E.tokenize(sql).forEach(function (t) { if ((t.k === 'id' || t.k === 'qid') && db.tables[t.v] && !used.some(function (u) { return u.table === t.v; })) used.push({ table: t.v, alias: t.v }); }); } catch (e) {} }
    if (opt.tables) used = opt.tables.map(function (t) { return { table: t, alias: t }; });
    else {
      if (opt.only) used = used.filter(function (u) { return opt.only.indexOf(u.alias) >= 0; });
      (opt.base || []).forEach(function (t) { if (!used.some(function (u) { return u.table === t; })) used.push({ table: t, alias: t }); });
      if (opt.base) used.sort(function (a, b) { return opt.base.indexOf(a.table) - opt.base.indexOf(b.table); });
    }
    used = used.filter(function (u) { return db.tables[u.table]; });
    spec.tables = used.slice(0, 4).map(function (u) {
      var t = db.tables[u.table], o = { table: u.table, alias: u.alias, columns: t.columns, rows: t.rows };
      if (!error && res && res.type !== 'select' && t.rows !== before[u.table]) { var was = before[u.table] || []; if (was.length !== t.rows.length || was.some(function (r, i) { return r !== t.rows[i]; })) o.before = was; }
      return o;
    });
    spec.result = res; spec.error = error;
    if (res && res.type === 'dml') spec.msg = res.count + (res.count === 1 ? ' row ' : ' rows ') + { INSERT: 'inserted', UPDATE: 'updated', DELETE: 'deleted' }[res.verb];
    if (res && res.msg) spec.msg = res.msg; if (db.pl && db.pl.out.length) spec.msg = db.pl.out.join('\n');
    if (res && res.type === 'tx') spec.msg = { BEGIN: 'Transaction started', COMMIT: 'Committed: the changes are permanent', ROLLBACK: db.ora ? 'Rolled back to the last commit' : 'Rolled back: every change undone', SAVEPOINT: 'Savepoint set' }[res.verb];
    if (!sql) spec.idle = 'Run a query to fill this';
    return spec;
  }
  function hueMap(spec) { var h = {}; spec.tables.forEach(function (t, i) { h[t.alias] = i % 4; if (h[t.table] == null) h[t.table] = i % 4; }); return h; }
  function pipeline(box, res) {
    if (!box) return; var st = res && res.type === 'select' ? res.stages : [];
    box.hidden = !st.length; box.innerHTML = st.map(function (s) { return '<li><span>' + esc(s.c) + '</span><b>' + s.n + '</b></li>'; }).join('');
    if (!still) $$('li', box).forEach(function (l, i) { anim(l, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 120 + i * 130 }); });
  }

  /* ---------- editor with colouring and tap-to-insert words ---------- */
  function Editor(host, onRun) {
    host.innerHTML = '<div class="sl-ed"><div class="sl-paint" aria-hidden="true"></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Write your SQL here"></textarea></div><div class="sl-keys" aria-label="Insert"></div>';
    var ta = $('textarea', host), pre = $('.sl-paint', host), self = this; this.ta = ta; this.host = host; this.hues = { _ci: 1 };
    this.paint = function () { pre.innerHTML = colour(ta.value, self.hues) + '\n'; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    ta.addEventListener('input', this.paint);
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun(); } });
    ta.addEventListener('focus', function () { document.body.classList.add('sl-typing'); });
    ta.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== ta) document.body.classList.remove('sl-typing'); }, 120); });
    var keys = $('.sl-keys', host);
    keys.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) e.preventDefault(); }); // keep the keyboard open
    keys.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var w = b.textContent, s = ta.selectionStart, v = ta.value, lead = s && !/[\s(.]$/.test(v.slice(0, s)) && w !== ',' ? ' ' : '';
      ta.setRangeText(lead + w + ' ', s, ta.selectionEnd, 'end'); self.paint(); ta.focus();
    });
  }
  Editor.prototype.set = function (sql, tables, words) {
    var h = { _ci: 1 }; tables.forEach(function (t, i) { h[t] = i % 4; }); this.hues = h; this.ta.value = sql;
    var cols = []; tables.slice(0, 3).forEach(function (t) { D.tables[t].columns.forEach(function (c) { if (cols.indexOf(c[0]) < 0) cols.push(c[0]); }); });
    $('.sl-keys', this.host).innerHTML = (words || ['SELECT', 'FROM', 'WHERE']).concat(['*', ',', '=', "''"]).map(function (w) { return '<button type="button">' + esc(w) + '</button>'; }).join('') + tables.slice(0, 4).map(function (t, i) { return '<button type="button" data-hue="' + i % 4 + '">' + t + '</button>'; }).join('') + cols.map(function (c) { return '<button type="button" class="is-col">' + c + '</button>'; }).join('');
    this.paint();
  };
  function judge(ch, sql) { // mark a practice answer
    var a = freshDb(ch.oracle), b = freshDb(ch.oracle), mine;
    try { mine = a.run(sql); } catch (e) { return { ok: false, why: e.message }; }
    var want = b.run(ch.a);
    if (ch.check) {
      var rows = function (d) { return { cols: d.tables[ch.check].columns, rows: d.tables[ch.check].rows.map(function (r) { return { v: Array.prototype.slice.call(r) }; }) }; };
      if (a.stack.length) return { ok: false, why: 'The transaction is still open. Finish it with COMMIT.' };
      var same = E.sameResult(rows(a), rows(b), false);
      return same.ok ? same : { ok: false, why: 'The ' + ch.check + ' table does not match the goal yet. Look at what changed below.' };
    }
    if (mine.type !== 'select') return { ok: false, why: 'This one needs a SELECT.' };
    return E.sameResult(mine, want, /ORDER BY[^)]*$/i.test(ch.a));
  }
  function wordsFor(sql) { var w = ['SELECT']; ['FROM', 'INSERT INTO', 'VALUES', 'ON CONFLICT', 'DO UPDATE SET', 'EXCLUDED', 'UPDATE', 'SET', 'DELETE', 'BEGIN;', 'COMMIT;', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN', 'JOIN', 'ON', 'WHERE', 'AND', 'OR', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC', 'LIMIT', 'WITH', 'RECURSIVE', 'UNION', 'EXCEPT', 'AS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'OVER', 'PARTITION BY', 'IS NULL', 'LIKE', 'BETWEEN', 'NOT EXISTS', 'DISTINCT', 'START WITH', 'CONNECT BY', 'PRIOR', 'ROLLUP', 'LISTAGG', 'WITHIN GROUP', 'PIVOT', 'FOR', 'IN', 'FETCH FIRST', 'ROWS ONLY', 'NVL', 'SUBSTR', 'ROUND', 'TRUNC', 'REGEXP_LIKE', 'DATE', 'COUNT', 'SUM', 'AVG', 'MAX', 'MIN'].forEach(function (k) { if (new RegExp('(^|[^A-Z])' + k.replace(/[;]/g, '\\;') + '([^A-Z]|$)').test(sql)) w.push(k); }); if (!/SELECT/.test(sql)) w.shift(); return w; }
  function starter(ch) { return /^\s*(SELECT|WITH)/.test(ch.a) ? (/^\s*WITH/.test(ch.a) ? 'WITH ' : 'SELECT ') : ''; }
  function tablesIn(sql) { var out = []; E.tokenize(sql).forEach(function (t) { if (t.k === 'id' && D.tables[t.v] && out.indexOf(t.v) < 0) out.push(t.v); }); return out; }
  function burst(host) {
    if (still || !host) return;
    for (var i = 0; i < 18; i++) { var p = el('sl-spark'); p.setAttribute('data-hue', i % 4); host.append(p); var a = Math.PI * 2 * i / 18, r = 50 + (i % 3) * 26; (function (p) { anim(p, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * r * 1.6 + 'px),calc(-50% + ' + Math.sin(a) * r + 'px)) rotate(' + i * 40 + 'deg) scale(.4)', opacity: 0 }], { duration: 800, fill: 'both' }).then(function () { p.remove(); }); })(p); }
  }

  /* ======================================================================
     PL/SQL debugger: plays the frames recorded by learn/oracle.js
     ====================================================================== */
  var LOCK = '<svg class="sl-lock" viewBox="0 0 24 24" aria-label="locked"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z"/></svg>';
  function Debugger(host, box, on) {
    var self = this; this.on = on; this.host = host; this.box = box; this.fr = []; this.k = -1; this.playing = false; this.speed = 1; this.follow = true;
    host.classList.add('is-dbg');
    host.innerHTML = '<div class="sl-dbg"><div class="sl-dc"><section data-p="err"></section><section data-p="acts"></section><section data-p="out"></section></div><div class="sl-dc"><section data-p="sql"></section><section data-p="curs"></section><section data-p="res"></section><section data-p="tabs"></section></div><div class="sl-air" aria-hidden="true"></div></div>';
    this.p = {}; $$('[data-p]', host).forEach(function (n) { self.p[n.getAttribute('data-p')] = n; }); this.air = $('.sl-air', host);
    var ico = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var bar = el('sl-ctl', '<p class="sl-note" data-note></p><div class="sl-ctl-b"><button type="button" data-c="back" aria-label="One line back">' + ico('M17 5v14L7 12zM5 5v14') + '</button><button type="button" data-c="play" aria-label="Play"><span class="i-play">' + ico('M7 4.5v15l12-7.5z') + '</span><span class="i-pause">' + ico('M8 5v14M16 5v14') + '</span></button><button type="button" data-c="fwd" aria-label="One line forward">' + ico('M7 5v14l10-7zM19 5v14') + '</button><input type="range" min="0" value="0" aria-label="Position in the run"><span data-at></span><button type="button" data-c="speed" aria-label="Playback speed">1x</button></div>');
    box.after(bar); this.bar = bar; this.note = $('[data-note]', bar); this.range = $('input', bar); this.at = $('[data-at]', bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return; var c = b.getAttribute('data-c');
      if (c === 'play') self.toggle(); else if (c === 'speed') { self.speed = self.speed === 1 ? 2 : self.speed === 2 ? .5 : 1; b.textContent = self.speed + 'x'; } else { self.pause(); self.follow = true; self.go(self.k + (c === 'fwd' ? 1 : -1), true); }
    });
    this.range.addEventListener('input', function () { self.pause(); self.go(+self.range.value, false); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (self.mid) self.mid(false); }).observe(box); // the step card can grow and squeeze the code
    host.addEventListener('touchmove', function () { self.follow = false; }, { passive: true });
  }
  var G = Debugger.prototype;
  G.load = function (src, opt) { // opt {blank: chosen option or null, trips}
    this.pause(); this.opt = opt || {}; var run = opt.blank ? src.replace('____', opt.blank) : src, idle = src.indexOf('____') >= 0 && !opt.blank;
    this.T = idle ? { frames: [], out: [], error: null, tables: [] } : window.SQLTipsOracle.trace(freshDb(), run); this.fr = this.T.frames; this.k = -1;
    this.box.innerHTML = src.split('\n').map(function (l) { return '<span class="sl-ln">' + (colour(l, {}) || ' ').replace('____', '<b class="sl-blank">' + (opt.blank ? esc(opt.blank) : '?') + '</b>') + '</span>'; }).join('') + '<u class="sl-jump" hidden></u>';
    this.lines = $$('.sl-ln', this.box); this.box.scrollTop = 0; this.box.scrollLeft = 0; this.bar.classList.toggle('is-idle', idle); this.range.max = Math.max(0, this.fr.length - 1);
    if (idle) { this.note.innerHTML = 'Pick what goes in the gap and the program runs'; this.note.className = 'sl-note'; var p = this.p; Object.keys(p).forEach(function (k) { p[k].innerHTML = ''; }); this.at.textContent = ''; } else this.go(0, false);
  };
  G.toggle = function () { if (this.playing) this.pause(); else this.play(); };
  G.pause = function () { clearTimeout(this.timer); if (!this.playing) return; this.playing = false; this.bar.classList.remove('is-playing'); $('[data-c="play"]', this.bar).setAttribute('aria-label', 'Play'); this.on.state(); };
  G.play = function () {
    if (!this.fr.length) return; var self = this; this.playing = true; this.follow = true; this.bar.classList.add('is-playing'); $('[data-c="play"]', this.bar).setAttribute('aria-label', 'Pause');
    if (this.k >= this.fr.length - 1) this.go(0, false); this.on.state();
    var hold = function () { var f = self.fr[self.k], seen = self.fr.slice(0, self.k).some(function (x) { return x.line === f.line && x.kind === f.kind; }); return (620 + f.note.length * (seen ? 6 : 15)) / self.speed; };
    var tick = function () { self.timer = setTimeout(function () { if (!self.playing) return; if (self.k < self.fr.length - 1) { self.go(self.k + 1, true); if (self.k < self.fr.length - 1) tick(); else self.timer = setTimeout(function () { self.pause(); }, 500 / self.speed); } }, hold()); };
    if (this.fr.length === 1) { this.pause(); this.on.end(); return; } tick();
  };
  function dval(v, was, first) { // was = the same value one frame earlier
    var ch = function (a, b) { return !first && JSON.stringify(a) !== JSON.stringify(b) ? ' is-new' : ''; };
    if (v === null || v === undefined) return '<em class="sl-null">NULL</em>';
    if (v.rec) return '<span class="sl-rec">' + v.rec.map(function (f, i) { var w = was && was.rec && was.rec[i] ? was.rec[i][1] : null; return '<span class="' + ch(f[1], w) + '"><small>' + esc(f[0]) + '</small>' + dval(f[1], w, true) + '</span>'; }).join('') + '</span>';
    if (v.coll) { var m = {}; if (was && was.coll) was.coll.forEach(function (x) { m[x[0]] = x[1]; }); return v.coll.length ? '<span class="sl-rec is-coll">' + v.coll.map(function (f) { return '<span class="' + ch(f[1], m[f[0]] === undefined ? {} : m[f[0]]) + '"><small>' + esc(f[0]) + '</small>' + dval(f[1], null, true) + '</span>'; }).join('') + '</span>' : '<em class="sl-null">empty</em>'; }
    if (v.cur) return '<span class="sl-v is-ref">open cursor</span>';
    return '<span class="sl-v is-' + typeof v + '">' + (typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? esc(v).replace(/^ +| +$/g, function (s) { return s.replace(/ /g, '\u00b7'); }) : esc(show(v))) + '</span>';
  }
  G.go = function (k, animate) {
    if (k < 0 || k >= this.fr.length) return; var self = this, f = this.fr[k], b = this.fr[k - 1] || null, fwd = animate && k === this.k + 1 && !still, T = this.T, P = this.p; this.k = k; this.air.innerHTML = '';
    var bad = f.kind === 'raise' || f.kind === 'fail' || f.kind === 'unwind', card = Stage.prototype.card;

    // code: the line that just ran, and the jump from an error to its handler
    this.lines.forEach(function (l, i) { l.className = 'sl-ln' + (i + 1 === f.line ? bad ? ' is-on is-err' : f.kind === 'catch' ? ' is-on is-catch' : ' is-on' : f.from === i + 1 ? ' is-err' : ''); });
    var on = this.lines[f.line - 1], jump = $('.sl-jump', this.box), from = f.from && f.from !== f.line && this.lines[f.from - 1]; jump.hidden = !from;
    if (from) { var y1 = from.offsetTop + from.offsetHeight / 2, y2 = on.offsetTop + on.offsetHeight / 2; jump.style.top = Math.min(y1, y2) + 'px'; jump.style.height = Math.abs(y2 - y1) + 'px'; if (fwd) anim(jump, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 480 }); }
    this.mid = on && function (smooth) { var y = (from && Math.abs(from.offsetTop - on.offsetTop) < self.box.clientHeight - 40 ? (from.offsetTop + on.offsetTop) / 2 : on.offsetTop) - self.box.clientHeight / 2 + on.offsetHeight / 2; self.box.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' }); }; if (on) this.mid(fwd);
    this.note.innerHTML = fmt(f.note); this.note.className = 'sl-note' + (bad ? ' is-bad' : f.kind === 'catch' ? ' is-catch' : ''); if (fwd) anim(this.note, [{ opacity: .2, transform: 'translateX(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
    this.range.value = k; this.range.style.setProperty('--at', this.fr.length > 1 ? k / (this.fr.length - 1) : 1); this.at.textContent = (k + 1) + '/' + this.fr.length;

    // variables, newest call on top
    P.acts.innerHTML = f.acts.map(function (a, i) {
      var was = {}; if (b && b.acts[i] && b.acts[i].title === a.title) b.acts[i].vars.forEach(function (v) { was[v.n] = v; }); var fresh = !b || !b.acts[i] || b.acts[i].title !== a.title;
      return '<div class="sl-act' + (i === f.acts.length - 1 ? ' is-top' : '') + (fresh && b ? ' is-in' : '') + '"><div class="sl-act-h"><b>' + esc(a.title) + '</b><span>' + esc(a.kind) + '</span></div>' + (a.vars.length ? a.vars.map(function (v) { var w = was[v.n], c = !fresh && (!w || JSON.stringify(w.v) !== JSON.stringify(v.v)); return '<div class="sl-var' + (c ? ' is-new' : '') + '" data-v="' + esc(v.n) + '"><span><b>' + esc(v.n) + '</b><small>' + esc(v.t) + '</small></span>' + dval(v.v, w && w.v, fresh) + '</div>'; }).join('') : '<p>No variables</p>') + '</div>';
    }).reverse().join('');

    // cursors: the pointer moves down the rows
    P.curs.innerHTML = '';
    f.curs.forEach(function (c, ci) {
      var old = b && b.curs[ci] && b.curs[ci].name === c.name ? b.curs[ci].pos : 0, n = card({ title: c.name, hue: 2, cols: c.cols, badge: c.pos === 0 ? 'before the first row' : c.pos > c.rows.length || c.done ? 'no more rows' : 'row ' + c.pos + ' of ' + c.rows.length, kind: 'is-cursor', rows: c.rows.map(function (r, i) { return { v: r, cls: i < c.pos - c.step || c.done ? 'is-read' : i < c.pos ? 'is-now' : '' }; }) });
      P.curs.append(n); var rs = $$('.sl-row', n), pt = el('sl-ptr', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l15 8-15 8z"/></svg>'), body = $('.sl-rows', n); body.append(pt);
      var y = function (pos) { return !rs.length || pos < 1 ? -22 : pos > rs.length ? rs[rs.length - 1].offsetTop + 24 : rs[pos - 1].offsetTop; }; var yn = y(c.done ? c.rows.length + 1 : c.pos); pt.style.transform = 'translateY(' + yn + 'px)'; if (fwd) anim(pt, [{ transform: 'translateY(' + y(old) + 'px)' }, { transform: 'translateY(' + yn + 'px)' }], { duration: 380 });
    });

    // text of a dynamic statement
    var sql = f.sql || (b && b.sql); P.sql.innerHTML = sql ? '<div class="sl-act"><div class="sl-act-h"><b>Text to run</b></div><pre>' + colour(sql, {}) + '</pre></div>' : '';

    // tables, with this frame's changes marked
    P.tabs.innerHTML = '';
    T.tables.forEach(function (name, ti) {
      var t = f.tabs[name], w = b && b.tabs[name]; if (!t) return; var hit = f.hit && f.hit[name] || [], lk = f.locks[name] || [], old = {}; if (w) w.rows.forEach(function (r) { old[r._id] = r; });
      var now = {}; t.rows.forEach(function (r) { now[r._id] = 1; });
      var list = t.rows.map(function (r) { var o = old[r._id], add = b && !o; return { v: r, id: r._id, cls: (add ? 'is-inserted' : o && o !== r ? 'is-updated' : '') + (hit.indexOf(r._id) >= 0 ? ' is-kept' : '') + (lk.indexOf(r._id) >= 0 ? ' is-locked' : ''), cell: o ? r.map(function (v, i) { return v !== o[i] ? 'is-changed' : ''; }) : null }; });
      if (w) w.rows.forEach(function (r, i) { if (!now[r._id]) list.splice(Math.min(i, list.length), 0, { v: r, cls: 'is-deleted' }); });
      var dirty = f.dirty.indexOf(name) >= 0, n = card({ title: name, hue: ti % 2, cols: t.columns, rows: list, badge: dirty ? 'not committed' : t.rows.length + (t.rows.length === 1 ? ' row' : ' rows'), kind: dirty ? 'is-dirty' : '', empty: 'No rows yet' }); n.setAttribute('data-t', name);
      $$('.is-locked', n).forEach(function (r) { r.insertAdjacentHTML('beforeend', LOCK); }); P.tabs.append(n);
      if (fwd) { $$('.is-inserted', n).forEach(function (r) { anim(r, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 460 }); }); $$('.is-changed', n).forEach(function (c, i) { anim(c, [{ transform: 'rotateX(90deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 50 }); }); }
    });
    // rows a query returned, or rows piped so far
    P.res.innerHTML = ''; if (f.res) P.res.append(card({ title: 'result', kind: 'is-result', cols: f.res.cols, rows: f.res.rows.map(function (r) { return { v: r }; }), badge: f.res.rows.length + ' rows' }));
    else if (f.pipe) P.res.innerHTML = '<div class="sl-act is-top"><div class="sl-act-h"><b>Sent to the query</b><span>' + f.pipe.length + (f.pipe.length === 1 ? ' row' : ' rows') + '</span></div><div class="sl-pipeout">' + dval({ coll: f.pipe.map(function (v, i) { return [i + 1, v && v.rec ? v.rec.map(function (x) { return x[1]; }).join(', ') : v]; }) }, { coll: (b && b.pipe || []).map(function (v, i) { return [i + 1, v && v.rec ? v.rec.map(function (x) { return x[1]; }).join(', ') : v]; }) }, false) + '</div></div>';

    // printed lines and the final error
    var lines = T.out.slice(0, f.out), said = f.out > (b ? b.out : 0), show1 = T.out.length || T.error || this.opt.trips;
    P.out.innerHTML = show1 ? '<div class="sl-cons"><div class="sl-act-h"><b>Output</b>' + (this.opt.trips ? '<span class="sl-trips">Trips to SQL <b>' + f.trips + '</b></span>' : '') + '</div>' + (lines.length ? lines.map(function (l, i) { return '<p' + (said && i === lines.length - 1 ? ' class="is-said"' : '') + '>' + (esc(l) || ' ') + '</p>'; }).join('') : f.kind === 'fail' ? '' : '<p class="is-none">Nothing printed yet</p>') + (f.kind === 'fail' ? '<p class="is-err">' + esc(f.err) + '</p>' : '') + '</div>' : '';
    P.err.innerHTML = '';

    var q = function (s, r) { return $(s, r || self.host); }, seenIt = null, also = null, top = P.acts.firstChild, vEl = f.v && top && $$('.sl-var', top).filter(function (n) { return n.getAttribute('data-v') === f.v; })[0];
    if (!vEl && f.v) vEl = $$('.sl-var', P.acts).filter(function (n) { return n.getAttribute('data-v') === f.v; })[0];
    if (f.fly) { also = P.curs.lastChild; seenIt = vEl; } else if (vEl) { seenIt = vEl; also = f.hit ? q('.is-kept', P.tabs) : null; } else if (f.res) seenIt = P.res; else if (f.kind === 'out' || f.kind === 'fail' || (f.kind === 'end' && T.out.length)) { seenIt = P.out; also = top; } else if (f.hot) seenIt = q('[data-t="' + f.hot + '"]') || P.tabs; else if (f.kind === 'pipe') seenIt = P.res; else if (f.kind === 'open') seenIt = P.curs.lastChild; else if (f.kind === 'call' || f.kind === 'decl') seenIt = top; else if (f.kind === 'text') seenIt = P.sql;
    if (fwd) {
      $$('.is-new', P.acts).forEach(function (n) { anim(n, [{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 420 }); });
      $$('.is-in', P.acts).forEach(function (n) { anim(n, [{ opacity: 0, transform: 'translateY(-16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); });
      var sd = q('.is-said', P.out); if (sd) anim(sd, [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
      if (bad) anim(this.bar.previousSibling, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      this.fly(f, vEl);
    }
    if (animate) this.reveal(seenIt, also);
    this.on.state(); if (k === this.fr.length - 1) this.on.end();
  };
  G.fly = function (f, to) { // copy a row from the cursor or table into the variable
    if (!to) return; var from = f.fly ? $$('.is-now', this.p.curs) : f.hit ? $$('.is-kept', this.p.tabs) : [], base = $('.sl-dbg', this.host).getBoundingClientRect(), z = to.getBoundingClientRect(), air = this.air;
    from.slice(0, 5).forEach(function (r, i) {
      var a = r.getBoundingClientRect(), g = r.cloneNode(true); g.className = 'sl-row sl-ghost'; g.setAttribute('data-hue', f.fly ? 2 : 0); g.style.width = a.width + 'px'; g.style.height = a.height + 'px'; g.style.setProperty('--cols', getComputedStyle(r.closest('.sl-card')).getPropertyValue('--cols')); air.append(g);
      var p = function (x, y) { return 'translate(' + (x - base.left) + 'px,' + (y - base.top) + 'px)'; };
      anim(g, [{ transform: p(a.left, a.top), opacity: 0 }, { transform: p(a.left, a.top) + ' scale(1.04)', opacity: 1, offset: .15 }, { transform: p(z.left + 20, z.top + 4) + ' scale(.6)', opacity: .1 }], { duration: 520, delay: i * 50, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both' }).then(function () { g.remove(); });
    });
  };
  G.reveal = function (a, b) { // keep what changed between the pinned code and the step card
    if (!a || !phone.matches || !this.follow || document.body.classList.contains('sl-past')) return;
    var hi = $('.sl-code').getBoundingClientRect().bottom + 8, lo = innerHeight - $('.sl-coach').offsetHeight - 8, r = a.getBoundingClientRect(), t = r.top, m = r.bottom;
    if (b) { var s = b.getBoundingClientRect(); if (Math.max(m, s.bottom) - Math.min(t, s.top) <= lo - hi) { t = Math.min(t, s.top); m = Math.max(m, s.bottom); } }
    var by = m > lo ? Math.min(m - lo, t - hi) : t < hi ? t - hi : 0; if (Math.abs(by) > 6) scrollBy({ top: by, behavior: still ? 'auto' : 'smooth' });
  };

  /* ---------- drawn lanes: sessions, partitions, who may do what ---------- */
  S.board = async function (sc, animate, live) {
    var self = this, w = el('sl-board'); this.src.append(w);
    sc.lanes.forEach(function (l) { w.append(el('sl-lane', '<b>' + esc(l.t) + '</b><small>' + esc(l.s) + '</small>' + l.items.map(function (x) { return '<span class="sl-chip' + (x[1] ? ' is-' + x[1] : '') + '" data-n="' + esc(x[0]) + '"><b>' + esc(x[0]) + '</b>' + (x[2] ? '<i>' + esc(x[2]) + '</i>' : '') + '</span>'; }).join(''))); });
    if (sc.foot) this.mid.append(el('sl-meter', sc.foot.map(function (f) { return '<div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('')));
    this.fit(); var lanes = $$('.sl-lane', w);
    // a session that waits is tied to the row it is waiting for
    this.treeEdges = function (an) {
      self.svg.innerHTML = ''; self.svg.setAttribute('width', self.world.offsetWidth); self.svg.setAttribute('height', self.world.offsetHeight);
      lanes.forEach(function (l, i) { $$('.is-wait', l).forEach(function (x) { lanes.forEach(function (m, j) { if (i === j) return; $$('.is-hit', m).forEach(function (h) { if (h.getAttribute('data-n') !== x.getAttribute('data-n')) return; var A = self.box(i < j ? x : h), B = self.box(i < j ? h : x), x1 = A.x + A.w, y1 = A.y + A.h / 2, x2 = B.x, y2 = B.y + B.h / 2, c = (x1 + x2) / 2; self.line('M' + x1 + ' ' + y1 + 'C' + c + ' ' + y1 + ' ' + c + ' ' + y2 + ' ' + x2 + ' ' + y2, an, 0, null, x2, y2, x1, y1, 'is-waiting'); }); }); }); });
    };
    this.treeEdges(false); if (!animate || still) return; this.svg.innerHTML = '';
    lanes.forEach(function (l, i) { anim(l, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 110 }); $$('.sl-chip', l).forEach(function (c, j) { anim(c, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 260 + i * 110 + j * 110 }); }); });
    await wait(820); if (live() && this.treeEdges) this.treeEdges(true); await wait(500);
  };

  /* ======================================================================
     Lesson player
     ====================================================================== */
  function lesson() {
    var stage = D.pl ? { show: function () { return Promise.resolve(); }, setZoom: function () {} } : new Stage($('.sl-stage')), i = -1, n = D.steps.length + (D.try ? 1 : 0), auto = false, autoT, ora = store.get().ora || false, lastLines = [], ed = null, moved = false;
    var ui = { coach: $('.sl-coach'), title: $('[data-title]'), text: $('[data-text]'), warn: $('[data-warn]'), back: $('[data-back]'), next: $('[data-next]'), segs: $('[data-segs]'), num: $('[data-num]'), code: $('[data-code]'), edit: $('[data-edit]'), run: $('[data-run]'), pipe: $('[data-pipe]'), dia: $('[data-dialect]'), play: $('[data-play]'), chips: $('.sl-steps'), say: $('[data-say]'), help: $('[data-help]') };
    ui.segs.innerHTML = new Array(n + 1).join('<i></i>');
    var ran = {}, opts = $('[data-opts]'), chosen = null, dbg = D.pl ? new Debugger($('.sl-stage'), ui.code, { state: function () { nextLabel(); }, end: function () { ran[i] = 1; nextLabel(); if (isTry(i) && chosen != null) verdict(); } }) : null;
    function lean(v) { document.body.classList.toggle('sl-lean', v); }
    function openPl(k, s) {
      lean(false); chosen = null; opts.hidden = !!s; ui.edit.hidden = ui.run.hidden = ui.help.hidden = true; ui.code.hidden = false; ui.pipe.hidden = true; ui.dia.hidden = true;
      if (!s) opts.innerHTML = D.try.opts.map(function (o, j) { return '<button type="button" value="' + j + '">' + esc(o) + '</button>'; }).join('');
      dbg.load(s ? s.pl : D.try.pl, { blank: null, trips: s && s.trips }); nextLabel(); if (phone.matches && moved) settle(); moved = true;
    }
    function choose(j) { chosen = j; ui.say.hidden = true; lean(true); $$('button', opts).forEach(function (b, x) { b.className = ''; b.setAttribute('aria-pressed', x === j); }); dbg.load(D.try.pl, { blank: D.try.opts[j] }); dbg.play(); }
    function verdict() {
      var ok = chosen === D.try.a, b = $$('button', opts)[chosen]; if (!ui.say.hidden) return; b.className = ok ? 'is-ok' : 'is-no'; ui.say.innerHTML = ''; say(ok, ''); ui.say.innerHTML = (ok ? 'Correct. ' : 'Not quite. ') + fmt(D.try.why); requestAnimationFrame(function () { if (dbg.mid) dbg.mid(false); dbg.reveal(dbg.p.out); });
      if (ok) { store.set(function (x) { x.solved[D.slug] = 1; x.done[D.slug] = 1; }); nextLabel(); burst(ui.say); }
    }
    function isTry(k) { return !!D.try && k === D.steps.length; }
    function go(k, animate) {
      if (k < 0 || k >= n) return; var changed = k !== i, back = k < i; i = k; clearTimeout(autoT);
      var tr = isTry(k), s = tr ? null : D.steps[k];
      ui.title.textContent = tr ? 'Your turn' : s.title; ui.text.innerHTML = fmt(tr ? D.try.q : s.text); ui.warn.hidden = tr || !s.warn;
      ui.num.textContent = 'Step ' + (k + 1) + ' of ' + n; ui.say.hidden = true; ui.help.hidden = !tr;
      $$('i', ui.segs).forEach(function (x, j) { x.className = j < k ? 'is-past' : j === k ? 'is-now' : ''; });
      $$('button', ui.chips).forEach(function (b, j) { b.classList.toggle('is-past', j < k); if (j === k) { b.setAttribute('aria-current', 'step'); var p = b.parentNode.parentNode; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' }); } else b.removeAttribute('aria-current'); });
      ui.back.disabled = k === 0; nextLabel();
      if (changed && !still) $$('[data-title],[data-text]', ui.coach).forEach(function (e, j) { anim(e, [{ opacity: 0, transform: 'translateX(' + (back ? -14 : 14) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: j * 50 }); });
      try { history.replaceState(null, '', '#' + (tr ? 'try' : k + 1)); } catch (e) {}
      store.set(function (st) { st.last = { slug: D.slug, title: D.title, step: tr ? 'try' : k + 1 }; if (k >= D.steps.length - 1) st.done[D.slug] = 1; });
      ui.edit.hidden = ui.run.hidden = !tr; ui.code.hidden = tr;
      if (dbg) return openPl(k, s);
      if (tr) return openTry();
      var db = freshDb(); if (D.carry) D.steps.slice(0, k).forEach(function (p) { if (p.sql && !p.scene) try { db.run(p.sql); } catch (e) {} });
      var spec = s.scene ? { scene: s.scene, tables: [] } : plan(db, s.sql, { app: s.app || D.app, tables: s.tables, only: s.only, base: D.show });
      if (!s.scene) stage.treeEdges = null;
      code(s, spec); pipeline(ui.pipe, spec.result);
      if (animate !== false && phone.matches && changed && moved) settle(); moved = true;
      stage.show(spec, animate !== false).then(function () { if (auto && i === k) autoT = setTimeout(function () { if (auto) (i < n - 1 && !isTry(i + 1)) ? go(i + 1) : setAuto(false); }, 1600 + s.text.length * 28); });
    }
    // on a phone, scroll just enough that the rows can be seen landing above the step card
    stage.follow = function (card) {
      if (!phone.matches) return; var floor = innerHeight - (document.body.classList.contains('sl-past') ? 0 : ui.coach.offsetHeight) - 12, c = card.getBoundingClientRect(), by = Math.min(c.bottom - floor, c.top - 12);
      if (by > 8) scrollBy({ top: by, behavior: still ? 'auto' : 'smooth' });
    };
    function settle() { // on a phone, bring the code and stage back into view
      var y = $('.sl-app').getBoundingClientRect().top + scrollY - 8; if (Math.abs(scrollY - y) > 12) scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
    }
    function nextLabel() {
      if (dbg && !isTry(i) && !ran[i]) { $('span', ui.next).textContent = dbg.playing ? 'Pause' : dbg.k > 0 ? 'Continue' : 'Run it'; ui.next.classList.remove('is-quiet'); return; }
      var end = i === n - 1, lab = end ? (D.next ? 'Next lesson' : 'All lessons') : isTry(i + 1) ? 'Try it yourself' : 'Next';
      $('span', ui.next).textContent = lab; ui.next.classList.toggle('is-quiet', !!isTry(i) && !store.get().solved[D.slug]);
    }
    function code(s, spec) {
      var useOra = ora && s.ora, sql = (useOra ? s.ora : s.sql) || '-- no query yet', hues = hueMap(spec), hl = useOra ? [] : s.hl || [];
      if (s.scene) hues = { orders: 0, customers: 1 };
      ui.dia.hidden = !s.ora; $$('button', ui.dia).forEach(function (b) { b.setAttribute('aria-pressed', (b.value === 'ora') === !!ora); });
      var lines = sql.split('\n');
      ui.code.innerHTML = lines.map(function (l, j) { return '<span class="sl-ln' + (hl.indexOf(j + 1) >= 0 ? ' is-hl' : '') + (lastLines.indexOf(l) < 0 ? ' is-new' : '') + '">' + (colour(l, hues) || ' ') + '</span>'; }).join('');
      if (!still) $$('.is-new', ui.code).forEach(function (l, j) { anim(l, [{ clipPath: 'inset(0 100% 0 0)', opacity: .4 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 420, delay: j * 60 }); });
      lastLines = lines;
    }
    function openTry() {
      var ch = D.try, tb = tablesIn(ch.a); ui.dia.hidden = true; stage.treeEdges = null;
      if (!ed) { ed = new Editor(ui.edit, runTry); ed.set(starter(ch), tb, wordsFor(ch.a)); }
      ui.pipe.hidden = true; $('[data-hint]').hidden = !ch.hint;
      var db = freshDb(); stage.show(plan(db, '', { app: D.app, tables: tb }), true);
      if (phone.matches) settle();
    }
    function runTry() {
      var sql = ed.ta.value, ch = D.try, spec = plan(freshDb(), sql, { app: Object.assign({}, D.app, { title: 'Your result' }) }), r = judge(ch, sql);
      if (!spec.tables.length) spec.tables = plan(freshDb(), '', { tables: tablesIn(ch.a) }).tables;
      ed.ta.blur(); pipeline(ui.pipe, spec.result); say(r.ok, r.ok ? 'Correct. That is exactly the result we wanted.' : spec.error ? spec.error : r.why);
      if (r.ok) { store.set(function (s) { s.solved[D.slug] = 1; s.done[D.slug] = 1; }); nextLabel(); burst(ui.say); }
      if (phone.matches) { var t = $('.sl-stagewrap').getBoundingClientRect(); if (t.top < 0 || t.top > innerHeight * .4) scrollTo({ top: t.top + scrollY - 8, behavior: still ? 'auto' : 'smooth' }); }
      stage.show(spec, true);
    }
    function say(ok, msg) { ui.say.hidden = false; ui.say.className = 'sl-say ' + (ok ? 'is-ok' : 'is-no'); ui.say.textContent = msg; anim(ui.say, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); }
    function next() { if (dbg && !isTry(i) && !ran[i]) { if (!dbg.playing) lean(true); dbg.toggle(); return; } if (i < n - 1) go(i + 1); else location.href = D.next ? '/learn/' + D.next + '/' : '/learn/'; }
    function setAuto(v) { if (!ui.play) return; auto = v; ui.play.setAttribute('aria-pressed', v); ui.play.setAttribute('aria-label', v ? 'Pause' : 'Play all steps'); if (v) { if (isTry(i) || i === D.steps.length - 1) go(0); else go(i); } else clearTimeout(autoT); }

    ui.next.addEventListener('click', function () { setAuto(false); next(); }); ui.back.addEventListener('click', function () { setAuto(false); go(i - 1); });
    ui.chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { setAuto(false); go(+b.value); } });
    ui.run.addEventListener('click', runTry);
    if (dbg) { opts.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) choose(+b.value); }); $('[data-more]').addEventListener('click', function () { lean(false); }); dbg.bar.addEventListener('click', function (e) { if (e.target.closest('[data-c]')) lean(true); }); }
    if (ui.play) ui.play.addEventListener('click', function () { setAuto(!auto); });
    if (ui.play) $('[data-replay]').addEventListener('click', function () { stage.prev = null; if (isTry(i)) runTry(); else go(i); });
    ui.dia.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ora = b.value === 'ora'; store.set(function (s) { s.ora = ora; }); code(D.steps[i], stage.spec); });
    $('[data-hint]').addEventListener('click', function () { say(true, D.try.hint); ui.say.className = 'sl-say'; });
    $('[data-answer]').addEventListener('click', function () { ed.ta.value = D.try.a; ed.paint(); runTry(); });
    zoomers(stage);
    // swipe the step card on a phone
    var tx = null; ui.coach.addEventListener('touchstart', function (e) { tx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    ui.coach.addEventListener('touchend', function (e) { if (!tx) return; var dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1]; tx = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) { setAuto(false); if (dx < 0) { if (i < n - 1) go(i + 1); } else go(i - 1); } });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || $('.search-modal-backdrop.open')) return;
      if (e.key === 'ArrowRight' && i < n - 1) { setAuto(false); go(i + 1); } else if (e.key === 'ArrowLeft') { setAuto(false); go(i - 1); }
      else if (dbg) { if (e.key === 'p') { lean(true); dbg.toggle(); } else if (e.key === '.' || e.key === ',') { dbg.pause(); dbg.go(dbg.k + (e.key === '.' ? 1 : -1), true); } else return; }
      else if (e.key === 'p') setAuto(!auto); else if (e.key === 'r') $('[data-replay]').click(); else if (e.key === 'f') stage.setZoom(1); else return;
      e.preventDefault();
    });
    // the step card steps aside once the reader scrolls down to the notes
    if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { document.body.classList.toggle('sl-past', !x[0].isIntersecting && x[0].boundingClientRect.top < 0); }).observe($('.sl-app'));
    var room = function () { document.body.style.setProperty('--coach', ui.coach.offsetHeight + 'px'); }; if ('ResizeObserver' in window) new ResizeObserver(room).observe(ui.coach);
    var h = location.hash.slice(1), start = h === 'try' && D.try ? D.steps.length : Math.max(0, Math.min(D.steps.length - 1, (parseInt(h, 10) || 1) - 1));
    window.addEventListener('hashchange', function () { var h = location.hash.slice(1), k = h === 'try' ? D.steps.length : parseInt(h, 10) - 1; if (k >= 0 && k !== i) go(k); });
    go(start);
  }
  function zoomers(stage) { $$('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { var z = +b.getAttribute('data-zoom'); stage.setZoom(z ? stage.zoom * z : 1); }); }); }

  /* ======================================================================
     Playground
     ====================================================================== */
  function playground() {
    var stage = new Stage($('.sl-stage')), ui = { pipe: $('[data-pipe]'), say: $('[data-say]'), task: $('[data-task]') }, ch = null, ora = !!store.get().ora, db = freshDb(ora), dia = $('[data-dialect]');
    function mode(v) { if (v !== ora) { ora = v; db = freshDb(ora); } $$('button', dia).forEach(function (b) { b.setAttribute('aria-pressed', (b.value === 'ora') === ora); b.disabled = !!ch; }); }
    dia.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; mode(b.value === 'ora'); store.set(function (s) { s.ora = ora; }); if (!/^\s*$/.test(ed.ta.value)) run(); });
    var ed = new Editor($('[data-edit]'), run), W = ['SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'AND', 'GROUP BY', 'ORDER BY', 'DESC', 'LIMIT', 'COUNT', 'SUM'];
    function say(ok, msg, plain) { ui.say.hidden = !msg; ui.say.className = 'sl-say ' + (plain ? '' : ok ? 'is-ok' : 'is-no'); ui.say.textContent = msg || ''; if (msg) anim(ui.say, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); }
    function run() {
      var sql = ed.ta.value; if (ch) db = freshDb(ora); var spec = plan(db, sql, { app: { title: 'Preview' } });
      if (spec.result && spec.result.type !== 'select') spec.app = null;
      pipeline(ui.pipe, spec.result); ed.ta.blur();
      if (ch) { var r = judge(ch, sql); say(r.ok, r.ok ? 'Correct. Pick another question below.' : spec.error || r.why); if (r.ok) { store.set(function (s) { s.solved[ch.slug] = 1; }); paintList(); burst(ui.say); } }
      else say(false, spec.error || '');
      if (phone.matches) { var t = $('.sl-stagewrap').getBoundingClientRect(); if (t.top < 0 || t.top > innerHeight * .45) scrollTo({ top: t.top + scrollY - 70, behavior: still ? 'auto' : 'smooth' }); }
      stage.show(spec, true);
    }
    function load(sql, tables) { ed.set(sql, tables || tablesIn(sql), W); }
    function pick(c) {
      ch = c; mode(c ? !!c.oracle : ora); ui.task.hidden = !c; say(false, ''); ui.pipe.hidden = true; $$('[data-challenge]').forEach(function (b) { b.setAttribute('aria-pressed', !!c && b.value === c.slug); });
      if (!c) return; $('p', ui.task).textContent = c.q; var tb = tablesIn(c.a); ed.set(starter(c), tb, wordsFor(c.a)); stage.show(plan(freshDb(ora), '', { tables: tb, app: null }), true);
      scrollTo({ top: $('.sl-app').getBoundingClientRect().top + scrollY - 80, behavior: still ? 'auto' : 'smooth' });
    }
    function paintList() { var s = store.get().solved, k = 0; $$('[data-challenge]').forEach(function (b) { b.classList.toggle('is-solved', !!s[b.value]); if (s[b.value]) k++; }); $('[data-solved]').textContent = k + ' of ' + D.challenges.length + ' solved'; }
    $('[data-run]').addEventListener('click', run);
    $('[data-reset]').addEventListener('click', function () { db = freshDb(ora); run(); });
    $('[data-replay]').addEventListener('click', function () { stage.prev = null; run(); });
    $('[data-hint]').addEventListener('click', function () { if (ch) say(true, ch.hint, true); });
    $('[data-answer]').addEventListener('click', function () { if (ch) { ed.ta.value = ch.a; ed.paint(); run(); } });
    $('[data-free]').addEventListener('click', function () { pick(null); load('SELECT * FROM menu;'); run(); });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-peek]'), s = e.target.closest('[data-sample]'), c = e.target.closest('[data-challenge]');
      if (t) { pick(null); load('SELECT *\nFROM ' + t.value + ';'); run(); }
      if (s) { pick(null); mode(s.hasAttribute('data-ora')); load(s.value); run(); }
      if (c) pick(D.challenges.filter(function (x) { return x.slug === c.value; })[0]);
    });
    zoomers(stage); paintList(); mode(ora);
    var want = location.hash.slice(1), first = D.challenges.filter(function (x) { return x.slug === want; })[0];
    if (first) pick(first); else { load(D.start); run(); }
  }

  /* ======================================================================
     Hub: a live query in the hero, and "carry on" for returning readers
     ====================================================================== */
  function hub() {
    var stage = new Stage($('.sl-stage')), code = $('[data-code]'), k = 0, on = true, tabs = $$('[data-demo]'), timer, manual = false;
    async function play(x, animate) {
      k = x; clearTimeout(timer); var q = D.demos[x], spec = plan(freshDb(), q.sql, {});
      tabs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === x); });
      code.innerHTML = q.sql.split('\n').map(function (l) { return '<span class="sl-ln">' + colour(l, hueMap(spec)) + '</span>'; }).join('');
      if (!still) $$('.sl-ln', code).forEach(function (l, j) { anim(l, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: j * 90 }); });
      pipeline($('[data-pipe]'), spec.result);
      await stage.show(spec, animate); if (k !== x || still || manual) return;
      timer = setTimeout(function () { if (on && k === x) play((x + 1) % D.demos.length, true); }, 3600);
    }
    tabs.forEach(function (b, j) { b.addEventListener('click', function () { manual = true; play(j, true); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var was = on; on = e[0].isIntersecting && !document.hidden; if (on && !was && !manual && !still) play((k + 1) % D.demos.length, true); }, { threshold: .15 }).observe($('.sl-stage'));
    play(0, true);
    var tr = $$('[data-track]'), secs = $$('[data-in]');
    function track(t) { tr.forEach(function (b) { b.setAttribute('aria-pressed', b.value === t); }); secs.forEach(function (x) { x.hidden = x.getAttribute('data-in') !== t; }); }
    tr.forEach(function (b) { b.addEventListener('click', function () { track(b.value); try { history.replaceState(null, '', '#' + b.value); } catch (e) {} }); });
    var ht = location.hash.slice(1), lt = store.get().last, cur = lt && $('[data-in] [data-lesson="' + lt.slug + '"]'); track(tr.some(function (b) { return b.value === ht; }) ? ht : cur ? cur.closest('[data-in]').getAttribute('data-in') : 'sql');
    var s = store.get(), go = $('[data-resume]');
    if (s.last && go) { go.href = '/learn/' + s.last.slug + '/#' + s.last.step; go.textContent = 'Continue: ' + s.last.title; }
  }

  /* ---------- course drawer ---------- */
  function drawer() {
    var d = $('.sl-drawer'), open = $('[data-drawer]'); if (!d || !open) return; var shade = $('.sl-shade'), q = $('input', d);
    function set(v) {
      d.classList.toggle('is-open', v); shade.classList.toggle('is-open', v); open.setAttribute('aria-expanded', v); d.inert = !v;
      if (v) { var c = $('[aria-current="page"]', d); if (c) c.scrollIntoView({ block: 'center' }); $('[data-close]', d).focus({ preventScroll: true }); } else open.focus({ preventScroll: true });
    }
    open.addEventListener('click', function () { set(true); }); shade.addEventListener('click', function () { set(false); }); $('[data-close]', d).addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.classList.contains('is-open')) set(false); });
    q.addEventListener('input', function () { var v = q.value.trim().toLowerCase(), any = false; $$('[data-module]', d).forEach(function (m) { var hit = false; $$('li', m).forEach(function (l) { var ok = l.textContent.toLowerCase().indexOf(v) >= 0 || (l.getAttribute('data-find') || '').indexOf(v) >= 0; l.hidden = !ok; hit = hit || ok; }); m.hidden = !hit; any = any || hit; }); $('[data-nohit]', d).hidden = any; });
  }

  drawer(); paintProgress();
  if (D.mode === 'lesson') lesson(); else if (D.mode === 'play') playground(); else hub();
})();
