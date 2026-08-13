"use client";

import { useEffect, useState } from "react";

/**
 * Delays a fast-changing value — typically a search box — so it can be used
 * as a query key without firing a request per keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
