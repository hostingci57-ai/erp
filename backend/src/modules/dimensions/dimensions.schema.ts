// ============================================================================
// Nebim V3 ERP - Dimensions Module: Zod Schemas (ItemDim1, ItemDim2, ItemDim3)
// ============================================================================

import { z } from 'zod';

// --- ItemDim1 ---
export const createDim1Schema = z.object({
  itemDim1Code: z.string().max(20).trim(),
  itemDim1Name: z.string().max(100).trim(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isBlocked: z.boolean().default(false),
});
export type CreateDim1Input = z.infer<typeof createDim1Schema>;

export const updateDim1Schema = z.object({
  itemDim1Name: z.string().max(100).trim().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isBlocked: z.boolean().optional(),
});
export type UpdateDim1Input = z.infer<typeof updateDim1Schema>;

// --- ItemDim2 ---
export const createDim2Schema = z.object({
  itemDim2Code: z.string().max(20).trim(),
  itemDim2Name: z.string().max(100).trim(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isBlocked: z.boolean().default(false),
});
export type CreateDim2Input = z.infer<typeof createDim2Schema>;

export const updateDim2Schema = z.object({
  itemDim2Name: z.string().max(100).trim().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isBlocked: z.boolean().optional(),
});
export type UpdateDim2Input = z.infer<typeof updateDim2Schema>;

// --- ItemDim3 ---
export const createDim3Schema = z.object({
  itemDim3Code: z.string().max(20).trim(),
  itemDim3Name: z.string().max(100).trim(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isBlocked: z.boolean().default(false),
});
export type CreateDim3Input = z.infer<typeof createDim3Schema>;

export const updateDim3Schema = z.object({
  itemDim3Name: z.string().max(100).trim().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isBlocked: z.boolean().optional(),
});
export type UpdateDim3Input = z.infer<typeof updateDim3Schema>;

// --- Shared list & param ---
export const listDimensionsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['sortOrder', 'createdAt']).default('sortOrder'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});
export type ListDimensionsInput = z.infer<typeof listDimensionsSchema>;

export const dimCodeParamSchema = z.object({ code: z.string().max(20).trim() });
export type DimCodeParam = z.infer<typeof dimCodeParamSchema>;
