// ============================================================================
// Nebim V3 ERP - Cash Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Create Cash Transaction
// ---------------------------------------------------------------------------

export const createCashSchema = z.object({
  cashTransTypeCode: z.coerce.number().int().min(0).max(9),
  cashTransNumber: z.string().max(30).trim().optional(),
  documentDate: z.coerce.date(),
  documentTime: z.coerce.date().optional(),
  documentNumber: z.string().max(50).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  cashCurrAccId: z.coerce.number().int().positive().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  glTypeCode: z.string().max(20).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().default('TRY'),
  localCurrencyCode: z.string().max(5).trim().default('TRY'),
  exchangeRate: z.coerce.number().positive().default(1),
  isPostingJournal: z.boolean().default(false),
  journalDate: z.coerce.date().optional(),
});

export type CreateCashInput = z.infer<typeof createCashSchema>;

// ---------------------------------------------------------------------------
// Update Cash Transaction
// ---------------------------------------------------------------------------

export const updateCashSchema = z.object({
  documentDate: z.coerce.date().optional(),
  documentTime: z.coerce.date().optional(),
  documentNumber: z.string().max(50).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  cashCurrAccId: z.coerce.number().int().positive().optional().nullable(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  glTypeCode: z.string().max(20).trim().optional().nullable(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  exchangeRate: z.coerce.number().positive().optional(),
  isPostingJournal: z.boolean().optional(),
  journalDate: z.coerce.date().optional().nullable(),
});

export type UpdateCashInput = z.infer<typeof updateCashSchema>;

// ---------------------------------------------------------------------------
// List Cash Transactions (Query)
// ---------------------------------------------------------------------------

export const listCashSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'cashTransNumber', 'documentDate', 'createdAt']).default('documentDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  cashTransTypeCode: z.coerce.number().int().optional(),
  cashCurrAccId: z.coerce.number().int().positive().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
});

export type ListCashInput = z.infer<typeof listCashSchema>;

// ---------------------------------------------------------------------------
// ID Param
// ---------------------------------------------------------------------------

export const cashIdParamSchema = z.object({
  id: z.string().uuid('Invalid cash transaction ID'),
});

export type CashIdParam = z.infer<typeof cashIdParamSchema>;
