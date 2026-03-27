// ============================================================================
// Nebim V3 ERP - Pickings Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

const pickingLineSchema = z.object({
  itemId: z.coerce.number().int().positive().optional(),
  colorCode: z.string().max(20).trim().optional(),
  itemDim1Code: z.string().max(20).trim().optional(),
  qty1: z.coerce.number().positive().optional(),
  qty2: z.coerce.number().min(0).optional(),
  orderLineId: z.string().uuid().optional(),
  reserveLineId: z.string().uuid().optional(),
  serialNumber: z.string().max(50).trim().optional(),
  batchCode: z.string().max(30).trim().optional(),
});

export type PickingLineInput = z.infer<typeof pickingLineSchema>;

export const createPickingSchema = z.object({
  pickingTypeCode: z.coerce.number().int().optional(),
  pickingNumber: z.string().max(30).trim().optional(),
  isReturn: z.boolean().default(false),
  pickingDate: z.coerce.date().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  toWarehouseId: z.coerce.number().int().positive().optional(),
  packageNumber: z.string().max(50).trim().optional(),

  lines: z.array(pickingLineSchema).min(1, 'At least one picking line is required'),
});

export type CreatePickingInput = z.infer<typeof createPickingSchema>;

export const updatePickingSchema = z.object({
  pickingDate: z.coerce.date().optional(),
  currAccId: z.coerce.number().int().positive().optional().nullable(),
  warehouseId: z.coerce.number().int().positive().optional().nullable(),
  toWarehouseId: z.coerce.number().int().positive().optional().nullable(),
  packageNumber: z.string().max(50).trim().optional().nullable(),
});

export type UpdatePickingInput = z.infer<typeof updatePickingSchema>;

export const listPickingsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'pickingNumber', 'pickingDate', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  isConfirmed: z.string().transform((v) => v === 'true').optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export type ListPickingsInput = z.infer<typeof listPickingsSchema>;

export const pickingIdParamSchema = z.object({
  id: z.string().uuid('Invalid picking ID'),
});

export type PickingIdParam = z.infer<typeof pickingIdParamSchema>;
