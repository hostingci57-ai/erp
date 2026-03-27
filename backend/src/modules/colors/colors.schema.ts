// ============================================================================
// Nebim V3 ERP - Colors Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

export const createColorSchema = z.object({
  colorCode: z.string().max(20).trim(),
  colorName: z.string().max(100).trim(),
  colorHex: z.string().max(7).trim().optional(),
  colorCatalogCode1: z.string().max(20).trim().optional(),
  colorCatalogCode2: z.string().max(20).trim().optional(),
  colorCatalogCode3: z.string().max(20).trim().optional(),
  isBlocked: z.boolean().default(false),
});

export type CreateColorInput = z.infer<typeof createColorSchema>;

export const updateColorSchema = z.object({
  colorName: z.string().max(100).trim().optional(),
  colorHex: z.string().max(7).trim().optional().nullable(),
  colorCatalogCode1: z.string().max(20).trim().optional().nullable(),
  colorCatalogCode2: z.string().max(20).trim().optional().nullable(),
  colorCatalogCode3: z.string().max(20).trim().optional().nullable(),
  isBlocked: z.boolean().optional(),
});

export type UpdateColorInput = z.infer<typeof updateColorSchema>;

export const listColorsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['colorCode', 'colorName', 'createdAt']).default('colorCode'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});

export type ListColorsInput = z.infer<typeof listColorsSchema>;

export const colorCodeParamSchema = z.object({
  code: z.string().max(20).trim(),
});

export type ColorCodeParam = z.infer<typeof colorCodeParamSchema>;
