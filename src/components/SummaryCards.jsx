import React from 'react';
import { formatINR } from '../utils/data.js';

function SummaryCards({ metrics, status, onSelectStatus }) {
  // Each card maps to a status filter; clicking the active one returns to All.
  const cards = [
    { label: 'Paid revenue', value: formatINR(metrics.paidRevenue), target: 'Paid' },
    { label: 'Total orders', value: String(metrics.totalOrders), target: '' },
    { label: 'Average paid order', value: formatINR(metrics.averagePaid), target: 'Paid' },
    { label: 'Refunded orders', value: String(metrics.refundedOrders), target: 'Refunded' },
  ];
  return (
    <section className="cards" aria-label="Summary metrics">
      {cards.map(({ label, value, target }) => {
        const active = status === target;
        const nextStatus = target === '' || active ? '' : target;
        return (
          <button
            key={label}
            type="button"
            className={`card${active ? ' card--active' : ''}`}
            aria-pressed={active}
            onClick={() => onSelectStatus(nextStatus)}
          >
            <span className="card__label">{label}</span>
            <span className="card__value">{value}</span>
            <span className="card__hint">{active ? (target ? `Showing ${target.toLowerCase()} · click to clear` : 'Showing all orders') : 'View transactions'}</span>
          </button>
        );
      })}
    </section>
  );
}
export default React.memo(SummaryCards);
