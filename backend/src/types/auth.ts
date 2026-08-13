export const USER_ROLES = ['admin'] as const;

export type UserRole = (typeof USER_ROLES)[number];

/** The trimmed user attached to `req.user` by the auth middleware. */
export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
