// ============================================================================
// Nebim V3 ERP - Invoices Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Invoice Line Schema
// ---------------------------------------------------------------------------

const invoiceLineSchema = z.object({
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
  salespersonCode: z.string().max(20).trim().optional(),
  lineDescription: z.string().max(500).trim().optional(),
  usedBarcode: z.string().max(50).trim().optional(),
  priceCurrencyCode: z.string().max(5).trim().optional(),
  priceExchangeRate: z.coerce.number().positive().default(1),
  orderLineId: z.string().uuid().optional(),
  shipmentLineId: z.string().uuid().optional(),
  batchCode: z.string().max(30).trim().optional(),
  serialNumber: z.string().max(50).trim().optional(),
  costCenterCode: z.string().max(20).trim().optional(),
  sectionCode: z.string().max(20).trim().optional(),
  returnReasonCode: z.string().max(20).trim().optional(),
  manufactureDate: z.coerce.date().optional(),
  expiryDate: z.coerce.date().optional(),
  withholdingTaxTypeCode: z.string().max(20).trim().optional(),
});

export type InvoiceLineInput = z.infer<typeof invoiceLineSchema>;

// ---------------------------------------------------------------------------
// Create Invoice
// ---------------------------------------------------------------------------

export const createInvoiceSchema = z.object({
  // Header fields
  transTypeCode: z.coerce.number().int().min(0).max(9),
  processCode: z.string().max(20).trim().optional(),
  invoiceNumber: z.string().max(30).trim().optional(), // auto-generated if empty
  isReturn: z.boolean().default(false),
  invoiceDate: z.coerce.date(),
  invoiceTime: z.coerce.date().optional(),
  operationDate: z.coerce.date().optional(),
  journalDate: z.coerce.date().optional(),
  series: z.string().max(10).trim().optional(),
  seriesNumber: z.coerce.number().int().min(0).optional(),
  description: z.string().max(2000).trim().optional(),
  internalDescription: z.string().max(2000).trim().optional(),
  currAccId: z.coerce.number().int().positive('Current account is required'),
  storeId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  shippingAddressId: z.string().uuid().optional(),
  billingAddressId: z.string().uuid().optional(),
  shipmentMethodCode: z.string().max(20).trim().optional(),
  deliveryCompanyCode: z.string().max(20).trim().optional(),
  glTypeCode: z.string().max(20).trim().optional(),
  docCurrencyCode: z.string().max(5).trim().default('TRY'),
  localCurrencyCode: z.string().max(5).trim().default('TRY'),
  exchangeRate: z.coerce.number().positive().default(1),
  paymentTerm: z.coerce.number().int().min(0).default(0),
  paymentMethodCode: z.string().max(20).trim().optional(),

  // 5-tier header discounts
  tdisRate1: z.coerce.number().min(0).max(100).default(0),
  tdisRate2: z.coerce.number().min(0).max(100).default(0),
  tdisRate3: z.coerce.number().min(0).max(100).default(0),
  tdisRate4: z.coerce.number().min(0).max(100).default(0),
  tdisRate5: z.coerce.number().min(0).max(100).default(0),

  // Flags
  isOrderBase: z.boolean().default(false),
  isShipmentBase: z.boolean().default(false),
  isCreditSale: z.boolean().default(false),
  isIncludedVat: z.boolean().default(false),
  isSalesViaInternet: z.boolean().default(false),
  isPostingJournal: z.boolean().default(false),

  // Stoppage / Tax
  stoppageRate: z.coerce.number().min(0).max(100).default(0),
  taxExemptionCode: z.coerce.number().int().optional(),
  taxTypeCode: z.coerce.number().int().optional(),
  withholdingTaxTypeCode: z.string().max(20).trim().optional(),

  // Document
  documentTypeCode: z.coerce.number().int().optional(),
  eInvoiceNumber: z.string().max(50).trim().optional(),
  invoiceTypeCode: z.coerce.number().int().optional(),

  // Email / SMS
  sendInvoiceByEmail: z.boolean().default(false),
  emailAddress: z.string().email().max(255).optional(),
  sendInvoiceBySms: z.boolean().default(false),
  gsmNo: z.string().max(20).trim().optional(),

  // Lines (at least one line required)
  lines: z.array(invoiceLineSchema).min(1, 'At least one invoice line is required'),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;

// ---------------------------------------------------------------------------
// Update Invoice
// ---------------------------------------------------------------------------

export const updateInvoiceSchema = z.object({
  invoiceDate: z.coerce.date().optional(),
  invoiceTime: z.coerce.date().optional(),
  operationDate: z.coerce.date().optional(),
  journalDate: z.coerce.date().optional(),
  description: z.string().max(2000).trim().optional(),
  internalDescription: z.string().max(2000).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  storeId: z.coerce.number().int().positive().optional().nullable(),
  warehouseId: z.coerce.number().int().positive().optional().nullable(),
  shippingAddressId: z.string().uuid().optional().nullable(),
  billingAddressId: z.string().uuid().optional().nullable(),
  shipmentMethodCode: z.string().max(20).trim().optional().nullable(),
  deliveryCompanyCode: z.string().max(20).trim().optional().nullable(),
  glTypeCode: z.string().max(20).trim().optional().nullable(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  exchangeRate: z.coerce.number().positive().optional(),
  paymentTerm: z.coerce.number().int().min(0).optional(),
  paymentMethodCode: z.string().max(20).trim().optional().nullable(),
  tdisRate1: z.coerce.number().min(0).max(100).optional(),
  tdisRate2: z.coerce.number().min(0).max(100).optional(),
  tdisRate3: z.coerce.number().min(0).max(100).optional(),
  tdisRate4: z.coerce.number().min(0).max(100).optional(),
  tdisRate5: z.coerce.number().min(0).max(100).optional(),
  isIncludedVat: z.boolean().optional(),
  isCreditSale: z.boolean().optional(),
  stoppageRate: z.coerce.number().min(0).max(100).optional(),
  taxExemptionCode: z.coerce.number().int().optional().nullable(),
  withholdingTaxTypeCode: z.string().max(20).trim().optional().nullable(),
  documentTypeCode: z.coerce.number().int().optional().nullable(),
  eInvoiceNumber: z.string().max(50).trim().optional().nullable(),
  sendInvoiceByEmail: z.boolean().optional(),
  emailAddress: z.string().email().max(255).optional().nullable(),
  sendInvoiceBySms: z.boolean().optional(),
  gsmNo: z.string().max(20).trim().optional().nullable(),
});

export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;

// ---------------------------------------------------------------------------
// List Invoices (Query)
// ---------------------------------------------------------------------------

export const listInvoicesSchema = z.object({
  // Pagination
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['id', 'invoiceNumber', 'invoiceDate', 'createdAt', 'updatedAt'])
    .default('invoiceDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  // Filters
  search: z.string().max(255).trim().optional(),
  currAccId: z.coerce.number().int().positive().optional(),
  transTypeCode: z.coerce.number().int().optional(),
  storeId: z.coerce.number().int().positive().optional(),
  warehouseId: z.coerce.number().int().positive().optional(),
  isReturn: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  isPostingJournal: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  eInvoiceStatusCode: z.coerce.number().int().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  docCurrencyCode: z.string().max(5).trim().optional(),
  isOrderBase: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
});

export type ListInvoicesInput = z.infer<typeof listInvoicesSchema>;

// ---------------------------------------------------------------------------
// ID Param
// ---------------------------------------------------------------------------

export const invoiceIdParamSchema = z.object({
  id: z.string().uuid('Invalid invoice ID'),
});

export type InvoiceIdParam = z.infer<typeof invoiceIdParamSchema>;
