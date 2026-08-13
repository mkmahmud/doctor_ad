import { isApiError } from "@/lib/api-error";
import { http } from "@/services/http";
import type { SessionResponse, User } from "@/types/auth";
import type { LoginInput } from "@/validators/auth";

/**
 * Auth is cookie-based: the backend sets an httpOnly cookie on login, and the
 * Axios instance sends it automatically. There is no token for the client to
 * store, so "am I signed in?" is answered by asking the server.
 */

/** `POST /auth/login` */
export const login = async (credentials: LoginInput): Promise<User> => {
  const { user } = await http.post<SessionResponse, LoginInput>("/auth/login", credentials);
  return user;
};

/**
 * `GET /auth/me` — returns null rather than throwing when there is no session.
 * A signed-out visitor is an expected state, not a failed request.
 */
export const getSession = async (signal?: AbortSignal): Promise<User | null> => {
  try {
    const { user } = await http.get<SessionResponse>("/auth/me", { signal });
    return user;
  } catch (error) {
    if (isApiError(error) && error.isUnauthorized) return null;
    throw error;
  }
};

/**
 * `POST /auth/logout` — clears the cookie server-side.
 *
 * The endpoint is itself authenticated, so signing out with an already-expired
 * cookie answers 401. That is the outcome the caller wanted, so it is treated
 * as success rather than surfaced as a failed sign-out.
 */
export const logout = async (): Promise<void> => {
  try {
    await http.post<null>("/auth/logout");
  } catch (error) {
    if (isApiError(error) && error.isUnauthorized) return;
    throw error;
  }
};
