import React from 'react';
import { CATEGORIES, STATUSES } from '../utils/data.js';

function Filters({ search, category, status, onSearch, onCategory, onStatus, onClear, canClear }) {
  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <label className="field field--search">
        <span className="sr-only">Search order ID</span>
        <input type="search" placeholder="Search order ID" value={search} onChange={(e) => onSearch(e.target.value)} />
      </label>
      <label className="field">
        <span className="sr-only">Status</span>
        <select value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="">Status: All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label className="field">
        <span className="sr-only">Category</span>
        <select value={category} onChange={(e) => onCategory(e.target.value)}>
          <option value="">Category: All</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <button type="button" className="btn" onClick={onClear} disabled={!canClear}>Clear filters</button>
    </form>
  );
}
export default React.memo(Filters);
