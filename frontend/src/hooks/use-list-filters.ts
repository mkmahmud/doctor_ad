"use client";

import { useCallback, useState } from "react";

import { useDebouncedValue } from "@/hooks/use-debounced-value";

interface ListSnapshot<F> {
  filters: F;
  page: number;
}

export interface ListFilters<F> {
  /** Live values — what the inputs render. */
  filters: F;
  /** Live page, for anything that needs it before the data arrives. */
  page: number;
  /**
   * What the query should be built from: the filters that have settled after
   * the debounce, paired with the page that belongs to them.
   */
  settled: ListSnapshot<F>;
  setFilters: (patch: Partial<F>) => void;
  setPage: (page: number) => void;
  reset: () => void;
}

/**
 * Filter and page state for a server-driven list.
 *
 * Filters and page live in one object so a filter edit can carry its own page
 * reset. That matters: resetting the page eagerly, ahead of the debounce,
 * briefly asks for page 1 of the *previous* filters — a whole request for a
 * result nobody will look at. Here the reset travels with the filters and
 * lands in the same tick.
 *
 * Paging still applies immediately. A page change keeps the same filters
 * object, so reference identity is an exact test for which kind of change is
 * in flight — no timers to inspect, no extra state.
 */
export function useListFilters<F extends object>(empty: F, delay = 350): ListFilters<F> {
  const [state, setState] = useState<ListSnapshot<F>>({ filters: empty, page: 1 });
  const debounced = useDebouncedValue(state, delay);

  const settled = state.filters === debounced.filters ? state : debounced;

  const setFilters = useCallback((patch: Partial<F>) => {
    setState((current) => ({ filters: { ...current.filters, ...patch }, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setState((current) => (current.page === page ? current : { ...current, page }));
  }, []);

  const reset = useCallback(() => setState({ filters: empty, page: 1 }), [empty]);

  return { filters: state.filters, page: state.page, settled, setFilters, setPage, reset };
}
