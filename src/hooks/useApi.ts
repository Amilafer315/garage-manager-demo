import { useState, useEffect, useCallback } from 'react';

export interface ApiState<T> {
  data:    T;
  loading: boolean;
  error:   string | null;
  refresh: () => void;
}

export function useApi<T>(fetcher: () => Promise<T>, initialData: T): ApiState<T> {
  const [data, setData]       = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [tick, setTick]       = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetcher()
      .then(d => { if (!cancelled) { setData(d); setLoading(false); } })
      .catch(e => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = useCallback(() => setTick(t => t + 1), []);

  return { data, loading, error, refresh };
}
