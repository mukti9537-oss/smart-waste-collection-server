import app from './app';
import connectDB, { disconnectDB } from './config/db';
import env from './config/env';

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(`[server] Running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      console.log(`[server] ${signal} received. Shutting down gracefully...`);

      server.close(async () => {
        try {
          await disconnectDB();
          process.exit(0);
        } catch (error) {
          console.error('[server] Graceful shutdown failed:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => {
      void shutdown('SIGINT');
    });

    process.on('SIGTERM', () => {
      void shutdown('SIGTERM');
    });

    process.on('unhandledRejection', (reason) => {
      console.error('[server] Unhandled rejection:', reason);
      void shutdown('unhandledRejection');
    });

    process.on('uncaughtException', (error) => {
      console.error('[server] Uncaught exception:', error);
      void shutdown('uncaughtException');
    });
  } catch (error) {
    console.error('[server] Application startup failed:', error);
    process.exit(1);
  }
};

void startServer();
