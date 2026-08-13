import axios, { type AxiosInstance } from "axios";

import { normalizeApiError } from "@/lib/api-error";
import { env } from "@/lib/env";

/**
 * The single Axios instance the whole app talks to the backend through.
 *
 * Import this only from `services/` — components and hooks should call a
 * service function, so request shapes stay in one place.
 */
export const api: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  // The session is an httpOnly cookie, so the browser has to be told to send
  // it cross-origin. The backend's CORS config already allows credentials.
  withCredentials: true,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  // Nothing to attach today: auth rides on the cookie. If the API ever moves
  // to bearer tokens, this is where the Authorization header goes.
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = normalizeApiError(error);

    // A 401 means the cookie is missing or expired. Session handling lands
    // with the auth feature; until then the error simply surfaces to callers.

    return Promise.reject(apiError);
  },
);

export default api;
