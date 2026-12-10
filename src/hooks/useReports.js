import { useCallback, useEffect, useState } from 'react';
import { fetchReports } from '../lib/reportsApi.js';

const DEBOUNCE_MS = 300;

/** Loads reports for the given filters. Text inputs are debounced; stale requests are aborted. */
export function useReports(filters) {
  const [state, setState] = useState({ data: [], loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const { query, location, type, category } = filters;

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    const timer = setTimeout(() => {
      fetchReports({ query, location, type, category }, controller.signal)
        .then((data) => setState({ data, loading: false, error: null }))
        .catch((error) => {
          if (controller.signal.aborted) return;
          console.error('[L9IT] fetchReports failed', error);
          setState({ data: [], loading: false, error });
        });
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, location, type, category, reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  return { ...state, retry };
}
