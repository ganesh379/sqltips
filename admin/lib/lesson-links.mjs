// Which animated lessons belong to an article. Matched on the article's
// address, so new posts get their lessons without anyone choosing them.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const RULES = [
  [/window-function/, ['window-vs-group', 'ranking', 'running-total']],
  [/delete-duplicate/, ['ranking', 'insert-update-delete', 'group-by']],
  [/pagination|rownum|fetch-first/, ['oracle-rownum-fetch-first', 'order-by-limit']],
  [/distinct-on/, ['distinct', 'order-by-limit', 'ranking']],
  [/listagg/, ['oracle-listagg', 'group-by', 'distinct']],
  [/postgresql-pivot/, ['pivot', 'group-by', 'case']],
  [/pivot/, ['pivot', 'oracle-pivot-unpivot', 'case']],
  [/joins?(-|$)/, ['inner-join', 'left-join', 'self-join']],
  [/json-table/, ['oracle-json-table']],
  [/merge-statement/, ['oracle-merge', 'upsert']],
  [/upsert/, ['upsert', 'constraints']],
  [/normalization/, ['keys', 'constraints']],
  [/explain|execution-plan/, ['read-a-query-plan', 'how-an-index-works', 'when-indexes-are-ignored']],
  [/query-optimization|design-patterns|slow-quer/, ['read-a-query-plan', 'when-indexes-are-ignored', 'cte']],
  [/index-strategy|composite-index|create-index/, ['how-an-index-works', 'composite-index', 'when-indexes-are-ignored']],
  [/planner-statistics/, ['read-a-query-plan', 'when-indexes-are-ignored']],
  [/oracle.*(deadlock|blocking)|(deadlock|blocking).*oracle/, ['oracle-locks-deadlocks', 'plsql-for-update', 'transactions']],
  [/deadlock|locks|skip-locked|mvcc|isolation/, ['transactions']],
  [/recover-deleted|flashback|snapshot-too-old/, ['oracle-flashback', 'transactions']],
  [/identity-column|sequence/, ['oracle-sequences-identity']],
  [/temporary-table/, ['oracle-temporary-tables']],
  [/ora-00942/, ['oracle-grants-synonyms']],
  [/mutating-table/, ['plsql-mutating-table', 'plsql-row-statement-triggers', 'plsql-old-new']],
  [/trigger/, ['plsql-row-statement-triggers', 'plsql-old-new', 'plsql-mutating-table']],
  [/autonomous/, ['plsql-autonomous-transactions', 'transactions']],
  [/refcursor|ref-cursor/, ['plsql-ref-cursors', 'plsql-explicit-cursors']],
  [/bulk-collect|forall/, ['plsql-bulk-collect', 'plsql-forall', 'plsql-collections']],
  [/cursor|backward-navigation/, ['plsql-implicit-cursors', 'plsql-explicit-cursors', 'plsql-cursor-for-loop']],
  [/execute-immediate|dynamic-sql/, ['plsql-dynamic-sql']],
  [/dbms-scheduler/, ['plsql-dbms-scheduler']],
  [/ora-01403/, ['plsql-select-into', 'plsql-exception-handling']],
  [/ora-06502/, ['plsql-variables-types', 'plsql-exception-handling']],
  [/common-oracle-errors/, ['plsql-exception-handling', 'constraints', 'oracle-dates']],
  [/pl-?sql.*interview/, ['plsql-explicit-cursors', 'plsql-bulk-collect', 'plsql-exception-handling']],
  [/interview/, ['nth-highest-salary', 'ranking', 'having']],
  [/difference-between-sql-and-plsql/, ['how-a-query-works', 'plsql-block-structure']],
  [/introduction-to-sql/, ['how-a-query-works', 'select-columns', 'where']],
];
export const NAMES = {
  'window-vs-group': 'Windows vs GROUP BY', ranking: 'ROW_NUMBER, RANK, DENSE_RANK', 'running-total': 'Running totals and moving averages', 'insert-update-delete': 'INSERT, UPDATE, DELETE', 'group-by': 'GROUP BY',
  'oracle-rownum-fetch-first': 'ROWNUM and FETCH FIRST', 'order-by-limit': 'ORDER BY and LIMIT', distinct: 'DISTINCT', 'oracle-listagg': 'LISTAGG', pivot: 'Pivot rows into columns', case: 'CASE expressions', 'oracle-pivot-unpivot': 'PIVOT and UNPIVOT',
  'inner-join': 'INNER JOIN', 'left-join': 'LEFT JOIN', 'self-join': 'Self join', 'oracle-json-table': 'JSON_TABLE', 'oracle-merge': 'MERGE', upsert: 'Upsert: insert or update', constraints: 'Constraints: rules the database keeps', keys: 'Keys link tables',
  'read-a-query-plan': 'Reading a query plan', 'how-an-index-works': 'How an index works', 'when-indexes-are-ignored': 'When an index is ignored', 'composite-index': 'Composite indexes', cte: 'CTEs: name your steps', transactions: 'Transactions',
  'oracle-locks-deadlocks': 'Locks and deadlocks', 'plsql-for-update': 'FOR UPDATE and CURRENT OF', 'oracle-flashback': 'Flashback', 'oracle-sequences-identity': 'Sequences and identity columns', 'oracle-temporary-tables': 'Temporary tables', 'oracle-grants-synonyms': 'Grants and synonyms', 'oracle-dates': 'Dates, TO_CHAR and TO_DATE',
  'plsql-mutating-table': 'The mutating table error', 'plsql-row-statement-triggers': 'Row and statement triggers', 'plsql-old-new': ':OLD and :NEW', 'plsql-autonomous-transactions': 'Autonomous transactions', 'plsql-ref-cursors': 'REF CURSOR', 'plsql-explicit-cursors': 'Explicit cursors', 'plsql-implicit-cursors': 'Implicit cursors', 'plsql-cursor-for-loop': 'Cursor FOR loops',
  'plsql-bulk-collect': 'BULK COLLECT', 'plsql-forall': 'FORALL', 'plsql-collections': 'Collections', 'plsql-dynamic-sql': 'Dynamic SQL', 'plsql-dbms-scheduler': 'DBMS_SCHEDULER', 'plsql-select-into': 'SELECT INTO', 'plsql-exception-handling': 'Catching exceptions', 'plsql-variables-types': 'Variables, %TYPE and %ROWTYPE', 'plsql-block-structure': 'The PL/SQL block',
  'nth-highest-salary': 'Nth highest and top N per group', having: 'WHERE vs HAVING', 'how-a-query-works': 'How a query works', 'select-columns': 'SELECT and aliases', where: 'Filtering with WHERE',
};
export const lessonsFor = slug => (RULES.find(([re]) => re.test(slug)) || [0, []])[1];

export function lessonsHtml(slug) {
  const list = lessonsFor(slug);
  if (!list.length) return '';
  return `
<!-- st-lessons -->
<section class="st-related" aria-labelledby="st-lessons-title">
<h2 id="st-lessons-title" class="st-related-title">See it move: animated lessons</h2>
<ul class="st-related-list">
${list.map(l => `<li><a class="st-related-card" href="/learn/${l}/"><span class="st-related-cat">Free lesson</span><span class="st-related-name">${esc(NAMES[l])}</span></a></li>`).join('\n')}
</ul>
</section>
<!-- /st-lessons -->`;
}
