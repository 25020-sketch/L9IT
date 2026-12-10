import { useCallback, useEffect, useState } from 'react';
import { fetchReportById } from '../lib/reportsApi.js';

/** Loads one report (public fields only). `data === null` after loading means missing/hidden. */
export function useReport(id) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    fetchReportById(id, controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error('[L9IT] fetchReportById failed', error);
        setState({ data: null, loading: false, error });
      });
    return () => controller.abort();
  }, [id, reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  return { ...state, retry };
}
