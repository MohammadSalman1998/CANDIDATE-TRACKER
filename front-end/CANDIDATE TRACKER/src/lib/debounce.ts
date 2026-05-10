import { useEffect, useMemo, useState } from 'react';

export function useDebounce<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  const delay = useMemo(() => Math.max(0, delayMs), [delayMs]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);

  return debounced;
}

