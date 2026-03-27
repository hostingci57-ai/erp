// ============================================================================
// Nebim V3 ERP - Shared TypeScript Types
// ============================================================================

import { Request } from 'express';

// ---------------------------------------------------------------------------
// API Response
// ---------------------------------------------------------------------------

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ---------------------------------------------------------------------------
// Pagination Params
// ---------------------------------------------------------------------------

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CursorPaginationParams {
  cursor?: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CursorPaginationMeta {
  nextCursor: number | null;
  limit: number;
  hasMore: boolean;
}

// ---------------------------------------------------------------------------
// Auth Types
// ---------------------------------------------------------------------------

export interface JwtPayload {
  userId: number;
  email: string;
  companyId: number | null;
  officeId: number | null;
  roleId: number | null;
  roleCode: string | null;
}

export interface JwtTokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
  companyId?: number;
}

// ---------------------------------------------------------------------------
// Permission & RBAC
// ---------------------------------------------------------------------------

export interface Permission {
  module: string;
  action: string;
  isAllowed: boolean;
}

export type RbacAction = 'read' | 'create' | 'update' | 'delete' | 'export' | 'approve';

// ---------------------------------------------------------------------------
// Audit
// ---------------------------------------------------------------------------

export interface AuditEntry {
  tableName: string;
  recordId: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  userId?: number;
  ipAddress?: string;
}

// ---------------------------------------------------------------------------
// Filter & Search
// ---------------------------------------------------------------------------

export interface DateRangeFilter {
  from?: Date;
  to?: Date;
}

export interface BaseFilter {
  search?: string;
  dateRange?: DateRangeFilter;
  isBlocked?: boolean;
}

// ---------------------------------------------------------------------------
// Socket Events
// ---------------------------------------------------------------------------

export interface SocketEventPayload {
  event: string;
  room?: string;
  data: unknown;
  companyId?: number;
}
