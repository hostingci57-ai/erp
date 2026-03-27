// ============================================================================
// Nebim V3 ERP - Auth Module: Service Layer
// ============================================================================

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { authConfig } from '../../config/auth';
import { redis } from '../../config/redis';
import { JwtPayload, JwtTokenPair } from '../../shared/types';
import { AuthError, ConflictError, NotFoundError } from '../../shared/errors/AppError';
import { REDIS_KEYS, CACHE_TTL } from '../../shared/constants';
import {
  LoginInput,
  RegisterInput,
  RefreshInput,
  ChangePasswordInput,
} from './auth.schema';

// ---------------------------------------------------------------------------
// Token Helpers
// ---------------------------------------------------------------------------

function generateTokenPair(payload: JwtPayload): JwtTokenPair {
  const accessToken = jwt.sign(payload, authConfig.jwt.secret, {
    expiresIn: authConfig.jwt.expiresIn,
  });

  const refreshToken = jwt.sign(
    { userId: payload.userId },
    authConfig.refresh.secret,
    { expiresIn: authConfig.refresh.expiresIn },
  );

  return {
    accessToken,
    refreshToken,
    expiresIn: authConfig.jwt.expiresIn,
  };
}

function buildJwtPayload(user: {
  id: number;
  email: string;
  companyId: number | null;
  officeId: number | null;
  roleId: number | null;
  role: { roleCode: string } | null;
}): JwtPayload {
  return {
    userId: user.id,
    email: user.email,
    companyId: user.companyId,
    officeId: user.officeId,
    roleId: user.roleId,
    roleCode: user.role?.roleCode ?? null,
  };
}

// ---------------------------------------------------------------------------
// Parse refresh token expiry to seconds for Redis TTL
// ---------------------------------------------------------------------------

