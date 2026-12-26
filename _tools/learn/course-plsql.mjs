// PL/SQL track. Each step is a whole program; learn/oracle.js runs it and the
// page plays the recorded run in the debugger.
//   d(title, text, program, {warn, err, trips, tables})   err = it ends with this error
//   try { q, pl, opts, a, why }   ____ in pl is the blank, opts[a] the right word
const d = (title, text, pl, o = {}) => ({ title, text, pl: pl.trim(), ...o });
const A = '/posts/plsql/';
const TRIG = [A + 'understanding-oracle-triggers-a-comprehensive-guide-with-examples/', A + 'what-are-the-triggers-in-plsql-how-do-they-work/'];
const CUR = ['/posts/interview-questions/what-is-cursor-in-sql-types-examples-benefits/'];

export const PLSQL = [
{ id: 'plsql-basics', track: 'plsql', title: 'PL/SQL basics', blurb: 'Blocks, variables, decisions and loops. Watch every line run.', lessons: [
  { slug: 'plsql-block-structure', title: 'The PL/SQL block', desc: 'DECLARE, BEGIN, EXCEPTION and END, and the order they run in.',
    steps: [
      d('The smallest program', '`BEGIN` and `END` mark the part that runs. `DBMS_OUTPUT.PUT_LINE` prints a line for you to read.', `
BEGIN
  DBMS_OUTPUT.PUT_LINE('Kitchen open');
END;
/`),
      d('Declare, then use', 'Names go in `DECLARE`, before `BEGIN`. `:=` gives a value to a variable. A single `=` only compares.', `
DECLARE
  v_price NUMBER := 120;
  v_total NUMBER;
BEGIN
  v_total := v_price * 2;
  DBMS_OUTPUT.PUT_LINE('Total ' || v_total);
END;
/`),
      d('A place for errors', 'When a line fails, the rest of the block is skipped and control jumps to `EXCEPTION`. Watch line 6 never run.', `
DECLARE
  v_share NUMBER;
BEGIN
  v_share := 120 / 0;
  -- the next line is skipped
  DBMS_OUTPUT.PUT_LINE('Share ' || v_share);
EXCEPTION
  WHEN ZERO_DIVIDE THEN
    DBMS_OUTPUT.PUT_LINE('Nobody to share');
END;
/`),
      d('Blocks inside blocks', 'An inner block can see the outer names. Its own names disappear at its `END`.', `
DECLARE
  v_dish VARCHAR2(20) := 'Dosa';
BEGIN
  DECLARE
    v_note VARCHAR2(20) := 'extra chutney';
  BEGIN
    v_dish := v_dish || ', ' || v_note;
  END;
  DBMS_OUTPUT.PUT_LINE(v_dish);
END;
/`),
    ],
    try: { q: 'Which symbol gives v_qty its value?', opts: [':=', '=', '=='], a: 0, why: '`:=` assigns. `=` compares, and `==` does not exist in PL/SQL.', pl: `
BEGIN
  DECLARE
    v_qty NUMBER;
  BEGIN
    v_qty ____ 3;
    DBMS_OUTPUT.PUT_LINE('Qty ' || v_qty);
  END;
END;
/` },
    read: ['/posts/sql/difference-between-sql-and-plsql/'] },
  { slug: 'plsql-variables-types', title: 'Variables, %TYPE and %ROWTYPE', desc: 'Declare variables that follow the table, so a column change does not break your code.',
    steps: [
      d('A type and a size', 'Every variable has a type. It starts as NULL unless you give it a value. `CONSTANT` means it can never change.', `
DECLARE
  v_name  VARCHAR2(10) := 'Asha';
  v_count PLS_INTEGER;
  c_tax   CONSTANT NUMBER := 0.05;
BEGIN
  v_count := NVL(v_count, 0) + 1;
  DBMS_OUTPUT.PUT_LINE(v_name || v_count);
END;
/`),
      d('Too big for the box', 'The text is 12 characters and the variable holds 5. That raises `ORA-06502`, one of the most common PL/SQL errors.', `
DECLARE
  v_name VARCHAR2(5);
BEGIN
  v_name := 'Paneer tikka';
END;
/`, { warn: 1, err: 'ORA-06502' }),
      d('Copy the type from a column', '`menu.dish%TYPE` means the same type as that column. If the column grows, the variable grows with it.', `
DECLARE
  v_dish  menu.dish%TYPE;
  v_price menu.price%TYPE;
BEGIN
  SELECT dish, price INTO v_dish, v_price
  FROM menu WHERE id = 2;
  DBMS_OUTPUT.PUT_LINE(v_dish || v_price);
END;
/`),
      d('A whole row in one variable', '`%ROWTYPE` makes a record with one field for each column. Read a field with a dot.', `
DECLARE
  r_dish menu%ROWTYPE;
BEGIN
  SELECT * INTO r_dish
  FROM menu WHERE id = 4;
  DBMS_OUTPUT.PUT_LINE(r_dish.dish
    || ' rated ' || r_dish.rating);
END;
/`),
    ],
    try: { q: 'Make v_city follow the type of the city column.', opts: ['%TYPE', '%ROWTYPE', '%FOUND'], a: 0, why: '`%TYPE` copies one column. `%ROWTYPE` would be a record for a whole row.', pl: `
DECLARE
  v_city customers.city____;
BEGIN
  SELECT city INTO v_city
  FROM customers WHERE id = 3;
  DBMS_OUTPUT.PUT_LINE(v_city);
END;
/` },
    read: [A + 'ora-06502-pl-sql-numeric-or-value-error/'] },
  { slug: 'plsql-if-case', title: 'IF and CASE', desc: 'Choose which lines run, and see what NULL does to a test.',
    steps: [
      d('One true branch', 'The tests are tried from the top. The first true one runs and the rest are never looked at. It is spelled `ELSIF`, with one E.', `
DECLARE
  v_price NUMBER := 180;
BEGIN
  IF v_price < 100 THEN
    DBMS_OUTPUT.PUT_LINE('Cheap');
  ELSIF v_price < 200 THEN
    DBMS_OUTPUT.PUT_LINE('Fair');
  ELSE
    DBMS_OUTPUT.PUT_LINE('Special');
  END IF;
END;
/`),
      d('NULL is not true', 'Comparing with NULL gives NULL, so `IF` falls through to `ELSE`. Test with `IS NULL` first when a value can be missing.', `
DECLARE
  v_rating NUMBER;
BEGIN
  IF v_rating > 4 THEN
    DBMS_OUTPUT.PUT_LINE('Good');
  ELSE
    DBMS_OUTPUT.PUT_LINE('Not good?');
  END IF;
END;
/`, { warn: 1 }),
      d('CASE for one value', 'When every test looks at the same variable, `CASE` is shorter and easier to read.', `
DECLARE
  v_type VARCHAR2(10) := 'Rice';
BEGIN
  CASE v_type
    WHEN 'South' THEN
      DBMS_OUTPUT.PUT_LINE('Counter 1');
    WHEN 'Rice' THEN
      DBMS_OUTPUT.PUT_LINE('Counter 2');
    ELSE
      DBMS_OUTPUT.PUT_LINE('Ask staff');
  END CASE;
END;
/`),
      d('CASE with no match', 'Leave out `ELSE`, and a value nobody planned for raises `ORA-06592`. An `IF` would have said nothing.', `
DECLARE
  v_type VARCHAR2(10) := 'Dessert';
BEGIN
  CASE v_type
    WHEN 'South' THEN
      DBMS_OUTPUT.PUT_LINE('Counter 1');
    WHEN 'Rice' THEN
      DBMS_OUTPUT.PUT_LINE('Counter 2');
  END CASE;
END;
/`, { warn: 1, err: 'ORA-06592' }),
    ],
    try: { q: 'Pick the keyword for the second test.', opts: ['ELSE IF', 'ELSIF', 'ELSEIF'], a: 1, why: '`ELSIF` is one word with one E. `ELSE IF` opens a second `IF` that needs its own `END IF`.', pl: `
DECLARE
  v_qty NUMBER := 5;
BEGIN
  IF v_qty = 0 THEN
    DBMS_OUTPUT.PUT_LINE('Sold out');
  ____ v_qty < 10 THEN
    DBMS_OUTPUT.PUT_LINE('Almost gone');
  END IF;
END;
/` } },
  { slug: 'plsql-loops', title: 'Loops', desc: 'FOR, WHILE and the basic LOOP, with EXIT and CONTINUE.',
    steps: [
      d('FOR: a known count', 'Oracle creates `i`, moves it on each round and throws it away at the end. You do not declare it.', `
DECLARE
  v_sum NUMBER := 0;
BEGIN
  FOR i IN 1..4 LOOP
    v_sum := v_sum + i;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Sum ' || v_sum);
END;
/`),
      d('WHILE: test before each round', 'The test comes first, so the body may run zero times. Something inside must change the test, or it never ends.', `
DECLARE
  v_stock NUMBER := 12;
BEGIN
  WHILE v_stock >= 5 LOOP
    v_stock := v_stock - 5;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Left ' || v_stock);
END;
/`),
      d('LOOP: leave from the middle', 'A basic loop has no test of its own. `EXIT WHEN` decides when to leave, wherever you put it.', `
DECLARE
  v_try NUMBER := 0;
BEGIN
  LOOP
    v_try := v_try + 1;
    EXIT WHEN v_try = 3;
    DBMS_OUTPUT.PUT_LINE('Try ' || v_try);
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Gave up');
END;
/`),
      d('Skip and count down', '`CONTINUE WHEN` jumps to the next round. `REVERSE` counts down, but you still write the smaller number first.', `
BEGIN
  FOR i IN REVERSE 1..4 LOOP
    CONTINUE WHEN i = 3;
    DBMS_OUTPUT.PUT_LINE('Table ' || i);
  END LOOP;
END;
/`),
      d('Backwards by mistake', 'With 4 first the range is empty. There is no error and the body simply never runs.', `
BEGIN
  FOR i IN REVERSE 4..1 LOOP
    DBMS_OUTPUT.PUT_LINE('Table ' || i);
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Done');
END;
/`, { warn: 1 }),
    ],
    try: { q: 'Print 3, 2, 1. Which range is right?', opts: ['REVERSE 3..1', 'REVERSE 1..3', '3..1'], a: 1, why: 'Low number first, always. `REVERSE` changes the direction, not the order you write them in.', pl: `
BEGIN
  FOR i IN ____ LOOP
    DBMS_OUTPUT.PUT_LINE(i);
  END LOOP;
END;
/` } },
  { slug: 'plsql-select-into', title: 'SELECT INTO', desc: 'Bring one row from a table into variables, and handle zero or many rows.',
    steps: [
      d('One row, straight in', '`SELECT INTO` copies columns into variables. It needs exactly one row.', `
DECLARE
  v_name   customers.name%TYPE;
  v_orders NUMBER;
BEGIN
  SELECT name INTO v_name
  FROM customers WHERE id = 1;
  SELECT COUNT(*) INTO v_orders
  FROM orders WHERE customer_id = 1;
  DBMS_OUTPUT.PUT_LINE(v_name || v_orders);
END;
/`),
      d('No row at all', 'Nobody has id 9, so Oracle raises `NO_DATA_FOUND`. Catch it when a missing row is a normal thing.', `
DECLARE
  v_name customers.name%TYPE;
BEGIN
  SELECT name INTO v_name
  FROM customers WHERE id = 9;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('No such customer');
END;
/`),
      d('More than one row', 'Two customers live in Pune and there is only one variable. Oracle raises `TOO_MANY_ROWS`. For many rows you need a cursor.', `
DECLARE
  v_name customers.name%TYPE;
BEGIN
  SELECT name INTO v_name
  FROM customers WHERE city = 'Pune';
EXCEPTION
  WHEN TOO_MANY_ROWS THEN
    DBMS_OUTPUT.PUT_LINE('Which one?');
END;
/`, { warn: 1 }),
      d('A total never raises it', 'An aggregate without `GROUP BY` always returns one row. For no orders the row holds NULL, so use `NVL`.', `
DECLARE
  v_sum NUMBER;
BEGIN
  SELECT SUM(amount) INTO v_sum
  FROM orders WHERE customer_id = 4;
  v_sum := NVL(v_sum, 0);
  DBMS_OUTPUT.PUT_LINE('Spent ' || v_sum);
END;
/`),
    ],
    try: { q: 'Which exception is raised when no dish is called Pizza?', opts: ['TOO_MANY_ROWS', 'NO_DATA_FOUND', 'VALUE_ERROR'], a: 1, why: 'Zero rows is `NO_DATA_FOUND`. With the wrong name the handler is ignored and the block fails.', pl: `
DECLARE
  v_price NUMBER;
BEGIN
  SELECT price INTO v_price
  FROM menu WHERE dish = 'Pizza';
EXCEPTION
  WHEN ____ THEN
    DBMS_OUTPUT.PUT_LINE('Not on the menu');
END;
/` },
    read: [A + 'ora-01403-no-data-found/'] },
] },
{ id: 'plsql-cursors', track: 'plsql', title: 'Cursors', blurb: 'See the pointer move down the rows, one fetch at a time.', lessons: [
  { slug: 'plsql-implicit-cursors', title: 'Implicit cursors', desc: 'SQL%ROWCOUNT and SQL%FOUND tell you what the last statement did.',
    steps: [
      d('How many rows changed?', 'Oracle opens a hidden cursor for every SQL statement. `SQL%ROWCOUNT` reads how many rows the last one touched.', `
BEGIN
  UPDATE menu SET price = price + 10
  WHERE type = 'South';
  DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT
    || ' prices changed');
END;
/`),
      d('An update that finds nothing', 'It is not an error for `UPDATE` to match no rows. `SQL%NOTFOUND` lets you notice, and add the row instead.', `
BEGIN
  UPDATE stock SET qty = qty + 5
  WHERE dish = 'Vada';
  IF SQL%NOTFOUND THEN
    INSERT INTO stock VALUES ('Vada', 5);
  END IF;
END;
/`),
      d('Read it at once', 'The next SQL statement replaces the value. Here the count belongs to the `DELETE`, not the `UPDATE`. Save it in a variable if you need it later.', `
BEGIN
  UPDATE menu SET price = price + 10;
  DELETE FROM stock WHERE dish = 'Idli';
  DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT
    || ' rows');
END;
/`, { warn: 1 }),
    ],
    try: { q: 'Print how many rows were deleted.', opts: ['SQL%FOUND', 'SQL%ROWCOUNT', 'SQL%ISOPEN'], a: 1, why: '`SQL%ROWCOUNT` is a number. The other two are BOOLEAN and cannot be printed like this.', pl: `
BEGIN
  DELETE FROM orders WHERE amount < 150;
  DBMS_OUTPUT.PUT_LINE(____);
END;
/` }, read: CUR },
  { slug: 'plsql-explicit-cursors', title: 'Explicit cursors', desc: 'OPEN, FETCH and CLOSE, with the pointer moving down the rows.',
    steps: [
      d('Open, fetch, close', '`OPEN` runs the query. Each `FETCH` moves the pointer one row down and copies that row. `CLOSE` frees it.', `
DECLARE
  CURSOR c_menu IS
    SELECT dish, price FROM menu
    WHERE price > 150;
  v_dish  menu.dish%TYPE;
  v_price menu.price%TYPE;
BEGIN
  OPEN c_menu;
  FETCH c_menu INTO v_dish, v_price;
  DBMS_OUTPUT.PUT_LINE(v_dish);
  FETCH c_menu INTO v_dish, v_price;
  DBMS_OUTPUT.PUT_LINE(v_dish);
  CLOSE c_menu;
END;
/`),
      d('Loop until nothing is left', 'After the last row, one more `FETCH` finds nothing and sets `%NOTFOUND`. Test it straight after the fetch.', `
DECLARE
  CURSOR c_menu IS
    SELECT dish, price FROM menu
    WHERE price > 150;
  r c_menu%ROWTYPE;
BEGIN
  OPEN c_menu;
  LOOP
    FETCH c_menu INTO r;
    EXIT WHEN c_menu%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE(r.dish);
  END LOOP;
  CLOSE c_menu;
END;
/`),
      d('Test too late', 'Here the test is at the bottom. The failed fetch leaves the old row in `r`, so the last dish prints twice.', `
DECLARE
  CURSOR c_menu IS
    SELECT dish, price FROM menu
    WHERE price > 150;
  r c_menu%ROWTYPE;
BEGIN
  OPEN c_menu;
  LOOP
    FETCH c_menu INTO r;
    DBMS_OUTPUT.PUT_LINE(r.dish);
    EXIT WHEN c_menu%NOTFOUND;
  END LOOP;
  CLOSE c_menu;
END;
/`, { warn: 1 }),
      d('The picture is taken at OPEN', 'A cursor shows the data as it was when it was opened. The new price does not appear in the rows you fetch.', `
DECLARE
  CURSOR c IS
    SELECT price FROM menu WHERE id = 1;
  v_price NUMBER;
BEGIN
  OPEN c;
  UPDATE menu SET price = 999 WHERE id = 1;
  FETCH c INTO v_price;
  DBMS_OUTPUT.PUT_LINE('Got ' || v_price);
  CLOSE c;
END;
/`),
    ],
    try: { q: 'When should the loop stop?', opts: ['c%FOUND', 'c%NOTFOUND', 'c%ISOPEN'], a: 1, why: 'Leave when the fetch finds nothing. The others are true on the very first row, so you leave too early.', pl: `
DECLARE
  CURSOR c IS SELECT name FROM customers;
  v_name customers.name%TYPE;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO v_name;
    EXIT WHEN ____;
    DBMS_OUTPUT.PUT_LINE(v_name);
  END LOOP;
  CLOSE c;
END;
/` }, read: [...CUR, A + 'forward-and-backward-navigation-in-oracle-pl-sql-expert-examples/'] },
  { slug: 'plsql-cursor-for-loop', title: 'Cursor FOR loops', desc: 'The short way: open, fetch, test and close are done for you.',
    steps: [
      d('Everything is automatic', 'The loop opens the cursor, declares `r`, fetches each row, stops at the end and closes it. There is nothing left to forget.', `
DECLARE
  CURSOR c_pune IS
    SELECT name FROM customers
    WHERE city = 'Pune';
BEGIN
  FOR r IN c_pune LOOP
    DBMS_OUTPUT.PUT_LINE('Hi ' || r.name);
  END LOOP;
END;
/`),
      d('Even shorter', 'Write the query right in the loop. Give an expression an alias so that you can use it as a field.', `
DECLARE
  v_total NUMBER := 0;
BEGIN
  FOR r IN (SELECT dish, amount * 2 AS twice
            FROM orders WHERE amount > 150)
  LOOP
    v_total := v_total + r.twice;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Total ' || v_total);
END;
/`),
      d('Do you need the loop?', 'A loop that only adds things up is slower than asking SQL for the answer. This is one trip and one line.', `
DECLARE
  v_total NUMBER;
BEGIN
  SELECT SUM(amount * 2) INTO v_total
  FROM orders WHERE amount > 150;
  DBMS_OUTPUT.PUT_LINE('Total ' || v_total);
END;
/`),
    ],
    try: { q: 'Print the name from each row.', opts: ['name', 'r.name', 'c.name'], a: 1, why: 'The loop record holds the row, so the field is `r.name`.', pl: `
BEGIN
  FOR r IN (SELECT name FROM customers)
  LOOP
    DBMS_OUTPUT.PUT_LINE(____);
  END LOOP;
END;
/` }, read: CUR },
  { slug: 'plsql-cursor-parameters', title: 'Cursors with parameters', desc: 'One cursor, different rows each time you open it.',
    steps: [
      d('Pass a value in', 'The cursor has a gap called `p_type`. Each time you open it, you fill the gap.', `
DECLARE
  CURSOR c_type (p_type VARCHAR2) IS
    SELECT dish FROM menu
    WHERE type = p_type;
BEGIN
  FOR r IN c_type('South') LOOP
    DBMS_OUTPUT.PUT_LINE('S: ' || r.dish);
  END LOOP;
  FOR r IN c_type('Rice') LOOP
    DBMS_OUTPUT.PUT_LINE('R: ' || r.dish);
  END LOOP;
END;
/`),
      d('A loop inside a loop', 'The outer row picks the customer. Its id opens the inner cursor.', `
DECLARE
  CURSOR c_ord (p_id NUMBER) IS
    SELECT dish FROM orders
    WHERE customer_id = p_id;
BEGIN
  FOR c IN (SELECT id, name FROM customers
            WHERE id <= 2) LOOP
    FOR o IN c_ord(c.id) LOOP
      DBMS_OUTPUT.PUT_LINE(c.name || ': '
        || o.dish);
    END LOOP;
  END LOOP;
END;
/`),
      d('Same name as the column', 'Inside the query, a column wins over a parameter with the same name. `price = price` is true for every row. Use a prefix like `p_`.', `
DECLARE
  CURSOR c_price (price NUMBER) IS
    SELECT dish FROM menu
    WHERE price = price;
BEGIN
  FOR r IN c_price(120) LOOP
    DBMS_OUTPUT.PUT_LINE(r.dish);
  END LOOP;
END;
/`, { warn: 1 }),
    ],
    try: { q: 'Open the cursor for Delhi only.', opts: ["c_city('Delhi')", 'c_city', "'Delhi'"], a: 0, why: 'The value goes in brackets after the cursor name.', pl: `
DECLARE
  CURSOR c_city (p_city VARCHAR2) IS
    SELECT name FROM customers
    WHERE city = p_city;
BEGIN
  FOR r IN ____ LOOP
    DBMS_OUTPUT.PUT_LINE(r.name);
  END LOOP;
END;
/` } },
  { slug: 'plsql-for-update', title: 'FOR UPDATE and CURRENT OF', desc: 'Lock the rows you are about to change, then change the one under the pointer.',
    steps: [
      d('Lock first', '`FOR UPDATE` locks every row the cursor finds as soon as it opens. Nobody else can change them until you commit.', `
DECLARE
  CURSOR c IS
    SELECT dish, price FROM menu
    WHERE type = 'Rice' FOR UPDATE;
  r c%ROWTYPE;
BEGIN
  OPEN c;
  FETCH c INTO r;
  DBMS_OUTPUT.PUT_LINE(r.dish || ' is safe');
  CLOSE c;
  COMMIT;
END;
/`),
      d('Change the current row', '`WHERE CURRENT OF c` means the row the pointer is on. There is no key to repeat and no way to hit the wrong row.', `
DECLARE
  CURSOR c IS
    SELECT dish, price FROM menu
    WHERE price > 150 FOR UPDATE;
BEGIN
  FOR r IN c LOOP
    UPDATE menu
    SET price = ROUND(r.price * 0.9)
    WHERE CURRENT OF c;
  END LOOP;
  COMMIT;
END;
/`),
      d('Do not wait forever', 'If another session holds the lock, your program waits. Add `NOWAIT` to get an error at once, or `SKIP LOCKED` to take only free rows.', `
DECLARE
  CURSOR c IS
    SELECT id, dish FROM orders
    WHERE amount > 200
    FOR UPDATE SKIP LOCKED;
BEGIN
  FOR r IN c LOOP
    DBMS_OUTPUT.PUT_LINE('Cook ' || r.id);
  END LOOP;
  COMMIT;
END;
/`),
    ],
    try: { q: 'Update only the row the cursor is on.', opts: ['WHERE CURRENT OF c', 'WHERE ROWNUM = 1', "WHERE dish = 'Dosa'"], a: 0, why: 'It follows the pointer. `ROWNUM = 1` changes the first row every time.', pl: `
DECLARE
  CURSOR c IS SELECT dish, qty
    FROM stock FOR UPDATE;
BEGIN
  FOR r IN c LOOP
    UPDATE stock SET qty = qty + 1
    ____;
  END LOOP;
  FOR s IN (SELECT dish, qty FROM stock) LOOP
    DBMS_OUTPUT.PUT_LINE(s.dish || s.qty);
  END LOOP;
END;
/` }, read: [A + 'oracle-blocking-sessions-query/'] },
  { slug: 'plsql-ref-cursors', title: 'REF CURSOR', desc: 'A variable that can point at any query, and be handed to another program.',
    steps: [
      d('One variable, two queries', 'A normal cursor is tied to its query. `SYS_REFCURSOR` is a variable, so you choose the query when you open it.', `
DECLARE
  rc     SYS_REFCURSOR;
  v_name VARCHAR2(20);
BEGIN
  OPEN rc FOR SELECT dish FROM menu
    WHERE price < 50;
  FETCH rc INTO v_name;
  DBMS_OUTPUT.PUT_LINE(v_name);
  CLOSE rc;
  OPEN rc FOR SELECT name FROM customers;
  FETCH rc INTO v_name;
  DBMS_OUTPUT.PUT_LINE(v_name);
  CLOSE rc;
END;
/`),
      d('Hand it to the caller', 'A function opens the cursor and returns it. The caller fetches. This is how a stored program gives rows to an app.', `
CREATE FUNCTION dishes (p_type VARCHAR2)
  RETURN SYS_REFCURSOR IS
  rc SYS_REFCURSOR;
BEGIN
  OPEN rc FOR SELECT dish FROM menu
    WHERE type = p_type;
  RETURN rc;
END;
/
DECLARE
  c      SYS_REFCURSOR;
  v_dish VARCHAR2(20);
BEGIN
  c := dishes('Starter');
  LOOP
    FETCH c INTO v_dish;
    EXIT WHEN c%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE(v_dish);
  END LOOP;
  CLOSE c;
END;
/`),
      d('Who closes it?', 'Whoever fetches last. Using it after `CLOSE` raises `INVALID_CURSOR`, and forgetting to close uses up open cursors.', `
DECLARE
  rc     SYS_REFCURSOR;
  v_dish VARCHAR2(20);
BEGIN
  OPEN rc FOR SELECT dish FROM menu;
  CLOSE rc;
  FETCH rc INTO v_dish;
EXCEPTION
  WHEN INVALID_CURSOR THEN
    DBMS_OUTPUT.PUT_LINE('Already closed');
END;
/`, { warn: 1 }),
    ],
    try: { q: 'Attach a query to the cursor variable.', opts: ['OPEN rc FOR', 'OPEN rc IS', 'FETCH rc FOR'], a: 0, why: '`IS` belongs to a declared cursor. A cursor variable is opened `FOR` a query.', pl: `
DECLARE
  rc     SYS_REFCURSOR;
  v_city VARCHAR2(20);
BEGIN
  ____ SELECT city FROM customers;
  FETCH rc INTO v_city;
  DBMS_OUTPUT.PUT_LINE(v_city);
  CLOSE rc;
END;
/` }, read: [A + 'oracle-sys-refcursor-example/'] },
] },
{ id: 'plsql-errors', track: 'plsql', title: 'Handling errors', blurb: 'Watch an exception jump to the code that catches it.', lessons: [
  { slug: 'plsql-exception-handling', title: 'Catching exceptions', desc: 'Named handlers, OTHERS, SQLCODE and SQLERRM.',
    steps: [
      d('Name what you expect', 'Oracle checks the handlers from the top and runs the first that fits. Only one runs, then the block is over.', `
DECLARE
  v_price NUMBER;
BEGIN
  SELECT price INTO v_price
  FROM menu WHERE dish = 'Pasta';
EXCEPTION
  WHEN TOO_MANY_ROWS THEN
    DBMS_OUTPUT.PUT_LINE('Several');
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('None');
END;
/`),
      d('OTHERS catches the rest', 'It must come last. `SQLCODE` is the number and `SQLERRM` the message. Log them, then `RAISE` again so the error is not lost.', `
BEGIN
  INSERT INTO menu VALUES
    (1, 'Vada', 'South', 60, 4.2);
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLCODE);
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
    RAISE;
END;
/`, { err: 'ORA-00001' }),
      d('The silent handler', '`WHEN OTHERS THEN NULL` hides every problem. The insert failed, and the program happily says that it worked.', `
BEGIN
  BEGIN
    INSERT INTO menu VALUES
      (1, 'Vada', 'South', 60, 4.2);
  EXCEPTION
    WHEN OTHERS THEN NULL;
  END;
  DBMS_OUTPUT.PUT_LINE('Vada added!');
END;
/`, { warn: 1, tables: ['menu'] }),
      d('Carry on after an error', 'Put the risky line in its own small block inside the loop. One failure is caught there and the next round still runs.', `
DECLARE
  v_share NUMBER;
BEGIN
  FOR i IN REVERSE 0..2 LOOP
    BEGIN
      v_share := 120 / i;
      DBMS_OUTPUT.PUT_LINE(v_share);
    EXCEPTION
      WHEN ZERO_DIVIDE THEN
        DBMS_OUTPUT.PUT_LINE('Skipped');
    END;
  END LOOP;
END;
/`),
    ],
    try: { q: 'Catch the duplicate key.', opts: ['NO_DATA_FOUND', 'DUP_VAL_ON_INDEX', 'ZERO_DIVIDE'], a: 1, why: '`DUP_VAL_ON_INDEX` is the name for `ORA-00001`.', pl: `
BEGIN
  INSERT INTO stock VALUES ('Dosa', 1);
EXCEPTION
  WHEN ____ THEN
    DBMS_OUTPUT.PUT_LINE('Already there');
END;
/` }, read: ['/posts/sql/top-10-common-oracle-errors-and-proven-ways-to-fix-them/', A + 'ora-01403-no-data-found/'] },
  { slug: 'plsql-custom-exceptions', title: 'Your own exceptions', desc: 'Raise errors for your business rules with RAISE and RAISE_APPLICATION_ERROR.',
    steps: [
      d('Declare it, raise it', 'Selling more than you have is legal SQL but bad business. Give the problem a name and raise it yourself.', `
DECLARE
  e_low_stock EXCEPTION;
  v_qty       NUMBER;
BEGIN
  SELECT qty INTO v_qty
  FROM stock WHERE dish = 'Thali';
  IF v_qty < 10 THEN
    RAISE e_low_stock;
  END IF;
EXCEPTION
  WHEN e_low_stock THEN
    DBMS_OUTPUT.PUT_LINE('Only ' || v_qty);
END;
/`),
      d('A message for the caller', '`RAISE_APPLICATION_ERROR` sends a number and your own words to the app. Numbers from -20000 to -20999 are yours to use.', `
DECLARE
  v_qty NUMBER := 40;
BEGIN
  IF v_qty > 30 THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Order at most 30 at a time');
  END IF;
END;
/`, { err: 'ORA-20001' }),
      d('Name an Oracle error', 'Error -2290 (a broken check rule) has no name. `EXCEPTION_INIT` ties one to it, so your handler reads clearly.', `
DECLARE
  e_rule EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_rule, -2290);
BEGIN
  UPDATE stock SET qty = qty - 50
  WHERE dish = 'Dosa';
EXCEPTION
  WHEN e_rule THEN
    DBMS_OUTPUT.PUT_LINE('Below zero');
END;
/`),
    ],
    try: { q: 'Pick an error number you are allowed to use.', opts: ['-1403', '-20050', '-30000'], a: 1, why: 'Only -20000 to -20999 are reserved for your own errors. Anything else raises `ORA-21000`.', pl: `
BEGIN
  RAISE_APPLICATION_ERROR(____, 'Closed');
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/` } },
  { slug: 'plsql-exception-propagation', title: 'How errors travel', desc: 'Follow an exception out of a procedure until something catches it.',
    steps: [
      d('Up to the caller', 'The procedure has no handler. It stops at once, and the error appears at the line that called it.', `
CREATE PROCEDURE cook (p_dish VARCHAR2) IS
  v_id NUMBER;
BEGIN
  SELECT id INTO v_id
  FROM menu WHERE dish = p_dish;
  DBMS_OUTPUT.PUT_LINE('Cooking ' || v_id);
END;
/
BEGIN
  cook('Dosa');
  cook('Pizza');
  cook('Idli');
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('Unknown dish');
END;
/`),
      d('Catch, note, pass on', 'A plain `RAISE` in a handler sends the same error further up. The inner block adds a note and the outer one decides.', `
BEGIN
  BEGIN
    UPDATE menu SET price = 100 / 0;
  EXCEPTION
    WHEN OTHERS THEN
      DBMS_OUTPUT.PUT_LINE('Noted');
      RAISE;
  END;
  DBMS_OUTPUT.PUT_LINE('Never printed');
EXCEPTION
  WHEN ZERO_DIVIDE THEN
    DBMS_OUTPUT.PUT_LINE('Handled');
END;
/`),
      d('Errors while declaring', 'A block cannot catch an error in its own `DECLARE`. It goes straight to the block outside.', `
BEGIN
  DECLARE
    v_code VARCHAR2(3) := 'DOSA';
  BEGIN
    DBMS_OUTPUT.PUT_LINE(v_code);
  EXCEPTION
    WHEN VALUE_ERROR THEN
      DBMS_OUTPUT.PUT_LINE('Inner');
  END;
EXCEPTION
  WHEN VALUE_ERROR THEN
    DBMS_OUTPUT.PUT_LINE('Outer');
END;
/`, { warn: 1 }),
      d('Nobody catches it', 'The block fails, and everything that block changed is undone. Watch the Dosa price go back.', `
DECLARE
  v_x NUMBER;
BEGIN
  UPDATE menu SET price = 500
  WHERE dish = 'Dosa';
  v_x := 1 / 0;
END;
/`, { err: 'ORA-01476' }),
    ],
    try: { q: 'Send the same error on to the outer block.', opts: ['RAISE', 'RETURN', 'NULL'], a: 0, why: '`RAISE` on its own passes the current error on. `RETURN` and `NULL` would hide it.', pl: `
BEGIN
  BEGIN
    INSERT INTO stock VALUES ('Dosa', 1);
  EXCEPTION
    WHEN OTHERS THEN ____;
  END;
EXCEPTION
  WHEN DUP_VAL_ON_INDEX THEN
    DBMS_OUTPUT.PUT_LINE('Outer knows');
END;
/` } },
] },
{ id: 'plsql-programs', track: 'plsql', title: 'Procedures and packages', blurb: 'Name your code, pass values in and out, and keep it together.', lessons: [
  { slug: 'plsql-procedures', title: 'Procedures and IN OUT', desc: 'Step into a procedure and watch values go in and come back.',
    steps: [
      d('Store it, then call it', '`CREATE` only saves the code. It runs when somebody calls it, and `p_dish` gets the value you pass.', `
CREATE PROCEDURE raise_price
  (p_dish VARCHAR2, p_by NUMBER) IS
BEGIN
  UPDATE menu SET price = price + p_by
  WHERE dish = p_dish;
END;
/
BEGIN
  raise_price('Idli', 15);
  raise_price('Samosa', 5);
END;
/`),
      d('OUT brings a value back', 'An `OUT` parameter starts as NULL inside. When the procedure ends normally, its value is copied into your variable.', `
CREATE PROCEDURE find_price
  (p_dish IN VARCHAR2, p_price OUT NUMBER) IS
BEGIN
  SELECT price INTO p_price
  FROM menu WHERE dish = p_dish;
END;
/
DECLARE
  v_price NUMBER := 1;
BEGIN
  find_price('Thali', v_price);
  DBMS_OUTPUT.PUT_LINE('Price ' || v_price);
END;
/`),
      d('IN OUT does both', 'The value goes in, is changed, and comes back. The caller must pass a variable, not a fixed number.', `
CREATE PROCEDURE add_tax
  (p_amt IN OUT NUMBER) IS
BEGIN
  p_amt := ROUND(p_amt * 1.05);
END;
/
DECLARE
  v_bill NUMBER := 200;
BEGIN
  add_tax(v_bill);
  DBMS_OUTPUT.PUT_LINE('Pay ' || v_bill);
END;
/`),
      d('Defaults and names', 'Give a parameter a `DEFAULT` and callers can leave it out. `=>` names an argument, so the order stops mattering.', `
CREATE PROCEDURE add_stock
  (p_dish VARCHAR2, p_qty NUMBER DEFAULT 1) IS
BEGIN
  UPDATE stock SET qty = qty + p_qty
  WHERE dish = p_dish;
END;
/
BEGIN
  add_stock('Dosa');
  add_stock(p_qty => 20, p_dish => 'Thali');
END;
/`),
    ],
    try: { q: 'Which mode lets the procedure send the count back?', opts: ['IN', 'OUT', 'CONSTANT'], a: 1, why: 'An `IN` parameter is read only. Assigning to it does not compile.', pl: `
CREATE PROCEDURE how_many
  (p_n ____ NUMBER) IS
BEGIN
  SELECT COUNT(*) INTO p_n FROM customers;
END;
/
DECLARE
  v_n NUMBER;
BEGIN
  how_many(v_n);
  DBMS_OUTPUT.PUT_LINE(v_n);
END;
/` } },
  { slug: 'plsql-functions', title: 'Functions', desc: 'Return a value, and use your own function inside SQL.',
    steps: [
      d('It returns a value', 'A function is used as part of an expression. `RETURN` hands back the answer and ends it at once.', `
CREATE FUNCTION with_tax (p_amt NUMBER)
  RETURN NUMBER IS
BEGIN
  RETURN ROUND(p_amt * 1.05, 2);
END;
/
DECLARE
  v_bill NUMBER;
BEGIN
  v_bill := with_tax(120) + 30;
  DBMS_OUTPUT.PUT_LINE('Pay ' || v_bill);
END;
/`),
      d('Use it in SQL', 'SQL can call your function for each row. Every call switches from SQL to PL/SQL, so it is slower than plain SQL on big tables.', `
CREATE FUNCTION with_tax (p_amt NUMBER)
  RETURN NUMBER IS
BEGIN
  RETURN ROUND(p_amt * 1.05, 2);
END;
/
SELECT dish, with_tax(price) AS bill
FROM menu;`),
      d('Every path must return', 'For a price of 300 neither `RETURN` is reached, so the call fails with `ORA-06503`.', `
CREATE FUNCTION band (p NUMBER)
  RETURN VARCHAR2 IS
BEGIN
  IF p < 100 THEN RETURN 'cheap';
  ELSIF p < 200 THEN RETURN 'fair';
  END IF;
END;
/
BEGIN
  DBMS_OUTPUT.PUT_LINE(band(80));
  DBMS_OUTPUT.PUT_LINE(band(300));
END;
/`, { warn: 1, err: 'ORA-06503' }),
      d('A function can call itself', 'Each call gets its own `p_id`. Watch the calls pile up to the top boss, then finish one by one.', `
CREATE FUNCTION staff_level (p_id NUMBER)
  RETURN NUMBER IS
  v_boss NUMBER;
BEGIN
  SELECT manager_id INTO v_boss
  FROM employees WHERE id = p_id;
  IF v_boss IS NULL THEN RETURN 1; END IF;
  RETURN 1 + staff_level(v_boss);
END;
/
BEGIN
  DBMS_OUTPUT.PUT_LINE('Level '
    || staff_level(5));
END;
/`),
    ],
    try: { q: 'Finish the function.', opts: ['RETURN p_a * p_b', 'p_a := p_a * p_b', 'NULL'], a: 0, why: 'A function must hand back a value with `RETURN`.', pl: `
CREATE FUNCTION times
  (p_a NUMBER, p_b NUMBER) RETURN NUMBER IS
BEGIN
  ____;
END;
/
BEGIN
  DBMS_OUTPUT.PUT_LINE(times(6, 7));
END;
/` } },
  { slug: 'plsql-packages', title: 'Packages', desc: 'Group related code, hide the details and remember values for the session.',
    steps: [
      d('A list and the code behind it', 'The specification lists what others may call. The body holds the code. Callers write `package.name`.', `
CREATE PACKAGE bill IS
  FUNCTION tax (p NUMBER) RETURN NUMBER;
END bill;
/
CREATE PACKAGE BODY bill IS
  c_rate CONSTANT NUMBER := 0.05;
  FUNCTION tax (p NUMBER) RETURN NUMBER IS
  BEGIN
    RETURN p * c_rate;
  END;
END bill;
/
BEGIN
  DBMS_OUTPUT.PUT_LINE(bill.tax(260));
END;
/`),
      d('It remembers', 'A package variable lives as long as your session. The second block still sees what the first one added.', `
CREATE PACKAGE cart IS
  g_total NUMBER := 0;
  PROCEDURE add_item (p NUMBER);
END cart;
/
CREATE PACKAGE BODY cart IS
  PROCEDURE add_item (p NUMBER) IS
  BEGIN
    g_total := g_total + p;
  END;
END cart;
/
BEGIN cart.add_item(120); END;
/
BEGIN
  cart.add_item(80);
  DBMS_OUTPUT.PUT_LINE(cart.g_total);
END;
/`),
      d('Private means private', '`secret` is in the body but not in the specification. The package can use it. Outside, this does not even compile, so not one line of the block runs.', `
CREATE PACKAGE safe IS
  PROCEDURE hello;
END safe;
/
CREATE PACKAGE BODY safe IS
  PROCEDURE secret IS
  BEGIN
    DBMS_OUTPUT.PUT_LINE('from inside');
  END;
  PROCEDURE hello IS
  BEGIN
    secret;
  END;
END safe;
/
BEGIN
  safe.hello;
  safe.secret;
END;
/`, { warn: 1, err: 'PLS-00302' }),
    ],
    try: { q: 'Call the add procedure of the package.', opts: ['add_item(50)', 'cart.add_item(50)', 'cart(50)'], a: 1, why: 'From outside, always write the package name first.', pl: `
CREATE PACKAGE cart IS
  g_total NUMBER := 0;
  PROCEDURE add_item (p NUMBER);
END cart;
/
CREATE PACKAGE BODY cart IS
  PROCEDURE add_item (p NUMBER) IS
  BEGIN g_total := g_total + p; END;
END cart;
/
BEGIN
  ____;
  DBMS_OUTPUT.PUT_LINE(cart.g_total);
END;
/` } },
  { slug: 'plsql-overloading', title: 'Overloading', desc: 'Several programs, one name. The arguments decide which one runs.',
    steps: [
      d('Same name, different input', 'One version takes an id and the other takes a name. Oracle looks at the type you pass and picks.', `
CREATE PACKAGE find IS
  PROCEDURE dish (p_id NUMBER);
  PROCEDURE dish (p_name VARCHAR2);
END find;
/
CREATE PACKAGE BODY find IS
  PROCEDURE dish (p_id NUMBER) IS
  BEGIN
    DBMS_OUTPUT.PUT_LINE('by id');
  END;
  PROCEDURE dish (p_name VARCHAR2) IS
  BEGIN
    DBMS_OUTPUT.PUT_LINE('by name');
  END;
END find;
/
BEGIN
  find.dish(3);
  find.dish('Idli');
END;
/`),
      d('One can use the other', 'The name version looks up the id, then calls the id version. The real work is written once.', `
DECLARE
  PROCEDURE show (p_id NUMBER) IS
    v_price NUMBER;
  BEGIN
    SELECT price INTO v_price
    FROM menu WHERE id = p_id;
    DBMS_OUTPUT.PUT_LINE(v_price);
  END;
  PROCEDURE show (p_dish VARCHAR2) IS
    v_id NUMBER;
  BEGIN
    SELECT id INTO v_id
    FROM menu WHERE dish = p_dish;
    show(v_id);
  END;
BEGIN
  show('Paneer');
END;
/`),
      d('It works on the count too', 'The number of arguments can also decide. Two versions that differ only in what they return are not allowed.', `
DECLARE
  FUNCTION area (a NUMBER) RETURN NUMBER IS
  BEGIN RETURN a * a; END;
  FUNCTION area (a NUMBER, b NUMBER)
    RETURN NUMBER IS
  BEGIN RETURN a * b; END;
BEGIN
  DBMS_OUTPUT.PUT_LINE(area(4));
  DBMS_OUTPUT.PUT_LINE(area(4, 6));
END;
/`),
    ],
    try: { q: 'Make the VARCHAR2 version run.', opts: ['say(5)', "say('5')", 'say'], a: 1, why: "Quotes make `'5'` text, so the text version is the best fit.", pl: `
DECLARE
  PROCEDURE say (p NUMBER) IS
  BEGIN DBMS_OUTPUT.PUT_LINE('number'); END;
  PROCEDURE say (p VARCHAR2) IS
  BEGIN DBMS_OUTPUT.PUT_LINE('text'); END;
BEGIN
  ____;
END;
/` } },
] },
{ id: 'plsql-triggers', track: 'plsql', title: 'Triggers', blurb: 'Code that runs by itself when a table changes.', lessons: [
  { slug: 'plsql-row-statement-triggers', title: 'Row and statement triggers', desc: 'Once for the statement, or once for every row it touches.',
    steps: [
      d('Once per statement', 'A trigger fires by itself when the table changes. Without `FOR EACH ROW` it fires once, however many rows change.', `
CREATE TRIGGER menu_stmt
AFTER UPDATE ON menu
BEGIN
  INSERT INTO app_log VALUES ('menu changed');
END;
/
UPDATE menu SET price = price + 5
WHERE type = 'South';`),
      d('Once per row', 'Add `FOR EACH ROW` and the same update fires it twice, once for Dosa and once for Idli.', `
CREATE TRIGGER menu_row
AFTER UPDATE ON menu
FOR EACH ROW
BEGIN
  INSERT INTO app_log VALUES (:NEW.dish);
END;
/
UPDATE menu SET price = price + 5
WHERE type = 'South';`),
      d('Which change was it?', 'One trigger can cover several actions. `INSERTING`, `UPDATING` and `DELETING` tell you which one fired it.', `
CREATE TRIGGER stock_any
AFTER INSERT OR UPDATE OR DELETE ON stock
FOR EACH ROW
BEGIN
  IF INSERTING THEN
    INSERT INTO app_log VALUES ('new row');
  ELSIF DELETING THEN
    INSERT INTO app_log VALUES ('row gone');
  END IF;
END;
/
INSERT INTO stock VALUES ('Vada', 9);
DELETE FROM stock WHERE dish = 'Idli';`),
    ],
    try: { q: 'Make it fire for every deleted row.', opts: ['FOR EACH ROW', 'FOR ALL ROWS', 'BEFORE ROW'], a: 0, why: 'The clause is `FOR EACH ROW`. The others do not exist.', pl: `
CREATE TRIGGER t_del
AFTER DELETE ON stock
____
BEGIN
  DBMS_OUTPUT.PUT_LINE('Bye '
    || :OLD.dish);
END;
/
BEGIN
  DELETE FROM stock WHERE qty > 10;
END;
/` }, read: TRIG },
  { slug: 'plsql-old-new', title: ':OLD and :NEW', desc: 'See the row before and after, fix values on the way in and keep a history.',
    steps: [
      d('Before and after', 'A row trigger sees both versions of the row. Here it writes the old and the new price to a log.', `
CREATE TRIGGER price_audit
AFTER UPDATE OF price ON menu
FOR EACH ROW
BEGIN
  INSERT INTO price_log VALUES
    (:OLD.dish, :OLD.price, :NEW.price);
END;
/
UPDATE menu SET price = price * 2
WHERE type = 'Starter';`),
      d('Fix the value on its way in', 'A `BEFORE` trigger can still change `:NEW`. In an `AFTER` trigger the row is already written, so it is too late.', `
CREATE TRIGGER tidy_name
BEFORE INSERT ON customers
FOR EACH ROW
BEGIN
  :NEW.name := INITCAP(TRIM(:NEW.name));
END;
/
INSERT INTO customers
VALUES (5, '  zoya ', 'Surat');`),
      d('Only when it matters', '`WHEN` is checked before the trigger body runs. Inside its brackets, `NEW` and `OLD` have no colon.', `
CREATE TRIGGER big_jump
BEFORE UPDATE OF price ON menu
FOR EACH ROW
WHEN (NEW.price > OLD.price * 1.5)
BEGIN
  RAISE_APPLICATION_ERROR(-20010,
    'Too big a jump for ' || :NEW.dish);
END;
/
UPDATE menu SET price = 130
WHERE dish IN ('Dosa', 'Idli');`, { err: 'ORA-20010' }),
      d('What exists when', 'An insert has no `:OLD` and a delete has no `:NEW`. The missing side is all NULL.', `
CREATE TRIGGER t_ins
AFTER INSERT ON stock
FOR EACH ROW
BEGIN
  DBMS_OUTPUT.PUT_LINE('Old '
    || NVL(:OLD.dish, 'nothing'));
  DBMS_OUTPUT.PUT_LINE('New ' || :NEW.dish);
END;
/
INSERT INTO stock VALUES ('Vada', 9);`),
    ],
    try: { q: 'Which trigger timing can change :NEW.qty?', opts: ['BEFORE', 'AFTER'], a: 0, why: 'After the row is written it is too late to change it.', pl: `
CREATE TRIGGER t_min
____ INSERT ON stock FOR EACH ROW
BEGIN
  :NEW.qty := GREATEST(:NEW.qty, 1);
END;
/
DECLARE
  v NUMBER;
BEGIN
  INSERT INTO stock VALUES ('Vada', 0);
  SELECT qty INTO v FROM stock
  WHERE dish = 'Vada';
  DBMS_OUTPUT.PUT_LINE(v);
END;
/` }, read: TRIG },
  { slug: 'plsql-mutating-table', title: 'The mutating table error', desc: 'Why ORA-04091 happens and two clean ways around it.',
    steps: [
      d('Reading a table mid-change', 'A row trigger on `menu` queries `menu` while the update is half done. Oracle refuses, because the answer would depend on row order.', `
CREATE TRIGGER max_avg
AFTER UPDATE ON menu FOR EACH ROW
DECLARE
  v_avg NUMBER;
BEGIN
  SELECT AVG(price) INTO v_avg FROM menu;
END;
/
UPDATE menu SET price = price + 20
WHERE type = 'Rice';`, { warn: 1, err: 'ORA-04091' }),
      d('Wait for the statement to end', 'A statement trigger fires once all the rows are done. The table is steady, so reading it is fine.', `
CREATE TRIGGER max_avg
AFTER UPDATE ON menu
DECLARE
  v_avg NUMBER;
BEGIN
  SELECT AVG(price) INTO v_avg FROM menu;
  IF v_avg > 200 THEN
    RAISE_APPLICATION_ERROR(-20020,
      'The menu is too dear');
  END IF;
END;
/
UPDATE menu SET price = price + 20
WHERE type = 'Rice';`),
      d('Need both? Use a compound trigger', 'It collects details row by row, then uses them once at the end. The variables are shared by all its parts.', `
CREATE TRIGGER menu_watch
FOR UPDATE ON menu COMPOUND TRIGGER
  v_rows NUMBER := 0;
  AFTER EACH ROW IS
  BEGIN
    v_rows := v_rows + 1;
  END AFTER EACH ROW;
  AFTER STATEMENT IS
    v_avg NUMBER;
  BEGIN
    SELECT ROUND(AVG(price)) INTO v_avg
    FROM menu;
    DBMS_OUTPUT.PUT_LINE(v_rows
      || ' changed, average ' || v_avg);
  END AFTER STATEMENT;
END menu_watch;
/
UPDATE menu SET price = price + 20
WHERE type = 'Rice';`),
    ],
    try: { q: 'Which line makes this trigger safe?', opts: ['AFTER UPDATE ON stock FOR EACH ROW', 'AFTER UPDATE ON stock'], a: 1, why: 'Without `FOR EACH ROW` it runs once the statement is finished, when the table can be read.', pl: `
CREATE TRIGGER t_sum
____
DECLARE
  v NUMBER;
BEGIN
  SELECT SUM(qty) INTO v FROM stock;
  DBMS_OUTPUT.PUT_LINE('Stock ' || v);
END;
/
BEGIN
  UPDATE stock SET qty = qty + 1;
END;
/` }, read: [A + 'mutating-table-error-in-oracle-ora-04091/'] },
] },
{ id: 'plsql-advanced', track: 'plsql', title: 'Speed and advanced PL/SQL', blurb: 'Collections, bulk work, dynamic SQL and jobs.', lessons: [
  { slug: 'plsql-collections', title: 'Collections', desc: 'Associative arrays, nested tables and VARRAYs in memory.',
    steps: [
      d('Look things up by name', 'An associative array is a list of pairs. The key can be text, and you just assign to add an entry.', `
DECLARE
  TYPE t_price IS TABLE OF NUMBER
    INDEX BY VARCHAR2(20);
  a t_price;
BEGIN
  a('Dosa') := 120;
  a('Idli') := 80;
  a('Dosa') := 130;
  DBMS_OUTPUT.PUT_LINE(a.COUNT || ' prices');
  DBMS_OUTPUT.PUT_LINE(a('Dosa'));
END;
/`),
      d('Nested tables', 'Numbered from 1 and filled with a constructor. To add an element, make room with `EXTEND` first.', `
DECLARE
  TYPE t_names IS TABLE OF VARCHAR2(20);
  a t_names := t_names('Asha', 'Ravi');
BEGIN
  a.EXTEND;
  a(3) := 'Meera';
  FOR i IN 1..a.COUNT LOOP
    DBMS_OUTPUT.PUT_LINE(i || ' ' || a(i));
  END LOOP;
END;
/`),
      d('No room yet', 'Forget `EXTEND` and there is no element 3 to write to. The error is `ORA-06533`.', `
DECLARE
  TYPE t_names IS TABLE OF VARCHAR2(20);
  a t_names := t_names('Asha', 'Ravi');
BEGIN
  a(3) := 'Meera';
END;
/`, { warn: 1, err: 'ORA-06533' }),
      d('Mind the gap', '`DELETE(2)` leaves a hole, so counting 1 to `COUNT` would fail. Walk with `FIRST` and `NEXT` instead.', `
DECLARE
  TYPE t_names IS TABLE OF VARCHAR2(20);
  a t_names := t_names('Asha','Ravi','Meera');
  i PLS_INTEGER;
BEGIN
  a.DELETE(2);
  i := a.FIRST;
  WHILE i IS NOT NULL LOOP
    DBMS_OUTPUT.PUT_LINE(i || ' ' || a(i));
    i := a.NEXT(i);
  END LOOP;
END;
/`),
      d('VARRAY has a limit', 'A `VARRAY(3)` never holds more than three elements. Use it when the maximum is a real rule.', `
DECLARE
  TYPE t_top IS VARRAY(3) OF VARCHAR2(20);
  a t_top := t_top('Biryani', 'Dosa');
BEGIN
  a.EXTEND;
  a(3) := 'Samosa';
  DBMS_OUTPUT.PUT_LINE(a.COUNT
    || ' of ' || a.LIMIT);
END;
/`),
    ],
    try: { q: 'Make room for one more element.', opts: ['a.EXTEND', 'a.COUNT', 'a.TRIM'], a: 0, why: '`EXTEND` adds an empty element. `TRIM` removes the last one.', pl: `
DECLARE
  TYPE t IS TABLE OF NUMBER;
  a t := t(10, 20);
BEGIN
  ____;
  a(a.LAST) := 30;
  DBMS_OUTPUT.PUT_LINE(a.COUNT || ' '
    || a(a.LAST));
END;
/` } },
  { slug: 'plsql-records', title: 'Records', desc: 'Keep related values together, one at a time or in a list.',
    steps: [
      d('Your own shape', '`%ROWTYPE` copies a table. `TYPE ... IS RECORD` lets you choose the fields yourself.', `
DECLARE
  TYPE t_bill IS RECORD (
    dish  menu.dish%TYPE,
    qty   NUMBER := 1,
    total NUMBER);
  r t_bill;
BEGIN
  SELECT dish, price INTO r.dish, r.total
  FROM menu WHERE id = 5;
  r.qty   := 3;
  r.total := r.total * r.qty;
  DBMS_OUTPUT.PUT_LINE(r.dish || r.total);
END;
/`),
      d('Copy a whole record', 'One assignment copies every field. After that the two records are separate.', `
DECLARE
  a customers%ROWTYPE;
  b customers%ROWTYPE;
BEGIN
  SELECT * INTO a FROM customers
  WHERE id = 1;
  b := a;
  b.city := 'Goa';
  DBMS_OUTPUT.PUT_LINE(a.city || b.city);
END;
/`),
      d('A list of records', 'Put records in a collection and you have a small table in memory. Read it as `list(i).field`.', `
DECLARE
  TYPE t_list IS TABLE OF customers%ROWTYPE
    INDEX BY PLS_INTEGER;
  a t_list;
BEGIN
  FOR r IN (SELECT * FROM customers
            WHERE id < 3) LOOP
    a(r.id) := r;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE(a(2).name
    || ' in ' || a(2).city);
END;
/`),
    ],
    try: { q: 'Print the price field of the record.', opts: ['r(price)', 'r.price', 'price.r'], a: 1, why: 'A dot reaches a field. Brackets are for collections.', pl: `
DECLARE
  r menu%ROWTYPE;
BEGIN
  SELECT * INTO r FROM menu WHERE id = 6;
  DBMS_OUTPUT.PUT_LINE(____);
END;
/` } },
  { slug: 'plsql-bulk-collect', title: 'BULK COLLECT', desc: 'Fetch many rows in one trip, in pieces that fit in memory.',
    steps: [
      d('One row per trip', 'Every `FETCH` goes from PL/SQL to SQL and back. Watch the trip counter climb.', `
DECLARE
  CURSOR c IS SELECT dish FROM menu;
  v_dish VARCHAR2(20);
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO v_dish;
    EXIT WHEN c%NOTFOUND;
  END LOOP;
  CLOSE c;
END;
/`, { trips: 1 }),
      d('All rows in one trip', '`BULK COLLECT` fills a collection at once. No rows is not an error here, you just get an empty collection.', `
DECLARE
  TYPE t_dish IS TABLE OF menu.dish%TYPE;
  a t_dish;
BEGIN
  SELECT dish BULK COLLECT INTO a
  FROM menu;
  DBMS_OUTPUT.PUT_LINE(a.COUNT || ' dishes');
END;
/`, { trips: 1 }),
      d('In pieces with LIMIT', 'A million rows would fill the memory. `LIMIT` takes a few at a time, and the same collection is used again.', `
DECLARE
  CURSOR c IS SELECT dish FROM menu;
  TYPE t_dish IS TABLE OF menu.dish%TYPE;
  a t_dish;
BEGIN
  OPEN c;
  LOOP
    FETCH c BULK COLLECT INTO a LIMIT 4;
    EXIT WHEN a.COUNT = 0;
    DBMS_OUTPUT.PUT_LINE('Got ' || a.COUNT);
  END LOOP;
  CLOSE c;
END;
/`, { trips: 1 }),
      d('The last piece goes missing', 'With `LIMIT`, `%NOTFOUND` turns true as soon as a piece is not full. Leave on it and the last two dishes are lost. Test `COUNT = 0`.', `
DECLARE
  CURSOR c IS SELECT dish FROM menu;
  TYPE t_dish IS TABLE OF menu.dish%TYPE;
  a t_dish;
BEGIN
  OPEN c;
  LOOP
    FETCH c BULK COLLECT INTO a LIMIT 4;
    EXIT WHEN c%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE('Got ' || a.COUNT);
  END LOOP;
  CLOSE c;
END;
/`, { warn: 1, trips: 1 }),
    ],
    try: { q: 'Handle every order, five at a time.', opts: ['a.COUNT = 0', 'c%NOTFOUND', 'a.COUNT = 5'], a: 0, why: 'Six orders come as 5 and then 1. Only `COUNT = 0` lets the piece with 1 through.', pl: `
DECLARE
  CURSOR c IS SELECT id FROM orders;
  TYPE t IS TABLE OF NUMBER;
  a t;
BEGIN
  OPEN c;
  LOOP
    FETCH c BULK COLLECT INTO a LIMIT 5;
    EXIT WHEN ____;
    DBMS_OUTPUT.PUT_LINE('Got ' || a.COUNT);
  END LOOP;
  CLOSE c;
END;
/` }, read: [A + 'oracle-bulk-collect-limit-example/'] },
  { slug: 'plsql-forall', title: 'FORALL', desc: 'Send a whole batch of changes to SQL in one trip.',
    steps: [
      d('A trip for every row', 'The loop sends one `UPDATE` at a time. Six rows means six trips, plus one to read them.', `
DECLARE
  TYPE t_ids IS TABLE OF NUMBER;
  a t_ids;
BEGIN
  SELECT id BULK COLLECT INTO a FROM orders;
  FOR i IN 1..a.COUNT LOOP
    UPDATE orders SET amount = amount + 10
    WHERE id = a(i);
  END LOOP;
END;
/`, { trips: 1 }),
      d('One trip for all of them', '`FORALL` is not a loop. It packs the six updates together and sends them once.', `
DECLARE
  TYPE t_ids IS TABLE OF NUMBER;
  a t_ids;
BEGIN
  SELECT id BULK COLLECT INTO a FROM orders;
  FORALL i IN 1..a.COUNT
    UPDATE orders SET amount = amount + 10
    WHERE id = a(i);
  DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT);
END;
/`, { trips: 1 }),
      d('Keep going past errors', 'Normally the first failure stops it. `SAVE EXCEPTIONS` does the rest anyway, then raises `ORA-24381` with a list of what failed.', `
DECLARE
  TYPE t_n IS TABLE OF NUMBER;
  a t_n := t_n(5, 100, 2);
  e_bulk EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_bulk, -24381);
BEGIN
  FORALL i IN 1..3 SAVE EXCEPTIONS
    UPDATE stock SET qty = qty - a(i)
    WHERE dish = 'Dosa';
EXCEPTION
  WHEN e_bulk THEN
    FOR j IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
      DBMS_OUTPUT.PUT_LINE('Failed: number ' ||
        SQL%BULK_EXCEPTIONS(j).ERROR_INDEX);
    END LOOP;
END;
/`, { trips: 1 }),
    ],
    try: { q: 'Send all the deletes in one trip.', opts: ['FORALL i IN 1..2', 'FOR i IN 1..2', 'LOOP 1..2'], a: 0, why: '`FORALL` takes one statement and no `LOOP`. A `FOR` here would not even compile.', pl: `
DECLARE
  TYPE t IS TABLE OF NUMBER;
  a t := t(101, 102);
BEGIN
  ____
    DELETE FROM orders WHERE id = a(i);
  DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT);
END;
/` } },
  { slug: 'plsql-dynamic-sql', title: 'Dynamic SQL', desc: 'Build a statement as text, run it, and keep it safe with bind variables.',
    steps: [
      d('Run text as SQL', 'You only know the table name when the program runs. `EXECUTE IMMEDIATE` takes text and runs it.', `
DECLARE
  v_table VARCHAR2(30) := 'customers';
  v_count NUMBER;
BEGIN
  EXECUTE IMMEDIATE
    'SELECT COUNT(*) FROM ' || v_table
    INTO v_count;
  DBMS_OUTPUT.PUT_LINE(v_count);
END;
/`),
      d('Pass values with USING', '`:p` and `:d` are gaps for values. `USING` fills them in order. Oracle can then use the same plan again.', `
BEGIN
  EXECUTE IMMEDIATE
    'UPDATE menu SET price = :p'
    || ' WHERE dish = :d'
    USING 95, 'Idli';
  DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT);
END;
/`),
      d('Glued text is dangerous', 'The input ends the quote and adds a test that is always true. Every row matches. This is SQL injection.', `
DECLARE
  v_in VARCHAR2(40) := 'x'' OR ''1''=''1';
  v_n  NUMBER;
BEGIN
  EXECUTE IMMEDIATE
    'SELECT COUNT(*) FROM customers'
    || ' WHERE name = ''' || v_in || ''''
    INTO v_n;
  DBMS_OUTPUT.PUT_LINE(v_n || ' leaked');
END;
/`, { warn: 1 }),
      d('A bind is only a value', 'With `USING`, the same input is compared as plain text. Nobody has that name, so nothing leaks.', `
DECLARE
  v_in VARCHAR2(40) := 'x'' OR ''1''=''1';
  v_n  NUMBER;
BEGIN
  EXECUTE IMMEDIATE
    'SELECT COUNT(*) FROM customers'
    || ' WHERE name = :n'
    INTO v_n USING v_in;
  DBMS_OUTPUT.PUT_LINE(v_n || ' leaked');
END;
/`),
      d('DDL inside a block', 'PL/SQL cannot contain `TRUNCATE` or `CREATE` directly. Dynamic SQL can run them, and they still commit.', `
BEGIN
  EXECUTE IMMEDIATE 'TRUNCATE TABLE stock';
  DBMS_OUTPUT.PUT_LINE('Empty');
END;
/`),
    ],
    try: { q: 'Pass the city safely.', opts: ["USING 'Pune'", "|| 'Pune'", "WITH 'Pune'"], a: 0, why: '`USING` hands over a value. It can never turn into SQL.', pl: `
DECLARE
  v_n NUMBER;
BEGIN
  EXECUTE IMMEDIATE
    'SELECT COUNT(*) FROM customers
     WHERE city = :c'
    INTO v_n ____;
  DBMS_OUTPUT.PUT_LINE(v_n);
END;
/` }, read: [A + 'execute-immediate-oracle-example/'] },
  { slug: 'plsql-autonomous-transactions', title: 'Autonomous transactions', desc: 'Keep a log entry even when the main work is rolled back.',
    steps: [
      d('The log disappears too', 'The log row is part of the same transaction. `ROLLBACK` removes it along with the update.', `
CREATE PROCEDURE log_it (p VARCHAR2) IS
BEGIN
  INSERT INTO app_log VALUES (p);
END;
/
BEGIN
  UPDATE menu SET price = 0;
  log_it('price wipe tried');
  ROLLBACK;
END;
/`, { warn: 1 }),
      d('A transaction of its own', 'The pragma gives `log_it` a separate transaction. Its `COMMIT` saves only the log row, and the rollback cannot touch it.', `
CREATE PROCEDURE log_it (p VARCHAR2) IS
  PRAGMA AUTONOMOUS_TRANSACTION;
BEGIN
  INSERT INTO app_log VALUES (p);
  COMMIT;
END;
/
BEGIN
  UPDATE menu SET price = 0;
  log_it('price wipe tried');
  ROLLBACK;
END;
/`),
      d('It cannot see your changes', 'The other transaction only sees committed data. Your new price is invisible to it.', `
CREATE FUNCTION seen RETURN NUMBER IS
  PRAGMA AUTONOMOUS_TRANSACTION;
  v NUMBER;
BEGIN
  SELECT price INTO v FROM menu
  WHERE id = 1;
  RETURN v;
END;
/
BEGIN
  UPDATE menu SET price = 999 WHERE id = 1;
  DBMS_OUTPUT.PUT_LINE('It sees ' || seen);
END;
/`),
      d('Finish what you start', 'Leave without `COMMIT` or `ROLLBACK` and Oracle raises `ORA-06519` and undoes it.', `
CREATE PROCEDURE log_it (p VARCHAR2) IS
  PRAGMA AUTONOMOUS_TRANSACTION;
BEGIN
  INSERT INTO app_log VALUES (p);
END;
/
BEGIN
  log_it('hello');
END;
/`, { warn: 1, err: 'ORA-06519' }),
    ],
    try: { q: 'What must the autonomous procedure end with?', opts: ['COMMIT', 'NULL', 'RETURN'], a: 0, why: 'It has to finish its own transaction, or `ORA-06519` is raised.', pl: `
CREATE PROCEDURE note (p VARCHAR2) IS
  PRAGMA AUTONOMOUS_TRANSACTION;
BEGIN
  INSERT INTO app_log VALUES (p);
  ____;
END;
/
DECLARE
  v NUMBER;
BEGIN
  note('hi');
  ROLLBACK;
  SELECT COUNT(*) INTO v FROM app_log;
  DBMS_OUTPUT.PUT_LINE(v || ' kept');
END;
/` }, read: [A + 'pragma-autonomous-transaction-in-oracle/'] },
  { slug: 'plsql-pipelined-functions', title: 'Pipelined functions', desc: 'A function you can SELECT from, sending rows as it makes them.',
    steps: [
      d('Query a function', 'The function returns a collection type. `TABLE(...)` lets SQL read it like a table.', `
CREATE TYPE t_nums AS TABLE OF NUMBER;
/
CREATE FUNCTION tables_of (n NUMBER)
  RETURN t_nums PIPELINED IS
BEGIN
  FOR i IN 1..4 LOOP
    PIPE ROW (n * i);
  END LOOP;
  RETURN;
END;
/
SELECT COLUMN_VALUE AS answer
FROM TABLE(tables_of(7));`),
      d('Send rows as you go', '`PIPE ROW` hands over one row at once, so the caller need not wait for all of them and little memory is used. The final `RETURN` has no value.', `
CREATE TYPE t_text AS TABLE OF VARCHAR2(40);
/
CREATE FUNCTION labels RETURN t_text
  PIPELINED IS
BEGIN
  FOR r IN (SELECT dish, price FROM menu
            WHERE price < 150) LOOP
    PIPE ROW (r.dish || ' Rs ' || r.price);
  END LOOP;
  RETURN;
END;
/
SELECT COLUMN_VALUE AS label
FROM TABLE(labels());`),
      d('Rows with several columns', 'Use an object type to pipe more than one value. Each attribute becomes a column.', `
CREATE TYPE t_line AS OBJECT (
  dish VARCHAR2(20), offer NUMBER);
/
CREATE TYPE t_lines AS TABLE OF t_line;
/
CREATE FUNCTION offers RETURN t_lines
  PIPELINED IS
BEGIN
  FOR r IN (SELECT * FROM menu
            WHERE type = 'Rice') LOOP
    PIPE ROW (t_line(r.dish, r.price - 20));
  END LOOP;
  RETURN;
END;
/
SELECT dish, offer FROM TABLE(offers());`),
    ],
    try: { q: 'Send one row to the query.', opts: ['PIPE ROW (i)', 'RETURN i', 'FETCH ROW (i)'], a: 0, why: 'In a pipelined function `RETURN` carries no value. Rows go out with `PIPE ROW`.', pl: `
CREATE TYPE t_n AS TABLE OF NUMBER;
/
CREATE FUNCTION upto (n NUMBER)
  RETURN t_n PIPELINED IS
BEGIN
  FOR i IN 1..n LOOP
    ____;
  END LOOP;
  RETURN;
END;
/
DECLARE
  v NUMBER;
BEGIN
  SELECT COUNT(*) INTO v
  FROM TABLE(upto(3));
  DBMS_OUTPUT.PUT_LINE(v || ' rows');
END;
/` } },
  { slug: 'plsql-dbms-scheduler', title: 'DBMS_SCHEDULER', desc: 'Run a program every night without anybody pressing a button.',
    steps: [
      d('Create a job', 'A job says what to run and when. New jobs start disabled unless you say `enabled => TRUE`.', `
BEGIN
  DBMS_SCHEDULER.CREATE_JOB(
    job_name   => 'REFILL',
    job_type   => 'PLSQL_BLOCK',
    job_action =>
      'BEGIN UPDATE stock SET qty = 50; END;',
    repeat_interval =>
      'FREQ=DAILY; BYHOUR=2',
    enabled    => TRUE);
END;
/`),
      d('Test it now', '`RUN_JOB` runs it straight away, so you do not have to wait until two in the morning.', `
BEGIN
  DBMS_SCHEDULER.CREATE_JOB(
    job_name   => 'REFILL',
    job_type   => 'PLSQL_BLOCK',
    job_action =>
      'BEGIN UPDATE stock SET qty = 50; END;');
  DBMS_SCHEDULER.RUN_JOB('REFILL');
END;
/`),
      d('Turn it on, off, or away', '`ENABLE` and `DISABLE` keep the job. `DROP_JOB` removes it. You can check its state in `USER_SCHEDULER_JOBS`.', `
BEGIN
  DBMS_SCHEDULER.CREATE_JOB(
    job_name   => 'REFILL',
    job_type   => 'PLSQL_BLOCK',
    job_action => 'BEGIN NULL; END;');
  DBMS_SCHEDULER.ENABLE('REFILL');
  DBMS_SCHEDULER.DISABLE('REFILL');
  DBMS_SCHEDULER.DROP_JOB('REFILL');
END;
/`),
    ],
    try: { q: 'Create the job already switched on.', opts: ['TRUE', 'FALSE', 'NULL'], a: 0, why: 'Without `enabled => TRUE` the job is stored but never runs on its schedule.', pl: `
DECLARE
  v VARCHAR2(20);
BEGIN
  DBMS_SCHEDULER.CREATE_JOB(
    job_name   => 'CLEAN',
    job_type   => 'PLSQL_BLOCK',
    job_action => 'BEGIN NULL; END;',
    enabled    => ____);
  SELECT state INTO v
  FROM user_scheduler_jobs;
  DBMS_OUTPUT.PUT_LINE(v);
END;
/` }, read: [A + 'oracle-dbms-scheduler-create-job-example/'] },
] },
];
for (const m of PLSQL) for (const l of m.lessons) if (l.try) l.try.pl = l.try.pl.trim();
