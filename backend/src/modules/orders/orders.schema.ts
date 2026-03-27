// ============================================================================
// Nebim V3 ERP - Orders Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Order Line Schema
// ---------------------------------------------------------------------------

const orderLineSchema = z.object({
  itemId: z.coerce.number().int().positive('Item ID is required'),
  colorCode: z.string().max(20).trim().optional(),
  itemDim1Code: z.string().max(20).trim().optional(),
  itemDim2Code: z.string().max(20).trim().optional(),
  itemDim3Code: z.string().max(20).trim().optional(),
  qty1: z.coerce.number().positive('Quantity must be positive'),
  qty2: z.coerce.number().min(0).default(0),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  vatCode: z.string().max(10).trim().optional(),
  vatRate: z.coerce.number().min(0).max(100).default(0),
  pctCode: z.string().max(10).trim().optional(),
  pctRate: z.coerce.number().min(0).max(100).default(0),
  ldisRate1: z.coerce.number().min(0).max(100).default(0),
  ldisRate2: z.coerce.number().min(0).max(100).default(0),
  ldisRate3: z.coerce.number().min(0).max(100).default(0),
  ldisRate4: z.coerce.number().min(0).max(100).default(0),
  ldisRate5: z.coerce.number().min(0).max(100).default(0),
  deliveryDate: z.coerce.date().optional(),
  salespersonCode: z.string().max(20).trim().optional(),
  lineDescription: z.string().max(500).trim().optional(),
  batchCode: z.string().max(30).trim().optional(),
  usedBarcode: z.string().max(50).trim().optional(),
  priceCurrencyCode: z.string().max(5).trim().optional(),
  priceExchangeRate: z.coerce.number().positive().default(1),
  costCenterCode: z.string().max(20).trim().optional(),
});

export type OrderLineInput = z.infer<typeof orderLineSchema>;

// ---------------------------------------------------------------------------
// Order Payment Plan Schema
// ---------------------------------------------------------------------------

const orderPaymentPlanSchema = z.object({
  dueDate: z.coerce.date(),
  amount: z.coerce.number().positive('Payment amount must be positive'),
  docCurrencyCode: z.string().max(5).trim().optional(),
});

export type OrderPaymentPlanInput = z.infer<typeof orderPaymentPlanSchema>;

// ---------------------------------------------------------------------------
// Create Order
// ---------------------------------------------------------------------------

