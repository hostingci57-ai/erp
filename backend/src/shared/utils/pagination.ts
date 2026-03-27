// ============================================================================
// Nebim V3 ERP - Pagination Helpers
// ============================================================================

import { DEFAULTS } from '../constants';
import { PaginationParams, CursorPaginationParams } from '../types';

// ---------------------------------------------------------------------------
// Offset-based pagination
// ---------------------------------------------------------------------------

export interface OffsetPaginationQuery {
  page?: string | number;
  limit?: string | number;
  sortBy?: string;
  sortOrder?: string;
}

/**
 * Parse and validate offset-based pagination params from query string
 */
export function parseOffsetPagination(
  query: OffsetPaginationQuery,
  allowedSortFields: string[] = ['id', 'createdAt'],
): PaginationParams {
  const page = Math.max(1, Number(query.page) || DEFAULTS.PAGE);
  const rawLimit = Number(query.limit) || DEFAULTS.PAGE_SIZE;
  const limit = Math.min(Math.max(1, rawLimit), DEFAULTS.MAX_PAGE_SIZE);

  const sortBy =
    query.sortBy && allowedSortFields.includes(query.sortBy)
      ? query.sortBy
      : 'id';

  const sortOrder =
    query.sortOrder === 'asc' || query.sortOrder === 'desc'
      ? query.sortOrder
      : 'desc';

  return { page, limit, sortBy, sortOrder };
}

/**
 * Calculate Prisma skip/take from pagination params
 */
export function toSkipTake(params: PaginationParams): {
  skip: number;
  take: number;
  orderBy: Record<string, 'asc' | 'desc'>;
} {
  return {
    skip: (params.page - 1) * params.limit,
    take: params.limit,
    orderBy: { [params.sortBy || 'id']: params.sortOrder || 'desc' },
  };
}

// ---------------------------------------------------------------------------
// Cursor-based pagination
// ---------------------------------------------------------------------------

export interface CursorPaginationQuery {
  cursor?: string | number;
  limit?: string | number;
  sortBy?: string;
  sortOrder?: string;
}

/**
 * Parse and validate cursor-based pagination params from query string
 */
export function parseCursorPagination(
  query: CursorPaginationQuery,
  allowedSortFields: string[] = ['id', 'createdAt'],
): CursorPaginationParams {
  const cursor = query.cursor ? Number(query.cursor) : undefined;
  const rawLimit = Number(query.limit) || DEFAULTS.CURSOR_LIMIT;
  const limit = Math.min(Math.max(1, rawLimit), DEFAULTS.MAX_CURSOR_LIMIT);

  const sortBy =
    query.sortBy && allowedSortFields.includes(query.sortBy)
      ? query.sortBy
      : 'id';

  const sortOrder =
    query.sortOrder === 'asc' || query.sortOrder === 'desc'
      ? query.sortOrder
      : 'desc';

  return { cursor, limit, sortBy, sortOrder };
}

/**
 * Build Prisma cursor query args
 * Fetches limit+1 to determine if there are more results
 */
export function toCursorQuery(params: CursorPaginationParams): {
  take: number;
  skip: number;
  cursor?: { id: number };
  orderBy: Record<string, 'asc' | 'desc'>;
} {
  return {
    take: params.limit + 1,
    skip: params.cursor ? 1 : 0,
    ...(params.cursor && { cursor: { id: params.cursor } }),
    orderBy: { [params.sortBy || 'id']: params.sortOrder || 'desc' },
  };
}
