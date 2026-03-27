// ============================================================================
// Nebim V3 ERP - Prisma Client Singleton + Soft Delete Middleware
// ============================================================================

import { PrismaClient, Prisma } from '@prisma/client';
import { env } from './env';

// ---------------------------------------------------------------------------
// Singleton
// ---------------------------------------------------------------------------

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      env.NODE_ENV === 'development'
        ? ['query', 'warn', 'error']
        : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// ---------------------------------------------------------------------------
// Models that support soft delete (have deletedAt column)
// ---------------------------------------------------------------------------

const SOFT_DELETE_MODELS: Prisma.ModelName[] = [
  'Company',
  'Office',
  'User',
  'Item',
  'ItemVariant',
  'CurrentAccount',
  'OrderHeader',
  'InvoiceHeader',
  'Warehouse',
  'Store',
];

function isSoftDeleteModel(model: string): boolean {
  return SOFT_DELETE_MODELS.includes(model as Prisma.ModelName);
}

// ---------------------------------------------------------------------------
// Soft Delete Middleware
// ---------------------------------------------------------------------------

/**
 * Intercept delete operations and convert to soft delete (set deletedAt).
 * Intercept find operations to filter out soft-deleted records by default.
 */
prisma.$use(async (params, next) => {
  if (!params.model || !isSoftDeleteModel(params.model)) {
    return next(params);
  }

  // --- DELETE → UPDATE (soft delete) ---
  if (params.action === 'delete') {
    params.action = 'update';
    params.args.data = { deletedAt: new Date() };
    return next(params);
  }

  if (params.action === 'deleteMany') {
    params.action = 'updateMany';
    if (params.args.data !== undefined) {
      params.args.data.deletedAt = new Date();
    } else {
      params.args.data = { deletedAt: new Date() };
    }
    return next(params);
  }

  // --- FIND → filter out deleted records ---
  if (params.action === 'findUnique' || params.action === 'findFirst') {
    params.action = params.action === 'findUnique' ? 'findFirst' : params.action;
    if (params.args.where) {
      params.args.where = { ...params.args.where, deletedAt: null };
    } else {
      params.args.where = { deletedAt: null };
    }
    return next(params);
  }

  if (params.action === 'findMany') {
    if (params.args.where) {
      if (params.args.where.deletedAt === undefined) {
        params.args.where.deletedAt = null;
      }
    } else {
      params.args.where = { deletedAt: null };
    }
    return next(params);
  }

  // --- COUNT → filter out deleted records ---
  if (params.action === 'count') {
    if (params.args.where) {
      if (params.args.where.deletedAt === undefined) {
        params.args.where.deletedAt = null;
      }
    } else {
      params.args.where = { deletedAt: null };
    }
    return next(params);
  }

  // --- UPDATE → ensure not updating deleted records ---
  if (params.action === 'update') {
    params.action = 'updateMany';
    params.args.where = { ...params.args.where, deletedAt: null };
    return next(params);
  }

  if (params.action === 'updateMany') {
    if (params.args.where !== undefined) {
      params.args.where.deletedAt = null;
    } else {
      params.args.where = { deletedAt: null };
    }
    return next(params);
  }

  return next(params);
});

// ---------------------------------------------------------------------------
// Connection helpers
// ---------------------------------------------------------------------------

export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
  console.log('🔌 Database disconnected');
}
