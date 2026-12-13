import { useCallback, useEffect, useRef, useState } from 'react';
import { DB_KEY } from '../api/api';

// Keeps a live screen current: loads once, reloads when another tab changes the data
// (the browser fires a "storage" event), and refreshes every few seconds so timers move.
// With the Java backend this becomes a server-sent events subscription.
export default function useLive(fetcher, deps = [], everyMs = 3000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const alive = useRef(true);

  const reload = useCallback(() => {
    fetcher()
      .then((d) => { if (alive.current) { setData(d); setError(''); } })
      .catch((e) => { if (alive.current) setError(e.message); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    alive.current = true;
    reload();
    const onStorage = (e) => { if (e.key === DB_KEY) reload(); };
    window.addEventListener('storage', onStorage);
    const timer = setInterval(reload, everyMs);
    return () => { alive.current = false; window.removeEventListener('storage', onStorage); clearInterval(timer); };
  }, [reload, everyMs]);

  return { data, setData, error, reload };
}

// "4 min", "1 h 05 min"
export function since(ts, now = Date.now()) {
  const m = Math.max(0, Math.floor((now - ts) / 60000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

// "03:41" for a running interview timer
export function clock(ts, now = Date.now()) {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Re-render every second (for running timers) without refetching.
export function useTick(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => { const t = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(t); }, [ms]);
}
