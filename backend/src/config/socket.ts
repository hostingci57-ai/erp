// ============================================================================
// Nebim V3 ERP - Socket.io Setup + JWT Auth Middleware
// ============================================================================

import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './env';
import { authConfig } from './auth';
import { JwtPayload } from '../shared/types';

// ---------------------------------------------------------------------------
// Extend Socket with user data
// ---------------------------------------------------------------------------

interface AuthenticatedSocket extends Socket {
  user?: JwtPayload;
}

// ---------------------------------------------------------------------------
// Socket.io instance
// ---------------------------------------------------------------------------

let io: Server;

export function initializeSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    },
    pingTimeout: 60_000,
    pingInterval: 25_000,
    transports: ['websocket', 'polling'],
  });

  // --- JWT Auth Middleware ---
  io.use((socket: AuthenticatedSocket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, authConfig.jwt.secret) as JwtPayload;
      socket.user = decoded;

      // Auto-join company room
      if (decoded.companyId) {
        socket.join(`company:${decoded.companyId}`);
      }

      next();
    } catch {
      return next(new Error('Invalid or expired token'));
    }
  });

  // --- Connection handler ---
  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.user?.userId;
    console.log(`🔌 Socket connected: user=${userId} id=${socket.id}`);

    // Join user-specific room
    if (userId) {
      socket.join(`user:${userId}`);
    }

    // Handle room subscriptions
    socket.on('join:room', (room: string) => {
      // Only allow joining company-scoped rooms
      if (socket.user?.companyId && room.startsWith(`company:${socket.user.companyId}:`)) {
        socket.join(room);
      }
    });

    socket.on('leave:room', (room: string) => {
      socket.leave(room);
    });

    socket.on('disconnect', (reason: string) => {
      console.log(`🔌 Socket disconnected: user=${userId} reason=${reason}`);
    });
  });

  return io;
}

/**
 * Get the Socket.io server instance.
 * Must be called after initializeSocket().
 */
export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initializeSocket() first.');
  }
  return io;
}

// ---------------------------------------------------------------------------
// Emit helpers
// ---------------------------------------------------------------------------

/**
 * Emit event to a specific company room.
 */
export function emitToCompany(
  companyId: number,
  event: string,
  data: unknown,
): void {
  getIO().to(`company:${companyId}`).emit(event, data);
}

/**
 * Emit event to a specific user.
 */
export function emitToUser(
  userId: number,
  event: string,
  data: unknown,
): void {
  getIO().to(`user:${userId}`).emit(event, data);
}

/**
 * Emit event to a custom room within a company scope.
 */
export function emitToRoom(
  companyId: number,
  room: string,
  event: string,
  data: unknown,
): void {
  getIO().to(`company:${companyId}:${room}`).emit(event, data);
}
