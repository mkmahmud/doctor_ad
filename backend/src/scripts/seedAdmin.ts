import { connectDatabase, disconnectDatabase } from '../config/database';
import { env } from '../config/env';
import { User } from '../models/user.model';

/**
 * Creates the initial admin account from environment variables.
 *
 * The spec has no signup flow, so this is the only path that ever writes to
 * the users collection. Idempotent: running it again reports the existing
 * account rather than overwriting it or erroring out.
 */
const seedAdmin = async (): Promise<void> => {
  const { name, email, password } = env.seedAdmin;

  if (!email || !password) {
    console.error(
      '\nADMIN_EMAIL and ADMIN_PASSWORD must be set in .env to seed an admin.\n' +
        'See .env.example.\n',
    );
    process.exit(1);
  }

  await connectDatabase();

  const existing = await User.findOne({ email: email.toLowerCase() }).lean();

  if (existing) {
    console.log(`[seed] admin already exists: ${existing.email} — nothing to do`);
    return;
  }

  // Password is hashed by the model's pre-save hook, so it is never written
  // in plaintext even transiently.
  const admin = await User.create({
    name: name ?? 'Admin',
    email,
    password,
    role: 'admin',
  });

  console.log(`[seed] admin created: ${admin.email}`);
};

seedAdmin()
  .catch((error: unknown) => {
    console.error('[seed] failed:', error);
    process.exitCode = 1;
  })
  .finally(() => {
    void disconnectDatabase();
  });
