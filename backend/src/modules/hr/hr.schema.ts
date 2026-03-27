// ============================================================================
// Nebim V3 ERP - HR Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Workplace
// ---------------------------------------------------------------------------

export const createWorkplaceSchema = z.object({
  workplaceCode: z.string().max(20).trim(),
  workplaceName: z.string().max(255).trim().optional(),
  workplaceTypeCode: z.coerce.number().int().optional(),
  officeId: z.coerce.number().int().positive().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  sgkRegisterNum: z.string().max(30).trim().optional(),
  address: z.string().max(2000).trim().optional(),
  countryCode: z.string().max(5).trim().optional(),
  cityCode: z.string().max(10).trim().optional(),
  phone: z.string().max(20).trim().optional(),
  email: z.string().email().max(255).trim().optional(),
  naceCode: z.string().max(10).trim().optional(),
  workStartTime: z.coerce.date().optional(),
  workEndTime: z.coerce.date().optional(),
  isBlocked: z.boolean().default(false),
});

export type CreateWorkplaceInput = z.infer<typeof createWorkplaceSchema>;

export const updateWorkplaceSchema = z.object({
  workplaceName: z.string().max(255).trim().optional(),
  workplaceTypeCode: z.coerce.number().int().optional().nullable(),
  officeId: z.coerce.number().int().positive().optional().nullable(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  warehouseId: z.coerce.number().int().positive().optional().nullable(),
  sgkRegisterNum: z.string().max(30).trim().optional().nullable(),
  address: z.string().max(2000).trim().optional().nullable(),
  countryCode: z.string().max(5).trim().optional().nullable(),
  cityCode: z.string().max(10).trim().optional().nullable(),
  phone: z.string().max(20).trim().optional().nullable(),
  email: z.string().email().max(255).trim().optional().nullable(),
  naceCode: z.string().max(10).trim().optional().nullable(),
  workStartTime: z.coerce.date().optional().nullable(),
  workEndTime: z.coerce.date().optional().nullable(),
  isBlocked: z.boolean().optional(),
});

export type UpdateWorkplaceInput = z.infer<typeof updateWorkplaceSchema>;

export const listWorkplacesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'workplaceCode', 'workplaceName', 'createdAt']).default('workplaceCode'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});

export type ListWorkplacesInput = z.infer<typeof listWorkplacesSchema>;

export const workplaceIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid workplace ID'),
});

export type WorkplaceIdParam = z.infer<typeof workplaceIdParamSchema>;

// ---------------------------------------------------------------------------
// Job Position
// ---------------------------------------------------------------------------

export const createJobPositionSchema = z.object({
  jobPositionCode: z.string().max(20).trim().optional(),
  jobPositionName: z.string().max(255).trim().optional(),
  jobTypeCode: z.string().max(20).trim().optional(),
  jobDepartmentCode: z.string().max(20).trim().optional(),
  jobTitleCode: z.string().max(20).trim().optional(),
  officeId: z.coerce.number().int().positive().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  availableCount: z.coerce.number().int().min(0).optional(),
  isBlocked: z.boolean().default(false),
});

export type CreateJobPositionInput = z.infer<typeof createJobPositionSchema>;

export const updateJobPositionSchema = z.object({
  jobPositionName: z.string().max(255).trim().optional(),
  jobTypeCode: z.string().max(20).trim().optional().nullable(),
  jobDepartmentCode: z.string().max(20).trim().optional().nullable(),
  jobTitleCode: z.string().max(20).trim().optional().nullable(),
  officeId: z.coerce.number().int().positive().optional().nullable(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional().nullable(),
  availableCount: z.coerce.number().int().min(0).optional(),
  isBlocked: z.boolean().optional(),
});

export type UpdateJobPositionInput = z.infer<typeof updateJobPositionSchema>;

export const listJobPositionsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'jobPositionCode', 'jobPositionName']).default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});

export type ListJobPositionsInput = z.infer<typeof listJobPositionsSchema>;

export const jobPositionIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid job position ID'),
});

export type JobPositionIdParam = z.infer<typeof jobPositionIdParamSchema>;

// ---------------------------------------------------------------------------
// Employees (currAcc type=8) - list only
// ---------------------------------------------------------------------------

export const listEmployeesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'currAccCode', 'currAccDescription', 'createdAt']).default('currAccCode'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});

export type ListEmployeesInput = z.infer<typeof listEmployeesSchema>;
