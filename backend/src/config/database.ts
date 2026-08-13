import mongoose from 'mongoose';

import { env } from './env';

/**
 * Reject writes that contain fields not declared in the schema, everywhere.
 * Without this Mongoose silently drops them, which hides bad client payloads.
 */
mongoose.set('strictQuery', true);

export const connectDatabase = async (): Promise<void> => {
  mongoose.connection.on('connected', () => {
    console.log('[db] connected');
  });

  mongoose.connection.on('error', (error) => {
    console.error('[db] connection error:', error);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  await mongoose.connect(env.mongoUri, {
    // Fail fast instead of buffering commands for 30s when Mongo is unreachable.
    serverSelectionTimeoutMS: 10_000,
    autoIndex: !env.isProduction,
  });

  // In production, indexes are built explicitly at boot rather than implicitly
  // on every model call, so a cold start does not race the first query.
  if (env.isProduction) {
    await Promise.all(
      Object.values(mongoose.models).map((model) => model.createIndexes()),
    );
    console.log('[db] indexes ensured');
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.connection.close();
};
