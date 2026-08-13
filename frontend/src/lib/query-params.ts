export type QueryParamValue = string | number | boolean | Date | null | undefined;

/**
 * Normalises a query object before it goes on the wire.
 *
 * Empty strings are dropped rather than sent: the backend's `search` and
 * filter fields require `min(1)`, so a cleared search box would otherwise turn
 * into a 422 instead of an unfiltered list. Dates become ISO strings, which is
 * what the backend's `z.coerce.date()` parses.
 */
export const toQueryParams = <T extends object>(
  query: T = {} as T,
): Record<string, string | number | boolean> => {
  const params: Record<string, string | number | boolean> = {};

  // Generic rather than `Record<string, QueryParamValue>`: the query types are
  // interfaces, which TypeScript does not give an implicit index signature.
  for (const [key, value] of Object.entries(query) as [string, QueryParamValue][]) {
    if (value === undefined || value === null) continue;
    if (typeof value === "string" && value.trim() === "") continue;

    params[key] = value instanceof Date ? value.toISOString() : value;
  }

  return params;
};
