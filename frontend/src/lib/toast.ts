import { toast as sonner } from "sonner";

import { normalizeApiError } from "@/lib/api-error";

/**
 * The app's toast vocabulary. Going through here rather than importing
 * `sonner` directly keeps wording and duration consistent, and lets
 * `notify.error` accept a raw thrown value — the common case in a mutation's
 * `onError`.
 */
export const notify = {
  success: (message: string, description?: string) => sonner.success(message, { description }),

  info: (message: string, description?: string) => sonner.info(message, { description }),

  warning: (message: string, description?: string) => sonner.warning(message, { description }),

  /**
   * Accepts a string or anything thrown by the API client. Field-level
   * validation errors belong on the form, so they are not repeated here.
   */
  error: (error: unknown, fallback = "Something went wrong") => {
    if (typeof error === "string") return sonner.error(error);

    const apiError = normalizeApiError(error);
    return sonner.error(apiError.message || fallback);
  },

  /** Ties a toast to an in-flight request: loading → success or error. */
  promise: <T>(
    promise: Promise<T>,
    messages: { loading: string; success: string; error?: string },
  ) =>
    sonner.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: (error: unknown) => messages.error ?? normalizeApiError(error).message,
    }),
};
