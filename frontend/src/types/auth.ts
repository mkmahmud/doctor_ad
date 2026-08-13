export const USER_ROLES = ["admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

/**
 * The account behind the session.
 *
 * Note the `id` field: unlike the doctor and patient documents, the backend
 * maps the user to a trimmed shape and never exposes `_id` or the password.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

/** Payload of `POST /auth/login` and `GET /auth/me`. */
export interface SessionResponse {
  user: User;
}
