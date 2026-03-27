// ============================================================================
// Nebim V3 ERP - Audit Trail Middleware
// ============================================================================

import { Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../shared/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AuditOptions {
  /** The database table name being audited */
  tableName: string;
  /** Function to extract the record ID from the request */
  getRecordId: (req: AuthRequest) => string;
  /** The audit action type */
  action: 'INSERT' | 'UPDATE' | 'DELETE';
}

// ---------------------------------------------------------------------------
// Audit middleware factory
// ---------------------------------------------------------------------------

/**
 * Creates an audit trail entry after the response is sent.
 *
 * @example
 * router.put(
 *   '/items/:id',
 *   authenticate,
 *   audit({ tableName: 'items', getRecordId: (req) => req.params.id, action: 'UPDATE' }),
 *   updateItem,
 * );
 */
export function audit(options: AuditOptions) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    // Capture old body (for updates, the controller should attach req.body.__oldValues)
    const oldValues = (req.body as Record<string, unknown>).__oldValues ?? null;

    // Listen for response finish to record audit
    res.on('finish', () => {
      // Only audit successful operations
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const newValues = options.action === 'DELETE' ? null : req.body;

        writeAuditTrail({
          tableName: options.tableName,
          recordId: options.getRecordId(req),
          action: options.action,
          oldValues: cleanAuditValues(oldValues),
          newValues: cleanAuditValues(newValues),
          userId: req.user?.userId ?? null,
          ipAddress: getClientIp(req),
        }).catch((err) => {
          console.error('[AUDIT] Failed to write audit trail:', err);
        });
      }
    });

    next();
  };
}

// ---------------------------------------------------------------------------
// Programmatic audit logging (for use inside services)
// ---------------------------------------------------------------------------

export interface AuditLogParams {
  tableName: string;
  recordId: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  userId?: number | null;
  ipAddress?: string | null;
}

/**
 * Write an audit trail entry directly (non-middleware usage).
 *
 * @example
 * await writeAuditTrail({
 *   tableName: 'items',
 *   recordId: '123',
 *   action: 'UPDATE',
 *   oldValues: { itemName: 'Old' },
 *   newValues: { itemName: 'New' },
 *   userId: req.user.userId,
 *   ipAddress: req.ip,
 * });
 */
export async function writeAuditTrail(params: AuditLogParams): Promise<void> {
  try {
    await prisma.auditTrail.create({
      data: {
        tableName: params.tableName,
        recordId: params.recordId,
        action: params.action,
        oldValues: params.oldValues ?? undefined,
        newValues: params.newValues ?? undefined,
        userId: params.userId ?? undefined,
        ipAddress: params.ipAddress ?? undefined,
      },
    });
  } catch (error) {
    // Audit should never break the main flow
    console.error('[AUDIT] Write failed:', error);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Remove sensitive fields from audit values.
 */
function cleanAuditValues(
  values: unknown,
): Record<string, unknown> | null {
  if (!values || typeof values !== 'object') return null;

  const SENSITIVE_FIELDS = [
    'password',
    'passwordHash',
    'refreshToken',
    '__oldValues',
  ];

  const cleaned = { ...(values as Record<string, unknown>) };
  for (const field of SENSITIVE_FIELDS) {
    delete cleaned[field];
  }

  return Object.keys(cleaned).length > 0 ? cleaned : null;
}

/**
 * Extract client IP from request (supports proxies).
 */
function getClientIp(req: AuthRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}
