import { User } from '../models/user.model';
import { ApiError } from '../utils/ApiError';
import { signToken, type IssuedToken } from '../utils/jwt';
import type { AuthenticatedUser } from '../types/auth';
import type { LoginInput } from '../validators/auth.validator';

export interface LoginResult {
  user: AuthenticatedUser;
  token: IssuedToken;
}

/**
 * Verifies credentials and issues a token.
 */
export const login = async ({ email, password }: LoginInput): Promise<LoginResult> => {
  const invalidCredentials = ApiError.unauthorized('Invalid email or password');

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw invalidCredentials;
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw invalidCredentials;
  }

  // The spec grants portal access to admins only.
  if (user.role !== 'admin') {
    throw invalidCredentials;
  }

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token: signToken(user._id.toString(), user.role),
  };
};

/**
 * Returns the currently authenticated user.
 */
export const getCurrentUser = (user: AuthenticatedUser): AuthenticatedUser => user;
