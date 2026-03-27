// ============================================================================
// Nebim V3 ERP - Shipments Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Shipment Line Schema
// ---------------------------------------------------------------------------

const shipmentLineSchema = z.object({
  itemId: z.coerce.number().int().positive('Item ID is required'),
  colorCode: z.string().max(20).trim().optional(),
  itemDim1Code: z.string().max(20).trim().optional(),
  itemDim2Code: z.string().max(20).trim().optional(),
  itemDim3Code: z.string().max(20).trim().optional(),
  qty1: z.coerce.number().positive('Quantity must be positive'),
  qty2: z.coerce.number().min(0).optional(),
  orderLineId: z.string().uuid().optional(),
  pickingLineId: z.string().uuid().optional(),
  price: z.coerce.number().min(0).optional(),
  priceCurrencyCode: z.string().max(5).trim().optional(),
  isInvoiced: z.boolean().default(false),
  batchCode: z.string().max(30).trim().optional(),
  serialNumber: z.string().max(50).trim().optional(),
});

export type ShipmentLineInput = z.infer<typeof shipmentLineSchema>;

// ---------------------------------------------------------------------------
// Create Shipment
// ---------------------------------------------------------------------------

export const createShipmentSchema = z.object({
  transTypeCode: z.coerce.number().int().optional(),
  processCode: z.string().max(20).trim().optional(),
  shippingNumber: z.string().max(30).trim().optional(),
  isReturn: z.boolean().default(false),
  shippingDate: z.coerce.date(),
  shippingTime: z.coerce.date().optional(),
  operationDate: z.coerce.date().optional(),
  description: z.string().max(2000).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  toWarehouseId: z.coerce.number().int().positive().optional(),
  shipmentMethodCode: z.string().max(20).trim().optional(),
  shippingAddressId: z.string().uuid().optional(),
  billingAddressId: z.string().uuid().optional(),
  deliveryCompanyCode: z.string().max(20).trim().optional(),
  isOrderBase: z.boolean().default(false),
  customerAsnNumber: z.string().max(50).trim().optional(),

  lines: z.array(shipmentLineSchema).min(1, 'At least one shipment line is required'),
});

export type CreateShipmentInput = z.infer<typeof createShipmentSchema>;

// ---------------------------------------------------------------------------
// Update Shipment
// ---------------------------------------------------------------------------

export const updateShipmentSchema = z.object({
  shippingDate: z.coerce.date().optional(),
  shippingTime: z.coerce.date().optional(),
  operationDate: z.coerce.date().optional(),
  description: z.string().max(2000).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional().nullable(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  warehouseId: z.coerce.number().int().positive().optional().nullable(),
  toWarehouseId: z.coerce.number().int().positive().optional().nullable(),
  shipmentMethodCode: z.string().max(20).trim().optional().nullable(),
  deliveryCompanyCode: z.string().max(20).trim().optional().nullable(),
  customerAsnNumber: z.string().max(50).trim().optional().nullable(),
});

export type UpdateShipmentInput = z.infer<typeof updateShipmentSchema>;

// ---------------------------------------------------------------------------
// List Shipments (Query)
// ---------------------------------------------------------------------------

export const listShipmentsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'shippingNumber', 'shippingDate', 'createdAt']).default('shippingDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  search: z.string().max(255).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  transTypeCode: z.coerce.number().int().optional(),
  isReturn: z.string().transform((v) => v === 'true').optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export type ListShipmentsInput = z.infer<typeof listShipmentsSchema>;

// ---------------------------------------------------------------------------
// ID Params
// ---------------------------------------------------------------------------

export const shipmentIdParamSchema = z.object({
  id: z.string().uuid('Invalid shipment ID'),
});

export type ShipmentIdParam = z.infer<typeof shipmentIdParamSchema>;
