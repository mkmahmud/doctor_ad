import type { AxiosRequestConfig } from "axios";

import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import type { ApiSuccessBody, PaginatedResult, PaginationMeta } from "@/types/api";

/**
 * Thin wrappers that unwrap the backend envelope, so callers work with `T`
 * instead of `{ success, message, data }` on every single request.
 */

const DEFAULT_META: PaginationMeta = { page: 1, limit: 0, total: 0, totalPages: 0 };

export const http = {
  get: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const { data } = await api.get<ApiSuccessBody<T>>(url, config);
    return data.data;
  },

  post: async <T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    const { data } = await api.post<ApiSuccessBody<T>>(url, body, config);
    return data.data;
  },

  put: async <T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> => {
    const { data } = await api.put<ApiSuccessBody<T>>(url, body, config);
    return data.data;
  },

  patch: async <T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    const { data } = await api.patch<ApiSuccessBody<T>>(url, body, config);
    return data.data;
  },

  delete: async <T = void>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const { data } = await api.delete<ApiSuccessBody<T>>(url, config);
    return data.data;
  },

  /**
   * List endpoints return the rows in `data` and the page counts in `meta`.
   * Both are needed to render a table, so both come back here.
   */
  getList: async <T>(url: string, config?: AxiosRequestConfig): Promise<PaginatedResult<T>> => {
    const { data } = await api.get<ApiSuccessBody<T[]>>(url, config);

    if (!Array.isArray(data.data)) {
      throw new ApiError(`Expected a list from ${url}`, 500);
    }

    return { items: data.data, meta: data.meta ?? { ...DEFAULT_META, total: data.data.length } };
  },
};

export default http;
