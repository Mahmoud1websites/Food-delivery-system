import type { Server } from 'node:http';

/**
 * Last line of defense for errors that happen outside a request
 * (e.g. a promise nobody awaited). Logs and shuts down cleanly.
 */
export function registerProcessHandlers(server: Server): void {
  const shutdown = (reason: string, error: unknown): void => {
    console.error(`[FATAL] ${reason}:`, error);
    server.close(() => process.exit(1));
    setTimeout(() => process.exit(1), 10_000).unref(); // force exit if close hangs
  };

  process.on('unhandledRejection', (reason) => shutdown('Unhandled promise rejection', reason));
  process.on('uncaughtException', (error) => shutdown('Uncaught exception', error));
}
