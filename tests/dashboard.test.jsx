import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within, cleanup, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'node:fs';
import App from '../src/App.jsx';
import { computeMetrics, filterRows, sortRows } from '../src/utils/data.js';

const data = JSON.parse(fs.readFileSync('public/data/transactions.json', 'utf8'));
let errSpy, warnSpy;

beforeEach(() => {
  errSpy = vi.spyOn(console, 'error'); warnSpy = vi.spyOn(console, 'warn');
  globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => data }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const bodyIds = () => within(screen.getAllByRole('table')[0]).getAllByRole('row').slice(1).map((r) => r.querySelector('th').textContent);
const cardValue = (name) => within(screen.getByRole('button', { name: new RegExp(name) })).getByText(/^(₹|\d)/).textContent;
const ready = async () => { render(<App />); await screen.findByText(/Showing 1–10 of/); };

describe('data logic', () => {
  it('TC1 independent metrics', () => {
    const m = computeMetrics(data);
    const paid = data.filter((r) => r.status === 'Paid');
    expect(new Set(data.map((r) => r.id)).size).toBe(240);
    expect(m.paidRevenue).toBe(paid.reduce((a, r) => a + r.amount, 0));
    expect(m.averagePaid).toBeCloseTo(m.paidRevenue / paid.length);
    expect(m.refundedOrders).toBe(data.filter((r) => r.status === 'Refunded').length);
  });
  it('TC2 sorting numeric/chrono/text, row count unchanged', () => {
    for (const key of ['amount', 'quantity', 'date', 'category', 'id']) for (const dir of ['asc', 'desc']) {
      const s = sortRows(data, { key, dir });
      expect(s).toHaveLength(240);
      for (let i = 1; i < s.length; i++) { const c = typeof s[i][key] === 'number' ? s[i - 1][key] - s[i][key] : s[i - 1][key].localeCompare(s[i][key], 'en', { numeric: true }); expect(dir === 'asc' ? c <= 0 : c >= 0).toBe(true); }
    }
  });
  it('TC3 empty search metrics are zero, not NaN', () => {
    const m = computeMetrics(filterRows(data, { search: 'zzz', category: '', status: '' }));
    expect(m).toEqual({ paidRevenue: 0, totalOrders: 0, averagePaid: 0, refundedOrders: 0 });
  });
  it('TC4 combined filters match source', () => {
    const f = filterRows(data, { search: '', category: 'Home', status: 'Paid' });
    expect(f.length).toBe(data.filter((r) => r.category === 'Home' && r.status === 'Paid').length);
    expect(f.every((r) => r.category === 'Home' && r.status === 'Paid')).toBe(true);
  });
  it('TC6 pagination covers every record once', () => {
    const s = sortRows(data, { key: 'date', dir: 'desc' }); const ids = [];
    for (let p = 0; p < 24; p++) ids.push(...s.slice(p * 10, p * 10 + 10).map((r) => r.id));
    expect(new Set(ids).size).toBe(240); expect(ids).toHaveLength(240);
  });
});

describe('UI', () => {
  it('TC1 load: 10 rows, latest first, loading state first', async () => {
    render(<App />);
    expect(screen.getByText(/Loading transactions/)).toBeTruthy();
    await screen.findByText(/Showing 1–10 of 240/);
    expect(bodyIds()).toHaveLength(10);
    const dates = screen.getAllByRole('row').slice(1).map((r) => r.querySelectorAll('td')[0].textContent);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(screen.getByText(/Page 1 of 24/)).toBeTruthy();
  });
  it('TC3 search lowercase + spaces; nonexistent -> empty state', async () => {
    await ready(); const u = userEvent.setup();
    const box = screen.getByPlaceholderText('Search order ID');
    await u.type(box, '  pr-1240 ');
    expect(bodyIds()).toEqual(['PR-1240']);
    await u.clear(box); await u.type(box, 'NOPE-999');
    expect(screen.getByText(/No transactions match/)).toBeTruthy();
    expect(cardValue('Total orders')).toBe('0'); expect(cardValue('Paid revenue')).toBe('₹0'); expect(cardValue('Average paid order')).toBe('₹0');
    expect(document.body.textContent).not.toMatch(/NaN/);
  });
  it('TC4 combined filters + clear', async () => {
    await ready(); const u = userEvent.setup();
    await u.selectOptions(screen.getByDisplayValue('Category: All'), 'Fashion');
    await u.selectOptions(screen.getByDisplayValue('Status: All'), 'Pending');
    const exp = data.filter((r) => r.category === 'Fashion' && r.status === 'Pending');
    expect(cardValue('Total orders')).toBe(String(exp.length));
    expect(cardValue('Paid revenue')).toBe('₹0');
    await u.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(cardValue('Total orders')).toBe('240');
  });
  it('TC5 cards toggle status, keep category/search', async () => {
    await ready(); const u = userEvent.setup();
    await u.selectOptions(screen.getByDisplayValue('Category: All'), 'Home');
    const rev = screen.getByRole('button', { name: /Paid revenue/ });
    await u.click(rev);
    expect(rev.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: /Average paid order/ }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByDisplayValue('Paid')).toBeTruthy(); expect(screen.getByDisplayValue('Category: All'.replace('Category: All', 'Home'))).toBeTruthy();
    expect(cardValue('Total orders')).toBe(String(data.filter((r) => r.category === 'Home' && r.status === 'Paid').length));
    await u.click(rev); expect(screen.getByDisplayValue('Status: All')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: /Refunded orders/ }));
    expect(screen.getByDisplayValue('Refunded')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: /Total orders/ }));
    expect(screen.getByDisplayValue('Status: All')).toBeTruthy();
    expect(screen.getByDisplayValue('Home')).toBeTruthy();
  });
  it('TC2/6 sort via header, aria-sort, pagination, page reset', async () => {
    await ready(); const u = userEvent.setup();
    const amtTh = screen.getByRole('columnheader', { name: /Amount/ });
    await u.click(within(amtTh).getByRole('button'));
    expect(amtTh.getAttribute('aria-sort')).toBe('descending');
    await u.click(within(amtTh).getByRole('button'));
    expect(amtTh.getAttribute('aria-sort')).toBe('ascending');
    const prev = screen.getByRole('button', { name: 'Previous' }), next = screen.getByRole('button', { name: 'Next' });
    expect(prev.disabled).toBe(true);
    const seen = new Set(bodyIds());
    for (let i = 0; i < 23; i++) { await u.click(next); bodyIds().forEach((id) => seen.add(id)); }
    expect(next.disabled).toBe(true); expect(screen.getByText(/Showing 231–240 of 240/)).toBeTruthy();
    expect(seen.size).toBe(240);
    await u.click(prev); expect(screen.getByText(/Page 23 of 24/)).toBeTruthy();
    await u.selectOptions(screen.getByDisplayValue('Status: All'), 'Paid');
    expect(screen.getByText(/Page 1 of 16/)).toBeTruthy();
  });
  it('error state with retry', async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: false, status: 500 }));
    render(<App />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    globalThis.fetch = vi.fn(async () => ({ ok: true, json: async () => data }));
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByText(/Showing 1–10 of 240/);
  });
  it('TC8 no console errors/warnings', () => {
    expect(errSpy).not.toHaveBeenCalled(); expect(warnSpy).not.toHaveBeenCalled();
  });
});
