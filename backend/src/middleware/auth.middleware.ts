// ============================================================================
// Nebim V3 ERP - JWT Auth Middleware + RBAC
// ============================================================================

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authConfig } from '../config/auth';
import { prisma } from '../config/database';
import { cacheGet, cacheSet } from '../config/redis';
import { AuthRequest, JwtPayload, Permission, RbacAction } from '../shared/types';
import { AuthError, ForbiddenError } from '../shared/errors/AppError';
import { REDIS_KEYS, CACHE_TTL, ERROR_CODES } from '../shared/constants';

// ---------------------------------------------------------------------------
// JWT Authentication
// ---------------------------------------------------------------------------

/**
 * Verify JWT access token and inject user into req.user
 */
export function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('Access token is required');
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, authConfig.jwt.secret) as JwtPayload;

    req.user = decoded;
    req.companyId = decoded.companyId ?? undefined;

    next();
  } catch (error) {
    if (error instanceof AuthError) {
      next(error);
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      next(new AuthError('Access token has expired'));
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      next(new AuthError('Invalid access token'));
      return;
    }

    next(new AuthError('Authentication failed'));
  }
}

// ---------------------------------------------------------------------------
// Optional Auth (for public routes that optionally accept auth)
// ---------------------------------------------------------------------------

export function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, authConfig.jwt.secret) as JwtPayload;
      req.user = decoded;
      req.companyId = decoded.companyId ?? undefined;
    }
  } catch {
    // Silently ignore — user stays undefined
  }
  next();
}

// ---------------------------------------------------------------------------
// RBAC Authorization
// ---------------------------------------------------------------------------

/**
 * Check if the user has permission for a module + action.
 * Usage: authorize('items', 'create')
 */
export function authorize(module: string, action: RbacAction) {
  return async (
    req: AuthRequest,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required');
      }

      const { roleId, userId } = req.user;

      if (!roleId) {
        throw new ForbiddenError('No role assigned to this user');
      }

      // Check cached permissions first
      const cacheKey = `${REDIS_KEYS.PERMISSIONS}${roleId}`;
      let permissions = await cacheGet<Permission[]>(cacheKey);

      if (!permissions) {
        // Fetch from DB
        const rolePermissions = await prisma.rolePermission.findMany({
          where: { roleId },
          select: { module: true, action: true, isAllowed: true },
        });

        permissions = rolePermissions.map((rp) => ({
          module: rp.module,
          action: rp.action,
          isAllowed: rp.isAllowed,
        }));

        // Cache for 5 minutes
        await cacheSet(cacheKey, permissions, CACHE_TTL.USER_PERMISSIONS);
      }

      // Check permission
      const hasPermission = permissions.some(
        (p) =>
          p.module === module &&
          p.action === action &&
          p.isAllowed === true,
      );

      // Check wildcard permission (admin: module=*, action=*)
      const hasWildcard = permissions.some(
        (p) =>
          (p.module === '*' || p.module === module) &&
          (p.action === '*' || p.action === action) &&
          p.isAllowed === true,
      );

      if (!hasPermission && !hasWildcard) {
        throw new ForbiddenError(
          `Insufficient permissions: ${module}.${action}`,
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Require one of the specified roles.
 * Usage: requireRole('admin', 'manager')
 */
export function requireRole(...allowedRoles: string[]) {
  return (
    req: AuthRequest,
    _res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      next(new AuthError('Authentication required'));
      return;
    }

    if (!req.user.roleCode || !allowedRoles.includes(req.user.roleCode)) {
      next(
        new ForbiddenError(
          `Required role: ${allowedRoles.join(' or ')}`,
        ),
      );
      return;
    }

    next();
  };
}