function parseExpiryToSeconds(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 604800; // default 7 days
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 's': return value;
    case 'm': return value * 60;
    case 'h': return value * 3600;
    case 'd': return value * 86400;
    default: return 604800;
  }
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class AuthService {
  // -----------------------------------------------------------------------
  // Login
  // -----------------------------------------------------------------------

  async login(input: LoginInput): Promise<{ user: Record<string, unknown>; tokens: JwtTokenPair }> {
    const user = await prisma.user.findFirst({
      where: { email: input.email, deletedAt: null },
      include: { role: true, company: true },
    });

    if (!user) {
      throw new AuthError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new AuthError('Account is deactivated. Contact administrator.');
    }

    if (user.company?.isBlocked) {
      throw new AuthError('Company is blocked. Contact administrator.');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AuthError('Invalid email or password');
    }

    const payload = buildJwtPayload(user);
    const tokens = generateTokenPair(payload);

    // Store refresh token in Redis
    const refreshKey = `${REDIS_KEYS.REFRESH_TOKEN}${user.id}`;
    const ttl = parseExpiryToSeconds(authConfig.refresh.expiresIn);
    await redis.setex(refreshKey, ttl, tokens.refreshToken);

    // Update last login time
    await prisma.user.updateMany({
      where: { id: user.id, deletedAt: null },
      data: { lastLoginAt: new Date(), refreshToken: tokens.refreshToken },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyId: user.companyId,
        officeId: user.officeId,
        roleId: user.roleId,
        roleCode: user.role?.roleCode ?? null,
        isActive: user.isActive,
      },
      tokens,
    };
  }

  // -----------------------------------------------------------------------
  // Register
  // -----------------------------------------------------------------------

  async register(input: RegisterInput): Promise<{ user: Record<string, unknown>; tokens: JwtTokenPair }> {
    // Check if email already exists
    const existing = await prisma.user.findFirst({
      where: { email: input.email, deletedAt: null },
    });

    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, authConfig.bcrypt.saltRounds);

    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        firstName: input.firstName ?? null,
        lastName: input.lastName ?? null,
        companyId: input.companyId ?? null,
        officeId: input.officeId ?? null,
        roleId: input.roleId ?? null,
        isActive: true,
      },
      include: { role: true },
    });

    const payload = buildJwtPayload(user);
    const tokens = generateTokenPair(payload);

    // Store refresh token in Redis
    const refreshKey = `${REDIS_KEYS.REFRESH_TOKEN}${user.id}`;
    const ttl = parseExpiryToSeconds(authConfig.refresh.expiresIn);
    await redis.setex(refreshKey, ttl, tokens.refreshToken);

    // Store refresh token in DB
    await prisma.user.updateMany({
      where: { id: user.id, deletedAt: null },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyId: user.companyId,
        officeId: user.officeId,
        roleId: user.roleId,
        roleCode: user.role?.roleCode ?? null,
        isActive: user.isActive,
      },
      tokens,
    };
  }

  // -----------------------------------------------------------------------
  // Refresh Token
  // -----------------------------------------------------------------------

  async refreshToken(input: RefreshInput): Promise<JwtTokenPair> {
    let decoded: { userId: number };

    try {
      decoded = jwt.verify(input.refreshToken, authConfig.refresh.secret) as { userId: number };
    } catch {
      throw new AuthError('Invalid or expired refresh token');
    }

    // Verify refresh token exists in Redis
    const refreshKey = `${REDIS_KEYS.REFRESH_TOKEN}${decoded.userId}`;
    const storedToken = await redis.get(refreshKey);

    if (!storedToken || storedToken !== input.refreshToken) {
      // Possible token reuse attack — revoke all tokens for this user
      await redis.del(refreshKey);
      await prisma.user.updateMany({
        where: { id: decoded.userId, deletedAt: null },
        data: { refreshToken: null },
      });
      throw new AuthError('Refresh token has been revoked. Please login again.');
    }

    const user = await prisma.user.findFirst({
      where: { id: decoded.userId, deletedAt: null },
      include: { role: true },
    });

    if (!user) {
      throw new AuthError('User not found');
    }

    if (!user.isActive) {
      throw new AuthError('Account is deactivated');
    }

    const payload = buildJwtPayload(user);
    const tokens = generateTokenPair(payload);

    // Rotate refresh token
    const ttl = parseExpiryToSeconds(authConfig.refresh.expiresIn);
    await redis.setex(refreshKey, ttl, tokens.refreshToken);

    await prisma.user.updateMany({
      where: { id: user.id, deletedAt: null },
      data: { refreshToken: tokens.refreshToken },
    });

    return tokens;
  }

  // -----------------------------------------------------------------------
  // Logout
  // -----------------------------------------------------------------------

  async logout(userId: number): Promise<void> {
    // Remove refresh token from Redis
    const refreshKey = `${REDIS_KEYS.REFRESH_TOKEN}${userId}`;
    await redis.del(refreshKey);

    // Clear refresh token in DB
    await prisma.user.updateMany({
      where: { id: userId, deletedAt: null },
      data: { refreshToken: null },
    });
  }

  // -----------------------------------------------------------------------
  // Change Password
  // -----------------------------------------------------------------------

  async changePassword(userId: number, input: ChangePasswordInput): Promise<void> {
    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundError('User', userId);
    }

    const isCurrentValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      throw new AuthError('Current password is incorrect');
    }

    const newPasswordHash = await bcrypt.hash(input.newPassword, authConfig.bcrypt.saltRounds);

    await prisma.user.updateMany({
      where: { id: userId, deletedAt: null },
      data: { passwordHash: newPasswordHash, refreshToken: null },
    });

    // Revoke refresh token (force re-login)
    const refreshKey = `${REDIS_KEYS.REFRESH_TOKEN}${userId}`;
    await redis.del(refreshKey);
  }

  // -----------------------------------------------------------------------
  // Get Profile
  // -----------------------------------------------------------------------

  async getProfile(userId: number): Promise<Record<string, unknown>> {
    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        companyId: true,
        officeId: true,
        roleId: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        company: {
          select: {
            id: true,
            companyCode: true,
            companyName: true,
          },
        },
        office: {
          select: {
            id: true,
            officeCode: true,
            officeName: true,
          },
        },
        role: {
          select: {
            id: true,
            roleCode: true,
            roleName: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User', userId);
    }

    return user;
  }
}

export const authService = new AuthService();
