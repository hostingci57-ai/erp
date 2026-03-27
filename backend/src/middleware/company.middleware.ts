// ============================================================================
// Nebim V3 ERP - Multi-Company Context Middleware
// ============================================================================

import { Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { cacheGet, cacheSet } from '../config/redis';
import { AuthRequest } from '../shared/types';
import { AuthError, ForbiddenError, NotFoundError } from '../shared/errors/AppError';
import { REDIS_KEYS, CACHE_TTL, ERROR_CODES } from '../shared/constants';

// ---------------------------------------------------------------------------
// Company info cache type
// ---------------------------------------------------------------------------

interface CompanyInfo {
  id: number;
  companyCode: string;
  companyName: string;
  isBlocked: boolean;
  currencyCode: string;
}

// ---------------------------------------------------------------------------
// Multi-company context middleware
// ---------------------------------------------------------------------------

/**
 * Ensures req.companyId is set and the company is valid + not blocked.
 *
 * Flow:
 * 1. companyId comes from JWT payload (set by authenticate middleware)
 * 2. Can be overridden via X-Company-Id header (for super-admin switching)
 * 3. Validates the company exists and is not blocked
 * 4. Attaches companyId to req for downstream use
 *
 * @example
 * router.use(authenticate, companyContext);
 * // Now req.companyId is guaranteed to be a valid, unblocked company
 */
export function companyContext(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  (async () => {
    if (!req.user) {
      throw new AuthError('Authentication required');
    }

    // Allow super-admin to switch company context via header
    const headerCompanyId = req.headers['x-company-id'];
    let companyId: number | undefined;

    if (headerCompanyId && req.user.roleCode === 'super_admin') {
      companyId = Number(headerCompanyId);
      if (isNaN(companyId)) {
        throw new ForbiddenError('Invalid X-Company-Id header');
      }
    } else {
      companyId = req.user.companyId ?? undefined;
    }

    if (!companyId) {
      throw new ForbiddenError('No company context. User must be assigned to a company.');
    }

    // Validate company (cached)
    const cacheKey = `${REDIS_KEYS.CACHE}company:${companyId}`;
    let company = await cacheGet<CompanyInfo>(cacheKey);

    if (!company) {
      const dbCompany = await prisma.company.findFirst({
        where: { id: companyId, deletedAt: null },
        select: {
          id: true,
          companyCode: true,
          companyName: true,
          isBlocked: true,
          currencyCode: true,
        },
      });

      if (!dbCompany) {
        throw new NotFoundError('Company', companyId);
      }

      company = dbCompany;
      await cacheSet(cacheKey, company, CACHE_TTL.USER_SESSION);
    }

    if (company.isBlocked) {
      throw new ForbiddenError('Company is blocked. Contact administrator.');
    }

    // Set company context on request
    req.companyId = company.id;

    next();
  })().catch(next);
}

/**
 * Optional company context — does not throw if no companyId.
 * Useful for routes that work across companies (e.g., super-admin dashboards).
 */
export function optionalCompanyContext(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  if (req.user?.companyId) {
    req.companyId = req.user.companyId;
  }
  next();
}

// ---------------------------------------------------------------------------
// Scope helper for Prisma queries
// ---------------------------------------------------------------------------

/**
 * Returns a Prisma where clause scoped to the current company.
 *
 * @example
 * const items = await prisma.item.findMany({
 *   where: {
 *     ...companyScope(req),
 *     isBlocked: false,
 *   },
 * });
 */
export function companyScope(req: AuthRequest): { companyId: number } {
  if (!req.companyId) {
    throw new ForbiddenError('Company context is required');
  }
  return { companyId: req.companyId };
}
