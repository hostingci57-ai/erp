// ============================================================================
// Nebim V3 ERP - Server Entry Point
// ============================================================================

import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { initializeSocket } from './config/socket';

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

async function bootstrap(): Promise<void> {
  // 1. Create Express app
  const app = createApp();

  // 2. Create HTTP server
  const server = http.createServer(app);

  // 3. Initialize Socket.io
  initializeSocket(server);

  // 4. Connect external services
  await connectDatabase();
  await connectRedis();

  // 5. Start listening
  server.listen(env.PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║  Nebim V3 ERP Backend                        ║
║  Environment: ${env.NODE_ENV.padEnd(30)}║
║  Port: ${String(env.PORT).padEnd(37)}║
║  Status: Running                             ║
╚══════════════════════════════════════════════╝
    `);
  });

  // ---------------------------------------------------------------------------
  // Graceful shutdown
  // ---------------------------------------------------------------------------

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n🛑 ${signal} received. Starting graceful shutdown...`);

    // Stop accepting new connections
    server.close(async () => {
      console.log('🔌 HTTP server closed');

      try {
        // Disconnect external services
        await Promise.allSettled([
          disconnectDatabase(),
          disconnectRedis(),
        ]);

        console.log('✅ Graceful shutdown complete');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('⚠️ Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // ---------------------------------------------------------------------------
  // Unhandled errors
  // ---------------------------------------------------------------------------

  process.on('unhandledRejection', (reason: unknown) => {
    console.error('UNHANDLED REJECTION:', reason);
    // In production, you might want to restart
    if (env.NODE_ENV === 'production') {
      shutdown('UNHANDLED_REJECTION');
    }
  });

  process.on('uncaughtException', (error: Error) => {
    console.error('UNCAUGHT EXCEPTION:', error);
    // Always shutdown on uncaught exception
    shutdown('UNCAUGHT_EXCEPTION');
  });
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

bootstrap().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
