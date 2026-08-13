/**
 * Creates the application database user on the very first container start.
 *
 * Files in /docker-entrypoint-initdb.d run only when /data/db is empty, and
 * they run authenticated as MONGO_INITDB_ROOT_USERNAME. Re-running the stack
 * later does not re-execute this — see DEPLOYMENT.md ("rotating the password").
 *
 * The app connects as this user, which holds readWrite on one database only.
 * The root account exists for maintenance and backups, and is never used by
 * the API.
 */
const dbName = process.env.MONGO_INITDB_DATABASE;
const username = process.env.MONGO_APP_USERNAME;
const password = process.env.MONGO_APP_PASSWORD;

if (!dbName || !username || !password) {
  throw new Error(
    'MONGO_INITDB_DATABASE, MONGO_APP_USERNAME and MONGO_APP_PASSWORD must all be set',
  );
}

const appDb = db.getSiblingDB(dbName);

appDb.createUser({
  user: username,
  pwd: password,
  roles: [{ role: 'readWrite', db: dbName }],
});

print(`[init] created user "${username}" with readWrite on "${dbName}"`);
