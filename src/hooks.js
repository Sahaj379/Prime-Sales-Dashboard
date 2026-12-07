import { useEffect, useState } from 'react';

/** Loads the transactions JSON; exposes loading/error and a retry. */
export function useTransactions() {
  const [state, setState] = useState({ rows: null, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}data/transactions.json`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not load transactions (HTTP ${res.status})`);
        return res.json();
      })
      .then((rows) => setState({ rows, error: '' }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ rows: null, error: err.message || 'Data unavailable' });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setState({ rows: null, error: '' });
    setAttempt((n) => n + 1);
  };
  return { ...state, retry };
}
