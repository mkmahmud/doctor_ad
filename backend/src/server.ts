import type { Server } from 'node:http';

import app from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';

let server: Server | undefined;

const shutdown = async (signal: string, exitCode = 0): Promise<void> => {
  console.log(`\n[server] ${signal} received, shutting down`);

  // Stop accepting connections before closing the database, so no in-flight
  // request finds the connection gone underneath it.
  if (server) {
    await new Promise<void>((resolve) => server?.close(() => resolve()));
  }

  await disconnectDatabase();
  console.log('[server] shutdown complete');
  process.exit(exitCode);
};

const start = async (): Promise<void> => {
  try {
    await connectDatabase();

    server = app.listen(env.port, () => {
      console.log(`[server] listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('[server] failed to start:', error);
    process.exit(1);
  }
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[server] unhandled rejection:', reason);
  void shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (error) => {
  console.error('[server] uncaught exception:', error);
  void shutdown('uncaughtException', 1);
});

void start();
