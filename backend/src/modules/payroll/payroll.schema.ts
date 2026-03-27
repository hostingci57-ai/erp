// ============================================================================
// Nebim V3 ERP - Payroll Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

const payrollLineSchema = z.object({
  employeeId: z.coerce.number().int().positive().optional(),
  jobDepartmentCode: z.string().max(20).trim().optional(),
  premiumDay: z.coerce.number().int().min(0).max(31).optional(),
  missingWorkDay: z.coerce.number().int().min(0).max(31).optional(),
  missingWorkReasonCode: z.string().max(20).trim().optional(),
  netAmount: z.coerce.number().min(0).optional(),
  roundingDiff: z.coerce.number().optional(),
});

export type PayrollLineInput = z.infer<typeof payrollLineSchema>;

export const createPayrollSchema = z.object({
  workplaceId: z.coerce.number().int().positive().optional(),
  validYear: z.coerce.number().int().min(2000).max(2100),
  validMonth: z.coerce.number().int().min(1).max(12),
  payrollTypeCode: z.coerce.number().int().optional(),
  docCurrencyCode: z.string().max(5).trim().default('TRY'),
  exchangeRate: z.coerce.number().positive().default(1),
  description: z.string().max(2000).trim().optional(),

  lines: z.array(payrollLineSchema).min(1, 'At least one payroll line is required'),
});

export type CreatePayrollInput = z.infer<typeof createPayrollSchema>;

export const updatePayrollSchema = z.object({
  workplaceId: z.coerce.number().int().positive().optional().nullable(),
  payrollTypeCode: z.coerce.number().int().optional().nullable(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  exchangeRate: z.coerce.number().positive().optional(),
  description: z.string().max(2000).trim().optional(),
});

export type UpdatePayrollInput = z.infer<typeof updatePayrollSchema>;

export const listPayrollsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'validYear', 'validMonth', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  validYear: z.coerce.number().int().optional(),
  validMonth: z.coerce.number().int().optional(),
  isCompleted: z.string().transform((v) => v === 'true').optional(),
});

export type ListPayrollsInput = z.infer<typeof listPayrollsSchema>;

export const payrollIdParamSchema = z.object({
  id: z.string().uuid('Invalid payroll ID'),
});

export type PayrollIdParam = z.infer<typeof payrollIdParamSchema>;
