// ============================================================================
// Nebim V3 ERP - Cheques Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Create Cheque (Master)
// ---------------------------------------------------------------------------

export const createChequeSchema = z.object({
  chequeCode: z.string().max(30).trim(),
  chequeTypeCode: z.coerce.number().int().min(0).max(9),
  bankCode: z.string().max(20).trim().optional(),
  bankBranchCode: z.string().max(20).trim().optional(),
  currencyCode: z.string().max(5).trim().optional(),
  amount: z.coerce.number().min(0).optional(),
  organizedDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  isEndorsed: z.boolean().default(false),
  drawer: z.string().max(255).trim().optional(),
  taxNumber: z.string().max(20).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  iban: z.string().max(34).trim().optional(),
  isClosed: z.boolean().default(false),
  closingDate: z.coerce.date().optional(),
  isBlocked: z.boolean().default(false),
});

export type CreateChequeInput = z.infer<typeof createChequeSchema>;

// ---------------------------------------------------------------------------
// Update Cheque (Master)
// ---------------------------------------------------------------------------

export const updateChequeSchema = z.object({
  bankCode: z.string().max(20).trim().optional().nullable(),
  bankBranchCode: z.string().max(20).trim().optional().nullable(),
  currencyCode: z.string().max(5).trim().optional(),
  amount: z.coerce.number().min(0).optional(),
  organizedDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  isEndorsed: z.boolean().optional(),
  drawer: z.string().max(255).trim().optional().nullable(),
  taxNumber: z.string().max(20).trim().optional().nullable(),
  currAccId: z.coerce.number().int().positive().optional().nullable(),
  iban: z.string().max(34).trim().optional().nullable(),
  isClosed: z.boolean().optional(),
  closingDate: z.coerce.date().optional().nullable(),
  isBlocked: z.boolean().optional(),
});

export type UpdateChequeInput = z.infer<typeof updateChequeSchema>;

// ---------------------------------------------------------------------------
// List Cheques (Query)
// ---------------------------------------------------------------------------

export const listChequesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'chequeCode', 'dueDate', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  chequeTypeCode: z.coerce.number().int().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  isClosed: z.string().transform((v) => v === 'true').optional(),
  isEndorsed: z.string().transform((v) => v === 'true').optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export type ListChequesInput = z.infer<typeof listChequesSchema>;

// ---------------------------------------------------------------------------
// Create Cheque Transaction (Header)
// ---------------------------------------------------------------------------

export const createChequeHeaderSchema = z.object({
  chequeTransTypeCode: z.coerce.number().int().min(0).max(9),
  chequeTransNumber: z.string().max(30).trim().optional(),
  documentDate: z.coerce.date(),
  currAccId: z.coerce.number().int().positive().optional(),
  description: z.string().max(2000).trim().optional(),
  glTypeCode: z.string().max(20).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  isPostingJournal: z.boolean().default(false),
});

export type CreateChequeHeaderInput = z.infer<typeof createChequeHeaderSchema>;

// ---------------------------------------------------------------------------
// Update Cheque Transaction (Header)
// ---------------------------------------------------------------------------

export const updateChequeHeaderSchema = z.object({
  documentDate: z.coerce.date().optional(),
  currAccId: z.coerce.number().int().positive().optional().nullable(),
  description: z.string().max(2000).trim().optional(),
  glTypeCode: z.string().max(20).trim().optional().nullable(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  isPostingJournal: z.boolean().optional(),
});

export type UpdateChequeHeaderInput = z.infer<typeof updateChequeHeaderSchema>;

// ---------------------------------------------------------------------------
// List Cheque Transactions (Query)
// ---------------------------------------------------------------------------

export const listChequeHeadersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'chequeTransNumber', 'documentDate', 'createdAt']).default('documentDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  chequeTransTypeCode: z.coerce.number().int().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export type ListChequeHeadersInput = z.infer<typeof listChequeHeadersSchema>;

// ---------------------------------------------------------------------------
// ID Params
// ---------------------------------------------------------------------------

export const chequeIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid cheque ID'),
});

export type ChequeIdParam = z.infer<typeof chequeIdParamSchema>;

export const chequeHeaderIdParamSchema = z.object({
  id: z.string().uuid('Invalid cheque transaction ID'),
});

export type ChequeHeaderIdParam = z.infer<typeof chequeHeaderIdParamSchema>;
