// ============================================================================
// Nebim V3 ERP - GL Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// GL Account
// ---------------------------------------------------------------------------

export const createGlAccountSchema = z.object({
  glAccCode: z.string().max(30).trim(),
  glAccName: z.string().max(255).trim(),
  glAccMainCode: z.string().max(10).trim().optional(),
  glAccSubCode1: z.string().max(10).trim().optional(),
  glAccSubCode2: z.string().max(10).trim().optional(),
  glAccSubCode3: z.string().max(10).trim().optional(),
  forceGlType: z.boolean().default(false),
  forceQty: z.boolean().default(false),
  allowForeignCurrency: z.boolean().default(true),
  isIndividual: z.boolean().default(false),
  taxOfficeCode: z.string().max(20).trim().optional(),
  taxNumber: z.string().max(20).trim().optional(),
  identityNum: z.string().max(20).trim().optional(),
  glTypeCode: z.string().max(20).trim().optional(),
  costCenterCode: z.string().max(20).trim().optional(),
  forceCostCenter: z.boolean().default(false),
  isNonMonetaryItem: z.boolean().default(false),
  isBlocked: z.boolean().default(false),
});

export type CreateGlAccountInput = z.infer<typeof createGlAccountSchema>;

export const updateGlAccountSchema = z.object({
  glAccName: z.string().max(255).trim().optional(),
  glAccMainCode: z.string().max(10).trim().optional().nullable(),
  glAccSubCode1: z.string().max(10).trim().optional().nullable(),
  glAccSubCode2: z.string().max(10).trim().optional().nullable(),
  glAccSubCode3: z.string().max(10).trim().optional().nullable(),
  forceGlType: z.boolean().optional(),
  forceQty: z.boolean().optional(),
  allowForeignCurrency: z.boolean().optional(),
  isIndividual: z.boolean().optional(),
  taxOfficeCode: z.string().max(20).trim().optional().nullable(),
  taxNumber: z.string().max(20).trim().optional().nullable(),
  identityNum: z.string().max(20).trim().optional().nullable(),
  glTypeCode: z.string().max(20).trim().optional().nullable(),
  costCenterCode: z.string().max(20).trim().optional().nullable(),
  forceCostCenter: z.boolean().optional(),
  isNonMonetaryItem: z.boolean().optional(),
  isBlocked: z.boolean().optional(),
});

export type UpdateGlAccountInput = z.infer<typeof updateGlAccountSchema>;

export const listGlAccountsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'glAccCode', 'glAccName', 'createdAt']).default('glAccCode'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),

  search: z.string().max(255).trim().optional(),
  glAccMainCode: z.string().max(10).trim().optional(),
  isBlocked: z.string().transform((v) => v === 'true').optional(),
});

export type ListGlAccountsInput = z.infer<typeof listGlAccountsSchema>;

export const glAccountIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid GL account ID'),
});

export type GlAccountIdParam = z.infer<typeof glAccountIdParamSchema>;

// ---------------------------------------------------------------------------
// Cost Center
// ---------------------------------------------------------------------------

export const createCostCenterSchema = z.object({
  costCenterCode: z.string().max(20).trim(),
  costCenterName: z.string().max(100).trim(),
  isBlocked: z.boolean().default(false),
});

export type CreateCostCenterInput = z.infer<typeof createCostCenterSchema>;

export const updateCostCenterSchema = z.object({
  costCenterName: z.string().max(100).trim().optional(),
  isBlocked: z.boolean().optional(),
});

export type UpdateCostCenterInput = z.infer<typeof updateCostCenterSchema>;

export const listCostCentersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['costCenterCode', 'costCenterName']).default('costCenterCode'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});

export type ListCostCentersInput = z.infer<typeof listCostCentersSchema>;

export const costCenterCodeParamSchema = z.object({
  code: z.string().max(20).trim(),
});

export type CostCenterCodeParam = z.infer<typeof costCenterCodeParamSchema>;

// ---------------------------------------------------------------------------
// Fiscal Period
// ---------------------------------------------------------------------------

export const createFiscalPeriodSchema = z.object({
  fiscalPeriodCode: z.string().max(10).trim(),
  fiscalPeriodName: z.string().max(100).trim().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  isBlocked: z.boolean().default(false),
});

export type CreateFiscalPeriodInput = z.infer<typeof createFiscalPeriodSchema>;

export const updateFiscalPeriodSchema = z.object({
  fiscalPeriodName: z.string().max(100).trim().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  isBlocked: z.boolean().optional(),
});

export type UpdateFiscalPeriodInput = z.infer<typeof updateFiscalPeriodSchema>;

export const listFiscalPeriodsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['fiscalPeriodCode', 'startDate']).default('startDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ListFiscalPeriodsInput = z.infer<typeof listFiscalPeriodsSchema>;

export const fiscalPeriodCodeParamSchema = z.object({
  code: z.string().max(10).trim(),
});

export type FiscalPeriodCodeParam = z.infer<typeof fiscalPeriodCodeParamSchema>;

// ---------------------------------------------------------------------------
// Trial Balance Query
// ---------------------------------------------------------------------------

export const trialBalanceSchema = z.object({
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  glAccMainCode: z.string().max(10).trim().optional(),
});

export type TrialBalanceInput = z.infer<typeof trialBalanceSchema>;
