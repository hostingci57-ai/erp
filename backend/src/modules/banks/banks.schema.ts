// ============================================================================
// Nebim V3 ERP - Banks Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Bank Line Schema
// ---------------------------------------------------------------------------

const bankLineSchema = z.object({
  bankCurrAccId: z.coerce.number().int().positive().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  dueDate: z.coerce.date().optional(),
  lineDescription: z.string().max(2000).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  amount: z.coerce.number().min(0).optional(),
  taxRate: z.coerce.number().min(0).max(100).optional(),
  isBankDebited: z.boolean().optional(),
  glAccId: z.coerce.number().int().positive().optional(),
  bankOpTypeCode: z.string().max(20).trim().optional(),
  costCenterCode: z.string().max(20).trim().optional(),
  documentTypeCode: z.coerce.number().int().optional(),
});

export type BankLineInput = z.infer<typeof bankLineSchema>;

// ---------------------------------------------------------------------------
// Create Bank Transaction
// ---------------------------------------------------------------------------

export const createBankSchema = z.object({
  bankTransTypeCode: z.coerce.number().int().min(0).max(9),
  bankTransNumber: z.string().max(30).trim().optional(),
  documentDate: z.coerce.date(),
  documentTime: z.coerce.date().optional(),
  documentNumber: z.string().max(50).trim().optional(),
  refNumber: z.string().max(50).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  glTypeCode: z.string().max(20).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().default('TRY'),
  localCurrencyCode: z.string().max(5).trim().default('TRY'),
  exchangeRate: z.coerce.number().positive().default(1),
  isPostingJournal: z.boolean().default(false),
  journalDate: z.coerce.date().optional(),

  lines: z.array(bankLineSchema).min(1, 'At least one bank line is required'),
});

export type CreateBankInput = z.infer<typeof createBankSchema>;

// ---------------------------------------------------------------------------
// Update Bank Transaction
// ---------------------------------------------------------------------------

export const updateBankSchema = z.object({
  documentDate: z.coerce.date().optional(),
  documentTime: z.coerce.date().optional(),
  documentNumber: z.string().max(50).trim().optional(),
  refNumber: z.string().max(50).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  glTypeCode: z.string().max(20).trim().optional().nullable(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  exchangeRate: z.coerce.number().positive().optional(),
  isPostingJournal: z.boolean().optional(),
  journalDate: z.coerce.date().optional().nullable(),
});

export type UpdateBankInput = z.infer<typeof updateBankSchema>;

// ---------------------------------------------------------------------------
// List Bank Transactions (Query)
// ---------------------------------------------------------------------------

export const listBanksSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'bankTransNumber', 'documentDate', 'createdAt']).default('documentDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  bankTransTypeCode: z.coerce.number().int().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
});

export type ListBanksInput = z.infer<typeof listBanksSchema>;

// ---------------------------------------------------------------------------
// ID Params
// ---------------------------------------------------------------------------

export const bankIdParamSchema = z.object({
  id: z.string().uuid('Invalid bank transaction ID'),
});

export type BankIdParam = z.infer<typeof bankIdParamSchema>;

export const bankLineIdParamSchema = z.object({
  id: z.string().uuid('Invalid bank transaction ID'),
  lineId: z.string().uuid('Invalid bank line ID'),
});

export type BankLineIdParam = z.infer<typeof bankLineIdParamSchema>;

// ---------------------------------------------------------------------------
// Add / Update Bank Line
// ---------------------------------------------------------------------------

export const addBankLineSchema = bankLineSchema;
export type AddBankLineInput = z.infer<typeof addBankLineSchema>;

export const updateBankLineSchema = bankLineSchema.partial();
export type UpdateBankLineInput = z.infer<typeof updateBankLineSchema>;
