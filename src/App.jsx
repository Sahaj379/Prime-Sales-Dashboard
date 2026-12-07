import React, { useCallback, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import Filters from './components/Filters.jsx';
import TransactionTable from './components/TransactionTable.jsx';
import Pagination from './components/Pagination.jsx';
import { useTransactions } from './hooks.js';
import { DEFAULT_SORT, PAGE_SIZE, computeMetrics, filterRows, sortRows } from './utils/data.js';
import './styles/app.css';

const INITIAL_FILTERS = { search: '', category: '', status: '' };

export default function App() {
  const { rows, error, retry } = useTransactions();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [requestedPage, setPage] = useState(1);

  // Filter changes always return to page 1.
  const updateFilter = useCallback((patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  }, []);
  const onSearch = useCallback((search) => updateFilter({ search }), [updateFilter]);
  const onCategory = useCallback((category) => updateFilter({ category }), [updateFilter]);
  const onStatus = useCallback((status) => updateFilter({ status }), [updateFilter]);
  const onClear = useCallback(() => { setFilters(INITIAL_FILTERS); setPage(1); }, []);
  const onSort = useCallback((key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'date' || key === 'amount' || key === 'quantity' ? 'desc' : 'asc' }));
    setPage(1);
  }, []);

  // Derived data only: no duplicated state, recomputed when inputs change.
  const filtered = useMemo(() => (rows ? filterRows(rows, filters) : []), [rows, filters]);
  const metrics = useMemo(() => computeMetrics(filtered), [filtered]);
  const sorted = useMemo(() => sortRows(filtered, sort), [filtered, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const pageRows = useMemo(() => sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [sorted, page]);
  const canClear = Boolean(filters.search || filters.category || filters.status);

  let body;
  if (error) {
    body = (
      <div className="state" role="alert">
        <p><strong>Something went wrong.</strong> {error}</p>
        <button type="button" className="btn" onClick={retry}>Try again</button>
      </div>
    );
  } else if (!rows) {
    body = <div className="state" role="status" aria-busy="true">Loading transactions…</div>;
  } else {
    body = (
      <>
        <TransactionTable rows={pageRows} sort={sort} onSort={onSort} onClear={onClear} canClear={canClear} />
        <Pagination
          page={page} pageCount={pageCount} total={sorted.length}
          from={(page - 1) * PAGE_SIZE + 1} to={Math.min(page * PAGE_SIZE, sorted.length)} onPage={setPage}
        />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="page">
        <div className="page__intro">
          <h1>Sales overview</h1>
          <p>November 2026 • Transaction activity</p>
        </div>
        <SummaryCards metrics={metrics} status={filters.status} onSelectStatus={onStatus} />
        <section className="panel" aria-labelledby="log-title">
          <h2 id="log-title">Transaction log</h2>
          <Filters
            search={filters.search} category={filters.category} status={filters.status}
            onSearch={onSearch} onCategory={onCategory} onStatus={onStatus} onClear={onClear} canClear={canClear}
          />
          {body}
        </section>
      </main>
    </>
  );
}
