// ============================================================================
// Nebim V3 ERP - API Response Builder
// ============================================================================

import { Response } from 'express';
import { ApiResponse, PaginationMeta, CursorPaginationMeta } from '../types';
import { HTTP_STATUS } from '../constants';

/**
 * Send a success response
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = HTTP_STATUS.OK,
): void {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  res.status(statusCode).json(response);
}

/**
 * Send a created response (201)
 */
export function sendCreated<T>(
  res: Response,
  data: T,
  message: string = 'Created successfully',
): void {
  sendSuccess(res, data, message, HTTP_STATUS.CREATED);
}

/**
 * Send a paginated response (offset-based)
 */
export function sendPaginated<T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
  message: string = 'Success',
): void {
  const totalPages = Math.ceil(total / limit);
  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };

  const response: ApiResponse<T[]> = {
    success: true,
    data,
    message,
    meta,
  };

  res.status(HTTP_STATUS.OK).json(response);
}

/**
 * Send a cursor-based paginated response
 */
export function sendCursorPaginated<T extends { id: number }>(
  res: Response,
  data: T[],
  limit: number,
  message: string = 'Success',
): void {
  const hasMore = data.length > limit;
  const items = hasMore ? data.slice(0, limit) : data;
  const nextCursor = hasMore && items.length > 0 ? items[items.length - 1].id : null;

  const cursorMeta: CursorPaginationMeta = {
    nextCursor,
    limit,
    hasMore,
  };

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: items,
    message,
    meta: cursorMeta,
  });
}

/**
 * Send an error response
 */
export function sendError(
  res: Response,
  message: string,
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  code?: string,
  details?: unknown,
): void {
  res.status(statusCode).json({
    success: false,
    data: null,
    message,
    ...(code && { code }),
    ...(details && { details }),
  });
}

/**
 * Send a no-content response (204)
 */
export function sendNoContent(res: Response): void {
  res.status(HTTP_STATUS.NO_CONTENT).send();
}
