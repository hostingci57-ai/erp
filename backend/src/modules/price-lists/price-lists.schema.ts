// ============================================================================
// Nebim V3 ERP - Price Lists Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

const priceListLineSchema = z.object({
  itemId: z.coerce.number().int().positive().optional(),
  colorCode: z.string().max(20).trim().optional(),
  itemDim1Code: z.string().max(20).trim().optional(),
  itemDim2Code: z.string().max(20).trim().optional(),
  itemDim3Code: z.string().max(20).trim().optional(),
  unitCode: z.string().max(10).trim().optional(),
  price: z.coerce.number().min(0),
  docCurrencyCode: z.string().max(5).trim().optional(),
  validDate: z.coerce.date().optional(),
});

export type PriceListLineInput = z.infer<typeof priceListLineSchema>;

export const createPriceListSchema = z.object({
  priceListNumber: z.string().max(30).trim().optional(),
  priceListDate: z.coerce.date().optional(),
  validDate: z.coerce.date().optional(),
  description: z.string().max(2000).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().default('TRY'),
  isTaxIncluded: z.boolean().default(false),
  priceGroupCode: z.string().max(20).trim().optional(),
  priceListTypeCode: z.string().max(20).trim().optional(),

  lines: z.array(priceListLineSchema).min(1, 'At least one price list line is required'),
});

export type CreatePriceListInput = z.infer<typeof createPriceListSchema>;

export const updatePriceListSchema = z.object({
  priceListDate: z.coerce.date().optional(),
  validDate: z.coerce.date().optional(),
  description: z.string().max(2000).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  isTaxIncluded: z.boolean().optional(),
  priceGroupCode: z.string().max(20).trim().optional().nullable(),
  priceListTypeCode: z.string().max(20).trim().optional().nullable(),
});

export type UpdatePriceListInput = z.infer<typeof updatePriceListSchema>;

export const listPriceListsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'priceListNumber', 'priceListDate', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  isConfirmed: z.string().transform((v) => v === 'true').optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
});

export type ListPriceListsInput = z.infer<typeof listPriceListsSchema>;

export const priceListIdParamSchema = z.object({
  id: z.string().uuid('Invalid price list ID'),
});

export type PriceListIdParam = z.infer<typeof priceListIdParamSchema>;
