// Practice database: "Dabba", a small food-delivery shop, plus the classic
// employees table. Kept tiny so every row fits on a phone screen.
export const TABLES = {
  customers: { columns: [['id', 'int'], ['name'], ['city']], rows: [[1, 'Asha', 'Pune'], [2, 'Ravi', 'Delhi'], [3, 'Meera', 'Kochi'], [4, 'Kabir', 'Pune']] },
  orders: {
    columns: [['id', 'int'], ['customer_id', 'int'], ['dish'], ['amount', 'int']],
    rows: [[101, 1, 'Dosa', 120], [102, 2, 'Biryani', 260], [103, 1, 'Thali', 180], [104, null, 'Idli', 80], [105, 3, 'Biryani', 260], [106, 2, 'Dosa', 120]],
  },
  menu: {
    columns: [['id', 'int'], ['dish'], ['type'], ['price', 'int'], ['rating', 'num']],
    rows: [[1, 'Dosa', 'South', 120, 4.6], [2, 'Biryani', 'Rice', 260, 4.8], [3, 'Idli', 'South', 80, 4.1], [4, 'Paneer', 'Starter', 220, 4.4], [5, 'Thali', 'Rice', 180, 4.3], [6, 'Samosa', 'Starter', 40, 4.5]],
  },
  employees: {
    columns: [['id', 'int'], ['name'], ['dept'], ['manager_id', 'int'], ['salary', 'int']],
    rows: [[1, 'Nisha', 'Ops', null, 90000], [2, 'Arjun', 'Ops', 1, 60000], [3, 'Divya', 'Ops', 1, 60000], [4, 'Imran', 'Tech', 1, 80000], [5, 'Tara', 'Tech', 4, 70000], [6, 'Vikram', 'Tech', 4, 55000]],
  },
  sales: { columns: [['day', 'int'], ['week', 'int'], ['revenue', 'int']], rows: [[1, 1, 40], [2, 1, 55], [3, 1, 30], [4, 2, 70], [5, 2, 65], [6, 2, 90]] },
  payments: { columns: [['id', 'int'], ['paid_on', 'date'], ['amount', 'int']], rows: [[1, '2026-01-05', 120], [2, '2026-01-28', 260], [3, '2026-02-02', 80], [4, '2026-02-14', 180], [5, '2026-03-01', 260]] },
  payouts: { columns: [['order_id', 'int'], ['part'], ['paid', 'int']], pk: null, rows: [[101, 'cash', 60], [101, 'card', 60], [102, 'card', 260], [103, 'cash', 80], [103, 'card', 100]] },
  sizes: { columns: [['size'], ['extra', 'int']], rows: [['Half', 0], ['Full', 60]] },
  stock: { columns: [['dish'], ['qty', 'int']], rows: [['Dosa', 12], ['Idli', 30], ['Thali', 5]], check: [['stock_qty_check', 'qty >= 0']] },
  accounts: { columns: [['id', 'int'], ['owner'], ['balance', 'int']], rows: [[1, 'Asha', 500], [2, 'Ravi', 200]], check: [['accounts_balance_check', 'balance >= 0']] },
  newsletter: { columns: [['email_name'], ['city']], rows: [['Asha', 'Pune'], ['Meera', 'Kochi'], ['Zoya', 'Surat']] },
  city_date_idx: { columns: [['city'], ['day', 'int'], ['order_id', 'int']], pk: null, rows: [['Delhi', 2, 102], ['Delhi', 6, 106], ['Kochi', 5, 105], ['Pune', 1, 101], ['Pune', 3, 103], ['Pune', 6, 107]] },
};
// Lessons that show constraints use the same tables with rules switched on.
export const RULES = {
  orders: { fk: { customer_id: 'customers.id' }, notnull: ['dish'], check: [['orders_amount_check', 'amount > 0']] },
};
// Extra tables for the Oracle SQL and PL/SQL lessons.
export const ORA_TABLES = {
  contacts: { columns: [['id', 'int'], ['name'], ['phone'], ['email']], rows: [[1, 'Asha', '98450-11223', 'asha@mail.in'], [2, 'Ravi', '9845 33445', 'ravi@dabba'], [3, 'Meera', '98450-55667', 'meera@mail.in'], [4, 'Kabir', 'none', 'kabir@mail.com']] },
  web_orders: { columns: [['id', 'int'], ['doc']], rows: [[1, '{"who":"Asha","items":[{"dish":"Dosa","qty":2},{"dish":"Idli","qty":1}]}'], [2, '{"who":"Ravi","items":[{"dish":"Thali","qty":3}]}']] },
  delivery: { columns: [['dish'], ['qty', 'int']], rows: [['Dosa', 10], ['Thali', 6], ['Vada', 20]] },
  dish_quarters: { columns: [['dish'], ['q1', 'int'], ['q2', 'int'], ['q3', 'int']], rows: [['Dosa', 40, 55, 60], ['Thali', 30, null, 45]] },
  price_log: { columns: [['dish'], ['old_price', 'int'], ['new_price', 'int']], pk: null, rows: [] },
  app_log: { columns: [['msg']], pk: null, rows: [] },
  user_scheduler_jobs: { columns: [['job_name'], ['enabled'], ['state']], rows: [] },
};
