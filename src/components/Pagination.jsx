import React from 'react';

function Pagination({ page, pageCount, total, from, to, onPage }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__info" role="status" aria-live="polite">
        {total ? `Showing ${from}–${to} of ${total} transactions` : 'Showing 0 transactions'}
        {total ? ` • Page ${page} of ${pageCount}` : ''}
      </p>
      <div className="pagination__btns">
        <button type="button" className="btn" onClick={() => onPage(page - 1)} disabled={page <= 1}>Previous</button>
        <button type="button" className="btn" onClick={() => onPage(page + 1)} disabled={page >= pageCount}>Next</button>
      </div>
    </nav>
  );
}
export default React.memo(Pagination);