export const createOrderSchema = z.object({
  // Header fields
  orderTypeCode: z.coerce.number().int().min(0).max(9),
  processCode: z.string().max(20).trim().optional(),
  orderNumber: z.string().max(30).trim().optional(), // auto-generated if empty
  orderDate: z.coerce.date(),
  orderTime: z.coerce.date().optional(),
  documentNumber: z.string().max(50).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  internalDescription: z.string().max(2000).trim().optional(),
  currAccId: z.coerce.number().int().positive('Current account is required'),
  storeId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  toWarehouseId: z.coerce.number().int().positive().optional(),
  shippingAddressId: z.string().uuid().optional(),
  billingAddressId: z.string().uuid().optional(),
  docCurrencyCode: z.string().max(5).trim().default('TRY'),
  localCurrencyCode: z.string().max(5).trim().default('TRY'),
  exchangeRate: z.coerce.number().positive().default(1),
  paymentTerm: z.coerce.number().int().min(0).default(0),
  paymentMethodCode: z.string().max(20).trim().optional(),
  shipmentMethodCode: z.string().max(20).trim().optional(),
  deliveryCompanyCode: z.string().max(20).trim().optional(),
  glTypeCode: z.string().max(20).trim().optional(),

  // 5-tier header discounts
  tdisRate1: z.coerce.number().min(0).max(100).default(0),
  tdisRate2: z.coerce.number().min(0).max(100).default(0),
  tdisRate3: z.coerce.number().min(0).max(100).default(0),
  tdisRate4: z.coerce.number().min(0).max(100).default(0),
  tdisRate5: z.coerce.number().min(0).max(100).default(0),

  // Flags
  isIncludedVat: z.boolean().default(false),
  isCreditSale: z.boolean().default(false),
  isSalesViaInternet: z.boolean().default(false),

  // International
  incotermCode1: z.string().max(10).trim().optional(),
  incotermCode2: z.string().max(10).trim().optional(),
  importFileNumber: z.string().max(30).trim().optional(),
  exportFileNumber: z.string().max(30).trim().optional(),
  withholdingTaxTypeCode: z.string().max(20).trim().optional(),

  // Lines (at least one line required)
  lines: z.array(orderLineSchema).min(1, 'At least one order line is required'),

  // Payment plan (optional)
  paymentPlan: z.array(orderPaymentPlanSchema).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

// ---------------------------------------------------------------------------
// Update Order
// ---------------------------------------------------------------------------

export const updateOrderSchema = z.object({
  orderDate: z.coerce.date().optional(),
  orderTime: z.coerce.date().optional(),
  documentNumber: z.string().max(50).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  internalDescription: z.string().max(2000).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  warehouseId: z.coerce.number().int().positive().optional().nullable(),
  toWarehouseId: z.coerce.number().int().positive().optional().nullable(),
  shippingAddressId: z.string().uuid().optional().nullable(),
  billingAddressId: z.string().uuid().optional().nullable(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  exchangeRate: z.coerce.number().positive().optional(),
  paymentTerm: z.coerce.number().int().min(0).optional(),
  paymentMethodCode: z.string().max(20).trim().optional().nullable(),
  shipmentMethodCode: z.string().max(20).trim().optional().nullable(),
  deliveryCompanyCode: z.string().max(20).trim().optional().nullable(),
  glTypeCode: z.string().max(20).trim().optional().nullable(),
  tdisRate1: z.coerce.number().min(0).max(100).optional(),
  tdisRate2: z.coerce.number().min(0).max(100).optional(),
  tdisRate3: z.coerce.number().min(0).max(100).optional(),
  tdisRate4: z.coerce.number().min(0).max(100).optional(),
  tdisRate5: z.coerce.number().min(0).max(100).optional(),
  isIncludedVat: z.boolean().optional(),
  isCreditSale: z.boolean().optional(),
  isSalesViaInternet: z.boolean().optional(),
  incotermCode1: z.string().max(10).trim().optional().nullable(),
  incotermCode2: z.string().max(10).trim().optional().nullable(),
  withholdingTaxTypeCode: z.string().max(20).trim().optional().nullable(),
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;

// ---------------------------------------------------------------------------
// Add / Update Order Line
// ---------------------------------------------------------------------------

export const addOrderLineSchema = orderLineSchema;
export type AddOrderLineInput = z.infer<typeof addOrderLineSchema>;

export const updateOrderLineSchema = orderLineSchema.partial();
export type UpdateOrderLineInput = z.infer<typeof updateOrderLineSchema>;

// ---------------------------------------------------------------------------
// List Orders (Query)
// ---------------------------------------------------------------------------

export const listOrdersSchema = z.object({
  // Pagination
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['id', 'orderNumber', 'orderDate', 'createdAt', 'updatedAt'])
    .default('orderDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  // Filters
  search: z.string().max(255).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  orderTypeCode: z.coerce.number().int().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  isSuspended: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  isClosed: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
});

export type ListOrdersInput = z.infer<typeof listOrdersSchema>;

// ---------------------------------------------------------------------------
// ID Param
// ---------------------------------------------------------------------------

export const orderIdParamSchema = z.object({
  id: z.string().uuid('Invalid order ID'),
});

export type OrderIdParam = z.infer<typeof orderIdParamSchema>;

export const orderLineIdParamSchema = z.object({
  id: z.string().uuid('Invalid order ID'),
  lineId: z.string().uuid('Invalid order line ID'),
});

export type OrderLineIdParam = z.infer<typeof orderLineIdParamSchema>;
