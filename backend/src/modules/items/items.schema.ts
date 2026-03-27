// ============================================================================
// Nebim V3 ERP - Items Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Create Item
// ---------------------------------------------------------------------------

export const createItemSchema = z.object({
  // Required fields
  itemCode: z
    .string({ required_error: 'Item code is required' })
    .min(1, 'Item code is required')
    .max(30)
    .trim(),
  itemName: z
    .string({ required_error: 'Item name is required' })
    .min(1, 'Item name is required')
    .max(255)
    .trim(),

  // Core type fields
  itemTypeCode: z.coerce.number().int().min(0).max(9).default(1),
  itemDimTypeCode: z.coerce.number().int().min(0).max(9).optional(),
  productTypeCode: z.coerce.number().int().min(0).optional(),

  // Unit of measure
  unitCode1: z.string().max(10).trim().optional(),
  unitCode2: z.string().max(10).trim().optional(),
  unitConvertRate: z.coerce.number().positive().default(1),

  // Boolean flags
  useInternet: z.boolean().default(false),
  usePos: z.boolean().default(true),
  useSerialNumber: z.boolean().default(false),
  byWeight: z.boolean().default(false),
  useManufacturing: z.boolean().default(false),
  useStore: z.boolean().default(true),
  useBatch: z.boolean().default(false),
  useRoll: z.boolean().default(false),
  generateSerialNumber: z.boolean().default(false),
  isBlocked: z.boolean().default(false),

  // Periods
  supplyPeriod: z.coerce.number().int().min(0).default(0),
  guaranteePeriod: z.coerce.number().int().min(0).default(0),
  shelfLife: z.coerce.number().int().min(0).default(0),

  // Classification / Grouping
  productHierarchyId: z.coerce.number().int().positive().optional(),
  brandCode: z.string().max(20).trim().optional(),
  collectionCode: z.string().max(20).trim().optional(),
  itemAccountGrCode: z.string().max(20).trim().optional(),
  itemTaxGrCode: z.string().max(20).trim().optional(),
  itemDiscountGrCode: z.string().max(20).trim().optional(),
  itemVendorGrCode: z.string().max(20).trim().optional(),
  itemPaymentPlanGrCode: z.string().max(20).trim().optional(),
  promotionGroupCode: z.string().max(20).trim().optional(),
  promotionGroupCode2: z.string().max(20).trim().optional(),
  customsTariffNumberCode: z.string().max(20).trim().optional(),
  bomEntityCode: z.string().max(20).trim().optional(),

  // Numeric settings
  maxCcInstallmentCount: z.coerce.number().int().min(0).default(0),
  storePriceLevelCode: z.coerce.number().int().min(0).default(0),
  commercialRoleCode: z.coerce.number().int().min(0).default(0),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;

// ---------------------------------------------------------------------------
// Update Item
// ---------------------------------------------------------------------------

export const updateItemSchema = createItemSchema.partial().omit({ itemCode: true });

export type UpdateItemInput = z.infer<typeof updateItemSchema>;

// ---------------------------------------------------------------------------
// List Items (Query)
// ---------------------------------------------------------------------------

export const listItemsSchema = z.object({
  // Pagination
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['id', 'itemCode', 'itemName', 'createdAt', 'updatedAt'])
    .default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  // Filters
  search: z.string().max(255).trim().optional(),
  itemTypeCode: z.coerce.number().int().optional(),
  productTypeCode: z.coerce.number().int().optional(),
  brandCode: z.string().max(20).trim().optional(),
  collectionCode: z.string().max(20).trim().optional(),
  isBlocked: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  useInternet: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  usePos: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
});

export type ListItemsInput = z.infer<typeof listItemsSchema>;

// ---------------------------------------------------------------------------
// ID Param
// ---------------------------------------------------------------------------

export const itemIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid item ID'),
});

export type ItemIdParam = z.infer<typeof itemIdParamSchema>;
