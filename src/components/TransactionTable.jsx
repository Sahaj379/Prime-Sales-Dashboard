import React from 'react';
import { COLUMNS, formatINR } from '../utils/data.js';

const ariaSort = (sort, key) => (sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none');
const arrow = (sort, key) => (sort.key === key ? (sort.dir === 'asc' ? '↑' : '↓') : '↕');

function TransactionTable({ rows, sort, onSort, onClear, canClear }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Transactions table, scrollable">
      <table>
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" aria-sort={ariaSort(sort, c.key)} className={c.numeric ? 'num' : undefined}>
                <button type="button" className="sort-btn" onClick={() => onSort(c.key)}>
                  {c.label} <span aria-hidden="true">{arrow(sort, c.key)}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.id}</th>
              <td>{r.date}</td>
              <td>{r.category}</td>
              <td><span className={`badge badge--${r.status.toLowerCase()}`}>{r.status}</span></td>
              <td className="num">{r.quantity}</td>
              <td className="num">{formatINR(r.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <div className="empty" role="status">
          <p><strong>No transactions match your filters.</strong></p>
          {canClear && <button type="button" className="btn" onClick={onClear}>Clear filters</button>}
        </div>
      )}
    </div>
  );
}
export default React.memo(TransactionTable);
