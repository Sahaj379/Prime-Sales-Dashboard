export const CATEGORIES = ['Home', 'Electronics', 'Fashion', 'Office'];
export const STATUSES = ['Paid', 'Pending', 'Refunded'];

export const COLUMNS = [
  { key: 'id', label: 'Order ID', type: 'text' },
  { key: 'date', label: 'Date', type: 'text' },
  { key: 'category', label: 'Category', type: 'text' },
  { key: 'status', label: 'Status', type: 'text' },
  { key: 'quantity', label: 'Quantity', type: 'number', numeric: true },
  { key: 'amount', label: 'Amount', type: 'number', numeric: true },
];

export const PAGE_SIZE = 10;
export const DEFAULT_SORT = { key: 'date', dir: 'desc' };

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatINR = (n) => inr.format(Number.isFinite(n) ? Math.round(n) : 0);

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Filter by trimmed, case-insensitive ID search plus category/status (AND). */
export function filterRows(rows, { search, category, status }) {
  const q = search.trim().toLowerCase();
  return rows.filter(
    (r) =>
      (!q || r.id.toLowerCase().includes(q)) &&
      (!category || r.category === category) &&
      (!status || r.status === status),
  );
}

/** Four card metrics derived from rows (never NaN). */
export function computeMetrics(rows) {
  let paidRevenue = 0;
  let paidCount = 0;
  let refunded = 0;
  for (const r of rows) {
    if (r.status === 'Paid') {
      paidRevenue += r.amount;
      paidCount += 1;
    } else if (r.status === 'Refunded') refunded += 1;
  }
  return {
    paidRevenue,
    totalOrders: rows.length,
    averagePaid: paidCount ? paidRevenue / paidCount : 0,
    refundedOrders: refunded,
  };
}

/** Stable, deterministic sort: chosen column, then ID descending as tie-break. */
export function sortRows(rows, { key, dir }) {
  const col = COLUMNS.find((c) => c.key === key);
  const sign = dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const cmp = col.type === 'number' ? a[key] - b[key] : collator.compare(a[key], b[key]);
    return cmp !== 0 ? sign * cmp : collator.compare(b.id, a.id);
  });
}
